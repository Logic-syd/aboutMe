import { expect, test } from '@playwright/test';
import { projects } from '../../lib/projects';

test('the town has one visible set of labels and keeps all six entrances on the map', async ({ page }) => {
  await page.goto('/#work');
  await page.evaluate(() => document.fonts.ready);
  const town = page.locator('[data-town-frame]');
  const buildings = town.locator('[data-map-building]');
  const phone = page.viewportSize()!.width <= 800;
  const header = (await page.locator('header.site-header').boundingBox())!;
  expect((await page.locator('#work-title').boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
  const cases = (await page.locator('.town-guide').boundingBox())!;
  const valley = (await town.boundingBox())!;
  if (phone) {
    expect(cases.y + cases.height).toBeLessThan(valley.y);
    await town.scrollIntoViewIfNeeded();
  } else {
    expect(valley.x + valley.width).toBeLessThan(cases.x);
    expect(cases.width / (cases.width + valley.width)).toBeCloseTo(page.viewportSize()!.width > 1180 ? .42 : .46, 2);
  }
  const guide = town.getByRole('group', { name: 'Choose a place' });
  await expect(guide.getByRole('button')).toHaveCount(phone ? 6 : 0);
  await expect(buildings).toHaveCount(6);
  for (const building of await buildings.all()) {
    const label = building.locator('span:not([aria-hidden])');
    await expect(label).toBeVisible({ visible: !phone });
    expect(await building.evaluate(element => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    })).toBe(true);
  }
});

test('buildings introduce the playground and personal projects before offering destination links', async ({ page, context }) => {
  await page.goto('/#work');
  const buildings = page.locator('[data-map-building="true"]');
  await expect(buildings).toHaveCount(6);
  await expect(buildings.and(page.getByRole('link'))).toHaveCount(0);
  const preview = page.locator('[data-town-preview]');
  const destinations = [
    ['All projects', 'A little town of personal projects.', '/projects'],
    ['Weavie', 'Weavie.', 'https://weavie.netlify.app/read'],
    ['Mountain hut', 'Mountain Chess.', 'https://logic-syd.github.io/chessOffline/dist/'],
    ['The station', 'Catch That Train!', 'https://logic-syd.github.io/catchThatTrain-/'],
    ['Bottle shop', 'Pfand Pause.', 'https://gamejolt.com/games/pfand-pause/1106213'],
    ['Coffee corner', 'Coffee & craft beer map.', '/projects/view/discovery-map'],
  ];
  for (const [label, title, url] of destinations) {
    const button = buildings.and(page.getByRole('button', { name: `Explore ${label}`, exact: true }));
    await button.click();
    await expect(page).toHaveURL('/#work');
    await expect(preview.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(preview.locator('p').nth(1)).not.toBeEmpty();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const link = preview.getByRole('link');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', url);
    if (url.startsWith('https')) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
    if (label === 'All projects') await expect(preview).toContainText('For the stories behind all my projects, visit Projects.');
    const bounds = (await preview.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
    await page.keyboard.press('Escape');
    await expect(preview).toHaveCount(0);
    await expect(button).toBeFocused();
  }
  await context.route('https://logic-syd.github.io/catchThatTrain-/**', route => route.fulfill({ contentType: 'text/html', body: '<title>Train game</title>' }));
  await buildings.and(page.getByRole('button', { name: 'Explore The station', exact: true })).click();
  const popupPromise = context.waitForEvent('page');
  await preview.getByRole('link', { name: 'Play the game', exact: true }).click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL('https://logic-syd.github.io/catchThatTrain-/');
  await expect(page).toHaveURL('/#work');
  await expect(preview).toHaveCount(0);
  await popup.close();
});

test('the coffee preview explains its unreleased status and the main building links to the full collection', async ({ page }) => {
  await page.goto('/#work');
  const preview = page.locator('[data-town-preview]');
  await page.getByRole('button', { name: 'Explore Coffee corner', exact: true }).click();
  await expect(preview).toContainText('In development · Not released');
  await preview.getByRole('link', { name: 'View project', exact: true }).click();
  await expect(page).toHaveURL('/projects/view/discovery-map');
  await expect(page.locator('#reader-discovery-map')).toBeInViewport();
  await expect(page.locator('#reader-discovery-map .reader-actions')).not.toContainText('Open project');
  await page.goto('/#work');
  await expect(page.locator('.world-featured-list')).toHaveCount(0);
  await expect(page.locator('.town-projects-link')).toHaveAttribute('href', '/projects');
  await expect(page.locator('.town-projects-link')).toHaveText(`All ${projects.length} projects`);
  await page.getByRole('button', { name: 'Explore All projects', exact: true }).click();
  await preview.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('#catalog-title')).toBeVisible();
});

test('Back from a project opened via View projects restores the town without reloading the homepage', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('section[data-actions-visible=true]')).toBeVisible();
  await page.getByRole('link', { name: 'View projects', exact: true }).click();
  await expect(page).toHaveURL('/#work');
  const project = page.locator('.town-case').first();
  await expect(project).toBeInViewport({ ratio: .99 });
  await expect(page.locator('.town-case').last()).toBeInViewport({ ratio: .99 });
  const position = await page.evaluate(() => window.scrollY);
  await project.click();
  await expect(page.locator('#reader-renewable-energy-api-demo h2')).toBeInViewport();
  const reloads: string[] = [];
  page.on('request', request => { if (request.isNavigationRequest()) reloads.push(request.url()); });
  await page.goBack();
  await expect(page).toHaveURL('/#work');
  await expect(project).toBeInViewport({ ratio: .99 });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(position);
  expect(reloads).toEqual([]);
});

test('each town highlight goes straight to its evidence and Back returns to the town', async ({ page }) => {
  await page.goto('/#work');
  for (const [slug, chapter, heading] of [
    ['renewable-energy-api', 'demo', 'API request debugger'],
    ['wordweave', 'overview', 'English retained'],
    ['sports-education', 'scaling', 'Stream stalls with eight cameras'],
    ['medical-curriculum', 'approach', 'Dragging, picking and repeated interaction'],
  ]) {
    const link = page.locator(`[aria-labelledby="featured-${slug}"]`);
    await link.click();
    const id = `reader-${slug}-${chapter}`;
    await expect(page).toHaveURL(slug === 'wordweave' ? '/projects/view/weavie' : `/projects/view/${slug}#${id}`);
    const target = page.locator(slug === 'wordweave' ? '#weavie-level' : `#${id} h2`);
    await expect(target).toHaveText(heading);
    await expect(target).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.project-reader')).toHaveCount(1);
    if (slug === 'wordweave') await expect(page.locator(`#${id}-tab`)).toHaveAttribute('aria-selected', 'true');
    await page.goBack();
    await expect(page).toHaveURL('/#work');
    await expect(link).toBeInViewport();
  }
});

test('the avatar walks before the preview opens, and pending visits can be cancelled or paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#work');
  const town = page.locator('[data-town-frame]');
  await town.scrollIntoViewIfNeeded();
  const avatar = page.locator('[data-town-avatar]');
  const preview = page.locator('[data-town-preview]');
  const start = await avatar.evaluate(element => getComputedStyle(element).top);
  await page.getByRole('button', { name: 'Explore The station', exact: true }).click();
  await expect(avatar).toHaveAttribute('data-walking', 'true');
  await expect(preview).toHaveCount(0);
  await expect.poll(() => avatar.evaluate(element => getComputedStyle(element).top)).not.toBe(start);
  await expect(avatar).toHaveAttribute('data-walking', 'false');
  await expect(preview.getByRole('heading', { name: 'Catch That Train!', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.clock.install();
  const cabin = page.getByRole('button', { name: 'Explore Mountain hut', exact: true });
  await cabin.click();
  await expect(avatar).toHaveAttribute('data-walking', 'true');
  await page.keyboard.press('Escape');
  await page.clock.fastForward(1500);
  await expect(preview).toHaveCount(0);
  await expect(cabin).toBeFocused();
  await page.getByRole('button', { name: 'Explore Weavie', exact: true }).click();
  await expect(avatar).toHaveAttribute('data-walking', 'true');
  await town.getByRole('button', { name: 'Pause motion', exact: true }).click();
  await expect(avatar).toHaveAttribute('data-walking', 'false');
  await expect(preview.getByRole('heading', { name: 'Weavie.', exact: true })).toBeVisible();
});

test('the phone controls open a readable modal with keyboard focus and restore the page after closing', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 800);
  await page.setViewportSize({ width: 375, height: 600 });
  await page.goto('/#work');
  const list = page.locator('[aria-label="Choose a place"]');
  await expect(list.getByRole('button')).toHaveCount(6);
  for (const button of await list.getByRole('button').all()) {
    await button.scrollIntoViewIfNeeded();
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(39);
    await button.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog:modal');
    await expect(dialog).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await dialog.getByRole('link').focus();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Close preview', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(button).toBeFocused();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
