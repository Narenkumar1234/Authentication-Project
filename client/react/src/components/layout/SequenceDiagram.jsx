import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { useLogger } from '../../context/LoggerContext';

const ACTORS = [
    { id: 'Client', label: 'Client (React)' },
    { id: 'Server', label: 'Server (Node)' },
    { id: 'Database', label: 'Database (PG)' },
    { id: 'OAuth Provider', label: 'OAuth (GitHub/Google)' },
];

export default function SequenceDiagram() {
    const { logs, clearLogs } = useLogger();
    const bottomRef = useRef(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs]);

    const getActorIndex = (actorId) => ACTORS.findIndex(a => a.id === actorId);

    const getArrowColor = (status) => {
        switch (status) {
            case 'success': return 'text-green-400 border-green-400';
            case 'error': return 'text-red-400 border-red-400';
            case 'info': return 'text-blue-400 border-blue-400';
            case 'network': return 'text-yellow-400 border-yellow-400';
            default: return 'text-gray-400 border-gray-400';
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 shadow-2xl overflow-hidden relative">
            <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800 z-20 relative">
                <span className="font-mono text-sm font-semibold text-gray-400 tracking-wider">SEQUENCE_DIAGRAM</span>
                <button 
                    onClick={clearLogs}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded transition-all"
                    title="Clear Logs"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto relative p-4 font-mono text-sm hide-scrollbar">
                {/* Fixed Header Row for Actors */}
                <div className="flex justify-between w-full mb-8 relative z-20">
                    {ACTORS.map(actor => (
                        <div key={actor.id} className="flex-1 flex flex-col items-center">
                            <div className="bg-gray-800 border border-gray-700 px-3 py-1.5 rounded text-xs font-semibold text-gray-300 whitespace-nowrap text-center">
                                {actor.label}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Vertical Lifelines */}
                <div className="absolute top-16 bottom-0 left-4 right-4 flex justify-between z-0">
                    {ACTORS.map(actor => (
                        <div key={`line-${actor.id}`} className="flex-1 flex justify-center">
                            <div className="w-px h-full bg-gray-800/50 border-l border-dashed border-gray-700/50" />
                        </div>
                    ))}
                </div>

                {/* Animated Arrows */}
                <div className="relative z-10 space-y-8 pb-12 w-full mt-4">
                    <AnimatePresence>
                        {logs.map((log) => {
                            const fromIdx = getActorIndex(log.from);
                            const toIdx = getActorIndex(log.to);
                            
                            // Fallback if actors are invalid
                            if (fromIdx === -1 || toIdx === -1) return null;

                            const isLeftToRight = toIdx > fromIdx;
                            const distance = Math.abs(toIdx - fromIdx);
                            const widthPercent = (distance / (ACTORS.length - 1)) * 100;
                            const leftPercent = (Math.min(fromIdx, toIdx) / (ACTORS.length - 1)) * 100;

                            return (
                                <motion.div
                                    key={log.id}
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="relative w-full flex items-center h-8"
                                >
                                    <div 
                                        className="absolute h-full flex flex-col justify-center"
                                        style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                                    >
                                        <div className={`text-xs mb-1 truncate text-center ${getArrowColor(log.status).split(' ')[0]}`}>
                                            {log.text}
                                        </div>
                                        
                                        <div className="relative w-full h-px bg-current">
                                            {/* Line */}
                                            <motion.div 
                                                className={`absolute top-0 bottom-0 ${getArrowColor(log.status).split(' ')[0]} border-t border-dashed w-full`}
                                                initial={{ width: 0 }}
                                                animate={{ width: '100%' }}
                                                transition={{ duration: 0.5, ease: "easeOut" }}
                                            />
                                            {/* Arrowhead */}
                                            <div 
                                                className={`absolute top-1/2 -translate-y-1/2 w-2 h-2 ${getArrowColor(log.status).split(' ')[0]}`}
                                                style={{ 
                                                    [isLeftToRight ? 'right' : 'left']: '-1px',
                                                    borderTop: '1px solid currentColor',
                                                    borderRight: '1px solid currentColor',
                                                    transform: `translateY(-50%) rotate(${isLeftToRight ? '45deg' : '-135deg'})`
                                                }}
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                    <div ref={bottomRef} className="h-4" />
                </div>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}} />
        </div>
    );
}
