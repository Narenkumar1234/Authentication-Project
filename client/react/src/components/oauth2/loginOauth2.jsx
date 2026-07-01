import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { useInspector } from "../../hooks/useInspector";
import FlowDiagram from "../flow/FlowDiagram";
import { oauthFlowNodes } from "../flow/flowConfigs";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const LoginOauth2 = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const { logStep, logRequest, logResponse, logStorage, clearLogs } = useInspector();

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await axios.get("http://localhost:3000/auth/me");
                if (response.data) {
                    setUser(response.data);
                    // Log the post-redirect state
                    await delay(300);
                    logStep("🔗 User returned from OAuth provider redirect", "success");
                    await delay(200);
                    logStep("Server exchanged authorization code for access token (via Passport.js)", "success");
                    await delay(200);
                    logStep("Server fetched user profile from provider API", "success");
                    await delay(200);

                    logRequest({
                        method: "GET",
                        url: "http://localhost:3000/auth/me",
                        headers: { Cookie: "connect.sid=<session-id>" },
                    });

                    logResponse({
                        status: 200,
                        url: "/auth/me",
                        body: {
                            id: response.data.id,
                            username: response.data.username || response.data.displayName,
                            provider: response.data.provider,
                        },
                    });

                    logStorage({
                        type: "session",
                        key: "passport.user",
                        value: JSON.stringify({ id: response.data.id, provider: response.data.provider }),
                    });

                    logStep("✨ OAuth2 login verified — User session active!", "success");
                }
            } catch (err) {
                console.error("Error fetching user data", err);
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    const handleOAuthClick = (provider) => {
        clearLogs();

        logStep(`Initiating OAuth2 flow with ${provider}...`, "pending");
        logStep(`Redirecting browser to ${provider} authorization server...`, "pending");

        if (provider === "GitHub") {
            logRequest({
                method: "GET",
                url: "http://localhost:3000/auth/github",
                headers: {},
            });
            logStep(
                "🔗 Server redirects → https://github.com/login/oauth/authorize?client_id=...&scope=user:email",
                "info"
            );
        } else {
            logRequest({
                method: "GET",
                url: "http://localhost:3000/auth/google",
                headers: {},
            });
            logStep(
                "🔗 Server redirects → https://accounts.google.com/o/oauth2/v2/auth?scope=profile+email",
                "info"
            );
        }

        logStep("⏳ Waiting for user to grant consent on provider page...", "pending");
        logStep(`ℹ️ After consent, ${provider} redirects back to /auth/${provider.toLowerCase()}/callback with an authorization code`, "info");
        logStep("ℹ️ Server exchanges code for access token + fetches profile via Passport.js", "info");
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
                    <span className="text-3xl">🌐</span>
                    <div>
                        <h2 className="text-2xl font-bold text-white">OAuth 2.0</h2>
                        <p className="text-xs font-mono text-gray-500">GitHub & Google Social Login</p>
                    </div>
                </div>
                <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                    Delegated authentication using the <code className="text-violet-400 bg-violet-400/10 px-1 rounded text-xs">Authorization Code</code> flow. The user authenticates with GitHub or Google, and the server receives a callback with an authorization code to exchange for an access token.
                </p>
            </div>

            {/* Flow Diagram */}
            <FlowDiagram nodes={oauthFlowNodes} title="OAuth2 Authorization Code Flow" />

            {/* Login Buttons */}
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 shadow-lg">
                <div className="flex flex-col gap-4">
                    <a
                        href="http://localhost:3000/auth/github"
                        onClick={() => handleOAuthClick("GitHub")}
                        className="flex items-center justify-center gap-3 bg-gray-800 text-white px-4 py-3 rounded-xl hover:bg-gray-700 border border-gray-700 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                        </svg>
                        Sign in with GitHub
                    </a>

                    <a
                        href="http://localhost:3000/auth/google"
                        onClick={() => handleOAuthClick("Google")}
                        className="flex items-center justify-center gap-3 bg-red-700/80 text-white px-4 py-3 rounded-xl hover:bg-red-600 border border-red-800 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Sign in with Google
                    </a>
                </div>

                {/* User info after OAuth */}
                {loading ? (
                    <div className="mt-6 text-center">
                        <p className="text-gray-500 text-sm font-mono">Checking OAuth session...</p>
                    </div>
                ) : user ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl"
                    >
                        <h3 className="text-lg text-emerald-400 font-bold mb-3">✅ Authenticated!</h3>
                        <div className="space-y-2 text-sm font-mono">
                            {user.id && (
                                <p className="text-gray-300"><span className="text-gray-500">ID:</span> {user.id}</p>
                            )}
                            {(user.username || user.displayName) && (
                                <p className="text-gray-300"><span className="text-gray-500">Name:</span> {user.username || user.displayName}</p>
                            )}
                            {user.provider && (
                                <p className="text-gray-300"><span className="text-gray-500">Provider:</span> {user.provider}</p>
                            )}
                            {user.profileUrl && (
                                <p className="text-gray-300">
                                    <span className="text-gray-500">Profile:</span>{" "}
                                    <a href={user.profileUrl} target="_blank" className="text-blue-400 underline hover:text-blue-300">
                                        {user.profileUrl}
                                    </a>
                                </p>
                            )}
                        </div>
                    </motion.div>
                ) : (
                    <div className="mt-6 text-center">
                        <p className="text-gray-600 text-xs font-mono">Not authenticated — click a provider above</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};