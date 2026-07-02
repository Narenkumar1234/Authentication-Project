import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { RefreshCw, Shield, Database, Lock, ArrowRight, UserPlus, FileJson, Layers, Key } from "lucide-react";
import DashRefresh from "../components/access-refresh/DashRefresh";
import Signup from "../components/Signup";
import { useLogger } from "../context/LoggerContext";
import StepLayout from "../components/layout/StepLayout";
import AuthFlowMap from "../components/layout/AuthFlowMap";
import InteractiveSequence from "../components/layout/InteractiveSequence";

const REFRESH_STEPS = [
  {
    id: 'intro',
    label: 'Introduction',
    title: 'Access + Refresh Flow',
    shortDesc: 'Uses two tokens: a short-lived Access Token (stored in memory/sessionStorage) and a long-lived Refresh Token (stored in a secure HttpOnly cookie).',
    securityInsight: 'Mitigates session hijacking by shortening the access window. The long-lived refresh token is shielded from XSS theft using HttpOnly.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'register',
    label: 'Registration',
    title: 'Account Creation',
    shortDesc: 'Password is safe-hashed using bcrypt and inserted into database.',
    securityInsight: 'Proper salting and iteration limits on hashes prevent database leaks from exposing plain credentials.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'login',
    label: 'Login Flow',
    title: 'Dual Token Issuance',
    shortDesc: 'Server issues Access Token in the JSON body response, and sets Refresh Token in Set-Cookie: jwt_refresh (HttpOnly).',
    securityInsight: 'Separating token storage guarantees access keys remain light and transient, while long session lifespans stay locked behind HttpOnly.',
    from: 'Server',
    to: 'Client'
  },
  {
    id: 'dashboard',
    label: 'Authorized Request',
    title: 'Bearer Verification',
    shortDesc: 'Client requests resource attaching the Access Token in the Authorization header. Server verifies it.',
    securityInsight: 'Since access tokens are stateless JWTs, verification requires zero database queries, making API execution extremely fast.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'refresh',
    label: 'Silent Refresh',
    title: 'Token Rotation Handshake',
    shortDesc: 'When Access Token expires, Client calls /refresh. Browser sends HttpOnly refresh cookie automatically, receiving a new Access Token.',
    securityInsight: 'Short-lived access tokens (e.g. 15 mins) mean that even if a token is stolen, the attacker\'s access window is automatically restricted.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'security',
    label: 'Security Analysis',
    title: 'Mitigating CSRF & XSS',
    shortDesc: 'Compare security benefits: In-memory access token prevents CSRF; HttpOnly refresh cookie blocks XSS.',
    securityInsight: 'Combining sessionStorage and HttpOnly cookies is the modern industry standard for balancing security against XSS and CSRF.',
    from: 'Server',
    to: 'Client'
  }
];

export default function RefreshAuth() {
  const { addLog } = useLogger();
  const { step } = useParams();
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [state, setState] = useState({ success: null, error: null });

  // Sync state index
  const activeIndex = REFRESH_STEPS.findIndex(s => s.id === step) !== -1 
    ? REFRESH_STEPS.findIndex(s => s.id === step) 
    : 0;

  const currentStep = REFRESH_STEPS[activeIndex];

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get("email");
    const password = formData.get("password");

    if (!email || !password) {
      setState({ error: "Please provide both email and password", success: null });
      return;
    }

    setIsPending(true);
    setState({ success: null, error: null });
    addLog({ text: `POST /loginCookieRefresh`, from: "Client", to: "Server", status: "network" });
    
    setTimeout(() => {
      addLog({ 
        text: `SELECT id, password FROM users WHERE email = '${email}'`, 
        from: "Server", 
        to: "Database", 
        status: "info" 
      });
    }, 300);

    try {
      const resp = await axios.post("http://localhost:3000/loginCookieRefresh", { email, password });
      
      if (resp.data.code === 200 && resp.data.state === 'success') {
        const token = resp.data.accessToken;
        setTimeout(() => {
          addLog({ 
            text: `Success - Issued Cookie (jwt_refresh) & JSON Access Token: ${token.substring(0, 15)}...`, 
            from: "Server", 
            to: "Client", 
            status: "success" 
          });
          sessionStorage.setItem("accessToken", token);
          setTimeout(() => {
            addLog({ 
              text: `Saved Access Token in memory (sessionStorage)`, 
              from: "Client", 
              to: "Client", 
              status: "info" 
            });
          }, 300);
        }, 600);
        setState({ success: "Logged in and received dual tokens!", error: null });
      } else {
        setTimeout(() => {
          addLog({ 
            text: `401 Unauthorized - ${resp.data.state}`, 
            from: "Server", 
            to: "Client", 
            status: "error" 
          });
        }, 600);
        setState({ error: resp.data.state, success: null });
      }
    } catch (err) {
      addLog({ text: `Network Error: ${err.message}`, from: "Server", to: "Client", status: "error" });
      setState({ error: err.toString(), success: null });
    } finally {
      setIsPending(false);
    }
  };

  const simulateExpiry = () => {
    // Clear/corrupt token in sessionStorage to force refresh call on dashboard check
    sessionStorage.setItem("accessToken", "EXPIRED_MOCK_TOKEN");
    addLog({ text: "Simulated Expiration! Invalidated accessToken in sessionStorage.", from: "Client", to: "Client", status: "info" });
    // Reload dashboard to trigger fetch catch block
    setState({ success: "Expired simulated! Requesting dashboard will trigger silent token rotation.", error: null });
  };

  return (
    <StepLayout basePath="/refresh" steps={REFRESH_STEPS}>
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
                    <RefreshCw className="w-5 h-5 text-indigo-400" />
                    Access + Refresh Token
                  </h3>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                    This strategy is the industry standard for secure web applications. It divides responsibilities: access tokens are short-lived in JS memory, while refresh tokens are long-lived and protected by HttpOnly cookies.
                  </p>
                </div>
                
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 font-bold">Key Architectural Specs:</span>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-850">
                      <span className="text-indigo-400 block mb-0.5 font-sans font-semibold">Access Storage</span>
                      <span>sessionStorage (15 mins)</span>
                    </div>
                    <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-850">
                      <span className="text-indigo-400 block mb-0.5 font-sans font-semibold">Refresh Storage</span>
                      <span>HttpOnly Cookie (7 days)</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-800/80 pt-4 flex justify-between items-center text-xs text-gray-400">
                  <span>Ready to register?</span>
                  <button 
                    onClick={() => navigate('/refresh/register')}
                    className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                  >
                    Go to Register
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Registration */}
            {stepDetail.id === 'register' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <Signup />
                <div className="bg-gray-900/60 border border-gray-800/80 p-4 rounded-2xl text-[11px] text-gray-400 space-y-1.5 leading-relaxed">
                  <div className="flex items-center gap-1.5 text-indigo-400 font-semibold text-xs mb-1">
                    <UserPlus className="w-4 h-4" />
                    Registration Flow
                  </div>
                  <p>Type credentials and sign up. Database queries are structurally identical across our examples to compare password safety.</p>
                </div>
              </motion.div>
            )}

            {/* Step 3: Login */}
            {stepDetail.id === 'login' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-5"
              >
                <div>
                  <h3 className="text-lg font-semibold text-indigo-300">Dual Token Issuance</h3>
                  <p className="text-gray-400 text-xs mt-1">Authenticate to receive a short-lived token in body and a long-lived token in secure cookies.</p>
                </div>

                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="email" className="text-xs text-gray-400">Email</label>
                    <input type="email" id="email" name="email" required
                      className="bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-xs text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="password" className="text-xs text-gray-400">Password</label>
                    <input type="password" id="password" name="password" required
                      className="bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-xs text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                  </div>

                  <button type="submit" disabled={isPending}
                    className="mt-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-2.5 text-xs transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] cursor-pointer">
                    {isPending ? "Generating Tokens..." : "Dual Token Login"}
                  </button>

                  {state.success && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-emerald-950/40 border border-emerald-900/40 rounded-xl mt-2 text-center text-emerald-400 text-xs font-semibold">
                      {state.success}
                    </motion.div>
                  )}
                  {state.error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-red-950/40 border border-red-900/40 rounded-xl mt-2 text-center text-red-400 text-xs">
                      {state.error}
                    </motion.div>
                  )}
                </form>
              </motion.div>
            )}

            {/* Step 4: Dashboard */}
            {stepDetail.id === 'dashboard' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4"
              >
                <div>
                  <h3 className="text-lg font-semibold text-indigo-300">Authorized Request</h3>
                  <p className="text-gray-400 text-xs mt-1">Requesting dashboard using access token in headers.</p>
                </div>
                
                <DashRefresh />
                
                <div className="bg-gray-950/60 p-3.5 rounded-xl border border-gray-850 text-[10px] font-mono text-gray-400 leading-normal">
                  <span className="text-indigo-400 font-bold block mb-1">TRANSIENT SECURITY</span>
                  The client attaches the short-lived access token in the Authorization header. No cookies are read for validation here, completely avoiding CSRF targeting the dashboard.
                </div>
              </motion.div>
            )}

            {/* Step 5: Silent Refresh */}
            {stepDetail.id === 'refresh' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4"
              >
                <div>
                  <h3 className="text-lg font-semibold text-indigo-300">Simulate Token Expiration</h3>
                  <p className="text-gray-400 text-xs mt-1">Corrupt your active token and request the dashboard to witness silent token rotation.</p>
                </div>

                <div className="p-5 bg-gray-950 rounded-xl border border-gray-850 flex flex-col items-center justify-center gap-3.5 text-center">
                  <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin" />
                  <button 
                    onClick={simulateExpiry}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl px-4 py-2 text-xs transition-all shadow-[0_0_12px_rgba(99,102,241,0.25)] cursor-pointer"
                  >
                    Simulate Expiry & Refresh
                  </button>
                </div>

                <DashRefresh key={state.success} />
              </motion.div>
            )}

            {/* Step 6: Security Analysis */}
            {stepDetail.id === 'security' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4"
              >
                <div>
                  <h3 className="text-lg font-semibold text-indigo-300">Security Architecture Matrix</h3>
                  <p className="text-gray-400 text-xs mt-1">How this dual-token flow defends against web vulnerabilities.</p>
                </div>

                <div className="space-y-2.5 text-[10.5px] leading-relaxed text-gray-300">
                  <div className="bg-gray-950 p-3 rounded-xl border border-gray-850">
                    <span className="text-emerald-400 font-bold block mb-0.5">XSS Mitigation</span>
                    JavaScript CANNOT access the refresh token because it is flagged as <strong>HttpOnly</strong>. Even if a script is injected, the long-term session key is secure.
                  </div>
                  <div className="bg-gray-950 p-3 rounded-xl border border-gray-850">
                    <span className="text-emerald-400 font-bold block mb-0.5">CSRF Mitigation</span>
                    The Access Token is kept in React state or sessionStorage and injected in request headers. Since it doesn't auto-attach, CSRF queries fail to authenticate.
                  </div>
                </div>
              </motion.div>
            )}
          </div>
          
          {/* Right Column: Visualization Panels */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <AuthFlowMap activeStep={stepDetail} />
            <InteractiveSequence 
              steps={REFRESH_STEPS} 
              activeStepIdx={activeIndex} 
              onStepSelect={(idx) => navigate(`/refresh/${REFRESH_STEPS[idx].id}`)} 
            />
          </div>
          
        </div>
      )}
    </StepLayout>
  );
}
