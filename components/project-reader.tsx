'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { UniverseArrow } from '@/components/universe-arrow';
import Link from 'next/link';
import { useState, type KeyboardEvent } from 'react';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import { ApiCaseFacts, ApiProductChapter, ApiEngineeringChapter } from '@/components/api-case-content';
import { SolarCaseFacts, SolarFeaturesChapter, SolarMigrationChapter, SolarProductChapter } from '@/components/isolarcloud-case-content';
import { SportsPipelineChapter, SportsScalingChapter, SportsMigrationChapter, SportsRelatedProject } from '@/components/sports-case-content';
import { DataAccessChapter } from '@/components/data-access-chapter';
import { RunningShowcase } from '@/components/running-showcase';
import { MobileGallery, PortraitGallery } from '@/components/project-gallery';
import { Diagram } from '@/components/diagram';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { displayImage } from '@/lib/image-assets';
import { caseIntroductions, caseDemos } from '@/lib/project-case-introductions';
import type { Project } from '@/lib/projects';

const ApiDemo = dynamic(() => import('./api-platform-demo').then(module => module.ApiPlatformDemo));
const SportsDemo = dynamic(() => import('./sports-assessment-demo').then(module => module.SportsAssessmentDemo));
const LowCodeDemo = dynamic(() => import('./low-code-demo').then(module => module.LowCodeDemo));
const demos = { 'renewable-energy-api': ApiDemo, 'sports-education': SportsDemo, 'low-code-platform': LowCodeDemo };

export function ProjectReader({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = usePortfolioLanguage();
  const [tab, setTab] = useState('overview');
  const [image, setImage] = useState(0);
  const screens = project.screenshots ?? [];
  const isApi = project.slug === 'renewable-energy-api';
  const isSolar = project.slug === 'isolarcloud';
  const isSports = project.slug === 'sports-education';
  const isRunning = project.slug === 'running-mini-program';
  const introduction = caseIntroductions[project.slug as keyof typeof caseIntroductions];
  const Demo = demos[project.slug as keyof typeof demos];
  const demoCopy = caseDemos[project.slug as keyof typeof caseDemos];
  const tabs = [
    { id: 'overview', label: 'Overview' },
    ...(screens.length || isRunning ? [{ id: 'screens', label: 'Screenshots' }] : []),
    ...(project.mobileScreenshots?.length ? [{ id: 'mobile', label: 'Mobile interface' }] : []),
    ...(isApi ? [{ id: 'tools', label: 'Platform tools' }] : []),
    ...(isSolar ? [{ id: 'features', label: 'Plants & devices' }] : []),
    ...(Demo || isSolar ? [{ id: 'demo', label: 'Interactive demo' }] : []),
    ...(isSports ? [{ id: 'pipeline', label: 'Camera to feedback' }, { id: 'scaling', label: 'From 2 to 8 cameras' }] : []),
    ...(!introduction ? [{ id: 'workflow', label: 'Workflow' }] : []),
    { id: 'engineering', label: 'Engineering notes' },
    ...(project.delivery ? [{ id: 'delivery', label: 'Project outcome' }] : []),
  ];
  const screen = screens[image];
  const prefix = `reader-${project.slug}`;
  const navigate = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = tabs.findIndex(item => item.id === tab);
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    setTab(tabs[index].id); document.getElementById(`${prefix}-${tabs[index].id}-tab`)?.focus();
  };
  return <section className="project-reader" id={prefix} tabIndex={-1} aria-labelledby={`${prefix}-title`}>
    <div className="reader-heading"><div><p>{t(project.organization)} <span> / {t(project.category)}</span></p><h2 id={`${prefix}-title`}>{t(project.title)}</h2></div><button className="reader-close" onClick={onClose} aria-label={t('Close project')}>×</button></div>
    <p className="reader-description">{t(project.description)}</p>
    {project.affiliation && <p className="reader-affiliation">{t(project.affiliation)}</p>}
    <div className="reader-actions">{project.links?.map(link => <a href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">{t(link.label === 'Live Demo' ? 'Open project' : link.label)} <UniverseArrow /></a>)}<Link href={`/projects/${project.slug}`}>{t('Full case study')} <UniverseArrow /></Link></div>
    <div className="reader-tabs" role="tablist" aria-label={t('Project details')} onKeyDown={navigate}>{tabs.map(item => <button role="tab" key={item.id} id={`${prefix}-${item.id}-tab`} aria-selected={tab === item.id} aria-controls={`${prefix}-panel`} tabIndex={tab === item.id ? 0 : -1} onClick={() => setTab(item.id)}>{t(item.label)}</button>)}</div>
    <div role="tabpanel" id={`${prefix}-panel`} aria-labelledby={`${prefix}-${tab}-tab`} tabIndex={0}>
      {tab === 'overview' && <CaseChapter id={`${prefix}-overview`} title={t(introduction?.title ?? project.caseHeadings?.problem ?? 'The idea')}>
        <div className="reader-overview">
          <div>{introduction && <p>{t(introduction.description)}</p>}<p>{t(project.problem)}</p>{isSports && <p>{t(introduction.contribution)}</p>}</div>
          <div><h3>{t('My part')}</h3><p className="reader-role">{t(introduction?.role ?? project.role)}</p>{introduction && !isSports && <p>{t(introduction.contribution)}</p>}<ul>{project.responsibilities.map(item => <li key={item}>{t(item)}</li>)}</ul></div>
        </div>
        {isApi ? <ApiCaseFacts /> : isSolar ? <SolarCaseFacts /> : <ul className="reader-stack" aria-label={t('Technologies')}>{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
      </CaseChapter>}
      {tab === 'tools' && <ApiProductChapter id={`${prefix}-tools`} />}
      {tab === 'features' && <SolarFeaturesChapter id={`${prefix}-features`} />}
      {tab === 'pipeline' && <SportsPipelineChapter id={`${prefix}-pipeline`} />}
      {tab === 'scaling' && <SportsScalingChapter id={`${prefix}-scaling`} />}
      {tab === 'screens' && (isRunning ? <RunningShowcase id={`${prefix}-screens`} /> : isSolar ? <SolarProductChapter id={`${prefix}-screens`} project={project} /> : project.screenshotLayout === 'portrait-grid' ? <PortraitGallery id={`${prefix}-screens`} screens={screens} /> : screen && <CaseChapter id={`${prefix}-screens`} title={t('Inside the project')} layout="media">
        <div className="reader-image-picker" role="group" aria-label={t('Choose a product screenshot')}>{screens.map((item, index) => <button key={item.src} onClick={() => setImage(index)} aria-pressed={image === index}>{t(item.label ?? `Screen ${index + 1}`)}</button>)}</div>
        <figure className="reader-screen"><a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={t('Open full image')}><Image src={displayImage(screen.src)} alt={t(screen.alt)} width={screen.width} height={screen.height} sizes="(max-width: 700px) 85vw, 1000px" /></a><figcaption>{t(screen.caption)}</figcaption></figure>
        {project.screenshotCredit && <a className="reader-credit" href={project.screenshotCredit.href} target="_blank" rel="noopener noreferrer">{t(project.screenshotCredit.label)} <UniverseArrow /></a>}
      </CaseChapter>)}
      {tab === 'mobile' && project.mobileScreenshots && <MobileGallery id={`${prefix}-mobile`} screens={project.mobileScreenshots} description={project.mobileDescription} highlights={project.mobileHighlights} />}
      {tab === 'demo' && (isSolar ? <DataAccessChapter id={`${prefix}-demo`} inline /> : Demo && <CaseChapter id={`${prefix}-demo`} title={t(demoCopy.title)} description={t(demoCopy.description)} layout="demo"><div className="reader-demo"><Demo /></div></CaseChapter>)}
      {tab === 'workflow' && <CaseChapter id={`${prefix}-workflow`} title={t('Workflow')}><div className="reader-workflow"><Diagram project={project} compact /></div></CaseChapter>}
      {tab === 'engineering' && (isApi ? <ApiEngineeringChapter id={`${prefix}-engineering`} /> : isSolar ? <SolarMigrationChapter id={`${prefix}-engineering`} /> : isSports ? <><SportsMigrationChapter id={`${prefix}-engineering`} /><SportsRelatedProject inline /></> : <CaseChapter id={`${prefix}-engineering`} title={t(project.caseHeadings?.approach ?? 'Behind the interface')}>
        <CaseNotes label={t('Engineering notes')} notes={project.decisions.map(item => ({ label: t(item.title), title: t(item.title), body: <p>{t(item.text)}</p> }))} />
      </CaseChapter>)}
      {tab === 'delivery' && <CaseChapter id={`${prefix}-delivery`} title={t(project.caseHeadings?.delivery ?? 'Current status')}><div className="reader-outcome"><p>{t(project.delivery!)}</p>{project.lesson && <><h3>{t('What I learned')}</h3><p>{t(project.lesson)}</p></>}</div></CaseChapter>}
    </div>
  </section>;
}
