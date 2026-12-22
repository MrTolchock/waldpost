/* The secret places Fuchs can visit: Dachs' sett (big/sett-room.js), Biber's lodge (big/lodge-room.js) over stepping
   stones in the pond, and the hollow of the Eule's tree (big/lookout.js), from which he looks out over the wood. He goes
   in, the picture goes dark for a moment, and he comes out in the room, where he walks about on its own small floor;
   a tap on the way out (or walking into it) brings him back. For the rest of the forest he stands in front of the
   place all the while, so friends, tiles, letters and the saved place need to know nothing of it. */
import {THREE} from '../../scene/materials.js';
import {SETT, STONES, TREES} from './big/layout.js';
import {createSettRoom} from './big/sett-room.js';
import {createLodgeRoom} from './big/lodge-room.js';
import {createLookout} from './big/lookout.js';

const IN = .95, OUT = .75, SPEED = 2.3, HOP = .46, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const ahead = f => ({x: SETT[0] + Math.sin(SETT[2]) * f, z: SETT[1] + Math.cos(SETT[2]) * f});

/* The lookout stands a little west of the tree and higher than it is, where the view is widest: nobody can tell.
   hole: where he goes in; stand: where he stops in front of it; yaw: how he faces when he is out again; up: how high
   above the ground the hole is to the finger; way: stones he hops over first [x, z, height]; climb: how far he climbs. */
function places(groundY) {
  const oak = TREES.find(t => t[3]?.kind === 'hollow'), first = STONES[0], door = STONES[STONES.length - 1];
  return {
    sett: {hole: ahead(2.5), stand: ahead(3.55), yaw: SETT[2], up: .3, size: .85, make: () => createSettRoom({x: SETT[0], z: SETT[1]})},
    lodge: {hole: {x: door[0] - .02, z: door[1] - .75}, stand: {x: first[0], z: first[1] + 1.35}, yaw: 0, up: .5, size: 1.7, way: STONES, make: () => createLodgeRoom({x: door[0], z: door[1] - 2})},
    hollow: {hole: {x: oak[0] + .1, z: oak[1] + 1.35}, stand: {x: oak[0] + .1, z: oak[1] + 1.95}, yaw: 0, up: 2.6, size: .8, climb: 1.5, make: () => createLookout({x: oak[0] - 17, z: oak[1] - 6, y: groundY(oak[0], oak[1]) + 17.5})},
  };
}

export function createVisits({scene, camera, groundY, onIn, onOut}) {
  const all = places(groundY), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({color: '#0d0805', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false}));
  veil.name = 'veil'; veil.position.z = -.9; veil.renderOrder = 40; veil.frustumCulled = false; veil.visible = false; camera.add(veil);
  let kind = 'sett', place = all.sett, room = null, phase = null, t = 0, dark = 0, from = null, goal = null, speed = 0; const at = {x: 0, z: 0, yaw: 0};
  function build(k) { const p = all[k]; if (!p.room) { p.room = p.make(); scene.add(p.room.group); } return p.room; }
  const inside = () => phase === 'room' || phase === 'out';
  /** On the stones: k = 0 on the bank … n on the last one, in hops. */
  function hopping(k) { const p = place.way, bank = [place.stand.x, place.stand.z, groundY(place.stand.x, place.stand.z)], i = Math.min(p.length - 1, Math.floor(k)), u = ease((k - i) / .8), a = i ? p[i - 1] : bank, b = p[i]; return {x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u + Math.sin(u * Math.PI) * .34, air: u > 0 && u < 1}; }
  /** The nearest free spot on the floor to (x, z). */
  function free(x, z) { if (room.inside(x, z)) return {x, z}; const h = room.hall; let best = null, bd = Infinity; for (let r = .15; r < 5; r += .15) { for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, u = x + Math.cos(a) * r, w = z + Math.sin(a) * r, d = Math.hypot(u - x, w - z); if (d < bd && room.inside(u, w)) { bd = d; best = {x: u, z: w}; } } if (best) return best; } return {x: h.x, z: h.z}; }
  /** Straight there, or past the furniture by way of the middle of the room. */
  function aim(g) { if (!g) return null; for (let k = 1; k < 20; k++) { const u = k / 20; if (!room.inside(at.x + (g.x - at.x) * u, at.z + (g.z - at.z) * u, .4) && Math.hypot(at.x + (g.x - at.x) * u - g.x, at.z + (g.z - at.z) * u - g.z) > .3) return {...room.hall, then: g}; } return g; }
  function turn(to, k) { const d = Math.atan2(Math.sin(to - at.yaw), Math.cos(to - at.yaw)); at.yaw += d * Math.min(1, k); }
  function end() { phase = null; goal = null; speed = 0; if (room) room.group.visible = false; }
  return {
    all, build() { for (const k in all) build(k); },
    get kind() { return kind; }, get open() { return inside() && !!room.open; },
    get inside() { return inside(); }, get busy() { return !!phase; }, get place() { return room && {x: at.x, y: room.y, z: at.z}; }, get room() { return room; },
    /** Fuchs stands in front of place `k` at `pos` and goes in. */
    enter(k, pos, yaw) { if (phase) return; kind = k; place = all[k]; room = build(k); floor.constant = -room.y; phase = place.way ? 'over' : 'in'; t = 0; from = {x: pos.x, z: pos.z}; at.yaw = yaw; },
    /** Out through the tunnel; `now`: at once, without the way (a letter, a teleport). */
    leave(now = false) { if (!phase) return; if (now) { const was = inside(); end(); dark = 0; veil.visible = false; if (was) onOut(place.stand, place.yaw); return; } if (phase === 'room') { phase = 'out'; t = 0; goal = null; } },
    /** A tap in the room, as a ray from the camera. */
    tap(raycaster) { if (phase !== 'room') return null; const d = room.doorAt, m = room.mouth, near = raycaster.ray.distanceToPoint(d) < (room.doorSize || .75), p = raycaster.ray.intersectPlane(floor, new THREE.Vector3()); const to = near ? {x: m.x, z: m.z, out: true} : p ? free(p.x, p.z) : null; goal = aim(to); return to; },
    get goal() { return goal; },
    /** Moves Fuchs on; returns where he is and what he does while the visit lasts, else null. */
    update(dt, time, {dx, dz, reduced, dusk = 0}) {
      const {hole, stand, climb = 0} = place;
      if (phase !== 'in' && phase !== 'out') dark = Math.max(0, dark - dt / .55);
      const last = climb ? IN + .75 : IN;
      if (phase === 'over' && (t += dt) >= place.way.length * HOP) { phase = 'in'; t = 0; const w = place.way.at(-1); from = {x: w[0], z: w[1], y: w[2]}; }
      if (phase === 'in') { t += dt; dark = ease((t - last + .55) / .45);
        if (t >= last) { phase = 'room'; onIn?.(kind); room.group.visible = true; at.x = room.mouth.x; at.z = room.mouth.z; at.yaw = Math.atan2(room.hall.x - at.x, room.hall.z - at.z); goal = free(room.hall.x, room.hall.z); dark = 1; } }
      else if (phase === 'out') { t += dt; dark = ease((t - .2) / .45); if (t >= OUT) { dark = 1; onOut(stand, place.yaw); if (place.way) { room.group.visible = false; phase = 'back'; t = 0; speed = 0; } else end(); } }
      else if (phase === 'back' && (t += dt) >= place.way.length * HOP) { end(); return null; }
      veil.material.opacity = dark; veil.visible = dark > .01; veil.scale.set(2 * camera.aspect, 2, 1);
      if (!phase) return null;
      if (phase === 'over' || phase === 'back') { const n = place.way.length, k = phase === 'over' ? Math.min(n - 1e-6, t / HOP) : Math.max(0, n - t / HOP - 1e-6), h = hopping(k), g = phase === 'over' ? hole : stand; turn(Math.atan2(g.x - h.x, g.z - h.z), dt * 10); return {...h, yaw: at.yaw, moving: !h.air, speed: 1.4, state: {}}; }
      if (phase === 'in') { const u = ease(t / (climb ? .4 : IN)), v = climb ? ease((t - .3) / (last - .3)) : 0, x = from.x + (hole.x - from.x) * u, z = from.z + (hole.z - from.z) * u, to = Math.atan2(hole.x - from.x, hole.z - from.z); turn(to, dt * 9); return {x, y: (from.y ?? groundY(from.x, from.z)) + climb * v, z, yaw: at.yaw, moving: false, speed: 1.6, state: {action: 'trick', trick: climb ? 'climb' : 'crawl', u: Math.min(1, t / last)}}; }
      let vx = 0, vz = 0; const push = Math.hypot(dx, dz);
      if (phase === 'out') { const d = room.doorAt; vx = d.x - at.x; vz = d.z - at.z; const l = Math.hypot(vx, vz) || 1; vx /= l; vz /= l; if (l > .1) { at.x += vx * dt * 1.1; at.z += vz * dt * 1.1; } turn(Math.atan2(vx, vz), dt * 10); room.update(dt, time, at, reduced, dusk); return {x: at.x, y: room.y, z: at.z, yaw: at.yaw, moving: false, speed: 1.2, state: {action: 'trick', trick: 'crawl', u: Math.min(1, t / OUT)}}; }
      if (push > 0) { goal = null; vx = dx / Math.max(1, push) * SPEED; vz = dz / Math.max(1, push) * SPEED; }
      else if (goal) { const gx = goal.x - at.x, gz = goal.z - at.z, l = Math.hypot(gx, gz); if (l < (goal.then ? .3 : .08)) { const out = goal.out; goal = goal.then || null; if (out) { phase = 'out'; t = 0; } } else { const s = Math.min(SPEED, .5 + l * 2.6); vx = gx / l * s; vz = gz / l * s; } }
      const want = Math.hypot(vx, vz), step = Math.min(dt, .1);
      if (want > .05) { const nx = at.x + vx * step, nz = at.z + vz * step, ok = room.inside, toDoor = Math.hypot(nx - room.mouth.x, nz - room.mouth.z);
        // round the furniture: straight on, along one axis, or a step aside
        if (ok(nx, nz) || toDoor < .3) { at.x = nx; at.z = nz; } else { const l = want * step, a = Math.atan2(vz, vx); let done = false; for (const s of [.5, -.5, 1, -1, 1.5, -1.5]) { const u = at.x + Math.cos(a + s) * l, w = at.z + Math.sin(a + s) * l; if (ok(u, w)) { at.x = u; at.z = w; done = true; break; } } if (!done) goal = null; }
        turn(Math.atan2(vx, vz), dt * 11);
        if (push > 0 && toDoor < .34 && vx * (room.doorAt.x - at.x) + vz * (room.doorAt.z - at.z) > 0) { phase = 'out'; t = 0; } }
      if (want <= .05 && room.facing != null && !goal) turn(room.facing, dt * 4);   // at the hole of the Eule he turns to the view
      speed += (want - speed) * Math.min(1, dt * 12); room.update(dt, time, at, reduced, dusk);
      const b = room.gazeAt, by = Math.atan2(b.x - at.x, b.z - at.z), q = Math.atan2(Math.sin(by - at.yaw), Math.cos(by - at.yaw));
      return {x: at.x, y: room.y, z: at.z, yaw: at.yaw, moving: speed > .15, speed, state: {lookAt: Math.abs(q) < 1.9 && Math.hypot(b.x - at.x, b.z - at.z) < 2.6 ? {yaw: q, pitch: .18} : null}};
    },
  };
}
