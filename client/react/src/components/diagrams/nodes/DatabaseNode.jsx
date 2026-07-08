import { Handle, Position } from '@xyflow/react';
import { Database } from 'lucide-react';

export default function DatabaseNode({ data }) {
  const isActive = data.active;

  return (
    <div
      className={`
        relative min-w-[160px] rounded-xl overflow-hidden transition-all duration-300
        ${isActive
          ? 'ring-2 ring-violet-400/50 shadow-lg shadow-violet-500/10'
          : 'ring-1 ring-border'
        }
      `}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 bg-surface-3/80 border-b border-border">
        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-violet-400 animate-pulse-soft' : 'bg-text-muted/40'}`} />
        <span className="text-[10px] font-mono text-text-muted">PostgreSQL</span>
      </div>

      {/* Body */}
      <div className="px-3.5 py-3 bg-surface-2">
        <div className="flex items-center gap-2 mb-1">
          <Database className={`w-4 h-4 ${isActive ? 'text-violet-400' : 'text-text-muted'}`} strokeWidth={1.75} />
          <span className="text-xs font-semibold text-text-primary">{data.label || 'Database'}</span>
        </div>
        {data.sublabel && (
          <p className="text-[10px] font-mono text-text-muted mt-1 leading-tight">{data.sublabel}</p>
        )}
        {data.query && (
          <div className="mt-2 px-2 py-1 rounded-md bg-surface-0/50 border border-border/50">
            <p className="text-[9px] font-mono text-violet-400/80 break-all">{data.query}</p>
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-violet-400 !border-surface-2" />
      <Handle type="source" position={Position.Left} id="source-left" className="!w-2 !h-2 !bg-violet-400 !border-surface-2" />
      <Handle type="target" position={Position.Top} id="top" className="!w-2 !h-2 !bg-violet-400 !border-surface-2" />
      <Handle type="source" position={Position.Top} id="source-top" className="!w-2 !h-2 !bg-violet-400 !border-surface-2" />
    </div>
  );
}
