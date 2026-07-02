import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Key, Shield, Database, Lock, ArrowRight, UserPlus, LogIn, ExternalLink } from "lucide-react";
import Dash from "../components/session/Dash";
import Signup from "../components/Signup";
import { useLogger } from "../context/LoggerContext";
import StepLayout from "../components/layout/StepLayout";
import AuthFlowMap from "../components/layout/AuthFlowMap";
import InteractiveSequence from "../components/layout/InteractiveSequence";
import VulnerabilitySimulator from "../components/layout/VulnerabilitySimulator";

const SESSION_STEPS = [
  {
    id: 'intro',
    label: 'Introduction',
    title: 'How Sessions Work',
    shortDesc: 'Session Auth is stateful. The server stores active sessions and gives the browser a session ID cookie.',
    securityInsight: 'Storing session states allows instant session revocation, but places storage burden on the server.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'register',
    label: 'Registration',
    title: 'Password Hashing & Saving',
    shortDesc: 'Client posts email and password. Server hashes the password with bcrypt and inserts it into PG DB.',
    securityInsight: 'Passwords must never be stored in plain text. Always hash with salted slow hashing algorithms like bcrypt.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'login',
    label: 'Login Flow',
    title: 'Session ID Cookie Issuance',
    shortDesc: 'Client submits credentials. Server verifies hash, creates session, and issues Set-Cookie: connect.sid.',
    securityInsight: 'Use HttpOnly to prevent JavaScript reading the cookie (protects from XSS) and Secure to force HTTPS.',
    from: 'Server',
    to: 'Client'
  },
  {
    id: 'dashboard',
    label: 'Authorized Request',
    title: 'Session Validation',
    shortDesc: 'Browser automatically attaches connect.sid cookie. Server validates it in store/database and returns data.',
    securityInsight: 'Automatic cookie attachment makes session auth vulnerable to CSRF. Mitigate with SameSite=Strict/Lax.',
    from: 'Client',
    to: 'Server'
  },
  {
    id: 'logout',
    label: 'Logout',
    title: 'Session Revocation',
    shortDesc: 'Server destroys session record in store/database and responds with an expired/cleared cookie instruction.',
    securityInsight: 'Always explicitly destroy session records on the server. Just deleting the client cookie is insecure.',
    from: 'Server',
    to: 'Client'
  },
  {
    id: 'vulnerabilities',
    label: 'CSRF Sandbox',
    title: 'CSRF Attack Simulation',
    shortDesc: 'Let\'s simulate a CSRF phishing attack to see why SameSite cookie configurations are essential.',
    securityInsight: 'Enforce SameSite=Strict/Lax and use anti-CSRF tokens for mutating actions (POST, PUT, DELETE).',
    from: 'Client',
    to: 'Server'
  }
];

export default function SessionAuth() {
  const { addLog } = useLogger();
  const { step } = useParams();
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [state, setState] = useState({ success: null, error: null });

  // Sync state index
  const activeIndex = SESSION_STEPS.findIndex(s => s.id === step) !== -1 
    ? SESSION_STEPS.findIndex(s => s.id === step) 
    : 0;

  const currentStep = SESSION_STEPS[activeIndex];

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
    addLog({ text: `POST /login`, from: "Client", to: "Server", status: "network" });
    
    // Simulate database lookup log
    setTimeout(() => {
      addLog({ 
        text: `SELECT id, password FROM users WHERE email = '${email}'`, 
        from: "Server", 
        to: "Database", 
        status: "info" 
      });
    }, 300);

    try {
      const resp = await axios.post("http://localhost:3000/login", { email, password });
      
      if (resp.data.code === 200 && resp.data.state === 'success') {
        setTimeout(() => {
          addLog({ 
            text: `Set-Cookie: connect.sid (HttpOnly; SameSite=Lax)`, 
            from: "Server", 
            to: "Client", 
            status: "success" 
          });
        }, 600);
        setState({ success: "Logged in successfully!", error: null });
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

  const handleLogoutSubmit = async () => {
    setIsPending(true);
    addLog({ text: `POST /logout`, from: "Client", to: "Server", status: "network" });
    try {
      // Trigger logout API (if server supports it, or mock it)
      await axios.post("http://localhost:3000/logout").catch(() => {});
      addLog({ text: `Cookie connect.sid cleared. Session destroyed in Database.`, from: "Server", to: "Client", status: "success" });
      setState({ success: "Signed out successfully!", error: null });
      
      // Clear cookie client side in case
      document.cookie = "connect.sid=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    } catch (e) {
      addLog({ text: `Logout failed: ${e.message}`, from: "Server", to: "Client", status: "error" });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <StepLayout basePath="/session" steps={SESSION_STEPS}>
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
                    <Key className="w-5 h-5 text-indigo-400" />
                    Session Authentication
                  </h3>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                    Stateful session authentication uses cookies to keep users authenticated. The server keeps a record of all active sessions, typically in a database or Redis store.
                  </p>
                </div>
                
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500 font-bold">Key Architectural Specs:</span>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-850">
                      <span className="text-indigo-400 block mb-0.5 font-sans font-semibold">Client Storage</span>
                      <span>HttpOnly Cookie</span>
                    </div>
                    <div className="bg-gray-950 p-2.5 rounded-xl border border-gray-850">
                      <span className="text-indigo-400 block mb-0.5 font-sans font-semibold">Server Verification</span>
                      <span>Lookup in Session DB</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-800/80 pt-4 flex justify-between items-center text-xs text-gray-400">
                  <span>Ready to register a test user?</span>
                  <button 
                    onClick={() => navigate('/session/register')}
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
                  <p>Type credentials and click <strong>Sign Up</strong>. Notice the SQL statement logged in the DB console tab showing the hashed password insert.</p>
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
                  <p className="text-gray-400 text-xs mt-1">Authenticate credentials to initiate a session and receive a cookie.</p>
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
                    {isPending ? "Logging In..." : "Secure Log In"}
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
                  <h3 className="text-lg font-semibold text-indigo-300">Access Protected Resource</h3>
                  <p className="text-gray-400 text-xs mt-1">Browser automatically attaches cookies on matching API requests.</p>
                </div>
                
                <Dash />
                
                <div className="bg-gray-950/60 p-3.5 rounded-xl border border-gray-850 text-[10px] font-mono text-gray-400 leading-normal">
                  <span className="text-emerald-400 font-bold block mb-1">COOKIE AUTOMATION</span>
                  Notice that the client request headers under the <strong>Network API</strong> tab automatically contain `Cookie: connect.sid=...` without you having to write any code.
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
                  <h3 className="text-lg font-semibold text-indigo-300">Session Revocation</h3>
                  <p className="text-gray-400 text-xs mt-1">Click the button below to trigger a backend session delete.</p>
                </div>

                <div className="p-8 bg-gray-950 rounded-xl border border-gray-850 flex flex-col items-center justify-center gap-4">
                  <Lock className="w-8 h-8 text-rose-400" />
                  <button
                    onClick={handleLogoutSubmit}
                    disabled={isPending}
                    className="bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-semibold rounded-xl px-5 py-2.5 text-xs transition-all shadow-[0_0_15px_rgba(225,29,72,0.3)] cursor-pointer"
                  >
                    {isPending ? "Clearing Session..." : "Secure Logout & Revoke"}
                  </button>
                </div>

                {state.success && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-emerald-950/40 border border-emerald-900/40 rounded-xl text-center text-emerald-400 text-xs font-semibold">
                    {state.success}
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Step 6: CSRF Vulnerabilities */}
            {stepDetail.id === 'vulnerabilities' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <VulnerabilitySimulator type="csrf" />
              </motion.div>
            )}
          </div>
          
          {/* Right Column: Visualization Panels */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <AuthFlowMap activeStep={stepDetail} />
            <InteractiveSequence 
              steps={SESSION_STEPS} 
              activeStepIdx={activeIndex} 
              onStepSelect={(idx) => navigate(`/session/${SESSION_STEPS[idx].id}`)} 
            />
          </div>
          
        </div>
      )}
    </StepLayout>
  );
}
