export const refreshSteps = [
  // ─── Step 1: The Problem ───
  {
    title: 'The Problem: Token Expiry',
    explanation:
      'Basic JWT auth has a flaw: if a token never expires, a stolen token works forever. If it expires quickly (e.g., 15 minutes), the user must re-login constantly. Refresh tokens solve this by using TWO tokens with different lifetimes.',
    keyPoints: [
      'Access tokens are short-lived (15 min) — limits damage if stolen',
      'Refresh tokens are long-lived (7 days) — stored as HttpOnly cookie',
      'The access token is used for API requests',
      'The refresh token is used ONLY to get new access tokens',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// The two-token architecture:
const accessToken = jwt.sign(
  { email },
  ACCESS_SECRET,
  { expiresIn: "15m" }     // Short-lived!
);

const refreshToken = jwt.sign(
  { email },
  REFRESH_SECRET,
  { expiresIn: "7d" }      // Long-lived, stored as HttpOnly cookie
);`,
      highlight: [5, 12],
    },
    diagram: {
      activeNodes: ['browser'],
      activeEdges: [],
      nodeLabels: { browser: 'Needs two tokens' },
    },
    devtools: {
      headers: null,
      cookies: [],
      storage: { localStorage: {} },
      network: [],
    },
  },

  // ─── Step 2: Login Request ───
  {
    title: 'POST /refresh-login — Request',
    explanation:
      'The login endpoint for refresh-token auth is separate: /refresh-login. The server will respond with BOTH an access token (in the body) and a refresh token (as an HttpOnly cookie).',
    keyPoints: [
      'Same credentials flow as session/JWT auth',
      'Endpoint is /refresh-login',
      'The response will contain two tokens delivered differently',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Client sends login request
const resp = await axios.post(
  "http://localhost:3000/refresh-login",
  { email, password },
  { withCredentials: true }  // ← Needed for HttpOnly cookie
);`,
      highlight: [5],
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['browser-to-server'],
      nodeLabels: {
        browser: 'Sends POST /refresh-login',
        server: 'Receives credentials',
      },
      edgeLabels: { 'browser-to-server': 'POST /refresh-login {email, password}' },
      edgeStatuses: { 'browser-to-server': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'POST',
          'URL': '/refresh-login',
          'Content-Type': 'application/json',
        },
      },
      network: [
        { method: 'POST', url: '/refresh-login', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 3: Server Creates Both Tokens ───
  {
    title: 'Server Creates Access + Refresh Tokens',
    explanation:
      'The server validates credentials, then creates TWO tokens with different secrets and lifetimes. The access token goes in the response body. The refresh token is set as an HttpOnly, Secure cookie — JavaScript cannot read it.',
    keyPoints: [
      'Two DIFFERENT secrets: ACCESS_TOKEN and REFRESH_TOKEN',
      'Access token: short-lived, stored by client JavaScript',
      'Refresh token: long-lived, HttpOnly cookie (invisible to JS)',
      'HttpOnly prevents XSS attacks from stealing the refresh token',
      'The refresh token is stored in the database for revocation',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server creates both tokens
const accessToken = jwt.sign(
  { email }, process.env.ACCESS_TOKEN, { expiresIn: "15m" }
);
const refreshToken = jwt.sign(
  { email }, process.env.REFRESH_TOKEN, { expiresIn: "7d" }
);

// Store refresh token in DB for revocation
await pool.query(
  'UPDATE users SET refresh_token = $1 WHERE email = $2',
  [refreshToken, email]
);

// Send access token in body
res.json({ accessToken });

// Send refresh token as HttpOnly cookie
res.cookie("refreshToken", refreshToken, {
  httpOnly: true,
  secure: true,
  sameSite: "Strict"
});`,
      highlight: [3, 6, 10, 11, 19, 20, 21],
    },
    diagram: {
      activeNodes: ['server', 'database'],
      activeEdges: ['server-to-db'],
      nodeLabels: {
        server: 'Signs both tokens',
        database: 'Stores refresh token',
      },
      nodeMiddleware: { server: 'jwt.sign × 2 (different secrets)' },
      nodeQueries: { database: 'UPDATE users SET refresh_token = $1' },
      edgeLabels: { 'server-to-db': 'UPDATE refresh_token' },
      edgeStatuses: { 'server-to-db': 'request' },
    },
    devtools: {
      headers: {
        request: { 'Method': 'POST', 'URL': '/refresh-login' },
      },
      network: [
        { method: 'POST', url: '/refresh-login', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 4: Tokens Delivered ───
  {
    title: 'Two Tokens Delivered — Two Channels',
    explanation:
      'The response carries tokens via two different channels: the access token in the JSON body (client stores in memory/localStorage), and the refresh token as an HttpOnly Set-Cookie (browser stores automatically, JS can\'t touch it).',
    keyPoints: [
      'Access token: response body → client stores in variable/localStorage',
      'Refresh token: Set-Cookie header → browser stores automatically',
      'JavaScript can NOT read HttpOnly cookies — this is the security benefit',
      'The access token is what you use for API calls',
      'The refresh token is only sent to the /refresh-token endpoint',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Client receives and stores access token
const { accessToken } = resp.data;
localStorage.setItem("access_token", accessToken);

// Refresh token automatically stored by browser
// as an HttpOnly cookie — JS can't see it!
// document.cookie → does NOT show httpOnly cookies

console.log(document.cookie);  
// Output: "" (empty — httpOnly cookies hidden from JS)`,
      highlight: [2, 3],
    },
    diagram: {
      activeNodes: ['server', 'browser'],
      activeEdges: ['server-to-browser'],
      nodeLabels: {
        server: 'Sends both tokens',
        browser: 'Stores access token',
      },
      edgeLabels: { 'server-to-browser': '200 + Set-Cookie: refreshToken (HttpOnly)' },
      edgeStatuses: { 'server-to-browser': 'response' },
    },
    devtools: {
      headers: {
        response: {
          'Status': '200 OK',
          'Set-Cookie': 'refreshToken=eyJ...; HttpOnly; Secure; SameSite=Strict',
          'Content-Type': 'application/json',
        },
      },
      cookies: [
        { name: 'refreshToken', value: 'eyJhbGciOiJIUz...refreshPayload', httpOnly: true, secure: true, expires: '7 days' },
      ],
      storage: {
        localStorage: { 'access_token': 'eyJhbGciOiJIUz...accessPayload' },
      },
      token: {
        raw: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE3MTk4ODAwMDB9.accessSig',
        header: { alg: 'HS256', typ: 'JWT' },
        payload: { email: 'user@example.com', iat: 1719880000, exp: 1719880900 },
        signature: 'accessSig',
      },
      network: [
        { method: 'POST', url: '/refresh-login', status: 200, time: '130ms' },
      ],
    },
  },

  // ─── Step 5: API Request with Access Token ───
  {
    title: 'GET /refresh-dashboard — Access Token',
    explanation:
      'The client uses the access token (from localStorage) in the Authorization header — exactly like basic JWT auth. The refresh cookie is also automatically sent, but the server only checks the Authorization header for this endpoint.',
    keyPoints: [
      'Access token in Authorization header — same as JWT auth',
      'Refresh cookie is sent automatically but ignored by this endpoint',
      'If the access token is valid → 200 OK',
      'If the access token is expired → 401 → client must refresh',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Client sends access token
const token = localStorage.getItem("access_token");

const resp = await axios.get(
  "http://localhost:3000/refresh-dashboard",
  {
    headers: { Authorization: \`Bearer \${token}\` },
    withCredentials: true  // sends refresh cookie too
  }
);`,
      highlight: [7, 8],
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['browser-to-server'],
      nodeLabels: {
        browser: 'Sends access token',
        server: 'Verifies access token',
      },
      nodeMiddleware: { server: 'jwt.verify(accessToken) → ✅' },
      edgeLabels: { 'browser-to-server': 'Authorization: Bearer eyJ... (access)' },
      edgeStatuses: { 'browser-to-server': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'GET',
          'URL': '/refresh-dashboard',
          'Authorization': 'Bearer eyJhbGciOiJIUz... (access token)',
          'Cookie': 'refreshToken=eyJ... (auto-sent)',
        },
      },
      network: [
        { method: 'POST', url: '/refresh-login', status: 200, time: '130ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 200, time: '22ms' },
      ],
    },
  },

  // ─── Step 6: Access Token Expires ───
  {
    title: '⏰ Access Token Expires — 401',
    explanation:
      '15 minutes later, the access token expires. The server returns a 401 Unauthorized. This is EXPECTED behavior — the client should NOT ask the user to log in again. Instead, it silently uses the refresh token to get a new access token.',
    keyPoints: [
      'jwt.verify() throws TokenExpiredError when token is past its exp',
      'The client receives a 401 response',
      'The client should NOT redirect to login — it has a refresh token',
      'This is the key UX benefit: users stay logged in without re-entering credentials',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server rejects expired token
try {
  jwt.verify(accessToken, process.env.ACCESS_TOKEN);
} catch (err) {
  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      state: "access token expired"
    });
  }
}

// Client-side: intercept 401 and refresh
axios.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await refreshAccessToken();  // ← The magic
      return axios(err.config);    // Retry original request
    }
  }
);`,
      highlight: [5, 6, 16, 17, 18],
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['server-to-browser'],
      nodeLabels: {
        browser: 'Receives 401',
        server: 'Token expired!',
      },
      nodeMiddleware: { server: 'TokenExpiredError' },
      edgeLabels: { 'server-to-browser': '401 { state: "access token expired" }' },
      edgeStatuses: { 'server-to-browser': 'error' },
    },
    devtools: {
      headers: {
        response: { 'Status': '401 Unauthorized' },
      },
      network: [
        { method: 'POST', url: '/refresh-login', status: 200, time: '130ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 200, time: '22ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 401, time: '12ms' },
      ],
    },
  },

  // ─── Step 7: Refresh Token Request ───
  {
    title: 'POST /refresh-token — Silent Refresh',
    explanation:
      'The client sends a POST to /refresh-token. No body needed — the refresh token is automatically sent as an HttpOnly cookie. The server verifies the refresh token AND checks it matches the one stored in the database (to support revocation).',
    keyPoints: [
      'No request body — the refresh token is in the cookie',
      'The server verifies the refresh token with REFRESH_SECRET (different key)',
      'The server checks the DB to ensure the token hasn\'t been revoked',
      'This double-check (crypto + DB) enables token revocation',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Client requests token refresh
async function refreshAccessToken() {
  const resp = await axios.post(
    "http://localhost:3000/refresh-token",
    {},                          // Empty body
    { withCredentials: true }    // Sends HttpOnly cookie
  );
  
  const { accessToken } = resp.data;
  localStorage.setItem("access_token", accessToken);
}

// Server verifies refresh token
const refreshToken = req.cookies.refreshToken;
const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

// ALSO check database — supports revocation
const user = await pool.query(
  'SELECT refresh_token FROM users WHERE email = $1',
  [decoded.email]
);
if (user.rows[0].refresh_token !== refreshToken) {
  throw new Error("Token revoked!");
}`,
      highlight: [5, 6, 14, 15, 22, 23],
    },
    diagram: {
      activeNodes: ['browser', 'server', 'database'],
      activeEdges: ['browser-to-server', 'server-to-db'],
      nodeLabels: {
        browser: 'Sends refresh cookie',
        server: 'Verifies refresh token',
        database: 'Checks revocation',
      },
      nodeMiddleware: { server: 'jwt.verify(refreshToken)' },
      nodeQueries: { database: 'SELECT refresh_token WHERE email = ?' },
      edgeLabels: {
        'browser-to-server': 'POST /refresh-token + Cookie',
        'server-to-db': 'Check stored token',
      },
      edgeStatuses: {
        'browser-to-server': 'request',
        'server-to-db': 'request',
      },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'POST',
          'URL': '/refresh-token',
          'Cookie': 'refreshToken=eyJ... (HttpOnly, auto-sent)',
        },
      },
      cookies: [
        { name: 'refreshToken', value: 'eyJhbGciOiJIUz...refreshPayload', httpOnly: true, secure: true, expires: '7 days' },
      ],
      network: [
        { method: 'POST', url: '/refresh-login', status: 200, time: '130ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 401, time: '12ms' },
        { method: 'POST', url: '/refresh-token', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 8: New Access Token Issued ───
  {
    title: 'New Access Token Issued ✅',
    explanation:
      'The refresh token is valid and matches the database! The server issues a brand-new access token (with a fresh 15-minute expiry). The client stores it and retries the original request. The user never noticed anything — seamless UX.',
    keyPoints: [
      'A new access token is generated with a fresh expiry',
      'The old access token is now useless (expired)',
      'The refresh token is NOT regenerated here (token rotation is optional)',
      'The client retries the original request with the new token',
      'This entire flow happens silently — no user interaction needed',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server issues new access token
const newAccessToken = jwt.sign(
  { email: decoded.email },
  process.env.ACCESS_TOKEN,
  { expiresIn: "15m" }
);

res.json({ accessToken: newAccessToken });

// Client stores new token and retries
localStorage.setItem("access_token", newAccessToken);

// The original request is automatically retried
// by the axios interceptor — user notices nothing!`,
      highlight: [2, 3, 4, 5, 11],
    },
    diagram: {
      activeNodes: ['server', 'browser'],
      activeEdges: ['server-to-browser'],
      nodeLabels: {
        server: 'Issues new access token',
        browser: 'Stores new token',
      },
      edgeLabels: { 'server-to-browser': '200 { accessToken: "new-eyJ..." }' },
      edgeStatuses: { 'server-to-browser': 'response' },
    },
    devtools: {
      headers: {
        response: {
          'Status': '200 OK',
          'Content-Type': 'application/json',
        },
      },
      storage: {
        localStorage: { 'access_token': 'eyJhbG...NEW_ACCESS_TOKEN_PAYLOAD' },
      },
      network: [
        { method: 'POST', url: '/refresh-login', status: 200, time: '130ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 401, time: '12ms' },
        { method: 'POST', url: '/refresh-token', status: 200, time: '85ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 200, time: '20ms' },
      ],
    },
  },

  // ─── Step 9: The Full Cycle ───
  {
    title: 'The Complete Refresh Cycle ♻️',
    explanation:
      'The full lifecycle: login → get both tokens → use access token → it expires → silently refresh → get new access token → continue working. This is the industry standard for modern web apps. Companies like Auth0, Firebase, and Supabase all use this pattern.',
    keyPoints: [
      'Access token: short-lived, in memory → limits exposure window',
      'Refresh token: long-lived, HttpOnly cookie → protected from XSS',
      'Token rotation (optional): issue new refresh token on each refresh',
      'Revocation: delete refresh_token from DB to force re-login',
      'This pattern is used by Auth0, Firebase, AWS Cognito, and most modern auth services',
    ],
    codeSnippet: {
      language: 'text',
      code: `The Full Lifecycle:

1. POST /refresh-login    → Get access + refresh tokens
2. GET  /api/resource     → Use access token (15 min window)
3. GET  /api/resource     → 401 - Access token expired!
4. POST /refresh-token    → Use refresh cookie → Get new access
5. GET  /api/resource     → Retry with new access token → 200 ✅
   ... repeat 2-5 for up to 7 days ...
6. POST /refresh-token    → 401 - Refresh token expired!
7. Redirect to login      → User must re-authenticate`,
    },
    diagram: {
      activeNodes: ['browser', 'server', 'database'],
      activeEdges: ['browser-to-server', 'server-to-browser'],
      nodeLabels: {
        browser: 'Full cycle complete',
        server: 'Stateless + revocable',
        database: 'refresh_token stored',
      },
      edgeLabels: { 'browser-to-server': 'Access + Refresh cycle' },
      edgeStatuses: { 'browser-to-server': 'request', 'server-to-browser': 'response' },
    },
    devtools: {
      cookies: [
        { name: 'refreshToken', value: 'eyJhbGciOiJIUz...', httpOnly: true, secure: true, expires: '7 days' },
      ],
      storage: {
        localStorage: { 'access_token': 'eyJhbG...NEWEST_ACCESS_TOKEN' },
      },
      network: [
        { method: 'POST', url: '/refresh-login', status: 200, time: '130ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 200, time: '22ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 401, time: '12ms' },
        { method: 'POST', url: '/refresh-token', status: 200, time: '85ms' },
        { method: 'GET', url: '/refresh-dashboard', status: 200, time: '20ms' },
      ],
    },
  },
];

export const refreshNodes = [
  {
    id: 'browser',
    type: 'browser',
    position: { x: 50, y: 120 },
    data: { label: 'Browser', sublabel: '' },
  },
  {
    id: 'server',
    type: 'server',
    position: { x: 350, y: 120 },
    data: { label: 'Express Server', sublabel: '' },
  },
  {
    id: 'database',
    type: 'database',
    position: { x: 620, y: 120 },
    data: { label: 'PostgreSQL', sublabel: 'users + refresh_token' },
  },
];

export const refreshEdges = [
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
    id: 'server-to-db',
    source: 'server',
    target: 'database',
    type: 'animated',
    data: { label: '', status: 'request' },
  },
];
