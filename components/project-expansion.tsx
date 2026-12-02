'use client';

import dynamic from 'next/dynamic';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { Project } from '@/lib/projects';

const ProjectReader = dynamic(() => import('./project-reader').then(module => module.ProjectReader));

export type ReaderReveal = { focus: boolean; animate: boolean };

export function ProjectExpansion({ project, expanded, collapseTo, reveal, onClose, onCollapsed }: {
  project: Project; expanded: boolean; collapseTo: string; reveal: ReaderReveal; onClose: () => void; onCollapsed: () => void;
}) {
  const shell = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const readerReady = useCallback(() => setReady(true), []);

  useLayoutEffect(() => {
    const element = shell.current;
    const inner = content.current;
    if (!ready || !element || !inner) return;
    const reader = document.getElementById(`reader-${project.slug}`);
    if (!reader) return;
    const card = document.getElementById(`open-${collapseTo}`) ?? document.getElementById(`open-${project.slug}`);
    const chapter = window.location.hash.startsWith(`#reader-${project.slug}-`) ? document.getElementById(window.location.hash.slice(1)) : null;
    const target = chapter ?? reader;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const startHeight = element.getBoundingClientRect().height;
    const startScroll = window.scrollY;
    const destination = expanded ? target : card;
    const destinationTop = destination ? Math.max(0, destination.getBoundingClientRect().top + startScroll - 50) : startScroll;
    let frame = 0;
    let autoScroll = true;
    const stopScroll = () => { autoScroll = false; };
    const finish = () => {
      element.style.height = expanded ? 'auto' : '0px';
      inner.style.opacity = '';
      inner.style.transform = '';
      element.dataset.state = expanded ? 'open' : 'closed';
      if (expanded && reveal.focus && autoScroll) target.focus({ preventScroll: true });
      if (!expanded) onCollapsed();
    };
    const skipMotion = () => {
      cancelAnimationFrame(frame);
      if (autoScroll) window.scrollTo({ top: destinationTop, behavior: 'instant' });
      finish();
    };
    if (motion.matches || (expanded && !reveal.animate)) {
      element.style.height = expanded ? 'auto' : '0px';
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
  }, [collapseTo, expanded, onCollapsed, project.slug, ready, reveal]);

  return <div ref={shell} className="project-expansion" data-state="loading" aria-busy={!ready} inert={!expanded}>
    <div ref={content} className="project-expansion-content"><ProjectReader project={project} onClose={onClose} onReady={readerReady} /></div>
  </div>;
}
