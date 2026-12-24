/* The rock of the cave (layout CAVE), from within. Passage, hall, columns, great stalactites, alcoves and the shaft of
   daylight are one body of rock: how far every point is from the open air is worked out on a quarter-metre grid
   (`caveField` gives the floor and the ceiling, `hollow` the rest), and one smooth skin is laid through it (surface nets).
   The light of the crystals, mushrooms, lake and daylight is worked out once for every point of that skin: how strong, what
   colour, from where, and what stands in its way; the shader lays the relief of the rock into it (T.crag, big/mountain.js).
   On top come the lights that move: Fuchs' lantern, moss that lights up under his feet, the net of light from the lake.
   The daylight is the one strong light; crystals, water and moss only give back what falls on them, as in a real cave. */
import {THREE} from '../../../scene/materials.js';
import {TAU, clamp, lerp, sstep, vnoise, fbm} from '../noise.js';
import {foxView} from '../textures.js';
import {RELIEF} from './mountain.js';

const v4 = (...a) => new THREE.Vector4(...a), v3 = (...a) => new THREE.Vector3(...a);
/** What the cave's shaders share with the forest (forest3d.js, big/cave-life.js): the time; the daylight outside; `inside`: 0 while
    Fuchs is in the open, 1 in the cave; the lantern [x, y, z, strength] and how it has turned; the moss that is awake (a picture over the cave: `field`
    its corner and size); where the daylight falls [x, z, radius, strength]; the height of the lake; the paintings and where they are. */
export const caveLight = {time: {value: 0}, day: {value: new THREE.Color(1, .93, .8)}, inside: {value: 0}, lamp: {value: v4(0, -99, 0, 0)}, turn: {value: 0},
  moss: {value: null}, field: {value: v4(0, 0, 1, 1)}, beam: {value: v4(0, 0, 1, 1)}, lake: {value: -99}, paint: {value: null}, dots: {value: 800}, wake: {value: v4(0, 0, 99, 0)}, wall: {value: v4(0, 0, 1, 0)}, wallY: {value: v4(0, 1, 0, 0)}};
/** Rock crystal, smoky quartz and honey-coloured calcite; amethyst, deep and pale, only in the hidden chamber (big/geode.js). */
export const HUES = [[.72, .86, .9], [.7, .64, .7], [.88, .72, .5], [.36, .2, .56], [.6, .48, .72]];
export const HAZE = 'vec3(.0075,.0105,.0145)';

/* ---------- shape ---------- */
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; }, smin = (a, b, k) => -smax(-a, -b, k);
const fields = new WeakMap();
/** Floor, ceiling and terraces of the cave as functions of the place. */
export function caveField(world, top) {
  if (fields.has(world)) return fields.get(world);
  const T = world.terrain, C = world.layout.CAVE, cv = {}, {from: [su, sv], to: [tu, tv], high} = C.steps, run = Math.hypot(tu - su, tv - sv), N = 2;
  const F = {
    hall: s => sstep(24.5, 31.5, s),
    /** The terraces the water runs down over: {y: their height above the floor, pool: the level of the water in them, k: 0 outside … 1, edge: 1 on a rim}. */
    steps(x, z, o = {}) {
      const u = x - C.x, v = C.z - z, a = Math.atan2(v - sv, u - su), d = Math.hypot(u - su, v - sv) * (1 + .07 * Math.sin(a * 6 + 1) + (fbm(u * .8 + 2, v * .8) - .5) * .5), t = d / run; o.y = o.pool = o.k = o.edge = 0; if (t >= 1.02) return o;
      const q = Math.max(0, (1 - t) * N), i = Math.min(N - 1, Math.floor(q)), f = q - i, h = high / N; o.k = Math.min(1, (1.02 - t) * 12); o.edge = sstep(.7, .78, f) * sstep(1, .9, f); o.lip = sstep(.24, .1, f);
      o.y = h * (i + sstep(.72, .97, f)) * o.k + .075 * o.lip * sstep(0, .06, f + .03) * o.k; o.pool = h * i + .055; return o;
    },
    floor: (x, z) => T.ground(x, z) + .03,
    ceil(x, z) {
      T.cave(x, z, cv); const d = Math.max(0, .05 - cv.sd), hall = F.hall(cv.s), mouth = sstep(C.open + 3.2, C.open + .2, cv.v), spring = sstep(5, 1.8, Math.hypot(x - C.x - su, C.z - z - sv)), wall = lerp(lerp(1.55, 2.4, hall) + .5 * fbm(x * .5 + 1, z * .5) + 3.4 * spring, .35, mouth), crown = lerp(lerp(3.15, 8.7, hall) + (fbm(x * .23, z * .23 + 5) - .5) * lerp(.7, 2, hall), 2.85, mouth);
      const t = Math.min(1, d / lerp(lerp(1.9, 5.8, hall), 2.3, mouth)), arch = Math.sqrt(1 - (1 - t) * (1 - t)), lake = Math.max(0, T.ground(C.x, C.z) - C.sink - T.ground(x, z));
      const y = T.ground(x, z) + lake * hall + .03 + wall + (crown - wall) * arch + (fbm(x * .9 + 7, z * .9) - .5) * lerp(.6, 1.1, hall) * arch * (1 - mouth) + (fbm(x * 2.3, z * 2.3 + 4) - .5) * .18 * (1 - .6 * mouth);
      return Math.min(y, top(x, z) - .45);
    },
  };
  fields.set(world, F); return F;
}

/** The skin of the hollow: positions, normals and triangles, and `rock(x, y, z)`, how deep in the rock a point is (< 0: air). */
export function* hollow(world, top) {
  const T = world.terrain, C = world.layout.CAVE, B = T.cave.bounds, F = caveField(world, top), H = .25, st = {}, cv = {};
  const x0 = C.x + B.u0 - .5, z1 = C.z - C.open + H, z0 = C.z - B.v1 - .5, nx = Math.ceil((C.x + B.u1 + .5 - x0) / H) + 1, nz = Math.ceil((z1 - z0) / H) + 1, base = T.ground(C.x, C.z), y0 = base - C.sink - 2.1, ny = Math.ceil((13.6) / H) + 1;
  const val = new Float32Array(nx * ny * nz).fill(2), at = (i, j, k) => i + nx * (j + ny * k), zOf = k => z1 - k * H;   // k runs into the hill
  const cols = C.columns.map(([u, v, r]) => ({x: C.x + u, z: C.z - v, r})), tites = C.tites.map(([u, v, r, l]) => ({x: C.x + u, z: C.z - v, r, l})), mites = C.mites.map(([u, v, h]) => ({x: C.x + u, z: C.z - v, h, r: .16 + h * .2}));
  const sky = {x: C.x + C.light[0], z: C.z - C.light[1], r: C.light[2]}, crack = {x: C.x + C.crack[0], z: C.z - C.crack[1]};
  for (const t of tites) t.y = F.ceil(t.x, t.z); for (const m of mites) m.y = F.floor(m.x, m.z); for (const c of cols) { c.a = F.floor(c.x, c.z); c.b = F.ceil(c.x, c.z); } { crack.yaw = C.crack[2]; crack.out = [Math.sin(crack.yaw), Math.cos(crack.yaw)]; crack.y = F.floor(crack.x + crack.out[0], crack.z + crack.out[1]); }
  for (let k = 0; k < nz; k++) { if (k % 4 === 3) yield;
    for (let i = 0; i < nx; i++) {
      const x = x0 + i * H, z = zOf(k); T.cave(x, z, cv); const nearCrack = Math.hypot(x - crack.x, z - crack.z) < 2.6; if (cv.sd > 1 && !nearCrack) continue;
      const sd = cv.sd, hall = F.hall(cv.s), mouth = sstep(C.open + 3.4, C.open + 1, cv.v), rough = 1 - mouth, floor = F.floor(x, z) + F.steps(x, z, st).y - .04 * st.k, ceil = F.ceil(x, z), tall = ceil - floor;
      const fold = (vnoise(x * 1.7 + 3, z * 1.7) - .5) * .5 + (vnoise(x * 4.1, z * 4.1 + 8) - .5) * .2, wide = (fbm(x * .3 + 6, z * .3) - .5) * .9 * hall, bed = fbm(x * .22, z * .22 + 9) * 4;
      const hang = Math.max(0, vnoise(x * 1.15 + 8, z * 1.15) - .52) * (.9 + 2.6 * hall) * rough, dist = Math.hypot(x - sky.x, z - sky.z), near = [cols, mites, tites].map(l => l.filter(q => Math.hypot(x - q.x, z - q.z) < 1.9));
      for (let j = 0; j < ny; j++) {
        const y = y0 + j * H, t = clamp((y - floor) / (tall || 1), 0, 1), low = sstep(0, .9, y - floor);
        const beds = (vnoise(y * 1.5 + bed, x * .24 + z * .2) - .5) * .5 * low, belly = Math.sin(t * Math.PI) * lerp(.35, .55, hall) * rough;
        let d = sd - .16 * rough - belly + (fold * lerp(.35, 1, low) + beds) * rough - wide * low;
        d = smax(d, y - ceil + hang * sstep(.3, 1, t), .06 + .95 * rough); d = smax(d, floor - y, .3);
        // columns, stalagmites and the great stalactites: grown rock, with folds down its sides
        for (const c of near[0]) { const e = Math.hypot(x - c.x, z - c.z), q = clamp((y - c.a) / (c.b - c.a), 0, 1), a = Math.atan2(z - c.z, x - c.x), r = c.r * (1 + 1.5 * sstep(.22, 0, q) + 2.1 * sstep(.62, 1, q) + .1 * Math.sin(a * 7 + q * 5) + .16 * Math.sin(q * 17 + c.x)); d = smax(d, r - e, .3); }
        for (const m of near[1]) { const e = Math.hypot(x - m.x, z - m.z), q = (y - m.y) / m.h; if (q < 1.25) d = smax(d, Math.min(m.r * (1.25 - .85 * Math.max(0, q)) * (1 + .1 * Math.sin(q * 14)) - e, (1.12 - q) * m.h), .22); }
        for (const s of near[2]) { const e = Math.hypot(x - s.x, z - s.z), q = (s.y - y) / s.l, a = Math.atan2(z - s.z, x - s.x); if (q < 1.2) d = smax(d, s.r * (1.9 * sstep(.2, -.1, q) + Math.pow(Math.max(0, 1 - Math.max(0, q)), .75) * (1 + .1 * Math.sin(a * 6 + q * 3) + .1 * Math.sin(q * 21))) - e, .3); }
        // the cleft the daylight falls through
        if (dist < 3.4 && y > ceil - 2.2) d = smin(d, smax(dist + (vnoise(y * .9, Math.atan2(z - sky.z, x - sky.x) * 1.4 + 9) - .5) * .7 - sky.r, ceil - 1.4 - y, .5), .9);
        // the door to the crystal chamber: an arch as high as Fuchs with his ears, wider where it meets the hall, and a passage behind it
        if (nearCrack) { const ex = x - crack.x, ez = z - crack.z, out = ex * crack.out[0] + ez * crack.out[1], side = ex * crack.out[1] - ez * crack.out[0], wide = .86 + .55 * sstep(-.1, 1, out), arch = (Math.hypot(side / wide, Math.max(0, y - crack.y) / (2.0 + .4 * sstep(-.1, 1, out))) - 1) * .8; d = smin(d, smax(arch, Math.max(out - 1.3, -1.6 - out), .1), .12); d = smax(d, crack.y - y, .08); }
        val[at(i, j, k)] = d;
      }
    } }
  yield;
  /* surface nets: one point in every cell the skin runs through, a quad for every edge it crosses */
  const cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [], q8 = new Float32Array(8), zEnd = C.z - C.open;
  for (let k = 0; k < nz - 1; k++) { if (k % 6 === 5) yield; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = at(i, j, k), Y = nx, Z = nx * ny; q8[0] = val[a]; q8[1] = val[a + 1]; q8[2] = val[a + Y]; q8[3] = val[a + Y + 1]; q8[4] = val[a + Z]; q8[5] = val[a + Z + 1]; q8[6] = val[a + Z + Y]; q8[7] = val[a + Z + Y + 1];
    let m = 0; for (let n = 0; n < 8; n++) if (q8[n] < 0) m |= 1 << n; if (m === 0 || m === 255) continue;
    let px = 0, py = 0, pz = 0, c = 0; const cut = (p, q, ax, ay, az, dx, dy, dz) => { if ((q8[p] < 0) === (q8[q] < 0)) return; const t = q8[p] / (q8[p] - q8[q]); px += ax + dx * t; py += ay + dy * t; pz += az + dz * t; c++; };
    cut(0, 1, 0, 0, 0, 1, 0, 0); cut(2, 3, 0, 1, 0, 1, 0, 0); cut(4, 5, 0, 0, 1, 1, 0, 0); cut(6, 7, 0, 1, 1, 1, 0, 0); cut(0, 2, 0, 0, 0, 0, 1, 0); cut(1, 3, 1, 0, 0, 0, 1, 0); cut(4, 6, 0, 0, 1, 0, 1, 0); cut(5, 7, 1, 0, 1, 0, 1, 0); cut(0, 4, 0, 0, 0, 0, 0, 1); cut(1, 5, 1, 0, 0, 0, 0, 1); cut(2, 6, 0, 1, 0, 0, 0, 1); cut(3, 7, 1, 1, 0, 0, 0, 1);
    cell[a] = pos.length / 3; pos.push(x0 + (i + px / c) * H, y0 + (j + py / c) * H, Math.min(zEnd, zOf(k + pz / c)));
  } }
  yield;
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) { if (k % 6 === 5) yield; for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = at(i, j, k), s = val[a] < 0, Y = nx, Z = nx * ny;   // (z runs backwards, so the turns are the mirror's)
    if (s !== val[a + 1] < 0) quad(cell[a - Y - Z], cell[a - Z], cell[a], cell[a - Y], !s);
    if (s !== val[a + Y] < 0) quad(cell[a - 1 - Z], cell[a - 1], cell[a], cell[a - Z], !s);
    if (s !== val[a + Z] < 0) quad(cell[a - 1 - Y], cell[a - Y], cell[a], cell[a - 1], !s);
  } }
  yield;
  const rock = (x, y, z) => { const i = (x - x0) / H, j = (y - y0) / H, k = (z1 - z) / H, a = Math.floor(i), b = Math.floor(j), c = Math.floor(k); if (a < 0 || b < 0 || c < 0 || a >= nx - 1 || b >= ny - 1 || c >= nz - 1) return z > z1 - .1 ? -2 : 2; const u = i - a, v = j - b, w = k - c, p = at(a, b, c), Y = nx, Z = nx * ny;
    return lerp(lerp(lerp(val[p], val[p + 1], u), lerp(val[p + Y], val[p + Y + 1], u), v), lerp(lerp(val[p + Z], val[p + Z + 1], u), lerp(val[p + Z + Y], val[p + Z + Y + 1], u), v), w); };
  const nor = new Float32Array(pos.length), E = .16; for (let n = 0; n < pos.length; n += 3) { if (n % 6000 === 5997) yield; const x = pos[n], y = pos[n + 1], z = Math.min(pos[n + 2], z1 - H - .05), gx = rock(x + E, y, z) - rock(x - E, y, z), gy = rock(x, y + E, z) - rock(x, y - E, z), gz = rock(x, y, z + E) - rock(x, y, z - E), l = Math.hypot(gx, gy, gz) || 1; nor[n] = -gx / l; nor[n + 1] = -gy / l; nor[n + 2] = -gz / l; }
  return {pos: new Float32Array(pos), nor, idx: new Uint32Array(idx), rock, F, sky, crack};
}

/* ---------- light ---------- */
/** Works out the light at a point: o = [r, g, b of the glow, daylight, x, y, z of where most of it comes from, open to the air]. */
export function lightOf(world, {rock, F, sky}) {
  const T = world.terrain, C = world.layout.CAVE, at = (u, v) => [C.x + u, C.z - v], L = [], cs = {}, mouthS = T.cave(C.x, C.z - C.open).s, hallY = T.ground(C.x, C.z) - C.sink;
  const add = (x, y, z, c, R, I, day = 0) => L.push({x, y, z, c, R, I, day});
  for (const [u, v, r] of C.crystals) { const [x, z] = at(u, v); add(x, F.floor(x, z) + .5 + r * .8, z, [.62, .66, .68], 1.4 + r * 1.6, .34); }
  for (const [u, v] of C.mushrooms) { const [x, z] = at(u, v); add(x, F.floor(x, z) + .25, z, [.5, .66, .46], .7, .16); }
  { const [x, z] = at(C.pool[0], C.pool[1]); for (const [a, b] of [[-2.6, 0], [2.4, 1.2], [.4, -2.2]]) add(x + a, hallY + .35, z - b, [.3, .5, .52], 2.6, .22); }
  { const [x, z] = at(...C.steps.from); add(x + .3, hallY + C.steps.high + .9, z + 1.1, [.5, .6, .62], 2.2, .3); }
  { const [x, z] = at(C.crack[0], C.crack[1]), a = Math.sin(C.crack[2]), b = Math.cos(C.crack[2]); add(x - a * .7, hallY + .9, z - b * .7, [.8, .7, .78], 1.6, 1.0); add(x + a * .6, hallY + .8, z + b * .6, [.72, .66, .78], 2.6, .45); }   // the light of the crystal chamber falls out through its door
  add(sky.x, hallY + .8, sky.z, null, 5.4, 0, .5); add(sky.x, hallY + 3.6, sky.z, null, 6.5, 0, .26); add(sky.x, hallY + 7.2, sky.z, null, 2.6, 0, .7); add(sky.x - 4, hallY + 7.5, sky.z + 2, [.3, .56, .62], 5, .2);   // the glow-worms: a breath of blue under the roof
   add(C.x, T.ground(C.x, C.z) + 1.5, C.z - C.open + 1.4, null, 3.2, 0, 1.5);
  const mouth = L.length - 1;
  return function light(x, y, z, nx, ny, nz, o) {
    let r = 0, g = 0, b = 0, d0 = 0, lx = 0, ly = .0001, lz = 0;
    for (let n = 0; n < L.length; n++) { const l = L[n], dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz, lim = l.R * 3.6; if (d2 > lim * lim) continue;
      const d = Math.sqrt(d2) || 1e-3, face = (nx * dx + ny * dy + nz * dz) / d, w = .3 + .7 * Math.max(0, face), q = d / l.R; let k = w / (1 + 2.4 * q * q) * (1 - d / lim) ** 2; if (k < .004) continue;
      // what stands in the way
      let dark = 0; const from = .32, steps = Math.min(12, Math.ceil(d / .45)); for (let s = 1; s < steps; s++) { const t = s / steps, e = rock(x + nx * from + (dx - nx * from) * t, y + ny * from + (dy - ny * from) * t, z + nz * from + (dz - nz * from) * t); if (e > 0 && t < 1 - .5 / d) dark += Math.min(1, e * 4 + .35); } k *= Math.max(.1, 1 - dark * .45);
      if (n === mouth) { T.cave(x, z, cs); k *= Math.exp(-Math.max(0, cs.s - mouthS - 1) / 5.5); }
      let e; if (l.day) { e = l.day * k; d0 += e; } else { e = l.I * k; r += l.c[0] * e; g += l.c[1] * e; b += l.c[2] * e; } lx += dx / d * e; ly += dy / d * e; lz += dz / d * e; }
    let ao = 1; for (const [h, k] of [[.35, .3], [.8, .28], [1.7, .22], [3.2, .16]]) ao -= k * clamp((h * .8 + rock(x + nx * h, y + ny * h, z + nz * h)) / (h * .8), 0, 1.2);
    ao = clamp(ao, .12, 1); const m = Math.hypot(lx, ly, lz) || 1; o[0] = r * ao; o[1] = g * ao; o[2] = b * ao; o[3] = d0 * ao; o[4] = lx / m; o[5] = ly / m; o[6] = lz / m; o[7] = ao;
  };
}

/** Gives a geometry (position, normal, color) its light, and `ex` [wet, moss, near the lake, 0…1 how thin it is, -1: never let through]; `more(x, y, z, n, o)` may set ex. */
export function* lit(g, light, more) {
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, gl = new Float32Array(N * 4), ld = new Float32Array(N * 4), ex = new Float32Array(N * 4), o = new Float32Array(8), e = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) { if (i % 160 === 159) yield; light(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), o); gl.set(o.subarray(0, 4), i * 4); ld.set(o.subarray(4, 8), i * 4); e[0] = .4; e[1] = e[2] = e[3] = 0; more?.(p.getX(i), p.getY(i), p.getZ(i), n.getY(i), e); ex.set(e, i * 4); }
  g.setAttribute('gl', new THREE.BufferAttribute(gl, 4)); g.setAttribute('ld', new THREE.BufferAttribute(ld, 4)); g.setAttribute('ex', new THREE.BufferAttribute(ex, 4)); return g;
}

/* ---------- shaders ---------- */
export const NET = 'float net(vec2 p,float t){vec2 q=p+.35*vec2(sin(p.y*2.1+t*.9),cos(p.x*1.9-t*.7));float a=abs(sin(q.x*3.1+sin(q.y*2.3+t)*1.2)),b=abs(sin(q.y*3.7+sin(q.x*2.7-t*1.2)*1.3+1.));return pow(1.-min(a,b),11.);}';
/** What stands between the camera and Fuchs is let through in a fine sieve, so that he is never hidden. */
export const SIEVE = 'uniform vec3 uFox;uniform float uIn;void sieve(vec3 v){if(uIn>.5&&v.z>uFox.z+1.){float k=v.z/uFox.z,d=length((v.xy-uFox.xy*k)*vec2(1.,.62));if(d<1.15&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.55,1.1,d))discard;}}';
/** The lantern's light at a point, as it falls on a face: softer behind its four posts, dim above its roof and under its foot. */
export const LAMP = `uniform vec4 uLamp;uniform float uTurn;
  vec3 lamp(vec3 w,vec3 n,out vec3 l){l=uLamp.xyz-w;float d2=dot(l,l),d=sqrt(d2)+.001;l/=d;if(uLamp.w<.01||d>11.)return vec3(0.);float f=max(dot(n,l),0.)*.82+.18,k=uLamp.w*f/(1.+d2*.3)*smoothstep(11.,5.,d);
    float a=abs(fract((atan(l.z,l.x)+uTurn)*.63661977+.5)-.5),post=smoothstep(.075,.02,a)*smoothstep(.5,1.6,d)*smoothstep(.95,.7,abs(l.y)),lid=smoothstep(.72,.95,-l.y)*.55+smoothstep(.8,.97,l.y)*.35*smoothstep(.4,.9,d);
    return vec3(1.,.66,.33)*k*1.22*(1.-.42*post)*(1.-lid);}`;
export const shared = look => ({uTime: caveLight.time, uDay: caveLight.day, uIn: caveLight.inside, uFox: foxView, uLamp: caveLight.lamp, uTurn: caveLight.turn, uAlps: {value: look.T.alps}});

export function caveMaterial(look, painted = false) {
  return new THREE.ShaderMaterial({defines: painted ? {PAINTED: ''} : {},
    uniforms: {...shared(look), uRock: {value: look.T.crag}, uMoss: caveLight.moss, uField: caveLight.field, uBeam: caveLight.beam, uLake: caveLight.lake, uPaint: caveLight.paint, uWall: caveLight.wall, uWallY: caveLight.wallY},
    vertexShader: `attribute vec3 color;attribute vec4 gl,ld,ex;varying vec3 vC,vW,vN,vV;varying vec4 vG,vL,vE;
      void main(){vC=color;vG=gl;vL=ld;vE=ex;vN=normal;vW=position;vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D uRock,uAlps,uMoss,uPaint;uniform float uTime,uLake;uniform vec3 uDay;uniform vec4 uField,uBeam,uWall,uWallY;varying vec3 vC,vW,vN,vV;varying vec4 vG,vL,vE;
      ${RELIEF}${SIEVE}${LAMP}${NET}
      void main(){if(vN.y<.6&&vE.w>-.5)sieve(vV);   // the ground in front of him stays whole, and what grows out of it
        vec3 w=vW,gn=normalize(vN),V=cameraPosition-w;float dist=length(V);V/=dist;
        vec4 a=texture2D(uAlps,w.xz*.13+w.y*vec2(.07,.05));float mid=a.r-.5,fine=a.g-.5,rag=mid*.5+fine*.3;
        vec3 b=abs(gn)*vec3(1.,.9,1.05)+vec3(.25,0.,-.25)*rag;float lod=floor(log2(max(1.,dist*.13/max(.25,dot(gn,V))))+.5+rag);
        vec2 u=b.y>max(b.x,b.z)?w.xz*.13:b.x>b.z?vec2(w.z*.13+w.y*.02,w.y*.14+w.z*.02):vec2(w.x*.13,w.y*.14+w.x*.02)+.37;u+=mid*vec2(.02,.03);
        vec4 r=textureLod(uRock,u*1.25,lod);vec3 q=textureLod(uAlps,u*1.9,lod+1.).rgb;float rel=mix(r.r,r.g,.55),side=w.x*.62+w.z*.5;
        // sinter: stone the water has laid down, in pale and rusty curtains; between them the bare rock with its beds
        float wall=smoothstep(.82,.4,abs(gn.y)),drape=.5;if(wall>.01)drape=textureLod(uAlps,vec2(side*.32,w.y*.022+.3),lod).g*.6+textureLod(uAlps,vec2(side*.11+.4,w.y*.012),lod).r*.4;float sinter=smoothstep(.46,.58,drape+mid*.25)*mix(.35,1.,wall);
        vec3 N=normalize(mix(crag(gn,b,r,vec2(.15,.1875)),gn,sinter*.55));
        vec3 rock=vC*(.34+1.15*rel*rel+.35*q.r);rock=mix(rock,vC*vec3(1.55,1.42,1.2)*(.55+.55*rel+.25*q.g),sinter*.75);
        rock=mix(rock,vec3(.55,.27,.1)*(.5+rel),smoothstep(.6,.72,drape+fine*.4)*.45*wall);rock*=1.-.5*smoothstep(.4,.3,drape)*wall;
        float grit=.5;if(dist<15.){grit=textureLod(uRock,u*5.3+.2,max(0.,lod-1.)).g;rock*=1.+(grit-.5)*.75*smoothstep(15.,8.,dist);}   // the grain of the stone, seen from near
        float path=smoothstep(.75,.95,gn.y);rock=mix(rock,vC*(.56+.12*rel+.6*q.r*q.g+.4*fine),path*.85);N=normalize(mix(N,gn,path*.85));   // the ground is trodden smooth
        #ifdef PAINTED
        { vec2 p=vec2((w.x-uWall.x)*uWall.z+(w.z-uWall.y)*uWall.w,(w.y-uWallY.x)/uWallY.y);if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec4 c=texture2D(uPaint,p);
          c.a*=(.72+.5*rel)*smoothstep(.0,.04,min(p.x,1.-p.x));rock=mix(rock*1.12,c.rgb/max(c.a,.01)*(.55+.6*rel),clamp(c.a,0.,.93));N=normalize(mix(N,gn,.35)); } }
        #endif
        // moss that shines: a breath of green-gold by itself, bright where Fuchs has walked
        float awake=texture2D(uMoss,(w.xz-uField.xy)*uField.zw).r,moss=smoothstep(.42,.7,vE.y+mid*.9+fine*.5),tuft=.5;if(moss>.01){vec4 m=textureLod(uAlps,w.xz*1.7+w.y,max(0.,lod+1.));tuft=smoothstep(.25,.75,m.g*.6+textureLod(uAlps,w.xz*4.3+.3,max(0.,lod+2.)).r*.45);moss*=smoothstep(.0,.35,moss+tuft*.5-.3);rock=mix(rock,mix(vec3(.05,.07,.03),vec3(.2,.26,.1),tuft)*(.6+q.g*.6),moss*.88);}
        vec3 L=normalize(vL.xyz);float g0=max(dot(gn,L),0.),k=(.34+max(dot(N,L),0.))/(.34+g0),ao=vL.w*(.55+.6*rel);
        vec3 day=uDay*vG.a*mix(1.9,1.25,uIn),glow=vG.rgb*(.95+.05*sin(uTime*1.1+w.x*.7+w.z*.5));
        vec3 l,warm=lamp(w,N,l)*mix(1.,ao,.6);warm*=1.+max(vE.w,0.)*1.8*(1.-max(dot(N,l),0.));   // thin dripstone lets the light through
        vec3 light=vec3(.03,.038,.05)*(.5+ao)+(glow+day)*k*(.35+.75*ao)+warm;
        // the daylight that falls through the roof
        float spot=length(w.xz-uBeam.xy)+mid*.7+fine*.25;light+=uDay*uBeam.w*smoothstep(uBeam.z*1.35,uBeam.z*.6,spot)*max(N.y,0.)*1.5*step(w.y,uLake+4.);
        // light that the water throws on the rock beside it and on its own ground
        float under=smoothstep(uLake+.02,uLake-.1,w.y),wet=vE.z*mix(.85,.2,path)+under*.9,lace=wet>.01?net((abs(gn.y)>.6?w.xz:vec2(side,w.y))*1.15,uTime*.8):0.;light+=(glow*.9+day*1.5+vec3(.02,.03,.032))*lace*wet;
        vec3 c=rock*light;
        float shine=vE.x*(.1+.75*q.g*q.g+.35*sinter)*(1.-moss)*(1.-.75*path);vec3 h=normalize(L+V),h2=normalize(l+V);
        c+=(glow+day)*pow(max(dot(N,h),0.),34.)*shine*1.5+warm*pow(max(dot(N,h2),0.),46.)*shine*2.4;
        c+=vec3(.5,.72,.2)*moss*(.004+awake*(.05+.42*tuft*tuft))*(.4+rel);   // leaf moss, as it grows in caves: it throws the light back, golden green
        {float grain=smoothstep(.9,.97,grit)*smoothstep(13.,9.,dist);c+=(glow+day*.4+warm*.7)*grain*(.5+.5*sin(uTime*2.1+rel*70.+w.x*5.+w.y*4.))*.3;}
        c=mix(c,c*vec3(.36,.74,.72)*exp(-max(0.,uLake-w.y)*.55),under);
        c=mix(c,${HAZE},(1.-exp(-dist*dist*.0011))*mix(.25,1.,uIn));c*=mix(1.,smoothstep(.6,4.4,dist),uIn*.85);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
}

/** Gathers small pieces of stone for the cave's shader: geometries with a colour each. */
export function stones() {
  const pos = [], nor = [], col = [], idx = [];
  return {
    add(g, colour) { const p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); const c = typeof colour === 'function' ? colour(p.getX(i), p.getY(i), p.getZ(i)) : colour; col.push(c.r, c.g, c.b); } if (g.index) for (const i of g.index.array) idx.push(base + i); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); },
    get size() { return pos.length / 3; },
    geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g; },
  };
}
/** A boulder of radius 1, worn round; `seed` gives it its shape. */
export function boulder(seed, seg = 11) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * .65)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .74 + .5 * fbm(x * 1.1 + seed * 3.7 + y * .6, z * 1.1 - y * .8 + seed); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g;
}
/** A drip of stone, `l` long, hanging down or standing up: thick where it grows from, drawn out to a point, with rings. */
export function drip(l, r, down, seg = 9) {
  const pts = [], n = 9; for (let k = 0; k <= n; k++) { const t = k / n; pts.push(new THREE.Vector2(Math.max(.004, r * (Math.pow(1 - t, .7) * (1 + .1 * Math.sin(t * 19 + l * 7)) + .3 * sstep(.2, 0, t))), down ? -t * l : t * l)); }
  if (down) pts.reverse(); return new THREE.LatheGeometry(pts, seg);
}
export {TAU};
