import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";

const navItems = [
    { to: "/", icon: "🏠", label: "Home", end: true },
    { to: "/signup", icon: "📝", label: "Sign Up" },
    { to: "/auth/session", icon: "🍪", label: "Session" },
    { to: "/auth/jwt", icon: "🔑", label: "JWT" },
    { to: "/auth/refresh", icon: "🔄", label: "Refresh" },
    { to: "/auth/oauth", icon: "🌐", label: "OAuth2" },
];

const Sidebar = () => {
    return (
        <aside className="w-56 flex-shrink-0 bg-gray-950 border-r border-gray-800 flex flex-col h-screen sticky top-0">
            {/* Brand */}
            <div className="px-5 py-6 border-b border-gray-800">
                <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                    Auth Explorer
                </h1>
                <p className="text-[10px] font-mono text-gray-600 mt-1">
                    Learning Authentication
                </p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                            `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                                isActive
                                    ? "text-white"
                                    : "text-gray-400 hover:text-gray-200 hover:bg-gray-900/50"
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <motion.div
                                        layoutId="sidebarActive"
                                        className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-violet-600/10 border border-indigo-500/20 rounded-xl"
                                        transition={{
                                            type: "spring",
                                            stiffness: 350,
                                            damping: 30,
                                        }}
                                    />
                                )}
                                <span className="relative text-base z-10">{item.icon}</span>
                                <span className="relative z-10">{item.label}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="sidebarDot"
                                        className="absolute right-3 w-1.5 h-1.5 rounded-full bg-indigo-400"
                                        transition={{
                                            type: "spring",
                                            stiffness: 350,
                                            damping: 30,
                                        }}
                                    />
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-gray-800">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-[10px] font-mono text-gray-600">
                        Server: localhost:3000
                    </span>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
