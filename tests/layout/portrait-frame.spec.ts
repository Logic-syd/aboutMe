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

test('the museum frame grows outside the portrait and disappears when scrolling back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator(heroSelector);
  const frame = page.locator('[data-portrait-frame]');
  const label = page.locator('[data-portrait-label]');
  const portrait = page.locator('[data-hero-portrait]');
  await expect(hero).toHaveAttribute('data-framed', 'false');
  const initial = (await portrait.boundingBox())!;
  const followingTop = await page.locator('#work').evaluate(element => element.getBoundingClientRect().top + scrollY);
  await expect(label).toBeHidden();

  await scrollPortrait(page, .5);
  await expect(label).toBeHidden();
  const middle = (await portrait.boundingBox())!;
  expect(middle.width).toBeLessThan(initial.width);
  const halfProgress = await frame.evaluate(element => Number(element.style.getPropertyValue('--p')));
  expect(halfProgress).toBeGreaterThan(.45);
  expect(halfProgress).toBeLessThan(.55);

  await scrollPortrait(page, .75);
  await expect(label).toBeInViewport({ ratio: .99 });
  const fadingOpacity = await label.evaluate(element => Number(getComputedStyle(element).opacity));
  expect(fadingOpacity).toBeGreaterThan(0);
  expect(fadingOpacity).toBeLessThan(1);

  await scrollPortrait(page, 1);
  await expect(label).toBeInViewport({ ratio: .99 });
  await expect(label).toHaveAttribute('aria-hidden', 'false');
  expect(await frame.evaluate(element => element.style.getPropertyValue('--p'))).toBe('1');
  const geometry = await frame.evaluate(element => {
    const photo = element.querySelector<HTMLElement>('[data-hero-portrait]')!.getBoundingClientRect();
    const wood = element.firstElementChild!.getBoundingClientRect();
    return { photo: photo.toJSON(), wood: wood.toJSON() };
  });
  expect(geometry.wood.left).toBeLessThan(geometry.photo.left);
  expect(geometry.wood.right).toBeGreaterThan(geometry.photo.right);
  expect(geometry.wood.left).toBeGreaterThanOrEqual(0);
  expect(geometry.wood.right).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(await page.locator('#work').evaluate(element => element.getBoundingClientRect().top + scrollY)).toBe(followingTop);
  await expect(hero.getByRole('link', { name: 'Email me', exact: true })).toHaveAttribute('href', 'mailto:yidanshao622@gmail.com');

  await scrollPortrait(page, 0);
  await expect(label).toBeHidden();
  expect(await frame.evaluate(element => element.style.getPropertyValue('--p'))).toBe('0');
  expect((await portrait.boundingBox())!.width).toBe(initial.width);
});

test('the exhibit label follows all three languages and stays clear of the buttons', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator(heroSelector)).toHaveAttribute('data-framed', 'false');
  await scrollPortrait(page, 1);
  const label = page.locator('[data-portrait-label]');
  for (const [language, role, place, relocation] of [
    ['English', 'Senior Frontend Engineer', 'Munich', 'Open to relocate'],
    ['Deutsch', 'Senior Frontend-Entwicklerin', 'München', 'Offen für einen Umzug'],
    ['中文', '高级前端工程师', '慕尼黑', '可以搬迁'],
  ]) {
    await page.getByRole('group', { name: 'Website language' }).getByRole('button', { name: language, exact: true }).click();
    await expect(label.locator('strong')).toHaveText('Yidan Shao');
    await expect(label.locator('span')).toHaveText([`${role} · ${place}`, relocation]);
    await expect(label).toBeInViewport({ ratio: .99 });
    const fits = await label.evaluate(element => {
      const box = element.getBoundingClientRect();
      const buttons = document.querySelector<HTMLElement>('section[aria-labelledby="town-title"] [class*="actions"]')!.getBoundingClientRect();
      return { clear: box.right <= buttons.left || box.left >= buttons.right || box.bottom <= buttons.top || box.top >= buttons.bottom, fits: element.scrollWidth <= element.clientWidth };
    });
    expect(fits.clear && fits.fits).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
});

test('reduced motion switches the frame at a threshold without intermediate states', async ({ page }) => {
  await page.goto('/');
  const frame = page.locator('[data-portrait-frame]');
  const label = page.locator('[data-portrait-label]');
  await expect(frame).toHaveAttribute('data-label-visible', 'false');
  for (const [scroll, expected] of [[.4, '0'], [.6, '1'], [1, '1'], [0, '0']] as const) {
    await scrollPortrait(page, scroll);
    expect(await frame.evaluate(element => element.style.getPropertyValue('--p'))).toBe(expected);
    await expect(label).toHaveAttribute('aria-hidden', String(expected === '0'));
  }
});
