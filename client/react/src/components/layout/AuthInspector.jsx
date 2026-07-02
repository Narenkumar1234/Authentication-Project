import { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal as TerminalIcon, 
  Activity, 
  Database, 
  Globe, 
  Cpu, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff, 
  ChevronRight, 
  Trash2,
  Server,
  FileJson,
  Layers,
  Code as CodeIcon,
  User as UserIcon,
  ShieldAlert
} from 'lucide-react';
import { useLogger } from '../../context/LoggerContext';

const NODE_POSITIONS = {
  'Client': { x: 70, y: 70, label: 'Client (React)', icon: Cpu },
  'OAuth Provider': { x: 290, y: 70, label: 'OAuth Identity', icon: Globe },
  'Server': { x: 180, y: 210, label: 'Server (Node)', icon: Server },
  'Database': { x: 180, y: 350, label: 'Database (PG)', icon: Database }
};

// Vanilla JWT helper
function decodeJwt(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    const signature = parts[2];
    return { header, payload, signature };
  } catch (e) {
    return null;
  }
}

export default function AuthInspector() {
  const { logs, clearLogs } = useLogger();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('flow'); // 'flow' | 'network' | 'storage' | 'jwt' | 'db' | 'logs'
  const [selectedTx, setSelectedTx] = useState(null);
  const [showSecrets, setShowSecrets] = useState(false);
  const [customJwtInput, setCustomJwtInput] = useState('');
  
  const [storageState, setStorageState] = useState({
    sessionStorage: {},
    localStorage: {},
    cookies: []
  });
  const [packets, setPackets] = useState([]);
  const logsBottomRef = useRef(null);

  // Auto-scroll logs
  useEffect(() => {
    if (activeTab === 'logs' && logsBottomRef.current) {
      logsBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, activeTab]);

  // Read Storage & Cookies
  const updateStorageState = () => {
    const sStore = {};
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      sStore[key] = sessionStorage.getItem(key);
    }

    const lStore = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      lStore[key] = localStorage.getItem(key);
    }

    const cookieList = document.cookie ? document.cookie.split('; ').map(c => {
      const [name, val] = c.split('=');
      return { name, value: decodeURIComponent(val), httpOnly: false };
    }) : [];

    const httpOnlyCookies = [];
    logs.forEach(log => {
      if (log.text.includes('connect.sid')) {
        if (!httpOnlyCookies.some(c => c.name === 'connect.sid')) {
          httpOnlyCookies.push({ name: 'connect.sid', value: 'connect.sid.s%3A7a9f8f2b...', httpOnly: true });
        }
      }
      if (log.text.includes('jwt_refresh')) {
        if (!httpOnlyCookies.some(c => c.name === 'jwt_refresh')) {
          httpOnlyCookies.push({ name: 'jwt_refresh', value: 'jwt_refresh.eyJhbGciOiJIUzI1NiIs...', httpOnly: true });
        }
      }
    });

    setStorageState({
      sessionStorage: sStore,
      localStorage: lStore,
      cookies: [...cookieList, ...httpOnlyCookies]
    });
  };

  useEffect(() => {
    updateStorageState();
    const interval = setInterval(updateStorageState, 1000);
    return () => clearInterval(interval);
  }, [logs]);

  // Handle Packet animations on new logs
  useEffect(() => {
    if (logs.length === 0) return;
    const latestLog = logs[logs.length - 1];
    
    const fromPos = NODE_POSITIONS[latestLog.from];
    const toPos = NODE_POSITIONS[latestLog.to];

    if (fromPos && toPos && latestLog.from !== latestLog.to) {
      const packetId = Math.random().toString(36).substring(2, 9);
      const newPacket = {
        id: packetId,
        from: fromPos,
        to: toPos,
        color: latestLog.status === 'error' ? '#ef4444' : 
               latestLog.status === 'success' ? '#10b981' : 
               latestLog.status === 'network' ? '#f59e0b' : '#6366f1'
      };
      setPackets(prev => [...prev, newPacket]);
      
      setTimeout(() => {
        setPackets(prev => prev.filter(p => p.id !== packetId));
      }, 800);
    }
  }, [logs]);

  // Process HTTP Transactions
  const httpTransactions = useMemo(() => {
    const list = [];
    const requestMap = {};

    logs.forEach(log => {
      if (log.type === 'HTTP') {
        const { direction, method, url, status, headers, body } = log.metadata || {};
        const urlPath = url ? url.replace('http://localhost:3000', '') : '';
        const name = urlPath.split('?')[0] || '/';

        if (direction === 'request') {
          const tx = {
            id: log.id,
            method,
            url,
            name,
            timestamp: log.timestamp,
            status: 'pending',
            requestHeaders: headers || {},
            requestBody: body,
            responseHeaders: null,
            responseBody: null,
            duration: null
          };
          list.push(tx);
          requestMap[`${method}:${url}`] = list.length - 1;
        } else if (direction === 'response') {
          const txIdx = requestMap[`${method}:${url}`];
          if (txIdx !== undefined && list[txIdx]) {
            list[txIdx].status = status || 200;
            list[txIdx].responseHeaders = headers || {};
            list[txIdx].responseBody = body;
            list[txIdx].duration = log.text.match(/\((\d+)ms\)/)?.[1] || null;
          }
        }
      } else if (log.type === 'ERROR' && log.metadata?.direction === 'response') {
        const { method, url, status, headers, body } = log.metadata;
        const txIdx = requestMap[`${method}:${url}`];
        if (txIdx !== undefined && list[txIdx]) {
          list[txIdx].status = status || 500;
          list[txIdx].responseHeaders = headers || {};
          list[txIdx].responseBody = body;
          list[txIdx].duration = log.text.match(/\((\d+)ms\)/)?.[1] || null;
        }
      }
    });

    return list.reverse();
  }, [logs]);

  // Extract latest database queries
  const latestDbQuery = useMemo(() => {
    for (let i = logs.length - 1; i >= 0; i--) {
      if (logs[i].to === 'Database' || logs[i].text.includes('SELECT') || logs[i].text.includes('INSERT')) {
        return logs[i];
      }
    }
    return null;
  }, [logs]);

  // Parse simulated DB Users & Sessions from logs
  const dbSimulatedState = useMemo(() => {
    const users = [];
    const sessions = [];

    logs.forEach(log => {
      // Look for registration INSERT statements or forms
      if (log.text.includes('INSERT INTO users')) {
        const match = log.text.match(/VALUES \('([^']+)',\s*'([^']+)'\)/);
        const email = match ? match[1] : 'user@example.com';
        const hash = match ? match[2] : '$2b$10$HshCompareMockBcryptHash...';
        if (!users.some(u => u.email === email)) {
          users.push({ id: users.length + 1, email, password_hash: hash });
        }
      }
      
      // Look for Session cookie sets
      if (log.text.includes('Set-Cookie: connect.sid')) {
        const sid = 'connect.sid.s%3A7a9f8f2b_t0k...';
        if (!sessions.some(s => s.sid === sid)) {
          sessions.push({
            sid: sid.substring(0, 15) + '...',
            user_id: users.length || 1,
            expires_at: new Date(Date.now() + 24 * 3600 * 1000).toLocaleTimeString()
          });
        }
      }
    });

    // Provide default users if empty so the DB looks populated
    if (users.length === 0) {
      users.push({ id: 1, email: 'admin@auth.edu', password_hash: '$2b$10$vRy9Qx7N...[BcryptHash]' });
    }

    return { users, sessions };
  }, [logs]);

  // Code Snippets based on current route
  const activeCodeSnippet = useMemo(() => {
    const path = location.pathname;
    if (path.includes('session')) {
      return {
        title: 'express-session controller (server/index.js)',
        language: 'javascript',
        code: `app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const checkUser = await pool.query(
    "SELECT id, password FROM users WHERE email = $1", [email]
  );
  if (await bcrypt.compare(password, checkUser.rows[0].password)) {
    // Creates session, saves in DB/store, responds with cookie Set-Cookie header
    req.session.userId = checkUser.rows[0].id;
    return res.json({ code: 200, state: "success" });
  }
});`
      };
    } else if (path.includes('jwt')) {
      return {
        title: 'jwt.sign controller (server/index.js)',
        language: 'javascript',
        code: `app.post("/loginjwt", async (req, res) => {
  const { email, password } = req.body;
  const user = await findUser(email);
  if (await bcrypt.compare(password, user.password)) {
    // Signs access token with user details
    const token = jwt.sign(
      { userId: user.id }, 
      JWT_BEARER_SECRET, 
      { expiresIn: '1h' }
    );
    // Returns token in JSON body, client stores in state/LocalStorage
    return res.json({ code: 200, state: "success", token });
  }
});`
      };
    } else if (path.includes('refresh')) {
      return {
        title: 'Access & Refresh rotation (server/index.js)',
        language: 'javascript',
        code: `app.post("/loginCookieRefresh", async (req, res) => {
  const accessToken = jwt.sign({ userId }, ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId }, REFRESH_SECRET, { expiresIn: '7d' });

  // Set long-lived Refresh Token in secure HttpOnly cookie
  res.cookie('jwt_refresh', refreshToken, {
    httpOnly: true,
    secure: false, // true in prod
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  // Short-lived Access Token returned in body
  return res.json({ code: 200, accessToken });
});`
      };
    } else {
      return {
        title: 'Passport.js OAuth2 callback (server/index.js)',
        language: 'javascript',
        code: `passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "http://localhost:3000/auth/github/callback"
  }, 
  async function (accessToken, refreshToken, profile, done) {
    // Callback registers user, signs state, redirects back to Client app
    const user = await findOrCreateGithubUser(profile);
    return done(null, user);
  }
));`
      };
    }
  }, [location.pathname]);

  // Decode JWT if available in storage or selected network call
  const activeJwtData = useMemo(() => {
    if (customJwtInput) {
      return decodeJwt(customJwtInput);
    }
    
    // Look in storage
    const token = storageState.sessionStorage.accessToken || 
                  storageState.sessionStorage.token || 
                  storageState.localStorage.accessToken ||
                  storageState.localStorage.token;
    if (token) return decodeJwt(token);

    // Look in cookies (JWT)
    const jwtCookie = storageState.cookies.find(c => c.name === 'jwt_refresh');
    if (jwtCookie) return decodeJwt(jwtCookie.value);

    // Look in network transactions
    const loginTx = httpTransactions.find(tx => tx.responseBody && (tx.responseBody.token || tx.responseBody.accessToken));
    if (loginTx) {
      const tok = loginTx.responseBody.token || loginTx.responseBody.accessToken;
      return decodeJwt(tok);
    }

    return null;
  }, [storageState, httpTransactions, customJwtInput]);

  const deleteStorageItem = (type, key) => {
    if (type === 'session') {
      sessionStorage.removeItem(key);
    } else if (type === 'local') {
      localStorage.removeItem(key);
    }
    updateStorageState();
  };

  const corruptStorageItem = (type, key) => {
    if (type === 'session') {
      const val = sessionStorage.getItem(key);
      sessionStorage.setItem(key, val + '_TAMPERED_KEY_ERROR');
    } else if (type === 'local') {
      const val = localStorage.getItem(key);
      localStorage.setItem(key, val + '_TAMPERED_KEY_ERROR');
    }
    updateStorageState();
  };

  return (
    <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 shadow-2xl overflow-hidden font-sans">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800 z-20">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
          <span className="font-mono text-sm font-semibold tracking-wider text-gray-200">DEVELOPER_TOOLS</span>
        </div>
        <button 
          onClick={clearLogs}
          className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-all cursor-pointer"
          title="Clear Logs"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs list (Two rows of 3 columns, clean flat design) */}
      <div className="grid grid-cols-3 border-b border-gray-800 bg-gray-900/60 text-[10px] font-mono tracking-tight font-medium z-20">
        <button 
          onClick={() => setActiveTab('flow')}
          className={`py-3 text-center transition-colors border-r border-b border-gray-800 ${
            activeTab === 'flow' ? 'bg-indigo-500/10 text-indigo-300 border-b-2 border-b-indigo-500' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          🔗 Live Topology
        </button>
        <button 
          onClick={() => setActiveTab('network')}
          className={`py-3 text-center transition-colors border-r border-b border-gray-800 ${
            activeTab === 'network' ? 'bg-indigo-500/10 text-indigo-300 border-b-2 border-b-indigo-500' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          🌐 Network API
        </button>
        <button 
          onClick={() => setActiveTab('storage')}
          className={`py-3 text-center transition-colors border-b border-gray-800 ${
            activeTab === 'storage' ? 'bg-indigo-500/10 text-indigo-300 border-b-2 border-b-indigo-500' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          💾 Storage Jar
        </button>
        <button 
          onClick={() => setActiveTab('jwt')}
          className={`py-3 text-center transition-colors border-r border-gray-800 ${
            activeTab === 'jwt' ? 'bg-indigo-500/10 text-indigo-300 border-b-2 border-b-indigo-500' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          🔑 JWT Decoder
        </button>
        <button 
          onClick={() => setActiveTab('db')}
          className={`py-3 text-center transition-colors border-r border-gray-800 ${
            activeTab === 'db' ? 'bg-indigo-500/10 text-indigo-300 border-b-2 border-b-indigo-500' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          📂 DB & Code
        </button>
        <button 
          onClick={() => setActiveTab('logs')}
          className={`py-3 text-center transition-colors ${
            activeTab === 'logs' ? 'bg-indigo-500/10 text-indigo-300 border-b-2 border-b-indigo-500' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          📋 Console Logs
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto relative min-h-0 bg-gray-950/20">
        {/* Tab 1: Live Flow topology */}
        {activeTab === 'flow' && (
          <div className="p-4 flex flex-col items-center h-full justify-between">
            <div className="w-full text-center mb-1">
              <span className="text-[10px] font-mono text-gray-500 italic block">Interactive Network Nodes</span>
            </div>
            
            {/* SVG Visual Flow Graph */}
            <div className="relative w-full h-[320px] flex justify-center items-center">
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minHeight: '320px' }}>
                <defs>
                  <linearGradient id="grad-client-server" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="grad-oauth-server" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="grad-server-db" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                {/* Connections */}
                <path d={`M ${NODE_POSITIONS['Client'].x} ${NODE_POSITIONS['Client'].y} L ${NODE_POSITIONS['Server'].x} ${NODE_POSITIONS['Server'].y}`} stroke="url(#grad-client-server)" strokeWidth="2" fill="none" strokeDasharray="4,4" />
                <path d={`M ${NODE_POSITIONS['Client'].x} ${NODE_POSITIONS['Client'].y} L ${NODE_POSITIONS['OAuth Provider'].x} ${NODE_POSITIONS['OAuth Provider'].y}`} stroke="rgba(156, 163, 175, 0.2)" strokeWidth="1.5" fill="none" strokeDasharray="3,3" />
                <path d={`M ${NODE_POSITIONS['OAuth Provider'].x} ${NODE_POSITIONS['OAuth Provider'].y} L ${NODE_POSITIONS['Server'].x} ${NODE_POSITIONS['Server'].y}`} stroke="url(#grad-oauth-server)" strokeWidth="1.5" fill="none" strokeDasharray="4,4" />
                <path d={`M ${NODE_POSITIONS['Server'].x} ${NODE_POSITIONS['Server'].y} L ${NODE_POSITIONS['Database'].x} ${NODE_POSITIONS['Database'].y}`} stroke="url(#grad-server-db)" strokeWidth="2" fill="none" strokeDasharray="4,4" />
              </svg>

              {/* Packets */}
              <AnimatePresence>
                {packets.map((packet) => (
                  <motion.circle
                    key={packet.id}
                    r="5"
                    fill={packet.color}
                    className="shadow-lg filter drop-shadow-[0_0_6px_rgba(99,102,241,0.8)]"
                    initial={{ cx: packet.from.x, cy: packet.from.y, opacity: 1 }}
                    animate={{ cx: packet.to.x, cy: packet.to.y, opacity: [1, 1, 0.4] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: "easeInOut" }}
                  />
                ))}
              </AnimatePresence>

              {/* Nodes */}
              {Object.entries(NODE_POSITIONS).map(([nodeName, pos]) => {
                const NodeIcon = pos.icon;
                const isNodeActive = logs.length > 0 && (
                  logs[logs.length - 1].from === nodeName || 
                  logs[logs.length - 1].to === nodeName
                );
                
                return (
                  <motion.div
                    key={nodeName}
                    className="absolute flex flex-col items-center cursor-pointer"
                    style={{ left: pos.x - 22, top: pos.y - 22 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center border transition-all shadow-lg ${
                      isNodeActive 
                        ? 'bg-indigo-950/90 border-indigo-400 ring-2 ring-indigo-500/20 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.4)]' 
                        : 'bg-gray-900/90 border-gray-800 text-gray-400'
                    }`}>
                      <NodeIcon className="w-5 h-5" />
                    </div>
                    <span className="text-[8px] font-mono font-semibold text-gray-400 mt-1 bg-gray-950/80 px-1.5 py-0.25 rounded border border-gray-850 whitespace-nowrap">
                      {nodeName}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {/* Quick Status */}
            <div className="w-full bg-gray-900/60 border border-gray-800/80 rounded-xl p-3 text-[10px] font-mono space-y-1.5">
              <div className="flex justify-between border-b border-gray-800 pb-1.5 mb-1.5 font-bold text-gray-300">
                <span>STATE_SUMMARY</span>
                <span className="text-indigo-400 font-semibold animate-pulse">● STABLE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Storage JWT:</span>
                <span className="text-gray-300 truncate max-w-[170px]">
                  {storageState.sessionStorage.accessToken || storageState.localStorage.accessToken ? 'Active (State)' : 'None'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Cookie Sid:</span>
                <span className="text-gray-300 truncate max-w-[170px]">
                  {storageState.cookies.find(c => c.name === 'connect.sid') ? 'Active (HttpOnly)' : 'None'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">SQL Status:</span>
                <span className="text-emerald-400 truncate max-w-[170px]">
                  {latestDbQuery ? latestDbQuery.text : 'DB Connected'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Network tab */}
        {activeTab === 'network' && (
          <div className="flex flex-col h-full bg-gray-950 font-mono text-[10px] min-h-0">
            <div className="flex-1 overflow-y-auto divide-y divide-gray-900 min-h-0">
              {httpTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-gray-650 italic">
                  <Globe className="w-6 h-6 mb-1 opacity-20" />
                  <span>No HTTP calls recorded</span>
                </div>
              ) : (
                httpTransactions.map(tx => {
                  const isErr = tx.status >= 400 || tx.status === 'error';
                  const isSuccess = tx.status >= 200 && tx.status < 300;
                  return (
                    <div 
                      key={tx.id}
                      onClick={() => setSelectedTx(selectedTx?.id === tx.id ? null : tx)}
                      className={`flex items-center justify-between p-2.5 cursor-pointer transition-colors ${
                        selectedTx?.id === tx.id ? 'bg-indigo-500/10' : 'hover:bg-gray-900/40'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`px-1 rounded text-[8px] font-bold ${
                          tx.method === 'POST' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                          'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                        }`}>
                          {tx.method}
                        </span>
                        <span className="text-gray-300 truncate font-semibold">{tx.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {tx.duration && <span className="text-gray-600 text-[9px]">{tx.duration}ms</span>}
                        <span className={`font-bold text-[9px] ${
                          isErr ? 'text-red-400' : isSuccess ? 'text-green-400' : 'text-amber-400'
                        }`}>
                          {tx.status}
                        </span>
                        <ChevronRight className="w-3 h-3 text-gray-600" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Selected Transaction Inspector Drawer */}
            <AnimatePresence>
              {selectedTx && (
                <motion.div 
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 24, stiffness: 220 }}
                  className="absolute inset-x-0 bottom-0 h-[70%] bg-gray-900 border-t border-gray-800 flex flex-col z-30"
                >
                  <div className="flex items-center justify-between px-3 py-2 bg-gray-950 border-b border-gray-800">
                    <span className="font-bold text-gray-200 truncate max-w-[200px]">{selectedTx.method} {selectedTx.name}</span>
                    <button onClick={() => setSelectedTx(null)} className="text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-800/50 text-[9px] cursor-pointer">
                      Close
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
                    <div>
                      <h4 className="text-[8px] text-indigo-400 font-bold border-b border-gray-800 pb-0.5 mb-1.5 uppercase">General</h4>
                      <div className="space-y-1">
                        <div><span className="text-gray-500">URL:</span> <span className="text-gray-300 break-all">{selectedTx.url}</span></div>
                        <div><span className="text-gray-500">Status:</span> <span className={selectedTx.status >= 400 ? 'text-red-400' : 'text-green-400'}>{selectedTx.status}</span></div>
                      </div>
                    </div>
                    {Object.keys(selectedTx.requestHeaders).length > 0 && (
                      <div>
                        <h4 className="text-[8px] text-indigo-400 font-bold border-b border-gray-800 pb-0.5 mb-1.5 uppercase">Headers</h4>
                        <div className="bg-gray-950 p-2 rounded border border-gray-850 space-y-1 max-h-24 overflow-y-auto">
                          {Object.entries(selectedTx.requestHeaders).map(([k, v]) => (
                            <div key={k} className="flex justify-between break-all text-[9px]">
                              <span className="text-gray-500 font-semibold">{k}:</span>
                              <span className="text-gray-400 text-right truncate max-w-[160px]" title={v}>{v}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedTx.requestBody && (
                      <div>
                        <h4 className="text-[8px] text-indigo-400 font-bold border-b border-gray-800 pb-0.5 mb-1.5 uppercase">Payload</h4>
                        <pre className="bg-gray-950 p-2 rounded border border-gray-850 text-gray-300 overflow-x-auto max-h-24 leading-tight">
                          {JSON.stringify(selectedTx.requestBody, null, 2)}
                        </pre>
                      </div>
                    )}
                    {selectedTx.responseBody && (
                      <div>
                        <h4 className="text-[8px] text-indigo-400 font-bold border-b border-gray-800 pb-0.5 mb-1.5 uppercase">Response</h4>
                        <pre className="bg-gray-950 p-2 rounded border border-gray-850 text-emerald-400 overflow-x-auto max-h-32 leading-tight">
                          {JSON.stringify(selectedTx.responseBody, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Tab 3: Storage tab */}
        {activeTab === 'storage' && (
          <div className="p-3 font-mono text-[10px] space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-1.5">
              <span className="font-bold text-gray-300">Browser Memory Jar</span>
              <button 
                onClick={() => setShowSecrets(!showSecrets)}
                className="flex items-center gap-0.5 text-[9px] text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-900 border border-gray-850 hover:bg-gray-800 transition-colors cursor-pointer"
              >
                {showSecrets ? <EyeOff className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
                {showSecrets ? 'Hide' : 'Reveal'}
              </button>
            </div>

            {/* sessionStorage & localStorage */}
            <div className="space-y-3">
              <h4 className="text-sky-400 font-bold flex items-center gap-1">
                <FileJson className="w-3 h-3" />
                localStorage / sessionStorage
              </h4>
              {Object.keys({ ...storageState.sessionStorage, ...storageState.localStorage }).length > 0 ? (
                <div className="bg-gray-900 border border-gray-800 rounded-lg divide-y divide-gray-850">
                  {Object.entries({ ...storageState.sessionStorage, ...storageState.localStorage }).map(([k, v]) => {
                    const isLocal = storageState.localStorage[k] !== undefined;
                    return (
                      <div key={k} className="p-2 flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 font-semibold">{k} <span className="text-[8px] text-gray-600">({isLocal ? 'local' : 'session'})</span></span>
                          <div className="flex gap-1.5">
                            <button 
                              onClick={() => corruptStorageItem(isLocal ? 'local' : 'session', k)}
                              className="px-1 py-0.25 bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 rounded text-[8px] cursor-pointer"
                              title="Corrupt signature to test verify fails"
                            >
                              Tamper
                            </button>
                            <button 
                              onClick={() => deleteStorageItem(isLocal ? 'local' : 'session', k)}
                              className="text-red-400 hover:text-red-300 font-bold bg-red-500/10 px-1 rounded border border-red-500/20 text-[8px] cursor-pointer"
                            >
                              Del
                            </button>
                          </div>
                        </div>
                        <span className="text-indigo-300 break-all bg-gray-950/60 p-1.5 rounded text-[9px] leading-tight max-h-16 overflow-y-auto">
                          {showSecrets ? v : `${v.substring(0, 24)}...`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-gray-600 bg-gray-900/30 border border-dashed border-gray-850 p-2.5 rounded-lg text-center italic">
                  Token Web Storage is empty
                </div>
              )}
            </div>

            {/* Cookies list */}
            <div className="space-y-2 mt-4">
              <h4 className="text-amber-400 font-bold flex items-center gap-1">
                <Layers className="w-3 h-3" />
                Browser Cookies
              </h4>
              {storageState.cookies.length > 0 ? (
                <div className="bg-gray-900 border border-gray-800 rounded-lg divide-y divide-gray-850">
                  {storageState.cookies.map(cookie => (
                    <div key={cookie.name} className="p-2 flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 font-semibold flex items-center gap-1">
                          {cookie.name}
                          {cookie.httpOnly ? (
                            <Lock className="w-2.5 h-2.5 text-emerald-400" title="HttpOnly: JavaScript cannot touch this!" />
                          ) : (
                            <Unlock className="w-2.5 h-2.5 text-amber-500" title="Accessible: Can be read via JavaScript" />
                          )}
                        </span>
                        {cookie.httpOnly ? (
                          <span className="text-[7.5px] uppercase font-sans tracking-wide text-emerald-500 bg-emerald-500/10 px-1 py-0.25 rounded border border-emerald-500/20">HttpOnly Lock</span>
                        ) : (
                          <button 
                            onClick={() => {
                              document.cookie = `${cookie.name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
                              updateStorageState();
                            }}
                            className="text-red-400 bg-red-500/10 border border-red-500/20 px-1 rounded text-[8px] cursor-pointer"
                          >
                            Del
                          </button>
                        )}
                      </div>
                      <span className="text-gray-400 break-all bg-gray-950/60 p-1.5 rounded text-[9px] leading-tight">
                        {showSecrets ? cookie.value : `${cookie.value.substring(0, 20)}...`}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-gray-650 bg-gray-900/30 border border-dashed border-gray-850 p-2.5 rounded-lg text-center italic">
                  No Active Cookies
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: JWT Decoder */}
        {activeTab === 'jwt' && (
          <div className="p-3 font-mono text-[10px] flex flex-col h-full min-h-0 space-y-3">
            <div className="flex flex-col gap-1.5 shrink-0">
              <span className="font-bold text-gray-300 border-b border-gray-800 pb-1.5 mb-1 block">JSON Web Token Visualizer</span>
              <textarea 
                value={customJwtInput}
                onChange={(e) => setCustomJwtInput(e.target.value)}
                placeholder="Paste your JWT (Header.Payload.Signature) here..."
                className="w-full h-12 bg-gray-950 border border-gray-850 rounded-lg p-1.5 text-[9px] text-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none font-mono placeholder:text-gray-700"
              />
              {customJwtInput && (
                <button 
                  onClick={() => setCustomJwtInput('')}
                  className="text-[8px] text-left text-red-400 hover:text-red-300 underline cursor-pointer"
                >
                  Clear paste (Show active storage token)
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
              {activeJwtData ? (
                <div className="space-y-3">
                  {/* Header */}
                  <div>
                    <span className="text-red-400 font-bold border-b border-red-950 pb-0.5 mb-1 block text-[9px]">HEADER (ALGORITHM & TOKEN TYPE)</span>
                    <pre className="bg-red-950/15 border border-red-900/30 p-2 rounded text-red-300 overflow-x-auto text-[9px] leading-tight">
                      {JSON.stringify(activeJwtData.header, null, 2)}
                    </pre>
                  </div>
                  
                  {/* Payload */}
                  <div>
                    <span className="text-sky-400 font-bold border-b border-sky-950 pb-0.5 mb-1 block text-[9px]">PAYLOAD (DATA CLAIMS)</span>
                    <pre className="bg-sky-950/15 border border-sky-900/30 p-2 rounded text-sky-300 overflow-x-auto text-[9px] leading-tight">
                      {JSON.stringify(activeJwtData.payload, null, 2)}
                    </pre>
                    <div className="mt-1 text-[8px] text-gray-500 space-y-0.5 leading-tight">
                      {activeJwtData.payload.exp && <div><span className="font-semibold">exp:</span> Expiration ({new Date(activeJwtData.payload.exp * 1000).toLocaleTimeString()})</div>}
                      {activeJwtData.payload.userId && <div><span className="font-semibold">userId:</span> Subject User ID ({activeJwtData.payload.userId})</div>}
                    </div>
                  </div>

                  {/* Signature */}
                  <div>
                    <span className="text-emerald-400 font-bold border-b border-emerald-950 pb-0.5 mb-1 block text-[9px]">SIGNATURE (INTEGRITY SEAL)</span>
                    <pre className="bg-emerald-950/15 border border-emerald-900/30 p-2 rounded text-emerald-300 break-all text-[9px] leading-tight">
                      HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  <span className="text-emerald-400 font-semibold" title="Signature matches JWT secret">secret_signature_key</span>
)
                    </pre>
                    <div className="flex items-center gap-1 text-[8.5px] text-emerald-400 mt-1.5 bg-emerald-500/10 border border-emerald-500/20 p-1.5 rounded">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>Signature verified securely on server side. Any payload edits invalidate this seal.</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-gray-650 italic">
                  <ShieldAlert className="w-6 h-6 mb-1 opacity-20" />
                  <span>No JWT Token detected in memory</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: DB & Code */}
        {activeTab === 'db' && (
          <div className="p-3 font-mono text-[9px] space-y-4">
            {/* Simulated PG tables */}
            <div>
              <h4 className="text-emerald-400 font-bold flex items-center gap-1 text-[10px] border-b border-gray-800 pb-1 mb-2">
                <Database className="w-3.5 h-3.5" />
                PostgreSQL Simulated State
              </h4>
              <div className="space-y-3">
                {/* Users Table */}
                <div>
                  <span className="text-gray-500 font-semibold uppercase block mb-1">Table: users</span>
                  <div className="overflow-x-auto rounded-lg border border-gray-800">
                    <table className="w-full text-left bg-gray-900/50">
                      <thead>
                        <tr className="bg-gray-950 text-gray-500 text-[8px] font-bold border-b border-gray-800 uppercase">
                          <th className="p-1.5">id</th>
                          <th className="p-1.5">email</th>
                          <th className="p-1.5">password_hash</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-850">
                        {dbSimulatedState.users.map(user => (
                          <tr key={user.id} className="text-gray-300">
                            <td className="p-1.5">{user.id}</td>
                            <td className="p-1.5 text-indigo-400 font-bold">{user.email}</td>
                            <td className="p-1.5 truncate max-w-[130px]" title={user.password_hash}>{user.password_hash}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Sessions Table */}
                {dbSimulatedState.sessions.length > 0 && (
                  <div>
                    <span className="text-gray-500 font-semibold uppercase block mb-1">Table: sessions</span>
                    <div className="overflow-x-auto rounded-lg border border-gray-800">
                      <table className="w-full text-left bg-gray-900/50">
                        <thead>
                          <tr className="bg-gray-950 text-gray-500 text-[8px] font-bold border-b border-gray-800 uppercase">
                            <th className="p-1.5">session_id</th>
                            <th className="p-1.5">user_id</th>
                            <th className="p-1.5">expires</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-850 text-gray-300">
                          {dbSimulatedState.sessions.map((sess, idx) => (
                            <tr key={idx}>
                              <td className="p-1.5 text-indigo-400">{sess.sid}</td>
                              <td className="p-1.5">{sess.user_id}</td>
                              <td className="p-1.5 text-gray-500">{sess.expires_at}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Code Highlighting */}
            <div>
              <h4 className="text-indigo-400 font-bold flex items-center gap-1 text-[10px] border-b border-gray-800 pb-1 mb-2">
                <CodeIcon className="w-3.5 h-3.5" />
                Active Route Implementation
              </h4>
              <div className="bg-gray-950 border border-gray-850 rounded-lg p-2 overflow-x-auto text-[9.5px]">
                <div className="text-gray-500 border-b border-gray-900 pb-1 mb-1.5 font-semibold text-[8px] tracking-wide uppercase">
                  {activeCodeSnippet.title}
                </div>
                <pre className="text-gray-300 font-mono leading-relaxed select-all">
                  {activeCodeSnippet.code}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Raw Console Logs */}
        {activeTab === 'logs' && (
          <div className="flex flex-col h-full bg-gray-950/40 p-3 font-mono text-[10px] min-h-0 space-y-2 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-gray-650 italic">
                <TerminalIcon className="w-6 h-6 mb-1 opacity-20" />
                <span>Console is empty</span>
              </div>
            ) : (
              logs.map((log) => {
                const isErr = log.type === 'ERROR';
                const isSuccess = log.type === 'SUCCESS';
                const isHttp = log.type === 'HTTP';
                
                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: 5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-2 bg-gray-900/30 border border-gray-900/30 p-1.5 rounded-lg"
                  >
                    <span className="text-gray-600 text-[8px] mt-0.5 whitespace-nowrap">
                      {log.timestamp.toLocaleTimeString([], { hour12: false })}
                    </span>
                    <span className={`font-semibold shrink-0 uppercase text-[8px] px-1 py-0.25 rounded ${
                      isErr ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                      isSuccess ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                      isHttp ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
                      'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {log.type}
                    </span>
                    <span className={`leading-relaxed break-all font-medium ${
                      isErr ? 'text-red-400' : isSuccess ? 'text-green-400' : 'text-gray-300'
                    }`}>
                      {log.text}
                    </span>
                  </motion.div>
                );
              })
            )}
            <div ref={logsBottomRef} />
          </div>
        )}
      </div>
    </div>
  );
}
