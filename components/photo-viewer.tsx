'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { GalleryImage, PersonalPhoto } from '@/lib/about';
import { displayImage } from '@/lib/image-assets';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import styles from './photo-viewer.module.css';

type GalleryViewerProps = {
  photo: GalleryImage;
  sequence?: readonly GalleryImage[];
  className: string;
  children: ReactNode;
};

// Start at the actual preview window, then reveal both sides of the original wide shot.
function openingCrop(photo: GalleryImage): CSSProperties | undefined {
  const crop = photo.previewCrop;
  if (!crop || photo.width <= photo.height) return;
  return {
    '--crop-left': `${100 * crop.x / photo.width}%`,
    '--crop-right': `${100 * (photo.width - crop.width - crop.x) / photo.width}%`,
  } as CSSProperties;
}

export function GalleryViewer({ photo, sequence, className, children }: GalleryViewerProps) {
  const { t } = usePortfolioLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<GalleryImage | null>(null);
  const touch = useRef<{ clientX: number; clientY: number } | null>(null);
  const previousOverflow = useRef<string | null>(null);
  // Claim only horizontal swipes. Otherwise Chrome can treat the next tap
  // as a request to stop inertial scrolling and drop the close button click.
  const bindSwipe = useCallback((stage: HTMLDivElement | null) => {
    if (!stage) return;
    function move(event: TouchEvent) {
      if (!touch.current || event.touches.length !== 1 || !event.cancelable) return;
      const { clientX, clientY } = event.touches[0];
      const dx = Math.abs(clientX - touch.current.clientX);
      const dy = Math.abs(clientY - touch.current.clientY);
      if (dx > Math.max(8, dy * 1.5)) event.preventDefault();
    }
    stage.addEventListener('touchmove', move, { passive: false });
    return () => stage.removeEventListener('touchmove', move);
  }, []);
  const restoreScroll = useCallback(() => {
    if (previousOverflow.current === null) return;
    document.body.style.overflow = previousOverflow.current;
    previousOverflow.current = null;
  }, []);
  useEffect(() => restoreScroll, [restoreScroll]);

  function openPhoto() {
    if (!dialog.current || dialog.current.open) return;
    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current.showModal();
    setCurrent(photo);
  }

  function step(direction: number) {
    if (!sequence?.length) return;
    setCurrent(item => {
      if (!item) return null;
      const index = sequence.findIndex(entry => entry.src === item.src);
      return sequence[(index + direction + sequence.length) % sequence.length];
    });
  }

  const crop = photo.previewCrop;
  const title = t((current ?? photo).caption);
  return <>
    <button type="button" className={className} aria-label={`${t(photo.collection ? 'View painting' : 'Open photo')}: ${t(photo.caption)}`} aria-haspopup="dialog" onClick={openPhoto} style={crop ? { aspectRatio: `${crop.width} / ${crop.height}`, height: 'auto' } : undefined}>
      {children}
    </button>
    <dialog ref={dialog} className={styles.viewer} aria-label={title}
      onClose={() => { restoreScroll(); setCurrent(null); }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (!sequence || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }}>
      <button type="button" className={styles.close} aria-label={t(photo.collection ? 'Close painting' : 'Close photo')} onClick={() => dialog.current?.close()}>×</button>
      {current && <>
        <div className={styles.stage} ref={sequence ? bindSwipe : undefined}
          onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
          onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
          onTouchCancel={() => { touch.current = null; }}
          onTouchEnd={event => {
            if (!touch.current || !sequence) return;
            const dx = event.changedTouches[0].clientX - touch.current.clientX;
            const dy = event.changedTouches[0].clientY - touch.current.clientY;
            touch.current = null;
            if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
          }}>
          <Image key={current.src} src={current.src} alt={t(current.alt)} width={current.width} height={current.height}
            loading="eager" sizes="(max-width: 1000px) calc(100vw - 48px), (max-width: 1400px) 86vw, 1200px"
            style={openingCrop(current)} onLoad={event => { event.currentTarget.dataset.ready = 'true'; }} />
        </div>
        <div className={styles.label} aria-live="polite" aria-atomic="true">
          <p>{title}</p>
          {current.detail && <span>{t(current.detail)}</span>}
          {current.collection && <a href={current.collection.url} target="_blank" rel="noreferrer">{t(current.collection.name)} ↗</a>}
        </div>
        {sequence && <>
          <button type="button" className={styles.back} aria-label={t('Previous photo')} onClick={() => step(-1)}>←</button>
          <button type="button" className={styles.forward} aria-label={t('Next photo')} onClick={() => step(1)}>→</button>
        </>}
      </>}
    </dialog>
  </>;
}

export function PhotoViewer({ photo, sequence, className = '', sizes = '300px' }: { photo: PersonalPhoto; sequence?: readonly PersonalPhoto[]; className?: string; sizes?: string }) {
  const { t } = usePortfolioLanguage();
  const crop = photo.previewCrop;
  return <figure className={`personal-photo ${className}`}>
    <GalleryViewer photo={photo} sequence={sequence} className="personal-photo-trigger">
      <Image src={displayImage(photo.src)} alt={photo.alt} width={photo.width} height={photo.height} sizes={`auto, ${sizes}`} style={crop ? {
        position: 'absolute', maxWidth: 'none', objectFit: 'fill',
        width: `${photo.width / crop.width * 100}%`, height: `${photo.height / crop.height * 100}%`,
        left: `${-crop.x / crop.width * 100}%`, top: `${-crop.y / crop.height * 100}%`,
      } : { objectFit: photo.fit ?? 'cover', objectPosition: photo.position ?? '50% 50%' }} />
      <span className="personal-photo-open" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></span>
    </GalleryViewer>
    <figcaption>{t(photo.shortCaption ?? photo.caption)}</figcaption>
  </figure>;
}
