import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Globe, Shield, Database, ArrowRight, UserCheck, ExternalLink, LogIn } from "lucide-react";
import DashOauth from "../components/oauth2/DashOauth";
import { useLogger } from "../context/LoggerContext";
import StepLayout from "../components/layout/StepLayout";
import AuthFlowMap from "../components/layout/AuthFlowMap";
import InteractiveSequence from "../components/layout/InteractiveSequence";

const OAUTH_STEPS = [
  {
    id: 'intro',
    label: 'Introduction',
    title: 'OAuth 2.0 Auth Code Flow',
    shortDesc: 'SSO allows delegated authorization. The Client App delegates login to identity providers (Google/GitHub) via secure redirects.',
    securityInsight: 'Prevents third parties from learning user passwords. Credentials are typed directly at the provider interface.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'redirect',
    label: 'Provider Redirect',
    title: 'User Authorization Consent',
    shortDesc: 'Client redirects user browser to Google or GitHub consent screen, passing state parameters to prevent CSRF.',
    securityInsight: 'Must supply a unique cryptographically secure `state` parameter to prevent authorization code injection attacks.',
    from: 'Server',
    to: 'OAuth Provider'
  },
  {
    id: 'callback',
    label: 'Auth Callback',
    title: 'Code Retrieval',
    shortDesc: 'OAuth Provider redirects back to client/server callback URL with an Authorization Code.',
    securityInsight: 'The auth code has a short expiration (seconds). It is only a single-use exchange voucher, never stored in JS.',
    from: 'OAuth Provider',
    to: 'Server'
  },
  {
    id: 'database',
    label: 'Provisioning',
    title: 'Database Account Mapping',
    shortDesc: 'Server exchanges Code for User Profile. Server finds or registers user in Database, starting local session.',
    securityInsight: 'Exchanging code for token is executed server-to-server over backchannel, keeping client secrets strictly private.',
    from: 'Server',
    to: 'Database'
  },
  {
    id: 'profile',
    label: 'Get Profile',
    title: 'Load Federated User Profile',
    shortDesc: 'Client loads profile via /auth/me API call which validates local session state.',
    securityInsight: 'Validate local auth state for all API responses, matching session identities with database privileges.',
    from: 'Client',
    to: 'Server'
  }
];

export default function OAuthAuth() {
  const { addLog } = useLogger();
  const { step } = useParams();
  const navigate = useNavigate();

  // Sync state index
  const activeIndex = OAUTH_STEPS.findIndex(s => s.id === step) !== -1 
    ? OAUTH_STEPS.findIndex(s => s.id === step) 
    : 0;

  const currentStep = OAUTH_STEPS[activeIndex];

  const handleGithubLogin = () => {
    addLog({ text: `Redirecting to GitHub OAuth consent screen...`, from: "Client", to: "OAuth Provider", status: "network" });
    setTimeout(() => {
      window.location.href = "http://localhost:3000/auth/github";
    }, 850);
  };

  const handleGoogleLogin = () => {
    addLog({ text: `Redirecting to Google OAuth consent screen...`, from: "Client", to: "OAuth Provider", status: "network" });
    setTimeout(() => {
      window.location.href = "http://localhost:3000/auth/google";
    }, 850);
  };

  return (
    <StepLayout basePath="/oauth" steps={OAUTH_STEPS}>
      {(stepDetail) => (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
          
          {/* Left Column: Interactive Playground */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Step 1: Introduction */}
            {stepDetail.id === 'intro' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4 shadow-xl"
              >
                <div>
                  <h3 className="text-lg font-bold text-indigo-300 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-indigo-400" />
                    OAuth 2.0 Identity
                  </h3>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                    Federated single sign-on (SSO) delegates identity validation. Rather than managing password storage, the application verifies the identity through Google or GitHub identity providers.
                  </p>
                </div>
                
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 font-bold">Key Architectural Specs:</span>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-850">
                      <span className="text-indigo-400 block mb-0.5 font-sans font-semibold">User Experience</span>
                      <span>No New Password</span>
                    </div>
                    <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-850">
                      <span className="text-indigo-400 block mb-0.5 font-sans font-semibold">Backend Exchange</span>
                      <span>Authorization Code</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-800/80 pt-4 flex justify-between items-center text-xs text-gray-400">
                  <span>Ready to start login redirect?</span>
                  <button 
                    onClick={() => navigate('/oauth/redirect')}
                    className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                  >
                    Go to Redirect
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Redirect */}
            {stepDetail.id === 'redirect' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-5"
              >
                <div>
                  <h3 className="text-lg font-semibold text-indigo-300">Initiate Redirection</h3>
                  <p className="text-gray-400 text-xs mt-1">Select a third-party login provider below to authorize access credentials.</p>
                </div>

                <div className="flex flex-col gap-3.5">
                  <button 
                    onClick={handleGithubLogin}
                    className="flex items-center justify-center gap-3 bg-[#24292e] hover:bg-[#1b1f23] text-white px-4 py-3 rounded-xl transition-all border border-gray-700 shadow-md cursor-pointer text-xs font-bold"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.699-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.03-2.682-.103-.253-.447-1.27.098-2.646 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.376.202 2.394.1 2.646.64.699 1.026 1.591 1.026 2.682 0 3.841-2.337 4.687-4.565 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z" />
                    </svg>
                    <span>Sign in with GitHub</span>
                  </button>

                  <button 
                    onClick={handleGoogleLogin}
                    className="flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-900 px-4 py-3 rounded-xl transition-all border border-gray-200 shadow-md cursor-pointer text-xs font-bold"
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
              </motion.div>
            )}

            {/* Step 3: Callback */}
            {stepDetail.id === 'callback' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4"
              >
                <div>
                  <h3 className="text-lg font-semibold text-indigo-300">Receiving the Auth Code</h3>
                  <p className="text-gray-400 text-xs mt-1">Provider redirects user back, appending the Authorization Code in the URL query string.</p>
                </div>
                
                <div className="bg-gray-950 p-3 rounded-xl border border-gray-850 font-mono text-[9px] text-indigo-400 leading-normal break-all">
                  <span className="text-gray-500 font-bold block mb-1">MOCK CALLBACK URL</span>
                  {`http://localhost:5173/auth/callback?code=gh_8df3ka72j0s81b2a&state=xyz123`}
                </div>

                <div className="text-xs text-gray-400 leading-relaxed">
                  The client browser catches this redirect and forwards the code parameter to the server-side callback endpoint, protecting it from network sniffers.
                </div>
              </motion.div>
            )}

            {/* Step 4: Database provisioning */}
            {stepDetail.id === 'database' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4"
              >
                <div>
                  <h3 className="text-lg font-semibold text-indigo-300">Account Provisioning</h3>
                  <p className="text-gray-400 text-xs mt-1">Server exchanges code for access token, gets user profile, and inserts/updates DB record.</p>
                </div>

                <div className="space-y-2.5 text-[10.5px] leading-relaxed text-gray-400">
                  <div className="bg-gray-950 p-3 rounded-xl border border-gray-850 flex gap-2.5">
                    <Database className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-gray-300 font-bold block mb-0.5">Database Check</span>
                      Queries database to check if a user with that third-party identifier exists. If not, it executes a SQL `INSERT` statement automatically.
                    </div>
                  </div>
                  <div className="bg-gray-950 p-3 rounded-xl border border-gray-850 flex gap-2.5">
                    <UserCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-gray-300 font-bold block mb-0.5">Session Start</span>
                      Serializes the provider user information into Express session state, setting the local session cookie.
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 5: Profile dashboard */}
            {stepDetail.id === 'profile' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-3">
                  <div>
                    <h3 className="text-lg font-semibold text-indigo-300 font-sans">User Session Data</h3>
                    <p className="text-gray-400 text-xs mt-1 font-sans">Retrieves user profile info stored in local session from backend.</p>
                  </div>
                  <DashOauth />
                </div>
              </motion.div>
            )}
          </div>
          
          {/* Right Column: Visualization Panels */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <AuthFlowMap activeStep={stepDetail} usesOAuth={true} />
            <InteractiveSequence 
              steps={OAUTH_STEPS} 
              activeStepIdx={activeIndex} 
              onStepSelect={(idx) => navigate(`/oauth/${OAUTH_STEPS[idx].id}`)} 
              usesOAuth={true}
            />
          </div>
          
        </div>
      )}
    </StepLayout>
  );
}
