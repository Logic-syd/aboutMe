'use client';

import { usePortfolioLanguage } from '@/components/portfolio-language';
import Image from 'next/image';
import { displayImage } from '@/lib/image-assets';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';

export function RunningShowcase({ id = 'running-product' }: { id?: string }) {
  const { t } = usePortfolioLanguage();
  return <CaseChapter id={id} kicker={t('Vue and uni-app')} title={t('The running interface')} layout="media">
    <div className="case-running-view">
      <CaseNotes horizontal label={t('Running product context and sharing notes')} notes={[
        { label: t('Product context'), title: t('Student training and teacher reports'), body: <><p>{t('I contributed to a sports mini-program built with Vue and uni-app, supporting student running and camera-based free training, with a teacher dashboard for reviewing results and exporting reports. This selected screen from the running mode shows an activity timer, progress, running metrics and in-session controls.')}</p><a className="text-link" href="http://www.danzle.com/web/index.html" target="_blank" rel="noopener noreferrer">{t('Visit Danzhu’s official website')} ↗</a><p className="case-illustration-note">{t('Company website · For product context')}</p></> },
        { label: t('Sharing notes'), title: t('Screenshot and privacy notes'), body: <><p>{t('The full screen also includes a route map and checkpoints. Personal identifiers and location details are redacted; the preview focuses on the activity controls.')}</p><p>{t('Many of the commercial interfaces I worked on are not suitable for public display. This selected screenshot complements the written case study; the remaining work is described through my responsibilities and technical approach.')}</p></> },
      ]} />
      <figure className="case-running-figure"><a href="/images/danzhu-running-redacted.png" target="_blank" rel="noopener noreferrer" aria-label={t('Open the full privacy-redacted running mini-program screenshot in a new tab')}><div className="running-image-window"><Image src={displayImage("/images/danzhu-running-redacted.png")} alt={t('Privacy-redacted running mini-program screen showing a session timer, activity metrics, a lock control and an end-session control. The portrait, title and map are concealed.')} width={853} height={1844} sizes="auto, (max-width: 800px) 80vw, 380px" /></div><span className="case-image-action">{t('View full redacted screenshot')}</span></a><figcaption>{t('Running mini-program · Vue / uni-app')}<br />{t('Selected activity controls · AI-assisted privacy redaction.')}</figcaption></figure>
    </div>
  </CaseChapter>;
}
