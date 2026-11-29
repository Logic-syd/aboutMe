'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { heroPhoto } from '@/lib/about';
import { coreTechnologies } from '@/lib/profile';
import { displayImage } from '@/lib/image-assets';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import styles from './portrait-cover.module.css';

export function PortraitCover() {
  const { t } = usePortfolioLanguage();
  const cover = useRef<HTMLElement>(null);
  const [nameMotion, setNameMotion] = useState(true);
  useEffect(() => {
    const element = cover.current;
    if (!element) return;
    let frame = 0;
    let inView = false;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const updateAnimation = () => { element.dataset.nameRunning = String(inView && !document.hidden && !motion.matches); };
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
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateAnimation(); });
    observer.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', updateAnimation);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener('visibilitychange', updateAnimation); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); motion.removeEventListener('change', schedule); };
  }, []);
  return <section ref={cover} className={styles.cover} data-name-paused={!nameMotion} aria-labelledby="town-title">
    <div className={styles.scene} data-portrait-scene>
      <div className={styles.nameBackdrop} aria-hidden="true">{[0, 1].map(row => <div className={styles.nameTrack} data-name-track key={row}>{[0, 1].map(copy => <div className={styles.nameSequence} key={copy}>{[0, 1].map(repeat => <span className={styles.namePair} key={repeat}><span>Yidan</span> <span>Shao</span><span className={styles.nameSeparator}> · </span></span>)}</div>)}</div>)}</div>
      <div className={styles.photograph} data-hero-portrait><Image src={displayImage(heroPhoto.src)} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} sizes="(max-width: 800px) 1300px, 1600px" preload /></div>
      <p className={styles.availability}>{t('Based in Munich, Germany. Open to relocate.')}</p>
      <div className={styles.roleCard}><span>{t('Frontend engineering')}</span><small>{t('Full-stack projects & AI')}</small></div>
      <a className={styles.educationCard} href="#about"><span>{t('Jilin University')}</span><small>{t('School of Software')}</small></a>
      <a className={styles.languageCard} href="#languages">中文 · EN · DE · 粵語</a>
      <div className={styles.identity}><h1 id="town-title">Yidan Shao</h1><p>{t('Senior Frontend Engineer')}</p></div>
      <div className={styles.actions}><a href="#work">{t('View projects')}</a><a href="mailto:yidanshao622@gmail.com">{t('Email me')}</a></div>
      <div className={styles.skills}><ul aria-label="Core technologies">{coreTechnologies.map(skill => <li key={skill}>{skill}</li>)}</ul><div className={styles.skillsActions}><button className={styles.nameMotionControl} type="button" aria-pressed={!nameMotion} aria-label={t(nameMotion ? 'Pause name animation' : 'Resume name animation')} title={t(nameMotion ? 'Pause name animation' : 'Resume name animation')} onClick={() => setNameMotion(value => !value)}><svg aria-hidden="true" viewBox="0 0 16 16">{nameMotion ? <path d="M4 3h3v10H4zM10 3h3v10h-3z" /> : <path d="m5 3 8 5-8 5z" />}</svg></button><a href="#skills">{t('All skills')}</a></div></div>
    </div>
  </section>;
}
