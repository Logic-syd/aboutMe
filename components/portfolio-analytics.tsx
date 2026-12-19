'use client';

import { Analytics, type BeforeSend } from '@vercel/analytics/next';

// Keep shared project fragments and query parameters out of page URLs.
const publicRoute: BeforeSend = event => {
  const url = new URL(event.url, window.location.origin);
  return { ...event, url: url.origin + url.pathname };
};

export function PortfolioAnalytics() {
  return <Analytics beforeSend={publicRoute} />;
}
