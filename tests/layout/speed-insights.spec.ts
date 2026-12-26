import { mock } from 'node:test';
import { expect, test, type Request as BrowserRequest } from '@playwright/test';
import { POST } from '../../app/api/vitals/route';

declare global {
  interface Window { firstPaintedInput?: Promise<void> }
}

test('Speed Insights strips queries and fragments and respects privacy signals', async ({ page }) => {
  let loads = 0;
  await page.route('**/_vercel/speed-insights/script.js', route => {
    loads++;
    return route.fulfill({ contentType: 'application/javascript', body: '/* offline */' });
  });
  await page.goto('/projects/view/weavie?source=private#reader-wordweave-recovery');
  await expect(page.locator('#reader-wordweave-recovery')).toBeInViewport();
  await expect.poll(() => loads).toBe(1);
  const result = await page.evaluate(() => {
    const clean = window.siq?.find(([type]) => type === 'beforeSend')?.[1];
    const event = { type: 'vital' as const, url: location.href };
    const sanitized = clean?.(event);
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '1' });
    const dnt = clean?.(event);
    Object.defineProperty(navigator, 'doNotTrack', { value: '0' });
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true });
    return { sanitized, dnt, gpc: clean?.(event) };
  });
  expect(result).toEqual({
    sanitized: { type: 'vital', url: new URL('/projects/view/weavie', page.url()).href },
    dnt: null, gpc: null,
  });
});

test('native web vitals send only the metric and page category to the site', async ({ page }) => {
  const events: BrowserRequest[] = [];
  await page.route('**/api/vitals', route => {
    events.push(route.request());
    return route.fulfill({ status: 204 });
  });
  await page.goto('/?private=ignored#top');
  await page.locator('[data-hero-portrait] img').evaluate((img: HTMLImageElement) => img.decode());
  await expect.poll(() => page.evaluate(() => !!window.siq)).toBe(true);
  await page.evaluate(() => {
    document.cookie = 'private=ignored';
    // Wait for Chromium to finish measuring input-to-paint before hiding the page.
    window.firstPaintedInput = new Promise<void>(resolve => {
      const observer = new PerformanceObserver(() => {
        observer.disconnect();
        requestIdleCallback(() => resolve(), { timeout: 1000 });
      });
      observer.observe({ type: 'first-input', buffered: true });
    });
  });
  await page.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.evaluate(() => window.firstPaintedInput);
  await expect.poll(() => events.map(req => req.postDataJSON().name)).toContain('LCP');
  // Flush pending interactions as if leaving the tab, without losing the requests.
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
  });
  await expect.poll(() => events.map(req => req.postDataJSON().name).sort()).toEqual(['CLS', 'INP', 'LCP']);
  for (const event of events) {
    const headers = await event.allHeaders();
    expect(headers.cookie).toBeUndefined();
    expect(headers.referer).toBeUndefined();
    expect(event.postDataJSON()).toEqual({ name: expect.any(String), value: expect.any(Number), page: 'home' });
  }
});

test('the vitals endpoint accepts only known fields, metrics and page categories', async () => {
  const info = mock.method(console, 'info', () => {});
  const origin = 'https://test.example';
  const post = (body: object, headers = {}) => POST(new Request(origin + '/api/vitals', {
    method: 'POST', headers: { origin, 'content-type': 'application/json', ...headers }, body: JSON.stringify(body),
  }));
  const sample = { name: 'CLS', value: 0, page: 'home' };
  try {
    expect((await post(sample, { origin: 'https://other.example' })).status).toBe(403);
    expect((await post(sample, { 'content-type': 'text/plain' })).status).toBe(415);
    for (const extra of [{ name: 'FCP' }, { value: -1 }, { value: 'unknown' }, { page: '/secret' }, { url: '/secret' }]) {
      expect((await post({ ...sample, ...extra })).status).toBe(400);
    }
    await post(sample, { dnt: '1' });
    await post(sample, { 'sec-gpc': '1' });
    expect(info.mock.callCount()).toBe(0);
    const valid = [sample, { name: 'INP', value: 68, page: 'project' }, { name: 'LCP', value: 950, page: 'collection' }];
    for (const metric of valid) expect((await post(metric)).status).toBe(204);
    expect(info.mock.calls.map(call => JSON.parse(call.arguments[0]))).toEqual(valid.map(data => ({ kind: 'portfolio_vital', ...data })));
  } finally {
    mock.restoreAll();
  }
});
