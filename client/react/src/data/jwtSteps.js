export const jwtSteps = [
  // ─── Step 1: User Opens Login Page ───
  {
    title: 'User Opens Login Page',
    explanation:
      'The user navigates to the login page. Unlike session auth, JWT auth is completely stateless — the server won\'t need to store anything. The client will be responsible for storing and sending the token.',
    keyPoints: [
      'No cookies or tokens exist initially',
      'JWT auth is "stateless" — the server doesn\'t track sessions',
      'The client will store the token in localStorage after login',
    ],
    codeSnippet: {
      language: 'jsx',
      code: `// JWT Login form — same UI as session auth
<form onSubmit={handleLogin}>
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
      storage: { localStorage: {}, sessionStorage: {} },
      network: [],
    },
  },

  // ─── Step 2: POST /jwt-login Request ───
  {
    title: 'POST /jwt-login — Credentials Sent',
    explanation:
      'The browser sends a POST request with credentials. Notice this is a DIFFERENT endpoint than session auth (/jwt-login vs /login). The server will respond with a JWT token instead of setting a cookie.',
    keyPoints: [
      'Endpoint is /jwt-login — separate from session-based /login',
      'Credentials sent as JSON body (same as session auth)',
      'No withCredentials needed — we won\'t use cookies',
      'The response will contain the token in the JSON body, not in a header',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Client sends credentials
const resp = await axios.post(
  "http://localhost:3000/jwt-login",
  { email, password }
);

// Key difference from session auth:
// No Set-Cookie header — token comes in response body`,
      highlight: [3],
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['browser-to-server'],
      nodeLabels: {
        browser: 'Sends POST /jwt-login',
        server: 'Receives credentials',
      },
      edgeLabels: { 'browser-to-server': 'POST /jwt-login {email, password}' },
      edgeStatuses: { 'browser-to-server': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'POST',
          'URL': '/jwt-login',
          'Content-Type': 'application/json',
        },
      },
      network: [
        { method: 'POST', url: '/jwt-login', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 3: Server Validates & Signs JWT ───
  {
    title: 'Server Creates JWT Token',
    explanation:
      'The server validates credentials against PostgreSQL (same as session auth), then uses jsonwebtoken to create a signed JWT. The token contains the user\'s email as the payload and is signed with a secret key. The token IS the authentication — no server-side session needed.',
    keyPoints: [
      'jwt.sign() creates a token with: header + payload + signature',
      'The payload contains the user email (not sensitive data like passwords)',
      'The secret key (process.env.JWT_KEY) must never be exposed to clients',
      'Anyone with the secret can create valid tokens — protect it!',
      'The token has a built-in expiry (not set here — a security risk)',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server creates and signs JWT (server/index.js)
const isValid = await bcrypt.compare(password, hash);

if (isValid) {
  const token = jwt.sign(
    { email: email },        // Payload — public claims
    process.env.JWT_KEY       // Secret — NEVER expose this
  );
  
  return res.json({
    code: 200,
    token: token              // Token sent in response body
  });
}`,
      highlight: [4, 5, 6, 7, 12],
    },
    diagram: {
      activeNodes: ['server', 'database'],
      activeEdges: ['server-to-db'],
      nodeLabels: {
        server: 'Validates + signs JWT',
        database: 'users table',
      },
      nodeMiddleware: { server: 'jwt.sign({ email }, SECRET)' },
      nodeQueries: { database: 'SELECT * FROM users WHERE email = $1' },
      edgeLabels: { 'server-to-db': 'SELECT ... WHERE email = ?' },
      edgeStatuses: { 'server-to-db': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'POST',
          'URL': '/jwt-login',
          'Content-Type': 'application/json',
        },
      },
      network: [
        { method: 'POST', url: '/jwt-login', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 4: Token Returned to Browser ───
  {
    title: 'JWT Token Sent in Response Body',
    explanation:
      'The server responds with the JWT token in the JSON body. The token has three parts separated by dots: Header (algorithm), Payload (claims like email), and Signature (verification). The client must store this token — the server won\'t remember it.',
    keyPoints: [
      'Token is returned in the response BODY, not as a cookie',
      'The client must explicitly store the token somewhere',
      'Token structure: header.payload.signature (base64 encoded)',
      'The header contains the algorithm (HS256) and type (JWT)',
      'The payload is NOT encrypted — anyone can decode it with base64',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server response
{
  "code": 200,
  "token": "eyJhbGciOiJIUzI1NiIs..."
}

// The client stores the token
const { token } = resp.data;
localStorage.setItem("jwt_token", token);

// ⚠️ localStorage is vulnerable to XSS attacks
// A more secure approach would use httpOnly cookies`,
      highlight: [8, 9],
    },
    diagram: {
      activeNodes: ['server', 'browser'],
      activeEdges: ['server-to-browser'],
      nodeLabels: {
        server: 'Sends JWT in body',
        browser: 'Stores token',
      },
      edgeLabels: { 'server-to-browser': '200 OK { token: "eyJ..." }' },
      edgeStatuses: { 'server-to-browser': 'response' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'POST',
          'URL': '/jwt-login',
          'Content-Type': 'application/json',
        },
        response: {
          'Status': '200 OK',
          'Content-Type': 'application/json',
        },
      },
      storage: {
        localStorage: {
          'jwt_token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE3MTk4ODAwMDB9.abc123signature',
        },
      },
      token: {
        raw: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE3MTk4ODAwMDB9.abc123signature',
        header: { alg: 'HS256', typ: 'JWT' },
        payload: { email: 'user@example.com', iat: 1719880000 },
        signature: 'abc123signature',
      },
      network: [
        { method: 'POST', url: '/jwt-login', status: 200, time: '95ms' },
      ],
    },
  },

  // ─── Step 5: Authenticated Request with Authorization Header ───
  {
    title: 'GET /jwt-dashboard — Authorization Header',
    explanation:
      'For subsequent requests, the client MANUALLY adds the token to the Authorization header. Unlike cookies (which are automatic), the client code must explicitly attach the token. The format is "Bearer <token>" — a standard convention.',
    keyPoints: [
      'Client MUST manually add the Authorization header — browsers don\'t do this automatically',
      '"Bearer" prefix is a convention from RFC 6750 (OAuth 2.0 Bearer Token)',
      'The server reads the header and calls jwt.verify() to validate the signature',
      'If the signature is valid, the payload is trusted without a database lookup',
      'This is why JWT is "stateless" — no session store needed',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Client attaches token to request
const token = localStorage.getItem("jwt_token");

const resp = await axios.get(
  "http://localhost:3000/jwt-dashboard",
  {
    headers: {
      Authorization: \`Bearer \${token}\`  // ← Manual!
    }
  }
);

// Server verifies:
// const token = req.headers.authorization.split(" ")[1];
// const decoded = jwt.verify(token, process.env.JWT_KEY);`,
      highlight: [8],
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['browser-to-server'],
      nodeLabels: {
        browser: 'Sends Authorization header',
        server: 'jwt.verify(token)',
      },
      nodeMiddleware: { server: 'jwt.verify → decoded.email' },
      edgeLabels: { 'browser-to-server': 'GET /jwt-dashboard + Authorization: Bearer eyJ...' },
      edgeStatuses: { 'browser-to-server': 'request' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'GET',
          'URL': '/jwt-dashboard',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIs...',
        },
      },
      storage: {
        localStorage: {
          'jwt_token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE3MTk4ODAwMDB9.abc123signature',
        },
      },
      token: {
        raw: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE3MTk4ODAwMDB9.abc123signature',
        header: { alg: 'HS256', typ: 'JWT' },
        payload: { email: 'user@example.com', iat: 1719880000 },
        signature: 'abc123signature',
      },
      network: [
        { method: 'POST', url: '/jwt-login', status: 200, time: '95ms' },
        { method: 'GET', url: '/jwt-dashboard', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 6: Server Verifies Token ───
  {
    title: 'Server Verifies JWT Signature',
    explanation:
      'The server extracts the token from the Authorization header, splits off "Bearer", and runs jwt.verify(). This checks if the signature was created with the server\'s secret key. If valid, the decoded payload is available without any database query — that\'s the "stateless" magic.',
    keyPoints: [
      'jwt.verify() does THREE things: checks signature, checks expiry, decodes payload',
      'No database query needed — the token IS the proof of identity',
      'If someone tampers with the payload, the signature won\'t match → 401',
      'The server uses the decoded email to identify the user',
      'Stateless = any server instance can verify (great for microservices)',
    ],
    codeSnippet: {
      language: 'javascript',
      code: `// Server middleware (server/index.js)
app.get("/jwt-dashboard", (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader.split(" ")[1]; // Remove "Bearer "
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_KEY);
    // decoded = { email: "user@example.com", iat: ... }
    
    res.json({
      code: 200,
      state: "success",
      email: decoded.email     // From token, NOT from DB
    });
  } catch (err) {
    res.status(401).json({ state: "invalid token" });
  }
});`,
      highlight: [4, 7, 13],
    },
    diagram: {
      activeNodes: ['server'],
      activeEdges: [],
      nodeLabels: {
        server: 'Verifies signature ✅',
      },
      nodeMiddleware: { server: 'jwt.verify() → { email: "user@..." }' },
    },
    devtools: {
      headers: {
        request: {
          'Method': 'GET',
          'URL': '/jwt-dashboard',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIs...',
        },
      },
      token: {
        raw: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE3MTk4ODAwMDB9.abc123signature',
        header: { alg: 'HS256', typ: 'JWT' },
        payload: { email: 'user@example.com', iat: 1719880000 },
        signature: 'abc123signature',
      },
      network: [
        { method: 'POST', url: '/jwt-login', status: 200, time: '95ms' },
        { method: 'GET', url: '/jwt-dashboard', status: '...', time: 'pending' },
      ],
    },
  },

  // ─── Step 7: Dashboard Response ───
  {
    title: 'Dashboard Accessible — 200 OK',
    explanation:
      'The token is valid! The server responds with the dashboard data. The key difference from session auth: NO database lookup was needed to verify identity, NO server-side state was checked. The JWT itself proved who the user is.',
    keyPoints: [
      'Session auth: cookie → server looks up session store → identity',
      'JWT auth: token → server verifies signature → identity from payload',
      'JWT scales horizontally — any server with the secret key can verify',
      'Downside: you can\'t easily invalidate a JWT before it expires',
      'Downside: tokens in localStorage are vulnerable to XSS attacks',
    ],
    codeSnippet: {
      language: 'json',
      code: `// Server response
{
  "code": 200,
  "state": "success",
  "email": "user@example.com"
}

// Session Auth vs JWT Auth comparison:
// Session: server stores data   → stateful  → hard to scale
// JWT:     client stores token  → stateless → easy to scale`,
    },
    diagram: {
      activeNodes: ['browser', 'server'],
      activeEdges: ['server-to-browser'],
      nodeLabels: {
        browser: 'Dashboard rendered',
        server: '200 OK',
      },
      edgeLabels: { 'server-to-browser': '200 OK { email, state: "success" }' },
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
        localStorage: {
          'jwt_token': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE3MTk4ODAwMDB9.abc123signature',
        },
      },
      network: [
        { method: 'POST', url: '/jwt-login', status: 200, time: '95ms' },
        { method: 'GET', url: '/jwt-dashboard', status: 200, time: '18ms' },
      ],
    },
  },
];

export const jwtNodes = [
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

export const jwtEdges = [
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
