'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import type { MouseEvent } from 'react';
import { CaseIntro, CaseChapter } from '@/components/case-chapter';
import { SportsPipelineChapter, SportsScalingChapter, SportsMigrationChapter, SportsRelatedProject } from '@/components/sports-case-content';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { UniverseArrow } from '@/components/universe-arrow';
import { caseIntroductions, caseDemos } from '@/lib/project-case-introductions';
import type { Project } from '@/lib/projects';

const SportsDemo = dynamic(() => import('./sports-assessment-demo').then(module => module.SportsAssessmentDemo));

export function SportsProjectReader({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = usePortfolioLanguage();
  const prefix = `reader-${project.slug}`;
  const introduction = caseIntroductions['sports-education'];
  const demo = caseDemos['sports-education'];
  const chapters = [
    { id: 'demo', standalone: 'sports-demo', label: 'Play the demo' },
    { id: 'pipeline', standalone: 'sports-pipeline', label: 'Follow the data' },
    { id: 'scaling', standalone: 'sports-scaling', label: 'From 2 to 8 cameras' },
    { id: 'migration', standalone: 'sports-migration', label: 'Explore the migration' },
  ];
  const visitChapter = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const chapter = document.getElementById(`${prefix}-${id}`);
    chapter?.setAttribute('tabindex', '-1');
    chapter?.focus({ preventScroll: true });
    chapter?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  return <section className="project-reader sports-project-reader" id={prefix} tabIndex={-1} aria-labelledby={`${prefix}-title`}>
    <CaseIntro>
      <div className="reader-heading"><div><p>{t(project.organization)} <span> / {t(project.category)}</span></p><h2 id={`${prefix}-title`}>{t(project.title)}</h2></div><button className="reader-close" onClick={onClose} aria-label={t('Close project')}>×</button></div>
      <div className="sports-reader-intro"><div><h3>{t(introduction.title)}</h3><p>{t(introduction.description)}</p><p className="sports-reader-role">{t(introduction.role)}</p></div><div><h3>{t('China’s high-school entrance PE exams.')}</h3><p>{t(introduction.contribution)}</p></div></div>
      <ul className="reader-stack" aria-label={t('Technologies')}>{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
      <nav className="sports-reader-contents" aria-label={t('In this project')}>{chapters.map(chapter => <a key={chapter.id} href={`/projects/${project.slug}#${chapter.standalone}`} onClick={event => visitChapter(event, chapter.id)}>{t(chapter.label)} <span aria-hidden="true">↓</span></a>)}</nav>
    </CaseIntro>
    <CaseChapter id={`${prefix}-demo`} title={t(demo.title)} description={t(demo.description)} layout="demo"><div className="reader-demo"><SportsDemo /></div></CaseChapter>
    <SportsPipelineChapter id={`${prefix}-pipeline`} />
    <CaseChapter id={`${prefix}-scope`} title={t('My frontend work')}><p className="sports-reader-problem">{t(project.problem)}</p><ul className="sports-reader-contributions">{project.responsibilities.map(item => <li key={item}>{t(item)}</li>)}</ul></CaseChapter>
    <SportsScalingChapter id={`${prefix}-scaling`} />
    <SportsMigrationChapter id={`${prefix}-migration`} />
    <SportsRelatedProject inline />
    <div className="reader-actions sports-reader-ending"><Link href={`/projects/${project.slug}`}>{t('Open standalone page')} <UniverseArrow /></Link><button onClick={onClose}>{t('Close project')} ×</button></div>
  </section>;
}
