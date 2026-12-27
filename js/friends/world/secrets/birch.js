/* The old birch in the south-west: hollow, its top broken off, tinder fungi on its trunk. Fuchs drums on it with both paws. A
   great spotted woodpecker, who lives in it, puts its head out of the hole, climbs out and drums an answer. Fuchs listens, tries
   it as fast as he can, and is answered once more; then the bird slips back into its hole. Its beak strikes the wood with every
   beat of the recording. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, lumpy, mesh, part, shape, trick, twig, whenPainted} from './common.js';
import {reach as shaded} from '../textures.js';
import {BIRD, SIZE as K, greenWoodpecker} from './woodpecker-body.js';
import {fbm, rng} from '../noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), C = h => new THREE.Color(h);
/** Where it stands, which way its hole looks, how high it is; the hole's height and half width; from which side Fuchs drums. */
const TREE = [-79.5, 56.5], FACE = .16, TALL = 4, HOLE = {y: 2.02, r: .115}, SIDE = -1.62;
/** When his paws strike: slow and plain first, then as fast as he can. */
const FIRST = [.75, 1.05, 1.35, 1.57, 1.79], FAST = Array.from({length: 11}, (_, i) => 7.35 + i * .135), PAWS = [...FIRST, ...FAST];
/** The beats of the recorded drumming (audio/forest-sounds.mp3, 23.379 s), and when the bird begins. */
const BEATS = [.07, .13, .19, .245, .295, .345, .39, .435, .475, .515, .55], DRUMS = [5.75, 9.6];
const T = {peeks: 2.5, climbs: 3.7, out: 4.35, up: 5.1, leaves: 11, home: 12.1, end: 11.7};
let files = {bark: () => new URL('../../../../assets/meadow/birch.webp', import.meta.url).href, relief: () => new URL('../../../../assets/meadow/birch-relief.webp', import.meta.url).href};
/** For a page that keeps its files elsewhere. */
export const birchFrom = f => { files = f; };

export function oldBirch(c) {
  const g = c.groundY, [tx, tz] = TREE, y0 = g(tx, tz), turnBy = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), at = (a, d) => [tx + Math.sin(a) * d, tz + Math.cos(a) * d];
  const ROOTS = [[.1, .3, .3], [1.5, .42, .26], [2.6, .3, .3], [-2.5, .4, .28], [-1.6, .32, .3]];
  /** How thick the trunk is at height y in the direction a (0: south). */
  const round = (y, a) => { let w = mix(.36, .245, clamp(y / TALL) ** .8) + .012 * Math.sin(a * 3 + y * .8) + .03 * Math.exp(-(((y - HOLE.y) / .3) ** 2)) * Math.exp(-((turnBy(FACE, a) / .7) ** 2)); for (const [b, l, k] of ROOTS) { const d = turnBy(b, a) / k; w += l * Math.exp(-d * d) * Math.exp(-y / .14); } return w + (fbm(Math.sin(a) * 3 + 7, Math.cos(a) * 3 + y * 1.2) - .5) * .05 * (1 + 1.3 * Math.exp(-y / .3)); };
  const rim = a => TALL - .55 * Math.max(0, Math.cos(a - .9)) + .1 * Math.sin(a * 5) + .22 * (Math.abs(Math.sin(a * 7 + 1)) - .5) + .12 * Math.abs(Math.sin(a * 17));
  const sa = FACE + SIDE, [sx, sz] = at(sa, round(.5, sa) + .46), yaw = sa + Math.PI, place = {x: tx, z: tz, up: .8, stand: {x: sx, z: sz}, touch: [[tx, y0 + .6, tz, .75], [tx, y0 + 1.6, tz, .65], [tx, y0 + 2.7, tz, .6]]};
  let run = null, bird = null, chips = [], dust = null, struck = 0; const to = [V(), V()], E = new THREE.Euler(), M = new THREE.Matrix4(), D = V();
  const WING = {open: 0, flap: 0, hand: 0, twist: 0}, dirOf = a => V(Math.sin(a), 0, Math.cos(a));
  /** Held to the bark at height h, `a` round the trunk. off: how far from it; back: how far its head is drawn back, hit: 0…1 the beak at the wood. */
  function clinging({h, a = FACE, off = 0, look = [0, 0], hit = 0, back = 0, wing = 0, tail = 0}) {
    const out = dirOf(a), side = V(out.z, 0, -out.x), lean = .16, r = round(h, a), H = V(tx, y0 + h, tz).addScaledVector(out, r + .06 * K + off), z = UP.clone().addScaledVector(out, lean).normalize(), y = out.clone().addScaledVector(UP, -lean).normalize(), x = V().crossVectors(y, z), q = new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(x, y, z));
    const feet = [-1, 1].map(d => { const b = a + d * .03 * K / r, n = dirOf(b), hh = h + .024 * K; return {at: V(tx, y0 + hh, tz).addScaledVector(n, round(hh, b) + .006 + off * .8), up: n, ahead: UP.clone().addScaledVector(side, d * .22).normalize()}; });
    const rest = bird.rest(H, q, -.05, .35).addScaledVector(out, .014 * K), z1 = UP.clone().multiplyScalar(Math.cos(look[0]) * .8).addScaledVector(side, Math.sin(look[0])).addScaledVector(out, .34 + look[1]).normalize(), up = out.clone().addScaledVector(UP, .25);
    if (hit || back) { const hh = h + .098 * K, wood = V(tx, y0 + hh, tz).addScaledVector(out, round(hh, a) - .004), d = out.clone().multiplyScalar(-1).addScaledVector(UP, .22).normalize(), k = Math.max(hit, back); rest.lerp(wood.addScaledVector(d, -BIRD.beak * K).addScaledVector(out, .055 * back), k); z1.lerp(d, k).normalize(); up.lerp(UP.clone().addScaledVector(out, .3), k); }
    const w = {...WING, open: wing, flap: wing * .5}; return {at: H, q, bend: -.05, head: {at: rest, z: z1, up}, feet, wings: [w, w], tail: {pitch: -.27 + tail, spread: .35, yaw: 0}, beak: 0, tongue: 0};
  }
  /** In its hole, looking out. out: how far it has come (0: only the dark, 1: head and breast); look: [to the side, up]. */
  function inside(k, look = [0, 0]) {
    const out = dirOf(FACE), side = V(out.z, 0, -out.x), r = round(HOLE.y, FACE), H = V(tx, y0 + HOLE.y - .035, tz).addScaledVector(out, r - .47 + .215 * k), q = new THREE.Quaternion().setFromEuler(E.set(-.12, FACE, 0, 'YXZ'));
    const feet = [-1, 1].map(d => ({at: V(tx, y0 + HOLE.y - .088, tz).addScaledVector(out, r - .47 + .215 * k + .035).addScaledVector(side, d * .04), up: UP.clone(), ahead: out.clone()})), z1 = dirOf(FACE + look[0]).multiplyScalar(Math.cos(look[1])).addScaledVector(UP, Math.sin(look[1]));
    const w = {...WING}; return {at: H, q, bend: .1, head: {at: bird.rest(H, q, .1, .1), z: z1, up: UP.clone()}, feet, wings: [w, w], tail: {pitch: 0, spread: 0, yaw: 0}, beak: 0, tongue: 0};
  }
  const blend = (a, b, k) => { a.at.lerp(b.at, k); a.q.slerp(b.q, k); a.bend = mix(a.bend, b.bend, k); for (const n of ['at', 'z', 'up']) a.head[n].lerp(b.head[n], k); a.feet.forEach((f, i) => { for (const n of ['at', 'up', 'ahead']) f[n].lerp(b.feet[i][n], k); f.up.normalize(); f.ahead.normalize(); }); for (const n of ['pitch', 'spread', 'yaw']) a.tail[n] = mix(a.tail[n], b.tail[n], k); a.wings = a.wings.map((w, i) => ({...w, open: mix(w.open, b.wings[i].open, k), flap: mix(w.flap, b.wings[i].flap, k)})); return a; };
  const PERCH = HOLE.y + .36, SPOT = PERCH + .3;
  /** Out of the hole (k 0…1): first straight out, then up on to the bark above it. */
  function climbing(k) { const a = inside(1 + 1.05 * ease(k / .5)), b = clinging({h: PERCH, off: .05 * Math.sin(clamp(k) * Math.PI), look: [.3 * (1 - k), .1]}), m = ease((k - .28) / .72); a.at.addScaledVector(dirOf(FACE), .07 * Math.sin(m * Math.PI)); return blend(a, b, m); }
  function doing(t) {
    if (t < T.peeks) return null; const see = [SIDE * .75, -.75], n = (w, d = .2) => ease((t - w) / d);
    if (t < T.climbs) { const k = n(T.peeks, .3), a = mix(.35, see[0], n(2.95, .16)), b = mix(.05, see[1], n(2.95, .16)); return inside(k, [mix(a, .1, n(3.5, .15)), mix(b, .25, n(3.5, .15))]); }
    if (t < T.out) return climbing((t - T.climbs) / (T.out - T.climbs));
    if (t < T.leaves) {
      const hop = [T.out + .12, T.out + .42], up = hop.reduce((s, w) => s + n(w, .15), 0) / 2, jump = hop.reduce((s, w) => s + Math.sin(part(t, w, w + .15) * Math.PI), 0); let hit = 0, back = 0, listens = 0;
      for (const d of DRUMS) { const q = t - d; back = Math.max(back, ease((q + .3) / .28) * (1 - ease((q - .62) / .2))); if (q > -.05 && q < .6) for (const b of BEATS) hit = Math.max(hit, 1 - Math.abs(q - b) / .024); }
      listens = n(DRUMS[0] + .9, .25) * (1 - n(DRUMS[1] - .45, .2)) + n(DRUMS[1] + .85, .2); hit = clamp(hit);
      return clinging({h: mix(PERCH, SPOT, up), off: .018 * jump, look: [SIDE * 1.1 * listens * (1 - back) + .12 * Math.sin(t * 2.1) * (1 - back), .1 + .3 * listens], hit: hit * back, back: back * (1 - hit), tail: -.05 * jump, wing: .1 * jump});
    }
    if (t < T.home) { const d = n(T.leaves, .35); if (t < T.leaves + .4) return clinging({h: mix(SPOT, PERCH, d), off: .02 * Math.sin(part(t, T.leaves, T.leaves + .35) * Math.PI)}); return climbing(1 - (t - T.leaves - .4) / (T.home - T.leaves - .4)); }
    const k = 1 - ease((t - T.home) / .6); return k > 0 ? inside(k, [.2, -.2]) : null;
  }
  return {
    kind: 'birch', reach: .4, size: .9, at: TREE, clear: [...at(sa, .8), 1.5], places: [place],
    build(group) {
      const sunny = o => { const N = o.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, N.getX(i) * .25, 1, N.getZ(i) * .25 + .3); return o; }, green = [], parts = [], R = rng(3307), r = (a, b) => a + (b - a) * R(), n = 128, m = 128, hole = (y, a) => { const d = turnBy(FACE, a) * round(y, a) / HOLE.r, e = (y - HOLE.y) / HOLE.r; return d * d + e * e < 1.22; };
      const wall = (k, rows, flip) => { const pos = [], uv = [], idx = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = (j / rows) ** (k < 1 ? 1 : 1.12), y = q * TALL + (rim(a) - TALL) * ease((q - .68) / .32), w = round(y, a) * k, [x, z] = at(a, w), foot = Math.exp(-y / .12); pos.push(x, y0 + y + (g(x, z) - y0 - .05) * foot, z); uv.push(i / n * 2, y / 3.2); } for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, s = p + n + 1; const P = [p, p + 1, s, s + 1], [x, y] = [((i + .5) / n) * TAU, (pos[p * 3 + 1] + pos[s * 3 + 1]) / 2 - y0]; if (y > 1.5 && y < 2.6 && hole(y, x)) continue; idx.push(...(flip ? [P[0], P[2], P[1], P[1], P[2], P[3]] : [P[0], P[1], P[2], P[1], P[3], P[2]])); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setIndex(idx); o.computeVertexNormals(); const N = o.attributes.normal; for (let j = 0; j <= rows; j++) { const p = j * (n + 1), q = p + n, v = V().fromBufferAttribute(N, p).add(V().fromBufferAttribute(N, q)).normalize(); N.setXYZ(p, v.x, v.y, v.z); N.setXYZ(q, v.x, v.y, v.z); } return o; };
      const load = (url, srgb) => { const t = new THREE.TextureLoader().load(url); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const bark = Object.assign(whenPainted(shaded(new THREE.MeshLambertMaterial({map: load(files.bark(), true), bumpMap: load(files.relief(), false), bumpScale: 2.4, color: new THREE.Color(1.32, 1.27, 1.18)})), '#8f8b80'), {name: 'birch bark'}), trunk = new THREE.Mesh(wall(1, m, false), bark); trunk.name = 'old birch'; trunk.castShadow = trunk.receiveShadow = true; group.add(trunk);
      parts.push([wall(.72, 40, true), (x, y, z) => C('#6b4a2e').lerp(C('#1a100a'), clamp(1.2 - Math.abs(y - y0 - TALL) / 1.2 < .35 ? 1 : .35)).multiplyScalar(.7 + .5 * fbm(x * 14, y * 5 + z * 14))]);
      { const pos = [], idx = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, y = rim(a), w = round(y, a); for (const [k, up] of [[1, 0], [.86, .03 + .05 * Math.abs(Math.sin(i * 1.7))], [.72, -.02]]) { const [x, z] = at(a, w * k); pos.push(x, y0 + y + up, z); } if (i < n) for (const e of [0, 1]) { const p = i * 3 + e; idx.push(p, p + 3, p + 1, p + 1, p + 3, p + 4); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); o.computeVertexNormals(); parts.push([o, (x, y, z) => C('#d9b485').lerp(C('#8c6540'), fbm(x * 40, z * 40 + y * 6))]); }
      // the hole: a smooth round doorway, worn by its feet
      { const o = new THREE.TorusGeometry(1, .16, 14, 48), p = o.attributes.position, out = dirOf(FACE), side = V(out.z, 0, -out.x), f = round(HOLE.y, FACE); for (let i = 0; i < p.count; i++) { const x = p.getX(i) * HOLE.r * 1.09, y = p.getY(i) * HOLE.r * 1.09, z = p.getZ(i) * HOLE.r * (p.getZ(i) > 0 ? .55 : 1.6), q = V(tx, y0 + HOLE.y + y, tz).addScaledVector(side, x).addScaledVector(out, f - .004 + z - x * x * 1.35); p.setXYZ(i, q.x, q.y, q.z); } o.computeVertexNormals(); parts.push([o, (x, y, z) => C('#a67c50').lerp(C('#5c4029'), clamp(fbm(x * 40, z * 40 + y * 40) * 1.2 - .1)).lerp(C('#3a281a'), y < y0 + HOLE.y - .08 ? .45 : 0)]); }
      // tinder fungi: grey hoofs in rings, their pale edge below; the lowest is the oldest
      for (const [a, h, w] of [[FACE - 1.15, 2.62, .17], [FACE - 1.0, 3.02, .13], [FACE - 1.3, 3.27, .1], [FACE + 1.5, 1.5, .15], [FACE + 1.7, 1.78, .1], [FACE + 2.6, 2.9, .15]]) { const k = round(h, a) - .015, [x, z] = at(a, k), o = new THREE.SphereGeometry(1, 36, 22), q = o.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), out = Math.hypot(q.getX(i), q.getZ(i)); q.setXYZ(i, q.getX(i) * (1 + .035 * Math.sin(y * 21)), y > 0 ? y * .78 : y * .16, q.getZ(i) * (1 + .035 * Math.sin(y * 21)) * (y > 0 ? 1 - .12 * y : 1) + out * 0); } o.scale(w, w, w); o.computeVertexNormals(); parts.push([o.translate(x, y0 + h, z), (X, y, Z, up) => { const q = (y - y0 - h) / w; return up < -.4 ? C('#cdb594') : q < .1 ? C('#e8d9bd') : q < .2 ? C('#a86c3c') : C('#8b857d').lerp(C('#4d4843'), .5 + .5 * Math.sin(q * 34)); }]); }
      // one branch still has leaves
      { const a = FACE + 1.25, h = 3.1, w = round(h, a) - .04, [x, z] = at(a, w), d = dirOf(a), pt = (u, s = 0) => [x + d.x * 1.35 * u - d.z * s, y0 + h + .75 * u - .28 * u * u, z + d.z * 1.35 * u + d.x * s], white = (X, y, Z) => fbm(X * 9, y * 30 + Z * 9) > .62 ? C('#4a423b') : C('#e6dfd2'), tone = ['#86b741', '#9ac94e', '#74a637', '#b0d662']; parts.push([twig([pt(0), pt(.3), pt(.65), pt(1)], .045, .012, 10), white]);
        for (let k = 0; k < 13; k++) { const u = .22 + .78 * k / 12, p = pt(u), s = (k % 2 ? 1 : -1) * r(.15, .5), l = r(.45, .85), q = v => [p[0] - d.z * s * v + d.x * .18 * v, p[1] + .1 * v - l * v * v, p[2] + d.x * s * v + d.z * .18 * v]; parts.push([twig([q(0), q(.35), q(.7), q(1)], .0045, .0018, 5), '#a07a5c']); for (let j = 0; j < 24; j++) { const v = .12 + .88 * j / 23, e = q(v); green.push([sunny(leaf(r(.07, .105), .8, .12, false).rotateX(.5 + r(-.3, .5)).rotateY(r(0, TAU)).translate(...e)), C(tone[Math.floor(R() * 4)]).multiplyScalar(r(.85, 1.1))]); } } }
      for (const [a, h, l] of [[FACE + 2.4, 3.35, .4], [FACE - 2.2, 2.5, .28], [FACE - 1.9, 1.25, .16]]) { const w = round(h, a) - .03, [x, z] = at(a, w), d = dirOf(a); parts.push([twig([[x, y0 + h, z], [x + d.x * l * .5, y0 + h + l * .28, z + d.z * l * .5], [x + d.x * l, y0 + h + l * .5, z + d.z * l]], .04, .02, 9), (X, y, Z) => fbm(X * 9, y * 30 + Z * 9) > .55 ? C('#4a423b') : C('#d9d1c2')]); }
      // what lies at its foot: curls of white bark, a fallen piece with moss, leaves, a fern and small ink caps
      for (let k = 0; k < 9; k++) { const a = r(0, TAU), d = r(.7, 1.5), [x, z] = at(a, d); if (Math.hypot(x - sx, z - sz) < .55) continue; const l = r(.08, .17), w = r(.022, .036), o = new THREE.CylinderGeometry(w, w, l, 14, 1, true, 0, r(3.6, 5.6)).rotateZ(Math.PI / 2).rotateY(r(0, TAU)); parts.push([o.translate(x, g(x, z) + w, z), (X, y, Z) => fbm(X * 60, Z * 60) > .63 ? C('#c98f5e') : C('#f1ece0')]); }
      { const [x, z] = at(FACE + 2, 1.25), b = 1.1, ln = Array.from({length: 7}, (_, i) => { const q = (i / 6 - .5) * 1.25, X = x + Math.cos(b) * q, Z = z + Math.sin(b) * q; return [X, g(X, Z) + .09, Z]; }); parts.push([twig(ln, .115, .1, 18), (X, y, Z, up) => (fbm(X * 6, Z * 24) > .56 ? C('#3e362f') : C('#e6dfd1')).lerp(C('#7c9c39'), clamp((up - .35) * 2.4) * clamp((fbm(X * 4, Z * 4) - .35) * 5))]); for (const e of [0, 6]) { const o = new THREE.CircleGeometry(e ? .1 : .115, 24).rotateY(-b + (e ? Math.PI / 2 : -Math.PI / 2)); parts.push([o.translate(...ln[e]), (X, y, Z) => C('#d3a877').lerp(C('#8b623c'), .5 + .5 * Math.sin(Math.hypot(X - ln[e][0], y - ln[e][1], Z - ln[e][2]) * 190))]); } }
      for (const [a, d, s] of [[FACE + 1.1, .72, .46], [FACE + 2.9, .75, .5], [FACE - 2, .8, .4]]) { const [x, z] = at(a, d), y = g(x, z); for (let k = 0; k < 7; k++) { const b = k / 7 * TAU + r(-.3, .3), h = s * r(.8, 1.15), bow = t => [x + Math.cos(b) * h * (.75 * t + .1 * t * t), y + h * (1.15 * t - .85 * t * t), z + Math.sin(b) * h * (.75 * t + .1 * t * t)]; parts.push([twig([bow(0), bow(.33), bow(.66), bow(1)], .006, .0015, 4), '#5f7f30']); for (let j = 2; j < 15; j++) { const t = j / 15, p = bow(t), l = h * .3 * Math.sin(Math.PI * Math.min(1, t * 1.05 + .08)) ** .8 + .008; for (const e of [-1, 1]) { const o = leaf(l, .24, .16).rotateY(-b + Math.PI / 2 + e * 1.25); parts.push([o.translate(...p), C('#5f8f2f').lerp(C('#9bc24e'), t * .8)]); } } } }
      for (let k = 0; k < 11; k++) { const [x, z] = at(FACE + .75 + r(-.32, .32), r(.52, .78)), y = g(x, z), h = r(.05, .11), w = h * .42; parts.push([twig([[x, y - .02, z], [x + .003, y + h * .6, z], [x, y + h, z + .003]], w * .2, w * .16, 7), '#efe4cc'], [new THREE.SphereGeometry(w, 16, 10, 0, TAU, 0, Math.PI * .56).scale(1, 1.15, 1).translate(x, y + h - w * .2, z), (X, Y, Z) => C('#c98d4e').lerp(C('#e8c795'), clamp((y + h + w * .8 - Y) / w)).multiplyScalar(.92 + .16 * Math.abs(Math.sin(Math.atan2(Z - z, X - x) * 9)))]); }
      group.add(mesh(parts, 'old birch growth', true));
      // (each leaf twice, once for either side, so that the light shines through and none is black from below)
      const both = shape(green.flatMap(([o, col]) => { const f = o.toNonIndexed(); for (const n of ['position', 'normal']) { const q = f.attributes[n], v = V(), w = V(); for (let i = 0; i < q.count; i += 3) { v.fromBufferAttribute(q, i + 1); w.fromBufferAttribute(q, i + 2); q.setXYZ(i + 1, w.x, w.y, w.z); q.setXYZ(i + 2, v.x, v.y, v.z); } } return [[o, col], [f, col]]; })), crown = new THREE.Mesh(both, Object.assign(shaded(new THREE.MeshLambertMaterial({vertexColors: true})), {name: 'birch leaves'})); crown.name = 'birch leaves'; group.add(crown);
      const og = mesh([[lumpy(new THREE.IcosahedronGeometry(.012, 1), .3, 30, 2).scale(1.4, .5, 1), '#d6b48a']], 'chip'); dust = new THREE.InstancedMesh(og.geometry, og.material, 24); dust.name = 'chips'; dust.frustumCulled = false; group.add(dust); chips = Array.from({length: 24}, (_, i) => ({p: V(0, -50, 0), v: V(), on: false, i}));
      bird = greenWoodpecker(true); bird.g.visible = false; group.add(bird.g);
    },
    start() { run = {t: 0, b: -1}; struck = 0; },
    update(t, dt, reduced) {
      if (t > T.end) return null; run.t = t; const cue = (w, n, l) => { if (t >= w && t - dt < w) c.cue(n, l); };
      PAWS.forEach((w, i) => cue(w, 'trunk', i < FIRST.length ? 1 : .62 + .2 * (i % 2 ? 0 : 1))); if (!reduced) { cue(T.peeks + .1, 'rustle', .25); cue(T.climbs + .1, 'hollowstep', .4); cue(T.out + .2, 'hollowstep', .25); cue(T.out + .5, 'hollowstep', .25); for (const d of DRUMS) cue(d, 'drumroll', 1); cue(T.leaves + .5, 'hollowstep', .3); }
      // his paws: back, and against the wood with every beat, left and right in turn
      const drums = Math.max(ease((t - .2) / .4) * (1 - ease((t - FIRST[4] - .12) / .3)), ease((t - FAST[0] + .5) / .4) * (1 - ease((t - FAST[10] - .12) / .3))), fox = c.scene.getObjectByName('fox'); let beat = 0; const paws = [0, 1].map(i => { let hit = 0; PAWS.forEach((w, k) => { if (k % 2 !== i) return; const q = t - w; hit = Math.max(hit, q < 0 ? ease(1 + q / .1) : ease(1 - q / .16)); }); beat = Math.max(beat, hit); const h = .56 + (i ? .03 : -.02), a = sa + (i ? 1 : -1) * .2 * -1, d = round(h, a) + .13 + .2 * (1 - hit); const [x, z] = at(a, d); to[i].set(x, y0 + h + .1 * (1 - hit), z); return hit; });
      const looks = ease((t - T.peeks - .15) / .3) * (1 - ease((t - FAST[0] + .45) / .3)) + ease((t - FAST[10] - .3) / .3), listens = ease((t - 2) / .25) * (1 - ease((t - T.peeks - .1) / .2)), glad = ease((t - DRUMS[1] - .9) / .3) * (1 - ease((t - T.end + .3) / .3));
      const up = ease((t - T.peeks) / .8) * (1 - ease((t - T.end + 1) / 1)), l = {x: mix(sx, tx, .6), z: mix(sz, tz, .5)};
      return {state: reduced ? {} : trick('drums', {to, k: drums, beat, fast: t > FAST[0] - .3 ? drums : 0, looks, listens, glad, side: SIDE < 0 ? 1 : -1}), yaw, look: {x: 2 * l.x - sx, z: 2 * (l.z + 1.2 + .5 * up) - sz, up: -.05 + 1.0 * up}, tight: 2, close: 1.3};
    },
    stop() { if (run && run.t < T.leaves && run.t > T.climbs) run.flees = true; else run = null; if (run) { run.t = Math.max(run.t, T.leaves); run.alone = true; } },
    idle(dt, time) {
      dt = Math.min(dt, .1); if (run?.alone) { run.t += dt; if (run.t > T.home + .7) run = null; } const t = run ? run.t : -1, q = t > 0 ? doing(t) : null; bird.g.visible = !!q; if (q) bird.pose(q);
      // small chips fall where its beak strikes
      if (t > 0) for (const d of DRUMS) for (const b of BEATS) if (t >= d + b && struck < d + b) { struck = d + b; const f = chips.find(o => !o.on), h = SPOT + .098 * K, [x, z] = at(FACE, round(h, FACE) + .02); if (f) { const o = dirOf(FACE + (Math.random() - .5) * 2); f.p.set(x, y0 + h, z); f.v.set(o.x * (.3 + Math.random() * .5), .2 + Math.random() * .7, o.z * (.3 + Math.random() * .5)); f.on = true; } }
      chips.forEach((f, i) => { if (f.on) { f.v.y -= 9.4 * dt; f.p.addScaledVector(f.v, dt); if (f.p.y < g(f.p.x, f.p.z)) { f.on = false; f.p.y = -50; } } M.makeRotationFromEuler(E.set(f.p.y * 20, i, f.p.x * 9)).setPosition(f.p); dust.setMatrixAt(i, M); }); dust.instanceMatrix.needsUpdate = true;
    },
    renew() { run = null; },
    get now() { return {t: run?.t?.toFixed(2), out: bird?.g.visible}; },
  };
}
