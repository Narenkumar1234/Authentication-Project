import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ShieldOff, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        className="text-center max-w-md"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="w-20 h-20 rounded-2xl bg-surface-2 border border-border flex items-center justify-center mx-auto mb-6">
          <ShieldOff className="w-10 h-10 text-red-400" strokeWidth={1.5} />
        </div>

        <h1 className="text-6xl font-extrabold text-text-primary mb-2 font-mono">401</h1>
        <p className="text-lg text-text-secondary mb-2">Unauthorized Route</p>
        <p className="text-sm text-text-muted mb-8">
          This page doesn't exist — much like an expired token, it won't get you anywhere.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Auth Hub
        </Link>
      </motion.div>
    </div>
  );
}
