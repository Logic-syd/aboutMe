import { expect, test, type Page } from '@playwright/test';

async function revealPhoneNav(page: Page) {
  if (page.viewportSize()!.width > 800) return;
  await page.evaluate(() => window.scrollBy({ top: -50, behavior: 'instant' }));
  await expect(page.getByRole('group', { name: 'Website language' })).toBeInViewport();
}

async function expandPortraitRibbon(page: Page) {
  const hero = page.locator('section[aria-labelledby="town-title"]');
  await expect(hero).toHaveAttribute('data-actions-visible', /true|false/);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await hero.evaluate(element => {
    const cover = element as HTMLElement;
    const scene = cover.querySelector<HTMLElement>('[data-portrait-scene]')!;
    window.scrollTo({ top: cover.offsetTop + (cover.offsetHeight - scene.offsetHeight || scene.offsetHeight * .44), behavior: 'instant' });
  });
  await expect(page.locator('[data-portrait-ribbon]')).toHaveAttribute('aria-hidden', 'false');
}

test('Experience links follow the story while desktop company tabs stay in place', async ({ page }) => {
  await page.goto('/#career-history');
  await page.evaluate(() => document.fonts.ready);
  // The browser can follow the fragment before the mobile scroll listener
  // mounts. Wait for its initial reading position before reversing direction.
  if (page.viewportSize()!.width <= 800) {
    await expect(page.locator('header.site-header')).toHaveAttribute('data-reading', /^(up|down)$/);
  }
  const experience = page.locator('#career-history');
  const picker = experience.locator('.career-history-picker');
  const measure = () => page.evaluate(() => ({
    height: document.querySelector('.career-history-browser')!.getBoundingClientRect().height,
    followingTop: document.querySelector('#skills')!.getBoundingClientRect().top + scrollY,
  }));
  for (const language of ['English', 'Deutsch', '中文']) {
    await revealPhoneNav(page);
    await page.getByRole('button', { name: language, exact: true }).click();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const initial = await measure();
    for (const id of ['fingard', 'longshine', 'glp', 'danzhu', 'sungrow']) {
      const company = picker.locator(`[aria-controls="career-experience-${id}"]`);
      await company.click();
      await expect(company).toHaveAttribute('aria-pressed', 'true');
      const [name, city] = await company.locator('strong, span').evaluateAll(items => items.map(item => {
        const { left, right, top, height } = item.getBoundingClientRect();
        return { left, right, centerY: top + height / 2, text: item.textContent! };
      }));
      expect(name.right).toBeLessThan(city.left);
      expect(Math.abs(name.centerY - city.centerY)).toBeLessThan(1);
      const selected = experience.locator(`#career-experience-${id}`);
      await expect(selected).toHaveAttribute('aria-hidden', 'false');
      await expect(selected).toHaveAccessibleName(`${name.text} ${city.text}`);
      await expect(selected.getByRole('heading')).not.toContainText(name.text);
      await expect(selected.locator('.experience-description')).toBeVisible();
      await expect(experience.locator('.career-history-detail[aria-hidden="false"]')).toHaveCount(1);
      for (const inactive of await experience.locator('.career-history-detail[aria-hidden="true"]').all()) {
        await expect(inactive).toHaveAttribute('inert', '');
        await expect(inactive).not.toBeVisible();
      }
      const spacing = await selected.evaluate(element => {
        const description = element.querySelector('.experience-description')!.getBoundingClientRect();
        const link = element.querySelector('.experience-case-link')!.getBoundingClientRect();
        const story = element.querySelector('.career-history-story')!.getBoundingClientRect();
        return { linkGap: link.top - description.bottom, trailingSpace: element.getBoundingClientRect().bottom - story.bottom };
      });
      expect(spacing.linkGap).toBeGreaterThanOrEqual(12);
      expect(spacing.linkGap).toBeLessThanOrEqual(24);
      if (page.viewportSize()!.width > 800) {
        const current = await measure();
        expect(Math.abs(current.height - initial.height)).toBeLessThan(1);
        expect(Math.abs(current.followingTop - initial.followingTop)).toBeLessThan(1);
      } else {
        expect(spacing.trailingSpace).toBeGreaterThanOrEqual(0);
        expect(spacing.trailingSpace).toBeLessThanOrEqual(24);
      }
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

test('Technologies keeps each group readable and returns focus after viewing the painting', async ({ page }) => {
  await page.goto('/#skills');
  const skills = page.locator('#skills');
  await page.evaluate(() => document.fonts.ready);
  const groups = skills.locator('.skills-group');
  await expect(groups).toHaveCount(4);
  expect(await groups.evaluateAll(items => items.flatMap(group => {
    const bounds = group.getBoundingClientRect();
    return [...group.querySelectorAll('h4, ul, li')].filter(item => {
      const { left, right, width, top, bottom } = item.getBoundingClientRect();
      return !width || left < Math.max(0, bounds.left) - 1 || right > Math.min(innerWidth, bounds.right) + 1
        || top < bounds.top - 1 || bottom > bounds.bottom + 1
        || item.scrollWidth > item.clientWidth + 1 || item.scrollHeight > item.clientHeight + 1;
    }).map(item => item.textContent);
  }))).toEqual([]);
  const painting = skills.getByRole('button', { name: 'View painting: The Geographer' });
  await painting.click();
  const viewer = skills.getByRole('dialog');
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole('link')).toHaveAttribute('href', 'https://sammlung.staedelmuseum.de/en/work/the-geographer');
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(painting).toBeFocused();
});

test('English, German and Chinese change the homepage and persist after reload', async ({ page }) => {
  await page.goto('/');
  await expandPortraitRibbon(page);
  const language = page.getByRole('group', { name: 'Website language' });
  await language.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('#home-section-menu nav')).toContainText('Projekte');
  await expect(page.locator('#about h2')).toHaveText('Über mich');
  await expect(page.locator('#tanzania .outside-work-story p')).toHaveText([/Muttersprache/, /Schulmaterial/]);
  const germanKeywords = page.getByRole('complementary', { name: 'Stichworte zu mir' });
  await expect(germanKeywords).toContainText('KI-Anwendungen');
  await expect(germanKeywords).toContainText('Browser-Erweiterungen');
  await page.reload();
  await expandPortraitRibbon(page);
  await expect(language.getByRole('button', { name: 'Deutsch', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await language.getByRole('button', { name: '中文', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
  await expect(page.locator('#about h2')).toHaveText('关于我');
  await expect(page.locator('#tanzania .outside-work-story p')).toHaveText([/母语/, /文具/]);
  await expect(page.locator('.career-history-detail[aria-hidden="false"] .experience-description')).toContainText('我负责独立的 React API 平台');
  const chineseKeywords = page.getByRole('complementary', { name: '关于我的关键词' });
  await expect(chineseKeywords).toContainText('AI 应用');
  await expect(chineseKeywords).toContainText('浏览器扩展');
  const cities = page.locator('.life-cities');
  await cities.getByRole('button', { name: /柏林/ }).click();
  await expect(cities.locator('.place-memory')).toContainText('我买了首映票');
  await revealPhoneNav(page);
  await language.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('complementary', { name: 'Portrait keywords' })).toContainText('AI applications');
  await expect(cities.locator('.place-life-description')).toContainText('Berlin was my first home');
  await expect(cities.locator('.career-location-picker').getByRole('button', { name: /Berlin/ })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('Projects navigation reaches the town before the collection', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Navigation menu', exact: true }).focus();
  await page.keyboard.press('Enter');
  const navigation = page.getByRole('navigation', { name: 'Main navigation', exact: true });
  await expect(navigation.getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('href', '#work');
  await navigation.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page).toHaveURL('/#work');
  await expect(page.locator('#work-title')).toBeInViewport();
  await expect(page.locator('#home-section-menu a[href="#about"]')).toHaveAttribute('href', '#about');
  await expect(page.locator('.work-section-links')).toHaveCount(0);
  await expect(page.locator('#project-explorer canvas')).toHaveCount(0);
  await expect(page.locator('.town-guide a')).toHaveAccessibleName(/^All projects/);
  await expect(page.locator('.town-guide p')).toHaveCount(1);
  await page.locator('.town-projects-link').click();
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('#catalog-title')).toBeVisible();
});

test('portrait shrinks, name rows scroll in opposite directions and reduced motion stays static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="town-title"]');
  const portrait = hero.locator('[data-hero-portrait]');
  const initial = (await portrait.boundingBox())!;
  expect(initial.width).toBeGreaterThan(page.viewportSize()!.width * .95);
  await expect(hero.getByText('Senior Frontend Engineer', { exact: true })).toBeVisible();
  await expect(hero.getByText('AI applications & full-stack projects', { exact: true })).toHaveCount(0);
  await expect(hero.getByText('Based in Munich, Germany. Open to relocate.', { exact: true })).toBeVisible();
  await expect(hero.locator('a[href="#languages"]')).toBeVisible();
  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>('section[aria-labelledby="town-title"]')!;
    const scene = hero.querySelector<HTMLElement>('[data-portrait-scene]')!;
    window.scrollTo({ top: (hero.offsetHeight - scene.offsetHeight) * .3, behavior: 'instant' });
  });
  await expect(hero.getByRole('button', { name: /Pause motion|Resume motion/ })).toHaveCount(0);
  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>('section[aria-labelledby="town-title"]')!;
    const scene = hero.querySelector<HTMLElement>('[data-portrait-scene]')!;
    window.scrollTo({ top: hero.offsetHeight - scene.offsetHeight, behavior: 'instant' });
  });
  await expect.poll(async () => (await portrait.boundingBox())!.width).toBeLessThan(initial.width * .8);
  await expect(hero.getByRole('heading', { name: 'Yidan Shao' })).toBeVisible();
  await expect(hero.locator('[data-hero-actions]')).toBeHidden();
  await expect(hero.locator('[data-hero-actions]')).toHaveAttribute('inert', '');
  await expect(hero.locator('[data-portrait-ribbon]')).toBeInViewport();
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
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  expect((await hero.boundingBox())!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  await expect(hero.getByRole('heading', { name: 'Yidan Shao' })).toBeInViewport();
  expect(await tracks.evaluateAll(elements => elements.flatMap(element => element.getAnimations()).filter(animation => animation.playState === 'running').length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('the skills ribbon has one static copy and every keyword remains readable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="town-title"]');
  const ribbon = page.locator('[data-portrait-ribbon]');

  // Let hydration finish its initial homepage scroll reset before moving away.
  await expect(hero).toHaveAttribute('data-framed', 'false');
  await expandPortraitRibbon(page);
  await expect(ribbon.getByRole('button', { name: /Pause motion|Resume motion/ })).toHaveCount(0);
  const expectedKeywords = ['React & TypeScript', 'Full-stack projects', 'AI applications', 'Browser extensions', 'Three.js & maps'];
  const keywords = ribbon.getByRole('listitem');
  await expect(keywords).toHaveText(expectedKeywords);
  for (const preference of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion: preference });
    await expandPortraitRibbon(page);
    for (const keyword of await keywords.all()) await expect(keyword).toBeInViewport({ ratio: .99 });
    expect(await ribbon.evaluate(element => element.getAnimations({ subtree: true }).filter(animation => animation.playState === 'running').length)).toBe(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
