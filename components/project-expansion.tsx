'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import type { ChapterNavigation } from './reader-navigation';
import type { Project } from '@/lib/projects';

const ProjectReader = dynamic(() => import('./project-reader').then(module => module.ProjectReader));

export type ReaderReveal = { focus: boolean; animate: boolean; belowOrbit: boolean };

// A card can move when the constellation summary changes height, or the grid
// reflows. Save its viewport offset, not its absolute position in the document.
export type ReaderOrigin = { card: string; top: number } | { scrollY: number; source: 'planet' | 'summary' };

export function originScroll(origin: ReaderOrigin, collapsing?: HTMLElement) {
  if ('scrollY' in origin) return origin.scrollY;
  const card = document.getElementById(origin.card);
  if (!card) return window.scrollY;
  // When switching to a later card, that card moves up with the folding case.
  const removed = collapsing && (collapsing.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING)
    ? collapsing.getBoundingClientRect().height : 0;
  return window.scrollY + card.getBoundingClientRect().top - removed - origin.top;
}

export function ProjectExpansion({ project, expanded, collapseTo, reveal, onClose, onCollapsed, chapterId, onChapterChange }: ChapterNavigation & {
  project: Project; expanded: boolean; collapseTo?: ReaderOrigin; reveal: ReaderReveal; onClose: () => void; onCollapsed: (autoScroll: boolean) => void;
}) {
  const shell = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const readerReady = useCallback(() => setReady(true), []);
  const finishClosing = useEffectEvent(onCollapsed);

  useLayoutEffect(() => {
    const element = shell.current;
    const inner = content.current;
    if (!ready) {
      if (!expanded) finishClosing(true);
      return;
    }
    if (!element || !inner) return;
    const reader = document.getElementById(`reader-${project.slug}`);
    if (!reader) return;
    const fragment = window.location.hash.startsWith(`#${reader.id}-`) ? document.getElementById(window.location.hash.slice(1)) : null;
    const chapter = fragment?.matches('[data-case-screen]') ? fragment : null;
    const activeTab = chapter?.closest('[role="tabpanel"]') && reader.querySelector<HTMLElement>('.reader-tabs [aria-selected=true]');
    const target = activeTab ?? chapter ?? reader;
    if (chapter && !activeTab) chapter.setAttribute('tabindex', '-1');
    // Keep the project title in view when the entire selected tab fits.
    const inset = 50;
    const anchor = activeTab && reader.offsetHeight + inset <= window.innerHeight ? reader : target;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const startHeight = element.getBoundingClientRect().height;
    const startScroll = window.scrollY;
    const returnTarget = collapseTo ?? (reveal.belowOrbit ? undefined : { card: `open-${project.slug}`, top: 50 });
    const destinationTop = expanded
      ? Math.max(0, anchor.getBoundingClientRect().top + startScroll - inset)
      : returnTarget ? originScroll(returnTarget, element) : startScroll;
    let frame = 0;
    let autoScroll = expanded || !!returnTarget;
    const stopScroll = () => { autoScroll = false; };
    const finish = () => {
      element.style.height = expanded ? 'auto' : '0px';
      inner.style.opacity = '';
      inner.style.transform = '';
      element.dataset.state = expanded ? 'open' : 'closed';
      if (expanded && reveal.focus && autoScroll) target.focus({ preventScroll: true });
      if (!expanded) finishClosing(autoScroll);
    };
    const skipMotion = () => {
      cancelAnimationFrame(frame);
      if (autoScroll) window.scrollTo({ top: destinationTop, behavior: 'instant' });
      finish();
    };
    if (motion.matches || (expanded && !reveal.animate)) {
      element.style.height = expanded ? 'auto' : '0px';
      const hash = window.location.hash;
      if (expanded && !reveal.animate && (hash === '#top' || hash === '#contact')) {
        finish();
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
        return;
      }
      skipMotion();
      return;
    }

    element.dataset.state = expanded ? 'opening' : 'closing';
    const duration = expanded ? 520 : 440;
    let started: number | null = null;
    // Keep height and viewport movement on the same curve, including when a
    // long case is closed from its ending. Native scroll anchoring is disabled
    // on the grid so it cannot fight this short, deliberate transition.
    const step = (now: number) => {
      started ??= now;
      const progress = Math.min(1, Math.max(0, (now - started) / duration));
      const eased = 1 - (1 - progress) ** 3;
      const endHeight = expanded ? inner.getBoundingClientRect().height : 0;
      element.style.height = `${startHeight + (endHeight - startHeight) * eased}px`;
      inner.style.opacity = String(expanded ? Math.min(1, progress * 2.5) : 1 - progress);
      inner.style.transform = `translateY(${-12 * (expanded ? 1 - eased : eased)}px)`;
      if (autoScroll) window.scrollTo({ top: startScroll + (destinationTop - startScroll) * eased, behavior: 'instant' });
      if (progress < 1) frame = requestAnimationFrame(step);
      else finish();
    };
    window.addEventListener('wheel', stopScroll, { passive: true });
    window.addEventListener('touchstart', stopScroll, { passive: true });
    window.addEventListener('keydown', stopScroll);
    motion.addEventListener('change', skipMotion);
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('wheel', stopScroll);
      window.removeEventListener('touchstart', stopScroll);
      window.removeEventListener('keydown', stopScroll);
      motion.removeEventListener('change', skipMotion);
    };
  }, [collapseTo, expanded, project.slug, ready, reveal]);

  return <div ref={shell} className="project-expansion" data-direct={!reveal.animate || undefined} data-state="loading" aria-busy={reveal.animate && !ready} inert={!expanded}>
    <div ref={content} className="project-expansion-content">
      <ProjectReader project={project} onClose={onClose} onReady={readerReady} chapterId={chapterId} onChapterChange={onChapterChange} />
    </div>
  </div>;
}
