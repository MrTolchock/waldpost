/* Little boats of bark on the bank of the brook: a piece of bark, a twig for a mast and a leaf for a sail. Fuchs sets one on
   the water, gives it a push and waves after it; it rocks along with the current, round the bends, until it is out of sight. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, mesh, part, trick, twig} from './common.js';
import {fbm} from '../noise.js';

const NEAR = [15, 2.5], BOATS = 3, SPEED = .62, WAY = 21, T = {taken: .75, turn: 1.1, set: 2.05, end: 8.6}, LONG = 7.4;

function boat(k) {
  const L = .6, W = .26, g = new THREE.PlaneGeometry(1, 1, 8, 16).rotateX(-Math.PI / 2), hull = [], under = g.clone();
  for (const [q, low] of [[g, 0], [under, 1]]) { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const s = p.getX(i) * 2, v = p.getZ(i) * 2, w = W * Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 2.6)) * (1 + .07 * Math.sin(v * 9 + k)); p.setXYZ(i, s * w * .5, s * s * .055 + v * v * .05 * (v > 0 ? 1.4 : .8) - low * .022 * (1 - s * s * .4), v * L / 2); } q.computeVertexNormals(); hull.push([q, low ? (x, y, z) => new THREE.Color('#5a4130').multiplyScalar(.6 + .9 * fbm(x * 60, z * 12)) : (x, y, z) => new THREE.Color('#b98552').multiplyScalar(.72 + .5 * fbm(x * 70, z * 9))]); }
  const sail = leaf(.42, .85, .22), sp = sail.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, sp.getY(i) + .03 * Math.sin(sp.getZ(i) / .42 * Math.PI)); sail.rotateX(-Math.PI / 2 + .12).rotateY(Math.PI + .25).translate(0, .06, .035);
  return mesh([...hull, [twig([[0, 0, 0], [.006, .26, .004], [-.004, .52, .012]], .0105, .006), '#6b4a2e'], [sail, (x, y) => new THREE.Color(['#d9a53c', '#c9742c', '#b9b04a'][k % 3]).multiplyScalar(.8 + .35 * fbm(x * 30, y * 30))]], 'bark boat');
}

export function barkBoats(c) {
  const terrain = c.world.terrain, near = {}, spot = terrain.streamAt(...NEAR, near), stream = spot.stream, first = spot.i, step = stream.len / stream.N, flow = i => stream.samples[Math.max(0, Math.min(stream.N, Math.round(i)))];
  const side = () => { const p = flow(first), l = Math.hypot(NEAR[0] - p.x, NEAR[1] - p.z); return [(NEAR[0] - p.x) / l, (NEAR[1] - p.z) / l]; }, [sx, sz] = side(), brim = spot.w / 2;
  const mid = flow(first), stand = {x: mid.x + sx * (brim + .62), z: mid.z + sz * (brim + .62)}, place = {x: stand.x + .55, z: stand.z - .35, up: .12, stand}, boats = [], paw = new THREE.Vector3(); let run = null, lastRing = 0;
  const lay = b => { const k = b.k; b.o.visible = true; b.way = -1; b.o.scale.setScalar(1); const x = place.x + [-.12, .3, .16][k], z = place.z + [.1, .22, -.26][k]; b.o.position.set(x, c.groundY(x, z) + .035, z); b.o.rotation.set(.1, [1.1, 2.3, .2][k], [.28, -.24, .2][k]); b.gone = false; };
  return {
    kind: 'boat', reach: .55, size: .55, at: [place.x, place.z], clear: [stand.x + .1, stand.z + .25, 1.5], places: [place],
    build(group) { for (let k = 0; k < BOATS; k++) { const b = {k, o: boat(k), way: -1, gone: false}; group.add(b.o); boats.push(b); lay(b); } },
    start() { const b = boats.find(q => !q.gone); if (!b) { run = {b: null}; return; } run = {b, from: b.o.position.clone(), turn: b.o.rotation.y}; },
    update(t, dt, reduced) {
      const b = run.b; if (!b || t > (reduced ? 3 : T.end)) return null; const p = flow(first + 2), l = Math.hypot(p.x - stand.x, p.z - stand.z), out = brim * .55, on = {x: mid.x + sx * out, z: mid.z + sz * out}, water = stream.level[first];
      if (b.way < 0) {
        if (t < T.taken * .5) return {state: trick('pickup', t / T.taken), yaw: Math.atan2(run.from.x - stand.x, run.from.z - stand.z)};
        b.gone = true; const set = ease(part(t, T.turn + .45, T.set)); if (c.gear.paw(paw)) { b.o.position.set(paw.x + (on.x - paw.x) * set, Math.max(water - .01, paw.y - .02 + (water - paw.y) * set), paw.z + (on.z - paw.z) * set); } else b.o.position.set(on.x, water, on.z);
        const q = flow(first + 6); b.yaw = Math.atan2(q.x - mid.x, q.z - mid.z); b.o.rotation.set(0, b.yaw, 0); if (t >= T.set) { b.way = 0; b.off = out; c.cue('plop', .8); c.drop(on.x, on.z, .7); place.off = boats.every(k => k.gone); }
      }
      const u = part(t, T.taken, T.end), at = b.o.position, look = Math.atan2(at.x - stand.x, at.z - stand.z), far = Math.min(1, 3.2 / Math.max(.1, Math.hypot(at.x - stand.x, at.z - stand.z)));
      return {state: t < T.taken ? trick('pickup', t / T.taken) : trick('launch', reduced ? .7 : part(t, T.taken, T.taken + LONG) ** .8), yaw: t < T.taken ? Math.atan2(run.from.x - stand.x, run.from.z - stand.z) : t < T.set ? Math.atan2(p.x - stand.x, p.z - stand.z) : look, look: {x: stand.x + (at.x - stand.x) * far * (.4 + .6 * u), z: stand.z + (at.z - stand.z) * far * (.4 + .6 * u), up: -.35}, tight: .6 * (1 - u)};
    },
    stop() { if (run?.b && run.b.way < 0 && run.b.gone) lay(run.b); run = null; },
    idle(dt, time, pos, {reduced}) {
      for (const b of boats) if (b.way >= 0) {
        const slow = .35 + .65 * ease(b.way / 1.5); b.way += dt * SPEED * slow; const i = first + b.way / step, k = Math.min(stream.N - 2, i), a = flow(k), d = flow(k + 5), dx = d.x - a.x, dz = d.z - a.z, l = Math.hypot(dx, dz) || 1, f = k - Math.floor(k), n = flow(k + 1);
        b.off += (Math.sin(b.way * .8) * .16 - b.off) * dt * .35; const x = a.x + (n.x - a.x) * f - dz / l * b.off * Math.sign(-dz * sx + dx * sz || 1), z = a.z + (n.z - a.z) * f + dx / l * b.off * Math.sign(-dz * sx + dx * sz || 1);
        const want = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(want - b.yaw), Math.cos(want - b.yaw)); b.yaw += turn * Math.min(1, dt * 1.1); const y = stream.level[Math.min(stream.N, Math.floor(k))], y2 = stream.level[Math.min(stream.N, Math.floor(k) + 4)];
        b.o.position.set(x, y + .012 + Math.sin(time * 2.6 + b.k) * .008, z); b.o.rotation.set(Math.sin(time * 2.1 + b.k) * .06 + Math.min(.5, (y - y2) * .8), b.yaw + Math.sin(time * .8) * .18, Math.sin(time * 1.7 + 1) * .08); b.o.scale.setScalar(1 - ease((b.way - WAY + 2) / 2));
        if (time - lastRing > .7 && b.way < WAY - 2) { lastRing = time; c.drop(x, z, .28); } if (b.way > WAY) { b.way = -1; b.o.visible = false; } }
      if (place.off && !reduced ? Math.hypot(pos.x - place.x, pos.z - place.z) > 20 : place.off && boats.every(b => b.way < 0)) this.renew();
    },
    renew() { place.off = false; for (const b of boats) if (b.gone && b.way < 0) lay(b); },
  };
}
