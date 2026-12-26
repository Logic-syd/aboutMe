import type { Metadata } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { displaySerif } from '@/lib/display-font';
import { PortfolioLanguageProvider } from '@/components/portfolio-language';
import { Contact } from '@/components/site';
import { ProjectsUniverse } from '@/components/projects-universe';
import './projects-universe.css';

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--universe-sans', display: 'swap' });

// The inline reader changes URLs with the History API. React renders the
// route-specific metadata on the server and keeps it current on navigation.
export const metadata: Metadata = {
  title: null, description: null, alternates: null, openGraph: null, twitter: null,
};

export default function ProjectsPage() {
  return <PortfolioLanguageProvider>
    <div className={`projects-universe ${sans.variable} ${displaySerif.variable}`} id="top">
      <ProjectsUniverse contact={<Contact variant="projects" />} />
    </div>
  </PortfolioLanguageProvider>;
}
