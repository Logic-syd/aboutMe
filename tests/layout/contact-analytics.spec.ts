import { mock } from 'node:test';
import { expect, test, type Request as BrowserRequest } from '@playwright/test';
import { POST } from '../../app/api/activity/route';

test('one anonymous request per CV or personal contact click, including keyboard activation', async ({ page }) => {
  const requests: BrowserRequest[] = [];
  await page.route('**/api/activity', route => {
    requests.push(route.request());
    return route.fulfill({ status: 204 });
  });
  await page.goto('/?private=ignored#top');
  await page.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.evaluate(() => {
    document.cookie = 'private=ignored';
    // Let the document listener run without opening external profiles or a mail app.
    window.addEventListener('click', e => {
      if (e.target instanceof Element && e.target.closest('a:not([download])')) e.preventDefault();
    });
  });
  await Promise.all([page.waitForEvent('download'), page.locator('header a[download]').click()]);
  await page.locator('header a[aria-label="LinkedIn"]').press('Enter');
  await page.locator('header a[aria-label="GitHub"]').click();
  await page.locator('#contact .email-link').click();
  await expect.poll(() => requests.map(r => r.postDataJSON())).toEqual([
    { event: 'cv' }, { event: 'linkedin' }, { event: 'github' }, { event: 'email' },
  ]);
  for (const request of requests) {
    expect(request.method()).toBe('POST');
    const headers = await request.allHeaders();
    expect(headers.cookie).toBeUndefined();
    expect(headers.referer).toBeUndefined();
    expect(headers.origin).toBe(new URL(page.url()).origin);
  }
});

test('privacy signals and unrelated links do not generate contact requests', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  const requests = await page.evaluate(() => {
    const events: string[] = [];
    const original = window.fetch;
    window.fetch = (input, init) => {
      if (input !== '/api/activity') return original(input, init);
      events.push(String(init?.body));
      return Promise.reject(new Error('Analytics blocked'));
    };
    window.addEventListener('click', e => e.preventDefault());
    const user = document.querySelector<HTMLAnchorElement>('header a[aria-label="GitHub"]')!;
    const other = document.body.appendChild(document.createElement('a'));
    for (const href of ['#contact', user.href + '/wordweave', 'mailto:other@example.org']) {
      other.href = href;
      other.click();
    }
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '1' });
    user.click();
    Object.defineProperty(navigator, 'doNotTrack', { value: '0' });
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: true });
    user.click();
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: false });
    user.click();
    return events;
  });
  expect(requests).toEqual(['{"event":"github"}']);
});

test('activity endpoint rejects foreign origins and unrecognized payloads', async ({ request, baseURL }) => {
  const post = (data: object, headers = {}) => request.post('/api/activity', { data, headers: { origin: baseURL!, ...headers } });
  expect((await post({ event: 'cv' }, { origin: 'https://other.example' })).status()).toBe(403);
  expect((await post({ event: 'cv' }, { 'sec-fetch-site': 'cross-site' })).status()).toBe(403);
  expect((await post({ event: 'email', address: 'private' })).status()).toBe(400);
  expect((await post({ event: 'project', slug: 'unknown' })).status()).toBe(400);
  expect((await post({ event: 'other' })).status()).toBe(400);
});

test('daily Redis increments and runtime logs use only approved fields', async () => {
  const env = process.env;
  const info = mock.method(console, 'info', () => {});
  const redis = mock.method(globalThis, 'fetch', async () => Response.json({ result: 1 }));
  const origin = 'https://test.example';
  const post = (data: object, extra = {}) => POST(new Request(origin + '/api/activity', {
    method: 'POST', headers: { origin, 'content-type': 'application/json', ...extra }, body: JSON.stringify(data),
  }));
  try {
    process.env = { ...env, UPSTASH_REDIS_REST_URL: '', UPSTASH_REDIS_REST_TOKEN: '' };
    await post({ event: 'cv' }, { dnt: '1' });
    await post({ event: 'cv' }, { 'sec-gpc': '1' });
    expect(info.mock.callCount()).toBe(0);
    await post({ event: 'cv' });
    expect(redis.mock.callCount()).toBe(0);
    process.env.UPSTASH_REDIS_REST_URL = 'https://redis.example';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'fake-token';
    await post({ event: 'project', slug: 'wordweave' });
    const logs = info.mock.calls.map(call => JSON.parse(call.arguments[0]));
    const day = logs[1].day;
    expect(logs).toEqual([
      { kind: 'portfolio_activity', day: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), event: 'cv', storage: 'log' },
      { kind: 'portfolio_activity', day, event: 'project', slug: 'wordweave', storage: 'redis' },
    ]);
    expect(redis.mock.callCount()).toBe(1);
    expect(JSON.parse(String(redis.mock.calls[0].arguments[1]?.body))).toEqual(['HINCRBY', 'portfolio:activity:' + day, 'project:wordweave', 1]);
  } finally {
    process.env = env;
    mock.restoreAll();
  }
});
