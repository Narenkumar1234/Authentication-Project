import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import DashRefresh from "../components/access-refresh/DashRefresh";
import { useLogger } from "../context/LoggerContext";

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
        setTimeout(() => addLog({ text: `SELECT password FROM users`, from: "Server", to: "Database", status: "info" }), 300);

        try {
            const resp = await axios.post("http://localhost:3000/loginCookieRefresh", { email, password });
            
            if (resp.data.state === 'success') {
                setTimeout(() => {
                    addLog({ text: `Set-Cookie: jwt_refresh & { accessToken: "..." }`, from: "Server", to: "Client", status: "success" });
                    sessionStorage.setItem("accessToken", resp.data?.accessToken);
                    setTimeout(() => addLog({ text: `Save accessToken to sessionStorage`, from: "Client", to: "Client", status: "info" }), 300);
                }, 600);
                setState({ success: resp.data.state, error: null });
            } else {
                setTimeout(() => addLog({ text: `401 Unauthorized`, from: "Server", to: "Client", status: "error" }), 600);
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
            className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl w-full"
        >
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-indigo-300">Access + Refresh Tokens</h2>
                <p className="text-gray-400 text-sm mt-2">Modern stateless authentication using a short-lived access token and a long-lived HTTP-only refresh cookie.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="email" className="text-sm font-medium text-gray-300">Email</label>
                    <input type="email" id="email" name="email" required
                        className="bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="password" className="text-sm font-medium text-gray-300">Password</label>
                    <input type="password" id="password" name="password" required
                        className="bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" />
                </div>

                <button type="submit" disabled={isPending}
                    className="mt-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-xl px-4 py-3 text-sm transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] cursor-pointer">
                    {isPending ? "Authenticating..." : "Log In Securely"}
                </button>

                {state?.success && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
                        <DashRefresh />
                    </motion.div>
                )}
                
                {state?.error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-red-950/50 border border-red-900/50 rounded-lg">
                        <p className="text-red-400 text-sm text-center">{state.error}</p>
                    </motion.div>
                )}
            </form>
        </motion.div>
    );
}
