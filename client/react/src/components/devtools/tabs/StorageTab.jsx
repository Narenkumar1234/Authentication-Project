import { motion } from 'framer-motion';

export default function StorageTab({ data }) {
  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-text-muted">No storage data at this step</p>
      </div>
    );
  }

  const { sessionStorage: ss, localStorage: ls } = data;

  return (
    <div className="space-y-4">
      {ss && Object.keys(ss).length > 0 && (
        <StorageSection title="sessionStorage" entries={ss} />
      )}
      {ls && Object.keys(ls).length > 0 && (
        <StorageSection title="localStorage" entries={ls} />
      )}
      {(!ss || Object.keys(ss).length === 0) && (!ls || Object.keys(ls).length === 0) && (
        <div className="text-center py-8">
          <p className="text-xs text-text-muted">Storage is empty at this step</p>
        </div>
      )}
    </div>
  );
}

function StorageSection({ title, entries }) {
  return (
    <div>
      <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 mb-2">
        {title}
      </h4>
      <div className="rounded-lg bg-surface-2/50 border border-border overflow-hidden">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="border-b border-border bg-surface-3/30">
              <th className="px-3 py-1.5 text-left text-text-muted font-medium w-[30%]">Key</th>
              <th className="px-3 py-1.5 text-left text-text-muted font-medium">Value</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(entries).map(([key, value], i) => (
              <motion.tr
                key={key}
                className="border-b border-border/50 last:border-0"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <td className="px-3 py-2 text-cyan-400 whitespace-nowrap">{key}</td>
                <td className="px-3 py-2 text-text-primary break-all text-[11px] leading-relaxed">
                  {value}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
