import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function StepNavigator({ currentStep, totalSteps, onPrev, onNext, accentColor = 'blue' }) {
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;

  const accentMap = {
    session: { bg: 'bg-session', ring: 'ring-session/30', text: 'text-session' },
    jwt: { bg: 'bg-jwt', ring: 'ring-jwt/30', text: 'text-jwt' },
    refresh: { bg: 'bg-refresh', ring: 'ring-refresh/30', text: 'text-refresh' },
    oauth: { bg: 'bg-oauth', ring: 'ring-oauth/30', text: 'text-oauth' },
    blue: { bg: 'bg-blue-500', ring: 'ring-blue-500/30', text: 'text-blue-400' },
  };

  const colors = accentMap[accentColor] || accentMap.blue;

  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-border bg-surface-2/50">
      {/* Previous */}
      <button
        onClick={onPrev}
        disabled={isFirst}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
          disabled:opacity-30 disabled:cursor-not-allowed
          text-text-secondary hover:text-text-primary hover:bg-surface-3/50"
      >
        <ChevronLeft className="w-4 h-4" />
        Previous
      </button>

      {/* Step Dots */}
      <div className="flex items-center gap-2">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <motion.button
            key={i}
            onClick={() => {
              if (i < currentStep) onPrev?.();
              if (i > currentStep) onNext?.();
            }}
            className={`
              relative rounded-full transition-all duration-200
              ${i === currentStep
                ? `w-7 h-2.5 ${colors.bg}`
                : i < currentStep
                  ? `w-2.5 h-2.5 ${colors.bg} opacity-40`
                  : 'w-2.5 h-2.5 bg-surface-3'
              }
            `}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            aria-label={`Go to step ${i + 1}`}
          />
        ))}
        <span className="ml-3 text-xs font-mono text-text-muted">
          {currentStep + 1}/{totalSteps}
        </span>
      </div>

      {/* Next */}
      <button
        onClick={onNext}
        disabled={isLast}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
          disabled:opacity-30 disabled:cursor-not-allowed
          ${colors.text} hover:bg-surface-3/50`}
      >
        Next
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
