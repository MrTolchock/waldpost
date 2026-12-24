/* The two old trees somebody lives in: the Eule's hollow tree and the oak above Dachs' sett. A thick trunk with
   buttresses that run out into roots, furrowed bark (craft.js), moss where the rain runs down, the stub of a lost
   branch and a few bracket fungi. In the Eule's tree there is a knot-hole, as an old wound leaves it: the bark has
   grown round it in a thick lip, and behind it the trunk is really hollow. A rope ladder hangs out of it: this is
   where Fuchs climbs in (visits.js). Its crown is that of the other trees (big/tiles.js). */
import {THREE} from '../../../scene/materials.js';
import {TAU, fbm, lerp, clamp, sstep, rng} from '../noise.js';
import {craft, BARK, STICK, WOOD, MOSS} from './craft.js';

const OUT = [[-.4, 1.75], [0, 1.62], [.2, 1.34], [.55, 1.14], [1.2, 1.03], [2.4, .97], [3.8, .93], [5.2, .87], [6.4, .8], [8.2, .7]];
const HOLE = {x: .1, y: 3, w: .4, h: .56};   // the knot-hole in the south side: metres from the trunk's middle and from the ground, half-width, half-height

/** Steps that build the tree into `group`. `y0`: the ground at its foot. */
export function* oldTree(tree, y0, look, ground, group, seed = 1) {
  const R = rng(seed * 97 + 5), r = tree.r, hollow = tree.kind === 'hollow', W = craft(), tone = new THREE.Color(), C = h => new THREE.Color(h), bark = C('#96694a'), pale = C('#c9b79c'), moist = C('#64483a');
  const rad = y => { for (let k = 0; k < OUT.length - 1; k++) if (y <= OUT[k + 1][0]) return r * lerp(OUT[k][1], OUT[k + 1][1], sstep(OUT[k][0], OUT[k + 1][0], y) * .5 + .5 * (y - OUT[k][0]) / (OUT[k + 1][0] - OUT[k][0])); return r * .7; };
  // the roots: which way, how thick; none straight in front of the ladder
  const roots = []; for (let k = 0, n = 7; k < n; k++) { let a = k / n * TAU + R() * .45; if (hollow && Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < .42) a += a < Math.PI / 2 ? -.4 : .4; roots.push([a, .75 + R() * .5]); }
  const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const hole = (a, y) => hollow ? Math.hypot((Math.cos(a) * r - HOLE.x) / HOLE.w, (y - HOLE.y) / HOLE.h * (y < HOLE.y ? 1.06 : 1)) : 9, south = a => Math.sin(a) > 0;
  /** How far out the bark stands, `a` round the trunk and `y` above the ground. */
  const skin = (a, y) => { let q = rad(y) * (1 + .035 * Math.sin(a * 5 + seed + y * .3) + .03 * Math.sin(a * 9 + y * .5 + 2) + (fbm(Math.cos(a) * 2 + 7, Math.sin(a) * 2 + y * .7) - .5) * .12);
    for (const [b, k] of roots) { const d = turn(a, b); q += r * .52 * k * Math.exp(-d * d / .055) * Math.pow(sstep(1.9, -.1, y), 1.8); }
    if (south(a)) { const e = hole(a, y); q += .15 * Math.exp(-(((e - 1.24) / .26) ** 2)) * (1 + .3 * Math.sin(Math.atan2(y - HOLE.y, Math.cos(a) * r) * 5)); if (e < 1) q -= .62 * sstep(1, .45, e); }
    return q; };
  yield;
  { // the trunk: a fine net where something is to be seen, a wide one higher up
    const rows = [], cols = []; for (let y = -.35; y < 8; y += hollow && y > 2.1 && y < 3.95 ? .055 : y < 2.1 ? .13 : .4) rows.push(y); rows.push(8.1);
    for (let a = 0; a < TAU - 1e-4; ) { cols.push(a); const d = Math.abs(turn(a + .03, Math.PI / 2)); a += hollow && d < .55 ? .042 : .105; } const back = -Math.PI / 2, A = cols.map(a => a + back); A.push(TAU + back);
    const pos = [], uv = [], idx = [], w = A.length, around = Math.round(TAU * r * .62) / .62; if (hollow) A.sort((a, b) => a - b);
    for (const y of rows) for (const a of A) { const q = skin(a, y); pos.push(tree.x + Math.cos(a) * q, y0 + y, tree.z + Math.sin(a) * q); uv.push((a - back) / TAU * around, y); }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + w; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const n = g.attributes.normal; for (let j = 0; j < rows.length; j++) { const a = j * w, b = a + w - 1; for (const f of ['X', 'Y', 'Z']) { const m = n['get' + f](a) + n['get' + f](b); n['set' + f](a, m); n['set' + f](b, m); } }   // no seam at the back
    const e = (x, y, z) => z > tree.z ? hole(Math.atan2(z - tree.z, x - tree.x), y - y0) : 9;
    yield; W.skin(g, BARK, (x, y, z) => { const q = e(x, y, z), v = fbm(x * 1.1 + 3, z * 1.1 + y * .5); tone.copy(bark).multiplyScalar(.8 + .4 * v).lerp(moist, .5 * sstep(1.3, .1, y - y0)); if (q < 1.7) tone.lerp(pale, .5 * sstep(1.7, 1.2, q)); if (q < 1.05) tone.lerp(C('#1a110b'), sstep(1.02, .84, q)); return tone; },
      {axis: new THREE.Vector3(0, 1, 0), ao: (x, y, z) => { const q = e(x, y, z); return (.45 + .55 * sstep(-.1, .55, y - y0)) * (q < 1.05 ? .04 + .96 * sstep(.62, 1.05, q) : 1); },
        moss: (x, y, z) => { const h = y - y0, north = clamp((tree.z - z) / r, -1, 1), v = fbm(x * 1.4, z * 1.4 + y * .8), q = e(x, y, z); return clamp((sstep(1.8, .1, h) * .75 + .3 * Math.max(0, north)) * sstep(.32, .62, v) * 1.5 + (hollow && q > .95 && q < 1.6 && h < HOLE.y - .3 ? .75 : 0), 0, 1); }}); }
  yield;
  for (const [a, k] of roots) { // the roots run out over the ground and sink in
    const l = r * (1.5 + k * 1.3), bend = (R() - .5) * .7, pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6, d = r * 1.35 + u * l, b = a + bend * u * u * .8, x = tree.x + Math.cos(b) * d, z = tree.z + Math.sin(b) * d; pts.push([x, ground(x, z) + r * .2 * k * (1 - u) ** 1.3 - .1 * u - .02, z]); }
    const mossy = R() < .6 ? .62 : .25; W.limb(pts, r * .3 * k, r * .05, BARK, C('#85604a'), {sides: 11, seg: 13, rough: .1, seed: a * 9, moss: mossy, ao: (x, y, z) => .5 + .5 * sstep(-.02, .16, y - ground(x, z))});
    if (k > .9) { const p = pts[3], b = a + (R() < .5 ? -.75 : .75), q = [1, 2].map(i => { const x = p[0] + Math.cos(b) * i * r * .5, z = p[2] + Math.sin(b) * i * r * .5; return [x, ground(x, z) + (i > 1 ? -.05 : .02), z]; }); W.limb([p, ...q], r * .15, r * .04, BARK, C('#85604a'), {sides: 7, seed: a}); } }
  yield;
  { // the stub of a branch the wind has taken, and bracket fungi below it
    const a = hollow ? .35 : 2.6, y = hollow ? 4.15 : 2.3, q = skin(a, y) * .82, x = tree.x + Math.cos(a) * q, z = tree.z + Math.sin(a) * q, dx = Math.cos(a), dz = Math.sin(a); W.limb([[x, y0 + y - .1, z], [x + dx * .32, y0 + y + .02, z + dz * .32], [x + dx * .62, y0 + y + .2, z + dz * .62]], r * .2, r * .12, BARK, bark, {sides: 11, seg: 5, rough: .13, ends: [null, 'gnawed'], pale: C('#a89274')});
    for (let k = 0; k < 4; k++) { const b = (hollow ? 2.5 : 1.9) + (R() - .5) * .22, h = .95 + k * .21 + R() * .06, s = .2 - k * .025 + R() * .03, o = skin(b, h) - .02, g = new THREE.SphereGeometry(1, 20, 9).scale(s, s * .42, s * .9), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * .35); g.computeVertexNormals();
      W.skin(g.translate(tree.x + Math.cos(b) * o, y0 + h, tree.z + Math.sin(b) * o), WOOD, (x, y, z) => { const d = Math.hypot(x - tree.x - Math.cos(b) * (o - s * .7), z - tree.z - Math.sin(b) * (o - s * .7)) / s; return tone.set(d > 1.45 ? '#c9b08a' : Math.sin(d * 13) > .2 ? '#6d4f3a' : '#8a6749'); }, {ao: (x, y) => y < y0 + h - .005 ? .5 : 1, uvScale: [.2, .1]}); } }
  if (tree.branch) { const [dx, dy, k] = tree.branch, at = (a, b, c) => [tree.x + a, y0 + b, tree.z + c]; W.limb([at(dx * .25, dy - .22, .02), at(dx * .5, dy, .1), at(dx * .78, dy + .035, .19), at(dx, dy + .08, .25)], k * .27, k * .15, BARK, bark, {sides: 11, seg: 9, rough: .09, moss: .45, ends: [null, 'gnawed'], pale: C('#a89274'), seed: 4});
    const s = Math.sign(dx); W.limb([at(dx * .72, dy, .17), at(dx * .82, dy - .1, .34), at(dx * .95, dy - .12, .5)], .035, .009, STICK, bark, {sides: 6, seed: 5}); W.limb([at(dx * .55, dy + .04, .1), at(dx * .6 + s * .08, dy + .2, -.02), at(dx * .66 + s * .2, dy + .42, -.06)], .03, .007, STICK, bark, {sides: 6, seed: 6}); }
  if (hollow) { // the rope ladder, tied to a peg inside; rungs of hazel sticks
    const foot = .3, top = HOLE.y - HOLE.h + .1, z = h => tree.z + skin(Math.PI / 2, h) + .07 + .22 * clamp(1 - (h - foot) / 1.3, 0, 1) ** 2, px = s => tree.x + HOLE.x + s * .23, rope = C('#b7a27c');
    for (const s of [-1, 1]) W.limb([...Array.from({length: 9}, (_, k) => { const h = lerp(foot - .12, top, k / 8); return [px(s) + Math.sin(k * 1.7 + s) * .012, y0 + h, z(h)]; }), [px(s * .8), y0 + top + .12, z(top) - .1], [px(s * .5), y0 + top + .1, z(top) - .4]], .02, .02, STICK, rope, {sides: 7, seg: 34, rough: .16});
    for (let k = 0; k < 7; k++) { const h = lerp(foot, top - .14, k / 6), t = (R() - .5) * .04; W.limb([[px(-1) - .1, y0 + h - t, z(h) + .02], [px(0), y0 + h + .012, z(h) + .025], [px(1) + .1, y0 + h + t, z(h) + .02]], .034, .03, STICK, C(['#94755a', '#a58a6c', '#86684f'][k % 3]), {sides: 8, ends: ['cut', 'cut'], seed: k});
      for (const s of [-1, 1]) W.skin(new THREE.TorusGeometry(.036, .014, 6, 12).rotateY(Math.PI / 2).translate(px(s), y0 + h + s * t, z(h) + .02), STICK, rope, {}); }
    for (let k = 0; k < 9; k++) { const u = (k / 8 - .5) * 1.5, x = HOLE.x + u * HOLE.w * 1.1, a = Math.atan2(Math.sqrt(Math.max(.01, r * r - x * x)), x), h = HOLE.y - HOLE.h * 1.12 * Math.sqrt(Math.max(0, 1 - u * u * .55)), q = skin(a, h) - .02; W.skin(new THREE.SphereGeometry(1, 10, 7).scale(.075 + R() * .05, .04 + R() * .025, .07).translate(tree.x + Math.cos(a) * q, y0 + h + .02, tree.z + Math.sin(a) * q), MOSS, C('#71823f'), {}); } }
  yield; const m = W.mesh(look, 'old tree', {near: true}); group.add(m); return m;
}
