/* Rhymes one hears, at the Blaumeise's birch: things lie in the meadow, and what rhymes belongs together on her swing. A tap on a thing
   says its word (`says`), and it is chosen; a tap on the swing sends it there. Or she draws it. Nothing tells her on the way whether
   it rhymes; the check mark says the words on the swing one after the other. */
import {THREE} from '../../scene/materials.js';
import {createThings, FRIEND} from './things.js';
import {createPlace, V, G, clamp, lerp, io, rng} from './place.js';

export const HOME = {spot: {x: -57.0, z: 56.4}};
const T_HOP = .52, UP = 3.6, SEAT = .60, THICK = .045, DISC = {r: .235, h: .07};
/* Where the swing hangs, how large things are and where they lie: rows of [z, how many at most]. */
const PLAN = {tall: {swing: [0, .74, -.70], k: .66, gap: .80, rows: [.30, 1.62], most: 3}, wide: {swing: [0, .52, -.62], k: .66, gap: .80, rows: [.78], most: 6}};
const GUEST = {mouse: {k: .56, yaw: .1}, fish: {k: .58, yaw: .55}, hedgehog: {k: .60, yaw: .15}};   // friends that are a thing of the round

export function createRhymes({forest, renderer, free, font = 'Andika', heard = () => {}, says = () => {}}) {
  let n_ = false, q = null, items = [], calm = false, time = 0, held = null, chosen = null, gone = 0;
  const PL = createPlace({forest, renderer, free, font, spot: HOME.spot, friend: 'bird',
    seen: n => ({pitch: n ? .42 : .33, near: n ? [[-1.24, 0, 1.86], [1.24, 0, 1.86], [0, 2.0, -1.2]] : [[-2.45, 0, 1.06], [2.45, 0, 1.06], [0, 1.74, -1.0]], far: n ? [[-1.7, 0, 1.95], [1.7, 0, 1.95], [0, 2.9, -1.6]] : [[-3.1, 0, 1.3], [3.1, 0, 1.3], [0, 2.4, -1.4]]}),
    cast: n => n ? {fox: {x: -.86, z: -1.72, yaw: .22}, friend: {x: .92, z: -1.62, yaw: -.24, y: floorAt(.92, -1.62) + .40}, branch: {x: 0, y: 2.34, z: -1.7, k: .62}} : {fox: {x: -1.80, z: -.62, yaw: .52}, friend: {x: 1.78, z: -.62, yaw: -.44, y: floorAt(1.78, -.62) + .34}, branch: {x: 0, y: 2.06, z: -1.5, k: .60}}});
  function floorAt(x, z) { const s = HOME.spot; return forest.world.groundY(s.x + x, s.z + z) - forest.world.groundY(s.x, s.z); }
  const {root, P, W, floor, lies, narrow, at, people} = PL, things = createThings(P, renderer);

  /* ---------- slices of birch: one under every thing, one for every place on the swing, one for the Blaumeise ---------- */
  const face = P.paint(512, 512, (g, S) => { const r = rng(21), m = S / 2; g.fillStyle = '#ecd3a4'; g.fillRect(0, 0, S, S); for (let k = 1; k < 15; k++) { g.strokeStyle = k % 4 ? '#cda56b' : '#b48549'; g.globalAlpha = .35 + .3 * r(); g.lineWidth = 1.5 + 2 * r(); g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, d = k / 15 * m * .96 * (1 + .015 * Math.sin(a * 4 + k * .4)); g[i ? 'lineTo' : 'moveTo'](m + 8 + Math.cos(a) * d, m - 5 + Math.sin(a) * d); } g.stroke(); } g.globalAlpha = 1; }), top = P.std({map: face, roughness: .8}), rind = P.std({roughness: .85, map: P.paint(1024, 64, (g, w, h) => { const r = rng(9); g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { g.fillStyle = r() < .5 ? '#5b4a3c' : '#b9ab93'; g.globalAlpha = .4 + .5 * r(); g.fillRect(r() * w, r() * h, 8 + r() * 34, 2 + r() * 4); } g.globalAlpha = 1; }, {wrap: true})});
  const slice = (r, h) => { const g = new THREE.Group(), n = 72, wob = a => 1 + .018 * Math.sin(a * 3 + 1) + .012 * Math.sin(a * 7), side = new THREE.CylinderGeometry(r, r * 1.03, h, n, 1, true).translate(0, h / 2, 0), cap = new THREE.CircleGeometry(r, n).rotateX(-Math.PI / 2).translate(0, h, 0); for (const o of [side, cap]) { const p = o.attributes.position; for (let i = 0; i < p.count; i++) { const k = wob(Math.atan2(p.getZ(i), p.getX(i))); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } o.computeVertexNormals(); } g.add(new THREE.Mesh(side, rind), new THREE.Mesh(cap, top)); g.children[0].castShadow = true; return g; };
  const halo = (r) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * .985, r * 1.17, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: '#fff2b0', transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false})); m.renderOrder = 2; return m; };
  const discs = Array.from({length: 6}, () => { const g = slice(DISC.r, DISC.h), ring = halo(DISC.r); ring.position.y = DISC.h * .55; g.add(ring); root.add(g); return {g, ring, s: [lies(0, 0, .74, .60), lies(0, 0, .60, .46)]}; });
  const perch = slice(.27, 1), perchShade = [lies(0, 0, 1.0, .8), lies(0, 0, .74, .6)]; root.add(perch);

  /* ---------- the swing ---------- */
  const swing = new THREE.Group(), boards = {}, ride = {way: 'down', t: 9, y: 0, sway: 0, vs: 0, turn: 0, vt: 0}, shade = lies(0, 0, 1, 1); root.add(swing);
  function board(n) {
    const g = new THREE.Group(), w = n * SEAT / 2 + .10, d = .25, r = .05, s = new THREE.Shape(); s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d);
    const b = new THREE.ExtrudeGeometry(s, {depth: THICK, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 3}).rotateX(Math.PI / 2).translate(0, -.008, 0), u = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .6, u.getY(i) * 1.4); const m = new THREE.Mesh(b, P.honey); m.castShadow = true; g.add(m);
    for (const e of [-1, 1]) { const x = e * (w - .045); g.add(P.rope([[x, -.07, 0], [x, 3, 0], [x, 9, 0]], .017)); for (const y of [.012, -.075]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.026, .014, 8, 18).rotateX(Math.PI / 2), P.cord); t.position.set(x, y, 0); g.add(t); } }
    const seats = Array.from({length: n}, (_, i) => { const o = slice(.20, .022), ring = halo(.20); ring.position.y = .012; o.add(ring); o.position.set((i - (n - 1) / 2) * SEAT * .94, 0, .01); g.add(o); return {x: o.position.x, ring}; }); swing.add(g); PL.mark(g); return {g, w, seats};
  }
  let B = null; const plan = () => PLAN[n_ ? 'tall' : 'wide'], seats = () => q.n;
  const seatAt = i => { const s = B.seats[i], a = swing.rotation.z; return V(swing.position.x + s.x * Math.cos(a), swing.position.y + s.x * Math.sin(a) + .024, swing.position.z + .01); };
  function hang() { const [x, y, z] = plan().swing; swing.position.set(x + (calm ? 0 : ride.sway), Math.max(...[-.8, 0, .8].map(d => floor(d, z))) + y + ride.y + PL.lifted, z); swing.rotation.z = calm ? 0 : ride.turn; shade.position.set(x, floor(x, z) + .014, z + .05); shade.scale.set(B.w * 2.3, 1, .8); shade.material.opacity = .6 * (1 - clamp(ride.y / 2)); }

  /* ---------- the things ---------- */
  function homeAt(k, n) { const p = plan(), rows = Math.ceil(n / p.most), first = Math.ceil(n / rows), r = k < first ? 0 : 1, m = r ? n - first : first, i = r ? k - first : k, z = rows > 1 ? p.rows[r] : n_ ? .92 : p.rows[0], gap = n_ ? p.gap : Math.min(p.gap, 4.3 / n), x = (i - (m - 1) / 2) * gap + (rows > 1 && n === 4 ? (r ? -.2 : .2) : 0); return V(x, Math.max(floor(x, z), floor(x - .2, z), floor(x + .2, z)) + DISC.h, z + .03 * Math.sin(k * 2.4)); }
  function make(w, o) {
    const g = new THREE.Group(), id = FRIEND[w]; root.add(g); const it = {w, g, id, seat: null, fixed: false, free: false, trip: null, h: 0, v: 0, tilt: 0, vt: 0, wait: 0, squash: 0, big: o.fixed ? 1 : 0, s: lies(0, 0, .46, .32), p: V(), ...o}; it.s.renderOrder = 1;
    if (id) { const e = GUEST[id]; PL.api.invite(id, e.k); it.yaw = e.yaw; } else { const T = things(w); it.T = T; g.add(T.g); g.scale.setScalar(plan().k); } PL.mark(g); return it;
  }
  function clear() { for (const t of items) { t.g.removeFromParent(); t.s.removeFromParent(); } items = []; held = chosen = null; if (q) PL.api.invite(null); }
  function start(task, now) {
    clear(); PL.api.open(); n_ = narrow(); q = task; gone = 0; for (const k in boards) boards[k].g.visible = false; B = boards[q.n] ||= board(q.n); B.g.visible = true;
    Object.assign(ride, now ? {way: 'down', t: 9, y: 0, sway: 0, vs: 0, turn: 0, vt: 0} : {way: 'down', t: 0, y: UP, sway: 0, vs: 0, turn: 0, vt: 0}); hang();
    q.given.forEach((w, i) => items.push(make(w, {fixed: true, seat: i}))); q.loose.forEach((w, k) => items.push(make(w, {home: homeAt(k, q.loose.length), k, h: now ? 0 : 2.5 + (k * 5 % 4) * .15, wait: .35 + .10 * k})));
    discs.forEach((d, k) => { const on = k < q.loose.length; d.g.visible = on; for (const s of d.s) s.visible = on; if (!on) return; const p = homeAt(k, q.loose.length); d.g.position.set(p.x, p.y - DISC.h, p.z); d.g.rotation.y = k * 1.3; d.s[0].position.set(p.x + .03, floor(p.x, p.z) + .014, p.z + .03); d.s[1].position.set(p.x + .01, floor(p.x, p.z) + .016, p.z + .01); });
    { const f = PL.api.people.friend, x = f.x - at.x, z = f.z - at.z, y = f.y - at.y, l = floor(x, z); perch.position.set(x, l - .03, z); perch.scale.set(1, y - l + .03, 1); perchShade[0].position.set(x + .05, l + .014, z + .04); perchShade[1].position.set(x + .02, l + .016, z + .02); }
    for (const t of items) t.p.copy(target(t)); PL.mark(root); step1(0);
  }
  const target = t => t.seat === null ? t.home : seatAt(t.seat), on = i => items.find(t => t.seat === i), order = () => Array.from({length: seats()}, (_, i) => on(i)).filter(Boolean), empty = () => Array.from({length: seats()}, (_, i) => i).find(i => !on(i));
  function hop(t, seat, wait = 0, dropped = false) { const a = t.p.clone(); a.y += t.h; t.h = t.v = 0; t.seat = seat; t.free = false; const b = target(t); t.trip = {a, t: -wait, long: dropped ? clamp(a.distanceTo(b) * .55, .09, .30) : T_HOP, dropped}; if (chosen === t) chosen = null; }
  const leap = (t, v = 1.7) => { if (!t.trip && !t.free) { t.v = v; t.h = Math.max(t.h, .001); t.vt = items.indexOf(t) % 2 ? 1.5 : -1.5; } };
  function step1(dt) {
    ride.t += dt; if (ride.way === 'down') { const u = clamp(ride.t / 1.0); ride.y = UP * (1 - u) ** 2.6; if (u === 1 && !ride.sat) { ride.sat = true; ride.vs += .12; } } else { const u = clamp(ride.t / .75); ride.y = UP * u * u; } if (ride.way !== 'down' || ride.t < 1) ride.sat = false;
    ride.vs += (-ride.sway * 13 - ride.vs * 1.1) * dt; ride.sway += ride.vs * dt; ride.vt += (-ride.turn * 60 - ride.vt * 4) * dt; ride.turn += ride.vt * dt; hang();
    for (const t of items) {
      const T = t.trip; let spin = 0;
      if (T) { T.t += calm ? 9 : dt; const b = target(t); if (T.t >= 0) { const u = clamp(T.t / T.long); if (T.dropped) t.p.lerpVectors(T.a, b, io(u)); else { const s = u * T.long, v0 = (b.y - T.a.y + G * T.long * T.long / 2) / T.long; t.p.lerpVectors(T.a, b, u); t.p.y = T.a.y + v0 * s - G * s * s / 2 + .12 * Math.sin(Math.PI * u); spin = Math.sin(Math.PI * u) * .16 * (b.x > T.a.x ? -1 : 1); } if (u === 1) { t.trip = null; if (!calm) { t.vt = t.p.x > 0 ? 1.4 : -1.4; t.squash = 1; if (t.seat !== null) { ride.vt += -t.p.x * .55; ride.vs += .05; heard('seat'); } else heard('disc'); } } } }
      else if (t.free) { t.p.lerp(held?.t === t && held.to ? held.to : t.p, 1 - Math.exp(-dt * 26)); }
      else { t.p.copy(target(t)); if (t.wait > 0 && t.h > 0) t.wait -= dt; else if (t.h > 0 || t.v) { t.v -= G * dt; t.h += t.v * dt; if (t.h <= 0) { if (t.v < -1.2 && !calm) { heard(t.seat === null ? 'disc' : 'seat'); t.squash = clamp(-t.v / 4); } t.h = 0; t.v = t.v < -2 ? -t.v * .18 : 0; } } }
      if (gone && t.seat === null) { t.h = 5 * io(clamp(gone / .6)); }
      t.big += ((t.seat !== null ? 1 : 0) - t.big) * (calm ? 1 : Math.min(1, dt * 7)); t.squash *= Math.exp(-dt * 9); t.vt += (-t.tilt * 150 - t.vt * 10) * dt; t.tilt += t.vt * dt;
      const y = t.p.y + t.h, near_ = held?.t === t && held.drag ? .16 : 0, rz = spin + t.tilt * .22 + (t.seat !== null && !t.trip ? swing.rotation.z : 0), k = plan().k * (1 + .14 * t.big); t.g.position.set(t.p.x, y, t.p.z + near_); t.g.rotation.z = rz; if (!t.id) t.g.scale.set(k * (1 + .05 * t.squash), k * (1 - .09 * t.squash), k * (1 + .05 * t.squash)); else Object.assign(people.guest, {x: at.x + t.p.x, y: at.y + y, z: at.z + t.p.z + near_, yaw: t.yaw, state: {rest: 'happy', lookAt: {yaw: 0, pitch: .1}}});
      const base = t.seat !== null && !t.trip ? seatAt(t.seat).y : Math.hypot(t.p.x - t.home?.x, t.p.z - t.home?.z) < .2 ? t.home.y : floor(t.p.x, t.p.z) + .012, high = Math.max(0, y - base); t.s.position.set(t.p.x + .015, base + .004, t.p.z + .02); t.s.rotation.z = t.seat !== null && !t.trip ? swing.rotation.z : 0; t.s.material.opacity = .85 * (1 - clamp(high * 1.1) * .85);
    }
    if (gone) gone += dt;
    const glow = (r, k) => { const m = r.material; m.opacity += (k - m.opacity) * Math.min(1, dt * 12); r.visible = m.opacity > .01; }, wants = chosen || held?.drag && held.t; discs.forEach((d, k) => glow(d.ring, chosen && chosen.seat === null && chosen.k === k ? .95 : 0)); B?.seats.forEach((s, i) => glow(s.ring, held?.drag ? held.over === i ? 1 : 0 : wants && chosen.seat === null && !on(i) ? .45 + .3 * Math.sin(time * 4) : chosen && chosen.seat === i ? .9 : 0));
  }

  /* ---------- the finger ---------- */
  const S = p => PL.api.toScreen(p.x, p.y, p.z), unit = p => S(V(p.x + .5, p.y, p.z)).x - S(V(p.x - .5, p.y, p.z)).x, MID = .26, mid = t => V(t.p.x, t.p.y + t.h + MID, t.p.z);
  /** The point under her finger, on a plane that rises from the front of the meadow to the swing. */
  function over(x, y) { const z0 = n_ ? 1.3 : .9, z1 = plan().swing[2] + .16, y0 = .1, y1 = plan().swing[1] + .1, a = S(V(0, y0, z0)), c = S(V(0, y1, z1)), j = clamp((y - a.y) / (c.y - a.y), -.35, 1.5), m = V(0, lerp(y0, y1, j), lerp(z0, z1, j)); return V((x - S(m).x) / unit(m), m.y, m.z); }
  function hit(x, y) { let best = null, d0 = 1; for (const t of items) { if (t.trip || t.h > .5) continue; const c = S(mid(t)), k = unit(t.p), d = Math.max(Math.abs(c.x - x) / Math.max(.33 * k, 26), Math.abs(c.y - y) / Math.max(.40 * k, 30)); if (d < d0) { d0 = d; best = t; } } return best; }
  /** The place on the swing next to a point: while drawing the whole swing catches, also a little beside it. */
  function seatNear(x, y, wide) { const c = S(V(swing.position.x, swing.position.y + MID, swing.position.z)), k = unit(swing.position); if (Math.abs(x - c.x) > (B.w + (wide ? .28 : .1)) * k || y > c.y + (wide ? .62 : .48) * k || y < c.y - (wide ? .85 : .7) * k) return null; let best = null, d0 = 1e9; B.seats.forEach((_, i) => { if (on(i)?.fixed) return; const d = Math.abs(S(seatAt(i)).x - x) + (on(i) && on(i) !== held?.t ? .25 * k : 0); if (d < d0) { d0 = d; best = i; } }); return best; }
  function put(t, i) { const old = t.seat, o = i === null ? null : on(i); held = null; if (o && o !== t) hop(o, old); hop(t, i, 0, true); }
  const settled = () => !held && ride.way === 'down' && ride.t >= 1 && items.every(t => !t.trip && !t.free && t.h === 0 && !t.v);
  return {
    ...PL.api, start(t, now) { start(t, now || calm); PL.api.fit(); }, get zoom() { return PL.api.zoom; }, set calm(v) { calm = v; }, get resting() { return settled(); }, get items() { return items; }, get held() { return held; }, get chosen() { return chosen; }, get notes() { return []; },
    get moved() { return items.some(t => !t.fixed && t.seat !== null); }, get ready() { return order().length === seats(); }, get kept() { return order().map(t => t.w); }, get right() { const l = order().map(t => t.w); return l.length === q.rhyme.length && q.rhyme.every(w => l.includes(w)); }, get order() { return order(); }, get loose() { return items.filter(t => !t.fixed && t.seat === null); },
    fit() { if (n_ !== narrow() && q) { const l = items.map(t => t.seat); start(q, true); items.forEach((t, i) => { t.seat = l[i]; t.p.copy(target(t)); }); step1(0); } PL.api.fit(); },
    /** The finger comes down: 'take' on a thing, 'swing' beside one on the swing, 'bird' on the Blaumeise. */
    down(x, y) {
      const t = hit(x, y); if (t) { held = {t, x0: x, y0: y, drag: false, over: null}; return 'take'; }
      if (chosen && seatNear(x, y, true) !== null) { held = {swing: seatNear(x, y, true)}; return 'swing'; }
      const f = people.friend, c = S(V(f.x - at.x, f.y - at.y + .3, f.z - at.z)), k = unit(V(f.x - at.x, 0, f.z - at.z)); if (Math.hypot(x - c.x, (y - c.y) * .7) < Math.max(.42 * k, 30)) return 'bird'; return null;
    },
    move(x, y) { if (!held?.t || held.t.fixed) return; if (!held.drag) { if (Math.hypot(x - held.x0, y - held.y0) < 10) return; held.drag = true; const t = held.t, c = S(t.p); held.dx = c.x - held.x0; held.dy = c.y - held.y0; t.p.y += t.h; t.h = t.v = 0; t.free = true; if (chosen && chosen !== t) chosen = null; says(t.w); } held.to = over(x + held.dx, y + held.dy); held.over = seatNear(x, y, true); },
    /** She lets go. A tap says the word and chooses the thing; on the swing the chosen one follows. */
    up() { if (!held) return null; const h = held; if ('swing' in h) { held = null; const t = chosen; if (!t || t.seat !== null) { if (t) { hop(t, null); } return 'back'; } const i = empty() ?? h.swing, o = on(i); if (o) hop(o, null); hop(t, i); return 'put'; }
      const t = h.t; if (h.drag) { put(t, h.over); return 'put'; } held = null; leap(t); says(t.w); if (!t.fixed) chosen = t; return 'said'; },
    drop() { if (held?.t && held.drag) put(held.t, held.t.seat); held = null; },
    /** A thing leaps while its word is said. */ leap(w) { const t = items.find(t => t.w === w); if (t) leap(t); },
    /** Everything that was laid goes back. */ again() { chosen = null; order().filter(t => !t.fixed).forEach((t, k) => hop(t, null, .07 * k)); },
    /** The right ones, one after the other; false when they are there. */ mend() { chosen = null; const w = q.rhyme.find(w => items.find(t => t.w === w).seat === null); if (!w) return false; hop(items.find(t => t.w === w), empty()); return true; },
    /** All that rhymes swings together. */ cheer() { chosen = null; ride.vs += .95; ride.vt += .5; }, /** The swing carries off what rhymes, the rest leaves too. */ away() { chosen = null; if (ride.way === 'down') { ride.way = 'up'; ride.t = 0; gone = .001; heard('swing'); } }, get up_() { return ride.way === 'up' && ride.t > .75; }, unchoose() { chosen = null; },
    stir() { const l = items.filter(t => !t.fixed && t.seat === null), t = l[(time / 2 | 0) % l.length]; if (t) leap(t, 1.0); },
    step(dt, t) { time = t; for (const i of items) i.T?.step?.(calm ? 0 : t); for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 90); left -= h; step1(h); } PL.count.step(dt, t, calm); },
    where: {item: i => S(mid(items[i])), seat: i => { const p = seatAt(i); p.y += MID; return S(p); }, bird: () => { const f = people.friend; return S(V(f.x - at.x, f.y - at.y + .3, f.z - at.z)); }},
  };
}
