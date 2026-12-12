import { expect, test } from '@playwright/test';
import { placeStories } from '../../lib/place-stories';

// The former separate gallery is now woven into the personal chapter.
test('life photographs belong to their stories and still open the original', async ({ page }) => {
  await page.goto('/#about');
  await expect(page.locator('#gallery')).toHaveCount(0);
  const about = page.locator('#about');
  const chapterOrder = await about.locator('.life-introduction, .life-outside-work, .life-tanzania, .life-cities').evaluateAll(chapters => chapters.map(chapter => [...chapter.classList].find(name => ['life-introduction', 'life-outside-work', 'life-tanzania', 'life-cities'].includes(name))));
  expect(chapterOrder).toEqual(['life-introduction', 'life-outside-work', 'life-tanzania', 'life-cities']);
  await expect(about.locator('.life-graduation .personal-photo')).toHaveCount(3);
  if (page.viewportSize()!.width > 800) {
    const photos = (await about.locator('.life-graduation').boundingBox())!;
    const copy = (await about.locator('.life-introduction-copy').boundingBox())!;
    expect(photos.x + photos.width).toBeLessThan(copy.x);
    expect(photos.width).toBeLessThan(copy.width);
  }
  const outsideWork = about.locator('.life-outside-work');
  const track = outsideWork.getByRole('region', { name: 'Life photos', exact: true });
  await expect(track).toHaveAttribute('data-life-photo-track');
  await expect(track.locator('figcaption')).toHaveText([
    'I love coding. Once I get into it, everything else fades into the background.',
    'Kafka bookshop, Prague',
    'In-person AI events: OpenAI DevDay Exchange Community Event',
    'Hiking in Tegernsee',
    'Hiking in Allgäu',
    'Kumu Art Museum, Tallinn — a Tenet filming location',
    'Royal Museums of Fine Arts of Belgium, Brussels',
    'Rome, waiting to see the Pope',
    'I love Munich beer, especially during a hiking break.',
    'With my cat in China. Once I’m settled in Germany, I hope to bring my cat over.',
  ]);
  const aiCaption = 'In-person AI events: OpenAI DevDay Exchange Community Event';
  const aiPhoto = track.locator('.personal-photo').nth(2);
  const aiTrigger = aiPhoto.getByRole('button', { name: `Open photo: ${aiCaption}`, exact: true });
  await expect(aiPhoto.locator('figcaption')).toHaveText(aiCaption);
  await expect(aiPhoto.locator('figcaption')).toBeVisible();
  await aiTrigger.click();
  const aiDialog = aiPhoto.getByRole('dialog', { name: aiCaption, exact: true });
  await expect(aiDialog).toBeVisible();
  const aiOriginal = aiDialog.locator('img');
  await expect(aiOriginal).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fai-community-event.jpg/);
  await expect(aiOriginal).toHaveAttribute('width', '2880');
  await expect(aiOriginal).toHaveAttribute('height', '3840');
  await expect.poll(() => aiOriginal.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(aiDialog).not.toBeVisible();
  await expect(aiTrigger).toBeFocused();
  await track.evaluate(el => el.scrollTo({ left: 0, behavior: 'instant' }));
  await expect(track.getByRole('button', { name: 'Open photo: Hiking in Allgäu', exact: true })).toHaveCount(1);
  await expect(track.getByRole('button', { name: 'Open photo: Rome, waiting to see the Pope', exact: true })).toHaveCount(1);
  for (const caption of ['Kumu Art Museum, Tallinn — a Tenet filming location', 'Royal Museums of Fine Arts of Belgium, Brussels', 'Rome, waiting to see the Pope']) {
    await expect(track.locator('figcaption').filter({ hasText: caption })).toBeVisible();
  }
  // Different sizes alone can still align the centers; keep the museum/Rome rhythm visibly staggered.
  const frames = await track.locator('.personal-photo-trigger').evaluateAll(elements => elements.slice(5, 8).map(el => {
    const box = el.getBoundingClientRect();
    return { center: box.y + box.height / 2, height: box.height };
  }));
  for (const frame of [frames[0], frames[2]]) {
    expect(Math.abs(frame.center - frames[1].center)).toBeGreaterThan(frames[1].height * .08);
  }
  const pragueTrigger = track.getByRole('button', { name: 'Open photo: Kafka bookshop · Prague', exact: true });
  await expect(pragueTrigger).toHaveCount(1);
  const catCaption = 'With my cat in China. Once I’m settled in Germany, I hope to bring my cat over.';
  const catTrigger = track.getByRole('button', { name: `Open photo: ${catCaption}`, exact: true });
  await expect(catTrigger).toHaveCount(1);
  const previous = outsideWork.getByRole('button', { name: 'Previous photos', exact: true });
  const next = outsideWork.getByRole('button', { name: 'Next photos', exact: true });
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();

  async function movePhotos(direction: 'next' | 'previous') {
    const before = await track.evaluate(el => el.scrollLeft);
    await (direction === 'next' ? next : previous).click();
    if (direction === 'next') {
      await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeGreaterThan(before);
    } else {
      await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeLessThan(before);
    }
    const bounds = await track.evaluate(el => ({ position: el.scrollLeft, end: el.scrollWidth - el.clientWidth }));
    expect(bounds.position).toBeGreaterThanOrEqual(0);
    expect(bounds.position).toBeLessThanOrEqual(bounds.end + 1);
    if (bounds.position <= 1) await expect(previous).toBeDisabled();
    else await expect(previous).toBeEnabled();
    if (bounds.end - bounds.position <= 1) await expect(next).toBeDisabled();
    else await expect(next).toBeEnabled();
  }

  // Move across multiple differently sized photographs, unless the end is already reached.
  let forwardSteps = 0;
  for (; forwardSteps < 2 && await next.isEnabled(); forwardSteps++) await movePhotos('next');
  expect(forwardSteps).toBeGreaterThan(0);
  await expect(previous).toBeEnabled();
  for (let step = 0; step < forwardSteps; step++) await movePhotos('previous');
  await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeLessThan(1);
  await expect(previous).toBeDisabled();

  const photoCount = await track.locator('.personal-photo').count();
  for (let step = 0; step < photoCount && await next.isEnabled(); step++) await movePhotos('next');
  await expect(next).toBeDisabled();
  await expect.poll(() => track.evaluate(el => el.scrollWidth - el.clientWidth - el.scrollLeft)).toBeLessThanOrEqual(1);
  const lastFrame = await track.locator('.personal-photo-trigger').last().boundingBox();
  const endTrack = await track.boundingBox();
  expect(lastFrame!.x).toBeGreaterThanOrEqual(endTrack!.x - 1);
  expect(lastFrame!.x + lastFrame!.width).toBeLessThanOrEqual(endTrack!.x + endTrack!.width + 1);

  const catPhoto = track.locator('.personal-photo').last();
  await expect(catPhoto.locator('figcaption')).toHaveText(catCaption);
  await expect(catPhoto.locator('figcaption')).toBeVisible();
  await catTrigger.click();
  const catDialog = catPhoto.getByRole('dialog', { name: catCaption, exact: true });
  await expect(catDialog).toBeVisible();
  const catOriginal = catDialog.locator('img');
  await expect(catOriginal).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fwith-my-cat.jpg/);
  await expect(catOriginal).toHaveAttribute('width', '960');
  await expect(catOriginal).toHaveAttribute('height', '1280');
  await expect.poll(() => catOriginal.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(catDialog).not.toBeVisible();
  await expect(catTrigger).toBeFocused();

  for (let step = 0; step < photoCount && await previous.isEnabled(); step++) await movePhotos('previous');
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();
  await expect.poll(() => track.evaluate(el => el.scrollLeft)).toBeLessThan(1);
  const firstFrame = await track.locator('.personal-photo-trigger').first().boundingBox();
  const startTrack = await track.boundingBox();
  expect(firstFrame!.x).toBeGreaterThanOrEqual(startTrack!.x - 1);
  expect(firstFrame!.x + firstFrame!.width).toBeLessThanOrEqual(startTrack!.x + startTrack!.width + 1);

  // Portrait frames keep their proportions even when the About photographs are rotated.
  for (const frame of await about.locator('.life-graduation .personal-photo-trigger, .life-outside-work .personal-photo-trigger').all()) {
    const ratio = await frame.evaluate(el => el.clientWidth / el.clientHeight);
    expect(ratio).toBeCloseTo(3 / 4, 2);
  }
  await expect(about.locator('.life-tanzania .personal-photo')).toHaveCount(2);
  for (const image of await about.locator('.life-tanzania img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    const proportions = await image.evaluate(el => ({ displayed: el.clientWidth / el.clientHeight, original: Number(el.getAttribute('width')) / Number(el.getAttribute('height')) }));
    expect(proportions.displayed).toBeCloseTo(proportions.original, 2);
  }
  const museumPhoto = track.locator('.personal-photo').filter({ has: page.locator('img[src*="museum-hall"]') });
  const museumTrigger = museumPhoto.getByRole('button', { name: /^Open photo:/ });
  await museumTrigger.click();
  const museumDialog = museumPhoto.getByRole('dialog');
  await expect(museumDialog).toBeVisible();
  const museumOriginal = museumDialog.locator('img');
  await expect(museumOriginal).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fmuseum-hall.jpg/);
  await expect(museumOriginal).toHaveAttribute('width', '1280');
  await expect(museumOriginal).toHaveAttribute('height', '720');
  await expect.poll(() => museumOriginal.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  // Next rounds optimized dimensions to whole pixels at small viewport sizes.
  expect(await museumOriginal.evaluate((el: HTMLImageElement) => Math.abs(el.naturalWidth - el.naturalHeight * 1280 / 720))).toBeLessThanOrEqual(2);
  await page.keyboard.press('Escape');
  await expect(museumDialog).not.toBeVisible();
  await expect(museumTrigger).toBeFocused();

  await pragueTrigger.click();
  const pragueDialog = track.getByRole('dialog', { name: 'Kafka bookshop · Prague', exact: true });
  await expect(pragueDialog).toBeVisible();
  const pragueOriginal = pragueDialog.locator('img');
  await expect(pragueOriginal).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fprague-kafka-bookshop.jpg/);
  await expect(pragueOriginal).toHaveAttribute('width', '960');
  await expect(pragueOriginal).toHaveAttribute('height', '1280');
  await expect.poll(() => pragueOriginal.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(pragueDialog).not.toBeVisible();
  await expect(pragueTrigger).toBeFocused();

  const officePhoto = about.locator('.life-graduation-office');
  await expect(officePhoto.locator('figcaption')).toHaveText('Working in Munich');
  const officeTrigger = officePhoto.getByRole('button', { name: 'Open photo: Outside my current office · Munich', exact: true });
  await officeTrigger.click();
  const officeDialog = officePhoto.getByRole('dialog', { name: 'Outside my current office · Munich', exact: true });
  await expect(officeDialog).toBeVisible();
  const officeOriginal = officeDialog.locator('img');
  await expect(officeOriginal).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fcurrent-office.jpg/);
  await expect(officeOriginal).toHaveAttribute('width', '960');
  await expect(officeOriginal).toHaveAttribute('height', '1280');
  await expect.poll(() => officeOriginal.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(officeDialog).not.toBeVisible();
  await expect(officeTrigger).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('graduation previews and enlarged photos use only redacted assets', async ({ page, request }) => {
  await page.goto('/#about');
  for (const [frame, subject] of [['main', 'portrait'], ['friends', 'classmates']]) {
    const photo = page.locator(`.life-graduation-${frame}`);
    const trigger = photo.getByRole('button', { name: /^Open photo:/ });
    const dialog = photo.getByRole('dialog');
    const file = `graduation-${subject}`;
    await trigger.scrollIntoViewIfNeeded();
    await expect.poll(() => trigger.locator('img').evaluate((img: HTMLImageElement) =>
      img.naturalWidth && new URL(img.currentSrc).searchParams.get('url')
    )).toBe(`/images/optimized/personal/${file}-redacted.webp`);
    await trigger.click();
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.locator('img').evaluate((img: HTMLImageElement) =>
      img.naturalWidth && new URL(img.currentSrc).searchParams.get('url')
    )).toBe(`/images/personal/${file}-redacted.jpg`);
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    expect((await request.head(`/images/personal/${file}.jpg`)).status()).toBe(404);
    expect((await request.head(`/images/optimized/personal/${file}.webp`)).status()).toBe(404);
  }
});

test('education and languages are visible by default and the language anchor remains usable', async ({ page }) => {
  await page.goto('/#about');
  const background = page.locator('.life-background');
  await expect(background.locator(':scope > summary')).toHaveCount(0);
  await expect(background.getByRole('heading', { name: 'Education', exact: true })).toBeVisible();
  await expect(background.getByRole('heading', { name: 'Languages', exact: true })).toBeVisible();
  await expect(background.getByText('Bachelor’s degree', { exact: true })).toBeVisible();
  for (const [name, level] of [['Mandarin Chinese', 'Native'], ['English', 'C1'], ['German', 'A2'], ['Cantonese', 'B2']]) {
    const row = background.locator('.life-languages dl > div').filter({ has: page.getByText(name, { exact: true }) });
    await expect(row.locator('dt')).toBeVisible();
    await expect(row.locator('dd')).toHaveText(level);
  }
  const educationDetails = background.locator('.life-education details');
  await educationDetails.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(educationDetails.getByText('Before university: Hefei No. 1 High School, Anhui, China.', { exact: true })).toBeVisible();
  await educationDetails.locator('summary').click();

  await page.goto('/#languages');
  await expect(background.getByRole('heading', { name: 'Languages', exact: true })).toBeInViewport();
  if (page.viewportSize()!.width > 520) {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.locator('[data-portrait-scene] a[href="#languages"]').click();
    await expect(background.getByRole('heading', { name: 'Languages', exact: true })).toBeInViewport();
  }
});

test('the visible city map, selector and personal stories stay in sync inside About', async ({ page }) => {
  await page.goto('/#experience');
  const cities = page.locator('#about .life-cities');
  const map = cities.locator('#life-city-map');
  const overview = map.getByRole('region', { name: 'Interactive illustrated map of places Yidan has lived and worked', exact: true });
  const picker = cities.locator('.career-location-picker');
  await expect(picker.locator('.city-name strong')).toHaveText(['Munich', 'Berlin', 'Shanghai', 'Hangzhou']);
  const shanghai = picker.locator('.career-city').filter({ has: page.getByRole('button', { name: 'Shanghai', exact: true }) });
  await expect(shanghai.locator('.city-neighbourhoods button')).toHaveText(['Caohejing', 'Zhangjiang']);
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
  expect(await westLakePhoto.evaluate(el => { const bounds = el.getBoundingClientRect(); return bounds.width / bounds.height; })).toBeCloseTo(3 / 4, 2);
  await westLakePhoto.click();
  const photoDialog = cities.getByRole('dialog');
  await expect(photoDialog).toBeVisible();
  await expect(photoDialog.locator('img')).toHaveAttribute('src', /url=%2Fimages%2Fpersonal%2Fwest-lake-portrait.jpg/);
  await expect(photoDialog.locator('img')).toHaveAttribute('width', '1280');
  await expect(photoDialog.locator('img')).toHaveAttribute('height', '1280');
  await page.keyboard.press('Escape');
  await expect(photoDialog).not.toBeVisible();
  await expect(westLakePhoto).toBeFocused();
  await map.getByRole('button', { name: 'Back to overview', exact: true }).click();
  await expect(overview).toBeVisible();
  await expect(westLakeMarker).toHaveAttribute('aria-pressed', 'true');
  await expect(cities.locator('.place-life-description')).toHaveText(placeStories.longshine.description);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

  await picker.getByRole('button', { name: 'Shanghai', exact: true }).click();
  await expect(cities.locator('.place-memory')).toHaveText(placeStories.danzhu.memory!);
  await shanghai.getByRole('button', { name: 'Zhangjiang', exact: true }).click();
  await expect(cities.locator('.place-memory')).toHaveText(placeStories.glp.memory!);
  await expect(shanghai.getByRole('button', { name: 'Shanghai', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(shanghai.getByRole('button', { name: 'Zhangjiang', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('Life photo viewing switches full originals and restores the opening photo and scroll position', async ({ page }) => {
  await page.goto('/#life-outside-work');
  await page.evaluate(() => document.fonts.ready);
  const track = page.locator('.life-photo-track');
  const trigger = track.locator('.personal-photo').getByRole('button', { name: 'Open photo: Kumu Art Museum, Tallinn — a Tenet filming location', exact: true });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  const position = () => track.evaluate(element => ({ pageY: window.scrollY, trackX: element.scrollLeft }));
  const before = await position();
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const originals = [
    { caption: 'Kumu Art Museum, Tallinn — a Tenet filming location', file: 'museum-hall.jpg', width: '1280', height: '720' },
    { caption: 'Royal Museums of Fine Arts of Belgium, Brussels', file: 'brussels-royal-museums.jpg', width: '960', height: '1280' },
  ];
  async function expectOriginal(index: number) {
    const photo = originals[index];
    await expect(dialog.getByText(photo.caption, { exact: true })).toBeVisible();
    const image = dialog.locator('img');
    await expect(image).toHaveAttribute('src', new RegExp(`url=%2Fimages%2Fpersonal%2F${photo.file.replace('.', '\\.')}(?:&|$)`));
    await expect(image).toHaveAttribute('width', photo.width);
    await expect(image).toHaveAttribute('height', photo.height);
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    const bounds = await image.boundingBox();
    expect(bounds!.width / bounds!.height).toBeCloseTo(Number(photo.width) / Number(photo.height), 2);
    if (index === 0) {
      const { width, height } = page.viewportSize()!;
      expect(bounds!.width).toBeGreaterThan(Math.min(width * .78, height, 1100));
    }
  }
  await expectOriginal(0);
  const browserShortcut = await dialog.evaluate(element => element.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true }),
  ));
  expect(browserShortcut).toBe(true);
  await page.keyboard.press('ArrowRight');
  await expectOriginal(1);
  await dialog.getByRole('button', { name: 'Previous photo', exact: true }).click();
  await expectOriginal(0);
  await dialog.getByRole('button', { name: 'Next photo', exact: true }).click();
  await expectOriginal(1);
  await page.keyboard.press('ArrowLeft');
  await expectOriginal(0);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect.poll(position).toEqual(before);
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
});

test.describe('Touch gallery', () => {
  test.use({ hasTouch: true });

  test('the close button responds to the first tap immediately after a swipe', async ({ page }) => {
    await page.goto('/#life-outside-work');
    const trigger = page.getByRole('button', { name: /^Open photo: Kumu Art Museum/ });
    await trigger.tap();
    const dialog = page.getByRole('dialog');
    const image = dialog.locator('img');
    await image.evaluate((img: HTMLImageElement) => img.decode());
    const box = (await image.boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    for (let step = 0; step <= 8; step++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: step ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: box.x + box.width * (.85 - .7 * step / 8), y: box.y + box.height / 2 }],
      });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(image).toHaveAttribute('src', /brussels-royal-museums/);
    await dialog.getByRole('button', { name: 'Close photo' }).tap();
    await expect(dialog).not.toBeVisible();
  });
});

test('Contact painting opens its full image and museum source and returns focus on Escape', async ({ page }) => {
  await page.goto('/#contact');
  await page.evaluate(() => document.fonts.ready);
  const trigger = page.locator('#contact button.contact-painting');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  const before = await page.evaluate(() => window.scrollY);
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('A Spring Breeze', { exact: true })).toBeVisible();
  await expect(dialog.locator('img')).toHaveAttribute('src', /url=%2Fimages%2Fyun-shouping-spring-breeze\.jpg(?:&|$)/);
  const source = dialog.getByRole('link');
  await expect(source).toBeVisible();
  await expect(source).toHaveAttribute('href', 'https://digitalarchive.npm.gov.tw/Collection/Detail/4650?dep=P');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
});
