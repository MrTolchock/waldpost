/* Inside Dachs' sett: a round, warm chamber under the old oak, for the child who wants to know what is down the hole.
   It lies far below the ground at the sett's own place (forest3d.js takes Fuchs there and back), so nothing of the
   forest has to be unloaded. A trodden floor, walls of dug earth with the roots of the oak and a few stones in them, a
   lantern on a root, two badger cubs asleep in the hay, a plank with Dachs' stores, a tree stump for a table, a mat of
   reeds, and the tunnel with a little daylight, which leads out. There is nothing to win or to do here. The chamber
   itself and its light are burrow.js. The camera looks in from the south, where the wall is left out. */
import {THREE} from '../../../scene/materials.js';
import {characters} from '../../characters3d.js';
import {TAU, fbm, lerp, sstep} from '../noise.js';
import {createBurrow, ROOM_Y, RX, RZ, WALL, LAMP, DOOR} from './burrow.js';
import {craft, bake, lumpy, BARK, WOOD, EARTH, MOSS, HAY} from './craft.js';

export function createSettRoom({x: cx, z: cz, T}) {
  const {group, r, R, C, W, tmp, at, block, stump, wall, door, finish, floorPlan, mouth, hall, doorAt} = createBurrow({x: cx, z: cz, name: 'sett', seed: 88, T});
  const ROOT = ['#8b6f55', '#7a5f48', '#99795a'].map(C), root = (pts, r0, r1, o = {}) => W.limb(pts, r0, r1, BARK, ROOT[(R() * 3) | 0], {sides: 9, rough: .08, seed: R() * 90, ends: [null, 'soft'], ...o});

  /* the roots of the oak: they come in from above, run down the wall and into the floor, and fork; thin ones hang free */
  const on = (a, y, out = .95) => { const k = wall(Math.max(0, Math.min(.985, y / WALL))) * out; return [Math.cos(a) * RX * k, y, Math.sin(a) * RZ * k]; };
  for (const [a, drift, y0, y1, t] of [[-.42, -.2, 3.1, -.05, .13], [-1.02, .16, 3.15, .9, .085], [-1.62, -.22, 3.2, 1.62, .1], [-2.02, .1, 3.1, 1.85, .055], [-2.98, .18, 2.9, -.05, .11], [-.72, .14, 3.1, 1.5, .05], [-1.35, -.1, 3.2, 2.1, .06]]) {
    const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push(on(a + drift * u + Math.sin(i * 1.9 + a * 5) * .06, lerp(y0, y1, u), .955 + .02 * Math.sin(i * 2.3))); } root(pts, t, t * (y1 < 0 ? .75 : .12), {seg: 16});
    for (let j = 0; j < 3; j++) { const o = pts[1 + j], s = j % 2 ? 1 : -1, q = on(a + drift * (j + 2) / 6 + s * r(.12, .22), o[1] - r(.25, .5), .96), e = on(a + drift * (j + 2) / 6 + s * r(.2, .42), o[1] - r(.6, 1.05), .965); if (e[1] > .2) root([o, q, e], t * .42, .008, {sides: 6}); } }
  for (let k = 0; k < 26; k++) { const a = r(-Math.PI, .05), y = r(2.2, 3.1), p = on(a, y, .93), l = r(.18, .55); root([p, [p[0] * .985 + r(-.05, .05), y - l * .5, p[2] * .985], [p[0] * .97 + r(-.09, .09), y - l, p[2] * .97]], r(.008, .017), .003, {sides: 5}); }
  // stones the digging has laid bare
  for (let k = 0; k < 17; k++) { const a = r(-3.0, -.12), y = r(.15, 2.2), s = r(.07, .2), p = on(a, y, 1.0); if (Math.hypot(p[0] - door(0, .6, 0)[0], p[2] - door(0, .6, 0)[2]) < .95 && y < 1.5) continue; W.skin(at(lumpy(new THREE.SphereGeometry(s, 16, 11).scale(1.25, .8, .9), .2, 5, k).rotateY(r(0, 6)), ...p), WOOD, C(['#7d766b', '#8a8174', '#6c675f'][k % 3]), {}); }
  // two roots hold up the way out
  { const arch = (s, y) => { const a = Math.PI / 2 + s * 1.85; return door(Math.cos(a) * DOOR.w * 1.2, Math.max(-.05, DOOR.h * .5 + Math.sin(a) * DOOR.h * .66) + y, -.12); };
    for (const s of [-1, 1]) root(Array.from({length: 7}, (_, i) => arch(s * (1.05 - i / 6 * 1.35), Math.sin(i * 2.1 + s) * .02)), .115, .035, {seg: 14}); }

  /* the bed: a nest of hay under the wall on the right */
  const BED = [1.62, -.85], STRAW = ['#c9ad72', '#b99a5f', '#d6bd86', '#a98a54'].map(C);
  const heap = q => .02 + (.3 * Math.sin(Math.min(1, q * 1.02) * Math.PI) + .1) * sstep(1.02, .7, q);
  { const g = new THREE.SphereGeometry(1, 64, 26, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z), k = 1 + (fbm(Math.atan2(z, x) * 2.5 + 7, q * 3) - .5) * .16 + (q > .9 ? (fbm(x * 9, z * 9) - .5) * .16 : 0); p.setXYZ(i, x * 1.12 * k, heap(q) * (.75 + .5 * fbm(x * 5 + 2, z * 5)), z * .82 * k); } g.computeVertexNormals(); W.skin(at(g, BED[0], 0, BED[1]), HAY, (x, y, z) => tmp.set('#c2a56a').multiplyScalar(.8 + .4 * fbm(x * 3, z * 3)), {ao: (x, y) => .55 + .6 * sstep(.02, .3, y)}); }
  for (let k = 0; k < 270; k++) { const a = r(0, TAU), q = k % 3 ? Math.sqrt(R()) * 1.12 : r(.8, 1.12), x = BED[0] + Math.cos(a) * q * 1.08, z = BED[1] + Math.sin(a) * q * .82, y = q > 1 ? .03 : heap(q) + .02, d = r(0, TAU), l = r(.1, .22), up = r(-.02, .09); W.limb([[x - Math.cos(d) * l, y + (q > 1 ? 0 : r(-.02, .04)), z - Math.sin(d) * l], [x, y + r(.01, .03), z], [x + Math.cos(d) * l, y + (q > 1 ? .005 : up), z + Math.sin(d) * l]], .006, .004, WOOD, STRAW[k % 4], {sides: 3, seg: 2, rough: 0}); }
  block(BED[0], .02, BED[1], .55);

  /* the lantern on a root, the plank with the stores: it lies on two pegs */
  root([[.72, 3.12, -1.5], [.66, 2.66, -1.14], [.57, 2.36, -.97], [LAMP.x - .02, 2.2, LAMP.z], [LAMP.x + .06, 2.24, LAMP.z + .05]], .055, .017, {seg: 12});
  { const y = 1.12, z = -1.92, x0 = -.62, g = new THREE.BoxGeometry(1.36, .06, .32, 14, 1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setZ(i, p.getZ(i) + (p.getZ(i) > .1 ? (fbm(p.getX(i) * 4 + 3, 1) - .5) * .07 : 0)); p.setY(i, p.getY(i) + (fbm(p.getX(i) * 2, p.getZ(i) * 5) - .5) * .018); } g.computeVertexNormals(); W.skin(at(g, x0, y, z), WOOD, C('#9c7a56'), {axis: new THREE.Vector3(1, 0, 0), uvScale: [.3, 1.3]});
    for (const s of [-.47, .5]) W.limb([[x0 + s, y - .07, z - .22], [x0 + s + .01, y - .075, z + .13]], .035, .03, BARK, ROOT[0], {ends: [null, 'cut'], sides: 8});
    // jars of burnt clay with a cloth tied over them; a heap of small apples and nuts
    const jar = (x, h, q, c, cloth) => { const base = y + .03; W.skin(at(new THREE.LatheGeometry([[0, 0], [q * .72, 0], [q * .98, h * .3], [q, h * .55], [q * .74, h * .88], [q * .7, h * .93], [q * .82, h]].map(v => new THREE.Vector2(...v)), 20), x, base, z), WOOD, C(c), {ao: (a, b) => .6 + .4 * sstep(base, base + .06, b)}); const g2 = new THREE.SphereGeometry(q * .92, 20, 7, 0, TAU, 0, Math.PI / 2).scale(1, .42, 1), k = g2.attributes.position; for (let i = 0; i < k.count; i++) { const a = Math.atan2(k.getZ(i), k.getX(i)), e = 1 - k.getY(i) / (q * .39); k.setX(i, k.getX(i) * (1 + e * .07 * Math.sin(a * 9))); k.setZ(i, k.getZ(i) * (1 + e * .07 * Math.sin(a * 9))); } g2.computeVertexNormals(); W.skin(at(g2, x, base + h * .95, z), MOSS, C(cloth), {}); W.skin(at(new THREE.TorusGeometry(q * .78, .006, 5, 20).rotateX(Math.PI / 2), x, base + h * .93, z), WOOD, C('#8f7a55'), {}); };
    jar(x0 - .5, .21, .085, '#a8673f', '#d8ccb4'); jar(x0 - .27, .17, .075, '#8a5a42', '#a5907a'); jar(x0 - .05, .2, .08, '#b98a5c', '#8f9a8a');
    for (let k = 0; k < 7; k++) { const q = r(.043, .054), top = k > 4; W.skin(at(new THREE.SphereGeometry(q, 14, 10).scale(1, .9, 1), x0 + .24 + (top ? .06 + (k - 5) * .1 : k * .09), y + .03 + q * .9 + (top ? .075 : 0), z + (top ? .01 : r(-.03, .04))), WOOD, (a, b, c) => tmp.set('#a9493a').lerp(C('#b59a4e'), sstep(.35, .7, fbm(a * 12 + k * 3, b * 12))), {uvScale: [.2, .1]}); }
    block(x0, y, z, .22); block(x0 - .45, y, z, .16); block(x0 + .4, y, z, .16); }

  /* a stump for a table, with a mug and a loaf; two smaller ones to sit on */
  stump(-.62, -.62, .43, .36, C('#7d6654')); stump(-1.08, -.2, .165, .2, C('#8a725e')); stump(-.16, -.16, .175, .21, C('#75604f'));
  W.skin(at(new THREE.LatheGeometry([[0, .01], [.058, 0], [.066, .06], [.072, .125], [.064, .125], [.058, .05], [0, .04]].map(v => new THREE.Vector2(...v)), 18), -.48, .37, -.56), WOOD, C('#8f8f78'), {});
  { const g = lumpy(new THREE.SphereGeometry(.1, 20, 14).scale(1.4, .72, 1), .1, 9, 2); W.skin(at(g, -.78, .425, -.66), WOOD, (x, y, z) => tmp.set('#b98a56').lerp(C('#e2c79a'), sstep(.03, .0, Math.abs(((x + .78) * 14 + (z + .66) * 5) % 1 - .5) * .1) * sstep(.45, .48, y)), {uvScale: [.3, .3]}); }

  /* a mat plaited of reeds, long used */
  { const g = new THREE.RingGeometry(.001, .82, 72, 30).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z), a = Math.atan2(z, x), e = 1 + .02 * Math.sin(a * 17) * sstep(.6, .82, q); p.setXYZ(i, x * e, .03 + .008 * Math.abs(Math.sin(q * 38)) + .01 * fbm(x * 3, z * 3), z * .68 * e); } g.computeVertexNormals(); W.skin(at(g, .05, 0, .72), HAY, (x, y, z) => { const q = Math.hypot(x - .05, (z - .72) / .68), k = Math.floor(q * 11); return tmp.set(k === 7 || k === 5 ? '#74765a' : '#b5a57c').multiplyScalar(.86 + .22 * Math.abs(Math.sin(q * 38))); }, {}); }
  /* a few mushrooms where the wall is damp; crumbs of earth and dry leaves on the floor */
  for (const [x, z, h] of [[2.55, .3, .2], [2.42, .47, .14], [2.63, .52, .1], [-2.32, .28, .15], [-2.2, .43, .1]]) { W.limb([[x, -.01, z], [x + h * .08, h * .5, z], [x, h, z]], h * .12, h * .09, WOOD, C('#cdbda0'), {sides: 7}); W.skin(at(new THREE.SphereGeometry(h * .42, 16, 8, 0, TAU, 0, Math.PI * .55).scale(1, .62, 1), x, h * .92, z), WOOD, (a, b, c) => tmp.set('#8a6446').lerp(C('#b99b78'), sstep(h * .25, h * .42, Math.hypot(a - x, c - z))), {uvScale: [.3, .2]}); }
  for (let k = 0; k < 60; k++) { const a = r(0, TAU), q = r(.35, .97), x = Math.cos(a) * RX * q, z = Math.sin(a) * RZ * q, s = r(.012, .04); if (Math.hypot(x - BED[0], z - BED[1]) < 1.1) continue; W.skin(at(lumpy(new THREE.SphereGeometry(s, 7, 5).scale(1.2, .8, 1), .3, 20, k), x, .012 + .1 * q ** 4, z), EARTH, C('#8a6b4e'), {}); }
  for (let k = 0; k < 14; k++) { const [x, , z] = door(r(-.6, .6), 0, r(-1.3, .1)), g = new THREE.CircleGeometry(r(.05, .08), 7).scale(1, .55, 1).rotateX(-Math.PI / 2 + r(-.25, .25)).rotateY(r(0, 6)); W.skin(at(g, x, .035 + r(0, .02), z), WOOD, C(['#9a6a3c', '#7f5a38', '#b08a4e'][k % 3]), {}); }

  const {material, light, flicker} = finish();

  /* the cubs: one curled up on its side, one asleep sitting, who wakes for a moment when Fuchs comes close */
  const cubs = [[BED[0] - .3, .13, BED[1] + .06, -.35, .1], [BED[0] + .34, .15, BED[1] - .1, -.5, -.22]].map(([x, y, z, yaw, roll]) => { const rig = characters.badger(.82); rig.group.position.set(x, y, z); rig.group.rotation.set(0, yaw, roll); group.add(rig.group); return {rig, awake: 0, met: false}; });
  // their blanket of undyed wool, with two woven stripes; it breathes with them
  { const g = new THREE.SphereGeometry(1, 96, 34, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), fold = .018 * Math.sin(x * 9 + z * 3) + .02 * Math.sin(x * 4 - z * 7), hem = 1 - y; p.setXYZ(i, x * .84 * (1 + hem * .05 * Math.sin(Math.atan2(z, x) * 11)), Math.max(.004, y * .27 + fold * (.4 + y)), z * .44 * (1 + hem * .05 * Math.sin(Math.atan2(z, x) * 9 + 1))); } g.computeVertexNormals(); at(g, BED[0] - .02, .19, BED[1] + .42);
    const B = craft().skin(g, MOSS, (x, y, z) => { const s = Math.abs(x - BED[0] + .02); return tmp.set(s > .56 && s < .64 || s > .7 && s < .73 ? '#7a5b49' : '#c4b59b'); }, {}), m = new THREE.Mesh(bake(B.geometry(), light), material); m.name = 'blanket'; group.add(m); group.userData.blanket = m; }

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
