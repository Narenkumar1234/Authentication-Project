import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Play, Pause, RotateCcw, ArrowRight, BookOpen, AlertTriangle } from 'lucide-react';
import InteractiveVisualizer from './InteractiveVisualizer';
import InteractiveDevTools from './InteractiveDevTools';
import VulnerabilitySimulator from './VulnerabilitySimulator';

export default function InteractiveStepLayout({
  title,
  description,
  authType,
  steps = [],
  currentStepIndex,
  setCurrentStepIndex,
  isExploitActive,
  exploitType,
  onTriggerExploit,
  onResetExploit,
  networkRequests = [],
  cookies = [],
  localStorageData = {},
  databaseUsers = [],
  databaseSessions = [],
  activeJwt = '',
  children,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playIntervalId, setPlayIntervalId] = useState(null);

  // Toggle Auto-play
  const handlePlayPause = () => {
    if (isPlaying) {
      clearInterval(playIntervalId);
      setIsPlaying(false);
      setPlayIntervalId(null);
    } else {
      setIsPlaying(true);
      const interval = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= steps.length - 1) {
            clearInterval(interval);
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 3000);
      setPlayIntervalId(interval);
    }
  };

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleReset = () => {
    if (isPlaying) {
      clearInterval(playIntervalId);
      setIsPlaying(false);
      setPlayIntervalId(null);
    }
    setCurrentStepIndex(0);
    onResetExploit();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* 1. Header Navbar */}
      <header className="bg-slate-900/60 border-b border-slate-800 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-30 select-none">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            onClick={handleReset}
            className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/50 hover:bg-slate-800 text-slate-400 hover:text-white transition-all shadow-sm"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              <span>{title}</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-400 border border-indigo-900/50 font-medium">
                interactive course
              </span>
            </h1>
            <p className="text-xs text-slate-400 max-w-xl truncate">{description}</p>
          </div>
        </div>
        
        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/50 transition-all font-semibold flex items-center gap-1 text-xs"
            title="Reset Sequence"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
          
          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className={`p-2 rounded-lg border border-slate-700/50 transition-all text-xs font-semibold flex items-center gap-1 ${
              currentStepIndex === 0
                ? 'bg-slate-900/40 text-slate-600 border-slate-800/50 cursor-not-allowed'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>
          
          <button
            onClick={handlePlayPause}
            className={`p-2 px-3.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              isPlaying
                ? 'bg-amber-950 text-amber-300 border-amber-800/40 hover:bg-amber-900'
                : 'bg-indigo-950 text-indigo-300 border-indigo-800/40 hover:bg-indigo-900'
            }`}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Pause' : 'Autoplay'}</span>
          </button>
          
          <button
            onClick={handleNext}
            disabled={currentStepIndex === steps.length - 1}
            className={`p-2 rounded-lg border border-slate-700/50 transition-all text-xs font-semibold flex items-center gap-1 ${
              currentStepIndex === steps.length - 1
                ? 'bg-slate-900/40 text-slate-600 border-slate-800/50 cursor-not-allowed'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <span>Next</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </header>

      {/* 2. Main Page Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 p-6 gap-6 overflow-hidden">
        
        {/* Left Column: Visualizations (7 spans) */}
        <section className="lg:col-span-7 flex flex-col gap-6 h-full min-h-[500px]">
          {/* SVG Animated Diagram */}
          <InteractiveVisualizer
            steps={steps}
            currentStepIndex={currentStepIndex}
            isExploitActive={isExploitActive}
            exploitType={exploitType}
          />
          
          {/* DevTools inspector */}
          <InteractiveDevTools
            networkRequests={networkRequests}
            cookies={cookies}
            localStorageData={localStorageData}
            databaseUsers={databaseUsers}
            databaseSessions={databaseSessions}
            activeJwt={activeJwt}
          />
        </section>

        {/* Right Column: Interaction Sandbox & Vulnerabilities (5 spans) */}
        <section className="lg:col-span-5 flex flex-col gap-6 overflow-y-auto max-h-[calc(100vh-120px)] pr-2">
          {/* Active Sandbox Workspace */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen size={14} className="text-indigo-400" />
                <span>Sandbox Interface</span>
              </span>
              {isExploitActive && (
                <span className="text-[10px] text-red-400 font-bold bg-red-950/40 border border-red-900/30 px-2 py-0.5 rounded flex items-center gap-1 animate-pulse">
                  <AlertTriangle size={10} />
                  System Vulnerable
                </span>
              )}
            </div>
            
            {/* Render Sandbox form/UI */}
            <div className="flex-1">
              {children}
            </div>
          </div>

          {/* Vulnerability Sidebar component */}
          <VulnerabilitySimulator
            authType={authType}
            onTriggerExploit={onTriggerExploit}
            onResetExploit={onResetExploit}
            isExploitActive={isExploitActive}
            exploitType={exploitType}
          />
        </section>
        
      </main>
    </div>
  );
}
