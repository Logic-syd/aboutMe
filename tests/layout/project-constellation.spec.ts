import { expect, test, type Locator, type Page } from '@playwright/test';
import { graphLeaves } from '../../lib/graph';
import { projects } from '../../lib/projects';

async function expectReadableLabels(page: Page, stage: Locator, context: string) {
  // The mobile catalog scrolls naturally; inspect its corresponding scene after
  // returning to it, without accidentally hovering another planet.
  await page.mouse.move(1, 1);
  await stage.evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect.poll(async () => stage.evaluate(element => {
    const issues: string[] = [];
    const scene = element.getBoundingClientRect();
    const controls = element.querySelector('.three-controls')!.getBoundingClientRect();
    const labels = [...element.querySelectorAll<HTMLElement>('[data-node-id]')]
      .filter(label => label.getClientRects().length && getComputedStyle(label).visibility !== 'hidden')
      .map(label => ({ id: label.dataset.nodeId!, bounds: label.getBoundingClientRect() }));
    const overlap = (a: DOMRect, b: DOMRect) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
      * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    for (let index = 0; index < labels.length; index++) {
      const label = labels[index], bounds = label.bounds;
      if (bounds.left < scene.left - 2 || bounds.right > scene.right + 2 || bounds.top < scene.top - 2 || bounds.bottom > scene.bottom + 2) {
        issues.push(`${label.id} crosses the scene boundary`);
      }
      if (overlap(bounds, controls) > 12) issues.push(`${label.id} overlaps the view controls`);
      for (const other of labels.slice(index + 1)) {
        if (overlap(bounds, other.bounds) > 12) issues.push(`${label.id} overlaps ${other.id}`);
      }
    }
    if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('Page overflows horizontally');
    return issues;
  }), { message: context, timeout: 5_000 }).toEqual([]);
}

test('constellation selection keeps contributions accessible and labels clear', async ({ page }) => {
  await page.goto('/projects');
  const stage = page.locator('.three-stage');
  await stage.scrollIntoViewIfNeeded();
  await expect(stage.locator('canvas')).toBeVisible();
  await expect(stage.locator('[data-node-id="root"]')).toBeVisible();
  await expectReadableLabels(page, stage, 'Overview');

  // Cover short and long titles, different tag counts, and both project
  // categories. Do not require every node to carry a label:
  // the narrow layout deliberately puts full text in the adjacent catalog.
  for (const slug of ['renewable-energy-api', 'medical-curriculum', 'low-code-platform', 'love-story-theater', 'wordweave']) {
    const projectIndex = projects.findIndex(project => project.slug === slug);
    const project = projects[projectIndex];
    await page.locator(`#open-${slug}`).click();
    await stage.scrollIntoViewIfNeeded();
    await expect(page.locator(`#open-${slug}`)).toHaveAttribute('aria-expanded', 'true');
    await expect(stage.locator(`[data-node-id="${slug}"]`)).toBeVisible();
    await expectReadableLabels(page, stage, `${slug}: project selection`);

    const tags = page.locator('.orbit-technologies > button');
    for (const technology of new Set([0, project.tags.length - 1])) {
      await tags.nth(technology).click();
      await expect(tags.nth(technology)).toHaveAttribute('aria-pressed', 'true');
      const contributions = page.getByRole('list', { name: 'Selected technology contributions' });
      await expect(contributions).toBeVisible();
      await expect(contributions.locator('li')).toHaveText(graphLeaves(projectIndex, technology));
      await expect(stage.locator(`[data-node-id="${slug}-tech-${technology}"]`)).toBeVisible();
      await expectReadableLabels(page, stage, `${slug}: ${project.tags[technology]}`);
    }

    await stage.getByRole('button', { name: 'Reset view', exact: true }).click();
    await expect(page.locator('.orbit-technologies')).toHaveCount(0);
    await expect(stage.locator('[data-node-id="root"]')).toBeVisible();
    await expectReadableLabels(page, stage, `${slug}: reset`);
  }
});

test('moving and rotating the constellation keeps the selected project readable', async ({ page }, testInfo) => {
  test.setTimeout(90_000); // Software WebGL also captures both moving camera states.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const counter = { calls: 0 };
    Object.assign(window, { sceneDraws: counter });
    const original = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) { counter.calls++; return original.apply(this, args); };
  });
  await page.goto('/projects');
  await page.locator('#open-running-mini-program').click();
  const stage = page.locator('.universe-orbit');
  await stage.scrollIntoViewIfNeeded();
  await expect(stage.locator('[data-node-id="running-mini-program"]')).toBeVisible();
  await page.waitForTimeout(1200); // Let the staggered branch finish emerging.
  await expectReadableLabels(page, stage, 'Moving branch');
  await stage.screenshot({ path: testInfo.outputPath('moving-branch.png') });
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width * .4, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .4 + 100, box.y + 85, { steps: 6 });
  await page.mouse.up();
  await stage.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await stage.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.waitForTimeout(1000);
  await expectReadableLabels(page, stage, 'Rotated and zoomed branch');
  await stage.screenshot({ path: testInfo.outputPath('rotated-branch.png') });
  await stage.getByRole('button', { name: 'Pause motion', exact: true }).click();
  await expectReadableLabels(page, stage, 'Paused branch');
  await expect.poll(async () => {
    const count = () => page.evaluate(() => (window as unknown as { sceneDraws: { calls: number } }).sceneDraws.calls);
    const before = await count();
    await page.waitForTimeout(300);
    return await count() - before;
  }, { message: 'A paused, settled constellation stops drawing', timeout: 8000 }).toBe(0);
  await stage.getByRole('button', { name: 'Reset view', exact: true }).click();
  await expectReadableLabels(page, stage, 'Reset overview');
});

test('linked chapters skip graphics until the constellation is actually visited', async ({ page }) => {
  await page.goto('/projects#reader-isolarcloud-data-access');
  await expect(page.locator('#reader-isolarcloud-data-access')).toBeInViewport();
  await expect(page.locator('.three-stage canvas')).toHaveCount(0);
  await page.locator('.three-stage').scrollIntoViewIfNeeded();
  await expect(page.locator('.three-stage canvas')).toBeVisible();
});

test.describe('touch chart', () => {
  test.use({ hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });

  test('star shimmer and planet motion pause together without loading WebGL', async ({ page }) => {
    await page.goto('/projects');
    const stage = page.locator('.universe-orbit');
    const star = stage.locator('.orbit-glints i').first();
    const planet = stage.locator('.orbit-planet > span:first-child').first();
    for (const item of [star, planet]) await expect(item).toHaveCSS('animation-play-state', 'running');
    await stage.getByRole('button', { name: 'Pause motion' }).tap();
    for (const item of [star, planet]) await expect(item).toHaveCSS('animation-play-state', 'paused');
    await stage.getByRole('button', { name: 'Motion paused' }).tap();
    await expect(star).toHaveCSS('animation-play-state', 'running');
    await page.locator('.universe-footer').scrollIntoViewIfNeeded();
    await expect(star).toHaveCSS('animation-play-state', 'paused');
    await stage.scrollIntoViewIfNeeded();
    await expect(star).toHaveCSS('animation-play-state', 'running');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const item of [star, planet]) await expect(item).toHaveCSS('animation-name', 'none');
    await expect(stage.locator('canvas')).toHaveCount(0);
  });

  test('collapsing or switching a planet folds its reader without leaving the sky', async ({ page }) => {
    await page.goto('/projects');
    const stage = page.locator('.universe-orbit');
    const city = stage.locator('[data-planet=smart-city-dashboards]');
    const other = stage.locator('[data-planet=wordweave]');
    const expansion = page.locator('.universe-hero + .project-expansion');
    const explore = page.locator('.orbit-selection > a');
    const work = page.locator('.catalog-filters').getByRole('button', { name: /^Work/ });
    await work.tap();
    await expect(work).toHaveAttribute('aria-pressed', 'true');
    const returnToSky = async () => {
      await expect(expansion).toHaveAttribute('data-state', 'open');
      await stage.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      return page.evaluate(() => scrollY);
    };
    await city.tap();
    await stage.locator('.orbit-title').tap();
    const top = await returnToSky();
    await city.tap();
    await expect(stage).toHaveAttribute('data-expanded', 'false');
    await expect(expansion).toHaveCount(0);
    await expect(page).toHaveURL('/projects');
    expect(await page.evaluate(() => scrollY)).toBe(top);

    await other.tap();
    await explore.tap();
    await returnToSky();
    await city.tap();
    await expect(expansion).toHaveCount(0);
    await expect(city).toHaveAttribute('aria-pressed', 'true');
    await expect(explore).toHaveAttribute('aria-expanded', 'false');
    await expect(work).toHaveAttribute('aria-pressed', 'true');

    await explore.tap();
    await returnToSky();
    await stage.getByRole('button', { name: 'Reset view' }).tap();
    await expect(expansion).toHaveCount(0);
    await expect(stage).toHaveAttribute('data-expanded', 'false');
    await page.reload();
    await expect(page).toHaveURL('/projects');
    await expect(work).toHaveAttribute('aria-pressed', 'true');
    await expect(stage).toHaveAttribute('data-expanded', 'false');
    await expect(page.locator('.project-reader')).toHaveCount(0);
  });

  test('planets and their cases work before WebGL, then 3D takes over and sleeps when idle', async ({ page }) => {
    await page.addInitScript(() => {
      const meter = { calls: 0 };
      Object.assign(window, { meter });
      const draw = WebGL2RenderingContext.prototype.drawElements;
      WebGL2RenderingContext.prototype.drawElements = function (...args) { meter.calls++; return draw.apply(this, args); };
    });
    const html = await (await page.goto('/projects'))!.text();
    const stage = page.locator('.universe-orbit');
    const draws = () => page.evaluate(() => (window as Window & { meter?: { calls: number } }).meter!.calls);
    const planet = stage.locator('[data-planet=wordweave]');
    expect(html).toContain('data-planet="wordweave"');
    await expect(stage.locator('[data-planet]')).toHaveCount(projects.length);
    await planet.tap();
    await stage.locator('.orbit-moon').first().tap();
    const technology = page.locator('.orbit-technologies button').first();
    await expect(technology).toHaveAttribute('aria-pressed', 'true');
    const origin = await page.evaluate(() => scrollY);
    await stage.locator('.orbit-title').tap();
    await expect(page.locator('.universe-hero + .project-expansion #reader-wordweave')).toBeFocused();
    const tile = await planet.locator('span').first().evaluate(node => getComputedStyle(node).backgroundPosition);
    await expect(page.locator('#open-wordweave .project-planet')).toHaveCSS('background-position', tile);
    await expect(page.locator('#reader-wordweave .project-planet')).toHaveCSS('background-position', tile);
    await page.locator('.reader-close').tap();
    await expect(stage.locator('.orbit-title')).toBeFocused();
    await expect(planet).toHaveAttribute('aria-pressed', 'true');
    await expect(technology).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => scrollY)).toBe(origin);
    await expect(stage.locator('canvas')).toHaveCount(0);
    expect(await draws()).toBe(0);

    await stage.getByRole('button', { name: '3D project constellation' }).tap();
    await expect(stage).toHaveAttribute('data-renderer', 'three');
    await expect(stage.locator('[data-node-id="wordweave-tech-0"]')).toBeVisible();
    await expect.poll(draws).toBeGreaterThan(0);
    await page.waitForTimeout(2100);
    await expect.poll(async () => {
      const start = await draws();
      await page.waitForTimeout(400);
      return await draws() - start;
    }).toBe(0);
    const before = await draws();
    await stage.getByRole('button', { name: 'Zoom in' }).tap();
    await expect.poll(draws).toBeGreaterThan(before);
  });
});
