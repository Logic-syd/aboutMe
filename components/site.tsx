import Image from 'next/image';
import Link from 'next/link';
import { DetailBackLink } from '@/components/detail-back-link';
import { SectionNavigation } from '@/components/section-navigation';
import { LanguageSwitcher, Text } from '@/components/portfolio-language';
import { GalleryViewer, PhotoViewer } from '@/components/photo-viewer';
import { contactPhoto, springBreeze } from '@/lib/about';
import { CvLink } from '@/components/cv-link';
import { HomeHeader } from '@/components/home-header';

export function Header({ detail = false, sidebar = false }: { detail?: boolean; sidebar?: boolean }) {
  if (sidebar && !detail) return <HomeHeader />;
  return <><header className={`site-header shell craft-header ${sidebar ? 'floating-navigation-header' : ''}`}>
    <Link className="wordmark" href="/" aria-label="Yidan Shao home">ys<span>.</span></Link>
    <nav className="header-sections" aria-label="Main navigation"><SectionNavigation detail={detail} sidebar={false} /></nav>
    <div className="header-connect"><div className="header-profile-links"><a href="https://linkedin.com/in/yidanshao/">LinkedIn <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></a><a href="https://github.com/Logic-syd">GitHub <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></a></div></div>
    {sidebar && <LanguageSwitcher />}
    {sidebar && <nav className="floating-sections" aria-label="Section navigation"><SectionNavigation detail={detail} sidebar /></nav>}
  </header>
    {detail && <DetailBackLink />}
  </>;
}
export function Footer({ pixel = false }: { pixel?: boolean } = {}) {
  return <footer className="shell footer">
    {pixel ? <p>Yidan Shao</p> : <a href="mailto:yidanshao622@gmail.com">yidanshao622@gmail.com</a>}
    <a href="#top"><Text>Back to top ↑</Text></a>
  </footer>;
}
export function Contact({ variant = 'home' }: { variant?: 'home' | 'projects' }) {
  return <section id="contact" className={variant === 'home' ? 'contact-section' : 'contact-section universe-connect'} aria-labelledby="contact-title">
    {variant === 'home' && <GalleryViewer photo={springBreeze} className="contact-painting">
      {/* Separate the darker ink and pink washes from the ochre paper using only alpha. */}
      <svg width="0" height="0" focusable="false" aria-hidden="true">
        <defs>
          <filter id="spring-breeze-ink" colorInterpolationFilters="sRGB">
            <feColorMatrix result="ink" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -11 0 0 0 8.86" />
            <feColorMatrix in="SourceGraphic" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 -15 15 0 2.15" />
            <feComposite in2="ink" operator="over" result="branches" />
            {/* The central blossom's pale stamens match the paper. Keep that detail intact. */}
            <feFlood x="77%" y="19%" width="7%" height="9%" result="stamens" />
            <feComposite in="SourceGraphic" in2="stamens" operator="in" />
            <feComposite in2="branches" operator="over" />
          </filter>
        </defs>
      </svg>
      <Image src={springBreeze.src} alt="" width={springBreeze.width} height={springBreeze.height} sizes="(max-width: 800px) 50vw, (max-width: 1540px) 37vw, 562px" />
    </GalleryViewer>}
    <div className="shell contact-inner">
      <h2 id="contact-title"><Text>Connect</Text></h2>
      <PhotoViewer photo={contactPhoto} className="contact-photo" sizes="(max-width: 650px) 96px, (max-width: 800px) 180px, (max-width: 1280px) 20vw, 250px" />
      <div className="contact-copy">
        <a className="email-link" href="mailto:yidanshao622@gmail.com">yidanshao622@gmail.com <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></a>
        <div className="contact-profile-links">{[{ label: 'LinkedIn', href: 'https://linkedin.com/in/yidanshao/' }, { label: 'GitHub', href: 'https://github.com/Logic-syd' }].map(link => <a key={link.label} href={link.href}>{link.label}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></a>)}<CvLink /></div>
      </div>
    </div>
  </section>;
}
