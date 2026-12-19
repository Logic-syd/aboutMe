import type { Metadata, Viewport } from 'next';
import './globals.css';
import './project-case.css';
import './auvers-theme.css';
import './contact.css';
import './material-texture.css';
import { PortfolioAnalytics } from '@/components/portfolio-analytics';
import { RouteScroll } from '@/components/route-scroll';
import { profileDescription, siteUrl } from '@/lib/profile';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Yidan Shao — Senior Frontend Engineer in Munich', template: '%s | Yidan Shao' },
  description: profileDescription,
  alternates: { canonical: '/' },
  openGraph: { title: 'Yidan Shao — Senior Frontend Engineer in Munich', description: profileDescription, url: '/', siteName: 'Yidan Shao', type: 'website', locale: 'en_US' },
  twitter: { card: 'summary', title: 'Yidan Shao — Senior Frontend Engineer in Munich', description: profileDescription },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: '#d3e4e8' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><RouteScroll /><a className="skip-link" href="#main">Skip to content</a>{children}<PortfolioAnalytics /></body></html>;
}
