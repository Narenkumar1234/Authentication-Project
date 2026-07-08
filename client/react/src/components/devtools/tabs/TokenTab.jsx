import { motion } from 'framer-motion';

export default function TokenTab({ data }) {
  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-text-muted">No token to display at this step</p>
      </div>
    );
  }

  const { raw, header, payload, signature } = data;

  return (
    <div className="space-y-4">
      {/* Raw Token */}
      {raw && (
        <div>
          <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted mb-2">
            Encoded Token
          </h4>
          <div className="rounded-lg bg-surface-2/50 border border-border p-3 overflow-x-auto">
            <p className="text-[11px] font-mono break-all leading-relaxed">
              <span className="text-red-400">{raw.split('.')[0]}</span>
              <span className="text-text-muted">.</span>
              <span className="text-purple-400">{raw.split('.')[1]}</span>
              <span className="text-text-muted">.</span>
              <span className="text-cyan-400">{raw.split('.')[2]}</span>
            </p>
          </div>
        </div>
      )}

      {/* Decoded Sections */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Header */}
        {header && (
          <TokenSection
            title="Header"
            color="red"
            data={header}
          />
        )}

        {/* Payload */}
        {payload && (
          <TokenSection
            title="Payload"
            color="purple"
            data={payload}
          />
        )}

        {/* Signature */}
        {signature && (
          <motion.div
            className="rounded-lg bg-surface-2/50 border border-cyan-500/20 p-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 mb-2">
              Signature
            </h4>
            <p className="text-[10px] font-mono text-text-muted break-all">{signature}</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function TokenSection({ title, color, data }) {
  const colorMap = {
    red: { border: 'border-red-500/20', title: 'text-red-400' },
    purple: { border: 'border-purple-500/20', title: 'text-purple-400' },
    cyan: { border: 'border-cyan-500/20', title: 'text-cyan-400' },
  };

  const colors = colorMap[color] || colorMap.red;

  return (
    <motion.div
      className={`rounded-lg bg-surface-2/50 border ${colors.border} p-3`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: color === 'red' ? 0 : 0.1 }}
    >
      <h4 className={`text-[10px] font-mono font-bold uppercase tracking-wider ${colors.title} mb-2`}>
        {title}
      </h4>
      <pre className="text-[10px] font-mono text-text-secondary whitespace-pre-wrap break-all">
        {JSON.stringify(data, null, 2)}
      </pre>
    </motion.div>
  );
}
