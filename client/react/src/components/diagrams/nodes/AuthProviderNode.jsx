import { Handle, Position } from '@xyflow/react';
import { GithubIcon, GoogleIcon } from '../../icons/BrandIcons';

const providerConfig = {
  github: { icon: GithubIcon, color: 'text-gray-300', ring: 'ring-gray-400/50', shadow: 'shadow-gray-400/10', dot: 'bg-gray-300' },
  google: { icon: GoogleIcon, color: 'text-red-400', ring: 'ring-red-400/50', shadow: 'shadow-red-400/10', dot: 'bg-red-400' },
};

export default function AuthProviderNode({ data }) {
  const isActive = data.active;
  const provider = data.provider || 'github';
  const config = providerConfig[provider] || providerConfig.github;
  const Icon = config.icon;

  return (
    <div
      className={`
        relative min-w-[170px] rounded-xl overflow-hidden transition-all duration-300
        ${isActive
          ? `ring-2 ${config.ring} shadow-lg ${config.shadow}`
          : 'ring-1 ring-border'
        }
      `}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 bg-surface-3/80 border-b border-border">
        <div className={`w-2 h-2 rounded-full ${isActive ? `${config.dot} animate-pulse-soft` : 'bg-text-muted/40'}`} />
        <span className="text-[10px] font-mono text-text-muted">OAuth Provider</span>
      </div>

      {/* Body */}
      <div className="px-3.5 py-3 bg-surface-2">
        <div className="flex items-center gap-2 mb-1">
          <Icon className={`w-4 h-4 ${isActive ? config.color : 'text-text-muted'}`} strokeWidth={1.75} />
          <span className="text-xs font-semibold text-text-primary">
            {data.label || (provider === 'github' ? 'GitHub' : 'Google')}
          </span>
        </div>
        {data.sublabel && (
          <p className="text-[10px] font-mono text-text-muted mt-1 leading-tight">{data.sublabel}</p>
        )}
      </div>

      {/* Handles */}
      <Handle type="source" position={Position.Left} className="!w-2 !h-2 !bg-gray-400 !border-surface-2" />
      <Handle type="target" position={Position.Left} id="target-left" className="!w-2 !h-2 !bg-gray-400 !border-surface-2" />
      <Handle type="source" position={Position.Right} id="source-right" className="!w-2 !h-2 !bg-gray-400 !border-surface-2" />
      <Handle type="target" position={Position.Right} id="target-right" className="!w-2 !h-2 !bg-gray-400 !border-surface-2" />
    </div>
  );
}
