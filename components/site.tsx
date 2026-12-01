import Link from 'next/link';
import { DetailBackLink } from '@/components/detail-back-link';
import { SectionNavigation } from '@/components/section-navigation';
import { LanguageSwitcher, Text } from '@/components/portfolio-language';
import { PhotoViewer } from '@/components/photo-viewer';
import { contactPhoto } from '@/lib/about';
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
  return <footer className="shell footer"><Link className="wordmark" href="/">ys<span>.</span></Link>{pixel ? <p>Yidan Shao</p> : <a href="mailto:yidanshao622@gmail.com">yidanshao622@gmail.com</a>}<a href="#top"><Text>Back to top ↑</Text></a></footer>;
}
export function Contact() {
  return <section id="contact" className="contact-section" aria-labelledby="contact-title">
    <div className="shell contact-inner">
      <h2 id="contact-title"><Text>Let’s connect</Text></h2>
      <PhotoViewer photo={contactPhoto} className="contact-photo" sizes="(max-width: 650px) 96px, (max-width: 800px) 180px, (max-width: 1280px) 20vw, 250px" />
      <div className="contact-copy">
        <p className="contact-invitation"><Text>{"I'd love to hear from you. Work, life, or anything on your mind."}</Text></p>
        <a className="email-link" href="mailto:yidanshao622@gmail.com">yidanshao622@gmail.com <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></a>
        <div className="contact-profile-links">{[{ label: 'LinkedIn', href: 'https://linkedin.com/in/yidanshao/' }, { label: 'GitHub', href: 'https://github.com/Logic-syd' }].map(link => <a key={link.label} href={link.href}>{link.label}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></a>)}</div>
      </div>
    </div>
  </section>;
}
