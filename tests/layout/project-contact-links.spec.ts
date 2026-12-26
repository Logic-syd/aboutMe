import { expect, test } from '@playwright/test';

test('work readers keep Connect and CV next to the closing action', async ({ page }) => {
  for (const slug of ['renewable-energy-api', 'sports-education', 'glp-sme-financing']) {
    await page.goto(`/projects#${slug}`);
    const reader = page.locator(`#reader-${slug}`);
    const connect = reader.getByRole('link', { name: 'Connect', exact: true });
    const cv = reader.locator('a[download]');
    const close = reader.locator('.reader-actions button');
    await expect(connect).toHaveAttribute('href', '#contact');
    await expect(cv).toHaveAttribute('href', '/Yidan-Shao-CV.pdf');
    await expect(close).toBeVisible();
    await close.scrollIntoViewIfNeeded();
    await expect(connect).toBeInViewport();
    await expect(cv).toBeInViewport();
    expect(await reader.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  }
});

test('personal reader offers a localized CV download and jumps to Connect without losing the selected tab', async ({ page }) => {
  await page.goto('/projects#wordweave');
  const reader = page.locator('#reader-wordweave');
  const connect = reader.locator('a[href="#contact"]');
  const cv = reader.locator('a[download]');
  for (const [language, heading, download] of [
    ['Deutsch', 'Austausch', 'Lebenslauf herunterladen (PDF, Englisch)'],
    ['中文', '聊聊', '下载英文简历（PDF）'],
    ['English', 'Connect', 'Download CV (PDF, English)'],
  ]) {
    await page.getByRole('group', { name: 'Website language' }).getByRole('button', { name: language }).click();
    await expect(connect).toHaveAccessibleName(heading);
    await expect(cv).toHaveAccessibleName(download);
  }
  await reader.locator('a[href$="-recovery"]').click();
  const recovery = reader.locator('#reader-wordweave-recovery-question');
  const [pdf] = await Promise.all([page.waitForEvent('download'), cv.click()]);
  expect(pdf.suggestedFilename()).toBe('Yidan-Shao-CV.pdf');
  await connect.click();
  await expect(page).toHaveURL('/projects/view/weavie#contact');
  await expect(page.locator('#contact .email-link')).toBeInViewport();
  await expect(recovery).toHaveAttribute('aria-expanded', 'true');
});
