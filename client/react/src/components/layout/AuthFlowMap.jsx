import { motion } from 'framer-motion';
import { Cpu, Server, Database, Globe, ArrowRight } from 'lucide-react';

const NODE_POSITIONS = {
  'Client': { x: 60, y: 120, icon: Cpu, label: 'React Client', color: 'text-indigo-400 border-indigo-500/30' },
  'Server': { x: 230, y: 120, icon: Server, label: 'Express Server', color: 'text-emerald-400 border-emerald-500/30' },
  'Database': { x: 400, y: 120, icon: Database, label: 'Postgres DB', color: 'text-rose-400 border-rose-500/30' },
  'OAuth Provider': { x: 230, y: 30, icon: Globe, label: 'OAuth Server', color: 'text-amber-400 border-amber-500/30' }
};

export default function AuthFlowMap({ activeStep, usesOAuth = false }) {
  const getPathStyle = (from, to) => {
    if (!activeStep) return 'stroke-gray-800 stroke-[1.5]';
    
    const isCurrentPath = 
      (activeStep.from === from && activeStep.to === to) ||
      (activeStep.from === to && activeStep.to === from);
      
    if (isCurrentPath) {
      return 'stroke-indigo-500 stroke-[3.5] drop-shadow-[0_0_8px_rgba(99,102,241,0.65)]';
    }
    return 'stroke-gray-800/80 stroke-[1.5]';
  };

  const activeNodes = usesOAuth ? NODE_POSITIONS : Object.fromEntries(
    Object.entries(NODE_POSITIONS).filter(([key]) => key !== 'OAuth Provider')
  );

  return (
    <div className="w-full bg-gray-900 border border-gray-800/80 rounded-2xl p-5 shadow-xl space-y-4 text-left font-sans">
      <div className="flex items-center justify-between border-b border-gray-800 pb-2.5">
        <h3 className="text-sm font-bold text-gray-200 tracking-wide font-mono">TOPOLOGY_FLOW_MAP</h3>
        <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          Live Connection
        </span>
      </div>

      <div className="relative w-full h-[180px] bg-gray-950/75 rounded-xl border border-gray-850 flex items-center justify-center overflow-hidden">
        {/* SVG Path Connections */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <defs>
            <linearGradient id="flow-glow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>

          {/* Client <-> Server path */}
          <line 
            x1={NODE_POSITIONS['Client'].x} y1={NODE_POSITIONS['Client'].y}
            x2={NODE_POSITIONS['Server'].x} y2={NODE_POSITIONS['Server'].y}
            className={`transition-all duration-300 ${getPathStyle('Client', 'Server')}`}
          />

          {/* Server <-> DB path */}
          <line 
            x1={NODE_POSITIONS['Server'].x} y1={NODE_POSITIONS['Server'].y}
            x2={NODE_POSITIONS['Database'].x} y2={NODE_POSITIONS['Database'].y}
            className={`transition-all duration-300 ${getPathStyle('Server', 'Database')}`}
          />

          {usesOAuth && (
            <>
              {/* Client <-> OAuth path */}
              <line 
                x1={NODE_POSITIONS['Client'].x} y1={NODE_POSITIONS['Client'].y}
                x2={NODE_POSITIONS['OAuth Provider'].x} y2={NODE_POSITIONS['OAuth Provider'].y}
                className={`transition-all duration-300 ${getPathStyle('Client', 'OAuth Provider')}`}
              />
              {/* Server <-> OAuth path */}
              <line 
                x1={NODE_POSITIONS['OAuth Provider'].x} y1={NODE_POSITIONS['OAuth Provider'].y}
                x2={NODE_POSITIONS['Server'].x} y2={NODE_POSITIONS['Server'].y}
                className={`transition-all duration-300 ${getPathStyle('OAuth Provider', 'Server')}`}
              />
            </>
          )}
        </svg>

        {/* Floating animated data packet */}
        {activeStep && activeStep.from && activeStep.to && activeStep.from !== activeStep.to && (
          <motion.div
            key={`${activeStep.id}-${activeStep.from}-${activeStep.to}`}
            className="absolute w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.9)] z-10 pointer-events-none"
            initial={{ 
              left: NODE_POSITIONS[activeStep.from].x - 5, 
              top: NODE_POSITIONS[activeStep.from].y - 5
            }}
            animate={{ 
              left: NODE_POSITIONS[activeStep.to].x - 5, 
              top: NODE_POSITIONS[activeStep.to].y - 5 
            }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          />
        )}

        {/* Nodes */}
        {Object.entries(activeNodes).map(([nodeName, pos]) => {
          const NodeIcon = pos.icon;
          const isNodeHighlighted = activeStep && (activeStep.from === nodeName || activeStep.to === nodeName);

          return (
            <div 
              key={nodeName} 
              className="absolute flex flex-col items-center z-10"
              style={{ left: pos.x - 20, top: pos.y - 20 }}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-300 ${
                isNodeHighlighted 
                  ? 'bg-gray-900 border-indigo-500 text-indigo-400 ring-2 ring-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                  : 'bg-gray-900/90 border-gray-800 text-gray-500'
              }`}>
                <NodeIcon className="w-5 h-5" />
              </div>
              <span className="text-[7.5px] font-mono font-bold text-gray-500 mt-1 bg-gray-950 px-1 py-0.25 rounded border border-gray-900 whitespace-nowrap">
                {pos.label}
              </span>
            </div>
          );
        })}
      </div>
      
      {/* Visual edge detail indicator */}
      {activeStep && activeStep.from && activeStep.to && activeStep.from !== activeStep.to && (
        <div className="flex items-center gap-2 bg-gray-950 p-2.5 rounded-xl border border-gray-850 text-[10px] text-gray-400 font-mono">
          <span className="text-gray-500 font-bold uppercase shrink-0">Active Path:</span>
          <span className="text-indigo-400 font-semibold">{activeStep.from}</span>
          <ArrowRight className="w-3 h-3 text-gray-600 shrink-0" />
          <span className="text-indigo-400 font-semibold">{activeStep.to}</span>
          <span className="text-gray-600 text-[9px] ml-auto">({activeStep.title})</span>
        </div>
      )}
    </div>
  );
}
