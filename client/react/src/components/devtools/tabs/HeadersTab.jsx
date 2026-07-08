import { motion } from 'framer-motion';

export default function HeadersTab({ data }) {
  if (!data) {
    return <EmptyState message="No HTTP headers to display for this step" />;
  }

  const { request, response } = data;

  return (
    <div className="space-y-4">
      {/* Request Headers */}
      {request && (
        <HeaderSection title="Request Headers" headers={request} type="request" />
      )}

      {/* Response Headers */}
      {response && (
        <HeaderSection title="Response Headers" headers={response} type="response" />
      )}
    </div>
  );
}

function HeaderSection({ title, headers, type }) {
  const accentColor = type === 'request' ? 'text-blue-400' : 'text-emerald-400';

  return (
    <div>
      <h4 className={`text-[10px] font-mono font-bold uppercase tracking-wider ${accentColor} mb-2`}>
        {title}
      </h4>
      <div className="rounded-lg bg-surface-2/50 border border-border overflow-hidden">
        <table className="w-full text-xs font-mono">
          <tbody>
            {Object.entries(headers).map(([key, value], i) => (
              <motion.tr
                key={key}
                className="border-b border-border/50 last:border-0"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <td className="px-3 py-1.5 text-text-muted whitespace-nowrap w-[40%]">{key}</td>
                <td className="px-3 py-1.5 text-text-primary break-all">{value}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="text-center py-8">
      <p className="text-xs text-text-muted">{message}</p>
    </div>
  );
}
