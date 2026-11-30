'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import type { MouseEvent } from 'react';
import { CaseChapter, CaseIntro } from '@/components/case-chapter';
import { ApiCaseFacts, ApiProductChapter, ApiEngineeringChapter } from '@/components/api-case-content';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { UniverseArrow } from '@/components/universe-arrow';
import { caseIntroductions, caseDemos } from '@/lib/project-case-introductions';
import type { Project } from '@/lib/projects';

const ApiDemo = dynamic(() => import('./api-platform-demo').then(module => module.ApiPlatformDemo));

export function ApiProjectReader({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = usePortfolioLanguage();
  const prefix = `reader-${project.slug}`;
  const introduction = caseIntroductions['renewable-energy-api'];
  const demo = caseDemos['renewable-energy-api'];
  const chapters = [
    { id: 'demo', standalone: 'api-playground', label: 'Try API debugging' },
    { id: 'tools', standalone: 'api-product', label: 'Platform tools' },
    { id: 'engineering', standalone: 'api-engineering', label: 'Engineering notes' },
  ];
  const visitChapter = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const chapter = document.getElementById(`${prefix}-${id}`);
    chapter?.setAttribute('tabindex', '-1');
    chapter?.focus({ preventScroll: true });
    chapter?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  return <section className="project-reader api-project-reader" id={prefix} tabIndex={-1} aria-labelledby={`${prefix}-title`}>
    <CaseIntro>
      <div className="reader-heading"><div><p>{t(project.organization)} <span> / {t(project.category)}</span></p><h2 id={`${prefix}-title`}>{t(project.title)}</h2></div><button className="reader-close" onClick={onClose} aria-label={t('Close project')}>×</button></div>
      <p className="reader-description">{t(introduction.description)}</p>
      <div className="api-reader-ownership"><h3>{t(introduction.role)}</h3><p>{t(introduction.contribution)}</p></div>
      <ApiCaseFacts />
      <nav className="api-reader-contents" aria-label={t('In this project')}>{chapters.map(chapter => <a key={chapter.id} href={`/projects/${project.slug}#${chapter.standalone}`} onClick={event => visitChapter(event, chapter.id)}>{t(chapter.label)} <span aria-hidden="true">↓</span></a>)}</nav>
    </CaseIntro>

    <CaseChapter id={`${prefix}-demo`} title={t(demo.title)} description={t(demo.description)} layout="demo"><div className="reader-demo"><ApiDemo /></div></CaseChapter>
    <ApiProductChapter id={`${prefix}-tools`} />
    <CaseChapter id={`${prefix}-scope`} title={t('My frontend work')}><ul className="api-reader-contributions">{project.responsibilities.map(item => <li key={item}>{t(item)}</li>)}</ul></CaseChapter>
    <ApiEngineeringChapter id={`${prefix}-engineering`} expanded />

    <div className="reader-actions api-reader-ending"><Link href={`/projects/${project.slug}`}>{t('Open standalone page')} <UniverseArrow /></Link><button onClick={onClose}>{t('Close project')} ×</button></div>
  </section>;
}
