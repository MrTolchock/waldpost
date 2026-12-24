/* The old paintings on the wall of the cave's passage, as in the caves where people painted thousands of years ago: deer,
   an ibex, a bear, a hare and a little fox in ochre, soot and chalk, a sun and prints of paws. Drawn once on a canvas. Every
   animal is drawn twice, the legs one step further the second time: cave-rock.js goes from one to the other when Fuchs'
   lantern plays on them, and they run. The upper half is the first drawing, the lower half the second. */
import {canvasTex} from '../textures.js';
import {rng} from '../noise.js';

const W = 1024, H = 512, OCHRE = '#a8431c', RED = '#8c2a14', GOLD = '#c98a34', SOOT = '#1d1512', CHALK = '#e6d7b8';

/** A smooth closed line through points. */
function blob(g, P) { const n = P.length, at = k => P[(k + n) % n]; g.beginPath(); g.moveTo(...at(0)); for (let k = 0; k < n; k++) { const a = at(k - 1), b = at(k), c = at(k + 1), d = at(k + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } g.closePath(); }
/** A stroke that grows thin. */
function limb(g, P, w0, w1) { const m = 14, L = [], R = [], at = t => { const n = P.length - 1, x = Math.min(n - 1e-6, t * n), i = Math.floor(x), f = x - i, q = k => P[Math.max(0, Math.min(n, k))]; return [0, 1].map(k => { const a = q(i - 1)[k], b = q(i)[k], c = q(i + 1)[k], d = q(i + 2)[k]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3); }); };
  for (let k = 0; k <= m; k++) { const t = k / m, a = at(Math.max(0, t - .02)), b = at(Math.min(1, t + .02)), p = at(t), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * t) / 2, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([p[0] + nx, p[1] + ny]); R.unshift([p[0] - nx, p[1] - ny]); }
  g.beginPath(); g.moveTo(...L[0]); for (const p of [...L, ...R]) g.lineTo(...p); g.closePath(); g.fill(); }

/* Animals look to the right; feet at y = 0, up is negative; about 100 units long. */
const ANIMALS = {
  deer: {c: OCHRE, back: [[-46, -62], [-30, -68], [-8, -64], [14, -68], [28, -76], [42, -96], [50, -108], [60, -112], [72, -103], [80, -97], [79, -92], [66, -92], [56, -84], [48, -66], [40, -50], [24, -42], [0, -43], [-22, -40], [-40, -44], [-49, -52]], legs: [[30, -46, 1], [22, -46, -1], [-34, -46, -1], [-42, -48, 1]], len: 47, belly: CHALK,
    more(g) { g.fillStyle = SOOT; for (const s of [0, 7]) { limb(g, [[53 - s, -110], [44 - s, -128], [50 - s, -148], [66 - s, -160]], 5, 1.6); limb(g, [[46 - s, -126], [58 - s, -134], [66 - s, -136]], 3.4, 1.2); limb(g, [[48 - s, -141], [38 - s, -152], [38 - s, -163]], 3.4, 1.2); limb(g, [[45 - s, -120], [34 - s, -132], [28 - s, -134]], 3, 1.1); } g.fillStyle = OCHRE; limb(g, [[52, -106], [42, -112], [36, -112]], 8, 2); limb(g, [[-46, -60], [-54, -58], [-56, -50]], 7, 2); }, eye: [66, -103]},
  doe: {c: GOLD, back: [[-44, -58], [-28, -64], [-6, -60], [14, -64], [28, -72], [40, -90], [48, -101], [58, -104], [70, -96], [77, -91], [75, -87], [63, -86], [54, -78], [46, -62], [38, -48], [22, -40], [0, -41], [-22, -38], [-38, -42], [-47, -49]], legs: [[29, -44, 1], [21, -44, -1], [-32, -44, -1], [-40, -46, 1]], len: 45, belly: CHALK, more(g) { g.fillStyle = GOLD; limb(g, [[50, -100], [42, -112], [36, -116]], 9, 2); limb(g, [[54, -102], [52, -114], [48, -121]], 8, 2); limb(g, [[-44, -56], [-52, -54], [-53, -47]], 7, 2); }, eye: [63, -96]},
  ibex: {c: RED, back: [[-44, -58], [-26, -66], [-4, -64], [16, -70], [30, -78], [42, -88], [52, -90], [64, -82], [72, -74], [69, -69], [58, -70], [49, -64], [42, -50], [26, -38], [2, -36], [-22, -36], [-40, -40], [-48, -48]], legs: [[30, -42, 1], [22, -42, -1], [-32, -42, -1], [-40, -44, 1]], len: 42, belly: GOLD, more(g) { g.fillStyle = SOOT; for (const s of [0, 6]) { const P = [[50 - s, -88], [44 - s, -112], [22 - s, -130], [-4 - s, -126], [-16 - s, -112]]; limb(g, P, 9, 2); g.strokeStyle = CHALK; g.lineWidth = 1.4; for (let k = 1; k < 6; k++) { const t = k / 7; const x = 50 - s + (t * 4 < 1 ? -6 * t * 4 : -6 - 22 * (t * 4 - 1)), y = -88 - 24 * Math.min(1, t * 4) - 16 * Math.max(0, Math.min(1, t * 4 - 1)); g.beginPath(); g.moveTo(x - 4, y + 1); g.lineTo(x + 4, y - 2); g.stroke(); } } g.fillStyle = SOOT; limb(g, [[62, -70], [60, -60], [55, -54]], 5, 1.2); g.fillStyle = RED; limb(g, [[-46, -56], [-54, -60], [-56, -56]], 6, 2); }, eye: [58, -81]},
  bear: {c: '#4a2a1a', back: [[-48, -52], [-36, -72], [-14, -78], [8, -74], [24, -82], [36, -78], [48, -78], [60, -66], [72, -58], [70, -50], [56, -48], [44, -42], [30, -30], [6, -26], [-20, -26], [-40, -30], [-50, -40]], legs: [[34, -36, 1], [20, -34, -1], [-28, -34, -1], [-40, -38, 1]], len: 36, fat: 2.3, belly: '#7a4524', more(g) { g.fillStyle = '#4a2a1a'; g.beginPath(); g.arc(42, -80, 7, 0, 7); g.arc(52, -77, 6, 0, 7); g.fill(); g.fillStyle = SOOT; g.beginPath(); g.arc(71, -55, 3.4, 0, 7); g.fill(); }, eye: [57, -65]},
  hare: {c: CHALK, back: [[-34, -30], [-24, -44], [-4, -46], [12, -40], [22, -46], [32, -52], [42, -48], [48, -40], [42, -34], [30, -32], [22, -20], [4, -14], [-16, -12], [-32, -18]], legs: [[20, -20, 1], [14, -20, -1], [-18, -18, -1], [-26, -22, 1]], len: 20, belly: '#c9b48c', more(g) { g.fillStyle = CHALK; limb(g, [[28, -50], [18, -68], [8, -78]], 8, 3); limb(g, [[32, -52], [28, -70], [22, -84]], 8, 3); g.beginPath(); g.arc(-36, -30, 6, 0, 7); g.fill(); }, eye: [38, -44]},
  fox: {c: '#c4561c', back: [[-34, -34], [-18, -42], [4, -40], [18, -44], [28, -52], [36, -56], [46, -50], [60, -42], [58, -38], [44, -37], [34, -32], [24, -24], [4, -20], [-16, -20], [-32, -24]], legs: [[22, -26, 1], [15, -26, -1], [-20, -24, -1], [-28, -26, 1]], len: 26, belly: CHALK, more(g) { g.fillStyle = '#c4561c'; limb(g, [[28, -50], [26, -62], [24, -70]], 9, 1.5); limb(g, [[36, -54], [37, -66], [38, -72]], 9, 1.5); limb(g, [[-32, -30], [-52, -42], [-68, -36], [-80, -40]], 8, 14); g.fillStyle = CHALK; limb(g, [[-72, -37], [-80, -40], [-90, -48]], 13, 1); g.fillStyle = SOOT; g.beginPath(); g.arc(59, -41, 2.6, 0, 7); g.fill(); }, eye: [43, -47]},
};
function animal(g, name, x, y, s, step, flip = false) {
  const a = ANIMALS[name]; g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.lineJoin = 'round';
  const leg = ([lx, ly, dir], far) => { const swing = (step ? -1 : 1) * dir, l = a.len, f = a.fat || 1, front = lx > 0; g.fillStyle = far ? SOOT : a.c; const kx = lx + swing * l * (front ? .3 : .22) + (front ? 0 : -3), ky = ly + l * .48, fx = lx + swing * l * (front ? .5 : .62) - (swing < 0 ? 4 : 0), fy = Math.min(0, ly + l * (swing > 0 ? .96 : .86)); limb(g, [[lx, ly - 4], [kx, ky], [fx, fy], [fx + 5, fy + 1.5]], 11 * f, 3.6 * f); };
  g.globalAlpha = .75; leg(a.legs[1], true); leg(a.legs[2], true); g.globalAlpha = 1; leg(a.legs[0]); leg(a.legs[3]);
  g.fillStyle = a.c; blob(g, a.back); g.fill();
  g.save(); blob(g, a.back); g.clip(); const low = Math.max(...a.back.map(p => p[1])); g.fillStyle = a.belly; g.globalAlpha = .55; g.beginPath(); g.ellipse(-4, low + 1, 38, 9, 0, 0, 7); g.fill(); g.globalAlpha = name === 'hare' ? 0 : .32; g.fillStyle = SOOT; g.beginPath(); g.ellipse(-8, low - 40 * (a.len / 46), 44, 7, -.05, 0, 7); g.fill(); g.restore();
  a.more(g); g.strokeStyle = SOOT; g.lineWidth = 2.6; g.globalAlpha = .85; blob(g, a.back); g.stroke(); g.globalAlpha = 1; g.fillStyle = name === 'bear' || name === 'ibex' ? CHALK : SOOT; g.beginPath(); g.arc(...a.eye, 2.5, 0, 7); g.fill(); g.restore();
}
/** A paw held against the rock and colour blown round it (`free`), or a paw dipped in colour. */
export function paw(g, x, y, s, turn, colour, free = false) {
  g.save(); g.translate(x, y); g.rotate(turn); const R = rng(Math.round(x * 7 + y * 3) + 5), shape = () => { g.beginPath(); g.ellipse(0, 5, 15, 12, 0, 0, 7); for (const [a, b, r] of [[-17, -9, 6.4], [-6.5, -17, 7], [6.5, -17, 7], [17, -9, 6.4]]) { g.moveTo(a + r, b); g.ellipse(a, b, r * .86, r * 1.15, a * .02, 0, 7); } };
  g.scale(s, s); g.fillStyle = colour; if (free) { const c = g.createRadialGradient(0, -3, 8, 0, -3, 42); c.addColorStop(0, colour); c.addColorStop(.6, colour); c.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .7; g.fillStyle = c; g.beginPath(); g.arc(0, -3, 42, 0, 7); g.fill(); g.fillStyle = colour; for (let k = 0; k < 420; k++) { const a = R() * 7, d = 18 + 34 * Math.sqrt(R()) * (.6 + .4 * R()); g.globalAlpha = .2 + .4 * R() * (1 - d / 54); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d - 3, .8 + R() * 2.4, 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; shape(); g.fill(); } else { g.globalAlpha = .92; shape(); g.fill(); }
  g.restore();
}
export const PAWS = [[838, 428, 1.2, -.2, RED, true], [905, 392, 1.0, .25, OCHRE, true], [966, 440, 1.1, .1, GOLD, true]];

export function drawPaintings() {
  const t = canvasTex(W, H * 2, g => {
    for (const step of [0, 1]) { g.save(); g.beginPath(); g.rect(0, step * H, W, H); g.clip(); g.translate(0, step * H);
      // the sun, a circle of dots, hills
      g.save(); g.translate(885, 96); g.fillStyle = GOLD; g.beginPath(); g.arc(0, 0, 27, 0, 7); g.fill(); g.strokeStyle = RED; g.lineWidth = 6; g.beginPath(); for (let k = 0; k < 60; k++) { const a = k / 60 * 12.6, r = 3 + k * .33; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); g.fillStyle = OCHRE; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + step * .1; limb(g, [[Math.cos(a) * 36, Math.sin(a) * 36], [Math.cos(a + .06) * 48, Math.sin(a + .06) * 48], [Math.cos(a) * (58 + 8 * (k % 2)), Math.sin(a) * (58 + 8 * (k % 2))]], 9, 2); } g.restore();
      g.fillStyle = RED; for (let k = 0; k < 11; k++) { g.beginPath(); g.arc(70 + k * 27, 66 + Math.sin(k * .8) * 14, 6.5, 0, 7); g.fill(); } g.fillStyle = SOOT; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(84 + k * 27, 92 + Math.sin(k * .8 + .3) * 14, 4.6, 0, 7); g.fill(); }
      animal(g, 'bear', 118, 420, 1.5, step); animal(g, 'fox', 330, 452, 1.0, step); animal(g, 'doe', 330, 300, 1.25, 1 - step); animal(g, 'deer', 540, 345, 1.6, step); animal(g, 'ibex', 775, 292, 1.2, 1 - step); animal(g, 'hare', 520, 462, 1.05, 1 - step); animal(g, 'hare', 662, 474, .85, step);
      for (const p of PAWS) paw(g, ...p);
      // the years: grains of colour have fallen off, the wall shows through
      const R = rng(99); g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 5200; k++) { g.globalAlpha = .12 + .5 * R(); g.beginPath(); g.arc(R() * W, R() * H, .5 + R() * R() * 3, 0, 7); g.fill(); } g.globalAlpha = .1; for (let k = 0; k < 60; k++) { g.beginPath(); g.ellipse(R() * W, R() * H, 20 + R() * 60, 6 + R() * 16, R() * 3, 0, 7); g.fill(); }
      g.restore(); }
  }); t.anisotropy = 8; return t;
}
