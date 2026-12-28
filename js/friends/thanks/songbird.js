/* Small birds of the forest: Feldsperling, Buchfink, Rotkehlchen. Built like the green woodpecker (secrets/woodpecker-body.js): one
   skin over a small skeleton, small feathers over it like tiles, and a bone for every large feather of wings and tail. Measures in
   metres of the living bird, drawn SIZE times as large. */
import {THREE} from '../../scene/materials.js';
import {TAU, ease, painted, shape, twig} from '../world/secrets/common.js';
import {skin} from '../world/secrets/creature.js';
import {fbm, rng} from '../world/noise.js';

export const SIZE = 2.2;
/** Height of the hips when it stands, from the middle of the head to the tip of the beak, its legs. */
export const BIRD = {stand: .0385, beak: .031, thigh: .019, shank: .0235, apart: .0085};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h), rad = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => ease((x - a) / (b - a));
const TRUNK = [[.0015, .0185, .0262, .0268, .0285], [0, -.004, .0242, .0246, .030], [.003, -.031, .0135, .013, .0225]], ROUND = .0262;
function girth(z, phi) { let best = .005; const s = Math.sin(phi), c = Math.cos(phi); for (const [cy, cz, a, b, l] of TRUNK) { const k = 1 - ((z - cz) / l) ** 2; if (k <= 0) continue; best = Math.max(best, Math.sqrt(k) / Math.hypot(s / a, c / b) + cy * c); } return best; }
const EYE = [.0148, .0288, .0652], HEADZ = .059;

/* ---------- what they wear: colour by place on the skin; the wing's feathers by kind of feather ---------- */
const WHITE = C('#f6f1e4');
export const LOOKS = {
  robin: {
    beak: ['#4a3f36', .0032, .0165], legs: '#9b6a4a', tail: [.053, () => C('#6e5b41')], eye: .0045,
    skin(x, y, z, n, q) { const brown = C('#7a6848').lerp(C('#5f5138'), q * .8), orange = C('#e0691f').lerp(C('#c9520f'), q * .6), o = C(0), under = sm(.55, -.35, n.y);
      const face = z > .046 ? sm(-.0035, .0035, (z - .0605) - (y - .029) * 1.05) : sm(.35, -.15, n.y - (z - .02) * 14), low = sm(.009, .019, z + y * .35), red = face * low; o.copy(brown).lerp(WHITE, under * (1 - low) * .95); const rim = Math.max(0, 1 - Math.abs(face - .42) / .34) * sm(.008, .02, z); o.lerp(C('#93a2ab'), rim * .85); o.lerp(C('#c9a878'), under * sm(.02, 0, z) * sm(.25, -.1, n.y) * (1 - sm(-.3, -.8, n.y)) * .5); return o.lerp(orange, sm(.35, .75, red)); },
    wing(kind, t, s, i) { const a = C('#665539'), b = C('#8a7850'); return kind === 'small' ? a.lerp(b, .35 + .3 * t) : kind === 'cover' ? a.lerp(t > .86 ? C('#c9a56a') : b, t > .86 ? .7 : .3) : a.lerp(s ? b : C('#4b3e2a'), s ? .35 : .5); },
  },
  sparrow: {
    beak: ['#2b2825', .0052, .0125], legs: '#c99b7c', tail: [.05, () => C('#7f6346')], eye: .0036,
    skin(x, y, z, n, q) { const o = C(0), ax = Math.abs(x), under = sm(.45, -.3, n.y);
      if (z > .043) { o.copy(C('#8d4a2b')).lerp(C('#7a3d22'), q * .7); const cheek = sm(.0335, .0295, y + (z - .06) * .12); o.lerp(WHITE, cheek); const spot = Math.hypot((z - .0535) / .0052, (y - .0225) / .0050); if (ax > .008 && spot < 1.2) o.lerp(C('#1d1a17'), sm(1.2, .8, spot)); const bib = sm(.0205, .0165, y - (z - .066) * .35) * sm(.0135, .0085, ax) * sm(.05, .058, z); o.lerp(C('#1d1a17'), bib); const lore = sm(.0055, .003, Math.abs(y - .0275)) * sm(.068, .0705, z); return o.lerp(C('#1d1a17'), lore); }
      o.copy(C('#ab7f50')).lerp(C('#3b2a1c'), sm(.52, .62, fbm(x * 330 + 3, z * 60)) * .85 * sm(.1, .6, n.y)); o.lerp(C('#b08a5e'), sm(-.012, -.026, z) * .7); o.lerp(C('#eadfca').lerp(C('#c9b595'), q * .5), under); const collar = Math.max(0, 1 - Math.abs(z - .0405) / .0045); return o.lerp(WHITE, collar * .8 * sm(.9, .4, n.y)); },
    wing(kind, t, s, i) { const a = C('#8f5b34'), d = C('#3a2a1d'); return kind === 'small' ? a.lerp(C('#a5693c'), .5 * t) : kind === 'cover' ? (t > .84 ? WHITE.clone() : d.lerp(a, .55)) : d.lerp(a, s ? .75 : .2); },
  },
  finch: {
    beak: ['#8292a3', .0046, .0135], legs: '#a27c62', tail: [.063, (e, t, s) => e > 2.6 ? WHITE.clone().lerp(C('#2c2c2e'), t < .3 ? .8 : 0) : C('#35363a')], eye: .0037,
    skin(x, y, z, n, q) { const o = C(0), under = sm(.42, -.25, n.y), pink = C('#cf8262').lerp(C('#bd6f52'), q * .6);
      if (z > .043) { o.copy(C('#7691aa')).lerp(C('#647e97'), q * .7); o.lerp(pink, sm(.0325, .0275, y + (z - .06) * .05) * sm(.047, .053, z)); return o.lerp(C('#26262a'), sm(.0695, .0725, z) * sm(.027, .031, y)); }
      o.copy(C('#93634a')).lerp(C('#7c5140'), q * .7).lerp(C('#7691aa'), sm(.03, .038, z) * .9); o.lerp(C('#93a55c'), sm(-.014, -.024, z)); return o.lerp(pink.lerp(C('#f0dccb'), sm(.014, -.012, z)).lerp(WHITE, sm(-.012, -.026, z)), under); },
    wing(kind, t, s, i) { const d = C('#2b2a2c'); return kind === 'small' ? WHITE.clone().lerp(C('#8292a3'), i ? 0 : .55) : kind === 'cover' ? (t > .74 ? WHITE.clone() : d) : d.lerp(C('#c9cba0'), s && t > .15 && t < .7 ? .3 : .06); },
  },
};

function vane(long, wide, {bow = .06, point = .35, rows = 6, lean = 0, colour}) {
  const pos = [], idx = [], col = []; for (let i = 0; i <= rows; i++) { const t = i / rows, w = wide * Math.min(1, .3 + t * 4) * Math.sqrt(Math.max(.02, 1 - Math.max(0, (t - 1 + point) / point) ** 2.2)), y = long * bow * 4 * t * (1 - t) * (1 - .25 * t); for (const s of [-1, 0, 1]) { pos.push(s * w * (s === lean ? .62 : 1), y - Math.abs(s) * wide * .12 + (s ? 0 : wide * .03), -t * long); const c = colour(t, s); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < rows; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
}
const ARM = [[.019, 100, 24], [.025, -64, -20], [.018, 88, 12]], SHOULDER = [.0205, .0135, .0285], TOP = 47 * rad, PRIM = 9, FEATHERS = [];   // [part of the arm, how far along it, angle shut, angle open, length, width]
for (let i = 0; i < PRIM; i++) FEATHERS.push([2, i / (PRIM - 1), 93 - i * .5, 82 - 8 * i, [.044, .046, .049, .052, .055, .057, .057, .053, .044][i], .0068 - i * .0002]);
for (let j = 0; j < 7; j++) FEATHERS.push([1, 1 - j / 6.4, 92 + j * 1.2, 82 + j * 3, [.043, .042, .041, .04, .038, .034, .029][j], .0075]);

const made = {};
/** Skeleton and geometry of one kind; worked out once. */
function build(kind) {
  if (made[kind]) return made[kind]; const L = LOOKS[kind], R = rng(77 + kind.length * 13), bones = [], bone = (at, ...shapes) => { bones.push({at: at && V(...at), shapes}); return bones.length - 1; }, plumage = (x, y, z, n) => L.skin(x, y, z, n, fbm(x * 260 + 5, z * 260 + y * 220));
  const HIP = bone([0, 0, 0], {at: [0, 0, -.004], r: [.0242, .0246, .030]}, {at: [0, .003, -.031], r: [.0135, .013, .0225]}), CHEST = bone([0, .002, .019], {at: [0, .0015, .0185], r: [.0262, .0268, .0285]});
  const N1 = bone([0, .011, .035], {from: [0, .009, .033], to: [0, .018, .046], r: [.0218, .0192]}), N2 = bone([0, .018, .046], {from: [0, .018, .046], to: [0, .023, .053], r: [.0192, .018]});
  const HEAD = bone([0, .0245, .057], {at: [0, .0258, HEADZ], r: [.0176, .0172, .0182]}, {from: [0, .0252, .066], to: [0, .0244, .0768], r: [.0108, .0045]});
  const legs = [-1, 1].map(s => { const x = s * .0105, y = -.0125, z = .004; return {s, from: V(x, y, z), thigh: bone([x, y, z], {from: [x, y, z], to: [x, y - .015, z], r: [.0105, .0042]}), shank: bone(null), foot: bone(null)}; });
  const JAW = bone(null), soft = bones.map((b, i) => i).filter(i => bones[i].shapes.length), wings = [-1, 1].map(s => ({s, arm: [0, 1, 2].map(() => bone(null)), quills: FEATHERS.map(() => bone(null))})), tail = Array.from({length: 10}, () => bone(null));
  const pos = [], nor = [], col = [], I = [], W = [], v = V(), a = V(), b = V(), c = V();
  const off = s => { if (s.at) { a.set(...s.at); const k = c.copy(v).sub(a).divide(b.set(...s.r)).length(); return Math.max(0, (k - 1) * Math.min(...s.r)); } a.set(...s.from); b.set(...s.to).sub(a); const t = Math.max(0, Math.min(1, c.copy(v).sub(a).dot(b) / b.lengthSq())); return Math.max(0, c.copy(a).addScaledVector(b, t).distanceTo(v) - s.r[0] - (s.r[1] - s.r[0]) * t); };
  const follow = p => { v.copy(p); const l = soft.map(k => [k, 1 / (Math.min(...bones[k].shapes.map(off)) ** 2 + 6e-6) ** 2]).sort((p, q) => q[1] - p[1]).slice(0, 4), sum = l.reduce((s, q) => s + q[1], 0); return l.map(([k, w]) => [k, w / sum]); };
  const put = (g0, w) => { const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, N = g.attributes.normal, K = g.attributes.color; for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(K.getX(i), K.getY(i), K.getZ(i)); const l = typeof w === 'number' ? [[w, 1]] : w(i, g); for (let j = 0; j < 4; j++) { I.push(l[j]?.[0] || 0); W.push(l[j]?.[1] || 0); } } };
  const s0 = skin(soft.flatMap(i => bones[i].shapes), {melt: .009, cell: .0026, colour: plumage}), SP = s0.attributes.position, SN = s0.attributes.normal, own = []; for (let i = 0; i < SP.count; i++) own.push(follow(v.fromBufferAttribute(SP, i).clone())); const order = s0.index.array; put(s0, i => own[order[i]]);
  // small feathers, laid from the tail forwards like tiles
  const taken = new Map(), cell = .008, key = p => [p.x, p.y, p.z].map(q => Math.floor(q / cell)), free = (p, d) => { const [i, j, k] = key(p); for (let x = i - 1; x <= i + 1; x++) for (let y = j - 1; y <= j + 1; y++) for (let z = k - 1; z <= k + 1; z++) for (const q of taken.get(x + ',' + y + ',' + z) || []) if (q.distanceTo(p) < d) return false; return true; };
  const ids = Array.from({length: SP.count}, (_, i) => i).sort((p, q) => SP.getZ(p) - SP.getZ(q) + (R() - .5) * .003);
  for (const i of ids) {
    const p = V().fromBufferAttribute(SP, i), n = V().fromBufferAttribute(SN, i), leg = p.y < -.0235 && Math.abs(p.x) > .005, head = p.z > .048; if (p.z > .0715 || leg && p.y < -.0275 || head && Math.hypot(Math.abs(p.x) - EYE[0], p.y - EYE[1], p.z - EYE[2]) < .0066) continue;
    const size = head ? .0036 : p.z > .036 ? .0048 : .0062; if (!free(p, size * .72)) continue; const kk = key(p).join(','); if (!taken.has(kk)) taken.set(kk, []); taken.get(kk).push(p);
    const lie = leg ? V(0, -1, -.35) : V(p.x * 3, 0, -1); lie.addScaledVector(n, -lie.dot(n)).normalize(); lie.addScaledVector(n, head ? .07 : .12).normalize(); const side = V().crossVectors(lie, n).normalize(), long = size * (1.7 + R() * .35), wide = size * .64, own0 = own[i], base = plumage(p.x, p.y, p.z, n), tone = .93 + R() * .14;
    const g = new THREE.BufferGeometry(), P = [], N = [], K = [], rows = [[0, .55, .82], [.55, 1, .97]], pt = (t, x, k) => { const q = V().copy(p).addScaledVector(n, .0007 - Math.abs(x) * .0007 + t * .0003).addScaledVector(lie, t * long).addScaledVector(side, x * wide), m = V().copy(n).addScaledVector(side, x * .4).addScaledVector(lie, t * .3).normalize(); P.push(q.x, q.y, q.z); N.push(m.x, m.y, m.z); K.push(base.r * k * tone, base.g * k * tone, base.b * k * tone); };
    const [r, q] = rows; for (const [x0, x1] of [[-1, 0], [0, 1]]) { pt(r[0], r[1] * x0, r[2]); pt(r[0], r[1] * x1, r[2]); pt(q[0], q[1] * x0, q[2]); pt(r[0], r[1] * x1, r[2]); pt(q[0], q[1] * x1, q[2]); pt(q[0], q[1] * x0, q[2]); pt(q[0], q[1] * x0, q[2]); pt(q[0], q[1] * x1, q[2]); pt(1, 0, 1.1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); put(g, () => own0);
  }
  // beak and eyes
  const ball = (r, x, y, z, n = 14) => new THREE.SphereGeometry(r, n, Math.round(n * .7)).translate(x, y, z), [horn, thick, long] = L.beak, z0 = .0735, tone = (x, y, z) => C(horn).lerp(C('#ffffff'), .12 * Math.max(0, y - .0245) / .003).lerp(C('#1f1b18'), sm(z0 + long * .5, z0 + long, z) * .4);
  const pieces = [[twig([[0, .0258, z0 - .002], [0, .0256, z0 + long * .5], [0, .0236, z0 + long]], thick, .0005, 9), tone]]; for (const s of [-1, 1]) pieces.push([ball(L.eye, s * (EYE[0] - L.eye * .28), EYE[1], EYE[2], 16), '#0d0a08'], [ball(.0009, s * (EYE[0] + L.eye * .52), EYE[1] + .0016, EYE[2] + .0014, 8), '#ffffff']);
  put(shape(pieces), HEAD); put(shape([[twig([[0, 0, -.002], [0, -.0004, long * .5], [0, .0002, long * .93]], thick * .78, .0005, 8), (x, y, z) => tone(0, .02, z + z0).multiplyScalar(.85)]]), JAW);
  // legs: three toes forward, one back
  const scale = (x, y, z) => C(L.legs).multiplyScalar(.88 + .14 * Math.sin((y + z) * 2600)), claw = (x, z, l) => { const d = Math.hypot(x, z), ux = x / d, uz = z / d, p = q => [ux * q * l, .0012 + .0008 * Math.sin(q * Math.PI), uz * q * l]; return [[twig([[0, .002, 0], p(.35), p(.7), p(1)], .0011, .0008, 5), scale], [twig([p(.97), [p(1.18)[0], .0016, p(1.18)[2]], [p(1.32)[0], .0001, p(1.32)[2]]], .0007, .0002, 4), '#3a2d24']]; };
  for (const l of legs) { put(shape([[twig([[0, .002, 0], [0, -.012, 0], [0, -BIRD.shank, 0]], .00165, .00125, 6), scale]]), l.shank); put(shape([[ball(.0017, 0, .0017, 0, 7), scale], ...claw(l.s * .42, 1, .0115), ...claw(0, 1, .0145), ...claw(-l.s * .42, 1, .0115), ...claw(0, -1, .0105)]), l.foot); }
  // wings and tail
  for (const w of wings) { FEATHERS.forEach(([part, along,,, len, wide], i) => { const prim = part === 2; put(vane(len, wide, {rows: prim ? 8 : 6, point: prim ? .42 : .3, bow: .05, lean: prim ? w.s : 0, colour: (t, s) => L.wing(prim ? 'hand' : 'arm', t, s, i)}), w.quills[i]); const cover = vane(len * (prim ? .4 : .5), wide * 1.05, {rows: 6, bow: .05, colour: (t, s) => L.wing('cover', t, s, i)}); cover.translate(0, .0007, .002); put(cover, w.quills[i]); });
    for (const [part, n] of [[0, 3], [1, 5], [2, 3]]) for (let r = 0; r < 3; r++) for (let k = 0; k < n; k++) { const f = vane(.0122 - r * .001, .0056, {rows: 3, bow: .08, colour: (t, s) => L.wing('small', t, s, r === 2 ? 0 : 1).multiplyScalar(1 + .05 * r - (s ? 0 : .06))}); f.rotateY((R() - .5) * .16).translate(w.s * ARM[part][0] * ((k + .5 + (r % 2) * .4) / n), .0016 + r * .0007, .0052 + (r - 1) * .0045); put(f, w.arm[part]); } }
  tail.forEach((k, i) => { const e = Math.abs(i - 4.5) - .5; put(vane(L.tail[0] * [1, .99, .98, .96, .92][e], .0056, {rows: 7, point: .22, bow: -.02, colour: (t, s) => L.tail[1](e, t, s).multiplyScalar(.95 + (s ? .1 : -.1))}), k); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4));
  return made[kind] = {g, bones, HIP, CHEST, N1, N2, HEAD, JAW, legs, wings, tail};
}

export function songbird(kind) {
  const B = build(kind), g = new THREE.Group(), frame = B.bones.map(() => { const o = new THREE.Bone(); o.matrixAutoUpdate = false; g.add(o); return o; }), mesh = new THREE.SkinnedMesh(B.g, painted()); mesh.name = g.name = kind; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  mesh.bind(new THREE.Skeleton(frame, B.bones.map(b => b.at ? new THREE.Matrix4().makeTranslation(-b.at.x, -b.at.y, -b.at.z) : new THREE.Matrix4())), new THREE.Matrix4()); g.add(mesh);
  const X = V(), Y = V(), Z = V(), scaled = V(SIZE, SIZE, SIZE), hip = new THREE.Matrix4(), chest = new THREE.Matrix4(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), hq = new THREE.Quaternion(), {HIP, CHEST, N1, N2, HEAD, JAW} = B;
  const lay = (i, at, z, up, k = SIZE) => { Z.copy(z).normalize(); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X); frame[i].matrix.makeBasis(X.multiplyScalar(k), Y.multiplyScalar(k), Z.multiplyScalar(k)).setPosition(at); }, point = (m, x, y, z) => V(x, y, z).applyMatrix4(m), dir = (m, x, y, z) => V(x, y, z).transformDirection(m);
  const body = (at, q, bend) => { hip.compose(at, q, scaled); chest.copy(hip).multiply(M.makeRotationX(-bend).setPosition(0, 0, .007)).multiply(M.makeTranslation(0, .002, .012)); };
  return {
    g, mesh, legs: B.legs, dir: (x, y, z) => dir(hip, x, y, z), at: (x, y, z) => point(hip, x, y, z),
    /** Where the middle of the head is when the neck is at ease; up: how far it is stretched (0 … 1). */
    rest(at, q, bend, up = 0) { body(at, q, bend); const z = dir(chest, 0, 0, 1); return point(chest, 0, .008, .013).addScaledVector(z, .0125 * SIZE).add(V(0, (.0155 + .010 * up) * SIZE, 0)); },
    /** As the woodpecker's: hips (at, q), bend of the breast, head {at, z, up}, feet 2 × {at, up, ahead}, wings 2 × {open, flap, hand, twist}, tail {pitch, spread, yaw}, beak. */
    pose({at: H, q, bend = 0, head, feet, wings: F, tail: T, beak = 0}) {
      body(H, q, bend); frame[HIP].matrix.copy(hip); frame[CHEST].matrix.copy(chest);
      const c0 = point(chest, 0, .007, .013), z0 = dir(chest, 0, .3, 1), z1 = head.z.clone().normalize(), up1 = head.up, h = head.at.clone(), far = c0.distanceTo(h), bow = Math.min(.014 * SIZE, far * .4), p1 = c0.clone().addScaledVector(z0, bow), p2 = h.clone().addScaledVector(z1, -bow * .5), on = t => { const u = 1 - t; return V().addScaledVector(c0, u * u * u).addScaledVector(p1, 3 * u * u * t).addScaledVector(p2, 3 * u * t * t).addScaledVector(h, t * t * t); }, up0 = dir(chest, 0, 1, 0);
      [[N1, 0], [N2, .5]].forEach(([i, t]) => { const p = on(t), z = on(t + .3).sub(on(Math.max(0, t - .1))).normalize().lerp(z0, .3); lay(i, p, z, up0.clone().lerp(up1, .25 + t), SIZE * 1.04); }); lay(HEAD, h, z1, up1); const hm = frame[HEAD].matrix;
      hq.setFromRotationMatrix(M.extractRotation(hm)); lay(JAW, point(hm, 0, -.0014, .0165), V(0, -Math.sin(beak), Math.cos(beak)).applyQuaternion(hq), dir(hm, 0, 1, 0));
      B.legs.forEach((l, i) => { const f = feet[i], from = point(hip, l.from.x, l.from.y, l.from.z), heel = f.at.clone().addScaledVector(f.up, .0018 * SIZE), way = heel.clone().sub(from), A = BIRD.thigh * SIZE, K = BIRD.shank * SIZE, far = Math.max(A - K + .004, Math.abs(A - K) + .003, Math.min(way.length(), (A + K) * .998)), d = way.normalize(), pole = dir(hip, l.s * .1, 0, -1); pole.addScaledVector(d, -pole.dot(d)).normalize(); const k = (A * A - K * K + far * far) / (2 * far), r = Math.sqrt(Math.max(0, A * A - k * k)), joint = from.clone().addScaledVector(d, k).addScaledVector(pole, r), end = from.clone().addScaledVector(d, far);
        const hang = (n, p, e) => { const y = p.clone().sub(e).normalize(), z = pole.clone().negate(); z.addScaledVector(y, -z.dot(y)).normalize(); lay(n, p, z, y); }; hang(l.thigh, from, joint); hang(l.shank, joint, end); lay(l.foot, end.clone().addScaledVector(f.up, -.0018 * SIZE), f.ahead, f.up); f.slack = end.distanceTo(heel); });
      B.wings.forEach((w, n) => { const f = F[n], o = f.open, s = w.s, shut = 1 - ease(o / .45), S = V(s * SHOULDER[0], SHOULDER[1], SHOULDER[2]), beta = [f.flap, f.flap, f.flap + (f.hand || 0)], tw = f.twist || 0;
        const out = (ang, b, t = V()) => t.set(s * Math.cos(ang) * Math.cos(b), Math.cos(ang) * Math.sin(b) - Math.sin(ang) * Math.sin(tw), -Math.sin(ang) * Math.cos(tw)), norm = b => V(-s * Math.sin(b), Math.cos(b), -Math.sin(tw)).normalize();
        const wrap = (u, v, lift) => { const z = SHOULDER[2] - v, phi = TOP + u / ROUND, r = girth(z, phi) + lift; return V(s * Math.sin(phi) * r, Math.cos(phi) * r, z); }, round = u => { const phi = TOP + u / ROUND; return V(s * Math.sin(phi), Math.cos(phi), 0); };
        const ang = ARM.map(([, a, b]) => mix(a, b, o) * rad), flat = [[0, 0]], open = [S.clone()]; ARM.forEach(([l], k) => { const [u, v] = flat[k]; flat.push([u + Math.cos(ang[k]) * l, v + Math.sin(ang[k]) * l]); open.push(open[k].clone().addScaledVector(out(ang[k], beta[k]), l)); });
        const place = (i, p, z, up) => lay(i, p.clone().add(V(0, -.002, -.019)).applyMatrix4(chest), z.clone().transformDirection(chest), up.clone().transformDirection(chest));
        w.arm.forEach((i, k) => { const p = open[k].clone().lerp(wrap(...flat[k], -.0016), shut), e = open[k + 1].clone().lerp(wrap(...flat[k + 1], -.0016), shut), x = e.sub(p).multiplyScalar(s).normalize(), up = norm(beta[k]).lerp(round(flat[k][0]), shut); place(i, p, V().crossVectors(x, up).normalize(), up); });
        FEATHERS.forEach(([k, t, a0, a1, long], i) => { const a = mix(a0, a1, ease(o)) * rad, u = mix(flat[k][0], flat[k + 1][0], t), v = mix(flat[k][1], flat[k + 1][1], t), lay2 = (i < PRIM ? PRIM - 1 - i : i) * .00026, b = mix(beta[Math.max(0, k - 1)], beta[k], Math.min(1, t + (k === 2 ? .4 : 0))), p = open[k].clone().lerp(open[k + 1], t).addScaledVector(norm(b), lay2), d = out(a, b), q = wrap(u, v, -.0002 + lay2), e = wrap(u + Math.cos(a) * long, v + Math.sin(a) * long, .0022 + lay2), up = norm(b).lerp(round(u), shut); p.lerp(q, shut); d.lerp(e.sub(q).normalize(), shut).normalize(); place(w.quills[i], p, d.negate(), up); }); });
      const root = M.copy(hip).multiply(new THREE.Matrix4().compose(V(0, .005, -.045), Q.setFromEuler(new THREE.Euler(T.pitch, T.yaw || 0, 0, 'YXZ')), V(1, 1, 1))).clone();
      B.tail.forEach((i, k) => { const x = (k - 4.5) / 4.5, a = x * mix(.09, .55, T.spread); lay(i, point(root, x * .0036, -Math.abs(x) * .0016 + (.5 - Math.abs(x)) * .0012, 0), dir(root, -Math.sin(a), 0, Math.cos(a)), dir(root, x * .35, 1, 0)); });
      for (const o of frame) o.matrixWorldNeedsUpdate = true;
    },
  };
}
export {TAU};
