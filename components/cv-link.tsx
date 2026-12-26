'use client';

import { usePortfolioLanguage } from '@/components/portfolio-language';

export function CvLink({ compact = false }: { compact?: boolean }) {
  const { t } = usePortfolioLanguage();
  const label = t('Download CV (PDF, English)');
  return <a href="/Yidan-Shao-CV.pdf" download type="application/pdf" hrefLang="en" aria-label={label} title={label}>
    {compact ? t('CV') : t('CV (PDF)')}
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
    </svg>
  </a>;
}
