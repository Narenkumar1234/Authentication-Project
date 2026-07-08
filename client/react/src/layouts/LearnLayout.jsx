import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import FlowCanvas from '../components/diagrams/FlowCanvas';
import DevToolsPanel from '../components/devtools/DevToolsPanel';
import StepNavigator from '../components/common/StepNavigator';
import InfoCard from '../components/common/InfoCard';
import CodeBlock from '../components/devtools/CodeBlock';

export default function LearnLayout({ title, accent, icon: Icon, steps, baseNodes, baseEdges }) {
  const [currentStep, setCurrentStep] = useState(0);
  const step = steps[currentStep];

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowRight' && currentStep < steps.length - 1) {
        setCurrentStep((s) => s + 1);
      }
      if (e.key === 'ArrowLeft' && currentStep > 0) {
        setCurrentStep((s) => s - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentStep, steps.length]);

  const handleNext = useCallback(() => {
    if (currentStep < steps.length - 1) setCurrentStep((s) => s + 1);
  }, [currentStep, steps.length]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  }, [currentStep]);

  // Merge base nodes/edges with step-specific active states
  const nodes = baseNodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      active: step.diagram?.activeNodes?.includes(node.id),
      sublabel: step.diagram?.nodeLabels?.[node.id] || node.data.sublabel,
      middleware: step.diagram?.nodeMiddleware?.[node.id] || node.data.middleware,
      query: step.diagram?.nodeQueries?.[node.id] || node.data.query,
    },
  }));

  const edges = baseEdges.map((edge) => ({
    ...edge,
    data: {
      ...edge.data,
      active: step.diagram?.activeEdges?.includes(edge.id),
      label: step.diagram?.edgeLabels?.[edge.id] || edge.data?.label,
      status: step.diagram?.edgeStatuses?.[edge.id] || edge.data?.status,
    },
  }));

  const accentMap = {
    session: 'text-session',
    jwt: 'text-jwt',
    refresh: 'text-refresh',
    oauth: 'text-oauth',
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* ── Top Bar ── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface-2/30">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-1 text-xs text-text-muted hover:text-text-secondary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Hub
          </Link>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2">
            {Icon && <Icon className={`w-4 h-4 ${accentMap[accent] || 'text-blue-400'}`} strokeWidth={1.75} />}
            <h1 className={`text-sm font-bold ${accentMap[accent] || 'text-blue-400'}`}>{title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-text-muted">
            Step {currentStep + 1} of {steps.length}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-3 text-text-secondary font-medium">
            {step.title}
          </span>
        </div>
      </div>

      {/* ── Main Content (Flow + Explanation) ── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Flow Diagram */}
        <div className="flex-1 min-w-0 p-4">
          <FlowCanvas nodes={nodes} edges={edges} className="h-full" />
        </div>

        {/* Right: Explanation Panel */}
        <div className="w-[380px] shrink-0 border-l border-border overflow-y-auto p-4 space-y-4 bg-surface-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              {/* Step Title */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-lg font-mono font-bold ${accentMap[accent]}`}>
                    {String(currentStep + 1).padStart(2, '0')}
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>
                <h2 className="text-base font-semibold text-text-primary">{step.title}</h2>
              </div>

              {/* Explanation */}
              <InfoCard keyPoints={step.keyPoints}>
                <p>{step.explanation}</p>
              </InfoCard>

              {/* Code Snippet */}
              {step.codeSnippet && (
                <CodeBlock
                  code={step.codeSnippet.code}
                  language={step.codeSnippet.language || 'javascript'}
                  highlight={step.codeSnippet.highlight || []}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── Bottom: DevTools Panel ── */}
      <DevToolsPanel data={step.devtools || {}} />

      {/* ── Step Navigator ── */}
      <StepNavigator
        currentStep={currentStep}
        totalSteps={steps.length}
        onPrev={handlePrev}
        onNext={handleNext}
        accentColor={accent}
      />
    </div>
  );
}
