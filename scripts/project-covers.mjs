// Run node scripts/paint-constellation.mjs --share after a production build.
// Only the exported JPEGs ship. No browser, font lookup or image rendering
// runs in a user request or the Vercel build.
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { projectKey } from '../lib/project-address.ts';
import { projects } from '../lib/projects.ts';

const featured = {
  'renewable-energy-api': ['Energy API platform', 'Launching Sungrow’s developer portal in Europe', 'React  ·  TypeScript  ·  API integration'],
  wordweave: ['Weavie', 'Publishing at three reading levels from one translation', 'Next.js  ·  TypeScript  ·  OpenAI'],
  'sports-education': ['AI sports assessment', 'Scaling live assessments from two to eight camera feeds', 'React  ·  WebSocket  ·  Canvas'],
  'medical-curriculum': ['3D curriculum explorer', 'Mapping shared courses at Peking University’s School of Public Health', 'React  ·  Three.js'],
};

const data = file => readFileSync(file).toString('base64');
function siteFonts() {
  const chunks = '.next/static/chunks';
  const css = readdirSync(chunks).filter(name => name.endsWith('.css'))
    .map(name => readFileSync(`${chunks}/${name}`, 'utf8')).join('\n');
  return ['Newsreader', 'Instrument Sans', 'Allura'].map(family => {
    const face = css.match(/@font-face\{[^}]*\}/g)?.find(rule => rule.includes(`font-family:${family};`) && rule.includes('-s.p.'));
    if (!face) throw Error(`Build the site first to load ${family}`);
    return face.replace(/url\(([^)]+)\)/, (_, file) => `url(data:font/woff2;base64,${data(chunks + '/' + file)})`);
  }).join('\n');
}

export async function renderCovers(atlas, side) {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
  try {
    mkdirSync('public/images/share', { recursive: true });
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.setContent(`<!doctype html><style>
      ${siteFonts()}
      * { margin: 0 }
      html, body { height: 100% }
      body { color:#fff9ed; font: 32px/1.26 'Instrument Sans'; overflow:hidden; background:
        linear-gradient(90deg, #0b1027e8, #121832aa 43%, transparent 76%),
        url(data:image/webp;base64,${data('public/images/orbit-sky.webp')}) center/cover no-repeat }
      header, main, footer { position:absolute; left:76px; width:560px }
      header { top:58px; font:60px Allura; color:#ffe7bd }
      main { top:310px; transform:translateY(-46%) }
      h1 { font:500 98px/.98 Newsreader; letter-spacing:-.03em; text-wrap:balance }
      p { color:#e7e8fb; margin-top:23px; text-wrap:pretty }
      footer { bottom:63px; font-size:26px; color:#ffdfae; font-weight:500 }
      section { position:absolute; left:640px; top:35px; width:560px; height:560px }
      svg { position:absolute; inset:0; overflow:visible }
      img { position:absolute; inset:114px; width:332px; border-radius:50%; box-shadow:0 10px 40px #090521a8, 0 0 86px #e4d6ff40 }
    </style>
    <header>Yidan Shao</header><main><h1></h1><p></p></main><footer></footer>
    <section><svg viewBox="0 0 560 560"></svg><img alt=""><svg id="front" viewBox="0 0 560 560"></svg></section>`);
    for (const [index, project] of projects.entries()) {
      const tile = await atlas.clone().extract({ left: index % 6 * side, top: Math.floor(index / 6) * side, width: side, height: side }).png().toBuffer();
      const labels = featured[project.slug] ?? [project.graphTitle ?? project.title, project.shortTitle, project.tags.slice(0, 2).join('  ·  ')];
      await page.evaluate(async ({ index, labels, texture }) => {
        const [title, description, tools] = labels;
        const heading = document.querySelector('h1');
        heading.textContent = title;
        document.querySelector('p').textContent = description;
        document.querySelector('footer').textContent = tools;
        const image = document.querySelector('img');
        image.src = texture;
        await Promise.all([image.decode(), document.fonts.ready]);
        let size = title.length < 14 ? 118 : 98;
        heading.style.fontSize = size + 'px';
        while (heading.offsetHeight > 2.1 * size || heading.scrollWidth > heading.offsetWidth) {
          if (size < 54) throw Error(title);
          heading.style.fontSize = (size -= 2) + 'px';
        }
        const back = document.querySelector('svg');
        const front = document.querySelector('#front');
        const tilt = index === 13 ? -26 : index === 16 ? 27 : -34 + index * 13 % 56;
        const ring = (rx, ry, angle, opacity = .6, dashed = false) =>
          `<ellipse cx="280" cy="280" rx="${rx}" ry="${ry}" transform="rotate(${angle} 280 280)" fill="none" stroke="#ffe0ad" stroke-width="1.6" stroke-opacity="${opacity}" stroke-dasharray="${dashed ? '2 6' : 'none'}"/>`;
        const star = (x, y, scale) =>
          `<path transform="translate(${x},${y}) scale(${scale})" fill="#ffe2b2" d="M0 -16 Q1 -1 13 0 Q1 1 0 16 Q-1 1 -13 0 Q-1 -1 0 -16Z"/>`;
        const angles = index === 13 ? [tilt, tilt + 60, tilt - 60] : index === 16 ? [tilt, -tilt] : [tilt];
        const rings = angles.map(a => ring(268, 82, a, .88) + ring(275, 90, a, .5)).join('');
        const arc = (rx, ry, angle, opacity) =>
          `<path d="M ${280-rx} 280 a ${rx} ${ry} 0 0 0 ${rx*2} 0" transform="rotate(${angle} 280 280)" fill="none" stroke="#ffe0ad" stroke-width="1.6" opacity="${opacity}"/>`;
        front.innerHTML = angles.map(a => arc(268, 82, a, .9) + arc(275, 90, a, .5)).join('');
        const count = index === 3 ? 8 : 3;
        const stars = Array.from({ length: count }, (_, n) => {
          const a = n * 2 * Math.PI / count + .36 * index - .94;
          return star(280 + 228 * Math.cos(a), 280 + 228 * Math.sin(a), n ? .85 : 1.5);
        }).join('');
        back.innerHTML = ring(228, 228, 0, .45) + ring(242, 242, 0, .6, true) + rings + stars;
        const main = document.querySelector('main').getBoundingClientRect();
        if (main.top < 132 || main.bottom > 510 || document.querySelector('footer').scrollWidth > 560) throw Error('Check spacing for ' + title);
      }, { index, labels, texture: 'data:image/png;base64,' + tile.toString('base64') });
      await page.screenshot({ path: `public/images/share/${projectKey(project.slug)}.jpg`, quality: 92, type: 'jpeg' });
    }
  } finally { await browser.close(); }
}
