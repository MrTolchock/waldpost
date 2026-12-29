/* The Waage at the pond of the Frosch. It hangs between two posts in the swamp's water, in front of the Steg. Either little frogs sit on
   it, in rows of five, two rows to a side: then they leap on or off until both sides are equally heavy (missing ones, and how many more).
   Or number cards hang there: then she lays the missing card. The heavier side always sinks.
   The parts, the still forest behind and the tree slices are those of scene.js; stage.js plays it, js/screens/board.js holds text and answers. */
import {THREE} from '../../scene/materials.js';
import {createPlate, createParts, createBark, createCount} from './scene.js';
import {froglet} from '../thanks/tadpoles.js';
const FG = 7, FOV = 30, TAU = Math.PI * 2, G = 9.4, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, io = u => u * u * (3 - 2 * u);
const PLACE = {x: -24.5, z: 86.3, a: .227}, LOOK = [{strength: 26, least: 1.1, most: 13}, {strength: 40, least: 2.2, most: 16, twice: true}];

/* ---------- the measures, in metres; y = 0 is the water, +z runs towards her ---------- */
const STEP = .238, WIDE = 5 * STEP + .05, SHELF = [-.36, -.665], DEEP = .15, THICK = .034, FROG = 1.54, MOST = 24, DOWN = -2.3;
const seat = k => k > 9 ? {x: (k % 5 - 1.5) * STEP, y: SHELF[1], z: .105} : ({x: (k % 5 - 2) * STEP, y: SHELF[Math.floor(k / 5)], z: .015});

export function createScales({forest, renderer, font = 'Andika', free, heard = () => {}}) {
  const scene = forest.scene, W = createBark(forest.look), P = createParts({W, font}), cord = P.rope([[0, 0, 0], [0, 1, 0]]).material, plate = createPlate({renderer, scene}), root = new THREE.Group(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const cam = new THREE.PerspectiveCamera(FOV, 1, .15, 400), sight = cam.clone(), at = {...PLACE, y: forest.world.terrain.swamp.level}; root.position.set(at.x, at.y, at.z); root.rotation.y = at.a; root.updateMatrixWorld(); root.name = 'the scales'; scene.add(root);
  for (const l of [...scene.children]) if (l.isLight) l.layers.enable(FG); scene.traverse(o => { if (o.isLight) o.layers.enable(FG); });
  const front = new THREE.DirectionalLight('#ffecc4', 1.15); front.layers.set(FG); root.add(front, front.target); front.position.set(-2.2, 4.5, 6);
  const mark = o => o.traverse(m => { m.layers.enable(FG); }), foxGroup = scene.getObjectByName('fox'), hostGroup = forest.friendRig('frog').group, people = {fox: {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}, frog: {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}};
  const out = (x, z) => ({x: at.x + Math.cos(at.a) * x + Math.sin(at.a) * z, z: at.z - Math.sin(at.a) * x + Math.cos(at.a) * z}), flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

  /* ---------- the water: it hides what is below it, carries shades, rings and drops ---------- */
  const level = new THREE.Mesh(new THREE.PlaneGeometry(30, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({colorWrite: false})); level.renderOrder = -10; level.name = 'water line'; root.add(level);
  const round = (stops, size = 128) => P.paint(size, size, g => { const q = g.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2); for (const [u, c] of stops) q.addColorStop(u, c); g.fillStyle = q; g.fillRect(0, 0, size, size); });
  const dark = round([[0, 'rgba(18,30,14,.80)'], [.5, 'rgba(18,30,14,.42)'], [1, 'rgba(18,30,14,0)']]), circle = round([[0, 'rgba(236,246,222,0)'], [.70, 'rgba(236,246,222,0)'], [.84, 'rgba(236,246,222,.85)'], [.92, 'rgba(236,246,222,.25)'], [1, 'rgba(236,246,222,0)']]);
  const lying = (map, order) => { const m = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({map, transparent: true, depthWrite: false, fog: false, toneMapped: false})); m.renderOrder = order; m.position.y = .004; root.add(m); return m; };
  const shades = Array.from({length: 6}, () => lying(dark, -5)), rings = Array.from({length: 12}, () => ({m: lying(circle, -4), t: 9, big: 1})); let nextRing = 0;
  const ring = (x, z, big = 1) => { const r = rings[nextRing++ % rings.length]; r.t = 0; r.big = big; r.m.position.set(x, .006, z); };
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 8, 6), new THREE.MeshBasicMaterial({color: '#dfeccd', fog: false, toneMapped: false}), 60), wet = Array.from({length: 60}, () => ({t: 9})), O = new THREE.Object3D(); drops.frustumCulled = false; root.add(drops); let nextDrop = 0;
  function splash(x, z, k = 1) { ring(x, z, k); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + nextDrop, d = wet[nextDrop++ % wet.length]; Object.assign(d, {t: 0, x, z, vx: Math.cos(a) * (.25 + .12 * (i % 3)) * k, vz: Math.sin(a) * .28 * k, vy: (1.0 + .35 * ((i * 5) % 4) / 3) * k}); } }
  function stepWater(dt) {
    for (const r of rings) { r.t += dt; const u = clamp(r.t / 1.5); r.m.visible = u < 1; r.m.scale.setScalar((.16 + .95 * Math.sqrt(u)) * r.big); r.m.material.opacity = .75 * (1 - u) ** 1.4; }
    wet.forEach((d, i) => { d.t += dt; const y = d.t < 2 ? .01 + d.vy * d.t - G * d.t * d.t / 2 : -1; O.position.set(y > 0 ? d.x + d.vx * d.t : 0, y > 0 ? y : -1, y > 0 ? d.z + d.vz * d.t : 0); O.scale.setScalar(y > 0 ? 1 : .001); O.updateMatrix(); drops.setMatrixAt(i, O.matrix); }); drops.instanceMatrix.needsUpdate = true;
  }

  /* ---------- two posts, the beam between them, a leaf of the water lily for the Frosch ---------- */
  const POST = 1.58, gallows = new THREE.Group(), high = []; root.add(gallows);
  for (const s of [-1, 1]) { const c = W.craft(); W.stick(c, [[s * POST, -.7, -.02], [s * (POST + .012), .9, 0], [s * (POST - .006), 2, .012], [s * POST, 3.25, 0]], .075, .062, {seed: 14 + s, colour: '#7b5b41', moss: (x, y) => clamp((.55 - y) * 2.2) * .8}); const m = W.mesh(c, 'post'); gallows.add(m); high.push(m); }
  const bar = new THREE.Group(); { const c = W.craft(); W.stick(c, [[-POST - .24, .015, .02], [-.6, -.012, .015], [.5, .014, .01], [POST + .24, -.01, .02]], .058, .05, {seed: 6, colour: '#7b5b41', moss: (x, y) => clamp(y * 9) * .5}); bar.add(W.mesh(c, 'beam')); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.098, .015, 8, 22).rotateX(Math.PI / 2), cord); t.position.set(s * POST, -.045 + k * .03, .005); t.rotation.z = (k % 2 ? 1 : -1) * .34; bar.add(t); } for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.066, .014, 8, 20).rotateY(Math.PI / 2), cord); t.position.set((k - 1) * .028, 0, .012); bar.add(t); } } gallows.add(bar);
  const count = createCount(P); count.garland.traverse(o => { if (o.geometry?.type === 'TubeGeometry' && o.parent === count.garland) o.scale.x = POST / 1.2; }); count.place(i => -.62 + .31 * i, 1.12); gallows.add(count.garland);
  const pad = (() => { const s = new THREE.Shape(), R = .60; s.moveTo(0, 0); for (let i = 0; i <= 60; i++) { const a = -Math.PI / 2 + .13 + (TAU - .26) * i / 60, r = R * (1 + .02 * Math.sin(a * 7)); s.lineTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: .012, bevelEnabled: true, bevelSize: .012, bevelThickness: .006, bevelSegments: 2}).rotateX(-Math.PI / 2), m = P.std({roughness: .55, map: P.paint(512, 512, (c, w) => { c.fillStyle = '#6f9c3a'; c.fillRect(0, 0, w, w); const h = c.createRadialGradient(w / 2, w / 2, 8, w / 2, w / 2, w / 2); h.addColorStop(0, '#a9c85f'); h.addColorStop(.35, '#7fae45'); h.addColorStop(1, '#5a8a30'); c.fillStyle = h; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(205,226,140,.75)'; c.lineWidth = 5; for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + TAU * (i + .5) / 13; c.beginPath(); c.moveTo(w / 2, w / 2); c.quadraticCurveTo(w / 2 + Math.cos(a) * 120, w / 2 + Math.sin(a) * 120, w / 2 + Math.cos(a + .06) * 236, w / 2 + Math.sin(a + .06) * 236); c.stroke(); } })}); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / R / 2, .5 - p.getZ(i) / R / 2); const o = new THREE.Mesh(g, m); o.name = 'lily leaf'; root.add(o); return o; })();

  /* ---------- the balance and what hangs on it: two shelves for frogs, or number cards ---------- */
  const b = P.balance(), swing = new THREE.Group(), S = 1.12, holders = b.pans.map(p => { const h = new THREE.Group(); p.add(h); return h; }); swing.add(b.g); root.add(swing);
  { const fork = P.limb([[-.075, .05, 0], [-.085, .13, 0], [-.06, .205, 0], [0, .235, 0], [.06, .205, 0], [.085, .13, 0], [.075, .05, 0]], .013, P.brass, {seg: 40, sides: 12}), eye = P.ring(.03, .008); eye.position.y = .265; b.g.add(fork, eye); }
  const tow = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, 1, 10).translate(0, .5, 0), cord); root.add(tow);
  const shelf = (() => { const s = new THREE.Shape(), w = WIDE / 2, d = DEEP, r = .05; s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d); const g = new THREE.ExtrudeGeometry(s, {depth: THICK, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2}).rotateX(Math.PI / 2).translate(0, -.006, 0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .7, u.getY(i) * 1.6); return g; })();
  // a pale round on the front edge for every place, so that the fives are seen and the free ones can be counted
  const spotShape = new THREE.CircleGeometry(.0135, 20), spotStuff = new THREE.MeshBasicMaterial({color: '#f6e3b4', fog: false, toneMapped: false});
  const racks = holders.map(() => { const g = new THREE.Group(), w = WIDE / 2 - .035; for (const y of SHELF) { const m = new THREE.Mesh(shelf, P.honey); m.position.y = y; g.add(m); for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(spotShape, spotStuff); c.position.set((k - 2) * STEP, y - .023, DEEP + .008); g.add(c); } }
    for (const s of [-1, 1]) { g.add(P.rope([[0, -.005, 0], [s * w * .5, SHELF[0] * .46, 0], [s * w, SHELF[0] + .012, 0]], .0085), P.rope([[s * w, SHELF[0] - .03, 0], [s * w, (SHELF[0] + SHELF[1]) / 2, 0], [s * w, SHELF[1] + .01, 0]], .0085)); for (const y of SHELF) { const t = new THREE.Mesh(new THREE.TorusGeometry(.016, .0085, 8, 16).rotateX(Math.PI / 2), cord); t.position.set(s * w, y + .008, 0); g.add(t); const q = t.clone(); q.position.y = y - .052; g.add(q); } } return g; });
  const forget = group => group.traverse(o => { if (o.geometry?.type === 'TubeGeometry') o.geometry.dispose(); }), spread = (k, n) => V((k - (n - 1) / 2) * P.CARD.w * S * 1.06, b.pans[0].userData.floor - P.CARD.h * S / 2, 0);

  let W_ = 0, H_ = 0, view = null, zoom = 0, stale = [true, true], on = false, lift = 0, own = 0, K = 1, calm = false, task = null, kind = '', time = 0, TOP = 2, next = null, way = null, settled = 0, moving = false, told = null;
  let tip = 0, vt = 0, to = 0; const sway = [0, 0], vs = [0, 0], mine = {v: null, m: null}, total = l => l.reduce((a, x) => a + x, 0), landed = [0, 0], want = [0, 0];
  /** How much heavier the right side is. */
  const diff = () => kind === 'frogs' ? want[1] - want[0] : total(task.right) + (mine.v || 0) - total(task.left), now = () => kind === 'frogs' ? landed[1] - landed[0] : diff();
  const lean = () => { const d = now(); to = d ? -Math.sign(d) * Math.min(.16, (kind === 'frogs' ? .07 : .05) + Math.abs(d) * .02) : 0; };
  function fill() {
    holders.forEach((h, i) => { for (const c of [...h.children]) if (c !== racks[i]) forget(c); h.clear(); if (kind === 'frogs') { h.add(racks[i]); return; } const F = b.pans[i].userData.floor, l = (i ? task.right : task.left).map(v => P.card(v)); if (i) { const c = mine.v === null ? P.card('?', 'open') : P.card(mine.v); mine.m = c; l.push(c); } l.forEach((c, k) => { c.position.copy(spread(k, l.length)); c.scale.setScalar(S); h.add(c); });
      const n = l.length, w = n * P.CARD.w * S * 1.06 - .2, end = w / 2 * (n > 1 ? .9 : .55), y = F + (n > 1 ? .075 : -.012); if (n > 1) h.add(P.limb([[-w / 2 - .02, F + .07, -.01], [w / 2 + .02, F + .07, -.01]], .012, P.honey, {seg: 6, sides: 12})); for (const s of [-1, 1]) h.add(P.rope([[0, -.02, 0], [s * end, y, -.012]], .007)); if (n > 1) l.forEach(c => { for (const s of [-.1, .1]) h.add(P.rope([[c.position.x + s, F + .065, -.01], [c.position.x + s, F - .012, -.012]], .006)); }); }); mark(swing);
  }

  /* ---------- the little frogs ---------- */
  const skin = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide, fog: false}), first = froglet(THREE, true), herd = Array.from({length: MOST}, (_, i) => {
    const g = i ? first.g.clone(true) : first.g, [, eyes, throat, sit, leap] = g.children; g.traverse(o => { if (o.isMesh) { o.material = skin; o.castShadow = false; } }); g.scale.setScalar(FROG); g.visible = false; root.add(g);
    return {g, eyes, throat, sit, leap, side: 0, k: 0, where: 'pond', trip: null, squash: 0, vq: 0, i, p: V(), yaw: .22 * Math.sin(i * 2.7)};
  });
  const seatAt = (side, k, v = V()) => { const s = seat(k); return v.set(s.x, s.y, s.z).applyMatrix4(holders[side].matrixWorld).applyMatrix4(back); }, back = new THREE.Matrix4();
  /** Where in the water a frog comes up, or goes down again. */
  const water = f => ({x: clamp((f.side ? .74 : -.74) + (f.k % 5 - 2) * .28 + .05 * Math.sin(f.k * 3), -1.36, 1.36) * K, z: .78 + .20 * (f.k % 2) + .14 * Math.floor(f.k / 5)});
  const stretch = (f, k) => { f.sit.visible = k < .02; f.leap.visible = !f.sit.visible; const s = .34 + .66 * k; f.leap.scale.set(1 + .5 * (1 - k), 1, s); f.leap.position.z = -.036 * (1 - s); };
  /** The frogs that are not where they should be leap there, one after the other. Returns when the last one has landed. */
  function gather(wait = 0) {
    let t = wait, end = 0; const send = (f, dir) => { f.trip = {t: -t, dir}; t += .13; end = Math.max(end, t + 1); };
    for (const side of [0, 1]) for (let k = 12; k >= 0; k--) { const f = herd.find(f => f.side === side && f.k === k && f.where !== 'pond' && f.trip?.dir !== 'off'); if (f && k >= want[side]) { if (f.trip) f.trip = null; send(f, 'off'); } }
    const later = t; for (const side of [0, 1]) { t = later + side * .06; for (let k = 0; k < want[side]; k++) { if (herd.some(f => f.side === side && f.k === k && f.where !== 'pond' && f.trip?.dir !== 'off')) continue; const f = herd.find(f => f.where === 'pond' && !f.trip); if (!f) continue; Object.assign(f, {side, k, where: 'coming'}); send(f, 'on'); } }
    return end;
  }
  /** All frogs at once where they belong: work she comes back to, or no movement wanted. */
  function put() { for (const f of herd) Object.assign(f, {where: 'pond', trip: null, squash: 0, vq: 0}); let n = 0; for (const side of [0, 1]) { for (let k = 0; k < want[side]; k++) Object.assign(herd[n++], {side, k, where: 'seat'}); landed[side] = want[side]; } lean(); tip = to; vt = 0; }
  const A = V(), B_ = V();
  function stepFrogs(dt, t) {
    root.updateMatrixWorld(true); back.copy(root.matrixWorld).invert();
    for (const f of herd) {
      const T = f.trip; f.vq += (-f.squash * 420 - f.vq * 22) * dt; f.squash += f.vq * dt; let y = 0, tilt = 0, k = 0; f.g.visible = f.where !== 'pond';
      if (T) {
        T.t += dt; if (T.t < 0) { if (T.dir === 'on') { f.g.visible = false; continue; } f.squash = lerp(f.squash, .28, clamp((T.t + .16) / .16)); } else {
          const w = water(f), seatNow = seatAt(f.side, f.k, A); if (!T.from) { T.from = T.dir === 'on' ? V(w.x, -.16, w.z) : seatNow.clone(); T.end = T.dir === 'on' ? seatNow.clone() : V(w.x, -.16, w.z + .1); const over = Math.max(T.from.y, T.end.y) + (T.dir === 'on' ? (f.k > 4 ? .10 : .17) : .10) * K; T.v = Math.sqrt(2 * G * (over - T.from.y)); T.long = T.v / G + Math.sqrt(2 * (over - T.end.y) / G); if (T.dir === 'on') { splash(w.x, w.z, .8); heard('up'); } else { landed[f.side]--; vt += (f.side ? 1 : -1) * -.05; lean(); heard('off'); f.where = 'leaving'; } }
          const u = clamp(T.t / T.long), s = u * T.long; B_.copy(T.dir === 'on' ? seatNow : T.end); f.p.lerpVectors(T.from, B_, u); f.p.y = T.from.y + T.v * s - G * s * s / 2 + (T.dir === 'on' ? (seatNow.y - T.end.y) * u : 0);
          const vy = T.v - G * s, vz = Math.hypot((B_.z - T.from.z) / T.long, (B_.x - T.from.x) / T.long); k = clamp(Math.min(s / .08, (T.long - s) / .3 - (T.dir === 'on' ? .45 : 0))); tilt = -clamp(Math.atan2(vy, 1.6 + vz), -.9, 1.0) * k; f.g.visible = f.p.y > -.2;
          if (T.dir === 'off' && !T.wet && vy < 0 && f.p.y < 0) { T.wet = true; splash(f.p.x, f.p.z, 1); heard('in'); }
          if (u === 1) { f.trip = null; if (T.dir === 'on') { f.where = 'seat'; f.vq += 5.2; landed[f.side]++; vt += (f.side ? -1 : 1) * .10; lean(); heard('land'); } else { f.where = 'pond'; f.g.visible = false; } }
        }
      }
      if (f.where === 'pond') continue; if (f.where === 'seat') seatAt(f.side, f.k, f.p);
      const live = calm ? 0 : 1, c = t * .55 + f.i * 1.83, puff = Math.max(0, Math.sin(c * TAU * .31)) ** 8 * (.5 + .5 * Math.sin(t * 17 + f.i)), breath = .012 * Math.sin(t * 2.3 + f.i), on_ = !!(f.trip && f.trip.t >= 0), q = clamp(f.squash, -.25, .3) + breath * live;
      f.g.position.copy(f.p); f.g.rotation.set(tilt, on_ ? (f.trip.dir === 'on' ? Math.PI * (1 - io(clamp((f.trip.t / f.trip.long - .55) / .45))) : 0) + f.yaw : f.yaw, 0); f.g.scale.set(FROG * K * (1 + q * .4), FROG * K * (1 - q), FROG * K * (1 + q * .3)); stretch(f, k); const h = .9 * puff * live; f.throat.scale.set(.02 + .012 * h, .012 + .014 * h, .014 + .014 * h); f.eyes.scale.y = live && (t * .37 + f.i * .619) % 1 > .965 ? .1 : 1;
    }
  }

  /* ---------- the order of things ---------- */
  function build(q) {
    task = q; mine.v = null; const was = kind; kind = q.kind; if (kind === 'frogs') { want[0] = q.left; want[1] = q.right; } else want[0] = want[1] = 0; if (kind !== was || kind !== 'frogs') fill(); lean(); if (was !== kind) tip = to = kind === 'frogs' ? 0 : to;
  }
  /** Lays out an Aufgabe. `shown`: the last one is still there and makes way; `wait`: nobody sits there before begin() is called. */
  function start(q, {shown = false, wait = false} = {}) {
    if (!on) { forest.timeOfDay(.5, true); stale = [true, true]; } on = true; next = way = null; own = 0; settled = 0; told = null; forest.stage = stage; moving = false;
    if (shown && !calm && kind && kind !== q.kind) { next = q; const long = kind === 'frogs' ? (want[0] = want[1] = 0, gather(), .15 * herd.filter(f => f.trip).length + .25) : 0; way = {t: -long, down: true}; moving = true; } else if (shown && !calm) { build(q); if (kind === 'frogs') { gather(.1); moving = true; } }
    else { build(q); if (wait && !calm && kind === 'frogs') { const w = [...want]; want[0] = want[1] = 0; put(); [want[0], want[1]] = w; tip = to = 0; } else put(); }
    cast(); frame();
  }
  /** After the opening: the frogs leap on. */
  function begin() { if (kind === 'frogs') { gather(); moving = true; } }
  /** `n` frogs come to the lighter side, or go from the heavier one; `then` when the scale has come to rest. */
  function hop(n, then) { const L = task.left, R = task.right, heavy = L < R ? 1 : 0; want[0] = L; want[1] = R; want[heavy] = Math.max(0, want[heavy] - n); told = then; settled = 0; if (calm) put(); else gather(.05); moving = true; }
  function stepWay(dt) {
    if (way) { way.t += dt; const u = clamp(way.t / (way.down ? .75 : 1.0)); own = DOWN * (way.down ? u * u : (1 - u) ** 2.4); if (u === 1) { if (way.down) { const q = next; next = null; build(q); for (const f of herd) if (f.where !== 'pond') Object.assign(f, {where: 'pond', trip: null}); landed[0] = landed[1] = 0; lean(); tip = to; vt = 0; way = {t: 0, down: false}; heard('pull'); } else { way = null; own = 0; if (kind === 'frogs') gather(); } } settled = 0; return; }
    if (!moving) return; if (herd.some(f => f.trip)) { settled = 0; return; } settled += dt; if (settled > .22 && Math.abs(tip - to) < .02 && Math.abs(vt) < .16 || settled > 1.2 || calm) { moving = false; const then = told; told = null; then?.(); }
  }
  const thing = {mine, slot: () => mine.m, get level() { return now() === 0; }, get diff() { return diff(); }, get tip() { return tip; }, get still() { return Math.abs(vt) < .003 && Math.abs(tip - to) < .002; }, nudge(v) { vt += v; },
    put(v) { mine.v = v; fill(); lean(); vt += (v ? -1 : 1) * .25; }, yes() { if (kind === 'frogs') { for (const f of herd) if (f.where === 'seat' && !calm) f.vq -= 5 + 2 * Math.sin(f.i * 2.1); } else holders.forEach(h => h.children.forEach(c => c.userData.set?.('yes'))); }};
  function stepScale(dt) {
    if (calm) { tip = to; vt = 0; } vt += ((to - tip) * 17 - vt * 2.5) * dt; tip += vt * dt; b.beam.rotation.z = tip; b.pans.forEach((p, i) => { vs[i] += (-sway[i] * 26 - vs[i] * 1.7 + vt * (i ? 3 : 2.6)) * dt; sway[i] += vs[i] * dt; const m = kind === 'frogs' ? .035 : .09; p.rotation.z = -tip + clamp(sway[i], -m, m); });
    const was = swing.position.y; swing.position.y = TOP - .30 * K + lift + own; const y = swing.position.y + .285 * K; tow.position.set(0, y, .012); tow.scale.y = Math.max(.001, TOP - y); const low = swing.position.y + (-.065 + (kind === 'frogs' ? SHELF[1] : -.7)) * K, old = low + was - swing.position.y; for (const h of kind === 'frogs' ? [0, -SHELF[1] + SHELF[0], -SHELF[1]] : [0, .38]) if ((low + h * K) * (old + h * K) < 0) { for (const s of [-1, 1]) { ring(s * b.ARM * K, .05, 1.7 * K); } heard('dip'); }
  }

  /* ---------- the picture ---------- */
  const small = () => H_ < 480 && W_ > H_, tall = () => W_ / H_ < 1;
  function frame() {
    const n = tall(), pitch = .13, T = V(at.x, at.y + TOP * .55, at.z), turn = p => p.applyAxisAngle(V(0, 1, 0), at.a), dir = turn(V(0, Math.sin(pitch), Math.cos(pitch))); let d = 12;
    const w = n ? 1.40 : small() ? 1.7 : 2.70, low = n ? -.34 : small() ? TOP - 1.33 : -.12, near = [[-w, TOP + .50, 0], [w, TOP + .50, 0], [-w, low, 0], [w, low, 0]], W2 = n ? 1.78 : 2.9, far = [[-W2, TOP + .95, 0], [W2, TOP + .95, 0], [-W2, -.55, 0], [W2, -.55, 0]], room = free(), m = n ? 4 : 14, all = {x: m, y: m, w: W_ - 2 * m, h: H_ - 2 * m};
    const box = l => { let a = 1e9, c = 1e9, e = -1e9, g = -1e9; for (const p of l) { const q = turn(V(...p)).add(root.position).project(sight), x = (q.x + 1) / 2 * W_, y = (1 - q.y) / 2 * H_; a = Math.min(a, x); e = Math.max(e, x); c = Math.min(c, y); g = Math.max(g, y); } return {x: a, y: c, w: e - a, h: g - c}; };
    sight.clearViewOffset(); for (let k = 0; k < 6; k++) { for (const c of [cam, sight]) { c.fov = FOV; c.aspect = W_ / H_; c.position.copy(T).addScaledVector(dir, d); c.up.set(0, 1, 0); c.lookAt(T); c.updateMatrixWorld(); c.updateProjectionMatrix(); } const q = box(far); d *= Math.max(q.w / all.w, q.h / all.h); } cam.layers.set(FG);
    const part = (l, r) => { const q = box(l), k = Math.min(r.w / q.w, r.h / q.h); return {x: q.x + q.w / 2 - (r.x + r.w / 2) / k, y: q.y + q.h / 2 - (r.y + r.h / 2) / k, w: W_ / k, h: H_ / k}; }; view = {d, parts: [part(far, all), part(near, room)]}; view.stills = [whole(view.parts), view.parts[1]]; aim(zoom);
  }
  const uv = p => [p.x / W_, 1 - (p.y + p.h) / H_, p.w / W_, p.h / H_], see = (c, p) => { c.setViewOffset(W_, H_, p.x, p.y, p.w, p.h); c.updateProjectionMatrix(); };
  function whole([a, c]) { const x = Math.min(a.x, c.x), y = Math.min(a.y, c.y), w = Math.max(a.x + a.w, c.x + c.w) - x, h = Math.max(a.y + a.h, c.y + c.h) - y, s = Math.max(w / a.w, h / a.h); return {x: x + (w - a.w * s) / 2, y: y + (h - a.h * s) / 2, w: a.w * s, h: a.h * s}; }
  function aim(k) { zoom = k; const [a, c] = view.parts, w = a.w * (c.w / a.w) ** k, u = Math.abs(c.w - a.w) < 1e-6 ? k : (w - a.w) / (c.w - a.w); view.now = {x: lerp(a.x, c.x, u), y: lerp(a.y, c.y, u), w, h: lerp(a.h, c.h, u)}; see(cam, view.now); }
  const stage = {noCast: true, cave: 2, fox: people.fox, friends: {frog: people.frog}, view: c => { c.position.copy(sight.position); c.quaternion.copy(sight.quaternion); }}, loose = () => { const l = [root]; scene.traverse(o => { if (o.isPoints || (o.isSprite && o.visible) || /pollen|leaves in the air|falling|butterfl|rabbit-mailman/i.test(o.name)) l.push(o); }); forest.camera.children.forEach(c => l.push(c)); l.push(foxGroup, hostGroup); return l; };
  function cast() {
    const n = tall(); K = n || small() ? 1 : 1.24; TOP = n ? 2.72 : 1.98; const wide = K > 1 ? 1.17 : 1, side = POST * wide; swing.scale.setScalar(K); bar.scale.x = wide; bar.position.y = TOP; count.garland.scale.x = wide; count.garland.position.y = TOP + .02; high.forEach((p, i) => { p.scale.y = (TOP + .74) / 3.25; p.position.x = (i ? 1 : -1) * (side - POST); });
    const [fx, fz, hx, hz] = n ? [-.70, -.34, .72, .30] : small() ? [-2.12, .10, 2.12, .22] : [-2.22, .34, 2.26, .36], F = out(fx, fz), h = out(hx, hz); Object.assign(people.fox, {x: F.x, z: F.z, y: at.y - .20, yaw: at.a + (n ? .12 : .45)}); Object.assign(people.frog, {x: h.x, z: h.z, y: at.y + .025, yaw: at.a - (n ? .12 : .42)}); pad.position.set(hx, .002, hz + .04);
    [[fx, fz + .06, 1.05, .62], [hx, hz + .12, 1.5, 1.05], [-side, .10, .42, .5], [side, .10, .42, .5], [-b.ARM * K, .12, 1.5 * K, .55], [b.ARM * K, .12, 1.5 * K, .55]].forEach(([x, z, w, d], i) => { const m = shades[i]; m.position.set(x, .004, z); m.scale.set(w, 1, d); m.material.opacity = i > 3 ? .45 : .95; m.userData.z = z; }); people.fox.at = [fx, fz]; people.frog.at = [hx, hz];
  }
  mark(root); root.visible = false; let still = 0;
  return {
    get CARD() { return {w: P.CARD.w * K, h: P.CARD.h * K}; }, people, root: root.matrixWorld, herd, thing, holders, get landed() { return [...landed]; }, get view() { return view; }, get zoom() { return zoom; }, get game() { return kind; }, get moving() { return moving || !!way || !!next; }, get still() { return thing.still && !moving; },
    size(w, h) { W_ = w; H_ = h; }, start, begin, hop, fit() { if (!on) return; cast(); frame(); stale = [true, true]; }, aim, grown: count.grown, ring, splash,
    /** How far below its place the balance still is: it is drawn up out of the water, and let down again. */
    lift(v) { lift = v; }, /** They all leap back into the water. */ off() { if (kind === 'frogs' && !calm) { want[0] = want[1] = 0; moving = false; told = null; gather(); } }, set calm(v) { calm = v; }, leave() { on = false; kind = ''; root.visible = false; plate.free(); forest.stage = null; }, redraw() { stale = [true, true]; },
    step(dt, t) { time = t; stepWay(dt); for (let rest = dt; rest > 1e-6;) { const h = Math.min(rest, 1 / 90); rest -= h; stepScale(h); } stepFrogs(dt, t); stepWater(dt); count.step(dt, t, calm); still += dt; if (still > 2.6 && !calm) { still = 0; ring(...people.fox.at, 1.1); ring(...people.frog.at, 1.6); } },
    draw(scale = 1, target = null) {
      if (!on) return; root.visible = true; mark(foxGroup); mark(hostGroup);
      for (const i of [0, 1]) if (stale[i] && (i ? zoom > 0 : zoom < 1) || !plate.ready) { stale[i] = false; const w = Math.round(W_ * scale), h = Math.round(H_ * scale), k = Math.min(1, 900 / Math.max(w, h)); see(sight, view.stills[i]); renderer.shadowMap.needsUpdate = true; plate.take(i, sight, loose(), Math.round(w * k), Math.round(h * k), {focus: view.d, ...LOOK[i]}); sight.clearViewOffset(); }
      plate.out = target; renderer.setRenderTarget(target); renderer.autoClear = false; renderer.clear(); plate.show({now: uv(view.now), wide: uv(view.stills[0]), tight: uv(view.stills[1]), k: zoom, veil: .17 + .08 * zoom, pale: .10, warm: [1.42, 1.12, .58]}); renderer.setRenderTarget(target); renderer.clearDepth(); const bg = scene.background, sv = [foxGroup.visible, hostGroup.visible]; scene.background = null; foxGroup.visible = hostGroup.visible = true; renderer.render(scene, cam); scene.background = bg; [foxGroup.visible, hostGroup.visible] = sv; renderer.autoClear = true;
    },
    /** Where a point of the thing is on the screen, in pixels, and how many pixels a metre has there. */
    /** The numbers on the cards, for the stage to write. */
    get notes() { const l = []; if (on && kind !== 'frogs') for (const h of holders) for (const c of h.children) if (c.userData.note) l.push(c.userData.note); return l; },
    toScreen(o, p = V()) { o.updateWorldMatrix(true, false); const q = p.clone().applyMatrix4(o.matrixWorld), z = -q.clone().applyMatrix4(cam.matrixWorldInverse).z; q.project(cam); return {x: (q.x + 1) / 2 * W_, y: (1 - q.y) / 2 * H_, k: H_ / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * z) * H_ / view.now.h}; },
  };
}
