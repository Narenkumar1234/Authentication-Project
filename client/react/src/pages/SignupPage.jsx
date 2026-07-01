import { useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { useInspector } from "../hooks/useInspector";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SignupPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isPending, setIsPending] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const { logStep, updateStep, logRequest, logResponse, logStorage, clearLogs } = useInspector();

    const handleSignup = async (e) => {
        e.preventDefault();
        clearLogs();
        setResult(null);
        setError(null);
        setIsPending(true);

        if (password !== confirmPassword) {
            logStep("❌ Client validation: Passwords do not match", "error");
            setError("Passwords do not match");
            setIsPending(false);
            return;
        }

        if (!email || !password) {
            logStep("❌ Client validation: Missing email or password", "error");
            setError("Please provide both email and password");
            setIsPending(false);
            return;
        }

        const step1 = logStep("Submitting registration to POST /signup", "pending");

        logRequest({
            method: "POST",
            url: "http://localhost:3000/signup",
            headers: { "Content-Type": "application/json" },
            body: { email, password: "••••••••" },
        });

        await delay(400);
        updateStep(step1, { status: "success", message: "Registration data sent to POST /signup" });

        const step2 = logStep("Server hashing password with bcrypt (10 salt rounds)...", "pending");
        await delay(300);

        try {
            const resp = await axios.post("http://localhost:3000/signup", { email, password });

            updateStep(step2, { status: "success", message: "Password hashed: bcrypt.hash(password, 10)" });
            await delay(200);

            const step3 = logStep("Server inserting user into PostgreSQL...", "pending");
            await delay(200);

            if (resp.data.state === "successfully user created") {
                updateStep(step3, { status: "success", message: "INSERT INTO users (email, password) VALUES ($1, $2)" });

                logResponse({
                    status: 200,
                    url: "/signup",
                    body: { state: resp.data.state },
                });

                logStorage({
                    type: "session",
                    key: "Database Row",
                    value: `{ email: "${email}", password: "<bcrypt-hash>" }`,
                });

                setResult(resp.data.state);
                logStep("✨ Registration complete — User created! You can now login.", "success");
            } else {
                updateStep(step3, { status: "error", message: "Database insert failed" });
                logResponse({ status: 500, url: "/signup", body: resp.data });
                setError(resp.data.state || "Registration failed");
                logStep(`❌ Registration failed — ${resp.data.state}`, "error");
            }
        } catch (err) {
            logStep(`❌ Error: ${err.message}`, "error");
            logResponse({ status: 500, url: "/signup", body: { error: err.message } });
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
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">📝</span>
                    <div>
                        <h2 className="text-2xl font-bold text-white">Create Account</h2>
                        <p className="text-xs font-mono text-gray-500">User Registration</p>
                    </div>
                </div>
                <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                    Register a new account. The password is hashed with <code className="text-amber-400 bg-amber-400/10 px-1 rounded text-xs">bcrypt</code> (10 salt rounds) before being stored in PostgreSQL.
                </p>
            </div>

            <form onSubmit={handleSignup} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <label htmlFor="signup-email" className="text-sm text-gray-400">Email</label>
                        <input type="email" id="signup-email" value={email} onChange={(e) => setEmail(e.target.value)} required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="signup-password" className="text-sm text-gray-400">Password</label>
                        <input type="password" id="signup-password" value={password} onChange={(e) => setPassword(e.target.value)} required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label htmlFor="signup-confirm" className="text-sm text-gray-400">Confirm Password</label>
                        <input type="password" id="signup-confirm" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <button type="submit" disabled={isPending}
                        className="mt-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2 text-sm transition-colors cursor-pointer">
                        {isPending ? "Signing up..." : "Sign Up"}
                    </button>
                </div>

                {result && <p className="text-emerald-400 text-sm mt-3">✅ {result}</p>}
                {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            </form>
        </motion.div>
    );
};

export default SignupPage;
