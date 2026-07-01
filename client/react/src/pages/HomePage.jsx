import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const authMethods = [
    {
        to: "/auth/session",
        icon: "🍪",
        title: "Session-Based",
        subtitle: "Cookie + Server Session",
        description:
            "Traditional server-side sessions using express-session. The server stores session data and sends a cookie (connect.sid) to the browser.",
        gradient: "from-amber-500/20 to-orange-500/10",
        border: "border-amber-500/20 hover:border-amber-500/40",
        iconBg: "bg-amber-500/10",
        accent: "text-amber-400",
    },
    {
        to: "/auth/jwt",
        icon: "🔑",
        title: "JWT Bearer",
        subtitle: "Stateless Token Auth",
        description:
            "JSON Web Tokens signed with HS256. The token lives in sessionStorage and is sent via the Authorization header on each request.",
        gradient: "from-blue-500/20 to-cyan-500/10",
        border: "border-blue-500/20 hover:border-blue-500/40",
        iconBg: "bg-blue-500/10",
        accent: "text-blue-400",
    },
    {
        to: "/auth/refresh",
        icon: "🔄",
        title: "Access + Refresh",
        subtitle: "Token Rotation",
        description:
            "Short-lived access tokens (15m) paired with long-lived refresh tokens (7d) stored in httpOnly cookies for silent token renewal.",
        gradient: "from-emerald-500/20 to-teal-500/10",
        border: "border-emerald-500/20 hover:border-emerald-500/40",
        iconBg: "bg-emerald-500/10",
        accent: "text-emerald-400",
    },
    {
        to: "/auth/oauth",
        icon: "🌐",
        title: "OAuth 2.0",
        subtitle: "GitHub & Google",
        description:
            "Delegated authentication via OAuth 2.0 Authorization Code flow. Passport.js handles the redirect dance with GitHub and Google.",
        gradient: "from-violet-500/20 to-purple-500/10",
        border: "border-violet-500/20 hover:border-violet-500/40",
        iconBg: "bg-violet-500/10",
        accent: "text-violet-400",
    },
];

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const HomePage = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-8 py-16">
            {/* Hero */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center mb-16"
            >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono mb-6">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
                    Interactive Learning Lab
                </div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent mb-4">
                    Authentication Explorer
                </h1>
                <p className="text-gray-400 text-lg max-w-xl mx-auto leading-relaxed">
                    Explore different authentication strategies with live, visual
                    breakdowns of every step happening under the hood.
                </p>
            </motion.div>

            {/* Cards */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full"
            >
                {authMethods.map((method) => (
                    <motion.div key={method.to} variants={item}>
                        <Link
                            to={method.to}
                            className={`group block relative p-6 rounded-2xl border bg-gradient-to-br ${method.gradient} ${method.border} transition-all duration-300 hover:shadow-xl hover:shadow-black/20 hover:-translate-y-1`}
                        >
                            {/* Icon */}
                            <div
                                className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${method.iconBg} text-2xl mb-4`}
                            >
                                {method.icon}
                            </div>

                            {/* Text */}
                            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-white/90">
                                {method.title}
                            </h3>
                            <p className={`text-xs font-mono ${method.accent} mb-3`}>
                                {method.subtitle}
                            </p>
                            <p className="text-sm text-gray-400 leading-relaxed">
                                {method.description}
                            </p>

                            {/* Arrow */}
                            <div className="absolute top-6 right-6 text-gray-600 group-hover:text-gray-400 group-hover:translate-x-1 transition-all">
                                →
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

export default HomePage;
