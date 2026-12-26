import { expect, test } from '@playwright/test';
import { fingardPayments, solarChecks, wordweaveNotes } from '../../lib/project-practice';
import { projects } from '../../lib/projects';
import { cardCopy } from '../../lib/project-catalog';
import { caseDemos, caseIntroductions } from '../../lib/project-case-introductions';
import { translations } from '../../lib/portfolio-translations';
import { readerTranslations } from '../../lib/reader-translations';

test('all 17 cards use localized engineering highlights independently of the reader copy', async ({ page }) => {
  await page.goto('/projects');
  const cards = page.locator('.universe-project-card');
  const slugs = await cards.evaluateAll(items => items.map(item => item.getAttribute('data-project')!));
  expect([...slugs].sort()).toEqual(Object.keys(cardCopy).sort());
  for (const [button, lang] of [['Deutsch', 'de'], ['中文', 'zh'], ['English', 'en']] as const) {
    await page.getByRole('button', { name: button, exact: true }).click();
    await expect(cards.locator('.project-card-copy > p')).toHaveText(slugs.map(slug => cardCopy[slug][lang]));
    expect(await cards.evaluateAll(items => items.filter(item => item.scrollWidth > item.clientWidth + 1).length)).toBe(0);
  }
  for (const project of projects) {
    const copy = cardCopy[project.slug];
    expect(copy.en).not.toBe(project.description);
    expect(new Set(Object.values(copy)).size).toBe(3);
  }
  await expect(page.locator('#open-wordweave')).toContainText('7 more model calls');
  await expect(page.locator('#open-sports-education')).toContainText('2 to 8 camera feeds');
  await expect(page.locator('#open-medical-curriculum')).toContainText('about 6 weeks');
});

test('both reader languages cover every project narrative and screenshot', () => {
  const copy = { ...translations, ...readerTranslations };
  const missing: string[] = [];
  for (const project of projects) {
    const intro = caseIntroductions[project.slug as keyof typeof caseIntroductions];
    const demo = caseDemos[project.slug as keyof typeof caseDemos];
    const strings = [
      project.description, project.role, project.category, project.affiliation, project.status,
      ...Object.values(intro ?? {}), ...Object.values(demo ?? {}), ...Object.values(project.caseHeadings ?? {}),
      project.problem, ...project.responsibilities, ...project.decisions.flatMap(note => [note.title, note.text]),
      project.delivery, project.lesson, project.mobileDescription, ...(project.mobileHighlights ?? []),
      ...[...(project.screenshots ?? []), ...(project.mobileScreenshots ?? [])].flatMap(screen => [screen.caption, screen.alt, screen.label]),
      ...project.flow.filter(label => label !== 'PostgreSQL'),
    ];
    for (const text of strings) {
      if (!text) continue;
      for (const lang of ['de', 'zh'] as const) {
        if (!copy[text]?.[lang]?.trim() || (text.length > 50 && copy[text][lang] === text)) missing.push(`${project.slug} (${lang}): ${text}`);
      }
    }
  }
  const examples = [fingardPayments, ...solarChecks, ...wordweaveNotes];
  for (const text of [...examples.flatMap(note => [note.title, note.text]), ...wordweaveNotes.map(note => note.label)]) {
    for (const lang of ['de', 'zh'] as const) {
      if (!copy[text]?.[lang]?.trim() || copy[text][lang] === text) missing.push(`Example (${lang}): ${text}`);
    }
  }
  expect(missing).toEqual([]);
});

test('the active API case and completed sample switch languages together', async ({ page }) => {
  await page.goto('/projects#renewable-energy-api');
  const reader = page.locator('#reader-renewable-energy-api');
  const language = page.getByRole('group', { name: 'Website language' });
  const demo = reader.locator('[data-case-demo="api"]');
  await demo.getByRole('button', { name: 'Run sample request' }).click();
  await expect(demo.getByRole('status')).toHaveText('Sample response received');
  for (const [name, role, result] of [
    ['中文', 'React 前端负责人', '已收到示例响应'],
    ['Deutsch', 'Leitung des React-Frontends', 'Testantwort erhalten'],
    ['English', 'React frontend lead', 'Sample response received'],
  ]) {
    await language.getByRole('button', { name, exact: true }).click();
    await expect(reader.locator('.api-reader-ownership h3')).toHaveText(role);
    await expect(demo.getByRole('status')).toHaveText(result);
    await expect(page).toHaveURL('/projects/view/renewable-energy-api');
  }
});

test('Weavie retains the selected screenshot and topic while translating the reader', async ({ page }) => {
  await page.goto('/projects#wordweave');
  const reader = page.locator('#reader-wordweave');
  const language = page.getByRole('group', { name: 'Website language' });
  const wordweave = projects.find(project => project.slug === 'wordweave')!;
  const heading = reader.locator('#reader-wordweave-title');
  await expect(heading).toHaveText('Weavie');
  await expect(page.locator('#open-wordweave h3')).toHaveText('Weavie');
  await reader.getByRole('tab', { name: 'Screenshots' }).click();
  await reader.getByRole('button', { name: 'Listening', exact: true }).click();
  await language.getByRole('button', { name: '中文' }).click();
  await expect(heading).toHaveText('Weavie');
  await expect(reader.locator('.reader-image-picker button[aria-pressed=true]')).toHaveText('听力');
  await expect(reader.locator('figcaption')).toHaveText(readerTranslations[wordweave.screenshots![1].caption].zh);
  await reader.locator('[id$="-engineering-tab"]').click();
  await reader.locator('.case-note-tabs button').nth(1).click();
  await language.getByRole('button', { name: 'Deutsch' }).click();
  await expect(heading).toHaveText('Weavie');
  await expect(reader.locator('.case-note-panel[aria-hidden=false] p')).toHaveText(readerTranslations[wordweave.decisions[1].text].de);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('the translated sports console fits all three participants', async ({ page }) => {
  await page.goto('/projects#sports-education');
  const panel = page.locator('[data-case-demo="sports"] [class*="sidePanel"]');
  await expect(panel).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const name of ['Deutsch', '中文']) {
    await page.getByRole('group', { name: 'Website language' }).getByRole('button', { name }).click();
    await expect(panel.locator('[data-participants="3"] > div')).toHaveCount(3);
    const fits = await panel.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1);
    expect(fits).toBe(true);
  }
});

test('the builder translates its options but preserves visitor input', async ({ page }) => {
  await page.goto('/projects#low-code-platform');
  const demo = page.locator('[data-case-demo="low-code"]');
  await demo.getByRole('button', { name: 'Try your app' }).click();
  await demo.getByLabel('Site name').fill('Reading');
  await demo.getByLabel('Priority').selectOption('Urgent');
  await demo.getByRole('button', { name: 'Submit sample' }).click();
  const receipt = demo.locator('dl');
  await expect(receipt).toContainText('Urgent');
  for (const [name, value] of [['Deutsch', 'Dringend'], ['中文', '紧急']]) {
    await page.getByRole('group', { name: 'Website language' }).getByRole('button', { name }).click();
    await expect(receipt).toContainText(value);
    await expect(receipt).toContainText('Reading');
  }
});

test('project examples show the implementation and preserve the selected Weavie test across languages', async ({ page }) => {
  await page.goto('/projects#ronghe-pay');
  await expect(page.locator('#reader-ronghe-pay-payments')).toContainText(fingardPayments.text);
  await page.goto('/projects#isolarcloud');
  for (const note of solarChecks) await expect(page.locator('#reader-isolarcloud-checks')).toContainText(note.text);
  await page.goto('/projects#wordweave');
  const reader = page.locator('#reader-wordweave');
  await reader.getByRole('tab', { name: 'Testing & reliability' }).click();
  const chapter = reader.locator('#reader-wordweave-testing');
  for (const note of wordweaveNotes) {
    await chapter.getByRole('tab', { name: note.label }).click();
    const panel = chapter.getByRole('tabpanel');
    await expect(panel).toContainText(note.text);
    expect(await panel.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  }
  const last = wordweaveNotes[wordweaveNotes.length - 1];
  for (const [name, lang] of [['Deutsch', 'de'], ['中文', 'zh']] as const) {
    await page.getByRole('group', { name: 'Website language' }).getByRole('button', { name }).click();
    await expect(chapter.getByRole('tabpanel')).toContainText(readerTranslations[last.text][lang]);
  }
});

test('Weavie publishing stages and recovery evidence are localized', async ({ page }) => {
  await page.goto('/projects#wordweave');
  const reader = page.locator('#reader-wordweave');
  const language = page.getByRole('group', { name: 'Website language' });
  await reader.locator('#reader-wordweave-workflow-tab').click();
  const workflow = reader.locator('#reader-wordweave-workflow');
  await expect(workflow.locator('a')).toHaveAttribute('href', '/images/weavie-architecture.svg');
  await expect.poll(() => workflow.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1280);
  for (const [locale, text] of [['Deutsch', 'Modellaufruf'], ['中文', '审校'], ['English', 'separate model call']]) {
    await language.getByRole('button', { name: locale, exact: true }).click();
    for (const button of await workflow.getByRole('button').all()) {
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      if (page.viewportSize()!.width > 800) expect((await workflow.boundingBox())!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    }
    await workflow.getByRole('button').nth(2).click();
    await expect(reader.locator('#wordweave-stage > [aria-hidden=false]')).toContainText(text);
  }
  await reader.locator('#reader-wordweave-recovery-tab').click();
  const recovery = reader.locator('#reader-wordweave-recovery');
  await expect(recovery.locator('ol strong')).toHaveText(['18', '20', '20', '27', '27']);
  await expect(recovery.locator('ol a').nth(3)).toHaveAttribute('href', /runs\/49809898828$/);
  for (const [locale, phrase] of [['English', '2,185 English words'], ['中文', '2,185 词'], ['Deutsch', '2.185 englische Wörter']]) {
    await language.getByRole('button', { name: locale, exact: true }).click();
    await expect(recovery).toContainText(phrase);
    expect(await recovery.evaluate(section => section.scrollWidth - section.clientWidth)).toBeLessThanOrEqual(1);
  }
});
