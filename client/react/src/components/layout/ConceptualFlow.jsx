import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Server, Database, Globe, ArrowRight, Shield, AlertTriangle } from 'lucide-react';

const MINI_NODE_POSITIONS = {
  'Client': { x: 50, y: 120, icon: Cpu, label: 'Client' },
  'Server': { x: 220, y: 120, icon: Server, label: 'Server' },
  'Database': { x: 390, y: 120, icon: Database, label: 'Database' },
  'OAuth Provider': { x: 220, y: 30, icon: Globe, label: 'OAuth Identity' }
};

export default function ConceptualFlow({ title, steps, usesOAuth = false }) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const activeStep = steps[activeStepIdx];

  const getPathColor = (from, to, stepNum) => {
    if (activeStepIdx + 1 === stepNum) {
      return 'stroke-indigo-400 stroke-[3] drop-shadow-[0_0_4px_rgba(99,102,241,0.6)]';
    }
    return 'stroke-gray-800 stroke-[1.5]';
  };

  return (
    <div className="w-full bg-gray-900 border border-gray-800/80 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-gray-800 pb-3">
        <h3 className="text-lg font-bold text-gray-200">{title} Architecture Map</h3>
        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          Conceptual Flow
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Step Walkthrough */}
        <div className="md:col-span-7 space-y-2 max-h-[350px] overflow-y-auto pr-2">
          {steps.map((step, idx) => (
            <div 
              key={step.id}
              onClick={() => setActiveStepIdx(idx)}
              className={`p-3 rounded-xl border cursor-pointer transition-all duration-200 flex gap-3 text-left ${
                activeStepIdx === idx 
                  ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-950/20' 
                  : 'bg-gray-950/30 border-gray-850 hover:bg-gray-900/40 hover:border-gray-800'
              }`}
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-mono text-xs font-bold ${
                activeStepIdx === idx ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-400'
              }`}>
                {step.id}
              </div>
              <div className="space-y-1">
                <h4 className={`text-sm font-semibold ${
                  activeStepIdx === idx ? 'text-indigo-300' : 'text-gray-300'
                }`}>
                  {step.title}
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {step.shortDesc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Diagram */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="relative w-full h-[200px] border border-gray-850 bg-gray-950/80 rounded-xl flex items-center justify-center overflow-hidden">
            {/* SVG Connections */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 2 L 8 5 L 0 8 z" fill="#818cf8" />
                </marker>
              </defs>

              {/* Client <-> Server */}
              <line 
                x1={MINI_NODE_POSITIONS['Client'].x} y1={MINI_NODE_POSITIONS['Client'].y}
                x2={MINI_NODE_POSITIONS['Server'].x} y2={MINI_NODE_POSITIONS['Server'].y}
                className={getPathColor('Client', 'Server', 1) || getPathColor('Client', 'Server', 4) || getPathColor('Client', 'Server', 5) || getPathColor('Client', 'Server', 6)}
              />

              {/* Server <-> DB */}
              <line 
                x1={MINI_NODE_POSITIONS['Server'].x} y1={MINI_NODE_POSITIONS['Server'].y}
                x2={MINI_NODE_POSITIONS['Database'].x} y2={MINI_NODE_POSITIONS['Database'].y}
                className={getPathColor('Server', 'Database', 2) || getPathColor('Server', 'Database', 3)}
              />

              {usesOAuth && (
                <>
                  {/* Client <-> OAuth */}
                  <line 
                    x1={MINI_NODE_POSITIONS['Client'].x} y1={MINI_NODE_POSITIONS['Client'].y}
                    x2={MINI_NODE_POSITIONS['OAuth Provider'].x} y2={MINI_NODE_POSITIONS['OAuth Provider'].y}
                    className={getPathColor('Client', 'OAuth Provider', 1) || getPathColor('Client', 'OAuth Provider', 2)}
                  />
                  {/* Server <-> OAuth */}
                  <line 
                    x1={MINI_NODE_POSITIONS['OAuth Provider'].x} y1={MINI_NODE_POSITIONS['OAuth Provider'].y}
                    x2={MINI_NODE_POSITIONS['Server'].x} y2={MINI_NODE_POSITIONS['Server'].y}
                    className={getPathColor('OAuth Provider', 'Server', 3) || getPathColor('OAuth Provider', 'Server', 4)}
                  />
                </>
              )}
            </svg>

            {/* Glowing active marker on the path */}
            {activeStep && activeStep.from && activeStep.to && (
              <motion.div
                key={activeStep.id}
                className="absolute w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)] pointer-events-none"
                initial={{ 
                  left: MINI_NODE_POSITIONS[activeStep.from].x, 
                  top: MINI_NODE_POSITIONS[activeStep.from].y 
                }}
                animate={{ 
                  left: MINI_NODE_POSITIONS[activeStep.to].x, 
                  top: MINI_NODE_POSITIONS[activeStep.to].y 
                }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              />
            )}

            {/* Nodes */}
            {Object.entries(MINI_NODE_POSITIONS).map(([nodeName, pos]) => {
              if (nodeName === 'OAuth Provider' && !usesOAuth) return null;
              const NodeIcon = pos.icon;
              const isActiveNode = activeStep && (activeStep.from === nodeName || activeStep.to === nodeName);

              return (
                <div 
                  key={nodeName} 
                  className="absolute flex flex-col items-center"
                  style={{ left: pos.x - 18, top: pos.y - 18 }}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                    isActiveNode 
                      ? 'bg-indigo-950/90 border-indigo-400 text-indigo-300 ring-2 ring-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.3)]' 
                      : 'bg-gray-900 border-gray-800 text-gray-500'
                  }`}>
                    <NodeIcon className="w-4 h-4" />
                  </div>
                  <span className="text-[8px] font-semibold text-gray-500 mt-1 whitespace-nowrap">
                    {pos.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Educational Inspector Card */}
          <div className="bg-gray-950/70 border border-gray-850 p-4 rounded-xl text-xs space-y-2 text-left">
            <div className="flex items-center gap-1.5 text-indigo-400 font-bold border-b border-gray-850 pb-1.5 mb-1.5">
              <Shield className="w-4 h-4" />
              <span>Step Security Insight</span>
            </div>
            <p className="text-gray-300 leading-relaxed">
              {activeStep ? activeStep.securityInsight : "Select a step to inspect security implications."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
