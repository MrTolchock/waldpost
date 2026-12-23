/* Inside the Hochsitz (big/wonders.js, `highseat`): a small box of boards high up at the edge of the meadow. Fuchs has
   climbed the ladder and stands at the open window, from which he looks north over the grass to the Reh. Like the hollow
   of the Eule (lookout.js) it stands in the forest itself, so what he sees is the real meadow at the real time of day.
   Inside: a bench with a checked cushion, a flask, field glasses on the sill, and the ladder that leads down again. */
import {THREE} from '../../../scene/materials.js';
import {TAU, rng, fbm, clamp, sstep} from '../noise.js';

const HW = 2.05, SILL = .5, TOP = 2.3, WALL = -.78;   // the window: half its width, its lower and upper edge, and how far in front of the room's middle it is

export function createHighSeat({x: cx, y: Y, z: cz}) {
  const group = new THREE.Group(), R = rng(71), r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), P = new THREE.Vector3(), N = new THREE.Vector3(), out = new THREE.Color();
  group.name = 'highseat room'; group.position.set(cx, Y, cz); group.visible = false;
  let pos = [], col = [], idx = [];
  /** Daylight falls in through the window; what faces it is bright, the rest lies in warm shade. */
  function lit(p, n, c) { const dx = clamp(p.x, -HW * .8, HW * .8) - p.x, dy = 1.5 - p.y, dz = WALL - .5 - p.z, d = Math.hypot(dx, dy, dz), k = Math.max(0, (dx * n.x + dy * n.y + dz * n.z) / d * .7 + .3) * 1.6 / (1 + d * d * .16), low = .34 + .12 * n.y; return out.setRGB(c.r * (low * 1.05 + k * 1.02), c.g * (low * .92 + k * .97), c.b * (low * .8 + k * .84)); }
  function add(g, colour) { const flat = typeof colour === 'string' ? C(colour) : null, p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); lit(P, N, flat || colour(P)); pos.push(P.x, P.y, P.z); col.push(out.r, out.g, out.b); } if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); }
  function flush(name) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide, fog: false})); m.name = name; m.frustumCulled = false; group.add(m); pos = []; col = []; idx = []; return m; }
  const tones = ['#b08a62', '#a37c56', '#bb966d', '#98744f'], tone = new THREE.Color();
  /** A board of size (w, h, d) along its longest side, with grain and a knot or two, its edges a little worn. */
  function board(w, h, d, x, y, z, turn = null, tint = tones[Math.floor(R() * tones.length)]) {
    const long = w >= h && w >= d ? 0 : h >= d ? 1 : 2, n = [w, h, d].map((s, i) => i === long ? Math.max(6, Math.round(s * 9)) : Math.max(2, Math.round(s * 18))), g = new THREE.BoxGeometry(w, h, d, ...n), seed = r(0, 50), kx = r(-.4, .4), base = C(tint), dark = C('#6d4c32'), q = g.attributes.position, shade = [];
    for (let i = 0; i < q.count; i++) { const v = [q.getX(i), q.getY(i), q.getZ(i)], along = v[long], across = v[(long + 1) % 3] + v[(long + 2) % 3], grain = fbm(along * 1.3 + seed, across * 13 + seed), knot = Math.exp(-(((along - kx * [w, h, d][long]) / .05) ** 2 + ((across - .02) / .025) ** 2)); shade.push(clamp((grain - .42) * 1.5, 0, .55) + knot * .5); }
    if (turn) turn(g); g.translate(x, y, z); let i = 0; add(g, () => tone.copy(base).lerp(dark, Math.min(.8, shade[i++])));
  }
  const pole = (a, b, w, tint = '#a8835a') => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(w, w, d.length(), 14, 12).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())), m = A.add(B).multiplyScalar(.5), base = C(tint), dark = C('#6d4c32'); g.translate(m.x, m.y, m.z); add(g, p => tone.copy(base).lerp(dark, clamp((fbm(p.x * 9 + p.y * 1.2, p.z * 9 + p.y * 1.4) - .45) * 1.6, 0, .6))); };

  /* the floor, the front wall under the window with its sill, and the beam and roof edge above it */
  for (let k = 0; k < 13; k++) board(7.4, .05, .33, 0, -.025, WALL + .16 + k * .34);
  for (let k = 0; k < 19; k++) board(.235, SILL + .02, .04, (k - 9) * .245, SILL / 2, WALL);
  board(HW * 2 + .7, .06, .26, 0, SILL + .03, WALL - .02, null, '#c29b70');
  board(HW * 2 + .7, .17, .13, 0, TOP + .06, WALL, null, '#a07a54');
  for (let k = 0; k < 8; k++) board(7.4, .035, .42, 0, TOP + .2 + k * .012 + (WALL - .52 + k * .4 < WALL ? 0 : (k - 1) * .05), WALL - .52 + k * .4, g => g.rotateX(-.12), k % 2 ? '#8d6c4a' : '#9b7852');
  // corner posts and the side walls, which open out towards the child like a stage
  for (const s of [-1, 1]) { pole([s * (HW + .1), -.05, WALL + .02], [s * (HW + .1), TOP + .2, WALL + .02], .085);
    const len = 3.6, a = .36, dir = [Math.sin(a) * s, Math.cos(a)], w = .235; for (let k = 0; k < len / w; k++) { const u = (k + .7) * w, x = s * (HW + .14) + dir[0] * u, z = WALL + dir[1] * u, open = u > .32 && u < 1.5; if (s < 0 && u > 1.35) continue; const g = q => q.rotateY(-s * (Math.PI / 2 - a)); board(w - .01, open ? .92 : 2.7, .04, x, open ? .46 : 1.35, z, g); if (open) board(w - .01, .5, .04, x, TOP + .02, z, g); }
    { const u = .9, x = s * (HW + .1) + dir[0] * u, z = WALL + dir[1] * u; board(1.25, .05, .16, x, .94, z, g => g.rotateY(-s * (Math.PI / 2 - a)), '#c29b70'); } }

  /* the way down on the left: the top of the ladder looks up over the edge of the floor */
  const DOOR = [-1.72, .72];
  { const g = new THREE.CircleGeometry(.44, 30).rotateX(-Math.PI / 2).scale(1.05, 1, .82).translate(DOOR[0], .008, DOOR[1]); add(g, '#1c120b'); }
  for (const [w, d, x, z] of [[1.06, .09, 0, -.4], [1.06, .09, 0, .4], [.09, .8, -.5, 0], [.09, .8, .5, 0]]) board(w, .06, d, DOOR[0] + x, .03, DOOR[1] + z, null, '#8b6844');
  for (const s of [-1, 1]) pole([DOOR[0] + s * .24, -.2, DOOR[1] + .12], [DOOR[0] + s * .24, .98, DOOR[1] - .3], .04, '#c7a06c'); for (const [y, z] of [[.18, -.02], [.5, -.13], [.82, -.245]]) pole([DOOR[0] - .27, y, DOOR[1] + z], [DOOR[0] + .27, y, DOOR[1] + z], .028, '#d2ac78');

  /* the bench on the right with a red checked cushion and a flask */
  const BENCH = [1.95, .62]; board(1.15, .07, .5, BENCH[0], .44, BENCH[1], null, '#b58d62'); for (const s of [-1, 1]) board(.08, .42, .42, BENCH[0] + s * .46, .21, BENCH[1], null, '#94704b');
  { const g = new THREE.BoxGeometry(.62, .1, .42, 24, 4, 18), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) / .31, v = q.getZ(i) / .21, k = 1 - .45 * Math.max(u * u, v * v) ** 3; q.setY(i, q.getY(i) * k); q.setX(i, q.getX(i) * (1 - .05 * v * v)); q.setZ(i, q.getZ(i) * (1 - .06 * u * u)); } g.computeVertexNormals(); const red = C('#c2432f'), cream = C('#f1e2c4'); g.translate(BENCH[0] - .16, .525, BENCH[1]); add(g, p => tone.copy(cream).lerp(red, ((Math.floor((p.x - BENCH[0]) * 13 + 90) % 2 ? 1 : 0) + (Math.floor((p.z - BENCH[1]) * 13 + 90) % 2 ? 1 : 0)) / 2)); }
  add(new THREE.CylinderGeometry(.062, .062, .27, 20).translate(BENCH[0] + .33, .61, BENCH[1] - .02), p => tone.set(p.y > .69 ? '#d9d2c2' : p.y < .5 ? '#d9d2c2' : '#3f7050')); add(new THREE.CylinderGeometry(.05, .058, .07, 20).translate(BENCH[0] + .33, .78, BENCH[1] - .02), '#d9d2c2');
  // a leafy twig and a little moss on the sill
  for (let k = 0; k < 7; k++) add(new THREE.SphereGeometry(r(.05, .1), 10, 7).scale(1.5, .4, .9).translate(-HW + .15 + k * .11 + r(-.03, .03), SILL + .07, WALL + r(-.08, .02)), k % 2 ? '#6f9440' : '#86a94b');
  const mesh = flush('highseat');

  /* field glasses on the sill: a tap on them, or on the Reh, and Fuchs has a close look */
  const GLASS = new THREE.Vector3(.98, SILL + .06, WALL + .02), black = '#3d3a38', brass = '#c79a45';
  for (const s of [-1, 1]) { const x = s * .078; add(new THREE.CylinderGeometry(.062, .05, .17, 22).rotateX(-Math.PI / 2).translate(x, .066, -.06), p => tone.set(p.z < -.125 ? brass : black)); add(new THREE.CylinderGeometry(.036, .042, .12, 18).rotateX(-Math.PI / 2).translate(x * .82, .066, .07), p => tone.set(p.z > .11 ? brass : '#2d2b2a')); }
  add(new THREE.CylinderGeometry(.02, .02, .13, 12).rotateX(Math.PI / 2).translate(0, .078, -.02), brass); add(new THREE.BoxGeometry(.13, .025, .05).translate(0, .078, -.05), black);
  const glasses = flush('field glasses'); glasses.position.copy(GLASS); glasses.rotation.y = -.25; glasses.scale.setScalar(1.25);

  const EVENING = new THREE.Color(.74, .52, .44), DAY = new THREE.Color(1, 1, 1);
  return {
    group, y: Y, open: true, facing: Math.PI, doorSize: .6,
    view: {up: 2.2, back: 4.1, look: .62, ahead: 3},
    mouth: {x: cx + DOOR[0] + .62, z: cz + DOOR[1] - .05}, hall: {x: cx - .28, z: cz + .02}, doorAt: new THREE.Vector3(cx + DOOR[0], Y + .2, cz + DOOR[1]), gazeAt: new THREE.Vector3(cx + GLASS.x, Y + .5, cz + GLASS.z),
    /** Where the field glasses lie, where he stands to look through them, and from where the picture is seen then. */
    glasses, glassAt: new THREE.Vector3(cx + GLASS.x, Y + SILL + .15, cz + GLASS.z), spot: {x: cx + .62, z: cz - .02}, eye: new THREE.Vector3(cx + .62, Y + 1.15, cz - 1.0),
    inside(x, z) { const u = x - cx, w = z - cz; return u > -1.12 && u < 1.18 && w > -.18 && w < 1.0; },
    update(dt, time, fox, reduced, dusk) { mesh.material.color.copy(DAY).lerp(EVENING, dusk); glasses.material.color.copy(mesh.material.color); },
  };
}
