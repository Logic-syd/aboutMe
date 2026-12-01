import { expect, test, type Page } from '@playwright/test';
import { locateRenderer, spherePositions } from '../helpers/constellation';

async function hoverWithoutReflow(page: Page, slug: string) {
  const before = await spherePositions(page), point = before[`project-${slug}`];
  await page.mouse.move(point.x, point.y);
  await expect(page.locator(`[data-node-id="${slug}"]`)).toBeVisible();
  const hidden = await page.evaluate(async slug => {
    let missing = 0;
    for (let sample = 0; sample < 20; sample++) {
      if (!document.querySelector(`[data-node-id="${slug}"]`)?.getClientRects().length) missing++;
      await new Promise(resolve => setTimeout(resolve, 40));
    }
    return missing;
  }, slug);
  expect(hidden, 'The name stays visible under a stationary pointer').toBe(0);
  const after = await spherePositions(page);
  for (const [name, position] of Object.entries(before)) {
    if (!after[name]) continue;
    expect(Math.hypot(position.x - after[name].x, position.y - after[name].y), `${name}: hovering must not rearrange the scene`).toBeLessThan(14);
  }
}

test('real sphere clicks expand locally on either side and hover never rearranges the branch', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects');
  const stage = page.locator('.universe-orbit');
  await stage.scrollIntoViewIfNeeded();
  await locateRenderer(page);
  await page.waitForTimeout(1200);

  for (const slug of ['ronghe-pay', 'renewable-energy-api']) {
    await hoverWithoutReflow(page, slug);
    await expect(page.locator('.orbit-technologies')).toHaveCount(0);
    const before = (await spherePositions(page))[`project-${slug}`];
    await page.mouse.click(before.x, before.y);
    await page.mouse.move(1, 1);
    await expect(stage.locator(`[data-node-id="${slug}"] button`)).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(1200);
    const nodes = await spherePositions(page), after = nodes[`project-${slug}`];
    expect(Math.hypot(before.x - after.x, before.y - after.y), 'The clicked planet stays at its original location').toBeLessThan(40);
    const satellites = Object.entries(nodes).filter(([name]) => name.startsWith(`technology-${slug}-`)).map(([, point]) => point);
    expect(satellites.length).toBeGreaterThanOrEqual(4);
    const frame = (await stage.boundingBox())!;
    if (Math.min(after.x - frame.x, frame.x + frame.width - after.x) > 300) {
      expect(Math.min(...satellites.map(point => point.x))).toBeLessThan(after.x - 35);
      expect(Math.max(...satellites.map(point => point.x))).toBeGreaterThan(after.x + 35);
    } else {
      // Edge planets keep their anchor and fan into the available space.
      expect(Math.max(...satellites.map(point => point.x)) - Math.min(...satellites.map(point => point.x))).toBeGreaterThan(30);
      expect(Math.max(...satellites.map(point => point.y)) - Math.min(...satellites.map(point => point.y))).toBeGreaterThan(45);
    }
    await stage.screenshot({ path: testInfo.outputPath(`${slug}-expanded.png`) });
    await hoverWithoutReflow(page, 'isolarcloud');
    await expect(stage.locator(`[data-node-id="${slug}"] button`)).toHaveAttribute('aria-pressed', 'true');

    const selected = (await spherePositions(page))[`project-${slug}`];
    await page.mouse.click(selected.x, selected.y);
    await page.mouse.move(1, 1);
    await expect(page.locator('.orbit-technologies')).toHaveCount(0);
    await page.waitForTimeout(900);
  }
});
