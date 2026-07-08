import { Key } from 'lucide-react';
import LearnLayout from '../../layouts/LearnLayout';
import { jwtSteps, jwtNodes, jwtEdges } from '../../data/jwtSteps';

export default function JwtAuth() {
  return (
    <LearnLayout
      title="JWT Bearer Authentication"
      accent="jwt"
      icon={Key}
      steps={jwtSteps}
      baseNodes={jwtNodes}
      baseEdges={jwtEdges}
    />
  );
}
