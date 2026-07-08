import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

export default function CookiesTab({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-text-muted">No cookies set at this step</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-surface-2/50 border border-border overflow-hidden overflow-x-auto">
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="border-b border-border bg-surface-3/30">
            <th className="px-3 py-2 text-left text-text-muted font-medium">Name</th>
            <th className="px-3 py-2 text-left text-text-muted font-medium">Value</th>
            <th className="px-3 py-2 text-center text-text-muted font-medium">HttpOnly</th>
            <th className="px-3 py-2 text-center text-text-muted font-medium">Secure</th>
            <th className="px-3 py-2 text-left text-text-muted font-medium">Expires</th>
          </tr>
        </thead>
        <tbody>
          {data.map((cookie, i) => (
            <motion.tr
              key={cookie.name}
              className="border-b border-border/50 last:border-0"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <td className="px-3 py-2 text-amber-400 whitespace-nowrap font-medium">{cookie.name}</td>
              <td className="px-3 py-2 text-text-primary max-w-[200px] truncate">{cookie.value}</td>
              <td className="px-3 py-2 text-center">
                {cookie.httpOnly ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 mx-auto" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400/50 mx-auto" />
                )}
              </td>
              <td className="px-3 py-2 text-center">
                <span className={cookie.secure ? 'text-emerald-400' : 'text-text-muted'}>
                  {cookie.secure ? '✓' : '—'}
                </span>
              </td>
              <td className="px-3 py-2 text-text-muted whitespace-nowrap">{cookie.expires || 'Session'}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
