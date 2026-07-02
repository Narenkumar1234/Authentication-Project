import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function StepLayout({ basePath, steps, children }) {
    const { step: activeStepId } = useParams();
    const navigate = useNavigate();

    const activeIndex = steps.findIndex(s => s.id === activeStepId);
    const currentStep = steps[activeIndex] || steps[0];

    const handleNext = () => {
        if (activeIndex < steps.length - 1) {
            navigate(`${basePath}/${steps[activeIndex + 1].id}`);
        }
    };

    const handlePrev = () => {
        if (activeIndex > 0) {
            navigate(`${basePath}/${steps[activeIndex - 1].id}`);
        }
    };

    const handleStepClick = (stepId) => {
        navigate(`${basePath}/${stepId}`);
    };

    return (
        <div className="w-full flex flex-col gap-6">
            {/* Top Stepper Navigation */}
            <div className="bg-gray-900 border border-gray-800/80 rounded-2xl p-4 shadow-lg overflow-x-auto hide-scrollbar">
                <div className="flex items-center justify-between min-w-[640px] px-2">
                    {steps.map((step, idx) => {
                        const isCompleted = idx < activeIndex;
                        const isActive = idx === activeIndex;

                        return (
                            <div key={step.id} className="flex items-center flex-1 last:flex-initial">
                                {/* Step Button */}
                                <button
                                    onClick={() => handleStepClick(step.id)}
                                    className={`flex flex-col items-center gap-1.5 focus:outline-none group relative cursor-pointer`}
                                >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all duration-300 ${
                                        isActive 
                                            ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.4)]'
                                            : isCompleted 
                                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                                : 'bg-gray-950 text-gray-500 border border-gray-800 group-hover:border-gray-700'
                                    }`}>
                                        {isCompleted ? '✓' : idx + 1}
                                    </div>
                                    <span className={`text-[10px] font-semibold tracking-wide uppercase transition-all duration-300 ${
                                        isActive 
                                            ? 'text-indigo-400 font-bold'
                                            : isCompleted 
                                                ? 'text-gray-400'
                                                : 'text-gray-600 group-hover:text-gray-400'
                                    }`}>
                                        {step.label}
                                    </span>
                                </button>

                                {/* Step Connector Line */}
                                {idx < steps.length - 1 && (
                                    <div className="flex-1 mx-4 h-[2px] bg-gray-800 relative overflow-hidden">
                                        <div 
                                            className={`absolute inset-y-0 left-0 bg-indigo-505 transition-all duration-500 ${
                                                idx < activeIndex ? 'w-full' : 'w-0'
                                            }`} 
                                            style={{ backgroundColor: 'var(--color-indigo-500, #6366f1)' }}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Step Body - Framer Motion Transition */}
            <div className="min-h-[420px] relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeStepId}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="w-full"
                    >
                        {children(currentStep)}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Stepper Navigation Buttons */}
            <div className="flex justify-between items-center bg-gray-900/40 border border-gray-800/40 px-6 py-4 rounded-2xl mt-4">
                <button
                    onClick={handlePrev}
                    disabled={activeIndex === 0}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-800 text-xs font-semibold text-gray-400 hover:text-gray-200 hover:bg-gray-800/50 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                </button>

                <div className="hidden md:flex items-center gap-2 text-xs text-gray-500 font-mono">
                    <span>STEP {activeIndex + 1} OF {steps.length}</span>
                    <span>•</span>
                    <span className="text-gray-400 uppercase font-semibold">{currentStep.title}</span>
                </div>

                <button
                    onClick={handleNext}
                    disabled={activeIndex === steps.length - 1}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:pointer-events-none text-white text-xs font-semibold transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] cursor-pointer"
                >
                    Next
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
