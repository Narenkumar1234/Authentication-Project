import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, Server, Database, ShieldAlert, ArrowRight, ArrowLeft } from 'lucide-react';

export default function InteractiveVisualizer({
  steps = [],
  currentStepIndex = 0,
  isExploitActive = false,
  exploitType = '', // 'csrf' | 'xss'
}) {
  // X positions for nodes
  const xCoords = {
    client: 120,
    server: 350,
    db: 580,
    hacker: 780, // for exploit mode
  };

  // Node y position
  const nodeY = 40;
  // Lifeline length
  const lifelineLength = 260;

  // Compute message y positions
  const getMessageY = (index) => 95 + index * 30;

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-2xl relative overflow-hidden flex flex-col h-[340px] select-none justify-center">
      {/* Visualizer Title */}
      <div className="absolute top-3 left-4 flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
        <Monitor size={14} className="text-emerald-400" />
        <span>System Architecture Flow</span>
      </div>

      {/* Exploit Indicator Overlay */}
      <AnimatePresence>
        {isExploitActive && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-2.5 right-4 px-2 py-0.5 rounded bg-red-950/60 border border-red-800/40 text-red-400 text-[10px] font-bold flex items-center gap-1 uppercase tracking-widest animate-pulse"
          >
            <ShieldAlert size={12} />
            <span>Vulnerability Attack Sim: {exploitType}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SVG Canvas */}
      <div className="flex-1 w-full flex items-center justify-center min-h-[280px] overflow-x-auto">
        <svg
          viewBox={`0 0 ${isExploitActive || exploitType ? 850 : 700} 320`}
          className="w-full max-w-[850px] h-[300px]"
        >
          {/* Defs for marker arrows */}
          <defs>
            <marker id="arrow-blue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#6366f1" />
            </marker>
            <marker id="arrow-green" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
            </marker>
            <marker id="arrow-red" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
            </marker>
            <marker id="arrow-gray" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
            </marker>
          </defs>

          {/* 1. Lifelines */}
          <line x1={xCoords.client} y1={nodeY} x2={xCoords.client} y2={nodeY + lifelineLength} stroke="#1e293b" strokeWidth="2" strokeDasharray="5,5" />
          <line x1={xCoords.server} y1={nodeY} x2={xCoords.server} y2={nodeY + lifelineLength} stroke="#1e293b" strokeWidth="2" strokeDasharray="5,5" />
          <line x1={xCoords.db} y1={nodeY} x2={xCoords.db} y2={nodeY + lifelineLength} stroke="#1e293b" strokeWidth="2" strokeDasharray="5,5" />
          
          {(isExploitActive || exploitType) && (
            <line x1={xCoords.hacker} y1={nodeY} x2={xCoords.hacker} y2={nodeY + lifelineLength} stroke="#991b1b" strokeWidth="2" strokeDasharray="4,4" />
          )}

          {/* 2. Horizontal Flow Arrows */}
          {steps.map((step, idx) => {
            const y = getMessageY(idx);
            const isHighlighted = idx === currentStepIndex;
            
            // Check direction
            const startX = xCoords[step.sender];
            const endX = xCoords[step.receiver];
            const isResponse = step.type === 'response';
            
            // Style properties
            let arrowColor = '#334155';
            let markerId = 'arrow-gray';
            if (isHighlighted) {
              if (step.isSecure === false || isExploitActive) {
                arrowColor = '#ef4444';
                markerId = 'arrow-red';
              } else {
                arrowColor = isResponse ? '#10b981' : '#6366f1';
                markerId = isResponse ? 'arrow-green' : 'arrow-blue';
              }
            }

            return (
              <g key={idx} className="transition-opacity duration-300">
                {/* Connection Line */}
                <line
                  x1={startX}
                  y1={y}
                  x2={endX}
                  y2={y}
                  stroke={arrowColor}
                  strokeWidth={isHighlighted ? 2.5 : 1}
                  strokeDasharray={isResponse ? '4,4' : 'none'}
                  markerEnd={`url(#${markerId})`}
                  className="transition-all"
                />

                {/* Animated Flying Packet Circle */}
                {isHighlighted && (
                  <motion.circle
                    r="5"
                    fill={step.isSecure === false || isExploitActive ? '#ef4444' : (isResponse ? '#10b981' : '#6366f1')}
                    initial={{ cx: startX }}
                    animate={{ cx: endX }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.2,
                      ease: 'easeInOut',
                    }}
                    style={{ cy: y }}
                  />
                )}

                {/* Message Label */}
                <text
                  x={(startX + endX) / 2}
                  y={y - 6}
                  textAnchor="middle"
                  className={`text-[9px] font-mono tracking-tight transition-all font-semibold ${
                    isHighlighted
                      ? (step.isSecure === false || isExploitActive ? 'fill-red-400 font-bold' : (isResponse ? 'fill-emerald-400' : 'fill-indigo-400'))
                      : 'fill-slate-500 font-normal'
                  }`}
                >
                  {step.label}
                </text>
              </g>
            );
          })}

          {/* 3. Node Headers (Browser, Server, DB, Exploit Attacker) */}
          {/* CLIENT */}
          <g transform={`translate(${xCoords.client - 40}, ${nodeY - 20})`}>
            <rect width="80" height="36" rx="6" fill="#1e1b4b" stroke="#312e81" strokeWidth="1.5" />
            <foreignObject x="10" y="8" width="20" height="20">
              <Monitor size={18} className="text-indigo-400" />
            </foreignObject>
            <text x="50" y="22" textAnchor="middle" fill="#c7d2fe" className="text-[10px] font-semibold tracking-wider font-sans">
              Client
            </text>
          </g>

          {/* SERVER */}
          <g transform={`translate(${xCoords.server - 40}, ${nodeY - 20})`}>
            <rect width="80" height="36" rx="6" fill="#022c22" stroke="#064e3b" strokeWidth="1.5" />
            <foreignObject x="10" y="8" width="20" height="20">
              <Server size={18} className="text-emerald-400" />
            </foreignObject>
            <text x="50" y="22" textAnchor="middle" fill="#a7f3d0" className="text-[10px] font-semibold tracking-wider font-sans">
              Server
            </text>
          </g>

          {/* DATABASE */}
          <g transform={`translate(${xCoords.db - 40}, ${nodeY - 20})`}>
            <rect width="80" height="36" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
            <foreignObject x="10" y="8" width="20" height="20">
              <Database size={17} className="text-slate-400" />
            </foreignObject>
            <text x="50" y="22" textAnchor="middle" fill="#cbd5e1" className="text-[10px] font-semibold tracking-wider font-sans">
              Database
            </text>
          </g>

          {/* HACKER NODE (Appears only on active exploits or oauth callbacks if toggled) */}
          {(isExploitActive || exploitType) && (
            <motion.g
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transform={`translate(${xCoords.hacker - 45}, ${nodeY - 20})`}
            >
              <rect width="90" height="36" rx="6" fill="#450a0a" stroke="#7f1d1d" strokeWidth="1.5" />
              <foreignObject x="8" y="8" width="20" height="20">
                <ShieldAlert size={18} className="text-red-500" />
              </foreignObject>
              <text x="54" y="22" textAnchor="middle" fill="#fecaca" className="text-[10px] font-semibold tracking-wider font-sans uppercase">
                Attacker
              </text>
            </motion.g>
          )}
        </svg>
      </div>

      {/* Current Step Explanation Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-300 mt-2">
        {steps[currentStepIndex] ? (
          <div>
            <div className="font-semibold text-slate-100 flex items-center gap-1.5 mb-0.5">
              <span className="text-[10px] px-1.5 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-900/50 rounded font-mono">
                Step {currentStepIndex + 1}/{steps.length}
              </span>
              <span className={steps[currentStepIndex].isSecure === false || isExploitActive ? 'text-red-400' : 'text-indigo-400'}>
                {steps[currentStepIndex].title}
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed font-sans mt-1">
              {isExploitActive && exploitType === 'csrf' && currentStepIndex === steps.length - 1
                ? 'EXPLOIT SUCCESSFUL: The CSRF payload triggered an unwanted action from the victim browser because the session cookie was automatically sent on cross-site requests!'
                : isExploitActive && exploitType === 'xss' && currentStepIndex === steps.length - 1
                ? 'EXPLOIT SUCCESSFUL: The XSS script payload easily read the JWT from LocalStorage via JavaScript API and leaked it directly to the hacker server!'
                : steps[currentStepIndex].description}
            </p>
          </div>
        ) : (
          <div className="text-slate-500 italic text-center">
            No active step. Select a flow and trigger playback to begin visualization.
          </div>
        )}
      </div>
    </div>
  );
}
