import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import Dash from "../components/session/Dash";
import { useLogger } from "../context/LoggerContext";
import ConceptualFlow from "../components/layout/ConceptualFlow";

const SESSION_FLOW_STEPS = [
  {
    id: 1,
    title: 'Submit Credentials',
    shortDesc: 'Client posts email and password to /login.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Credentials must be sent in an HTTPS POST body to prevent eavesdropping and protect sensitive parameters in transit.'
  },
  {
    id: 2,
    title: 'Lookup & Hash comparison',
    shortDesc: 'Server queries DB for user and compares hashes.',
    from: 'Server',
    to: 'Database',
    securityInsight: 'Passwords must never be stored in plain text. Always hash with bcrypt or Argon2id to slow down brute force attacks.'
  },
  {
    id: 3,
    title: 'Create Session',
    shortDesc: 'Server creates a session and gets a Session ID.',
    from: 'Server',
    to: 'Server',
    securityInsight: 'Storing session states allows tracking active logins. Secrets used to sign the cookie must be kept secure.'
  },
  {
    id: 4,
    title: 'Set-Cookie',
    shortDesc: 'Server responds with Set-Cookie: connect.sid.',
    from: 'Server',
    to: 'Client',
    securityInsight: 'Use HttpOnly to prevent JavaScript access (stops XSS) and Secure to force HTTPS transmission.'
  },
  {
    id: 5,
    title: 'Subsequent Requests',
    shortDesc: 'Browser automatically attaches cookie on API calls.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Because cookies attach automatically, they are susceptible to CSRF. Enforce SameSite=Lax/Strict settings.'
  },
  {
    id: 6,
    title: 'Validate Session',
    shortDesc: 'Server reads session state to return protected dashboard data.',
    from: 'Server',
    to: 'Database',
    securityInsight: 'Perform session lifetime checks and validate user status on every request to ensure revocation works instantly.'
  }
];

export default function SessionAuth() {
    const { addLog } = useLogger();
    const [isPending, setIsPending] = useState(false);
    const [state, setState] = useState({ success: null, error: null });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const email = formData.get("email");
        const password = formData.get("password");

        if (!email || !password) {
            setState({ error: "Please provide both email and password", success: null });
            addLog({ text: "Missing email/password", from: "Client", to: "Client", status: "error" });
            return;
        }

        setIsPending(true);
        setState({ success: null, error: null });
        addLog({ text: `POST /login`, from: "Client", to: "Server", status: "network" });
        setTimeout(() => addLog({ text: `SELECT password FROM users WHERE email = '${email}'`, from: "Server", to: "Database", status: "info" }), 300);

        try {
            const resp = await axios.post("http://localhost:3000/login", { email, password });
            
            if (resp.data.code === 200 && resp.data.state === 'success') {
                setTimeout(() => addLog({ text: `Set-Cookie: connect.sid`, from: "Server", to: "Client", status: "success" }), 600);
                setState({ success: resp.data.state, error: null });
            } else {
                setTimeout(() => addLog({ text: `401 Unauthorized - ${resp.data.state}`, from: "Server", to: "Client", status: "error" }), 600);
                setState({ error: resp.data.state, success: null });
            }
        } catch (e) {
            addLog({ text: `Network Error`, from: "Server", to: "Client", status: "error" });
            setState({ error: e.toString(), success: null });
        } finally {
            setIsPending(false);
        }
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
                    <h2 className="text-xl font-bold text-indigo-300">Session Authentication</h2>
                    <p className="text-gray-400 text-xs mt-1">Stateful authentication using express-session and cookies.</p>
                </div>
                
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="email" className="text-xs font-medium text-gray-300">Email</label>
                        <input type="email" id="email" name="email" required
                            className="bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-xs text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="password" className="text-xs font-medium text-gray-300">Password</label>
                        <input type="password" id="password" name="password" required
                            className="bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-xs text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                    </div>

                    <button type="submit" disabled={isPending}
                        className="mt-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl px-4 py-2.5 text-xs transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] cursor-pointer">
                        {isPending ? "Authenticating..." : "Secure Log In"}
                    </button>

                    {state?.success && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2">
                            <Dash />
                        </motion.div>
                    )}
                    
                    {state?.error && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-red-950/40 border border-red-900/40 rounded-xl mt-2">
                            <p className="text-red-400 text-xs text-center">{state.error}</p>
                        </motion.div>
                    )}
                </form>
            </div>

            {/* Architecture Map Box */}
            <div className="lg:col-span-7">
                <ConceptualFlow title="Session Auth" steps={SESSION_FLOW_STEPS} />
            </div>
        </motion.div>
    );
}
