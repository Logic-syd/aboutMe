import Image from 'next/image';
import { usePortfolioLanguage } from '@/components/portfolio-language';

type WorkflowIllustration = { src: string; alt: string };

export const projectWorkflowIllustrations: Record<string, WorkflowIllustration> = {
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
    <span className="project-workflow-caption">{t('Illustrative workflow')}</span>
  </div>;
}
