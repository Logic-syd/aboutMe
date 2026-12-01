import { expect, test } from '@playwright/test';

test('compact menu supports hover, click, keyboard and outside dismissal without shifting the hero', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Navigation menu', exact: true });
  const panel = page.locator('#home-section-menu');
  const hero = page.locator('[data-portrait-scene]');
  const before = await hero.boundingBox();
  expect(before!.y).toBe(0);
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();

  await trigger.hover();
  await expect(panel).toBeVisible();
  await panel.getByRole('link', { name: 'Projects', exact: true }).hover();
  await expect(panel).toBeVisible();
  await page.mouse.move(5, 120);
  await expect(panel).toBeHidden();

  // A mouse click enters the hover target before clicking; it must stay open.
  await trigger.click();
  await expect(panel).toBeVisible();
  await page.mouse.move(5, 120);
  await expect(panel).toBeVisible();
  expect(await hero.boundingBox()).toEqual(before);
  const bounds = (await panel.boundingBox())!;
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  await page.mouse.click(5, 120);
  await expect(panel).toBeHidden();

  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await expect(panel.getByRole('link', { name: 'Projects', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(panel.getByRole('link', { name: 'Experience', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
