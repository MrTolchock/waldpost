/* The picture all water moves with: one small tile without seams that holds, for every point, how steep the surface is
   (red: along x, green: along y), how high it stands (blue) and the net of light that waves throw on the bed (alpha).
   The water's shader (big/water.js) lays several of them over each other, each drifting its own way at its own size, so
   that the surface never repeats and never stands still. Made once in small steps; no download. */
import {THREE} from '../../scene/materials.js';
import {TAU, rng} from './noise.js';

const SIZE = 256, BANDS = 8;

export function waveSteps(done) {
  const R = rng(2612), data = new Uint8Array(SIZE * SIZE * 4), height = new Float32Array(SIZE * SIZE), dx = new Float32Array(SIZE * SIZE), dy = new Float32Array(SIZE * SIZE), rows = SIZE / BANDS;
  // wind waves: many plane waves, whole numbers of them across the tile, mostly running one way; long ones are higher
  const waves = Array.from({length: 34}, (_, k) => { const len = 2.2 + (k / 33) ** 1.4 * 19, a = (R() - .5) * 2.5, kx = Math.round(Math.cos(a) * len), ky = Math.round(Math.sin(a) * len), l = Math.hypot(kx, ky) || 1; return {kx, ky, amp: l ** -1.12 * (.7 + R() * .6), ph: R() * TAU}; });
  const sin = (n, ph) => Float32Array.from({length: SIZE}, (_, i) => Math.sin(i / SIZE * TAU * n + ph)), cos = (n, ph) => Float32Array.from({length: SIZE}, (_, i) => Math.cos(i / SIZE * TAU * n + ph));
  // the net of light: bright where two cells of an uneven grid meet, as light gathers between the waves
  const cells = 7, dots = Array.from({length: cells * cells}, () => [R(), R()]);
  const net = (u, v) => { let a = 9, b = 9; const x = u * cells, y = v * cells, i = Math.floor(x), j = Math.floor(y); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const o = dots[((j + q + cells) % cells) * cells + (i + p + cells) % cells], d = Math.hypot(i + p + .15 + o[0] * .7 - x, j + q + .15 + o[1] * .7 - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
  const steps = [];
  for (let n = 0; n < waves.length; n += 5) steps.push(() => { for (const w of waves.slice(n, n + 5)) {
    const sx = sin(w.kx, w.ph), cx = cos(w.kx, w.ph), sy = sin(w.ky, 0), cy = cos(w.ky, 0);
    for (let y = 0, i = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++, i++) { const s = sx[x] * cy[y] + cx[x] * sy[y], c = cx[x] * cy[y] - sx[x] * sy[y]; height[i] += s * w.amp; dx[i] += c * w.amp * w.kx; dy[i] += c * w.amp * w.ky; }
  } });
  const spread = a => { let q = 0; for (const v of a) q += v * v; return Math.sqrt(q / a.length) || 1; }; let steep = 1, high = 1;
  steps.push(() => { steep = Math.max(spread(dx), spread(dy)); high = spread(height); });
  for (let b = 0; b < BANDS; b++) steps.push(() => {
    for (let y = b * rows, i = y * SIZE; y < (b + 1) * rows; y++) for (let x = 0; x < SIZE; x++, i++) {
      const u = x / SIZE, v = y / SIZE, bend = .012 * Math.sin((v * 3 + u) * TAU), e = net((u + bend + 1) % 1, (v + .012 * Math.sin((u * 2 - v) * TAU) + 1) % 1), light = Math.max(0, 1 - e / .34);
      const put = (k, q) => { data[i * 4 + k] = Math.max(0, Math.min(255, q * 255 + .5)); };
      put(0, .5 + dx[i] / steep * .16); put(1, .5 + dy[i] / steep * .16); put(2, .5 + height[i] / high * .17); put(3, light * light * light);
    }
    if (b < BANDS - 1) return;
    const t = new THREE.DataTexture(data, SIZE, SIZE, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; done(t);
  });
  return steps;
}
