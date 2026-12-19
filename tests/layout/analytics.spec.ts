import { expect, test } from '@playwright/test';

test('basic analytics records page views without tracking individual actions', async ({ page }) => {
  // Leave the SDK queue intact without sending test traffic to Vercel.
  await page.route('**/_vercel/insights/script.js', route => route.fulfill({
    contentType: 'application/javascript', body: '/* offline */',
  }));
  const counts = () => page.evaluate(() => ({
    views: window.vaq?.filter(([type]) => type === 'pageview').length,
    events: window.vaq?.filter(([type]) => type === 'event').length,
  }));
  await page.goto('/?test=private#top');
  await expect.poll(counts).toEqual({ views: 1, events: 0 });
  expect(await page.evaluate(() => {
    const clean = window.vaq?.find(([type]) => type === 'beforeSend')?.[1] as (event: { url: string }) => { url: string };
    return clean({ url: location.href }).url === location.origin + '/';
  })).toBe(true);
  await page.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await Promise.all([page.waitForEvent('download'), page.locator('header a[download]').click()]);
  expect(await counts()).toEqual({ views: 1, events: 0 });
  await page.goto('/projects#wordweave');
  await expect(page.locator('#reader-wordweave')).toBeVisible();
  await expect.poll(counts).toEqual({ views: 1, events: 0 });
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await page.locator('#reader-wordweave').getByRole('tab', { name: 'Screenshots', exact: true }).click();
  expect(await counts()).toEqual({ views: 1, events: 0 });
});
