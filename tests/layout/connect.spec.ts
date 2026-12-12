import { expect, test } from '@playwright/test';

test('both Connect sections offer the same photo and contact links in every language', async ({ page }) => {
  for (const path of ['/', '/projects']) {
    await page.goto(path);
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByText('Yidan Shao', { exact: true })).toBeVisible({ visible: page.viewportSize()!.width > 650 });
    await expect(footer.locator('a[href="#top"]')).toBeVisible();
    const contact = page.locator('#contact');
    await expect(contact.locator('a')).toHaveText(['yidanshao622@gmail.com', 'LinkedIn', 'GitHub']);
    expect(await contact.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual([
      'mailto:yidanshao622@gmail.com', 'https://linkedin.com/in/yidanshao/', 'https://github.com/Logic-syd',
    ]);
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

test('Connect and Back to top stay in the collection and preserve the selected case', async ({ page }) => {
  await page.goto('/projects');
  const personal = page.getByRole('button', { name: /^Personal/ });
  await personal.click();
  await page.locator('#open-wordweave').click();
  const reader = page.locator('#reader-wordweave');
  const screenshots = reader.getByRole('tab', { name: 'Screenshots', exact: true });
  await screenshots.click();
  await page.locator('.universe-header').getByRole('link', { name: 'Connect' }).click();
  await expect(page).toHaveURL('/projects#contact');
  await expect(page.locator('#contact .email-link')).toBeInViewport();
  await page.locator('.universe-footer a[href="#top"]').click();
  await expect(page.locator('.universe-header')).toBeInViewport();
  await expect(personal).toHaveAttribute('aria-pressed', 'true');
  await expect(screenshots).toHaveAttribute('aria-selected', 'true');
});
