import { expect, test } from '@playwright/test';

test('shared tabs survive history, reload and a return to the original filtered card', async ({ page }) => {
  await page.goto('/projects');
  const personal = page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: /^Personal/ });
  await personal.click();
  const opener = page.locator('#open-wordweave');
  await opener.evaluate(link => link.scrollIntoView({ block: 'center' }));
  const top = (await opener.boundingBox())!.y;
  await opener.click();
  await expect(page.locator('#reader-wordweave-overview a[href$="-recovery"]')).toHaveCount(1);
  await page.locator('#reader-wordweave-engineering-tab').click();
  const recovery = page.locator('#reader-wordweave-recovery-question');
  const publishing = page.locator('#reader-wordweave-workflow-question');
  await publishing.click();
  await expect(page).toHaveURL('/projects/view/weavie#reader-wordweave-workflow');
  await recovery.click();
  await expect(page).toHaveURL('/projects/view/weavie#reader-wordweave-recovery');
  await page.goBack();
  await expect(publishing).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#reader-wordweave-workflow')).toBeInViewport();
  await page.goForward();
  await expect(recovery).toHaveAttribute('aria-expanded', 'true');
  await page.reload();
  await expect(page.locator('#reader-wordweave-recovery')).toBeInViewport();
  await expect(recovery).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.reader-close').click();
  await expect(opener).toBeFocused();
  await expect(personal).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL('/projects');
  await expect.poll(async () => Math.abs((await opener.boundingBox())!.y - top)).toBeLessThan(2);
});

test('direct tab links work across languages, keyboard use and older project URLs', async ({ page }) => {
  await page.goto('/projects#reader-wordweave-recovery');
  const recovery = page.locator('#reader-wordweave-recovery');
  await expect(recovery).toBeInViewport();
  if (page.viewportSize()!.height >= 900) await expect(page.locator('#reader-wordweave-title')).toBeInViewport();
  await page.getByRole('group', { name: 'Website language' }).getByRole('button', { name: '中文' }).click();
  await expect(recovery).toContainText('累计 27 次');
  await expect(page).toHaveURL('/projects/view/weavie#reader-wordweave-recovery');
  await page.locator('#reader-wordweave-engineering-tab').press('ArrowLeft');
  await expect(page).toHaveURL('/projects/view/weavie#reader-wordweave-product');
  await page.keyboard.press('Home');
  await expect(page).toHaveURL('/projects/view/weavie');
  await expect(page.locator('#reader-wordweave-overview')).toBeVisible();
  await page.goto('/projects#reader-wordweave-unknown');
  await expect(page.locator('#reader-wordweave-overview-tab')).toHaveAttribute('aria-selected', 'true');
});

test('the API chapter stays in view after its preceding demo loads', async ({ page }) => {
  await page.goto('/projects#reader-renewable-energy-api-engineering');
  const engineering = page.locator('#reader-renewable-energy-api-engineering');
  await expect(page.locator('[data-case-demo="api"]')).toBeVisible();
  await expect(engineering.locator('h2')).toBeInViewport();
  const demo = page.locator('#reader-renewable-energy-api-demo');
  await page.locator('.api-reader-contents a[href="#reader-renewable-energy-api-demo"]').click();
  await expect(page).toHaveURL('/projects/view/renewable-energy-api#reader-renewable-energy-api-demo');
  await expect(demo).toBeFocused();
  await page.goBack();
  await expect(engineering.locator('h2')).toBeInViewport();
  await page.goForward();
  await expect(demo.locator('h2')).toBeInViewport();
});
