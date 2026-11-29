import { expect, test } from '@playwright/test';
import { placeStories } from '../../lib/place-stories';

// The former separate gallery is now woven into the personal chapter.
test('life photographs belong to their stories and still open the original', async ({ page }) => {
  await page.goto('/#about');
  await expect(page.locator('#gallery')).toHaveCount(0);
  const about = page.locator('#about');
  await expect(about.locator('.life-graduation .personal-photo')).toHaveCount(2);
  await expect(about.locator('.life-outdoors .personal-photo')).toHaveCount(3);
  await expect(about.locator('.life-outdoors').getByRole('button', { name: 'Open photo: By a snowy river', exact: true })).toBeVisible();
  await expect(about.locator('.life-tanzania .personal-photo')).toHaveCount(2);
  for (const image of await about.locator('.life-outdoors img, .life-tanzania img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    const proportions = await image.evaluate(el => ({ displayed: el.clientWidth / el.clientHeight, original: Number(el.getAttribute('width')) / Number(el.getAttribute('height')) }));
    expect(proportions.displayed).toBeCloseTo(proportions.original, 2);
  }
  const photo = about.locator('.life-graduation-friends');
  const trigger = photo.getByRole('button', { name: /^Open photo:/ });
  await trigger.click();
  const dialog = photo.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('img')).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fgraduation-classmates.jpg/);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('the visible city map, selector and personal stories stay in sync inside About', async ({ page }) => {
  await page.goto('/#experience');
  const cities = page.locator('#about .life-cities');
  const map = cities.locator('#life-city-map');
  const overview = map.getByRole('region', { name: 'Interactive illustrated map of places Yidan has lived and worked', exact: true });
  const picker = cities.locator('.career-location-picker');
  const berlin = picker.getByRole('button', { name: /Berlin/ });
  const westLake = picker.getByRole('button', { name: /West Lake/ });
  const berlinMarker = overview.getByRole('button', { name: 'Berlin — Wedding · Germany', exact: true });
  const westLakeMarker = overview.getByRole('button', { name: 'West Lake — Hangzhou · Zhejiang', exact: true });
  await expect(map).toBeVisible();
  await expect(overview).toBeVisible();
  await expect(cities.getByRole('button', { name: /^(Open the map|Close map)$/ })).toHaveCount(0);
  await overview.scrollIntoViewIfNeeded();
  await expect(berlinMarker).toBeVisible();

  // Choosing a city updates the map and keeps its existing life story intact.
  await berlin.click();
  await expect(berlin).toHaveAttribute('aria-pressed', 'true');
  await expect(map).toBeVisible();
  await expect(map.getByRole('region', { name: `Geographic map of ${placeStories.berlin.name}, ${placeStories.berlin.region}`, exact: true })).toBeVisible();
  await expect(cities.locator('.place-life-description')).toHaveText(placeStories.berlin.description);
  await expect(cities.locator('.place-memory')).toHaveText(placeStories.berlin.memory!);
  await expect(cities.getByRole('button', { name: 'Open photo: At a Berlinale premiere · Berlin', exact: true })).toBeVisible();
  await expect(map.locator('.place-map-reset')).toBeVisible();
  const source = cities.getByRole('link', { name: 'About this place (opens in a new tab)' });
  await expect(source).toHaveAttribute('target', '_blank');
  await expect(source).toHaveAttribute('href', placeStories.berlin.source.url);

  await map.getByRole('button', { name: 'Back to overview', exact: true }).click();
  await expect(overview).toBeVisible();
  await expect(berlinMarker).toHaveAttribute('aria-pressed', 'true');
  await expect(cities.locator('.place-life-description')).toHaveText(placeStories.berlin.description);

  // The schematic markers are keyboard-operable and drive the same selection.
  await westLakeMarker.focus();
  await page.keyboard.press('Enter');
  await expect(westLake).toHaveAttribute('aria-pressed', 'true');
  await expect(berlin).toHaveAttribute('aria-pressed', 'false');
  await expect(map.getByRole('region', { name: `Geographic map of ${placeStories.longshine.name}, ${placeStories.longshine.region}`, exact: true })).toBeVisible();
  await expect(cities.locator('.place-life-description')).toHaveText(placeStories.longshine.description);
  await expect(cities.locator('.place-memory')).toHaveText(placeStories.longshine.memory!);
  await expect(source).toHaveAttribute('target', '_blank');
  await expect(source).toHaveAttribute('href', placeStories.longshine.source.url);
  const westLakePhoto = cities.getByRole('button', { name: 'Open photo: By West Lake · Hangzhou', exact: true });
  await westLakePhoto.click();
  const photoDialog = cities.getByRole('dialog');
  await expect(photoDialog).toBeVisible();
  await expect(photoDialog.locator('img')).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fwest-lake-portrait.jpg/);
  await page.keyboard.press('Escape');
  await expect(photoDialog).not.toBeVisible();
  await expect(westLakePhoto).toBeFocused();
  await map.getByRole('button', { name: 'Back to overview', exact: true }).click();
  await expect(overview).toBeVisible();
  await expect(westLakeMarker).toHaveAttribute('aria-pressed', 'true');
  await expect(cities.locator('.place-life-description')).toHaveText(placeStories.longshine.description);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
