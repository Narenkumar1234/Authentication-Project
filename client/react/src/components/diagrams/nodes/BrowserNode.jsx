import { Handle, Position } from '@xyflow/react';
import { Globe } from 'lucide-react';

export default function BrowserNode({ data }) {
  const isActive = data.active;

  return (
    <div
      className={`
        relative min-w-[180px] rounded-xl overflow-hidden transition-all duration-300
        ${isActive
          ? 'ring-2 ring-blue-400/50 shadow-lg shadow-blue-500/10'
          : 'ring-1 ring-border'
        }
      `}
    >
      {/* Title bar — mimics browser chrome */}
      <div className="flex items-center gap-2 px-3 py-2 bg-surface-3/80 border-b border-border">
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/60" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-400/60" />
        </div>
        <span className="text-[10px] font-mono text-text-muted ml-1 truncate">localhost:5173</span>
      </div>

      {/* Body */}
      <div className="px-3.5 py-3 bg-surface-2">
        <div className="flex items-center gap-2 mb-1">
          <Globe className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-text-muted'}`} strokeWidth={1.75} />
          <span className="text-xs font-semibold text-text-primary">{data.label || 'Browser'}</span>
        </div>
        {data.sublabel && (
          <p className="text-[10px] font-mono text-text-muted mt-1 leading-tight">{data.sublabel}</p>
        )}
      </div>

      {/* Handles */}
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-blue-400 !border-surface-2" />
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-blue-400 !border-surface-2" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="!w-2 !h-2 !bg-blue-400 !border-surface-2" />
      <Handle type="target" position={Position.Top} id="top" className="!w-2 !h-2 !bg-blue-400 !border-surface-2" />
    </div>
  );
}
