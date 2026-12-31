/* Whole words with the Maus, at the edge of her meadow: a thing stands on her stump, and she lays its name from wooden letters into the
   hollows of a split log. Where the length is hers to find out (`open`) the log has one long hollow without places, and the letters
   close up in it. Nothing tells her on the way whether it is right; only the check mark asks.
   A letter is tapped and hops into the first free hollow, or is drawn to the one she wants. A tap on a laid letter takes it back. */
import {THREE} from '../../scene/materials.js';
import {createThings} from './things.js';
import {stump} from './chestnuts.js';
import {createPlace, V, G, TAU, clamp, lerp, io} from './place.js';

export const HOME = {spot: {x: -41, z: 18.8}};
const ROOM = 8;   // so many letters find room in the log
export const TILE = {w: .272, h: .35, d: .042, step: .297};
const LOG = {long: 2.52, half: .245, deep: .17, tilt: .30, y: .235, z: -.12}, LEAN = .30, T_HOP = .46, STUMP = {r: .36, h: .34};
const PLAN = {tall: {stump: [0, -1.36], thing: 1.10, rows: [[.88, .06], [1.74, .02]], gap: .43, most: 5, twig: 1.2}, wide: {stump: [0, -1.12], thing: 1.06, rows: [[1.08, .03]], gap: .40, most: 9, twig: 1.95}};
const PX = 256, INK = '#4a2c14';

/** The letter as it is burned into the wood; the same for the picture of the tile and for the pen. */
function letter(g, t, font) { g.fillStyle = INK; g.font = `700 224px "${font}",Verdana,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(t, PX / 2, PX * TILE.h / TILE.w * .695); }
const round = (w, h, r, k = new THREE.Shape()) => { const a = w / 2, b = h / 2; k.moveTo(-a + r, -b); k.lineTo(a - r, -b); k.quadraticCurveTo(a, -b, a, -b + r); k.lineTo(a, b - r); k.quadraticCurveTo(a, b, a - r, b); k.lineTo(-a + r, b); k.quadraticCurveTo(-a, b, -a, b - r); k.lineTo(-a, -b + r); k.quadraticCurveTo(-a, -b, -a + r, -b); return k; };
/** A flat shape with its picture over the whole of it. */
function sheet(w, h, r) { const g = new THREE.ShapeGeometry(round(w, h, r), 8), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }

/** Half a trunk on its edge, the sawn side towards her. */
function splitLog({W, P}) {
  const g = new THREE.Group(), {long: w, half: d, deep: t} = LOG, n = 80, m = 22, wob = (x, s) => 1 + .035 * Math.sin(x * 3.1 + s * 2) + .02 * Math.sin(x * 7.3 + s) + .008 * Math.sin(x * 17), end = x => .02 * Math.sin(x * 9);
  const c = W.craft(), back = new THREE.PlaneGeometry(1, 1, n, m), p = back.attributes.position, u = back.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * w * 1.006, a = (p.getY(i) + .5) * Math.PI, k = 1.15 * wob(x, Math.cos(a)); p.setXYZ(i, x, -Math.cos(a) * d * k, .012 - Math.sin(a) * t * k); u.setXY(i, a * d, x); } back.computeVertexNormals();
  { const l = back.index.array; for (let i = 0; i < l.length; i += 3) { const q = l[i + 1]; l[i + 1] = l[i + 2]; l[i + 2] = q; } back.computeVertexNormals(); }
  c.skin(back, W.BARK, new THREE.Color('#80604a'), {moss: (x, y) => clamp(y * 5 - .5) * .8, axis: V(1, 0, 0)});
  // the bark that stands out all round the sawn side
  for (const s of [-1, 1]) { const l = []; for (let k = 0; k <= 12; k++) { const x = (k / 12 - .5) * w * (1.012 - .01 * s); l.push([x, s * (d * wob(x, s) + .014), .004 + .006 * Math.sin(k * 2.1 + s)]); } W.stick(c, l, .040, .036, {seed: 8 + s, colour: '#6f4f39', sides: 12, seg: 48, moss: x => s > 0 ? clamp(.45 + .8 * Math.sin(x * 2.3 + 1)) * .85 : 0}); }
  g.add(W.mesh(c, 'word log'));
  const face = new THREE.PlaneGeometry(1, 1, n, 6), q = face.attributes.position, v = face.attributes.uv; for (let i = 0; i < q.count; i++) { const e = q.getY(i) * 2, x = q.getX(i) * w + end(e * 3) * (Math.abs(q.getX(i)) > .49 ? 1 : 0), y = e * d * wob(x, Math.sign(e)); q.setXYZ(i, x, y, 0); v.setXY(i, x / w + .5, y / (d * 2.2) + .5); } face.computeVertexNormals();
  const map = P.paint(2048, 420, (k, S, H) => { let s = 17; const r = () => (s = s * 16807 % 2147483647) / 2147483647; k.fillStyle = '#e6c391'; k.fillRect(0, 0, S, H); for (let i = 0; i < 90; i++) { const y = H * i / 90 + r() * 4, a = 3 + r() * 6; k.strokeStyle = r() < .25 ? '#a9743e' : '#c99a60'; k.globalAlpha = .10 + r() * .28; k.lineWidth = .8 + r() * 2.4; k.beginPath(); for (let x = 0; x <= S; x += 32) k[x ? 'lineTo' : 'moveTo'](x, y + a * Math.sin(x / 260 + i * .07) + 2 * Math.sin(x / 90 + i)); k.stroke(); } const e = k.createLinearGradient(0, 0, 0, H); e.addColorStop(0, 'rgba(120,72,34,.75)'); e.addColorStop(.09, 'rgba(120,72,34,.12)'); e.addColorStop(.2, 'rgba(120,72,34,0)'); e.addColorStop(.8, 'rgba(120,72,34,0)'); e.addColorStop(.91, 'rgba(120,72,34,.14)'); e.addColorStop(1, 'rgba(120,72,34,.8)'); k.globalAlpha = 1; k.fillStyle = e; k.fillRect(0, 0, S, H); });
  g.add(new THREE.Mesh(face, P.std({map, roughness: .8}))); return g;
}

/** «Das ist eine Beere»: one raspberry of the three that hang on the swing of the drum. */
function single(things) {
  let done = false; return w => { const made = things(w); if (w === 'Beere' && !done) { done = true; const hold = made.g.children[0], all = hold.children[0]; all.remove(...all.children.slice(1)); hold.scale.setScalar(1); hold.position.set(0, 0, 0); all.children[0].rotation.z = 0; hold.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(all), k = .56 / (b.max.y - b.min.y); hold.scale.setScalar(k); hold.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, -(b.min.z + b.max.z) / 2 * k); } return made; };
}

export function createWords({forest, renderer, free, font = 'Andika', heard = () => {}}) {
  let n_ = false, q = null, tiles = [], calm = false, time = 0, held = null, cells = [], thing = null, joy = 0;
  const PL = createPlace({forest, renderer, free, spot: HOME.spot, friend: 'mouse',
    seen: n => ({pitch: n ? .40 : .33, near: n ? [[-1.30, 0, 1.84], [1.30, 0, 1.84], [0, 2.06, -1.5]] : [[-2.35, 0, 1.12], [2.35, 0, 1.12], [0, 1.70, -1.2]], far: n ? [[-1.7, 0, 1.9], [1.7, 0, 1.9], [0, 2.9, -1.6]] : [[-3.1, 0, 1.3], [3.1, 0, 1.3], [0, 2.4, -1.4]]}),
    cast: n => n ? {fox: {x: -.86, z: -1.66, yaw: .22}, friend: {x: .86, z: -1.66, yaw: -.24}, branch: {x: 0, y: 2.42, z: -1.7, k: .66}} : {fox: {x: -1.86, z: -.52, yaw: .48}, friend: {x: 1.84, z: -.56, yaw: -.48}, branch: {x: 0, y: 2.10, z: -1.5, k: .60}}});
  const {root, P, W, floor, lies, narrow, blob} = PL, things = single(createThings(P, renderer)), wood = stump(PL, {...STUMP, x: 0, z: 0, bare: true}), log = splitLog(PL), holder = new THREE.Group(); root.add(wood, log, holder);
  const ground = Math.min(...[-1.1, -.5, 0, .5, 1.1].map(x => floor(x, LOG.z))); log.position.set(0, ground + LOG.y, LOG.z); log.rotation.x = -LOG.tilt;
  const under = [lies(0, 0, 1.15, .95), lies(0, LOG.z + .04, LOG.long * 1.13, .62), lies(0, LOG.z + .02, LOG.long * 1.04, .42)], onStump = lies(0, 0, .62, .42); onStump.renderOrder = 1;
  // thin twigs in the grass, on which the loose letters lean
  const twigs = [0, 1].map(k => { const g = new THREE.Group(), c = W.craft(); W.stick(c, [[-1, 0, 0], [-.35, .012, .012], [.4, -.006, -.01], [1, .01, .006]], .042, .034, {seed: 4 + k * 3, colour: '#74553c', moss: (x, y) => clamp(y * 14) * .6}); g.add(W.mesh(c, 'twig')); root.add(g); return g; });

  // grass before the log and at the feet of the letters
  { const l = []; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 26; k++) { const x = -1.36 + 2.72 * (k + r() * .8) / 26; l.push([x, LOG.z + .17 + r() * .10]); } for (const e of [-1.34, -1.27, 1.27, 1.35]) l.push([e, LOG.z - .02 + r() * .1]); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; l.push([Math.cos(a) * .44, -1.14 + Math.sin(a) * .42]); } PL.grass(l); }

  /* ---------- the hollows of the log ---------- */
  const carved = W_ => new THREE.MeshBasicMaterial({fog: false, transparent: true, map: P.paint(W_, 320, (g, w, h) => { const box = (m, r) => { g.beginPath(); g.roundRect(m, m, w - 2 * m, h - 2 * m, r); }; g.clearRect(0, 0, w, h); box(4, 40); g.fillStyle = '#8f6236'; g.fill(); g.save(); g.clip(); const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(52,28,10,.72)'); s.addColorStop(.16, 'rgba(70,40,16,.30)'); s.addColorStop(.6, 'rgba(120,78,40,0)'); s.addColorStop(1, 'rgba(226,180,120,.35)'); g.fillStyle = s; g.fillRect(0, 0, w, h); const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(52,28,10,.42)'); l.addColorStop(30 / w, 'rgba(52,28,10,0)'); l.addColorStop(1 - 20 / w, 'rgba(240,200,140,0)'); l.addColorStop(1, 'rgba(240,200,140,.35)'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.restore(); g.strokeStyle = 'rgba(92,56,26,.7)'; g.lineWidth = 4; box(4, 40); g.stroke(); })}), hollow = carved(256), WHOLE = ROOM * TILE.step + .02, trough = new THREE.Mesh(sheet(WHOLE, TILE.h + .014, .045), carved(2048)), holes = Array.from({length: ROOM}, () => { const m = new THREE.Mesh(sheet(TILE.w + .012, TILE.h + .014, .045), hollow); m.position.z = .004; m.renderOrder = 0; log.add(m); return m; });
  trough.position.z = .004; log.add(trough);
  const light = new THREE.MeshBasicMaterial({fog: false, transparent: true, depthWrite: false, opacity: 0, color: '#fff3c0'}), glow = new THREE.Mesh(sheet(TILE.w + .012, TILE.h + .014, .045), light); glow.position.z = .008; log.add(glow);
  /* the face of a laid tile lies a little before the log */
  const cellAt = i => V((i - (cells.length - 1) / 2) * TILE.step, 0, TILE.d - .012).applyEuler(log.rotation).add(log.position);

  /* ---------- the letters ---------- */
  const body = new THREE.ExtrudeGeometry(round(TILE.w - .014, TILE.h - .014, .040), {depth: TILE.d - .014, bevelEnabled: true, bevelSize: .007, bevelThickness: .007, bevelSegments: 3, curveSegments: 8}).translate(0, 0, -TILE.d + .007), side = P.std({color: '#d9ad72', roughness: .7}), front = sheet(TILE.w - .012, TILE.h - .012, .038), faces = {};
  const wooden = t => P.paint(PX, Math.round(PX * TILE.h / TILE.w), (g, w, h) => { let s = 31 + t.charCodeAt(0) * 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; g.fillStyle = '#f6e2b9'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = w * i / 26 + r() * 6; g.strokeStyle = '#d3a86c'; g.globalAlpha = .12 + .22 * r(); g.lineWidth = 1 + r() * 2.2; g.beginPath(); for (let y = 0; y <= h; y += 24) g[y ? 'lineTo' : 'moveTo'](x + 4 * Math.sin(y / 95 + i * .3 + s % 7), y); g.stroke(); } g.globalAlpha = 1; letter(g, t, font); }), face = t => { if (!faces[t]) { const map = wooden(t); faces[t] = P.std({roughness: .62, color: '#fff3dc', emissive: '#ffd9a0', emissiveIntensity: .42, map, emissiveMap: map}); } return faces[t]; };
  for (const m of [side]) { m.emissive.set('#a87a44'); m.emissiveIntensity = .15; }
  function tile(t) { const g = new THREE.Group(), b = new THREE.Mesh(body, side), f = new THREE.Mesh(front, face(t)); f.position.z = .0012; b.castShadow = true; g.add(b, f); PL.mark(g); root.add(g); return {g, f}; }
  /** One height for a whole row, so that the letters stand on a line although the meadow is uneven. */
  const level = z => [-1, -.5, 0, .5, 1].reduce((s, x) => s + floor(x, z), 0) / 5;
  const homeAt = (k, n) => { const p = PLAN[n_ ? 'tall' : 'wide'], rows = Math.ceil(n / p.most), first = Math.ceil(n / rows), r = k < first ? 0 : 1, m = r ? n - first : first, i = r ? k - first : k, [z, shift] = p.rows[rows > 1 ? r : 0], x = (i - (m - 1) / 2) * p.gap + (rows > 1 ? (r ? -shift : shift) : 0), z_ = z + (rows > 1 ? 0 : n_ ? .28 : 0) + .018 * Math.sin(k * 2.4); return V(x, level(z) + TILE.h / 2 * Math.cos(LEAN) + .012, z_); };
  function arrange() {
    const p = PLAN[n_ ? 'tall' : 'wide'], [x, z] = p.stump, y = Math.min(floor(x, z), floor(x - .2, z), floor(x + .2, z)); wood.position.set(x, y, z); under[0].position.set(x + .03, floor(x, z) + .014, z + .04); holder.position.set(x, y + STUMP.h, z + .02); holder.scale.setScalar(p.thing); onStump.position.set(x + .02, y + STUMP.h + .006, z + .05);
    const n = q.loose.length, rows = Math.ceil(n / p.most); twigs.forEach((t, k) => { t.visible = k < rows; if (!t.visible) return; const z = p.rows[k][0] + (rows > 1 ? 0 : n_ ? .28 : 0) - .105; t.position.set(0, level(z) + .045, z); t.scale.set(p.twig * (rows > 1 || !n_ ? n_ ? 1 : clamp(n / 7, .62, 1.05) : clamp(n / 5, .7, 1)), 1, 1); });
  }

  const at = c => tiles.find(t => t.cell === c), kept = () => cells.map((_, i) => at(i)?.t || ''), free_ = () => cells.findIndex((_, i) => !at(i));
  function start(task, now) {
    PL.api.open(); n_ = narrow(); q = task; held = null; joy = 0; for (const t of tiles) { t.g.removeFromParent(); t.s.removeFromParent(); } tiles = [];
    // `given`: the places of the letters that lie there already; `open`: one long hollow, the length of the word is hers to find out
    cells = Array.from({length: q.open ? ROOM : q.word.length}, (_, i) => i); arrange(); trough.visible = !!q.open; holes.forEach((h, i) => { h.visible = !q.open && i < cells.length; h.position.x = (i - (cells.length - 1) / 2) * TILE.step; });
    const add = (t, o) => { const m = tile(t), s = lies(0, 0, .34, .16); s.renderOrder = 1; const it = {t, ...m, s, i: tiles.length, cell: null, fixed: false, free: false, trip: null, v: 0, h: 0, tilt: 0, vt: 0, wait: 0, ...o}; it.p = it.fixed ? cellAt(it.cell) : it.home.clone(); if (!it.fixed && !now && !calm) { it.h = 2.3 + (it.i * 5 % 4) * .2; it.wait = .06 * it.i; } tiles.push(it); };
    [...q.word].forEach((t, i) => { if (q.given?.includes(i)) add(t, {fixed: true, cell: i}); }); [...q.loose].forEach((t, k) => add(t, {home: homeAt(k, q.loose.length), k}));
    thing = things(q.thing || q.word); holder.clear(); holder.add(thing.g); joy = {h: now || calm ? 0 : 2.4, v: 0, wait: .12, turn: 0, vt: 0}; PL.mark(root); step1(0);
  }
  const target = t => t.cell === null ? t.home : cellAt(t.cell);
  /** In the long hollow no gap stays: a letter that leaves lets the others close up, one that comes in between moves them on. */
  function close(from, by) { if (q.open) for (const t of tiles) if (t.cell !== null && t.cell >= from) t.cell += by; }
  const laid = () => tiles.reduce((n, t) => n + (t.cell !== null), 0);
  function hop(t, cell, wait = 0, dropped = false) { const a = t.p.clone(); a.y += t.h; t.h = t.v = 0; t.cell = cell; t.free = false; const b = target(t), long = dropped ? clamp(a.distanceTo(b) * .55, .09, .30) : T_HOP; t.trip = {a, b, t: -wait, long, dropped}; }
  function step1(dt) {
    for (const t of tiles) {
      const T = t.trip; let spin = 0, push = 0;
      if (T) { T.t += calm ? 9 : dt; T.b = target(t); if (T.t >= 0) { const u = clamp(T.t / T.long); if (T.dropped) t.p.lerpVectors(T.a, T.b, io(u)); else { const s = u * T.long, v0 = (T.b.y - T.a.y + G * T.long * T.long / 2) / T.long; t.p.lerpVectors(T.a, T.b, u); t.p.y = T.a.y + v0 * s - G * s * s / 2; spin = Math.sin(Math.PI * u) * .13 * (T.b.x > T.a.x ? -1 : 1); push = Math.sin(Math.PI * u) * .22; } if (u === 1) { t.trip = null; t.p.copy(T.b); if (!calm) { t.vt = t.i % 2 ? 1.1 : -1.1; heard(t.cell === null ? 'moss' : 'laid', t.cell ?? 0); } } } }
      else if (t.free) { const L = t.lift; L.t += dt; const u = calm ? 1 : clamp(L.t / .12), to = held?.t === t && held.to ? held.to : L.from; t.p.lerpVectors(L.from, to, io(u)); if (!held?.drag) t.p.y += .03 * io(u); }
      else if (t.wait > 0 && t.h > 0) t.wait -= dt; else if (t.h > 0 || t.v) { t.v -= G * dt; t.h += t.v * dt; if (t.h <= 0) { if (t.v < -2) { heard('moss'); t.vt = t.i % 2 ? 1.6 : -1.6; } t.h = 0; t.v = t.v < -.6 && t.cell === null ? -t.v * .2 : 0; } }
      if (!T && !t.free && t.cell !== null) { const to = cellAt(t.cell); if (calm || t.p.distanceTo(to) < .002) t.p.copy(to); else t.p.lerp(to, 1 - Math.exp(-dt * 16)); }
      t.vt += (-t.tilt * 190 - t.vt * 13) * dt; t.tilt += t.vt * dt; t.g.position.set(t.p.x, t.p.y + t.h, t.p.z + push); t.g.rotation.set(-LEAN, 0, spin + t.tilt * .55, 'XYZ');
      const low = floor(t.p.x, t.p.z), high = Math.max(0, t.p.y + t.h - low - TILE.h / 2); t.s.visible = t.cell === null || !!t.trip || t.free; t.s.position.set(t.p.x + .015, low + .014, t.p.z - .02); t.s.material.opacity = .9 * (1 - clamp(high * 1.1) * .85);
    }
    if (thing && joy) { const J = joy; if (J.wait > 0 && J.h > 0) J.wait -= dt; else if (J.h > 0 || J.v) { J.v -= G * dt; J.h += J.v * dt; if (J.h <= 0) { if (J.v < -2) heard('stump'); J.h = 0; J.v = J.v < -.7 ? -J.v * .22 : 0; } } J.vt += (-J.turn * 120 - J.vt * 9) * dt; J.turn += J.vt * dt; holder.position.y = wood.position.y + STUMP.h + J.h; holder.rotation.z = J.turn * .5; onStump.material.opacity = 1 - clamp(J.h * 1.3) * .8; }
  }

  /* ---------- the finger ---------- */
  const S = p => PL.api.toScreen(p.x, p.y, p.z), unit = p => S(V(p.x + .5, p.y, p.z)).x - S(V(p.x - .5, p.y, p.z)).x;
  /** The point under her finger on an upright plane just before the log and the loose letters. */
  const FRONT = () => n_ ? 1.86 : 1.18; function over(x, y) { const p = n_ ? .40 : .33, z = FRONT(), a = S(V(0, .3, z)), b = S(V(1, .3, z)), c = S(V(0, .3 + Math.cos(p), z - Math.sin(p))), i = (x - a.x) / (b.x - a.x), j = (y - a.y) / (c.y - a.y); return V(i, .3 + j * Math.cos(p), z - j * Math.sin(p)); }
  function hit(x, y) { let best = null, d0 = 1; for (const t of tiles) { if (t.trip || t.h > .3) continue; const c = S(t.p), k = unit(t.p), d = Math.max(Math.abs(c.x - x) / Math.max(TILE.step * .56 * k, 20), Math.abs(c.y - y) / Math.max(TILE.h * .62 * k, 26)); if (d < d0) { d0 = d; best = t; } } return best; }
  function cellNear(x, y) { let best = null, d0 = 1; cells.forEach(i => { if (at(i)?.fixed) return; const p = cellAt(i), c = S(p), k = unit(p), d = Math.hypot((c.x - x) / (TILE.step * .85 * k), (c.y - y) / (TILE.h * .85 * k)); if (d < d0) { d0 = d; best = i; } }); return best; }
  function put(t, c) {
    if (q.open) { held = null; const old = t.cell; t.cell = null; if (old !== null) close(old, -1); if (c !== null) { c = Math.min(c, laid()); close(c, 1); } hop(t, c, 0, true); return c === old ? 'back' : 'put'; }
    const old = t.cell, o = c === null ? null : at(c); held = null; if (o && o !== t) hop(o, old); hop(t, c, 0, true); return c === old ? 'back' : 'put';
  }
  const settled = () => !held && !joy.h && tiles.every(t => !t.trip && !t.free && t.h === 0 && !t.v && (t.cell === null || t.p.distanceTo(cellAt(t.cell)) < .002)), said = () => { const l = kept(), a = l.findIndex(Boolean); return a < 0 ? '' : l.slice(a).map(x => x || ' ').join('').trimEnd(); };
  /** What the pen writes: every letter that nothing covers. Those on their way have it in their own wood. */
  const box = t => { const p = V(t.g.position.x, t.g.position.y, t.g.position.z), c = S(p), k = unit(p) / 2; return [c.x - TILE.w * k, c.x + TILE.w * k, c.y - TILE.h * k, c.y + TILE.h * k]; };
  function notes() { const moving = tiles.filter(t => t.trip || t.free || t.h).map(box); return tiles.filter(t => { if (t.trip || t.free || t.h) return false; const a = box(t); return !moving.some(b => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3]); }).map(t => ({o: t.f, w: TILE.w, h: TILE.h, px: PX, text: t.t, ink: g => letter(g, t.t, font)})); }
  return {
    ...PL.api, start(t, now) { start(t, now || calm); PL.api.fit(); }, get zoom() { return PL.api.zoom; }, set calm(v) { calm = v; }, get resting() { return settled(); }, get tiles() { return tiles; }, get held() { return held; }, get notes() { return notes(); },
    get moved() { return tiles.some(t => !t.fixed && t.cell !== null); }, /** Whether there is a word to look at: all hollows are full, or at least two letters lie in the long one. */ get ready() { const n = kept().filter(Boolean).length; return q.open ? n > 1 : n === cells.length; }, get said() { return said(); }, get right() { return said() === q.word; },
    fit() { if (n_ !== narrow() && q) { const l = tiles.map(t => t.cell); start(q, true); tiles.forEach((t, i) => { t.cell = l[i]; t.p.copy(target(t)); }); step1(0); } PL.api.fit(); },
    down(x, y) { const t = hit(x, y); if (!t) return null; if (t.fixed) { t.vt = t.i % 2 ? 2 : -2; return null; } t.free = true; t.lift = {t: 0, from: V(t.p.x, t.p.y + t.h, t.p.z)}; t.h = t.v = 0; held = {t, x0: x, y0: y, drag: false, over: null}; return 'take'; },
    move(x, y) { if (!held) return; if (!held.drag) { if (Math.hypot(x - held.x0, y - held.y0) < 9) return; held.drag = true; const c = S(held.t.p); held.dx = c.x - held.x0; held.dy = c.y - held.y0; held.t.lift = {t: 0, from: held.t.p.clone()}; } held.to = over(x + held.dx, y + held.dy); const c = cellNear(x + held.dx, y + held.dy); held.over = c === null || !q.open ? c : Math.min(c, laid() - (held.t.cell !== null)); },
    /** She lets go: a tap sends the letter to the first free hollow, or home when it lay in one. */
    up() { if (!held) return null; const {t, drag, over: c} = held; if (drag) return put(t, c); held = null; const i = t.cell === null ? free_() : null; if (t.cell !== null && q.open) return put(t, null); if (t.cell === null && i < 0) { hop(t, null, 0, true); t.vt = 3; return 'full'; } hop(t, i); return 'put'; },
    drop() { if (held) put(held.t, held.t.cell); },
    /** Everything back to where it lay at first. */ again() { let k = 0; for (const t of [...tiles].sort((a, b) => (b.cell ?? -1) - (a.cell ?? -1))) if (!t.fixed && t.cell !== null) hop(t, null, .05 * k++); },
    /** The right letters, one after the other; false when the word is there. */ mend() { const i = [...q.word].findIndex((c, i) => at(i)?.t !== c); if (i < 0) return false; hop(tiles.find(t => !t.fixed && t.cell === null && t.t === q.word[i]), i); return true; },
    /** The letters of one syllable leap. */ tell([from, n]) { const a = kept().findIndex(Boolean); for (let i = 0; i < n; i++) { const t = at(a + from + i); if (t) { t.v = 1.15; t.h = .001; t.vt = i % 2 ? 1 : -1; } } },
    /** The thing itself leaps. */ cheer() { joy.v = 2.1; joy.h = .001; joy.vt = 1.6; },
    stir() { const l = tiles.filter(t => t.cell === null && !t.trip && !t.free), t = l[(time / 2 | 0) % l.length]; if (t) { t.v = .7; t.h = .001; t.vt = 1.2; } },
    step(dt, t) { time = t; thing?.step?.(calm ? 0 : t); for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 90); left -= h; step1(h); } const c = held?.drag ? held.over : null; light.opacity += ((c === null ? 0 : .55) - light.opacity) * Math.min(1, dt * 14); glow.visible = light.opacity > .01; if (c !== null) glow.position.x = (c - (cells.length - 1) / 2) * TILE.step; PL.count.step(dt, t, calm); },
    where: {tile: i => S(tiles[i].p), cell: i => S(cellAt(i)), thing: () => S(V(holder.position.x, holder.position.y + .25, holder.position.z))},
  };
}
