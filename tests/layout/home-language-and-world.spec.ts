import { expect, test } from '@playwright/test';

test('switching companies keeps Experience and the following section in place', async ({ page }) => {
  await page.goto('/#career-history');
  await page.evaluate(() => document.fonts.ready);
  const experience = page.locator('#career-history');
  const picker = experience.locator('.career-history-picker');
  const measure = () => page.evaluate(() => ({
    height: document.querySelector('.career-history-browser')!.getBoundingClientRect().height,
    followingTop: document.querySelector('#skills')!.getBoundingClientRect().top + scrollY,
  }));
  for (const language of ['English', 'Deutsch', '中文']) {
    await page.getByRole('button', { name: language, exact: true }).click();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const initial = await measure();
    for (const id of ['fingard', 'longshine', 'glp', 'danzhu', 'sungrow']) {
      await picker.locator(`[aria-controls="career-experience-${id}"]`).click();
      const selected = experience.locator(`#career-experience-${id}`);
      await expect(selected).toHaveAttribute('aria-hidden', 'false');
      await expect(selected.locator('.experience-description')).toBeVisible();
      await expect(experience.locator('.career-history-detail[aria-hidden="false"]')).toHaveCount(1);
      for (const inactive of await experience.locator('.career-history-detail[aria-hidden="true"]').all()) {
        await expect(inactive).toHaveAttribute('inert', '');
        await expect(inactive).not.toBeVisible();
      }
      const current = await measure();
      expect(Math.abs(current.height - initial.height)).toBeLessThan(1);
      expect(Math.abs(current.followingTop - initial.followingTop)).toBeLessThan(1);
    }
  }
  await picker.locator('[aria-controls="career-experience-fingard"]').click();
  const active = experience.locator('#career-experience-fingard');
  const photo = active.locator('.personal-photo-trigger');
  await photo.click();
  await expect(active.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(photo).toBeFocused();
});

test('English, German and Chinese change the homepage and persist after reload', async ({ page }) => {
  await page.goto('/');
  const language = page.getByRole('group', { name: 'Website language' });
  await language.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toContainText('Projekte');
  await expect(page.locator('#about h2')).toHaveText('Über mich');
  const germanKeywords = page.getByRole('complementary', { name: 'Stichworte zu mir' });
  await expect(germanKeywords).toContainText('Sprachenlernen mit KI');
  await expect(germanKeywords).toContainText('Browser-Erweiterungen');
  await expect(germanKeywords).toContainText('Spiele für Wanderpausen');
  await page.reload();
  await expect(language.getByRole('button', { name: 'Deutsch', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await language.getByRole('button', { name: '中文', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
  await expect(page.locator('#about h2')).toHaveText('关于我');
  await expect(page.locator('.career-history-detail[aria-hidden="false"] .experience-description')).toContainText('我负责独立的 React API 平台');
  const chineseKeywords = page.getByRole('complementary', { name: '关于我的关键词' });
  await expect(chineseKeywords).toContainText('AI 语言学习');
  await expect(chineseKeywords).toContainText('浏览器扩展');
  await expect(chineseKeywords).toContainText('徒步休息时的小游戏');
  const cities = page.locator('.life-cities');
  await cities.getByRole('button', { name: /柏林/ }).click();
  await expect(cities.locator('.place-memory')).toContainText('我买了首映票');
  await language.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('complementary', { name: 'Portrait keywords' })).toContainText('AI language learning');
  await expect(cities.locator('.place-life-description')).toContainText('Berlin was my first home');
  await expect(cities.locator('.career-location-picker').getByRole('button', { name: /Berlin/ })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('the town and constellation share the selected project without resetting the camera', async ({ page }) => {
  await page.goto('/#work');
  await page.getByRole('button', { name: 'Explore The station', exact: true }).click();
  const preview = page.getByRole(page.viewportSize()!.width <= 800 ? 'dialog' : 'region', { name: 'Catch That Train!', exact: true });
  await expect(preview).toBeVisible();
  await preview.getByRole('button', { name: 'See connections', exact: true }).click();
  await expect(page.getByRole('tab', { name: 'Connections', exact: true })).toBeFocused();
  const stage = page.locator('#world-connections');
  await expect(stage).toBeVisible();
  await expect(stage.locator('[data-node-id="catch-that-train"]')).toBeVisible();
  const row = page.locator('.graph-project-entry').filter({ has: page.locator('a[href="/projects/catch-that-train"]') });
  await expect(row.locator(':scope > button')).toHaveAttribute('aria-pressed', 'true');
  await stage.getByRole('button', { name: 'Zoom in', exact: true }).click();
  const camera = await stage.locator('[data-node-id="catch-that-train"]').boundingBox();
  await page.getByRole('tab', { name: 'Town', exact: true }).click();
  await expect(stage).toBeHidden();
  await expect(page.locator('.world-current-project')).toContainText('Catch That Train!');
  await page.getByRole('tab', { name: 'Connections', exact: true }).click();
  await expect(row.locator(':scope > button')).toHaveAttribute('aria-pressed', 'true');
  await expect(stage.locator('canvas')).toHaveCount(1);
  await expect.poll(async () => {
    const current = await stage.locator('[data-node-id="catch-that-train"]').boundingBox();
    return Math.abs(current!.width - camera!.width);
  }).toBeLessThan(2);
  // The directory can also be opened beside the town; Back should restore that choice.
  await page.getByRole('tab', { name: 'Town', exact: true }).click();
  await page.getByRole('button', { name: /^All projects/ }).click();
  await row.locator('a.graph-project-case-link').click();
  await expect(page).toHaveURL('/projects/catch-that-train');
  await page.goBack();
  await expect(page.getByRole('tab', { name: 'Town', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#world-project-directory')).toBeVisible();
  await expect(row.locator(':scope > button')).toHaveAttribute('aria-pressed', 'true');
});

test('projects without a town building do not highlight an unrelated building', async ({ page }) => {
  await page.goto('/#work');
  const exploreWordweave = page.getByRole('button', { name: 'Explore Language learning with AI', exact: true });
  const highlightedBuildings = page.locator('[data-map-building="true"][aria-pressed="true"]');
  await exploreWordweave.click();
  await expect(page.locator('.world-current-project')).toContainText('Wordweave');
  await expect(highlightedBuildings).toHaveCount(0);

  await page.getByRole('button', { name: 'Explore The station', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Explore The station', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.world-current-project').getByRole('button', { name: 'Selected work', exact: true }).click();
  await exploreWordweave.click();
  await expect(page.locator('.world-current-project')).toContainText('Wordweave');
  await expect(highlightedBuildings).toHaveCount(0);
});

test('portrait shrinks, name rows scroll in opposite directions and reduced motion stays static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="town-title"]');
  const portrait = hero.locator('[data-hero-portrait]');
  const initial = (await portrait.boundingBox())!;
  expect(initial.width).toBeGreaterThan(page.viewportSize()!.width * .95);
  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>('section[aria-labelledby="town-title"]')!;
    const scene = hero.querySelector<HTMLElement>('[data-portrait-scene]')!;
    window.scrollTo({ top: (hero.offsetHeight - scene.offsetHeight) * .3, behavior: 'instant' });
  });
  // A visitor who stops halfway through the reveal can already pause the names.
  await expect(hero.getByRole('button', { name: 'Pause motion', exact: true })).toBeVisible();
  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>('section[aria-labelledby="town-title"]')!;
    const scene = hero.querySelector<HTMLElement>('[data-portrait-scene]')!;
    window.scrollTo({ top: hero.offsetHeight - scene.offsetHeight, behavior: 'instant' });
  });
  await expect.poll(async () => (await portrait.boundingBox())!.width).toBeLessThan(initial.width * .8);
  await expect(hero.getByRole('heading', { name: 'Yidan Shao' })).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Email me', exact: true })).toBeInViewport();
  await expect(page.getByRole('group', { name: 'Website language' })).toBeInViewport();
  // Names must keep moving while the visitor is not scrolling the page.
  const tracks = hero.locator('[data-name-track]');
  const positions = () => tracks.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().x));
  const start = await positions();
  const scroll = await page.evaluate(() => window.scrollY);
  await expect.poll(async () => {
    const current = await positions();
    return current[0] < start[0] - 4 && current[1] > start[1] + 4;
  }).toBe(true);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  await hero.getByRole('button', { name: 'Pause motion', exact: true }).click();
  await expect(hero.getByRole('button', { name: 'Resume motion', exact: true })).toHaveAttribute('aria-pressed', 'true');
  // CSS pause requests settle on the animation timeline before positions freeze.
  await expect.poll(() => tracks.evaluateAll(elements => elements.length > 0 && elements.every(element => {
    const animations = element.getAnimations();
    return animations.length > 0 && animations.every(animation => animation.playState === 'paused' && !animation.pending);
  }))).toBe(true);
  const paused = await positions();
  await page.evaluate(() => new Promise<void>(resolve => {
    let frames = 0;
    const next = () => ++frames === 12 ? resolve() : requestAnimationFrame(next);
    requestAnimationFrame(next);
  }));
  expect(await positions()).toEqual(paused);
  await hero.getByRole('button', { name: 'Resume motion', exact: true }).click();
  await expect.poll(async () => (await positions())[0]).toBeLessThan(paused[0] - 4);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  expect((await hero.boundingBox())!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  await expect(hero.getByRole('heading', { name: 'Yidan Shao' })).toBeInViewport();
  expect(await tracks.evaluateAll(elements => elements.flatMap(element => element.getAnimations()).filter(animation => animation.playState === 'running').length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('portrait keywords move independently, share pause controls and remain readable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="town-title"]');
  const ribbon = page.getByRole('complementary', { name: 'Portrait keywords' });
  const track = ribbon.locator('[data-keyword-track]');
  const position = () => track.evaluate(element => element.getBoundingClientRect().x);
  const waitForFrames = () => page.evaluate(() => new Promise<void>(resolve => {
    let frames = 0;
    const next = () => ++frames === 12 ? resolve() : requestAnimationFrame(next);
    requestAnimationFrame(next);
  }));

  // Let hydration finish its initial homepage scroll reset before moving away.
  await expect(hero).toHaveAttribute('data-framed', 'false');
  await ribbon.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const pause = ribbon.getByRole('button', { name: 'Pause motion', exact: true });
  await expect(pause).toBeInViewport();
  await expect(pause).toHaveText('Pause motion');
  const start = await position();
  const scroll = await page.evaluate(() => window.scrollY);
  await expect.poll(position).toBeLessThan(start - 4);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);

  // Either visible control pauses the same continuous animations.
  await pause.click();
  await expect(ribbon.getByRole('button', { name: 'Resume motion', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const paused = await position();
  await waitForFrames();
  expect(await position()).toBe(paused);
  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>('section[aria-labelledby="town-title"]')!;
    const scene = hero.querySelector<HTMLElement>('[data-portrait-scene]')!;
    window.scrollTo({ top: hero.offsetHeight - scene.offsetHeight, behavior: 'instant' });
  });
  const names = hero.locator('[data-name-track]');
  await expect(hero.getByRole('button', { name: 'Resume motion', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const namePositions = () => names.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().x));
  const pausedNames = await namePositions();
  await waitForFrames();
  expect(await namePositions()).toEqual(pausedNames);
  await hero.getByRole('button', { name: 'Resume motion', exact: true }).click();
  await expect.poll(async () => (await namePositions())[0]).toBeLessThan(pausedNames[0] - 4);
  await expect(ribbon.getByRole('button', { name: 'Pause motion', exact: true })).toHaveAttribute('aria-pressed', 'false');

  await ribbon.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const resumed = await position();
  await expect.poll(position).toBeLessThan(resumed - 4);
  // Leaving the ribbon stops its work even while the visitor has motion enabled.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(ribbon).not.toBeInViewport();
  await expect.poll(() => track.evaluate(element => element.getAnimations().some(animation => animation.playState === 'running'))).toBe(false);
  const offscreen = await position();
  await waitForFrames();
  expect(await position()).toBe(offscreen);

  // Reduced motion exposes every keyword once, without requiring a moving track.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ribbon.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const expectedKeywords = ['React & TypeScript', 'Full-stack projects', 'AI language learning', 'Browser extensions', 'Three.js & maps', 'Real-time interfaces', 'Games for hiking breaks'];
  const keywords = ribbon.getByRole('listitem');
  await expect(keywords).toHaveText(expectedKeywords);
  await expect(ribbon.locator('ul[aria-hidden="true"]')).toBeHidden();
  for (const keyword of await keywords.all()) await expect(keyword).toBeInViewport({ ratio: 1 });
  expect(await track.evaluate(element => element.getAnimations().some(animation => animation.playState === 'running'))).toBe(false);
  const reduced = await position();
  await waitForFrames();
  expect(await position()).toBe(reduced);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
