import Image from 'next/image';
import { usePortfolioLanguage } from '@/components/portfolio-language';

export function SportsProjectPreview() {
  const { t } = usePortfolioLanguage();
  return <div className="sports-project-preview" data-sports-preview>
    <Image src="/images/sports-assessment-flow.svg" width={720} height={378} sizes="(max-width: 700px) 90vw, 44vw" alt={t('A camera captures an athlete; backend AI analyzes movement and returns individual scores to the screen.')} />
    <span className="sports-preview-caption">{t('Illustrative workflow')}</span>
  </div>;
}
