import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const FlowDiagram = ({ nodes, title }) => {
    const [activeIndex, setActiveIndex] = useState(-1);

    useEffect(() => {
        if (nodes.length === 0) return;
        setActiveIndex(-1);
        let i = 0;
        const interval = setInterval(() => {
            setActiveIndex(i);
            i++;
            if (i >= nodes.length) {
                clearInterval(interval);
            }
        }, 600);
        return () => clearInterval(interval);
    }, [nodes]);

    return (
        <div className="mb-6">
            {title && (
                <h3 className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-3">
                    {title}
                </h3>
            )}
            <div className="flex items-center gap-1 overflow-x-auto pb-2 custom-scrollbar">
                {nodes.map((node, index) => (
                    <div key={index} className="flex items-center flex-shrink-0">
                        {/* Node */}
                        <motion.div
                            initial={{ opacity: 0.3, scale: 0.9 }}
                            animate={{
                                opacity: index <= activeIndex ? 1 : 0.3,
                                scale: index === activeIndex ? 1.05 : 1,
                            }}
                            transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
                            className={`relative px-3 py-1.5 rounded-lg border text-[10px] font-mono whitespace-nowrap transition-colors ${
                                index <= activeIndex
                                    ? `${node.activeColor || "bg-indigo-500/15 border-indigo-500/40 text-indigo-300"}`
                                    : "bg-gray-900/50 border-gray-800 text-gray-600"
                            }`}
                        >
                            <span className="mr-1.5">{node.icon}</span>
                            {node.label}
                            {index === activeIndex && (
                                <motion.div
                                    className="absolute -bottom-1 left-1/2 w-1.5 h-1.5 rounded-full bg-indigo-400"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: [1, 1.5, 1] }}
                                    transition={{ repeat: Infinity, duration: 1 }}
                                    style={{ transform: "translateX(-50%)" }}
                                />
                            )}
                        </motion.div>

                        {/* Arrow connector */}
                        {index < nodes.length - 1 && (
                            <motion.div
                                initial={{ opacity: 0.2 }}
                                animate={{
                                    opacity: index < activeIndex ? 1 : 0.2,
                                }}
                                transition={{ duration: 0.3 }}
                                className="flex items-center mx-0.5"
                            >
                                <div className={`w-4 h-px ${index < activeIndex ? "bg-indigo-500/60" : "bg-gray-700"}`} />
                                <div
                                    className={`w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-l-[5px] ${
                                        index < activeIndex ? "border-l-indigo-500/60" : "border-l-gray-700"
                                    }`}
                                />
                            </motion.div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FlowDiagram;
