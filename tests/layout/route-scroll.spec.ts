import { expect, test, type Page } from '@playwright/test';

async function expectHomepageTop(page: Page, url: string) {
  // Wait for hydration and lazy content as well as the browser's own scroll
  // restoration; an assertion at the first paint can miss a later jump.
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveURL(url);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole('heading', { name: 'Yidan Shao', exact: true })).toBeInViewport();
}

test('homepage section reading stays local and consecutive homepage refreshes start at the top', async ({ page }) => {
  await page.addInitScript(() => {
    if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type !== 'reload') return;
    const positions: number[] = [];
    Object.assign(window, { homepageReloadPositions: positions });
    window.addEventListener('scroll', () => positions.push(window.scrollY), { passive: true });
  });
  await page.goto('/?source=refresh-check');
  await page.locator('#career-history').scrollIntoViewIfNeeded();
  await page.locator('[aria-controls=career-experience-fingard]').click();
  await expect(page).toHaveURL('/?source=refresh-check');
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100);

  for (let refresh = 0; refresh < 2; refresh++) {
    await page.reload();
    await expectHomepageTop(page, '/?source=refresh-check');
    const positions = await page.evaluate(() => (window as Window & { homepageReloadPositions?: number[] }).homepageReloadPositions);
    expect(positions?.filter(position => position !== 0), 'A reload never flashes the previous scroll position').toEqual([]);
  }
});

test('homepage refresh clears a previous catalog anchor but explicit section links still work', async ({ page }) => {
  await page.goto('/?source=shared#work');
  await expect(page.locator('#work-title')).toBeInViewport();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);

  for (let refresh = 0; refresh < 2; refresh++) {
    await page.reload();
    await expectHomepageTop(page, '/?source=shared');
  }

  await page.getByRole('button', { name: 'Navigation menu', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Skills', exact: true }).click();
  await expect(page).toHaveURL('/?source=shared#skills');
  await expect(page.locator('#skills').getByRole('heading', { name: 'Technologies', exact: true })).toBeInViewport();
});

test('a text fragment reveals a folded skill and stays on it after hydration', async ({ page }) => {
  // Text fragments require a user-initiated navigation.
  await page.route('/skill-link', route => route.fulfill({
    contentType: 'text/html',
    body: '<a href="/#:~:text=IndexedDB">Find IndexedDB</a>',
  }));
  await page.goto('/skill-link');
  await page.getByRole('link', { name: 'Find IndexedDB' }).click();
  await page.locator('[data-framed]').waitFor();
  await page.waitForLoadState('networkidle');
  const details = page.locator('#skills details');
  await expect(details).toHaveJSProperty('open', true);
  await expect(details.getByText('IndexedDB', { exact: true })).toBeInViewport({ ratio: 1 });
});

test('refresh preserves a project detail chapter link', async ({ page }) => {
  await page.goto('/projects#reader-isolarcloud-data-access');
  await expect(page.locator('#reader-isolarcloud-data-access')).toBeInViewport();
  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveURL('/projects/view/isolarcloud#reader-isolarcloud-data-access');
  await expect(page.locator('#reader-isolarcloud-data-access')).toBeInViewport();
});
