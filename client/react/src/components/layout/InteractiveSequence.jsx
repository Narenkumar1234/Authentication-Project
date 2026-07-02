import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, Shield, Info } from 'lucide-react';

const ACTORS = [
    { id: 'Client', label: 'Client (React)' },
    { id: 'Server', label: 'Server (Node)' },
    { id: 'Database', label: 'Database (PG)' },
    { id: 'OAuth Provider', label: 'OAuth Identity' },
];

export default function InteractiveSequence({ steps, activeStepIdx, onStepSelect, usesOAuth = false }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(2500); // ms per step
    const [selectedStepIdx, setSelectedStepIdx] = useState(activeStepIdx);

    // Sync selected step index with active index from parent route
    useEffect(() => {
        setSelectedStepIdx(activeStepIdx);
    }, [activeStepIdx]);

    // Handle auto playback loop
    useEffect(() => {
        let intervalId;
        if (isPlaying) {
            intervalId = setInterval(() => {
                setSelectedStepIdx((prev) => {
                    const next = prev + 1;
                    if (next >= steps.length) {
                        return 0;
                    }
                    onStepSelect?.(next);
                    return next;
                });
            }, playbackSpeed);
        }
        return () => clearInterval(intervalId);
    }, [isPlaying, playbackSpeed, steps.length, onStepSelect]);

    const activeActors = usesOAuth ? ACTORS : ACTORS.filter(a => a.id !== 'OAuth Provider');
    const getActorIndex = (actorId) => activeActors.findIndex(a => a.id === actorId);

    const handleStepClick = (idx) => {
        setIsPlaying(false);
        setSelectedStepIdx(idx);
        onStepSelect?.(idx);
    };

    const handlePrev = () => {
        setIsPlaying(false);
        const prevIdx = Math.max(0, selectedStepIdx - 1);
        setSelectedStepIdx(prevIdx);
        onStepSelect?.(prevIdx);
    };

    const handleNext = () => {
        setIsPlaying(false);
        const nextIdx = Math.min(steps.length - 1, selectedStepIdx + 1);
        setSelectedStepIdx(nextIdx);
        onStepSelect?.(nextIdx);
    };

    const currentStep = steps[selectedStepIdx] || steps[0];

    return (
        <div className="w-full bg-gray-900 border border-gray-800/80 rounded-2xl p-5 shadow-xl flex flex-col gap-5 text-left font-sans">
            {/* Header with Playback Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-800 pb-3 gap-3">
                <div>
                    <h3 className="text-sm font-bold text-gray-200 tracking-wide font-mono">FLOW_SEQUENCE_DIAGRAM</h3>
                    <p className="text-[10px] text-gray-500">Interactive step-by-step walkthrough</p>
                </div>

                {/* Media Controller Buttons */}
                <div className="flex items-center gap-2 bg-gray-950 px-3 py-1.5 rounded-xl border border-gray-850 shrink-0">
                    <button
                        onClick={handlePrev}
                        disabled={selectedStepIdx === 0}
                        className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-gray-200 disabled:opacity-20 cursor-pointer"
                        title="Previous Step"
                    >
                        <SkipBack className="w-3.5 h-3.5" />
                    </button>

                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className={`p-1 rounded text-white cursor-pointer ${isPlaying ? 'bg-indigo-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                        title={isPlaying ? 'Pause Autoplay' : 'Autoplay Flow'}
                    >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>

                    <button
                        onClick={handleNext}
                        disabled={selectedStepIdx === steps.length - 1}
                        className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-gray-200 disabled:opacity-20 cursor-pointer"
                        title="Next Step"
                    >
                        <SkipForward className="w-3.5 h-3.5" />
                    </button>
                    
                    <div className="h-4 w-px bg-gray-800 mx-1" />
                    
                    <select 
                        value={playbackSpeed}
                        onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                        className="bg-transparent text-[9px] font-mono text-gray-400 focus:outline-none cursor-pointer"
                    >
                        <option value={4000}>Slow (4s)</option>
                        <option value={2500}>Normal (2.5s)</option>
                        <option value={1200}>Fast (1.2s)</option>
                    </select>
                </div>
            </div>

            {/* Sequence Diagram Visual Canvas */}
            <div className="relative min-h-[220px] border border-gray-850 bg-gray-950/80 rounded-xl p-4 overflow-x-auto hide-scrollbar">
                <div className="min-w-[480px] h-full relative">
                    {/* Fixed Actors Header */}
                    <div className="flex justify-between w-full relative z-20">
                        {activeActors.map(actor => (
                            <div key={actor.id} className="flex-1 flex justify-center">
                                <div className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition-all duration-300 ${
                                    currentStep && (currentStep.from === actor.id || currentStep.to === actor.id)
                                        ? 'bg-indigo-500/15 border-indigo-400 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.25)]'
                                        : 'bg-gray-900 border-gray-800 text-gray-400'
                                }`}>
                                    {actor.label}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Vertical Lifelines */}
                    <div className="absolute top-10 bottom-2 left-0 right-0 flex justify-between z-0 pointer-events-none">
                        {activeActors.map(actor => (
                            <div key={`line-${actor.id}`} className="flex-1 flex justify-center">
                                <div className={`w-px h-full border-l border-dashed transition-colors duration-300 ${
                                    currentStep && (currentStep.from === actor.id || currentStep.to === actor.id)
                                        ? 'border-indigo-500/30'
                                        : 'border-gray-800'
                                }`} />
                            </div>
                        ))}
                    </div>

                    {/* horizontal message arrows */}
                    <div className="relative z-10 flex flex-col gap-6 pb-4 mt-8 w-full">
                        {steps.map((step, idx) => {
                            const fromIdx = getActorIndex(step.from);
                            const toIdx = getActorIndex(step.to);
                            
                            if (fromIdx === -1 || toIdx === -1) return null;

                            const isLeftToRight = toIdx > fromIdx;
                            const distance = Math.abs(toIdx - fromIdx);
                            const widthPercent = (distance / (activeActors.length - 1)) * 100;
                            const leftPercent = (Math.min(fromIdx, toIdx) / (activeActors.length - 1)) * 100;
                            const isSelected = selectedStepIdx === idx;

                            return (
                                <div
                                    key={step.id || idx}
                                    onClick={() => handleStepClick(idx)}
                                    className={`relative w-full h-7 flex items-center group cursor-pointer transition-all ${
                                        isSelected ? 'z-20 scale-[1.01]' : 'opacity-40 hover:opacity-70'
                                    }`}
                                >
                                    <div 
                                        className="absolute h-full flex flex-col justify-center"
                                        style={{ 
                                            left: `calc(${leftPercent}% + ${isLeftToRight ? '12px' : '0px'})`, 
                                            width: `calc(${widthPercent}% - 12px)` 
                                        }}
                                    >
                                        {/* Step label inside arrow */}
                                        <div className={`text-[8.5px] font-semibold mb-0.5 text-center truncate px-2 font-mono transition-colors ${
                                            isSelected ? 'text-indigo-300 font-bold' : 'text-gray-500 group-hover:text-gray-400'
                                        }`}>
                                            {step.title}
                                        </div>
                                        
                                        {/* Line & Arrowhead */}
                                        <div className="relative w-full">
                                            {/* Static background path */}
                                            <div className={`h-[1px] w-full ${
                                                isSelected ? 'bg-indigo-500' : 'bg-gray-800'
                                            }`} />

                                            {/* Animated active path line */}
                                            {isSelected && (
                                                <motion.div 
                                                    className="absolute top-0 bottom-0 bg-indigo-400 w-full"
                                                    initial={{ [isLeftToRight ? 'left' : 'right']: 0, width: 0 }}
                                                    animate={{ width: '100%' }}
                                                    transition={{ duration: 0.6, ease: "easeOut" }}
                                                />
                                            )}

                                            {/* Animated Packet Circle */}
                                            {isSelected && (
                                                <motion.div
                                                    className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-indigo-400 rounded-full shadow-[0_0_8px_rgba(129,140,248,0.8)]"
                                                    initial={{ left: isLeftToRight ? 0 : '100%' }}
                                                    animate={{ left: isLeftToRight ? '100%' : 0 }}
                                                    transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
                                                />
                                            )}

                                            {/* Arrowhead marker */}
                                            <div 
                                                className={`absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 ${
                                                    isSelected ? 'text-indigo-400 border-indigo-400' : 'text-gray-700'
                                                }`}
                                                style={{ 
                                                    [isLeftToRight ? 'right' : 'left']: '-1px',
                                                    borderTop: '1px solid currentColor',
                                                    borderRight: '1px solid currentColor',
                                                    transform: `translateY(-50%) rotate(${isLeftToRight ? '45deg' : '-135deg'})`
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Step Detail Explanation Panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Details Card */}
                <div className="bg-gray-950 border border-gray-850 p-4 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-indigo-400 font-bold border-b border-gray-850 pb-1.5 mb-1 text-xs">
                        <Info className="w-3.5 h-3.5" />
                        <span>Step Description</span>
                    </div>
                    <p className="text-[11px] text-gray-300 leading-relaxed">
                        {currentStep ? currentStep.shortDesc : "Select a step above to inspect the message flow."}
                    </p>
                </div>

                {/* Security Insights Card */}
                <div className="bg-gray-950 border border-gray-850 p-4 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold border-b border-gray-850 pb-1.5 mb-1 text-xs">
                        <Shield className="w-3.5 h-3.5" />
                        <span>Security Insight</span>
                    </div>
                    <p className="text-[11px] text-gray-300 leading-relaxed">
                        {currentStep ? currentStep.securityInsight : "Click on steps to read developer security tips."}
                    </p>
                </div>
            </div>
        </div>
    );
}
