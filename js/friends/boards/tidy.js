/* Read, then do it, in front of the Dachs's home: he writes what he would like to have where, and she puts the things there: into the basket,
   onto the stump, onto the bench, under it or beside something. Nothing tells her on the way whether it is right; only the check mark asks.
   A thing is drawn with the finger, or tapped and then its place. */
import {THREE} from '../../scene/materials.js';
import {createFinds, leafSheet} from './finds.js';
import {stump} from './chestnuts.js';
import {basket, BASKET} from './gather.js';
import {createPlace, V, G, TAU, clamp, lerp, io, sm, rng} from './place.js';

export const HOME = {spot: {x: -51.75, z: -53.55}};
const SIZE = {tall: .57, wide: .62}, BENCH = {w: 1.42, d: .40, y: .50, t: .15}, BOX = {a: .56, b: .32, h: .215, floor: .098}, STUMP = {r: .285, h: .40}, T_HOP = .60, T_SLIDE = .20, SEAT = .17;
/* where the pieces stand on a tall and on a wide screen, [x, z]; `ground`: the row where the things lie at first */
const PLAN = {
  tall: {stump: [-.98, -.86], bench: [.50, -.86], box: [-.66, .16], gap: [-.46, -.70], by: [.30, .22], ground: [[-1.0, 1.0], [-.5, 1.06], [0, 1.02], [.5, 1.06], [1.0, 1.0]]},
  wide: {stump: [-1.72, -.52], bench: [-.10, -.60], box: [1.62, -.36], gap: [-1.12, -.40], by: [.88, -.32], ground: [[-1.1, .60], [-.55, .68], [0, .62], [.55, .68], [1.1, .60]]},
};
/** The places of the things: what they are called in the Aufgaben, where, how high. */
function slotsOf(p) {
  const l = [], add = (at, x, z, y = 0, o = {}) => l.push({at, x, z, y, ...o}), [bx, bz] = p.bench, [kx, kz] = p.box;
  add('Baumstumpf', ...p.stump, STUMP.h); for (const d of [0, -.44, .44]) add('auf der Bank', bx + d, bz, BENCH.y); for (const d of [-.02, -.40, .37]) add('unter der Bank', bx + d, bz + .02, 0, {front: bz + .46});
  for (const [x, z] of [[-.24, .03], [.22, .05], [.0, -.13], [.0, .20]]) add('Korb', kx + x, kz + z, BOX.floor); add('neben dem Baumstumpf', ...p.gap); add('neben dem Korb', ...p.by); for (const [x, z] of p.ground) add('Boden', x, z);
  return l;
}

/** The bench: half a trunk with its bark on, lying on two short pieces of wood. */
function bench({W, P}) {
  const g = new THREE.Group(), {w, d, y, t} = BENCH, c = W.craft(), n = 60, m = 20, wob = x => 1 + .035 * Math.sin(x * 5 + 1) + .02 * Math.sin(x * 11);
  const under = new THREE.PlaneGeometry(1, 1, n, m), p = under.attributes.position, u = under.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * w, a = (p.getY(i) + .5) * Math.PI, k = wob(x) * (1 + .02 * Math.sin(a * 9 + x * 4)); p.setXYZ(i, x, y - Math.sin(a) * t * k, -Math.cos(a) * d / 2 * k); u.setXY(i, a * .24, x); } under.computeVertexNormals();
  c.skin(under, W.BARK, new THREE.Color('#7d5a3e'), {moss: (x, y_) => clamp((y_ - y + .07) * 9) * .55, axis: V(1, 0, 0)});
  for (const s of [-1, 1]) W.stick(c, [[s * .55, -.06, -.03], [s * .55, .18, -.03], [s * .55, y - t * .72, -.03]], .088, .080, {seed: 5 + s, colour: '#76553b', sides: 18, moss: (x, q) => clamp(.8 - q * 5) * .7}); g.add(W.mesh(c, 'bench'));
  const top = new THREE.PlaneGeometry(1, 1, n, 8), q = top.attributes.position, v = top.attributes.uv; for (let i = 0; i < q.count; i++) { const x = q.getX(i) * w, z = q.getY(i) * d * wob(x); q.setXYZ(i, x, y + .004 * Math.sin(x * 9) * Math.sin(z * 14), -z); v.setXY(i, x * .62, z * 1.5 + .5); } top.computeVertexNormals(); g.add(new THREE.Mesh(top, P.std({map: P.honey.map, roughness: .75})));
  // the sawn ends with their rings
  const face = P.paint(256, 256, (k, S) => { k.fillStyle = '#e3c390'; k.fillRect(0, 0, S, S); for (let r = 8, i = 0; r < 190; r += 8 + 5 * Math.sin(i++)) { k.strokeStyle = i % 4 ? '#c0935a' : '#9c6e3a'; k.globalAlpha = .6; k.lineWidth = 2; k.beginPath(); k.arc(S / 2, 0, r, 0, Math.PI); k.stroke(); } }); for (const s of [-1, 1]) { const f = wob(s * w / 2), pos = [0, y, 0], uv = [.5, 1], ix = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; pos.push(0, y - Math.sin(a) * t * f, -Math.cos(a) * d / 2 * f); uv.push(.5 - Math.cos(a) * .5, 1 - Math.sin(a) * .5); if (i) ix.push(0, i, i + 1); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); e.setIndex(ix); e.computeVertexNormals(); const o = new THREE.Mesh(e, P.std({map: face, side: THREE.DoubleSide, roughness: .85})); o.position.x = s * (w / 2 - .001); g.add(o); }
  return g;
}

export function createTidy({forest, renderer, free, heard = () => {}}) {
  let n_ = false, q = null, items = [], slots = [], calm = false, time = 0, held = null, sits = 0, seat = 0;
  const PL = createPlace({forest, renderer, free, spot: HOME.spot, friend: 'badger',
    seen: n => ({pitch: n ? .40 : .33, near: n ? [[-1.32, 0, 1.22], [1.32, 0, 1.22], [0, 2.02, -1.5]] : [[-2.5, 0, .92], [2.5, 0, .92], [0, 1.60, -1.2]], far: n ? [[-1.7, 0, 1.6], [1.7, 0, 1.6], [0, 2.9, -1.6]] : [[-3.1, 0, 1.3], [3.1, 0, 1.3], [0, 2.4, -1.4]]}),
    cast: n => n ? {fox: {x: -.42, z: -1.72, yaw: .10}, friend: {x: .62, z: -1.72, yaw: -.12}, branch: {x: 0, y: 2.42, z: -1.7, k: .66}} : {fox: {x: -2.36, z: -.70, yaw: .50}, friend: {x: 2.46, z: -.86, yaw: -.50}, branch: {x: 0, y: 1.98, z: -1.5, k: .62}}});
  const {root, P, W, floor, lies, narrow} = PL, F = createFinds(P), wood = stump(PL, {...STUMP, x: 0, z: 0, bare: true}), seatG = bench(PL), box = basket(PL); box.scale.set(BOX.a / BASKET.a, BOX.h / BASKET.h, BOX.b / BASKET.b); root.add(wood, seatG, box);
  const under = [lies(0, 0, .95, .85), lies(0, 0, 1.75, .75), lies(0, 0, 1.5, 1.0)], base = {};
  const set = (g, [x, z], s, k) => { const y = Math.min(floor(x, z), floor(x - .2, z), floor(x + .2, z)); g.position.set(x, y, z); base[k] = y; s.position.set(x + .03, floor(x, z) + .014, z + .04); };
  const level = s => s.at === 'Baumstumpf' ? base.stump : s.at === 'auf der Bank' ? base.bench : s.at === 'Korb' ? base.box : floor(s.x, s.z), rest = s => V(s.x, level(s) + s.y - .004, s.z);
  function arrange() { const p = PLAN[n_ ? 'tall' : 'wide']; set(wood, p.stump, under[0], 'stump'); set(seatG, p.bench, under[1], 'bench'); set(box, p.box, under[2], 'box'); slots = slotsOf(p); }

  /* ---------- the things ---------- */
  const tones = {rot: [0, '#ff6a58'], gelb: [3, '#fff0a0'], braun: [1, '#c98a5a']}, leafs = {};
  /** One mushroom, one chestnut: the text says «der Pilz», and she counts the chestnuts. The small second one beside it stays away. */
  function alone(m) { const g = m.children[0].children[0]; g.children[1].removeFromParent(); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m); m.children[0].position.x -= (b.min.x + b.max.x) / 2; }
  function thing(word) {
    const k0 = SIZE[n_ ? 'tall' : 'wide'], g = new THREE.Group(), [name, how] = word.split(' '); if (name === 'Blatt' && how) { const [k, c] = tones[how], m = leafs[how] ||= Object.assign(F.leaves.clone(), {color: new THREE.Color(c)}); const o = new THREE.Mesh(leafSheet(k, k ? .84 : .74, {bend: .13, cup: .20, n: 18}), m), h = new THREE.Group(); o.rotation.set(.50, .30, 0); o.position.y = .19; h.add(o); h.scale.setScalar(k0); g.add(h); }
    else { const m = F.find(name); if (name === 'Pilz' || name === 'Kastanie') alone(m); m.scale.multiplyScalar(k0 * (how === 'gross' ? 1.12 : how === 'klein' ? .56 : 1)); g.add(m); }
    PL.mark(g); return g;
  }
  const at = s => items.find(i => i.slot === s), empty = where => slots.find(s => s.at === where && !at(s) && !items.some(i => i.trip?.to === s));
  /** Its way: out from under the bench along the ground, through the air, and under the bench along the ground again. */
  function hop(it, to, wait = 0, dropped = false) {
    // let go in the air it simply falls; from the ground it leaps
    const time = (a, b) => dropped ? a.y - b.y > .08 ? Math.max(.20, Math.sqrt(2 * (a.y - b.y) / G)) : .38 : T_HOP;
    const from = it.p.clone(), a = it.slot, end = rest(to), way = []; let p = from;
    if (a?.front && !it.free) { const f = V(from.x, floor(from.x, a.front), a.front); way.push({a: p, b: f, t: T_SLIDE, flat: true}); p = f; }
    if (to.front) { const f = V(end.x, floor(end.x, to.front), to.front); way.push({a: p, b: f, t: time(p, f)}, {a: f, b: end, t: T_SLIDE, flat: true}); } else way.push({a: p, b: end, t: time(p, end)});
    it.slot = to; it.free = false; it.trip = {way, k: 0, t: -wait, to, long: way.reduce((s, w) => s + w.t, 0)}; it.h = it.v = 0;
  }
  function start(task, now) {
    PL.api.open(); n_ = narrow(); arrange(); q = task; held = null; sits = 0; for (const i of items) { i.g.removeFromParent(); i.s.removeFromParent(); } let r = 0; const row = slots.filter(s => s.at === 'Boden'), loose = q.things.filter(t => !t[1]).length, order = {1: [2], 2: [1, 3], 3: [1, 2, 3], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4]}[loose] || []; items = [];
    q.things.forEach(([w, where], i) => { const g = thing(w), s = where ? empty(where) : row[order[r++]], sh = lies(0, 0, w === 'Stein klein' ? .30 : .52, .27); sh.renderOrder = 1; root.add(g); const it = {w, i, g, s: sh, slot: s, home: s, p: rest(s), h: now || calm ? 0 : 2.6 + (i * 5 % 4) * .22, v: 0, wait: i * .07, tilt: 0, vt: 0, free: false, trip: null}; items.push(it); }); PL.mark(root); step1(0);
  }
  /** Where each thing belongs in the end. Two that look the same and began in the same place may take each other's part. */
  function aims() {
    const kin = it => it.w + '/' + it.home.at, to = [], part = [], goal = i => q.answer[i] || items[i].home.at;
    for (const k of new Set(items.map(kin))) { const l = items.filter(it => kin(it) === k), open = l.map(it => it.i); for (const fits of [(it, i) => it.slot.at === goal(i), () => true]) for (const it of l) { if (to[it.i]) continue; const n = open.findIndex(i => fits(it, i)); if (n >= 0) { const [i] = open.splice(n, 1); to[it.i] = goal(i); part[i] = it.i; } } }
    return {to, part};
  }
  const lift = it => { it.free = true; it.trip = null; it.lift = {t: 0, from: V(it.p.x, it.p.y + it.h, it.p.z)}; it.h = it.v = 0; };
  function step1(dt) {
    for (const it of items) {
      const T = it.trip; let spin = 0;
      if (T) { T.t += calm ? 9 : dt; while (T.t > 0 && it.trip) { const w = T.way[T.k], u = clamp(T.t / w.t); if (w.flat) it.p.lerpVectors(w.a, w.b, io(u)); else { const x = u * w.t, v0 = (w.b.y - w.a.y + G * w.t * w.t / 2) / w.t; it.p.lerpVectors(w.a, w.b, u); it.p.y = w.a.y + v0 * x - G * x * x / 2; spin = Math.sin(Math.PI * u) * .16 * (w.b.x > w.a.x ? -1 : 1); }
        if (u < 1) break; T.t -= w.t; T.k++; if (!w.flat && !calm) { const s = T.to; heard(s.at === 'Korb' ? 'hay' : s.y ? 'wood' : 'moss'); it.vt = it.i % 2 ? 1.3 : -1.3; } if (T.k === T.way.length) { it.trip = null; it.p.copy(rest(T.to)); if (!w.flat) it.v = .45; } } }
      else if (it.free) { const L = it.lift; L.t += dt; const u = calm ? 1 : clamp(L.t / .13), goal = held?.it === it ? held.to : L.from; it.p.x = lerp(L.from.x, goal.x, io(clamp(u * 1.3))); it.p.z = lerp(L.from.z, goal.z, io(clamp(u * 1.6))); it.p.y = lerp(L.from.y, goal.y, u * u); if (held?.taps) it.p.y += calm ? 0 : .018 * Math.sin(L.t * 5); }
      else if (it.wait > 0 && it.h > 0) it.wait -= dt; else if (it.h > 0 || it.v) { it.v -= G * dt; it.h += it.v * dt; if (it.h <= 0) { if (it.v < -2) { heard(it.slot.at === 'Korb' ? 'hay' : it.slot.y ? 'wood' : 'moss'); it.vt = it.i % 2 ? 1.4 : -1.4; } it.h = 0; it.v = it.v < -.4 ? -it.v * .22 : 0; } }
      it.vt += (-it.tilt * 160 - it.vt * 11) * dt; it.tilt += it.vt * dt; it.g.position.set(it.p.x, it.p.y + it.h, it.p.z); it.g.rotation.z = spin + it.tilt * .8;
      it.s.visible = !it.trip && !it.free; it.s.position.set(it.p.x + .01, it.p.y + .012, it.p.z + .02); it.s.material.opacity = 1 - clamp(it.h * 1.4) * .85;
    }
    // the Dachs hops onto the bench and dozes off there
    if (sits && seat < 1) {
      const who = PL.people.friend, o = PL.at, A = sits.from, [bx, bz] = PLAN[n_ ? 'tall' : 'wide'].bench, hops = sits.hops, long = .27 * hops + .30, was = seat; seat = calm ? 1 : Math.min(1, seat + dt / long); const t = seat * long, k = Math.min(hops, Math.floor(t / .27)), last = k === hops, u = last ? (t - .27 * hops) / .30 : t / .27 - k, back = [bx + (A.x > bx ? .45 : -.1), bz - .55];
      if (k > Math.floor(was * long / .27) && k <= hops) heard('moss'); const g = i => { const v = i / hops, x = lerp(A.x, back[0], v), z = lerp(A.z, back[1], v); return [x, floor(x, z), z]; }, a = g(k), b = last ? [bx, base.bench + BENCH.y + SEAT, bz + .02] : g(k + 1), v0 = last ? .30 : .16;
      who.x = o.x + lerp(a[0], b[0], u); who.z = o.z + lerp(a[2], b[2], u); who.y = o.y + lerp(a[1], b[1], u) + v0 * 4 * u * (1 - u); who.yaw = last ? lerp(-.9 * Math.sign(A.x - bx) * sits.far, 0, io(u)) : lerp(A.yaw, -.9 * Math.sign(A.x - bx) * sits.far, clamp(t * 4)); if (seat === 1) heard('wood');
    }
  }

  /* ---------- the finger ---------- */
  const S = (x, y, z) => PL.api.toScreen(x, y, z);
  /** The point over which her finger is, on an upright plane in front of everything. */
  function under_(x, y, lifted = 0) { const p = n_ ? .40 : .33, o = [0, .35, n_ ? 1.0 : .72], a = S(...o), b = S(1, o[1], o[2]), c = S(0, o[1] + Math.cos(p), o[2] - Math.sin(p)), i = (x - a.x) / (b.x - a.x), j = (y - lifted - a.y) / (c.y - a.y); return V(i, o[1] + j * Math.cos(p), o[2] - j * Math.sin(p)); }
  const unit = z => S(.5, .3, z).x - S(-.5, .3, z).x, mid = s => { const r = rest(s); return S(r.x, r.y + .15, r.z); };
  function near(x, y, own) { let best = null, d0 = 1e9; for (const s of slots) { const c = mid(s), k = unit(s.z), d = Math.hypot((c.x - x) / k, (c.y - y) / k * 1.1); const o = at(s), full = o && o !== own; if (full && s.at !== 'Baumstumpf' && !s.at.startsWith('neben')) continue; if (d < d0) { d0 = d; best = s; } } return d0 < .62 ? best : null; }
  function hit(x, y) { let best = null, d0 = 1; for (const it of items) { if (it.trip || it.h > .3) continue; const k = unit(it.p.z), c = S(it.p.x, it.p.y + .15, it.p.z), r = Math.max(.25 * k, 24), d = Math.max(Math.abs(c.x - x), Math.abs(c.y - y)) / r; if (d < d0) { d0 = d; best = it; } } return best; }
  /** She lets go: into the place under her finger; where something lies alone, that makes room and hops onto the ground. */
  function put(it, s) {
    const drawn = !!held?.drag;
    it.free = false; held = null; if (!s) s = it.slot; const other = at(s); if (other && other !== it) { const old = it.slot; it.slot = null; const g = old.at === 'Boden' ? old : empty('Boden') || old; hop(other, g); }
    const same = s === it.slot; it.slot = s; it.free = true; hop(it, s, 0, drawn); return same ? 'back' : 'put';
  }
  // a soft light on the places where the thing may go
  const glow = P.paint(64, 64, g => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(255,248,205,.95)'); r.addColorStop(.55, 'rgba(255,240,170,.55)'); r.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const spots = Array.from({length: 20}, () => { const m = new THREE.Mesh(PL.flat, new THREE.MeshBasicMaterial({map: glow, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0})); m.renderOrder = 2; root.add(m); return m; });
  function shine(dt) { spots.forEach((m, i) => { const s = slots[i], own = held?.it, on = own && s && s !== own.slot && s.at !== 'Boden' && !(at(s) && at(s) !== own), to = on ? (held.over === s ? .95 : .34) : 0; m.material.opacity += (to - m.material.opacity) * Math.min(1, dt * 14); m.visible = m.material.opacity > .01; if (s && on) { const r = rest(s); m.position.set(r.x, r.y + .02, r.z); m.scale.set(.42, 1, s.at === 'Korb' ? .24 : .32); } }); }
  const settled = () => !held && items.every(i => !i.trip && !i.free && i.h === 0 && !i.v), where = it => it.slot.at;
  return {
    ...PL.api, start(t, now) { start(t, now || calm); PL.api.fit(); }, get zoom() { return PL.api.zoom; }, set calm(v) { calm = v; }, get resting() { return settled(); }, get items() { return items; }, get held() { return held; },
    get moved() { return items.some(i => i.slot !== i.home && !(i.slot.at === 'Boden' && i.home.at === 'Boden')); },
    /** What lies where, thing by thing. */ get lies() { return items.map(where); },
    get right() { const {to} = aims(); return items.every((it, i) => where(it) === to[i]); },
    /** The screen was turned: the places stand differently, and each thing keeps the one it has. */
    fit() { if (n_ !== narrow() && q) { const kept = items.map(i => [i.slot.at, slots.filter(s => s.at === i.slot.at).indexOf(i.slot)]); start(q, true); items.forEach((it, i) => { const [name, k] = kept[i]; it.slot = slots.filter(s => s.at === name)[k]; it.p.copy(rest(it.slot)); }); step1(0); } PL.api.fit(); },
    down(x, y) { if (held?.taps) { const o = hit(x, y); if (o === held.it) { held.again = true; held.drag = false; held.x0 = x; held.y0 = y; return 'hold'; } const s = near(x, y, held.it), it = held.it; const room = o && o.slot.at !== 'Boden' && (empty(o.slot.at) || (s && at(s) === o ? s : null)); if (o && !room) put(it, it.slot); else return put(it, room || s); } const it = hit(x, y); if (!it) return null; lift(it); held = {it, taps: false, x0: x, y0: y, to: V(it.p.x, it.p.y + .16, it.p.z + (it.slot.front ? .46 : .04)), over: null}; return 'take'; },
    move(x, y) { if (!held || held.taps && !held.again) return; if (!held.drag && Math.hypot(x - held.x0, y - held.y0) < 9) return; if (!held.drag) { held.drag = true; held.taps = false; lift(held.it); } const k = unit(.9); held.to = under_(x, y, .10 * k); held.to.y -= .15; held.over = near(x, y - .08 * k, held.it); held.at = [x, y - .08 * k]; },
    up() { if (!held) return null; if (held.drag) return put(held.it, held.over); if (held.again) return put(held.it, held.it.slot); held.taps = true; return 'picked'; },
    drop() { if (held) put(held.it, held.it.slot); },
    /** Everything back to where it lay at first. */ again() { let k = 0; for (const it of items) if (it.slot !== it.home) { hop(it, it.home, .09 * k++); } },
    /** The right answer, one thing after the other; false when all is done. */ mend() { const aim = aims().to, i = items.findIndex((it, i) => where(it) !== aim[i]); if (i < 0) return false; const it = items[i], to = aim[i], s = empty(to); if (!s) { const o = items.find(x => where(x) === to && x !== it); hop(o, empty('Boden')); return true; } hop(it, s); return true; },
    /** The things of one part of the sentence jump. */ tell(l) { const {part} = aims(); for (const i of l.map(i => part[i])) { items[i].v = 1.25; items[i].h = .001; items[i].vt = 1.6; } },
    sit() { const p = PL.people.friend, a = PL.at; const from = {x: p.x - a.x, z: p.z - a.z, yaw: p.yaw}, d = Math.abs(from.x - PLAN[n_ ? 'tall' : 'wide'].bench[0]); sits = {from, hops: Math.max(1, Math.round(d / .62)), far: d > 1 ? 1 : 0}; seat = 0; }, get seated() { return sits ? seat : 0; },
    stir() { const l = items.filter(i => !i.trip && !i.free); l.forEach((i, k) => { if (k === ((time / 2 | 0) % l.length)) { i.v = .6; i.h = .001; } }); },
    step(dt, t) { time = t; for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 90); left -= h; step1(h); } shine(dt); PL.count.step(dt, t, calm); },
    where: {item: i => { const p = items[i].p; return S(p.x, p.y + .15, p.z); }, slot: (name, k = 0) => mid(slots.filter(s => s.at === name)[k]), all: name => slots.filter(s => s.at === name).map(mid), get pieces() { return {bench: seatG.position.toArray(), stump: wood.position.toArray()}; }},
  };
}
