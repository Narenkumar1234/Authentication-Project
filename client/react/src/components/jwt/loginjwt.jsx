import { useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { useInspector } from "../../hooks/useInspector";
import FlowDiagram from "../flow/FlowDiagram";
import { jwtFlowNodes } from "../flow/flowConfigs";
import DashJwt from "./DashJwt";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const decodeJwtPayload = (token) => {
    try {
        const base64 = token.split(".")[1];
        return JSON.parse(atob(base64));
    } catch {
        return null;
    }
};

const LoginJwt = () => {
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

        const step1 = logStep("Submitting credentials to POST /loginjwt", "pending");

        logRequest({
            method: "POST",
            url: "http://localhost:3000/loginjwt",
            headers: { "Content-Type": "application/json" },
            body: { email, password: "••••••••" },
        });

        await delay(400);

        try {
            updateStep(step1, { status: "success", message: "Credentials sent to POST /loginjwt" });

            const step2 = logStep("Server validates credentials (DB lookup + bcrypt)...", "pending");
            await delay(200);

            const step3 = logStep("Server signs JWT with HS256 algorithm (expiresIn: 1h)...", "pending");

            const resp = await axios.post("http://localhost:3000/loginjwt", { email, password });

            if (resp.data.state === "success" && resp.data.token) {
                updateStep(step2, { status: "success", message: "Credentials validated ✓" });
                await delay(200);

                updateStep(step3, {
                    status: "success",
                    message: "JWT signed: jwt.sign({ userId }, secret, { expiresIn: '1h' })",
                });

                logResponse({
                    status: 200,
                    url: "/loginjwt",
                    body: { ...resp.data, token: resp.data.token.substring(0, 40) + "..." },
                });

                // Store token
                sessionStorage.setItem("token", resp.data.token);
                const step4 = logStep("Token stored in sessionStorage", "success");

                logStorage({
                    type: "sessionStorage",
                    key: "token",
                    value: resp.data.token.substring(0, 50) + "...",
                    expiresIn: "1 hour (encoded in JWT)",
                });

                await delay(300);

                // Decode JWT
                const decoded = decodeJwtPayload(resp.data.token);
                if (decoded) {
                    logStep(
                        `🔍 Decoded JWT payload: { userId: ${decoded.userId}, iat: ${decoded.iat}, exp: ${decoded.exp} }`,
                        "info"
                    );
                }

                await delay(200);

                // Dashboard request
                const step5 = logStep("Fetching GET /dashboardjwt with Authorization: Bearer <token>...", "pending");

                logRequest({
                    method: "GET",
                    url: "http://localhost:3000/dashboardjwt",
                    headers: { Authorization: `Bearer ${resp.data.token.substring(0, 30)}...` },
                });

                await delay(300);
                updateStep(step5, { status: "success", message: "Dashboard data received ✓" });

                logStorage({
                    type: "header",
                    key: "Authorization",
                    value: "Bearer <jwt-token>",
                });

                setResult(resp.data.state);
                logStep("✨ Authentication flow complete — JWT Bearer login successful!", "success");
            } else if (resp.data.state === "invalid password") {
                updateStep(step2, { status: "error", message: "Invalid password → bcrypt mismatch" });
                updateStep(step3, { status: "error", message: "JWT not signed — auth failed" });
                logResponse({ status: 200, url: "/loginjwt", body: resp.data });
                setError("Invalid password");
                logStep("❌ Authentication failed — Invalid password", "error");
            } else {
                updateStep(step2, { status: "error", message: resp.data.state });
                logResponse({ status: resp.data.code || 404, url: "/loginjwt", body: resp.data });
                setError(resp.data.state);
                logStep(`❌ Authentication failed — ${resp.data.state}`, "error");
            }
        } catch (err) {
            logStep(`❌ Network error: ${err.message}`, "error");
            logResponse({ status: 500, url: "/loginjwt", body: { error: err.message } });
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
                    <span className="text-3xl">🔑</span>
                    <div>
                        <h2 className="text-2xl font-bold text-white">JWT Bearer Login</h2>
                        <p className="text-xs font-mono text-gray-500">Stateless Token Authentication</p>
                    </div>
                </div>
                <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                    The server signs a <code className="text-blue-400 bg-blue-400/10 px-1 rounded text-xs">JWT</code> containing the userId. The client stores it in <code className="text-blue-400 bg-blue-400/10 px-1 rounded text-xs">sessionStorage</code> and sends it in the <code className="text-blue-400 bg-blue-400/10 px-1 rounded text-xs">Authorization: Bearer</code> header.
                </p>
            </div>

            {/* Flow Diagram */}
            <FlowDiagram nodes={jwtFlowNodes} title="Authentication Flow" />

            {/* Login Form */}
            <form onSubmit={handleLogin} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <label htmlFor="jwt-email" className="text-sm text-gray-400">Email</label>
                        <input type="email" id="jwt-email" value={email} onChange={(e) => setEmail(e.target.value)} required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="jwt-password" className="text-sm text-gray-400">Password</label>
                        <input type="password" id="jwt-password" value={password} onChange={(e) => setPassword(e.target.value)} required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <button type="submit" disabled={isPending}
                        className="mt-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2 text-sm transition-colors cursor-pointer">
                        {isPending ? "Logging in..." : "Log In"}
                    </button>
                </div>

                {result && <DashJwt />}
                {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            </form>
        </motion.div>
    );
};

export default LoginJwt;