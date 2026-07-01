import { useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { useInspector } from "../../hooks/useInspector";
import FlowDiagram from "../flow/FlowDiagram";
import { sessionFlowNodes } from "../flow/flowConfigs";
import Dash from "./Dash";

const Login = () => {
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

        // Step 1: Log the submission
        const step1 = logStep("Submitting credentials to POST /login", "pending");

        logRequest({
            method: "POST",
            url: "http://localhost:3000/login",
            headers: { "Content-Type": "application/json" },
            body: { email, password: "••••••••" },
        });

        await delay(400);

        try {
            updateStep(step1, { status: "success", message: "Credentials sent to POST /login" });

            // Step 2: Server processing
            const step2 = logStep("Server looks up user by email in PostgreSQL...", "pending");
            await delay(300);

            const step3 = logStep("Server compares password with bcrypt hash...", "pending");

            const resp = await axios.post("http://localhost:3000/login", { email, password });

            updateStep(step2, { status: "success", message: "User found in database ✓" });
            await delay(200);

            if (resp.data.state === "success") {
                updateStep(step3, { status: "success", message: "Password valid → bcrypt.compare() returned true" });

                // Step 4: Session creation
                const step4 = logStep("Server creates session: req.session.userId = id", "pending");
                await delay(300);
                updateStep(step4, { status: "success", message: "Server session created (req.session.userId stored)" });

                logResponse({
                    status: 200,
                    url: "/login",
                    body: resp.data,
                    headers: { "Set-Cookie": "connect.sid=<session-id>; Path=/; HttpOnly" },
                });

                logStorage({
                    type: "cookie",
                    key: "connect.sid",
                    value: "<session-id> (set by server)",
                    httpOnly: true,
                    secure: false,
                    maxAge: "Session (until browser close)",
                });

                logStorage({
                    type: "session",
                    key: "req.session.userId",
                    value: "User's database ID",
                });

                // Step 5: Fetch dashboard
                const step5 = logStep("Fetching GET /dashboard with session cookie...", "pending");
                await delay(300);

                logRequest({
                    method: "GET",
                    url: "http://localhost:3000/dashboard",
                    headers: { Cookie: "connect.sid=<session-id>" },
                });

                updateStep(step5, { status: "success", message: "Dashboard data received ✓" });
                setResult(resp.data.state);

                logStep("✨ Authentication flow complete — Session-based login successful!", "success");
            } else if (resp.data.state === "invalid password") {
                updateStep(step3, { status: "error", message: "Password invalid → bcrypt.compare() returned false" });
                logResponse({ status: 200, url: "/login", body: resp.data });
                setError("Invalid password");
                logStep("❌ Authentication failed — Invalid password", "error");
            } else {
                updateStep(step3, { status: "error", message: resp.data.state });
                logResponse({ status: resp.data.code || 404, url: "/login", body: resp.data });
                setError(resp.data.state);
                logStep(`❌ Authentication failed — ${resp.data.state}`, "error");
            }
        } catch (err) {
            logStep(`❌ Network error: ${err.message}`, "error");
            logResponse({ status: 500, url: "/login", body: { error: err.message } });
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
                    <span className="text-3xl">🍪</span>
                    <div>
                        <h2 className="text-2xl font-bold text-white">Session Login</h2>
                        <p className="text-xs font-mono text-gray-500">Cookie + Server-side Session</p>
                    </div>
                </div>
                <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                    The server creates a session object in memory and sends a <code className="text-amber-400 bg-amber-400/10 px-1 rounded text-xs">connect.sid</code> cookie to the browser. On every subsequent request, the browser automatically sends this cookie.
                </p>
            </div>

            {/* Flow Diagram */}
            <FlowDiagram nodes={sessionFlowNodes} title="Authentication Flow" />

            {/* Login Form */}
            <form onSubmit={handleLogin} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <label htmlFor="session-email" className="text-sm text-gray-400">Email</label>
                        <input
                            type="email"
                            id="session-email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="session-password" className="text-sm text-gray-400">Password</label>
                        <input
                            type="password"
                            id="session-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isPending}
                        className="mt-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2 text-sm transition-colors cursor-pointer"
                    >
                        {isPending ? "Logging in..." : "Log In"}
                    </button>
                </div>

                {result && <Dash />}
                {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            </form>
        </motion.div>
    );
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default Login;