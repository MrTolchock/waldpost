/* The hollow of the Eule's old tree, high up: Fuchs has climbed the rope ladder and stands at a second hole on the far
   side, from which he looks north over the tree tops to the Rock, the waterfall and the snowy peak. Unlike the rooms
   under the ground this one stands in the forest itself, so what he sees is the real wood at the real time of day.
   Inside: soft rotten wood, a nest of moss and feathers with a sleepy owlet, and the ladder that leads down again. */
import {THREE} from '../../../scene/materials.js';
import {characters} from '../../characters3d.js';
import {TAU, rng, fbm, lerp, clamp, sstep} from '../noise.js';

const HX = 1.85, HY = 1.22, MID = 1.52, WALL = -.75;   // the hole: half-width, half-height, height of its middle, and how far in front of the room's middle it is

export function createLookout({x: cx, y: Y, z: cz}) {
  const group = new THREE.Group(), R = rng(63), r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), N = new THREE.Vector3(), P = new THREE.Vector3(), tmp = new THREE.Color(), out = new THREE.Color();
  group.name = 'hollow room'; group.position.set(cx, Y, cz); group.visible = false;
  const pos = [], col = [], idx = [];
  /** Daylight falls in through the hole; what faces it is bright, the rest lies in warm brown shade. */
  function lit(p, n, c) { const dx = clamp(p.x, -HX * .7, HX * .7) - p.x, dy = MID - p.y, dz = WALL - .1 - p.z, d = Math.hypot(dx, dy, dz), k = Math.max(0, (dx * n.x + dy * n.y + dz * n.z) / d * .75 + .25) * 1.5 / (1 + d * d * .3), low = .3 + .1 * n.y; return out.setRGB(c.r * (low * 1.05 + k * 1.05), c.g * (low * .9 + k), c.b * (low * .78 + k * .86)); }
  function add(g, colour) { const c0 = typeof colour === 'string' ? C(colour) : null, p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); lit(P, N, c0 || colour(P)); pos.push(P.x, P.y, P.z); col.push(out.r, out.g, out.b); } if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); }
  const wood = (u, v) => tmp.set('#8a5f3e').lerp(C('#4d3323'), clamp((fbm(u * 5, v * .8) - .3) * 1.5, 0, .9));

  /* the wall round the hole: it curves back past the camera on every side */
  { const seg = 72, rings = 16, p = [], I = []; for (let k = 0; k <= rings; k++) for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, q = k / rings, f = 1 + q * q * 3.6 + q * .5, lump = 1 + (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + q * 3) - .5) * .13; p.push(Math.cos(a) * HX * lump * lerp(1, f, .75), MID + Math.sin(a) * HY * lump * f, WALL + (q ** 1.6) * 6.2); }
    for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal; if (n.getZ(0) < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    add(g, p => wood(Math.atan2(p.y - MID, p.x) * 2.4, p.z * 1.4)); }
  /* its rim: thick, worn smooth, with moss on the sill; the outside of it catches the sun */
  { const g = new THREE.TorusGeometry(1, .13, 14, 72), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), q = Math.hypot(x, y) - 1, k = 1 + (fbm(Math.cos(a) * 2 + 5, Math.sin(a) * 2) - .5) * .13, s = 1 + .25 * Math.sin(a * 5 + 1) * Math.sin(a * 3); p.setXYZ(i, Math.cos(a) * (HX * k + q * s * 1.25), MID + Math.sin(a) * (HY * k + q * s * 1.25), WALL + p.getZ(i) * 1.5); } g.computeVertexNormals();
    add(g, p => wood(p.x * 2, p.y * 3).lerp(C('#a9794f'), .45).lerp(C('#7c9a45'), sstep(1.0, .5, p.y) * sstep(.42, .6, fbm(p.x * 2.6 + 3, p.z * 4)) * .9)); }
  /* the floor, with a round opening on the left for the ladder */
  const HATCH = [-1.5, .62, .4];
  { const g = new THREE.PlaneGeometry(6.4, 4.6, 64, 46).rotateX(-Math.PI / 2).translate(0, 0, 1.45), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (fbm(p.getX(i) * 1.7, p.getZ(i) * 1.7) - .5) * .09 - .02); g.computeVertexNormals();
    add(g, p => wood(p.x * 1.2, p.z * 3).lerp(C('#b98a5a'), .35).multiplyScalar(1).lerp(C('#130c08'), sstep(HATCH[2] + .03, HATCH[2] - .04, Math.hypot(p.x - HATCH[0], p.z - HATCH[1])))); }
  add(new THREE.TorusGeometry(HATCH[2] + .03, .05, 8, 32).rotateX(Math.PI / 2).translate(HATCH[0], .02, HATCH[1]), '#a87a4e');
  // the top of the rope ladder, tied to a peg in the wall
  const rope = (pts, w) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), 18, w, 7), '#d9c08c');
  for (const s of [-.17, .17]) rope([[HATCH[0] + s, -.1, HATCH[1] - .2], [HATCH[0] + s, .2, HATCH[1] - .34], [HATCH[0] + s * .8 - .12, .75, HATCH[1] - .75], [HATCH[0] - .28, 1.2, HATCH[1] - 1.02]], .024);
  for (const [y, z] of [[.12, -.29], [.42, -.5]]) add(new THREE.CylinderGeometry(.033, .033, .5, 8).rotateZ(Math.PI / 2).translate(HATCH[0] - (y > .3 ? .05 : 0), y, HATCH[1] + z), '#c39a66');

  /* the nest: moss, twigs, a few feathers */
  const NEST = [1.42, .42];
  add(new THREE.TorusGeometry(.4, .15, 10, 34).rotateX(Math.PI / 2).scale(1, .9, .85).translate(NEST[0], .13, NEST[1]), p => tmp.set('#7f9650').lerp(C('#8e6b45'), clamp((fbm(p.x * 9, p.z * 9 + p.y * 7) - .35) * 1.8, 0, 1)));
  add(new THREE.CircleGeometry(.4, 24).rotateX(-Math.PI / 2).translate(NEST[0], .13, NEST[1]), '#cdbb93');
  for (let k = 0; k < 34; k++) { const a = r(0, TAU), q = r(.36, .52); add(new THREE.CylinderGeometry(.009, .012, r(.2, .42), 5).rotateZ(Math.PI / 2 + r(-.3, .3)).rotateY(-a + Math.PI / 2 + r(-.5, .5)).translate(NEST[0] + Math.cos(a) * q, r(.14, .29), NEST[1] + Math.sin(a) * q * .85), k % 2 ? '#8b6240' : '#a98458'); }
  for (const [x, z, a] of [[.55, .95, .4], [-.55, 1.15, 2.2], [.95, .05, 1.2], [-.2, .35, 5]]) add(new THREE.SphereGeometry(1, 12, 6).scale(.15, .012, .042).rotateY(a).translate(x, .045, z), p => tmp.set(Math.floor(p.x * 30 + 90) % 2 ? '#d8bf98' : '#9b7450'));

  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide, fog: false})); mesh.name = 'hollow'; mesh.frustumCulled = false; group.add(mesh);

  const owlet = characters.owl(.62); owlet.group.position.set(NEST[0], .13, NEST[1]); owlet.group.rotation.y = -.35; group.add(owlet.group); let awake = 0, met = false;
  const EVENING = new THREE.Color(.72, .5, .42), DAY = new THREE.Color(1, 1, 1);
  return {
    group, y: Y, open: true, facing: Math.PI, doorSize: .55, owlet,
    view: {up: 2.15, back: 4.1, look: .98, ahead: 3},
    mouth: {x: cx + HATCH[0] + .5, z: cz + HATCH[1] + .1}, hall: {x: cx + .3, z: cz + .02}, doorAt: new THREE.Vector3(cx + HATCH[0], Y + .15, cz + HATCH[1]), gazeAt: new THREE.Vector3(cx + NEST[0], Y + .5, cz + NEST[1]),
    inside(x, z) { const u = x - cx, w = z - cz; return u > -1.15 && u < 1.0 && w > -.12 && w < 1.0 && Math.hypot(u - HATCH[0], w - HATCH[1]) > HATCH[2] + .08 && Math.hypot(u - NEST[0], w - NEST[1]) > .72; },
    update(dt, time, fox, reduced, dusk) {
      mesh.material.color.copy(DAY).lerp(EVENING, dusk); const p = owlet.group.position, dx = fox.x - cx - p.x, dz = fox.z - cz - p.z, d = Math.hypot(dx, dz);
      if (d < 1.25 && !met) { met = true; awake = 5; } if (d > 1.7) met = false; awake = Math.max(0, awake - dt);
      owlet.update(dt, awake > 0 ? {action: awake > 4.5 ? 'look' : awake > 1.2 ? 'wave' : 'look', lookAt: {yaw: Math.atan2(dx, dz) - owlet.group.rotation.y, pitch: -.2}, reduced} : {action: 'sleep', reduced});
    },
  };
}
