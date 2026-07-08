export const sessionSteps = [
  // ─── Step 1: User Opens Login Page ───
  {
    title: 'User Opens Login Page',
    explanation:
      'The user navigates to the login page. At this point, the browser has no session cookie — the user is unauthenticated. The server has not been contacted yet.',
    keyPoints: [
      'No cookies are set initially',
      'The browser renders a login form with email and password fields',
      'No HTTP requests have been made to the auth server yet',
    ],
    codeSnippet: {
      language: 'jsx',
      code: `// Login form component
<form action={formAction}>
  <input type="email" name="email" />
  <input type="password" name="password" />
  <button type="submit">Log In</button>
</form>`,
    },
    diagram: {
      activeNodes: ['browser'],
      activeEdges: [],
      nodeLabels: { browser: 'Renders login form' },
    },
    devtools: {
      headers: null,
      cookies: [],
      network: [],
    },
  },

  // ─── Step 2: User Enters Credentials ───
  {
    title: 'User Enters Credentials',
    explanation:
      'The user types their email and password into the form. The data exists only in the browser\'s memory — nothing has been sent to the server yet. This is a client-side-only action.',
    keyPoints: [
      'Form data stays in the browser until submission',
      'Passwords should always be sent over HTTPS in production',
      'The browser will send the data as a JSON body (not form-encoded) since we use axios',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Form data collected from inputs
const email = formData.get("email");    // "user@example.com"
const password = formData.get("password"); // "••••••••"

// Will be sent as JSON body
{ email: "user@example.com", password: "s3cur3P@ss" }`,
    },
    diagram: {
      activeNodes: ['browser'],
      activeEdges: [],
      nodeLabels: { browser: 'User types credentials' },
    },
    devtools: {
      headers: null,
      cookies: [],
      network: [],
    },
  },

  // ─── Step 3: POST /login Request Sent ───
  {
    title: 'POST /login Request Sent',
    explanation:
      'The browser sends a POST request to the server with the credentials as a JSON body. Notice the Content-Type header is "application/json". The withCredentials flag ensures cookies will be accepted from this cross-origin request.',
    keyPoints: [
      'POST method is used for sending sensitive data (not GET)',
      'Content-Type: application/json tells the server to parse JSON body',
      'withCredentials: true enables cross-origin cookie handling',
      'The password is sent in plaintext over the wire (HTTPS encrypts this in production)',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// axios POST request
const resp = await axios.post(
  "http://localhost:3000/login",
  { email, password }
);

// axios automatically sets:
// Content-Type: application/json
// withCredentials is configured globally`,
      highlight: [2, 3, 4],
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['browser-to-server'],
      nodeLabels: {
        browser: 'Sends POST /login',
        server: 'Receives request',
      },
      edgeLabels: { 'browser-to-server': 'POST /login {email, password}' },
      edgeStatuses: { 'browser-to-server': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'POST',
          'URL': '/login',
          'Content-Type': 'application/json',
          'Origin': 'http://localhost:5173',
          'Cookie': '(none)',
        },
      },
      cookies: [],
      network: [
        { method: 'POST', url: '/login', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 4: Server Validates Credentials ───
  {
    title: 'Server Validates Credentials',
    explanation:
      'The server receives the request and queries PostgreSQL to find the user by email. If found, it uses bcrypt.compare() to verify the password against the stored hash. This is a one-way comparison — the server never sees the original password.',
    keyPoints: [
      'SQL query uses parameterized queries ($1) to prevent SQL injection',
      'bcrypt.compare() is async and computationally expensive by design',
      'The password hash in the DB was created with bcrypt.hash(password, 10) — 10 salt rounds',
      'If the user doesn\'t exist, a 404-like response is returned immediately',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server-side validation (server/index.js)
const checkUser = await pool.query(
  'SELECT id, password FROM users WHERE email = ($1)',
  [email]
);

const hashedPassword = checkUser.rows[0].password;
const isValid = await bcrypt.compare(password, hashedPassword);
// bcrypt internally extracts the salt from the hash`,
      highlight: [2, 3, 7, 8],
    },
    diagram: {
      activeNodes: ['server', 'database'],
      activeEdges: ['server-to-db'],
      nodeLabels: {
        server: 'Queries database',
        database: 'users table',
      },
      nodeQueries: { database: 'SELECT id, password FROM users WHERE email = $1' },
      edgeLabels: { 'server-to-db': 'SELECT ... WHERE email = ?' },
      edgeStatuses: { 'server-to-db': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'POST',
          'URL': '/login',
          'Content-Type': 'application/json',
        },
      },
      cookies: [],
      network: [
        { method: 'POST', url: '/login', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 5: Session Created (Set-Cookie) ───
  {
    title: 'Session Created — Set-Cookie',
    explanation:
      'Password matches! The server creates a session by setting req.session.userId. Express-session middleware automatically: (1) generates a unique session ID, (2) stores the session data server-side in memory, (3) sends the session ID to the browser via a Set-Cookie header.',
    keyPoints: [
      'req.session.userId = id — this is all you need to create a session',
      'express-session generates a signed cookie called "connect.sid"',
      'Session data (userId) is stored on the SERVER, not in the cookie',
      'The cookie only contains the session ID (an opaque reference)',
      'HttpOnly is not set by default in express-session — this is a security concern',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server creates session
if (isValidPassword) {
  req.session.userId = id;  // ← This triggers Set-Cookie
  return res.json({
    code: 200,
    state: "success"
  });
}

// Behind the scenes, express-session does:
// 1. sid = generateUniqueId()
// 2. store.set(sid, { userId: id })
// 3. res.setHeader('Set-Cookie', 'connect.sid=s:' + sid)`,
      highlight: [3],
    },
    diagram: {
      activeNodes: ['server', 'browser'],
      activeEdges: ['server-to-browser'],
      nodeLabels: {
        server: 'Creates session',
        browser: 'Receives Set-Cookie',
      },
      nodeMiddleware: { server: 'express-session → Set-Cookie' },
      edgeLabels: { 'server-to-browser': '200 OK + Set-Cookie: connect.sid=...' },
      edgeStatuses: { 'server-to-browser': 'response' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'POST',
          'URL': '/login',
          'Content-Type': 'application/json',
        },
        response: {
          'Status': '200 OK',
          'Set-Cookie': 'connect.sid=s%3A_abc123xyz.signature; Path=/; HttpOnly',
          'Content-Type': 'application/json',
        },
      },
      cookies: [
        {
          name: 'connect.sid',
          value: 's%3A_abc123xyz.signature',
          httpOnly: false,
          secure: false,
          expires: 'Session',
        },
      ],
      network: [
        { method: 'POST', url: '/login', status: 200, time: '120ms' },
      ],
    },
  },

  // ─── Step 6: Authenticated Request ───
  {
    title: 'GET /dashboard — Authenticated',
    explanation:
      'Now the browser makes a request to a protected route. The browser AUTOMATICALLY attaches the connect.sid cookie to every request to the same origin. The server\'s requireLogin middleware reads req.session.userId to verify the session is valid.',
    keyPoints: [
      'Browsers automatically send cookies for matching domains — you don\'t write code for this',
      'The Cookie header is added by the browser, not by your JavaScript code',
      'requireLogin middleware checks req.session.userId exists',
      'express-session looks up the session ID in its store and hydrates req.session',
      'This is why session auth is "stateful" — the server must store session data',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server middleware checks the session
const requireLogin = (req, res, next) => {
  if (req.session && req.session.userId) {
    next();  // ✅ Session valid, proceed
  } else {
    res.status(401).json({
      code: 401,
      state: "unauthorized - please login"
    });
  }
};

// Route uses the middleware
app.get("/dashboard", requireLogin, (req, res) => {
  res.json({ state: "success on getting dashboard" });
});`,
      highlight: [3, 4, 14],
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['browser-to-server'],
      nodeLabels: {
        browser: 'Cookie auto-attached',
        server: 'requireLogin middleware',
      },
      nodeMiddleware: { server: 'req.session.userId → ✅ valid' },
      edgeLabels: { 'browser-to-server': 'GET /dashboard + Cookie: connect.sid' },
      edgeStatuses: { 'browser-to-server': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'GET',
          'URL': '/dashboard',
          'Cookie': 'connect.sid=s%3A_abc123xyz.signature',
        },
      },
      cookies: [
        {
          name: 'connect.sid',
          value: 's%3A_abc123xyz.signature',
          httpOnly: false,
          secure: false,
          expires: 'Session',
        },
      ],
      network: [
        { method: 'POST', url: '/login', status: 200, time: '120ms' },
        { method: 'GET', url: '/dashboard', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 7: Dashboard Accessible ───
  {
    title: 'Dashboard Accessible — 200 OK',
    explanation:
      'The server confirms the session is valid and returns the dashboard data. The entire flow is complete. Session-based auth is "stateful" because the server must store and look up session data for every request.',
    keyPoints: [
      'Session auth is the simplest to implement but requires server-side storage',
      'Sessions don\'t scale horizontally easily — each server needs access to the session store',
      'In production, use Redis or a database for session storage instead of in-memory',
      'Sessions are automatically invalidated when the browser closes (unless maxAge is set)',
      'This is why JWT became popular — it\'s stateless and scales better',
    ],
    codeSnippet: {
      language: 'json',
      code: `// Server response
{
  "state": "success on getting dashboard"
}

// The full cycle:
// 1. POST /login     → Server creates session, sends cookie
// 2. GET /dashboard  → Browser sends cookie, server validates
// 3. No token management needed on the client side!`,
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['server-to-browser'],
      nodeLabels: {
        browser: 'Dashboard rendered',
        server: '200 OK response',
      },
      edgeLabels: { 'server-to-browser': '200 OK { "state": "success" }' },
      edgeStatuses: { 'server-to-browser': 'response' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'GET',
          'URL': '/dashboard',
          'Cookie': 'connect.sid=s%3A_abc123xyz.signature',
        },
        response: {
          'Status': '200 OK',
          'Content-Type': 'application/json',
        },
      },
      cookies: [
        {
          name: 'connect.sid',
          value: 's%3A_abc123xyz.signature',
          httpOnly: false,
          secure: false,
          expires: 'Session',
        },
      ],
      network: [
        { method: 'POST', url: '/login', status: 200, time: '120ms' },
        { method: 'GET', url: '/dashboard', status: 200, time: '45ms' },
      ],
    },
  },
];

// Base diagram layout for Session Auth (3 nodes: Browser → Server → Database)
export const sessionNodes = [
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
    data: { label: 'PostgreSQL', sublabel: 'users table' },
  },
];

export const sessionEdges = [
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
