/* Small things to discover beside the paths of the big world: a ring of toadstools, a hollow log, a circle of
   old stones, apple trees, berry bushes, a stone well, lanterns at the den, a stump laid as a table, signposts,
   a toadstool house, a picnic place with a fire place (its smoke rises in world/life.js), and on the peak a
   summit cross with a snowman. Each is its own little site (layout.js WONDERS), built in one
   short step when Fuchs comes near, from a few hundred triangles on the shared rock, log, bark and soft
   materials; the solid ones have colliders (layout.js SOLIDS) and a small clearing (GLADES). */
import {THREE} from '../../../scene/materials.js';
import {rng} from '../noise.js';
import {Buffer, trunkGeometry, rootGeometries, crownCards, instanced, weld} from '../tiles.js';
import {canvasTex, patch} from '../textures.js';

const TAU = Math.PI * 2;
function tinted(g, [r, gr, b]) { const c = new Float32Array(g.attributes.position.count * 3); for (let k = 0; k < c.length; k += 3) { c[k] = r; c[k + 1] = gr; c[k + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
// a lumpy stone or blob: an icosphere with its points pushed in and out a little. The pushes are drawn for the
// corners of a coarse sphere (as many random draws as ever, so nothing else in a site moves) and spread smoothly
// over a finer, welded one: the stone is round and softly shaded, not cut into facets.
function lump(R, r, detail = 1, rough = .16) {
  const base = new THREE.IcosahedronGeometry(r, detail), p = base.attributes.position, seen = new Map();
  for (let i = 0; i < p.count; i++) { const key = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); if (!seen.has(key)) seen.set(key, [p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r, 1 + (R() - .5) * 2 * rough]); }
  base.dispose(); const pts = [...seen.values()], sharp = 7 + 5 * detail;
  const g = weld(new THREE.IcosahedronGeometry(r, r >= .3 ? detail * 2 + 2 : detail + 1)), q = g.attributes.position;
  const uv = new Float32Array(q.count * 2);
  for (let i = 0; i < q.count; i++) { const x = q.getX(i) / r, y = q.getY(i) / r, z = q.getZ(i) / r; let s = 0, ws = 0; for (const [a, b, c, k] of pts) { const e = Math.exp(sharp * (x * a + y * b + z * c - 1)); s += e * k; ws += e; } const k = s / ws; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); uv[i * 2] = .5 + x * .45; uv[i * 2 + 1] = .5 + z * .45 + y * .2; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}

export function wonderSteps(site, look, world, group) {
  const T = world.terrain, M = look.M, R = rng(Math.round(site.x * 131 + site.z * 17) + 5), [x0, z0] = [site.x, site.z], y0 = T.ground(x0, z0), yaw = site.yaw || 0;
  const r = (a, b) => a + (b - a) * R();
  const bufs = {}, buf = name => bufs[name] || (bufs[name] = new Buffer());
  const add = (name, g, colour, x = 0, y = 0, z = 0) => { g.translate(x, y, z); buf(name).addGeometry(tinted(g, colour)); g.dispose(); };
  const finish = () => { for (const [name, b] of Object.entries(bufs)) { const g = b.geometry(); if (!g) continue; const m = new THREE.Mesh(g, M[name]); m.name = site.kind + ' ' + name; m.castShadow = M.shadows; m.receiveShadow = M.shadows; group.add(m); } };
  const ground = (x, z) => T.ground(x, z);
  // a toadstool: cream stem, red cap with white dots
  function toadstool(x, z, s, cap = [.86, .14, .1]) { const y = ground(x, z);
    add('rock', new THREE.CylinderGeometry(.05 * s, .075 * s, .24 * s, 8), [1.05, .98, .86], x, y + .12 * s, z);
    add('rock', new THREE.SphereGeometry(.19 * s, 12, 6, 0, TAU, 0, Math.PI / 2).scale(1, .78, 1), cap, x, y + .22 * s, z);
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + s * 3, q = k ? .11 * s : 0; add('rock', new THREE.SphereGeometry(.026 * s, 6, 4), [1.15, 1.12, 1.05], x + Math.cos(a) * q, y + .22 * s + Math.sqrt(Math.max(0, (.19 * s) ** 2 - q * q)) * .78 - .008, z + Math.sin(a) * q); } }

  /* A small tree made the way the forest's trees are: a fluted trunk with roots, a few boughs, and a crown of
     leaf cards shaded towards the sun (the shared leaf material, so it turns translucent in front of Fuchs). */
  function tree({girth = .3, height = .42, cards = 56, crown = 2, size = [1.3, .9], shade = null} = {}) {
    const t = {x: x0, z: z0, r: girth, s: 1, height}, {geo, crownY} = trunkGeometry(t, y0, R, {segments: 16, rings: 10}); buf('bark').addGeometry(geo); geo.dispose();
    for (const g of rootGeometries(t, T.ground, R, {count: 5})) { buf('bark').addGeometry(g); g.dispose(); }
    for (let k = 0; k < 4; k++) { const a = k * 1.6 + r(0, .6), out = r(.9, 1.4), pts = [[0, -1.1, 0], [Math.cos(a) * out * .35, -.45, Math.sin(a) * out * .35], [Math.cos(a) * out, .25, Math.sin(a) * out]].map(([x, y, z]) => new THREE.Vector3(x0 + x, crownY + y, z0 + z));
      add('bark', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, .085, 6), [1, .78, .6]); }
    const list = crownCards(x0, crownY + .15, z0, crown, cards, R, world.sunDir, size, .82); if (shade) for (const c of list) c.c = shade(c.c);
    const card = new THREE.PlaneGeometry(1, 1), n = card.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    const m = instanced(card, M.leaves, list, {cast: M.shadows, receive: false, depth: M.leafDepth, name: site.kind + ' leaves'}); if (m) group.add(m);
    return {crownY, list, card};
  }

  const kinds = {
    ring() { const n = 9; for (let k = 0; k < n; k++) { const a = k / n * TAU + r(-.12, .12), d = 1.35 + r(-.1, .1); toadstool(x0 + Math.cos(a) * d, z0 + Math.sin(a) * d, r(.75, 1.35)); }
      for (let k = 0; k < 3; k++) toadstool(x0 + r(-.3, .3), z0 + r(-.3, .3), r(.45, .6), [.78, .56, .3]); },
    // an old hollow trunk lying in the grass: furrowed bark with moss along the top, one end broken off in
    // splinters and one sawn clean with its rings showing, stubs of branches, moss cushions, toadstools, a snail
    *log() { const len = 3.6, lay = g => g.rotateZ(Math.PI / 2).rotateY(yaw), y = y0 + .7, along = t => [x0 + Math.cos(yaw) * t, z0 - Math.sin(yaw) * t];
      /* The bark has rotted away in one place, up on the side of the child: there Fuchs looks out when he goes through (log-walk.js).
         Shell and inside share one grid; its vertices round the opening are pulled onto a ragged oval and what lies within is left out. */
      const N = 40, H = 24, T0 = -site.opening, A0 = .98, WA = .52, WT = .62, col = new THREE.Color(), oval = (a, t) => Math.hypot((a - A0) / WA, (t - T0) / WT), rag = q => 1 + .1 * Math.sin(q * 5 + 1) + .06 * Math.sin(q * 11);
      const place = (i, j) => { let a = i / N * TAU - Math.PI, t = (j / H - .5) * len; const d = oval(a, t); if (d < 1.42 && d > .01) { const q = Math.atan2((t - T0) / WT, (a - A0) / WA), out = d > .78, k = out ? rag(q) + Math.max(0, d - .78) * (1.42 - rag(q)) / .64 : d; a = A0 + (a - A0) / d * k; t = T0 + (t - T0) / d * k; return [a, t, out]; } return [a, t, d >= 1]; };
      const grid = Array.from({length: N + 1}, (_, i) => Array.from({length: H + 1}, (_, j) => place(i, j))), open = (i, j) => !(grid[i][j][2] && grid[i + 1][j][2] && grid[i][j + 1][2] && grid[i + 1][j + 1][2]);
      const tube = (radius, colour, flip) => { const at = [], c = [], index = [], uv = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= H; j++) { const [a, t] = grid[i][j], [rr, py] = radius(a, t); at.push(Math.cos(a) * rr, py, Math.sin(a) * rr); colour(a, t); c.push(col.r, col.g, col.b); uv.push(i / N, j / H); }
        for (let i = 0; i < N; i++) for (let j = 0; j < H; j++) { if (open(i, j)) continue; const p = i * (H + 1) + j, q = p + H + 1; index.push(...(flip ? [p, q, p + 1, q, q + 1, p + 1] : [p, p + 1, q, q, p + 1, q + 1])); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(index); g.computeVertexNormals(); return g; };
      const skin = (a, py) => { const end = py / (len / 2), furrow = 1 + .05 * Math.sin(a * 9 + py * 1.3) + .03 * Math.sin(a * 17 - py * 2.1) + .04 * Math.sin(py * 3 + a * 2), jag = end < -.98 ? .12 + .2 * Math.abs(Math.sin(a * 3.5 + 1)) + .1 * Math.sin(a * 11) : 0;   // the broken end: splinters of different length
        return [(.83 - end * .03) * furrow, py - jag]; }, wall = (a, py) => [.7 - py / len * .04, py * .985];
      yield; const shell = tube(skin, (a, py) => { // once it is laid down, the trunk's +x side is up: moss there, darker bark underneath
        const up = Math.cos(a), moss = Math.max(0, Math.min(1, (up - .35) * 2.2 + .25 * Math.sin(py * 4 + a * 5))); col.setRGB(1, .86, .72).lerp(new THREE.Color(.5, .72, .3), moss * .85).multiplyScalar(.82 + .18 * up + .1 * Math.sin(a * 9 + py * 1.3)); }, false);
      lay(shell).translate(x0, y, z0); buf('bark').addGeometry(shell); shell.dispose();
      yield; const inner = tube(wall, (a, t) => { const lit = Math.max(0, 1.5 - oval(a + 1.6, t) * .45); col.setRGB(.3, .22, .16).multiplyScalar(1 + .8 * lit); }, true); lay(inner).translate(x0, y, z0); buf('log').addGeometry(inner); inner.dispose();
      yield; { // the pale broken edge round the opening, from the bark to the inside
        const at = [], c = [], index = [], edge = []; for (let i = 0; i < N; i++) for (let j = 0; j < H; j++) if (open(i, j)) for (const [e, f, ni, nj] of [[[i, j], [i + 1, j], i, j - 1], [[i + 1, j], [i + 1, j + 1], i + 1, j], [[i + 1, j + 1], [i, j + 1], i, j + 1], [[i, j + 1], [i, j], i - 1, j]]) if (!open(ni, nj)) edge.push([e, f]);
        for (const pair of edge) { const n = at.length / 3; for (const [i, j] of pair) { const [a, t] = grid[i][j]; for (const f of [skin, wall]) { const [rr, py] = f(a, t); at.push(Math.cos(a) * rr, py, Math.sin(a) * rr); c.push(...(f === skin ? [1.25, 1.02, .74] : [.62, .46, .32])); } } index.push(n, n + 1, n + 2, n + 2, n + 1, n + 3, n, n + 2, n + 1, n + 2, n + 3, n + 1); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(at.flatMap((v, i) => i % 3 === 2 ? [] : [v]), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(index);
        const normal = at.map((v, i) => { const k = i - i % 3, l = Math.hypot(at[k], at[k + 2]) || 1; return i % 3 === 1 ? 0 : v / l; }); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3)); lay(g).translate(x0, y, z0); buf('log').addGeometry(g); g.dispose(); }
      yield; { const [x, z] = along(len / 2); add('log', new THREE.RingGeometry(.7, .86, 28, 3).rotateY(Math.PI / 2).rotateY(yaw), [1.55, 1.3, .95], x, y, z); add('log', new THREE.RingGeometry(.74, .78, 28).rotateY(Math.PI / 2).rotateY(yaw), [1.1, .85, .6], x + Math.cos(yaw) * .004, y, z - Math.sin(yaw) * .004); }
      yield; for (const [t, a, l] of [[1.2, -.9, .5], [-1, -1.1, .42]]) { const [x, z] = along(t), g = new THREE.CylinderGeometry(.09, .13, l, 8).translate(0, l / 2 + .72, 0).rotateZ(a * .5).rotateX(a * .6).rotateY(yaw); add('bark', g, [1, .84, .7], x, y - .1, z); }
      yield; for (let k = 0; k < 7; k++) { const [x, z] = along(r(-.42, .42) * len); add('soft', lump(R, r(.2, .34), 1, .22).scale(1.5, .3, 1.1), k % 2 ? [.3, .52, .16] : [.38, .6, .2], x + r(-.2, .2), y + .78, z + r(-.2, .2)); }
      yield; for (let k = 0; k < 5; k++) { const t = r(-.45, .45) * len, side = k % 2 ? 1 : -1, [x, z] = along(t); toadstool(x + Math.sin(yaw) * side * r(.95, 1.2), z + Math.cos(yaw) * side * r(.95, 1.2), r(.55, .95), k % 2 ? [.86, .62, .28] : [.8, .5, .22]); }
      yield; { const [x, z] = along(-.3); add('rock', new THREE.SphereGeometry(.075, 10, 8).scale(1, 1, .7), [.75, .55, .32], x, y + .93, z); add('rock', new THREE.TorusGeometry(.04, .018, 5, 10), [.5, .34, .2], x, y + .93, z + .055); add('rock', new THREE.SphereGeometry(.04, 8, 6).scale(2.4, .7, 1), [.78, .72, .6], x + .06, y + .86, z); } },
    *stones() { const n = 6; for (let k = 0; k < n; k++) { yield; const a = k / n * TAU + .3, d = 2.5, h = r(.55, .85), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d;
        add('rock', lump(R, .5, 1, .14).scale(1.05, h * 2, .7).rotateY(-a + r(-.3, .3)).rotateZ(r(-.08, .08)), [.66, .65, .62], x, ground(x, z) + h * .75, z);
        add('rock', lump(R, .3, 1, .2).scale(1.25, .3, .95), [.34, .52, .2], x, ground(x, z) + h * 1.72, z); }
      add('rock', lump(R, .7, 1, .12).scale(1.2, .28, 1), [.6, .6, .57], x0, y0 + .12, z0); },
    berries() { const berry = site.berry === 'blue' ? [.26, .32, .95] : [1.25, .12, .12], dark = site.berry === 'blue' ? [.16, .2, .6] : [.8, .08, .1], cards = [];
      const domes = [[0, 0, .78], [.75, .25, .6], [-.6, .45, .55], [.15, -.7, .5]];
      for (const [dx, dz, s2] of domes) { const a = yaw, x = x0 + Math.cos(a) * dx - Math.sin(a) * dz, z = z0 + Math.sin(a) * dx + Math.cos(a) * dz, y = ground(x, z);
        for (let k = 0; k < 5; k++) { const b = k * 1.3 + s2 * 5; add('bark', new THREE.CylinderGeometry(.012, .028, s2 * .9, 5).translate(0, s2 * .45, 0).rotateZ(.5).rotateY(b), [.8, .62, .46], x, y, z); }
        const dome = crownCards(x, y + s2 * .55, z, s2 * .82, Math.round(26 * s2 + 8), R, world.sunDir, [.42, .3], .8); for (const c of dome) { c.c = new THREE.Color(c.c * .95, c.c * 1.08, c.c * .8); cards.push(c); }
        for (let k = 0; k < Math.round(16 * s2); k++) { const c = dome[(k * 5) % dome.length], ox = c.x - x, oz = c.z - z, d = Math.hypot(ox, oz) || 1, bx = c.x + ox / d * .07, by = c.y + r(-.06, .1), bz = c.z + oz / d * .07;
          for (let j = 0; j < 3; j++) add('rock', new THREE.SphereGeometry(r(.035, .05), 7, 5), j ? berry : dark, bx + r(-.05, .05), by + r(-.05, .05), bz + r(-.05, .05)); } }
      const card = new THREE.PlaneGeometry(1, 1), n = card.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
      const m = instanced(card, M.leaves, cards, {cast: M.shadows, receive: false, depth: M.leafDepth, name: 'berry bush leaves'}); if (m) group.add(m); },
  };
  Object.assign(kinds, {
    // the well: a wall of single stones in three courses with a rim of cap stones, moss and paving round it,
    // a timber frame with braces, a shingled roof, a windlass with rope and crank, and a hooped bucket
    *well() { const rot = g => g.rotateY(yaw), off = (dx, dz) => [x0 + Math.cos(yaw) * dx + Math.sin(yaw) * dz, z0 - Math.sin(yaw) * dx + Math.cos(yaw) * dz];
      const greys = [[.74, .72, .68], [.66, .65, .62], [.8, .76, .7], [.6, .6, .58]], timber = [1.02, .8, .6], dark = [.7, .52, .38];
      yield; for (let row = 0; row < 3; row++) for (let k = 0; k < 12; k++) { const a = (k + row * .5) / 12 * TAU, s2 = r(.9, 1.1); add('rock', lump(R, .15, 1, .12).scale(1.55 * s2, .78, 1.05).rotateY(-a + Math.PI / 2), greys[(k + row) % 4], x0 + Math.cos(a) * .84, y0 + .12 + row * .215, z0 + Math.sin(a) * .84); }
      yield; for (let k = 0; k < 12; k++) { const a = (k + .25) / 12 * TAU; add('rock', lump(R, .15, 1, .1).scale(1.7, .42, 1.35).rotateY(-a + Math.PI / 2), greys[(k * 3) % 4], x0 + Math.cos(a) * .85, y0 + .76, z0 + Math.sin(a) * .85); }
      const inner = new THREE.CylinderGeometry(.74, .74, .8, 16, 1, true).scale(-1, 1, 1); inner.computeVertexNormals(); add('rock', inner, [.26, .26, .27], x0, y0 + .4, z0);
      add('rock', new THREE.CylinderGeometry(.8, .84, .7, 16, 1, true), [.5, .5, .48], x0, y0 + .35, z0);
      add('rock', new THREE.CircleGeometry(.74, 16).rotateX(-Math.PI / 2), [.1, .32, .48], x0, y0 + .5, z0); add('rock', new THREE.RingGeometry(.3, .36, 14).rotateX(-Math.PI / 2), [.4, .62, .74], x0 + .12, y0 + .505, z0 - .1);
      yield; for (let k = 0; k < 6; k++) { const a = r(0, TAU); add('rock', lump(R, r(.09, .15), 1, .25).scale(1.3, .4, 1), [.3, .5, .17], x0 + Math.cos(a) * .9, y0 + r(.3, .82), z0 + Math.sin(a) * .9); }
      yield; for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + r(-.1, .1), d = r(1.2, 1.5), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; add('rock', lump(R, r(.17, .25), 0, .15).scale(1, .16, .85).rotateY(r(0, 3)), greys[k % 4], x, ground(x, z) + .02, z); }
      yield; for (const sd of [-1, 1]) { const [x, z] = off(sd * .98, 0); add('wood', new THREE.CylinderGeometry(.065, .08, 2.0, 8), timber, x, y0 + 1, z);
        for (const fb of [-1, 1]) { const [bx, bz] = off(sd * .98, fb * .2); add('wood', rot(new THREE.CylinderGeometry(.035, .035, .62, 6).rotateX(fb * -.7)), dark, bx, y0 + 1.72, bz); } }
      add('wood', rot(new THREE.CylinderGeometry(.075, .075, 2.3, 10).rotateZ(Math.PI / 2)), dark, x0, y0 + 1.42, z0);                       // windlass
      yield; for (let k = -2; k <= 2; k++) { const [x, z] = off(k * .05, 0); add('rock', rot(new THREE.TorusGeometry(.09, .022, 5, 12).rotateY(Math.PI / 2)), [1.05, .9, .62], x, y0 + 1.42, z); }
      yield; { const [x, z] = off(1.2, 0), [x2, z2] = off(1.2, .16), [x3, z3] = off(1.3, .16); add('wood', rot(new THREE.CylinderGeometry(.022, .022, .34, 6).rotateX(Math.PI / 2)), [.5, .42, .36], x, y0 + 1.42, z + 0); add('wood', new THREE.CylinderGeometry(.03, .03, .2, 6).rotateZ(Math.PI / 2).rotateY(yaw), timber, (x2 + x3) / 2, y0 + 1.42, (z2 + z3) / 2); }
      // the roof: rows of single shingles in mixed reds over dark boards, a ridge cap with knobs, timber gables
      // with trim boards, and a little moss
      yield; { const TH = .7, cs = Math.cos(TH), sn = Math.sin(TH), ridge = 2.66, put = (name, g, colour, lx, ly, lz) => add(name, rot(g.translate(lx, ly, lz)), colour, x0, y0, z0);
        const reds = [[1.05, .44, .3], [.9, .36, .26], [1.16, .52, .35], [.8, .32, .24], [1, .4, .27]];
        for (const sd of [-1, 1]) { put('wood', new THREE.BoxGeometry(2.42, .03, 1.16).rotateX(sd * TH), [.42, .3, .24], 0, ridge - .03 - .56 * sn, sd * .56 * cs);
          for (let row = 0; row < 6; row++) { const s2 = .1 + row * .19, n = 9; for (let k = 0; k < n + (row % 2); k++) { const lx = (k - (n - 1 + (row % 2)) / 2) * .285, w = row % 2 && (k === 0 || k === n) ? .14 : .275;
            put('wood', new THREE.BoxGeometry(w, .034, .27).rotateX(sd * TH + sd * .06).rotateZ(r(-.012, .012)), reds[Math.floor(R() * reds.length)], row % 2 && k === 0 ? lx + .07 : row % 2 && k === n ? lx - .07 : lx, ridge + .035 - s2 * sn + r(-.004, .004), sd * s2 * cs); } }
          // trim boards along the gable edges, front and back
          for (const end of [-1, 1]) put('wood', new THREE.BoxGeometry(.06, .11, 1.3).rotateX(sd * TH), [1.2, 1, .8], end * 1.3, ridge - .04 - .58 * sn, sd * .58 * cs); }
        put('wood', new THREE.CylinderGeometry(.065, .065, 2.7, 8).rotateZ(Math.PI / 2), [.62, .26, .2], 0, ridge + .075, 0); for (const end of [-1, 1]) put('rock', new THREE.SphereGeometry(.085, 9, 7), [.62, .26, .2], end * 1.37, ridge + .075, 0);
        for (const end of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(-.86, 0); tri.lineTo(.86, 0); tri.lineTo(0, .86 * sn / cs); tri.closePath(); put('wood', new THREE.ExtrudeGeometry(tri, {depth: .04, bevelEnabled: false}).translate(0, 0, -.02).rotateY(Math.PI / 2), [1.1, .86, .64], end * 1.02, ridge - .78, 0);
          put('rock', new THREE.CylinderGeometry(.1, .1, .05, 12).rotateZ(Math.PI / 2), [.3, .22, .18], end * 1.03, ridge - .42, 0); put('wood', new THREE.BoxGeometry(.07, .07, 1.74), dark, end * 1.02, ridge - .8, 0); }
        for (let k = 0; k < 3; k++) put('rock', lump(R, r(.12, .2), 1, .25).scale(1.3, .3, 1).rotateX(TH), [.32, .52, .18], r(-.9, .9), ridge + .05 - r(.5, .9) * sn, r(.5, .9) * cs); }
      // rope and bucket, hanging a little to one side
      yield; { const [x, z] = off(.12, 0); add('rock', new THREE.CylinderGeometry(.014, .014, .42, 5), [1.05, .9, .62], x, y0 + 1.2, z);
        add('wood', new THREE.CylinderGeometry(.17, .13, .26, 12), [1.15, .9, .64], x, y0 + .88, z); for (const h of [.8, .95]) add('rock', new THREE.TorusGeometry(h > .9 ? .163 : .143, .014, 5, 14).rotateX(Math.PI / 2), [.34, .32, .32], x, y0 + h, z);
        add('rock', rot(new THREE.TorusGeometry(.15, .012, 5, 12, Math.PI)), [.34, .32, .32], x, y0 + 1.0, z); add('rock', new THREE.CircleGeometry(.15, 12).rotateX(-Math.PI / 2), [.12, .34, .5], x, y0 + .97, z); }
      // flowers at its foot
      yield; for (let k = 0; k < 9; k++) { const a = r(0, TAU), d = r(1.0, 1.15), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d, y = ground(x, z); add('rock', new THREE.CylinderGeometry(.008, .008, .16, 4), [.3, .55, .18], x, y + .08, z); add('rock', new THREE.SphereGeometry(.035, 6, 5), [[1.3, 1.05, .25], [.5, .55, 1.3], [1.3, 1.25, 1.2]][k % 3], x, y + .17, z); } },
    lanterns() { const lights = [];
      for (const [x, z, a] of site.posts) { const y = ground(x, z), lx = x + Math.cos(a) * .32, lz = z + Math.sin(a) * .32;
        add('wood', new THREE.CylinderGeometry(.05, .075, 1.75, 7), [.72, .55, .42], x, y + .87, z); add('wood', new THREE.BoxGeometry(.5, .06, .06).rotateY(-a), [.72, .55, .42], x + Math.cos(a) * .18, y + 1.72, z + Math.sin(a) * .18);
        add('rock', new THREE.BoxGeometry(.2, .05, .2), [.3, .24, .2], lx, y + 1.62, lz); add('rock', new THREE.BoxGeometry(.2, .04, .2), [.3, .24, .2], lx, y + 1.36, lz);
        add('rock', new THREE.BoxGeometry(.15, .22, .15), [3.4, 2.5, 1.1], lx, y + 1.49, lz); add('rock', new THREE.ConeGeometry(.16, .12, 4).rotateY(Math.PI / 4), [.3, .24, .2], lx, y + 1.7, lz);
        lights.push(lx, y + 1.49, lz); }
      const glow = canvasTex(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,236,170,.9)'); q.addColorStop(.3, 'rgba(255,205,110,.4)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
      const p = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lights, 3)), new THREE.PointsMaterial({map: glow, size: 1.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}));
      p.name = 'lantern glow'; p.renderOrder = 5; group.add(p); },
    table() { add('log', new THREE.CylinderGeometry(.85, 1, .55, 18), [1.3, 1.05, .8], x0, y0 + .27, z0);
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + .5, x = x0 + Math.cos(a) * 1.35, z = z0 + Math.sin(a) * 1.35; add('log', new THREE.CylinderGeometry(.27, .32, .32, 12), [1.2, .98, .76], x, ground(x, z) + .16, z); }
      add('rock', new THREE.CylinderGeometry(.6, .6, .015, 20), [1.25, 1.2, 1.05], x0, y0 + .56, z0);
      // an open pot of honey within reach of the stool behind, its lid beside it (Fuchs sits there: forest3d.js, `SEATS`)
      add('rock', new THREE.LatheGeometry([[.085, 0], [.108, .03], [.112, .1], [.1, .145], [.108, .165], [.092, .165], [.088, .13]].map(([a, b]) => new THREE.Vector2(a, b)), 18), [1.25, .8, .42], x0 + .25, y0 + .56, z0 - .62); add('rock', new THREE.CircleGeometry(.092, 18).rotateX(-Math.PI / 2), [1.6, .8, .1], x0 + .25, y0 + .695, z0 - .62);
      add('rock', new THREE.CylinderGeometry(.115, .115, .025, 16), [.9, .7, .5], x0 + .5, y0 + .58, z0 - .4); add('rock', new THREE.SphereGeometry(.025, 8, 6), [.9, .7, .5], x0 + .5, y0 + .605, z0 - .4);
      add('rock', new THREE.CylinderGeometry(.17, .18, .1, 12), [1.3, 1.15, .9], x0 - .2, y0 + .62, z0 + .1); add('rock', new THREE.SphereGeometry(.04, 7, 5), [.9, .12, .14], x0 - .2, y0 + .7, z0 + .1);
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + .5; add('rock', new THREE.SphereGeometry(.07, 9, 5, 0, TAU, Math.PI / 2, Math.PI / 2), [.62, .42, .24], x0 + Math.cos(a) * .42, y0 + .64, z0 + Math.sin(a) * .42); } },
    // a picnic place as in many Swiss woods: a heavy timber table with fixed benches, and a fire place with a
    // ring of stones, a swivelling grill on an iron post with two sausages on it, log seats and a pile of firewood
    *picnic() { const wood = [1.18, .95, .7], woodDark = [.95, .74, .54], iron = [.2, .2, .22], put = (name, g, colour, lx, ly, lz) => add(name, g.translate(lx, ly, lz).rotateY(yaw), colour, x0, y0, z0);
      yield; for (let k = -1; k <= 1; k++) put('wood', new THREE.BoxGeometry(2.3, .07, .27), k ? wood : [1.25, 1.02, .76], 0, .78, k * .285);
      yield; for (const sd of [-1, 1]) { for (let k = 0; k < 2; k++) put('wood', new THREE.BoxGeometry(2.3, .06, .17), k ? wood : woodDark, 0, .46, sd * (.78 + k * .185));
        for (const end of [-1, 1]) { put('wood', new THREE.BoxGeometry(.1, .9, .1).rotateX(sd * -.42), woodDark, end * .85, .4, sd * .34); put('wood', new THREE.BoxGeometry(.1, .09, .5), woodDark, end * .85, .4, sd * .72); } }
      yield; for (const end of [-1, 1]) { put('wood', new THREE.BoxGeometry(.1, .09, .86), woodDark, end * .85, .72, 0); put('wood', new THREE.BoxGeometry(.1, .09, 1.9), woodDark, end * .85, .4, 0); }
      put('wood', new THREE.BoxGeometry(1.7, .08, .08), woodDark, 0, .4, 0);
      // on the table: a loaf and an apple; the cup is the one Fuchs drinks from (forest3d.js, `bench`)
      put('rock', new THREE.SphereGeometry(.13, 10, 7).scale(1.5, .7, 1), [1.05, .7, .38], -.45, .88, .05); put('rock', new THREE.SphereGeometry(.06, 8, 6), [1.25, .14, .1], .5, .875, .1);
      // the fire place
      const [fx, fz] = site.fire, fy = ground(fx, fz), greys = [[.7, .68, .64], [.6, .6, .58], [.76, .72, .66]];
      yield; for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + r(-.08, .08); add('rock', lump(R, r(.15, .2), 1, .14).scale(1.25, .85, 1).rotateY(-a), greys[k % 3], fx + Math.cos(a) * .66, fy + .1, fz + Math.sin(a) * .66); }
      // a bed of ash and glowing embers, and split logs leaning together over it: bark outside, pale wood where
      // they were split, charred black where they stand in the fire (the flames themselves burn in world/life.js)
      add('rock', new THREE.CircleGeometry(.58, 16).rotateX(-Math.PI / 2), [.3, .29, .28], fx, fy + .04, fz);
      yield; for (let k = 0; k < 16; k++) { const a = r(0, TAU), d = Math.sqrt(R()) * .5; add('rock', lump(R, r(.03, .06), 0, .3).scale(1, .5, 1), k % 3 ? [.12, .11, .11] : [.62, .6, .58], fx + Math.cos(a) * d, fy + .06, fz + Math.sin(a) * d); }
      yield; for (let k = 0; k < 14; k++) { const a = r(0, TAU), d = Math.sqrt(R()) * .3; add('rock', lump(R, r(.035, .065), 0, .3).scale(1, .6, 1), k % 2 ? [5, 1.7, .25] : [3.4, .7, .12], fx + Math.cos(a) * d, fy + r(.06, .13), fz + Math.sin(a) * d); }   // embers
      const split = (len, rad, bark) => { const g = new THREE.CylinderGeometry(rad * .85, rad, len, 9, 6, false, 0, Math.PI * 1.25), q = g.attributes.position, nrm = g.attributes.normal, col = new Float32Array(q.count * 3), c = new THREE.Color();
        for (let i = 0; i < q.count; i++) { const t = q.getY(i) / len + .5, outside = Math.hypot(nrm.getX(i), nrm.getZ(i)) > .5; c.setRGB(...(outside ? bark : [1.35, 1.08, .74])).multiplyScalar(.85 + .3 * R()); c.lerp(new THREE.Color(.07, .06, .06), Math.max(0, Math.min(1, 1.15 - t * 2.6))); if (t < .12) c.lerp(new THREE.Color(2.6, .7, .1), .45); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; };
      const lean = (g, len, tilt, a, base) => { g.translate(0, len / 2, 0).rotateZ(tilt).rotateY(-a).translate(fx + Math.cos(a) * base, fy + .05, fz + Math.sin(a) * base); buf('log').addGeometry(g); g.dispose(); };
      yield; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + r(-.12, .12), len = r(.5, .6); lean(split(len, r(.055, .07), k % 2 ? [.62, .42, .27] : [.5, .34, .22]).rotateY(r(0, TAU)), len, r(.68, .78), a, r(.3, .34)); }   // tops about half a metre up, well under the grate
      yield; for (let k = 0; k < 5; k++) { const a = k * 1.3 + .4, len = r(.3, .38); lean(split(len, .026, [.55, .4, .26]), len, r(.7, .85), a, r(.16, .2)); }   // kindling inside
      yield; for (const [a, d] of [[.6, .78], [3.4, .8]]) { const g = split(.6, .07, [.6, .41, .27]).rotateZ(Math.PI / 2).rotateY(a + 1.2).translate(fx + Math.cos(a) * d * .55, fy + .1, fz + Math.sin(a) * d * .55); buf('log').addGeometry(g); g.dispose(); }   // two lying in the ring, ready to go on
      const glow = canvasTex(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,190,90,.75)'); q.addColorStop(.4, 'rgba(255,130,50,.3)'); q.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
      const ember = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([fx, fy + .22, fz], 3)), new THREE.PointsMaterial({map: glow, size: 1.7, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false})); ember.name = 'fire glow'; ember.renderOrder = 5; group.add(ember);
      // swivel grill above the fire: post, arm, round grate with bars, two sausages (the flames stay below the grate)
      const gy = fy + .82; add('rock', new THREE.CylinderGeometry(.03, .035, 1.4, 7), iron, fx + .82, fy + .7, fz); add('rock', new THREE.CylinderGeometry(.018, .018, .86, 6).rotateZ(Math.PI / 2), iron, fx + .4, gy, fz);
      add('rock', new THREE.TorusGeometry(.36, .018, 5, 20).rotateX(Math.PI / 2), iron, fx, gy, fz); for (let k = -3; k <= 3; k++) { const w = Math.sqrt(Math.max(0, .36 * .36 - (k * .09) ** 2)) * 2; add('rock', new THREE.CylinderGeometry(.008, .008, w, 4).rotateX(Math.PI / 2), iron, fx + k * .09, gy, fz); }
      yield; for (const dz of [-.1, .1]) { add('rock', new THREE.CapsuleGeometry(.035, .2, 4, 8).rotateZ(Math.PI / 2), [1.05, .36, .2], fx + r(-.05, .05), gy + .045, fz + dz); }
      // two log seats and the firewood
      yield; for (const a of [2.3, 3.9]) { const x = fx + Math.cos(a) * 1.45, z = fz + Math.sin(a) * 1.45; add('log', new THREE.CylinderGeometry(.26, .3, .42, 12), [1.25, 1, .78], x, ground(x, z) + .21, z); }
      yield; { const wx = fx + 1.7, wz = fz - 1.1, wy = ground(wx, wz); for (let row = 0; row < 3; row++) for (let k = 0; k < 4 - row; k++) add('log', new THREE.CylinderGeometry(.085, .085, .7, 8).rotateX(Math.PI / 2), (k + row) % 2 ? [1.2, .95, .72] : [1.05, .82, .6], wx + (k - (3 - row) / 2) * .18, wy + .09 + row * .155, wz); } },
    // a toadstool big enough to live in: door, round window with a light, chimney, stepping stones
    fairyhouse() { add('rock', new THREE.CylinderGeometry(.56, .72, 1.3, 14), [1.2, 1.1, .94], x0, y0 + .65, z0);
      add('soft', new THREE.SphereGeometry(1.3, 18, 9, 0, TAU, 0, Math.PI / 2).scale(1, .72, 1), [.9, .15, .11], x0, y0 + 1.22, z0);
      add('rock', new THREE.CircleGeometry(1.28, 18).rotateX(Math.PI / 2), [1.1, .95, .8], x0, y0 + 1.23, z0);
      for (let k = 0; k < 11; k++) { const a = k * 2.4, q = k ? r(.3, 1.05) : 0; add('soft', new THREE.SphereGeometry(r(.09, .16), 8, 5).scale(1, .5, 1), [1.25, 1.2, 1.1], x0 + Math.cos(a) * q, y0 + 1.22 + Math.sqrt(Math.max(0, 1.69 - q * q)) * .72, z0 + Math.sin(a) * q); }
      const front = (dx, y, out = .6) => [x0 + Math.sin(yaw) * out + Math.cos(yaw) * dx, y0 + y, z0 + Math.cos(yaw) * out - Math.sin(yaw) * dx];
      add('wood', new THREE.BoxGeometry(.34, .5, .08).rotateY(yaw), [.95, .6, .36], ...front(0, .27, .66)); add('wood', new THREE.CylinderGeometry(.17, .17, .08, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).rotateY(yaw), [.95, .6, .36], ...front(0, .52, .66));
      add('rock', new THREE.SphereGeometry(.03, 6, 5), [1.6, 1.2, .4], ...front(.1, .3, .72));
      add('rock', new THREE.CylinderGeometry(.15, .15, .06, 12).rotateX(Math.PI / 2).rotateY(yaw), [3.2, 2.5, 1.1], ...front(.36, .88, .5)); add('wood', new THREE.TorusGeometry(.15, .03, 5, 12).rotateY(yaw), [.95, .6, .36], ...front(.36, .88, .53));
      add('rock', new THREE.CylinderGeometry(.09, .11, .5, 8), [.62, .6, .58], x0 - .5, y0 + 2.05, z0 - .2); add('rock', new THREE.CylinderGeometry(.12, .12, .07, 8), [.5, .48, .46], x0 - .5, y0 + 2.32, z0 - .2);
      for (let k = 1; k <= 3; k++) { const [x, , z] = front(r(-.12, .12), 0, .75 + k * .5); add('rock', lump(R, .2, 0, .15).scale(1, .22, .85), [.68, .66, .62], x, ground(x, z) + .03, z); }
      for (let k = 0; k < 4; k++) { const a = yaw + 1.2 + k * .9; toadstool(x0 + Math.sin(a) * 1.25, z0 + Math.cos(a) * 1.25, r(.5, .8)); } },
    // an apple tree: leafy crown like the forest's trees, red and yellow-red apples hanging in it and lying in the grass
    apple() { const {list} = tree({cards: 64, crown: 2.05});
      for (let k = 0; k < 30; k++) { const c = list[(k * 7) % list.length], dx = c.x - x0, dz = c.z - z0, d = Math.hypot(dx, dz) || 1, red = k % 4 ? [1.3, .13, .08] : [1.35, .62, .12];
        add('soft', new THREE.SphereGeometry(r(.09, .12), 9, 7).scale(1, .92, 1), red, c.x + dx / d * .32, c.y - .28, c.z + dz / d * .32); add('soft', new THREE.CylinderGeometry(.008, .008, .09, 4), [.4, .3, .18], c.x + dx / d * .32, c.y - .14, c.z + dz / d * .32); }
      for (let k = 0; k < 7; k++) { const a = r(0, TAU), d = r(.8, 2.4), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; add('rock', new THREE.SphereGeometry(.1, 8, 6), k % 3 ? [1.3, .13, .08] : [1.35, .62, .12], x, ground(x, z) + .08, z); } },
    // a Hochsitz as they stand at the edge of many Swiss meadows: a small box of weathered boards against a tree, on
    // posts with crossed braces, open windows, a sloping roof with moss on it, and a ladder up to its door in the back
    highseat() { tree({girth: .46, height: 1.24, cards: 92, crown: 2.7, size: [1.7, 1.15]});
      const [bx, bz] = site.box, F = site.floor, W = 2.1, D = 1.75, H = 2.05, timber = [.98, .8, .62], grey = [[1.02, .9, .76], [.9, .78, .64], [1.1, .96, .8], [.84, .74, .62]], dark = [.66, .52, .4], cx = x0 + bx, cz = z0 + bz, y = y0 + F;
      const put = (name, g, colour, lx, ly, lz) => add(name, g, colour, cx + lx, y + ly, cz + lz), any = () => grey[Math.floor(R() * grey.length)];
      /** A round pole from a to b (local to the box's floor). */
      const pole = (a, b, w, colour = timber) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(w * .92, w, d.length(), 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); put('wood', g, colour, m.x, m.y, m.z); };
      const foot = (lx, lz) => ground(cx + lx, cz + lz) - y - .1;
      // four posts, splayed a little, with crossed braces, and beams that rest on the tree
      const at = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => ({top: [a * (W / 2 - .06), 0, b * (D / 2 - .06)], low: [a * (W / 2 + (a < 0 ? .12 : -.02)), foot(a * W / 2, b * D / 2), b * (D / 2 + .1)]}));
      for (const p of at) pole(p.low, p.top, .075); const mid = (p, k) => p.low.map((v, i) => v + (p.top[i] - v) * k);
      for (const [a, b] of [[0, 1], [1, 3], [0, 2]]) { pole(mid(at[a], .22), mid(at[b], .9), .042, dark); pole(mid(at[b], .22), mid(at[a], .9), .042, dark); }
      for (const s of [-1, 1]) pole([-W / 2 - .15, -.1, s * (D / 2 - .14)], [-bx + .1, -.1, s * (D / 2 - .3)], .07); pole([W / 2 - .1, -1.1, 0], [-bx, -.12, 0], .06, dark);
      // floor boards, wall boards (upright, each a little different), window openings to the front and the sides
      for (let k = 0; k < 8; k++) put('wood', new THREE.BoxGeometry(W + .1, .05, D / 8 - .008), any(), 0, 0, (k - 3.5) * D / 8);
      const board = (lx, lz, w, h0, h1, side) => put('wood', side ? new THREE.BoxGeometry(.035, h1 - h0, w) : new THREE.BoxGeometry(w, h1 - h0, .035), any(), lx, (h0 + h1) / 2, lz), n = 9, bw = W / n, m = 8, dw = D / m;
      for (let k = 0; k < n; k++) { const lx = (k - (n - 1) / 2) * bw; board(lx, -D / 2, bw - .008, 0, .78); board(lx, -D / 2, bw - .008, 1.62, H + .16); const door = k > 1 && k < 6; if (!door) board(lx, D / 2, bw - .008, 0, H - .16); else board(lx, D / 2, bw - .008, 1.56, H - .16); }
      for (const s of [-1, 1]) for (let k = 0; k < m; k++) { const lz = (k - (m - 1) / 2) * dw, top = H + .02 - lz / D * .3; board(s * W / 2, lz, dw - .008, 0, k > 1 && k < 6 ? .78 : top, true); if (k > 1 && k < 6) board(s * W / 2, lz, dw - .008, 1.5, top, true); }
      for (const [w, d, lx, ly, lz] of [[W + .14, .1, 0, .8, -D / 2], [W + .1, .06, 0, 1.6, -D / 2], [.05, .07, -.42, .8, D / 2 + .02], [.05, .07, .4, .8, D / 2 + .02]]) put('wood', new THREE.BoxGeometry(w, w < .1 ? 1.6 : .05, d), timber, lx, ly, lz);
      for (const s of [-1, 1]) put('wood', new THREE.BoxGeometry(.09, .05, D * .56), timber, s * W / 2, .8, 0);
      // the roof: overlapping boards that slope to the back, with cushions of moss
      const tilt = .2, rz = lz => H + .1 - lz * Math.tan(tilt); for (let k = 0; k < 8; k++) { const lz = -D / 2 - .1 + k * .29; put('wood', new THREE.BoxGeometry(W + .5, .045, .36).rotateX(tilt + .05).rotateZ(r(-.008, .008)), k % 2 ? [.74, .62, .5] : [.84, .7, .56], r(-.02, .02), rz(lz), lz); }
      for (let k = 0; k < 9; k++) { const lz = r(-.7, 1.1); put('rock', lump(R, r(.09, .2), 1, .2).scale(1.4, .28, 1).rotateX(tilt), k % 3 ? [.34, .54, .2] : [.46, .6, .24], r(-.95, .95), rz(lz) + .035, lz); }
      // the ladder: two poles and rungs, tied to the box with rope
      const zl = D / 2 + .07, out = 1.25, low = foot(0, zl + out); for (const s of [-1, 1]) { pole([s * .27, low, zl + out], [s * .24, .62, zl - .06 - .24], .042); add('rock', new THREE.TorusGeometry(.06, .016, 5, 12).rotateX(Math.PI / 2), [1.2, 1.05, .75], cx + s * .245, y + .12, cz + zl - .06); }
      for (let k = 0; k < 10; k++) { const u = (k + .7) / 10.4, ly = low + (0 - low) * u; pole([-.3, ly, zl + out * (1 - u) + .02], [.3, ly, zl + out * (1 - u) + .02], .03, [1.2, 1, .78]); }
      // grass and flowers at the feet of the posts, a salt lick for the Reh on a stump a few steps off
      { const sx = x0 + 1.9, sz = z0 - 3.4, sy = ground(sx, sz); add('log', new THREE.CylinderGeometry(.2, .26, .7, 11), [1.1, .9, .7], sx, sy + .32, sz); add('rock', new THREE.BoxGeometry(.24, .16, .2), [1.5, 1.36, 1.3], sx, sy + .75, sz); } },
    // the top of the peak: a timber summit cross held by a cairn, with a tin box for the summit book, and a
    // snowman someone built a little below it
    summit() { const timber = [.92, .7, .5], greys = [[.7, .69, .66], [.6, .6, .59], [.78, .76, .72]], cx = x0 + .6, cz = z0 - .6, cy = ground(cx, cz);
      add('wood', new THREE.BoxGeometry(.17, 2.9, .17), timber, cx, cy + 1.45, cz); add('wood', new THREE.BoxGeometry(1.5, .17, .17), timber, cx, cy + 2.2, cz);
      for (const sd of [-1, 1]) add('wood', new THREE.BoxGeometry(.06, .06, .9).rotateY(Math.PI / 2).rotateZ(sd * .78), [.6, .45, .32], cx + sd * .3, cy + 1.9, cz + .09);
      add('rock', new THREE.BoxGeometry(.26, .2, .1), [.5, .52, .56], cx, cy + 1.15, cz + .13); add('rock', new THREE.BoxGeometry(.28, .03, .12).rotateX(.3), [.38, .4, .44], cx, cy + 1.26, cz + .135);
      for (let k = 0; k < 16; k++) { const a = r(0, TAU), d = Math.sqrt(R()) * .62, h = (1 - d / .62) * .5; add('rock', lump(R, r(.13, .22), 1, .16).scale(1.2, .75, 1), greys[k % 3], cx + Math.cos(a) * d, cy + .08 + h * R(), cz + Math.sin(a) * d); }
      for (let k = 0; k < 5; k++) add('rock', new THREE.SphereGeometry(r(.1, .18), 8, 5).scale(1.3, .45, 1.1), [1.5, 1.56, 1.66], cx + r(-.5, .5), cy + r(.3, .55), cz + r(-.5, .5));   // snow lying on the cairn
      add('rock', new THREE.BoxGeometry(1.56, .05, .2), [1.5, 1.56, 1.66], cx, cy + 2.3, cz); add('rock', new THREE.BoxGeometry(.2, .05, .2), [1.5, 1.56, 1.66], cx, cy + 2.92, cz);       // and on the cross
      const [sx, sz] = site.snowman, sy = ground(sx, sz), white = [1.5, 1.56, 1.66], coal = [.1, .1, .11];
      add('rock', new THREE.SphereGeometry(.42, 16, 12).scale(1, .92, 1), white, sx, sy + .34, sz); add('rock', new THREE.SphereGeometry(.31, 16, 12), white, sx, sy + .92, sz); add('rock', new THREE.SphereGeometry(.22, 14, 10), white, sx, sy + 1.36, sz);
      add('rock', new THREE.ConeGeometry(.04, .2, 8).rotateX(Math.PI / 2), [1.5, .6, .12], sx, sy + 1.36, sz + .3);
      for (const e of [-1, 1]) add('rock', new THREE.SphereGeometry(.028, 6, 5), coal, sx + e * .08, sy + 1.43, sz + .2);
      for (let k = -2; k <= 2; k++) add('rock', new THREE.SphereGeometry(.018, 5, 4), coal, sx + k * .04, sy + 1.29 - Math.abs(k) * -.012, sz + .205 - Math.abs(k) * .006);
      for (let k = 0; k < 3; k++) add('rock', new THREE.SphereGeometry(.03, 6, 5), coal, sx, sy + .82 + k * .13, sz + .3 - (k === 1 ? 0 : .02));
      for (const e of [-1, 1]) { add('wood', new THREE.CylinderGeometry(.014, .02, .55, 5).rotateZ(e * -1.05), [.5, .36, .24], sx + e * .5, sy + 1.03, sz); add('wood', new THREE.CylinderGeometry(.01, .012, .16, 4).rotateZ(e * -.2), [.5, .36, .24], sx + e * .66, sy + 1.2, sz); }
      add('rock', new THREE.CylinderGeometry(.26, .26, .03, 14), [.16, .15, .17], sx, sy + 1.55, sz); add('rock', new THREE.CylinderGeometry(.16, .17, .26, 14), [.16, .15, .17], sx, sy + 1.69, sz); add('rock', new THREE.CylinderGeometry(.172, .172, .05, 14), [1.2, .2, .16], sx, sy + 1.6, sz);
      add('rock', new THREE.TorusGeometry(.2, .05, 6, 14).rotateX(Math.PI / 2), [1.25, .22, .18], sx, sy + 1.17, sz); add('rock', new THREE.BoxGeometry(.09, .34, .04).rotateZ(.2), [1.25, .22, .18], sx + .14, sy + 1.02, sz + .2); },
    sign() { add('wood', new THREE.CylinderGeometry(.06, .085, 1.9, 7), [.85, .66, .5], x0, y0 + .95, z0);
      site.arms.forEach((a, k) => { const sh = new THREE.Shape(); sh.moveTo(0, -.1); sh.lineTo(.62, -.1); sh.lineTo(.8, 0); sh.lineTo(.62, .1); sh.lineTo(0, .1); sh.closePath();
        add('wood', new THREE.ExtrudeGeometry(sh, {depth: .045, bevelEnabled: false}).translate(.02, 0, -.022).rotateY(-a), [1.25, 1, .72], x0, y0 + 1.68 - k * .27, z0); });
      add('rock', new THREE.SphereGeometry(.085, 8, 6), [.85, .66, .5], x0, y0 + 1.92, z0); },
  });
  return [function* () { const parts = kinds[site.kind]?.(); if (parts?.next) yield* parts; yield; finish(); }];   // the long ones pause between their parts (streamer.js)
}
