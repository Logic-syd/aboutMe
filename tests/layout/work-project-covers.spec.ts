import { expect, test } from '@playwright/test';

test('work covers communicate the systems with static illustrations in consistent frames', async ({ page }) => {
  await page.goto('/projects');
  await page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: /^Personal/ }).click();
  const work = page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: /^Work/ });
  await work.click();
  await expect(work).toHaveAttribute('aria-pressed', 'true');
  let coverHeight = 0;
  for (const [slug, image] of [
    ['running-mini-program', 'student-sports-flow.svg'],
    ['medical-curriculum', 'curriculum-screen.svg'],
    ['operations-monitoring', 'components-workflow.svg'],
    ['ronghe-pay', 'ronghe-pay-network.svg'],
    ['smart-city-dashboards', 'smart-city-screen.svg'],
    ['glp-sme-financing', 'financing-platform.svg'],
  ]) {
    const card = page.locator(`[data-project="${slug}"]`);
    await card.scrollIntoViewIfNeeded();
    const preview = card.locator('[data-workflow-preview] img');
    await expect(preview).toHaveAttribute('src', `/images/${image}`);
    await expect.poll(() => preview.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(card.locator('canvas, video, .project-cover-flow')).toHaveCount(0);
    await expect(card.locator('.project-status, .project-workflow-caption, .workflow-caption')).toHaveCount(0);
    const bounds = await card.locator('.project-cover').boundingBox();
    if (coverHeight) expect(Math.abs(bounds!.height - coverHeight)).toBeLessThanOrEqual(1);
    coverHeight = bounds!.height;
    await card.hover();
    expect(await card.locator('.project-cover').boundingBox()).toEqual(bounds);
  }
});
