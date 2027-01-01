/* What the Igel needs for his winter nest: the list comes down on a board, as the things themselves or as written words.
   When she has it in her head she sends it up; a gust blows the leaves off his mossy bank, the things lie there, and she packs the basket from memory. */
import {THREE} from '../../scene/materials.js';
import {MOSS} from '../world/big/craft.js';
import {createFinds, leafSheet} from './finds.js';
import {createPlace, V, G, TAU, clamp, lerp, io, sm, rng} from './place.js';
/** Where it plays, and how the Igel stands there, on a wide and on a tall screen. */
export const HOME = {spot: {x: 55.0, z: 41.2}, wide: {x: 1.86, z: .26, yaw: -.62}, tall: {x: .66, z: -1.40, yaw: -.24, y: .47}};
export const BASKET = {a: .84, b: .43, h: .23, floor: .105};
/* the bank: a front step and a back step of moss, each with a row of things */
const ROW = [{y: .47, z: -.50}, {y: .17, z: .02}], bank = (x, z) => { const a = Math.abs(x), side = sm(1.66, 1.10, a + .07 * Math.sin(z * 5 + x * 2)), up = sm(1.40 - .16 * z, 1.02, a + .05 * Math.sin(z * 7 + x)), low = sm(.42, .12, z + .035 * Math.sin(x * 6) + .10 * a * a * .5), high = sm(-.12, -.38, z + .035 * Math.sin(x * 5 + 1)) * sm(-2.05, -1.68, z); return side * ROW[1].y * low * sm(-2.1, -1.66, z) + up * (ROW[0].y - ROW[1].y) * high + .035 * side * high * Math.cos(x * 1.4); };
const UP = 3.4, T_FLY = .56, PACKED = .85;
/* The Igel's own basket, and where things go in it: a back row of four places and a front row. Tall things go to the back and flat
   ones to the front, drawn together a little, so that nothing covers what is behind (owner, 1 Jan 2027: a mushroom hid the cone). */
const ROOMY = {...BASKET, a: 1.0, b: .48};
const SLOTS = [[-.26, -.25], [.26, -.25], [-.80, -.23], [.80, -.23], [0, .18], [-.50, .17], [.50, .17], [-.86, .0]];
const TALL = ['Pilz', 'Gänseblümchen', 'Glocke', 'Schneckenhaus', 'Erdbeere', 'Ball', 'Apfel', 'Blatt']

export function basket({P}, dims = BASKET) {
  const g = new THREE.Group(), {a, b, h} = dims, N = 40, willow = P.std({color: '#b98346', roughness: .7}), dark = P.std({color: '#94602f', roughness: .75}), pale = P.std({color: '#d0a062', roughness: .7}), mesh = (t, m) => { const o = new THREE.Mesh(t, m); g.add(o); return o; };
  const wide = y => .86 + .16 * Math.sin(clamp(y / h) * 1.35), oval = (w, y, out = 0) => { const k = wide(y); return V(Math.cos(w) * (a * k + out), y, Math.sin(w) * (b * k + out)); };
  const tube = (f, n, r, m, sides = 6) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: n}, (_, i) => f(i / n)), true), n * 2, r, sides, true), m);
  for (let k = 0; k < 9; k++) { const y = .014 + k * .0235; tube(u => oval(u * TAU, y, .011 * Math.cos(u * Math.PI * N + k * Math.PI)), N * 2, .0135, k === 6 ? pale : k % 3 ? willow : dark); }
  for (let i = 0; i < N; i++) { const w = (i + .5) / N * TAU; mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([oval(w, .0), oval(w, h * .5), oval(w, h)]), 6, .008, 6), dark); }
  for (const s of [0, 1]) tube(u => { const w = u * TAU, t = u * TAU * 26 + s * Math.PI, p = oval(w, h, .012 * Math.cos(t)); p.y += .012 * Math.sin(t) + .004; return p; }, 156, .0155, s ? pale : willow);
  for (const s of [-1, 1]) for (const [q, m] of [[0, willow], [1, pale]]) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 17}, (_, i) => { const u = i / 16, t = u * TAU * 3 + q * Math.PI, w = (u - .5) * .9; const p = oval(w, h); return V(s * (p.x + .10 * Math.sin(Math.PI * u) + .010 * Math.cos(t)), h + .13 * Math.sin(Math.PI * u) + .010 * Math.sin(t), p.z); })), 40, .013, 6), m);
  const bed = mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2).scale(a * .93, 1, b * .93), P.std({color: '#b28d43', roughness: 1})); bed.position.y = BASKET.floor - .03;
  const r = rng(41), n = 420, hay = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0045, .0045, .26, 5).rotateZ(Math.PI / 2), P.std({roughness: .9}), n), o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const w = r() * TAU, d = Math.sqrt(r()) * .80; o.position.set(Math.cos(w) * d * a, BASKET.floor - .028 + r() * .026, Math.sin(w) * d * b); o.rotation.set((r() - .5) * .24, r() * TAU, (r() - .5) * .24); o.scale.set(d > .6 ? .55 : 1, 1, 1); o.updateMatrix(); hay.setMatrixAt(i, o.matrix); hay.setColorAt(i, c.set('#d9b660').lerp(new THREE.Color(r() < .4 ? '#a8803a' : '#efd68c'), r())); } g.add(hay); return g;
}
/** A board as it comes from the tree: sawn flat, with the bark still on both long edges. */
const slab = (P, w, d, t = .06) => { const c = new THREE.Shape(), a = w / 2, e = (x, s) => s * d / 2 * (1 + .10 * Math.sin(x * 5 + s) + .05 * Math.sin(x * 13 + s * 2)), n = 40; c.moveTo(-a, e(-a, -1)); for (let i = 1; i <= n; i++) c.lineTo(-a + w * i / n, e(-a + w * i / n, -1)); for (let i = n; i >= 0; i--) c.lineTo(-a + w * i / n, e(-a + w * i / n, 1)); const g = new THREE.ExtrudeGeometry(c, {depth: t, bevelEnabled: true, bevelSize: .012, bevelThickness: .010, bevelSegments: 3}).rotateX(Math.PI / 2).translate(0, -.010, 0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .6, u.getY(i) * 1.4); return new THREE.Mesh(g, [P.honey, P.std({color: '#6b4a31', roughness: .95})]); };

/** What the scene needs of an Aufgabe: the things of the list (or its written lines), and the two rows of the bank; the more lie there, the smaller they are. */
const plan = q => { const n = Math.max(q.lines ? 0 : q.list.length, ...q.bank.map(r => r.length)); return {list: q.list, lines: q.lines?.map(l => window.FK.text.word(l)), shelf: q.bank, k: n > 6 ? .43 : n > 5 ? .48 : .56}; };

export function createList({forest, renderer, free, font = 'Andika', heard = () => {}}) {
  const HANG = {wide: 1.12, tall: 2.16};
  const PL = createPlace({forest, renderer, free, spot: HOME.spot, friend: 'hedgehog',
    seen: n => ({pitch: n ? .34 : .34, near: n ? [[-1.18, 0, 1.2], [1.18, 0, 1.2], [0, 3.16, -.5]] : [[-2.3, 0, 1.24], [2.25, 0, 1.24], [0, 2.16, -.6]], far: n ? [[-1.5, 0, 1.6], [1.5, 0, 1.6], [0, 3.7, -.8]] : [[-2.8, 0, 1.5], [2.8, 0, 1.5], [0, 2.85, -.9]]}),
    cast: n => n ? {fox: {x: -.60, z: -1.40, yaw: .20, y: .47}, friend: HOME.tall, branch: {x: 0, y: 3.16, z: -.75, k: .66}} : {fox: {x: -1.94, z: -.10, yaw: .55}, friend: HOME.wide, branch: {x: 0, y: 2.20, z: -.9, k: .62}}});
  const {root, P, W, floor, lies, narrow} = PL, F = createFinds(P), BZ = .78, box = basket(PL, ROOMY), base = floor(0, BZ) - .01; box.position.set(0, base, BZ); root.add(box); lies(.05, BZ + .05, 2.65, 1.45); lies(.03, BZ + .03, 2.3, 1.2);
  const land = (x, z) => floor(x, z) * sm(1.2, 1.7, Math.abs(x)) + bank(x, z);

  /* ---------- the bank of moss ---------- */
  { const t = new THREE.PlaneGeometry(3.3, 2.8, 110, 94).rotateX(-Math.PI / 2).translate(0, 0, -.83), p = t.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = bank(x, z); p.setY(i, land(x, z) - .05 * (1 - sm(0, .07, h)) + .016 * Math.sin(x * 11 + z * 5) * Math.sin(z * 13 - x * 3) * sm(.02, .15, h)); } t.computeVertexNormals(); const c = W.craft(), a = new THREE.Color('#7f9c38'), b = new THREE.Color('#b3bf55'), q = new THREE.Color(); c.skin(t, MOSS, (x, y, z) => { const e = .06, bend = (bank(x + e, z) + bank(x - e, z) + bank(x, z + e) + bank(x, z - e) - 4 * bank(x, z)) / (e * e), steep = Math.abs(bank(x, z + e) - bank(x, z - e)) / (2 * e); return q.copy(a).lerp(b, clamp(.45 + .5 * Math.sin(x * 4 + z * 3) * Math.sin(z * 6 - x) - bend * .09)).multiplyScalar(1 - .42 * clamp(bend * .13) - .20 * clamp(steep - .3)); }); root.add(W.mesh(c, 'bank')); }
  { // little moss stars that stand up all over it, and the shadow at its foot
    const n = 1750, r = rng(31), g = new THREE.ConeGeometry(.014, .06, 5).translate(0, .025, 0), m = new THREE.InstancedMesh(g, P.std({roughness: .95, emissive: '#5d6d1c', emissiveIntensity: .3}), n), o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < n;) { const x = (r() - .5) * 2.9, z = -1.95 + r() * 2.35, h = bank(x, z); if (h < .03) continue; o.position.set(x, land(x, z) - .008, z); o.rotation.set((r() - .5) * .9 + .3, r() * TAU, (r() - .5) * .9); o.scale.setScalar(.5 + r() * .8); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set('#86a53a').lerp(new THREE.Color(r() < .5 ? '#c5cb62' : '#5f8030'), r() * .8)); i++; } m.frustumCulled = false; root.add(m); lies(.05, -.6, 3.7, 2.9); }
  { const r = rng(15), l = []; for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 1.05 + r() * .10; if (Math.sin(a) > .1 && r() < .5) continue; if (Math.sin(a) < -.3) continue; l.push([Math.cos(a) * ROOMY.a * d, BZ + Math.sin(a) * BASKET.b * d]); } for (let i = 0; i < 600; i++) { const x = (r() - .5) * 3.3, z = -2.15 + r() * 2.65; const h = bank(x, z); if (h < .05 && bank(x * .88, z * .88) > .004) l.push([x, z]); } for (let i = 0; i < 240; i++) { const x = (r() - .5) * 8, z = -2 + r() * 3.6; if (Math.abs(x) > 1.5 || z < -2.1) l.push([x, z]); } PL.grass(l); }

  /* ---------- the leaves on it: a heap that the wind takes and that comes down again ---------- */
  const heap = (() => {
    const N = 640, r = rng(77), top = (x, z) => land(x, z) + (.38 + .10 * Math.cos(x * 1.5)) * sm(1.56, 1.02, Math.abs(x) + .05 * Math.sin(z * 9)) * sm(.40, .13, z + .06 * x * x * .5) * sm(-1.02, -.66, z), kinds = [0, 1, 2, 3].map(k => new THREE.InstancedMesh(leafSheet(k, 1, {n: 4, bend: .14, cup: .14}).translate(0, 0, .5), F.leaves, N / 4)), l = [], up = V(0, 1, 0), e = .01, tint = new THREE.Color(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), ax = V(), M = new THREE.Matrix4(), pos = V(), sc = V();
    kinds.forEach(m => { m.frustumCulled = false; root.add(m); });
    while (l.length < N) { const x = (r() - .5) * 2.8, z = -.98 + r() * 1.38, y = top(x, z), gx = (top(x + e, z) - y) / e, gz = (top(x, z + e) - y) / e, steep = Math.sqrt(1 + gx * gx + gz * gz); if (r() > steep / 3.2 || bank(x, z) < .01) continue; const i = l.length, stay = i % 4 > 0 && r() < .22, nrm = V(-gx + (r() - .5) * .5, 1, -gz + (r() - .5) * .5).normalize(), out = r() < .5 ? -1 : 1;
      const rest = [out * (1.24 + r() * .55), -.9 + r() * 1.9]; l.push({k: i % 4, n: i >> 2, x, y: y + r() * .03 - .01, z, q: new THREE.Quaternion().setFromUnitVectors(up, nrm).multiply(new THREE.Quaternion().setFromAxisAngle(up, r() * TAU)), s: [.27, .29, .27, .23][i % 4] * (.8 + r() * .45), stay, rest: V(rest[0], land(...rest) + .02, rest[1]), rq: new THREE.Quaternion().setFromAxisAngle(up, r() * TAU), a: r(), b: r(), c: r(), axis: V(r() - .5, r() - .5, r() - .5).normalize()});
      kinds[i % 4].setColorAt(i >> 2, tint.set('#ffffff').lerp(new THREE.Color(r() < .5 ? '#d9a878' : '#ffe2a8'), r() * .9)); }
    let on = true, t = 9; const LONG = 1.5, FALL = 1.35;
    function put() {
      for (const f of l) { let vis = true; qa.copy(f.q); pos.set(f.x, f.y, f.z);
        if (!on) { const d = .02 + .32 * (f.x + 1.4) / 2.8 + f.a * .16 - .10 * clamp((f.y - .4) * 2), u = Math.max(0, t - d); if (f.stay) { const k = clamp(u / (.6 + f.b * .4)); pos.lerp(f.rest, io(k)); pos.y += Math.sin(Math.PI * k) * (.25 + f.c * .35); qa.slerp(f.rq, k); qa.multiply(qb.setFromAxisAngle(f.axis, Math.sin(Math.PI * k) * 2.6)); } else { pos.x += .7 * u + (3.4 + 2.6 * f.b) * u * u; pos.y += (1.5 + 1.3 * f.c) * u - .75 * u * u + .10 * Math.sin(u * 9 + f.a * 6) * clamp(u * 3); pos.z -= (.3 + .8 * f.a) * u; qa.multiply(qb.setFromAxisAngle(f.axis, u * (5 + 6 * f.c))); vis = pos.x < 4.6 && t < LONG; } }
        else if (t < FALL) { if (f.stay) { const k = clamp((t - .1 - f.a * .3) / .7); pos.lerpVectors(f.rest, V(f.x, f.y, f.z), io(k)); pos.y += Math.sin(Math.PI * k) * (.3 + f.c * .4); qa.slerpQuaternions(f.rq, f.q, k).multiply(qb.setFromAxisAngle(f.axis, Math.sin(Math.PI * k) * 2)); } else { const u = clamp((t - f.a * .35) / 1), v = 1 - u; pos.y += 3.1 * v; pos.x += .26 * Math.sin(u * 9 + f.b * 6) * Math.min(1, v * 2.5); pos.z += .14 * Math.sin(u * 7 + f.c * 6) * Math.min(1, v * 2.5); qa.multiply(qb.setFromAxisAngle(f.axis, v * (4 + 4 * f.c))); } }
        const s = vis ? f.s : 0; M.compose(pos, qa, sc.set(s, s, s)); kinds[f.k].setMatrixAt(f.n, M); }
      kinds.forEach(m => { m.instanceMatrix.needsUpdate = true; });
    }
    put(); return {get covered() { return on && t >= FALL; }, get bare() { return !on && t > .72; }, get still() { return on ? t >= FALL : t >= LONG; }, get on() { return on; }, get t() { return t; }, go(v, now) { if (on === v && !now) return; on = v; t = now ? 9 : 0; put(); }, step(dt) { if (t > 3) return; t += dt; put(); if (t >= LONG) t = 9; }};
  })();

  /* ---------- the list that hangs ---------- */
  const rope = (x, y, z = 0) => P.rope([[x, y, z], [x, y + 3, z], [x, y + 9, z]], .015), knot = (x, y) => { const t = new THREE.Mesh(new THREE.TorusGeometry(.025, .013, 8, 18).rotateX(Math.PI / 2), P.cord); t.position.set(x, y, 0); return t; }, W2 = 1.13;
  const list = {g: new THREE.Group(), hold: new THREE.Group(), y: UP, way: 'up', t: 9, from: UP, sway: 0, vs: 0, has: []}; list.g.add(list.hold); root.add(list.g);
  const boardL = slab(P, 2.42, .44), sheet = new THREE.Group(); for (const s of [-1, 1]) list.g.add(rope(s * W2, 0)); const knots = [-1, 1].flatMap(s => [knot(s * W2, .012), knot(s * W2, -.088)]); list.g.add(boardL, sheet, ...knots);
  // the written list: a clean sheet on a wooden rod, in the letters of the game
  const PW = 1.44, PH = .98, paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH, 24, 16), null); { const p = paper.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / PW * 2, y = (PH / 2 - p.getY(i)) / PH; p.setZ(i, .030 * y * y * (1 + .6 * x * x) + .008 * Math.sin(x * 4) * y); } paper.geometry.computeVertexNormals(); }
  const rod = new THREE.Group(); { const c = W.craft(); W.stick(c, [[-1.24, 0, 0], [-.4, .012, 0], [.5, -.008, 0], [1.24, .004, 0]], .034, .029, {seed: 12, colour: '#8a6546', moss: (x, y) => clamp(y * 12) * .4}); rod.add(W.mesh(c, 'rod')); } rod.position.y = PH + .02; paper.position.set(0, PH / 2, .034); sheet.add(rod, paper); sheet.position.y = -PH - .02; for (const s of [-1, 1]) for (const d of [-.028, 0, .028]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.038, .013, 8, 18).rotateY(Math.PI / 2), P.cord); t.position.set(s * W2 + d, PH + .02, 0); sheet.add(t); } for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(.05, .15, .05), P.honey); c.position.set(s * .5, PH - .01, .045); sheet.add(c); }
  // the paper itself is plain; the stage writes the words over it, as sharp as the text below
  const PX = 1200, clean = new THREE.MeshBasicMaterial({color: '#fffaf0', fog: false, toneMapped: false, side: THREE.DoubleSide}), note = {o: paper, w: PW, h: PH, px: PX, bend: .04, text: '', ink(c) { const lines = q.lines, w = PX, h = PX * PH / PW, n = lines.length, gap = Math.min(212, (h - 120) / n), y0 = 90 + (h - 120 - gap * n) / 2; c.fillStyle = '#4b3b2d'; c.font = `700 ${n > 4 ? 108 : 126}px "${font}",Verdana,sans-serif`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const wide = Math.max(...lines.map(l => c.measureText(l).width)), x = (w - wide) / 2; lines.forEach((l, i) => c.fillText(l, x, y0 + gap * (i + .70))); }}; paper.material = clean;

  /* ---------- the things ---------- */
  const thing = (word, k) => { const m = F.find(word), g = new THREE.Group(); m.scale.multiplyScalar(k); g.add(m); PL.mark(g); return g; };
  let q = null, pend = null, items = [], calm = false, time = 0, n_ = false, slots = [], ups = 0, short = false;
  const K = () => q.k * (n_ ? 1 : 1.08), line = (n, i) => n < 2 ? 0 : (i / (n - 1) - .5) * Math.min(n_ ? 1.96 : 2.08, (n - 1) * (n_ ? .48 : .52));
  function fillList() { list.hold.clear(); const text = !!q.lines; sheet.visible = text; boardL.visible = !text; knots.forEach(k => { k.visible = !text; }); note.text = text ? q.lines.join('\n') : '';
    list.has = text ? [] : q.list.map((w, i) => { const g = thing(w, K()); g.position.set(line(q.list.length, i), 0, .01); const s = lies(g.position.x + .01, .02, .52, .26, .005, list.hold); s.renderOrder = 1; list.hold.add(g); return {g, x: g.position.x, w}; }); PL.mark(root); }
  function fillBank() { for (const it of items) { it.g.removeFromParent(); it.s.removeFromParent(); } items = []; slots = SLOTS.map(() => null); q.shelf.forEach((row, r) => { row.forEach((w, i) => { const g = thing(w, K()), x = line(row.length, i) * (row.length > 6 ? 1.04 : 1), s = lies(0, 0, .55 * q.k / .44, .25); s.renderOrder = 1; root.add(g); g.rotation.y = 0; items.push({w, g, s, r, x, i: items.length, turn: ((items.length * 7) % 5 - 2) * .07, slot: null, size: 1, p: V(), trip: null, h: 0, v: 0, tilt: 0, vt: 0}); }); }); PL.mark(root); }
  const home = it => V(it.x, land(it.x, ROW[it.r].z) - .006, ROW[it.r].z), into = k => V(SLOTS[k][0], base + BASKET.floor + (SLOTS[k][1] > 0 ? .035 : 0), BZ + SLOTS[k][1]);
  const go = way => { if (list.way === way) return; list.way = way; list.t = 0; list.from = list.y; if (way === 'down') heard('ropes'); };
  /** The place in the basket for `w`: tall things to the back, the others to the front, and where that row is full, the other. */
  const room = w => { const back = [0, 1, 2, 3], front = [4, 5, 6], k = (TALL.includes(w) ? [...back, ...front, 7] : [...front, 2, 3, 0, 1, 7]).find(i => !slots[i]); return k ?? -1; };
  function send(it, k) { const was = it.slot; it.slot = k; if (was !== null) slots[was] = null; if (k !== null) slots[k] = it; it.trip = {t: 0, from: V(it.p.x, it.p.y + it.h, it.p.z)}; it.h = it.v = 0; }
  function start(task, now) { q = plan(task); n_ = narrow(); now ||= calm; if (now) { pend = null; ups = 0; heap.go(true, true); fillList(); fillBank(); Object.assign(list, {way: 'down', t: 9, y: 0, sway: 0, vs: 0}); } else { pend = q; short = false; items.filter(i => i.slot !== null).forEach(i => send(i, null)); if (!heap.on) { heap.go(true); heard('fall'); } if (list.y < UP) go('up'); } step1(0); PL.api.open(); }
  function ready() { go('up'); ups = 1; }

  function step1(dt) {
    { const c = list; c.t += dt; if (c.way === 'up') { const u = clamp(c.t / .55); c.y = calm ? UP : c.from + (UP - c.from) * u * u; } else { const u = clamp(c.t / .9), was = c.y; c.y = calm ? 0 : c.from * (1 - u) ** 2.6; if (u === 1 && was > 0) c.vs = .09; } c.vs += (-c.sway * 14 - c.vs * 1.6) * dt; c.sway += c.vs * dt; if (calm) c.sway = c.vs = 0; }
    if (ups && list.y > UP * .3) { ups = 0; heap.go(false, calm); heard('gust'); }
    if (pend && !short && list.y >= UP && (heap.t > .7 || heap.covered)) { short = true; fillList(); go('down'); }
    if (pend && short && heap.covered && items.every(i => !i.trip)) { pend = null; fillBank(); }
    const hang = n_ ? HANG.tall : HANG.wide; list.g.position.set(list.sway, hang + list.y + PL.lifted + (q?.lines ? PH - (n_ ? .26 : .20) : 0), -.16); list.g.visible = list.y + PL.lifted < UP * .99 || PL.lifted > 0;
    for (const it of items) {
      const T = it.trip, to = it.slot === null ? home(it) : into(it.slot); let spin = 0;
      if (T) { T.t += dt; if (calm) T.t = 9; const u = clamp(T.t / T_FLY), x = u * T_FLY, v0 = (to.y - T.from.y + G * T_FLY * T_FLY / 2) / T_FLY; it.p.lerpVectors(T.from, to, u); it.p.y = T.from.y + v0 * x - G * x * x / 2; spin = Math.sin(Math.PI * u) * .2 * (it.x > 0 ? 1 : -1); if (u === 1) { it.trip = null; it.v = .5; it.vt = it.i % 2 ? 1.6 : -1.6; if (!calm) heard(it.slot === null ? 'moss' : 'hay'); } }
      else { it.p.copy(to); it.v -= G * dt; it.h += it.v * dt; if (it.h <= 0) { it.h = 0; it.v = it.v < -.3 ? -it.v * .28 : 0; } }
      it.vt += (-it.tilt * 160 - it.vt * 10) * dt; it.tilt += it.vt * dt; it.g.position.set(it.p.x, it.p.y + it.h, it.p.z); it.g.rotation.set(0, it.turn, spin + it.tilt); const size = it.slot === null ? 1 : PACKED; it.size = calm || !dt ? size : it.size + (size - it.size) * Math.min(1, dt * 9); it.g.scale.setScalar(it.size); it.g.visible = !heap.covered;
      const y = it.slot === null ? it.p.y + .016 : it.p.y + .006; it.s.visible = !it.trip && it.g.visible; it.s.position.set(it.p.x + .01, y, it.p.z + .01); it.s.material.opacity = 1 - clamp(it.h * 3) * .6;
    }
    for (const l of list.has) { l.h ??= 0; l.v ??= 0; l.v -= G * dt; l.h += l.v * dt; if (l.h <= 0) { l.h = 0; l.v = l.v < -.3 ? -l.v * .28 : 0; } l.g.position.y = l.h; }
  }
  const S = (x, y, z) => PL.api.toScreen(x, y, z), packing = () => !pend && !ups && list.way === 'up' && heap.bare;
  return {
    ...PL.api, get zoom() { return PL.api.zoom; }, start, ready, get items() { return items; }, get packed() { return slots.filter(Boolean).map(i => i.w); }, get resting() { return !pend && !ups && (list.way === 'up' ? list.y >= UP && heap.bare : list.y <= .004 && heap.covered) && items.every(i => !i.trip); }, get shows() { return list.way === 'down' ? 'list' : 'bank'; }, set calm(v) { calm = v; }, get list() { return list; }, get heap() { return heap; },
    fit() { n_ = narrow(); step1(0); PL.api.fit(); },
    touch(x, y, first) {
      if (!first || !packing()) return null; const k = S(.5, 1, BZ).x - S(-.5, 1, BZ).x, tall = q.k * .72, l = items.filter(i => !i.trip).map(it => { const c = S(it.p.x, it.p.y + tall * .45, it.p.z), w = Math.max(.23 * k, 24), h = Math.max(.23 * k, 24), dx = Math.abs(c.x - x) / w, dy = Math.abs(c.y - y) / h; return [Math.max(dx, dy) + (it.slot === null ? 0 : -it.p.z * .2 + BZ * .2), it]; }).filter(([d]) => d < 1).sort((a, b) => a[0] - b[0]); const it = l[0]?.[1]; if (!it) return null;
      if (it.slot !== null) { send(it, null); return 'out'; } const free_ = room(it.w); if (free_ < 0) { it.v = .9; return 'other'; } send(it, free_); return 'in';
    },
    /** One move towards a basket with the things `l`: what is wrong goes back first; false when nothing is left to do. */
    mend(l) { const need = [...l]; for (const s of slots) { if (!s) continue; const k = need.indexOf(s.w); if (k < 0) { send(s, null); return true; } need.splice(k, 1); } const it = need.length && items.find(i => i.slot === null && !i.trip && i.w === need[0]), k = it ? room(need[0]) : -1; if (k < 0) return false; send(it, k); return true; },
    /** Thing `w` of the solved basket jumps, or on the list while she looks at it. */
    tell(w) { for (const s of slots) if (s?.w === w) { s.v = 1.5; s.vt = 2; } },
    stir() { if (list.way === 'down') list.has.forEach((l, i) => { l.v = .5 + .1 * (i % 3); }); else items.forEach((i, k) => { if (i.slot === null && k % 3 === ((time | 0) % 3)) i.v = .55; }); },
    step(dt, t) { time = t; heap.step(calm ? 9 : dt); for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 90); left -= h; step1(h); } PL.count.step(dt, t, calm); },
    /** The written list, for the stage to write. */
    get notes() { return q?.lines && list.g.visible && sheet.visible ? [note] : []; },
    where: {item: i => { const it = items[i]; return S(it.p.x, it.p.y + q.k * .3, it.p.z); }},
  };
}
