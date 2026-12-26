'use client';

import { projectPath } from '@/lib/project-address';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { displaySerif } from '@/lib/display-font';
import { projects } from '@/lib/projects';
import { coreTechnologies } from '@/lib/profile';
import { heroPhoto } from '@/lib/about';
import { displayImage } from '@/lib/image-assets';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import styles from './pixel-town.module.css';

type PlaceId = 'studio' | 'cafe' | 'cabin' | 'bottles' | 'station' | 'post';
// Doorsteps on the 500 × 310 illustrated map, ordered by row in the sprite sheet.
const places: { id: PlaceId; name: string; tab: string; x: number; y: number; title: string; description: string; slugs: string[]; action: string }[] = [
  { id: 'studio', name: 'All projects', tab: 'Projects', x: 98, y: 119, title: 'A little town of personal projects.', description: 'Each building is a personal project. Pick a place, try a game or explore something I’ve built.', slugs: [], action: 'Projects' },
  { id: 'cafe', name: 'Coffee corner', tab: 'Coffee', x: 240, y: 116, title: 'Coffee & craft beer map.', description: 'A map for discovering coffee and craft beer, built around a collection of more than 500 curated places.', slugs: ['discovery-map'], action: 'View project' },
  { id: 'cabin', name: 'Mountain hut', tab: 'Chess', x: 376, y: 118, title: 'Mountain Chess.', description: 'A chess companion for hiking breaks, with a computer opponent, saved games and offline play after the first online setup.', slugs: ['mountain-chess'], action: 'Play chess' },
  { id: 'station', name: 'The station', tab: 'Train', x: 98, y: 243, title: 'Catch That Train!', description: 'A game about rushing for a train in China. Choose a traveller, find your way through the station and balance time, energy and unexpected interruptions.', slugs: ['catch-that-train'], action: 'Play the game' },
  { id: 'bottles', name: 'Bottle shop', tab: 'Pfand', x: 240, y: 245, title: 'Pfand Pause.', description: 'A bottle-return puzzle inspired by life in Germany. Sort bottles through twenty untimed rounds, then try glass sorting and a packaging quiz.', slugs: ['pfand-pause'], action: 'Play the game' },
  { id: 'post', name: 'Weavie', tab: 'Weavie', x: 376, y: 241, title: 'Weavie.', description: 'An AI-assisted language-learning app I started for myself, with contextual vocabulary, listening and speaking practice in English and German.', slugs: ['wordweave'], action: 'Try Weavie' },
];

const mapX = (value: number) => `${100 * value / 500}%`;
const mapY = (value: number) => `${100 * value / 310}%`;

function PreviewArrow() {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 18 18 6M6 6h12v12" /></svg>;
}

function townDestination(place: typeof places[number]) {
  if (place.id === 'studio') return '/projects';
  const slug = place.slugs[0];
  const project = projects.find(item => item.slug === slug);
  return project?.links?.find(link => link.label !== 'Source Code')?.href ?? projectPath(slug);
}
export function PixelTown({ townOnly = false, embedded = false, activeProject, onProjectSelect, onConnections }: { townOnly?: boolean; embedded?: boolean; activeProject?: string | null; onProjectSelect?: (slug: string | null) => void; onConnections?: () => void }) {
  const { t } = usePortfolioLanguage();
  const [selected, setSelected] = useState<PlaceId>('studio');
  const [motion, setMotion] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [walking, setWalking] = useState(false);
  const [origin, setOrigin] = useState(places[0]);
  const [inView, setInView] = useState(false);
  const selectedPlace = places.find(item => item.id === selected)!;
  const projectPlace = places.find(item => activeProject && item.slugs.includes(activeProject));
  const place = previewOpen || walking ? selectedPlace : projectPlace ?? selectedPlace;
  const highlightedPlace = previewOpen || walking ? selectedPlace.id : projectPlace?.id;
  const destination = townDestination(place);
  const externalDestination = destination.startsWith('https:');
  const project = projects.find(item => item.slug === place.slugs[0]);
  const [previewAsSheet, setPreviewAsSheet] = useState(false);
  const [activation, setActivation] = useState(0);
  const previewId = useId();
  const preview = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const townFrame = useRef<HTMLDivElement>(null);
  const motionButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const frame = townFrame.current;
    if (!frame) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);
  const previewProject = useRef<string | null>(null);
  const walkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishWalk = useCallback(() => {
    if (walkTimer.current === null) return;
    clearTimeout(walkTimer.current);
    walkTimer.current = null;
    setWalking(false);
    setPreviewOpen(true);
  }, []);
  const closePreview = useCallback((restoreFocus = true) => {
    if (walkTimer.current !== null) clearTimeout(walkTimer.current);
    walkTimer.current = null;
    setWalking(false);
    sheet.current?.close();
    setPreviewOpen(false);
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  }, []);
  const choosePlace = (id: PlaceId, button: HTMLButtonElement) => {
    closePreview(false);
    trigger.current = button;
    setOrigin(place);
    setSelected(id);
    const destination = places.find(item => item.id === id)!;
    previewProject.current = destination.slugs.length === 1 ? destination.slugs[0] : null;
    onProjectSelect?.(previewProject.current);
    setPreviewAsSheet(window.matchMedia('(max-width: 800px)').matches);
    setActivation(value => value + 1);
    if (motion && id !== place.id && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWalking(true);
      walkTimer.current = setTimeout(finishWalk, 1000);
    } else setPreviewOpen(true);
  };
  useEffect(() => () => { if (walkTimer.current !== null) clearTimeout(walkTimer.current); }, []);
  useEffect(() => {
    if (!walking) return;
    const cancel = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); closePreview(); } };
    document.addEventListener('keydown', cancel);
    return () => document.removeEventListener('keydown', cancel);
  }, [walking, closePreview]);
  useLayoutEffect(() => {
    // A selection made outside the town must not repurpose a preview anchored
    // to a different building. Projects without a building stay unhighlighted.
    if (onProjectSelect && previewOpen && (activeProject ?? null) !== previewProject.current) closePreview(false);
  }, [activeProject, previewOpen, onProjectSelect, closePreview]);
  useLayoutEffect(() => {
    if (!previewOpen) return;
    const compactViewport = window.matchMedia('(max-width: 800px)');
    const updateMode = () => setPreviewAsSheet(compactViewport.matches);
    compactViewport.addEventListener('change', updateMode);
    return () => compactViewport.removeEventListener('change', updateMode);
  }, [previewOpen]);
  useLayoutEffect(() => {
    if (!previewOpen || !preview.current || !trigger.current) return;
    const card = preview.current;
    const dialog = sheet.current;
    const previousOverflow = document.body.style.overflow;
    if (previewAsSheet && dialog) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    }
    const position = () => {
      if (!trigger.current) return;
      const anchor = trigger.current.getBoundingClientRect();
      const bounds = townFrame.current?.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportLeft = viewport?.offsetLeft ?? 0, viewportTop = viewport?.offsetTop ?? 0;
      const viewportWidth = viewport?.width ?? window.innerWidth, viewportHeight = viewport?.height ?? window.innerHeight;
      if (previewAsSheet && dialog) {
        const width = Math.min(520, viewportWidth);
        dialog.style.width = `${width}px`;
        card.style.maxHeight = `${Math.max(0, viewportHeight - 12)}px`;
        dialog.style.left = `${viewportLeft + (viewportWidth - width) / 2}px`;
        dialog.style.top = `${viewportTop + viewportHeight - card.offsetHeight}px`;
        card.style.visibility = 'visible';
        return;
      }
      // Both buildings and the bottom tabs belong to this frame. Limit the
      // preview to the visible town, so it cannot cover the next chapter.
      const minX = Math.max(viewportLeft + 12, (bounds?.left ?? viewportLeft) + 12);
      const minY = Math.max(viewportTop + 12, (bounds?.top ?? viewportTop) + 12);
      const right = Math.min(viewportLeft + viewportWidth - 12, (bounds?.right ?? viewportLeft + viewportWidth) - 12);
      const bottom = Math.min(viewportTop + viewportHeight - 12, (bounds?.bottom ?? viewportTop + viewportHeight) - 12);
      if (anchor.bottom < viewportTop || anchor.top > viewportTop + viewportHeight) {
        closePreview(false);
        return;
      }
      // A partially visible town can be too small for a useful anchored card.
      // The same accessible sheet is a readable fallback, without clipping it.
      if (right - minX < 240 || bottom - minY < 220) {
        setPreviewAsSheet(true);
        return;
      }
      card.style.maxWidth = `${right - minX}px`;
      card.style.maxHeight = `${bottom - minY}px`;
      const width = card.offsetWidth, height = card.offsetHeight;
      const maxX = Math.max(minX, right - width);
      const maxY = Math.max(minY, bottom - height);
      const isMapTrigger = trigger.current.dataset.mapBuilding === 'true';
      let x = anchor.left + anchor.width / 2 - width / 2;
      let y = anchor.top - height - 12;
      if (isMapTrigger) {
        // Prefer the inner side of the town, so the selected building stays visible.
        const leftHalf = bounds ? anchor.left + anchor.width / 2 < bounds.left + bounds.width / 2 : anchor.left < viewportWidth / 2;
        x = leftHalf ? anchor.right + 14 : anchor.left - width - 14;
        y = anchor.top + anchor.height / 2 - height / 2;
      }
      x = Math.max(minX, Math.min(maxX, x));
      const controls = motionButton.current?.getBoundingClientRect();
      if (controls && x + width > controls.left && controls.bottom + 5 <= maxY) {
        y = Math.max(y, controls.bottom + 5);
      }
      card.style.left = `${x}px`;
      card.style.top = `${Math.max(minY, Math.min(maxY, y))}px`;
      card.style.visibility = 'visible';
    };
    position();
    card.focus({ preventScroll: true });
    const resize = new ResizeObserver(position);
    resize.observe(card);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    window.visualViewport?.addEventListener('resize', position);
    window.visualViewport?.addEventListener('scroll', position);
    const outside = (event: PointerEvent) => {
      const target = event.target;
      if (previewAsSheet) return;
      if (target instanceof Element && !card.contains(target) && !target.closest('[data-town-trigger]')) closePreview(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closePreview(); }
      if (event.key !== 'Tab' || !card.contains(document.activeElement)) return;
      const stops = Array.from(card.querySelectorAll<HTMLElement>('button, a[href]'));
      if (previewAsSheet) {
        if (event.shiftKey && (document.activeElement === card || document.activeElement === stops[0])) {
          event.preventDefault(); stops.at(-1)?.focus();
        } else if (!event.shiftKey && document.activeElement === stops.at(-1)) {
          event.preventDefault(); stops[0]?.focus();
        }
        return;
      }
      if (event.shiftKey && (document.activeElement === card || document.activeElement === stops[0])) {
        event.preventDefault(); closePreview();
      } else if (!event.shiftKey && document.activeElement === stops.at(-1)) {
        event.preventDefault();
        const locations = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-town-trigger]'));
        const next = locations[locations.indexOf(trigger.current!) + 1] ?? trigger.current;
        closePreview(false);
        next?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      if (dialog) {
        dialog.close();
        document.body.style.overflow = previousOverflow;
      }
      resize.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      window.visualViewport?.removeEventListener('resize', position);
      window.visualViewport?.removeEventListener('scroll', position);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [previewOpen, previewAsSheet, selected, activation, closePreview]);
  const previewContent = <div ref={preview} id={previewId} data-town-preview role={previewAsSheet ? undefined : 'region'} aria-labelledby={`${previewId}-title`} tabIndex={-1} className={`${styles.preview} ${place.id === 'studio' ? styles.commercialPreview : ''}`}>
    <div className={styles.previewBar}><p>{t(place.name)}</p><button type="button" className={styles.previewClose} onClick={() => closePreview()} aria-label={t('Close preview')}>×</button></div>
    <h2 className={displaySerif.variable} id={`${previewId}-title`}>{t(place.title)}</h2>
    <p className={styles.previewDescription}>{t(place.description)}</p>
    {place.id === 'studio' && <p className={styles.previewDescription}>{t('For the stories behind all my projects, visit Projects.')}</p>}
    {project?.inDevelopment && <p className={styles.previewStatus}>{t(project.status ?? '')}</p>}
    <div className={styles.previewLinks}>
      <Link className={styles.previewPrimary} href={destination} target={externalDestination ? '_blank' : undefined} rel={externalDestination ? 'noopener noreferrer' : undefined} onClick={() => closePreview(externalDestination)}>{t(place.action)}<PreviewArrow /></Link>
      {onConnections && place.slugs.length === 1 && <button className={styles.connectionsLink} onClick={() => { closePreview(false); onConnections(); }}>{t('See connections')}</button>}
    </div>
  </div>;
  return <section className={`${styles.townSection} ${townOnly ? styles.standalone : ''} ${embedded ? styles.embedded : ''}`} aria-labelledby={embedded ? undefined : townOnly ? 'town-map-title' : 'town-title'} aria-label={embedded ? t('Interactive pixel town') : undefined}>
    {!townOnly && <><div className={styles.intro}>
      <div className={styles.identityText}>
        <h1 id="town-title">Yidan Shao</h1>
        <p className={styles.role}>Senior Frontend Engineer</p>
      </div>
      <p className={styles.kicker}>Based in Munich, Germany. Open to relocate.</p>
      <div className={styles.actions}><a className={styles.primaryAction} href="#work">View projects</a><a className={styles.emailLink} href="mailto:yidanshao622@gmail.com">Email me</a></div>
    </div>
    <div className={styles.portraitColumn}>
      <div className={styles.portraitFrame} data-hero-portrait>
        <Image className={styles.portrait} src={displayImage(heroPhoto.src)} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} sizes="(max-width: 360px) 500px, (max-width: 600px) 544px, (max-width: 800px) 416px, (max-height: 650px) 461px, 544px" preload style={heroPhoto.previewCrop ? { width: `${heroPhoto.width / heroPhoto.previewCrop.width * 100}%`, height: `${heroPhoto.height / heroPhoto.previewCrop.height * 100}%`, left: `${-heroPhoto.previewCrop.x / heroPhoto.previewCrop.width * 100}%`, top: `${-heroPhoto.previewCrop.y / heroPhoto.previewCrop.height * 100}%` } : undefined} />
      </div>
      <div className={styles.summary}>
        <p className={styles.bio}>I have over seven years of frontend experience, including large-scale, high-traffic systems. My personal projects now focus on full-stack development and AI applications.</p>
        <ul className={styles.skills} aria-label="Core technologies">{coreTechnologies.map(skill => <li key={skill}>{skill}</li>)}</ul>
        <a className={styles.skillsLink} href="#skills">All skills</a>
      </div>
    </div>
    </>}
    <div ref={townFrame} className={styles.gameWindow} data-town-frame>
      <div className={styles.windowBar}><span>{t('Explore my town')}</span><button ref={motionButton} type="button" onClick={() => { if (motion) finishWalk(); setMotion(value => !value); }} aria-pressed={!motion} aria-label={t(motion ? 'Pause motion' : 'Resume motion')} title={t(motion ? 'Pause motion' : 'Resume motion')}><svg aria-hidden="true" viewBox="0 0 16 16">{motion ? <path d="M4 3h3v10H4zM10 3h3v10h-3z" /> : <path d="m5 3 8 5-8 5z" />}</svg>{!embedded && t(motion ? 'Pause' : 'Resume')}</button></div>
      <div className={`${styles.map} ${motion && inView ? '' : styles.paused}`} aria-describedby={`${previewId}-hint`}>
        <div className={styles.train} aria-hidden="true" />
        {places.map(item => <button key={item.id} type="button" className={styles.building}
          style={{ left: mapX(item.x), top: mapY(item.y) }}
          onClick={event => choosePlace(item.id, event.currentTarget)}
          aria-label={`${t('Explore')} ${t(item.name)}`} aria-pressed={highlightedPlace === item.id}
          aria-expanded={previewOpen && place.id === item.id} aria-controls={previewId}
          data-town-trigger data-map-building="true" data-place={item.id}>
          <span className={styles.facade} aria-hidden="true" />
          <span className={styles.buildingLabel}>{t(item.name)}</span>
        </button>)}
        <div key={activation} className={`${styles.avatar} ${walking ? styles.walking : ''}`} data-town-avatar data-walking={walking}
          style={{
            left: mapX(place.x + 14),
            '--from-x': mapX(origin.x + 14), '--from-y': mapY(origin.y + 3),
            '--to-y': mapY(place.y + 3),
            // Cross between buildings via the lane nearest the midpoint.
            '--lane': mapX((origin.x + place.x) / 2 < 240 ? 169 : 306),
          } as CSSProperties} data-crossing={Math.abs(place.y - origin.y) > 60} aria-hidden="true">
          {!activation && <span className={styles.avatarBubble}>{t('Hi!')}</span>}
        </div>
        <span id={`${previewId}-hint`} className={styles.mapBadge}>{t('Choose a building to explore')}</span>
      </div>
      <div className={styles.locationNav} role="group" aria-label={t('Choose a place')}>
        {places.map(item => <button key={item.id} type="button" aria-pressed={highlightedPlace === item.id}
          aria-expanded={previewOpen && place.id === item.id} aria-controls={previewId}
          data-active={highlightedPlace === item.id} data-place={item.id} data-town-trigger
          onClick={event => choosePlace(item.id, event.currentTarget)}>
          <span className={styles.miniature} aria-hidden="true" />{t(item.tab)}
        </button>)}
      </div>
    </div>
    {previewOpen && createPortal(previewAsSheet ? <dialog ref={sheet} className={styles.previewSheet} aria-labelledby={`${previewId}-title`} onCancel={event => { event.preventDefault(); closePreview(); }} onPointerDown={event => {
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.target === event.currentTarget && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) {
        event.preventDefault(); closePreview();
      }
    }}>{previewContent}</dialog> : previewContent, document.body)}
  </section>;
}
