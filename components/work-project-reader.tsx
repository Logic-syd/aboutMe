'use client';

import type { MouseEvent } from 'react';
import { fingardPayments, solarChecks } from '@/lib/project-practice';
import { CaseChapter, CaseIntro } from '@/components/case-chapter';
import { ProjectCaseChapters } from '@/components/project-case-chapters';
import { SolarCaseFacts, SolarFeaturesChapter, SolarMigrationChapter, SolarProductChapter } from '@/components/isolarcloud-case-content';
import { DataAccessChapter } from '@/components/data-access-chapter';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { UniverseArrow } from '@/components/universe-arrow';
import { caseIntroductions } from '@/lib/project-case-introductions';
import type { Project } from '@/lib/projects';
import { ProjectReaderHeading } from './project-reader-heading';

export function WorkProjectReader({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = usePortfolioLanguage();
  const prefix = `reader-${project.slug}`;
  const isSolar = project.slug === 'isolarcloud';
  const solar = caseIntroductions.isolarcloud;
  const chapters = isSolar ? [
    { id: 'product', label: 'Product screens' },
    { id: 'migration', label: 'China-to-Europe migration' },
    { id: 'features', label: 'Plants & devices' },
    { id: 'checks', label: 'AI-assisted checks' },
    { id: 'data-access', label: 'Interactive demo' },
  ] : project.slug === 'operations-monitoring' ? [
    { id: 'problem', label: 'People & coordination' },
    { id: 'contribution', label: 'Composite components' },
    { id: 'workflow', label: 'Roles & workflows' },
    { id: 'approach', label: 'Technical approach' },
  ] : project.slug === 'smart-city-dashboards' ? [
    { id: 'problem', label: 'The shared view' },
    { id: 'contribution', label: 'Charts, maps & my role' },
    { id: 'approach', label: 'Technical approach' },
  ] : [
    ...(project.slug === 'running-mini-program' ? [{ id: 'running-product', label: 'The running interface' }] : []),
    ...(project.slug === 'low-code-platform' ? [{ id: 'app-builder', label: 'Build your own app' }] : []),
    ...(project.screenshots?.length ? [{ id: 'product-screens', label: 'Product screens' }] : []),
    ...(project.mobileScreenshots?.length ? [{ id: 'mobile-screens', label: 'Mobile experience' }] : []),
    { id: 'problem', label: 'The problem' },
    { id: 'contribution', label: 'My contribution' },
    { id: 'approach', label: 'Technical approach' },
    ...(project.slug === 'ronghe-pay' ? [{ id: 'payments', label: 'Mobile payments at Fingard' }] : []),
    ...(project.delivery ? [{ id: 'delivery', label: 'Project outcome' }] : []),
  ];
  const visitChapter = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const chapter = document.getElementById(`${prefix}-${id}`);
    chapter?.setAttribute('tabindex', '-1');
    chapter?.focus({ preventScroll: true });
    chapter?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  return <section className="project-reader work-project-reader" id={prefix} tabIndex={-1} aria-labelledby={`${prefix}-title`}>
    <CaseIntro>
      <ProjectReaderHeading project={project} onClose={onClose} />
      <p className="reader-description">{t(isSolar ? solar.description : project.description)}</p>
      {project.affiliation && <p className="reader-affiliation">{t(project.affiliation)}</p>}
      {isSolar ? <><div className="api-reader-ownership"><h3>{t(solar.role)}</h3><p>{t(solar.contribution)}</p></div><SolarCaseFacts /></> : <>
        <div className="work-reader-facts"><div><h3>{t('My role')}</h3><p>{t(project.role)}</p></div>{project.status && <div><h3>{t('Project status')}</h3><p>{t(project.status)}</p></div>}</div>
        <ul className="reader-stack" aria-label={t('Technologies')}>{project.tags.map(tag => <li key={tag}>{t(tag)}</li>)}</ul>
      </>}
      {!!project.links?.length && <div className="reader-actions">{project.links.map(link => <a href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">{t(link.label)} <UniverseArrow /></a>)}</div>}
      <nav className="work-reader-contents" aria-label={t('In this project')}>{chapters.map(chapter => <a key={chapter.id} href={`#${prefix}-${chapter.id}`} onClick={event => visitChapter(event, chapter.id)}>{t(chapter.label)} <span aria-hidden="true">↓</span></a>)}</nav>
    </CaseIntro>

    {isSolar ? <>
      <SolarProductChapter id={`${prefix}-product`} project={project} />
      <SolarMigrationChapter id={`${prefix}-migration`} />
      <SolarFeaturesChapter id={`${prefix}-features`} />
      <CaseChapter id={`${prefix}-checks`} title={t('AI-assisted checks')}>
        <div className="reader-overview">{solarChecks.map(note =>
          <article key={note.title}><h3>{t(note.title)}</h3><p>{t(note.text)}</p></article>)}</div>
      </CaseChapter>
      <DataAccessChapter id={`${prefix}-data-access`} inline />
    </> : <ProjectCaseChapters project={project} prefix={`${prefix}-`} />}

    {project.slug === 'ronghe-pay' && <CaseChapter id={`${prefix}-payments`} kicker={t('Mobile payments at Fingard')} title={t(fingardPayments.title)}>
      <p className="reader-outcome">{t(fingardPayments.text)}</p>
    </CaseChapter>}

    <div className="reader-actions work-reader-ending"><button onClick={onClose}>{t('Close project')} ×</button></div>
  </section>;
}
