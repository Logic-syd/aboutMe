import { expect, test } from '@playwright/test';
import { projectPath } from '../../lib/project-address';
import { highlights } from '../../lib/project-catalog';
import { projects } from '../../lib/projects';
import { coreTechnologies, siteUrl, technologyGroups } from '../../lib/profile';

test('initial HTML exposes the public profile without running page scripts', async ({ request, page }) => {
  const response = await request.get('/');
  expect(response.ok()).toBe(true);
  const profile = await page.evaluate(html => {
    const document = new DOMParser().parseFromString(html, 'text/html');
    return {
      title: document.title,
      canonical: document.querySelector('link[rel=canonical]')?.getAttribute('href'),
      robots: document.querySelector('meta[name=robots]')?.getAttribute('content'),
      description: document.querySelector('meta[name=description]')?.getAttribute('content'),
      portraitKeywords: [...document.querySelectorAll('aside[aria-label="Portrait keywords"] li')].map(item => item.textContent),
      skills: [...document.querySelectorAll('#skills li')].map(item => item.textContent),
      projectLinks: [...new Set([...document.querySelectorAll('a[href^="/projects#"]')].map(link => link.getAttribute('href')))],
      profile: JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}'),
    };
  }, await response.text());
  expect(profile.title).toContain('Senior Frontend Engineer in Munich');
  expect(new URL(profile.canonical ?? '').href).toBe(`${siteUrl}/`);
  expect(profile.robots).toMatch(/\bindex\b/);
  expect(profile.robots).not.toMatch(/noindex/);
  expect(profile.description).toContain('insurance payments');
  expect(profile.portraitKeywords).toEqual(['Renewable Energy', 'FinTech', 'Smart Cities', 'AI & Education']);
  expect(profile.skills).toEqual(expect.arrayContaining(coreTechnologies));
  expect(profile.skills).toEqual(technologyGroups.flatMap(group => group.skills));
  expect(profile.profile['@type']).toBe('ProfilePage');
  expect(profile.profile.mainEntity['@type']).toBe('Person');
  expect(profile.profile.mainEntity.name).toBe('Yidan Shao');
  expect(profile.profile.mainEntity.jobTitle).toBe('Senior Frontend Engineer');
  expect(profile.profile.mainEntity.homeLocation.name).toBe('Munich, Germany');
  expect(profile.profile.mainEntity.knowsAbout).toContain('Payment reconciliation');
  expect(profile.profile.mainEntity.sameAs).toContain('https://github.com/Logic-syd');
  expect(profile.profile.mainEntity.sameAs).toContain('https://linkedin.com/in/yidanshao/');
  expect(profile.projectLinks).toEqual(expect.arrayContaining(projects.map(project => `/projects#${project.slug}`)));
});

test('robots and sitemap expose only the homepage, catalog and four featured cases', async ({ request, page }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${siteUrl}/sitemap.xml`);
  expect(await robots.text()).toMatch(/^Allow: \/$/m);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const urls = await page.evaluate(xml => [...new DOMParser().parseFromString(xml, 'application/xml').querySelectorAll('loc')].map(element => element.textContent), await sitemap.text());
  expect(urls.sort()).toEqual([
    `${siteUrl}/`, `${siteUrl}/projects`,
    `${siteUrl}/projects/view/renewable-energy-api`, `${siteUrl}/projects/view/weavie`,
    `${siteUrl}/projects/view/sports-education`, `${siteUrl}/projects/view/medical-curriculum`,
  ].sort());
});

test.describe('featured projects without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('each project has its own readable case and matching Article metadata', async ({ page }) => {
    const cases = highlights.map(({ slug }) => projects.find(project => project.slug === slug)!);
    expect(cases).toHaveLength(4);
    const visibleCases = async () => {
      const text = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
      return cases.filter(project => text.includes(project.problem) || text.includes(project.responsibilities[0]))
        .map(project => project.slug);
    };

    await page.goto('/projects');
    expect(await visibleCases()).toEqual([]);
    for (const project of cases) {
      const path = projectPath(project.slug);
      const url = `${siteUrl}${path}`;
      await test.step(path, async () => {
        await page.goto(path);
        await expect(page).toHaveURL(path);
        await expect(page).toHaveTitle(`${project.title} | Yidan Shao`);
        await expect(page.locator('head link[rel=canonical]')).toHaveAttribute('href', url);
        await expect(page.locator('main h1')).toHaveText(project.title);
        expect(await visibleCases()).toEqual([project.slug]);

        const articles = await page.locator('script[type="application/ld+json"]').evaluateAll(scripts =>
          scripts.map(script => JSON.parse(script.textContent ?? '{}')).filter(item => item['@type'] === 'Article')
        );
        expect(articles).toHaveLength(1);
        expect(articles[0]).toMatchObject({
          '@context': 'https://schema.org', headline: project.title, url, author: { name: 'Yidan Shao' },
        });
        const entity = articles[0].mainEntityOfPage;
        expect(typeof entity === 'string' ? entity : entity?.['@id']).toBe(url);
      });
    }
  });
});
