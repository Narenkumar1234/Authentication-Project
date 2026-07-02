import React, { useState, useEffect } from 'react';
import axios from 'axios';
import InteractiveStepLayout from '../layout/InteractiveStepLayout';
import { AlertCircle, CheckCircle, ShieldAlert, Key } from 'lucide-react';

export default function InteractiveSession() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [email, setEmail] = useState('student@learning.org');
  const [password, setPassword] = useState('auth123');
  const [message, setMessage] = useState('');
  const [statusType, setStatusType] = useState('info'); // 'info' | 'success' | 'error'

  // Exploit States
  const [isExploitActive, setIsExploitActive] = useState(false);
  const [exploitType, setExploitType] = useState('');

  // Simulated Telemetry (DevTools state)
  const [networkRequests, setNetworkRequests] = useState([]);
  const [cookies, setCookies] = useState([]);
  const [localStorageData, setLocalStorageData] = useState({});
  const [databaseUsers, setDatabaseUsers] = useState([
    { id: 1, email: 'student@learning.org', passwordHash: '$2b$10$hashedstudentpassword123456789' }
  ]);
  const [databaseSessions, setDatabaseSessions] = useState([]);

  // Sequence Steps definition
  const steps = [
    {
      title: 'Submit Credentials Form',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'POST /login',
      description: 'The browser client sends a POST request to /login containing the email and plaintext password in the request body.',
    },
    {
      title: 'Database User Lookup',
      sender: 'server',
      receiver: 'db',
      type: 'request',
      label: 'SELECT * FROM users WHERE email = ?',
      description: 'The server receives the credentials and queries the database users table to find a matching email address.',
    },
    {
      title: 'Store Session ID',
      sender: 'server',
      receiver: 'db',
      type: 'request',
      label: 'INSERT INTO sessions (sid, userId)',
      description: 'After comparing the Bcrypt hash successfully, the server creates a unique session ID (sid) and stores the session record in the session table.',
    },
    {
      title: 'Send Cookie Response',
      sender: 'server',
      receiver: 'client',
      type: 'response',
      label: '200 OK + Set-Cookie: connect.sid',
      description: 'The server replies with a 200 success response and appends a "Set-Cookie" header containing the session ID. The browser automatically places it into its local cookie jar.',
    },
    {
      title: 'Request Protected Resource',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'GET /dashboard',
      description: 'When the student navigates to a protected dashboard route, the browser automatically appends the connect.sid cookie in the "Cookie" request header.',
    },
    {
      title: 'Server Session Verification',
      sender: 'server',
      receiver: 'db',
      type: 'request',
      label: 'SELECT * FROM sessions WHERE sid = ?',
      description: 'The server parses the connect.sid cookie from incoming headers, looks up the session ID in the sessions table, validates expiration, and yields dashboard data.',
    },
  ];

  // Exploit sequence steps (for CSRF simulation)
  const csrfSteps = [
    {
      title: 'Victim Visits Malicious Site',
      sender: 'client',
      receiver: 'hacker',
      type: 'request',
      label: 'GET evil-site.org/win-iphone',
      description: 'The authenticated user is lured to click a link to a third-party malicious domain.',
      isSecure: false,
    },
    {
      title: 'Malicious Site Triggers Auto-Submit Form',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'POST /transfer-funds (Cookie auto-attached)',
      description: 'The malicious site contains an auto-submit hidden form targetting the victim API. The browser automatically includes the victim session cookie!',
      isSecure: false,
    },
    {
      title: 'Server Executes Hijacked Request',
      sender: 'server',
      receiver: 'db',
      type: 'request',
      label: 'UPDATE accounts SET balance = balance - 1000',
      description: 'Because the session cookie was present and validated, the server process completes the unauthorized transaction, thinking it was the user.',
      isSecure: false,
    },
  ];

  const activeSteps = isExploitActive ? csrfSteps : steps;

  // Initialize cookies list
  useEffect(() => {
    if (!isLiveMode) {
      // Set a mock session cookie if logged in
      if (databaseSessions.length > 0) {
        setCookies([
          { name: 'connect.sid', value: databaseSessions[0].sessionId, httpOnly: true, secure: false, sameSite: 'Lax' }
        ]);
      } else {
        setCookies([]);
      }
    }
  }, [databaseSessions, isLiveMode]);

  // Handle Mock Login
  const handleMockLogin = (e) => {
    e.preventDefault();
    setNetworkRequests([]);
    setCurrentStepIndex(0);

    const mockSid = 's%3A_z2K07fR9aLmQxYz987654321';
    
    // Step 1: Client sends POST /login
    const req1 = {
      id: 1,
      method: 'POST',
      url: '/login',
      requestBody: { email, password },
      requestHeaders: { 'Content-Type': 'application/json' },
    };

    setTimeout(() => {
      // Step 2: Database lookup
      setCurrentStepIndex(1);
      req1.status = 'Pending...';
      setNetworkRequests([req1]);
    }, 800);

    setTimeout(() => {
      // Step 3: Insert session
      setCurrentStepIndex(2);
      setDatabaseSessions([
        { sessionId: mockSid, userId: 1, expires: new Date(Date.now() + 3600 * 1000).toLocaleTimeString() }
      ]);
    }, 1600);

    setTimeout(() => {
      // Step 4: Server replies Set-Cookie
      setCurrentStepIndex(3);
      const req1Updated = {
        ...req1,
        status: 200,
        responseHeaders: {
          'Set-Cookie': `connect.sid=${mockSid}; Path=/; HttpOnly; SameSite=Lax`,
        },
        responseBody: { code: 200, state: 'success' },
      };
      setNetworkRequests([req1Updated]);
      setMessage('Successfully logged in (Session Established)!');
      setStatusType('success');
    }, 2400);
  };

  // Handle Mock Dashboard query
  const handleMockFetchDashboard = () => {
    if (databaseSessions.length === 0) {
      setMessage('Access Denied: No session cookie stored on client!');
      setStatusType('error');
      return;
    }

    setCurrentStepIndex(4);
    const req = {
      id: Date.now(),
      method: 'GET',
      url: '/dashboard',
      requestHeaders: {
        'Cookie': `connect.sid=${databaseSessions[0].sessionId}`,
      },
    };
    setNetworkRequests((prev) => [req, ...prev]);

    setTimeout(() => {
      setCurrentStepIndex(5);
    }, 1000);

    setTimeout(() => {
      setNetworkRequests((prev) => {
        const updated = [...prev];
        updated[0] = {
          ...updated[0],
          status: 200,
          responseBody: { state: 'success on getting dashboard' },
        };
        return updated;
      });
      setMessage('Dashboard access granted! (Valid Session)');
      setStatusType('success');
    }, 2000);
  };

  // Logout Session
  const handleMockLogout = () => {
    setDatabaseSessions([]);
    setNetworkRequests([]);
    setCurrentStepIndex(0);
    setMessage('Logged out. Session terminated.');
    setStatusType('info');
  };

  // Trigger CSRF Exploit Simulation
  const handleTriggerExploit = (type) => {
    if (databaseSessions.length === 0) {
      setMessage('To simulate a CSRF attack, log in first so a session cookie exists in the jar.');
      setStatusType('error');
      return;
    }
    setIsExploitActive(true);
    setExploitType(type);
    setCurrentStepIndex(0);
    setNetworkRequests([]);

    // CSRF Exploit Sequence
    const req1 = {
      id: 101,
      method: 'GET',
      url: 'evil-site.org/win-iphone',
      status: 200,
    };
    setNetworkRequests([req1]);

    setTimeout(() => {
      setCurrentStepIndex(1);
      const req2 = {
        id: 102,
        method: 'POST',
        url: '/transfer-funds',
        requestHeaders: {
          'Cookie': `connect.sid=${databaseSessions[0].sessionId}`,
          'Referer': 'http://evil-site.org',
        },
        requestBody: { toAccount: 'HackerAccount_404', amount: 1000 },
      };
      setNetworkRequests((prev) => [req2, ...prev]);
    }, 1500);

    setTimeout(() => {
      setCurrentStepIndex(2);
      setNetworkRequests((prev) => {
        const updated = [...prev];
        updated[0] = {
          ...updated[0],
          status: 200,
          responseBody: { success: true, transferId: 'TXN98765432' },
        };
        return updated;
      });
      setMessage('EXPLOIT COMPLETE: Attacker successfully transferred $1000! Notice that the browser auto-attached your connect.sid cookie to the cross-site request because SameSite was Lax/None!');
      setStatusType('error');
    }, 3000);
  };

  const handleResetExploit = () => {
    setIsExploitActive(false);
    setExploitType('');
    setCurrentStepIndex(0);
    setNetworkRequests([]);
  };

  return (
    <InteractiveStepLayout
      title="Session-Based Authentication"
      description="Learn cookie-based stateful validation: from credentials verification to session database lookup and CSRF attack vectors."
      authType="session"
      steps={activeSteps}
      currentStepIndex={currentStepIndex}
      setCurrentStepIndex={setCurrentStepIndex}
      isExploitActive={isExploitActive}
      exploitType={exploitType}
      onTriggerExploit={handleTriggerExploit}
      onResetExploit={handleResetExploit}
      networkRequests={networkRequests}
      cookies={cookies}
      localStorageData={localStorageData}
      databaseUsers={databaseUsers}
      databaseSessions={databaseSessions}
      activeJwt=""
    >
      {/* Sandbox Body Content */}
      <div className="flex flex-col gap-5 text-sm">
        
        {/* Course Info Alerts */}
        <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex gap-2">
          <AlertCircle size={16} className="text-indigo-400 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            <strong>Stateful Pattern:</strong> The server holds the session record in memory/database. The client only stores a random <code>Session ID</code> in a cookie. For every request, the server reads the cookie and queries the store.
          </p>
        </div>

        {/* Credentials Form Box */}
        {databaseSessions.length === 0 && !isExploitActive ? (
          <form onSubmit={handleMockLogin} className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Client Login Interface</h3>
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-semibold mb-1 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded p-2 text-xs text-white outline-none font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-semibold mb-1 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded p-2 text-xs text-white outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-bold transition-all shadow-md shadow-indigo-950/20"
            >
              Sign In (Establish Session)
            </button>
          </form>
        ) : !isExploitActive ? (
          <div className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Client Authenticated Sandbox</h3>
            <div className="bg-indigo-950/20 border border-indigo-900/30 p-3 rounded-lg flex items-center gap-2">
              <CheckCircle size={16} className="text-indigo-400" />
              <span className="text-xs text-indigo-300">Active Session Cookie detected in jar!</span>
            </div>
            <div className="flex gap-2.5">
              <button
                onClick={handleMockFetchDashboard}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition-all"
              >
                Access Dashboard
              </button>
              <button
                onClick={handleMockLogout}
                className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          /* Exploit Active view */
          <div className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert size={14} />
              <span>Simulated Malicious Web Interface</span>
            </h3>
            <div className="bg-red-950/20 border border-red-900/30 p-4 rounded-xl flex flex-col gap-3">
              <div className="text-red-400 font-bold text-xs">🎉 Win a Free iPhone 17! 🎉</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                This external page contains a hidden, auto-submitting form targetting the victim bank at <code>/transfer-funds</code>. When you entered this page, the form sent the request. Since your browser held the valid cookie, the server executed the exploit!
              </p>
              <button
                onClick={handleResetExploit}
                className="py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded transition-all"
              >
                Close Exploit & Return
              </button>
            </div>
          </div>
        )}

        {/* Live Message feedback */}
        {message && (
          <div className={`p-3 rounded-lg border text-xs font-mono break-all leading-normal flex gap-1.5 ${
            statusType === 'success' ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400' :
            statusType === 'error' ? 'bg-red-950/20 border-red-900/40 text-red-400' :
            'bg-slate-950 border-slate-800 text-slate-300'
          }`}>
            <span>&gt;</span>
            <p>{message}</p>
          </div>
        )}

      </div>
    </InteractiveStepLayout>
  );
}
