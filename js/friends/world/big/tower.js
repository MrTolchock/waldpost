/* The lookout tower on the hill in the south-east, built of timber like those on many Swiss hills: four leaning legs with
   braces, stairs that go up its south side in four flights, and a platform under a shingled roof. `towerParts` is the tower
   in the forest (called by wonders.js); `climbing` the way up its stairs, which Fuchs really walks (visits.js); `createTower`
   the platform while he stands on it. That is open like the box of the Hochsitz: what he sees is the real forest, over the tops of its trees to
   the snowy mountain. On its rail there is a telescope: it goes from friend to friend, and each one looks up and waves (forest3d.js, `aimAt`). */
import {THREE} from '../../../scene/materials.js';
import {rng, clamp} from '../noise.js';
import {timber} from './timber.js';

/** Floor height; half the width of the platform; the flights: half their length, and the two lanes in which they run (m south of the middle), each `wide`. */
export const TOWER = {floor: 12, half: 2.2, run: 1.65, lanes: [3.75, 2.8], wide: .86, flights: 4};

/** The way up the stairs, from in front of them to the platform: points {x, y, z}. */
export function climbing(site, ground) {
  const {floor, run, lanes: [outer, inner], flights} = TOWER, y0 = ground(site.x, site.z), rise = floor / flights, at = (x, y, z) => ({x: site.x + x, y: y0 + y, z: site.z + z}), way = [];
  for (let k = 0; k < flights; k++) { const s = k % 2 ? 1 : -1, z = k % 2 ? inner : outer; if (k) way.push(at(s * (run + .4), k * rise, z)); way.push(at(s * run, k * rise, z), at(-s * run, (k + 1) * rise, z), at(-s * (run + .4), (k + 1) * rise, z)); }
  way.push(at(-run - .3, floor, 1.4)); way[0].y = ground(way[0].x, way[0].z); return way;
}

/** Builds it from `put(material, geometry, colour, x, y, z)`, in metres from the middle of its foot. `ground`(x, z): the ground there, from the same height. */
export function* towerParts(put, ground, R) {
  const {floor: F, half: H, run, lanes: [outer, inner], wide, flights} = TOWER, rise = F / flights, r = (a, b) => a + (b - a) * R();
  const timber = [.98, .78, .58], dark = [.72, .56, .42], boards = [[1.02, .86, .68], [.92, .76, .58], [1.1, .92, .72], [.86, .7, .54]], any = () => boards[Math.floor(R() * boards.length)], stone = [.78, .76, .72];
  const V = a => new THREE.Vector3(...a), Y = new THREE.Vector3(0, 1, 0);
  const pole = (a, b, w, colour = timber, sides = 7) => { const A = V(a), B = V(b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(w * .94, w, d.length(), sides, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())), m = A.add(B).multiplyScalar(.5); put('wood', g, colour, m.x, m.y, m.z); };
  const box = (w, h, d, x, y, z, colour = any()) => put('wood', new THREE.BoxGeometry(w, h, d), colour, x, y, z);

  /* the legs on their stones, leaning in towards the top, with rings of beams and crossed braces between them */
  const wideAt = y => 2.75 - .75 * y / F, legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], leg = ([a, b], y) => [a * wideAt(y), y, b * wideAt(y) * .82 - .15];
  for (const l of legs) { const [x, , z] = leg(l, 0), g = ground(x, z); pole([x, g - .1, z], leg(l, F), .15, timber, 9); put('rock', new THREE.CylinderGeometry(.27, .33, .5, 10), stone, x, g + .08, z); }
  const rings = [.6, rise, rise * 2, rise * 3, F - .12];
  for (let k = 1; k < rings.length; k++) for (let i = 0; i < 4; i++) { const a = legs[i], b = legs[(i + 1) % 4], y = rings[k], low = rings[k - 1]; pole(leg(a, y), leg(b, y), .085, timber, 6); if (i !== 2) { pole(leg(a, low), leg(b, y - .1), .055, dark, 5); pole(leg(b, low), leg(a, y - .1), .055, dark, 5); } }
  yield;

  /* the stairs: two stringers and open treads for each flight, a handrail on its outer side, and a landing where it turns */
  const mid = (outer + inner) / 2, deep = outer - inner + wide;
  for (let k = 0; k < flights; k++) {
    const s = k % 2 ? 1 : -1, z = k % 2 ? inner : outer, y0 = k * rise, steps = 13, low = k ? 0 : Math.min(0, ground(s * run, z)) - .1;
    for (const e of [-1, 1]) pole([s * run, y0 + low, z + e * wide * .46], [-s * run, y0 + rise - .06, z + e * wide * .46], .06, dark, 5);
    for (let i = 1; i < steps; i++) box(.27, .05, wide, s * run * (1 - 2 * i / steps), y0 + rise * i / steps, z);
    for (const e of k % 2 ? [-1] : [1]) { const q = z + e * wide * .5; pole([s * run, y0 + .82, q], [-s * run, y0 + rise + .82, q], .036, [1.2, 1, .76], 6); for (let i = 1; i < 5; i++) { const u = i / 5, x = s * run * (1 - 2 * u); pole([x, y0 + rise * u, q], [x, y0 + rise * u + .82, q], .024, dark, 4); } }
    // the landing at its upper end; the last one leads on to the platform
    const x = -s * (run + .43), y = y0 + rise, top = k === flights - 1, d = top ? inner + wide / 2 - H + .3 : deep, m = top ? H - .3 + d / 2 : mid; for (let i = 0; i < 4; i++) box(.205, .05, d, x + (i - 1.5) * .215, y - .025, m);
    const edge = x - s * .42, [n, f] = [top ? m - d / 2 : inner - wide / 2, top ? inner + wide / 2 : outer + wide / 2]; for (const h of [.45, .85]) { pole([edge, y + h, n], [edge, y + h, f], .034, [1.2, 1, .76], 6); pole([edge, y + h, f], [x + s * .42, y + h, f], .034, [1.2, 1, .76], 6); }
  }
  // the posts that carry the landings, tied back to the legs
  for (const s of [-1, 1]) { const x = s * (run + .85), z = outer + wide / 2, g = ground(x, z), top = s > 0 ? rise * 3 + .9 : rise * 2 + .9; pole([x, g - .1, z], [x, top, z], .085, timber, 7); pole([x, g - .1, inner - wide / 2], [x, s > 0 ? rise * 3 : F + .9, inner - wide / 2], .085, timber, 7);
    for (let k = 1; k <= 4; k++) if ((k % 2 === 1) === (s > 0)) { const y = k * rise - .12; if (k < 4) pole([x, y, z], [x, y, inner - wide / 2], .06, dark, 5); pole([x, y, inner - wide / 2], [s * wideAt(y), y, wideAt(y) * .82 - .15], .06, dark, 5); } }
  yield;

  /* the platform, its rail (open on the left where the stairs arrive), and the roof on four posts */
  for (let i = 0; i < 16; i++) box(H * 2, .06, H * 2 / 16 - .012, 0, F - .03, (i - 7.5) * H * 2 / 16);
  for (const s of [-1, 1]) { pole([s * H, F - .13, -H], [s * H, F - .13, H], .09, timber, 6); pole([-H, F - .13, s * H], [H, F - .13, s * H], .09, timber, 6); }
  const rail = (a, b) => { for (const h of [.5, .95]) pole([a[0], F + h, a[1]], [b[0], F + h, b[1]], .042, [1.2, 1, .76], 6); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / .3); for (let i = 0; i <= n; i++) { const u = i / n; pole([a[0] + (b[0] - a[0]) * u, F, a[1] + (b[1] - a[1]) * u], [a[0] + (b[0] - a[0]) * u, F + .95, a[1] + (b[1] - a[1]) * u], .026, dark, 4); } };
  const q = H - .08; rail([-q, -q], [q, -q]); rail([q, -q], [q, q]); rail([-q, -q], [-q, q]); rail([-run + .1, q], [q, q]);
  const eaves = F + 2.45, out = H + .75, apex = F + 4.05; for (const [a, b] of legs) { pole([a * q, F, b * q], [a * q, eaves + .25, b * q], .1, timber, 8); pole([a * q, eaves - .5, b * q], [a * (q - .55), eaves + .16, b * q], .05, dark, 5); }
  for (const s of [-1, 1]) { pole([s * q, eaves + .16, -q - .3], [s * q, eaves + .16, q + .3], .085, timber, 6); pole([-q - .3, eaves + .16, s * q], [q + .3, eaves + .16, s * q], .085, timber, 6); }
  // shingles in rows on its four sides, each row over the one below
  const rows = 9; for (let side = 0; side < 4; side++) for (let i = 0; i < rows; i++) { const u0 = i / rows, u1 = Math.min(1, (i + 1.35) / rows), w0 = out * (1 - u0), w1 = out * (1 - u1), y = u => eaves + (apex - eaves) * u, n = Math.max(1, Math.round(w0 * 2 / .55));
    for (let j = 0; j < n; j++) { const a0 = -w0 + 2 * w0 * j / n, a1 = -w0 + 2 * w0 * (j + 1) / n, b0 = clamp(a0, -w1, w1), b1 = clamp(a1, -w1, w1), lift = .035 + r(0, .012), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a0, y(u0) + lift, w0, a1 - .02, y(u0) + lift, w0, b1, y(u1), w1, b0, y(u1), w1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, .3, 0, .3, .2, 0, .2], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); g.rotateY(side * Math.PI / 2); const v = r(.82, 1.12); put('wood', g, i > 6 || R() < .1 ? [.52 * v, .6 * v, .36 * v] : [.8 * v, .56 * v, .42 * v], 0, 0, 0); } }
  { const g = new THREE.ConeGeometry(out * 1.38, apex - eaves - .05, 4, 1, true).rotateY(Math.PI / 4); const p = g.index; for (let i = 0; i < p.count; i += 3) { const a = p.getX(i); p.setX(i, p.getX(i + 1)); p.setX(i + 1, a); } g.computeVertexNormals(); put('wood', g, [.5, .38, .29], 0, (apex + eaves) / 2 - .03, 0); }   // seen from below
  // a flag on its top, moving a little to look at: red with a white cross
  pole([0, apex - .1, 0], [0, apex + 1.75, 0], .035, [1.3, 1.25, 1.15], 6); put('rock', new THREE.SphereGeometry(.07, 8, 6), [1.4, 1.05, .4], 0, apex + 1.78, 0);
  const cloth = (x0, x1, y0, y1, off, colour) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, 6, 1).translate((x0 + x1) / 2, (y0 + y1) / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5.5) * .09 * p.getX(i) + off); g.computeVertexNormals(); const back = g.clone(), ix = back.index; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } back.computeVertexNormals(); if (off <= 0) put('rock', back, colour, 0, apex, 0); if (off >= 0) put('rock', g, colour, 0, apex, 0); };
  const red = [1.35, .16, .13], white = [1.5, 1.48, 1.42]; cloth(.03, 1.0, .72, 1.69, 0, red); for (const s of [-1, 1]) { cloth(.22, .82, 1.11, 1.3, s * .012, white); cloth(.42, .62, .91, 1.5, s * .012, white); }
}

const HW = 2.5, FRONT = -1.45;

export function createTower({x: cx, y: Y, z: cz}) {
  const group = new THREE.Group(), R = rng(83); group.name = 'tower room'; group.position.set(cx, Y, cz); group.visible = false;
  /** Open air: the sun from the left, the sky above, a warm shade under the roof. */
  const lit = (p, n, c, out) => { const sun = Math.max(0, n.x * -.42 + n.y * .62 + n.z * .3) * .62 * clamp(1.25 - (p.y - .9) * .4, .35, 1), sky = .5 + .16 * n.y; return out.setRGB(c.r * (sky * 1.02 + sun * 1.06), c.g * (sky * .97 + sun), c.b * (sky * .92 + sun * .84)); };
  const {tone, C, add, flush, board, pole} = timber(group, R, lit), light = '#c79a68';

  for (let k = 0; k < 14; k++) board(5.6, .06, .33, 0, -.03, FRONT - .02 + k * .335);
  /** A stretch of the rail from a to b ([x, z]). */
  const rail = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / .34); for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; pole([x, 0, z], [x, .86, z], .024, '#94704b'); } pole([a[0], .12, a[1]], [b[0], .12, b[1]], .03, '#94704b'); pole([a[0], .88, a[1]], [b[0], .88, b[1]], .05, light); };
  rail([-HW, FRONT], [HW, FRONT]); rail([HW, FRONT], [HW + .5, 1.6]); rail([-HW, FRONT], [-HW - .12, -.25]);
  // the posts of the roof and the edge of it overhead
  for (const s of [-1, 1]) { pole([s * HW, -.05, FRONT], [s * HW, 3.25, FRONT], .1); pole([s * HW, 2.45, FRONT], [s * (HW - .6), 3.08, FRONT], .05, '#94704b'); }
  board(HW * 2 + 1.4, .17, .15, 0, 3.16, FRONT, null, '#a07a54');
  // the stairs come up on the left
  for (const z of [.02, .92]) { pole([-HW - .1, -.05, z], [-HW - .1, .95, z], .055); pole([-HW - .1, .88, z], [-HW - 1.3, -.1, z], .038, light); } for (let k = 0; k < 4; k++) board(.3, .05, .84, -HW - .42 - k * .3, -.16 - k * .22, .47);

  /* a board on the rail that names the mountains, as they stand on every such tower: their painted outline */
  { const tilt = g => g.rotateX(.62), at = [-1.15, .98, FRONT + .1], plate = (pts, colour, h) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, h, 0); tilt(g); add(g.translate(...at), colour); };
    board(1.24, .05, .46, ...at, tilt, '#a37c56'); plate([[-.57, -.18], [.57, -.18], [.57, .19], [-.57, .19]], '#e9dfc6', .03); plate([[-.55, -.06], [-.4, .05], [-.3, -.01], [-.16, .14], [-.03, .02], [.1, .09], [.2, .03], [.36, .15], [.55, -.02], [.55, -.08], [-.55, -.08]], '#8fa6b8', .033); plate([[-.16, .14], [-.205, .085], [-.16, .1], [-.13, .08], [-.11, .095]], '#ffffff', .036); plate([[.36, .15], [.315, .105], [.35, .11], [.385, .09], [.415, .1]], '#ffffff', .036);
    plate([[-.55, -.08], [-.3, -.05], [0, -.09], [.3, -.045], [.55, -.08], [.55, -.16], [-.55, -.16]], '#7fa05a', .036); for (let k = 0; k < 6; k++) plate([[-.48 + k * .19, -.135], [-.36 + k * .19, -.135], [-.36 + k * .19, -.122], [-.48 + k * .19, -.122]], '#6b5238', .039); }
  const mesh = flush('tower platform');

  /* the telescope on its post: painted green, with brass rings; he can only just reach it */
  const T = new THREE.Vector3(.95, 0, FRONT + .34), green = '#3f6b57', brass = '#d0a24c';
  add(new THREE.CylinderGeometry(.045, .055, .92, 16).translate(0, .46, 0), green); add(new THREE.CylinderGeometry(.13, .16, .05, 20).translate(0, .025, 0), green); add(new THREE.SphereGeometry(.075, 16, 12).translate(0, .95, 0), brass);
  { const parts = [[new THREE.CylinderGeometry(.075, .062, .52, 22), -.12, green], [new THREE.CylinderGeometry(.085, .085, .06, 22), -.38, brass], [new THREE.CylinderGeometry(.052, .052, .2, 20), .22, brass], [new THREE.CylinderGeometry(.062, .045, .05, 20), .33, '#2d2b2a'], [new THREE.CylinderGeometry(.068, .068, .025, 22), .12, brass], [new THREE.CircleGeometry(.066, 20).rotateX(-Math.PI / 2).rotateX(Math.PI), -.405, '#bfe0ec']]; for (const [g, z, colour] of parts) add(g.rotateX(-Math.PI / 2).translate(0, 0, -z * -1).rotateX(.1).translate(0, 1.06, 0), colour); }
  const scope = flush('telescope'); scope.position.copy(T); scope.rotation.y = .3;

  const EVENING = new THREE.Color(.74, .52, .44), DAY = new THREE.Color(1, 1, 1);
  return {
    group, y: Y, open: true, facing: Math.PI, doorSize: .7, telescope: true,
    view: {up: 2.7, back: 4.5, look: 1.0, ahead: 4},
    mouth: {x: cx - HW + .45, z: cz + .45}, hall: {x: cx - .1, z: cz - .3}, doorAt: new THREE.Vector3(cx - HW - .15, Y + .35, cz + .47), gazeAt: new THREE.Vector3(cx, Y + 1.1, cz - 3),
    glasses: null, glassAt: new THREE.Vector3(cx + T.x, Y + 1.0, cz + T.z), spot: {x: cx + T.x - .06, z: cz + T.z + .72}, eye: new THREE.Vector3(cx + T.x, Y + 1.1, cz + T.z),
    inside(x, z) { const u = x - cx, w = z - cz; return u > -HW + .4 && u < HW - .2 && w > FRONT + .62 && w < 1.0 && Math.hypot(u - T.x, w - T.z) > .5; },
    /** Down again: a tap on the stairs, or on the near edge of the floor, which is easier to hit on a phone. */
    leads(ray) { const k = (Y - ray.origin.y) / ray.direction.y; if (!(k > 0)) return false; const x = ray.origin.x + ray.direction.x * k - cx, z = ray.origin.z + ray.direction.z * k - cz; return z > .2 || x < -HW + .9 && z > -.75; },
    update(dt, time, fox, reduced, dusk) { mesh.material.color.copy(DAY).lerp(EVENING, dusk); scope.material.color.copy(mesh.material.color); },
  };
}
