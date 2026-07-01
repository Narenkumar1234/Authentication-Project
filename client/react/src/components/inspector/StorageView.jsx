import { motion, AnimatePresence } from "framer-motion";

const typeConfig = {
    cookie: {
        icon: "🍪",
        label: "Cookie",
        color: "text-amber-400",
        bgColor: "bg-amber-400/5",
        borderColor: "border-amber-400/20",
    },
    sessionStorage: {
        icon: "📦",
        label: "Session Storage",
        color: "text-blue-400",
        bgColor: "bg-blue-400/5",
        borderColor: "border-blue-400/20",
    },
    localStorage: {
        icon: "🗄️",
        label: "Local Storage",
        color: "text-purple-400",
        bgColor: "bg-purple-400/5",
        borderColor: "border-purple-400/20",
    },
    header: {
        icon: "📋",
        label: "HTTP Header",
        color: "text-cyan-400",
        bgColor: "bg-cyan-400/5",
        borderColor: "border-cyan-400/20",
    },
    session: {
        icon: "🔐",
        label: "Server Session",
        color: "text-emerald-400",
        bgColor: "bg-emerald-400/5",
        borderColor: "border-emerald-400/20",
    },
};

const truncateValue = (value, maxLen = 60) => {
    if (!value) return "—";
    const str = String(value);
    if (str.length <= maxLen) return str;
    return str.substring(0, maxLen) + "…";
};

const StorageView = ({ entries }) => {
    if (entries.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center">
                <div className="text-4xl mb-4 opacity-30">💾</div>
                <p className="text-gray-500 font-mono text-sm">No storage mutations</p>
                <p className="text-gray-600 font-mono text-xs mt-1">
                    Token/cookie storage will appear here
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <AnimatePresence>
                {entries.map((entry, index) => {
                    const config = typeConfig[entry.type] || typeConfig.sessionStorage;
                    return (
                        <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            className={`rounded-lg border p-3 ${config.bgColor} ${config.borderColor}`}
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm">{config.icon}</span>
                                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${config.color}`}>
                                    {config.label}
                                </span>
                                {entry.httpOnly && (
                                    <span className="text-[9px] font-mono bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded">
                                        httpOnly
                                    </span>
                                )}
                                {entry.secure !== undefined && (
                                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                                        entry.secure
                                            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                            : "bg-gray-500/20 text-gray-400 border-gray-500/30"
                                    }`}>
                                        {entry.secure ? "secure" : "!secure"}
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs font-mono">
                                <span className="text-gray-500">Key</span>
                                <span className="text-gray-300">{entry.key}</span>

                                <span className="text-gray-500">Value</span>
                                <span className="text-emerald-300/70 break-all">
                                    {truncateValue(entry.value, 80)}
                                </span>

                                {entry.maxAge && (
                                    <>
                                        <span className="text-gray-500">Max Age</span>
                                        <span className="text-gray-400">{entry.maxAge}</span>
                                    </>
                                )}

                                {entry.expiresIn && (
                                    <>
                                        <span className="text-gray-500">Expires</span>
                                        <span className="text-gray-400">{entry.expiresIn}</span>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default StorageView;
