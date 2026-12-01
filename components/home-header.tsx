'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LanguageSwitcher, usePortfolioLanguage } from '@/components/portfolio-language';
import { SectionNavigation } from '@/components/section-navigation';
import styles from './home-header.module.css';

export function HomeHeader() {
  const { t } = usePortfolioLanguage();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);
  const cancelClose = () => { if (closeTimer.current) clearTimeout(closeTimer.current); };
  const closeMenu = useCallback(() => { openedByHover.current = false; setOpen(false); }, []);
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

  return <header className={`site-header ${styles.header}`}>
    <Link className={`wordmark ${styles.brand}`} href="/" aria-label="Yidan Shao home">ys<span>.</span></Link>
    <div className={styles.tools}>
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
          <div className={styles.profiles}><a href="https://linkedin.com/in/yidanshao/">LinkedIn</a><a href="https://github.com/Logic-syd">GitHub</a></div>
        </div>
      </div>
    </div>
    <nav className={`floating-sections ${styles.sideNavigation}`} aria-label="Section navigation"><SectionNavigation detail={false} sidebar /></nav>
  </header>;
}
