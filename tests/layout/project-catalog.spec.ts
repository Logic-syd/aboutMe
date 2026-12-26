import { expect, test, type Page } from '@playwright/test';
import { projects } from '../../lib/projects';

async function expectAlignedRows(page: Page) {
  if (page.viewportSize()!.width <= 700) return;
  const cards = await page.locator('.universe-project-card').evaluateAll(elements => elements.map(element => {
    const card = element.getBoundingClientRect();
    const cover = element.querySelector('.project-cover')!.getBoundingClientRect();
    return { top: card.top, bottom: card.bottom, coverTop: cover.top, coverBottom: cover.bottom, titleTop: element.querySelector('h3')!.getBoundingClientRect().top, footerBottom: element.querySelector('.project-card-bottom')!.getBoundingClientRect().bottom };
  }));
  for (let index = 0; index + 1 < cards.length; index += 2) {
    for (const key of ['top', 'bottom', 'coverTop', 'coverBottom', 'titleTop', 'footerBottom'] as const) {
      expect(Math.abs(cards[index][key] - cards[index + 1][key]), `Card pair ${index / 2 + 1}: ${key} aligns`).toBeLessThanOrEqual(1);
    }
  }
}

test('the collection exposes every project and filters without losing access to cases', async ({ page }) => {
  const response = await page.goto('/projects');
  const html = await response!.text();
  await expect(page.locator('.universe-heading a')).toHaveAttribute('href', '#project-list');
  await expect(page.locator('.universe-heading p, .catalog-heading p')).toHaveCount(0);
  for (const project of projects) expect(html).toContain(`href="/projects#${project.slug}"`);
  const cards = page.locator('.universe-project-card');
  const cardSlugs = () => cards.evaluateAll(elements => elements.map(card => card.getAttribute('data-project')));
  const filters = page.getByRole('group', { name: 'Filter projects' });
  const all = filters.getByRole('button', { name: /^All projects/ });
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(17);
  const order = await cardSlugs();
  expect(order.slice(0, 4)).toEqual(['renewable-energy-api', 'wordweave', 'sports-education', 'medical-curriculum']);
  expect([...order].sort()).toEqual(projects.map(project => project.slug).sort());
  const initialOrder = await page.evaluate(html => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return [...doc.querySelectorAll('.universe-project-card')].map(card => card.getAttribute('data-project'));
  }, html);
  expect(initialOrder).toEqual(order);
  const buttons = await filters.getByRole('button').evaluateAll(elements => elements.map(element => {
    const box = element.getBoundingClientRect();
    return { top: box.top, height: box.height, width: box.width };
  }));
  for (const button of buttons.slice(1)) for (const key of ['top', 'height', 'width'] as const) expect(Math.abs(button[key] - buttons[0][key])).toBeLessThanOrEqual(1);
  for (const [label, kind] of [['Personal', 'independent'], ['Work', 'commercial']] as const) {
    const button = filters.getByRole('button', { name: new RegExp(`^${label}`) });
    await button.focus(); await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    const matching = projects.filter(project => project.kind === kind);
    await expect(cards).toHaveCount(matching.length);
    expect(await cardSlugs()).toEqual(order.filter(slug => matching.some(project => project.slug === slug)));
    for (const card of await cards.all()) await expect(card).toHaveClass(new RegExp(kind));
    await expectAlignedRows(page);
  }
  await all.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(projects.length);
  expect(await cardSlugs()).toEqual(order);
  await expectAlignedRows(page);
  await expect(page.locator('.drawer-handle')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('projects expand in the collection, tabs work with a keyboard, and close returns focus', async ({ page }) => {
  await page.goto('/projects');
  await page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: /^Personal/ }).click();
  const opener = page.locator('#open-wordweave');
  await expect(opener.locator('.project-card-meta')).toHaveText('Personal AI project');
  await expect(opener.locator('.project-card-bottom')).toHaveText('React · TypeScript · Next.js · Chrome MV3');
  const cover = opener.locator('.project-cover img');
  await expect(cover).toHaveAttribute('src', '/images/weavie-workflow.svg');
  await cover.scrollIntoViewIfNeeded();
  await cover.evaluate((image: HTMLImageElement) => image.decode());
  await opener.click();
  await expect(page).toHaveURL('/projects/view/weavie');
  const reader = page.locator('#reader-wordweave');
  await expect(reader).toBeFocused();
  await expect(page.locator('.universe-project-grid #reader-wordweave')).toBeVisible();
  await expect(reader).toContainText('Personal AI project · React & TypeScript');
  const tabs = reader.getByRole('tablist', { name: 'Project details' });
  await tabs.getByRole('tab', { name: 'Overview', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: 'Product', exact: true })).toBeFocused();
  const screenshot = reader.locator('.reader-screen img');
  await expect(screenshot).toBeVisible();
  const first = await screenshot.getAttribute('src');
  await reader.getByRole('button', { name: 'Next screenshot' }).click();
  await expect(screenshot).not.toHaveAttribute('src', first!);
  await expect(reader.locator('.reader-screen > a')).toHaveAttribute('target', '_blank');
  await tabs.getByRole('tab', { name: 'Engineering', exact: true }).click();
  await expect(reader.locator('#reader-wordweave-frontend-question')).toHaveAttribute('aria-expanded', 'true');
  await reader.getByRole('link', { name: /Chromium regression test/ }).click();
  await expect(reader.locator('.case-note-tabs')).toBeVisible();
  await reader.locator('.case-note-tabs button').last().click();
  await expect(reader.locator('.case-note-panel[aria-hidden="false"]')).toBeVisible();
  await reader.getByRole('button', { name: 'Close project', exact: true }).click();
  await expect(page.locator('.project-reader')).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(page).toHaveURL('/projects');
});

test('a project slides open and closing a long case folds it back to its card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects#operations-monitoring');
  const shell = page.locator('.project-expansion');
  const reader = page.locator('#reader-operations-monitoring');
  const opener = page.locator('#open-operations-monitoring');
  await expect(shell).toHaveAttribute('data-state', 'open');
  const fullHeight = await shell.evaluate(element => element.getBoundingClientRect().height);
  const sampleMotion = (phase: 'opening' | 'closing') => page.evaluate(phase => new Promise<{ height: number; scroll: number }[]>(resolve => {
    const samples: { height: number; scroll: number }[] = [];
    const sample = () => {
      const element = document.querySelector<HTMLElement>('.project-expansion');
      if (element?.dataset.state === phase) samples.push({ height: element.getBoundingClientRect().height, scroll: window.scrollY });
      else if (samples.length) {
        samples.push({ height: element?.getBoundingClientRect().height ?? 0, scroll: window.scrollY });
        resolve(samples); return;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }), phase);
  // Closing from the ending must return through the page, without dropping
  // the reader first and letting the browser clamp the old scroll position.
  await reader.locator('.work-reader-ending button').evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const [collapse] = await Promise.all([sampleMotion('closing'), reader.locator('.work-reader-ending button').click()]);
  expect(collapse.length).toBeGreaterThan(2);
  expect(collapse.some(sample => sample.height > 0 && sample.height < collapse[0].height * .95)).toBe(true);
  expect(collapse.at(-1)!.scroll).toBeLessThan(collapse[0].scroll);
  await expect(reader).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(opener).toBeInViewport();

  const [expansion] = await Promise.all([sampleMotion('opening'), opener.click()]);
  expect(expansion.length).toBeGreaterThan(2);
  expect(expansion[0].height).toBeLessThan(fullHeight * .95);
  expect(expansion.at(-1)!.height).toBeGreaterThan(expansion[0].height);
  await expect(reader).toBeFocused();
  await expect(reader).toBeInViewport();
  await expect(page.locator('.project-reader')).toHaveCount(1);
});

test('shared selections survive reload and browser history, and only one reader is open', async ({ page }) => {
  await page.goto('/projects#wordweave');
  await expect(page.locator('#reader-wordweave')).toBeInViewport();
  await page.locator('#open-pfand-pause').click();
  await expect(page).toHaveURL('/projects/view/pfand-pause');
  await expect(page.locator('.project-reader')).toHaveCount(1);
  await page.goBack();
  await expect(page.locator('#reader-wordweave')).toBeInViewport();
  await page.goForward();
  await expect(page.locator('#reader-pfand-pause')).toBeInViewport();
  await page.reload();
  await expect(page.locator('#reader-pfand-pause')).toBeInViewport();
  await page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: /^Work/ }).click();
  await expect(page.locator('.project-reader')).toHaveCount(0);
  await expect(page).toHaveURL('/projects');
});

test('existing interactive demos run inside the reader and preserve real launch states', async ({ page }) => {
  await page.goto('/projects#low-code-platform');
  const reader = page.locator('#reader-low-code-platform');
  await reader.getByRole('navigation', { name: 'In this project' }).getByRole('link', { name: /Build your own app/ }).click();
  await expect(reader.locator('[data-case-demo]')).toBeVisible();
  await reader.getByRole('button', { name: 'Ocean theme', exact: true }).click();
  await expect(reader.getByRole('button', { name: 'Ocean theme', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await reader.getByRole('button', { name: 'Try your app', exact: true }).click();
  await expect(reader.getByRole('button', { name: 'Submit sample', exact: true })).toBeVisible();
  const mapCard = page.locator('#open-discovery-map');
  await expect(mapCard.locator('.project-cover-flow')).toHaveCount(0);
  const mapCover = mapCard.locator('.project-cover.has-illustration [data-workflow-preview] img');
  await mapCover.scrollIntoViewIfNeeded();
  await expect(mapCover).toBeVisible();
  await expect(mapCover).toHaveAttribute('alt', /PostgreSQL.*Next\.js.*SDK/i);
  await expect(mapCover).toHaveCSS('object-fit', 'contain');
  expect(await mapCover.evaluate(async (image: HTMLImageElement) => {
    await image.decode();
    return image.naturalWidth > 0 && image.naturalHeight > 0;
  })).toBe(true);
  await mapCard.click();
  await expect(page.locator('#reader-discovery-map')).toContainText('Developing the standalone map and an initial embeddable web SDK.');
  await expect(page.locator('#reader-discovery-map').getByRole('link', { name: /^Open project/ })).toHaveCount(0);
  await page.locator('#open-love-story-theater').click();
  await page.locator('#reader-love-story-theater').getByRole('tab', { name: 'Project outcome', exact: true }).click();
  await expect(page.locator('#reader-love-story-theater')).toContainText('Offline');
  await expect(page.locator('#reader-love-story-theater').getByRole('link', { name: /^Source Code/ })).toHaveAttribute('href', 'https://github.com/Logic-syd/Love-Story-Theater');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('inline commercial demos keep bounded frames and the API response remains usable', async ({ page }) => {
  await page.goto('/projects');
  for (const slug of ['renewable-energy-api', 'isolarcloud', 'sports-education']) {
    await page.locator(`#open-${slug}`).click();
    const reader = page.locator(`#reader-${slug}`);
    if (slug === 'renewable-energy-api') await reader.getByRole('link', { name: /Try API debugging/ }).click();
    else if (slug === 'sports-education') await reader.getByRole('link', { name: /Play the demo/ }).click();
    else await reader.getByRole('navigation', { name: 'In this project' }).getByRole('link', { name: /Interactive demo/ }).click();
    const demo = reader.locator('[data-case-demo]');
    await expect(demo).toBeVisible();
    if (slug === 'renewable-energy-api') {
      const run = demo.getByRole('button', { name: 'Run sample request', exact: true });
      if (page.viewportSize()!.width > 800) {
        expect(await run.evaluate(element => {
          const action = element.getBoundingClientRect(), frame = element.closest('[data-case-demo]')!.getBoundingClientRect();
          return action.top >= frame.top && action.bottom <= frame.bottom;
        }), 'The main action is available without scrolling the configuration pane').toBe(true);
      }
      await run.click();
      await expect(demo.getByRole('status')).toHaveText('Sample response received');
      await demo.locator('summary').click();
      await expect(demo.locator('pre')).toContainText('result_code');
    }
    const bounds = await reader.locator('.reader-demo').evaluate(element => ({ width: element.clientWidth, scrollWidth: element.scrollWidth, height: element.clientHeight, scrollHeight: element.scrollHeight }));
    expect(bounds.scrollWidth).toBeLessThanOrEqual(bounds.width + 1);
    if (page.viewportSize()!.width > 800) {
      expect(bounds.height).toBeLessThan(page.viewportSize()!.height);
      expect(bounds.scrollHeight).toBeLessThanOrEqual(bounds.height + 1);
    }
  }
});

test('project navigation and reading remain available in all three languages', async ({ page }) => {
  await page.goto('/projects');
  for (const [language, heading] of [['Deutsch', 'Projekte'], ['中文', '项目'], ['English', 'Projects']]) {
    await page.getByRole('button', { name: language, exact: true }).click();
    await expect(page.locator('h1')).toHaveText(new RegExp(heading));
    await page.locator('#open-wordweave').click();
    await expect(page.locator('#reader-wordweave')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.locator('.reader-close').click();
  }
});

for (const [label, slug] of [['Personal', 'discovery-map'], ['Work', 'medical-curriculum']]) {
  test(`closing or navigating back restores the filtered card at its original viewport offset (${label})`, async ({ page }) => {
    await page.goto('/projects#project-list');
    const filter = page.locator('.catalog-filters').getByRole('button', { name: new RegExp(`^${label}`) });
    await filter.click();
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    const opener = page.locator(`#open-${slug}`);
    const reader = page.locator(`#reader-${slug}`);
    const top = await opener.evaluate(element => {
      window.scrollBy({ top: element.getBoundingClientRect().top - 137, behavior: 'instant' });
      return element.getBoundingClientRect().top;
    });
    const expectRestored = async () => {
      await expect(reader).toHaveCount(0);
      await expect(page).toHaveURL('/projects#project-list');
      await expect(filter).toHaveAttribute('aria-pressed', 'true');
      await expect(opener).toBeFocused();
      expect(Math.abs((await opener.boundingBox())!.y - top)).toBeLessThanOrEqual(1);
    };

    await opener.click();
    await expect(reader).toBeFocused();
    await page.goBack();
    await expectRestored();
    await page.goForward();
    await expect(reader).toBeInViewport();
    await page.reload();
    await expect(reader).toBeInViewport();
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await reader.locator('.reader-close').click();
    await expectRestored();
  });
}

test('returning from a related reader keeps the original card and the latest compatible filter', async ({ page }) => {
  await page.goto('/projects');
  const sports = page.locator('#open-sports-education');
  const all = page.locator('.catalog-filters').getByRole('button', { name: /^All projects/ });
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  const top = await sports.evaluate(element => {
    window.scrollBy({ top: element.getBoundingClientRect().top - 84, behavior: 'instant' });
    return element.getBoundingClientRect().top;
  });
  await sports.click();
  await expect(page.locator('#reader-sports-education')).toBeFocused();
  const work = page.locator('.catalog-filters').getByRole('button', { name: /^Work/ });
  await work.click();
  await page.locator('#reader-sports-education').getByRole('link', { name: /Student training mini-program/ }).click();
  await expect(page.locator('#reader-running-mini-program')).toBeInViewport();
  await page.locator('#reader-running-mini-program .work-reader-ending button').click();
  await expect(page.locator('.project-reader')).toHaveCount(0);
  await expect(work).toHaveAttribute('aria-pressed', 'true');
  await expect(sports).toBeFocused();
  expect(Math.abs((await sports.boundingBox())!.y - top)).toBeLessThanOrEqual(1);
});

test('exploring a planet outside the current filter restores the constellation and technology', async ({ page }) => {
  await page.goto('/projects#wordweave');
  await page.locator('.reader-close').click();
  const work = page.locator('.catalog-filters').getByRole('button', { name: /^Work/ });
  await work.click();
  const tech = page.locator('.orbit-technologies button').first();
  const explore = page.locator('.orbit-selection > a');
  await tech.click();
  await expect(tech).toHaveAttribute('aria-pressed', 'true');
  await explore.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const top = await page.evaluate(() => window.scrollY);
  await explore.click();
  await expect(page.locator('.universe-hero + .project-expansion #reader-wordweave')).toBeFocused();
  await expect(explore).toHaveAttribute('aria-expanded', 'true');
  await page.reload();
  await expect(page.locator('.universe-hero + .project-expansion #reader-wordweave')).toBeInViewport();
  await page.locator('.reader-close').click();
  await expect(work).toHaveAttribute('aria-pressed', 'true');
  await expect(explore).toBeFocused();
  await expect(tech).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.orbit-contributions')).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(top);
});
