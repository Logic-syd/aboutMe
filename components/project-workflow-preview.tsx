import Image from 'next/image';
import { usePortfolioLanguage } from '@/components/portfolio-language';

type WorkflowIllustration = { src: string; alt: string };

export const projectWorkflowIllustrations: Record<string, WorkflowIllustration> = {
  wordweave: {
    src: '/images/weavie-workflow.svg',
    alt: 'The Manifest V3 Chrome extension keeps English terms in Chinese sentences. The Next.js reader shows three levels generated with OpenAI and checked with Zod, retaining “cache”, then “browser cache”, then “Clear browser cache”.',
  },
  'discovery-map': {
    src: '/images/coffee-beer-map.svg',
    alt: 'A Node.js and Express backend serves 500+ venues from PostgreSQL to a server-rendered Next.js map and an embeddable web SDK.',
  },
  'glp-sme-financing': {
    src: '/images/financing-platform.svg',
    alt: 'A financing platform with currency conversion and downloadable account statements.',
  },
  'running-mini-program': {
    src: '/images/student-sports-flow.svg',
    alt: 'On the left, a student follows camera exercises on a phone. On the right, a runner records a route on a phone.',
  },
  'medical-curriculum': {
    src: '/images/curriculum-screen.svg',
    alt: 'A large demonstration screen shows a three-dimensional sphere connecting courses and knowledge points.',
  },
  'operations-monitoring': {
    src: '/images/components-workflow.svg',
    alt: 'Shared UI components connect many business modules in a large enterprise system, alongside a circular work-order workflow.',
  },
  'ronghe-pay': {
    src: '/images/ronghe-pay-network.svg',
    alt: 'Ronghe Pay sits between more than ten insurers and dozens of banks, connecting collections and payouts.',
  },
  'smart-city-dashboards': {
    src: '/images/smart-city-screen.svg',
    alt: 'Operators work in front of a large smart-city display showing a regional map, route tracking and dashboard charts.',
  },
  'renewable-energy-api': {
    src: '/images/api-platform-flow.svg',
    alt: 'Home solar and storage devices connect to the API platform, which developers and applications call to access device data.',
  },
  'low-code-platform': {
    src: '/images/low-code-builder-flow.svg',
    alt: 'Reusable components are dragged into a page builder to generate an application.',
  },
  'sports-education': {
    src: '/images/sports-assessment-flow.svg',
    alt: 'A camera captures an athlete; backend AI analyzes movement and returns individual scores to the screen.',
  },
};

export function ProjectWorkflowPreview({ illustration }: { illustration: WorkflowIllustration }) {
  const { t } = usePortfolioLanguage();
  return <div className="project-workflow-preview" data-workflow-preview>
    <Image src={illustration.src} width={720} height={378} sizes="(max-width: 700px) 90vw, 44vw" alt={t(illustration.alt)} />
  </div>;
}
