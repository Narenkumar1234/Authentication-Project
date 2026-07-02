import React, { useState, useEffect } from 'react';
import InteractiveStepLayout from '../layout/InteractiveStepLayout';
import { AlertCircle, CheckCircle, ShieldAlert, Key, ShieldCheck } from 'lucide-react';

export default function InteractiveRefresh() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [email, setEmail] = useState('student@learning.org');
  const [password, setPassword] = useState('auth123');
  const [message, setMessage] = useState('');
  const [statusType, setStatusType] = useState('info');

  // Exploit States
  const [isExploitActive, setIsExploitActive] = useState(false);
  const [exploitType, setExploitType] = useState('');

  // Simulated Telemetry (DevTools state)
  const [networkRequests, setNetworkRequests] = useState([]);
  const [cookies, setCookies] = useState([]);
  const [localStorageData, setLocalStorageData] = useState({});
  const [databaseUsers] = useState([
    { id: 1, email: 'student@learning.org', passwordHash: '$2b$10$hashedstudentpassword123456789' }
  ]);
  const [inMemoryToken, setInMemoryToken] = useState('');
  const [activeJwt, setActiveJwt] = useState('');

  const steps = [
    {
      title: 'Submit Dual-Token Credentials',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'POST /loginCookieRefresh',
      description: 'Client submits credentials. The browser initiates a POST request to authenticate.',
    },
    {
      title: 'Database User Verification',
      sender: 'server',
      receiver: 'db',
      type: 'request',
      label: 'SELECT * FROM users WHERE email = ?',
      description: 'Server validates credentials against users database.',
    },
    {
      title: 'Return Dual Tokens',
      sender: 'server',
      receiver: 'client',
      type: 'response',
      label: '200 OK + AccessToken (Body) + Set-Cookie: jwt_refresh',
      description: 'The server signs a short-lived Access token and a long-lived Refresh token. It sends the access token in the response JSON, and sets the refresh token in an HttpOnly cookie.',
    },
    {
      title: 'Request Page with Access Token',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'GET /dashboardRefreshAccess (Bearer Header)',
      description: 'The client queries the dashboard using the access token stored in React state memory via the Authorization header.',
    },
    {
      title: 'Access Token Expired - Request Refresh',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'GET /refresh (Cookie auto-attached)',
      description: 'When the access token expires, the client makes a silent request to /refresh. The browser automatically appends the HttpOnly jwt_refresh cookie.',
    },
    {
      title: 'Verify Refresh & Issue Access Token',
      sender: 'server',
      receiver: 'client',
      type: 'response',
      label: '200 OK + New AccessToken',
      description: 'The server verifies the jwt_refresh cookie signature, validates expiration, and returns a new Access Token in the response body, maintaining the login session.',
    },
  ];

  const xssSteps = [
    {
      title: 'Injected Script Attempts Hack',
      sender: 'client',
      receiver: 'client',
      type: 'request',
      label: 'Execute document.cookie extraction',
      description: 'A malicious XSS script tries to read the browser cookie jar using JS API.',
      isSecure: true,
    },
    {
      title: 'Access Blocked by Browser Engine',
      sender: 'client',
      receiver: 'client',
      type: 'response',
      label: 'Empty Cookie Returned',
      description: 'Because the refresh token cookie was set with the HttpOnly flag, the browser blocks JS access. The script yields nothing.',
      isSecure: true,
    },
  ];

  const activeSteps = isExploitActive ? xssSteps : steps;

  // Sync active JWT for token decoder
  useEffect(() => {
    setActiveJwt(inMemoryToken);
  }, [inMemoryToken]);

  // Handle Mock Login
  const handleMockLogin = (e) => {
    e.preventDefault();
    setNetworkRequests([]);
    setCurrentStepIndex(0);

    // Mock Access Token
    const aHeader = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const aPayload = btoa(JSON.stringify({ userId: 1, type: 'access', exp: Math.floor(Date.now() / 1000) + 900 })); // 15 mins
    const aSignature = 'aCcEsStOkEnHaSh123';
    const mockAccessToken = `${aHeader}.${aPayload}.${aSignature}`;

    // Mock Refresh Token
    const rHeader = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const rPayload = btoa(JSON.stringify({ userId: 1, type: 'refresh', exp: Math.floor(Date.now() / 1000) + 7 * 86400 })); // 7 days
    const rSignature = 'rEfReShToKeNhAsH987';
    const mockRefreshToken = `${rHeader}.${rPayload}.${rSignature}`;

    const req1 = {
      id: 1,
      method: 'POST',
      url: '/loginCookieRefresh',
      requestBody: { email, password },
    };

    setTimeout(() => {
      setCurrentStepIndex(1);
      req1.status = 'Pending...';
      setNetworkRequests([req1]);
    }, 800);

    setTimeout(() => {
      setCurrentStepIndex(2);
      const req1Updated = {
        ...req1,
        status: 200,
        responseHeaders: {
          'Set-Cookie': 'jwt_refresh=eyJhbG...; Path=/; HttpOnly; Secure; SameSite=Lax',
        },
        responseBody: { code: 200, state: 'success', accessToken: mockAccessToken },
      };
      setNetworkRequests([req1Updated]);
      
      setInMemoryToken(mockAccessToken);
      setCookies([
        { name: 'jwt_refresh', value: mockRefreshToken, httpOnly: true, secure: true, sameSite: 'Lax' }
      ]);
      setMessage('Successfully logged in! Access token saved in memory (state), Refresh token secured in HttpOnly cookie.');
      setStatusType('success');
    }, 1600);
  };

  // Access Dashboard
  const handleMockFetchDashboard = () => {
    if (!inMemoryToken) {
      setMessage('Access Denied: No access token stored in React memory!');
      setStatusType('error');
      return;
    }

    setCurrentStepIndex(3);
    const req = {
      id: Date.now(),
      method: 'GET',
      url: '/dashboardRefreshAccess',
      requestHeaders: {
        'Authorization': `Bearer ${inMemoryToken}`,
      },
    };
    setNetworkRequests((prev) => [req, ...prev]);

    setTimeout(() => {
      setNetworkRequests((prev) => {
        const updated = [...prev];
        updated[0] = {
          ...updated[0],
          status: 200,
          responseBody: { state: 'success on getting dashboard Refresh' },
        };
        return updated;
      });
      setMessage('Dashboard access granted! Verified in-memory access token successfully.');
      setStatusType('success');
    }, 1500);
  };

  // Trigger Silent Refresh
  const handleSilentRefresh = () => {
    const refreshCookie = cookies.find(c => c.name === 'jwt_refresh');
    if (!refreshCookie) {
      setMessage('No refresh cookie found in jar! Log in first.');
      setStatusType('error');
      return;
    }

    setCurrentStepIndex(4);
    
    // Simulate access token expiration
    setInMemoryToken('');
    setMessage('Access token expired. Requesting refresh...');
    setStatusType('info');

    const req = {
      id: Date.now(),
      method: 'GET',
      url: '/refresh',
      requestHeaders: {
        'Cookie': `jwt_refresh=${refreshCookie.value}`,
      },
    };
    setNetworkRequests((prev) => [req, ...prev]);

    // Mock New Access Token
    const aHeader = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const aPayload = btoa(JSON.stringify({ userId: 1, type: 'access', exp: Math.floor(Date.now() / 1000) + 900 }));
    const aSignature = 'nEwAcCeSsToKeNhAsH456';
    const mockNewAccessToken = `${aHeader}.${aPayload}.${aSignature}`;

    setTimeout(() => {
      setCurrentStepIndex(5);
    }, 1000);

    setTimeout(() => {
      setNetworkRequests((prev) => {
        const updated = [...prev];
        updated[0] = {
          ...updated[0],
          status: 200,
          responseBody: { code: 200, state: 'refresh token success', accessToken: mockNewAccessToken },
        };
        return updated;
      });
      setInMemoryToken(mockNewAccessToken);
      setMessage('Silent refresh successful! Received new access token and stored in memory.');
      setStatusType('success');
    }, 2000);
  };

  // Reset
  const handleMockLogout = () => {
    setInMemoryToken('');
    setCookies([]);
    setNetworkRequests([]);
    setCurrentStepIndex(0);
    setMessage('Logged out. Tokens cleared.');
    setStatusType('info');
  };

  // Trigger XSS Exploit
  const handleTriggerExploit = (type) => {
    if (cookies.length === 0) {
      setMessage('To simulate XSS isolation, log in first so the HttpOnly Refresh cookie exists.');
      setStatusType('error');
      return;
    }

    setIsExploitActive(true);
    setExploitType(type);
    setCurrentStepIndex(0);
    setNetworkRequests([]);

    setTimeout(() => {
      setCurrentStepIndex(1);
      setMessage('EXPLOIT FAILED: The browser returned an empty string. The HttpOnly cookie is completely secure and cannot be accessed via JavaScript document.cookie APIs.');
      setStatusType('success');
    }, 1500);
  };

  const handleResetExploit = () => {
    setIsExploitActive(false);
    setExploitType('');
    setCurrentStepIndex(0);
    setNetworkRequests([]);
  };

  return (
    <InteractiveStepLayout
      title="Access & HttpOnly Refresh Tokens"
      description="Study production-ready dual token workflows: isolate persistence inside secure HttpOnly cookies, store tokens in-memory, and block XSS script theft."
      authType="refresh"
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
      databaseSessions={[]}
      activeJwt={activeJwt}
    >
      {/* Sandbox Interface */}
      <div className="flex flex-col gap-5 text-sm">
        
        {/* Info Box */}
        <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex gap-2">
          <AlertCircle size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            <strong>Hybrid Architecture:</strong> By storing the Access token in React memory (state), JavaScript can use it but it vanishes on refresh. The Refresh token lives in an HttpOnly cookie, which is immune to script theft.
          </p>
        </div>

        {/* Auth form sandbox */}
        {!inMemoryToken && cookies.length === 0 && !isExploitActive ? (
          <form onSubmit={handleMockLogin} className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Client Login Interface</h3>
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-semibold mb-1 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded p-2 text-xs text-white outline-none font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 uppercase font-semibold mb-1 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded p-2 text-xs text-white outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition-all shadow-md shadow-emerald-950/20"
            >
              Sign In (Dual-Token Auth)
            </button>
          </form>
        ) : !isExploitActive ? (
          <div className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Interactive Dual-Token Sandbox</h3>
            <div className="bg-emerald-950/20 border border-emerald-900/30 p-3 rounded-lg flex flex-col gap-1.5">
              <div className="text-xs text-emerald-300 font-semibold flex items-center gap-1.5">
                <CheckCircle size={15} />
                <span>Access Token (In Memory State):</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400 break-all bg-slate-950 p-1.5 rounded border border-slate-900">
                {inMemoryToken ? `${inMemoryToken.substring(0, 40)}...` : 'EXPIRED / EMPTY'}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={handleMockFetchDashboard}
                disabled={!inMemoryToken}
                className={`flex-1 py-2 rounded text-xs font-bold transition-all ${
                  inMemoryToken ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-900'
                }`}
              >
                Access Dashboard
              </button>
              <button
                onClick={handleSilentRefresh}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold border border-slate-700 transition-all"
              >
                Trigger Silent Refresh
              </button>
              <button
                onClick={handleMockLogout}
                className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded text-xs font-bold transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          /* Exploit Active view */
          <div className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck size={14} />
              <span>XSS Isolation Exploit Attempt</span>
            </h3>
            <div className="bg-emerald-950/10 border border-emerald-900/30 p-4 rounded-xl flex flex-col gap-3">
              <div className="text-emerald-400 font-bold text-xs">🔒 Browser Sandbox Activated 🔒</div>
              <pre className="bg-slate-950 p-2 border border-slate-900 rounded text-[9px] text-emerald-400 font-mono whitespace-pre-wrap">
                {`// Attempt to read cookies via JavaScript
const stolenCookie = document.cookie;
console.log("Stolen Cookie:", stolenCookie); // Output: ""`}
              </pre>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Even if an attacker gains full XSS script injection control over your site, they are completely blocked from reading the Refresh token because of the browser engine's strict cookie security.
              </p>
              <button
                onClick={handleResetExploit}
                className="py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded transition-all"
              >
                Return to Sandbox
              </button>
            </div>
          </div>
        )}

        {/* Message feedback */}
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
