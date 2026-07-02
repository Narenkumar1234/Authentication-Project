import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { FileJson, Shield, Database, Lock, ArrowRight, UserPlus, LogIn, Key, RefreshCw } from "lucide-react";
import DashJwt from "../components/jwt/DashJwt";
import Signup from "../components/Signup";
import { useLogger } from "../context/LoggerContext";
import StepLayout from "../components/layout/StepLayout";
import AuthFlowMap from "../components/layout/AuthFlowMap";
import InteractiveSequence from "../components/layout/InteractiveSequence";
import VulnerabilitySimulator from "../components/layout/VulnerabilitySimulator";

const JWT_STEPS = [
  {
    id: 'intro',
    label: 'Introduction',
    title: 'Stateless JWT Auth',
    shortDesc: 'JSON Web Tokens are stateless. The server signs a payload containing user claims and returns it. No database lookups are needed for verification.',
    securityInsight: 'Because JWTs are only encoded (Base64url), anyone can read the contents. Never put secrets or sensitive information in the payload.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'register',
    label: 'Registration',
    title: 'Create Account',
    shortDesc: 'Client posts credentials. Server hashes password with bcrypt and stores email and hash in database.',
    securityInsight: 'A secure backend registration protects user records with salt and high bcrypt work factors.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'login',
    label: 'Login Flow',
    title: 'Token Signing & Issuance',
    shortDesc: 'Client submits credentials. Server verifies hash, generates signed JWT using private key, and returns in JSON.',
    securityInsight: 'Use strong secret keys (e.g. HS256/RS256) to sign tokens. Compromised signing keys allow hackers to forge any user identity.',
    from: 'Server',
    to: 'Client'
  },
  {
    id: 'dashboard',
    label: 'Authorized Request',
    title: 'Bearer Header Verification',
    shortDesc: 'Client sends JWT in Authorization: Bearer <token> header. Server verifies signature and extracts user ID claims.',
    securityInsight: 'Bearer tokens must be guarded carefully. If a bearer token is intercepted, it acts like a key, giving instant access.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'logout',
    label: 'Logout',
    title: 'Stateless Session Clearance',
    shortDesc: 'Client deletes JWT from sessionStorage. Because server is stateless, the server cannot invalidate the token directly.',
    securityInsight: 'Since JWT logout is client-side, old tokens remain valid until expiration. Mitigate by keeping access lifetimes very short (e.g., 15m).',
    from: 'Client',
    to: 'Client'
  },
  {
    id: 'vulnerabilities',
    label: 'XSS Sandbox',
    title: 'XSS Token Theft Demo',
    shortDesc: 'Store token in storage and simulate XSS injection to observe how easily standard Web Storage tokens can be stolen.',
    securityInsight: 'To mitigate XSS extraction, store tokens in-memory in React state, and fetch new ones using HttpOnly refresh cookie rotation.',
    from: 'Client',
    to: 'Server'
  }
];

export default function JwtAuth() {
  const { addLog } = useLogger();
  const { step } = useParams();
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [state, setState] = useState({ success: null, error: null });

  // Sync state index
  const activeIndex = JWT_STEPS.findIndex(s => s.id === step) !== -1 
    ? JWT_STEPS.findIndex(s => s.id === step) 
    : 0;

  const currentStep = JWT_STEPS[activeIndex];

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
    addLog({ text: `POST /loginjwt`, from: "Client", to: "Server", status: "network" });
    
    setTimeout(() => {
      addLog({ 
        text: `SELECT id, password FROM users WHERE email = '${email}'`, 
        from: "Server", 
        to: "Database", 
        status: "info" 
      });
    }, 300);

    try {
      const resp = await axios.post("http://localhost:3000/loginjwt", { email, password });
      
      if (resp.data.code === 200 && resp.data.state === 'success') {
        const token = resp.data.token;
        setTimeout(() => {
          addLog({ 
            text: `Success - Token returned in body: { token: "${token.substring(0, 15)}..." }`, 
            from: "Server", 
            to: "Client", 
            status: "success" 
          });
          sessionStorage.setItem("token", token);
          localStorage.setItem("token", token); // Store in local storage for simulator check
          setTimeout(() => {
            addLog({ 
              text: `Saved JWT token to browser sessionStorage & localStorage`, 
              from: "Client", 
              to: "Client", 
              status: "info" 
            });
          }, 300);
        }, 600);
        setState({ success: "Logged in and received token!", error: null });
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

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    localStorage.removeItem("token");
    addLog({ text: "Cleared token from client storage. Session is cleared locally.", from: "Client", to: "Client", status: "success" });
    setState({ success: "Signed out locally!", error: null });
  };

  return (
    <StepLayout basePath="/jwt" steps={JWT_STEPS}>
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
                    <FileJson className="w-5 h-5 text-indigo-400" />
                    JWT Authentication
                  </h3>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                    Stateless authentication uses digitally signed JSON Web Tokens (JWTs) representing logged-in identities. The server verifies signatures locally without querying the database for every single request.
                  </p>
                </div>
                
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 font-bold">Key Architectural Specs:</span>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-850">
                      <span className="text-indigo-400 block mb-0.5 font-sans font-semibold">Client Storage</span>
                      <span>LocalStorage / Session</span>
                    </div>
                    <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-850">
                      <span className="text-indigo-400 block mb-0.5 font-sans font-semibold">Server Verification</span>
                      <span>Signature Signature Check</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-800/80 pt-4 flex justify-between items-center text-xs text-gray-400">
                  <span>Ready to register a test user?</span>
                  <button 
                    onClick={() => navigate('/jwt/register')}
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
                    How to verify
                  </div>
                  <p>Type credentials and click <strong>Sign Up</strong>. Password hashing operates exactly like the session auth register step.</p>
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
                  <h3 className="text-lg font-semibold text-indigo-300">Submit Credentials</h3>
                  <p className="text-gray-400 text-xs mt-1">Authenticate email and password to receive a signed JWT token.</p>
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
                    {isPending ? "Generating Token..." : "Log In with JWT"}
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
                  <h3 className="text-lg font-semibold text-indigo-300">Stateless Request</h3>
                  <p className="text-gray-400 text-xs mt-1">Client attaches JWT token in HTTP Authorization Header.</p>
                </div>
                
                <DashJwt />
                
                <div className="bg-gray-950/60 p-3.5 rounded-xl border border-gray-850 text-[10px] font-mono text-gray-400 leading-normal space-y-1.5">
                  <span className="text-indigo-400 font-bold block">BEARER HEADER INJECTION</span>
                  <p>In JWT auth, the browser does not send the token automatically. We must intercept Axios calls and inject the header:</p>
                  <code className="text-gray-500 block bg-gray-900 p-1 rounded text-[8px] leading-tight">
                    {`Authorization: Bearer <JWT_TOKEN>`}
                  </code>
                </div>
              </motion.div>
            )}

            {/* Step 5: Logout */}
            {stepDetail.id === 'logout' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-5 text-center"
              >
                <div className="text-left">
                  <h3 className="text-lg font-semibold text-indigo-300">Stateless Token Discard</h3>
                  <p className="text-gray-400 text-xs mt-1">Click below to clear the JWT from sessionStorage.</p>
                </div>

                <div className="p-8 bg-gray-950 rounded-xl border border-gray-850 flex flex-col items-center justify-center gap-4">
                  <Key className="w-8 h-8 text-rose-400" />
                  <button
                    onClick={handleLogout}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl px-5 py-2.5 text-xs transition-all shadow-[0_0_15px_rgba(225,29,72,0.3)] cursor-pointer"
                  >
                    Clear Local Token
                  </button>
                </div>
                
                <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-850/50 text-[10.5px] text-gray-400 leading-relaxed text-left">
                  <strong>Note:</strong> Since JWT is stateless, the server has no record of this session. Even if you "log out" here, the token remains valid anywhere until its expiration time (`exp`) is reached!
                </div>

                {state.success && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-emerald-950/40 border border-emerald-900/40 rounded-xl text-center text-emerald-400 text-xs font-semibold">
                    {state.success}
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Step 6: XSS Vulnerability */}
            {stepDetail.id === 'vulnerabilities' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <VulnerabilitySimulator type="xss" />
              </motion.div>
            )}
          </div>
          
          {/* Right Column: Visualization Panels */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <AuthFlowMap activeStep={stepDetail} />
            <InteractiveSequence 
              steps={JWT_STEPS} 
              activeStepIdx={activeIndex} 
              onStepSelect={(idx) => navigate(`/jwt/${JWT_STEPS[idx].id}`)} 
            />
          </div>
          
        </div>
      )}
    </StepLayout>
  );
}
