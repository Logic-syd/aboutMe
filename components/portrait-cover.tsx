'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { heroPhoto } from '@/lib/about';
import { displayImage } from '@/lib/image-assets';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import styles from './portrait-cover.module.css';

const keywords = ['React & TypeScript', 'Full-stack projects', 'AI applications', 'Browser extensions', 'Three.js & maps'];

export function PortraitCover() {
  const { t } = usePortfolioLanguage();
  const cover = useRef<HTMLElement>(null);
  const portraitFrame = useRef<HTMLDivElement>(null);
  const exhibitLabel = useRef<HTMLDivElement>(null);
  const ribbon = useRef<HTMLElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = cover.current;
    if (!element) return;
    let frame = 0;
    const inView = new Set<Element>();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const updateAnimation = () => {
      const allowed = !document.hidden && !motion.matches;
      element.dataset.nameRunning = String(inView.has(element) && allowed);
    };
    const measure = () => {
      frame = 0;
      const sceneHeight = element.querySelector<HTMLElement>('[data-portrait-scene]')!.offsetHeight;
      const distance = element.offsetHeight - sceneHeight;
      const offset = parseFloat(getComputedStyle(element).getPropertyValue('--header-height')) - element.getBoundingClientRect().top;
      const scrollProgress = Math.max(0, Math.min(1, offset / (distance > 0 ? distance : sceneHeight * .44)));
      const progress = motion.matches || distance <= 0 ? 1 : scrollProgress;
      // Smoothstep follows the existing scroll range, without a second animation loop.
      const frameProgress = motion.matches ? Number(scrollProgress >= .55) : progress * progress * (3 - 2 * progress);
      const spread = Math.max(0, Math.min(1, (frameProgress - .25) / .75));
      const ribbonProgress = motion.matches ? frameProgress : spread * spread * (3 - 2 * spread);
      const actionFade = Math.max(0, Math.min(1, (progress - .08) / .25));
      const actionsVisible = motion.matches ? frameProgress === 0 : progress < .33;
      element.style.setProperty('--actions-opacity', String(motion.matches ? Number(actionsVisible) : 1 - actionFade * actionFade * (3 - 2 * actionFade)));
      element.dataset.actionsVisible = String(actionsVisible);
      if (!actionsVisible && actions.current?.contains(document.activeElement)) element.querySelector<HTMLElement>('#town-title')?.focus({ preventScroll: true });
      if (actions.current) actions.current.inert = !actionsVisible;
      actions.current?.setAttribute('aria-hidden', String(!actionsVisible));
      portraitFrame.current?.style.setProperty('--p', String(frameProgress));
      portraitFrame.current?.style.setProperty('--ribbon-progress', String(ribbonProgress));
      portraitFrame.current?.setAttribute('data-ribbon-open', String(ribbonProgress > 0));
      portraitFrame.current?.setAttribute('data-ribbon-readable', String(ribbonProgress > .96));
      ribbon.current?.setAttribute('aria-hidden', String(ribbonProgress <= .96));
      portraitFrame.current?.setAttribute('data-label-visible', String(frameProgress > .8));
      exhibitLabel.current?.setAttribute('aria-hidden', String(frameProgress <= .8));
      element.style.setProperty('--portrait-progress', String(progress));
      element.style.setProperty('--name-opacity', String(Math.max(0, Math.min(1, (progress - .1) / .2))));
      element.dataset.framed = String(progress > .55);
      element.dataset.nameExposed = String(progress > .1);
      updateAnimation();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      updateAnimation();
    }, { threshold: [0, 1] });
    observer.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', updateAnimation);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener('visibilitychange', updateAnimation); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); motion.removeEventListener('change', schedule); };
  }, []);
  return <section ref={cover} className={styles.cover} aria-labelledby="town-title">
    <div className={styles.scene} data-portrait-scene>
      <div className={styles.nameBackdrop} aria-hidden="true">{[0, 1].map(row => <div className={styles.nameTrack} data-name-track key={row}>{[0, 1].map(copy => <div className={styles.nameSequence} key={copy}>{[0, 1].map(repeat => <span className={styles.namePair} key={repeat}><span>Yidan</span> <span>Shao</span><span className={styles.nameSeparator}> · </span></span>)}</div>)}</div>)}</div>
      <div ref={portraitFrame} className={styles.frame} data-portrait-frame>
        <div className={styles.frameWood} aria-hidden="true"><div className={styles.frameLip}><div className={styles.frameMat} /></div></div>
        <div className={styles.photograph} data-hero-portrait><Image src={displayImage(heroPhoto.src)} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} sizes="(max-width: 800px) 1300px, 1600px" preload /></div>
        <div ref={exhibitLabel} className={styles.exhibitLabel} data-portrait-label aria-hidden="true">
          <strong>Yidan Shao</strong>
          <span>{t('Senior Frontend Engineer')} · {t('Munich')}</span>
          <span>{t('Open to relocate')}</span>
        </div>
        <aside ref={ribbon} className={styles.ribbonRegion} data-portrait-ribbon aria-label={t('Portrait keywords')} aria-hidden="true">
          <div className={styles.ribbonFrame}><ul className={styles.ribbon}>{keywords.map(keyword => <li key={keyword}>{t(keyword)}</li>)}</ul></div>
        </aside>
      </div>
      <p className={styles.roleCard}>{t('Senior Frontend Engineer')}</p>
      <p className={styles.availability}>{t('Based in Munich, Germany. Open to relocate.')}</p>
      <a className={styles.languageCard} href="#languages">中文 · EN · DE · 粵語</a>
      <div className={styles.identity}><h1 id="town-title" tabIndex={-1}>Yidan Shao</h1></div>
      <div ref={actions} className={styles.actions} data-hero-actions><a href="#work">{t('View projects')}</a><a href="mailto:yidanshao622@gmail.com">{t('Email me')}</a></div>
    </div>
  </section>;
}
