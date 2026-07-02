import { motion } from "framer-motion";
import DashOauth from "../components/oauth2/DashOauth";
import { useLogger } from "../context/LoggerContext";
import ConceptualFlow from "../components/layout/ConceptualFlow";

const OAUTH_FLOW_STEPS = [
  {
    id: 1,
    title: 'Initiate Authentication',
    shortDesc: 'Client triggers redirect to Server /auth/github or /auth/google.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Triggers the local server endpoint which generates the anti-forgery state parameter and builds the authorization URL.'
  },
  {
    id: 2,
    title: 'Redirect to Provider',
    shortDesc: 'Server redirects client browser to the OAuth Provider.',
    from: 'Server',
    to: 'OAuth Provider',
    securityInsight: 'Directs the user to the official OAuth site where they explicitly approve permissions (scopes).'
  },
  {
    id: 3,
    title: 'Callback with Code',
    shortDesc: 'OAuth Provider redirects back to Server callback with a "code".',
    from: 'OAuth Provider',
    to: 'Server',
    securityInsight: 'The browser receives the code, which is sent to the backend. The code prevents exposing access tokens directly to the client browser.'
  },
  {
    id: 4,
    title: 'Token Exchange',
    shortDesc: 'Server exchanges authorization code for user Access Token and Profile.',
    from: 'Server',
    to: 'OAuth Provider',
    securityInsight: 'Executed server-to-server over a secure backchannel using the OAuth clientSecret (which client JS must never know).'
  },
  {
    id: 5,
    title: 'Account Provision & Session',
    shortDesc: 'Server finds or inserts user record in Database, serializes user to session.',
    from: 'Server',
    to: 'Database',
    securityInsight: 'Checks if user exists by email/ID. Signs local session cookie and completes authentication redirect to the React app.'
  },
  {
    id: 6,
    title: 'Get User Profile',
    shortDesc: 'Client requests /auth/me to load session user profile details.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Retrieves user info stored securely in the local session.'
  }
];

export default function OAuthAuth() {
    const { addLog } = useLogger();

    const handleGithubLogin = () => {
        addLog({ text: `Redirecting to GitHub...`, from: "Client", to: "OAuth Provider", status: "network" });
        setTimeout(() => {
            window.location.href = "http://localhost:3000/auth/github";
        }, 800);
    };

    const handleGoogleLogin = () => {
        addLog({ text: `Redirecting to Google...`, from: "Client", to: "OAuth Provider", status: "network" });
        setTimeout(() => {
            window.location.href = "http://localhost:3000/auth/google";
        }, 800);
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left"
        >
            {/* Form Box */}
            <div className="lg:col-span-5 bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-6">
                <div>
                    <h2 className="text-xl font-bold text-indigo-300">OAuth 2.0</h2>
                    <p className="text-gray-400 text-xs mt-1">Federated authentication using third-party providers (Single Sign-On).</p>
                </div>
                
                <div className="flex flex-col gap-4">
                    <button 
                        onClick={handleGithubLogin}
                        className="flex items-center justify-center gap-3 bg-[#24292e] text-white px-4 py-2.5 rounded-xl hover:bg-[#1b1f23] transition-all border border-gray-700 shadow-lg cursor-pointer text-xs font-semibold"
                    >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.699-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.03-2.682-.103-.253-.447-1.27.098-2.646 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.376.202 2.394.1 2.646.64.699 1.026 1.591 1.026 2.682 0 3.841-2.337 4.687-4.565 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z" />
                        </svg>
                        <span>Sign in with GitHub</span>
                    </button>

                    <div className="relative flex items-center py-1">
                        <div className="flex-grow border-t border-gray-800"></div>
                        <span className="flex-shrink-0 mx-3 text-gray-500 text-xs">or</span>
                        <div className="flex-grow border-t border-gray-800"></div>
                    </div>

                    <button 
                        onClick={handleGoogleLogin}
                        className="flex items-center justify-center gap-3 bg-white text-gray-900 px-4 py-2.5 rounded-xl hover:bg-gray-100 transition-all border border-gray-200 shadow-lg cursor-pointer text-xs font-semibold"
                    >
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        <span>Sign in with Google</span>
                    </button>
                </div>

                <div className="mt-2 pt-4 border-t border-gray-800">
                    <DashOauth />
                </div>
            </div>

            {/* Architecture Map Box */}
            <div className="lg:col-span-7">
                <ConceptualFlow title="OAuth 2.0" steps={OAUTH_FLOW_STEPS} usesOAuth={true} />
            </div>
        </motion.div>
    );
}
