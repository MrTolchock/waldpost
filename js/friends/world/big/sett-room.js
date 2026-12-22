/* Inside Dachs' sett: a round, warm chamber under the old oak, for the child who wants to know what is down the hole.
   It lies far below the ground at the sett's own place (forest3d.js takes Fuchs there and back), so nothing of the
   forest has to be unloaded. A trodden floor, walls of earth with roots, a lantern, two badger cubs asleep in the hay,
   a shelf with Dachs' stores, a table, a few pale mushrooms, and the tunnel with a little daylight, which leads out.
   There is nothing to win or to do here. The chamber itself is burrow.js. The camera looks in from the south, where
   the wall is left out. */
import {THREE} from '../../../scene/materials.js';
import {characters} from '../../characters3d.js';
import {TAU, fbm, lerp} from '../noise.js';
import {createBurrow, ROOM_Y, RX, RZ, WALL, LAMP} from './burrow.js';

export function createSettRoom({x: cx, z: cz}) {
  const {group, r, R, C, tmp, add, at, tube, glow, lit, wall, lantern, finish, floorPlan, mouth, hall, doorAt} = createBurrow({x: cx, z: cz, name: 'sett', seed: 88}), N = new THREE.Vector3();

  /* roots along the wall and hanging from above */
  for (const [a, y0, y1, t] of [[-.35, 2.9, .6, .07], [-1.05, 2.95, 1.2, .06], [-1.95, 2.9, 1.5, .065], [-2.75, 2.8, .8, .05], [-.7, 2.95, 1.7, .04]]) { const w = (b, y) => { const v = y / WALL, k = wall(v) * .93; return [Math.cos(b) * RX * k, y, Math.sin(b) * RZ * k]; }, pts = []; for (let i = 0; i <= 5; i++) pts.push(w(a + Math.sin(i * 1.7 + a) * .09, lerp(y0, y1, i / 5))); tube(pts, t, .012, '#8a5d3a'); for (let j = 0; j < 2; j++) { const o = pts[2 + j]; tube([o, [o[0] * .97 + r(-.12, .12), o[1] - .25, o[2] * .95], [o[0] * .96 + r(-.2, .2), o[1] - .5, o[2] * .94]], .022, .005, '#9a6c46', 5); } }

  /* the bed: a nest of hay under the wall on the right, and a blanket */
  const BED = [1.62, -.85], straw = ['#e6c878', '#d6b05e', '#c99c4c', '#efd792'];
  { const g = new THREE.SphereGeometry(1, 40, 18, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.hypot(x, z), rim = .3 * Math.sin(Math.min(1, q * 1.05) * Math.PI) + .1; p.setXYZ(i, x * 1.12 * (1 + .06 * Math.sin(i * 7.3)), rim * (.85 + .3 * fbm(x * 4 + 2, z * 4)) * (q > .97 ? .1 : 1), z * .82 * (1 + .06 * Math.cos(i * 5.1))); } g.computeVertexNormals(); at(g, BED[0], 0, BED[1]); add(g, p => tmp.set('#d9b566').lerp(C('#a97f3c'), fbm(p.x * 9, p.z * 14))); }
  for (let k = 0; k < 170; k++) { const a = r(0, TAU), q = Math.sqrt(R()) * 1.12, x = BED[0] + Math.cos(a) * q * 1.08, z = BED[1] + Math.sin(a) * q * .82, y = .3 * Math.sin(Math.min(1, q) * Math.PI) + .1; add(at(new THREE.CylinderGeometry(.007, .009, r(.2, .42), 4).rotateZ(Math.PI / 2 + r(-.5, .5)).rotateY(r(0, 3)), x, q > 1 ? .03 : y, z), straw[k % 4]); }
  /* the lantern on a root, the shelf with stores, the table, a rug, mushrooms */
  tube([[.62, 2.95, -1.25], [.6, 2.6, -1.02], [LAMP.x, 2.2, LAMP.z]], .03, .012, '#8a5d3a');
  lantern();
  { const y = 1.12, z = -1.92, x0 = -.62; add(at(new THREE.BoxGeometry(1.3, .055, .3), x0, y, z), '#b07a48'); for (const s of [-.5, .5]) add(at(new THREE.BoxGeometry(.06, .2, .24), x0 + s, y - .12, z - .02), '#8a5a34');
    for (const [dx, c, h] of [[-.48, '#d98a1e', .2], [-.25, '#a8283a', .17], [-.02, '#5360b4', .19]]) { add(at(new THREE.CylinderGeometry(.078, .072, h, 16), x0 + dx, y + .03 + h / 2, z), c); add(at(new THREE.CylinderGeometry(.084, .084, .035, 16), x0 + dx, y + .045 + h, z), '#f0e2c2'); }
    for (let k = 0; k < 6; k++) add(at(new THREE.SphereGeometry(.052, 12, 9), x0 + .28 + (k % 3) * .1 - (k > 2 ? -.05 : 0), y + .08 + (k > 2 ? .08 : 0), z + .02), k % 2 ? '#c8412c' : '#d9a035'); }
  add(at(new THREE.CylinderGeometry(.42, .46, .36, 26), -.62, .17, -.62), p => p.y > .34 ? tmp.set(Math.floor(Math.hypot(p.x + .62, p.z + .62) * 16) % 2 ? '#d9ac74' : '#c4935a') : tmp.set('#7f5433')); add(at(new THREE.CylinderGeometry(.075, .06, .12, 16), -.5, .41, -.56), '#6f8f56'); add(at(new THREE.SphereGeometry(.1, 14, 10).scale(1.35, .7, 1), -.78, .41, -.66), '#c98f4e');
  for (const [x, z] of [[-1.05, -.3], [-.2, -.22]]) add(at(new THREE.CylinderGeometry(.16, .18, .2, 16), x, .09, z), '#a87646');
  { const g = new THREE.RingGeometry(.001, .8, 48, 20).rotateX(-Math.PI / 2).scale(1, 1, .66); add(at(g, .05, .035, .72), p => tmp.set(['#8a9a5a', '#c9b283', '#94683f', '#c9b283'][Math.min(3, Math.floor(Math.hypot(p.x - .05, (p.z - .72) / .66) * 4.95))])); }
  { const m = (x, z, h) => { const g1 = at(new THREE.CylinderGeometry(h * .13, h * .18, h, 10), x, h / 2, z), g2 = at(new THREE.SphereGeometry(h * .42, 14, 8, 0, TAU, 0, Math.PI / 2).scale(1, .75, 1), x, h * .9, z); glow(g1, [.55, .72, .62]); glow(g2, [.5, 1.05, .85]); }; for (const [x, z, h] of [[2.55, .35, .26], [2.38, .55, .17], [2.68, .62, .14], [-2.3, .3, .2], [-2.15, .5, .13]]) m(x, z, h); }

  const {mesh, flicker} = finish();

  /* the cubs: one curled up on its side, one asleep sitting, who wakes for a moment when Fuchs comes close */
  const cubs = [[BED[0] - .3, .13, BED[1] + .06, -.35, .1], [BED[0] + .34, .15, BED[1] - .1, -.5, -.22]].map(([x, y, z, yaw, roll]) => { const rig = characters.badger(.82); rig.group.position.set(x, y, z); rig.group.rotation.set(0, yaw, roll); group.add(rig.group); return {rig, awake: 0, met: false}; });
  { const g = new THREE.SphereGeometry(1, 72, 26, 0, TAU, 0, Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3), q = new THREE.Color(), n = g.attributes.normal, P = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); p.setXYZ(i, x * .82 * (1 + .04 * Math.sin(z * 9)), y * .27 + .02 * Math.sin(x * 11) * Math.cos(z * 9), z * .42); } g.computeVertexNormals(); at(g, BED[0] - .02, .19, BED[1] + .42); for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); const sq = (Math.floor(P.x * 5.5 + 40) + Math.floor(P.z * 6.5 + 40)) % 3; lit(P, N, tmp.set(['#6d86a0', '#d9c8a4', '#a8553e'][sq]), q); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, mesh.material); m.name = 'blanket'; group.add(m); group.userData.blanket = m; }

  const solids = [[-.62, -.62, .72], [BED[0], BED[1], 1.12], [-1.05, -.3, .3]];
  return {
    group, y: ROOM_Y, mouth, hall, inside: floorPlan(solids), solids, cubs, doorAt, gazeAt: new THREE.Vector3(cx + BED[0], ROOM_Y + .4, cz + BED[1]),
    floor: () => ROOM_Y + .01,
    update(dt, time, fox, reduced) {
      flicker(time, reduced); if (!reduced) group.userData.blanket.scale.y = 1 + .02 * Math.sin(time * 1.4);
      cubs.forEach((c, i) => { const p = c.rig.group.position, d = Math.hypot(cx + p.x - fox.x, cz + p.z - fox.z); if (i === 0 && d < 1.9 && !c.met) { c.met = true; c.awake = 4.2; } if (d > 2.6) c.met = false; c.awake = Math.max(0, c.awake - dt);
        const yaw = Math.atan2(fox.x - cx - p.x, fox.z - cz - p.z) - c.rig.group.rotation.y; c.rig.update(dt, c.awake > 0 ? {action: c.awake > 3.8 ? 'look' : c.awake > .6 ? 'hello' : 'sleep', lookAt: {yaw, pitch: -.2}, reduced} : {action: 'sleep', reduced}); });
    },
  };
}
