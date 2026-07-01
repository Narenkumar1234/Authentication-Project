import { motion, AnimatePresence } from "framer-motion";

const statusColors = {
    2: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    3: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    4: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    5: "bg-red-500/20 text-red-400 border-red-500/30",
};

const getStatusColor = (status) => {
    const firstDigit = Math.floor(status / 100);
    return statusColors[firstDigit] || statusColors[2];
};

const formatJson = (obj) => {
    try {
        if (typeof obj === "string") return obj;
        return JSON.stringify(obj, null, 2);
    } catch {
        return String(obj);
    }
};

const ResponseView = ({ responses }) => {
    if (responses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center">
                <div className="text-4xl mb-4 opacity-30">📥</div>
                <p className="text-gray-500 font-mono text-sm">No responses captured</p>
                <p className="text-gray-600 font-mono text-xs mt-1">
                    Server responses will appear here
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <AnimatePresence>
                {responses.map((res, index) => {
                    const colorClass = getStatusColor(res.status || 200);
                    return (
                        <motion.div
                            key={res.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="rounded-lg border border-gray-800 bg-gray-900/50 overflow-hidden"
                        >
                            {/* Status + URL */}
                            <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-800/50">
                                <span
                                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${colorClass}`}
                                >
                                    {res.status || 200}
                                </span>
                                {res.url && (
                                    <span className="font-mono text-xs text-gray-400 truncate">
                                        {res.url}
                                    </span>
                                )}
                                {res.statusText && (
                                    <span className="font-mono text-xs text-gray-500">
                                        {res.statusText}
                                    </span>
                                )}
                            </div>

                            {/* Headers */}
                            {res.headers && (
                                <div className="px-3 py-2 border-b border-gray-800/30">
                                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                                        Response Headers
                                    </p>
                                    <pre className="text-[11px] font-mono text-gray-400 whitespace-pre-wrap break-all">
                                        {formatJson(res.headers)}
                                    </pre>
                                </div>
                            )}

                            {/* Body */}
                            {res.body && (
                                <div className="px-3 py-2">
                                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                                        Response Body
                                    </p>
                                    <pre className="text-[11px] font-mono text-cyan-300/80 bg-gray-950/50 rounded p-2 whitespace-pre-wrap break-all">
                                        {formatJson(res.body)}
                                    </pre>
                                </div>
                            )}
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default ResponseView;
