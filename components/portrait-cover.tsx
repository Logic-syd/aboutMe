'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { heroPhoto } from '@/lib/about';
import { coreTechnologies } from '@/lib/profile';
import { displayImage } from '@/lib/image-assets';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import styles from './portrait-cover.module.css';

export function PortraitCover() {
  const { t } = usePortfolioLanguage();
  const cover = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = cover.current;
    if (!element) return;
    let frame = 0;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const measure = () => {
      frame = 0;
      const distance = element.offsetHeight - element.querySelector<HTMLElement>('[data-portrait-scene]')!.offsetHeight;
      const progress = motion.matches || distance <= 0 ? 1 : Math.max(0, Math.min(1, (parseFloat(getComputedStyle(element).getPropertyValue('--header-height')) - element.getBoundingClientRect().top) / distance));
      element.style.setProperty('--portrait-progress', String(progress));
      element.dataset.framed = String(progress > .55);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); motion.removeEventListener('change', schedule); };
  }, []);
  return <section ref={cover} className={styles.cover} aria-labelledby="town-title">
    <div className={styles.scene} data-portrait-scene>
      <div className={styles.nameBackdrop} aria-hidden="true"><div>Yidan Shao <span>Yidan Shao</span> Yidan Shao</div><div><span>Yidan Shao</span> Yidan Shao <span>Yidan Shao</span></div></div>
      <div className={styles.photograph} data-hero-portrait><Image src={displayImage(heroPhoto.src)} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} sizes="(max-width: 800px) 1300px, 1600px" preload /></div>
      <p className={styles.availability}>{t('Based in Munich, Germany. Open to relocate.')}</p>
      <div className={styles.roleCard}><span>{t('Frontend engineering')}</span><small>{t('Full-stack projects & AI')}</small></div>
      <a className={styles.educationCard} href="#about"><span>{t('Jilin University')}</span><small>{t('School of Software')}</small></a>
      <a className={styles.languageCard} href="#languages">中文 · EN · DE · 粵語</a>
      <div className={styles.identity}><h1 id="town-title">Yidan Shao</h1><p>{t('Senior Frontend Engineer')}</p></div>
      <div className={styles.actions}><a href="#work">{t('View projects')}</a><a href="mailto:yidanshao622@gmail.com">{t('Email me')}</a></div>
      <div className={styles.skills}><ul aria-label="Core technologies">{coreTechnologies.map(skill => <li key={skill}>{skill}</li>)}</ul><a href="#skills">{t('All skills')}</a></div>
    </div>
  </section>;
}
