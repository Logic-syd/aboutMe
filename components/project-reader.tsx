'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { UniverseArrow } from '@/components/universe-arrow';
import Link from 'next/link';
import { useState, type KeyboardEvent } from 'react';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { displayImage } from '@/lib/image-assets';
import type { Project } from '@/lib/projects';

const ApiDemo = dynamic(() => import('./api-platform-demo').then(module => module.ApiPlatformDemo));
const SolarDemo = dynamic(() => import('./data-export-demo').then(module => module.DataExportDemo));
const SportsDemo = dynamic(() => import('./sports-assessment-demo').then(module => module.SportsAssessmentDemo));
const LowCodeDemo = dynamic(() => import('./low-code-demo').then(module => module.LowCodeDemo));
const demos = { 'renewable-energy-api': ApiDemo, isolarcloud: SolarDemo, 'sports-education': SportsDemo, 'low-code-platform': LowCodeDemo };

export function ProjectReader({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = usePortfolioLanguage();
  const [tab, setTab] = useState('overview');
  const [image, setImage] = useState(0);
  const screens = [...(project.screenshots ?? []), ...(project.mobileScreenshots ?? [])];
  const Demo = demos[project.slug as keyof typeof demos];
  const tabs = [{ id: 'overview', label: 'Overview' }, ...(screens.length ? [{ id: 'screens', label: 'Screenshots' }] : []), ...(Demo ? [{ id: 'demo', label: 'Interactive demo' }] : []), { id: 'engineering', label: 'Engineering notes' }];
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
    <div className="reader-actions">{project.links?.map(link => <a href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">{t(link.label === 'Live Demo' ? 'Open project' : link.label)} <UniverseArrow /></a>)}<Link href={`/projects/${project.slug}`}>{t('Full case study')} <UniverseArrow /></Link></div>
    <div className="reader-tabs" role="tablist" aria-label={t('Project details')} onKeyDown={navigate}>{tabs.map(item => <button role="tab" key={item.id} id={`${prefix}-${item.id}-tab`} aria-selected={tab === item.id} aria-controls={`${prefix}-panel`} tabIndex={tab === item.id ? 0 : -1} onClick={() => setTab(item.id)}>{t(item.label)}</button>)}</div>
    <div role="tabpanel" id={`${prefix}-panel`} aria-labelledby={`${prefix}-${tab}-tab`} tabIndex={0}>
      {tab === 'overview' && <CaseChapter id={`${prefix}-overview`} title={t(project.caseHeadings?.problem ?? 'The idea')}>
        <div className="reader-overview"><div><p>{t(project.problem)}</p>{project.delivery && <p>{t(project.delivery)}</p>}</div><div><h3>{t('My part')}</h3><p className="reader-role">{t(project.role)}</p><ul>{project.responsibilities.map(item => <li key={item}>{t(item)}</li>)}</ul></div></div>
        <ul className="reader-stack" aria-label={t('Technologies')}>{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
      </CaseChapter>}
      {tab === 'screens' && screen && <CaseChapter id={`${prefix}-screens`} title={t('Inside the project')} layout="media">
        <div className="reader-image-picker" role="group" aria-label={t('Choose a product screenshot')}>{screens.map((item, index) => <button key={item.src} onClick={() => setImage(index)} aria-pressed={image === index}>{t(item.label ?? `Screen ${index + 1}`)}</button>)}</div>
        <figure className="reader-screen"><a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={t('Open full image')}><Image src={displayImage(screen.src)} alt={t(screen.alt)} width={screen.width} height={screen.height} sizes="(max-width: 700px) 85vw, 1000px" /></a><figcaption>{t(screen.caption)}</figcaption></figure>
        {project.screenshotCredit && <a className="reader-credit" href={project.screenshotCredit.href} target="_blank" rel="noopener noreferrer">{t(project.screenshotCredit.label)} <UniverseArrow /></a>}
      </CaseChapter>}
      {tab === 'demo' && Demo && <CaseChapter id={`${prefix}-demo`} title={t('Try the interaction')} layout="demo"><div className="reader-demo"><Demo /></div></CaseChapter>}
      {tab === 'engineering' && <CaseChapter id={`${prefix}-engineering`} title={t('Behind the interface')}>
        <CaseNotes label={t('Engineering notes')} notes={project.decisions.map(item => ({ label: t(item.title), title: t(item.title), body: <p>{t(item.text)}</p> }))} />
      </CaseChapter>}
    </div>
  </section>;
}
