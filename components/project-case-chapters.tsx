'use client';

import dynamic from 'next/dynamic';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import { Diagram } from '@/components/diagram';
import { ProjectGallery } from '@/components/project-gallery';
import { RunningShowcase } from '@/components/running-showcase';
import { OperationsCaseChapters } from '@/components/operations-case-content';
import { SmartCityCaseChapters } from '@/components/smart-city-case-content';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { caseDemos } from '@/lib/project-case-introductions';
import type { Project } from '@/lib/projects';

const LowCodeDemo = dynamic(() => import('./low-code-demo').then(module => module.LowCodeDemo));

// Preserve the complete original case chapters inside the collection.
export function ProjectCaseChapters({ project, prefix = '' }: { project: Project; prefix?: string }) {
  const { t } = usePortfolioLanguage();
  if (project.slug === 'operations-monitoring') return <OperationsCaseChapters project={project} prefix={prefix} />;
  if (project.slug === 'smart-city-dashboards') return <SmartCityCaseChapters project={project} prefix={prefix} />;
  return <>
    {project.slug === 'running-mini-program' && <RunningShowcase id={`${prefix}running-product`} />}
    {project.slug === 'low-code-platform' && <CaseChapter id={`${prefix}app-builder`} kicker={t('Interactive demo')} title={t(caseDemos['low-code-platform'].title)} description={t(caseDemos['low-code-platform'].description)} layout="demo">{prefix ? <div className="reader-demo"><LowCodeDemo /></div> : <LowCodeDemo />}</CaseChapter>}
    <ProjectGallery project={project} prefix={prefix} />
    <CaseChapter id={`${prefix}problem`} kicker={t('Context')} title={t(project.caseHeadings?.problem ?? 'The problem')}>
      <div className="case-two-column"><p className="case-lead">{t(project.problem)}</p><div className="case-diagram"><Diagram project={project} compact /></div></div>
    </CaseChapter>
    <CaseChapter id={`${prefix}contribution`} title={t('What I did')}>
      <ul className={`case-responsibilities ${project.responsibilities.length >= 5 ? 'has-many' : ''}`}>{project.responsibilities.map(item => <li key={item}>{t(item)}</li>)}</ul>
    </CaseChapter>
    <CaseChapter id={`${prefix}approach`} kicker={t('Technical decisions')} title={t(project.caseHeadings?.approach ?? 'Implementation details')}>
      <CaseNotes label={t('Technical decisions')} notes={project.decisions.map(decision => ({ label: t(decision.title), title: t(decision.title), body: <p>{t(decision.text)}</p> }))} />
    </CaseChapter>
    {project.delivery && <CaseChapter id={`${prefix}delivery`} kicker={t('Project status')} title={t(project.caseHeadings?.delivery ?? 'Current status')}>
      <div className={project.lesson ? 'case-two-column' : 'case-delivery-copy'}><p>{t(project.delivery)}</p>{project.lesson && <article><h3>{t('What I learned')}</h3><p>{t(project.lesson)}</p></article>}</div>
    </CaseChapter>}
  </>;
}
