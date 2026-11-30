'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { heroPhoto } from '@/lib/about';
import { displayImage } from '@/lib/image-assets';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import styles from './portrait-cover.module.css';

// Summarized from the skills and project implementations in lib/profile.ts and lib/projects.ts.
const keywords = ['React & TypeScript', 'Full-stack projects', 'AI language learning', 'Browser extensions', 'Three.js & maps', 'Real-time interfaces', 'Games for hiking breaks'];

export function PortraitCover() {
  const { t } = usePortfolioLanguage();
  const cover = useRef<HTMLElement>(null);
  const ribbon = useRef<HTMLElement>(null);
  const ribbonControls = useRef<HTMLDivElement>(null);
  const [motionEnabled, setMotionEnabled] = useState(true);
  useEffect(() => {
    const element = cover.current;
    const ribbonElement = ribbon.current;
    const ribbonControlElement = ribbonControls.current;
    if (!element || !ribbonElement || !ribbonControlElement) return;
    let frame = 0;
    const inView = new Set<Element>();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const updateAnimation = () => {
      const allowed = !document.hidden && !motion.matches;
      element.dataset.nameRunning = String(inView.has(element) && allowed);
      ribbonElement.dataset.motionRunning = String(inView.has(ribbonElement) && allowed);
    };
    const measure = () => {
      frame = 0;
      const distance = element.offsetHeight - element.querySelector<HTMLElement>('[data-portrait-scene]')!.offsetHeight;
      const progress = motion.matches || distance <= 0 ? 1 : Math.max(0, Math.min(1, (parseFloat(getComputedStyle(element).getPropertyValue('--header-height')) - element.getBoundingClientRect().top) / distance));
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
        if (entry.target === ribbonControlElement) element.dataset.ribbonControlVisible = String(entry.intersectionRatio >= 1);
        else if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      updateAnimation();
    }, { threshold: [0, 1] });
    observer.observe(element);
    observer.observe(ribbonElement);
    observer.observe(ribbonControlElement);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', updateAnimation);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener('visibilitychange', updateAnimation); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); motion.removeEventListener('change', schedule); };
  }, []);
  const motionControl = <button className={styles.motionControl} type="button" aria-pressed={!motionEnabled} title={t(motionEnabled ? 'Pause portrait animations' : 'Resume portrait animations')} onClick={() => setMotionEnabled(value => !value)}><svg aria-hidden="true" viewBox="0 0 16 16">{motionEnabled ? <path d="M4 3h3v10H4zM10 3h3v10h-3z" /> : <path d="m5 3 8 5-8 5z" />}</svg><span>{t(motionEnabled ? 'Pause motion' : 'Resume motion')}</span></button>;
  return <><section ref={cover} className={styles.cover} data-name-paused={!motionEnabled} aria-labelledby="town-title">
    <div className={styles.scene} data-portrait-scene>
      <div className={styles.nameBackdrop} aria-hidden="true">{[0, 1].map(row => <div className={styles.nameTrack} data-name-track key={row}>{[0, 1].map(copy => <div className={styles.nameSequence} key={copy}>{[0, 1].map(repeat => <span className={styles.namePair} key={repeat}><span>Yidan</span> <span>Shao</span><span className={styles.nameSeparator}> · </span></span>)}</div>)}</div>)}</div>
      <div className={styles.photograph} data-hero-portrait><Image src={displayImage(heroPhoto.src)} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} sizes="(max-width: 800px) 1300px, 1600px" preload /></div>
      <p className={styles.availability}>{t('Based in Munich, Germany. Open to relocate.')}</p>
      <div className={styles.roleCard}><span>{t('Frontend engineering')}</span><small>{t('Full-stack projects & AI')}</small></div>
      <a className={styles.educationCard} href="#about"><span>{t('Jilin University')}</span><small>{t('School of Software')}</small></a>
      <a className={styles.apiCard} href="#career-history"><span>{t('API platform lead')}</span><small>{t('Renewable energy')}</small></a>
      <Link className={styles.wordweaveCard} href="/projects/wordweave" prefetch={false} hrefLang="en" aria-label={`${t('Building Wordweave')} — ${t('Read case study')}`}><span>{t('Building Wordweave')}</span><small>{t('AI language learning')}</small></Link>
      <a className={styles.hikingCard} href="#experience">{t('Hiking & chess')}</a>
      <a className={styles.languageCard} href="#languages" onClick={() => { const details = document.querySelector<HTMLDetailsElement>('details#languages'); if (details) details.open = true; }}>中文 · EN · DE · 粵語</a>
      <div className={styles.identity}><h1 id="town-title">Yidan Shao</h1><p>{t('Senior Frontend Engineer')}</p></div>
      <div className={styles.actions}><a href="#work">{t('View projects')}</a><a href="mailto:yidanshao622@gmail.com">{t('Email me')}</a></div>
      <div className={styles.heroMotionControl}>{motionControl}</div>
    </div>
  </section>
  <aside ref={ribbon} className={styles.ribbonRegion} aria-label={t('Portrait keywords')} data-motion-paused={!motionEnabled}>
    <div className={styles.ribbon}>
      <div className={styles.keywordTrack} data-keyword-track>{[0, 1].map(copy => <ul className={styles.keywordSequence} aria-hidden={copy === 1 ? true : undefined} key={copy}>{keywords.map(keyword => <li key={keyword}>{t(keyword)}</li>)}</ul>)}</div>
    </div>
    <div ref={ribbonControls} className={styles.ribbonMotionControl}>{motionControl}</div>
  </aside></>;
}
