'use client';

import { useEffect, useRef, useState } from 'react';
import { PhotoViewer } from '@/components/photo-viewer';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { aiCommunityPhoto, catPhoto, laptopPhoto, museumPhotos, outdoorPhotos, travelPhotos } from '@/lib/about';

const photos = [laptopPhoto, travelPhotos[1], aiCommunityPhoto, outdoorPhotos[1], outdoorPhotos[3], ...museumPhotos, travelPhotos[0], outdoorPhotos[0], catPhoto];

export function LifePhotos() {
  const { t } = usePortfolioLanguage();
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    function updateEdges() {
      if (!element) return;
      const start = element.scrollLeft <= 1;
      const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    }
    const observer = new ResizeObserver(updateEdges);
    observer.observe(element);
    element.addEventListener('scroll', updateEdges, { passive: true });
    updateEdges();
    return () => { observer.disconnect(); element.removeEventListener('scroll', updateEdges); };
  }, []);

  function move(direction: number) {
    const element = track.current;
    if (!element) return;
    const current = element.scrollLeft;
    const maximum = element.scrollWidth - element.clientWidth;
    const left = element.getBoundingClientRect().left + parseFloat(getComputedStyle(element).paddingLeft);
    const stops = [0, ...Array.from(element.children, photo => Math.max(0, Math.min(maximum, photo.getBoundingClientRect().left - left + current))), maximum];
    const ordered = [...new Set(stops)].sort((a, b) => a - b);
    const target = direction > 0 ? ordered.find(position => position > current + 2) ?? maximum : ordered.findLast(position => position < current - 2) ?? 0;
    element.scrollTo({ left: target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  return <section id="life-outside-work" className="life-outside-work" aria-labelledby="life-outside-work-title">
    <div className="life-photo-heading">
      <div><h3 id="life-outside-work-title">{t('Life')}</h3><p>{t('Coding, bookshops, AI meetups, time outdoors, art — and my cat.')}</p></div>
      <div className="life-photo-controls">
        <button type="button" aria-label={t('Previous photos')} aria-controls="life-photo-track" disabled={edges.start} onClick={() => move(-1)}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m14 6-6 6 6 6" /></svg></button>
        <button type="button" aria-label={t('Next photos')} aria-controls="life-photo-track" disabled={edges.end} onClick={() => move(1)}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m10 6 6 6-6 6" /></svg></button>
      </div>
    </div>
    <div ref={track} id="life-photo-track" className="life-photo-track" data-life-photo-track role="region" aria-label={t('Life photos')} tabIndex={0} onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
      {photos.map(photo => <PhotoViewer key={photo.src} photo={photo} sequence={photos} className={`life-interest-photo${photo === catPhoto ? ' life-cat-photo' : photo === aiCommunityPhoto ? ' life-ai-photo' : ''}`} sizes="(max-width: 800px) min(72vw, 280px), clamp(176px, calc(75svh - 307.5px), 320px)" />)}
    </div>
  </section>;
}
