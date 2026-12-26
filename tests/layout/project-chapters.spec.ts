import { expect, test, type Locator, type Page } from '@playwright/test';
import { isHighlighted } from '../../lib/project-catalog';
import { projectPath } from '../../lib/project-address';
import { projects } from '../../lib/projects';
import { coreTechnologies, siteUrl } from '../../lib/profile';
import { heroPhoto } from '../../lib/about';

async function expectCompleteScreens(page: Page) {
  const issues = await page.evaluate(() => {
    const issues: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('Page overflows horizontally');
    const heading = document.querySelector('.reader-heading');
    if (heading) {
      const planet = heading.querySelector('.project-planet')!.getBoundingClientRect();
      for (const element of heading.querySelectorAll('p, h1, h2, button')) {
        const box = element.getBoundingClientRect();
        if (box.left < planet.right && box.right > planet.left && box.top < planet.bottom && box.bottom > planet.top) {
          issues.push(`Planet overlaps ${element.tagName} in the project heading`);
        }
      }
    }
    if (innerWidth <= 800) return issues;
    const screens = [...document.querySelectorAll<HTMLElement>('[data-case-screen]')];
    for (const screen of screens) {
      const bounds = screen.getBoundingClientRect();
      const expected = screen.dataset.caseScreen === 'intro' ? innerHeight - 64 : innerHeight;
      if (bounds.height > expected + 2) issues.push(`${screen.id || 'intro'}: exceeds the desktop reading budget (${Math.round(bounds.height)} > ${expected})`);
      const heading = screen.querySelector('.case-screen-heading');
      const body = screen.querySelector('.case-screen-body');
      const first = body?.firstElementChild;
      if (heading && first && first.getBoundingClientRect().top - heading.getBoundingClientRect().bottom > 32) issues.push(`${screen.id}: empty gap between heading and content`);
      if (screen.dataset.caseScreen === 'intro') {
        const style = getComputedStyle(screen);
        const children = [...screen.children];
        const used = children.reduce((sum, child) => sum + child.getBoundingClientRect().height, 0) + Math.max(0, children.length - 1) * parseFloat(style.rowGap || '0') + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
        if (bounds.height - used > 8) issues.push('Intro contains artificial empty space');
      }
      // Headings, full media frames and tool panels must fit together, including after a selection.
      for (const child of [...screen.children, ...screen.querySelectorAll('.case-screen-body > *')]) {
        const rect = child.getBoundingClientRect();
        if (rect.bottom > bounds.bottom + 2 || rect.top < bounds.top - 2) issues.push(`${screen.id || 'intro'}: ${child.className} crosses chapter boundary`);
      }
      for (const panel of screen.querySelectorAll<HTMLElement>('.case-note-panel')) {
        if (panel.scrollHeight > panel.clientHeight + 2) issues.push(`${screen.id}: prose needs scrolling`);
      }
    }
    return issues;
  });
  expect(issues).toEqual([]);
}

async function expectDemoFits(demo: Locator) {
  const issues = await demo.evaluate(element => {
    const issues: string[] = [];
    if (element.scrollWidth > element.clientWidth + 1) issues.push('Tool overflows horizontally');
    if (innerWidth <= 800) return issues;
    const chapter = element.closest('[data-case-screen]')!.getBoundingClientRect();
    const bounds = element.getBoundingClientRect();
    if (bounds.bottom > chapter.bottom + 2) issues.push('Tool crosses chapter boundary');
    if (element.getAttribute('data-case-demo') === 'sports') {
      const panel = element.querySelector<HTMLElement>('[class*="sidePanel"]')!;
      if (panel.scrollHeight > panel.clientHeight + 1) issues.push('Sports controls and three results need internal scrolling');
      if (panel.scrollWidth > panel.clientWidth + 1) issues.push('Sports controls and results overflow horizontally');
      for (const child of panel.children) {
        if (child.getBoundingClientRect().bottom > panel.getBoundingClientRect().bottom + 1) issues.push('Sports results cross the panel boundary');
      }
    }
    for (const child of element.children) {
      if (child.getBoundingClientRect().bottom > bounds.bottom + 2) issues.push('Tool panel crosses frame boundary');
    }
    for (const card of element.querySelectorAll('[class*="empty"], [class*="verify"], [class*="failure"], [class*="preparing"]')) {
      const cardBounds = card.getBoundingClientRect();
      for (const child of card.children) {
        if (child.getBoundingClientRect().bottom > cardBounds.bottom + 2) issues.push('Card contents overlap the following block');
      }
    }
    return issues;
  });
  expect(issues).toEqual([]);
}

// Every project is read in the collection; inspect all tabs and chapter topics.
for (const project of projects) {
  test(`${project.slug}: complete chapters and readable alternatives`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`/projects#${project.slug}`);
    const reader = page.locator(`#reader-${project.slug}`);
    await expect(reader).toBeVisible();
    await expect(reader.getByRole('heading', { name: project.title, exact: true })).toBeVisible();
    const url = siteUrl + projectPath(project.slug);
    await expect(page.locator('head link[rel=canonical]')).toHaveAttribute('href', isHighlighted(project.slug) ? url : `${siteUrl}/projects`);
    await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute('content', url);
    await expect(reader.getByRole('link', { name: /Full case study|Open standalone page/ })).toHaveCount(0);
    await expectCompleteScreens(page);

    const checkContent = async () => {
      expect(await reader.locator('[data-case-screen="chapter"]').count()).toBeGreaterThan(0);
      for (const notes of await reader.locator('.case-notes').all()) {
        const tabs = notes.getByRole('tab');
        const initialHeight = await notes.evaluate(element => element.getBoundingClientRect().height);
        for (const tab of await tabs.all()) {
          await tab.click();
          await expect(tab).toHaveAttribute('aria-selected', 'true');
          await expect(notes.getByRole('tabpanel')).toBeVisible();
          expect(Math.abs(await notes.evaluate(element => element.getBoundingClientRect().height) - initialHeight), 'Topic selections keep the chapter stable').toBeLessThan(2);
          if (await tabs.count() > 1) await expect(notes.locator('.case-note-panel[aria-hidden=true]').first()).toHaveAttribute('inert', '');
          await expectCompleteScreens(page);
        }
        await tabs.first().focus();
        await page.keyboard.press('End');
        await expect(tabs.last()).toBeFocused();
      }
      for (const group of await reader.locator('.case-media-tabs, .reader-image-picker, [aria-label="Explore iSolarCloud product screens"]').all()) {
        for (const button of await group.getByRole('button').all()) {
          await button.click();
          await expect(button).toHaveAttribute('aria-pressed', 'true');
          await expectCompleteScreens(page);
        }
      }
      for (const image of await reader.locator('.case-gallery-view img, .case-mobile-screen img, .case-portrait-grid img, .reader-screen img, figure[class*="productFigure"] img').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
        expect(await image.evaluate(element => getComputedStyle(element).objectFit)).toBe('contain');
        await expect(image.locator('..')).toHaveAttribute('target', '_blank');
      }
      await expectCompleteScreens(page);
    };
    const views = reader.getByRole('tablist', { name: 'Project details', exact: true });
    if (await views.count()) for (const tab of await views.getByRole('tab').all()) { await tab.click(); await checkContent(); }
    else await checkContent();

    await reader.locator('.reader-close').click();
    await expect(page.locator(`#open-${project.slug}`)).toBeFocused();
    await expect(page).toHaveURL('/projects');
    expect(errors).toEqual([]);
  });
}

test('Catch That Train shows all portrait screenshots without switching', async ({ page }) => {
  await page.goto('/projects#catch-that-train');
  await page.locator('#reader-catch-that-train').getByRole('tab', { name: 'Screenshots', exact: true }).click();
  const gallery = page.locator('#reader-catch-that-train-screens');
  await expect(gallery.locator('img')).toHaveCount(3);
  await expect(gallery.getByRole('button')).toHaveCount(0);
  await expect(page.locator('#mobile-screens')).toHaveCount(0);
  const frames = await gallery.locator('figure').evaluateAll(figures => figures.map(figure => {
    const bounds = figure.getBoundingClientRect();
    const image = figure.querySelector('img')!;
    const caption = figure.querySelector('figcaption')!.getBoundingClientRect();
    return { x: bounds.x, y: bounds.y, right: bounds.right, bottom: bounds.bottom,
      portrait: image.width < image.height, captionBelow: caption.top >= image.getBoundingClientRect().bottom,
      captionFits: caption.bottom <= bounds.bottom + 1 };
  }));
  for (const frame of frames) {
    expect(frame.portrait && frame.captionBelow && frame.captionFits).toBe(true);
  }
  for (let i = 1; i < frames.length; i++) {
    if (page.viewportSize()!.width > 800) {
      expect(Math.abs(frames[i].y - frames[0].y)).toBeLessThan(1);
      expect(frames[i].x).toBeGreaterThan(frames[i - 1].right);
    } else {
      expect(frames[i].y).toBeGreaterThan(frames[i - 1].bottom);
    }
  }
  await expectCompleteScreens(page);
});

test('Pfand Pause presents the 2.0 release with separate desktop and mobile captures', async ({ page }) => {
  await page.goto('/projects#pfand-pause');
  const reader = page.locator('#reader-pfand-pause');
  await expect(reader.locator('.reader-heading h2')).toContainText('Pfand Pause 2.0');
  await reader.getByRole('tab', { name: 'Project outcome', exact: true }).click();
  await expect(reader).toContainText('English, German and Chinese');
  for (const [tab, id, selection, orientation, file] of [
    ['Screenshots', 'screens', 'Packaging guide', 'landscape', 'pfand-pause-v2-desktop-recycling'],
    ['Mobile interface', 'mobile', 'Touch puzzle', 'portrait', 'pfand-pause-v2-mobile-game'],
  ]) {
    await reader.getByRole('tab', { name: tab, exact: true }).click();
    const chapter = reader.locator(`#reader-pfand-pause-${id}`);
    await expect(chapter.locator('img')).toHaveCount(1);
    await chapter.getByRole('button', { name: selection, exact: true }).click();
    const image = chapter.locator('img');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth > element.naturalHeight ? 'landscape' : 'portrait')).toBe(orientation);
    const bounds = await chapter.locator('figure').evaluate(figure => {
      const image = figure.querySelector('img')!.getBoundingClientRect();
      const caption = figure.querySelector('figcaption')!.getBoundingClientRect();
      const frame = figure.getBoundingClientRect();
      return { captionBelow: caption.top >= image.bottom - 1, captionFits: caption.bottom <= frame.bottom + 1 };
    });
    expect(bounds).toEqual({ captionBelow: true, captionFits: true });
    await expect(image).toHaveAttribute('src', new RegExp(file));
    await expectCompleteScreens(page);
  }
});

test('interactive consoles keep a complete frame when results expand', async ({ page }) => {
  await page.goto('/projects#renewable-energy-api');
  const api = page.locator('[data-case-demo="api"]');
  await api.getByRole('button', { name: 'Run sample request', exact: true }).click();
  await expect(api.getByRole('status')).toHaveText('Sample response received');
  await api.locator('summary').click();
  await expect(api.locator('pre')).toContainText('result_code');
  await expectDemoFits(api);
  await api.getByLabel('Sample application', { exact: true }).selectOption('restricted');
  await api.getByRole('button', { name: 'Run sample request', exact: true }).click();
  await expect(api.getByRole('status')).toHaveText('Request stopped before the gateway');
  await expectDemoFits(api);
  await expectCompleteScreens(page);

  await page.goto('/projects#sports-education');
  const sports = page.locator('[data-case-demo="sports"]');
  await expectDemoFits(sports);
  await page.clock.install();
  await sports.getByRole('button', { name: 'Start session', exact: true }).click();
  await page.clock.runFor(13_500);
  await expect(sports.getByRole('button', { name: 'Play again', exact: true })).toBeVisible();
  await expect(sports.getByTestId('reps-2')).toHaveText('6');
  await expectDemoFits(sports);
  await expectCompleteScreens(page);

  await page.goto('/projects#isolarcloud');
  await page.getByRole('button', { name: 'Try sample export', exact: true }).click();
  const exporter = page.locator('[data-case-demo="export"]');
  await exporter.getByRole('button', { name: 'Request sample export', exact: true }).click();
  await expect(exporter.getByRole('status')).toHaveText('Confirm before creating a task');
  await expectDemoFits(exporter);
  await exporter.getByRole('button', { name: 'Simulate confirmation & create task', exact: true }).click();
  await page.clock.runFor(2_000);
  await expect(exporter.getByRole('status')).toHaveText('Your sample is ready');
  await exporter.locator('summary').click();
  await expect(exporter.getByLabel('Sample records')).toContainText('sample-inverter');
  await expectDemoFits(exporter);
  await exporter.getByRole('button', { name: 'Verify & download sample', exact: true }).click();
  const downloaded = page.waitForEvent('download');
  await exporter.getByRole('button', { name: 'Confirm & download sample CSV', exact: true }).click();
  expect((await downloaded).suggestedFilename()).toBe('sample-energy-export.csv');
  await expectDemoFits(exporter);
  await exporter.getByRole('button', { name: 'Expire export task', exact: true }).click();
  await expect(exporter.getByRole('status')).toHaveText('Export no longer available');
  await expectDemoFits(exporter);
  await expectCompleteScreens(page);
});

test('homepage keeps compact navigation, side dots and the complete portrait and town', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="town-title"]');
  await expect(hero.locator('[data-hero-portrait]')).toBeInViewport({ ratio: 0.99 });
  const portrait = hero.getByRole('img', { name: heroPhoto.alt, exact: true });
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(hero.getByRole('heading', { name: 'Yidan Shao', exact: true })).toBeInViewport({ ratio: 0.99 });
  await expect(hero.getByRole('link', { name: 'Email me', exact: true })).toHaveAttribute('href', 'mailto:yidanshao622@gmail.com');
  await hero.evaluate(element => {
    const cover = element as HTMLElement;
    const scene = cover.querySelector<HTMLElement>('[data-portrait-scene]')!;
    window.scrollTo({ top: cover.offsetTop + (cover.offsetHeight - scene.offsetHeight || scene.offsetHeight * .44), behavior: 'instant' });
  });
  await expect(page.locator('[data-portrait-ribbon]')).toHaveAttribute('aria-hidden', 'false');
  const portraitKeywords = page.getByRole('complementary', { name: 'Portrait keywords', exact: true });
  await expect(portraitKeywords.getByRole('list')).toBeVisible();
  await expect(portraitKeywords.getByRole('listitem')).toHaveText(['Renewable Energy', 'FinTech', 'Smart Cities', 'AI & Education']);
  for (const technology of coreTechnologies) await expect(page.locator('#skills').getByText(technology, { exact: true })).toBeVisible();
  await expect(hero.locator('[data-hero-actions]')).toBeHidden();
  await expect(page.locator('#work-title')).toHaveText('Projects');
  const workBuilding = page.locator('[data-map-building="true"]').and(page.getByRole('button', { name: 'Explore All projects', exact: true }));
  await expect(workBuilding).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.world-featured-list')).toHaveCount(0);
  await expect(page.locator('.town-projects-link')).toHaveAttribute('href', '/projects');
  if (page.viewportSize()!.width > 800) {
    expect(await hero.evaluate(element => element.getBoundingClientRect().height), 'Portrait introduction fits one screen').toBeLessThanOrEqual(page.viewportSize()!.height);
    const town = page.locator('[data-town-frame]');
    expect(await town.evaluate(element => element.getBoundingClientRect().height), 'The complete town fits one screen').toBeLessThanOrEqual(page.viewportSize()!.height);
  }
  const trigger = page.getByRole('button', { name: 'Navigation menu', exact: true });
  const openMenu = async () => {
    if (await trigger.getAttribute('aria-expanded') === 'false') { await trigger.focus(); await page.keyboard.press('Enter'); }
  };
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  const header = page.locator('header.site-header');
  await expect(header.getByRole('link', { name: 'LinkedIn', exact: true })).toBeVisible();
  await expect(header.getByRole('link', { name: 'GitHub', exact: true })).toBeVisible();
  await expect(header.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', 'https://linkedin.com/in/yidanshao/');
  await expect(header.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/Logic-syd');
  await openMenu();
  const top = page.getByRole('navigation', { name: 'Main navigation', exact: true, includeHidden: true });
  const sidebar = page.locator('.floating-sections');
  const expected = ['Projects', 'Experience', 'Skills', 'About', 'Life', 'Connect'];
  expect(await top.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('aria-label')))).toEqual(expected);
  for (const label of await top.locator('.nav-full-label').all()) await expect(label).toBeVisible();
  for (const name of expected) await expect(top.getByRole('link', { name, exact: true })).toBeVisible();
  if (page.viewportSize()!.width > 800) {
    await expect(sidebar).toBeVisible();
    const sideBounds = await sidebar.boundingBox();
    const contentLeft = await page.locator('#work').evaluate(element => element.getBoundingClientRect().left + parseFloat(getComputedStyle(element).paddingLeft));
    expect(sideBounds!.width).toBe(44);
    expect(sideBounds!.x).toBeGreaterThan(6);
    expect(sideBounds!.x + sideBounds!.width, 'Side navigation stays in the outer gutter').toBeLessThan(contentLeft);
    await sidebar.getByRole('link', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/#about$/);
    await expect(sidebar.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'location');
    await expect(top.getByRole('link', { name: 'About', exact: true, includeHidden: true })).toHaveAttribute('aria-current', 'location');
  } else {
    await expect(sidebar).toBeHidden();
    await expect(top.getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('href', '#work');
  }
  for (const [label, anchor, parent] of [['Experience', 'career-history', 'Projects'], ['Skills', 'skills', 'Projects'], ['Life', 'life-outside-work', 'About']]) {
    await openMenu();
    await top.getByRole('link', { name: label, exact: true }).click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(page).toHaveURL(new RegExp(`#${anchor}$`));
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await expect(top.getByRole('link', { name: label, exact: true, includeHidden: true })).toHaveAttribute('aria-current', 'location');
    await expect(top.getByRole('link', { name: parent, exact: true, includeHidden: true })).not.toHaveAttribute('aria-current', 'location');
  }
  await page.locator('.life-tanzania').evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(top.getByRole('link', { name: 'Life', exact: true, includeHidden: true })).toHaveAttribute('aria-current', 'location');
  await page.locator('.life-cities').evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(top.getByRole('link', { name: 'Life', exact: true, includeHidden: true })).toHaveAttribute('aria-current', 'location');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
