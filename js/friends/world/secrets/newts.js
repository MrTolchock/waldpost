/* The newts' pool in the south-west: a small clear water in a hollow, with old leaves on its bed. Alpine newts live in it, two
   males in their blue spring dress and a brown female. Fuchs lies down at the edge and looks in: one of them comes walking
   over the bed, looks up at him, swims to the surface with its orange belly showing, takes a breath, and dives. Its tail
   sends him a drop on the nose. A newt always lies on the way it has come, so it never slides or turns on the spot. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, lumpy, mesh, part, trick, twig, AUTUMN} from './common.js';
import {canvasTex, reach} from '../textures.js';
import {fbm, rng} from '../noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), C = h => new THREE.Color(h);
const POOL = [-62, 86.2], LEVEL = -1.6, STAND = [-62.1, 83.42], RINGS = 56, SIDES = 18;
/** Seconds: he lies down, it sets out, is before him, sets out again, its snout is up, it dives, the drop, it is down, end. */
const T = {down: .9, comes: .7, there: 3.6, leaves: 4.9, up: 7.3, dives: 9.4, drop: 9.95, gone: 11.6, end: 12.8};
const on = (list, u) => { let i = 1; while (i < list.length - 1 && list[i][0] < u) i++; const [u0, a0] = list[i - 1], [u1, a1] = list[i], k = clamp((u - u0) / (u1 - u0)); return a0 + (a1 - a0) * k * k * (3 - 2 * k); };
/* Along the body from the snout (0) to the tip of the tail (1): half width, half height, how high the crest or the tail's fin stands. */
const WIDE = [[0, .008], [.025, .026], [.07, .037], [.115, .037], [.155, .028], [.22, .034], [.34, .038], [.46, .033], [.53, .021], [.62, .012], [.8, .006], [1, .0015]], TALL = [[0, .006], [.03, .016], [.08, .024], [.13, .022], [.2, .025], [.34, .029], [.47, .026], [.55, .021], [.7, .016], [.88, .009], [1, .002]];
const FIN = [[0, 0], [.13, 0], [.2, .006], [.45, .008], [.56, .013], [.72, .024], [.88, .017], [1, .001]], KEEL = [[0, 0], [.52, 0], [.6, .008], [.74, .02], [.88, .014], [1, .001]];

/** The skin, painted once: along the body to the right, once round it upwards (the belly's middle at the lower and the upper edge). */
function coat(male) {
  return canvasTex(1024, 512, (d, w, h) => {
    const R = rng(male ? 61 : 62), y = a => a * h, back = male ? '#3d5268' : '#6a5a3c', dark = male ? '#1b2836' : '#352b1c', belly = '#f2701d';
    d.fillStyle = belly; d.fillRect(0, 0, w, h); const grad = d.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, '#f98a26'); grad.addColorStop(.17, '#ee5f16'); grad.addColorStop(.5, back); grad.addColorStop(.83, '#ee5f16'); grad.addColorStop(1, '#f98a26'); d.fillStyle = grad; d.fillRect(0, 0, w, h);
    d.fillStyle = back; d.fillRect(0, y(.27), w, h * .46);
    // the back is marbled
    for (let i = 0; i < 950; i++) { const x = R() * w, a = .3 + R() * .4, r = 3 + R() * 13; d.globalAlpha = .1 + R() * .25; d.fillStyle = i % 3 ? dark : male ? '#6f8ba4' : '#a08a58'; d.beginPath(); d.ellipse(x, y(a), r * 1.3, r * .7, R() * 3, 0, TAU); d.fill(); } d.globalAlpha = 1;
    for (const s of [0, 1]) { const at = a => y(s ? 1 - a : a);
      // the flank: silver with black dots, below it a stripe of sky blue
      if (male) { d.fillStyle = '#e8eef0'; for (let x = 0; x < w; x += 3) { const e = .012 * Math.sin(x * .035 + s) + .008 * Math.sin(x * .11), a0 = at(.232 + e * .3), a1 = at(.302 + e); d.fillRect(x, Math.min(a0, a1), 3.5, Math.abs(a1 - a0)); } d.fillStyle = '#5fb4e2'; for (let x = w * .16; x < w * .98; x += 3) { const a0 = at(.205), a1 = at(.236); d.globalAlpha = clamp((x / w - .16) * 9); d.fillRect(x, Math.min(a0, a1), 3.5, Math.abs(a1 - a0)); } d.globalAlpha = 1; }
      else { d.fillStyle = '#c9b98a'; d.globalAlpha = .5; for (let x = 0; x < w; x += 3) { const a0 = at(.222), a1 = at(.262 + .012 * Math.sin(x * .05)); d.fillRect(x, Math.min(a0, a1), 3.5, Math.abs(a1 - a0)); } d.globalAlpha = 1; }
      d.fillStyle = '#11161c'; for (let i = 0; i < 210; i++) { const x = R() * w, a = .238 + R() * .072, r = (male ? 2.6 : 1.7) + R() * (male ? 3.6 : 2.2); d.beginPath(); d.ellipse(x, at(a), r, r * .95, 0, 0, TAU); d.fill(); }
      // the tail: a pale streak with dark blots; the belly's colour runs out there
      d.fillStyle = back; d.globalAlpha = .85; d.fillRect(w * .62, Math.min(at(0), at(.2)), w * .38, h * .2); d.globalAlpha = 1; d.fillStyle = belly; d.globalAlpha = .75; d.fillRect(w * .5, Math.min(at(0), at(.045)), w * .46, h * .045); d.globalAlpha = 1; if (male) { d.fillStyle = '#cfe4ec'; d.globalAlpha = .55; d.beginPath(); d.ellipse(w * .78, at(.3), w * .16, h * .035, 0, 0, TAU); d.fill(); d.globalAlpha = 1; } }
    // the crest: straw yellow with black bars
    if (male) { d.fillStyle = '#e9dd9d'; d.fillRect(w * .14, y(.485), w * .86, h * .03); d.fillStyle = '#12161a'; for (let x = w * .15; x < w; x += 17) d.fillRect(x, y(.483), 8, h * .034); }
    for (let i = 0; i < 5000; i++) { d.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; d.beginPath(); d.arc(R() * w, R() * h, 1.2, 0, TAU); d.fill(); }
  });
}

/** One newt. `size`: its length (m). It lies along `spine`, whose points somebody else lays; pose() then draws it. */
function newt(male, size) {
  const g = new THREE.Group(), n = RINGS * (SIDES + 1), idx = [], uv = new Float32Array(n * 2), geo = new THREE.BufferGeometry(), spine = Array.from({length: RINGS}, () => V()), k0 = size / .5;
  for (let i = 0; i < RINGS; i++) for (let j = 0; j <= SIDES; j++) { const p = i * (SIDES + 1) + j; uv[p * 2] = i / (RINGS - 1); uv[p * 2 + 1] = 1 - j / SIDES; if (i < RINGS - 1 && j < SIDES) idx.push(p, p + SIDES + 1, p + 1, p + 1, p + SIDES + 1, p + SIDES + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const map = coat(male), body = new THREE.Mesh(geo, Object.assign(reach(new THREE.MeshPhongMaterial({map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: .12, specular: '#8b98a4', shininess: 48, side: THREE.DoubleSide})), {name: 'newt skin'})); body.name = 'newt'; body.frustumCulled = false; g.add(body);
  const skinC = male ? '#40566b' : '#6d5d3f', pale = male ? '#8aa0b2' : '#a99468';
  const eyes = mesh([-1, 1].flatMap(s => [[new THREE.SphereGeometry(.0088, 16, 12).translate(s * .0275, .0125, 0), '#d9a634'], [new THREE.SphereGeometry(.0062, 14, 10).scale(.75, 1, 1.25).translate(s * .0325, .0132, .0008), '#0a0a0c'], [new THREE.SphereGeometry(.0017, 8, 6).translate(s * .0365, .0168, .0035), '#ffffff']]), 'newt eyes'); g.add(eyes);
  // legs: thigh, shank, and thin toes, four in front and five behind
  const legs = []; for (const front of [1, 0]) for (const s of [-1, 1]) { const o = new THREE.Group(), low = new THREE.Group(), toes = front ? 4 : 5; o.add(mesh([[twig([[0, 0, 0], [s * .02, .004, 0], [s * .043, 0, 0]], .0092, .0062, 9), x => C(skinC).lerp(C('#e8752a'), Math.abs(x) < .012 ? .25 : 0)]], 'newt leg')); low.position.set(s * .042, 0, 0);
    low.add(mesh([[twig([[0, 0, 0], [s * .006, -.016, .002], [s * .009, -.032, .006]], .0066, .0046, 8), skinC], ...Array.from({length: toes}, (_, k) => { const a = (k - (toes - 1) / 2) * .42 + s * .35, l = (.021 - Math.abs(k - (toes - 1) / 2) * .003) * (front ? 1 : 1.12); return [twig([[s * .009, -.032, .006], [s * .009 + Math.sin(a) * l * .5, -.034, .006 + Math.cos(a) * l * .5], [s * .009 + Math.sin(a) * l, -.0385, .006 + Math.cos(a) * l]], .0031, .0017, 5), pale]; })], 'newt foot')); o.add(low); g.add(o); legs.push({o, low, front, s, u: front ? .205 : .475, ph: (front ? 0 : .5) + (s > 0 ? .5 : 0)}); }
  const fwd = V(), side = V(), up = V(), M = new THREE.Matrix4(), W = V(0, 1, 0), frame = i => { fwd.subVectors(spine[Math.max(0, i - 1)], spine[Math.min(RINGS - 1, i + 1)]).normalize(); side.crossVectors(W, fwd); if (side.lengthSq() < 1e-5) side.set(1, 0, 0); side.normalize(); up.crossVectors(fwd, side); };
  return {g, spine, size, eyes, legs,
    /** stroke: how far it has walked (in steps); walk: 0…1 feet on the bed; swim: 0…1 legs laid back; throat: it breathes; gape: its mouth is open. */
    pose({stroke = 0, walk = 0, swim = 0, throat = 0, gape = 0}) {
      const P = geo.attributes.position, N = geo.attributes.normal;
      for (let i = 0; i < RINGS; i++) { const u = i / (RINGS - 1), p = spine[i], hw = on(WIDE, u) * k0, hh = on(TALL, u) * k0, fin = on(FIN, u) * k0 * (male ? 1 : .55), keel = on(KEEL, u) * k0 * (male ? 1 : .6), chin = u > .04 && u < .17 ? Math.sin((u - .04) / .13 * Math.PI) : 0; frame(i);
        for (let j = 0; j <= SIDES; j++) { const w = -Math.PI / 2 + j / SIDES * TAU, cx = Math.cos(w), sy = Math.sin(w), x = -Math.sign(cx) * Math.abs(cx) ** .9 * hw, y = sy * hh * (sy < 0 ? 1 + chin * (.35 * throat + .5 * gape) : 1) + (sy > .96 ? fin : sy > .8 ? fin * .12 : 0) - (sy < -.96 ? keel : 0), q = i * (SIDES + 1) + j; P.setXYZ(q, p.x + side.x * x + up.x * y, p.y + side.y * x + up.y * y, p.z + side.z * x + up.z * y); } }
      P.needsUpdate = true; geo.computeVertexNormals(); for (let i = 0; i < RINGS; i++) { const a = i * (SIDES + 1), b = a + SIDES; side.fromBufferAttribute(N, a).add(up.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, side.x, side.y, side.z); N.setXYZ(b, side.x, side.y, side.z); } N.needsUpdate = true;
      const place = (o, i, y = 0) => { frame(i); M.makeBasis(side.negate(), up, fwd.negate()); o.position.copy(spine[i]).addScaledVector(up, y * k0); M.makeBasis(side.negate(), up, fwd.negate()); o.quaternion.setFromRotationMatrix(M); o.scale.setScalar(k0); };
      place(eyes, Math.round(.066 * (RINGS - 1))); for (const l of legs) { place(l.o, Math.round(l.u * (RINGS - 1)), -.006); l.o.translateX(l.s * .024 * k0); const ph = ((stroke + l.ph) % 1 + 1) % 1, go = ph < .6 ? mix(1, -1, ph / .6) : mix(-1, 1, ease((ph - .6) / .4)), raised = ph < .6 ? 0 : Math.sin((ph - .6) / .4 * Math.PI); l.o.rotateY(-l.s * (go * .5 * walk) + l.s * 1.05 * swim); l.o.rotateZ(l.s * (raised * .45 * walk + .12 * swim)); l.low.rotation.set(1.1 * swim, 0, l.s * (.9 * swim + .15)); }
    }};
}

export function newtPool(c) {
  const Q = c.world.terrain, g = (x, z) => Q.surface(x, z), [px, pz] = POOL, place = {x: px, z: pz - .9, up: .1, stand: {x: STAND[0], z: STAND[1]}, touch: [[px, LEVEL, pz, 1.5], [px - 1.3, LEVEL, pz, 1], [px + 1.3, LEVEL, pz, 1]]};
  let run = null, all = [], bubbles = null, bubbleT = -1, drop = null, wetT = -1; const D = V(), A = V(), bubbleAt = V();
  /** A way for a newt from where it lies now through `pts` ([x, z, height above the bed, or 'top']), with the times when it is at them. */
  function way(n, pts, times) {
    const old = []; for (let i = RINGS - 1; i >= 0; i -= 9) old.push(n.spine[i].clone()); if (old[old.length - 1].distanceTo(n.spine[0]) > .001) old.push(n.spine[0].clone()); const all = [...old, ...pts.map(([x, z, h]) => V(px + x, h === 'top' ? LEVEL - .012 : g(px + x, pz + z) + .03 + h, pz + z))];
    const curve = new THREE.CatmullRomCurve3(all, false, 'centripetal'); curve.arcLengthDivisions = 260; const l = curve.getLengths(260), at = k => { const q = k / (all.length - 1) * 260, i = Math.min(259, Math.floor(q)); return l[i] + (l[i + 1] - l[i]) * (q - i); }; return {curve, long: l[260], marks: [[0, at(old.length - 1)], ...pts.map((_, i) => [times[i], at(old.length + i)])]};
  }
  const along = (w, t) => { const m = w.marks; let i = 1; while (i < m.length - 1 && m[i][0] < t) i++; const k = clamp((t - m[i - 1][0]) / Math.max(.01, m[i][0] - m[i - 1][0])); return m[i - 1][1] + (m[i][1] - m[i - 1][1]) * (m[i].still || m[i - 1].still ? ease(k) : k); };
  /** Lays a newt on its way, its snout `d` metres along; its body swings from side to side, the tail most. */
  function lay(n, d, swing, phase) {
    for (let i = 0; i < RINGS; i++) { const u = i / (RINGS - 1), p = n.spine[i], q = clamp((d - u * n.size) / n.way.long); n.way.curve.getPointAt(q, p); n.way.curve.getTangentAt(q, A); const l = Math.hypot(A.x, A.z) || 1, s = Math.sin(phase - u * 7) * swing * (.18 + 1.5 * u * u) * n.size; p.x += -A.z / l * s; p.z += A.x / l * s; }
    for (let i = 0; i < RINGS; i++) { const p = n.spine[i], low = g(p.x, p.z) + .006 + on(TALL, i / (RINGS - 1)) * n.size / .5; if (p.y < low) p.y = low; }
  }
  const WALKS = [[[-.5, .1, 0], [-1.05, .35, 0], [-1.3, -.1, 0], [-.8, -.55, 0], [-.1, -.6, 0], [.15, -.1, 0]], [[.9, .5, 0], [1.4, .1, 0], [1.1, -.5, 0], [.5, -.35, 0], [.45, .3, 0]], [[-.2, .75, 0], [.6, .85, 0], [1.0, .6, 0], [.4, .4, 0], [-.4, .5, 0]]];
  const stroll = (n, first) => { const pts = WALKS[n.id], from = n.leg, list = [pts[from % pts.length], pts[(from + 1) % pts.length], pts[(from + 2) % pts.length]]; n.leg = (from + 2) % pts.length; let t = 0, last = first || n.spine[0]; const times = list.map(([x, z]) => { t += Math.max(.5, Math.hypot(px + x - last.x, pz + z - last.z) / .16); last = {x: px + x, z: pz + z}; return t; }); n.way = way(n, list, times); n.t = 0; n.d = n.way.marks[0][1]; n.done = n.way.marks[2][1]; };
  return {
    kind: 'newts', reach: .4, size: 1, at: POOL, clear: [px, pz, 2.6], places: [place],
    build(group) {
      const R = rng(8801), r = (a, b) => a + (b - a) * R(), parts = [], shore = a => { let d = 1; while (d < 4 && g(px + Math.cos(a) * d, pz + Math.sin(a) * d) < LEVEL) d += .03; return d; };
      // the bed: old leaves, pebbles, a sunken branch, and the fine green plants the newts wrap their eggs in
      for (let k = 0; k < 210; k++) { const a = r(0, TAU), d = Math.sqrt(R()) * shore(a) * .97, x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d; parts.push([leaf(r(.1, .19), .62, r(.02, .16), false).rotateX(r(-.12, .12)).rotateY(r(0, TAU)).translate(x, g(x, z) + r(.006, .02), z), C(AUTUMN[Math.floor(R() * AUTUMN.length)]).multiplyScalar(r(.6, 1.05))]); }
      const pebble = (x, z, s, col, sink = .25) => parts.push([lumpy(new THREE.SphereGeometry(s, s > .09 ? 28 : 9, s > .09 ? 19 : 6), .16, 3 / Math.max(s, .1) * .5, x * 3 + z).scale(1.15, .68, .95).rotateY(x * 7).translate(x, g(x, z) + s * (.68 - sink), z), (X, y, Z, up) => C(col).multiplyScalar(.82 + .36 * fbm(X * 26, Z * 26 + y * 20)).lerp(C('#7f9c3d'), y > LEVEL + .03 ? clamp((up - .35) * 2) * clamp((fbm(X * 7 + 4, Z * 7) - .38) * 5) : 0)]);
      for (let k = 0; k < 90; k++) { const a = r(0, TAU), d = shore(a) * r(.55, 1.04), s = r(.018, .05); pebble(px + Math.cos(a) * d, pz + Math.sin(a) * d, s, ['#9c9486', '#837a6c', '#b0a690', '#6f6a62'][k % 4], .1); }
      for (const [a, s, o] of [[.35, .2, .05], [.62, .13, .16], [2.5, .24, .1], [2.85, .14, .02], [3.35, .1, .1], [1.35, .12, .12], [5.62, .17, .05]]) { const d = shore(a) + o; pebble(px + Math.cos(a) * d, pz + Math.sin(a) * d, s, s > .15 ? '#8d8678' : '#a59b88'); }
      { const a = 2.15, d = shore(a), pt = (q, h, s = 0) => { const x = px + Math.cos(a) * d * q - Math.sin(a) * s, z = pz + Math.sin(a) * d * q + Math.cos(a) * s; return [x, Math.max(g(x, z) + .04, LEVEL + h), z]; }, bark = (x, y, z) => C('#4d392a').lerp(C('#8a705a'), fbm(x * 14, z * 14 + y * 9)); parts.push([twig([pt(1.42, .1), pt(1.1, .1, .04), pt(.7, -.1, .02), pt(.25, -.36, .1)], .045, .016, 10), bark], [twig([pt(.92, .02, .03), pt(.75, .16, .24), pt(.66, .24, .42)], .018, .006, 7), bark], [twig([pt(.6, -.16), pt(.4, -.2, -.22), pt(.3, -.28, -.4)], .014, .005, 6), bark]); }
      for (const [x0, z0, m] of [[1.35, .55, 9], [-1.45, .5, 8], [-.35, 1.05, 7], [1.6, -.3, 6]]) for (let k = 0; k < m; k++) { const x = px + x0 + r(-.22, .22), z = pz + z0 + r(-.2, .2), y = g(x, z), h = Math.min(LEVEL - y - .02, r(.2, .42)); if (h < .1) continue; const bx = r(-.08, .08), bz = r(-.08, .08), pt = q => [x + bx * q * q, y + h * q, z + bz * q * q]; parts.push([twig([pt(0), pt(.4), pt(.75), pt(1)], .0035, .002, 4), '#6f8f3a']); for (let j = 1; j < 12; j++) { const q = j / 11, [X, Y, Z] = pt(q); for (const e of [0, 1]) parts.push([leaf(.05 * (1.25 - q * .6), .3, .1).rotateX(-.35).rotateY(j * 1.57 + e * Math.PI).translate(X, Y, Z), C(j % 2 ? '#7da53f' : '#94b94e')]); } }
      // the bank: marsh marigolds, sedge, forget-me-nots
      for (const [a, o, s] of [[.95, .16, 1], [2.92, .2, .85], [5.85, .2, .95], [3.75, .3, .7]]) { const d = shore(a) + o, x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d, y = g(x, z); for (let k = 0; k < 11; k++) { const b = k * 2.4, l = s * r(.09, .24), h = s * r(.09, .2), X = x + Math.cos(b) * l, Z = z + Math.sin(b) * l, w = s * r(.055, .085); parts.push([twig([[x + Math.cos(b) * .02, y, z + Math.sin(b) * .02], [(x + X) / 2, y + h * .75, (z + Z) / 2], [X, y + h, Z]], .006, .004, 5), '#86a540']); const o2 = new THREE.CircleGeometry(w, 26, .28, TAU - .56), q = o2.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i), v = q.getY(i), m = Math.hypot(u, v) / w; q.setXYZ(i, u * .95, .16 * w * m * m + Math.sin(Math.atan2(v, u) * 9) * .025 * w * m, v); } o2.computeVertexNormals(); parts.push([o2.rotateX(r(-.3, .3)).rotateY(-b + Math.PI).translate(X, y + h, Z), (X2, Y, Z2) => C('#3f7a2a').lerp(C('#77a83c'), clamp(Math.hypot(X2 - X, Z2 - Z) / w))]); }
        for (let k = 0; k < 6; k++) { const b = k * 1.9 + a, l = s * r(.03, .17), h = s * r(.24, .36), X = x + Math.cos(b) * l, Z = z + Math.sin(b) * l; parts.push([twig([[x, y, z], [x + Math.cos(b) * l * .4, y + h * .6, z + Math.sin(b) * l * .4], [X, y + h, Z]], .0055, .0035, 5), '#93ad4a']); for (let j = 0; j < 5; j++) { const f = new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2).scale(.026 * s, .009 * s, .034 * s).translate(0, 0, .03 * s).rotateX(-.42).rotateY(j / 5 * TAU + k); parts.push([f.translate(X, y + h, Z), (X2, Y, Z2) => C('#f0a90a').lerp(C('#ffdc2e'), clamp(Math.hypot(X2 - X, Z2 - Z) / (.05 * s)))]); } parts.push([new THREE.SphereGeometry(.014 * s, 12, 8).scale(1, .7, 1).translate(X, y + h + .008 * s, Z), (X2, Y, Z2) => fbm(X2 * 300, Z2 * 300) > .5 ? '#f7c21a' : '#c98f0e']); } }
      for (const [a, m] of [[.12, 16], [1.75, 13], [2.35, 15], [5.3, 9]]) { const d = shore(a) + .1; for (let k = 0; k < m; k++) { const x = px + Math.cos(a) * d + r(-.16, .16), z = pz + Math.sin(a) * d + r(-.16, .16), y = g(x, z), b = r(0, TAU), h = r(.3, .62), pt = q => [x + Math.cos(b) * h * .55 * q * q, y + h * (q * 1.15 - .35 * q * q), z + Math.sin(b) * h * .55 * q * q]; parts.push([twig([pt(0), pt(.35), pt(.7), pt(1)], .0075, .001, 4), C('#6f9434').lerp(C('#b3c65c'), R())]); } }
      for (const [a, o] of [[4.15, .22], [2.62, .32], [.5, .3]]) { const d = shore(a) + o; for (let k = 0; k < 9; k++) { const x = px + Math.cos(a) * d + r(-.15, .15), z = pz + Math.sin(a) * d + r(-.15, .15), y = g(x, z), h = r(.13, .22); parts.push([twig([[x, y, z], [x + .01, y + h, z]], .0035, .0025, 4), '#7c9c44'], [leaf(.09, .3, .2).rotateX(-.5).rotateY(k * 2).translate(x, y + h * .4, z), C('#86aa48')]); for (let j = 0; j < 4; j++) { const X = x + r(-.03, .03), Z = z + r(-.03, .03), Y = y + h + r(-.01, .02); for (let q = 0; q < 5; q++) parts.push([new THREE.CircleGeometry(.0085, 8).rotateX(-Math.PI / 2).translate(.0095, 0, 0).rotateY(q / 5 * TAU).translate(X, Y, Z), '#6ea6e6']); parts.push([new THREE.SphereGeometry(.004, 6, 5).translate(X, Y + .001, Z), '#ffd84a']); } } }
      group.add(mesh(parts, 'newts\' pool', false));
      all = [newt(true, .84), newt(false, .88), newt(true, .74)]; all.forEach((n, i) => { n.id = i; n.leg = 0; n.wait = i * 2; n.step = i * .3; n.fan = 0; const [x0, z0] = WALKS[i][WALKS[i].length - 1], [x1, z1] = WALKS[i][0]; n.spine.forEach((p, k) => { const u = k / (RINGS - 1); p.set(px + x0 + (x0 - x1) * u * .5, 0, pz + z0 + (z0 - z1) * u * .5); p.y = g(p.x, p.z) + .03; }); stroll(n); group.add(n.g); });
      bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), Object.assign(reach(new THREE.MeshPhongMaterial({color: '#dff1f2', transparent: true, opacity: .55, specular: '#ffffff', shininess: 90})), {name: 'bubble'}), 6); bubbles.name = 'bubbles'; bubbles.frustumCulled = false; bubbles.visible = false; group.add(bubbles);
      drop = mesh([[new THREE.SphereGeometry(.013, 10, 8), '#d4ecf0']], 'drop'); drop.visible = false; group.add(drop);
    },
    start() { run = {t: 0, x: 0, z: 0}; const n = all[0]; n.leg = 0; n.t = 0;
      // to him, a look, then a bend away from him and up to the light, and over into the deep
      n.way = way(n, [[-.75, -.45, 0], [-.05, -1.0, 0], [.62, -1.12, .03], [.72, -.95, .06], [.5, -.62, .2], [.18, -.2, 'top'], [-.12, .3, .2], [-.5, .62, .02], [-.75, .3, 0]], [T.comes + 1.3, T.there - .5, T.leaves, T.leaves + .8, T.leaves + 1.6, T.up, T.dives + .8, T.gone, T.gone + 1.4]); n.way.marks[0][0] = T.comes; n.way.marks.splice(7, 0, [T.dives, n.way.marks[6][1] + .012]); for (const i of [2, 3, 6, 7]) n.way.marks[i].still = true; n.busy = true; },
    update(t, dt, reduced) {
      if (t > T.end) return null; run.t = t; const n = all[0], s = n.spine[0], cue = (w, name, level) => { if (t >= w && t - dt < w) c.cue(name, level); };
      cue(.35, 'rustle', .35); cue(T.up + .1, 'drip', .3); if (!reduced) cue(T.drop, 'step-water', .25); cue(T.end - 1, 'rustle', .3);
      if (t >= T.up && t - dt < T.up) { c.drop(s.x, s.z, .35); bubbleT = 0; } if (t >= T.up + 1.1 && t - dt < T.up + 1.1) c.drop(s.x, s.z, .2);
      if (t >= T.drop && t - dt < T.drop && !reduced) { const tail = n.spine[RINGS - 12]; c.drop(tail.x, tail.z, .7); wetT = 0; bubbleAt.copy(tail).setY(LEVEL); }
      const k = ease(t / T.down) * (1 - ease((t - T.end + .95) / .85)), dx = s.x - STAND[0], dz = s.z - STAND[1] - .75, seen = ease((t - T.comes - .4) / .6) * (1 - ease((t - T.gone) / .8)), wet = wetT > .34 ? 1 - ease((wetT - .55) / .75) : 0;
      run.x += (clamp(dx * .75, -.55, .55) * seen - run.x) * Math.min(1, dt * 4); run.z += (clamp(1.15 - dz * .75) * seen - run.z) * Math.min(1, dt * 4);
      const l = {x: px + .05, z: pz + 1.75 * k - .4}; return {state: reduced ? trick('overpool', {k: ease(t / T.down), look: [0, .4], near: 0, wet: 0, glad: 0}) : trick('overpool', {k, look: [run.x, run.z], near: seen * ease((t - T.there + 1) / .8), wet, glad: ease((t - T.drop - 1) / .5) * (1 - ease((t - T.end + .8) / .5))}), yaw: 0, look: {x: 2 * l.x - STAND[0], z: 2 * l.z - STAND[1], up: -.6}, tight: 1.7 + .75 * k, close: 1.4};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      dt = Math.min(dt, .05); const t = run ? run.t : -1;
      for (const n of all) {
        let d = n.d, swim = 0, throat = 0, gape = 0; const before = n.d;
        if (n.busy) { n.t += dt; const q = run ? t : n.t, w = run ? q : Math.max(q, T.dives); n.t = q; d = along(n.way, w); if (w > T.up - .2 && w < T.dives) d += .008 * Math.sin((w - T.up) * 3.2) * ease((w - T.up + .2) / .4) * (1 - ease((w - T.dives + .4) / .4)); swim = ease((w - T.leaves - .3) / .5) * (1 - ease((w - T.gone + .5) / .7)); gape = Math.max(0, Math.sin((w - T.up) * 5.5)) * (w > T.up && w < T.dives - .3 ? 1 : 0); if (w > T.gone + 1.4) { n.busy = false; n.wait = 2; stroll(n); d = n.d; } }
        else if (n.wait > 0 || reduced) n.wait -= dt; else { n.t += dt; d = Math.min(along(n.way, n.t), n.done); if (d >= n.done - .002) { n.wait = 1.5 + Math.random() * 3.5; stroll(n); d = n.d; } }
        const pace = Math.max(0, d - before) / Math.max(dt, .001); n.pace = mix(n.pace || 0, clamp(pace / .16), Math.min(1, dt * 7)); n.d = d; n.step += Math.max(0, d - before) / (.34 * n.size); n.wave = (n.wave || 0) + dt * mix(2.2, 11, swim) * (.15 + .85 * clamp(n.pace + swim)); throat = .5 + .5 * Math.sin(time * 6.2 + n.id);
        const look = n === all[0] && t > T.there && t < T.leaves ? ease((t - T.there) / .4) * (1 - ease((t - T.leaves + .5) / .5)) : 0;
        lay(n, d, mix(.05, .1, swim) * (.25 + .75 * clamp(n.pace + swim)), n.wave); if (look) for (let i = 0; i < 14; i++) { const u = 1 - i / 14; n.spine[i].y += .05 * look * u * u; } n.pose({stroke: n.step, walk: n.pace * (1 - swim), swim, throat, gape});
      }
      const M = new THREE.Matrix4(); if (bubbleT >= 0) { bubbleT += dt; bubbles.visible = bubbleT < 2.4; if (!bubbles.visible) bubbleT = -1; const s = all[0].spine[0]; for (let i = 0; i < 6; i++) { const q = clamp((bubbleT - i * .12) / 1.7), k = q > 0 && q < 1 ? .008 + .005 * (i % 3) : 0; M.makeScale(k, k * .8, k).setPosition(s.x + .05 * Math.cos(i * 2.1) * (1 + q), LEVEL + .004, s.z + .05 * Math.sin(i * 2.1) * (1 + q)); bubbles.setMatrixAt(i, M); } bubbles.instanceMatrix.needsUpdate = true; } else bubbles.visible = false;
      // the drop flies from its tail to his nose
      if (wetT >= 0) { wetT += dt; const q = wetT / .34; drop.visible = q < 1; const head = c.scene.getObjectByName('fox'); if (q < 1 && head) { D.set(STAND[0], c.groundY(...STAND) + .42, STAND[1] + 1.12); drop.position.copy(bubbleAt).lerp(D, q); drop.position.y += Math.sin(q * Math.PI) * .25; } if (wetT > 1.4) wetT = -1; } else drop.visible = false;
    },
    renew() { wetT = bubbleT = -1; },
    get now() { return {d: all[0]?.d.toFixed(2), head: all[0]?.spine[0].toArray().map(v => +v.toFixed(2))}; },
  };
}
