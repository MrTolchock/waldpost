/* The dwarfs' works, as far as it stands still. */
import {THREE, TAU, Shape, C, V, fbm, clamp, lerp, sstep} from './kit.mjs';
import * as L from '../../js/friends/world/big/factory/plan.js';
const {F, HALL, on, inward} = L, tmp = new THREE.Color(), mix = (a, b, k) => tmp.set(a).lerp(C(b), clamp(k, 0, 1));
export const TIMBER = '#a87645', OAK = '#7c5230', DARK = '#54371f', IRON = '#5c5f63', STEEL = '#8b9096', COPPER = '#c8764a', BRASS = '#b3873a';
export const iron = {t: 'metal', c: IRON, metal: 1, shine: .45}, copper = {t: 'metal', c: COPPER, metal: 1, shine: .8}, brass = {t: 'metal', c: BRASS, metal: 1, shine: .8}, steel = {t: 'metal', c: STEEL, metal: 1, shine: .75};
export const oak = {t: 'wood', c: OAK, shine: .12}, timber = {t: 'wood', c: TIMBER, shine: .1}, dark = {t: 'wood', c: DARK, shine: .1};

export function buildHall() {
  Shape.rows = 3; const s = new Shape(97), lights = []; const R = s.R, r = (a, b) => s.r(a, b), fine = o => ({...o, fine: .22});
  const lamp = (p, k = 1) => lights.push({type: 0, group: 0, p, r: .07, c: [2.1 * k, 1.25 * k, .5 * k]});
  /* ---- the hollow: walls of old wood, roots that carry the cap ---- */
  const swell = (a, y) => 1 + .035 * Math.sin(a * 5 + y * .6) + (fbm(a * 2.2 + 9, y * .7) - .5) * .13;
  const RIBS = [-3.08, -2.42, -1.93, -1.2, -.64, -.12, .78];
  /* where the wall steps back: at the two gates and behind the water wheel. Angle, half the width, up to which height */
  const FREE = [...L.GATES.map(([a, w]) => [a, (w + .2) / 5.4, F + 1.2]), [-2.84, .17, 1.3], [-3.98, .3, F + 1.2]];
  const near = a => Math.min(...RIBS.map(q => Math.abs(q - a)));
  s.sheet(204, 40, (u, v) => { const a = lerp(-Math.PI - 1.2, .85, u), y = lerp(F - .1, HALL.top + .5, v), k = swell(a, y) - .035 * Math.exp(-((near(a) / .1) ** 2)) + .012 * Math.sin(a * 70 + Math.sin(y * 1.5) * 2) * fbm(a * 9, y) + .1 * sstep(F + 1.1, F - .1, y) * -.6, free = Math.max(...FREE.map(([b, w, top]) => sstep(w + .07, w, Math.abs(a - b)) * sstep(top + .3, top, y))); return on(a, lerp(k, Math.max(k, 1.03), free), y); },
    {to: (x, y, z) => [-x, 0, HALL.z - z], t: 'bark', c: p => { const a = Math.atan2((p.z - HALL.z) / HALL.rz, p.x / HALL.rx); return mix('#a9825a', '#5b3d26', fbm(a * 9, p.y * .5 + 3) * 1.5 - .4).lerp(C('#57683a'), .7 * sstep(.52, .72, fbm(a * 5 + 3, p.y * .9)) * sstep(3.5, F, p.y)); }});
  // roots: three strands each, wound round one another, wide at the foot, spreading under the cap
  for (const [i, a] of RIBS.entries()) for (let k = 0; k < 3; k++) { const ph = k * TAU / 3 + i, w = [.26, .2, .15][k];
    s.tube(Array.from({length: 13}, (_, j) => { const v = j / 12, y = lerp(F - .15, HALL.top + 1.0, v), over = sstep(.72, 1, v), foot = sstep(.2, 0, v), q = .985 - .05 * Math.sin(v * 9 + ph) - .3 * over ** 1.6 - .1 * foot, da = (.035 + .06 * foot + .06 * over) * Math.cos(v * 7 + ph) * (1 + foot); return on(a + da, q, y); }), (u, e) => w * (1 + (a === -.64 ? .2 : .9) * sstep(.2, 0, u) - .4 * sstep(.6, 1, u)) * (1 + .16 * Math.sin(e * TAU * 3 + u * 14) + .2 * (fbm(u * 14 + i, e * 4 + k) - .5)), {k: 9, seg: 34, t: 'bark', c: p => mix('#94693f', '#4c3220', fbm(p.x * 3 + p.z * 3, p.y * 1.2) * 1.4 - .35)}); }
  // thin roots that wander over the wall
  for (let i = 0; i < 26; i++) { let a = r(-3.8, .6), y = r(F + 1, HALL.top); s.tube(Array.from({length: 7}, (_, j) => { a += r(-.09, .09); y -= r(.12, .42); const low = L.GATES.some(([b, w]) => Math.abs(a - b) < w / 5.4 + .16) ? F + 1.45 : F; return on(a, .985 - (j % 2) * .012, Math.max(low, y)); }), u => .042 * (1.15 - u), {k: 6, seg: 16, t: 'bark', c: '#6d4b2e'}); }
  /* ---- the cap from below: gills, and the opening through which the day falls ---- */
  { const n = 72, S = L.SKY; s.sheet(n * 4, 9, (u, v) => { const a = u * TAU, w = Math.abs((u * n) % 1 - .5) * 2, x0 = on(a, 1.12), q = v, x = lerp(x0[0], S.x + Math.cos(a) * S.r, q), z = lerp(x0[2], S.z + Math.sin(a) * S.r, q); return [x, HALL.top - .2 + (S.y - HALL.top + .2) * Math.sin(v * Math.PI / 2) ** .75 - .42 * (1 - w) ** 1.6 * Math.max(0, Math.sin(Math.min(1, v * 1.1) * Math.PI)) ** .5, z]; }, {to: () => [0, -1, 0], t: 'bark', c: (p, q, u) => { const a = Math.atan2(p.z - HALL.z, p.x), w = Math.abs(((a / TAU + 1) * n) % 1 - .5) * 2; return mix('#d9bd92', '#7d3a26', w ** 1.5 * .9); }});
    s.sheet(48, 4, (u, v) => { const a = u * TAU; return [S.x + Math.cos(a) * S.r * (1 + .06 * Math.sin(a * 5)), S.y - .02 + v * 1.1, S.z + Math.sin(a) * S.r]; }, {to: (x, y, z) => [S.x - x, 0, S.z - z], t: 'felt', c: '#d8573c'});
    s.sheet(20, 2, (u, v) => { const a = u * TAU; return [S.x + Math.cos(a) * S.r * 1.1 * v, S.y + 1.05, S.z + Math.sin(a) * S.r * 1.1 * v]; }, {to: () => [0, -1, 0], t: 'felt', c: '#cfe4f2', glow: .9});
    const d = V(1.35, F, -6.9).sub(V(S.x, S.y, S.z)).normalize(); lights.push({type: 1, group: 2, p: [S.x, S.y + .3, S.z], d: [d.x, d.y, d.z], r: S.r * .55, c: [520, 610, 720], lobe: 60}, {type: 1, group: 2, p: [S.x, S.y - .1, S.z], d: [0, -1, 0], r: S.r * .8, c: [13, 16, 20], lobe: 1}); }
  /* ---- the floor: trodden earth, flagstones round the furnace ---- */
  s.sheet(110, 74, (u, v) => { const a = u * TAU, q = v * 1.16, [x, , z] = on(a, q); return [x, Math.min(F + .05 + .3 * sstep(.86, 1.08, q), L.ground(x, z)), z]; }, {to: () => [0, 1, 0], plan: 1, t: 'earth', c: p => mix('#9a7650', '#5a402a', fbm(p.x * 1.6 + 2, p.z * 1.6) * 1.5 - .35).lerp(C('#2f2620'), .75 * sstep(2.6, 1.1, Math.hypot((p.x - .8) * .8, p.z + 9.4) + fbm(p.x * 4, p.z * 4) * .8)).lerp(C('#5f7038'), .7 * sstep(.88, 1.02, Math.hypot(p.x / HALL.rx, (p.z - HALL.z) / HALL.rz) + (fbm(p.x * 2, p.z * 2) - .5) * .2))});
  s.sheet(80, 20, (u, v) => { const a = u * TAU, q = v; return [.8 + Math.cos(a) * 2.0 * q * (1 + .04 * Math.sin(a * 7)), F + .06 - .07 * sstep(.93, 1, q), -9.1 + Math.sin(a) * 2.1 * q * (1 + .05 * Math.sin(a * 5 + 1))]; }, {to: () => [0, 1, 0], plan: 1, t: 'stone', c: p => mix('#6e655a', '#2f2924', 1.15 * sstep(2.1, .5, Math.hypot(p.x - .8, p.z + 9.2) + fbm(p.x * 3, p.z * 3) * .9)), shine: .22});
  // the round window itself lets in a little of the forest's daylight, on everything that faces Fuchs
  lights.push({type: 1, group: 2, p: [0, 1.5, .1], d: [0, -.28, -.96], r: 1.25, c: [21, 23, 24], lobe: 1.2});
  furnace(s, lights); wheel(s); drive(s); casting(s); smithy(s); glass(s, lights); bench(s); homes(s, lights); odds(s);
  for (const [i, p] of L.LAMPS.entries()) { lantern(s, p, i); lamp(p, [1, .9, 1.1, .9, .8, 1, .8, .9, .9][i]); }
  Shape.rows = 1; return {shape: s, lights};
}

/** A lantern as the works make them: iron foot and cap, six panes; the flame is lit. */
export function lantern(s, [x, y, z], i, size = 1, lit = true, only = '') {
  s.at(x, y, z, i, () => { if (only !== 'roof') s.lathe([[0, -.13], [.085, -.13], [.09, -.115], [.075, -.095], [.02, -.09]], 6, iron); if (only !== 'cage') { s.lathe([[.088, .085], [.095, .095], [.075, .12], [.035, .15], [.02, .165], [0, .168]], 6, copper); s.ring(.03, .006, 0, .195, 0, {...iron, n: 14, k: 5}); }
    if (only !== 'roof') for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; s.bar([Math.sin(a) * .078, -.1, Math.cos(a) * .078], [Math.sin(a) * .084, .092, Math.cos(a) * .084], .006, {...iron, n: 5}); }
    if (only !== 'roof') s.bar([0, -.09, 0], [0, -.02, 0], .02, {t: 'felt', c: '#efe2c2', n: 8}); if (lit) s.ball(.036, 0, .012, 0, {t: 'felt', c: '#ffc766', glow: .8, s: [.62, 1.35, .62], n: 10}); }, 0, 0, size);
}

function furnace(s, lights) {
  const {x, z, r, mouth, front} = L.FURNACE;
  // a plinth of round stones with steps, the round body of brick, bands of copper, the dome
  s.at(x, F, z, 0, () => {
    s.lathe([[1.62, 0], [1.6, .3], [1.5, .36], [1.0, .37]], 40, {t: 'stone', c: '#8f867a', fine: .2});
    const seg = 56, H = 2.65, W = .44, m = mouth - F, prof = y => r * (1 - .1 * (y / H) - .1 * Math.max(0, y / H - .55) ** 1.4 * 3);
    s.sheet(seg, 24, (u, v) => { const a = u * TAU, y = .34 + v * (H - .34); return [Math.sin(a) * prof(y), y, Math.cos(a) * prof(y)]; }, {to: (a, b, c) => [a, 0, c], t: 'brick', c: p => mix('#b0643f', '#3a2721', 1.1 * Math.exp(-(((p.x) / .62) ** 2 + ((p.y - m - .45) / .5) ** 2)) * (p.z > 0 ? 1 : 0) + .55 * fbm(p.x * 2, p.y * 2) - .15), shine: .12});
    s.lathe([[prof(H) + .02, H], [prof(H) * .92, H + .22], [prof(H) * .68, H + .42], [.42, H + .55], [.36, H + .62]], 44, {...copper, smooth: 14}); for (const y of [.62, 2.42]) { s.lathe([[prof(y) + .0, y - .05], [prof(y) + .035, y - .05], [prof(y) + .035, y + .05], [prof(y), y + .05]], 48, copper); for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; if (Math.cos(a) > -.3) s.rivet(Math.sin(a) * (prof(y) + .036), y, Math.cos(a) * (prof(y) + .036), .016, {c: BRASS}); } }
    // the chimney
    s.tube([[0, H + .5, 0], [0, H + 1.1, 0], [.12, H + 1.7, -.1], [.5, H + 2.3, -.35], [.6, H + 3.2, -.7], [.6, H + 4.2, -1.2]], .31, {...copper, k: 20, step: .1}); for (const [a, b, c] of [[0, H + .8, 0], [.05, H + 1.35, -.04], [.42, H + 2.18, -.3]]) s.ring(.32, .035, a, b, c, {...brass, axis: 'y', n: 26});
    // the pipe that brings the wind from the bellows, behind the winding stair
    s.tube([[L.BELLOWS.x - x - .3, .12, L.BELLOWS.z - z], [L.BELLOWS.x - x - .6, .12, .95], [1.55, .13, 1.12], [1.28, .3, 1.02], [1.1, .62, .72], [.9, .8, .55]], .06, {...copper, k: 12});
    // small pipes, a gauge and a valve wheel on its flank
    s.tube([[-1.05, .5, .55], [-1.32, .9, .5], [-1.3, 1.9, .35], [-1.05, 2.35, .2], [-.85, 2.6, .1]], .055, {...copper, k: 10}); s.tube([[1.0, .6, .62], [1.3, 1.0, .55], [1.32, 1.6, .5], [1.12, 1.95, .55]], .045, {...brass, k: 10});
    s.at(-.86, 2.05, .78, -.75, () => { s.bar([0, 0, -.06], [0, 0, .03], .15, {...brass, n: 24}); s.bar([0, 0, .03], [0, 0, .034], .125, {t: 'felt', c: '#efe6d0', n: 24}); s.ring(.14, .018, 0, 0, .035, {...brass, n: 24}); for (let k = 0; k < 9; k++) { const a = -2.2 + k * .55; s.box(.008, .025, .004, Math.sin(a) * .1, Math.cos(a) * .1, .037, {t: 'felt', c: '#352a22', roll: -a, b: 0}); } });
    // the mouth: an arch of dressed stones round the fire
    const y0 = m - .02, h = .34; for (let k = 0; k <= 10; k++) { const a = Math.PI * (k / 10), c = Math.cos(a), e = Math.sin(a), q = .5; s.at(c * q, y0 + h + e * q, prof(m) - .02 - .0, 0, () => s.box(.15, .155, .3, 0, 0, 0, {t: 'stone', c: ['#94897b', '#7d7366', '#a39786'][k % 3], b: .03, roll: a - Math.PI / 2 + Math.PI / 2, fine: .17}), 0, 0); } for (const q of [-1, 1]) for (let k = 0; k < 2; k++) s.box(.16, .165, .3, q * .5, y0 + .085 + k * .17, prof(m) - .02, {t: 'stone', c: k ? '#7d7366' : '#94897b', b: .03, fine: .17}); s.box(1.3, .13, .4, 0, y0 - .07, prof(m) + .02, {t: 'stone', c: '#857a6d', b: .03, fine: .2});
    // the fire itself, a little inside: a bright heap and a glowing back wall
    s.sheet(14, 12, (u, v) => { const a = Math.PI * u; return [Math.cos(a) * .44 * v, y0 + (h + .45 * Math.sin(a)) * (v * .98) + .0, prof(m) + .02]; }, {to: () => [0, 0, 1], t: 'felt', c: p => mix('#a33208', '#3a0d04', (p.y - y0) / .7), glow: .4});
    s.sheet(10, 3, (u, v) => [lerp(-.44, .44, u), y0 + v * h, prof(m) + .018], {to: () => [0, 0, 1], t: 'felt', c: '#b84310', glow: .45});
    for (let k = 0; k < 26; k++) { const a = s.r(-.4, .4); s.ball(s.r(.05, .085), a, y0 + s.r(.02, .1) * (1.2 - Math.abs(a) * 1.6), prof(m) + s.r(.02, .1), {n: 7, t: 'stone', c: k % 3 ? '#ff7a22' : '#5a2a1a', glow: k % 3 ? .6 : .15}); }
    // the tap hole and the stone gutter down to the ladle
    s.tube([[0, .98, 1.02], [0, .94, 1.3], [0, .86, 1.62]], .085, {t: 'stone', c: '#7a6f63', k: 10}); });
  lights.push({type: 1, group: 1, p: [x, mouth + .34, front + .13], d: [0, -.12, 1], r: .4, c: [27, 9.6, 2.2], lobe: 1}, {type: 0, group: 1, p: [L.LADLE.x, L.LADLE.y + .36, L.LADLE.z], r: .16, c: [2.0, .85, .25]}, {type: 0, group: 1, p: [L.TABLE.x, L.TABLE.y + .3, L.TABLE.z + .1], r: .25, c: [1.3, .5, .13]});
  // steps of stone on the left, for the one who feeds the fire; before them his coal, in a box of stone as high as he stands
  for (let k = 0; k < 3; k++) s.box(.72, .2, .62 - k * .16, x - 1.12, F + .1 + k * .2, front + .52 - k * .1, {t: 'stone', c: ['#8b8175', '#80766a', '#91877a'][k], b: .035, fine: .2});
  { const c = L.COAL; for (const q of [-1, 1]) { for (let k = 0; k < 3; k++) { s.box(.1, .19, .46, c.x + q * .24, F + .1 + k * .195, c.z, {t: 'stone', c: ['#8b8175', '#80766a', '#91877a'][k], b: .025, fine: .2}); s.box(.4, .19, .09, c.x, F + .1 + k * .195, c.z + q * .2, {t: 'stone', c: ['#80766a', '#91877a', '#8b8175'][k], b: .025, fine: .2}); } } s.box(.4, .04, .34, c.x, c.y - .16, c.z, dark); }
  for (let k = 0; k < 60; k++) { const a = s.r(0, TAU), q = Math.sqrt(s.R()); s.ball(s.r(.035, .06), L.COAL.x + Math.cos(a) * q * .15, L.COAL.y - .1 + .07 * (1 - q) + s.r(-.02, .02), L.COAL.z + Math.sin(a) * q * .12, {n: 6, t: 'stone', c: k % 4 ? '#2b2624' : '#3d3632', shine: .5, s: [1, .8, 1.1]}); }
}


/** A sill on the wall at angle a, height y: x to the right, z into the hall. */
const onWall = (s, a, y, f, off = 0) => { const [x, , z] = on(a, .985); s.at(x, y, z, inward(a), () => s.at(0, 0, off, 0, f)); };
const stones = (s, a, b, h, w, n, o = {}) => { for (let j = 0; j < Math.round(h / .17); j++) for (let k = 0; k < n; k++) { const u = (k + .5 + (j % 2 ? .25 : -.25)) / n, L0 = Math.hypot(b[0] - a[0], b[2] - a[2]) / n; s.box(L0 * .96, .165, w * s.r(.94, 1.06), lerp(a[0], b[0], u), a[1] + .085 + j * .17, lerp(a[2], b[2], u), {t: 'stone', c: ['#8b8275', '#7b7367', '#998f81', '#857b6f'][Math.floor(s.R() * 4)], b: .03, yaw: -Math.atan2(b[2] - a[2], b[0] - a[0]) + s.r(-.02, .02), fine: .2, ...o}); } };

function wheel(s) {
  const W = L.WHEEL, z0 = W.z + .5, z1 = W.z - .5, x0 = W.x - 1.8, x1 = W.x + 1.75;
  stones(s, [x0, F, z0], [x1, F, z0], .36, .2, 9); stones(s, [x1, F, z0], [x1, F, z1], .36, .2, 3); s.sheet(24, 6, (u, v) => [lerp(x0, x1, u), F + .06, lerp(z0, z1, v)], {to: () => [0, 1, 0], t: 'earth', plan: 1, c: '#2c3a34'});
  // trestles that carry the axle
  for (const z of [W.z + .43, W.z - .43]) { for (const q of [-1, 1]) s.beam([W.x + q * .72, F + .02, z], [W.x + q * .06, W.y + .06, z], .13, .13, {...oak, fine: .22}); s.beam([W.x - .5, F + .75, z], [W.x + .5, F + .75, z], .09, .1, {...oak, fine: .2}); s.box(.34, .2, .16, W.x, W.y - .03, z, {...oak, fine: .17}); s.ring(.1, .03, W.x, W.y, z + (z > W.z ? .08 : -.08), {...iron, n: 20}); }
  // the wooden channel that brings the water, on posts, out of a hollow root
  const y = W.y + W.r + .3, a = -5.35, b = W.x - .12; for (const [q, w] of [[-.24, 1], [.24, 1]]) s.box(b - a, .2, .045, (a + b) / 2, y + .08, W.z + q, {...timber, fine: .2}); s.box(b - a, .045, .5, (a + b) / 2, y - .02, W.z, {...timber, fine: .2}); for (let k = 0; k < 4; k++) { const x = lerp(a + .25, b - .15, k / 3); s.box(.06, .3, .57, x, y + .04, W.z, {...oak, fine: .2}); }
  for (const x of [a + .5, b - .55]) if (x < W.x - 1.62) for (const q of [-.3, .3]) s.beam([x, F, W.z + q], [x, y - .05, W.z + q], .1, .1, {...oak, fine: .25});
  s.tube([[-5.9, y + .5, W.z - .1], [-5.55, y + .32, W.z - .05], [-5.2, y + .16, W.z]], .34, {t: 'bark', c: '#6d4a2d', k: 14}); s.ring(.3, .09, -5.12, y + .16, W.z, {t: 'bark', c: '#7c5636', axis: 'x', n: 22});
}

function drive(s) {
  const [A, B, G] = L.GEARS, zf = A.z + .22, zb = A.z - .3, S = L.SHAFT, H = {...oak, fine: .24};
  // the frame of the great gears: two posts, a cross-beam, bearings
  for (const x of [B.x + .02, G.x - .5]) { s.beam([x, F, zb], [x, SY(), zb], .15, .15, H); s.box(.34, .12, .34, x, F + .06, zb, {t: 'stone', c: '#867c70', b: .03, fine: .2}); }
  s.beam([B.x - .5, B.y, zb], [G.x + .5, B.y, zb], .14, .14, H); s.beam([B.x - .4, G.y + .46, zb], [G.x + .5, G.y + .46, zb], .12, .14, H); s.beam([B.x, F + 1.1, zb], [G.x - .5, F + 1.75, zb], .1, .1, H);
  for (const g of [B, G]) { s.box(.26, .22, .12, g.x, g.y, zb + .1, {...iron, b: .03}); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.rivet(g.x + a * .1, g.y + b * .08, zb + .165, .014, {c: BRASS}); }
  function SY() { return S.y + .92; }
  // the beams under the cap, along and across, with braces; the long shaft hangs from them
  for (const [z, y] of [[-9.3, S.y + 1.05], [-6.4, S.y + 1.05]]) { const w = HALL.rx * Math.sqrt(1 - ((z - HALL.z) / HALL.rz) ** 2) * .99; s.beam([-w, y, z], [w, y, z], .24, .28, {...oak, fine: .22}); for (const q of [-1, 1]) s.beam([q * w * .97, y - 1.15, z], [q * (w - 1.15), y - .1, z], .14, .16, {...oak, fine: .22}); for (const x of [-w * .5, 0, w * .5]) { s.box(.3, .3, .05, x, y, z + .13, {...iron, fine: .2}); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.rivet(x + a * .1, y + b * .1, z + .16, .02, {c: STEEL}); } }
  for (const x of [-2.9, 2.75]) s.beam([x, S.y + 1.3, -10.9], [x, S.y + 1.3, -5.0], .18, .2, {...oak, fine: .22});
  for (const x of [S.from + .8, .4, 2.0, S.to - .1]) { s.box(.07, .98, .05, x, S.y + .5, S.z, iron); s.ring(.085, .035, x, S.y, S.z, {...iron, axis: 'x', n: 20}); }
  // the cam shaft of the hammers rests on posts
  for (const x of [L.CAM.from - .08, L.CAM.to + .08]) { s.beam([x, F, L.CAM.z], [x, L.CAM.y + .1, L.CAM.z], .15, .17, H); s.ring(.08, .03, x, L.CAM.y, L.CAM.z, {...iron, axis: 'x', n: 18}); }
}

function casting(s) {
  const T = L.TABLE, D = L.LADLE;
  // the trestle of the ladle, with the wheel that tips it (it turns: things.mjs)
  for (const q of [-1, 1]) { const x = D.x + q * .5; s.beam([x, F, D.z - .22], [x, D.y + .1, D.z], .1, .1, {...iron, fine: .2}); s.beam([x, F, D.z + .22], [x, D.y + .1, D.z], .1, .1, {...iron, fine: .2}); s.box(.14, .16, .16, x, D.y + .05, D.z, {...iron, b: .03}); s.bar([x - .06 * q, D.y + .05, D.z], [x + .1 * q, D.y + .05, D.z], .05, {...brass, n: 14}); }
  s.lathe([[.34, 0], [.32, .1], [.16, .16], [.13, .34], [.2, .4]], 24, {...iron, smooth: 14}); s.shift(T.x, F, T.z);
  s.box(.5, .7, .5, D.x + 1.02, F + .35, D.z, {t: 'stone', c: '#83796c', b: .04, fine: .2}); s.box(.5, .3, .3, D.x + 1.3, F + .15, D.z + .32, {t: 'stone', c: '#8e8477', b: .04, fine: .2});
  s.sheet(40, 4, (u, v) => { const a = u * TAU, q = T.r * (1.02 + .55 * v); return [T.x + Math.cos(a) * q, F + .075 - .01 * v, T.z + Math.sin(a) * q * .9]; }, {to: () => [0, 1, 0], plan: 1, t: 'stone', c: '#4d463f', shine: .2});
  // finished lantern feet and caps on a trolley-like stand, still warm; long tongs lean on it
  s.at(L.STAND.x, F, L.STAND.z, L.STAND.yaw, () => { for (const [x, z] of [[-.24, -.16], [.24, -.16], [-.24, .16], [.24, .16]]) s.bar([x, 0, z], [x, .5, z], .022, iron); for (const y of [.2, .5]) s.box(.62, .035, .44, 0, y, 0, {...timber, fine: .2}); for (let k = 0; k < 9; k++) { if (!k) continue; const x = -.2 + (k % 3) * .2, z = -.12 + Math.floor(k / 3) * .12; s.lathe([[0, 0], [.07, 0], [.075, .015], [.06, .03], [0, .03]].map(([a, b]) => [a, b + .52]), 6, iron); s.shift(x, 0, z); if (k % 2) { s.lathe([[0, .552], [.07, .552], [.075, .567], [.06, .58], [0, .58]], 6, copper); s.shift(x, 0, z); } } });
}

function smithy(s) {
  for (const h of L.HAMMERS) { const x = h.x, y = h.y, z = h.z;
    for (const q of [-1, 1]) { s.beam([x + q * .2, F, z], [x + q * .2, y + .16, z], .11, .16, {...oak, fine: .2}); s.beam([x + q * .2, F, z + .4], [x + q * .2, y - .15, z + .06], .07, .09, {...oak, fine: .2}); s.box(.05, .1, .1, x + q * .27, y, z, {...iron, b: .015}); }
    s.bar([x - .27, y, z], [x + .27, y, z], .035, {...iron, n: 12}); const za = z + h.head;
    // the anvil on its stump, bound with iron
    s.lathe([[.27, 0], [.255, .12], [.25, .24]], 26, {t: 'bark', c: '#6b4729', fine: .17}); s.shift(x, F, za); s.lathe([[.25, .24], [.12, .243], [0, .243]], 26, {t: 'wood', c: '#c2925c', fine: .08}); s.shift(x, F, za); s.ring(.258, .014, x, F + .17, za, {...iron, axis: 'y', n: 28});
    s.box(.2, .07, .17, x, F + .275, za, {...iron, b: .02}); s.box(.12, .08, .12, x, F + .34, za, iron); s.box(.34, .085, .2, x, h.anvil - .043, za, {...steel, c: '#656c76', b: .02, fine: .06}); s.lathe([[.0, 0], [.03, .02], [.055, .1], [.06, .17]], 14, {...steel, c: '#656c76', smooth: 8}); s.turn(0, 0, Math.PI / 2); s.shift(x + .34, h.anvil - .05, za); }
  // the tub in which the iron hisses, a rack of tools behind
  tub(s, L.TUB.x, L.TUB.z, .3, .28); s.at(4.45, F, -8.35, -1.25, () => { for (const q of [-.5, .5]) s.beam([q, 0, 0], [q, 1.35, 0], .08, .08, oak); for (const y of [.75, 1.25]) s.box(1.1, .07, .05, 0, y, .02, oak); for (let k = 0; k < 6; k++) { const x = -.42 + k * .165; s.bar([x, 1.3, .07], [x, .62 + (k % 3) * .06, .07], .013, {...timber, n: 7}); if (k % 3 === 0) s.box(.14, .07, .07, x, .62, .07, steel); else if (k % 3 === 1) s.ring(.05, .014, x, .63, .07, {...iron, n: 14}); else { s.box(.02, .16, .02, x - .025, .62, .07, iron); s.box(.02, .16, .02, x + .025, .62, .07, iron); } } });
}
function tub(s, x, z, r, h, water = '#2f4a4c') { s.lathe([[r * .88, 0], [r, h * .5], [r * .97, h], [r * .9, h], [r * .9, h * .8]], 26, {...timber, fine: .2, c: p => mix(TIMBER, OAK, Math.abs((Math.atan2(p.z, p.x) / TAU * 14 + 20) % 1 - .5) > .44 ? 1.4 : .2)}); s.shift(x, F, z); for (const y of [.18, .78]) s.ring(r * 1.0, .013, x, F + h * y, z, {...iron, axis: 'y', n: 30}); s.sheet(20, 3, (u, v) => { const a = u * TAU; return [x + Math.cos(a) * r * .9 * v, F + h * .84, z + Math.sin(a) * r * .9 * v]; }, {to: () => [0, 1, 0], t: 'felt', c: water, shine: 1, metal: .3}); }

function glass(s, lights) {
  const D = L.DECK, K = L.KILN, top = D.y;
  // a round floor of planks on a ring of stones, two steps
  for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; s.at(D.x + Math.cos(a) * (D.r - .06), F + .16, D.z + Math.sin(a) * (D.r - .06), -a, () => s.box(.2, .33, .31, 0, 0, 0, {t: 'stone', c: ['#8b8275', '#7b7367', '#978d80'][k % 3], b: .035, fine: .2})); }
  for (let k = 0; k < 16; k++) { const x = -D.r + (k + .5) * D.r / 8, w = Math.sqrt(Math.max(.03, D.r ** 2 - x * x)) * 2 + .06; s.box(D.r / 8 - .008, .06, w, D.x + x, top - .03 + s.r(-.004, .004), D.z, {t: 'wood', c: ['#a97a4b', '#9a6c40', '#b48656', '#8f6239'][k * 7 % 4], fine: .2, shine: .12}); }
  for (let k = 0; k < 2; k++) s.box(.62, .13, .3, D.x + D.r + .12 + (1 - k) * .2, F + .075 + k * .14, D.z - .3, {...oak, yaw: Math.PI / 2, fine: .2});
  // the little kiln: a dome of clay with a round port, on a stone foot; its light falls on whoever blows
  s.at(K.x, K.y, K.z, K.yaw, () => { s.lathe([[.6, F - K.y], [.56, 0], [.55, .22], [.52, .24]], 28, {t: 'stone', c: '#877d70', fine: .2}); s.lathe([[.5, .22], [.55, .5], [.5, .86], [.32, 1.12], [.17, 1.22], [.16, 1.62], [.19, 1.66], [.13, 1.66]], 36, {t: 'brick', smooth: 26, fine: .17, c: p => mix('#b97c55', '#5c3b2c', .9 * Math.exp(-((p.x / .3) ** 2 + ((p.y - .68) / .3) ** 2)) * (p.z > 0 ? 1 : 0) + fbm(p.x * 5, p.y * 5) * .5 - .1)}); s.ring(.19, .055, 0, .68, .5, {t: 'stone', c: '#8d7c69', n: 24, k: 10}); s.at(0, .68, .515, 0, () => s.sheet(18, 4, (u, v) => { const a = u * TAU; return [Math.cos(a) * .17 * v, Math.sin(a) * .17 * v, 0]; }, {to: () => [0, 0, 1], t: 'felt', c: '#ffa94a', glow: 1})); s.ring(.545, .02, 0, .42, 0, {...iron, axis: 'y', n: 36}); s.box(.4, .05, .22, 0, .42, .58, iron); });
  { const d = V(Math.sin(K.yaw), 0, Math.cos(K.yaw)); lights.push({type: 1, group: 1, p: [K.x + d.x * .56, K.port, K.z + d.z * .56], d: [d.x, d.y, d.z], r: .16, c: [4.8, 1.9, .5], lobe: 1}); }
  // a shelf of finished glasses, and sand and soda in open sacks
  s.at(D.x - .62, top, D.z + .72, 2.45, () => { for (const x of [-.42, .42]) for (const z of [-.1, .1]) s.beam([x, 0, z], [x, .82, z], .035, .035, oak); for (const y of [.12, .45, .78]) s.box(.94, .025, .27, 0, y, 0, {...timber, fine: .2}); for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) cup(s, -.34 + k * .17, .132 + j * .33, .02 - (k % 2) * .04, j * 5 + k); });
  for (const [x, z, c, f] of [[D.x + .72, D.z - .82, '#e2cfa4', 1], [D.x + .4, D.z - 1.0, '#d8d3c6', .85]]) sack(s, x, top, z, f, c);
}
export const TINTS = ['#dfeae4', '#e3a64a', '#7f9d57', '#6f9fb4'];
/** The glass of a lantern: a six-sided cup, open above. */
export function cup(s, x, y, z, i, o = {}) { s.lathe([[.045, 0], [.062, .01], [.069, .06], [.066, .13], [.056, .165], [.05, .165], [.055, .02], [0, .012]], 14, {t: 'felt', c: TINTS[i % 4], shine: 1, metal: .35, ...o}); s.shift(x, y, z); }
function sack(s, x, y, z, f = 1, fill = '#e2cfa4') { s.lathe([[0, 0], [.17, .0], [.215, .07], [.21, .2], [.17, .3], [.19, .35], [.215, .345], [.18, .3]].map(([a, b]) => [a * f, b * f]), 20, {t: 'felt', smooth: 16, c: p => mix('#c9ad7a', '#8a6b42', fbm(p.x * 14 + x * 9, p.y * 9) * 1.1 - .1)}); s.shift(x, y, z); s.ball(.17 * f, x, y + .27 * f, z, {t: 'earth', c: fill, s: [1, .45, 1], n: 14}); }
function crate(s, x, y, z, yaw, w = .46, h = .34, f = () => {}) { s.at(x, y, z, yaw, () => { for (const q of [-1, 1]) { for (let k = 0; k < 3; k++) { s.box(w, h / 3 - .012, .022, 0, h / 6 + k * h / 3, q * w * .36, {...timber, c: ['#b0834f', '#a27443', '#bb8e5a'][k], fine: .2}); s.box(.022, h / 3 - .012, w * .72, q * w * .5, h / 6 + k * h / 3, 0, {...timber, c: '#a27443', fine: .2}); } for (const p of [-1, 1]) s.box(.04, h + .02, .04, q * w * .46, h / 2, p * w * .375, oak); } s.box(w, .02, w * .72, 0, .02, 0, timber); f(); }); }

function bench(s) {
  const B = L.BENCH, x0 = B.x - B.w / 2, x1 = B.x + B.w / 2, z0 = B.z - B.d / 2, z1 = B.z + B.d / 2;
  for (let k = 0; k < 13; k++) s.box(B.w / 13 - .008, .06, B.d + s.r(-.03, .03), x0 + (k + .5) * B.w / 13, B.y - .03 + s.r(-.004, .004), B.z, {t: 'wood', c: ['#ad7d4c', '#9b6d41', '#b88958', '#926439'][k * 5 % 4], fine: .17, shine: .14});
  for (const z of [z0 + .1, z1 - .15]) s.beam([x0 - .05, B.y - .13, z], [x1 + 1, B.y - .13, z], .14, .13, {...oak, fine: .2}); for (const x of [x0 + .12, x1 - .1]) { s.beam([x, F, z0 + .12], [x, B.y - .18, z0 + .12], .15, .15, {...oak, fine: .2}); } s.beam([x0 + .15, B.y - .7, z0 + .12], [x0 + .75, B.y - .2, z0 + .12], .08, .1, {...oak, fine: .2});
  // a landing at the back, and from it stairs down along the platform
  s.box(.64, .05, .56, x1 - .3, B.y - .025, z0 - .29, {...timber, fine: .2}); for (const q of [-.26, .26]) s.beam([x1 - .3 + q, F, z0 - .5], [x1 - .3 + q, B.y - .05, z0 - .5], .08, .08, {...oak, fine: .2});
  for (let k = 0; k < 6; k++) s.box(.2, .045, .5, x1 - .72 - k * .17, B.y - .17 - k * .17, z0 - .3, {...timber, fine: .2}); for (const q of [-.25, .25]) s.beam([x1 - .6, B.y - .08, z0 - .3 + q], [x1 - 1.76, F + .02, z0 - .3 + q], .045, .14, {...oak, fine: .2});
  s.box(.4, .16, .34, L.LIGHTER[0], B.y + .08, L.LIGHTER[2], {...timber, fine: .2}); s.box(.46, .16, .36, L.FITTER[0], B.y + .08, L.FITTER[2], {...timber, fine: .2});
  crate(s, L.READY.cage[0], B.y, L.READY.cage[2], 0, .36, .26, () => { for (let k = 0; k < 9; k++) s.ball(.05, s.r(-.11, .11), .22, s.r(-.07, .07), {t: 'hair', c: '#cfa95c', n: 6, s: [1.3, .7, 1]}); });
  // a rail at the back edge
  for (const x of [x0 + .06, x0 + .62, x0 + 1.2]) s.beam([x, B.y, z0 + .06], [x, B.y + .42, z0 + .06], .05, .05, oak); s.beam([x0, B.y + .42, z0 + .06], [x0 + 1.26, B.y + .42, z0 + .06], .05, .06, {...oak, fine: .2}); s.tube([[x0 + .06, B.y + .22, z0 + .06], [x0 + .34, B.y + .17, z0 + .06], [x0 + .62, B.y + .22, z0 + .06], [x0 + .9, B.y + .17, z0 + .06], [x0 + 1.2, B.y + .22, z0 + .06]], .014, {t: 'hair', c: '#c4a26a', k: 6});
  // the workbench: a thick top, a vice, tools, feet and caps, glasses waiting
  s.at(B.x + .08, B.y, B.z + .05, 0, () => { s.box(1.18, .075, .42, 0, .4, 0, {t: 'wood', c: '#b88753', fine: .07, b: .02, shine: .2}); for (const x of [-.5, .5]) for (const z of [-.16, .16]) s.beam([x, 0, z], [x, .37, z], .075, .075, {...oak, fine: .2}); s.box(1.0, .035, .34, 0, .12, 0, {...oak, fine: .2});
    for (let k = 0; k < 4; k++) { s.lathe([[0, 0], [.075, 0], [.08, .015], [.06, .035], [0, .035]], 6, iron); s.shift(-.5 + (k % 2) * .03, .44 + k * .036, -.1); } for (let k = 0; k < 3; k++) { s.lathe([[.088, 0], [.095, .01], [.075, .035], [.035, .065], [.02, .08], [0, .083]], 6, copper); s.shift(L.READY.roof[0] - B.x - .08, .44 + k * .03, L.READY.roof[2] - B.z - .05); }
    for (let k = 0; k < 3; k++) cup(s, .22 + k * .15, .44, .11 - (k % 2) * .02, k + 1); s.box(.012, .012, .16, -.3, .447, .1, {...steel, yaw: 1.1, b: .003}); s.at(L.BLOCK[0] - B.x - .08, L.BLOCK[1] - B.y, L.BLOCK[2] - B.z - .05, .3, () => { s.box(.11, .035, .11, 0, .0175, 0, {...oak, b: .008}); s.box(.085, .05, .085, 0, .058, 0, {...steel, b: .01}); }); s.box(.28, .008, .2, -.05, .4385, .0, {t: 'felt', c: '#6d5136', b: .004, yaw: .06});
    s.box(.09, .1, .1, .56, .47, .14, {...iron, b: .012}); s.bar([.56, .5, .22], [.56, .5, .33], .012, {...steel, n: 8}); s.bar([.5, .5, .32], [.62, .5, .32], .008, {...steel, n: 6}); });
  crate(s, x0 + .3, B.y, B.z + .55, .25, .5, .3, () => { for (let k = 0; k < 5; k++) cup(s, -.16 + k * .08, .16, (k % 2) * .1 - .05, k); }); crate(s, x1 + .12, B.y, B.z + .3, -.3, .46, .36, () => { for (let k = 0; k < 8; k++) s.ball(.055, s.r(-.15, .15), .33, s.r(-.1, .1), {t: 'felt', c: '#d9b56e', n: 6}); });
  // the platform goes on along the wall
  for (let k = 0; k < 8; k++) s.box(.145, .06, B.d * .9, x1 + .08 + k * .15, B.y - .035, B.z, {t: 'wood', c: ['#9b6d41', '#ad7d4c', '#926439'][k % 3], fine: .2});
}

function homes(s, lights) {
  const glowPane = (a, y, r = .15) => onWall(s, a, y, () => { s.at(0, 0, 0, 0, () => s.sheet(18, 3, (u, v) => { const q = u * TAU; return [Math.cos(q) * r * v, Math.sin(q) * r * v, .02]; }, {to: () => [0, 0, 1], t: 'felt', c: '#ffbf62', glow: .42})); s.ring(r * 1.08, .032, 0, 0, .03, {...oak, n: 26}); s.box(r * 2, .02, .025, 0, 0, .035, oak); s.box(.02, r * 2, .025, 0, 0, .035, oak); s.box(r * 2.5, .05, .12, 0, -r * 1.28, .07, timber); for (let k = 0; k < 6; k++) { s.ball(.03, (k - 2.5) * r * .38, -r * 1.28 + .05, .085, {n: 7, t: 'felt', c: k % 2 ? '#5f8040' : ['#c8503c', '#d9a440', '#e8dfc8'][k % 3]}); } }, .02);
  const door = (a, y, c, k = 1) => onWall(s, a, y, () => { const h = .5 * k, w = .27 * k; s.sheet(16, 10, (u, v) => { const x = lerp(-w, w, u), top = h + Math.sqrt(Math.max(0, w * w - x * x)); return [x, v * top, .05]; }, {to: () => [0, 0, 1], t: 'wood', c: p => mix(c, '#2d1c12', Math.abs((p.x / .1 + 40) % 1 - .5) > .45 ? .75 : .1)}); for (const q of [-1, 1]) s.box(.09, h, .12, q * (w + .03), h / 2, .05, {t: 'stone', c: '#968b7c', b: .02, fine: .2}); for (let q = 0; q < 7; q++) { const e = Math.PI * (q + .5) / 7; s.box(.125 * k, .1, .13, Math.cos(e) * (w + .03), h + Math.sin(e) * (w + .03), .05, {t: 'stone', c: q % 2 ? '#a2978a' : '#8a7f72', b: .02, roll: e - Math.PI / 2}); } s.ball(.024, w * .6, h * .75, .075, brass); for (const y1 of [.2, .85]) s.box(w * 1.3, .03, .012, -w * .3, h * y1 + .06, .06, iron); s.box(w * 2.6, .05, .22, 0, 0, .1, {t: 'stone', c: '#8b8174', b: .015}); }, .01);
  for (const g of [L.LEFT, L.RIGHT]) { const [a0, a1] = g.a, n = Math.round((a1 - a0) * HALL.rx * .93 / .15);
    for (let k = 0; k < n; k++) { const a = lerp(a0, a1, (k + .5) / n), [x, , z] = on(a, (1 + g.r) / 2), deep = Math.hypot(Math.cos(a) * HALL.rx, Math.sin(a) * HALL.rz) * (1.02 - g.r); s.box(.142, .045, deep, x, g.y - .02 + s.r(-.004, .004), z, {t: 'wood', c: ['#a97a4a', '#9a6c40', '#b48555'][k % 3], yaw: inward(a), fine: .2, shine: .1}); }
    for (let k = 0; k <= 5; k++) { const a = lerp(a0 + .04, a1 - .04, k / 5), e = on(a, g.r + .012, g.y); s.beam([e[0], g.y, e[2]], [e[0], g.y + .4, e[2]], .045, .045, oak); s.beam(on(a, .97, g.y - .75), [e[0], g.y - .05, e[2]], .07, .08, {...oak, fine: .2}); }
    for (const y of [.2, .4]) s.tube(Array.from({length: 13}, (_, k) => { const e = on(lerp(a0 + .03, a1 - .03, k / 12), g.r + .012); return [e[0], g.y + y + .008 * Math.sin(k * 2), e[2]]; }), y > .3 ? .028 : .017, {t: 'wood', c: '#8a5d38', k: 7, step: .2}); }
  door(-3.2, L.LEFT.y, '#5d7a66'); door(-3.47, L.LEFT.y, '#a04a34'); glowPane(-3.335, L.LEFT.y + .6, .12); door(-.82, L.RIGHT.y, '#4d6886'); door(-.18, L.RIGHT.y, '#b0803a'); glowPane(-.5, L.RIGHT.y + .55); glowPane(-2.12, 1.55, .14); glowPane(-1.12, 2.55, .13); glowPane(-.62, F + 2.05, .15); glowPane(-2.6, 2.6, .12); glowPane(-.28, 2.75, .12); door(-.5, F + .04, '#7a5a70', 1.15);
  // a winding stair round a post, from the floor up to the right gallery
  { const [cx, , cz] = on(-.98, .74), n = 17, y1 = L.RIGHT.y; s.bar([cx, F, cz], [cx, y1 + .75, cz], .1, {...oak, n: 14, rows: 14, r1: .08}); for (let k = 0; k < n; k++) { const a = 1.9 + k / n * TAU * 1.05, y = lerp(F + .17, y1 - .02, (k + 1) / n); s.at(cx, y, cz, -a, () => { s.box(.56, .045, .22, .32, 0, 0, {...timber, fine: .2}); s.bar([.57, 0, 0], [.57, .4, 0], .016, {...oak, n: 7}); }); } s.tube(Array.from({length: 24}, (_, k) => { const a = 1.9 + k / 23 * TAU * 1.0, y = lerp(F + .57, y1 + .42, k / 23); return [cx + Math.cos(a) * .57, y, cz + Math.sin(a) * .57]; }), .022, {...oak, k: 7}); }
  // a ladder to the left gallery
  { const a = on(-3.1, .7, F), b = on(-3.1, L.LEFT.r - .015, L.LEFT.y + .35), sx = Math.cos(-3.1 + Math.PI / 2) * .13, sz = Math.sin(-3.1 + Math.PI / 2) * .13; for (const q of [-1, 1]) s.bar([a[0] + sx * q, a[1], a[2] + sz * q], [b[0] + sx * q, b[1], b[2] + sz * q], .026, {...timber, n: 8, rows: 12}); for (let k = 1; k < 13; k++) { const u = k / 13, m = [0, 1, 2].map(i => lerp(a[i], b[i], u)); s.bar([m[0] - sx, m[1], m[2] - sz], [m[0] + sx, m[1], m[2] + sz], .017, {...timber, n: 7}); } }
  // bracket fungi as shelves with jars
  for (const [a, y, k] of [[-2.28, F + 1.05, 1.1], [-.34, F + 1.5, 1.2], [-1.62, 1.7, 1], [-3.05, F + 1.5, 1]]) onWall(s, a, y, () => { s.ball(.3 * k, 0, 0, 0, {dome: 1, s: [1.15, .3, .85], n: 22, t: 'bark', c: p => mix('#c08a50', '#74462a', Math.sin((p.x * p.x + p.z * p.z) * 60) * .5 + .3)}); for (let q = 0; q < 4; q++) { s.lathe([[0, 0], [.036, 0], [.04, .02], [.04, .09], [.028, .11], [.03, .125], [0, .125]], 12, {t: 'felt', c: ['#7f9b86', '#b0634a', '#d0b070', '#8ba0a6'][q], shine: .8, metal: .15}); s.shift((q - 1.5) * .11 * k, .07, .1); } });
}

function odds(s) {
  // the tunnels of the rails and of the chain
  for (const [a, w] of L.GATES) onWall(s, a, F, () => { const h = .55; s.sheet(16, 10, (u, v) => { const x = lerp(-w, w, u), top = h + Math.sqrt(Math.max(0, w * w - x * x)); return [x, v * top, .06]; }, {to: () => [0, 0, 1], t: 'earth', c: '#130c08'}); for (const q of [-1, 1]) for (let k = 0; k < 3; k++) s.box(.18, .18, .26, q * (w + .05), .09 + k * .185, .08, {t: 'stone', c: ['#8b8275', '#7b7367', '#998f81'][k], b: .035, fine: .2}); for (let q = 0; q < 9; q++) { const e = Math.PI * (q + .5) / 9; s.box(.2, .17, .27, Math.cos(e) * (w + .06), h + Math.sin(e) * (w + .06), .08, {t: 'stone', c: q % 2 ? '#988d7f' : '#81776a', b: .035, roll: e - Math.PI / 2, fine: .2}); } }, .03);
  for (const [x, y, z] of [[-1.95, 2.72, -11.98], [3.42, 2.57, -11.3]]) { const a = Math.atan2((z - HALL.z) / HALL.rz, (x - HALL.x) / HALL.rx); onWall(s, a, y - .12, () => { s.sheet(20, 4, (u, v) => { const q = u * TAU; return [Math.cos(q) * .36 * v, Math.sin(q) * .42 * v, .05]; }, {to: () => [0, 0, 1], t: 'earth', c: '#130c08'}); s.at(0, 0, .06, 0, () => { for (let k = 0; k < 14; k++) { const q = k / 14 * TAU; s.box(.19, .11, .2, Math.cos(q) * .42, Math.sin(q) * .48, 0, {...oak, roll: q + Math.PI / 2, b: .02}); } }); }, .04); }
  // rails on sleepers
  { const c = new THREE.CatmullRomCurve3(L.RAIL.map(([x, z]) => V(x, F + .055, z))), len = c.getLength(), n = Math.round(len / .3); for (let k = 0; k <= n; k++) { const p = c.getPointAt(k / n), d = c.getTangentAt(k / n); if (p.x > 5.3) continue; s.box(.5, .045, .1, p.x, F + .045, p.z, {...dark, yaw: Math.atan2(d.x, d.z) + s.r(-.04, .04), fine: .2}); } for (const q of [-.16, .16]) s.tube(Array.from({length: 40}, (_, k) => { const p = c.getPointAt(k / 39), d = c.getTangentAt(k / 39); return [p.x + d.z * q, F + .09, p.z - d.x * q]; }), .02, {...steel, k: 6, seg: 90}); { const p = c.getPointAt(1); for (const q of [-.16, .16]) s.box(.06, .1, .05, p.x + q, F + .14, p.z - .3, {...iron, b: .012}); } }
  // the hopper into which the cart is tipped, and the tower of the bucket lift
  s.at(L.HOPPER.x, F, L.HOPPER.z, 0, () => { s.lathe([[.3, .0], [.33, .04], [.43, .2], [.45, .22], [.41, .22], [.3, .07], [0, .06]], 4, {...iron, fine: .17, from: Math.PI / 4}); for (let k = 0; k < 16; k++) s.ball(s.r(.035, .06), s.r(-.2, .2), .13 + s.r(0, .04), s.r(-.2, .2), {n: 6, t: 'stone', c: ['#5b4b40', '#8c6b4f', '#4d6b60'][k % 3], shine: .3}); });
  // the chute from the hopper to the foot of the lift, its tower, and the funnel that takes what the buckets drop into the furnace
  { const T = L.LIFT, H = L.HOPPER, z1 = T.z + .47; s.sheet(3, 8, (u, v) => [lerp(H.x + .1, T.x, v) + (u - .5) * .22, lerp(F + .2, F + .13, v) + .05 * (2 * u - 1) ** 2, lerp(H.z - .3, z1, v)], {to: () => [0, 1, 0], ...iron}); s.box(.34, .1, .5, T.x, F + .05, T.z, {...iron, b: .02});
    for (const q of [-.2, .2]) { s.beam([T.x + q, F, T.z], [T.x + q, T.top + .3, T.z], .05, .1, {...oak, fine: .22}); for (const y of [T.foot, T.top]) s.ring(.045, .018, T.x + q * 1.14, y, T.z, {...iron, axis: 'x', n: 14}); } for (let k = 0; k < 5; k++) { const y = F + .72 + k * .48; s.box(.4, .05, .04, T.x, y, T.z, oak); }
    s.at(T.x, T.top - .22, T.z - .67, 0, () => s.lathe([[.09, -.1], [.1, -.1], [.2, .08], [.18, .08]], 18, {...iron})); s.tube([[T.x, T.top - .3, T.z - .67], [T.x + .1, T.top - .42, T.z - .68], [T.x + .55, T.top - .55, T.z - .7], [T.x + 1.15, T.top - .7, T.z - .75]], .09, {...iron, k: 12}); }
  // the rail of the chain, held by rods
  { const c = chainCurve(), n = 150, pts = Array.from({length: n}, (_, k) => { const p = c.getPointAt(k / n); return [p.x, p.y + .43, p.z]; }); s.tube(pts, .016, {...brass, c: '#8d6d38', closed: 1, k: 5, seg: 130}); for (let k = 0; k < 26; k++) { const p = c.getPointAt((k + .5) / 26); if (p.z < -12 || p.z > -2.6 || p.y < 1) continue; const up = Math.min(HALL.top + .4, p.y + 2.6); s.bar([p.x, p.y + .45, p.z], [p.x, up, p.z], .012, {...iron, n: 5}); } }
  // what stands about: barrels, sacks, crates with straw, a stack of wood, ingots, a pump, brooms
  for (const [x, z, k] of [[4.36, -5.14, 1], [3.9, -4.82, .85], [-4.62, -7.1, 1], [-1.6, -11.3, 1]]) barrel(s, x, z, k);
  for (const [x, z, k] of [[-4.5, -7.65, 1.05], [-4.1, -7.35, .95], [4.2, -10.05, 1], [-2.7, -11.2, .9]]) sack(s, x, F, z, k, '#c8a566');
  for (const [x, z, a, y] of [[2.05, -6.75, .2, 0], [1.72, -7.05, -.3, 0], [1.9, -6.88, .5, .36]]) crate(s, x, F + y, z, a, .44, .34, () => y && [0, 1, 2].forEach(k => { s.ball(.06, -.12 + k * .11, .33, .02, {t: 'felt', c: '#dcbd78', n: 6}); }));
  s.at(-3.7, F, -11.0, .75, () => { for (let j = 0; j < 4; j++) for (let k = 0; k < 6 - j; k++) { s.bar([(k + j / 2) * .16 - .4, .08 + j * .14, -.25], [(k + j / 2) * .16 - .4, .08 + j * .14, .3], .078, {t: 'bark', c: '#6d4a2c', n: 11}); s.bar([(k + j / 2) * .16 - .4, .08 + j * .14, .295], [(k + j / 2) * .16 - .4, .08 + j * .14, .305], .07, {t: 'wood', c: '#d0a068', n: 11}); } });
  // ready to go out into the wood: lanterns in straw, near the window
  for (const [x, z, a, n] of [[-.5, -4.02, .3, 2], [.1, -3.92, -.15, 1]]) crate(s, x, F, z, a, .6, .26, () => { for (let k = 0; k < 16; k++) s.ball(.07, s.r(-.22, .22), .17 + s.r(0, .05), s.r(-.13, .13), {t: 'hair', c: '#cfa95c', n: 6, s: [1.3, .7, 1]}); for (let k = 0; k < 2 * n; k++) lantern(s, [-.15 + (k % 2) * .3, .37, n > 1 ? -.08 + Math.floor(k / 2) * .17 : 0], k + x * 9, .95, false); });
  s.at(1.75, F, -9.3, .3, () => { for (let j = 0; j < 3; j++) for (let k = 0; k < 3 - j; k++) s.box(.13, .07, .34, (k + j / 2) * .15, .035 + j * .072, 0, {...copper, b: .018}); });
  for (const [x, z, k] of [[-4.75, -4.35, 1], [-4.6, -4.55, .6], [4.6, -9.2, .9], [4.75, -9.0, .5], [-4.55, -10.2, .8]]) { s.lathe([[.045, 0], [.034, .16], [.03, .3]], 12, {t: 'felt', c: '#e4d6b8', smooth: 8}); s.shift(x, F + .03, z, k); s.lathe([[.0, .27], [.13, .27], [.16, .3], [.13, .39], [.06, .45], [0, .46]], 20, {t: 'felt', c: '#a8683a', smooth: 14}); s.shift(x, F + .03, z, k); }
}
function barrel(s, x, z, k = 1) { s.lathe([[.0, .0], [.2, 0], [.25, .16], [.265, .3], [.25, .44], [.2, .6], [.185, .6], [.185, .57], [0, .57]].map(([a, b]) => [a * k, b * k]), 26, {...timber, fine: .2, c: p => mix('#94663c', '#4a2f1c', Math.abs((Math.atan2(p.z, p.x) / TAU * 13 + 20) % 1 - .5) > .45 ? 1 : fbm(p.x * 9 + x, p.y * 3) * .7)}); s.shift(x, F, z); for (const y of [.08, .2, .42, .53]) s.ring((.2 + .063 * Math.sin(y / .6 * Math.PI)) * k * 1.01, .013, x, F + y * k, z, {...iron, axis: 'y', n: 28}); }
export const chainCurve = () => new THREE.CatmullRomCurve3(L.CHAIN.map(p => V(...p)), true, 'centripetal');
