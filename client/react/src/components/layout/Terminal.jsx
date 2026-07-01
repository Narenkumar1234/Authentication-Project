import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal as TerminalIcon, ShieldCheck, Server, AlertCircle, Info, Trash2 } from 'lucide-react';
import { useLogger } from '../../context/LoggerContext';

export default function Terminal() {
    const { logs, clearLogs } = useLogger();
    const bottomRef = useRef(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs]);

    const getIcon = (type) => {
        switch (type) {
            case 'SUCCESS': return <ShieldCheck className="w-4 h-4 text-green-400" />;
            case 'NETWORK': return <Server className="w-4 h-4 text-yellow-400" />;
            case 'ERROR': return <AlertCircle className="w-4 h-4 text-red-400" />;
            default: return <Info className="w-4 h-4 text-blue-400" />;
        }
    };

    const getColor = (type) => {
        switch (type) {
            case 'SUCCESS': return 'text-green-400';
            case 'NETWORK': return 'text-yellow-400';
            case 'ERROR': return 'text-red-400';
            default: return 'text-blue-400';
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800">
                <div className="flex items-center gap-2 text-gray-400">
                    <TerminalIcon className="w-5 h-5" />
                    <span className="font-mono text-sm font-semibold tracking-wider">AUTH_INSPECTOR</span>
                </div>
                <button 
                    onClick={clearLogs}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded transition-all"
                    title="Clear Logs"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 font-mono text-sm space-y-3">
                <AnimatePresence>
                    {logs.map((log) => (
                        <motion.div
                            key={log.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-start gap-3 bg-gray-900/50 p-2 rounded border border-gray-800/50"
                        >
                            <span className="text-gray-500 text-xs mt-0.5 whitespace-nowrap">
                                {log.timestamp.toLocaleTimeString([], { hour12: false })}
                            </span>
                            <div className="mt-0.5">{getIcon(log.type)}</div>
                            <span className={`${getColor(log.type)} leading-relaxed break-all`}>
                                {log.message}
                            </span>
                        </motion.div>
                    ))}
                </AnimatePresence>
                <div ref={bottomRef} />
            </div>
        </div>
    );
}
