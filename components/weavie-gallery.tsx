import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import { displayImage } from '@/lib/image-assets';
import type { Project } from '@/lib/projects';
import { extensionImages, extensionViews, productCaptions } from '@/lib/weavie-case';
import { CaseChapter } from './case-chapter';
import { usePortfolioLanguage } from './portfolio-language';
import { UniverseArrow } from './universe-arrow';
import styles from './weavie-reader.module.css';

const groups = [
  { id: 'extension', label: 'Chrome extension' },
  { id: 'screens', label: 'Web app' },
  { id: 'mobile', label: 'Mobile' },
] as const;
export type GalleryView = typeof groups[number]['id'];

export function WeavieGallery({ id, project, view, slide, onView, onSelect }: {
  id: string; project: Project; view: GalleryView; slide: number;
  onView: (view: GalleryView) => void; onSelect: (index: number) => void;
}) {
  const { t } = usePortfolioLanguage();
  const zoom = useRef<HTMLDialogElement>(null);
  const [enlarged, setEnlarged] = useState(false);
  useLayoutEffect(() => {
    if (enlarged) zoom.current?.showModal();
  }, [enlarged]);

  const extension = view === 'extension' ? extensionViews[slide] : null;
  const mobile = view === 'mobile';
  const image = extension ? { ...extension, src: extension.image, width: 1280, height: 800 }
    : (mobile ? project.mobileScreenshots! : project.screenshots!)[slide];
  const captions = productCaptions[view];
  const { title, description } = captions[slide];
  const count = captions.length;

  return <CaseChapter id={id} title={t('Product')} className={styles.chapter} layout="media">
    <div className={styles.devices} role="group" aria-label={t('Product views')}>
      {groups.map(group => <button key={group.id} type="button" aria-pressed={view === group.id}
        aria-controls="weavie-gallery" onClick={() => onView(group.id)}>{t(group.label)}</button>)}
    </div>
    <div className={styles.gallery} data-portrait={mobile} id="weavie-gallery">
      <figure className="reader-screen">
        <a href={image.src} target="_blank" rel="noopener noreferrer" aria-haspopup="dialog"
          aria-label={t('Enlarge screenshot') + ' · ' + t(title)} onClick={event => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
            event.preventDefault();
            setEnlarged(true);
          }}>
          <Image src={displayImage(image.src)} alt={t(image.alt)} width={image.width} height={image.height}
            sizes={mobile ? 'min(55vw, 240px)' : '(max-width: 800px) 87vw, 52vw'} />
        </a>
        <figcaption className={styles.credit}>
          {extension ? <a href={extensionImages} target="_blank" rel="noopener noreferrer">{t('Chrome Web Store · Sample text')} <UniverseArrow /></a>
            : slide === 0 ? <>
              <a href="https://web.dev/articles/user-centric-performance-metrics" target="_blank" rel="noopener noreferrer">Philip Walton, web.dev</a>
              {' · '}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
            </> : <a href={project.screenshotCredit!.href} target="_blank" rel="noopener noreferrer">WordWeave <UniverseArrow /></a>}
        </figcaption>
      </figure>
      <div className={styles.explain}>
        <div aria-live="polite" aria-atomic="true"><h3>{t(title)}</h3><p>{t(description)}</p></div>
        <div className={styles.pager}>
          <button type="button" aria-label={t('Previous screenshot')} onClick={() => onSelect((slide + count - 1) % count)}><UniverseArrow /></button>
          <span>{slide + 1} / {count}</span>
          <button type="button" aria-label={t('Next screenshot')} onClick={() => onSelect((slide + 1) % count)}><UniverseArrow /></button>
        </div>
      </div>
    </div>
    {enlarged && <dialog ref={zoom} className={styles.zoom} aria-label={t(title)} onClose={() => setEnlarged(false)}
      onClick={event => { if (event.target === event.currentTarget) zoom.current?.close(); }}>
      <button type="button" aria-label={t('Close image')} onClick={() => zoom.current?.close()}>×</button>
      <figure>
        <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={t('Open full image')}>
          <Image unoptimized src={image.src} alt={t(image.alt)} width={image.width} height={image.height} />
        </a>
        <figcaption>{t(image.caption)} {extension && <>{t(extension.detail)} <a href={extension.url} target="_blank" rel="noopener noreferrer">{t(extension.link)} <UniverseArrow /></a></>}</figcaption>
      </figure>
    </dialog>}
  </CaseChapter>;
}
