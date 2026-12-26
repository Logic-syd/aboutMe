import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('both Connect sections offer the same photo and contact links in every language', async ({ page }) => {
  for (const path of ['/', '/projects']) {
    await page.goto(path);
    const footer = page.getByRole('contentinfo');
    await expect(footer).toHaveCSS('border-top-width', '0px');
    if (path === '/') await expect(footer.getByText('Yidan Shao', { exact: true })).toBeVisible({ visible: page.viewportSize()!.width > 650 });
    await expect(footer.locator('a[href="#top"]')).toBeVisible();
    const contact = page.locator('#contact');
    await expect(contact.locator('a')).toHaveText(['yidanshao622@gmail.com', 'LinkedIn', 'GitHub', 'CV (PDF)']);
    expect(await contact.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual([
      'mailto:yidanshao622@gmail.com', 'https://linkedin.com/in/yidanshao/', 'https://github.com/Logic-syd', '/Yidan-Shao-CV.pdf',
    ]);
    await expect(contact.locator('a[download]')).toHaveAttribute('hreflang', 'en');
    for (const [language, heading] of [['Deutsch', 'Austausch'], ['中文', '聊聊'], ['English', 'Connect']]) {
      await page.getByRole('button', { name: language, exact: true }).click();
      await expect(contact.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(await contact.evaluate(section => {
        const title = section.querySelector('h2')!;
        const portrait = section.querySelector('.contact-photo')!.getBoundingClientRect();
        return title.scrollWidth <= title.clientWidth + 1 && portrait.right < title.getBoundingClientRect().left
          && section.scrollWidth <= section.clientWidth + 1;
      })).toBe(true);
    }
    const portrait = contact.getByRole('button', { name: 'Open photo: Beside the water' });
    await portrait.click();
    await expect(contact.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(portrait).toBeFocused();
  }
});

test('the project footer links to the homepage in all three languages', async ({ page }) => {
  await page.goto('/projects#contact');
  const footer = page.getByRole('contentinfo');
  const home = footer.locator('a[href="/"]');
  await expect(footer).not.toContainText('Yidan Shao');
  for (const [language, label] of [['Deutsch', 'Zur Startseite'], ['中文', '返回首页'], ['English', 'Back to home']]) {
    await page.getByRole('button', { name: language, exact: true }).click();
    await expect(home).toHaveAccessibleName(label);
    await expect(home).toBeVisible();
    const [left, right] = await Promise.all([home.boundingBox(), footer.locator('a[href="#top"]').boundingBox()]);
    expect(left!.x + left!.width).toBeLessThan(right!.x);
    expect(Math.abs(left!.y - right!.y)).toBeLessThan(1);
  }
  await home.click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Yidan Shao', exact: true })).toBeInViewport();
});

test('Connect and Back to top stay in the collection and preserve the selected case', async ({ page }) => {
  await page.goto('/projects');
  const personal = page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: /^Personal/ });
  await personal.click();
  await page.locator('#open-wordweave').click();
  const reader = page.locator('#reader-wordweave');
  const screenshots = reader.getByRole('tab', { name: 'Screenshots', exact: true });
  await screenshots.click();
  await page.locator('.universe-header').getByRole('link', { name: 'Connect' }).click();
  await expect(page).toHaveURL('/projects/view/weavie#contact');
  await expect(page.locator('#contact .email-link')).toBeInViewport();
  await page.locator('.universe-footer a[href="#top"]').click();
  await expect(page.locator('.universe-header')).toBeInViewport();
  await expect(personal).toHaveAttribute('aria-pressed', 'true');
  await expect(screenshots).toHaveAttribute('aria-selected', 'true');
});

test('the public CV downloads directly from the homepage in all languages', async ({ page }) => {
  await page.goto('/');
  const cv = page.locator('header a[download]');
  for (const [language, name] of [
    ['Deutsch', 'Lebenslauf herunterladen (PDF, Englisch)'],
    ['中文', '下载英文简历（PDF）'],
    ['English', 'Download CV (PDF, English)'],
  ]) {
    await page.getByRole('button', { name: language, exact: true }).click();
    await expect(cv).toHaveAccessibleName(name);
    await expect(cv).toBeInViewport({ ratio: .99 });
  }
  const [download] = await Promise.all([page.waitForEvent('download'), cv.click()]);
  expect(download.suggestedFilename()).toBe('Yidan-Shao-CV.pdf');
  const stream = await download.createReadStream();
  const data = [];
  for await (const chunk of stream) data.push(chunk);
  const bytes = Buffer.concat(data);
  expect(bytes.equals(await readFile('public/Yidan-Shao-CV.pdf'))).toBe(true);
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBeLessThan(1_000_000);
  expect(bytes.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
});
