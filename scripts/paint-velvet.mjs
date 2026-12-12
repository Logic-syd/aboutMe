// Bake the broad velvet folds once. The existing velvet-pile.svg supplies the
// fine fibres at CSS pixel scale, independently of the size of the wall.
import sharp from 'sharp';

const width = 900, height = 1152;
const pixels = Buffer.alloc(width * height * 3);
const tau = 2 * Math.PI;
const bell = x => Math.exp(-x * x);
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
let seed = 41;
const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;

// Wrap only the vertical coordinate so the roll has no horizontal seams.
const grid = Float32Array.from({ length: 256 * 256 }, () => random() - .5);
function nap(x, y, rows) {
  const i = Math.floor(x), j = Math.floor(y);
  const a = i & 255, b = (i + 1) & 255;
  const row = k => mix(grid[k * 256 + a], grid[k * 256 + b], smooth(x - i));
  return mix(row(j % rows), row((j + 1) % rows), smooth(y - j));
}

for (let j = 0; j < height; j++) {
  const v = j / height, phase = tau * v;
  for (let i = 0; i < width; i++) {
    const u = i / width;
    // The pile catches light on the shoulder of a fold and falls quickly
    // into shadow on its reverse. Leave the middle calm for reading.
    const warp = .024 * Math.sin(phase + 4 * u) + .012 * Math.cos(2 * phase - 5 * u)
      + .006 * nap(u * 9, v * 8, 8);
    const x = u + warp;
    const fold = (center, spread) => {
      const t = (x - center) / spread;
      return bell(t) - .86 * bell((t - 1.24) * 1.42);
    };
    const left = fold(.035, .043) + .62 * fold(.135, .068) + .24 * fold(.28, .12);
    const right = fold(.975, -.049) + .55 * fold(.87, -.08) + .3 * fold(.7, -.1);
    const brush = nap(7 * u, v * 5, 5) + .52 * nap(24 * u, v * 20, 20)
      + .35 * nap(80 * u, v * 48, 48) + .28 * nap(240 * u, v * 160, 160);
    const light = .34 + .085 * Math.sin(phase + 6 * x) + .14 * brush
      + left * (.28 + .16 * Math.cos(phase - 1.1))
      + right * (.25 - .15 * Math.cos(phase + .3));
    const t = Math.max(0, Math.min(1, light));
    const offset = (j * width + i) * 3;
    pixels[offset] = 9 + 41 * t + 21 * t * t;
    pixels[offset + 1] = 32 + 79 * t;
    pixels[offset + 2] = 26 + 56 * t;
  }
}
await sharp(pixels, { raw: { width, height, channels: 3 } })
  .webp({ quality: 87, effort: 5 }).toFile('public/textures/forest-velvet.webp');
