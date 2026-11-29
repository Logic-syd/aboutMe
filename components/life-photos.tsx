'use client';

import { useEffect, useRef, useState } from 'react';
import { PhotoViewer } from '@/components/photo-viewer';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { museumPhotos, outdoorPhotos } from '@/lib/about';

const photos = [...museumPhotos, outdoorPhotos[0], outdoorPhotos[1], outdoorPhotos[3]];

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
    const first = element?.firstElementChild;
    if (!element || !first) return;
    const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap);
    element.scrollBy({ left: direction * step, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  return <section id="life-outside-work" className="life-outside-work" aria-labelledby="life-outside-work-title">
    <div className="life-photo-heading">
      <div><h3 id="life-outside-work-title">{t('Outside work')}</h3><p>{t('Museum visits and time outdoors.')}</p></div>
      <div className="life-photo-controls">
        <button type="button" aria-label={t('Previous photos')} aria-controls="life-photo-track" disabled={edges.start} onClick={() => move(-1)}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m14 6-6 6 6 6" /></svg></button>
        <button type="button" aria-label={t('Next photos')} aria-controls="life-photo-track" disabled={edges.end} onClick={() => move(1)}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m10 6 6 6-6 6" /></svg></button>
      </div>
    </div>
    <div ref={track} id="life-photo-track" className="life-photo-track" data-life-photo-track role="region" aria-label={t('Outside work photos')} tabIndex={0} onKeyDown={event => {
      if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
      {photos.map(photo => <PhotoViewer key={photo.src} photo={photo} className="life-interest-photo" sizes="(max-width: 800px) min(72vw, 280px), clamp(180px, calc(75svh - 270px), 320px)" />)}
    </div>
  </section>;
}
