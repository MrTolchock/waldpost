/* Dachs' sett (built with the `sett` site, in small steps). The bank of earth is part of the ground (`sett` in
   terrain.js), so moss, grass and flowers grow on it as everywhere in the wood, and its face and the ground in front of
   it are bare, dug earth. Here comes what makes it a home:
   - three ways in, one at the foot of its face and two higher up in the slope, all wide enough for Fuchs (`settHoles`):
     each a short tunnel that slopes down into the dark, with a thick lip of dug earth. The tunnel is drawn before everything else and its mouth is then
     closed for the depth test only, so the ground of the bank does not cover it: one really looks into the hole;
   - a root of the old oak arching over the main way in, with fine rootlets hanging into it, and the oak's roots that
     climb out of the bank behind and grip it on both sides;
   - his bedding: a heap of dry grass airing beside the main way in, loose stalks dragged towards the hole, and the
     soil he has thrown out heaped at the side of the dug earth, with clods and stones;
   - ferns either side of the main way in, bluebells, wood anemones and grass on the bank, moss cushions, a few
     mushrooms at its foot, a fallen branch and oak leaves on the dug earth.
   `f` runs forward out of the bank (where the entrances face), `s` across it. */
import {THREE} from '../../../scene/materials.js';
import {TAU, lerp, clamp, sstep, fbm} from '../noise.js';
import {Buffer, templates} from '../tiles.js';
import {ATLAS} from './atlas.js';
import {craft, craftPictures, lumpy, BARK, STICK, WOOD, EARTH, MOSS, HAY} from './craft.js';

const SOIL = '#b98a5c', SOIL_DARK = '#55392a', STRAW = ['#e6cd94', '#d2b578', '#c3a56c', '#f0dcac'];

/** The three ways in. `o`: the middle of the lower edge of the mouth, `n`: out of the earth, `r`: across, `u`: up along the mouth
    (so the two in the slope look up as well as out); w, h: how wide and high the mouth is. */
export function settHoles(T, L) {
  const [cx, cz, yaw] = L.SETT, FX = Math.sin(yaw), FZ = Math.cos(yaw), X = (f, s) => cx + FX * f + FZ * s, Z = (f, s) => cz + FZ * f - FX * s, gy = (f, s) => T.ground(X(f, s), Z(f, s)), E = .4;
  return [[2.6, 0, 1.0, .88, 1.9, .2], [1.78, -1.42, .98, .84, 1.5, .15], [1.36, .98, .92, .88, 1.5, .14]].map(([f, s, w, h, depth, lip]) => {
    const steep = !!s, df = steep ? (gy(f - .35 + E, s) - gy(f - .35 - E, s)) / 2 / E : -1, ds = steep ? (gy(f - .35, s + E) - gy(f - .35, s - E)) / 2 / E * .8 : 0, flat = Math.hypot(df, ds), a = steep ? Math.atan(flat) : Math.PI / 2, nf = -df / flat, ns = -ds / flat;
    const n = new THREE.Vector3((FX * nf + FZ * ns) * Math.sin(a), Math.cos(a), (FZ * nf - FX * ns) * Math.sin(a)), r = new THREE.Vector3(n.z, 0, -n.x).normalize(), u = new THREE.Vector3().crossVectors(n, r), o = new THREE.Vector3(X(f, s), gy(f, s) - .03, Z(f, s)), p = new THREE.Vector3();
    // so far out that the round of the bank nowhere looks through the mouth
    if (steep) { let out = 0; for (let i = -3; i <= 3; i++) for (let j = 0; j <= 6; j++) { p.copy(o).addScaledVector(r, i / 6 * w).addScaledVector(u, j / 6 * h); out = Math.max(out, (T.ground(p.x, p.z) - p.y) * n.y); } o.addScaledVector(n, out + .03); }
    return {f, s, w, h, depth, lip, steep, o, n, r, u};
  });
}

export function settSteps(site, look, world, group, R) {
  const T = world.terrain, L = world.layout, M = look.M, steps = [() => craftPictures(look.T)], tpl = templates();
  const [cx, cz, yaw] = L.SETT, FX = Math.sin(yaw), FZ = Math.cos(yaw), SX = FZ, SZ = -FX;
  const at = (f, s) => [cx + FX * f + SX * s, cz + FZ * f + SZ * s], gy = (x, z) => T.ground(x, z), probe = {};
  const Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), C = new THREE.Color(), C2 = new THREE.Color();
  const W = craft(), ROOTS = '#8d6e56', col = h => new THREE.Color(h);
  /** Earth, darker where it is freshly dug. */
  const dirt = (g, k = 1, o = {}) => W.skin(g, EARTH, (x, y, z) => C.set(SOIL).multiplyScalar(k * (.76 + .5 * fbm(x * 1.7, z * 1.7 + y))), o);
  const mesh = (buf, material, name, cast = true) => { const g = buf.geometry(); if (!g) return null; const m = new THREE.Mesh(g, material); m.name = name; m.castShadow = cast && M.shadows; m.receiveShadow = M.shadows; group.add(m); return m; };
  const stones = new Buffer(), flora = new Buffer();
  const [tx, tz, ts] = L.TREES.find(t => t[3]?.kind === 'oak' && Math.hypot(t[0] - cx, t[1] - cz) < 5), tr = .55 + .25 * (ts - 1);   // the old oak above the sett
  const limb = (pts, r0, r1, layer, colour, o) => W.limb(pts, r0, r1, layer, colour, o);
  const facing = (f, s) => Math.atan2(FX * f + SX * s, FZ * f + SZ * s);
  /** A low, lumpy heap (thrown-out soil, a pile of hay): the top of a noisy ball, sunk a little into the ground. */
  const heap = (layer, x, z, rx, ry, rz, turn, colour, seed) => { const g = new THREE.SphereGeometry(1, 34, 12, 0, TAU, 0, Math.PI * .56), p = g.attributes.position, y0 = gy(x, z);
    for (let i = 0; i < p.count; i++) { let u = p.getX(i), v = p.getY(i), w = p.getZ(i); const k = 1 + (fbm(u * 1.7 + seed, w * 1.7 + v + seed) - .5) * .6 + (fbm(u * 5 + seed, w * 5 + v) - .5) * .18; v = Math.max(v, -.15); u *= k; w *= k; v *= k;
      const lx = u * rx, lz = w * rz, px = x + lx * Math.cos(turn) + lz * Math.sin(turn), pz = z - lx * Math.sin(turn) + lz * Math.cos(turn); p.setXYZ(i, px, Math.max(gy(px, pz) - .04, y0 + v * ry - .05), pz); }
    g.computeVertexNormals(); W.skin(g, layer, (a, b, c) => C2.copy(colour).multiplyScalar(.78 + .44 * fbm(a * 3, c * 3)), {ao: (a, b, c) => .55 + .45 * sstep(0, .2, b - gy(a, c))}); };
  /** A clod: lumpy, half in the ground. */
  const clod = (x, z, q, k = 1) => dirt(lumpy(new THREE.SphereGeometry(1, 11, 8), .28, 2.3, x * 3).scale(q * 1.35, q * .8, q).rotateY(R() * 3).translate(x, gy(x, z) + q * .22, z), k, {ao: .92});

  /* ---------- the ways in ---------- */
  // the outline of a badger's hole, seen from the front: flat floor, upright sides, a round top (counter-clockwise)
  const outline = (w, h, n = 22) => { const pts = [], side = h * .32; pts.push([-w * .5, 0], [-w * .17, -.01], [w * .17, -.01], [w * .5, 0], [w * .5, side]);
    for (let k = 1; k < n; k++) { const a = k / n * Math.PI; pts.push([Math.cos(a) * w * .5, side + Math.sin(a) * (h - side)]); }
    pts.push([-w * .5, side]); return pts; };
  const interiors = [], masks = [], oval = (w, h, n = 30) => Array.from({length: n}, (_, k) => { const a = k / n * TAU; return [Math.cos(a) * w * .5, h * .5 + Math.sin(a) * h * .5]; });
  function entrance(hole) {
    const {f, s, w, h, depth, lip, steep, o, n, r, u: up} = hole, {x: ox, y: oy, z: oz} = o, turn = Math.atan2(n.x, n.z), ofx = Math.sin(turn), ofz = Math.cos(turn), rx = r.x, rz = r.z, ring = steep ? oval(w, h) : outline(w, h), N = ring.length;
    const P = (px, py, u, drop = 0, bend = 0) => [ox + r.x * (px + bend) + up.x * py - n.x * u, oy + up.y * py - n.y * u - drop, oz + r.z * (px + bend) + up.z * py - n.z * u];
    // the tunnel: rings going in and down, narrowing and bending a little, from dark earth to black
    { const DEPTH = 6, pos = [], col = [], idx = [], mouth = new THREE.Color('#3a2616'), dark = new THREE.Color('#0b0705'), mid = steep ? h * .5 : 0;
      for (let k = 0; k <= DEPTH; k++) { const q = k / DEPTH, u = q * depth, sc = 1 - .2 * q, drop = .16 * q * q * depth, bend = .12 * q * q * (s ? -1 : 1);
        C.copy(mouth).lerp(dark, Math.pow(q, .55)); for (const [px, py] of ring) { pos.push(...P(px * sc, mid + (py - mid) * sc, u - .02, drop, bend)); col.push(C.r, C.g, C.b); } }
      for (let k = 0; k < DEPTH; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
      const end = pos.length / 3; pos.push(...P(0, h * .4, depth, .16 * depth, .12 * (s ? -1 : 1))); col.push(dark.r, dark.g, dark.b);
      for (let i = 0; i < N; i++) idx.push(DEPTH * N + i, end, DEPTH * N + (i + 1) % N);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
      interiors.push(g); }
    // the mouth, closed for the depth test only: the bank's ground behind it is not drawn there
    { const pos = [...P(0, h * .45, .03)], idx = []; for (const [px, py] of ring) pos.push(...P(px * .985, steep ? h * .5 + (py - h * .5) * .985 : py * .985 + .005, .03)); for (let i = 0; i < N; i++) idx.push(0, 1 + i, 1 + (i + 1) % N);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeBoundingSphere(); masks.push(g); }
    /* the lip: a thick, lumpy arch of dug earth round the top and sides, running back into the bank; in the slope it goes
       all the way round, thickest below, where he throws the earth out */
    { const A = steep ? 60 : 44, pos = [], idx = [], RINGS = 9, sill = h * .32, shape = steep ? u => { const a = -Math.PI / 2 - u * TAU; return [Math.cos(a) * w * .5, h * .5 + Math.sin(a) * h * .5]; } : u => { const q = u * 2 - 1, a = (1 - (q + 1) / 2) * (Math.PI + 1.1) - .55; return a < 0 ? [w * .5, sill + a / .55 * (sill + .3)] : a > Math.PI ? [-w * .5, sill - (a - Math.PI) / .55 * (sill + .3)] : [Math.cos(a) * w * .5, sill + Math.sin(a) * (h - sill)]; };
      for (let k = 0; k <= RINGS; k++) { const q = k / RINGS, u = lerp(.14, steep ? -.14 : -lip * .6, sstep(0, .35, q)) + (steep ? 1.05 : .75 + lip * .6) * sstep(.38, 1, q);   // out of the tunnel, over the lip and back into the bank
        for (let i = 0; i <= A; i++) { const j = steep ? i % A : i, [px, py] = shape(j / A), cy = steep ? h * .5 : h * .4, qy = steep ? py : Math.max(py, h * .2), d = Math.hypot(px, qy - cy) || 1, top = clamp(py / h, 0, 1), turnK = j / A * TAU, lump = (steep ? fbm(Math.cos(turnK) * 2.2 + k * .5 + f * 3, Math.sin(turnK) * 2.2 + s) : fbm(i * .32 + k * .5 + f * 3, s + k * .6)) - .5, fine = (steep ? fbm(Math.cos(turnK) * 7 + s, Math.sin(turnK) * 7 + k * 1.3) : fbm(i * 1.1, k * 1.3 + f)) - .5;
          const thick = lip * (steep ? .85 + 1.7 * sstep(.5, 0, top) : .72 + .53 * top) * sstep(0, .5, q) * (1 + lump * (steep ? 1.2 : 1.1) + fine * (steep ? .16 : .4)) - (k ? 0 : .01), sink = steep ? sstep(.5, 1, q) * .12 * (1 - top) : sstep(.45, 1, q) * .24 * h; pos.push(...P(px + px / d * thick, py + (qy - cy) / d * thick - sink, u + lump * .06)); } }
      for (let k = 0; k < RINGS; k++) for (let i = 0; i < A; i++) { const a = k * (A + 1) + i, b = a + 1, c = a + A + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); { const nn = g.attributes.normal, m = Math.floor(RINGS * .6) * (A + 1) + A / 2; if (nn.getY(m) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); } }
      const inward = (x, y, z) => (x - ox) * n.x + (y - oy) * n.y + (z - oz) * n.z, along = (x, y, z) => (x - ox) * up.x + (y - oy) * up.y + (z - oz) * up.z; W.skin(g, EARTH, (x, y, z) => C.set(SOIL).lerp(C2.set(SOIL_DARK), sstep(.02, -.14, inward(x, y, z)) * (steep ? sstep(.5, .46, Math.hypot(((x - ox) * r.x + (z - oz) * r.z) / w, along(x, y, z) / h - .5)) : sstep(h * .98, h * .9, y - oy)) * .8).multiplyScalar(.8 + .4 * fbm(x * 3, z * 3 + y * 2)), {ao: (x, y, z) => .5 + .5 * sstep(.0, .12, y - gy(x, z)), moss: (x, y, z) => steep ? sstep(h * .42, h * 1.0, along(x, y, z) + (fbm(x * 4, z * 4 + y) - .5) * .5) * sstep(.45, .52, Math.hypot(((x - ox) * r.x + (z - oz) * r.z) / w, along(x, y, z) / h - .5)) * .95 : sstep(h * .85, h * 1.15, along(x, y, z)) * sstep(.05, -.25, inward(x, y, z)) * .8}); }
    for (let k = 0; k < 5; k++) { const a = .15 + R() * (Math.PI - .3), q = lip * (.55 + R() * .5), px = Math.cos(a) * (w * .5 + q), py = h * .32 + Math.sin(a) * (h * .68 + q) - .03, v = .03 + R() * .035; W.skin(lumpy(new THREE.SphereGeometry(v, 9, 7).scale(1.2, .85, 1), .2, 20, k).rotateY(R() * 3).translate(...P(px, py, -lip * .42)), WOOD, C.set(['#8d877d', '#7c766c', '#9a9184'][k % 3]), {}); }   // little stones in the lip
    if (steep) return hole;
    // the threshold: worn soil, a few clods and stones at its sides
    for (const side of [-1, 1]) { const [x, z] = [ox + rx * side * (w * .5 + lip * .9) + ofx * .12, oz + rz * side * (w * .5 + lip * .9) + ofz * .12], sc = .1 + R() * .07, v = .78 + R() * .2;
      stones.add(tpl.pebble, {x, y: gy(x, z) - sc * .25, z, ry: R() * TAU, sx: sc * 1.3, sy: sc, sz: sc, c: C.setRGB(v, v * .97, v * .9)}); }
    for (let k = 0; k < 4; k++) { const a = (k % 2 ? 1 : -1) * (.75 + R() * .5), d = w * (.55 + R() * .5), x = ox + ofx * d * Math.cos(a) * .7 + rx * d * Math.sin(a), z = oz + ofz * d * Math.cos(a) * .7 + rz * d * Math.sin(a), q = .05 + R() * .05;
      clod(x, z, q, .85 + R() * .3); }
    return {ox, oz, oy, ofx, ofz, rx, rz, w, h, lip};
  }
  const holes = settHoles(T, L), free = (x, z, q = 0) => holes.every(o => { const a = (x - o.o.x) * o.r.x + (z - o.o.z) * o.r.z, b = (x - o.o.x) * o.n.x + (z - o.o.z) * o.n.z; return Math.abs(a) > o.w * .5 + o.lip + q || b < -.75 - q || b > .3 + q; });   // not in one of the mouths
  let main = null;
  steps.push(() => {
    main = entrance(holes[0]); entrance(holes[1]); entrance(holes[2]);
    // inside first, then the closed mouths: everything else is drawn after them
    const inside = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}), seal = new THREE.MeshBasicMaterial({colorWrite: false, side: THREE.DoubleSide});
    interiors.forEach((g, k) => { const m = new THREE.Mesh(g, inside); m.name = 'sett tunnel ' + k; m.renderOrder = -2; group.add(m); });
    masks.forEach((g, k) => { const m = new THREE.Mesh(g, seal); m.name = 'sett mouth ' + k; m.renderOrder = -1; group.add(m); });
  });

  /* ---------- roots of the old oak ---------- */
  steps.push(() => {
    const bark = col(ROOTS), toward = Math.atan2(cz - tz, cx - tx);
    // they climb out of the bank behind and grip it on both sides, sinking in where they end
    for (const [da, len, r0, wave] of [[-.95, 2.6, .22, .22], [-.2, 2.2, .26, -.18], [.75, 2.8, .2, .25]]) {
      const a = toward + da, pts = [];
      for (let k = 0; k <= 12; k++) { const q = k / 12, d = tr * .75 + q * len, side = Math.sin(q * Math.PI * 1.3) * wave, x = tx + Math.cos(a) * d - Math.sin(a) * side, z = tz + Math.sin(a) * d + Math.cos(a) * side, r = lerp(r0, .03, q);
        pts.push(new THREE.Vector3(x, gy(x, z) + r * .35 + .32 * (1 - Math.min(1, q * 4)) ** 2 - .06 * q, z)); }
      limb(pts, r0, .03, BARK, bark, {sides: 11, seg: 22, rough: .09, seed: da * 7, moss: .62, ao: (x, y, z) => .45 + .55 * sstep(-.02, .14, y - gy(x, z))}); }
    // thinner ones lie bare on the dug face, where the rain has washed the earth away
    for (const [s0, s1, f0, f1, q] of [[-.42, -.5, .1, 1.75, .1], [.22, .46, .1, 1.8, .11], [-.1, -.24, .7, 1.8, .06], [1.45, 2.25, -.5, 1.65, .1], [-1.4, -2.7, -.5, 1.15, .09], [.42, .2, .9, 1.85, .05]]) {
      const pts = Array.from({length: 9}, (_, k) => { const u = k / 8, [x, z] = at(lerp(f0, f1, u), lerp(s0, s1, u * u * .4 + u * .6) + Math.sin(u * 8 + s0 * 5) * .09); return new THREE.Vector3(x, gy(x, z) + q * (.35 - .75 * u ** 3 - 1.7 * Math.max(0, 1 - u * 5) ** 2), z); });
      limb(pts, q, q * .25, BARK, bark, {sides: 8, seg: 18, rough: .12, seed: s0 * 9, moss: .25, ends: [null, 'soft'], ao: (x, y, z) => .45 + .55 * sstep(-.03, .07, y - gy(x, z))});
      const p = pts[4], [ex, ez] = at(lerp(f0, f1, .85), lerp(s0, s1, .55) + (s0 > 0 ? -.35 : .4)); limb([p, new THREE.Vector3((p.x + ex) / 2, gy((p.x + ex) / 2, (p.z + ez) / 2) + q * .15, (p.z + ez) / 2), new THREE.Vector3(ex, gy(ex, ez) - .03, ez)], q * .45, .008, BARK, bark, {sides: 6, seg: 8}); }
    // and a few stones stick out of it
    for (let k = 0; k < 11; k++) { const [x, z] = at(.9 + R() * 1.5, (R() - .5) * 3.4); T.sett(x, z, probe); if (probe.dug < .25 || !free(x, z, .08)) continue; const q = .035 + R() * .06; W.skin(lumpy(new THREE.SphereGeometry(q, 11, 8).scale(1.25, .8, 1), .2, 12, k).rotateY(R() * 3).translate(x, gy(x, z) + q * .15, z), WOOD, C.set(['#857d70', '#766f64', '#918878'][k % 3]).clone(), {ao: .85}); }
    // the root over the main way in: out of the bank on one side, over the lip, back into it on the other (short of the hole next to it)
    const {ox, oz, oy, ofx, ofz, rx, rz, w, h, lip} = main, over = [];
    // over the entrance, and at both ends slowly down into the earth, before the hole beside it
    for (let k = 0; k <= 12; k++) { const q = k / 12, across = lerp(-w * .5 - lip - .42, w * .5 + lip + .5, q), sunk = .3 * Math.max(0, 1 - Math.min(q, 1 - q) * 4) ** 1.3, back = .2 + .55 * (1 - Math.sin(q * Math.PI)), x = ox + rx * across - ofx * back, z = oz + rz * across - ofz * back;
      over.push(new THREE.Vector3(x, Math.max(gy(x, z) - .02, oy + (h + lip * 1.05) * Math.pow(Math.sin(q * Math.PI), .7) + .03) - sunk, z)); }
    limb(over, .135, .085, BARK, bark, {sides: 11, seg: 20, rough: .1, seed: 3, moss: .5});
    { const m = over[4], e = over[8]; for (const [p, sx, l] of [[m, -1, .34], [e, 1, .42]]) limb([p, new THREE.Vector3(p.x + rx * sx * l * .5 + ofx * .1, p.y - .08, p.z + rz * sx * l * .5 + ofz * .1), new THREE.Vector3(p.x + rx * sx * l + ofx * .13, p.y - .3, p.z + rz * sx * l + ofz * .13)], .05, .012, BARK, bark, {sides: 7, seg: 8, ends: [null, 'soft']}); }
    // fine rootlets hanging down into the mouth
    for (const [across, len] of [[-.24, .15], [-.16, .24], [-.05, .13], [.05, .28], [.13, .12], [.2, .2], [.29, .12]]) { const x = ox + rx * across - ofx * .05, z = oz + rz * across - ofz * .05, y = oy + h + .02;
      limb([new THREE.Vector3(x, y, z), new THREE.Vector3(x + rx * .02 + ofx * .03, y - len * .5, z + rz * .02 + ofz * .03), new THREE.Vector3(x - rx * .02 + ofx * .02, y - len, z - rz * .02 + ofz * .02)], .011, .003, STICK, bark, {sides: 4}); }
  });

  /* ---------- bedding, spoil and what lies about ---------- */
  steps.push(function* () {
    // the heap of dry grass he airs in the sun: a soft heap under a tangle of stalks
    const [hx, hz] = at(...L.SETT_HEAPS.hay), hy = gy(hx, hz);
    heap(HAY, hx, hz, .64, .4, .54, yaw + .4, col('#e2c88c'), 5);
    for (let k = 0; k < 170; k++) { if (k % 20 === 0) yield; const a = R() * TAU, d = Math.sqrt(R()), u = Math.cos(a) * d, v = Math.sin(a) * d, y = .36 * Math.sqrt(Math.max(0, 1 - d * d)) - .03, x = hx + u * .6 * Math.cos(yaw + .4) + v * .5 * Math.sin(yaw + .4), z = hz - u * .6 * Math.sin(yaw + .4) + v * .5 * Math.cos(yaw + .4);
      const dir = R() * TAU, l = .22 + R() * .32, lift = R() < .2 ? 1 + R() : (R() - .3) * .6, c = C.set(STRAW[(R() * STRAW.length) | 0]).multiplyScalar(.85 + R() * .3);
      limb([new THREE.Vector3(x - Math.cos(dir) * l * .5, hy + y - lift * l * .5, z - Math.sin(dir) * l * .5), new THREE.Vector3(x, hy + y + .015, z), new THREE.Vector3(x + Math.cos(dir) * l * .5, hy + y + lift * l * .5, z + Math.sin(dir) * l * .5)], .009, .005, WOOD, c, {sides: 3, seg: 2, rough: 0}); }
    // loose stalks dragged towards the main way in
    for (let k = 0; k < 26; k++) { const q = R(), [x, z] = at(lerp(2.5, 2.95, q) + (R() - .5) * .5, lerp(1.85, .45, q) + (R() - .5) * .35), dir = R() * TAU, l = .18 + R() * .25, y = gy(x, z) + .012;
      limb([new THREE.Vector3(x - Math.cos(dir) * l * .5, y, z - Math.sin(dir) * l * .5), new THREE.Vector3(x + Math.cos(dir) * l * .5, y + .01, z + Math.sin(dir) * l * .5)], .008, .005, WOOD, C.set(STRAW[k % 4]), {sides: 3, seg: 1, rough: 0}); }
    yield;
    // the soil he has thrown out, heaped at the side of the dug earth, with clods
    { const [sx, sz] = at(...L.SETT_HEAPS.spoil); heap(EARTH, sx, sz, .74, .46, .6, yaw - .5, col('#bd8f62'), 11); heap(EARTH, sx + FX * .55 - SX * .4, sz + FZ * .55 - SZ * .4, .44, .26, .38, yaw + .4, col('#ad7f54'), 17);
      for (let k = 0; k < 13; k++) { const a = R() * TAU, d = .5 + R() * .9, x = sx + Math.cos(a) * d, z = sz + Math.sin(a) * d * .8, r = .035 + R() * .06; clod(x, z, r, .8 + R() * .35); } }
    // stones in the dug earth and one big one beside it
    for (const [f, s, sc] of [[3.15, .7, .16], [2.25, 1.05, .12], [3.7, -.35, .13], [2.9, -2.75, .38], [1.1, 2.75, .3]]) { const [x, z] = at(f, s), v = .8 + R() * .15;
      stones.add(sc > .25 ? tpl.stone : tpl.pebble, {x, y: gy(x, z) - sc * .3, z, ry: R() * TAU, sx: sc * 1.2, sy: sc * .8, sz: sc, c: C.setRGB(v, v * .97, v * .92)}); }
    yield;
    // a fallen oak branch with a side twig
    { const [bx, bz] = at(3.9, 2.3), a = yaw + 1.9, l = 1.6, pts = [0, .5, 1].map(q => { const x = bx + Math.sin(a) * l * (q - .5), z = bz + Math.cos(a) * l * (q - .5); return new THREE.Vector3(x, gy(x, z) + .05, z); });
      limb(pts, .055, .032, STICK, col('#97826c'), {sides: 8, seg: 5, ends: ['cut', 'gnawed'], moss: .5}); const m = pts[1]; limb([m, new THREE.Vector3(m.x + Math.sin(a + .8) * .45, m.y + .06, m.z + Math.cos(a + .8) * .45)], .025, .01, STICK, col('#97826c'), {sides: 6}); }
    // mushrooms at the bank's foot, among the roots
    for (const [f, s, n, red] of [[-.6, -3.2, 3, false], [.4, 3.05, 2, false], [-2.6, 2.3, 4, false], [1.2, -3.0, 1, true]]) for (let k = 0; k < n; k++) {
      const [x, z] = at(f + (R() - .5) * .5, s + (R() - .5) * .5), sc = (.55 + R() * .5) * (k ? .8 : 1.1), y = gy(x, z) - .01;
      stones.add(tpl.stem, {x, y, z, ry: R() * TAU, sx: sc, sy: sc, sz: sc}); stones.add(tpl.cap, {x, y, z, ry: R() * TAU, sx: sc, sy: sc, sz: sc, c: red ? C.set('#c8352a') : C.set(k % 2 ? '#b07d48' : '#8a5a2e')}); }
  });

  /* ---------- what grows on and round the bank ---------- */
  steps.push(() => {
    const fern = (x, z, sc) => flora.add(tpl.fern, {x, y: gy(x, z) - .02, z, ry: R() * TAU, sx: sc, sy: sc, sz: sc, cell: ATLAS.fern, up: true, c: C.setHSL(.25, .38, .6 + R() * .08)});
    // ferns either side of the main way in, and at the bank's shoulders
    for (const [f, s, sc] of [[2.45, -1.5, .72], [2.3, 1.62, .66], [1.0, -2.4, .8], [.3, 2.75, .95], [-1.6, -2.9, .85], [-2.2, 2.5, .9]]) { const [x, z] = at(f, s); fern(x, z, sc * (.9 + R() * .2)); }
    // on the bank: bluebells in clumps, wood anemones, tufts of grass, moss cushions (never on the dug earth)
    // how something flat has to be turned to lie along the slope there
    const lies = (x, z) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(gy(x - .15, z) - gy(x + .15, z), .3, gy(x, z - .15) - gy(x, z + .15)).normalize());
    const onBank = (x, z) => { T.sett(x, z, probe); return probe.rn < .95 && probe.dug < .2; };
    for (let k = 0; k < 220; k++) { const a = R() * TAU, d = Math.sqrt(R()) * 4.2, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!onBank(x, z) || Math.hypot(x - tx, z - tz) < tr + .35) continue;
      const y = gy(x, z), q = R(), drift = fbm(x * .8 + 3, z * .8);
      if (q < .42) { if (drift > .55) flora.add(tpl.bell, {x, y, z, ry: R() * TAU, sx: .8 + R() * .3, sy: .85 + R() * .3, sz: .8, cell: ATLAS.bell, up: true});   // bluebells in drifts, wood anemones, a few primroses and campions
        else { const [cell, sc] = drift > .42 ? [ATLAS.daisy, .62] : drift > .33 ? [ATLAS.buttercup, .55] : [ATLAS.campion, .6]; flora.add(tpl.flower, {x, y: y + .02, z, ry: R() * TAU, sx: sc + R() * .25, sy: sc + R() * .3, sz: sc, cell, up: true}); } }
      else if (q < .78 && Math.hypot(gy(x + .2, z) - gy(x - .2, z), gy(x, z + .2) - gy(x, z - .2)) > .2) continue;   // a tuft would hang in the air on the steep part
      else if (q < .78) flora.add(tpl.grass, {x, y: y - .02, z, ry: R() * TAU, sx: .7 + R() * .5, sy: .6 + R() * .6, sz: .7 + R() * .5, cell: ATLAS.grass, up: true, c: C.setRGB(.78, .86, .62).multiplyScalar(.9 + R() * .2)});
      else if (q < .88) W.skin(lumpy(new THREE.SphereGeometry(1, 14, 7, 0, TAU, 0, Math.PI / 2), .14, 2, k).scale(.18 + R() * .2, .07 + R() * .05, .15 + R() * .18).rotateY(R() * 3).applyQuaternion(lies(x, z)).translate(x, y - .02, z), MOSS, C.set(R() < .5 ? '#5f7434' : '#74863f'), {ao: (a, b) => .6 + .4 * sstep(y - .02, y + .05, b)});
      else { const sc = .5 + R() * .5; flora.add(tpl.flat, {x, y: y + .025, z, ry: R() * TAU, sx: sc, sy: 1, sz: sc, cell: ATLAS.clover, up: true}); } }
    // oak leaves fallen on the dug earth, more at its edges
    for (let k = 0; k < 22; k++) { const [x, z] = at(2.3 + R() * 2.6, (R() - .5) * 4.6); T.sett(x, z, probe); if (probe.dug < .3 || Math.hypot(x - main.ox, z - main.oz) < .6) continue; const sc = .3 + R() * .35;
      flora.add(tpl.flat, {x, y: gy(x, z) + .03, z, ry: R() * TAU, sx: sc, sy: 1, sz: sc, cell: ATLAS.litter, up: true}); }
  }, () => { group.add(W.mesh(look, 'sett')); mesh(stones, M.rock, 'sett stones'); mesh(flora, M.plants, 'sett plants', false); });
  return steps;
}
