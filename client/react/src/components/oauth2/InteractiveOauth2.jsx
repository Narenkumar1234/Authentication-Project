import React, { useState } from 'react';
import InteractiveStepLayout from '../layout/InteractiveStepLayout';
import { AlertCircle, CheckCircle, ShieldAlert, Globe } from 'lucide-react';

export default function InteractiveOauth2() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [message, setMessage] = useState('');
  const [statusType, setStatusType] = useState('info');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  // Exploit States
  const [isExploitActive, setIsExploitActive] = useState(false);
  const [exploitType, setExploitType] = useState('');

  // Simulated Telemetry
  const [networkRequests, setNetworkRequests] = useState([]);
  const [cookies, setCookies] = useState([]);
  const [databaseUsers, setDatabaseUsers] = useState([]);

  const steps = [
    {
      title: 'Initialize OAuth Authorization Redirect',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'GET /auth/google',
      description: 'The user clicks "Login with Google". The browser sends a request to the server, which responds with a redirect header carrying client ID, scopes, and a secure random state parameter.',
    },
    {
      title: 'Redirect to Google Consent Screen',
      sender: 'client',
      receiver: 'client',
      type: 'request',
      label: 'Redirect to accounts.google.com',
      description: 'The browser is redirected to Google. The user logs in and consents to grant the requested email/profile permissions.',
    },
    {
      title: 'Callback Redirect with Code',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'GET /auth/google/callback?code=AUTHORIZATION_CODE&state=...',
      description: 'Google redirects the user back to the application callback URL with a temporary Authorization Code and the state parameter.',
    },
    {
      title: 'Server Swaps Code for Access Token',
      sender: 'server',
      receiver: 'server',
      type: 'request',
      label: 'POST oauth2.googleapis.com/token',
      description: 'The server securely requests Google API to exchange the temporary authorization code for a long-lived OAuth Access Token.',
    },
    {
      title: 'Query Profile Endpoint',
      sender: 'server',
      receiver: 'server',
      type: 'request',
      label: 'GET googleapis.com/oauth2/v2/userinfo',
      description: 'The server queries Google API using the retrieved Access Token to download profile information (email, profile photo).',
    },
    {
      title: 'Register Profile & Login Session',
      sender: 'server',
      receiver: 'db',
      type: 'request',
      label: 'INSERT INTO users (email) ON CONFLICT DO NOTHING',
      description: 'The server stores the authenticated user email in the database and establishes a local session cookie to log the student in.',
    },
  ];

  const oauthCsrfSteps = [
    {
      title: 'Attacker Intercepts Code Callback',
      sender: 'client',
      receiver: 'hacker',
      type: 'request',
      label: 'GET /callback?code=attacker_code (OAuth state missing)',
      description: 'The attacker starts an OAuth flow, intercepts their callback URL with code, and halts it. They send the link to a victim.',
      isSecure: false,
    },
    {
      title: 'Victim Clicks Link',
      sender: 'client',
      receiver: 'server',
      type: 'request',
      label: 'GET /auth/google/callback?code=attacker_code',
      description: 'The victim is tricked into clicking the link. Since state is not checked, the server processes the attacker code.',
      isSecure: false,
    },
    {
      title: 'Victim logged into Attacker Profile',
      sender: 'server',
      receiver: 'db',
      type: 'request',
      label: 'Link active session to Attacker User ID',
      description: 'The server completes the exchange using attacker credentials. The victim is now logged into the attacker account, leaking all future uploads.',
      isSecure: false,
    },
  ];

  const activeSteps = isExploitActive ? oauthCsrfSteps : steps;

  // Handle OAuth Mock login
  const handleMockOauthLogin = () => {
    setNetworkRequests([]);
    setCurrentStepIndex(0);
    setMessage('Initiating Google OAuth redirect flow...');
    setStatusType('info');

    // Step 1: Redirect request
    const req1 = {
      id: 1,
      method: 'GET',
      url: '/auth/google',
    };
    setTimeout(() => {
      setNetworkRequests([req1]);
    }, 500);

    // Step 2: Consent
    setTimeout(() => {
      setCurrentStepIndex(1);
    }, 1500);

    // Step 3: Callback
    setTimeout(() => {
      setCurrentStepIndex(2);
      const callbackReq = {
        id: 2,
        method: 'GET',
        url: '/auth/google/callback?code=4%2F0AeaYSHC...&state=secure_state_val',
      };
      setNetworkRequests((prev) => [callbackReq, ...prev]);
    }, 2500);

    // Step 4: Token exchange
    setTimeout(() => {
      setCurrentStepIndex(3);
    }, 3500);

    // Step 5: Userinfo
    setTimeout(() => {
      setCurrentStepIndex(4);
    }, 4500);

    // Step 6: Create session
    setTimeout(() => {
      setCurrentStepIndex(5);
      const profile = { email: 'oauthstudent@gmail.com', name: 'OAuth Student', picture: 'https://lh3.googleusercontent.com/a/ac123' };
      setDatabaseUsers([{ id: 2, email: 'oauthstudent@gmail.com', passwordHash: 'OAUTH_EXTERNAL_LOGIN' }]);
      setCookies([{ name: 'connect.sid', value: 's%3A_google_session_token_123', httpOnly: true, secure: false, sameSite: 'Lax' }]);
      setUserProfile(profile);
      setIsLoggedIn(true);
      setMessage('OAuth 2.0 Authentication completed! Logged in as: oauthstudent@gmail.com');
      setStatusType('success');
    }, 5500);
  };

  // Reset
  const handleMockLogout = () => {
    setIsLoggedIn(false);
    setUserProfile(null);
    setCookies([]);
    setNetworkRequests([]);
    setDatabaseUsers([]);
    setCurrentStepIndex(0);
    setMessage('Logged out. OAuth Session terminated.');
    setStatusType('info');
  };

  // Trigger Exploit
  const handleTriggerExploit = (type) => {
    setIsExploitActive(true);
    setExploitType(type);
    setCurrentStepIndex(0);
    setNetworkRequests([]);

    setTimeout(() => {
      setCurrentStepIndex(1);
      const req = {
        id: 101,
        method: 'GET',
        url: '/auth/google/callback?code=attacker_code',
        requestHeaders: {
          'Origin': 'http://evil-site.org',
        },
      };
      setNetworkRequests([req]);
    }, 1500);

    setTimeout(() => {
      setCurrentStepIndex(2);
      setMessage('EXPLOIT SUCCESSFUL: The victim is now logged into the Attacker Google Account! Any data inputted by the victim will be saved under the attacker\'s profile.');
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
      title="OAuth 2.0 Identity Protocol"
      description="Deconstruct social single sign-on: study third-party consent, code callback parameters, token verification backend exchange, and state parameter validation."
      authType="oauth2"
      steps={activeSteps}
      currentStepIndex={currentStepIndex}
      setCurrentStepIndex={setCurrentStepIndex}
      isExploitActive={isExploitActive}
      exploitType={exploitType}
      onTriggerExploit={handleTriggerExploit}
      onResetExploit={handleResetExploit}
      networkRequests={networkRequests}
      cookies={cookies}
      localStorageData={{}}
      databaseUsers={databaseUsers}
      databaseSessions={[]}
      activeJwt=""
    >
      {/* Sandbox Workspace */}
      <div className="flex flex-col gap-5 text-sm">
        
        {/* Info Alert */}
        <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex gap-2">
          <AlertCircle size={16} className="text-pink-400 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            <strong>Delegation Protocol:</strong> In OAuth 2.0, the app never handles the password. The client requests credentials via Google/GitHub, receiving an Auth code to trade on the server for user profile details.
          </p>
        </div>

        {/* Auth status block */}
        {!isLoggedIn && !isExploitActive ? (
          <div className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Social Login Workspace</h3>
            <button
              onClick={handleMockOauthLogin}
              className="w-full py-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white rounded text-xs font-bold transition-all shadow-md shadow-pink-950/20 flex items-center justify-center gap-1.5"
            >
              <Globe size={14} />
              <span>Sign In with Google</span>
            </button>
          </div>
        ) : !isExploitActive ? (
          <div className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">OAuth Session Workspace</h3>
            <div className="bg-pink-950/20 border border-pink-900/30 p-3 rounded-lg flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-pink-600/40 border border-pink-500 text-pink-300 flex items-center justify-center text-xs font-bold">
                OS
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white">{userProfile?.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">{userProfile?.email}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setMessage('Telemetry Verification: Google OAuth token holds scopes profile/email. Active profile synchronized.');
                  setStatusType('success');
                }}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition-all"
              >
                Inspect Token Scopes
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
          /* Exploit Active View */
          <div className="flex flex-col gap-3 font-sans">
            <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert size={14} />
              <span>Simulated State Param Bypass CSRF</span>
            </h3>
            <div className="bg-red-950/20 border border-red-900/30 p-4 rounded-xl flex flex-col gap-3">
              <div className="text-red-400 font-bold text-xs">⚠️ Missing OAuth State Parameter ⚠️</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Because the callback endpoint `/auth/google/callback` did not check the cryptographically secure <code>state</code> parameter, the server happily processed the attacker's authorization code, logging the victim into the attacker's profile.
              </p>
              <button
                onClick={handleResetExploit}
                className="py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded transition-all"
              >
                Reset Sandbox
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
