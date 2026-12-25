/* A broken bank of pale limestone in the wood behind Waldkauz. On its loose slab lies fine crumbly marl; Fuchs sweeps it
   off with his tail, blows away the rest, and there is something that lived in the sea long ago: an ammonite, or a sea
   urchin or a scallop. Next time crumbs trickle down from the bank again, and below them lies another one. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, lumpy, mesh, painted, part, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const BANK = [109, 21], SLAB = [109.15, 22.72], HALF = .47, DEEP = .4, TILT = .5, HIGH = .25, NX = 118, NY = 100, T = {fall: 1.1, brush: .55, strokes: 6, stroke: .52, blow: 3.75, out: .92, gone: 1.7, end: 8.6};
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), bump = (d, r) => d < r ? (1 - (d / r) ** 2) ** 2 : 0;

/* Every fossil is a height over the slab (m) at (x, y); `y` points up the slab. It returns 0 where there is only stone. */
/** An ammonite's coil. grows: how much wider it is after a full turn; ribs(phi, q): what lies on the tube, phi the angle along it, q from the inner to the outer edge. */
const coil = ({r: R, grows, round = .3, turn = 0, side = 1, ribs}) => (x, y) => {
  const r = Math.hypot(x, y); if (r > R * 1.04) return 0; if (r < R * .035) return .012; const b = Math.log(grows) / TAU; let a = (Math.atan2(y * side, x) - turn) % TAU; if (a > 0) a -= TAU;   // the mouth is at a = 0, the tube runs back from there
  const n = Math.max(0, Math.ceil((Math.log(R / r) / b + a) / TAU - 1)), phi = a - n * TAU, out = R * Math.exp(b * phi), inn = out / grows, q = clamp((r - inn) / (out - inn)); if (r > out) return 0;
  const tube = Math.sqrt(Math.max(0, 1 - (2 * q - 1) ** 2)) ** .75, w = out - inn; return .004 + tube * w * round * (1 + ribs(phi, q)) + .006 * (1 - r / R);
};
const FOSSILS = [
  // strong ribs that fork towards the outside
  {tone: '#a5794a', at: coil({r: .285, grows: 1.95, round: .3, turn: .5, ribs: (p, q) => .28 * Math.sin(p * 15 + q * 1.1) * clamp(1.6 - q * 2) + .24 * Math.sin(p * 30 + q * 1.6) * clamp(q * 2 - .8)})},
  // like a coiled ram's horn: many slow turns, one strong rib after the other, a keel along the edge
  {tone: '#8f7f6a', at: coil({r: .3, grows: 1.5, round: .36, turn: 2.6, side: -1, ribs: (p, q) => .34 * Math.sin(p * 19 - q * .5) * clamp((.86 - q) * 6) + (q > .88 ? .35 * Math.sin((q - .88) / .12 * Math.PI) : 0)})},
  // the sea urchin: five petals of fine pores and rows of warts
  {tone: '#b49a70', at: (x, y) => { const r = Math.hypot(x, y * 1.05), R = .2 * (1 + .025 * Math.cos(5 * Math.atan2(y, x))); if (r > R) return 0; const a = Math.atan2(y, x) + .3, k = a / (TAU / 5), f = Math.abs(k - Math.round(k)) * 2, u = r / R, petal = f < .3 && u > .1 ? 1 : 0, w = f * u * R * TAU / 10, rows = petal ? (Math.abs(f - .24) < .05 ? -.0045 * (.5 + .5 * Math.sin(r * 430)) : .001) : .0062 * bump(Math.hypot(((r / .024) % 1) - .5, ((w / .024) % 1) - .5), .42); return .082 * Math.sqrt(1 - u * u) ** .9 + rows - .012 * bump(r, .02) + .003; }},
  // smooth and nearly closed, with fine bent lines like sickles
  {tone: '#9a6f4c', at: coil({r: .28, grows: 3.1, round: .2, turn: 3.7, ribs: (p, q) => .11 * Math.sin(p * 34 + 2.6 * Math.sin(q * 4.4)) * clamp(q * 3) + (q > .95 ? .25 : 0)})},
  // the scallop: a fan of ribs with two little ears
  {tone: '#b98a5c', at: (x, y0) => { const y = y0 + .2, r = Math.hypot(x, y), a = Math.atan2(x, y), R = .37 * (1 - .2 * Math.abs(a) ** 2.2); let h = 0; if (Math.abs(a) < .92 && r < R && r > .004) { const u = r / R; h = .012 + .062 * Math.sin(Math.min(1, u * 1.02) * Math.PI * .86) ** .8 * Math.cos(a * 1.35) + .0085 * Math.cos(a * 23) * Math.min(1, u * 1.6) + .0022 * Math.sin(r * 210); } const ear = y > -.012 && y < .062 && Math.abs(x) < .1 - .25 * y ? .014 + .003 * Math.sin(x * 260) : 0; return Math.max(h, ear); }},
  // two rows of knobs along the tube
  {tone: '#8a6a4b', at: coil({r: .29, grows: 1.8, round: .33, turn: 1.4, side: -1, ribs: (p, q) => { const c = p * 11 / TAU, d = (c - Math.round(c)) * .55; return .5 * bump(Math.hypot(d, q - .28), .17) + .75 * bump(Math.hypot(d * 1.2, q - .74), .2) + .05 * Math.sin(p * 44); }})},
];
/** What always lies about in such stone: a belemnite, a small shell, bits of sea lily. */
const bits = (x, y) => { let h = 0; const along = (x + .3) * .5 + (y + .27) * -.866 * -1, X = (x + .335) * .82 + (y + .24) * .57, Y = -(x + .335) * .57 + (y + .24) * .82; if (X > -.07 && X < .1) { const w = .015 * Math.min(1, (.1 - X) / .06); if (Math.abs(Y) < w) h = Math.sqrt(1 - (Y / w) ** 2) * w * .9; } for (const [a, b, r] of [[.36, .27, .018], [.33, -.29, .014], [-.38, .22, .016], [.4, -.05, .011]]) { const d = Math.hypot(x - a, y - b); if (d < r) h = Math.max(h, .006 + (d > r * .3 ? .002 * Math.cos(5 * Math.atan2(y - b, x - a)) : -.004)); } return h; };

export function fossilBank(c) {
  const g = c.groundY, y0 = g(...SLAB), stand = {x: SLAB[0] - HALF - .36, z: SLAB[1] - .1}, place = {x: SLAB[0], z: SLAB[1], up: .45, stand, touch: [[SLAB[0], y0 + .4, SLAB[1], .7], [BANK[0] - .9, y0 + .6, BANK[1] + .5, .9], [BANK[0] + 1.1, y0 + .4, BANK[1] + .6, .9]]};
  const N = NX * NY, relief = new Float32Array(N), marl = new Float32Array(N), clear = new Float32Array(N), U = new Float32Array(N), W = new Float32Array(N), tone = new Float32Array(N * 3), dusty = new Float32Array(N * 3); let slab = null, grit = null, run = null, which = 0, dirty = false; const grains = [];
  const cosT = Math.cos(TILT), sinT = Math.sin(TILT), V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, cosT, sinT);
  /** A point of the slab: u to the right, w up along it, h above its face. */
  const on = (u, w, h, o = V()) => o.set(SLAB[0] + u, y0 + HIGH + w * sinT + h * cosT, SLAB[1] - w * cosT + h * sinT);
  const edge = i => { const x = i % NX, y = Math.floor(i / NX); return x === 0 || y === 0 || x === NX - 1 || y === NY - 1; };
  /** Puts the fossil `k` into the stone. */
  function lay(k) {
    const f = FOSSILS[k], col = new THREE.Color(), stone = new THREE.Color('#d2c6a6'), dark = new THREE.Color('#a8946c'), shell = new THREE.Color(f.tone), raw = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = f.at(U[i] / 1.18, W[i] / 1.18) * 1.18, b = a ? 0 : bits(U[i], W[i]); raw[i] = a || b; }
    for (let i = 0; i < N; i++) {
      const u = U[i], w = W[i], h = raw[i], rough = (fbm(u * 9 + 3, w * 9) - .5) * .022 + (fbm(u * 38, w * 38 + 5) - .5) * .006; relief[i] = h ? h + rough * .25 : rough; marl[i] = Math.max(rough + .016, h * .55 + .02) + (fbm(u * 16 + 8, w * 16) - .5) * .022;
      if (edge(i)) { relief[i] = marl[i] = -.11; }
      // hollows are darker, what stands out is lighter: the light of the forest alone is too soft for such fine lines
      const x = i % NX, near = edge(i) ? h : (raw[i - 1] + raw[i + 1] + raw[i - NX] + raw[i + NX] + raw[i - (x > 2 ? 3 : 1)] + raw[i + (x < NX - 3 ? 3 : 1)]) / 6, dent = clamp((h - near) * 95, -.42, .34);
      col.copy(stone).lerp(dark, clamp((fbm(u * 5, w * 5 + 2) - .4) * 1.6)); if (h) col.lerp(shell, .82); col.multiplyScalar((.86 + .3 * fbm(u * 30, w * 30)) * (1 + dent)).toArray(tone, i * 3); col.set('#c3ab7b').lerp(new THREE.Color('#a68a5a'), fbm(u * 24, w * 24 + 9)).multiplyScalar(.82 + .36 * fbm(u * 60 + 2, w * 60)).toArray(dusty, i * 3);
    }
    dirty = true;
  }
  function draw() { const p = slab.geometry.attributes.position, k = slab.geometry.attributes.color, v = V(); for (let i = 0; i < N; i++) { const q = clear[i]; on(U[i], W[i], mix(marl[i], relief[i], q), v); p.setXYZ(i, v.x, v.y, v.z); const e = i * 3; k.setXYZ(i, mix(dusty[e], tone[e], q), mix(dusty[e + 1], tone[e + 1], q), mix(dusty[e + 2], tone[e + 2], q)); } p.needsUpdate = k.needsUpdate = true; slab.geometry.computeVertexNormals(); dirty = false; }
  /** Wipes along the slab: round (u, w), `r` wide. */
  function wipe(u, w, r, k) { for (let i = 0; i < N; i++) { const d = Math.hypot(U[i] - u, (W[i] - w) * 1.25); if (d < r) clear[i] = Math.min(1, clear[i] + k * bump(d, r) * (.45 + fbm(U[i] * 14 + 4, W[i] * 30))); } dirty = true; }
  function toss(p, v, long = 1) { const q = grains.find(q => q.left <= 0); if (q) { q.p.copy(p); q.v.copy(v); q.left = long; } }

  return {
    kind: 'fossil', reach: .5, size: .9, at: BANK, clear: [SLAB[0] - .1, SLAB[1] + .25, 1.35], places: [place],
    build(group) {
      const R = rng(77), r = (a, b) => a + (b - a) * R(), parts = [], pale = new THREE.Color('#e9dfc2'), grey = new THREE.Color('#b0a78f'), rust = new THREE.Color('#c9a56c'), moss = new THREE.Color('#7f9340'), col = new THREE.Color(), yb = g(...BANK);
      const lime = (x, y, z, n) => { const k = fbm(x * 3 + 5, z * 3 + y * 7), f = fbm(x * 17, y * 26 + z * 17), crack = Math.abs(fbm(x * 2.1 + 7, z * 2.1 + y * 1.4) - .5); col.copy(pale).lerp(grey, clamp((k - .42) * 2)).lerp(rust, clamp((fbm(x * 1.7, y * 5 + z) - .56) * 3)).multiplyScalar(.72 + .62 * f); if (crack < .012) col.multiplyScalar(.55 + crack * 30); if (n < .5) col.multiplyScalar(.8 + .3 * fbm(x * 5, y * 60)).multiplyScalar(Math.sin(y * 74 + fbm(x * 2, z * 2) * 6) > .8 ? .74 : 1); return col.lerp(moss, clamp((n - .75) * 3) * clamp((fbm(x * 2.6 + 1, z * 2.6) - .46) * 6)); };
      /** One bed of the bank: a flat block with a ragged outline and worn edges. */
      const bed = (cx, cz, w, d, y, high, seed, yaw = 0, lean = 0) => {
        const n = 150, rows = [[1, -.04], [1, .1], [1.012, .26], [.996, .34], [1.012, .44], [1.008, .6], [.99, .68], [1.004, .78], [1, .9], [.988, .97], [.97, 1], [.86, 1.015], [.7, 1.02], [.5, 1.03], [.3, 1.03], [.12, 1.03]], pos = [], idx = [];
        rows.forEach(([k, h], j) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, ca = Math.cos(a), sa = Math.sin(a), e = (Math.abs(ca) ** 5 + Math.abs(sa) ** 5) ** -.2, chip = 1 + (fbm(ca * 2.6 + seed, sa * 2.6 + seed * 2) - .5) * .42 + (Math.round(fbm(ca * 6 + seed, sa * 6 + seed) * 9) / 9 - .5) * .2 * (j < 11 ? 1 : 0) + (fbm(ca * 22 + seed, sa * 22 + j * .45) - .5) * .05; pos.push(ca * e * w * k * chip, y + h * high + (j > 9 ? (fbm(ca * e * w * k * 2 + seed, sa * e * d * k * 2) - .5) * .07 + (fbm(ca * e * w * k * 9 + seed, sa * e * d * k * 9) - .5) * .02 : 0), sa * e * d * k * chip); } });
        for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); } const top = pos.length / 3; pos.push(0, y + 1.03 * high, 0); for (let i = 0; i < n; i++) idx.push(top - n + i, top, top - n + (i + 1) % n);
        const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.rotateZ(lean).rotateY(yaw).translate(cx, 0, cz); q.computeVertexNormals(); parts.push([q, lime]);
      };
      const [bx, bz] = BANK; for (const [x, z, w, d, y, h, s, a] of [[0, 0, 2.15, .82, -.1, .36, 3, .04], [-.34, -.1, 1.72, .7, .25, .2, 7, -.05], [-.7, -.2, 1.3, .66, .45, .27, 12, .08], [-.92, -.24, 1.02, .56, .72, .16, 19, -.03], [-1.12, -.34, .72, .46, .88, .2, 23, .12]]) bed(bx + x, bz + z, w, d, yb + y, h, s, a);
      for (const [x, z, w, d, h, s, a, l] of [[1.75, .72, .3, .22, .22, 31, .6, .16], [2.45, .35, .34, .26, .28, 37, 1.9, -.1], [2.35, .95, .17, .14, .13, 41, .3, 0], [-1.55, 1.02, .2, .15, .14, 43, 1.1, .1], [1.05, 1.0, .13, .1, .1, 47, 2, 0]]) bed(bx + x, bz + z, w, d, g(bx + x, bz + z) - .04, h, s, a, 0);
      // small shells look out of the broken edges
      for (const [x, y, z, s, a] of [[-1.25, .13, .86, .085, .3], [.55, .34, .61, .06, 2], [-1.0, .57, .47, .07, 4]]) { const pts = []; for (let k = 0; k <= 34; k++) { const q = k / 34, t = a - q * TAU * 2.4, w = s * Math.exp(-q * 1.9); pts.push([bx + x + Math.cos(t) * w, yb + y + Math.sin(t) * w, bz + z]); } parts.push([twig(pts, s * .24, s * .03, 7), (X, Y) => new THREE.Color('#a47a4c').multiplyScalar(.8 + .35 * Math.sin(Math.atan2(Y - yb - y, X - bx - x) * 16))]); }
      // stones that carry the loose slab
      for (const s of [-1, 1]) parts.push([lumpy(new THREE.SphereGeometry(1, 14, 10), .3, 1.4, s + 5).scale(.15, .15, .15).translate(SLAB[0] + .2 + s * .13, y0 + .17, SLAB[1] - .22), lime]); parts.push([lumpy(new THREE.SphereGeometry(1, 14, 10), .25, 1.4, 9).scale(.24, .07, .12).translate(SLAB[0] + .1, y0 + .0, SLAB[1] + .2), lime]);
      // crumbs of marl round it, grass and stonecrop on the steps
      for (let k = 0; k < 90; k++) { const a = r(0, TAU), q = Math.sqrt(R()) * .95, x = SLAB[0] + Math.cos(a) * q * 1.15, z = SLAB[1] + .2 + Math.sin(a) * q * .7; parts.push([new THREE.IcosahedronGeometry(r(.008, .026), 0).scale(1, .6, 1).rotateY(r(0, 3)).translate(x, g(x, z) + .008, z), ['#cbb98e', '#b9a375', '#ddd0ad'][k % 3]]); }
      const steps = [[1.75, .2, .27], [-1.2, .66, .27], [1.0, .1, .47], [.4, .55, .27], [.4, -.05, .74], [1.55, -.2, .27], [-.2, -.1, .9]];
      for (let k = 0; k < 190; k++) { const top = k > 80, [x, z, y] = top ? [r(-1.72, -.52), r(-.7, .02), 1.08] : (([a, b, h]) => [a + r(-.16, .16), b + r(-.05, .06), h])(steps[k % 7]), h = r(.08, .2) * (top ? 1.15 : .8), q = r(0, TAU), b = r(.02, .07); parts.push([twig([[bx + x, yb + y - .03, bz + z], [bx + x + Math.cos(q) * b * .4, yb + y + h * .6, bz + z + Math.sin(q) * b * .4], [bx + x + Math.cos(q) * b, yb + y + h, bz + z + Math.sin(q) * b]], .0055, .001, 3), ['#6d8f35', '#86a544', '#58782d', '#9ab255'][k % 4]]); }
      for (let k = 0; k < 60; k++) { const [x, z, y] = steps[(k * 3) % 7], X = bx + x + r(-.2, .2), Z = bz + z + r(-.02, .1), Y = yb + y + r(.02, .05); parts.push([new THREE.IcosahedronGeometry(r(.012, .02), 0).translate(X, Y, Z), k % 3 ? '#8fa84c' : '#f0cf3c']); }
      group.add(mesh(parts, 'fossil bank', true));
      // the slab
      for (let i = 0; i < N; i++) { const x = i % NX, y = Math.floor(i / NX), a = clamp((x - 1) / (NX - 3)) * 2 - 1, b = clamp((y - 1) / (NY - 3)) * 2 - 1, k = (Math.abs(a) ** 7 + Math.abs(b) ** 7) ** (1 / 7) || 0, m = Math.max(Math.abs(a), Math.abs(b)) || 1, s = k ? m / k : 1, t = Math.atan2(b, a), rag = 1 + (fbm(Math.cos(t) * 1.6 + 3, Math.sin(t) * 1.6) - .5) * .5 * m ** 3 + (fbm(Math.cos(t) * 5, Math.sin(t) * 5 + 3) - .5) * .07 * m ** 4; U[i] = a * s * rag * HALF; W[i] = b * s * rag * DEEP; }
      const idx = []; for (let y = 0; y < NY - 1; y++) for (let x = 0; x < NX - 1; x++) { const a = y * NX + x, b = a + 1, d = a + NX, e = d + 1; idx.push(a, b, d, b, e, d); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); q.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); q.setIndex(idx);
      slab = new THREE.Mesh(q, painted()); slab.name = 'fossil slab'; slab.receiveShadow = true; group.add(slab); lay(which); draw(); q.computeBoundingSphere();
      grit = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.009, 0), new THREE.MeshLambertMaterial({name: 'marl', color: '#c3ab7b'}), 70); grit.name = 'marl'; grit.frustumCulled = false; group.add(grit); for (let i = 0; i < 70; i++) grains.push({p: V(0, -50, 0), v: V(), left: 0});
    },
    start() { const again = clear[Math.floor(NY / 2) * NX + Math.floor(NX / 2)] > .5; run = {wait: again ? T.fall : 0, step: -1, fresh: !again, last: 0}; if (again) c.cue('trickle', 1); },
    update(t, dt, reduced) {
      const yaw = Math.PI / 2 - .2, look = {x: 2 * (SLAB[0] - .08) - stand.x, z: 2 * (SLAB[1] + 1.3) - stand.z, up: -.2}, R = Math.random;
      // crumbs trickle down over it, and below them lies another one
      if (!run.fresh) { const u = clamp(t / run.wait); for (let i = 0; i < N; i++) clear[i] = Math.min(clear[i], clamp((u * 1.5 - .1 - (.5 - W[i] / DEEP / 2)) * -4 + .5)); dirty = true; if (!reduced) for (let k = 0; k < 2; k++) toss(on((R() - .5) * HALF * 1.7, DEEP * (.9 + R() * .2), .16), V((R() - .5) * .2, 0, .5 + R() * .4), .7); if (u >= 1) { run.fresh = true; clear.fill(0); which = (which + 1) % FOSSILS.length; lay(which); } return {state: trick('gaze', .02), yaw, look, tight: 1.5 * ease(u)}; }
      t -= run.wait; if (t > T.end) return null; const near = Math.min(2.25, 1.5 + t);
      if (t < T.blow) {
        const s = t - T.brush, k = s / T.stroke, i = Math.floor(k), f = k - i;
        const w = -Math.cos(clamp(k, 0, T.strokes) * Math.PI), power = Math.sin(f * Math.PI);
        if (s > 0 && i < T.strokes) { const far = (i + f) / T.strokes; for (const [u, r] of [[-.3, .16], [-.08 + .1 * far, .19], [.1 + .14 * far, .15]]) wipe(u, .3 * w, r, dt * 2.6 * power); if (i > run.step) { run.step = i; c.cue('dig', .3); } if (!reduced && R() < .8 * power) toss(on(mix(-.25, .3, R()), .3 * w, .06), V((R() - .3) * .5, .5 + R() * .4, (i % 2 ? 1 : -1) * (.3 + R() * .5)), .8); }
        return {state: trick('sweep', {k: ease(t / .4) * (1 - ease((t - T.brush - T.strokes * T.stroke + .1) / .35)), w}), yaw: yaw + Math.PI * ease(part(t, .0, .45)) * (1 - ease(part(t, T.blow - .5, T.blow))), look, tight: near};
      }
      const s = t - T.blow, out = clamp((s - T.out) / (T.gone - T.out)); if (s > T.out && !run.blown) { run.blown = true; c.cue('blow', 1); }
      if (out > 0 && !run.clean) { const front = mix(-HALF * 1.2, HALF * 1.35, ease(out)); for (let i = 0; i < N; i++) if (U[i] < front) clear[i] = Math.min(1, clear[i] + dt * 8); dirty = true; if (!reduced) { for (let k = 0; k < 2; k++) toss(on(front, (R() - .5) * DEEP * 1.6, .03), V(1 + R(), .5 + R() * .7, (R() - .5) * .5), .8); if (t - run.last > .16) { run.last = t; const p = on(front, (R() - .5) * .4, .06); c.puff(p.x, p.y, p.z, 2); } } if (out >= 1) { run.clean = true; clear.fill(1); } }
      if (s < 3.1) return {state: trick('blow', Math.min(.5, s / 3.4)), yaw, look, tight: near};
      const m = s - 3.1; return {state: m < .9 ? trick('blow', .5 - .2 * 0) : {action: 'gesture', gesture: 'cheer', u: clamp((m - .9) / 1.75)}, yaw, look, tight: near};
    },
    stop() { if (run && !run.fresh) { clear.fill(0); which = (which + 1) % FOSSILS.length; lay(which); } run = null; },
    idle(dt) {
      const M = this.m ||= new THREE.Matrix4(); if (dirty) draw(); let any = false;
      grains.forEach((q, i) => { if (q.left > 0) { any = true; q.left -= dt; q.v.y -= 9.4 * dt; q.p.addScaledVector(q.v, dt); const y = g(q.p.x, q.p.z) + .008; if (q.p.y < y) { q.p.y = y; q.v.set(0, 0, 0); } if (q.left <= 0) q.p.y = -50; } M.makeTranslation(q.p.x, q.p.y, q.p.z); grit.setMatrixAt(i, M); }); if (any || !this.set) { grit.instanceMatrix.needsUpdate = true; this.set = true; } grit.visible = any;
    },
    renew() { clear.fill(0); which = 0; lay(0); },
    /** For the page and the tests: which one lies there. */
    get now() { return {which, clean: clear[Math.floor(NY / 2) * NX + Math.floor(NX / 2)]}; },
  };
}
