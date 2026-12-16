import { expect, test, type Page } from '@playwright/test';
import { locateRenderer, spherePositions } from '../helpers/constellation';

async function hoverWithoutReflow(page: Page, slug: string) {
  // Let the preceding expansion/collapse finish before measuring hover alone.
  // Background spheres can still be giving way after the branch has appeared.
  await expect.poll(async () => {
    const before = await spherePositions(page);
    await page.waitForTimeout(150);
    const after = await spherePositions(page);
    return Math.max(...Object.entries(before).map(([name, point]) => after[name]
      ? Math.hypot(point.x - after[name].x, point.y - after[name].y) : 0));
  }, { message: 'The preceding click animation settles before checking hover', timeout: 5000 }).toBeLessThan(1.5);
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

test('returning to My work closes the reader opened from the 3D constellation', async ({ page }) => {
  await page.goto('/projects');
  const stage = page.locator('.universe-orbit');
  await stage.scrollIntoViewIfNeeded();
  await locateRenderer(page);
  const city = (await spherePositions(page))['project-smart-city-dashboards'];
  await page.mouse.click(city.x, city.y);
  await stage.locator('[data-node-id="smart-city-dashboards"] .space-case-link').click();
  await expect(page.locator('#reader-smart-city-dashboards')).toBeFocused();
  await stage.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await stage.locator('[data-node-id="root"] button').click();
  await expect(stage).toHaveAttribute('data-expanded', 'false');
  await expect(page.locator('.project-expansion')).toHaveCount(0);
  await expect(page).toHaveURL('/projects');
  await expect(stage).toBeInViewport();
});

test('real sphere clicks expand locally on either side and hover never rearranges the branch', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects');
  const stage = page.locator('.universe-orbit');
  await stage.scrollIntoViewIfNeeded();
  await locateRenderer(page);
  // The initial spring simulation stops after 1.7s. The overview should
  // still drift a few pixels, without moving the central sun.
  await page.waitForTimeout(3100);
  const idle = await spherePositions(page);
  await expect.poll(async () => {
    const now = await spherePositions(page);
    return Math.max(...Object.keys(idle).filter(id => id.startsWith('project-')).map(id => Math.abs(now[id].y - idle[id].y)));
  }).toBeGreaterThan(1);
  expect((await spherePositions(page))['root-root']).toEqual(idle['root-root']);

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
    const root = nodes['root-root'];
    expect(Math.abs(root.x - frame.x - frame.width / 2), 'My work stays at the horizontal center').toBeLessThan(1);
    expect(Math.abs(root.y - frame.y - frame.height / 2), 'My work stays at the vertical center').toBeLessThan(1);
    const materials = await page.evaluate(() => {
      const state = (window as unknown as { pointerTestScene: import('@react-three/fiber').RootState }).pointerTestScene.get();
      const result: Record<string, number> = {};
      state.scene.traverse(object => {
        if (!/^(project|root)-/.test(object.name)) return;
        const sphere = object.children.find(child => (child as import('three').Mesh).geometry?.type === 'SphereGeometry') as import('three').Mesh<import('three').SphereGeometry, import('three').MeshPhysicalMaterial>;
        if (sphere) result[object.name] = sphere.material.opacity;
      });
      return result;
    });
    expect(materials[`project-${slug}`]).toBe(1);
    for (const [name, opacity] of Object.entries(materials)) {
      if (name !== `project-${slug}`) expect(opacity, `${name} recedes behind the selected project`).toBeLessThan(.3);
    }
    await expect(stage.locator('[data-node-id="root"]')).toHaveText('My work');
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

    // Technologies give a small click response, without creating another tier
    // of spheres or moving the branch to a new reading position.
    const technologyId = `technology-${slug}-tech-0`;
    const beforeTechnology = await spherePositions(page);
    await page.mouse.click(beforeTechnology[technologyId].x, beforeTechnology[technologyId].y);
    await page.mouse.move(1, 1);
    await expect(page.locator('.orbit-technologies > button').first()).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(600);
    const afterTechnology = await spherePositions(page);
    expect(Object.keys(afterTechnology)).toEqual(Object.keys(beforeTechnology));
    expect(Object.keys(afterTechnology).some(name => name.startsWith('leaf-'))).toBe(false);
    expect(Math.hypot(afterTechnology[technologyId].x - beforeTechnology[technologyId].x,
      afterTechnology[technologyId].y - beforeTechnology[technologyId].y), 'A technology click only gives a gentle bounce').toBeLessThan(20);
    await stage.screenshot({ path: testInfo.outputPath(`${slug}-technology-selected.png`) });

    const selected = (await spherePositions(page))[`project-${slug}`];
    await page.mouse.click(selected.x, selected.y);
    await page.mouse.move(1, 1);
    await expect(page.locator('.orbit-technologies')).toHaveCount(0);
    await page.waitForTimeout(900);
  }
});
