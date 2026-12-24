/* A heap of dry beech leaves that the wind has blown together under the trees. Fuchs jumps in head first, only his tail
   looks out; then he comes up in the middle of it and throws the leaves into the air. They sail down and lie about, until
   the wind has gathered them again another time. */
import {THREE} from '../../../scene/materials.js';
import {AUTUMN, TAU, ease, leaf, lumpy, mesh, painted, part, trick} from './common.js';
import {fbm, rng} from '../noise.js';

const WIDE = 1.45, HIGH = .66, COUNT = 720, T = {low: .95, land: 1.45, up: 3.5, out: 6.1, end: 7.4};

export function leafPile(c, AT = [-12.5, 18]) {
  const R = rng(18), place = {x: AT[0], z: AT[1], up: .35}, leaves = []; let heap = null, mound = null, run = null, open = 0, lastRustle = 0;
  const m = new THREE.Matrix4(), s = new THREE.Vector3(), e = new THREE.Euler(), q = new THREE.Quaternion(), white = new THREE.Color('#fff');
  const high = r => HIGH * Math.max(0, 1 - (r / WIDE) ** 2) ** 1.25;
  const set = o => { m.compose(o.at, q.setFromEuler(e.set(o.rx, o.ry, o.rz)), s.setScalar(o.size)); heap.setMatrixAt(o.i, m); };
  const rest = o => { o.at.set(o.hx, c.groundY(o.hx, o.hz) + high(o.hr) * (.9 + .16 * o.k) + .02, o.hz); o.rx = o.hrx; o.rz = o.hrz; o.fly = false; };
  /** They fly up round (x, z): those within `reach`, up to `share` of them. */
  function toss(x, z, reach, share, up, dx = 0, dz = 0) { for (const o of leaves) { const d = Math.hypot(o.at.x - x, o.at.z - z); if (d > reach || Math.random() > share) continue; const a = Math.atan2(o.at.z - z, o.at.x - x) + (Math.random() - .5), k = .5 + Math.random() * .8; o.fly = true; o.v.set(Math.cos(a) * k * 1.3 + dx, up * (.45 + .75 * Math.random()), Math.sin(a) * k * 1.3 + dz); o.w = 3 + Math.random() * 7; o.n = Math.random() * 9; } }
  return {
    kind: 'leaves', reach: 1.75, size: 1.1, at: AT, clear: [...AT, WIDE], places: [place],
    build(group) {
      const y = c.groundY(...AT), g = lumpy(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), .05, 3, 4).scale(WIDE * .93, HIGH * .9, WIDE * .93); mound = mesh([[g, (x, yy, z) => new THREE.Color('#7d4f28').lerp(new THREE.Color('#b0752f'), Math.max(0, fbm(x * 13, z * 13) * 2.4 - 1)).multiplyScalar(.42 + .85 * fbm(x * 21, z * 21 + yy * 5))]], 'leaf heap'); mound.position.set(AT[0], y - .02, AT[1]); group.add(mound);
      heap = new THREE.InstancedMesh(leaf(.27, .64, .3), painted(), COUNT); heap.name = 'leaves of the heap'; heap.boundingSphere = new THREE.Sphere(new THREE.Vector3(AT[0], y, AT[1]), 7); heap.receiveShadow = true; heap.castShadow = false; group.add(heap);
      for (let i = 0; i < COUNT; i++) { const out = i > COUNT * .84, r = out ? WIDE * (.95 + R() * .75) : WIDE * Math.sqrt(R()) * .99, a = R() * TAU, slope = r < WIDE ? high(Math.max(0, r - .1)) - high(r + .1) : 0;
        const o = {i, hr: r, hx: AT[0] + Math.cos(a) * r, hz: AT[1] + Math.sin(a) * r, k: R(), hrx: (R() - .5) * .8 + Math.sin(a) * slope * 2.2, hrz: (R() - .5) * .8 - Math.cos(a) * slope * 2.2, ry: R() * TAU, size: .75 + R() * .5, at: new THREE.Vector3(), v: new THREE.Vector3(), fly: false}; leaves.push(o); rest(o); set(o);
        heap.setColorAt(i, white.set(AUTUMN[Math.floor(R() * AUTUMN.length)]).multiplyScalar(.85 + R() * .4)); }
    },
    start(p, x, z) { const l = Math.hypot(p.x - x, p.z - z) || 1; run = {x, z, dx: (p.x - x) / l, dz: (p.z - z) / l, step: 0}; },
    update(t, dt, reduced) {
      const yaw = Math.atan2(run.dx, run.dz), floor = c.groundY(run.x, run.z), mid = c.groundY(...AT), look = {x: AT[0], z: AT[1]};
      if (reduced) { if (!run.step) { run.step = 1; c.cue('dryleaves'); } return t > 2.5 ? null : {state: trick('popup', .3), yaw: .2, at: {x: AT[0], y: mid - .2, z: AT[1]}, flat: true, look}; }
      if (t > T.end) return null;
      if (t < T.low) return {state: trick('wriggle', t / T.low), yaw, at: {x: run.x, y: floor, z: run.z}, flat: true, look};
      if (t < T.land) { const u = part(t, T.low, T.land); return {state: trick('headlong', u), yaw, at: {x: run.x + (AT[0] - run.dx * .3 - run.x) * u, y: floor + (mid - .2 - floor) * u + Math.sin(u * Math.PI) * .85, z: run.z + (AT[1] - run.dz * .3 - run.z) * u}, flat: true, look}; }
      if (run.step < 1) { run.step = 1; place.off = true; open = 1; toss(...AT, WIDE, .55, 3.4, run.dx * .8, run.dz * .8); c.cue('dryleaves', 1.5); }
      if (t < T.up) { if (t > 2 + run.step * .45 && run.step < 4) { run.step++; toss(AT[0], AT[1], .8, .16, 1.7); c.cue('dryleaves', .8); } return {state: trick('burrowed', 1), yaw, at: {x: AT[0] - run.dx * .3, y: mid - .12, z: AT[1] - run.dz * .3}, flat: true, look}; }
      if (run.step < 5) { run.step = 5; toss(...AT, 1.1, .5, 3); c.cue('dryleaves', 1.3); }
      if (t > T.up + 1.35 && run.step < 6) { run.step = 6; toss(...AT, 1.3, .75, 4.4); c.cue('dryleaves', 1.3); }
      const u = part(t, T.up, T.out), rise = ease(part(t, T.up, T.up + .35)), front = .15;
      if (t < T.out) return {state: trick('popup', u), yaw: front, at: {x: AT[0] - run.dx * .3 * (1 - rise), y: mid - .24 + .1 * rise, z: AT[1] - run.dz * .3 * (1 - rise)}, flat: true, look};
      return {state: {action: 'gesture', gesture: 'giggle', u: part(t, T.out, T.end)}, yaw: front, at: {x: AT[0], y: mid - .14 * (1 - part(t, T.out, T.out + .4)), z: AT[1]}, flat: true, pos: {x: AT[0], z: AT[1]}, look};
    },
    stop() { run = null; },
    idle(dt, time, pos, {moving, reduced}) {
      let moved = false; const d = Math.hypot(pos.x - AT[0], pos.z - AT[1]);
      // he can also just wade through it
      if (!run && moving && d < WIDE * 1.1 && !reduced && time - lastRustle > .3) { lastRustle = time; toss(pos.x, pos.z, .55, .4, 1.6); open = Math.max(open, .5); place.off = false; c.cue('dryleaves', .6); }
      const flat = 1 - .62 * open, sinks = Math.abs(flat - mound.scale.y) > .002; mound.scale.y += (flat - mound.scale.y) * Math.min(1, dt * 5);
      if (sinks) { moved = true; for (const o of leaves) if (!o.fly) { o.at.y = c.groundY(o.at.x, o.at.z) + high(Math.hypot(o.at.x - AT[0], o.at.z - AT[1])) * mound.scale.y * (.9 + .16 * o.k) + .02; set(o); } }
      for (const o of leaves) if (o.fly) { moved = true; o.v.y -= 5.5 * dt; const drag = Math.exp(-dt * 1.9); o.v.x *= drag; o.v.z *= drag; if (o.v.y < -.75) o.v.y += (-.75 - o.v.y) * Math.min(1, dt * 9); const down = o.v.y < 0 ? 1 : .2; o.at.x += (o.v.x + Math.sin(time * 3.2 + o.n) * .55 * down) * dt; o.at.y += o.v.y * dt; o.at.z += (o.v.z + Math.cos(time * 2.7 + o.n) * .4 * down) * dt; o.rx += Math.sin(time * 3 + o.n) * o.w * dt * .6; o.rz += Math.cos(time * 2.4 + o.n) * o.w * dt * .6; o.ry += o.w * .25 * dt;
        const r = Math.hypot(o.at.x - AT[0], o.at.z - AT[1]), floor = c.groundY(o.at.x, o.at.z) + high(r) * mound.scale.y * .95 + .025; if (o.at.y < floor && o.v.y < 0) { o.at.y = floor; o.fly = false; o.rx = (o.k - .5) * .7; o.rz = (o.size - 1) * 1.2; } set(o); }
      if (!run && place.off && !moved) place.off = false;   // he may jump in again
      if (open && d > 22) { open = 0; for (const o of leaves) { rest(o); set(o); } moved = true; }
      if (moved) heap.instanceMatrix.needsUpdate = true;
    },
    renew() { open = 0; place.off = false; for (const o of leaves) { rest(o); set(o); } heap.instanceMatrix.needsUpdate = true; },
  };
}
