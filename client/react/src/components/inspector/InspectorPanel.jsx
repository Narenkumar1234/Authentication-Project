import { motion, AnimatePresence } from "framer-motion";
import { useInspector } from "../../hooks/useInspector";
import FlowTimeline from "./FlowTimeline";
import RequestView from "./RequestView";
import ResponseView from "./ResponseView";
import StorageView from "./StorageView";

const tabs = [
    { id: "flow", label: "Flow Steps", icon: "⚡" },
    { id: "request", label: "Request", icon: "📤" },
    { id: "response", label: "Response", icon: "📥" },
    { id: "storage", label: "Storage", icon: "💾" },
];

const InspectorPanel = () => {
    const { activeTab, setActiveTab, steps, requests, responses, storageEntries, clearLogs } = useInspector();

    const getCount = (tabId) => {
        switch (tabId) {
            case "flow": return steps.length;
            case "request": return requests.length;
            case "response": return responses.length;
            case "storage": return storageEntries.length;
            default: return 0;
        }
    };

    return (
        <div className="inspector-panel flex flex-col h-full rounded-2xl border border-gray-800 bg-gray-950/80 backdrop-blur-xl overflow-hidden shadow-2xl shadow-black/30">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-900/60">
                <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                        <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
                        <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
                    </div>
                    <span className="text-xs font-mono text-gray-500 ml-2">Inspector</span>
                </div>
                <button
                    onClick={clearLogs}
                    className="text-xs text-gray-500 hover:text-gray-300 font-mono px-2 py-1 rounded hover:bg-gray-800 transition-colors cursor-pointer"
                >
                    ⊘ Clear
                </button>
            </div>

            {/* Tab Bar */}
            <div className="flex border-b border-gray-800 bg-gray-900/40">
                {tabs.map((tab) => {
                    const count = getCount(tab.id);
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`relative flex items-center gap-1.5 px-4 py-2.5 text-xs font-mono transition-colors cursor-pointer ${
                                activeTab === tab.id
                                    ? "text-indigo-300"
                                    : "text-gray-500 hover:text-gray-300"
                            }`}
                        >
                            <span>{tab.icon}</span>
                            <span>{tab.label}</span>
                            {count > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="ml-1 bg-indigo-600/40 text-indigo-300 text-[10px] px-1.5 rounded-full min-w-[18px] text-center"
                                >
                                    {count}
                                </motion.span>
                            )}
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="inspectorTab"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"
                                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                    >
                        {activeTab === "flow" && <FlowTimeline steps={steps} />}
                        {activeTab === "request" && <RequestView requests={requests} />}
                        {activeTab === "response" && <ResponseView responses={responses} />}
                        {activeTab === "storage" && <StorageView entries={storageEntries} />}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default InspectorPanel;
