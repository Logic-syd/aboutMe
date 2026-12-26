import { expect, test } from '@playwright/test';
import { projects } from '../../lib/projects';

test('old case URLs redirect to their project in the collection', async ({ request, page }) => {
  for (const project of projects) {
    const response = await request.get(`/projects/${project.slug}`, { maxRedirects: 0 });
    expect(response.status(), project.slug).toBe(308);
    expect(response.headers().location, project.slug).toBe(`/projects#${project.slug}`);
  }
  await page.goto('/projects/renewable-energy-api');
  await expect(page).toHaveURL('/projects/view/renewable-energy-api');
  await expect(page.locator('#reader-renewable-energy-api')).toBeInViewport();
  await expect(page.getByRole('link', { name: /Full case study|Open standalone page/ })).toHaveCount(0);
  await expect(page.locator('a[href^="/projects/"]:not([href^="/projects/view/"])')).toHaveCount(0);
  expect((await request.get('/projects/not-a-project')).status()).toBe(404);
});

test('related projects open in the same collection and history restores the reader', async ({ page }) => {
  await page.goto('/projects#sports-education');
  await page.locator('#reader-sports-education').getByRole('link', { name: /Student training mini-program/ }).click();
  await expect(page).toHaveURL('/projects/view/running-mini-program');
  await expect(page.locator('.project-reader')).toHaveCount(1);
  await expect(page.locator('#reader-running-mini-program')).toBeInViewport();
  await page.goBack();
  await expect(page.locator('#reader-sports-education')).toBeInViewport();
  await page.locator('#reader-sports-education .reader-close').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#open-sports-education')).toBeFocused();
  await expect(page.locator('.project-reader')).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
});

test('readable project summaries remain available without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL}/projects`);
  const fallback = page.locator('.catalog-fallback');
  for (const project of projects) {
    await expect(fallback.locator(`[id="${project.slug}"]`)).toContainText(project.description);
    await expect(fallback.getByRole('link', { name: project.graphTitle ?? project.title, exact: true })).toHaveAttribute('href', `/projects#${project.slug}`);
  }
  await context.close();
});
