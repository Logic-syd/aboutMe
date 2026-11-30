import { expect, test } from '@playwright/test';

test('the largest building opens the collection and the town launches the actual products', async ({ page }) => {
  await page.goto('/#work');
  const buildings = page.locator('[data-map-building="true"]');
  await expect(buildings).toHaveCount(6);
  const destinations = {
    'All projects': '/projects',
    'Wordweave': 'https://weavie.netlify.app/',
    'Mountain hut': 'https://logic-syd.github.io/chessOffline/dist/',
    'The station': 'https://logic-syd.github.io/catchThatTrain-/',
    'Bottle shop': 'https://gamejolt.com/games/pfand-pause/1106213',
    'Coffee corner': '/projects#discovery-map',
  };
  for (const [label, url] of Object.entries(destinations)) {
    const link = buildings.filter({ has: page.locator('svg') }).and(page.getByRole('link', { name: label, exact: true }));
    await expect(link).toHaveAttribute('href', url);
    if (url.startsWith('https')) { await expect(link).toHaveAttribute('target', '_blank'); await expect(link).toHaveAttribute('rel', /noopener/); }
  }
  await buildings.and(page.getByRole('link', { name: 'All projects', exact: true })).click();
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('#catalog-title')).toBeVisible();
});

test('the unlaunched coffee project opens its inline introduction without pretending to be live', async ({ page }) => {
  await page.goto('/#work');
  await page.locator('[data-map-building="true"]').and(page.getByRole('link', { name: 'Coffee corner', exact: true })).click();
  await expect(page).toHaveURL('/projects#discovery-map');
  await expect(page.locator('#reader-discovery-map')).toBeInViewport();
  await expect(page.locator('#reader-discovery-map .reader-actions')).not.toContainText('Open project');
});

test('the small town keeps all six destinations reachable on a short phone screen', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 800);
  await page.setViewportSize({ width: 375, height: 600 });
  await page.goto('/#work');
  const list = page.locator('[aria-label="Choose a place"]');
  await expect(list.getByRole('link')).toHaveCount(6);
  for (const link of await list.getByRole('link').all()) { await link.scrollIntoViewIfNeeded(); await expect(link).toBeInViewport(); expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(39); }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
