import { expect, test } from '@playwright/test';
import { projects } from '../../lib/projects';
import { readerTranslations } from '../../lib/reader-translations';
import { edition, extensionViews } from '../../lib/weavie-case';

const route = '/projects/view/weavie';

test('Weavie compares the same licensed paragraph at three levels, including by keyboard', async ({ page }) => {
  await page.goto(route);
  const reader = page.locator('#reader-wordweave');
  const sample = reader.locator('[data-case-demo="weavie"]');
  const levels = sample.getByRole('radio');
  const active = sample.locator('p[lang="zh-Hans"][aria-hidden=false]');
  const original = sample.locator('p[lang="en"]');
  const languages = page.getByRole('group', { name: 'Website language' });
  await expect(levels).toHaveCount(3);
  await expect(levels.nth(1)).toBeChecked();
  await expect(sample.locator('a').first()).toHaveAttribute('href', edition);
  await expect(sample.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
  await expect(sample.getByRole('link', { name: /Philip Walton/ })).toHaveAttribute('href', 'https://web.dev/articles/user-centric-performance-metrics');
  await expect(original).toContainText('no single metric is sufficient to capture all the performance characteristics of a page.');
  await expect(active.locator('mark')).toHaveText('no single metric is sufficient');
  await expect(original.locator('mark')).toHaveText('no single metric is sufficient');
  const height = (await sample.boundingBox())!.height;
  await levels.nth(1).press('ArrowRight');
  await expect(levels.last()).toBeChecked();
  await expect(active.locator('mark')).toHaveText('no single metric is sufficient to capture all the performance characteristics of a page');
  await expect(original.locator('mark')).toHaveText(await active.locator('mark').innerText());
  expect((await sample.boundingBox())!.height).toBeCloseTo(height, 0);
  for (const [locale, label] of [['Deutsch', 'Viel'], ['中文', '较多'], ['English', 'High']]) {
    await languages.getByRole('button', { name: locale, exact: true }).click();
    await expect(sample.getByRole('radio', { name: label, exact: true })).toBeChecked();
    await expect(active).toContainText('了解这些指标的不同用途后');
    const nav = reader.locator('.reader-tabs');
    expect(await nav.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    if (page.viewportSize()!.width === 390) {
      expect(await nav.evaluate(el => new Set([...el.children].map(link => link.getBoundingClientRect().top)).size)).toBe(1);
    }
  }
  await levels.first().check();
  await expect(active).toHaveText('考虑到性能指标种类繁多，没有任何单一指标足以涵盖页面的所有性能特征。');
  await expect(original.locator('mark')).toHaveCount(0);
  await expect(page).toHaveURL(route);
});

test('Weavie shows the shipped products, keeps the reading order and zooms all eight complete images', async ({ page }) => {
  await page.goto('/projects#wordweave');
  const reader = page.locator('#reader-wordweave');
  const project = projects.find(item => item.slug === 'wordweave')!;
  const tabs = reader.getByRole('tablist');
  await expect(tabs.getByRole('tab')).toHaveText(['Overview', 'Product', 'Engineering']);
  await expect(reader.getByRole('link', { name: 'Chrome · 语境' })).toHaveAttribute('href', 'https://chromewebstore.google.com/detail/mmopomngnbeogjchjlbcegphejjpkfll');
  await expect(reader.getByRole('link', { name: 'Web app · WordWeave' })).toHaveAttribute('href', 'https://weavie.netlify.app/read');
  await expect(reader.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/Logic-syd/wordweave');
  await expect(reader.getByRole('img')).toHaveCount(0);
  await tabs.getByRole('tab', { name: 'Product' }).click();
  const gallery = reader.locator('#weavie-gallery');
  const links = gallery.locator('figure > a');
  const images = [
    extensionViews.map(view => ({ ...view, src: view.image })),
    project.screenshots!,
    project.mobileScreenshots!,
  ];
  for (const [group, views] of images.entries()) {
    const control = reader.getByRole('group', { name: 'Product views' }).getByRole('button').nth(group);
    await control.click();
    await expect(control).toHaveAttribute('aria-pressed', 'true');
    for (const [index, screen] of views.entries()) {
      await expect(gallery).toContainText(`${index + 1} / ${views.length}`);
      const img = gallery.getByRole('img');
      await expect(img).toHaveAttribute('alt', screen.alt);
      await expect(links).toHaveAttribute('href', screen.src);
      await expect(links).toHaveAttribute('target', '_blank');
      await expect(gallery.locator('figcaption')).not.toBeEmpty();
      expect(await img.evaluate(async (el: HTMLImageElement) => {
        await el.decode();
        return getComputedStyle(el).objectFit;
      })).toBe('contain');
      await links.click();
      const dialog = reader.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('figcaption')).toContainText(screen.caption);
      await expect(dialog.getByRole('img')).toHaveAttribute('src', screen.src);
      if (group === 0) {
        const view = extensionViews[index];
        await expect(dialog).toContainText(view.detail);
        await expect(dialog.getByRole('link', { name: view.link })).toHaveAttribute('href', view.url);
      }
      if (index === 0) await page.keyboard.press('Escape');
      else await dialog.getByRole('button', { name: 'Close image' }).click();
      await expect(dialog).not.toBeVisible();
      await expect(links).toBeFocused();
      await gallery.getByRole('button', { name: 'Next screenshot' }).click();
    }
    await expect(links).toHaveAttribute('href', views[0].src);
    await gallery.getByRole('button', { name: 'Previous screenshot' }).click();
    await expect(links).toHaveAttribute('href', views[views.length - 1].src);
  }
  await expect(page).toHaveURL(route + '#reader-wordweave-mobile');
  await page.goBack();
  await expect(page.locator('#reader-wordweave-screens')).toBeInViewport();
  await expect(links).toHaveAttribute('href', project.screenshots![2].src);
  await page.goForward();
  await expect(page.locator('#reader-wordweave-mobile')).toBeInViewport();
  await page.reload();
  await expect(page.locator('#reader-wordweave-product-tab')).toHaveAttribute('aria-selected', 'true');
  await expect(links).toHaveAttribute('href', project.mobileScreenshots![0].src);
  await reader.getByRole('button', { name: 'Close project', exact: true }).click();
  await expect(page.locator('#open-wordweave')).toBeFocused();
});

test('both overview results lead to independently verifiable evidence and the questions collapse', async ({ page }) => {
  await page.goto(route);
  const reader = page.locator('#reader-wordweave');
  const overview = reader.locator('#reader-wordweave-overview');
  const open = reader.locator('button[aria-expanded=true]');
  await expect(overview).toContainText('64-paragraph browser test');
  await expect(overview).not.toContainText('model calls');
  await overview.getByRole('link', { name: /Retranslating only/ }).click();
  const engineering = reader.locator('#reader-wordweave-engineering-tab');
  await expect(engineering).toBeFocused();
  await expect(open).toHaveCount(1);
  await expect(reader.locator('dl')).toContainText('63 remained');
  await expect(reader.getByRole('link', { name: 'Browser test' })).toHaveAttribute('href', /x-inline-updates\.mjs#L13-L117$/);
  await expect(reader.getByRole('link', { name: 'DOM handling' })).toHaveAttribute('href', /render\.ts#L228-L337$/);
  await open.press('Space');
  await expect(open).toHaveCount(0);
  await expect(reader.locator('dl')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(open).toHaveCount(1);
  await reader.locator('#reader-wordweave-overview-tab').click();
  await overview.getByRole('link', { name: /The first article stayed online/ }).click();
  await expect(page).toHaveURL(route + '#reader-wordweave-recovery');
  await expect(open).toHaveAccessibleName('How did I recover a partial edition?');
  await expect(reader.locator('dt')).toHaveText(['Before recovery', '7 more calls', '27 calls in total']);
  await expect(reader.getByRole('link', { name: 'Run log' })).toHaveAttribute('href', /runs\/49809898828$/);
  await reader.getByRole('button', { name: /validate three versions/ }).click();
  await expect(open).toHaveCount(1);
  await expect(reader.locator('dl')).toContainText('30% more English words');
  await expect(reader.locator('dl')).toContainText('4/5');
  for (const [locale, phrase] of [['Deutsch', 'englische Wörter'], ['中文', '英文词数']]) {
    await page.getByRole('button', { name: locale, exact: true }).click();
    await expect(reader.locator('dl')).toContainText(phrase);
    await expect(page).toHaveURL(route + '#reader-wordweave-workflow');
  }
});

test('Weavie keeps the reading level, extension view and publishing step across chapters and rotation', async ({ page }) => {
  await page.goto(route);
  const reader = page.locator('#reader-wordweave');
  const tab = (id: string) => reader.locator(`#reader-wordweave-${id}-tab`);
  const high = reader.getByRole('radio', { name: 'High' });
  await high.check();
  await tab('engineering').click();
  await reader.locator('#reader-wordweave-workflow-question').click();
  await reader.locator('a[href$="-stages"]').click();
  const review = reader.getByRole('button', { name: /Terra/ });
  await review.click();
  await tab('product').click();
  await reader.getByRole('button', { name: 'Next screenshot' }).click();
  const card = reader.locator('.reader-screen img');
  await expect(card).toHaveAttribute('alt', extensionViews[1].alt);
  await tab('engineering').click();
  await expect(review).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize(page.viewportSize()!.width > 700 ? { width: 390, height: 844 } : { width: 844, height: 390 });
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(review).toHaveAttribute('aria-pressed', 'true');
  await expect(reader.getByRole('heading', { name: 'Only the reviewed text can ship' })).toBeVisible();
  await tab('product').click();
  await expect(card).toHaveAttribute('alt', extensionViews[1].alt);
  await tab('overview').click();
  await expect(high).toBeChecked();
  await page.goto('/projects#reader-wordweave-extension');
  await expect(page.locator('#reader-wordweave-extension')).toBeInViewport();
  await expect(tab('product')).toHaveAttribute('aria-selected', 'true');
  for (const [locale, lang] of [['Deutsch', 'de'], ['中文', 'zh']] as const) {
    await page.getByRole('button', { name: locale, exact: true }).click();
    await expect(card).toHaveAttribute('alt', readerTranslations[extensionViews[0].alt][lang]);
    await reader.getByRole('link', { name: /Bild vergrößern|查看完整截图/ }).click();
    await expect(reader.getByRole('dialog')).toContainText(readerTranslations[extensionViews[0].detail][lang]);
    await page.keyboard.press('Escape');
  }
});

test('the compact Weavie overview fits in all languages and the controls keep their visible names', async ({ page }) => {
  await page.goto(route);
  const reader = page.locator('#reader-wordweave');
  await reader.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const viewport = page.viewportSize()!;
  const width = viewport.width === 1024 ? 801 : viewport.width === 1280 ? 820 : viewport.width;
  const height = width === viewport.width ? viewport.height : 600;
  await page.setViewportSize({ width, height });
  for (const language of ['English', 'Deutsch', '中文']) {
    await page.getByRole('group', { name: 'Website language' }).getByRole('button', { name: language, exact: true }).click();
    const overview = reader.locator('#reader-wordweave-overview');
    if (width > 800) {
      expect((await overview.boundingBox())!.height).toBeLessThanOrEqual(height);
      expect((await reader.boundingBox())!.height).toBeLessThanOrEqual(height - 64 + 2);
    }
    expect(await reader.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    const sample = overview.locator('[data-case-demo="weavie"]');
    const before = (await sample.boundingBox())!.height;
    await sample.getByRole('radio').first().check();
    expect((await sample.boundingBox())!.height).toBeCloseTo(before, 0);
    await sample.getByRole('radio').last().check();
    expect((await sample.boundingBox())!.height).toBeCloseTo(before, 0);
    const controls = reader.locator('.reader-tabs a, a[download]');
    for (const link of await controls.all()) {
      const text = (await link.innerText()).trim();
      expect(text).toBeTruthy();
      await expect(link).toHaveAccessibleName(new RegExp(text, 'i'));
    }
  }
});
