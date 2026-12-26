'use client';

import Image from 'next/image';
import { UniverseArrow } from '@/components/universe-arrow';
import { useLayoutEffect, useState, type KeyboardEvent } from 'react';
import { CaseChapter } from '@/components/case-chapter';
import { CaseNotes } from '@/components/case-notes';
import { ApiProjectReader } from '@/components/api-project-reader';
import { SportsProjectReader } from '@/components/sports-project-reader';
import { WorkProjectReader } from '@/components/work-project-reader';
import { MobileGallery, PortraitGallery } from '@/components/project-gallery';
import { Diagram } from '@/components/diagram';
import { TranslationScope, usePortfolioLanguage } from '@/components/portfolio-language';
import { WordweavePublishing, WordweaveRecovery } from './wordweave-publishing';
import { wordweaveNotes } from '@/lib/project-practice';
import { readerTranslations } from '@/lib/reader-translations';
import { displayImage } from '@/lib/image-assets';
import { projectPath } from '@/lib/project-address';
import type { Project } from '@/lib/projects';
import { ProjectReaderHeading } from './project-reader-heading';
import { ProjectContactLinks } from './project-contact-links';
import { followChapter, type ChapterNavigation } from './reader-navigation';

type ReaderProps = ChapterNavigation & { project: Project; onClose: () => void; onReady?: () => void };

export function ProjectReader(props: ReaderProps) {
  const { onReady, project: { slug } } = props;
  useLayoutEffect(() => onReady?.(), [onReady, slug]);
  const Reader = slug === 'renewable-energy-api' ? ApiProjectReader
    : slug === 'sports-education' ? SportsProjectReader
    : props.project.kind === 'commercial' ? WorkProjectReader : TabbedProjectReader;
  return <TranslationScope dictionary={readerTranslations}><Reader {...props} /></TranslationScope>;
}

function TabbedProjectReader({ project, onClose, chapterId, onChapterChange }: ReaderProps) {
  const { t } = usePortfolioLanguage();
  const [image, setImage] = useState(0);
  const screens = project.screenshots ?? [];
  const tabs = [
    { id: 'overview', label: 'Overview' },
    ...(screens.length ? [{ id: 'screens', label: 'Screenshots' }] : []),
    ...(project.mobileScreenshots?.length ? [{ id: 'mobile', label: 'Mobile interface' }] : []),
    ...(project.slug === 'wordweave'
      ? [{ id: 'workflow', label: 'Publishing' }, { id: 'recovery', label: 'Recovery' }]
      : [{ id: 'workflow', label: 'Workflow' }]),
    { id: 'engineering', label: 'Engineering notes' },
    ...(project.slug === 'wordweave' ? [{ id: 'testing', label: 'Testing & reliability' }] : []),
    ...(project.delivery ? [{ id: 'delivery', label: 'Project outcome' }] : []),
  ];
  const screen = screens[image];
  const prefix = `reader-${project.slug}`;
  const tab = tabs.find(item => chapterId === `${prefix}-${item.id}`)?.id ?? 'overview';
  const navigate = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.key === ' ') {
      event.preventDefault();
      (event.target as HTMLElement).click();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = tabs.findIndex(item => item.id === tab);
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    const next = document.getElementById(`${prefix}-${tabs[index].id}-tab`);
    next?.focus();
    next?.click();
  };
  return <section className="project-reader" id={prefix} tabIndex={-1} aria-labelledby={`${prefix}-title`}>
    <ProjectReaderHeading project={project} onClose={onClose} />
    <p className="reader-description">{t(project.description)}</p>
    {project.affiliation && <p className="reader-affiliation">{t(project.affiliation)}</p>}
    <div className="reader-actions">{project.links?.map(link => <a href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">{t(link.label === 'Live Demo' ? 'Open project' : link.label)} <UniverseArrow /></a>)}</div>
    <div className="reader-tabs" role="tablist" aria-label={t('Project details')} onKeyDown={navigate}>
      {tabs.map(item => <a role="tab" key={item.id} id={`${prefix}-${item.id}-tab`}
        href={item.id === 'overview' ? projectPath(project.slug) : `#${prefix}-${item.id}`}
        aria-selected={tab === item.id} aria-controls={`${prefix}-panel`} tabIndex={tab === item.id ? 0 : -1}
        onClick={event => {
          const id = followChapter(event);
          if (id !== undefined) onChapterChange(id);
        }}>{t(item.label)}</a>)}
    </div>
    <div role="tabpanel" id={`${prefix}-panel`} aria-labelledby={`${prefix}-${tab}-tab`} tabIndex={0}>
      {tab === 'overview' && <CaseChapter id={`${prefix}-overview`} title={t(project.caseHeadings?.problem ?? 'The idea')}>
        <div className="reader-overview">
          <div><p>{t(project.problem)}</p></div>
          <div><h3>{t('My part')}</h3><p className="reader-role">{t(project.role)}</p><ul>{project.responsibilities.map(item => <li key={item}>{t(item)}</li>)}</ul></div>
        </div>
        <ul className="reader-stack" aria-label={t('Technologies')}>{project.tags.map(tag => <li key={tag}>{t(tag)}</li>)}</ul>
      </CaseChapter>}
      {tab === 'screens' && (project.screenshotLayout === 'portrait-grid' ? <PortraitGallery id={`${prefix}-screens`} screens={screens} /> : screen && <CaseChapter id={`${prefix}-screens`} title={t('Inside the project')} layout="media">
        <div className="reader-image-picker" role="group" aria-label={t('Choose a product screenshot')}>{screens.map((item, index) => <button key={item.src} onClick={() => setImage(index)} aria-pressed={image === index}>{item.label ? t(item.label) : `${t('Screen')} ${index + 1}`}</button>)}</div>
        <figure className="reader-screen"><a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={t('Open full image')}><Image src={displayImage(screen.src)} alt={t(screen.alt)} width={screen.width} height={screen.height} sizes="(max-width: 700px) 85vw, 1000px" /></a><figcaption>{t(screen.caption)}</figcaption></figure>
        {project.screenshotCredit && <a className="reader-credit" href={project.screenshotCredit.href} target="_blank" rel="noopener noreferrer">{t(project.screenshotCredit.label)} <UniverseArrow /></a>}
      </CaseChapter>)}
      {tab === 'mobile' && project.mobileScreenshots && <MobileGallery id={`${prefix}-mobile`} screens={project.mobileScreenshots} description={project.mobileDescription} highlights={project.mobileHighlights} />}
      {tab === 'recovery' && <WordweaveRecovery />}
      {tab === 'workflow' && (project.slug === 'wordweave' ? <WordweavePublishing /> : <CaseChapter id={`${prefix}-workflow`} title={t('Workflow')}><div className="reader-workflow"><Diagram project={project} compact /></div></CaseChapter>)}
      {tab === 'engineering' && (<CaseChapter id={`${prefix}-engineering`} title={t(project.caseHeadings?.approach ?? 'Behind the interface')}>
        <CaseNotes label={t('Engineering notes')} notes={project.decisions.map(item => ({ label: t(item.title), title: t(item.title), body: <p>{t(item.text)}</p> }))} />
      </CaseChapter>)}
      {tab === 'testing' && <CaseChapter id={`${prefix}-testing`} title={t('Publishing, testing and accessibility')}>
        <CaseNotes label={t('Testing & reliability')} notes={wordweaveNotes.map(note => ({
          label: t(note.label), title: t(note.title), body: <p>{t(note.text)}</p>,
        }))} />
      </CaseChapter>}
      {tab === 'delivery' && <CaseChapter id={`${prefix}-delivery`} title={t(project.caseHeadings?.delivery ?? 'Current status')}><div className="reader-outcome"><p>{t(project.delivery!)}</p>{project.lesson && <><h3>{t('What I learned')}</h3><p>{t(project.lesson)}</p></>}</div></CaseChapter>}
    </div>
    <ProjectContactLinks />
  </section>;
}
