'use client';

import { useEffect, useState } from 'react';
import { ProjectListLink } from '@/components/project-drawer';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { experienceNavigationShortLabel } from '@/lib/portfolio-translations';

type NavigationSection = { id: string; label: string; text: string; short: string; until?: string };
const baseSections: NavigationSection[] = [
  { id: 'work', label: 'Projects', text: 'Projects', short: 'Projects' },
  { id: 'about', label: 'About', text: 'About', short: 'About' },
  { id: 'contact', label: 'Connect', text: 'Connect', short: 'Connect' },
];
const homeSections: NavigationSection[] = [
  baseSections[0],
  { id: 'career-history', label: 'Experience', text: 'Experience', short: 'Work' },
  { id: 'skills', label: 'Skills', text: 'Skills', short: 'Skills' },
  baseSections[1],
  { id: 'life-outside-work', label: 'Life', text: 'Life', short: 'Life', until: 'about' },
  baseSections[2],
];

export function SectionNavigation({ detail, sidebar }: { detail: boolean; sidebar: boolean }) {
  const { language, t } = usePortfolioLanguage();
  const sections = detail ? baseSections : homeSections;
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (detail) return;
    const elements = sections.map(section => ({ element: document.getElementById(section.id), end: section.until ? document.getElementById(section.until) : null })).filter(item => item.element !== null);
    const update = () => {
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) { setActive('contact'); return; }
      const marker = Math.max((document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0) + 24, innerHeight * .25);
      // The nested destinations follow their parent in the menu. Checking from
      // the end keeps Experience/Skills and Life active inside Projects/About.
      // Life continues through the photos, Tanzania story and cities within About.
      const chapter = [...elements].reverse().find(({ element, end }) => {
        const bounds = element!.getBoundingClientRect();
        return bounds.top <= marker && (end?.getBoundingClientRect().bottom ?? bounds.bottom) > marker;
      });
      setActive(chapter?.element?.id ?? null);
    };
    let frame = 0;
    const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, [detail, sidebar, sections]);
  return <div className="nav-sections">{sections.map(section => detail && section.id === 'work'
    ? <ProjectListLink key={section.id} label={section.label}><span className="nav-full-label">{section.text}</span><span className="nav-short-label" aria-hidden="true">{section.short}</span></ProjectListLink>
    : <a key={section.id} href={section.id === 'work' && !sidebar ? '/projects' : `${detail ? '/' : ''}#${section.id}`} aria-label={t(section.label)} aria-current={active === section.id ? 'location' : undefined} onClick={() => { if (!detail) setActive(section.id); }}><span className="nav-full-label">{t(section.text)}</span><span className="nav-short-label" aria-hidden="true">{section.id === 'career-history' ? experienceNavigationShortLabel[language] : t(section.short)}</span></a>)}</div>;
}
