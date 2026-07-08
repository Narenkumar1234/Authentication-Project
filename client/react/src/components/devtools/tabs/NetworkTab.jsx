import { motion } from 'framer-motion';

const statusColors = {
  200: 'text-emerald-400',
  201: 'text-emerald-400',
  302: 'text-blue-400',
  401: 'text-red-400',
  403: 'text-red-400',
  404: 'text-amber-400',
  500: 'text-red-500',
};

const methodColors = {
  GET: 'text-blue-400',
  POST: 'text-emerald-400',
  PUT: 'text-amber-400',
  DELETE: 'text-red-400',
};

export default function NetworkTab({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-text-muted">No network requests at this step</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-surface-2/50 border border-border overflow-hidden overflow-x-auto">
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="border-b border-border bg-surface-3/30">
            <th className="px-3 py-2 text-left text-text-muted font-medium w-[60px]">Method</th>
            <th className="px-3 py-2 text-left text-text-muted font-medium">URL</th>
            <th className="px-3 py-2 text-center text-text-muted font-medium w-[60px]">Status</th>
            <th className="px-3 py-2 text-right text-text-muted font-medium w-[60px]">Time</th>
          </tr>
        </thead>
        <tbody>
          {data.map((req, i) => (
            <motion.tr
              key={i}
              className="border-b border-border/50 last:border-0 hover:bg-surface-3/20"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <td className={`px-3 py-2 font-bold ${methodColors[req.method] || 'text-text-secondary'}`}>
                {req.method}
              </td>
              <td className="px-3 py-2 text-text-primary truncate max-w-[250px]">{req.url}</td>
              <td className={`px-3 py-2 text-center font-bold ${statusColors[req.status] || 'text-text-muted'}`}>
                {req.status}
              </td>
              <td className="px-3 py-2 text-right text-text-muted">{req.time || '—'}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
