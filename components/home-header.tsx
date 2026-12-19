'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LanguageSwitcher, usePortfolioLanguage } from '@/components/portfolio-language';
import { CvLink } from '@/components/cv-link';
import { SectionNavigation } from '@/components/section-navigation';
import styles from './home-header.module.css';

export function HomeHeader() {
  const { t } = usePortfolioLanguage();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);
  const cancelClose = () => { if (closeTimer.current) clearTimeout(closeTimer.current); };
  const closeMenu = useCallback(() => { openedByHover.current = false; setOpen(false); }, []);
  useEffect(() => {
    const bar = header.current;
    const content = document.getElementById('work');
    if (!bar || !content) return;
    const mobile = matchMedia('(max-width: 800px)');
    let anchor = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = Math.max(0, window.scrollY);
      if (!mobile.matches || content.getBoundingClientRect().top > bar.offsetHeight) {
        // The portrait and its framed state keep the original floating controls.
        if (bar.dataset.reading) delete bar.dataset.reading;
      } else {
        // Ignore small changes of direction while the finger settles.
        if (bar.dataset.reading && Math.abs(top - anchor) < 12) return;
        const next = top < anchor ? 'up' : 'down';
        if (bar.dataset.reading !== next) bar.dataset.reading = next;
      }
      anchor = top;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const watch = () => {
      if (mobile.matches) window.addEventListener('scroll', schedule, { passive: true });
      else window.removeEventListener('scroll', schedule);
      schedule();
    };
    watch();
    mobile.addEventListener('change', watch);
    return () => {
      mobile.removeEventListener('change', watch);
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!menu.current?.contains(event.target as Node)) closeMenu(); };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { closeMenu(); trigger.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open, closeMenu]);
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  const navigate = (id: string) => {
    cancelClose(); closeMenu();
    const destination = document.getElementById(id);
    destination?.setAttribute('tabindex', '-1');
    destination?.focus({ preventScroll: true });
  };

  return <header ref={header} className={`site-header ${styles.header}`} data-menu-open={open}>
    <div className={styles.tools}>
      <div className={styles.profiles}>
        <a href="https://linkedin.com/in/yidanshao/" aria-label="LinkedIn" title="LinkedIn"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7 10v7m0-10v.1M11 17v-7m0 3a3 3 0 0 1 6 0v4" /></svg><span>LinkedIn</span></a>
        <a href="https://github.com/Logic-syd" aria-label="GitHub" title="GitHub"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.2-1.5 6.2-6.9a5.4 5.4 0 0 0-1.5-3.7 5 5 0 0 0-.1-3.7s-1.2-.4-3.8 1.4a12.8 12.8 0 0 0-6.9 0C5.4.7 4.2 1.1 4.2 1.1a5 5 0 0 0-.1 3.7 5.4 5.4 0 0 0-1.5 3.7c0 5.4 3.2 6.6 6.2 6.9a3.4 3.4 0 0 0-.8 2.7V22" /></svg><span>GitHub</span></a>
        <CvLink compact />
      </div>
      <LanguageSwitcher />
      <div className={styles.menu} ref={menu} data-open={open} onPointerEnter={event => {
        cancelClose();
        if (!open && event.pointerType === 'mouse' && matchMedia('(hover: hover)').matches) { openedByHover.current = true; setOpen(true); }
      }} onPointerLeave={event => {
        if (event.pointerType === 'mouse') { cancelClose(); closeTimer.current = setTimeout(() => { if (!menu.current?.contains(document.activeElement)) closeMenu(); }, 180); }
      }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) closeMenu(); }}>
        <button ref={trigger} className={styles.trigger} type="button" aria-label={t('Navigation menu')} aria-expanded={open} aria-controls="home-section-menu" title={t('Navigation menu')} onClick={() => { cancelClose(); if (openedByHover.current) { openedByHover.current = false; setOpen(true); } else setOpen(value => !value); }} onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); openedByHover.current = false; setOpen(true); requestAnimationFrame(() => menu.current?.querySelector<HTMLAnchorElement>('nav a')?.focus()); }
        }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d={open ? 'M6 6l12 12M6 18 18 6' : 'M5 6h14M5 12h14M5 18h14'} /></svg></button>
        <div id="home-section-menu" className={styles.panel} aria-hidden={!open} inert={!open}>
          <nav className={styles.menuNavigation} aria-label="Main navigation"><SectionNavigation detail={false} sidebar={false} onNavigate={navigate} /></nav>
        </div>
      </div>
    </div>
    <nav className={`floating-sections ${styles.sideNavigation}`} aria-label="Section navigation"><SectionNavigation detail={false} sidebar /></nav>
  </header>;
}
