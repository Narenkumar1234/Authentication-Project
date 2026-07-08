import { RefreshCw } from 'lucide-react';
import LearnLayout from '../../layouts/LearnLayout';
import { refreshSteps, refreshNodes, refreshEdges } from '../../data/refreshSteps';

export default function RefreshToken() {
  return (
    <LearnLayout
      title="Access + Refresh Tokens"
      accent="refresh"
      icon={RefreshCw}
      steps={refreshSteps}
      baseNodes={refreshNodes}
      baseEdges={refreshEdges}
    />
  );
}
