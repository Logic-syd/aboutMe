'use client';

import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { useReportWebVitals } from 'next/web-vitals';
import { privacyRequested, sendMeasurement } from '@/lib/measurement';
import { ContactAnalytics } from './contact-analytics';

// Keep shared project fragments and query parameters out of page URLs.
function publicRoute<T extends { url: string }>(event: T) {
  if (privacyRequested()) return null;
  const url = new URL(event.url, window.location.origin);
  return { ...event, url: url.origin + url.pathname };
}

// A metric may arrive after the visitor has already opened another reader.
// Keep only the original page category, never its URL, entries or metric ID.
function reportVital({ name, value, navigationURL }: { name: string; value: number; navigationURL?: string }) {
  if (name !== 'LCP' && name !== 'INP' && name !== 'CLS') return;
  if (!Number.isFinite(value) || value < 0) return;
  const path = new URL(navigationURL || window.location.href, window.location.origin).pathname;
  const page = path === '/' ? 'home' : path === '/projects' ? 'collection' : path.startsWith('/projects/view/') ? 'project' : null;
  if (page) sendMeasurement('/api/vitals', { name, value, page });
}

export function PortfolioAnalytics() {
  useReportWebVitals(reportVital);
  return <>
    <Analytics beforeSend={publicRoute} />
    <SpeedInsights beforeSend={publicRoute} />
    <ContactAnalytics />
  </>;
}
