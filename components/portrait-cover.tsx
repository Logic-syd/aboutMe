'use client';

import { getImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { heroPhoto } from '@/lib/about';
import { displayImage } from '@/lib/image-assets';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import styles from './portrait-cover.module.css';

const projectFeatures = [
  ['React & TypeScript', 'Component Architecture', 'Rendering Performance', 'API Integration'],
  ['AI Engineering', 'Workflow Automation', 'Real-Time Systems', 'UI/UX Design'],
];

const industries = ['Renewable Energy', 'FinTech', 'Smart Cities', 'AI & Education'];

// Taller phones use the same 80% crop at full source height, even after framing.
// Shorter screens need the extra width of the garden in the original photograph.
const phoneMedia = '(max-width: 520px) and (max-aspect-ratio: 5/8)';
const phonePortrait = '/images/optimized/personal/garden-portrait-seated-mobile.avif';
const { props: { alt, ...fullPortrait } } = getImageProps({
  src: displayImage(heroPhoto.src), alt: heroPhoto.alt, width: heroPhoto.width, height: heroPhoto.height,
  sizes: '(max-width: 800px) 1300px, 1600px', loading: 'eager', fetchPriority: 'high',
});

export function PortraitCover() {
  const { language, t } = usePortfolioLanguage();
  const cover = useRef<HTMLElement>(null);
  const portraitFrame = useRef<HTMLDivElement>(null);
  const ribbon = useRef<HTMLElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState(false);
  const [pointCount, setPointCount] = useState(0);
  const instructions = t('Move the pointer, tap the portrait or use the arrow keys to scatter the particles.');

  useEffect(() => {
    const layer = canvas.current;
    const photo = portraitFrame.current?.querySelector('img');
    if (!particles || !layer || !photo) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const close = () => setParticles(false);
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    window.addEventListener('keydown', escape);
    Promise.all([import('./particle-portrait'), photo.decode()]).then(([module]) => {
      if (!cancelled) dispose = module.paintPortrait(layer, photo, close, setPointCount);
    }).catch(() => { if (!cancelled) close(); });
    return () => {
      cancelled = true;
      setPointCount(0);
      window.removeEventListener('keydown', escape);
      dispose?.();
    };
  }, [particles]);

  useEffect(() => {
    const element = cover.current;
    const portrait = portraitFrame.current;
    if (!element || !portrait) return;
    let frame = 0;
    let inView = false;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    // Let the photograph load first. Start the carving on the first scroll gesture,
    // before the frame gains opacity, and keep it available when scrolling back.
    const gestures = new AbortController();
    const carving = new window.Image();
    carving.decoding = 'async';
    carving.onload = () => portrait.style.setProperty('--carving-image', `url("${carving.src}")`);
    const requestCarving = () => {
      gestures.abort();
      carving.src = '/textures/gilt-portrait-frame.webp';
    };
    const options = { passive: true, signal: gestures.signal };
    element.addEventListener('touchmove', requestCarving, options);
    element.addEventListener('wheel', event => {
      if (event.deltaY > 0 && !event.ctrlKey) requestCarving();
    }, options);
    const updateAnimation = () => {
      const allowed = !document.hidden && !motion.matches;
      element.dataset.featuresRunning = String(inView && allowed);
    };
    const measure = () => {
      frame = 0;
      const sceneHeight = element.querySelector<HTMLElement>('[data-portrait-scene]')!.offsetHeight;
      const distance = element.offsetHeight - sceneHeight;
      const offset = parseFloat(getComputedStyle(element).getPropertyValue('--header-height')) - element.getBoundingClientRect().top;
      const scrollProgress = Math.max(0, Math.min(1, offset / (distance > 0 ? distance : sceneHeight * .44)));
      // Keyboard, scrollbar and restored scroll positions may have no gesture.
      if (!gestures.signal.aborted && scrollProgress > 0 && offset < element.offsetHeight) requestCarving();
      const progress = motion.matches || distance <= 0 ? 1 : scrollProgress;
      // Smoothstep follows the existing scroll range, without a second animation loop.
      const frameProgress = motion.matches ? Number(scrollProgress >= .55) : progress * progress * (3 - 2 * progress);
      const spread = Math.max(0, Math.min(1, (frameProgress - .25) / .75));
      const ribbonProgress = motion.matches ? frameProgress : spread * spread * (3 - 2 * spread);
      const actionFade = Math.max(0, Math.min(1, (progress - .08) / .25));
      const actionsVisible = motion.matches ? frameProgress === 0 : progress < .33;
      element.style.setProperty('--actions-opacity', String(motion.matches ? Number(actionsVisible) : 1 - actionFade * actionFade * (3 - 2 * actionFade)));
      element.dataset.actionsVisible = String(actionsVisible);
      if (!actionsVisible && canvas.current) setParticles(false);
      if (!actionsVisible && (actions.current?.contains(document.activeElement) || document.activeElement?.matches('[data-particle-toggle]'))) {
        element.querySelector<HTMLElement>('#town-title')?.focus({ preventScroll: true });
      }
      if (actions.current) actions.current.inert = !actionsVisible;
      actions.current?.setAttribute('aria-hidden', String(!actionsVisible));
      portraitFrame.current?.style.setProperty('--p', String(frameProgress));
      portraitFrame.current?.style.setProperty('--ribbon-progress', String(ribbonProgress));
      portraitFrame.current?.setAttribute('data-ribbon-open', String(ribbonProgress > 0));
      portraitFrame.current?.setAttribute('data-ribbon-readable', String(ribbonProgress > .96));
      ribbon.current?.setAttribute('aria-hidden', String(ribbonProgress <= .96));
      element.style.setProperty('--portrait-progress', String(progress));
      element.dataset.framed = String(progress > .55);
      updateAnimation();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateAnimation();
    });
    observer.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', updateAnimation);
    return () => {
      gestures.abort();
      carving.onload = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateAnimation);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener('change', schedule);
    };
  }, []);
  return <section ref={cover} className={styles.cover} aria-labelledby="town-title">
    <div className={styles.scene} data-portrait-scene>
      <div className={styles.featureBackdrop} aria-hidden="true">
        {projectFeatures.map(features => <div className={styles.featureLane} key={features[0]}>
          <div className={styles.featureTrack} data-feature-track>
            {[0, 1].map(copy => <div key={copy} className={styles.featureSequence}>
              {features.map(feature => <span className={styles.feature} key={feature}>{t(feature)}</span>)}
            </div>)}
          </div>
        </div>)}
      </div>
      <div ref={portraitFrame} className={styles.frame} data-portrait-frame>
        <div className={styles.frameWood} aria-hidden="true" />
        <link rel="preload" as="image" media={phoneMedia} type="image/avif" href={phonePortrait} fetchPriority="high" />
        <link rel="preload" as="image" media={`not all and ${phoneMedia}`} imageSrcSet={fullPortrait.srcSet} imageSizes={fullPortrait.sizes} fetchPriority="high" />
        <picture className={styles.photograph} data-hero-portrait>
          <source media={phoneMedia} type="image/avif" srcSet={phonePortrait} />
          <img {...fullPortrait} alt={alt} />
        </picture>
        {particles && <canvas ref={canvas} data-portrait-particles className={styles.particles} aria-hidden="true" />}
        <aside ref={ribbon} className={styles.ribbonRegion} data-portrait-ribbon aria-label={t('Portrait keywords')} aria-hidden="true">
          <div className={styles.ribbonFrame}><ul className={styles.ribbon}>{industries.map(industry => <li key={industry}>{t(industry)}</li>)}</ul></div>
        </aside>
      </div>
      <div className={styles.roleCard}>
        <p>{t('Senior Frontend Engineer')}</p>
        <span className={styles.tools}>React · <span>TypeScript · Three.js</span><abbr title="TypeScript">TS</abbr> · AI</span>
      </div>
      <p className={styles.availability}>{t('Based in Munich, Germany. Open to relocate.')}</p>
      <a className={styles.languageCard} href="#languages">中文 · EN · DE · 粵語</a>
      <div className={styles.identity}><h1 id="town-title" tabIndex={-1}>Yidan Shao</h1></div>
      <button type="button" className={styles.particleToggle} data-particle-toggle
        aria-label={particles ? t('Show photo') : t('WebGL particle portrait')} aria-pressed={particles}
        aria-describedby={pointCount ? 'portrait-particle-count portrait-instructions' : undefined}
        onClick={() => setParticles(value => !value)}>
        <svg aria-hidden="true" viewBox="0 0 42 42" width="42" height="42" fill="currentColor">
          <g>{[0, 1, 2, 3].map(ring => <circle key={ring} cx="21" cy="21" r={9 + ring * 3.5}
            fill="none" stroke="currentColor" strokeWidth={2.2 - ring * .38} strokeLinecap="round"
            strokeDasharray=".05 3.92" transform={`rotate(${ring * 17} 21 21)`} />)}</g>
          {particles ? <path d="M17 17l8 8m0-8-8 8" stroke="currentColor" strokeWidth="2" /> : <path d="M18 16l8 5-8 5z" />}
        </svg>
        <span>{particles ? <>
          {pointCount > 0 && <small id="portrait-particle-count">{pointCount.toLocaleString(language)} {t('particles')}</small>}
          {t('Show photo')}
        </> : <><small>WebGL</small><span>{t('Particle portrait')}</span></>}</span>
      </button>
      {pointCount > 0 && <span id="portrait-instructions" hidden>{instructions}</span>}
      <div ref={actions} className={styles.actions} data-hero-actions><a href="#work">{t('View projects')}</a><a href="mailto:yidanshao622@gmail.com">{t('Email me')}</a></div>
    </div>
  </section>;
}
