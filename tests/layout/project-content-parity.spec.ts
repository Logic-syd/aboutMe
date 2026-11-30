import { expect, test, type Locator, type Page } from '@playwright/test';

async function chapterText(chapter: Locator) {
  return (await chapter.textContent())!.replace(/\s+/g, ' ').trim();
}

async function completeChapter(page: Page, chapter: Locator) {
  const size = await chapter.boundingBox();
  expect(size).not.toBeNull();
  if (page.viewportSize()!.width > 800) expect(size!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test('the inline API case retains the original platform tools and all engineering explanations', async ({ page }) => {
  await page.goto('/projects/renewable-energy-api');
  const facts = await chapterText(page.getByLabel('Platform at a glance'));
  const tools = await chapterText(page.locator('#api-product'));
  const engineering = await chapterText(page.locator('#api-engineering'));

  await page.goto('/projects#renewable-energy-api');
  const reader = page.locator('#reader-renewable-energy-api');
  await expect(reader.getByLabel('Platform at a glance')).toHaveText(facts);
  await expect(reader).toContainText('React frontend lead');
  await expect(reader).toContainText('User-level V1 · OAuth2 V2');
  await completeChapter(page, reader.locator('[data-case-screen]'));

  await reader.getByRole('tab', { name: 'Platform tools', exact: true }).click();
  const toolsChapter = reader.locator('[data-case-screen]');
  await expect(toolsChapter).toHaveText(tools);
  await expect(toolsChapter).toContainText('allowlists, Webhook and MQTT settings');
  await completeChapter(page, toolsChapter);

  await reader.getByRole('tab', { name: 'Engineering notes', exact: true }).click();
  const engineeringChapter = reader.locator('[data-case-screen]');
  await expect(engineeringChapter).toHaveText(engineering);
  for (const label of ['Regional context', 'Portal and debugger', 'Response handling', 'Permissions']) {
    await reader.getByRole('tab', { name: label, exact: true }).click();
    await expect(reader.locator('.case-note-panel[aria-hidden="false"]')).toBeVisible();
    await completeChapter(page, engineeringChapter);
  }
  await expect(reader.locator('.case-note-panel[aria-hidden="false"]')).toContainText('hiding an action does not secure its API');
});

test('inline solar and sports cases retain their specialized chapters and alternate topics', async ({ page }) => {
  for (const { slug, chapters } of [
    { slug: 'isolarcloud', chapters: [
      ['Screenshots', 'product'], ['Plants & devices', 'features'], ['Engineering notes', 'migration'], ['Interactive demo', 'data-access'],
    ] },
    { slug: 'sports-education', chapters: [
      ['Camera to feedback', 'sports-pipeline'], ['From 2 to 8 cameras', 'sports-scaling'], ['Engineering notes', 'sports-migration'],
    ] },
  ]) {
    await page.goto(`/projects/${slug}`);
    const original = new Map<string, string>();
    for (const [tab, id] of chapters) original.set(tab, await chapterText(page.locator(`#${id}`)));

    await page.goto(`/projects#${slug}`);
    const reader = page.locator(`#reader-${slug}`);
    for (const [tab, id] of chapters) {
      await reader.getByRole('tablist', { name: 'Project details', exact: true }).getByRole('tab', { name: tab, exact: true }).click();
      if (id === 'data-access') await reader.getByRole('button', { name: 'The workflow', exact: true }).click();
      const chapter = reader.locator('[data-case-screen]');
      await expect(chapter).toHaveText(original.get(tab)!);
      await completeChapter(page, chapter);
      for (const topic of await chapter.locator('.case-note-tabs button').all()) {
        await topic.click();
        await expect(chapter.locator('.case-note-panel[aria-hidden="false"]')).toBeVisible();
        await completeChapter(page, chapter);
      }
    }
  }
  await page.getByRole('link', { name: /Student training mini-program/ }).click();
  await expect(page.locator('#reader-running-mini-program')).toBeInViewport();
});

test('inline galleries preserve running context, mobile explanations and the three phone captures', async ({ page }) => {
  await page.goto('/projects#running-mini-program');
  let reader = page.locator('#reader-running-mini-program');
  await reader.getByRole('tab', { name: 'Screenshots', exact: true }).click();
  await expect(reader.getByRole('link', { name: 'Visit Danzhu’s official website' })).toBeVisible();
  await reader.getByRole('tab', { name: 'Sharing notes', exact: true }).click();
  await expect(reader.locator('.case-note-panel[aria-hidden="false"]')).toContainText('Personal identifiers and location details are redacted');
  await expect(reader.locator('.case-running-figure a')).toHaveAttribute('href', '/images/danzhu-running-redacted.png');
  await completeChapter(page, reader.locator('[data-case-screen]'));

  for (const slug of ['wordweave', 'pfand-pause']) {
    await page.locator(`#open-${slug}`).click();
    reader = page.locator(`#reader-${slug}`);
    await reader.getByRole('tab', { name: 'Mobile interface', exact: true }).click();
    await expect(reader.locator('.case-mobile-copy p')).not.toBeEmpty();
    await expect(reader.locator('.case-mobile-copy li').first()).toBeVisible();
    await reader.getByRole('group', { name: 'Choose a mobile screenshot' }).getByRole('button').last().click();
    await expect(reader.locator('.case-mobile-screen a').first()).toHaveAttribute('target', '_blank');
    await completeChapter(page, reader.locator('[data-case-screen]'));
  }

  await page.locator('#open-catch-that-train').click();
  reader = page.locator('#reader-catch-that-train');
  await reader.getByRole('tab', { name: 'Screenshots', exact: true }).click();
  await expect(reader.locator('.case-portrait-grid img')).toHaveCount(3);
  await completeChapter(page, reader.locator('[data-case-screen]'));
});
