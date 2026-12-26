import { expect, test } from '@playwright/test';

const button = 'button[data-particle-toggle]';
const particles = 'canvas[data-portrait-particles]';

test('portrait particles reuse the loaded photograph and exit on Escape or framing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const requests: string[] = [];
  page.on('request', request => {
    if (request.url().includes('garden-portrait-seated')) requests.push(request.url());
  });
  await page.goto('/');
  const toggle = page.locator(button);
  const canvas = page.locator(particles);
  const photo = page.locator('[data-hero-portrait] img');
  const src = await photo.evaluate(async (img: HTMLImageElement) => { await img.decode(); return img.currentSrc; });
  await expect(canvas).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(toggle).toBeInViewport({ ratio: .99 });
  await page.evaluate(() => document.fonts.ready);
  const overlaps = await toggle.evaluate(element => {
    const b = element.getBoundingClientRect();
    return [...document.querySelectorAll('[data-portrait-scene] a[href="#languages"], [data-hero-actions]')].some(other => {
      const r = other.getBoundingClientRect();
      return b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top;
    });
  });
  expect(overlaps).toBe(false);
  const box = (await photo.boundingBox())!;
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(canvas).toHaveAttribute('data-renderer', /^(webgl|2d)$/);
  expect(await canvas.boundingBox()).toEqual(box);
  await page.mouse.move(box.width / 2, box.height / 2, { steps: 3 });
  await page.keyboard.press('Escape');
  await expect(canvas).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  await toggle.click();
  await expect(canvas).toHaveAttribute('data-renderer', /^(webgl|2d)$/);
  await page.locator('[data-portrait-scene]').evaluate((scene: HTMLElement) => {
    const cover = scene.closest('section')!;
    window.scrollTo({ top: cover.offsetTop + cover.offsetHeight - scene.offsetHeight + 2, behavior: 'instant' });
  });
  await expect(page.locator('[data-portrait-frame]')).toHaveAttribute('data-ribbon-readable', 'true');
  await expect(canvas).toHaveCount(0);
  await expect(toggle).toBeHidden();
  expect(requests).toEqual([src]);
});

test('the particle count reflects the GPU draw and the keyboard can restart an idle portrait', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    if (!window.WebGL2RenderingContext) return;
    const draw = WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays = function (mode, first, count) {
      draw.call(this, mode, first, count);
      if (mode === this.POINTS && this.canvas instanceof HTMLCanvasElement && this.canvas.hasAttribute('data-portrait-particles')) {
        this.canvas.dataset.testPoints = String(count);
        this.canvas.dataset.testFrames = String(Number(this.canvas.dataset.testFrames ?? 0) + 1);
      }
    };
  });
  await page.goto('/');
  test.skip(!await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')), 'Browser has no WebGL2');
  const toggle = page.locator(button);
  const canvas = page.locator(particles);
  await toggle.press('Enter');
  await expect(canvas).toHaveAttribute('data-renderer', 'webgl');
  await expect(canvas).toHaveAttribute('data-test-points', /^[1-9]\d+$/);
  const count = Number(await canvas.getAttribute('data-test-points'));
  await expect(toggle).toHaveAccessibleDescription(new RegExp(count.toLocaleString('en') + ' particles.*arrow keys'));
  const frames = async () => Number(await canvas.getAttribute('data-test-frames'));
  await expect.poll(async () => {
    const before = await frames();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    return await frames() === before;
  }).toBe(true);
  const idle = await frames();
  await toggle.press('ArrowRight');
  await expect.poll(frames).toBeGreaterThan(idle);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the 2D fallback stays still with reduced motion and can be toggled off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (original, target, args) => args[0].includes('webgl') ? null : Reflect.apply(original, target, args),
    });
  });
  await page.goto('/');
  const toggle = page.locator(button);
  const canvas = page.locator(particles);
  await toggle.click();
  await expect(canvas).toHaveAttribute('data-renderer', '2d');
  expect(await canvas.evaluate(async (el: HTMLCanvasElement) => {
    const before = el.toDataURL();
    el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 120, clientY: 210 }));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return el.toDataURL() === before;
  })).toBe(true);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(canvas).toHaveCount(0);
});
