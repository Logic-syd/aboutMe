import { expect, test, type Page } from '@playwright/test';
import { heroPhoto } from '../../lib/about';

async function loadPortrait(page: Page) {
  const requests: string[] = [];
  page.on('request', request => {
    if (request.url().includes('garden-portrait-seated')) requests.push(request.url());
  });
  await page.goto('/');
  const image = page.locator('[data-hero-portrait] img');
  await image.evaluate((img: HTMLImageElement) => img.decode());
  const source = await image.evaluate((img: HTMLImageElement) => {
    const resource = performance.getEntriesByName(img.currentSrc)[0] as PerformanceResourceTiming;
    return {
      url: img.currentSrc, width: img.naturalWidth, height: img.naturalHeight,
      initiator: resource.initiatorType, bytes: resource.encodedBodySize,
    };
  });
  expect(requests).toEqual([source.url]);
  expect(source.initiator).toBe('link');
  return { image, source, requests };
}

test('desktops and landscape phones only preload the full garden photograph', async ({ page }) => {
  if (page.viewportSize()!.width <= 520) await page.setViewportSize({ width: 844, height: 390 });
  const { source } = await loadPortrait(page);
  expect(new URL(source.url).searchParams.get('url')).toContain('garden-portrait-seated.webp');
});

test.describe('high-density phone portrait', () => {
  test.skip(({ viewport }) => !viewport || viewport.width > 520, 'Phone viewport');
  test.use({ deviceScaleFactor: 3, isMobile: true, reducedMotion: 'no-preference' });

  test('the lighter crop keeps the full source height and framing without a second request', async ({ page }) => {
    const { image, source, requests } = await loadPortrait(page);
    expect(source.url).toMatch(/-mobile\.avif$/);
    expect(source.bytes).toBeGreaterThan(0);
    expect(source.bytes).toBeLessThan(85_724); // Previous full-width Next.js WebP.
    expect(source.width).toBeLessThan(heroPhoto.width);
    expect(source.height).toBe(heroPhoto.height);
    await expect(image).toHaveCSS('object-position', '80% 0%');

    await page.locator('[data-portrait-frame]').evaluate(frame => {
      const cover = frame.closest('section')!;
      const scene = frame.parentElement!;
      window.scrollTo({ top: cover.offsetTop + cover.offsetHeight - scene.offsetHeight + 2, behavior: 'instant' });
    });
    await expect(image).toHaveCSS('object-position', '80% 45%');
    // At the widest framed aspect ratio the crop must still cover by height.
    await page.setViewportSize({ width: 387, height: 620 });
    await expect(image).toHaveCSS('object-position', '80% 45%');
    const box = (await image.boundingBox())!;
    expect(box.width / box.height).toBeLessThan(source.width / source.height);
    expect(requests).toEqual([source.url]);
  });
});
