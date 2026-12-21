/* Fuchs visits Dachs' sett: he crawls into the main hole, the picture goes dark for a moment, and he comes out of the
   tunnel into the room below (big/sett-room.js). Down there he walks about on his own small floor; a tap on the tunnel
   (or walking into it) brings him out again. For the rest of the forest he stands in front of the hole all the while,
   so friends, tiles, letters and the saved place need to know nothing of it. */
import {THREE} from '../../scene/materials.js';
import {SETT} from './big/layout.js';
import {createSettRoom, ROOM_Y} from './big/sett-room.js';

const IN = .95, OUT = .75, SPEED = 2.3, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const ahead = f => ({x: SETT[0] + Math.sin(SETT[2]) * f, z: SETT[1] + Math.cos(SETT[2]) * f});

export function createSettVisit({scene, camera, groundY, onOut}) {
  const hole = ahead(2.5), stand = ahead(3.55), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -ROOM_Y);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({color: '#0d0805', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false}));
  veil.name = 'veil'; veil.position.z = -.9; veil.renderOrder = 40; veil.frustumCulled = false; veil.visible = false; camera.add(veil);
  let room = null, phase = null, t = 0, dark = 0, from = null, goal = null, speed = 0; const at = {x: 0, z: 0, yaw: 0};
  function build() { if (!room) { room = createSettRoom({x: SETT[0], z: SETT[1]}); scene.add(room.group); } return room; }
  const inside = () => phase === 'room' || phase === 'out';
  /** The nearest free spot on the floor to (x, z). */
  function free(x, z) { if (room.inside(x, z)) return {x, z}; const h = room.hall; let best = null, bd = Infinity; for (let r = .15; r < 5; r += .15) { for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, u = x + Math.cos(a) * r, w = z + Math.sin(a) * r, d = Math.hypot(u - x, w - z); if (d < bd && room.inside(u, w)) { bd = d; best = {x: u, z: w}; } } if (best) return best; } return {x: h.x, z: h.z}; }
  /** Straight there, or past the furniture by way of the middle of the room. */
  function aim(g) { if (!g) return null; for (let k = 1; k < 20; k++) { const u = k / 20; if (!room.inside(at.x + (g.x - at.x) * u, at.z + (g.z - at.z) * u, .4) && Math.hypot(at.x + (g.x - at.x) * u - g.x, at.z + (g.z - at.z) * u - g.z) > .3) return {...room.hall, then: g}; } return g; }
  function turn(to, k) { const d = Math.atan2(Math.sin(to - at.yaw), Math.cos(to - at.yaw)); at.yaw += d * Math.min(1, k); }
  function end() { phase = null; goal = null; speed = 0; if (room) room.group.visible = false; }
  return {
    hole, stand, build,
    get inside() { return inside(); }, get busy() { return !!phase; }, get place() { return room && {x: at.x, y: ROOM_Y, z: at.z}; }, get room() { return room; },
    /** Fuchs stands in front of the hole at `pos` and goes in. */
    enter(pos, yaw) { if (phase) return; build(); phase = 'in'; t = 0; from = {x: pos.x, z: pos.z}; at.yaw = yaw; },
    /** Out through the tunnel; `now`: at once, without the way (a letter, a teleport). */
    leave(now = false) { if (!phase) return; if (now) { const was = inside(); end(); dark = 0; veil.visible = false; if (was) onOut(stand, SETT[2]); return; } if (phase === 'room') { phase = 'out'; t = 0; goal = null; } },
    /** A tap in the room, as a ray from the camera. */
    tap(raycaster) { if (phase !== 'room') return null; const d = room.doorAt, m = room.mouth, near = raycaster.ray.distanceToPoint(d) < .75, p = raycaster.ray.intersectPlane(floor, new THREE.Vector3()); const to = near ? {x: m.x, z: m.z, out: true} : p ? free(p.x, p.z) : null; goal = aim(to); return to; },
    get goal() { return goal; },
    /** Moves Fuchs on; returns where he is and what he does while the visit lasts, else null. */
    update(dt, time, {dx, dz, reduced}) {
      if (phase !== 'in' && phase !== 'out') dark = Math.max(0, dark - dt / .55);
      if (phase === 'in') { t += dt; dark = ease((t - .4) / .45);
        if (t >= IN) { phase = 'room'; room.group.visible = true; at.x = room.mouth.x; at.z = room.mouth.z; at.yaw = Math.atan2(room.hall.x - at.x, room.hall.z - at.z); goal = free(room.hall.x, room.hall.z); dark = 1; } }
      else if (phase === 'out') { t += dt; dark = ease((t - .2) / .45); if (t >= OUT) { end(); dark = 1; onOut(stand, SETT[2]); } }
      veil.material.opacity = dark; veil.visible = dark > .01; veil.scale.set(2 * camera.aspect, 2, 1);
      if (!phase) return null;
      if (phase === 'in') { const u = ease(t / IN), x = from.x + (hole.x - from.x) * u, z = from.z + (hole.z - from.z) * u, to = Math.atan2(hole.x - from.x, hole.z - from.z); turn(to, dt * 9); return {x, y: groundY(from.x, from.z), z, yaw: at.yaw, moving: false, speed: 1.6, state: {action: 'trick', trick: 'crawl', u: Math.min(1, t / IN)}}; }
      let vx = 0, vz = 0; const push = Math.hypot(dx, dz);
      if (phase === 'out') { const d = room.doorAt; vx = d.x - at.x; vz = d.z - at.z; const l = Math.hypot(vx, vz) || 1; vx /= l; vz /= l; if (l > .1) { at.x += vx * dt * 1.1; at.z += vz * dt * 1.1; } turn(Math.atan2(vx, vz), dt * 10); room.update(dt, time, at, reduced); return {x: at.x, y: ROOM_Y, z: at.z, yaw: at.yaw, moving: false, speed: 1.2, state: {action: 'trick', trick: 'crawl', u: Math.min(1, t / OUT)}}; }
      if (push > 0) { goal = null; vx = dx / Math.max(1, push) * SPEED; vz = dz / Math.max(1, push) * SPEED; }
      else if (goal) { const gx = goal.x - at.x, gz = goal.z - at.z, l = Math.hypot(gx, gz); if (l < (goal.then ? .3 : .08)) { const out = goal.out; goal = goal.then || null; if (out) { phase = 'out'; t = 0; } } else { const s = Math.min(SPEED, .5 + l * 2.6); vx = gx / l * s; vz = gz / l * s; } }
      const want = Math.hypot(vx, vz), step = Math.min(dt, .1);
      if (want > .05) { const nx = at.x + vx * step, nz = at.z + vz * step, ok = room.inside, toDoor = Math.hypot(nx - room.mouth.x, nz - room.mouth.z);
        // round the furniture: straight on, along one axis, or a step aside
        if (ok(nx, nz) || toDoor < .3) { at.x = nx; at.z = nz; } else { const l = want * step, a = Math.atan2(vz, vx); let done = false; for (const s of [.5, -.5, 1, -1, 1.5, -1.5]) { const u = at.x + Math.cos(a + s) * l, w = at.z + Math.sin(a + s) * l; if (ok(u, w)) { at.x = u; at.z = w; done = true; break; } } if (!done) goal = null; }
        turn(Math.atan2(vx, vz), dt * 11);
        if (push > 0 && toDoor < .34 && vx * (room.doorAt.x - at.x) + vz * (room.doorAt.z - at.z) > 0) { phase = 'out'; t = 0; } }
      speed += (want - speed) * Math.min(1, dt * 12); room.update(dt, time, at, reduced);
      const b = room.bedAt, by = Math.atan2(b.x - at.x, b.z - at.z), q = Math.atan2(Math.sin(by - at.yaw), Math.cos(by - at.yaw));
      return {x: at.x, y: ROOM_Y, z: at.z, yaw: at.yaw, moving: speed > .15, speed, state: {lookAt: Math.abs(q) < 1.9 && Math.hypot(b.x - at.x, b.z - at.z) < 2.6 ? {yaw: q, pitch: .18} : null}};
    },
  };
}
