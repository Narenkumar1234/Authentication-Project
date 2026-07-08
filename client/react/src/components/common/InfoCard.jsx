import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';

export default function InfoCard({ title, children, keyPoints, variant = 'default' }) {
  return (
    <motion.div
      className="glass rounded-xl p-5 space-y-4"
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {/* Title */}
      {title && (
        <h3 className="text-sm font-semibold text-text-primary tracking-wide uppercase">
          {title}
        </h3>
      )}

      {/* Content */}
      <div className="text-sm text-text-secondary leading-relaxed space-y-3">
        {children}
      </div>

      {/* Key Points */}
      {keyPoints && keyPoints.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center gap-1.5 mb-2">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">Key Points</span>
          </div>
          <ul className="space-y-1.5">
            {keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-text-secondary">
                <span className="mt-1 w-1 h-1 rounded-full bg-text-muted shrink-0" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
