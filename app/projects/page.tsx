import type { Metadata } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { displaySerif } from '@/lib/display-font';
import { PortfolioLanguageProvider } from '@/components/portfolio-language';
import { Contact } from '@/components/site';
import { ProjectsUniverse } from '@/components/projects-universe';
import './projects-universe.css';

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--universe-sans', display: 'swap' });

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Explore Yidan Shao’s projects: language learning, little games, energy platforms and the engineering behind them.',
  alternates: { canonical: '/projects' },
  openGraph: { title: 'Projects | Yidan Shao', url: '/projects' },
};

export default function ProjectsPage() {
  return <PortfolioLanguageProvider>
    <div className={`projects-universe ${sans.variable} ${displaySerif.variable}`} id="top">
      <ProjectsUniverse contact={<Contact variant="projects" />} />
    </div>
  </PortfolioLanguageProvider>;
}
