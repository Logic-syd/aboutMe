import { expect, test, type Page } from '@playwright/test';

const heroSelector = 'section[aria-labelledby="town-title"]';

async function scrollPortrait(page: Page, progress: number) {
  await page.locator(heroSelector).evaluate((hero, progress) => {
    const cover = hero as HTMLElement;
    const scene = hero.querySelector<HTMLElement>('[data-portrait-scene]')!;
    const distance = cover.offsetHeight - scene.offsetHeight || scene.offsetHeight * .44;
    window.scrollTo({ top: cover.offsetTop + distance * progress, behavior: 'instant' });
  }, progress);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

test('the full-screen portrait defers the gilt texture and keeps a frame offline', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  let requests = 0;
  await page.route('**/textures/gilt-portrait-frame.webp', route => {
    requests++;
    return route.abort();
  });
  await page.goto('/');
  const hero = page.locator(heroSelector);
  const carving = page.locator('[data-portrait-frame] > :first-child');
  await expect(hero).toHaveAttribute('data-framed', 'false');
  await expect(carving).toHaveCSS('border-image-source', 'none');
  expect(requests).toBe(0);

  // Dispatch only the gesture. The browser has not advanced the scroll position yet.
  if (page.viewportSize()!.width <= 800) await hero.dispatchEvent('touchmove');
  else await hero.dispatchEvent('wheel', { deltaY: 10 });
  await expect.poll(() => requests).toBe(1);
  await expect(carving).toHaveCSS('opacity', '0');
  await scrollPortrait(page, 1);
  await expect(carving).toHaveCSS('opacity', '1');
  await expect(carving).toHaveCSS('border-image-source', 'none');
  await expect(carving).toHaveCSS('border-top-style', 'ridge');
  expect(await carving.evaluate(node => parseFloat(getComputedStyle(node).borderTopWidth))).toBeGreaterThan(0);
  await scrollPortrait(page, 0);
  await scrollPortrait(page, 1);
  expect(requests).toBe(1);
});

test('the ribbon unfolds below the frame, hides the buttons and reverses when scrolling back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator(heroSelector);
  const frame = page.locator('[data-portrait-frame]');
  const carving = frame.locator(':scope > [aria-hidden="true"]:first-child');
  const portrait = page.locator('[data-hero-portrait]');
  const ribbon = page.locator('[data-portrait-ribbon]');
  const actions = page.locator('[data-hero-actions]');
  await expect(hero).toHaveAttribute('data-framed', 'false');
  await expect(carving).toHaveCSS('opacity', '0');
  const initial = (await portrait.boundingBox())!;
  const followingTop = await page.locator('#work').evaluate(element => element.getBoundingClientRect().top + scrollY);
  await expect(ribbon).toBeHidden();
  await expect(actions).toBeVisible();

  await scrollPortrait(page, .5);
  const middle = (await portrait.boundingBox())!;
  expect(middle.width).toBeLessThan(initial.width);
  const halfProgress = await frame.evaluate(element => Number(element.style.getPropertyValue('--p')));
  expect(halfProgress).toBeGreaterThan(.45);
  expect(halfProgress).toBeLessThan(.55);
  await expect(actions).toBeHidden();
  await expect(actions).toHaveAttribute('inert', '');
  const spreading = await frame.evaluate(element => Number(element.style.getPropertyValue('--ribbon-progress')));
  expect(spreading).toBeGreaterThan(0);
  expect(spreading).toBeLessThan(1);

  await scrollPortrait(page, 1);
  await expect(carving).toHaveCSS('opacity', '1');
  await expect(carving).toHaveCSS('border-image-source', /gilt-portrait-frame\.webp/);
  await expect(hero.locator('[data-portrait-label]')).toHaveCount(0);
  expect(await frame.evaluate(element => element.style.getPropertyValue('--p'))).toBe('1');
  const geometry = await frame.evaluate(element => {
    const photo = element.querySelector<HTMLElement>('[data-hero-portrait]')!.getBoundingClientRect();
    const wood = element.firstElementChild!.getBoundingClientRect();
    return { photo: photo.toJSON(), wood: wood.toJSON() };
  });
  expect(geometry.wood.left).toBeLessThan(geometry.photo.left);
  const menu = (await page.getByRole('button', { name: 'Navigation menu' }).boundingBox())!;
  expect(geometry.wood.top).toBeGreaterThan(menu.y + menu.height);
  expect(geometry.wood.top).toBeLessThan(geometry.photo.top);
  expect(geometry.wood.bottom).toBeGreaterThan(geometry.photo.bottom);
  expect(geometry.wood.right).toBeGreaterThan(geometry.photo.right);
  expect(geometry.wood.left).toBeGreaterThanOrEqual(0);
  expect(geometry.wood.right).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect(ribbon).toHaveCount(1);
  await expect(frame.locator('[data-portrait-ribbon]')).toHaveCount(1);
  await expect(ribbon).toBeInViewport({ ratio: .99 });
  const banner = (await ribbon.boundingBox())!;
  expect(banner.y - geometry.wood.bottom).toBeGreaterThanOrEqual(4);
  expect(banner.y + banner.height).toBeLessThan(page.viewportSize()!.height);
  expect(await page.locator('#work').evaluate(element => element.getBoundingClientRect().top + scrollY)).toBe(followingTop);
  await expect(actions).toBeHidden();

  await scrollPortrait(page, 0);
  await expect(carving).toHaveCSS('opacity', '0');
  expect(await frame.evaluate(element => element.style.getPropertyValue('--p'))).toBe('0');
  expect((await portrait.boundingBox())!.width).toBe(initial.width);
  await expect(ribbon).toBeHidden();
  await expect(actions).toBeVisible();
  await expect(actions).not.toHaveAttribute('inert');
  await expect(hero.getByRole('link', { name: 'Email me', exact: true })).toHaveAttribute('href', 'mailto:yidanshao622@gmail.com');
});

test('the portrait stickers and floating ribbon stay clear in all three languages', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator(heroSelector);
  await expect(hero).toHaveAttribute('data-framed', 'false');
  await scrollPortrait(page, 1);
  for (const [language, role, place, relocation] of [
    ['English', 'Senior Frontend Engineer', 'Munich', 'Open to relocate'],
    ['Deutsch', 'Senior Frontend-Entwicklerin', 'München', 'Offen für einen Umzug'],
    ['中文', '高级前端工程师', '慕尼黑', '可以搬迁'],
  ]) {
    await page.getByRole('group', { name: 'Website language' }).getByRole('button', { name: language, exact: true }).click();
    await expect(hero.getByText(role, { exact: true })).toHaveCount(1);
    const availability = hero.locator('[class*="availability"]');
    await expect(availability).toContainText(place);
    await expect(availability).toContainText(relocation);
    const tag = (await availability.boundingBox())!;
    const carving = (await hero.locator('[data-portrait-frame] > :first-child').boundingBox())!;
    expect(tag.y + tag.height).toBeLessThan(carving.y);
    const navigation = (await page.locator('.site-header button[aria-controls="home-section-menu"]').boundingBox())!;
    expect(tag.y > navigation.y + navigation.height || tag.x + tag.width < navigation.x).toBe(true);
    const fits = await hero.locator('[data-portrait-ribbon]').evaluate(ribbon => {
      const banner = ribbon.getBoundingClientRect();
      const sticker = document.querySelector('section[aria-labelledby="town-title"] [class*="languageCard"]')!.getBoundingClientRect();
      const words = Array.from(ribbon.querySelectorAll('li'), item => item.getBoundingClientRect());
      return {
        stickerAboveRibbon: sticker.bottom < banner.top,
        wordsOnRibbon: words.every(word => word.top >= banner.top && word.bottom <= banner.bottom && word.left >= banner.left && word.right <= banner.right),
      };
    });
    expect(fits).toEqual({ stickerAboveRibbon: true, wordsOnRibbon: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
});

test('reduced motion switches the frame at a threshold without intermediate states', async ({ page }) => {
  await page.goto('/');
  const frame = page.locator('[data-portrait-frame]');
  await expect(frame).toHaveAttribute('data-ribbon-open', 'false');
  await expect(frame.locator(':scope > :first-child')).toHaveCSS('border-image-source', 'none');
  for (const [scroll, expected] of [[.4, '0'], [.6, '1'], [1, '1'], [0, '0']] as const) {
    await scrollPortrait(page, scroll);
    await expect(frame.locator(':scope > :first-child')).toHaveCSS('border-image-source', /gilt-portrait-frame\.webp/);
    expect(await frame.evaluate(element => element.style.getPropertyValue('--p'))).toBe(expected);
    await expect(frame).toHaveAttribute('data-ribbon-open', String(expected === '1'));
  }
});
