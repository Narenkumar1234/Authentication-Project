import { motion, AnimatePresence } from "framer-motion";

const statusConfig = {
    pending: {
        icon: "⏳",
        color: "text-yellow-400",
        dotColor: "bg-yellow-400",
        bgColor: "bg-yellow-400/5",
        borderColor: "border-yellow-400/20",
        pulse: true,
    },
    success: {
        icon: "✅",
        color: "text-emerald-400",
        dotColor: "bg-emerald-400",
        bgColor: "bg-emerald-400/5",
        borderColor: "border-emerald-400/20",
        pulse: false,
    },
    error: {
        icon: "❌",
        color: "text-red-400",
        dotColor: "bg-red-400",
        bgColor: "bg-red-400/5",
        borderColor: "border-red-400/20",
        pulse: false,
    },
    info: {
        icon: "ℹ️",
        color: "text-blue-400",
        dotColor: "bg-blue-400",
        bgColor: "bg-blue-400/5",
        borderColor: "border-blue-400/20",
        pulse: false,
    },
    warning: {
        icon: "⚠️",
        color: "text-amber-400",
        dotColor: "bg-amber-400",
        bgColor: "bg-amber-400/5",
        borderColor: "border-amber-400/20",
        pulse: false,
    },
};

const formatTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    }) + `.${String(d.getMilliseconds()).padStart(3, "0")}`;
};

const FlowTimeline = ({ steps }) => {
    if (steps.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center">
                <div className="text-4xl mb-4 opacity-30">⚡</div>
                <p className="text-gray-500 font-mono text-sm">No flow steps yet</p>
                <p className="text-gray-600 font-mono text-xs mt-1">
                    Submit a login to see the flow
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-1">
            <AnimatePresence>
                {steps.map((step, index) => {
                    const config = statusConfig[step.status] || statusConfig.info;
                    return (
                        <motion.div
                            key={step.id}
                            initial={{ opacity: 0, x: 20, height: 0 }}
                            animate={{ opacity: 1, x: 0, height: "auto" }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className={`relative flex items-start gap-3 p-3 rounded-lg border ${config.bgColor} ${config.borderColor} transition-colors`}
                        >
                            {/* Timeline connector */}
                            {index < steps.length - 1 && (
                                <div className="absolute left-[22px] top-10 bottom-0 w-px bg-gray-800 translate-y-1" />
                            )}

                            {/* Status dot */}
                            <div className="relative flex-shrink-0 mt-0.5">
                                <div
                                    className={`w-3 h-3 rounded-full ${config.dotColor} ${
                                        config.pulse ? "animate-pulse" : ""
                                    }`}
                                />
                                {config.pulse && (
                                    <div
                                        className={`absolute inset-0 w-3 h-3 rounded-full ${config.dotColor} opacity-40 animate-ping`}
                                    />
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <p className={`font-mono text-xs leading-relaxed ${config.color}`}>
                                    {step.message}
                                </p>
                                {step.detail && (
                                    <pre className="mt-1 text-[10px] font-mono text-gray-600 bg-gray-900/50 rounded p-2 overflow-x-auto whitespace-pre-wrap break-all">
                                        {step.detail}
                                    </pre>
                                )}
                            </div>

                            {/* Timestamp */}
                            <span className="flex-shrink-0 text-[10px] font-mono text-gray-600 mt-0.5">
                                {formatTime(step.timestamp)}
                            </span>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
};

export default FlowTimeline;
