import { expect, test } from '@playwright/test';

test('Vercel Web Analytics records page views without paid custom events', async ({ page }) => {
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
  await page.locator('#reader-wordweave').getByRole('tab', { name: 'Product', exact: true }).click();
  expect(await counts()).toEqual({ views: 1, events: 0 });
});

test('a project opening is counted once across deep links, chapters and close transitions', async ({ page }) => {
  const actions: unknown[] = [];
  await page.route('**/api/activity', route => {
    actions.push(route.request().postDataJSON());
    return route.fulfill({ status: 204 });
  });
  const open = { event: 'project', slug: 'wordweave' };
  await page.goto('/projects#reader-wordweave-recovery');
  await expect(page.locator('#reader-wordweave-recovery')).toBeInViewport();
  await expect.poll(() => actions).toEqual([open]);
  await page.locator('#reader-wordweave-workflow-question').click();
  await page.goBack();
  await expect(page.locator('#reader-wordweave-recovery')).toBeInViewport();
  await page.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await page.locator('.reader-close').click();
  await expect(page.locator('.project-reader')).toHaveCount(0);
  expect(actions).toEqual([open]);
  await page.locator('#open-wordweave').click();
  await expect.poll(() => actions).toEqual([open, open]);
  await page.locator('#open-renewable-energy-api').click();
  await expect.poll(() => actions).toEqual([open, open, { event: 'project', slug: 'renewable-energy-api' }]);
});

test('the Pages report sees project paths, without extra views for chapters', async ({ page }) => {
  await page.route('**/_vercel/insights/script.js', route => route.fulfill({
    contentType: 'application/javascript', body: '/* offline */',
  }));
  const pages = () => page.evaluate(() => window.vaq?.filter(([type]) => type === 'pageview')
    .map(([, data]) => (data as { path: string }).path));
  await page.goto('/projects');
  await expect.poll(pages).toEqual(['/projects']);
  await page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: /^All projects/ }).click();
  await page.locator('#open-wordweave').click();
  await page.locator('#reader-wordweave-overview a[href$="-recovery"]').click();
  await expect(page.locator('#reader-wordweave-recovery')).toBeInViewport();
  await expect.poll(pages).toEqual(['/projects', '/projects/view/weavie']);
  await page.locator('#open-renewable-energy-api').click();
  await expect(page.locator('#reader-renewable-energy-api')).toBeInViewport();
  await expect.poll(pages).toEqual(['/projects', '/projects/view/weavie', '/projects/view/renewable-energy-api']);
});
