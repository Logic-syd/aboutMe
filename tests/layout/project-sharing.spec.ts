import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { siteUrl } from '../../lib/profile';
import { highlights } from '../../lib/project-catalog';
import { projects } from '../../lib/projects';

test('LinkedIn can read a distinct preview for every project without JavaScript', async ({ request, page }) => {
  const crawler = { headers: { 'User-Agent': 'LinkedInBot/1.0 (+http://www.linkedin.com)' }, maxRedirects: 0 };
  expect(projects).toHaveLength(17);
  const featured = new Set(highlights.map(item => item.slug));
  expect(featured.size).toBe(4);
  for (const project of projects) {
    const slug = project.slug === 'wordweave' ? 'weavie' : project.slug;
    const path = `/projects/view/${slug}`;
    await test.step(path, async () => {
      const response = await request.get(path, crawler);
      expect(response.status()).toBe(200);
      const preview = await page.evaluate(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const meta = (key: string) => doc.head.querySelector<HTMLMetaElement>(
          `meta[property="${key}"], meta[name="${key}"]`
        )?.content;
        return {
          title: doc.title,
          canonical: [...doc.head.querySelectorAll('link[rel=canonical]')].map(link => link.getAttribute('href')),
          description: meta('description'),
          url: meta('og:url'),
          ogTitle: meta('og:title'),
          ogDescription: meta('og:description'),
          image: meta('og:image'),
          width: meta('og:image:width'),
          height: meta('og:image:height'),
          card: meta('twitter:card'),
          twitterImage: meta('twitter:image'),
          hasCatalog: Boolean(doc.querySelector('#catalog-title')),
        };
      }, await response.text());
      const title = `${project.title} | Yidan Shao`;
      const image = `${siteUrl}/images/share/${slug}.jpg`;
      const canonical = featured.has(project.slug) ? `${siteUrl}${path}` : `${siteUrl}/projects`;
      expect(preview).toEqual({
        title, canonical: [canonical], description: project.description,
        url: `${siteUrl}${path}`, ogTitle: title, ogDescription: project.description,
        image, width: '1200', height: '630', card: 'summary_large_image', twitterImage: image,
        hasCatalog: true,
      });

      // Fetch the advertised asset from the test server, never the deployed site.
      const asset = await request.get(new URL(image).pathname, crawler);
      expect(asset.status()).toBe(200);
      expect(asset.headers()['content-type']).toContain('image/jpeg');
      const { info } = await sharp(await asset.body()).raw().toBuffer({ resolveWithObject: true });
      expect([info.width, info.height]).toEqual([1200, 630]);
    });
  }
  expect((await request.get('/projects/view/unknown-project', crawler)).status()).toBe(404);
});

test('a shared Weavie chapter opens inline and history restores it after closing', async ({ page }) => {
  const recovery = '/projects/view/weavie#reader-wordweave-recovery';
  await page.goto(recovery);
  await expect(page).toHaveURL(recovery);
  await expect(page.locator('#project-list #reader-wordweave-recovery')).toBeInViewport();
  await expect(page.locator('#reader-wordweave-engineering-tab')).toHaveAttribute('aria-selected', 'true');
  await page.locator('#reader-wordweave-workflow-question').click();
  await expect(page).toHaveURL('/projects/view/weavie#reader-wordweave-workflow');
  await expect(page.locator('#reader-wordweave-workflow')).toBeInViewport();
  await page.locator('#reader-wordweave .reader-close').click();
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('.project-reader')).toHaveCount(0);
  await expect(page.locator('#open-wordweave')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(recovery);
  await expect(page.locator('#reader-wordweave-recovery')).toBeInViewport();
  await page.goForward();
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('.project-reader')).toHaveCount(0);
});

test('the Projects header clears the reader and title, Back restores them', async ({ page }) => {
  await page.goto('/projects');
  await page.locator('#open-renewable-energy-api').click();
  await expect(page.locator('#reader-renewable-energy-api')).toBeInViewport();
  await page.locator('.universe-header a[href="/projects"]').click();
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('.project-reader')).toHaveCount(0);
  await expect(page).toHaveTitle('Projects | Yidan Shao');
  await page.goBack();
  await expect(page).toHaveURL('/projects/view/renewable-energy-api');
  await expect(page.locator('#reader-renewable-energy-api')).toBeInViewport();
  await expect(page).toHaveTitle(/Renewable-Energy API Platform/);
});

test('canonical and sharing metadata follow the open project, close and history', async ({ page }) => {
  const checkHead = async (slug?: string) => {
    const path = siteUrl + (slug ? '/projects/view/' + slug : '/projects');
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', path);
    await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute('content', path);
    const image = page.locator('head meta[property="og:image"]');
    if (slug) await expect(image).toHaveAttribute('content', siteUrl + '/images/share/' + slug + '.jpg');
    else await expect(image).toHaveCount(0);
    await expect(page.locator('main script[type="application/ld+json"]')).toHaveCount(slug ? 1 : 0);
  };
  await page.goto('/projects/view/weavie');
  await expect(page.locator('#reader-wordweave')).toBeInViewport();
  await checkHead('weavie');
  await page.locator('.reader-close').click();
  await checkHead();
  await page.locator('#open-renewable-energy-api').click();
  await checkHead('renewable-energy-api');
  await page.goBack();
  await checkHead();
  await page.goForward();
  await checkHead('renewable-energy-api');
  await page.goto('/projects#sports-education');
  await checkHead('sports-education');
});

test('direct Connect links keep the anchor when a featured reader hydrates', async ({ page }) => {
  await page.goto('/projects/view/weavie#contact');
  await expect(page.locator('.project-expansion')).toHaveAttribute('data-state', 'open');
  await expect(page.locator('#contact .email-link')).toBeInViewport();
  await expect(page).toHaveURL('/projects/view/weavie#contact');
});
