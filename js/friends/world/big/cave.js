/* The cave in the Rock (layout CAVE, terrain `cave`): a passage that winds into the hill, past a wall with old paintings,
   and opens into a great hall. Daylight falls through its roof onto an island in a lake. The terrain is cut flat along the
   cave's way; the rock is built round that cut:
   - inside: the rock and its light (cave-rock.js), and what stands, hangs, grows, runs and shines in it (cave-things.js).
     No sun shines there: the light is worked out beforehand, so the dark stays dark and the glow pools on the walls;
   - outside, the hillside over it (the roof), with the hole the daylight falls through, and the face of rock above the mouth;
   - between the two, black: seen from within, the rock itself is night.
   The walls face inwards only, so the camera can stand inside the rock and look into the cave like into a
   diorama (forest3d.js brings it down as Fuchs walks in). */
import {THREE} from '../../../scene/materials.js';
import {TAU, clamp, lerp, sstep, fbm, rng} from '../noise.js';
import {Buffer, templates} from '../tiles.js';
import {stony} from './tiles.js';
import {ATLAS} from './atlas.js';
import {cavePortal, crags, rockPile, blockGeometry} from './front-rock.js';
import {alpsPicture} from './mountain.js';
import {foxView} from '../textures.js';
import {caveLight, caveField, caveMaterial, hollow, lightOf, lit, stones, drip, boulder} from './cave-rock.js';
import {thingSteps} from './cave-things.js';
import {glimpse} from './glimpse.js';
export {caveLight};

/** The top of the rock over the cave: the hillside, raised to a rounded outcrop over the mouth so that the way in
    can be a round arch with rock above it. */
export function caveRoofTop(world) {
  const T = world.terrain, C = world.layout.CAVE; let F = null;
  return (x, z) => { if (F === null) F = T.ground(C.x, C.z); const h = T.rawHill(x, z), d = Math.hypot(x - C.x, (C.z - z) - (C.open + 1.4)) / 5.4; if (d >= 1) return h; const dome = F + 4.05 * Math.pow(1 - d * d, 1.1); return dome > h ? h + (dome - h) * sstep(0, .6, dome - h) : h; };
}
/** The cave's ceiling as a function of the place (world x, z): walls about a man's height, then an arch up to the crown
    (much higher in the hall), never nearer the rock's top than half a metre. At the mouth the way in is a half round. */
export const caveCeiling = world => caveField(world, caveRoofTop(world)).ceil;

export function caveSteps(site, look, world, group, out) {
  const T = world.terrain, C = world.layout.CAVE, M = look.M, R = rng(881), B = T.cave.bounds, G = .5;
  const NU = Math.ceil((B.u1 - B.u0) / G), NV = Math.ceil((B.v1 - C.open) / G), W = NU + 1;
  const X = u => C.x + u, Z = v => C.z - v, at = (u, v) => [C.x + u, C.z - v];
  const F0 = T.ground(C.x, C.z), topAt = caveRoofTop(world), field = caveField(world, topAt), ceilAt = field.ceil, floorAt = field.floor, cs = {};

  /* ---------- the cut's outline, traced on a half-metre grid (marching squares) ---------- */
  // `inside` is positive within the walls; `over` reaches 2.7 m further out (the roof that lies over the whole cut).
  const inside = new Float32Array(W * (NV + 1));
  function* trace(field, node, cross, poly, edge) {
    const key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a, cuts = new Map(), nodes = new Map();
    const nodeOf = n => { let v = nodes.get(n); if (v === undefined) { v = node(n % W, (n / W) | 0); nodes.set(n, v); } return v; };
    const cutOf = (a, b) => { const k = key(a, b); let v = cuts.get(k); if (v === undefined) { const t = field[a] / (field[a] - field[b]); v = cross(lerp(a % W, b % W, t), lerp((a / W) | 0, (b / W) | 0, t), k); cuts.set(k, v); } return v; };
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
      if (i % 12 === 11) yield;
      const c = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i], P = [], cut = [];
      for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if (field[a] > 0) { P.push(nodeOf(a)); cut.push(false); } if ((field[a] > 0) !== (field[b] > 0)) { P.push(cutOf(a, b)); cut.push(true); } }
      if (P.length < 3) continue; poly(P);
      for (let k = 0; k < P.length; k++) { const n = (k + 1) % P.length; if (cut[k] && cut[n]) edge(P[k], P[n]); }   // two cuts in a row: an edge along the outline, the inside on its left
    }
    return {nodes, cuts};
  }
  const pale = new THREE.Color('#a39a92'), dark0 = new THREE.Color('#5a5a63'), rust = new THREE.Color('#9a6a3c'), algae = new THREE.Color('#5c6e44'), earth = new THREE.Color('#6a635c'), trod = new THREE.Color('#8f877c'), sinter = new THREE.Color('#c9b699'), tint = new THREE.Color(), SMOUTH = T.cave(X(0), Z(C.open)).s, st = {};
  /** The colour of the stone at a point: greys and browns in patches, rust, a breath of green where the day reaches, pale where water has built it up. */
  const rockTone = (x, y, z, o) => { T.cave(x, z, cs); const day = Math.exp(-Math.max(0, cs.s - SMOUTH + 1.5) / 5), built = Math.exp(-(((x - C.x - C.steps.from[0]) ** 2 + (C.z - z - C.steps.from[1]) ** 2) / 16));
    return o.copy(pale).lerp(dark0, fbm(x * .5 + y * .4, z * .5 - y * .3)).lerp(rust, sstep(.55, .8, fbm(x * .3 + 4, z * .3 + y * .5)) * .45).lerp(algae, day * sstep(.4, .7, fbm(x * .9, z * .9 + y)) * .6).lerp(sinter, built * .7).multiplyScalar(.85 + .35 * fbm(x * 2.1, y * 2.1 + z * 2.1)); };
  const outward = (x, z, e = .12) => { const gx = T.cave(x + e, z).sd - T.cave(x - e, z).sd, gz = T.cave(x, z + e).sd - T.cave(x, z - e).sd, l = Math.hypot(gx, gz) || 1; return [gx / l, gz / l]; };
  // Each step may pause (`yield`) wherever it likes: the streamer goes on with it in the next frame.
  const steps = [], wallAt = [], wallQuads = []; let H = null, light = null;   // wallAt: {x, z, top} for every point of the outline

  steps.push(function* () { yield* alpsPicture(look.T); for (let j = 0; j <= NV; j++) { if (j % 8 === 7) yield; for (let i = 0; i <= NU; i++) inside[j * W + i] = .05 - T.cave(X(B.u0 + i * G), Z(C.open + j * G)).sd; }
    yield* trace(inside, () => -1, (gi, gj) => { const x = X(B.u0 + gi * G), z = Z(C.open + gj * G); wallAt.push({x, z, top: ceilAt(x, z)}); return wallAt.length - 1; }, () => {}, (a, b) => wallQuads.push([a, b])); });
  steps.push(function* () { H = yield* hollow(world, topAt); light = lightOf(world, H); out.rockAt = H.rock; out.light = light; });
  steps.push(function* () { // the skin in its colours and light; the painted wall is a piece of it with a shader of its own
    const {pos, nor, idx} = H, N = pos.length / 3, col = new Float32Array(N * 3), moss = [], g = new THREE.BufferGeometry(), wall = C.wall, [wx, wz] = at(...wall.from), [ex, ez] = at(...wall.to), len2 = (ex - wx) ** 2 + (ez - wz) ** 2, low = T.ground(C.x, C.z) - C.sink;
    for (let i = 0; i < N; i++) { if (i % 400 === 399) yield; const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], flat = nor[i * 3 + 1]; rockTone(x, y, z, tint); const f = sstep(.75, .95, flat) * sstep(.6, .15, y - floorAt(x, z));
      if (f > 0) { T.cave(x, z, cs); tint.lerp(earth, f * .6).lerp(trod, f * sstep(-.5, -1.7, cs.sd) * .5); } if (H.F.steps(x, z, st).k > 0) tint.lerp(sinter, st.k * .8); col[i * 3] = tint.r; col[i * 3 + 1] = tint.g; col[i * 3 + 2] = tint.b; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); void moss;
    const pool = C.pool, isle = C.isle;
    yield* lit(g, light, (x, y, z, up, e) => { T.cave(x, z, cs); const u = x - C.x, v = C.z - z, foot = y - floorAt(x, z), hall = H.F.hall(cs.s), lake = Math.hypot((u - pool[0]) / pool[2], (v - pool[1]) / pool[3]), day = Math.exp(-Math.max(0, cs.s - SMOUTH + 1) / 3), wet = fbm(x * .4 + 7, z * .4 + y * .3);
      e[0] = clamp(.25 + sstep(.45, .7, wet) * .7 + (up > .8 && foot < .3 ? sstep(.52, .62, fbm(x * .33 + 9, z * .33)) * .7 : 0), 0, 1);
      // moss along the foot of the walls, thick on the island and at the shore
      e[1] = clamp((foot < 1.3 ? sstep(1.3, .1, foot) * (sstep(-1.25, -.35, cs.sd) * .75 + sstep(1.7, 1.15, lake) * hall * .45) * sstep(.42, .62, fbm(x * .45 + 2, z * .45)) : 0) + (Math.hypot(u - isle[0], v - isle[1]) < isle[2] + .4 && y > low - C.pool[4] ? .8 : 0) + (foot < .5 ? sstep(.5, .6, fbm(x * .38 + 7, z * .38 + 2)) * .62 * sstep(12, 16, cs.v) : 0) - day * .4, 0, 1); if (y < low - C.pool[4] - .1) e[1] = 0;
      e[2] = hall * sstep(2.1, 1.05, lake) * sstep(5.5, .3, foot); if (C.mites.some(([a, b, h]) => foot < h + .3 && Math.hypot(u - a, v - b) < .95)) e[3] = -1; });
    const one = [], two = []; for (let i = 0; i < idx.length; i += 3) { let hit = true; for (let k = 0; k < 3 && hit; k++) { const v = idx[i + k], x = pos[v * 3], y = pos[v * 3 + 1] - low, z = pos[v * 3 + 2], t = ((x - wx) * (ex - wx) + (z - wz) * (ez - wz)) / len2, off = Math.hypot(x - wx - (ex - wx) * t, z - wz - (ez - wz) * t); hit = t > -.12 && t < 1.12 && off < 1.8 && y > wall.up[0] - .4 && y < wall.up[1] + .5 && nor[v * 3 + 2] > .1; } (hit ? two : one).push(idx[i], idx[i + 1], idx[i + 2]); }
    caveLight.wall.value.set(wx, wz, (ex - wx) / len2, (ez - wz) / len2); caveLight.wallY.value.set(low + wall.up[0], wall.up[1] - wall.up[0], 0, 0); caveLight.beam.value.set(H.sky.x, H.sky.z, H.sky.r, 1); caveLight.lake.value = low - C.pool[4];
    g.setIndex(one); g.computeBoundingSphere(); const g2 = new THREE.BufferGeometry(); for (const k in g.attributes) g2.setAttribute(k, g.attributes[k]); g2.setIndex(two); g2.boundingSphere = g.boundingSphere;
    const m = new THREE.Mesh(g, caveMaterial(look)); m.name = 'cave'; group.add(m); out.inside = m; const m2 = new THREE.Mesh(g2, caveMaterial(look, true)); m2.name = 'cave wall'; group.add(m2); out.painted = m2; out.hollow = H;
  });
  steps.push(function* () { // small drips, straws, rubble and pebbles
    const heap = stones(), tone = k => (x, y, z) => rockTone(x, y, z, tint).multiplyScalar(k);
    for (let k = 0, n = 0; k < 2600 && n < 230; k++) { if (k % 12 === 11) yield; const u = lerp(B.u0, B.u1, R()), v = lerp(C.open + .9, B.v1, R()), [x, z] = at(u, v); T.cave(x, z, cs); if (cs.sd > -.35 || fbm(x * .7 + 4, z * .7) < .44 || Math.hypot(x - H.sky.x, z - H.sky.z) < 2.6) continue;
      let y = ceilAt(x, z) + .6, step = .1; if (H.rock(x, y, z) <= 0 || (cs.v < 24.5 && field.hall(cs.s) > .35)) continue; while (y > floorAt(x, z) + 1.6 && H.rock(x, y, z) > 0) y -= step; const room = y - floorAt(x, z) - 2.1, hall = field.hall(cs.s); if (room < .15 || H.rock(x, y - .15, z) > 0) continue; const thin = R() < .55, l = Math.min(room, (.16 + R() * R() * lerp(.7, 2.1, hall))), r = thin ? .016 + R() * .012 : .04 + l * .075 + R() * .03;
      heap.add(drip(l, r, true, thin ? 5 : 8).rotateY(R() * TAU).translate(x, y + .06, z), tone(1.15)); n++; if (!thin && R() < .6) heap.add(drip(l * .5, r * .6, true, 6).translate(x + (R() - .5) * .24, y + .06, z + (R() - .5) * .24), tone(1.15)); }
    yield; for (let k = 0; k < wallAt.length; k++) { if (k % 30 === 29) yield; if (R() > .62) continue; const {x, z} = wallAt[k], [ox, oz] = outward(x, z), o = .1 + R() * .55, sx = x - ox * o, sz = z - oz * o, sc = .07 + R() * R() * .3; T.cave(sx, sz, cs); if (cs.v < C.open + .6) continue;
      const q = boulder(k); q.scale(sc, sc * (.6 + R() * .5), sc * (.7 + R() * .5)).rotateY(R() * TAU).translate(sx, floorAt(sx, sz) + sc * .2, sz); heap.add(q, tone(1)); }
    // round stones along the lake's shore
    { const [pu, pv, ru, rv] = C.pool; for (let k = 0; k < 54; k++) { if (k % 12 === 11) yield; const a = k / 54 * TAU + R() * .1, d = 1.03 + R() * .16, u = pu + Math.cos(a) * ru * d, v = pv + Math.sin(a) * rv * d, [x, z] = at(u, v), sc = .1 + R() * R() * .3; if (T.cave(x, z, cs).sd > -.2 || Math.hypot(u - C.stones[0][0], v - C.stones[0][1]) < .9) continue; const q = boulder(k + 300); q.scale(sc, sc * .6, sc * .8).rotateY(R() * TAU).translate(x, floorAt(x, z) + sc * .1, z); heap.add(q, tone(1)); } }
    // the way to the island: flat stones, just above the water
    { const [[au, av], [bu, bv]] = C.stones, y = T.crossings.find(c => c.cave).y; for (let k = 0; k <= 4; k++) { const q = k / 5, [x, z] = at(lerp(au, bu, q) + (R() - .5) * .16, lerp(av, bv, q) + (R() - .5) * .16), r = .42 + R() * .08, h = 1.35; const g = new THREE.CylinderGeometry(r, r * 1.35, h, 13, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const e = 1 + (fbm(p.getX(i) * 2.2 + k * 5, p.getZ(i) * 2.2 + p.getY(i)) - .5) * .4, f = p.getY(i) > h / 2 - .01 ? 1 : e; p.setXYZ(i, p.getX(i) * e, p.getY(i) - (f === 1 && Math.hypot(p.getX(i), p.getZ(i)) > r * .8 ? .04 : 0), p.getZ(i) * e); } g.computeVertexNormals(); heap.add(g.translate(x, y - h / 2, z), tone(1.1)); } }
    const g = heap.geometry(); yield* lit(g, light, (x, y, z, up, e) => { e[0] = .5; e[3] = y > floorAt(x, z) + 1.4 ? 1 : 0; e[1] = up > .6 && y < floorAt(x, z) + .5 ? .25 : 0; }); g.computeBoundingSphere(); const m = new THREE.Mesh(g, caveMaterial(look)); m.name = 'cave stones'; group.add(m);
  });

  steps.push(function* () { // the hillside over the cave, the rock face above the mouth, and the night inside the rock
    const over = new Float32Array(W * (NV + 1)); for (let j = 0; j <= NV; j++) { if (j % 8 === 7) yield; for (let i = 0; i <= NU; i++) over[j * W + i] = 2.75 - T.cave(X(B.u0 + i * G), Z(C.open + j * G)).sd; }
    const tp = [], tc = [], ti = [], dark = [], di = [], up = new THREE.Vector3(), c = new THREE.Color(), row0 = [], rim = [];
    const make = (gi, gj) => { const x = X(B.u0 + gi * G), z = Z(C.open + gj * G), h = topAt(x, z), e = .4, hx = topAt(x + e, z) - topAt(x - e, z), hz = topAt(x, z + e) - topAt(x, z - e);
      up.set(-hx / (2 * e), 1, -hz / (2 * e)).normalize(); T.colour(x, z, c, true);   // painted as the hillside, not as the cave's floor under it
      tp.push(x, h + .07 + .5 * sstep(.6, 1.3, Math.hypot(hx, hz) / (2 * e)) * fbm(x * .8, z * .8 + h * .6), z); tc.push(c.r, c.g, c.b); dark.push(x, h - .3, z); const v = tp.length / 3 - 1; if (gj === 0) row0.push([B.u0 + gi * G, v]); return v; }, hole = (...v) => v.some(n => Math.hypot(tp[n * 3] - H.sky.x, tp[n * 3 + 2] - H.sky.z) < H.sky.r + .1);   // where the daylight falls in
    yield* trace(over, make, (gi, gj) => { const v = make(gi, gj); rim.push(v); return v; },
      P => { for (let k = 1; k < P.length - 1; k++) if (!hole(P[0], P[k], P[k + 1])) { ti.push(P[0], P[k], P[k + 1]); di.push(P[0], P[k + 1], P[k]); } }, (a, b) => rim.push(-1, a, b));
    // the rock face over the mouth: from the roof's front edge down to the arch (inside) or into the ground (beside it)
    row0.sort((a, b) => a[0] - b[0]); const z0 = Z(C.open), arch = [...wallAt.filter(w => Math.abs(w.z - z0) < 1e-6).map(w => [w.x - C.x, w.top]), ...Array.from({length: NU + 1}, (_, i) => i).filter(i => inside[i] > 0).map(i => [B.u0 + i * G, ceilAt(X(B.u0 + i * G), z0)])].sort((a, b) => a[0] - b[0]), fp = [], fc = [], fi = [];
    const archY = u => { for (let k = 0; k < arch.length - 1; k++) if (u >= arch[k][0] - 1e-6 && u <= arch[k + 1][0] + 1e-6) { const t = (u - arch[k][0]) / (arch[k + 1][0] - arch[k][0] || 1); return lerp(arch[k][1], arch[k + 1][1], t); } return null; };
    const cols = [], us = [...new Set([...row0.map(r => r[0]), ...arch.map(a => a[0])])].sort((a, b) => a - b), FR = 4;
    const colAt = (u, a) => { const x = X(u), top = topAt(x, z0) + .07, low = a === null ? Math.min(T.ground(x, z0), top) - .35 : a, ring = [];
      for (let r = 0; r <= FR; r++) { const t = r / FR, y = lerp(low, top, t), bulge = Math.sin(t * Math.PI) * (fbm(x * .8, y * .9) - .3) * .5; T.colour(x, z0, c, true); T.cliff(x, z0, .3, c); fp.push(x, y, z0 + bulge + (r === FR ? 0 : .04)); fc.push(c.r, c.g, c.b); ring.push(fp.length / 3 - 1); }
      cols.push(ring); };
    for (const u of us) { yield; const a = archY(u); if (a !== null && arch.length && u === arch[0][0]) colAt(u, null); colAt(u, a); if (a !== null && arch.length && u === arch[arch.length - 1][0]) colAt(u, null); }
    for (let k = 0; k < cols.length - 1; k++) for (let r = 0; r < 4; r++) fi.push(cols[k][r], cols[k + 1][r], cols[k + 1][r + 1], cols[k][r], cols[k + 1][r + 1], cols[k][r + 1]);
    const geo = (p, k, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (k) g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(i); g.computeVertexNormals(); const uv = new Float32Array(p.length / 3 * 2); for (let n = 0; n < uv.length / 2; n++) { uv[n * 2] = p[n * 3] / 2; uv[n * 2 + 1] = p[n * 3 + 2] / 2; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
    // the rock's own material (big/front-rock.js): turf where it is flat, bare beds where it is steep
    const rocky = g => { const p = g.attributes.position, a = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) a.set([1.4, .25, .2, fbm(p.getX(i) * .12, p.getZ(i) * .12)], i * 4); g.setAttribute('mt', new THREE.BufferAttribute(a, 4)); const q = g.attributes.color, k = new Float32Array(p.count * 4).fill(1); for (let i = 0; i < p.count; i++) { k[i * 4] = q.getX(i); k[i * 4 + 1] = q.getY(i); k[i * 4 + 2] = q.getZ(i); } g.setAttribute('color', new THREE.BufferAttribute(k, 4)); return g; };
    yield; const roof = new THREE.Mesh(rocky(geo(tp, tc, ti)), crags(look)); roof.name = 'cave roof'; roof.castShadow = M.shadows; roof.receiveShadow = M.shadows; group.add(roof); out.roof = roof;
    const face = new THREE.Mesh(rocky(geo(fp, fc, fi)), crags(look)); face.name = 'cave mouth'; face.castShadow = M.shadows; face.receiveShadow = M.shadows; group.add(face);
    yield;
    // night: a lid just under the hillside, a curtain from every wall's top up to it, a skirt round the outside, a floor far below
    const lidY = (x, z) => topAt(x, z) - .3, low = F0 - 4;
    let walls = 0; for (const [a, b] of wallQuads) { if (++walls % 30 === 0) yield; const n = dark.length / 3; for (const v of [a, b]) { const p = wallAt[v], [ox, oz] = outward(p.x, p.z), x = p.x + ox * 1.15, z = p.z + oz * 1.15; dark.push(x, p.top - .6, z, x, lidY(x, z), z); } di.push(n, n + 3, n + 2, n, n + 1, n + 3); }
    for (let k = 0; k < rim.length; k++) if (rim[k] === -1) { const a = rim[k + 1], b = rim[k + 2], n = dark.length / 3; for (const v of [a, b]) dark.push(dark[v * 3], low, dark[v * 3 + 2]); di.push(n, b, n + 1, n, a, b); k += 2; }
    { const n = dark.length / 3, x0 = X(B.u0 - 3), x1 = X(B.u1 + 3), za = Z(C.open - 1), zb = Z(B.v1 + 3); dark.push(x0, low, za, x1, low, za, x1, low, zb, x0, low, zb); di.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const night = new THREE.Mesh(geo(dark, null, di), new THREE.ShaderMaterial({uniforms: {uFox: foxView, uIn: caveLight.inside}, vertexShader: 'varying float vZ;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vZ=mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform vec3 uFox;uniform float uIn;varying float vZ;void main(){if(uIn>.5&&vZ>uFox.z+.5)discard;gl_FragColor=vec4(.0012,.0016,.0026,1.);\n#include <colorspace_fragment>\n}'}));   // none of it between the camera and Fuchs night.name = 'cave night'; group.add(night);
    yield;
    yield* cavePortal(look, world, group, topAt);   // the way in: big/front-rock.js
    // a few boulders frame the mouth; heather and grass grow on the roof as on the hill around it
    const rocks = new Buffer(), plants = new Buffer(), t = templates(), pile = rockPile(T);
    for (const [u, v, sc] of [[-4.1, C.open - .7, .7], [4, C.open - .6, .8], [-3.3, C.open - 2.2, .45], [3.3, C.open - 2.4, .5], [3.9, C.open - 3.6, .36], [-3.8, C.open - 3.8, .4]]) { const [x, z] = at(u, v), s = sc * 1.7; pile.add(blockGeometry(R, s * 1.2, s, s), x, T.ground(x, z) - s * .25, z, R() * TAU, (R() - .5) * .3, .35); }
    { const m = pile.mesh(look, 'cave blocks'); group.add(m); }
    for (let k = 0; k < 520; k++) { if (k % 20 === 0) yield; const u = lerp(B.u0, B.u1, R()), v = lerp(C.open + .3, B.v1, R()), [x, z] = at(u, v); if (T.cave(x, z).sd > 1.85) continue; const e = .5, s = Math.hypot(T.rawHill(x + e, z) - T.rawHill(x - e, z), T.rawHill(x, z + e) - T.rawHill(x, z - e)); if (s > .75 || T.snow(x, z) > .05) continue;
      const y = topAt(x, z) + .05, q = R(), sc = .8 + R() * .6, v2 = .82 + R() * .3;
      if (q < .5) plants.add(t.grass, {x, y, z, ry: R() * TAU, sx: sc, sy: sc * .9, sz: sc, cell: ATLAS.grass, up: true, c: c.setRGB(v2, v2, v2 * .86)});
      else if (q < .85) plants.add(t.grass, {x, y: y - .03, z, ry: R() * TAU, sx: sc, sy: sc * 1.6, sz: sc, cell: ATLAS.heather, up: true});
      else { const rs = .1 + R() * .22; rocks.add(t.rock, {x, y, z, ry: R() * TAU, sx: rs, sy: rs * .8, sz: rs}); } }
    { const g = rocks.geometry(); if (g) { const m = stony(new THREE.Mesh(g, M.rock)); m.name = 'cave rocks'; m.castShadow = M.shadows; m.receiveShadow = M.shadows; group.add(m); } }
    { const g = plants.geometry(); if (g) { const m = new THREE.Mesh(g, M.plants); m.name = 'cave roof plants'; m.receiveShadow = M.shadows; group.add(m); } }
  });

  steps.push(...thingSteps({look, world, group, out, R, get: () => ({H, light, wallAt, outward, topAt, rockTone})}));   // cave-things.js
  steps.push(function* () { out.glimpse = yield* glimpse(group, world, H); });
  return steps;
}
