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

test('city memories and the optional map stay together inside About', async ({ page }) => {
  await page.goto('/#experience');
  const cities = page.locator('#about .life-cities');
  const map = cities.locator('#life-city-map');
  await expect(map).toBeHidden();
  await cities.locator('.career-location-picker').getByRole('button', { name: /Berlin/ }).click();
  await expect(cities.locator('.place-life-description')).toHaveText(placeStories.berlin.description);
  await expect(cities.locator('.place-memory')).toHaveText(placeStories.berlin.memory!);
  await expect(cities.locator('.place-memory-photo img')).toBeVisible();
  await cities.getByRole('button', { name: 'Open the map', exact: true }).click();
  await expect(map).toBeVisible();
  await expect(map.locator('.place-map-reset')).toBeVisible();
  await cities.getByRole('button', { name: 'Close map', exact: true }).click();
  await expect(map).toBeHidden();
  await expect(cities.locator('.place-life-description')).toHaveText(placeStories.berlin.description);
  await expect(cities.getByRole('link', { name: 'About this place (opens in a new tab)' })).toHaveAttribute('target', '_blank');
  await cities.locator('.career-location-picker').getByRole('button', { name: /West Lake/ }).click();
  await expect(cities.locator('.place-life-description')).toHaveText(placeStories.longshine.description);
  await expect(cities.locator('.place-memory')).toHaveText(placeStories.longshine.memory!);
  const westLakePhoto = cities.getByRole('button', { name: 'Open photo: By West Lake · Hangzhou', exact: true });
  await westLakePhoto.click();
  const photoDialog = cities.getByRole('dialog');
  await expect(photoDialog).toBeVisible();
  await expect(photoDialog.locator('img')).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fwest-lake-portrait.jpg/);
  await page.keyboard.press('Escape');
  await expect(photoDialog).not.toBeVisible();
  await expect(westLakePhoto).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
