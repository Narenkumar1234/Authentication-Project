import { BaseEdge, getSmoothStepPath, EdgeLabelRenderer } from '@xyflow/react';

const statusColors = {
  request: '#3b82f6',   // blue
  response: '#22c55e',  // green
  error: '#ef4444',     // red
  redirect: '#f59e0b',  // amber
  default: '#64748b',   // slate
};

export default function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  style,
}) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 16,
  });

  const isActive = data?.active;
  const color = statusColors[data?.status] || statusColors.default;
  const label = data?.label;

  return (
    <>
      {/* Base edge line */}
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: isActive ? color : '#334155',
          strokeWidth: isActive ? 2 : 1.5,
          opacity: isActive ? 1 : 0.3,
          transition: 'all 0.3s ease',
          ...style,
        }}
      />

      {/* Animated data packet (circle traveling along path) */}
      {isActive && (
        <circle r="4" fill={color} filter="url(#glow)">
          <animateMotion dur="1.5s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}

      {/* SVG filter for glow effect */}
      {isActive && (
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}

      {/* Label */}
      {label && isActive && (
        <EdgeLabelRenderer>
          <div
            className="absolute pointer-events-none"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            <div
              className="px-2 py-1 rounded-md text-[10px] font-mono font-medium whitespace-nowrap shadow-lg"
              style={{
                backgroundColor: '#0f172aee',
                color: color,
                border: `1px solid ${color}33`,
              }}
            >
              {label}
            </div>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
