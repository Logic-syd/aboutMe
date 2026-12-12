import { expect, test } from '@playwright/test';

test('homepage footer only links back to the top', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).not.toContainText('ys.');
  const backToTop = footer.getByRole('link');
  await expect(backToTop).toHaveAttribute('href', '#top');
  await backToTop.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('compact menu supports hover, click, keyboard and outside dismissal without shifting the hero', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Navigation menu', exact: true });
  const panel = page.locator('#home-section-menu');
  const hero = page.locator('[data-portrait-scene]');
  await page.evaluate(() => document.fonts.ready);
  const before = await hero.boundingBox();
  const menuButton = await trigger.boundingBox();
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
  if (page.viewportSize()!.width > 800) {
    expect(await trigger.boundingBox()).toEqual(menuButton);
    expect(bounds.y).toBeCloseTo(menuButton!.y);
    expect(bounds.height).toBeCloseTo(menuButton!.height);
    const lastLink = await panel.getByRole('link', { name: 'Connect', exact: true }).boundingBox();
    expect(lastLink!.x + lastLink!.width).toBeLessThanOrEqual(menuButton!.x);
  } else if (page.viewportSize()!.width <= 520) {
    expect(bounds.x).toBeGreaterThan(page.viewportSize()!.width * .6);
    const links = await panel.getByRole('link').evaluateAll(items => items.map(item => {
      const { x, width, height } = item.getBoundingClientRect();
      return { center: x + width / 2, height, fits: item.scrollWidth <= item.clientWidth };
    }));
    expect(links).toHaveLength(6);
    for (const link of links) {
      expect(link.center).toBeCloseTo(bounds.x + bounds.width / 2, 0);
      expect(link.height).toBeGreaterThanOrEqual(44);
      expect(link.fits).toBe(true);
    }
  }
  await page.mouse.click(5, 120);
  await expect(panel).toBeHidden();

  // The first link must accept focus while the panel is still opening.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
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

test('phone reading hides the toolbar on the way down and keeps menus and keyboard access usable', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  try {
    await page.goto('/#about');
    await page.evaluate(() => document.fonts.ready);
    const tools = page.getByRole('group', { name: 'Website language' });
    const trigger = page.getByRole('button', { name: 'Navigation menu', exact: true });
    const scroll = (delta: number) => page.evaluate(top => window.scrollBy({ top, behavior: 'instant' }), delta);
    await page.locator('.life-graduation').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(tools).not.toBeInViewport();
    await expect(trigger).not.toBeInViewport();
    await scroll(-80);
    await expect(tools).toBeInViewport();
    await trigger.tap();
    await scroll(120);
    await expect(page.locator('#home-section-menu')).toBeInViewport();
    await trigger.tap();
    await scroll(70);
    await expect(tools).not.toBeInViewport();
    await page.getByRole('link', { name: 'LinkedIn', exact: true }).first().focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('header a[aria-label="GitHub"]')).toBeFocused();
    await expect(tools).toBeInViewport();
  } finally {
    await page.close();
  }
});
