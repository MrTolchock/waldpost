/* Counting by grouping, at the Igel's: chestnuts lie on a tree stump, and boards with two rows of five hollows take them
   up. She strokes over the chestnuts and they hop into the hollows; a full board is ten, and the next one comes from the
   pile. In the last step the boards stand there full and she lays down as many as the Igel asks for. */
import {THREE} from '../../scene/materials.js';
import {createPlace, V, G, TAU, clamp, lerp, io, sm, rng} from './place.js';
/** What the scene needs of an Aufgabe: so many loose on the stump, so many full boards already there, room for so many boards. */
const plan = q => ({others: q.others || 0, full: q.full || 0, lay: !!q.lay, loose: q.lay ? 12 : q.count - 10 * (q.full || 0), slots: q.lay ? 5 : Math.ceil(q.count / 10)});
export const SPOT = {x: 48.6, z: 42.6}, STUMP = {z: -.60, r: .92, h: .34}, TRAY = {w: .86, d: .39, h: .085, dx: .158, dz: .168};
const R = .068, FLAT = .80, SINK = .026, MAX = 78, T_NUT = .50, T_TRAY = .52, LOOSE = 28;

/** A chestnut, lying on its flat side: glossy brown, with the pale spot where it sat in its shell. */
function chestnut() {
  const g = new THREE.SphereGeometry(R, 26, 18), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color('#5a2410'), b = new THREE.Color('#8e4319'), pale = new THREE.Color('#d8b88a'), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / R, y = p.getY(i) / R, z = p.getZ(i) / R, spot = sm(.70, .80, z * .93 - y * .30 + .03 * Math.sin(x * 9)); q.copy(a).lerp(b, .5 + .28 * Math.sin(x * 7 + y * 3 + Math.sin(z * 5)) + .25 * y).lerp(pale, spot); q.toArray(c, i * 3); p.setXYZ(i, x * R * 1.03, y * R * FLAT * (y < 0 ? .92 : 1), z * R * (1 - .06 * spot)); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
/** The acorn of the drum, lying along x. */
function acorn() {
  const nut = [[.0, .100], [.007, .094], [.013, .086], [.030, .074], [.046, .052], [.056, .024], [.0585, -.004], [.056, -.030]], cup = [[.054, -.012], [.064, -.016], [.069, -.030], [.067, -.050], [.055, -.069], [.034, -.081], [.012, -.086], [.011, -.104], [.0, -.106]];
  const P = [], C = [], I = [], N = 24, lathe = (l, at) => { const s = P.length / 3; l.forEach(([r, x], i) => { for (let j = 0; j <= N; j++) { const a = j / N * TAU, k = at ? 1 + .035 * Math.sin(j * TAU * 6 / N + (i % 2) * 2.4) * (i > 0 && i < 7 ? 1 : 0) : 1; P.push(x, Math.cos(a) * r * k, Math.sin(a) * r * k); const c = new THREE.Color(at ? '#7d6040' : '#b98a3c').lerp(new THREE.Color(at ? '#a58558' : i < 3 ? '#8a6a30' : '#d9b45c'), at ? (i + j) % 2 * .7 : .25 + .25 * Math.sin(j * 2.1)); C.push(c.r, c.g, c.b); } }); for (let i = 0; i < l.length - 1; i++) for (let j = 0; j < N; j++) { const a = s + i * (N + 1) + j, b = a + N + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } };
  lathe(nut, 0); lathe(cup, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const HOLES = Array.from({length: 10}, (_, i) => [(i % 5 - 2) * TRAY.dx, (Math.floor(i / 5) - .5) * TRAY.dz]);
/** The board: planed wood with ten hollows, five and five. */
function board(P) {
  const {w, d, h} = TRAY, r = .05, nx = 172, nz = 78, pos = [], col = [], uv = [], ix = [];
  const bowl = (x, z) => { let y = 0; for (const [a, b] of HOLES) { const q = Math.hypot(x - a, z - b) / .071; if (q < 1) y = Math.min(y, -.036 * (1 - q * q) ** .6); } return y; };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { let x = (i / nx - .5) * w, z = (j / nz - .5) * d; const cx = w / 2 - r, cz = d / 2 - r, ex = Math.abs(x) - cx, ez = Math.abs(z) - cz; if (ex > 0 && ez > 0) { const m = Math.max(ex, ez) / Math.hypot(ex, ez); x = Math.sign(x) * (cx + ex * m); z = Math.sign(z) * (cz + ez * m); } const y = bowl(x, z), q = -y / .036, edge = Math.max(ex, ez) / r, k = (1 - .34 * q) * (1 - .10 * clamp(edge * 4 - 3)); pos.push(x, y - .006 * clamp(edge * 5 - 4), z); col.push(k, k * (1 - .06 * q), k * (1 - .14 * q)); uv.push(x * .7, z * 1.6 + .5); if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
  const top = new THREE.BufferGeometry(); top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); top.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); top.setIndex(ix); top.computeVertexNormals(); top.translate(0, h, 0);
  const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, TAU / 4); s.absarc(-a, b, r, TAU / 4, TAU / 2); s.absarc(-a, -b, r, TAU / 2, TAU * .75); s.absarc(a, -b, r, TAU * .75, TAU); const side = new THREE.ExtrudeGeometry(s, {depth: h - .006, bevelEnabled: false, curveSegments: 8}).rotateX(Math.PI / 2).translate(0, h - .006, 0), u = side.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .7, u.getY(i) * 1.5);
  const edge = P.std({map: P.honey.map}); return () => { const g = new THREE.Group(); g.add(new THREE.Mesh(top, P.pale), new THREE.Mesh(side, edge)); return g; };
}
/** The stump: bark that runs out into roots, and a sawn face with its rings. */
export function stump({W, P, floor}, size = STUMP) {
  const g = new THREE.Group(), {r, h} = size, wob = a => 1 + .020 * Math.sin(a * 3 + 1) + .014 * Math.sin(a * 5 + 2) + .008 * Math.sin(a * 11);
  { const c = W.craft(), t = new THREE.CylinderGeometry(r, r, h + .10, 128, 12, true).translate(0, h / 2 - .05, 0), p = t.attributes.position, u = t.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), low = clamp(1 - y / h, 0, 1.2), k = wob(a) * (1 + low ** 2.4 * (.07 + .13 * Math.max(0, Math.sin(a * 6 + 1.3)) ** 2)) - .012 * sm(h - .03, h, y); p.setXYZ(i, x * k, y, z * k); u.setXY(i, u.getX(i) * TAU * r, y); } t.computeVertexNormals(); c.skin(t, W.BARK, new THREE.Color('#7d5a3e'), {moss: (x, y) => clamp(.9 - y * 3) * .7}); g.add(W.mesh(c, 'stump')); }
  const face = P.paint(1024, 1024, (c, S) => { const q = rng(21), m = S / 2, sc = S / 2 / (r * 1.06); c.fillStyle = '#e9cd9b'; c.fillRect(0, 0, S, S); const at = (a, k) => { const w = wob(a) * r * k * sc; return [m + 8 + Math.cos(a) * w, m - 6 + Math.sin(a) * w]; };
    let k = .05; for (let n = 0; k < 1.0; n++) { c.strokeStyle = n % 4 ? '#c79d62' : '#a8783f'; c.globalAlpha = .34 + .30 * q(); c.lineWidth = 1.5 + 3.5 * q(); c.beginPath(); for (let i = 0; i <= 140; i++) { const a = i / 140 * TAU, z = k + .008 * Math.sin(a * 4 + n * .3); c[i ? 'lineTo' : 'moveTo'](...at(a, z)); } c.stroke(); k += .022 + .020 * q(); }
    { const w = c.createRadialGradient(m + 8, m - 6, 4, m, m, S * .30); w.addColorStop(0, 'rgba(172,112,58,.55)'); w.addColorStop(1, 'rgba(172,112,58,0)'); c.globalAlpha = 1; c.fillStyle = w; c.fillRect(0, 0, S, S); } c.globalAlpha = .55; c.strokeStyle = '#7a5229'; c.lineCap = 'round'; for (const [a, l] of [[.6, .5], [2.5, .7], [4.3, .42], [1.5, .3], [5.3, .62]]) { c.lineWidth = 2 + 3 * l; c.beginPath(); c.moveTo(m + 8, m - 6); for (let j = 1; j < 9; j++) { const [x, y] = at(a + .03 * Math.sin(j * 2), l * j / 8); c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; const e = c.createRadialGradient(m, m, S * .40, m, m, S * .475); e.addColorStop(0, 'rgba(126,82,40,0)'); e.addColorStop(1, 'rgba(126,82,40,.5)'); c.fillStyle = e; c.fillRect(0, 0, S, S); for (let i = 0; i < 520; i++) { const a = q() * TAU, d = Math.max(0, Math.sin(a * 2 + 2.2) * .5 + Math.sin(a * 3 + 1) * .5); if (q() > d * 1.5) continue; const [x, y] = at(a, 1.0 - q() * q() * .12 * d); c.globalAlpha = .35 + .4 * q(); c.fillStyle = q() < .5 ? '#7f9a3a' : '#a9b850'; c.beginPath(); c.arc(x, y, 3 + 8 * q(), 0, TAU); c.fill(); } });
  const n = 128, pos = [0, h, 0], uv = [.5, .5], ix = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, w = r * wob(a) * .990; pos.push(Math.cos(a) * w, h, Math.sin(a) * w); uv.push(.5 + Math.cos(a) * w / (r * 2.12), .5 - Math.sin(a) * w / (r * 2.12)); if (i) ix.push(0, i + 1, i); }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); f.setIndex(ix); f.computeVertexNormals(); g.add(new THREE.Mesh(f, P.std({map: face, roughness: .8}))); // a family of little mushrooms at its foot
  if (!size.bare) { const stem = P.std({color: '#f0e2c4', roughness: .8}), cap = P.std({color: '#c98a45', roughness: .45, emissive: '#8a5420', emissiveIntensity: .15}); for (const [a, d, k] of [[.62, 1.20, 1], [.72, 1.27, .72], [.53, 1.27, .60], [2.32, 1.20, .85], [2.42, 1.26, .6]]) { const m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.CylinderGeometry(.018, .026, .16, 12).translate(0, .08, 0), stem), new THREE.Mesh(new THREE.SphereGeometry(.075, 28, 14, 0, TAU, 0, Math.PI * .56).scale(1, .82, 1).translate(0, .145, 0), cap)); m.scale.setScalar(k * 1.25); m.position.set(Math.cos(a) * r * d, .0, Math.sin(a) * r * d); m.rotation.set(.10, 0, -.12 * Math.cos(a)); g.add(m); } }
  g.position.set(size.x || 0, floor(size.x || 0, size.z), size.z); return g;
}

export function createNuts({forest, renderer, free, heard = () => {}}) {
  let q = {slots: 3}, n_ = false;
  const rows = () => Math.ceil((q.slots + 1) / 2), PL = createPlace({forest, renderer, free, spot: SPOT, friend: 'hedgehog',
    seen: n => { const front = n ? .66 + (rows() - 1) * .46 + .24 : .98; return {pitch: n ? .50 : .42,
      near: n ? [[-.98, 0, front], [.98, 0, front], [-.96, 2.14, -1.95], [.96, 1.0, -1.75]] : [[-2.30, 0, .92], [2.30, 0, .92], [-1.9, 1.32, -1.0], [2, .9, -.6], [0, 2.0, -1.75]],
      far: n ? [[-1.3, 0, front + .3], [1.3, 0, front + .3], [0, 2.9, -1.9]] : [[-2.7, 0, 1.2], [2.7, 0, 1.2], [0, 2.7, -1.75]]}; },
    cast: n => n ? {fox: {x: -.60, z: -1.86, yaw: .12}, friend: {x: .62, z: -1.78, yaw: -.16}, branch: {x: 0, y: 2.14, z: -1.95, k: .62}} : {fox: {x: -1.78, z: -1.02, yaw: .55}, friend: {x: 1.66, z: -.52, yaw: -.62}, branch: {x: .05, y: 2.0, z: -1.75, k: .62}}});
  const {root, P, floor, lies, narrow} = PL, wood = stump(PL); root.add(wood); const TOP = wood.position.y + STUMP.h;
  { const r = rng(9), l = []; for (let i = 0; i < 90; i++) { const a = r() * TAU, d = STUMP.r * 1.06 + r() * .12; if (Math.sin(a) > .1 && r() < .45) continue; l.push([Math.cos(a) * d, STUMP.z + Math.sin(a) * d]); } for (let i = 0; i < 190; i++) { const x = (r() - .5) * 8, z = -2.6 + r() * 2.6; if (Math.hypot(x, z - STUMP.z) > 1.15) l.push([x, z]); } PL.grass(l); }
  lies(.06, STUMP.z + .06, 2.75, 2.45); lies(.03, STUMP.z + .03, 2.3, 2.1);

  /* ---------- where things belong ---------- */
  const spotOf = i => i ? i + 1 : 0, cell = i => n_ ? [(i % 2 - .5) * .93, .66 + Math.floor(i / 2) * .46] : [(i - (q.slots - 1) / 2) * .915, .68], pile = () => n_ ? cell(1) : [-1.62, -.14];
  const LEVEL = floor(0, .68), ground = () => LEVEL, slot = i => { const [x, z] = cell(n_ ? spotOf(i) : i); return V(x, ground(x, z), z); }, STEP = [TRAY.h + .004, TRAY.h + .062];
  const heap = (full, k) => { const [x, z] = pile(); return V(x, ground(x, z) + k * STEP[full ? 1 : 0], z); }, OUT = () => n_ ? 2.2 : 3.6;
  const homes = (() => { const r = rng(1234), l = []; for (let t = 0; l.length < LOOSE && t < 60000; t++) { const a = r() * TAU, d = Math.sqrt(r()) * .745, x = Math.cos(a) * d, z = Math.sin(a) * d; if (l.every(([u, v]) => Math.hypot(u - x, v - z) > .205)) l.push([x, z]); } const far = l.map(p => [r(), p]); return far.sort((a, b) => a[0] - b[0]).map(([, [x, z]]) => V(x, TOP + R * FLAT * .92, STUMP.z + z)); })();
  const behind = i => V((i % 5 - 2) * .14, floor(0, -1.7) + R, STUMP.z - STUMP.r - .20);

  /* ---------- the boards and the chestnuts ---------- */
  const make = board(P), nutG = chestnut(), nutM = P.std({vertexColors: true, roughness: .26}), nutsI = new THREE.InstancedMesh(nutG, nutM, MAX), shade = new THREE.InstancedMesh(PL.flat, PL.shadeOf(), MAX + 14), O = new THREE.Object3D(); nutM.emissive.set('#3a1608'); nutM.emissiveIntensity = .22; nutsI.frustumCulled = shade.frustumCulled = false; shade.renderOrder = 1; root.add(nutsI, shade);
  const trays = Array.from({length: 10}, (_, i) => { const g = make(), s = lies(0, 0, 1.15, .62), s2 = lies(0, 0, .98, .48); root.add(g); return {i, g, s, s2, stock: i > 4, on: 'pile', p: V(), to: V(), trip: null, h: 0, v: 0, nuts: [], sx: 0}; });
  const acornG = acorn(), acornM = P.std({vertexColors: true, roughness: .45}), others = Array.from({length: 7}, (_, i) => { const m = new THREE.Mesh(acornG, acornM); root.add(m); return {m, i, on: false, p: V(), h: 0, v: 0, yaw: i * 1.7 + .4, tilt: 0, vt: 0, fall: null}; });
  const r0 = rng(77), nuts = Array.from({length: MAX}, (_, i) => ({i, own: i >= 28 ? 5 + Math.floor((i - 28) / 10) : -1, hole: (i - 28) % 10, tray: null, on: 'off', home: V(), p: V(), o: V(), at: V(), trip: null, h: 0, v: 0, tilt: 0, vt: 0, yaw: r0() * TAU, lean: (r0() - .5) * .5, spin: 0}));
  const local = k => V(HOLES[k][0], TRAY.h - SINK + R * FLAT * .92 - .010, HOLES[k][1]), inTray = n => local(n.hole).add(n.tray.p).add(V(0, n.tray.h, 0)), aimAt = n => local(n.hole).add(n.tray.trip ? n.tray.trip.to : n.tray.to);
  let time = 0, calm = false, row = [], pilesX = [0, 0], pilesTo = [0, 0], launch = 0, called = -9, went = 0;
  const E = () => trays.filter(t => !t.stock), F = () => trays.filter(t => t.stock), waiting = full => trays.filter(t => t.stock === full && t.on === 'pile');
  function arrange() { for (const full of [false, true]) waiting(full).forEach((t, k) => { if (!t.trip) t.to.copy(heap(full, k)); }); row.forEach((t, i) => t.to.copy(slot(i))); }
  const load = t => t.nuts.length, hop = (t, to, wait = 0) => { t.trip = {t: -wait, from: null, to}; };
  /** The next board: from the pile, or (when the pile is of full ones) from beside the picture. */
  function open() { const i = row.length; if (i >= q.slots) return null; const w = E().filter(t => t.on === 'pile').pop(); if (!w) return null; w.on = 'row'; row.push(w); w.to.copy(slot(i)); if (q.lay) { w.p.copy(w.to).setX(w.to.x + OUT()); w.trip = null; } else { const wait = calm ? 0 : Math.max(0, called + .34 - time); called = time + wait; hop(w, w.to.clone(), wait); w.lands = called + T_TRAY; } if (q.lay) w.lands = time + .4; arrange(); heard('board'); return w; }
  function fly(n, to, wait) { n.trip = {t: -wait, from: null, to, y0: n.yaw, y1: n.yaw + (n.i % 2 ? 1.3 : -1.1)}; }
  function take(n) {
    if (n.on !== 'stump' || n.trip) return false; let t = row.at(-1); if (!t || t.stock || load(t) > 9) t = open(); if (!t) { n.v = .9; return false; }
    n.on = 'tray'; n.tray = t; n.hole = load(t); t.nuts.push(n); launch = Math.max(launch + .055, time, (t.lands || 0) - T_NUT * .8); fly(n, null, calm ? 0 : launch - time); went++; return true;
  }
  /** The last chestnut of a board goes back onto the stump. */
  function giveBack(t) { const n = t.nuts.pop(); if (!n) return false; n.on = 'stump'; n.tray = null; fly(n, n.home, 0); return true; }
  /** A full board from the pile into the row, before the open one; and back again. */
  function addFull() { const w = waiting(true).pop(); if (!w || row.length >= q.slots) return false; const k = row.filter(t => t.stock).length; w.on = 'row'; row.splice(k, 0, w); arrange(); hop(w, w.to.clone()); went++; heard('board'); return true; }
  function dropFull(t) { row.splice(row.indexOf(t), 1); t.on = 'pile'; const k = waiting(true).length - 1; t.to.copy(heap(true, k)); hop(t, t.to.clone()); arrange(); heard('board'); return true; }
  const total = () => row.reduce((s, t) => s + load(t), 0), loose = () => nuts.filter(n => n.on === 'stump').length;

  function rain(n, i, wait) { n.fall = true; n.trip = null; n.on = 'stump'; n.home = homes[i]; n.p.copy(n.home); n.h = 3.6 + (i * 7 % 5) * .16; n.v = -1.5; n.wait = wait; }
  /** Everything where it belongs for the Aufgabe `task`; `now`: without the way there. */
  function start(task, now) {
    q = plan(task); n_ = narrow(); launch = 0; went = 0; now ||= calm; const full = q.full || 0;
    if (now) { row = []; for (const t of trays) Object.assign(t, {on: 'pile', trip: null, h: 0, v: 0, nuts: []}); for (const n of nuts) { Object.assign(n, {trip: null, h: 0, v: 0, tilt: 0, vt: 0, fall: false, tray: null, wait: 0}); n.on = 'off'; if (n.own > 0) { n.tray = trays[n.own]; n.on = 'tray'; n.tray.nuts.push(n); } } }
    pilesTo = q.lay ? [-1, 0] : [0, -1]; if (now) pilesX = [...pilesTo];
    for (let k = 0; k < full; k++) { const t = F()[k]; t.on = 'row'; row.push(t); t.to.copy(slot(k)); t.trip = null; t.p.copy(t.to); if (!now) t.p.x -= OUT() + .2; }
    if (q.lay) { const t = E().at(-1); t.on = 'row'; row.push(t); t.to.copy(slot(0)); t.p.copy(t.to); if (!now) t.p.x += OUT(); t.lands = time + .4; }
    let i = 0; for (const n of nuts) { if (n.own > 0) continue; const k = i++; if (k < q.loose) { if (n.on === 'stump') { n.home = homes[k]; if (!n.trip) fly(n, n.home, 0); } else rain(n, k, now ? 0 : .05 * k % .5 + .05); if (now) { n.h = n.v = 0; n.fall = false; } } else if (n.on === 'stump') { n.on = 'off'; n.trip = null; n.p.copy(behind(k)); } }
    others.forEach((o, k) => { const was = o.on; o.on = k < (q.others || 0); if (o.on && !was) { o.p.copy(homes[LOOSE - 1 - k]); o.h = now ? 0 : 3.7 + .2 * k; o.v = now ? 0 : -1.5; } o.m.visible = o.on; });
    arrange(); if (!q.lay) open(); if (now) { for (const t of trays) { t.trip = null; t.p.copy(t.to); t.lands = 0; } } settle(0); PL.api.open();
  }
  /** After a solved Aufgabe: the chestnuts hop off behind the stump, the boards back onto their pile. */
  function away() {
    let i = 0, w = 0; for (const n of nuts) { if (n.own > 0) continue; const k = i++; if (n.on !== 'tray' && n.on !== 'stump') continue; if (n.tray) n.tray.nuts = n.tray.nuts.filter(m => m !== n); n.tray = null; n.on = 'gone'; fly(n, behind(k), w++ * .008); }
    for (const o of others) if (o.on) { o.gone = true; o.v = 2.6; } const back = row; row = []; back.forEach((t, k) => { if (t.stock) { t.on = 'left'; t.to.x += OUT() + 1.4; } else { t.on = 'pile'; } }); waiting(false).forEach((t, k) => { t.to.copy(heap(false, k)); if (back.includes(t)) hop(t, t.to.clone(), .32 + .06 * k); });
  }
  /** Board `k` of the solved row is counted: it gives a little jump, its chestnuts too. */
  function tell(k) { const t = row[k]; if (!t) return; t.v = .75; t.nuts.forEach(n => { n.v = 1.25; n.vt += n.i % 2 ? 3 : -3; }); }

  const gapV = V();
  function settle(dt) {
    for (const k of [0, 1]) { const d = pilesTo[k] - pilesX[k], s = Math.min(Math.abs(d), dt * 2.2); pilesX[k] += Math.sign(d) * s; if (calm) pilesX[k] = pilesTo[k]; }
    for (const t of trays) {
      const T = t.trip; if (T) { T.t += dt; if (calm) T.t = 9; if (T.t >= 0) { T.from ||= t.p.clone(); const u = clamp(T.t / T_TRAY), dy = T.to.y - T.from.y, v0 = (dy + G * T_TRAY * T_TRAY / 2) / T_TRAY, x = u * T_TRAY; t.p.lerpVectors(T.from, T.to, u); if (T.from.z !== T.to.z) t.p.z = lerp(T.from.z, T.to.z, T.to.z > T.from.z ? sm(0, .55, u) : sm(.45, 1, u)); t.p.y = T.from.y + v0 * x - G * x * x / 2; if (u === 1) { t.trip = null; if (!calm) { heard('down'); t.v = .42; for (const n of t.nuts) if (!n.trip) n.v = .5; } } } }
      else { const k = calm ? 1 : 1 - Math.exp(-dt * 9); if (t.on === 'left') { t.vx = (t.vx || 0) + dt * 7; t.p.x = Math.min(t.to.x, t.p.x + t.vx * dt); if (calm || t.p.x === t.to.x) { t.on = 'pile'; t.vx = 0; arrange(); t.p.copy(t.to); } } else { t.p.lerp(t.to, k); if (t.p.distanceTo(t.to) < .001) t.p.copy(t.to); } }
      t.v -= G * dt; t.h += t.v * dt; if (t.h <= 0) { t.h = 0; t.v = t.v < -.3 ? -t.v * .25 : 0; }
      const off = t.on === 'pile' && !t.trip ? pilesX[t.stock ? 1 : 0] * (n_ ? -OUT() : OUT()) : 0; t.sx = off; t.g.position.set(t.p.x + off, t.p.y + t.h, t.p.z); t.g.visible = Math.abs(off) < OUT() * .99; const high = clamp((t.p.y + t.h - LEVEL) / .5); for (const s of [t.s, t.s2]) { s.position.set(t.p.x + off + .012, LEVEL + .006, t.p.z + .02); s.visible = t.g.visible && (t.on !== 'pile' || !!t.trip || t.p.y - LEVEL < .03); s.material.opacity = 1 - .6 * high; }
    }
    // two that would meet in the air give way to each other
    const air = nuts.filter(n => n.trip && n.trip.t > 0 && n.trip.t < T_NUT), D = R * 2.05; for (const n of nuts) if (n.o.x || n.o.z || n.o.y) { if (air.includes(n)) n.o.multiplyScalar(Math.exp(-dt * 4)); else n.o.set(0, 0, 0); }
    for (let i = 0; i < air.length; i++) for (let j = 0; j < i; j++) { const A = air[i], B = air[j], d = gapV.copy(A.p).add(A.o).sub(B.p).sub(B.o), l = d.length(); if (l > D) continue; if (l < .004) d.set(.01 * (A.i % 2 ? 1 : -1), .006, .008); d.setLength((D - l) / 2); A.o.add(d); B.o.sub(d); }
    let a = 0; const put = (x, y, z, w, d) => { O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.set(w, 1, d); O.updateMatrix(); shade.setMatrixAt(a++, O.matrix); };
    for (const n of nuts) {
      const T = n.trip; let spin = 0; if (n.wait > 0) n.wait -= dt;
      if (T) { T.t += dt; if (calm) T.t = 9; if (T.t >= 0) { const to = T.to || aimAt(n); T.from ||= n.p.clone().add(V(0, n.h, 0)); n.h = 0; n.v = 0; const u = clamp(T.t / T_NUT), x = u * T_NUT, v0 = (to.y - T.from.y + G * T_NUT * T_NUT / 2) / T_NUT; n.p.lerpVectors(T.from, to, u); n.p.y = T.from.y + v0 * x - G * x * x / 2; spin = u * TAU; n.yaw = lerp(T.y0, T.y1, u); if (u === 1) { n.trip = null; spin = 0; n.v = .45; n.vt = n.i % 2 ? 2.2 : -2.2; if (n.on === 'gone') n.on = 'off'; else if (!calm) { heard(n.tray ? 'hole' : 'wood', n.tray ? n.hole : 0); if (n.tray && n.hole === 9) { n.tray.v = .55; heard('ten'); } } } } }
      if (!n.trip || n.trip.t < 0) { if (!(n.wait > 0)) { n.v -= G * dt; n.h += n.v * dt; } if (n.h <= 0) { n.h = 0; if (n.v < -1.2 && n.fall && !calm) { heard('wood', 0); n.vt += n.i % 2 ? 4 : -4; } n.v = n.v < -.3 ? -n.v * .30 : 0; if (!n.v) n.fall = false; } if (n.on === 'tray' && !n.trip) n.p.copy(inTray(n)); }
      n.vt += (-n.tilt * 170 - n.vt * 9) * dt; n.tilt += n.vt * dt; const show = n.on !== 'off', off = n.tray ? n.tray.sx : 0, shown = show && !(n.tray && !n.tray.g.visible);
      const k = n.trip ? clamp((1 - n.trip.t / T_NUT) * 6) : 0; O.position.set(n.p.x + off + n.o.x * k, n.p.y + n.h + n.o.y * k, n.p.z + n.o.z * k); n.at.copy(O.position); O.rotation.set(spin + n.tilt + n.lean * .6, n.yaw, n.lean); O.scale.setScalar(shown ? 1 : 0); O.updateMatrix(); nutsI.setMatrixAt(n.i, O.matrix);
      const over = Math.hypot(n.p.x, n.p.z - STUMP.z) < STUMP.r; if (shown && n.on !== 'tray' && over || shown && n.trip) { const base = over ? TOP : LEVEL, high = clamp((n.p.y + n.h - R * .75 - base) / 1.2); put(n.p.x + .014, base + .004, n.p.z + .016, .215 + .1 * high, .185 + .1 * high); if (high > .85) a--; }
    }
    for (const o of others) if (o.on) { o.v -= G * dt; o.h += o.v * dt; if (o.gone) { o.p.z -= dt * 1.5; if (o.p.z < STUMP.z - STUMP.r - .1 && o.h < -.2 || calm) { o.on = o.gone = false; o.m.visible = false; } } else if (o.h <= 0) { o.h = 0; if (o.v < -1.2 && !calm) { heard('wood', 0); o.vt += 3; } o.v = o.v < -.3 ? -o.v * .3 : 0; } o.vt += (-o.tilt * 150 - o.vt * 8) * dt; o.tilt += o.vt * dt; o.m.position.set(o.p.x, TOP + .060 + o.h, o.p.z); o.m.rotation.set(o.tilt, o.yaw, 0); if (!o.gone) put(o.p.x + .016, TOP + .004, o.p.z + .016, .27, .19); }
    shade.count = a; shade.instanceMatrix.needsUpdate = nutsI.instanceMatrix.needsUpdate = true;
  }

  const S = (x, y, z) => PL.api.toScreen(x, y, z), rect = (p, up) => { const a = S(p.x - TRAY.w / 2, p.y + up, p.z), b = S(p.x + TRAY.w / 2, p.y + up, p.z), t = S(p.x, p.y + up + .03, p.z - TRAY.d / 2), u = S(p.x, p.y, p.z + TRAY.d / 2); return {x: a.x, y: t.y, w: b.x - a.x, h: u.y - t.y}; }, inside = (r, x, y, m = 4) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
  return {
    ...PL.api, get zoom() { return PL.api.zoom; }, start, away, tell, nuts, trays, others, homes, get row() { return row.map(load); }, get total() { return total(); }, get loose() { return loose(); }, get resting() { return nuts.every(n => !n.trip && !(n.fall && n.on === 'stump')) && trays.every(t => !t.trip); }, get went() { return went; }, set calm(v) { calm = v; }, get lay() { return !!q.lay; },
    fit() { n_ = narrow(); arrange(); for (const t of trays) if (!t.trip) t.p.copy(t.to); settle(0); PL.api.fit(); },
    /** A finger at a point of the screen. `first`: it has just come down. Returns what it moved, or null. */
    touch(x, y, first) {
      const k = S(.5, TOP, STUMP.z).x - S(-.5, TOP, STUMP.z).x, reach = Math.max(first ? 26 : 18, k * (first ? .15 : .11)), near = l => l.map(n => { const c = S(n.p.x, n.p.y, n.p.z); return [Math.hypot(c.x - x, c.y - y), n]; }).filter(([d]) => d < reach).sort((a, b) => a[0] - b[0]);
      const l = near(nuts.filter(n => n.on === 'stump' && !n.trip && !n.fall)), o = near(others.filter(o => o.on && !o.h)); if (o[0] && (!l[0] || o[0][0] < l[0][0])) { o[0][1].v = .8; o[0][1].vt += 4; if (first) return 'other'; }
      let did = null; for (const [, n] of first ? l.slice(0, 1) : l) if (take(n)) did = 'nut'; if (did || !first || !q.lay) return did;
      const w = waiting(true); if (w.length && inside(rect(heap(true, 0), STEP[1] * w.length), x, y, 10)) return addFull() ? 'full' : null;
      for (const t of row) if (!t.trip && inside(rect(t.p, TRAY.h), x, y)) return t.stock ? dropFull(t) && 'less' : giveBack(t) && 'less'; return null;
    },
    /** One move towards `n` chestnuts in the boards, as she would make it; false when nothing is left to do. */
    mend(n) { const full = row.filter(t => t.stock), own = row.find(t => !t.stock), tens = Math.floor(n / 10), ones = n % 10; if (full.length > tens) return dropFull(full.at(-1)); if (full.length < tens) return addFull(); if (own && load(own) > ones) return giveBack(own); return (own ? load(own) : 0) < ones && nuts.some(m => m.on === 'stump' && !m.trip && take(m)); },
    /** She has not begun yet: a few chestnuts stir. */
    stir() { const l = nuts.filter(n => n.on === 'stump' && !n.trip); for (let i = 0; i < l.length; i += 3) { l[i].v = .55; l[i].vt = 2; } if (q.lay) { const t = waiting(true).at(-1); if (t) { t.v = .4; for (const n of t.nuts) n.v = .5; } } },
    step(dt, t) { time = t; for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 90); left -= h; settle(h); } PL.count.step(dt, t, calm); },
    /** For the tests: where a loose chestnut, the pile and a board of the row are on the screen. */
    where: {nut: () => { const n = nuts.find(n => n.on === 'stump' && !n.trip && !n.fall); return n && S(n.p.x, n.p.y, n.p.z); }, pile: () => rect(heap(true, 0), STEP[1] * waiting(true).length), tray: i => rect(row[i].p, TRAY.h)},
  };
}
