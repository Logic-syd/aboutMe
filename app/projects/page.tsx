import type { Metadata } from 'next';
import { Instrument_Sans, Instrument_Serif } from 'next/font/google';
import { PortfolioLanguageProvider } from '@/components/portfolio-language';
import { ProjectsUniverse } from '@/components/projects-universe';
import './projects-universe.css';

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--universe-sans', display: 'swap' });
const serif = Instrument_Serif({ weight: '400', subsets: ['latin'], variable: '--universe-serif', display: 'swap' });

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Explore Yidan Shao’s projects: language learning, little games, energy platforms and the engineering behind them.',
  alternates: { canonical: '/projects' },
  openGraph: { title: 'Projects | Yidan Shao', url: '/projects' },
};

export default function ProjectsPage() {
  return <PortfolioLanguageProvider><div className={`projects-universe ${sans.variable} ${serif.variable}`} id="top"><ProjectsUniverse /></div></PortfolioLanguageProvider>;
}
