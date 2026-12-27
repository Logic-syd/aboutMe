import { expect, test, type Page } from '@playwright/test';
import { projects } from '../../lib/projects';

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
  await expect(experience.locator('.experience-description')).toHaveText([
    /API contracts.*iSolarCloud.*staged releases/,
    /teachers.*dashboard.*exporting scores/,
    /exchange rates.*WCAG and BITV/,
    /1,000 contributors.*React components.*mentored/,
    /10 insurers.*dozens of banks.*duplicate payment submissions/,
  ]);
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

test('Technologies opens in place by keyboard and keeps the painting accessible', async ({ page }) => {
  await page.goto('/#skills');
  const skills = page.locator('#skills');
  await page.evaluate(() => document.fonts.ready);
  const groups = skills.locator('.skills-group');
  const toggle = skills.locator('summary');
  const keywords = skills.getByRole('listitem');
  await expect(toggle).toHaveAccessibleName('View full tech stack');
  await expect(skills.getByRole('heading', { level: 4 })).toHaveText([
    'Frontend', 'Architecture', 'AI & automation', 'Backend', '3D & real-time', 'Quality',
  ]);
  await expect(keywords).toHaveCount(20);
  await expect(keywords).toContainText(['React', 'TypeScript', 'Micro-frontends', 'OpenAI', 'n8n', 'Kotlin', 'Three.js', 'Playwright', 'WCAG']);
  const example = skills.getByRole('link', { name: /Merged PR #3681.*5 shortcut regression tests/ });
  await expect(example).toHaveAttribute('href', 'https://github.com/dreamshiftdev/dreamshift/pull/3681');
  await expect(example).toHaveAttribute('rel', /noopener/);
  const toggleOffset = () => toggle.evaluate(el => el.getBoundingClientRect().top - el.closest('section')!.getBoundingClientRect().top);
  const initialOffset = await toggleOffset();
  const plate = skills.locator('.skills-plate');
  const paintingOffset = () => plate.evaluate(el => el.getBoundingClientRect().top - el.closest('section')!.getBoundingClientRect().top);
  const initialPaintingOffset = await paintingOffset();
  const rowGaps = await skills.locator('.skills-overview .skills-group').evaluateAll(rows => rows.slice(1).map((row, i) =>
    row.querySelector('h4')!.getBoundingClientRect().top - rows[i].querySelector('ul')!.getBoundingClientRect().bottom
  ));
  expect(Math.min(...rowGaps), 'Neighbouring groups have space on both sides of the divider').toBeGreaterThanOrEqual(12);
  await toggle.press('Enter');
  await expect(toggle).toHaveAccessibleName('Show less');
  await expect(keywords).toHaveCount(52);
  await expect(keywords).toContainText(['Redux', 'Figma', 'REST APIs', 'OAuth 2.0', 'Chrome Extensions', 'IndexedDB', 'Leaflet', 'Docker', 'Self-hosting', 'Core Web Vitals']);
  expect(await toggleOffset()).toBeCloseTo(initialOffset, 0);
  const extra = (await skills.locator('.skills-extra').boundingBox())!;
  const art = (await plate.boundingBox())!;
  if (page.viewportSize()!.width <= 800) {
    expect(extra.y + extra.height).toBeLessThan(art.y);
  } else {
    expect(await paintingOffset()).toBeCloseTo(initialPaintingOffset, 0);
    const frame = (await skills.locator('.skills-painting').boundingBox())!;
    expect(frame.width, 'The desktop frame spans at least 32% of the index').toBeGreaterThanOrEqual(extra.width * .32);
    expect(extra.y).toBeGreaterThan(art.y + art.height);
    expect(extra.x + extra.width).toBeCloseTo(art.x + art.width, 0);
  }
  expect(await groups.evaluateAll(items => items.flatMap(group => {
    const bounds = group.getBoundingClientRect();
    return [...group.querySelectorAll('h4, ul, li, a')].filter(item => {
      const { left, right, width, top, bottom } = item.getBoundingClientRect();
      return !width || left < Math.max(0, bounds.left) - 1 || right > Math.min(innerWidth, bounds.right) + 1
        || top < bounds.top - 1 || bottom > bounds.bottom + 1
        || item.scrollWidth > item.clientWidth + 1 || item.scrollHeight > item.clientHeight + 1;
    }).map(item => item.textContent);
  }))).toEqual([]);
  await page.keyboard.press('Space');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAccessibleName('View full tech stack');
  await expect(keywords).toHaveCount(20);
  expect(await toggleOffset()).toBeCloseTo(initialOffset, 0);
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
  const toggle = page.locator('#skills summary');
  const checkWorkLayout = async () => {
    const bounds = await page.locator('#work').evaluate(async work => {
      await document.fonts.ready;
      return {
        casesBottom: work.querySelector('.town-guide')!.getBoundingClientRect().bottom - work.getBoundingClientRect().top,
        skillsHeight: work.querySelector('#skills')!.getBoundingClientRect().height,
      };
    });
    const { width, height } = page.viewportSize()!;
    expect(bounds.casesBottom, 'Four highlights fit after View projects').toBeLessThanOrEqual(height);
    if (width > 800) expect(bounds.skillsHeight, 'Skills and painting fit below the header').toBeLessThanOrEqual(height - 64);
  };
  const historicalNote = page.locator('#skills .skills-note');
  await page.goto('/');
  await expandPortraitRibbon(page);
  await checkWorkLayout();
  await expect(historicalNote).toContainText('About 263 years after the invention of the spinning jenny');
  const language = page.getByRole('group', { name: 'Website language' });
  await language.getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('#home-section-menu nav')).toContainText('Projekte');
  await expect(historicalNote).toContainText('Rund 263 Jahre nach der Erfindung der Spinning Jenny');
  await expect(page.locator('#about h2')).toHaveText('Über mich');
  await expect(page.locator('#tanzania .outside-work-story p')).toHaveText([/Muttersprache/, /Schulmaterial/]);
  await expect(page.locator('[data-feature-track]').last()).toContainText('KI-Engineering');
  await expect(page.locator('.town-projects-link')).toHaveText(`Alle ${projects.length} Projekte`);
  await expect(page.locator('.town-case p')).toHaveText([/Frontend-Rollout in Europa.*HTTP\s200/, /Chrome-Erweiterung.*Web-App.*Englisch/, /2 auf 8 Kameras.*Freigabe/, /Studiengänge.*rund 6 Wochen/]);
  await expect(page.locator('#career-experience-sungrow .experience-description')).toContainText('API-Verträge');
  await expect(page.locator('.skills-example')).toContainText('5 Regressionstests');
  await expect(toggle).toHaveAccessibleName('Gesamten Tech-Stack anzeigen');
  await toggle.click();
  await expect(toggle).toHaveAccessibleName('Weniger anzeigen');
  await expect(page.locator('#skills details').getByRole('listitem')).toContainText(['LLM-API-Integration', 'Chrome-Erweiterungen', 'Self-Hosting']);
  await checkWorkLayout();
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
  await expect(page.locator('.career-history-detail[aria-hidden="false"] .experience-description')).toHaveText(/前端交付.*接口约定.*分阶段发布/);
  await expect(page.locator('.skills-example')).toContainText('5 个快捷键冲突回归测试');
  await expect(toggle).toHaveAccessibleName('查看完整技术栈');
  await toggle.click();
  await expect(toggle).toHaveAccessibleName('收起技术栈');
  await expect(page.locator('#skills details').getByRole('listitem')).toContainText(['大模型 API 集成', 'Chrome 扩展', '自托管部署']);
  await expect(page.locator('.skills-group h4')).toHaveText(['前端', '前端架构', 'AI 与自动化', '后端', '3D 与实时交互', '质量保障', '界面与设计', '接口与数据', '移动端与浏览器扩展', '图形与地图', '交付与监控']);
  await expect(page.locator('[data-feature-track]').last()).toContainText('AI 工程');
  await expect(page.locator('.town-projects-link')).toHaveText(`全部 ${projects.length} 个项目`);
  await checkWorkLayout();
  await expect(page.locator('.town-case p')).toHaveText([/欧洲站的前端交付.*HTTP\s200.*业务错误/, /Chrome 插件.*网站.*保留多少英文/, /2 路扩到 8 路.*资源释放.*卡顿/, /三维关系图.*约 6 周/]);
  const chineseKeywords = page.getByRole('complementary', { name: '关于我的关键词' });
  await expect(chineseKeywords).toContainText('可再生能源');
  await expect(chineseKeywords).toContainText('AI 与教育');
  const cities = page.locator('.life-cities');
  await cities.getByRole('button', { name: /柏林/ }).click();
  await expect(cities.locator('.place-memory')).toContainText('我买了首映票');
  await revealPhoneNav(page);
  await language.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(toggle).toHaveAccessibleName('Show less');
  await checkWorkLayout();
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
  await expect(page.locator('.world-heading .town-projects-link')).toHaveAccessibleName(`All ${projects.length} projects`);
  await expect(page.locator('.town-case h3')).toHaveText(['Sungrow API portal', 'Weavie', 'AI sports assessment', '3D curriculum explorer']);
  await expect(page.locator('.town-case p')).toHaveText([/frontend delivery for Europe.*business errors.*HTTP 200/, /Chrome extension.*web reader.*how much English/, /2 to 8 cameras.*fix video freezes.*cleanup/, /courses shared across majors.*about 6 weeks/]);
  await expect(page.locator('.town-tech')).toHaveText(['React · TypeScript', 'Chrome MV3 · Next.js · OpenAI', 'WebSocket · Canvas', 'React · Three.js']);
  const links = page.locator('.town-case');
  expect(await links.evaluateAll(items => items.map(item => item.getAttribute('href')))).toEqual([
    '/projects/view/renewable-energy-api#reader-renewable-energy-api-demo',
    '/projects/view/weavie',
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
