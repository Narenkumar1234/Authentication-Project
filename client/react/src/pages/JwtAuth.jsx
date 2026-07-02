import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import DashJwt from "../components/jwt/DashJwt";
import { useLogger } from "../context/LoggerContext";
import ConceptualFlow from "../components/layout/ConceptualFlow";

const JWT_FLOW_STEPS = [
  {
    id: 1,
    title: 'Submit Credentials',
    shortDesc: 'Client posts email and password to /loginjwt.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Submit credentials securely via HTTPS to encrypt payloads and mitigate intercept risks.'
  },
  {
    id: 2,
    title: 'Lookup & Verification',
    shortDesc: 'Server checks database and verifies bcrypt hash.',
    from: 'Server',
    to: 'Database',
    securityInsight: 'Verify credentials server-side and log failures to detect brute-force attempt patterns.'
  },
  {
    id: 3,
    title: 'Sign JWT Token',
    shortDesc: 'Server signs a payload containing the userId using a secret key.',
    from: 'Server',
    to: 'Server',
    securityInsight: 'Secrets used to sign JWTs must be kept secure. Never place sensitive parameters (like passwords) inside the JWT payload since it is only encoded, not encrypted.'
  },
  {
    id: 4,
    title: 'Return Token',
    shortDesc: 'Server responds with JSON containing the JWT.',
    from: 'Server',
    to: 'Client',
    securityInsight: 'The token is returned in the response body. Ensure it is transmitted over a secure SSL layer.'
  },
  {
    id: 5,
    title: 'Client Storage',
    shortDesc: 'Client saves the JWT in sessionStorage.',
    from: 'Client',
    to: 'Client',
    securityInsight: 'sessionStorage is cleared when the tab closes, reducing risk. However, it is still vulnerable to XSS extraction, unlike HttpOnly cookies.'
  },
  {
    id: 6,
    title: 'Bearer Authorization',
    shortDesc: 'Client requests dashboard, attaching the JWT in Authorization: Bearer <token>.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Attaching the token in headers prevents browser autofill CSRF attacks. Server validates the signature using the secret key.'
  }
];

export default function JwtAuth() {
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
        addLog({ text: `POST /loginjwt`, from: "Client", to: "Server", status: "network" });
        setTimeout(() => addLog({ text: `SELECT password FROM users WHERE email = '${email}'`, from: "Server", to: "Database", status: "info" }), 300);

        try {
            const resp = await axios.post("http://localhost:3000/loginjwt", { email, password });
            
            if (resp.data.code === 200 && resp.data.state === 'success') {
                setTimeout(() => {
                    addLog({ text: `{ token: "eyJhb..." }`, from: "Server", to: "Client", status: "success" });
                    sessionStorage.setItem("token", resp.data?.token);
                    setTimeout(() => addLog({ text: `Save token to sessionStorage`, from: "Client", to: "Client", status: "info" }), 300);
                }, 600);
                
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
                    <h2 className="text-xl font-bold text-indigo-300">JWT Authentication</h2>
                    <p className="text-gray-400 text-xs mt-1">Stateless authentication using JSON Web Tokens stored in sessionStorage.</p>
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
                        {isPending ? "Authenticating..." : "Log In with JWT"}
                    </button>

                    {state?.success && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2">
                            <DashJwt />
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
                <ConceptualFlow title="JWT Auth" steps={JWT_FLOW_STEPS} />
            </div>
        </motion.div>
    );
}
