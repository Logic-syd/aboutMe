import { expect, test } from '@playwright/test';

test('the sports card uses a static system illustration and opens the complete case', async ({ page }) => {
  await page.goto('/projects');
  const work = page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: /^Work/ });
  await work.click();
  await expect(work).toHaveAttribute('aria-pressed', 'true');
  const card = page.locator('[data-project="sports-education"]');
  const link = page.locator('#open-sports-education');
  const picture = card.locator('[data-workflow-preview] img');
  await card.scrollIntoViewIfNeeded();
  await expect(picture).toHaveAttribute('src', '/images/sports-assessment-flow.svg');
  await expect.poll(() => picture.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(card.getByText('Illustrative workflow', { exact: true })).toBeVisible();
  await expect(card.locator('.project-cover-flow')).toHaveCount(0);
  await expect(card.locator('canvas, video')).toHaveCount(0);
  const cover = await card.locator('.project-cover').boundingBox();
  await link.hover();
  expect(await card.locator('.project-cover').boundingBox()).toEqual(cover);

  const boundaries = await card.evaluate(el => ({ card: el.getBoundingClientRect().top, link: el.querySelector('a')!.getBoundingClientRect().top }));
  expect(Math.abs(boundaries.link - boundaries.card), 'The cover margin must not push the selected outline below the card edge').toBeLessThanOrEqual(2);
  await link.click();
  await expect(page).toHaveURL('/projects#sports-education');
  const reader = page.locator('#reader-sports-education');
  await expect(reader.getByRole('heading', { name: 'A sample assessment session', exact: true })).toBeVisible();
  await expect(reader.getByRole('heading', { name: 'Stream stalls with eight cameras', exact: true })).toBeVisible();
  await reader.getByRole('navigation', { name: 'In this project', exact: true }).getByRole('link', { name: /Play the demo/ }).click();
  const demo = reader.getByTestId('sports-demo');
  await demo.getByRole('button', { name: 'Start session', exact: true }).click();
  await expect(demo.getByRole('button', { name: 'Pause session', exact: true })).toBeVisible();
  await demo.getByRole('button', { name: 'Pause session', exact: true }).click();
  await reader.getByRole('navigation', { name: 'In this project', exact: true }).getByRole('link', { name: /From 2 to 8 cameras/ }).click();
  await expect(demo.getByRole('button', { name: 'Resume session', exact: true })).toBeVisible();
  await expect(page).toHaveURL('/projects#sports-education');
  await reader.locator('.reader-close').click();
  await expect(link).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
