import { useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { useInspector } from "../../hooks/useInspector";
import FlowDiagram from "../flow/FlowDiagram";
import { refreshFlowNodes } from "../flow/flowConfigs";
import DashRefresh from "./DashRefresh";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const LoginRefresh = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isPending, setIsPending] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const { logStep, updateStep, logRequest, logResponse, logStorage, clearLogs } = useInspector();

    const handleLogin = async (e) => {
        e.preventDefault();
        clearLogs();
        setResult(null);
        setError(null);
        setIsPending(true);

        if (!email || !password) {
            setError("Please provide both email and password");
            setIsPending(false);
            return;
        }

        const step1 = logStep("Submitting credentials to POST /loginCookieRefresh", "pending");

        logRequest({
            method: "POST",
            url: "http://localhost:3000/loginCookieRefresh",
            headers: { "Content-Type": "application/json" },
            body: { email, password: "••••••••" },
        });

        await delay(400);

        try {
            updateStep(step1, { status: "success", message: "Credentials sent to POST /loginCookieRefresh" });

            const step2 = logStep("Server validates credentials (DB + bcrypt)...", "pending");
            await delay(200);

            const step3 = logStep("Server signs Access Token (15m) + Refresh Token (7d)...", "pending");

            const resp = await axios.post("http://localhost:3000/loginCookieRefresh", { email, password });

            if (resp.data.state === "success" && resp.data.accessToken) {
                updateStep(step2, { status: "success", message: "Credentials validated ✓" });
                await delay(200);

                updateStep(step3, {
                    status: "success",
                    message: "Both tokens signed with HS256 — Access (15m) + Refresh (7d)",
                });

                logResponse({
                    status: 200,
                    url: "/loginCookieRefresh",
                    body: {
                        ...resp.data,
                        accessToken: resp.data.accessToken.substring(0, 40) + "...",
                    },
                    headers: {
                        "Set-Cookie": "jwt_refresh=<refresh-token>; HttpOnly; MaxAge=604800",
                    },
                });

                sessionStorage.setItem("accessToken", resp.data.accessToken);

                logStorage({
                    type: "sessionStorage",
                    key: "accessToken",
                    value: resp.data.accessToken.substring(0, 50) + "...",
                    expiresIn: "15 minutes",
                });

                logStorage({
                    type: "cookie",
                    key: "jwt_refresh",
                    value: "<refresh-token> (set by server)",
                    httpOnly: true,
                    secure: false,
                    maxAge: "7 days",
                });

                await delay(300);

                // Dashboard request
                const step4 = logStep("Fetching GET /dashboardRefreshAccess with access token...", "pending");

                logRequest({
                    method: "GET",
                    url: "http://localhost:3000/dashboardRefreshAccess",
                    headers: {
                        Authorization: `Bearer ${resp.data.accessToken.substring(0, 30)}...`,
                    },
                });

                await delay(300);
                updateStep(step4, { status: "success", message: "Dashboard data received ✓" });

                logStep(
                    "ℹ️ If access token expires (15m), the client will auto-call GET /refresh using the httpOnly refresh cookie",
                    "info"
                );

                logStep(
                    "ℹ️ The /refresh endpoint verifies the refresh cookie and issues a new access token without re-login",
                    "info"
                );

                setResult(resp.data.state);
                logStep("✨ Authentication flow complete — Access + Refresh token login successful!", "success");
            } else if (resp.data.state === "invalid password") {
                updateStep(step2, { status: "error", message: "Invalid password" });
                updateStep(step3, { status: "error", message: "Tokens not generated" });
                logResponse({ status: 200, url: "/loginCookieRefresh", body: resp.data });
                setError("Invalid password");
                logStep("❌ Authentication failed — Invalid password", "error");
            } else {
                updateStep(step2, { status: "error", message: resp.data.state });
                logResponse({ status: resp.data.code || 404, url: "/loginCookieRefresh", body: resp.data });
                setError(resp.data.state);
                logStep(`❌ Authentication failed — ${resp.data.state}`, "error");
            }
        } catch (err) {
            logStep(`❌ Network error: ${err.message}`, "error");
            logResponse({ status: 500, url: "/loginCookieRefresh", body: { error: err.message } });
            setError(err.toString());
        }

        setIsPending(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
        >
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">🔄</span>
                    <div>
                        <h2 className="text-2xl font-bold text-white">Access + Refresh Token</h2>
                        <p className="text-xs font-mono text-gray-500">Token Rotation Strategy</p>
                    </div>
                </div>
                <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                    Short-lived <code className="text-emerald-400 bg-emerald-400/10 px-1 rounded text-xs">access tokens</code> (15m) in sessionStorage, paired with long-lived <code className="text-red-400 bg-red-400/10 px-1 rounded text-xs">refresh tokens</code> (7d) in httpOnly cookies. When the access token expires, a silent refresh happens.
                </p>
            </div>

            {/* Flow Diagram */}
            <FlowDiagram nodes={refreshFlowNodes} title="Authentication Flow" />

            {/* Login Form */}
            <form onSubmit={handleLogin} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <label htmlFor="refresh-email" className="text-sm text-gray-400">Email</label>
                        <input type="email" id="refresh-email" value={email} onChange={(e) => setEmail(e.target.value)} required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="refresh-password" className="text-sm text-gray-400">Password</label>
                        <input type="password" id="refresh-password" value={password} onChange={(e) => setPassword(e.target.value)} required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <button type="submit" disabled={isPending}
                        className="mt-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2 text-sm transition-colors cursor-pointer">
                        {isPending ? "Logging in..." : "Log In"}
                    </button>
                </div>

                {result && <DashRefresh />}
                {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            </form>
        </motion.div>
    );
};

export default LoginRefresh;