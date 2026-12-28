/* The big world's ground and water as pure functions of the layout (world/big/layout.js):
   height with hills, the Rock and its cliff, the swamp basin and the world's rim; streams that
   run downhill and carve their beds; still pools; biomes; trails; crossings; ground colour.
   Nothing here builds meshes, so tiles can be built and rebuilt in any order and always agree. */
import {THREE} from '../../../scene/materials.js';
import {TAU, clamp, lerp, sstep, fbm, sampleIndex} from '../noise.js';
import * as L from './layout.js';

const V3 = (x, z) => new THREE.Vector3(x, 0, z);
const C = h => new THREE.Color(h);
const angle = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function segment(px, pz, ax, az, bx, bz, out) {
  const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  out.d = Math.hypot(px - ax - dx * t, pz - az - dz * t); out.t = t; return out;
}

/** The same spot is asked about several times in a row (height, habitat, snow, water): a function of (x, z) that remembers its last answer. */
function again(f) { let px = NaN, pz = NaN, v = 0; return (x, z) => x === px && z === pz ? v : (v = f(x, z), px = x, pz = z, v); }

export function createTerrain() {
  const E = L.EXTENT, R = L.ROCK, S = L.SWAMP, GLADES = L.GLADES, HILLS = L.HILLS;

  /* ---------- big shapes ---------- */
  /** Metres inside the world's wavy rim (walkable where this is above 9). */
  const edge = (x, z) => Math.min(x - E.x0, E.x1 - x, z - E.z0, E.z1 - z) + (fbm(x * .03 + 40, z * .03 + 17) - .5) * 14;
  const rk = {d: 0, th: 0}; let rkX = NaN, rkZ = NaN;
  /** The Rock's outline: metres inside it (negative outside) and the direction from its centre. */
  function rock(x, z, out = rk) {
    if (out === rk) { if (x === rkX && z === rkZ) return rk; rkX = x; rkZ = z; }
    const dx = (x - R.x) / R.rx, dz = (z - R.z) / R.rz, th = Math.atan2(dz, dx);
    out.d = (1 + .09 * Math.sin(3 * th + 1.2) + .05 * Math.sin(7 * th + .5) - Math.hypot(dx, dz)) * R.rz; out.th = th; return out;
  }
  /** How far up the peak a spot is: 0 at its foot and beyond, 1 on the top (a pointed cone with a rounded tip). */
  const PK = L.PEAK;
  function peak(x, z) { const d = Math.hypot(x - PK.x, z - PK.z); if (d >= PK.r) return 0; const t = 1 - d / PK.r; return .5 * t * t + .5 * t * t * (3 - 2 * t); }
  /** Snow: 1 where it lies thick, 0 below the snow line (which wanders a little). */
  const snow = again((x, z) => { const p = peak(x, z); return p <= 0 ? 0 : sstep(.1, .2, p + (fbm(x * .35 + 11, z * .35 + 4) - .5) * .09 + (fbm(x * 1.4, z * 1.4 + 9) - .5) * .03); });
  /* The bare rock above the ground (layout CRAGS), as metres above it: each piece has four edges like a horn, broken by
     gullies and by ledges on which snow can lie. None on the trails, at the spring or over the cave. */
  const CR = L.CRAGS.map(([x, z, a, b, turn, h, sharp]) => ({x, z, a, b, c: Math.cos(turn), s: Math.sin(turn), h, sharp, r: Math.max(a, b) * 1.3}));
  const crag = again((x, z) => {
    let top = 0;
    for (const p of CR) {
      let dx = x - p.x, dz = z - p.z; if (Math.abs(dx) > p.r || Math.abs(dz) > p.r) continue;
      const big = p.h > 8 ? 1 : 0; dx += (fbm(x * .16 + 3, z * .16 + p.h) - .5) * (1.4 + 3 * big); dz += (fbm(x * .16 + 9, z * .16 - p.h) - .5) * (1.4 + 3 * big);
      const u = (dx * p.c + dz * p.s) / p.a, v = (dz * p.c - dx * p.s) / p.b, th = Math.atan2(v, u), d = Math.hypot(u, v) * (1.04 - .17 * Math.cos(4 * th + .5)); if (d >= 1) continue;
      const t = 1 - d, gully = 1 - Math.abs(2 * fbm(x * .42 + 5, z * .42 + p.x) - 1), g2 = 1 - Math.abs(2 * fbm(x * .95, z * .95 + p.z) - 1);
      let h = p.h * Math.pow(t, p.sharp) + Math.min(1, t * 5) * ((gully - .62) * (.8 + p.h * .13) + (g2 - .62) * .7);
      const step = big ? 2.3 : 1.1, q = h / step, f = q - Math.floor(q); h += (sstep(.25, .8, f) - f) * step * .5;   // ledges
      top = Math.max(top, h * sstep(0, .1, t));
    }
    if (top <= 0) return 0;
    const pa = pathAt(x, z), wd = streamAt(x, z), head = wd.stream?.def.grow && wd.i < 2;   // the spring's own stone stands right behind its first drop
    return top * sstep(pa.w / 2 + 1, pa.w / 2 + 3, pa.d) * (head ? sstep(.6, 1.5, wd.d) : sstep(1.4, 3.6, wd.d - wd.w / 2)) * (1 - cave(x, z, cragCave).k);
  }), cragCave = {};
  /** How far the ground tiles stay below the mountain's own snow and rock (big/mountain.js), so that the two never mix. */
  const under = (x, z, far) => { const s = snow(x, z), c = crag(x, z), b = bluff(x, z); return s > 0 || c > 0 || b > 0 ? Math.max((far ? .6 : .14) * Math.max(sstep(.05, .5, s), sstep(0, .4, c)), b > .45 ? sstep(.45, .8, b) * (.35 + .55 * Math.min(3, slope(x, z))) : 0) : 0; };
  /** Where that covers the ground for good, so that its tiles need not be drawn. */
  const covered = (x, z) => { if (snow(x, z) > .49 || crag(x, z) > .39 || bluff(x, z) > .85) return true; const c = cave(x, z, coveredCave); return c.roof > .98 && c.sd < .8; }, coveredCave = {};   // in the cave there is a floor of its own (cave-rock.js)
  /** Bare rock on the snowless front (big/front-rock.js): 1 on its cliffs and steep banks, 0 on all else. Not on the
      trails and the brooks (but behind the waterfall), nor on the cave's floor and roof. */
  const bluff = again((x, z) => {
    if (x < 48 || x > 122 || z < -92 || z > -43 || rock(x, z, bluffRock).d < -9) return 0; const st = slope(x, z); if (st < .55) return 0;
    const k = sstep(.78, 1.02, st + (fbm(x * .3 + 2, z * .3) - .5) * .5) * sstep(-9, -5, bluffRock.d) * (1 - sstep(.02, .3, snow(x, z))); if (k <= 0) return 0;
    const pa = pathAt(x, z), wd = streamAt(x, z), dx = x - falls.lip[0], dz = z - falls.lip[1], s = dx * falls.dir[0] + dz * falls.dir[1], c = cave(x, z, bluffCave);
    return k * Math.max(sstep(pa.w / 2 + .05, pa.w / 2 + .5, pa.d), onRamp(x, z) ? 0 : sstep(1.15, 1.4, st)) * (s > .3 && Math.hypot(dx, dz) < 9 ? 1 : sstep(.1, .8, wd.d - wd.w / 2)) * (1 - sstep(0, .3, c.roof)) * (c.v > CV.open + .1 ? sstep(2.35, 2.6, c.sd) : 1);
  }), bluffRock = {d: 0, th: 0}, bluffCave = {};
  const RAMP = 3.22;                                   // the west flank, where a trail climbs to the plateau
  function rockHeight(x, z) {
    rock(x, z); const pk = peak(x, z) * PK.top; if (rk.d < -14) return pk;
    // Only where the waterfall drops is the Rock a true cliff; elsewhere its sides rise over some fourteen metres of
    // ground (a few more or less from place to place), steeper at the foot and rounding off at the top, so they
    // read as a wooded hillside, not a wall. The west flank, where the trail climbs, is gentler still.
    const cliff = sstep(.62, .32, angle(rk.th, R.fall)), ramp = sstep(.75, .35, angle(rk.th, RAMP)), wide = 14 + (fbm(x * .05 + 31, z * .05 + 7) - .5) * 8;
    // under the peak the plateau counts as fully risen: near the Rock's centre its outline wobbles quickly and
    // would leave little ridges on the mountain's flank that are too steep to climb
    const body = lerp(sstep(0, lerp(lerp(wide, 4, cliff), 25, ramp), rk.d), 1, sstep(2.2, 4.8, pk));
    const scree = sstep(-14, 0, rk.d) * 1.6 * (1 - ramp * .7);
    return scree + body * R.top + body * ((fbm(x * .09 + 3, z * .09) - .5) * 1.6 + (fbm(x * .3, z * .3 + 8) - .5) * .5) + pk;
  }
  /* Ramps (layout RAMPS): each straight leg between the trail's points carries the height of the way walked so far;
     where two legs come close (the hairpin) the nearer one decides, and the bank between them is smooth. */
  const ramps = L.RAMPS.map(r => {
    const trail = L.TRAILS.find(t => t.id === r.trail), pts = trail.pts.slice(0, trail.ramp), legs = [], at = [0]; let run = 0;
    for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], len = Math.hypot(bx - ax, bz - az); legs.push({ax, az, bx, bz, i, len}); run += len; at.push(run); }
    const reach = r.w / 2 + Math.max(r.bank, r.cut ?? r.bank), xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
    return {...r, pts, legs, at, reach, box: [Math.min(...xs) - reach, Math.max(...xs) + reach, Math.min(...zs) - reach, Math.max(...zs) + reach], heights: null};
  });
  // the way's height at each point: as given, else the hillside's own (ends) or evenly between its neighbours
  function rampHeights(r) {
    const hs = r.pts.map((p, i) => p[2] ?? (i === 0 || i === r.pts.length - 1 ? rawHill(p[0], p[1]) : null));
    for (let i = 1; i < hs.length - 1; i++) if (hs[i] === null) { let j = i + 1; while (hs[j] === null) j++; hs[i] = lerp(hs[i - 1], hs[j], (r.at[i] - r.at[i - 1]) / (r.at[j] - r.at[i - 1])); }
    return hs;
  }
  const rampSeg = {d: 0, t: 0};
  function ramp(x, z, h) {
    for (const r of ramps) {
      if (x < r.box[0] || x > r.box[1] || z < r.box[2] || z > r.box[3]) continue;
      if (r.heights === null) { r.heights = false; r.heights = rampHeights(r); }
      if (!r.heights) continue;   // (while the hillside's own heights are being measured)
      let most = 0, sum = 0, weights = 0;
      const add = (at, d, edge, k0) => { const w = sstep(edge + (h > at ? r.cut ?? r.bank : r.bank), edge, d); if (w <= 0) return; const k = k0 * w * Math.exp(-4 * Math.max(0, d - .5) ** 2) + 1e-9; sum += k * at; weights += k; most = Math.max(most, w); };
      // level across; the climb eases off towards each turn, and every turn is a level landing
      for (const g of r.legs) { segment(x, z, g.ax, g.az, g.bx, g.bz, rampSeg); if (rampSeg.d >= r.reach) continue;
        const t = rampSeg.t; add(lerp(r.heights[g.i], r.heights[g.i + 1], (t + t * t * (3 - 2 * t)) / 2), rampSeg.d, r.w / 2, 1); }
      for (let i = 1; i < r.pts.length - 1; i++) { const d = Math.hypot(x - r.pts[i][0], z - r.pts[i][1]); if (d < r.reach) add(r.heights[i], d, r.w / 2, 3); }
      if (most > 0) h = lerp(h, sum / weights, most);
    }
    return h;
  }
  /* ---------- the badger's sett (layout SETT) ----------
     A bank of earth under the old oak, part of the ground so that moss, grass and flowers grow on it: it runs out
     gently towards the oak behind and drops in a short, steep face in front, where the entrances are (sites.js).
     In front of it lies the bare earth the badger has dug out and trodden (`dug`), also on the face itself. */
  const SET = {x: L.SETT[0], z: L.SETT[1], fx: Math.sin(L.SETT[2]), fz: Math.cos(L.SETT[2]), H: 1.85, FOOT: 2.55}, setOut = {h: 0, rn: 9, f: 0, s: 0, dug: 0, top: 0};
  function sett(x, z, out = setOut) {
    const dx = x - SET.x, dz = z - SET.z; out.h = 0; out.dug = 0; out.top = 0; out.rn = 9; out.f = 0; out.s = 0;
    if (dx * dx + dz * dz > 64) return out;
    const f = dx * SET.fx + dz * SET.fz, s = dx * SET.fz - dz * SET.fx, a = Math.atan2(f, s); out.f = f; out.s = s;
    // behind and at the sides a long, soft slope; in front a steep face whose foot curves back at the sides
    const front = sstep(-.2, .9, f / Math.max(.01, Math.hypot(f, s))), reach = lerp(lerp(4.4, 3.7, sstep(-.6, .1, f / Math.max(.01, Math.hypot(f, s)))), SET.FOOT - .14 * s * s, front);
    const rn = Math.hypot(f, s) / Math.max(.5, reach); out.rn = rn;
    if (rn < 1) { const wob = .08 * Math.sin(a * 3 + 1.3) + .05 * Math.sin(a * 5 + .4) + .03 * Math.sin(a * 9), shape = Math.pow(Math.cos(rn * Math.PI / 2), lerp(1.5, .62, front));
      out.h = SET.H * shape * (1 + wob * (1 - rn)); out.top = sstep(.7, .3, rn); }
    // dug earth: the face round the entrances and a fan of thrown-out soil in front, a smaller one at the side hole
    const n = fbm(x * .9 + 4, z * .9 - 2) - .5, fan = Math.abs(s) - (.8 + Math.max(0, f - 1.8) * .55) + n * .9, face = front * sstep(.45, .7, rn) * sstep(1.25, .95, rn) * sstep(1.9, 1.1, Math.abs(s));
    const side = Math.min(Math.hypot((f - 1.95) * .8, s + 1.46), Math.hypot((f - 1.5) * .8, s - .98)) - .74 + n * .5;   // the two ways in up in the slope
    out.dug = Math.max(face * .9, sstep(.4, -.3, fan) * sstep(1.4, 2.1, f) * sstep(4.3 + n * 1.2, 3.3 + n, f), sstep(.35, -.25, side) * .85);
    return out;
  }
  /** On the graded way itself (not its banks): Fuchs can walk there whatever the slope a step beside it shows. */
  function onRamp(x, z) {
    for (const r of ramps) {
      if (x < r.box[0] || x > r.box[1] || z < r.box[2] || z > r.box[3]) continue;
      const inner = r.w / 2 - .05;
      for (const g of r.legs) { segment(x, z, g.ax, g.az, g.bx, g.bz, rampSeg); if (rampSeg.d < inner) return true; }
      for (const p of r.pts) if (Math.hypot(x - p[0], z - p[1]) < inner) return true;
    }
    return false;
  }
  const meadow = again((x, z) => sstep(1.05, .72, Math.hypot((x + 72) / 41, (z + 4) / 37) + (fbm(x * .045 + 11, z * .045 + 3) - .5) * .45));
  /** How far out in the swamp a spot is: 1 at the bog's wobbly outer edge. */
  const swampQ = again((x, z) => Math.hypot((x - S.x) / S.rx, (z - S.z) / S.rz) + (fbm(x * .05 + 20, z * .05) - .5) * .35);
  const swampMask = (x, z) => sstep(1, .6, swampQ(x, z));
  const blob = (x, z, cx, cz, r, seed) => sstep(1.1, .7, Math.hypot(x - cx, z - cz) / r + (fbm(x * .05 + seed, z * .05 + seed * 2) - .5) * .5);
  function glade(x, z) { let g = 0; for (let i = 0; i < GLADES.length; i++) { const c = GLADES[i], cx = c[0], cz = c[1], r = c[2], w = r + 2.5; if (x - cx >= w || cx - x >= w || z - cz >= w || cz - z >= w) continue; const d = Math.hypot(x - cx, z - cz); if (d < r + 2.5) g = Math.max(g, sstep(r + 2.5, r - 1.5, d)); } return g; }
  /** How much of each habitat a spot has (0…1 each); the rest is beech wood. */
  function biome(x, z, out = {}) {
    rock(x, z);
    out.rock = sstep(-10, 0, rk.d); out.snow = snow(x, z); cave(x, z); out.cave = cv.k; out.caveRoof = cv.roof; out.caveInto = cv.into; out.meadow = meadow(x, z); out.swamp = swampMask(x, z); out.glade = glade(x, z);
    out.spruce = sstep(-34, -54, z + (fbm(x * .03 + 7, z * .03 + 2) - .5) * 34) * (1 - out.rock) * (1 - out.meadow);
    out.birch = Math.max(blob(x, z, -58, 54, 30, 5), blob(x, z, -36, -26, 13, 9) * .8, blob(x, z, 60, 44, 20, 3) * .6) * (1 - out.swamp) * (1 - out.meadow * .7);
    return out;
  }

  /* The cave's cut (layout CAVE): `u` across and `v` into the hill from its foot. `sd` is the distance to its wall
     (negative inside; the wall wanders a little), `s` how far along the way in a spot is. `k` is 1 on its flat floor
     and falls off over a short, steep wall; `roof` is 1 under the rock roof (past the mouth); `into` rises along
     the approach, before the roof begins (the camera comes down with it). */
  const CV = L.CAVE, CS = CV.spine, cv = {k: 0, u: 0, v: 0, roof: 0, sd: 9, s: 0, into: 0}, CL = [0]; let cvX = NaN, cvZ = NaN;
  for (let i = 1; i < CS.length; i++) CL.push(CL[i - 1] + Math.hypot(CS[i][0] - CS[i - 1][0], CS[i][1] - CS[i - 1][1]));
  const CB = {u0: Math.min(...CS.map(p => p[0] - p[2])) - 2.6, u1: Math.max(...CS.map(p => p[0] + p[2])) + 2.6, v0: Math.min(...CS.map(p => p[1] - p[2])) - 1.6, v1: Math.max(...CS.map(p => p[1] + p[2])) + 2.6};
  function cave(x, z, out = cv) {
    if (out === cv) { if (x === cvX && z === cvZ) return cv; cvX = x; cvZ = z; }
    const u = x - CV.x, v = CV.z - z; out.u = u; out.v = v; out.k = 0; out.roof = 0; out.sd = 9; out.s = 0; out.into = 0;
    if (u < CB.u0 || u > CB.u1 || v < CB.v0 || v > CB.v1) return out;
    let best = Infinity, along = 0;
    for (let i = 0; i < CS.length - 1; i++) { const a = CS[i], b = CS[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((u - a[0]) * dx + (v - a[1]) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(u - a[0] - dx * t, v - a[1] - dz * t) - lerp(a[2], b[2], t);
      if (d < best) { best = d; along = lerp(CL[i], CL[i + 1], t); } }
    best += (fbm(x * .45 + 3, z * .45 + 8) - .5) * .7; out.sd = best; out.s = along;
    // under the roof the cut is a metre wider than the cave: the cave's own rock walls stand inside it (cave.js)
    const wide = sstep(CV.open - 1.5, CV.open + .5, v); if (best >= .9 + wide) return out;
    out.k = sstep(.9 + wide, wide, best) * sstep(-2.6, .3, v); out.roof = out.k * sstep(CV.open - .2, CV.open + .2, v); out.into = out.k * sstep(-.5, CV.open - .6, v); return out;
  }
  cave.len = CL[CL.length - 1]; cave.bounds = CB;
  let caveFloor = null;
  /** In the hall: the bowl of the lake below the floor. */
  function lakeBed(u, v) {
    const [pu, pv, ru, rv] = CV.pool, a = (u - pu) / ru, b = (v - pv) / rv; let q = a * a + b * b; if (q > 1.7) return 0; q *= 1 + .22 * (fbm(u * .55 + 3, v * .55) - .5);
    return -1.35 * sstep(1.02, .3, q) - .1 * sstep(1.2, .95, q);
  }
  /** Height before any water is carved. */
  function raw(x, z) {
    let h = rawHill(x, z); cave(x, z);
    if (cv.k > 0) { if (caveFloor === null) caveFloor = rawHill(CV.x, CV.z) - .15; const f = caveFloor + (fbm(x * 1.3 + 5, z * 1.3) - .5) * .06 - CV.sink * sstep(9, 26, cv.s) + lakeBed(cv.u, cv.v); if (h > f) h = lerp(h, f, cv.k); }
    return h;
  }
  /** The hillside without the cave (the roof's outer surface follows it). */
  function rawHill(x, z) {
    const md = meadow(x, z), roll = (fbm(x * .035 + 3, z * .035 + 7) - .5) * 2.4 + (fbm(x * .11 + 1, z * .11) - .5) * .5;
    let h = x * .012 - z * .014 + roll * (1 - .55 * md) + md * .6;
    for (let i = 0; i < HILLS.length; i++) { const c = HILLS[i], dx = x - c[0], dz = z - c[1], r = c[2], q = (dx * dx + dz * dz) / (r * r); if (q < 6) h += c[3] * Math.exp(-q); }
    h = lerp(h, roll * .12, sstep(30, 13, Math.hypot(x - 1, z + 4)));             // the den's clearing is nearly flat
    h += rockHeight(x, z);
    const ed = edge(x, z); h += sstep(10, -8, ed) * 7 + sstep(24, 6, ed) * 1.2;      // the wooded rim rises
    // The bog lies in a hollow: towards its outer edge a low bank rises above its water all the way round. To the west
    // and south the land falls away below the water's level, and there the water used to run on to the very edge of
    // the bog and stop in a straight, toothed line; now the shore is where the bank comes out of the water.
    const q = swampQ(x, z), sw = sstep(1, .6, q);
    if (q < 1.6) { const bank = sstep(.86, .97, q) * sstep(1.6, 1.15, q); if (bank > 0) h = Math.max(h, lerp(h, S.level + .2, bank)); }
    if (sw > 0) h = lerp(h, S.level + (fbm(x * .085 + 5, z * .085 + 9) - .49) * 1.9 + (fbm(x * .4, z * .4) - .5) * .14, sw);
    h += sett(x, z).h;
    return ramp(x, z, h);
  }

  /* ---------- the waterfall: where the Rock's cliff meets the spring ---------- */
  const falls = (() => {
    const dir = new THREE.Vector2(Math.cos(R.fall) * R.rx, Math.sin(R.fall) * R.rz).normalize();
    let s = 0; for (let k = 0; k < 400; k++) { s = 10 + k * .1; if (rock(R.x + dir.x * s, R.z + dir.y * s).d <= 0) break; }
    const foot = [R.x + dir.x * s, R.z + dir.y * s];
    return {dir: [dir.x, dir.y], foot, lip: [foot[0] - dir.x * 3.9, foot[1] - dir.y * 3.9], base: [foot[0] + dir.x * 5.4, foot[1] + dir.y * 5.4]};
  })();

  /* ---------- pools ---------- */
  const pools = L.POOLS.map(p => ({...p}));
  { const p = pools.find(q => q.id === 'plunge'); p.x = falls.base[0]; p.z = falls.base[1]; }
  function poolE(p, x, z) {
    const c = Math.cos(p.rot), s = Math.sin(p.rot), dx = x - p.x, dz = z - p.z, u = dx * c + dz * s, v = -dx * s + dz * c, th = Math.atan2(v / p.rz, u / p.rx);
    return Math.hypot(u / p.rx, v / p.rz) / (1 + .1 * Math.sin(3 * th + p.x) + .06 * Math.sin(5 * th));
  }
  const poolOf = id => pools.find(p => p.id === id);

  /* ---------- streams ---------- */
  const streams = L.STREAMS.map((def, k) => {
    const pts = def.pts.map(p => [...p]);
    if (def.id === 'spring') pts[pts.length - 1] = [...falls.lip];
    // control points every ~4 m, pushed sideways by a smooth meander (zero at the ends and at a pinned crossing)
    const ctrl = [], total = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); let run = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 4));
      for (let j = 0; j < n; j++) {
        const u = j / n, x = lerp(ax, bx, u), z = lerp(az, bz, u), along = run + len * u;
        let amp = (def.meander || 0) * sstep(0, 6, along) * sstep(0, 6, total - along);
        if (def.pin) amp *= sstep(2, 9, Math.hypot(x - def.pin[0], z - def.pin[1]));
        const off = amp * Math.sin(along * .23 + k * 1.7); ctrl.push([x + off * (bz - az) / len, z - off * (bx - ax) / len]);
      }
      run += len;
    }
    ctrl.push(pts[pts.length - 1]);
    const curve = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => V3(x, z)), false, 'centripetal'), len = curve.getLength();
    const N = Math.max(40, Math.round(len / .2)), samples = curve.getSpacedPoints(N), [w0, w1, w2] = def.width || [0, 0, 0], grow = def.grow;
    const stream = {id: def.id, def, samples, N, len, nearest: sampleIndex(samples, 3), level: new Float32Array(N + 1),
      // a spring grows from a thread to a brook, with a small basin under its first drop
      width: grow ? i => { const u = i / N, m = i * .2; return lerp(grow[0], grow[1], u) * (1 + .16 * Math.sin(m * 1.1) + .1 * Math.sin(m * 2.3 + 1)) + .3 * Math.exp(-(((m - 1.75) / .45) ** 2)); } : i => w0 + w1 * Math.sin(i * .2 * .33) + w2 * Math.sin(i * .2 * .81 + 1.3),
      // how young the water still is: 1 a thread that Fuchs steps over, 0 a brook with banks
      young: grow ? i => sstep(.62, .22, i / N) : () => 0};
    // the water runs downhill along the uncarved ground, starting at its source pool
    let lv = def.from ? poolOf(def.from).level - (def.drop || .04) : Infinity;
    for (let i = 0; i <= N; i++) { lv = Math.min(lv, raw(samples[i].x, samples[i].z) - lerp(.34, .1, stream.young(i))); stream.level[i] = lv; }
    const floor = def.to === 'swamp' ? S.level : def.to ? poolOf(def.to).level : -Infinity;
    for (let i = 0; i <= N; i++) stream.level[i] = Math.max(stream.level[i], floor);
    for (let pass = 0; pass < 3; pass++) for (let i = N - 1; i > 0; i--) stream.level[i] = Math.min(stream.level[i - 1], (stream.level[i - 1] + stream.level[i] * 2 + stream.level[i + 1]) / 4);
    if (grow) { // young water runs down in small steps: a quiet stretch, then a little drop. `lift`: how far above its bed it still is
      // where it slides out of the stone and falls into its basin
      const spout = 1, high = .25, fallTo = 1.4; stream.lift = i => { const m = i * .2, top = stream.level[0] + high - stream.level[Math.min(i, N)]; return m <= spout ? top : m >= fallTo ? 0 : top * (1 - ((m - spout) / (fallTo - spout)) ** 2); };
      const even = stream.level.slice(), at = m => { const q = clamp(m / .2, 0, N), k = Math.min(N - 1, Math.floor(q)); return lerp(even[k], even[k + 1], q - k); };
      for (let i = 0; i <= N; i++) { const m = i * .2, y = stream.young(i), f = m / 1.9 - Math.floor(m / 1.9); stream.level[i] = at(m + (sstep(.35, .95, f) - f + .1) * 1.9 * y * .8); }
      for (let i = 1; i <= N; i++) stream.level[i] = Math.min(stream.level[i], stream.level[i - 1]);
    }
    // How much the flowing water shows (tiles.js). Where it leaves or enters a pool without a dam between them it
    // comes in across the pool's mouth while the pool's still water gives way to it (`fade` in site), so the pond runs
    // into the brook with no edge; other loose ends fade over the first or last metres.
    const fromPool = def.from && !def.drop ? poolOf(def.from) : null, toPool = def.to && def.to !== 'swamp' ? poolOf(def.to) : null;
    stream.fade = Float32Array.from({length: N + 1}, (_, i) => Math.min(1,
      fromPool ? sstep(.8, .97, poolE(fromPool, samples[i].x, samples[i].z)) : grow ? sstep(.5, 4, i) : i / 9,
      toPool ? sstep(.8, .97, poolE(toPool, samples[i].x, samples[i].z)) : def.id === 'spring' ? 1 : (N - i) / 14));
    return stream;
  });
  const hit = {d: Infinity, i: 0, t: 0}, st = {d: Infinity, w: 1, level: 0, i: 0, young: 0, stream: null};
  /** The nearest stream within 6 m: {d, w, level, i, stream}; `d` is Infinity when there is none. */
  function streamAt(x, z, out = st) {
    out.d = Infinity; out.stream = null; let best = Infinity;
    for (const s of streams) { s.nearest(x, z, 2, hit); if (hit.d === Infinity) continue; const w = s.width(hit.i); if (hit.d - w / 2 < best) { best = hit.d - w / 2; out.d = hit.d; out.w = w; out.i = hit.i; out.level = s.level[hit.i]; out.young = s.young(hit.i); out.stream = s; } }
    return out;
  }
  falls.top = streams[0].level[streams[0].N]; falls.level = poolOf('plunge').level;

  /* ---------- trails ---------- */
  const trails = L.TRAILS.map((t, k) => {
    const curve = new THREE.CatmullRomCurve3(t.pts.map(([x, z]) => V3(x, z)), false, 'centripetal');
    const samples = curve.getSpacedPoints(Math.max(20, Math.round(curve.getLength() / .25)));
    for (let i = 1; i < samples.length - 1; i++) { const a = samples[i - 1], c = samples[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, o = Math.sin(i * .21 + k * 2.1) * .22 * sstep(0, 8, Math.min(i, samples.length - 1 - i)); samples[i].x += -dz / l * o; samples[i].z += dx / l * o; }
    return {id: t.id, w: t.w || .9, samples, nearest: sampleIndex(samples, 3)};
  });
  const plaza = {x: .6, z: -4.1, rx: 2.4, rz: 1.5}, pa = {d: Infinity, w: 1};
  /** The nearest trail within 6 m: {d, w}. */
  function pathAt(x, z, out = pa) {
    out.d = Infinity; out.w = 1; let best = Infinity;
    for (const p of trails) { p.nearest(x, z, 2, hit); if (hit.d === Infinity) continue; const w = p.w * (1 + .22 * Math.sin(hit.t * 31 + p.w * 10)); if (hit.d - w / 2 < best) { best = hit.d - w / 2; out.d = hit.d; out.w = w; } }
    const e = Math.hypot((x - plaza.x) / plaza.rx, (z - plaza.z) / plaza.rz), d = (e - 1) * plaza.rz + .45;
    if (d - .45 < best) { out.d = Math.max(0, d); out.w = .9; }
    return out;
  }

  /* ---------- the ground ---------- */
  const seg = {d: 0, t: 0}, dam = {...L.DAM, top: poolOf('pond').level + .3};
  // The dam's normal towards the pond: the pond's water ends at the dam, the brook below it runs lower.
  { const dx = dam.b[0] - dam.a[0], dz = dam.b[1] - dam.a[1], l = Math.hypot(dx, dz), p = poolOf('pond'), side = Math.sign((p.x - dam.a[0]) * dz - (p.z - dam.a[1]) * dx) || 1; dam.n = [dz / l * side, -dx / l * side]; dam.len = l; }
  // One spot is usually asked several times in a row (height, colour, water): remember the last answer.
  const memo = {x: NaN, z: NaN, h: 0, raw: 0, sd: Infinity, sw: 1, sl: 0, young: 0, pd: Infinity, pw: 1, still: NaN, fade: 1};
  // The answers of the last few thousand spots too: every frame asks for the ground under the same feet several times, and
  // neighbouring tiles share their edges. (One place per spot; a newcomer takes the place over.)
  const KEPT = 8192, FIELDS = 12, kept = new Float64Array(KEPT * FIELDS).fill(NaN), bits = new Float32Array(2), bitsOf = new Int32Array(bits.buffer);
  function site(x, z) {
    if (x === memo.x && z === memo.z) return memo;
    bits[0] = x; bits[1] = z; const at = ((Math.imul(bitsOf[0], 73856093) ^ Math.imul(bitsOf[1], 19349663)) >>> 13 & KEPT - 1) * FIELDS;
    if (kept[at] === x && kept[at + 1] === z) {
      memo.x = x; memo.z = z; memo.h = kept[at + 2]; memo.raw = kept[at + 3]; memo.sd = kept[at + 4]; memo.sw = kept[at + 5]; memo.sl = kept[at + 6]; memo.pd = kept[at + 7]; memo.pw = kept[at + 8]; memo.still = kept[at + 9]; memo.fade = kept[at + 10]; memo.young = kept[at + 11]; return memo;
    }
    let h = raw(x, z), still = NaN, fade = 1; memo.raw = h;
    streamAt(x, z); const sd = st.d, hw = st.w / 2;
    const yg = st.young, bank = lerp(.9, .65, yg), reach = lerp(5, 1.7, yg);   // young water lies in a shallow fold of the hill, not in a ditch
    if (sd < hw + reach) {
      const top = st.level + lerp(.34, .1, yg);
      h = lerp(h, Math.max(top, Math.min(h, top + lerp(.25, .6, yg))), sstep(hw + reach, hw + bank, sd));
      if (sd < hw + bank) h = lerp(top, st.level - .05, sstep(hw + bank, hw - .05, sd));
      if (sd < hw) h = st.level - .05 - lerp(.32, .06, yg) * (1 - (sd / hw) ** 2) + (fbm(x * 2.3, z * 2.3) - .5) * .06;
    }
    const nearStream = sstep(hw + 1.6, hw + .3, sd);
    for (const p of pools) {
      if (Math.abs(x - p.x) > p.rx * 2.2 || Math.abs(z - p.z) > p.rx * 2.2) continue;
      const e = poolE(p, x, z); if (e > 1.9) continue;
      h = lerp(h, clamp(h, lerp(p.level + .12, Math.min(h, p.level + .12), nearStream), p.level + .5), sstep(1.9, 1.15, e));
      if (e < 1.15) { h = Math.min(h, lerp(p.level + .12, p.level - p.depth, sstep(1.15, .5, e)) + (fbm(x * 1.7, z * 1.7) - .5) * .08); still = p.level;
        // Where a brook leaves or enters the pool (no dam between), the still water thins out across the pool's mouth
        // as the brook's flowing water comes in (stream.fade): first over the channel itself, then on its banks, and
        // it is gone before the pool ends, so no toothed edge is left across the channel.
        const s = st.stream; if (s && !s.def.drop && (s.def.from === p.id || s.def.to === p.id) && sd < hw + 1.6) { const m = sstep(hw + .05, hw + .55, sd); fade = 1 - sstep(hw + 1.6, hw + 1, sd) * sstep(lerp(.84, .94, m), lerp(1, 1.1, m), e); } }
    }
    if (Math.abs(x - dam.a[0]) < 12 && Math.abs(z - dam.a[1]) < 12) { segment(x, z, dam.a[0], dam.a[1], dam.b[0], dam.b[1], seg); if (seg.d < 2.4) h = Math.max(h, dam.top - .12 - Math.max(0, seg.d - .45) * 1.5);
      if (still === still && (x - dam.a[0]) * dam.n[0] + (z - dam.a[1]) * dam.n[1] < -.25 && seg.d < 9) still = NaN; }
    // the bog's water; its shore tint thins out towards the bog's outer edge (beyond which there is none), so the bank
    // shows no toothed line where it ends
    if (!(still === still)) { const m = swampMask(x, z); if (m > .04) { still = S.level; fade = sstep(.04, .2, m); } }
    pathAt(x, z); if (pa.d < pa.w / 2 + .35) h -= .045 * sstep(pa.w / 2 + .35, pa.w / 2 - .1, pa.d);
    memo.x = x; memo.z = z; memo.h = h; memo.sd = sd; memo.sw = st.w; memo.sl = st.level; memo.pd = pa.d; memo.pw = pa.w; memo.still = still; memo.fade = fade; memo.young = sd < Infinity ? st.young : 0;
    kept[at] = x; kept[at + 1] = z; kept[at + 2] = h; kept[at + 3] = memo.raw; kept[at + 4] = sd; kept[at + 5] = memo.sw; kept[at + 6] = memo.sl; kept[at + 7] = memo.pd; kept[at + 8] = memo.pw; kept[at + 9] = still; kept[at + 10] = fade; kept[at + 11] = memo.young;
    return memo;
  }
  const ground = (x, z) => site(x, z).h;
  /** The ground as it is drawn: straight between the points of its half-metre grid. For what lies flat on it. */
  function surface(x, z) {
    const i = Math.floor(x * 2), j = Math.floor(z * 2), u = x * 2 - i, v = z * 2 - j, b = ground((i + 1) / 2, j / 2), d = ground(i / 2, (j + 1) / 2);
    if (u + v < 1) { const a = ground(i / 2, j / 2); return a + u * (b - a) + v * (d - a); }
    const e = ground((i + 1) / 2, (j + 1) / 2); return e + (1 - u) * (d - e) + (1 - v) * (b - e);
  }
  /** Depth of still water here (pond, plunge pool, swamp); negative on dry land. */
  const stillDepth = (x, z) => { const s = site(x, z); return s.still === s.still ? s.still - s.h : -1; };
  const stillLevel = (x, z) => site(x, z).still;
  /** What lies on the ground as drawn, a flat ribbon say, must be at least this high not to dip under a crease between two points. */
  const over = (x, z, e = .25) => Math.max(surface(x, z), (surface(x + e, z) + surface(x - e, z)) / 2, (surface(x, z + e) + surface(x, z - e)) / 2);
  /** How steep the ground is (rise over run). */
  function slope(x, z) { const e = .45, hx = ground(x + e, z) - ground(x - e, z), hz = ground(x, z + e) - ground(x, z - e); return Math.hypot(hx, hz) / (2 * e); }

  /* ---------- ground colour ---------- */
  const soilA = C('#a8733f'), soilB = C('#8a5a32'), soilC = C('#c39158'), setCol = {h: 0, rn: 9, f: 0, s: 0, dug: 0, top: 0};
  const grassA = C('#5f8f2f'), grassB = C('#86ad45'), sunny = C('#a9b856'), mossC = C('#4c7a2a'), edgeC = C('#9b8a4a'), dirt = C('#b77a49'), dirtL = C('#cf9a66'),
    wetC = C('#6a5237'), sand = C('#bba57f'), bed = C('#7c6c50'), meadowA = C('#8db546'), meadowB = C('#b9c95c'), needle = C('#77683c'), birchC = C('#9db84c'),
    alpA = C('#6f9a3a'), alpB = C('#a3b04e'), alpC = C('#c4b565'), bog = C('#4d6b33'), mud = C('#54452c'), stoneA = C('#8f8b7e'), stoneB = C('#a9a493'), stoneD = C('#6f6b60'), bm = {},
    caveC = C('#6a5b49'), snowC = new THREE.Color(1.5, 1.56, 1.66), snowShade = new THREE.Color(1.12, 1.24, 1.5), snowPath = new THREE.Color(1.05, 1.03, 1);
  /** Painted ground colour (without the rock that shows on steep ground: see `cliff`); `hillside` leaves the cave's floor out (for the roof over it). */
  function colour(x, z, out, hillside = false) {
    const s = site(x, z), n = fbm(x * .18, z * .18), n2 = fbm(x * .9 + 4, z * .9), b = biome(x, z, bm);
    out.copy(grassA).lerp(grassB, n).lerp(sunny, sstep(.62, .82, fbm(x * .05 + 9, z * .05)) * .55);
    if (b.meadow > 0) out.lerp(meadowA, b.meadow * .85).lerp(meadowB, b.meadow * sstep(.4, .75, fbm(x * .06 + 2, z * .06 + 5)) * .8);
    if (b.birch > 0) out.lerp(birchC, b.birch * .45);
    if (b.spruce > 0) out.lerp(needle, b.spruce * (.45 + .4 * n2));
    out.lerp(mossC, sstep(7, 4, Math.hypot(x - L.DEN.x, z - L.DEN.z)) * .7);
    // the badger's sett: a mossy back, warm dug earth on its face and in front of it
    { const st = sett(x, z, setCol); if (st.top > 0) out.lerp(mossC, st.top * (.45 + .3 * n2)); if (st.dug > 0) out.lerp(scratchC.copy(soilA).lerp(soilB, sstep(.3, .75, n2)).lerp(soilC, sstep(.55, .85, fbm(x * 2.1 + 7, z * 2.1)) * .5), st.dug); }
    out.stone = 0; if (b.rock > 0) { // the Rock's back: alpine turf, fresh in the hollows and tawny on the knolls, with flat slabs of stone in it. `stone`: how much bare rock shows (the rock shader draws its bedding and cracks there)
      const k = b.rock * sstep(.665, .7, fbm(x * .4 + 7, z * .4) + (n2 - .5) * .12) * .9; out.lerp(scratchC.copy(alpA).lerp(alpB, sstep(.3, .62, fbm(x * .13 + 2, z * .13 + 8))).lerp(alpC, sstep(.56, .74, n2) * .5), b.rock * .88).lerp(stoneB, k); out.stone = k; }
    if (b.swamp > 0) { const above = s.h - S.level; out.lerp(bog, b.swamp * .85); out.lerp(mud, b.swamp * sstep(.28, .02, above) * .9); }
    const pe = s.pd - s.pw / 2 + (n2 - .5) * .35;
    if (pe < .25) out.lerp(edgeC, sstep(.25, 0, pe) * .6);
    if (pe < 0) { out.copy(dirt).lerp(dirtL, n2 * .7); out.stone = 0; if (b.rock > .5) { out.lerp(stoneB, .5); out.stone = .4; } }
    if (s.sd < 8) { const be = (s.sd - s.sw / 2) * (1 + 2.2 * s.young); if (be < 1.1) out.lerp(wetC, sstep(1.1, .25, be + (n2 - .5) * .3)); if (be < .35) out.lerp(sand, sstep(.35, .05, be) * (.5 + .5 * n2)); if (be < 0) out.copy(bed).lerp(sand, n2 * .5); }
    // a pool's shore and bed (where it gives way to a brook, the brook's bed: see `fade` in site); in the bog its own
    // mud takes over, gradually, so no line is drawn where it does
    if (s.still === s.still && b.swamp < .5) { const above = s.h - s.still, f = s.fade * sstep(.5, .3, b.swamp); if (above < .45) out.lerp(wetC, sstep(.45, .1, above + (n2 - .5) * .2) * f); if (above < .12) out.lerp(sand, sstep(.12, 0, above) * (.4 + .6 * n2) * f); if (above < -.05) out.lerp(scratchC.copy(bed).lerp(stoneD, sstep(-.1, -.9, above) * .6), f); }
    // the cave's floor: dark, stony earth, darker further in
    if (b.cave > 0 && !hillside) { out.stone = Math.max(out.stone, b.cave * .8); } if (b.cave > 0 && !hillside) out.lerp(scratchC.copy(caveC).lerp(stoneD, n2 * .5).multiplyScalar(1 - .35 * b.caveRoof), b.cave * .9);
    // snow on the peak: bluish in the hollows, a trodden grey-white on the path
    if (b.snow > 0) { b.snow = sstep(.3, .75, b.snow); out.stone *= 1 - b.snow; out.lerp(scratchC.copy(snowC).lerp(snowShade, sstep(.45, .7, fbm(x * .22 + 6, z * .22)) * .6), b.snow); if (pe < 0) out.lerp(snowPath, b.snow * .85); }
    return out;
  }
  /** Rock shows through where the ground is steep; `up` is the normal's y. */
  function cliff(x, z, up, out) {
    let k = sstep(.9, .66, up + (fbm(x * .7, z * .7) - .5) * .12); if (k <= 0) return out;
    if (sett(x, z, setCol).rn < 1.15) return out;   // the sett's face is dug earth, not rock
    const sn = snow(x, z); if (sn > 0) k *= 1 - sn * sstep(.34, .56, up);                // snow stays on all but the steepest rock
    const y = ground(x, z), band = fbm(x * .16 + y * .5, z * .16 - y * .3);   // patches of lighter stone, not level bands
    out.stone = Math.max(out.stone || 0, k); return out.lerp(scratchC.copy(stoneA).lerp(stoneB, sstep(.35, .7, band) * .6).lerp(stoneD, sstep(.6, .9, fbm(x * 1.3 + 2, z * 1.3)) * .5), k);
  }
  const scratchC = new THREE.Color();

  /* ---------- crossings ---------- */
  const streamOf = id => streams.find(s => s.id === id);
  const crossings = L.CROSSINGS.map(c => {
    if (c.cave) return {...c, width: 1.45, y: ground(...c.a) + .06, level: ground(...c.a) - CV.pool[4]};
    if (c.kind === 'planks') return {...c, width: 1.25, y: S.level + .34};
    if (c.kind === 'dam') return {...c, a: dam.a, b: dam.b, width: 1.2, y: dam.top};
    const s = streamOf(c.stream); let bi = 0, bd = Infinity; s.samples.forEach((p, i) => { const d = Math.hypot(p.x - c.at[0], p.z - c.at[1]); if (d < bd) { bd = d; bi = i; } });
    const p = s.samples[bi], q = s.samples[Math.min(s.N, bi + 4)], o = s.samples[Math.max(0, bi - 4)], dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz), sx = -dz / l, sz = dx / l, w = s.width(bi), sign = sx < 0 ? -1 : 1;
    const half = c.kind === 'bridge' ? w / 2 + 1.2 : c.kind === 'log' ? w / 2 + 1.5 : c.kind === 'slab' ? w / 2 + 1.05 : w / 2 + .75;
    const a = [p.x - sx * half * sign, p.z - sz * half * sign], b = [p.x + sx * half * sign, p.z + sz * half * sign];
    if (c.kind === 'bridge') return {...c, a, b, width: 1.3, span: half * 2, level: s.level[bi]};
    if (c.kind === 'log') return {...c, a, b, width: .8, radius: .34, ya: ground(...a) + .3, yb: ground(...b) + .24, level: s.level[bi]};
    if (c.kind === 'slab') return {...c, a, b, width: 1.5, y: s.level[bi] + .47, level: s.level[bi]};   // one long flat stone laid from bank to bank
    return {...c, a, b, width: 1, y: s.level[bi] + .13, level: s.level[bi]};
  });
  const on = {c: null, t: 0};
  /** The crossing a spot is on, with how far along it (0…1), or null. */
  function onCrossing(x, z) {
    for (const c of crossings) {
      if (Math.abs(x - c.a[0]) > 12 || Math.abs(z - c.a[1]) > 12) continue;
      segment(x, z, c.a[0], c.a[1], c.b[0], c.b[1], seg); const ends = c.kind === 'planks' || c.kind === 'dam' ? -1e-9 : 0;
      if (seg.d < c.width / 2 && seg.t > ends && seg.t < 1 - ends) { on.c = c; on.t = seg.t; return on; }
    }
    return null;
  }
  /** Height of a crossing's walkway at `t` along it. */
  function deck(c, t) {
    if (c.kind === 'bridge') return .5 * Math.sin(Math.PI * t) + lerp(ground(...c.a), ground(...c.b), t);
    if (c.kind === 'log') return lerp(c.ya, c.yb, t) - Math.sin(t * Math.PI) * .06 + c.radius * (1 - t * .28) * .92;
    return c.y;
  }
  /** Where Fuchs' feet are: the ground, or a bridge, log, stone, plank or the dam. */
  function groundY(x, z) {
    const o = onCrossing(x, z); if (o) return Math.max(deck(o.c, o.t), o.c.kind === 'bridge' || o.c.kind === 'log' ? -Infinity : ground(x, z));
    for (const c of crossings) if (c.kind === 'log') for (const end of [c.a, c.b]) { const d = Math.hypot(x - end[0], z - end[1]); if (d < .7) { segment(x, z, c.a[0], c.a[1], c.b[0], c.b[1], seg); if (seg.d < c.width / 2 + .1) return lerp(deck(c, end === c.a ? 0 : 1), ground(x, z), sstep(0, .7, d)); } }
    return ground(x, z);
  }
  /** Water too deep to walk in (streams and pools; the spring's thread of water is stepped over), unless a crossing carries Fuchs over it. */
  function wet(x, z) { const s = site(x, z); return (s.sd - s.sw / 2 < .42 && s.young < .55) || (s.still === s.still && s.still - s.h > .07); }

  return {extent: E, edge, rock, peak, snow, crag, bluff, under, covered, cave, rawHill, onRamp, sett, biome, raw, site, ground, surface, over, slope, colour, cliff, stillDepth, stillLevel, streamAt, pathAt, streams, pools, poolE, swamp: S, swampMask, trails, plaza,
    crossings, onCrossing, deck, groundY, wet, falls, dam, TAU};
}
