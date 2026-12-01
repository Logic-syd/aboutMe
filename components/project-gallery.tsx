'use client';

import Image from 'next/image';
import { displayImage } from '@/lib/image-assets';
import { useState } from 'react';
import type { Project, ProjectScreenshot } from '@/lib/projects';
import { CaseChapter } from '@/components/case-chapter';

export function ProjectGallery({ project, prefix = '' }: { project: Project; prefix?: string }) {
  const [selected, setSelected] = useState(0);
  if (!project.screenshots?.length) return null;
  if (project.screenshotLayout === 'portrait-grid') return <PortraitGallery id={`${prefix}product-screens`} screens={project.screenshots} />;
  const active = Math.min(selected, project.screenshots.length - 1);
  const screen = project.screenshots[active];
  return <>
  <CaseChapter id={`${prefix}product-screens`} title={project.mobileScreenshots?.length ? 'Desktop screenshots' : 'Product screenshots'} description="Open an image to view it at full size." layout="media">
    <div className={`case-gallery ${screen.width > screen.height ? 'is-landscape' : ''} ${project.mobileScreenshots?.length ? 'has-mobile-showcase' : ''}`}>
      {project.screenshots.length > 1 && <div className="case-media-tabs" role="group" aria-label="Choose a product screenshot">{project.screenshots.map((item, index) => <button key={item.src} type="button" aria-pressed={active === index} onClick={() => setSelected(index)}>{item.label ?? `Screen ${String(index + 1).padStart(2, '0')}`}</button>)}</div>}
      <figure className="case-gallery-view">
        <a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full screenshot: ${screen.caption}`}><Image src={displayImage(screen.src)} alt={screen.alt} width={screen.width} height={screen.height} sizes={screen.width > screen.height ? 'auto, (max-width: 800px) 90vw, 1200px' : 'auto, (max-width: 800px) 90vw, 850px'} /><span className="case-image-action">Open full image</span></a>
        <figcaption>{screen.caption}</figcaption>
      </figure>
      {project.screenshotCredit && <a className="case-media-credit" href={project.screenshotCredit.href} target="_blank" rel="noopener noreferrer">{project.screenshotCredit.label} ↗</a>}
    </div>
  </CaseChapter>
  {!!project.mobileScreenshots?.length && <MobileGallery id={`${prefix}mobile-screens`} screens={project.mobileScreenshots} description={project.mobileDescription} highlights={project.mobileHighlights} />}
  </>;
}

export function PortraitGallery({ screens, id = 'product-screens' }: { screens: ProjectScreenshot[]; id?: string }) {
  return <CaseChapter id={id} title="The game on mobile" description="A portrait game made for phones. Choose a traveler, find your direction and make it to the train." layout="media">
    <div className="case-portrait-grid">
      {screens.map((screen, index) => <figure key={screen.src}>
        <a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full screenshot: ${screen.caption}`}><Image src={displayImage(screen.src)} alt={screen.alt} width={screen.width} height={screen.height} sizes="auto, (max-width: 800px) 350px, 320px" /></a>
        <figcaption><h3><span>{String(index + 1).padStart(2, '0')}</span>{screen.label}</h3><p>{screen.caption}</p><a href={screen.src} target="_blank" rel="noopener noreferrer">Open full image</a></figcaption>
      </figure>)}
    </div>
  </CaseChapter>;
}

export function MobileGallery({ screens, description, highlights, id = 'mobile-screens' }: { screens: ProjectScreenshot[]; description?: string; highlights?: string[]; id?: string }) {
  const [selected, setSelected] = useState(0);
  const active = Math.min(selected, screens.length - 1);
  const screen = screens[active];
  return <CaseChapter id={id} title="Mobile interface" layout="media">
    <div className="case-mobile-layout">
      <div className="case-mobile-copy"><p>{description ?? 'A separate look at the mobile interface, shown as complete browser screenshots.'}</p>{!!highlights?.length && <ul>{highlights.map(item => <li key={item}>{item}</li>)}</ul>}</div>
      <div className="case-mobile-gallery">
        <div className="case-media-tabs" role="group" aria-label="Choose a mobile screenshot">{screens.map((item, index) => <button key={item.src} type="button" aria-pressed={active === index} onClick={() => setSelected(index)}>{item.label ?? `Screen ${String(index + 1).padStart(2, '0')}`}</button>)}</div>
        <figure className="case-mobile-screen"><a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full mobile screenshot: ${screen.caption}`}><Image src={displayImage(screen.src)} alt={screen.alt} width={screen.width} height={screen.height} sizes="auto, (max-width: 800px) 280px, 220px" /></a><figcaption><span>{screen.caption}</span><a href={screen.src} target="_blank" rel="noopener noreferrer">Open full image</a></figcaption></figure>
      </div>
    </div>
  </CaseChapter>;
}
