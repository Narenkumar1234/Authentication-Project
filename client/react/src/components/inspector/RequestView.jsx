import { motion, AnimatePresence } from "framer-motion";

const methodColors = {
    POST: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    GET: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    PUT: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    DELETE: "bg-red-500/20 text-red-400 border-red-500/30",
};

const formatJson = (obj) => {
    try {
        if (typeof obj === "string") return obj;
        return JSON.stringify(obj, null, 2);
    } catch {
        return String(obj);
    }
};

const RequestView = ({ requests }) => {
    if (requests.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center">
                <div className="text-4xl mb-4 opacity-30">📤</div>
                <p className="text-gray-500 font-mono text-sm">No requests captured</p>
                <p className="text-gray-600 font-mono text-xs mt-1">
                    Requests will appear here during login
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <AnimatePresence>
                {requests.map((req, index) => {
                    const colorClass = methodColors[req.method?.toUpperCase()] || methodColors.GET;
                    return (
                        <motion.div
                            key={req.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="rounded-lg border border-gray-800 bg-gray-900/50 overflow-hidden"
                        >
                            {/* Method + URL */}
                            <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-800/50">
                                <span
                                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${colorClass}`}
                                >
                                    {req.method?.toUpperCase() || "GET"}
                                </span>
                                <span className="font-mono text-xs text-gray-300 truncate">
                                    {req.url}
                                </span>
                            </div>

                            {/* Headers */}
                            {req.headers && (
                                <div className="px-3 py-2 border-b border-gray-800/30">
                                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                                        Headers
                                    </p>
                                    <pre className="text-[11px] font-mono text-gray-400 whitespace-pre-wrap break-all">
                                        {formatJson(req.headers)}
                                    </pre>
                                </div>
                            )}

                            {/* Body */}
                            {req.body && (
                                <div className="px-3 py-2">
                                    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                                        Body
                                    </p>
                                    <pre className="text-[11px] font-mono text-emerald-300/80 bg-gray-950/50 rounded p-2 whitespace-pre-wrap break-all">
                                        {formatJson(req.body)}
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

export default RequestView;
