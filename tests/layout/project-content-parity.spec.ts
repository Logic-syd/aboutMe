import { expect, test, type Locator, type Page } from '@playwright/test';
import { projects } from '../../lib/projects';
import originalCases from '../fixtures/original-work-cases.json';

async function completeChapter(page: Page, chapter: Locator) {
  const size = await chapter.boundingBox();
  expect(size).not.toBeNull();
  if (page.viewportSize()!.width > 800) expect(size!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

for (const project of projects.filter(item => item.kind === 'commercial' && !['renewable-energy-api', 'isolarcloud', 'sports-education', 'operations-monitoring', 'smart-city-dashboards'].includes(item.slug))) {
  test(`${project.slug} retains the original work case in the collection`, async ({ page }) => {
    const originals = Object.entries(originalCases[project.slug as keyof typeof originalCases] as Record<string, string>).map(([id, text]) => ({ id, text }));
    await page.goto(`/projects#${project.slug}`);
    const reader = page.locator(`#reader-${project.slug}`);
    await expect(reader).toBeVisible();
    await expect(reader.getByRole('tablist', { name: 'Project details', exact: true })).toHaveCount(0);
    for (const text of [project.description, project.role, ...project.tags]) await expect(reader).toContainText(text);
    for (const original of originals) {
      const chapter = reader.locator(`#reader-${project.slug}-${original.id}`);
      if (project.slug === 'glp-sme-financing' && original.id === 'contribution') {
        await expect(chapter).toContainText(original.text);
        await expect(chapter).toContainText('Built currency-conversion interfaces and reconciliation-statement downloads.');
      } else await expect(chapter).toHaveText(original.text);
      await completeChapter(page, chapter);
      for (const topic of await chapter.locator('.case-note-tabs button').all()) {
        await topic.click();
        await expect(chapter.locator('.case-note-panel[aria-hidden="false"]')).toBeVisible();
        await completeChapter(page, chapter);
      }
    }
    await reader.getByRole('navigation', { name: 'In this project' }).getByRole('link', { name: /Technical approach/ }).click();
    await expect(reader.locator(`#reader-${project.slug}-approach`)).toBeFocused();
    await expect(page).toHaveURL(`/projects/view/${project.slug}#reader-${project.slug}-approach`);
    await reader.locator('.reader-close').click();
    await expect(page.locator(`#open-${project.slug}`)).toBeFocused();
  });
}

test('smart-city detail connects charts and maps to the shared display and preserves deployment details', async ({ page }) => {
  const project = projects.find(item => item.slug === 'smart-city-dashboards')!;
  await page.goto('/projects#smart-city-dashboards');
  const reader = page.locator('#reader-smart-city-dashboards');
  await expect(reader).toBeVisible();
  for (const text of [project.problem, ...project.tags, ...project.responsibilities]) await expect(reader).toContainText(text);
  await expect(reader).toContainText('Wuxi');
  await expect(reader).toContainText('Hainan');
  await expect(reader).toContainText('Taiyuan');
  await expect(reader).toContainText('The locations shared a dashboard foundation but needed different customizations.');
  await expect(reader.locator('video, canvas')).toHaveCount(0);

  const chapter = reader.locator('#reader-smart-city-dashboards-problem');
  const diagram = chapter.locator('[data-city-view]');
  await expect(diagram.locator('figcaption')).toContainText('Sample data and schematic geography');
  for (const language of ['English', 'Deutsch', '中文']) {
    await page.getByRole('button', { name: language, exact: true }).click();
    const height = (await chapter.boundingBox())!.height;
    const diagramHeight = (await diagram.boundingBox())!.height;
    for (const [index, button] of (await chapter.getByRole('group').getByRole('button').all()).entries()) {
      await button.focus();
      await page.keyboard.press('Space');
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(diagram).toHaveAttribute('data-city-view', ['all', 'charts', 'map'][index]);
      await expect(chapter.locator('article[aria-hidden="false"]')).toBeVisible();
      for (const hidden of await chapter.locator('article[aria-hidden="true"]').all()) {
        await expect(hidden).not.toBeVisible();
        await expect(hidden).toHaveAttribute('inert', '');
      }
      expect(Math.abs((await chapter.boundingBox())!.height - height)).toBeLessThan(1);
      expect(Math.abs((await diagram.boundingBox())!.height - diagramHeight)).toBeLessThan(1);
      for (const screen of await reader.locator('[data-case-screen]').all()) await completeChapter(page, screen);
      if (page.viewportSize()!.width > 800) expect((await reader.locator('[data-case-screen="intro"]').boundingBox())!.height).toBeLessThanOrEqual(page.viewportSize()!.height - 64);
    }
  }
  await page.getByRole('button', { name: 'English', exact: true }).click();
  const technical = reader.locator('#reader-smart-city-dashboards-approach');
  for (const decision of project.decisions) {
    // The historical fixture predates the owner's account of the Chrome 54 rewrite.
    if (!decision.title.includes('Chrome 54')) expect(originalCases['smart-city-dashboards'].approach).toContain(decision.text);
    await technical.getByRole('tab', { name: decision.title, exact: true }).click();
    await expect(technical.getByRole('tabpanel').locator('p')).toHaveText(decision.text.split('\n\n'));
  }
  await technical.getByRole('tab', { name: /Chrome 54/ }).click();
  for (const [language, rewrite, example] of [
    ['Deutsch', /schrieb nur diesen Teil/, /würde ich in der Konsole/],
    ['中文', /旧版浏览器支持的方式重新实现/, /我会先看浏览器/],
    ['English', /I rewrote just that part/, /I’d first check/],
  ] as const) {
    await page.getByRole('button', { name: language, exact: true }).click();
    const paragraphs = technical.getByRole('tabpanel').locator('p');
    await expect(paragraphs).toHaveText([rewrite, example]);
    await expect(paragraphs.first()).toContainText('2021');
    await expect(paragraphs.last()).toContainText('setOption');
    await completeChapter(page, technical);
  }
  await reader.getByRole('navigation', { name: 'In this project' }).getByRole('link', { name: /Charts, maps & my role/ }).click();
  await expect(reader.locator('#reader-smart-city-dashboards-contribution')).toBeFocused();
  await expect(reader.locator('#reader-smart-city-dashboards-contribution')).toBeInViewport();
  await reader.locator('.reader-close').click();
  await expect(page.locator('#open-smart-city-dashboards')).toBeFocused();
});

test('State Grid explains collaboration and role handoffs while retaining the original engineering details', async ({ page }) => {
  const project = projects.find(item => item.slug === 'operations-monitoring')!;
  await page.goto('/projects#operations-monitoring');
  const reader = page.locator('#reader-operations-monitoring');
  await expect(reader).toBeVisible();
  for (const responsibility of project.responsibilities) await expect(reader).toContainText(responsibility);
  await expect(reader.locator('#reader-operations-monitoring-problem')).toContainText('around 1,000 people');
  await expect(reader.locator('#reader-operations-monitoring-contribution')).toContainText('Composite business component');
  await expect(reader.getByText('Written case study', { exact: false })).toHaveCount(0);

  const workflow = reader.locator('#reader-operations-monitoring-workflow');
  for (const language of ['English', 'Deutsch', '中文']) {
    await page.getByRole('button', { name: language, exact: true }).click();
    const buttons = workflow.getByRole('group').getByRole('button');
    expect(await workflow.locator('[class*="cycleCenter"]').evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    const height = (await workflow.boundingBox())!.height;
    for (const button of await buttons.all()) {
      await button.focus();
      await page.keyboard.press('Space');
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(workflow.locator('article[aria-hidden="false"]')).toHaveCount(1);
      for (const hidden of await workflow.locator('article[aria-hidden="true"]').all()) {
        await expect(hidden).not.toBeVisible();
        await expect(hidden).toHaveAttribute('inert', '');
      }
      expect(Math.abs((await workflow.boundingBox())!.height - height)).toBeLessThan(1);
      for (const chapter of await reader.locator('[data-case-screen]').all()) await completeChapter(page, chapter);
    }
  }
  await page.getByRole('button', { name: 'English', exact: true }).click();
  const notes = reader.locator('#reader-operations-monitoring-approach');
  for (const decision of project.decisions) {
    expect(originalCases['operations-monitoring'].approach).toContain(decision.text);
    await notes.getByRole('tab', { name: decision.title, exact: true }).click();
    await expect(notes.getByRole('tabpanel')).toContainText(decision.text);
  }
  await reader.getByRole('navigation', { name: 'In this project' }).getByRole('link', { name: /Roles & workflows/ }).click();
  await expect(workflow).toBeFocused();
  await expect(workflow).toBeInViewport();
  await reader.locator('.reader-close').click();
  await expect(page.locator('#open-operations-monitoring')).toBeFocused();
});

test('the inline API case opens the complete case without hiding chapters behind tabs', async ({ page }) => {
  const tools = originalCases['renewable-energy-api']['api-product'];
  const engineering = originalCases['renewable-energy-api'].engineering;

  await page.goto('/projects#renewable-energy-api');
  const reader = page.locator('#reader-renewable-energy-api');
  await expect(reader.getByRole('tablist')).toHaveCount(0);
  await expect(reader.getByLabel('Platform at a glance')).toBeVisible();
  await expect(reader).toContainText('React frontend lead');
  await expect(reader).toContainText('User-level V1 · OAuth2 V2');
  await expect(reader.getByRole('heading', { name: 'API request debugger', exact: true })).toBeVisible();
  await expect(reader.locator('[data-case-demo]')).toBeVisible();
  const toolsChapter = reader.locator('#reader-renewable-energy-api-tools');
  await expect(toolsChapter).toHaveText(tools);
  await expect(toolsChapter).toContainText('allowlists, Webhook and MQTT settings');
  for (const { title, detail } of engineering) {
    const article = reader.locator('.api-reader-engineering article').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
    await expect(article).toBeVisible();
    await expect(article.locator('p')).toHaveText(detail);
  }
  for (const chapter of await reader.locator('[data-case-screen]').all()) await completeChapter(page, chapter);

  const navigation = reader.getByRole('navigation', { name: 'In this project', exact: true });
  await navigation.getByRole('link', { name: 'Platform tools', exact: false }).click();
  await expect(toolsChapter).toBeFocused();
  await expect(toolsChapter).toBeInViewport();
  await expect(page).toHaveURL('/projects/view/renewable-energy-api#reader-renewable-energy-api-tools');
  await navigation.getByRole('link', { name: 'Try API debugging', exact: false }).click();
  await reader.getByRole('button', { name: 'Run sample request', exact: true }).click();
  await expect(reader.getByRole('status')).toHaveText('Sample response received');
  await navigation.getByRole('link', { name: 'Engineering notes', exact: false }).click();
  await expect(reader.getByRole('status')).toHaveText('Sample response received');
  await expect(reader.locator('#reader-renewable-energy-api-engineering')).toBeInViewport();
  await expect(page).toHaveURL('/projects/view/renewable-energy-api#reader-renewable-energy-api-engineering');
});

test('inline solar and sports cases retain their complete original chapters and alternate topics', async ({ page }) => {
  for (const { slug, chapters } of [
    { slug: 'isolarcloud', chapters: [
      ['Product screens', 'product'], ['Plants & devices', 'features'], ['China-to-Europe migration', 'migration'], ['Interactive demo', 'data-access'],
    ] },
    { slug: 'sports-education', chapters: [
      ['Follow the data', 'sports-pipeline'], ['From 2 to 8 cameras', 'sports-scaling'], ['Explore the migration', 'sports-migration'],
    ] },
  ]) {
    const original = originalCases[slug as 'isolarcloud' | 'sports-education'] as Record<string, string>;

    await page.goto(`/projects#${slug}`);
    const reader = page.locator(`#reader-${slug}`);
    if (slug === 'sports-education') {
      await expect(reader.getByRole('tablist', { name: 'Project details', exact: true })).toHaveCount(0);
      await expect(reader.getByRole('heading', { name: 'A sample assessment session', exact: true })).toBeVisible();
      for (const chapter of await reader.locator('[data-case-screen]').all()) await completeChapter(page, chapter);
    }
    for (const [tab, id] of chapters) {
      await reader.getByRole('navigation', { name: 'In this project', exact: true }).getByRole('link', { name: new RegExp(tab) }).click();
      if (id === 'data-access') await reader.getByRole('button', { name: 'The workflow', exact: true }).click();
      const chapter = slug === 'sports-education' ? reader.locator(`#reader-${slug}-${id.replace('sports-', '')}`) : reader.locator(`#reader-${slug}-${id}`);
      await expect(chapter).toHaveText(original[id]);
      await expect(page).toHaveURL(`/projects/view/${slug}#${await chapter.getAttribute('id')}`);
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
  await reader.getByRole('navigation', { name: 'In this project' }).getByRole('link', { name: /The running interface/ }).click();
  await expect(reader.getByRole('link', { name: 'Visit Danzhu’s official website' })).toBeVisible();
  await reader.getByRole('tab', { name: 'Sharing notes', exact: true }).click();
  await expect(reader.getByRole('tabpanel', { name: 'Sharing notes', exact: true })).toContainText('Personal identifiers and location details are redacted');
  await expect(reader.locator('.case-running-figure a')).toHaveAttribute('href', '/images/danzhu-running-redacted.png');
  await completeChapter(page, reader.locator('#reader-running-mini-program-running-product'));

  await page.locator('#open-wordweave').click();
  reader = page.locator('#reader-wordweave');
  await reader.getByRole('tab', { name: 'Product' }).click();
  await reader.getByRole('button', { name: 'Mobile', exact: true }).click();
  await expect(reader.locator('#weavie-gallery h3')).toContainText('Look up a phrase');
  await reader.getByRole('button', { name: 'Next screenshot' }).click();
  await expect(reader.locator('#weavie-gallery h3')).toContainText('Practise on a phone');
  await expect(reader.locator('.reader-screen a').first()).toHaveAttribute('href', '/images/weavie-web-speak-m.png');
  await completeChapter(page, reader.locator('[data-case-screen="chapter"]'));

  await page.locator('#open-pfand-pause').click();
  reader = page.locator('#reader-pfand-pause');
  await reader.getByRole('tab', { name: 'Mobile interface', exact: true }).click();
  await expect(reader.locator('.case-mobile-copy p')).not.toBeEmpty();
  await expect(reader.locator('.case-mobile-copy li').first()).toBeVisible();
  await reader.getByRole('group', { name: 'Choose a mobile screenshot' }).getByRole('button').last().click();
  await expect(reader.locator('.case-mobile-screen a').first()).toHaveAttribute('target', '_blank');
  await completeChapter(page, reader.locator('[data-case-screen="chapter"]'));

  await page.locator('#open-catch-that-train').click();
  reader = page.locator('#reader-catch-that-train');
  await reader.getByRole('tab', { name: 'Screenshots', exact: true }).click();
  await expect(reader.locator('.case-portrait-grid img')).toHaveCount(3);
  await completeChapter(page, reader.locator('[data-case-screen]'));
});
