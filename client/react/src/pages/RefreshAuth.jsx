import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import DashRefresh from "../components/access-refresh/DashRefresh";
import { useLogger } from "../context/LoggerContext";
import ConceptualFlow from "../components/layout/ConceptualFlow";

const REFRESH_FLOW_STEPS = [
  {
    id: 1,
    title: 'Submit Credentials',
    shortDesc: 'Client posts credentials to /loginCookieRefresh.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Encodes the request payload in a secure HTTPS body.'
  },
  {
    id: 2,
    title: 'Check Credentials & Sign',
    shortDesc: 'Server checks DB and signs an Access Token (15m) & Refresh Token (7d).',
    from: 'Server',
    to: 'Database',
    securityInsight: 'Short lifetimes for access tokens minimize vulnerability windows. Long refresh tokens enable silent extension.'
  },
  {
    id: 3,
    title: 'Dual Token Response',
    shortDesc: 'Server returns Access Token in JSON, and sets Refresh Token in HttpOnly cookie.',
    from: 'Server',
    to: 'Client',
    securityInsight: 'Setting the refresh token in HttpOnly cookie protects it from XSS. The access token is held in JS memory/sessionStorage.'
  },
  {
    id: 4,
    title: 'Authenticated Request',
    shortDesc: 'Client accesses protected API with Authorization: Bearer <accessToken>.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Access token represents state-free check. If verified, the server handles dashboard request.'
  },
  {
    id: 5,
    title: 'Access Token Expiry (403)',
    shortDesc: 'AccessToken expires; server responds with 403 Forbidden.',
    from: 'Server',
    to: 'Client',
    securityInsight: 'Expiry is checked in JWT verification. Clients catch this 403 error to trigger silent token refreshing.'
  },
  {
    id: 6,
    title: 'Silent Refresh Handshake',
    shortDesc: 'Client calls /refresh, browser automatically sends HttpOnly refresh cookie.',
    from: 'Client',
    to: 'Server',
    securityInsight: 'Server verifies the refresh cookie. If valid, it responds with a fresh Access Token. Client saves it and retries dashboard request.'
  }
];

export default function RefreshAuth() {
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
        addLog({ text: `POST /loginCookieRefresh`, from: "Client", to: "Server", status: "network" });
        setTimeout(() => addLog({ text: `SELECT password FROM users WHERE email = '${email}'`, from: "Server", to: "Database", status: "info" }), 300);

        try {
            const resp = await axios.post("http://localhost:3000/loginCookieRefresh", { email, password });
            
            if (resp.data.code === 200 && resp.data.state === 'success') {
                setTimeout(() => {
                    addLog({ text: `Set-Cookie: jwt_refresh & { accessToken: "..." }`, from: "Server", to: "Client", status: "success" });
                    sessionStorage.setItem("accessToken", resp.data?.accessToken);
                    setTimeout(() => addLog({ text: `Save accessToken to sessionStorage`, from: "Client", to: "Client", status: "info" }), 300);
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
                    <h2 className="text-xl font-bold text-indigo-300">Access + Refresh</h2>
                    <p className="text-gray-400 text-xs mt-1">Modern stateless authentication using a short-lived access token and a long-lived HttpOnly refresh cookie.</p>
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
                        {isPending ? "Authenticating..." : "Log In Securely"}
                    </button>

                    {state?.success && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2">
                            <DashRefresh />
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
                <ConceptualFlow title="Access + Refresh" steps={REFRESH_FLOW_STEPS} />
            </div>
        </motion.div>
    );
}
