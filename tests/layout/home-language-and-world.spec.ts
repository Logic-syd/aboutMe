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
  await expect(picker.locator('button span')).toHaveText([
    '04/2026 – 12/2026', '05/2023 – 04/2024', '07/2022 – 03/2023', '01/2021 – 07/2022', '03/2018 – 01/2021',
  ]);
  await expect(experience.locator('.career-role').first()).toHaveText('Senior Frontend Engineer · Munich');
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
      const [name, dates] = await company.locator('strong, span').evaluateAll(items => items.map(item => {
        const { left, right, top, height } = item.getBoundingClientRect();
        return { left, right, centerY: top + height / 2, text: item.textContent! };
      }));
      expect(name.right).toBeLessThan(dates.left);
      expect(Math.abs(name.centerY - dates.centerY)).toBeLessThan(1);
      const selected = experience.locator(`#career-experience-${id}`);
      await expect(selected).toHaveAttribute('aria-hidden', 'false');
      await expect(selected).toHaveAccessibleName(`${name.text} ${dates.text}`);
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
  await expect(groups.locator('h4')).toHaveText(['Frontend', 'AI & automation', 'Backend', '3D & real-time', 'Mobile & extensions', 'Design & testing']);
  await expect(groups.nth(1)).toContainText('n8n');
  await expect(skills).toContainText('Figma');
  expect(await groups.evaluateAll(items => items.flatMap(group => {
    const bounds = group.getBoundingClientRect();
    return [...group.querySelectorAll('h4, ul, li')].filter(item => {
      const { left, right, width, top, bottom } = item.getBoundingClientRect();
      return !width || left < Math.max(0, bounds.left) - 1 || right > Math.min(innerWidth, bounds.right) + 1
        || top < bounds.top - 1 || bottom > bounds.bottom + 1
        || item.scrollWidth > item.clientWidth + 1 || item.scrollHeight > item.clientHeight + 1;
    }).map(item => item.textContent);
  }))).toEqual([]);
  const painting = skills.getByRole('button', { name: 'View painting: Weaver' });
  await painting.click();
  const viewer = skills.getByRole('dialog');
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole('img', { name: /wooden loom/ })).toHaveAttribute('data-ready', 'true');
  await expect(viewer).toContainText('Vincent van Gogh, 1884');
  await expect(viewer.getByRole('link')).toHaveAttribute('href', 'https://collections.mfa.org/objects/33610');
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(painting).toBeFocused();
});

test('English, German and Chinese change the homepage and persist after reload', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T00:00:00Z'));
  const historicalNote = page.locator('#skills .skills-note');
  await page.goto('/');
  await expandPortraitRibbon(page);
  await expect(historicalNote).toContainText('About 263 years after the invention of the spinning jenny');
  const language = page.getByRole('group', { name: 'Website language' });
  await language.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('#home-section-menu nav')).toContainText('Projekte');
  await expect(historicalNote).toContainText('Rund 263 Jahre nach der Erfindung der Spinning Jenny');
  await expect(page.locator('#about h2')).toHaveText('Über mich');
  await expect(page.locator('#tanzania .outside-work-story p')).toHaveText([/Muttersprache/, /Schulmaterial/]);
  await expect(page.locator('[data-feature-track]').last()).toContainText('KI-Engineering');
  await expect(page.locator('.town-case p')).toHaveText([/Frontend-Rollout in Europa.*API- und Netzwerkfehler/, /Abbruch.*Checkpoint.*7 weitere Modellaufrufe/, /2 auf 8 Kameras.*Bildaussetzer/, /Frontend.*rund 6 Wochen/]);
  const germanKeywords = page.getByRole('complementary', { name: 'Stichworte zu mir' });
  await expect(germanKeywords).toContainText('Erneuerbare Energien');
  await expect(germanKeywords).toContainText('KI & Bildung');
  await page.reload();
  await expandPortraitRibbon(page);
  await expect(language.getByRole('button', { name: 'Deutsch', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await language.getByRole('button', { name: '中文', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
  await expect(historicalNote).toHaveText('珍妮机问世已有约 263 年，\n但服装制造业仍然是劳动密集型产业。');
  await expect(page.locator('#about h2')).toHaveText('关于我');
  await expect(page.locator('#tanzania .outside-work-story p')).toHaveText([/母语/, /文具/]);
  await expect(page.locator('.career-history-detail[aria-hidden="false"] .experience-description')).toContainText('我负责独立的 React API 平台');
  await expect(page.locator('[data-feature-track]').last()).toContainText('AI 工程');
  await expect(page.locator('.town-case p')).toHaveText([/欧洲站前端上线.*接口错误和网络故障/, /中断.*断点.*追加 7 次模型调用/, /2 路扩到 8 路.*卡顿/, /负责.*前端.*约 6 周/]);
  const chineseKeywords = page.getByRole('complementary', { name: '关于我的关键词' });
  await expect(chineseKeywords).toContainText('可再生能源');
  await expect(chineseKeywords).toContainText('AI 与教育');
  const cities = page.locator('.life-cities');
  await cities.getByRole('button', { name: /柏林/ }).click();
  await expect(cities.locator('.place-memory')).toContainText('我买了首映票');
  await revealPhoneNav(page);
  await language.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('complementary', { name: 'Portrait keywords' })).toContainText('AI & Education');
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
  await expect(page.locator('.world-heading .town-projects-link')).toHaveAccessibleName('All projects');
  await expect(page.locator('.town-case p')).toHaveText([/led Sungrow’s European frontend launch.*API and network errors/, /failed publishing run.*checkpoint.*7 more model calls/, /fix video freezes.*2 to 8 camera feeds/, /built the frontend.*about 6 weeks/]);
  await expect(page.locator('.town-tech')).toHaveText(['React · TypeScript', 'TypeScript · OpenAI · Zod', 'WebSocket · Canvas', 'React · Three.js']);
  const links = page.locator('.town-case');
  expect(await links.evaluateAll(items => items.map(item => item.getAttribute('href')))).toEqual([
    '/projects/view/renewable-energy-api#reader-renewable-energy-api-demo',
    '/projects/view/weavie#reader-wordweave-recovery',
    '/projects/view/sports-education#reader-sports-education-scaling',
    '/projects/view/medical-curriculum#reader-medical-curriculum-approach',
  ]);
  await page.locator('.town-projects-link').click();
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('#catalog-title')).toBeVisible();
});

test('portrait shrinks, project features scroll in opposite directions and reduced motion stays static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="town-title"]');
  await expect(hero).toHaveAttribute('data-features-running', 'true');
  const tracks = hero.locator('[aria-hidden="true"] [data-feature-track]');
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
  // The text should already be moving during a short initial scroll.
  await expect.poll(() => tracks.first().evaluate(track =>
    Number(getComputedStyle(track.parentElement!.parentElement!).opacity)
  )).toBeGreaterThan(.4);
  for (const track of await tracks.all()) {
    await expect(track).toHaveCSS('animation-play-state', 'running');
    await expect(track).toHaveCSS('animation-timing-function', 'linear');
    const [first, repeat] = await track.evaluate(element => Array.from(element.children, run => ({
      text: run.textContent, width: run.getBoundingClientRect().width,
    })));
    expect(first.text).toEqual(repeat.text);
    expect(first.width).toBeCloseTo(repeat.width, 2);
    expect(Math.round(first.width)).toBeGreaterThanOrEqual(page.viewportSize()!.width);
  }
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
  await expect(tracks).toHaveText([
    /React & TypeScript.*Component Architecture.*Rendering Performance.*API Integration/,
    /AI Engineering.*Workflow Automation.*Real-Time Systems.*UI\/UX Design/,
  ]);
  await expect(tracks.first()).not.toContainText('Yidan');
  await expect(tracks.last()).not.toContainText('Shao');
  // Both rows keep moving while the page itself stays still.
  const positions = () => tracks.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().x));
  const start = await positions();
  const scroll = await page.evaluate(() => window.scrollY);
  await expect.poll(async () => {
    const current = await positions();
    return current[0] < start[0] - 24 && current[1] > start[1] + 24;
  }).toBe(true);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  expect((await hero.boundingBox())!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  await expect(hero.getByRole('heading', { name: 'Yidan Shao' })).toBeInViewport();
  expect(await tracks.evaluateAll(elements => elements.flatMap(element => element.getAnimations()).filter(animation => animation.playState === 'running').length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('the industry ribbon has one static copy and every keyword remains readable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="town-title"]');
  const ribbon = page.locator('[data-portrait-ribbon]');

  // Let hydration finish its initial homepage scroll reset before moving away.
  await expect(hero).toHaveAttribute('data-framed', 'false');
  await expandPortraitRibbon(page);
  await expect(ribbon.getByRole('button', { name: /Pause motion|Resume motion/ })).toHaveCount(0);
  const expectedKeywords = ['Renewable Energy', 'FinTech', 'Smart Cities', 'AI & Education'];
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
