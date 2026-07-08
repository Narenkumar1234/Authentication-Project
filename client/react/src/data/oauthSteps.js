export const oauthSteps = [
  // ─── Step 1: User Clicks "Login with GitHub" ───
  {
    title: 'User Clicks "Login with GitHub"',
    explanation:
      'OAuth 2.0 is fundamentally different from session/JWT/refresh auth — you\'re delegating authentication to a THIRD PARTY (GitHub/Google). The user doesn\'t enter credentials on your site at all. Instead, they\'re redirected to GitHub\'s login page.',
    keyPoints: [
      'OAuth = "Open Authorization" — letting a 3rd party verify identity',
      'Your app never sees the user\'s GitHub/Google password',
      'The flow involves redirects between your app and the provider',
      'Passport.js abstracts this flow into a simple middleware',
    ],
    codeSnippet: {
      language: 'jsx',
      code: `// Login button — just a link, not a form
<a href="http://localhost:3000/auth/github">
  Login with GitHub
</a>

// This hits YOUR server, which redirects to GitHub
// No email/password form needed!`,
    },
    diagram: {
      activeNodes: ['browser'],
      activeEdges: [],
      nodeLabels: { browser: 'Clicks "Login with GitHub"' },
    },
    devtools: {
      headers: null,
      cookies: [],
      network: [],
    },
  },

  // ─── Step 2: Redirect to GitHub ───
  {
    title: 'Redirect to GitHub OAuth Page',
    explanation:
      'The browser hits /auth/github on your server. Passport.js middleware intercepts this and responds with a 302 redirect to GitHub\'s authorization URL. The redirect URL includes your app\'s client_id and requested scopes (like user:email).',
    keyPoints: [
      'Your server sends a 302 redirect (not a 200)',
      'The redirect URL goes to github.com/login/oauth/authorize',
      'client_id identifies YOUR app to GitHub (registered in GitHub settings)',
      'scope specifies what data you want (e.g., "user:email" for email access)',
      'state parameter prevents CSRF attacks',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server route (server/index.js)
app.get("/auth/github",
  passport.authenticate("github", {
    scope: ["user:email"]
  })
);

// Passport redirects to:
// https://github.com/login/oauth/authorize
//   ?client_id=YOUR_APP_ID
//   &scope=user:email
//   &redirect_uri=http://localhost:3000/auth/github/callback
//   &state=random_csrf_token`,
      highlight: [2, 3, 4],
    },
    diagram: {
      activeNodes: ['browser', 'server', 'provider'],
      activeEdges: ['browser-to-server', 'server-to-browser'],
      nodeLabels: {
        browser: 'Follows redirect',
        server: '302 → GitHub',
        provider: 'Authorization page',
      },
      edgeLabels: {
        'browser-to-server': 'GET /auth/github',
        'server-to-browser': '302 → github.com/login/oauth/authorize',
      },
      edgeStatuses: {
        'browser-to-server': 'request',
        'server-to-browser': 'redirect',
      },
    },
    devtools: {
      headers: {
        request: { 'Method': 'GET', 'URL': '/auth/github' },
        response: {
          'Status': '302 Found',
          'Location': 'https://github.com/login/oauth/authorize?client_id=...&scope=user:email',
        },
      },
      network: [
        { method: 'GET', url: '/auth/github', status: 302, time: '8ms' },
        { method: 'GET', url: 'github.com/login/oauth/authorize', status: 200, time: '320ms' },
      ],
    },
  },

  // ─── Step 3: User Authorizes on GitHub ───
  {
    title: 'User Authorizes on GitHub',
    explanation:
      'The user is now on GitHub\'s website (not yours). GitHub shows them what permissions your app is requesting. The user clicks "Authorize" to grant access. GitHub then redirects back to YOUR server\'s callback URL with a temporary authorization code.',
    keyPoints: [
      'This page is rendered by GitHub — you have no control over it',
      'The user sees exactly what data your app is requesting',
      'After authorization, GitHub redirects to your callback URL',
      'The callback URL was registered when you created the GitHub OAuth App',
      'The authorization code is SHORT-LIVED (usually 10 minutes)',
    ],
    codeSnippet: {
      language: 'text',
      code: `┌──────────────────────────────────────┐
│         github.com                   │
│                                      │
│   Authorize "AuthViz" ?              │
│                                      │
│   This app wants to:                 │
│   ✓ Read your email address          │
│   ✓ Read your profile info           │
│                                      │
│   [Authorize]   [Cancel]             │
│                                      │
│   Redirecting to:                    │
│   localhost:3000/auth/github/callback │
│   ?code=abc123temporary              │
└──────────────────────────────────────┘`,
    },
    diagram: {
      activeNodes: ['browser', 'provider'],
      activeEdges: ['provider-to-browser'],
      nodeLabels: {
        browser: 'User clicks Authorize',
        provider: 'Generates auth code',
      },
      edgeLabels: { 'provider-to-browser': '302 → callback?code=abc123' },
      edgeStatuses: { 'provider-to-browser': 'redirect' },
    },
    devtools: {
      headers: {
        response: {
          'Status': '302 Found (from GitHub)',
          'Location': 'http://localhost:3000/auth/github/callback?code=abc123temporary',
        },
      },
      network: [
        { method: 'GET', url: '/auth/github', status: 302, time: '8ms' },
        { method: 'GET', url: 'github.com/login/oauth/authorize', status: 200, time: '320ms' },
        { method: 'GET', url: '/auth/github/callback?code=abc123', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 4: Server Exchanges Code for Token ───
  {
    title: 'Server Exchanges Code for Access Token',
    explanation:
      'This is the critical server-to-server exchange. Your server receives the authorization code and exchanges it with GitHub for an access token. This happens server-to-server — the browser is NOT involved. The client_secret is used here (never exposed to the browser).',
    keyPoints: [
      'The code → token exchange happens SERVER-TO-SERVER (not through the browser)',
      'Your server sends: code + client_id + client_secret to GitHub\'s token endpoint',
      'client_secret is like a password — NEVER expose it to the client',
      'GitHub responds with an access_token that can call GitHub\'s API',
      'Passport.js handles this entire exchange automatically',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Passport.js handles this automatically:
// 1. Receives callback: /auth/github/callback?code=abc123
// 2. Makes server-to-server POST to GitHub:

// POST https://github.com/login/oauth/access_token
// {
//   client_id: process.env.CLIENT_ID,
//   client_secret: process.env.CLIENT_SECRET,
//   code: "abc123temporary"
// }

// 3. GitHub responds with:
// { access_token: "gho_xxxx...", token_type: "bearer" }

// 4. Passport uses the token to fetch user profile:
// GET https://api.github.com/user
// Authorization: Bearer gho_xxxx...`,
      highlight: [5, 6, 7, 8, 9, 13],
    },
    diagram: {
      activeNodes: ['server', 'provider'],
      activeEdges: ['server-to-provider'],
      nodeLabels: {
        server: 'Sends code + secret',
        provider: 'Returns access_token',
      },
      edgeLabels: { 'server-to-provider': 'POST /oauth/access_token (server-to-server)' },
      edgeStatuses: { 'server-to-provider': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Note': 'This is a SERVER-TO-SERVER request (invisible to browser)',
          'Method': 'POST',
          'URL': 'https://github.com/login/oauth/access_token',
          'Body': '{ client_id, client_secret, code }',
        },
        response: {
          'access_token': 'gho_xxxxxxxxxxxx',
          'token_type': 'bearer',
          'scope': 'user:email',
        },
      },
      network: [
        { method: 'GET', url: '/auth/github', status: 302, time: '8ms' },
        { method: 'GET', url: '/auth/github/callback?code=abc123', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 5: Passport Callback — User Profile ───
  {
    title: 'Passport Fetches User Profile',
    explanation:
      'Passport uses the GitHub access token to fetch the user\'s profile from GitHub\'s API. It then calls your verify callback function where you can find or create the user in YOUR database. This is where the GitHub user is linked to your app\'s user.',
    keyPoints: [
      'Passport calls GitHub API with the access_token to get user profile',
      'Your verify callback receives: accessToken, refreshToken, profile',
      'You decide what to do: create user? link to existing account? reject?',
      'The profile contains: id, username, displayName, emails, photos',
      'After verification, Passport serializes the user into the session',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Passport strategy configuration
new GitHubStrategy({
  clientID: process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  callbackURL: "/auth/github/callback"
}, async (accessToken, refreshToken, profile, done) => {
  
  // Find or create user in YOUR database
  let user = await pool.query(
    'SELECT * FROM users WHERE github_id = $1',
    [profile.id]
  );
  
  if (!user.rows.length) {
    user = await pool.query(
      'INSERT INTO users (github_id, name, email) VALUES ($1, $2, $3)',
      [profile.id, profile.displayName, profile.emails?.[0]?.value]
    );
  }
  
  done(null, user.rows[0]);  // Serialize to session
});`,
      highlight: [6, 9, 10, 15, 16, 21],
    },
    diagram: {
      activeNodes: ['server', 'provider', 'database'],
      activeEdges: ['server-to-provider', 'server-to-db'],
      nodeLabels: {
        server: 'Passport verify callback',
        provider: 'Returns user profile',
        database: 'Find or create user',
      },
      edgeLabels: {
        'server-to-provider': 'GET /user (with access_token)',
        'server-to-db': 'INSERT/SELECT user',
      },
      edgeStatuses: {
        'server-to-provider': 'request',
        'server-to-db': 'request',
      },
    },
    devtools: {
      headers: {
        request: {
          'Note': 'Server → GitHub API',
          'Method': 'GET',
          'URL': 'https://api.github.com/user',
          'Authorization': 'Bearer gho_xxxxxxxxxxxx',
        },
      },
      network: [
        { method: 'GET', url: '/auth/github', status: 302, time: '8ms' },
        { method: 'GET', url: '/auth/github/callback?code=abc123', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 6: Session Created + Redirect ───
  {
    title: 'Session Created → Redirect Home',
    explanation:
      'Passport serializes the user into a session (using express-session, just like session auth!). The server then redirects the browser to the frontend app. The user now has a session cookie — they\'re logged in.',
    keyPoints: [
      'OAuth uses sessions under the hood (via Passport + express-session)',
      'passport.serializeUser() stores user.id in the session',
      'passport.deserializeUser() retrieves the full user on each request',
      'The redirect goes to your frontend (e.g., http://localhost:5173)',
      'The user now has a connect.sid cookie (same as session auth!)',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Callback route handles the response
app.get("/auth/github/callback",
  passport.authenticate("github", {
    failureRedirect: "/login"
  }),
  (req, res) => {
    // req.user is now available (from deserializeUser)
    res.redirect("http://localhost:5173");
  }
);

// Passport session serialization
passport.serializeUser((user, done) => {
  done(null, user.id);  // Store only ID in session
});

passport.deserializeUser(async (id, done) => {
  const user = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  done(null, user.rows[0]);
});`,
      highlight: [3, 8, 14],
    },
    diagram: {
      activeNodes: ['server', 'browser'],
      activeEdges: ['server-to-browser'],
      nodeLabels: {
        server: 'Creates session → redirect',
        browser: 'Receives cookie + redirect',
      },
      nodeMiddleware: { server: 'passport.serializeUser → session' },
      edgeLabels: { 'server-to-browser': '302 → localhost:5173 + Set-Cookie' },
      edgeStatuses: { 'server-to-browser': 'redirect' },
    },
    devtools: {
      headers: {
        response: {
          'Status': '302 Found',
          'Location': 'http://localhost:5173',
          'Set-Cookie': 'connect.sid=s%3Axyz789...; Path=/; HttpOnly',
        },
      },
      cookies: [
        { name: 'connect.sid', value: 's%3Axyz789...passport_session', httpOnly: true, secure: false, expires: 'Session' },
      ],
      network: [
        { method: 'GET', url: '/auth/github', status: 302, time: '8ms' },
        { method: 'GET', url: '/auth/github/callback?code=abc123', status: 302, time: '450ms' },
      ],
    },
  },

  // ─── Step 7: Authenticated via OAuth Session ───
  {
    title: 'Authenticated via OAuth Session ✅',
    explanation:
      'The user is now authenticated! Their session contains the user ID from YOUR database (linked to their GitHub account). Subsequent requests work exactly like session auth — the browser sends the cookie, the server looks up the session.',
    keyPoints: [
      'The user is authenticated WITHOUT ever entering a password on your site',
      'Under the hood, OAuth uses sessions (same as session auth)',
      'req.user is populated by passport.deserializeUser on every request',
      'To add Google: install passport-google-oauth20 and add another strategy',
      'OAuth is about AUTHORIZATION (granting access) as much as authentication',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Protected route — same as session auth!
app.get("/dashboard", (req, res) => {
  if (req.isAuthenticated()) {  // Passport helper
    res.json({
      user: req.user,  // Full user object from deserializeUser
      // { id, github_id, name, email, ... }
    });
  } else {
    res.status(401).json({ state: "unauthorized" });
  }
});

// The OAuth flow:
// 1. Browser → Your Server → GitHub (redirect)
// 2. User authorizes on GitHub
// 3. GitHub → Your Server (code → token → profile)
// 4. Your Server creates session → Browser (cookie)
// 5. Browser uses cookie for all future requests`,
      highlight: [3, 5],
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['browser-to-server', 'server-to-browser'],
      nodeLabels: {
        browser: 'Authenticated ✅',
        server: 'req.isAuthenticated()',
      },
      edgeLabels: {
        'browser-to-server': 'GET /dashboard + Cookie',
        'server-to-browser': '200 OK { user }',
      },
      edgeStatuses: {
        'browser-to-server': 'request',
        'server-to-browser': 'response',
      },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'GET',
          'URL': '/dashboard',
          'Cookie': 'connect.sid=s%3Axyz789...passport_session',
        },
        response: { 'Status': '200 OK' },
      },
      cookies: [
        { name: 'connect.sid', value: 's%3Axyz789...passport_session', httpOnly: true, secure: false, expires: 'Session' },
      ],
      network: [
        { method: 'GET', url: '/auth/github', status: 302, time: '8ms' },
        { method: 'GET', url: '/auth/github/callback?code=abc123', status: 302, time: '450ms' },
        { method: 'GET', url: '/dashboard', status: 200, time: '35ms' },
      ],
    },
  },
];

export const oauthNodes = [
  {
    id: 'browser',
    type: 'browser',
    position: { x: 50, y: 120 },
    data: { label: 'Browser', sublabel: '' },
  },
  {
    id: 'server',
    type: 'server',
    position: { x: 320, y: 120 },
    data: { label: 'Express Server', sublabel: '' },
  },
  {
    id: 'provider',
    type: 'authProvider',
    position: { x: 590, y: 30 },
    data: { label: 'GitHub', sublabel: '', provider: 'github' },
  },
  {
    id: 'database',
    type: 'database',
    position: { x: 590, y: 220 },
    data: { label: 'PostgreSQL', sublabel: 'users table' },
  },
];

export const oauthEdges = [
  {
    id: 'browser-to-server',
    source: 'browser',
    target: 'server',
    type: 'animated',
    data: { label: '', status: 'request' },
  },
  {
    id: 'server-to-browser',
    source: 'server',
    target: 'browser',
    type: 'animated',
    sourceHandle: 'bottom',
    targetHandle: 'bottom',
    data: { label: '', status: 'response' },
  },
  {
    id: 'server-to-provider',
    source: 'server',
    target: 'provider',
    type: 'animated',
    sourceHandle: 'top',
    targetHandle: 'target-left',
    data: { label: '', status: 'request' },
  },
  {
    id: 'provider-to-browser',
    source: 'provider',
    target: 'browser',
    type: 'animated',
    sourceHandle: 'source-right',
    targetHandle: 'top',
    data: { label: '', status: 'redirect' },
  },
  {
    id: 'server-to-db',
    source: 'server',
    target: 'database',
    type: 'animated',
    sourceHandle: 'bottom',
    targetHandle: 'top',
    data: { label: '', status: 'request' },
  },
];
