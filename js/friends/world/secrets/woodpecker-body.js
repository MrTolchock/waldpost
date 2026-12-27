/* The green woodpecker as a bird: one skin over a small skeleton, laid over with real feathers. Small ones cover its body
   like tiles; every large feather of its wings and tail has a bone of its own, so that a wing opens and closes as a
   fan, just as a bird's does. Whoever moves it (woodpecker.js) says where its hips are, where each foot stands, where
   the head looks and how far the wings are open. Measures in metres of the living bird, drawn `SIZE` times as large. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, painted, shape, twig} from './common.js';
import {skin} from './creature.js';
import {fbm, rng} from '../noise.js';

export const SIZE = 2.1;
/** Where the hips are above the soles when it stands at ease, the length of its beak from the middle of the head, its legs. */
export const BIRD = {stand: .068, beak: .073, thigh: .04, shank: .036, tail: .112};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rad = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k;
/* its trunk, as the round shapes the skin runs over: [centre y, centre z, half width, half height, half length] */
const TRUNK = [[.002, .046, .0375, .0385, .052], [0, -.002, .034, .035, .056], [.004, -.05, .0225, .0215, .042]];
/** How far the trunk reaches from its axis at z, in the direction `phi` from straight up. */
function girth(z, phi) { let best = .008; const s = Math.sin(phi), c = Math.cos(phi); for (const [cy, cz, a, b, l] of TRUNK) { const k = 1 - ((z - cz) / l) ** 2; if (k <= 0) continue; const r = Math.sqrt(k) / Math.hypot(s / a, c / b) + cy * c; best = Math.max(best, r); } return best; }

const C = h => new THREE.Color(h), GREEN = C('#7c9c2f'), MOSS = C('#5d7a22'), PALE = C('#f1f1c6'), RUMP = C('#f0dc36'), RED = C('#d3231b'), BLACK = C('#1c1812'), DARK = C('#40402a'), BAR = C('#e4e2bd');
const EYE = [.0166, .0415, .141];

/** The bird's colours at rest, by place on the skin. */
function plumage(x, y, z, n) {
  const o = C(0), ax = Math.abs(x), q = fbm(x * 190 + 5, z * 190 + y * 160);
  if (z > .103) {
    const k = ease((z - .103) / .014);
    o.copy(PALE).lerp(GREEN, .35 * ease((y - .02) / .02) + .12); // cheek and throat
    const mask = Math.hypot((z - .1445) / .0165, (y - .0395) / .0088); if (mask < 1.12) o.lerp(BLACK, ease((1.12 - mask) / .2));
    const beard = Math.hypot((z - .137 + (y - .024) * .5) / .0135, (y - .0245) / .0056); if (beard < 1.15) o.lerp(beard < .62 ? RED : BLACK, ease((1.15 - beard) / .25));
    const crown = y - (.0472 - .06 * Math.max(0, .128 - z)); if (crown > 0 && z < .163) o.lerp(q > .62 ? C('#8c3a33') : RED, ease(crown / .0025));
    if (k < 1) o.lerp(body(x, y, z, n, q), 1 - k); return o;
  }
  return body(x, y, z, n, q);
}
function body(x, y, z, n, q) {
  const o = C(0).copy(GREEN).lerp(MOSS, Math.max(0, q - .4) * .9), under = ease((-n.y + .12) / .5);
  if (z > .08 && y > .03 && Math.abs(x) < .011) return o.copy(RED).lerp(MOSS, q > .6 ? .4 : 0);
  if (z < -.028) o.lerp(RUMP, ease((-z - .028) / .02) * (1 - under * .7));
  return o.lerp(PALE, under * .92);
}

/* The great spotted woodpecker: black and white, buff below, a red neck and red under its tail. */
const COAL = C('#17181c'), GLOSS = C('#2b2f3a'), CREAM = C('#f3ead6'), WHITE = C('#fbf8f0'), CRIMSON = C('#d8231f');
function spotted(x, y, z, n) {
  const o = C(0), ax = Math.abs(x), q = fbm(x * 190 + 5, z * 190 + y * 160), under = ease((-n.y + .1) / .4);
  if (z > .1) {
    o.copy(CREAM); // cheek, throat and brow
    const cap = y - (.0455 - .1 * Math.max(0, .124 - z)); if (cap > 0) o.lerp(q > .6 ? GLOSS : COAL, ease(cap / .002)); if (z > .158) o.lerp(C('#e9dcc0'), .5);
    const beard = Math.abs(y - (.0235 - (z - .13) * .22)) / .0042; if (ax > .008 && beard < 1.2 && z < .156) o.lerp(COAL, ease((1.2 - beard) / .3));   // the black stripe from the beak down the neck
    if (z < .122 && y > .034) o.lerp(CRIMSON, ease((.122 - z) / .003)); else if (z < .112) o.lerp(COAL, ease((.112 - z) / .004) * (1 - under)); return o;
  }
  if (z > .068) { o.copy(COAL).lerp(CREAM, under); const side = Math.hypot((z - .085) / .012, (y - .018) / .012); if (ax > .016 && side < 1) o.lerp(WHITE, ease((1 - side) / .3)); if (y > .036) o.lerp(CRIMSON, ease((z - .092) / .004)); const band = Math.hypot((z - .074) / .01, (y + .002) / .02); if (ax > .02 && band < 1) o.lerp(COAL, ease((1 - band) / .3)); return o; }
  o.copy(COAL).lerp(GLOSS, q * .7).lerp(CREAM, under); if (z < -.022 && under > 0) o.lerp(CRIMSON, ease((-z - .022) / .012) * under); return o;
}

/** One large feather, from its quill at the origin along -z, its upper side +y. bars: how many pale spots on its outer edge. */
function vane(long, wide, {bow = .06, point = .35, rows = 7, lean = 0, colour}) {
  const pos = [], idx = [], col = [], c = C(0);
  for (let i = 0; i <= rows; i++) { const t = i / rows, w = wide * Math.min(1, .3 + t * 4) * Math.sqrt(Math.max(.02, 1 - Math.max(0, (t - 1 + point) / point) ** 2.2)), y = long * bow * 4 * t * (1 - t) * (1 - .25 * t); for (const s of [-1, 0, 1]) { pos.push(s * w * (s === lean ? .62 : 1), y - Math.abs(s) * wide * .12 + (s ? 0 : wide * .03), -t * long); c.copy(colour(t, s)); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < rows; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
}

/* The wing as it lies in its own plane: angles of the arm's three parts from "straight out" towards "back", shut and open. */
const ARM = [[.045, 100, 24], [.054, -64, -20], [.041, 88, 12]], SHOULDER = [.027, .021, .069], TOP = 50 * rad;
const FEATHERS = [];   // [part of the arm, how far along it, angle shut, angle open, length, width]
for (let i = 0; i < 10; i++) FEATHERS.push([2, i / 9, 93 - i * .5, 82 - 7.2 * i, [.086, .09, .095, .101, .107, .112, .114, .11, .097, .066][i], .0118 - i * .0003]);
for (let j = 0; j < 9; j++) FEATHERS.push([1, 1 - j / 8.4, 92 + j * 1.1, 82 + j * 2.4, [.084, .083, .082, .081, .08, .078, .074, .066, .056][j], .0125]);

/** `pied`: the great spotted woodpecker instead of the green one. */
export function greenWoodpecker(pied = false) {
  const plumes = pied ? spotted : plumage;
  const R = rng(4021), bones = [], bone = (at, ...shapes) => { bones.push({at: at && V(...at), shapes}); return bones.length - 1; };
  const HIP = bone([0, 0, 0], {at: [0, 0, -.002], r: [.034, .035, .056]}, {at: [0, .004, -.05], r: [.0225, .0215, .042]});
  const CHEST = bone([0, .004, .045], {at: [0, .002, .046], r: [.0375, .0385, .052]});
  const N1 = bone([0, .016, .082], {from: [0, .014, .078], to: [0, .025, .104], r: [.0285, .0235]}), N2 = bone([0, .026, .104], {from: [0, .025, .104], to: [0, .034, .124], r: [.0232, .0195]});
  const HEAD = bone([0, .036, .126], {at: [0, .0375, .136], r: [.0182, .0178, .0235]}, {from: [0, .037, .145], to: [0, .0365, .162], r: [.0125, .0062]});
  const legs = [-1, 1].map(s => { const x = s * .0185, y = -.016, z = -.002; return {s, from: V(x, y, z), thigh: bone([x, y, z], {from: [x, y, z], to: [x, y - BIRD.thigh * .93, z], r: [.0175, .0066]}), shank: bone(null), foot: bone(null)}; });
  const JAW = bone(null), TONGUE = bone(null), soft = bones.map((b, i) => i).filter(i => bones[i].shapes.length), at = i => bones[i].at;
  const wings = [-1, 1].map(s => ({s, arm: [0, 1, 2].map(() => bone(null)), quills: FEATHERS.map(() => bone(null))})), tail = Array.from({length: 10}, () => bone(null));

  const pos = [], nor = [], col = [], I = [], W = [], v = V(), a = V(), b = V(), c = V();
  const off = s => { if (s.at) { a.set(...s.at); const k = c.copy(v).sub(a).divide(b.set(...s.r)).length(); return Math.max(0, (k - 1) * Math.min(...s.r)); } a.set(...s.from); b.set(...s.to).sub(a); const t = Math.max(0, Math.min(1, c.copy(v).sub(a).dot(b) / b.lengthSq())); return Math.max(0, c.copy(a).addScaledVector(b, t).distanceTo(v) - s.r[0] - (s.r[1] - s.r[0]) * t); };
  /** Which bones a point of the skin follows. */
  const follow = p => { v.copy(p); const l = soft.map(k => [k, 1 / (Math.min(...bones[k].shapes.map(off)) ** 2 + 1.6e-5) ** 2]).sort((p, q) => q[1] - p[1]).slice(0, 4), sum = l.reduce((s, q) => s + q[1], 0); return l.map(([k, w]) => [k, w / sum]); };
  const put = (g0, w) => { const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, N = g.attributes.normal, K = g.attributes.color; for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(K.getX(i), K.getY(i), K.getZ(i)); const l = typeof w === 'number' ? [[w, 1]] : w(i, g); for (let j = 0; j < 4; j++) { I.push(l[j]?.[0] || 0); W.push(l[j]?.[1] || 0); } } };

  // the skin
  const s0 = skin(soft.flatMap(i => bones[i].shapes), {melt: .012, cell: .0033, colour: plumes}), SP = s0.attributes.position, SN = s0.attributes.normal, own = []; for (let i = 0; i < SP.count; i++) own.push(follow(v.fromBufferAttribute(SP, i).clone()));
  const order = s0.index.array; put(s0, i => own[order[i]]);
  // small feathers over it, laid from the tail forwards like tiles
  const taken = new Map(), cell = .012, key = p => [p.x, p.y, p.z].map(q => Math.floor(q / cell)), free = (p, d) => { const [i, j, k] = key(p); for (let x = i - 1; x <= i + 1; x++) for (let y = j - 1; y <= j + 1; y++) for (let z = k - 1; z <= k + 1; z++) for (const q of taken.get(x + ',' + y + ',' + z) || []) if (q.distanceTo(p) < d) return false; return true; };
  const ids = Array.from({length: SP.count}, (_, i) => i).sort((p, q) => SP.getZ(p) - SP.getZ(q) + (R() - .5) * .004);
  for (const i of ids) {
    const p = V().fromBufferAttribute(SP, i), n = V().fromBufferAttribute(SN, i), leg = p.y < -.041 && Math.abs(p.x) > .008, head = p.z > .118; if (p.z > .15 || leg && p.y < -.048 || head && Math.hypot(Math.abs(p.x) - EYE[0], p.y - EYE[1], p.z - EYE[2]) < .0085) continue;
    const size = head ? .0042 : p.z > .09 ? .0062 : .0088; if (!free(p, size * .72)) continue; const kk = key(p).join(','); if (!taken.has(kk)) taken.set(kk, []); taken.get(kk).push(p);
    const lie = leg ? V(0, -1, -.35) : V(p.x * 2.2, 0, -1); lie.addScaledVector(n, -lie.dot(n)).normalize(); lie.addScaledVector(n, head ? .06 : .1).normalize(); const side = V().crossVectors(lie, n).normalize(), long = size * (1.75 + R() * .3), wide = size * .62, own0 = own[i], base = plumes(p.x, p.y, p.z, n), tone = .92 + R() * .16;
    const g = new THREE.BufferGeometry(), P = [], N = [], K = [], rows = [[0, .55, .8], [.5, 1, .95], [.85, .72, 1.08]], pt = (t, x, k) => { const q = V().copy(p).addScaledVector(n, .0009 - Math.abs(x) * .0009 + t * .0004).addScaledVector(lie, t * long).addScaledVector(side, x * wide), m = V().copy(n).addScaledVector(side, x * .4).addScaledVector(lie, t * .3).normalize(); P.push(q.x, q.y, q.z); N.push(m.x, m.y, m.z); K.push(base.r * k * tone, base.g * k * tone, base.b * k * tone); };
    const quad = (r, q, x0, x1) => { pt(r[0], r[1] * x0, r[2]); pt(r[0], r[1] * x1, r[2]); pt(q[0], q[1] * x0, q[2]); pt(r[0], r[1] * x1, r[2]); pt(q[0], q[1] * x1, q[2]); pt(q[0], q[1] * x0, q[2]); };
    for (let r = 0; r < 2; r++) { quad(rows[r], rows[r + 1], -1, 0); quad(rows[r], rows[r + 1], 0, 1); } const e = rows[2]; pt(e[0], -e[1], e[2]); pt(e[0], 0, e[2]); pt(1, 0, 1.12); pt(e[0], 0, e[2]); pt(e[0], e[1], e[2]); pt(1, 0, 1.12);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); put(g, () => own0);
  }
  // the head's firm parts: beak, eyes; tongue
  const ball = (r, x, y, z, n = 14) => new THREE.SphereGeometry(r, n, Math.round(n * .7)).translate(x, y, z), horn = (x, y, z) => C('#8b8778').lerp(C('#3b3933'), ease((z - .165) / .03)), pieces = [[twig([[0, .0392, .152], [0, .0388, .172], [0, .0366, .199]], .0062, .0011, 9), horn]];
  for (const s of [-1, 1]) pieces.push([ball(.0052, s * (EYE[0] - .0013), EYE[1], EYE[2], 18), pied ? '#7c2a1c' : '#f4eedb'], [ball(.0029, s * (EYE[0] + .0016), EYE[1], EYE[2] + .0004), '#0b0907'], [ball(.0008, s * (EYE[0] + .0041), EYE[1] + .0013, EYE[2] + .0013, 8), '#ffffff'], [ball(.0008, s * .0036, .0415, .1605, 6), '#2a2721']);
  const face = shape(pieces); put(face, HEAD); put(shape([[twig([[0, 0, -.004], [0, -.0002, .018], [0, .0009, .0425]], .0052, .001, 8), (x, y, z) => horn(0, 0, z + .157).lerp(C('#c9bf8c'), ease((.022 - z) / .02) * .6)]]), JAW);
  put(shape([[twig([[0, 0, 0], [0, 0, .5], [0, 0, .93]], .0011, .0008, 6), '#d9a59b'], [new THREE.SphereGeometry(.0012, 8, 6).scale(1, 1, 30).translate(0, 0, .96), '#efcfc4']]), TONGUE);
  // legs: scaled shanks, two toes forward and two back
  const scale = (x, y, z) => C('#8d8f74').lerp(C('#6a6c55'), .5 + .5 * Math.sin((y + z) * 1900)), claw = (x, z, l, up = 0) => { const d = Math.hypot(x, z), ux = x / d, uz = z / d, p = q => [ux * q * l, .0026 + up * q, uz * q * l]; return [[twig([[0, .004, 0], p(.35), p(.7), p(1)], .0025, .0017, 6), scale], [twig([p(.97), [p(1.2)[0], .0032, p(1.2)[2]], [p(1.38)[0], .0002, p(1.38)[2]]], .0016, .0003, 5), '#33312a']]; };
  for (const l of legs) { put(shape([[twig([[0, .003, 0], [0, -.018, 0], [0, -BIRD.shank, 0]], .0034, .0027, 7), scale]]), l.shank); put(shape([[ball(.0036, 0, .0038, 0, 8), scale], ...claw(l.s * .35, 1, .0205), ...claw(-l.s * .28, 1, .0165), ...claw(l.s * .55, -1, .0185), ...claw(-l.s * .35, -1, .0105)]), l.foot); }
  // wings: the flight feathers with the row of coverts over their quills, and the small coverts along the arm
  for (const w of wings) {
    FEATHERS.forEach(([part, along,,, long, wide], i) => { const prim = part === 2, tert = i > 16, spots = Math.round(long / .0125), outer = w.s;
      put(vane(long, wide, {rows: prim ? 14 : 8, point: prim ? .42 : .3, bow: .05, lean: prim ? outer : 0, colour: (t, s) => { if (pied) { const bar = Math.round(t * (prim ? 11 : 8)) % 2 === 0 && t > .14 && t < .93; return s && bar ? WHITE.clone() : s ? COAL.clone() : GLOSS.clone(); } const spot = Math.round(t * 14) % 2 === 0 && t > .12 && t < .95; if (prim) return s === outer ? (spot ? BAR : DARK) : s ? (spot && t < .75 ? C('#8f8e6c') : DARK) : C('#2f2e20'); return C(0).copy(GREEN).lerp(MOSS, s ? (tert || s === outer ? .1 : .5) : .7); }}), w.quills[i]);
      const cover = vane(long * (prim ? .42 : .5), wide * 1.04, {rows: 5, bow: .05, colour: (t, s) => pied ? C(0).copy(i > 12 ? WHITE : COAL).lerp(GLOSS, i > 12 ? 0 : .5 * t) : C(0).copy(GREEN).lerp(MOSS, s ? .25 - t * .3 : .55)}); cover.translate(0, .0011, .004); put(cover, w.quills[i]); });
    w.small = []; for (const [part, n] of [[0, 5], [1, 7], [2, 4]]) for (let r = 0; r < 3; r++) for (let k = 0; k < n; k++) { const l = .021 - r * .002; const f = vane(l, .0082, {rows: 4, bow: .08, colour: (t, s) => pied ? C(0).copy(part === 0 || part === 1 && k < 2 ? WHITE : COAL).lerp(GLOSS, part ? .3 * (1 - t) : 0) : C(0).copy(GREEN).lerp(MOSS, (s ? 0 : .35) + .3 * (1 - t)).multiplyScalar(1 + .06 * r)}); // in the part's own frame: x along the arm, -z back
      f.rotateY((R() - .5) * .16).translate(w.s * ARM[part][0] * ((k + .5 + (r % 2) * .4) / n), .0024 + r * .0011, .009 - r * -.0005 + (r - 1) * .0075); put(f, w.arm[part]); }
  }
  tail.forEach((k, i) => { const e = Math.abs(i - 4.5) - .5, long = BIRD.tail * [1, .97, .9, .8, .62][e]; put(vane(long, .0092 - e * .0006, {rows: 12, point: .55, bow: -.03, colour: (t, s) => { const bar = Math.round(t * 12) % 2; if (pied) return C(0).copy(e < 2 || bar ? COAL : WHITE); return C(0).copy(e < 1 ? DARK : MOSS).lerp(bar ? BAR : MOSS, s && bar ? .32 : .25).lerp(BLACK, .25 + .3 * t); }}), k); });

  const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g0.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g0.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g0.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4)); g0.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4));
  const g = new THREE.Group(), frame = bones.map(() => { const o = new THREE.Bone(); o.matrixAutoUpdate = false; g.add(o); return o; }), mesh = new THREE.SkinnedMesh(g0, painted()); mesh.name = pied ? 'great spotted woodpecker' : 'woodpecker'; mesh.frustumCulled = false; mesh.receiveShadow = true;
  mesh.bind(new THREE.Skeleton(frame, bones.map(b => b.at ? new THREE.Matrix4().makeTranslation(-b.at.x, -b.at.y, -b.at.z) : new THREE.Matrix4())), new THREE.Matrix4()); g.add(mesh);

  const X = V(), Y = V(), Z = V(), scaled = V(SIZE, SIZE, SIZE), hip = new THREE.Matrix4(), chest = new THREE.Matrix4(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), hq = new THREE.Quaternion();
  /** A bone at `at`, its z along `z`, its back towards `up`. */
  const lay = (i, at, z, up, k = SIZE, kz = k) => { Z.copy(z).normalize(); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X); frame[i].matrix.makeBasis(X.multiplyScalar(k), Y.multiplyScalar(k), Z.multiplyScalar(kz)).setPosition(at); };
  const point = (m, x, y, z) => V(x, y, z).applyMatrix4(m), dir = (m, x, y, z) => V(x, y, z).transformDirection(m);
  return {
    g, mesh, legs,
    /** Where the middle of the head is when the neck is at ease; up: how far it is stretched (0…1). */
    rest(at, q, bend, up = 0) { hip.compose(at, q, scaled); chest.copy(hip).multiply(M.makeRotationX(-bend).setPosition(0, 0, .02)).multiply(M.makeTranslation(0, .004, .025)); const z = dir(chest, 0, 0, 1); return point(chest, 0, .012, .034).addScaledVector(z, (.031 - .007 * up) * SIZE).addScaledVector(dir(chest, 0, 1, 0), .008 * SIZE).add(V(z.x, 0, z.z).multiplyScalar(.010 * SIZE)).add(V(0, (.024 + .017 * up) * SIZE, 0)); },
    /** at, q: hips; bend: chest against hips (rad, up); head: {at, z, up}: where the middle of its head is and where it looks; feet: 2 × {at, up, ahead};
        wings: 2 × {open 0…1, flap: rad up, hand: rad more at the tip, twist}; tail: {pitch, spread 0…1, yaw}; beak: how far open (rad); tongue: m. */
    pose({at: H, q, bend = 0, head, feet, wings: F, tail: T, beak = 0, tongue = 0}) {
      hip.compose(H, q, scaled); frame[HIP].matrix.copy(hip); chest.copy(hip).multiply(M.makeRotationX(-bend).setPosition(0, 0, .02)).multiply(M.makeTranslation(0, .004, .025)); frame[CHEST].matrix.copy(chest);
      // neck: a soft bow from the breast to the head
      const c0 = point(chest, 0, .012, .034), z0 = dir(chest, 0, .25, 1), z1 = head.z.clone().normalize(), up1 = head.up, h = head.at.clone(); const far = c0.distanceTo(h), bow = Math.min(.035 * SIZE, far * .45), p1 = c0.clone().addScaledVector(z0, bow), p2 = h.clone().addScaledVector(z1, -bow * .5), on = t => { const u = 1 - t; return V().addScaledVector(c0, u * u * u).addScaledVector(p1, 3 * u * u * t).addScaledVector(p2, 3 * u * t * t).addScaledVector(h, t * t * t); }, up0 = dir(chest, 0, 1, 0);
      [[N1, 0], [N2, .5]].forEach(([i, t]) => { const p = on(t), z = on(t + .3).sub(on(Math.max(0, t - .1))); lay(i, p, z, up0.clone().lerp(up1, .25 + t), SIZE * 1.13); }); lay(HEAD, h, z1, up1); const hm = frame[HEAD].matrix;
      hq.setFromRotationMatrix(M.extractRotation(hm)); lay(JAW, point(hm, 0, -.0015, .031), V(0, -Math.sin(beak), Math.cos(beak)).applyQuaternion(hq), dir(hm, 0, 1, 0)); lay(TONGUE, point(hm, 0, -.0006, tongue > .001 ? .06 : .03), V(0, -beak * .4, 1).applyQuaternion(hq), dir(hm, 0, 1, 0), SIZE, Math.max(.004, tongue));
      // legs: knee hidden in the feathers, the heel bends back
      legs.forEach((l, i) => { const f = feet[i], from = point(hip, l.from.x, l.from.y, l.from.z), heel = f.at.clone().addScaledVector(f.up, .004 * SIZE), way = heel.clone().sub(from), A = BIRD.thigh * SIZE, B = BIRD.shank * SIZE, far = Math.max(A - B + .004, Math.min(way.length(), (A + B) * .998)), d = way.normalize(), pole = dir(hip, l.s * .12, 0, -1); pole.addScaledVector(d, -pole.dot(d)).normalize(); const k = (A * A - B * B + far * far) / (2 * far), r = Math.sqrt(Math.max(0, A * A - k * k)), joint = from.clone().addScaledVector(d, k).addScaledVector(pole, r), end = from.clone().addScaledVector(d, far);
        const hang = (n, p, e) => { const y = p.clone().sub(e).normalize(), z = pole.clone().negate(); z.addScaledVector(y, -z.dot(y)).normalize(); lay(n, p, z, y); }; hang(l.thigh, from, joint); hang(l.shank, joint, end); lay(l.foot, end.clone().addScaledVector(f.up, -.004 * SIZE), f.ahead, f.up); f.slack = end.distanceTo(heel); });
      // wings, in the space of the breast
      wings.forEach((w, n) => { const f = F[n], o = f.open, s = w.s, shut = 1 - ease(o / .45), S = V(s * SHOULDER[0], SHOULDER[1], SHOULDER[2]), beta = [f.flap, f.flap, f.flap + (f.hand || 0)], tw = f.twist || 0;
        const out = (ang, b, t = V()) => t.set(s * Math.cos(ang) * Math.cos(b), Math.cos(ang) * Math.sin(b) - Math.sin(ang) * Math.sin(tw), -Math.sin(ang) * Math.cos(tw)), norm = b => V(-s * Math.sin(b), Math.cos(b), -Math.sin(tw)).normalize();
        // shut: it lies round the body; [u, v] of its plane become an angle round the trunk and a way back along it
        const wrap = (u, v, lift) => { const z = SHOULDER[2] - v, phi = TOP + u / .036, r = girth(z, phi) + lift; return V(s * Math.sin(phi) * r, Math.cos(phi) * r, z); }, round = (u) => { const phi = TOP + u / .036; return V(s * Math.sin(phi), Math.cos(phi), 0); };
        const ang = ARM.map(([, a, b]) => mix(a, b, o) * rad), flat = [[0, 0]], open = [S.clone()]; ARM.forEach(([l], k) => { const [u, v] = flat[k]; flat.push([u + Math.cos(ang[k]) * l, v + Math.sin(ang[k]) * l]); open.push(open[k].clone().addScaledVector(out(ang[k], beta[k]), l)); });
        // both pictures of the wing are told in the space of the hips' trunk; the breast carries them
        const place = (i, p, z, up) => lay(i, p.clone().add(V(0, -.004, -.045)).applyMatrix4(chest), z.clone().transformDirection(chest), up.clone().transformDirection(chest));
        w.arm.forEach((i, k) => { const p = open[k].clone().lerp(wrap(...flat[k], -.0035), shut), e = open[k + 1].clone().lerp(wrap(...flat[k + 1], -.0035), shut), x = e.sub(p).multiplyScalar(s).normalize(), up = norm(beta[k]).lerp(round(flat[k][0]), shut); const z = V().crossVectors(x, up).normalize(); place(i, p, z, up); });
        FEATHERS.forEach(([k, t, a0, a1, long], i) => { const a = mix(a0, a1, ease(o)) * rad, u = mix(flat[k][0], flat[k + 1][0], t), v = mix(flat[k][1], flat[k + 1][1], t), lay2 = (i < 10 ? 9 - i : i) * .00042, b = mix(beta[Math.max(0, k - 1)], beta[k], Math.min(1, t + (k === 2 ? .4 : 0))), p = open[k].clone().lerp(open[k + 1], t).addScaledVector(norm(b), lay2), d = out(a, b), q = wrap(u, v, -.001 + lay2), e = wrap(u + Math.cos(a) * long, v + Math.sin(a) * long, .0035 + lay2), up = norm(b).lerp(round(u), shut); p.lerp(q, shut); d.lerp(e.sub(q).normalize(), shut).normalize(); place(w.quills[i], p, d.negate(), up); }); });
      const root = M.copy(hip).multiply(new THREE.Matrix4().compose(V(0, .007, -.076), Q.setFromEuler(new THREE.Euler(T.pitch, T.yaw || 0, 0, 'YXZ')), V(1, 1, 1))).clone();
      tail.forEach((i, k) => { const x = (k - 4.5) / 4.5, a = x * mix(.13, .62, T.spread); lay(i, point(root, x * .0065, -Math.abs(x) * .003 + (.5 - Math.abs(x)) * .002, 0), dir(root, -Math.sin(a), 0, Math.cos(a)), dir(root, x * .35, 1, 0)); });
      for (const o of frame) o.matrixWorldNeedsUpdate = true;
    },
  };
}
