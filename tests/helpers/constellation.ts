import { expect, type Page } from '@playwright/test';
import type { RootState } from '@react-three/fiber';

export async function locateRenderer(page: Page) {
  await expect(page.locator('[data-node-id="root"]')).toBeVisible();
  // Read Three's projected positions to aim real pointer events at the spheres.
  // No synthetic selection calls or production-only testing hooks are needed.
  await page.locator('.universe-orbit canvas').evaluate(canvas => {
    type Hook = { memoizedState?: { current?: RootState }; next?: Hook };
    type Fiber = { memoizedState?: Hook; return?: Fiber };
    const element = canvas as HTMLCanvasElement & Record<string, unknown>;
    let fiber = element[Object.keys(element).find(key => key.startsWith('__reactFiber'))!] as Fiber | undefined;
    while (fiber) {
      let hook = fiber.memoizedState;
      for (let count = 0; hook && count < 120; count++, hook = hook.next) {
        const state = hook.memoizedState?.current;
        if (state?.scene && state?.camera) { Object.assign(window, { pointerTestScene: state }); return; }
      }
      fiber = fiber.return;
    }
    throw new Error('The rendered constellation is not ready');
  });
}

export async function spherePositions(page: Page) {
  return page.evaluate(() => {
    const state = (window as unknown as { pointerTestScene: RootState }).pointerTestScene.get();
    const rect = state.gl.domElement.getBoundingClientRect();
    const positions: Record<string, { x: number; y: number }> = {};
    state.scene.traverse(object => {
      if (!/^(project|technology|root|leaf)-/.test(object.name)) return;
      const point = object.getWorldPosition(object.position.clone()).project(state.camera);
      positions[object.name] = { x: rect.x + (point.x + 1) * rect.width / 2, y: rect.y + (1 - point.y) * rect.height / 2 };
    });
    return positions;
  });
}

export async function cameraView(page: Page) {
  return page.evaluate(() => {
    const state = (window as unknown as { pointerTestScene: RootState }).pointerTestScene.get();
    return { position: state.camera.position.toArray(), quaternion: state.camera.quaternion.toArray(), projection: state.camera.projectionMatrix.toArray() };
  });
}
