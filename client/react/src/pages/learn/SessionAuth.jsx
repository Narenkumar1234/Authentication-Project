import { Cookie } from 'lucide-react';
import LearnLayout from '../../layouts/LearnLayout';
import { sessionSteps, sessionNodes, sessionEdges } from '../../data/sessionSteps';

export default function SessionAuth() {
  return (
    <LearnLayout
      title="Session Authentication"
      accent="session"
      icon={Cookie}
      steps={sessionSteps}
      baseNodes={sessionNodes}
      baseEdges={sessionEdges}
    />
  );
}
