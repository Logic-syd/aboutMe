// Bake the sky and the camera-facing planet materials once, off the user's GPU.
// Run with node scripts/paint-constellation.mjs. No source artwork or remote assets.
import sharp from 'sharp';

let seed = 1271;
const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
const grid = Float32Array.from({ length: 65536 }, () => random() - .5);
const clamp = x => Math.min(1, Math.max(0, x));
const mix = (x, y, t) => x + (y - x) * t;
const fade = t => t * t * (3 - 2 * t);
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const a = i & 255, b = (i + 1) & 255, c = (j & 255) << 8, d = ((j + 1) & 255) << 8;
  const u = fade(x - i);
  return mix(mix(grid[c + a], grid[c + b], u), mix(grid[d + a], grid[d + b], u), fade(y - j));
}

function cloud(x, y, octaves = 7) {
  let n = 0, amp = 1;
  for (let i = 0; i < octaves; i++) {
    n += amp * noise(x, y);
    const next = 1.77 * x - 1.13 * y;
    y = 1.13 * x + 1.77 * y;
    x = next;
    amp *= .57;
  }
  return n;
}
const rgb = hex => [16, 8, 0].map(shift => parseInt(hex, 16) >> shift & 255);
const blend = (from, to, t) => from.map((c, i) => mix(c, to[i], clamp(t)));
const output = (pixels, width, height, file, quality) => sharp(Buffer.from(pixels.buffer), {raw: {width, height, channels: 3}})
  .webp({quality, effort: 5}).toFile('public/images/' + file + '.webp');

async function sky(width, height, file) {
  const data = new Uint8ClampedArray(width * height * 3);
  const aspect = width / height;
  const scale = width / (aspect > 1 ? 1440 : 440);
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    const x = i / width, y = j / height;
    const u = x * aspect, v = y + .33 * x;
    const a = cloud(8 + u * 4, v * 5), b = cloud(90 + u * 9 + a, v * 13 + a);
    const dust = cloud(15 + u * 12 + b, v * 21 - a + b);
    const dist = (v - .83 + .13 * a + .055 * b) * (aspect > 1 ? 1 : .84);
    const river = Math.exp(-40 * dist * dist);
    const knot = Math.exp(-185 * dist * dist);
    const haze = clamp(.52 + a * .38 + b * .32 + dust * .44);
    const mist = river * (.11 + haze * .64) + knot * haze * haze * .42;
    const west = clamp(1.3 - 2 * x + a * .7);
    const blue = clamp(.5 + a * .28 + b * .24 + (random() - .5) * .14);
    const k = 3 * (j * width + i);
    data[k] = 11 + blue * 18 + mist * mix(108, 38, west) + 11 * y;
    data[k+1] = 16 + blue * 18 + mist * mix(85, 100, west) + 10 * y;
    data[k+2] = 42 + blue * 35 + mist * mix(117, 129, west) + 17 * y;
    if (random() < .018 * river * haze / scale) {
      const spark = random() * 58;
      for (let t = 0; t < 3; t++) data[k+t] += spark;
    }
  }
  // Diffraction spikes are sparse and much smaller than the selectable worlds.
  for (let i = 0; i < width * height / 510; i++) {
    const x = width * random(), y = height * random(), power = random() ** 10;
    const size = (.28 + power * .72) * scale ** .74;
    const flare = i % 126 === 0;
    const extent = Math.ceil(size * (flare ? 24 : 5));
    const tint = i % 5 === 0 ? [1,.82,.62] : [.8,.9,1];
    for (let sy = -extent; sy <= extent; sy++) for (let sx = -extent; sx <= extent; sx++) {
      const dx = (Math.floor(x) + sx - x) / size, dy = (Math.floor(y) + sy - y) / size;
      const r = dx * dx + dy * dy;
      const brightness = (90 + power * 220) * Math.exp(-r) + 28 * power * Math.exp(-r * .12)
        + (flare ? 85 * Math.exp(-r * .018) + 260 * Math.exp(-Math.abs(dx * dy) * .4 - r * .005) : 0);
      const k = ((Math.floor(y) + sy) * width + Math.floor(x) + sx) * 3;
      for (let t = 0; t < 3; t++) data[k+t] += brightness * tint[t];
    }
  }
  await output(data, width, height, file, 86);
}

// One 6 × 3 atlas for both the HTML sky chart and Three.js. Last cell is the sun.
const pigments = [
  ['15568b','36bfcd','fcf9de'], ['904322','f6b26b','fff2c7'], ['594697','c294fa','ffe9ff'],
  ['243f93','5488e7','c1f3ff'], ['ba6334','ffb973','ffe9c3'], ['3e2361','aa6fcf','fed9fd'],
  ['187278','4fcfba','ecffdb'], ['6a5a91','aec1ef','fff6e8'], ['84374c','ff8c79','ffe4bc'],
  ['20407a','328dc9','daffff'], ['893735','ec8360','ffddaa'], ['28577a','70d4df','e1fff7'],
  ['a36c4c','f8c492','fff1ca'], ['39368a','777cee','e7deff'], ['632d68','c47599','ffe2de'],
  ['087b94','36caca','ddffed'], ['4f3d87','aa9afe','fff7e2'], ['ffa749','ffda79','fffce0'],
].map(row => row.map(rgb));
// Sharing cards use the same pigment and lighting at print size. Their
// separate export never changes the small planet atlas shipped to phones.
const sharing = process.argv.includes('--share');
const side = sharing ? 384 : 96, width = side * 6, height = side * 3;
const atlas = new Uint8ClampedArray(width * height * 3);
for (let i = 0; i < pigments.length; i++) {
  const [base, mid, light] = pigments[i], tilt = (i * 3.78 % 1.1) - .52;
  for (let j = 0; j < side; j++) for (let k = 0; k < side; k++) {
    const dx = (k + .5) / side * 2 - 1, dy = (j + .5) / side * 2 - 1;
    const r = Math.hypot(dx, dy), x = dx / Math.max(1, r), y = dy / Math.max(1, r);
    const z = Math.sqrt(Math.max(0, 1 - r*r));
    const u = (x * Math.cos(tilt) - y * Math.sin(tilt)) * 1.6 + i * 7;
    const v = Math.asin((y * Math.cos(tilt) + x * Math.sin(tilt)) * .96) + z * .23;
    const swirl = cloud(u * 1.3, v * 3.5);
    const lat = v + .066 * swirl;
    const detail = cloud(u * 4 + swirl, lat * 12 + swirl);
    const layer = cloud(u * .4, lat * 16);
    const air = i % 3 === 1 ? .5 + layer * .85 + detail * .3 + Math.sin(lat * 22) * .14 :
      .46 + .74 * swirl + .48 * detail + .22 * layer;
    const color = air < .5 ? blend(base, mid, 2 * air) : blend(mid, light, 2 * air - 1);
    const sun = i === 17;
    const diffuse = fade(clamp((-.46 * x - .61 * y + .51 * z + .34) / 1.18));
    const rim = (1 - z) ** 2.4;
    const idx = ((Math.floor(i / 6) * side + j) * width + (i % 6) * side + k) * 3;
    for (let c = 0; c < 3; c++) atlas[idx+c] = sun
      ? mix(color[c], light[c], clamp(.15 + z * .85))
      : color[c] * (.17 + diffuse * .97) + [5,7,23][c] + (light[c] * .64 + 36) * rim * (.47 + diffuse * .52);
  }
}
if (sharing) {
  const { renderCovers } = await import('./project-covers.mjs');
  await renderCovers(sharp(Buffer.from(atlas.buffer), { raw: { width, height, channels: 3 } }), side);
} else {
  await output(atlas, width, height, 'orbit-worlds', 87);
  await sky(1920, 960, 'orbit-sky');
  await sky(800, 1320, 'orbit-sky-narrow');
}
