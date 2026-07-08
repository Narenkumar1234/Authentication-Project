import { ShieldCheck } from 'lucide-react';
import LearnLayout from '../../layouts/LearnLayout';
import { oauthSteps, oauthNodes, oauthEdges } from '../../data/oauthSteps';

export default function OAuthFlow() {
  return (
    <LearnLayout
      title="OAuth 2.0 (GitHub SSO)"
      accent="oauth"
      icon={ShieldCheck}
      steps={oauthSteps}
      baseNodes={oauthNodes}
      baseEdges={oauthEdges}
    />
  );
}
