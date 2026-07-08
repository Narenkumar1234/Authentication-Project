import { Handle, Position } from '@xyflow/react';
import { Server } from 'lucide-react';

export default function ServerNode({ data }) {
  const isActive = data.active;

  return (
    <div
      className={`
        relative min-w-[180px] rounded-xl overflow-hidden transition-all duration-300
        ${isActive
          ? 'ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-500/10'
          : 'ring-1 ring-border'
        }
      `}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 bg-surface-3/80 border-b border-border">
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-soft" />
        <span className="text-[10px] font-mono text-text-muted">:3000</span>
      </div>

      {/* Body */}
      <div className="px-3.5 py-3 bg-surface-2">
        <div className="flex items-center gap-2 mb-1">
          <Server className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-text-muted'}`} strokeWidth={1.75} />
          <span className="text-xs font-semibold text-text-primary">{data.label || 'Express Server'}</span>
        </div>
        {data.sublabel && (
          <p className="text-[10px] font-mono text-text-muted mt-1 leading-tight">{data.sublabel}</p>
        )}
        {data.middleware && (
          <div className="mt-2 px-2 py-1 rounded-md bg-surface-0/50 border border-border/50">
            <p className="text-[9px] font-mono text-emerald-400/80">{data.middleware}</p>
          </div>
        )}
      </div>

      {/* Handles */}
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-emerald-400 !border-surface-2" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-emerald-400 !border-surface-2" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="!w-2 !h-2 !bg-emerald-400 !border-surface-2" />
      <Handle type="target" position={Position.Top} id="top" className="!w-2 !h-2 !bg-emerald-400 !border-surface-2" />
    </div>
  );
}
