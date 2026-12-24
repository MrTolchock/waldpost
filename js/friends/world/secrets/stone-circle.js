/* The circle of old stones by the meadow (built by big/wonders.js). A tap on one of them and Fuchs hops up, and from there
   from stone to stone all the way round. Every stone hums its own note when he lands on it, so where he starts makes another
   tune. */
import {THREE} from '../../../scene/materials.js';
import {TAU, part, trick} from './common.js';

// He walks up from outside: the stones stand too close together for a way in between them.
const COUNT = 6, RING = 2.5, HOP = .92, FIRST = .5, AIR = [.24, .8], JOY = 1.7;

export function stoneCircle(c) {
  const w = c.world.layout.WONDERS.find(o => o.kind === 'stones'), g = c.groundY, ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3(), places = Array.from({length: COUNT}, (_, k) => { const a = k / COUNT * TAU + .3; return {k, a, x: w.x + Math.cos(a) * RING, z: w.z + Math.sin(a) * RING, stand: {x: w.x + Math.cos(a) * (RING + 1.15), z: w.z + Math.sin(a) * (RING + 1.15)}, up: .8, top: null}; }); let run = null;
  /** How high the top of a stone is: measured on the stone that stands there. */
  function top(p) { if (p.top != null) return p.top; const site = c.scene.getObjectByName?.('landmarks ' + w.id); if (site) { site.updateMatrixWorld(true); ray.set(from.set(p.x, g(p.x, p.z) + 4, p.z), down); const hit = ray.intersectObject(site, true)[0]; if (hit && hit.point.y > g(p.x, p.z) + .4) return p.top = hit.point.y - .03; } return g(p.x, p.z) + 1.2; }
  return {
    kind: 'circle', reach: 1.15, size: .75, at: [w.x, w.z], places,
    build() {},
    start(p, x, z) {
      // the way round on which he looks at the child longer first: towards the south
      const way = Math.cos(p.a) > 0 ? 1 : -1, stops = Array.from({length: COUNT}, (_, i) => { const q = places[(p.k + way * i + COUNT * 2) % COUNT]; return {x: q.x, z: q.z, y: top(q), k: q.k}; }), last = stops[COUNT - 1], l = 1 + 1.35 / RING, end = {x: w.x + (last.x - w.x) * l, z: w.z + (last.z - w.z) * l}; end.y = g(end.x, end.z);
      run = {way: [{x, z, y: g(x, z)}, ...stops, end], landed: 0};
    },
    update(t, dt, reduced) {
      const {way} = run, n = way.length - 1;
      if (reduced) { if (!run.landed) { run.landed = 1; c.cue('hum' + way[1].k); } return t > 2.4 ? null : {state: trick('listen', t / 2.4), yaw: Math.atan2(way[1].x - way[0].x, way[1].z - way[0].z)}; }
      const i = Math.min(n - 1, Math.floor(t / HOP)), u = Math.min(1, t / HOP - i), a = way[i], b = way[i + 1], k = part(u, ...AIR), over = t > n * HOP; if (t > n * HOP + JOY) return null;
      const done = i + (u >= AIR[1] ? 1 : 0); if (done > run.landed) { run.landed = done; const s = way[done]; if (s.k != null) { c.cue('hum' + s.k); c.puff(s.x, s.y, s.z, 3); } else c.cue('knock', .4); }
      const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k, y = a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * (FIRST + Math.max(0, b.y - a.y) * .25);
      if (over) return {state: {action: 'gesture', gesture: 'cheer', u: part(t, n * HOP, n * HOP + JOY)}, yaw: .2, at: {x: b.x, y: b.y, z: b.z}, flat: true, pos: {x: b.x, z: b.z}, look: {x: b.x, z: b.z, up: 0}, tight: .5};
      return {state: trick('hopin', u), yaw: Math.atan2(b.x - a.x, b.z - a.z), at: {x, y, z}, flat: true, look: {x: w.x + (x - w.x) * .6, z: w.z + (z - w.z) * .6, up: .3}, tight: .15};
    },
    stop() { run = null; }, idle() {}, renew() {},
  };
}
