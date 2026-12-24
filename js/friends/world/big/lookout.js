/* The hollow of the Eule's old tree, high up: Fuchs has climbed the rope ladder and stands at a second hole on the far
   side, from which he looks north over the tree tops to the Rock, the waterfall and the snowy peak. Unlike the rooms
   under the ground this one stands in the forest itself, so what he sees is the real wood at the real time of day.
   Inside: old wood with its long fibres and cracks (craft.js), a rim the weather has worn smooth, a nest of twigs, moss
   and feathers with a sleepy owlet, and the ladder that leads down again. The only light is the day in the hole, worked
   out once per corner; the shadow of the rim, the nest and the ladder is in it. */
import {THREE} from '../../../scene/materials.js';
import {characters} from '../../characters3d.js';
import {TAU, rng, fbm, lerp, clamp, sstep} from '../noise.js';
import {craft, roomMaterial, bake, lumpy, BARK, STICK, WOOD, EARTH, MOSS, HAY} from './craft.js';

const HX = 1.85, HY = 1.22, MID = 1.52, WALL = -.75;   // the hole: half-width, half-height, height of its middle, and how far in front of the room's middle it is

export function createLookout({x: cx, y: Y, z: cz, T}) {
  const group = new THREE.Group(), R = rng(63), r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), D = new THREE.Vector3(), O = new THREE.Vector3(), tmp = new THREE.Color(), W = craft(), Z = new THREE.Vector3(0, 0, 1);
  group.name = 'hollow room'; group.position.set(cx, Y, cz); group.visible = false;
  const blocks = [], block = (x, y, z, q) => blocks.push([x, y, z, q]);
  /** Daylight falls in through the hole, from seven places in it, so that shadows are soft; the rest is brown half-light. */
  const SKY = [[0, .55], [-.6, .3], [.6, .3], [-.35, -.35], [.35, -.35], [-.85, -.05], [.85, -.05]].map(([u, v]) => [u * HX, MID + v * HY, WALL - .5]);
  function light(p, n, o) {
    let k = 0, lx = 0, ly = 0, lz = 0, open = 1;
    for (const [x, y, z, q] of blocks) { O.set(x - p.x, y - p.y, z - p.z); const d = O.length(); if (d < q * 1.02 || d > q * 3.4) continue; open *= 1 - .85 * q * q / (d * d) * Math.max(0, O.dot(n) / d); }
    for (const [x, y, z] of SKY) { D.set(x - p.x, y - p.y, z - p.z); const d = D.length(); D.divideScalar(d); let e = Math.max(0, D.dot(n) * .82 + .18) / (1 + d * d * .24); if (p.z > WALL + .1) e *= .35 + .65 * sstep(.02, .5, -D.z); for (const [a, b, c, q] of blocks) { O.set(a - p.x, b - p.y, c - p.z); const s = O.lengthSq(); if (s < q * q * 1.15) continue; const t = O.dot(D); if (t <= 0 || t >= d) continue; e *= lerp(1, sstep(q * .5, q * 1.4, Math.sqrt(Math.max(0, s - t * t))), .8); } k += e; lx += D.x * e; ly += D.y * e; lz += D.z * e; }
    k *= .5; const low = (.2 + .07 * n.y) * open; o.gl[0] = o.gl[1] = o.gl[2] = 0; o.day[0] = low * 1.05 + k * 1.0; o.day[1] = low * .84 + k * .97; o.day[2] = low * .68 + k * .9; o.ld[0] = lx; o.ld[1] = ly + .05; o.ld[2] = lz; o.ld[3] = 1;
  }
  const wood = (u, v) => tmp.set('#967659').lerp(C('#64493a'), clamp((fbm(u * 1.6, v * .5) - .35) * 1.6, 0, .8));
  const wave = a => 1 + (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2) - .5) * .2 + .012 * Math.sin(a * 5 + 1) + (fbm(Math.cos(a) * 6 + 2, Math.sin(a) * 6) - .5) * .07;

  /* the wall round the hole, in one piece with its rim: from the worn edge outside, over the lip, back past the camera on
     every side. Long ribs and cracks run through it, as rot leaves them */
  { const seg = 220, rings = 40, p = [], uv = [], I = [];
    for (let k = 0; k <= rings; k++) for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, t = k / rings, ca = Math.cos(a), sa = Math.sin(a), lump = wave(a); let grow, z;
      if (t < .22) { const q = t / .22, b = lerp(-.62, .5, q) * Math.PI; grow = .17 * (1 - Math.cos(b)) - .0; z = WALL + .02 + Math.sin(b) * .2 - .02; } else { const q = (t - .22) / .78; grow = .17 + q * q * 3.5 * .9 + q * .55; z = WALL + .2 + (q ** 1.6) * 6.2; }
      const q = Math.max(0, (t - .22) / .78), rib = q > 0 ? (.07 * Math.sin(a * 11 + fbm(a * 3, q * 2) * 6) * sstep(0, .25, q) + (fbm(a * 7, q * 5) - .5) * .22 * sstep(0, .2, q) - .16 * sstep(.8, 1, Math.sin(a * 5 + 2 + q))) * (1 + q) : 0, wide = 1 + (grow - rib * .5) / 1.1;
      p.push(ca * HX * lump * lerp(1, wide, .82), MID + sa * HY * lump * wide, z); uv.push(a * 2.7, (z * .8 + grow) * 1.3); }
    for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal, m = (rings - 6) * (seg + 1) + 30; if (n.getX(m) * p[m * 3] + n.getY(m) * (p[m * 3 + 1] - MID) > 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    W.skin(g, BARK, (x, y, z) => { const rim = sstep(.55, .0, z - WALL); return wood(Math.atan2(y - MID, x) * 2.4, z * 1.4).lerp(C('#a48b6d'), rim * .6); }, {axis: Z, ao: (x, y, z) => { const a = Math.atan2(y - MID, x), crack = sstep(.62, .8, Math.sin(a * 17 + fbm(a * 4, z) * 7)) * sstep(.1, .5, z - WALL); return (.55 + .45 * sstep(4.5, .4, z)) * (1 - .4 * crack); }, moss: (x, y, z) => sstep(1.05, .55, y) * sstep(.75, .1, z - WALL) * 1.0 * sstep(.35, .6, fbm(x * 2.2 + 3, z * 4 + 2))}); }
  /* the floor: crumbled wood and earth, with a round opening on the left for the ladder */
  const HATCH = [-1.5, .62, .4];
  { const g = new THREE.PlaneGeometry(6.4, 4.6, 110, 80).rotateX(-Math.PI / 2).translate(0, 0, 1.45), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x - HATCH[0], z - HATCH[1]); p.setY(i, (fbm(x * 1.7, z * 1.7) - .5) * .1 + (fbm(x * 6, z * 6) - .5) * .03 - .02 + .05 * sstep(.2, .02, Math.abs(d - HATCH[2] - .06)) - .5 * sstep(HATCH[2] + .02, HATCH[2] - .1, d)); } g.computeVertexNormals();
    W.skin(g, EARTH, (x, y, z) => wood(x * 1.2, z * 3).lerp(C('#a1825f'), .45).lerp(C('#130c08'), sstep(HATCH[2] + .0, HATCH[2] - .06, Math.hypot(x - HATCH[0], z - HATCH[1]))), {ao: (x, y, z) => 1 - .97 * sstep(HATCH[2] + .02, HATCH[2] - .08, Math.hypot(x - HATCH[0], z - HATCH[1]))}); }
  // the top of the rope ladder, tied to a peg in the wall
  const ROPE = C('#b7a27c'), rope = (pts, w) => W.limb(pts, w, w, STICK, ROPE, {sides: 8, seg: 24, rough: .14, seed: w * 100});
  for (const s of [-.17, .17]) rope([[HATCH[0] + s, -.2, HATCH[1] - .12], [HATCH[0] + s, .14, HATCH[1] - .34], [HATCH[0] + s * .8 - .1, .72, HATCH[1] - .72], [HATCH[0] - .24 + s * .15, 1.22, HATCH[1] - 1.0]], .023);
  W.limb([[HATCH[0] - .5, 1.28, HATCH[1] - 1.22], [HATCH[0] - .08, 1.23, HATCH[1] - .94]], .05, .04, STICK, C('#8d7257'), {sides: 9, ends: [null, 'gnawed']});
  for (const [y, z, x] of [[.16, -.33, 0], [.5, -.58, -.05]]) { W.limb([[HATCH[0] + x - .27, y, HATCH[1] + z], [HATCH[0] + x + .27, y + .015, HATCH[1] + z + .01]], .034, .03, STICK, C('#9a7f63'), {sides: 9, ends: ['cut', 'cut'], seed: y}); for (const s of [-1, 1]) W.skin(new THREE.TorusGeometry(.037, .014, 6, 12).rotateY(Math.PI / 2).translate(HATCH[0] + x + s * .17, y, HATCH[1] + z), STICK, ROPE, {}); }

  /* the nest: twigs laid round and round, moss between them, soft down in the middle */
  const NEST = [1.42, .42];
  W.skin(lumpy(new THREE.TorusGeometry(.42, .15, 12, 48).rotateX(Math.PI / 2), .06, 4, 2).scale(1, .9, .85).translate(NEST[0], .12, NEST[1]), MOSS, (x, y, z) => tmp.set('#7c8a4c').lerp(C('#8a7050'), sstep(.4, .65, fbm(x * 7, z * 7 + y * 5))), {ao: (x, y) => .5 + .5 * sstep(0, .2, y)});
  W.skin(new THREE.SphereGeometry(.38, 26, 9, 0, TAU, 0, Math.PI / 2).scale(1, -.22, .85).translate(NEST[0], .2, NEST[1]), HAY, C('#cfbd98'), {ao: .8});
  for (let k = 0; k < 130; k++) { const a = r(0, TAU), q = r(.33, .6), l = r(.14, .3), h = .2 + .1 * (1 - Math.abs(q - .44) / .16) + r(-.1, .06), f = (b, up) => [NEST[0] + Math.cos(b) * (q + r(-.03, .03)), Math.max(.03, h + up), NEST[1] + Math.sin(b) * (q + r(-.03, .03)) * .85]; const w = r(.005, .013); W.limb([f(a, 0), f(a + l, r(.01, .04)), f(a + l * 2, r(-.02, .05))], w, w * .5, STICK, C(['#8a7058', '#a18a70', '#6f5844', '#b09b80'][k % 4]), {sides: 5, seg: 4, ends: [null, k % 3 ? null : 'gnawed'], seed: k}); }
  block(NEST[0], .1, NEST[1], .42); block(HATCH[0], .3, HATCH[1] - .45, .12);
  // feathers it has lost: a quill with a soft, banded vane
  for (const [x, z, a, s] of [[.55, .95, .4, 1], [-.55, 1.15, 2.2, .8], [.95, .05, 1.2, .7], [-.2, .35, 5, .9]]) { const g = new THREE.PlaneGeometry(.34, 1, 16, 2).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getX(i) / .34 + .5, w = .048 * Math.sin(Math.PI * clamp(t * 1.02, 0, 1) ** .7) + .002; p.setXYZ(i, p.getX(i) * s, .05 + .03 * t * t - Math.abs(p.getZ(i)) * .012, p.getZ(i) * 2 * w * s); } g.computeVertexNormals(); g.rotateY(a).translate(x, 0, z); const ca = Math.cos(a), sa = Math.sin(a); W.skin(g, WOOD, (px, py, pz) => { const t = ((px - x) * ca - (pz - z) * sa) / s; return tmp.set(Math.sin(t * 60) > .2 ? '#cbb492' : '#8f7052'); }, {uvScale: [.2, .1]}); }
  // crumbs of wood and dry leaves the wind has blown in
  for (let k = 0; k < 40; k++) { const x = r(-2.2, 2.2), z = r(-.35, 1.9); if (Math.hypot(x - HATCH[0], z - HATCH[1]) < .5 || Math.hypot(x - NEST[0], z - NEST[1]) < .6) continue; if (k % 4) W.skin(new THREE.BoxGeometry(r(.03, .09), .012, r(.012, .03)).rotateY(r(0, 6)).translate(x, .03, z), WOOD, C(['#a5835c', '#7d5f45'][k % 2]), {uvScale: [.1, .1]}); else W.skin(new THREE.CircleGeometry(r(.05, .075), 7).scale(1, .55, 1).rotateX(-Math.PI / 2 + r(-.3, .3)).rotateY(r(0, 6)).translate(x, .05, z), WOOD, C(['#a06c3a', '#7f5a38', '#b48f52'][k % 3]), {}); }

  const mesh = new THREE.Mesh(bake(W.geometry(), light), roomMaterial(T)); mesh.name = 'hollow'; mesh.frustumCulled = false; group.add(mesh);

  const owlet = characters.owl(.62); owlet.group.position.set(NEST[0], .13, NEST[1]); owlet.group.rotation.y = -.35; group.add(owlet.group); let awake = 0, met = false;
  const EVENING = new THREE.Color(.72, .5, .42), DAY = new THREE.Color(1, 1, 1);
  return {
    group, y: Y, open: true, facing: Math.PI, doorSize: .55, owlet,
    view: {up: 2.15, back: 4.1, look: .98, ahead: 3},
    mouth: {x: cx + HATCH[0] + .5, z: cz + HATCH[1] + .1}, hall: {x: cx + .3, z: cz + .02}, doorAt: new THREE.Vector3(cx + HATCH[0], Y + .15, cz + HATCH[1]), gazeAt: new THREE.Vector3(cx + NEST[0], Y + .5, cz + NEST[1]),
    inside(x, z) { const u = x - cx, w = z - cz; return u > -1.15 && u < 1.0 && w > -.12 && w < 1.0 && Math.hypot(u - HATCH[0], w - HATCH[1]) > HATCH[2] + .08 && Math.hypot(u - NEST[0], w - NEST[1]) > .72; },
    update(dt, time, fox, reduced, dusk) {
      mesh.material.uniforms.uTone.value.copy(DAY).lerp(EVENING, dusk); const p = owlet.group.position, dx = fox.x - cx - p.x, dz = fox.z - cz - p.z, d = Math.hypot(dx, dz);
      if (d < 1.25 && !met) { met = true; awake = 5; } if (d > 1.7) met = false; awake = Math.max(0, awake - dt);
      owlet.update(dt, awake > 0 ? {action: awake > 4.5 ? 'look' : awake > 1.2 ? 'wave' : 'look', lookAt: {yaw: Math.atan2(dx, dz) - owlet.group.rotation.y, pitch: -.2}, reduced} : {action: 'sleep', reduced});
    },
  };
}
