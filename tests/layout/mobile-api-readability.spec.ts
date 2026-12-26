import { expect, test, type Locator } from '@playwright/test';

test.use({ hasTouch: true });

async function expectReadableConsole(demo: Locator) {
  const issues = await demo.evaluate(root => {
    const issues: string[] = [];
    for (const element of root.querySelectorAll<HTMLElement>('*')) {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) continue;
      const label = element.tagName + ' ' + element.innerText.slice(0, 40);
      if (element.clientWidth && element.scrollWidth > element.clientWidth + 1) issues.push('Overflow in ' + label);
      if (element.matches('button, select, summary') && Math.min(width, height) < 44) issues.push('Small target ' + label);
      const minFont = element.matches('select') ? 16 : element.matches('label, button, summary') ? 14 : 12;
      if (element.innerText.trim() && parseFloat(getComputedStyle(element).fontSize) < minFont) issues.push('Small text ' + label);
    }
    return issues;
  });
  expect(issues).toEqual([]);
}

test('mobile API debugger keeps inputs, retries and raw responses readable in all three languages', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 800, 'Mobile controls');
  await page.goto('/projects#renewable-energy-api');
  const demo = page.locator('[data-case-demo="api"]');
  await expect(demo.getByRole('combobox')).toHaveCount(4);
  await page.evaluate(() => document.fonts.ready);
  await expectReadableConsole(demo);

  await page.setViewportSize({ width: 320, height: 640 });
  await demo.getByLabel('Gateway condition').selectOption('timeout');
  await demo.locator('button[lang="de"]').tap();
  await demo.getByRole('button', { name: 'Testanfrage senden' }).tap();
  await expect(demo.getByRole('status')).toHaveText('Zeitüberschreitung am Test-Gateway');
  await expectReadableConsole(demo);

  await demo.getByRole('button', { name: 'Mit verfügbarem Gateway erneut versuchen' }).tap();
  await expect(demo.getByRole('status')).toHaveText('Testantwort erhalten');
  await demo.locator('summary').tap();
  await expect(demo.locator('pre')).toContainText('result_code');
  await expectReadableConsole(demo);

  await demo.locator('button[lang="zh"]').tap();
  await expect(demo.getByRole('status')).toHaveText('已收到示例响应');
  await expectReadableConsole(demo);
  await page.setViewportSize({ width: 390, height: 844 });
  await demo.locator('button[lang="en"]').tap();
  await expect(demo.locator('pre')).toBeVisible();
  await expectReadableConsole(demo);
});
