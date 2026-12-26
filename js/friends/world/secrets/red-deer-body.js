/* The red stag as an animal: autumn coat with a dark mane, twelve points on his antlers, a jaw that opens when he calls. */
import {THREE} from '../../../scene/materials.js';
import {ease, mesh, painted, twig} from './common.js';
import {beast} from './beast.js';
import {skin} from './creature.js';
import {fbm} from '../noise.js';

const C = h => new THREE.Color(h), COAT = C('#a5683a'), BACK = C('#7d4c2a'), MANE = C('#472c1b'), PALE = C('#e6c79c'), LEG = C('#6b4a33'), FACE = C('#8a6143'), DARK = C('#2b1d16'), o = C(0);
const JOINTS = {hips: [0, 1.17, -.44], loin: [0, 1.17, -.12], chest: [0, 1.17, .2], neck: [0, 1.24, .45], nape: [0, 1.48, .62], head: [0, 1.73, .78]};
const EYE = [.078, 1.79, .885];

function fur(x, y, z, n) {
  const q = fbm(x * 9 + 3, z * 9 + y * 7); o.copy(COAT).lerp(BACK, Math.max(0, Math.min(.8, n.y * .55 + (q - .45) * .9)));
  if (z < -.5 && y > .82) { const r = Math.hypot(x / .19, (y - 1.13) / .2); o.lerp(PALE, .85 * ease((1.05 - r) / .3) * ease((-z - .53) / .08)); }     // the pale patch round his tail
  if (n.y < -.2 && y > .8 && z < .3) o.lerp(PALE, .5 * ease((-n.y - .2) / .5));
  const mane = ease((z + (y - 1.2) * .1 - .36) / .16) * (y > .95 ? 1 : ease((y - .85) / .1)); if (mane > 0) o.lerp(MANE, mane * (.75 + .25 * q));
  if (y < .92) o.lerp(LEG, ease((.9 - y) / .3) * .9);
  if (z > .74 && y > 1.58) { const k = ease((z - .76) / .07) * ease((y - 1.58) / .05); o.lerp(FACE, k); o.lerp(BACK, k * .55 * ease((n.y - .4) / .4)); const e = Math.hypot(Math.abs(x) - EYE[0], y - EYE[1], z - EYE[2]); o.lerp(PALE, .5 * ease((.062 - e) / .02)); if (e < .026) o.lerp(DARK, .8); if (z > 1.14) o.lerp(DARK, .8 * ease((z - 1.145) / .025) * ease((y - 1.695) / .015)); if (y < 1.69 && z > .95) o.lerp(PALE, .75 * ease((1.7 - y) / .03) * (1 - ease((z - 1.13) / .03))); }
  return o;
}
const long = (x, y, z) => { const e = Math.hypot(Math.abs(x) - EYE[0], y - EYE[1], z - EYE[2]); if (z > .74 && y > 1.6) return e < .03 ? 0 : z > 1.12 ? .002 : .008 + .012 * ease((.9 - z) / .1); if (y < .86) return .008; const mane = ease((z - .4) / .15); return .02 + mane * (.03 + .03 * ease((1.55 - y) / .3)); };

/** One antler: brow tine, bez tine, tray and a crown of three. s: which side. */
function antler(s) {
  const at = (x, y, z) => [s * x, y, z], bark = (x, y, z) => C('#7a5836').lerp(C('#a8885c'), fbm(x * 30, y * 24 + z * 30)), tip = '#e9dcc0', parts = [], beam = [at(.045, 0, 0), at(.12, .13, -.09), at(.25, .34, -.16), at(.32, .58, -.12), at(.31, .78, -.03)];
  const tine = (p, q, r, r0) => { parts.push([twig([p, q, r], r0, .006, 6), bark]); const e = [0, 1, 2].map(i => r[i] - (r[i] - q[i]) * .28); parts.push([twig([e, [0, 1, 2].map(i => (e[i] + r[i]) / 2), r], .0118, .0045, 6), tip]); };
  parts.push([twig(beam, .028, .017, 8), bark], [new THREE.TorusGeometry(.031, .011, 6, 14).rotateX(Math.PI / 2 - .3).translate(s * .05, .02, -.012), bark]);
  tine(at(.055, .035, -.02), at(.085, .07, .12), at(.08, .2, .235), .019); tine(at(.095, .095, -.065), at(.17, .13, .04), at(.2, .24, .13), .015); tine(at(.25, .34, -.16), at(.33, .39, -.03), at(.36, .53, .06), .017);
  tine(at(.312, .73, -.055), at(.3, .85, .05), at(.25, .95, .11), .016); tine(at(.312, .74, -.05), at(.37, .87, -.02), at(.4, .98, .01), .016); tine(at(.315, .72, -.06), at(.34, .84, -.13), at(.35, .93, -.19), .015); return parts;
}

export function redStag() {
  const v = JOINTS, stag = beast({name: 'red stag', joints: JOINTS, cell: .03, melt: .09, soft: 9e-4,
    shapes: {hips: [{at: [0, 1.16, -.45], r: [.175, .205, .2]}, {at: [0, 1.06, -.42], r: [.18, .2, .17]}], loin: [{at: [0, 1.115, -.12], r: [.195, .24, .34]}, {from: [0, 1.28, -.34], to: [0, 1.3, .16], r: [.09, .09]}], chest: [{at: [0, 1.08, .22], r: [.19, .27, .27]}, {at: [0, 1.29, .2], r: [.09, .09, .2]}, {at: [0, 1.06, .4], r: [.145, .2, .15]}],
      neck: [{from: [0, 1.17, .42], to: [0, 1.47, .62], r: [.18, .135]}], nape: [{from: [0, 1.47, .62], to: [0, 1.7, .78], r: [.13, .092]}], head: [{at: [0, 1.755, .845], r: [.083, .085, .11]}, {from: [0, 1.75, .9], to: [0, 1.715, 1.13], r: [.066, .046], melt: .05}, {at: [0, 1.708, 1.145], r: [.049, .038, .035], melt: .03}]},
    legs: {fore: {at: [.115, 1.08, .3], long: [.31, .38, .41], r: [.1, .062, .04, .027]}, hind: {at: [.11, 1.13, -.44], long: [.36, .37, .45], r: [.15, .086, .041, .029]}}, tail: {at: [0, 1.22, -.6], long: .17, r: [.03, .014], n: 2, lean: .5},
    hoof: () => mesh([...[-1, 1].map(s => [new THREE.SphereGeometry(1, 10, 8).scale(.019, .05, .047).translate(s * .017, .03, .014), (x, y, z) => y < .055 ? '#2a211c' : '#59402f']), ...[-1, 1].map(s => [new THREE.SphereGeometry(.011, 6, 5).translate(s * .016, .085, -.032), '#2a211c'])], 'hoof'),
    colour: fur, hair: long, comb: (x, y, z) => y < .86 ? [0, -1, -.15] : z > .74 && y > 1.6 ? [x * 2, -.2, -1] : z > .42 ? [x, -1, -.25] : [x * .5, -.5, -1], fur: {fine: 105, sheen: '#ffd9a0', shine: .3, deep: .6}});
  const H = v.head, hp = (x, y, z) => [x, y - H[1], z - H[2]], ball = (r, x, y, z, a = 1, b = 1, c = 1) => new THREE.SphereGeometry(r, 16, 12).scale(a, b, c).translate(...hp(x, y, z));
  const face = mesh([...[-1, 1].flatMap(s => [[ball(.021, s * .0745, EYE[1], EYE[2], .75, 1, 1.12), '#120b08'], [ball(.0055, s * .0885, EYE[1] + .008, EYE[2] + .008), '#ffffff'], [twig([hp(s * .078, EYE[1] + .018, EYE[2] - .028), hp(s * .094, EYE[1] + .024, EYE[2] + .002), hp(s * .076, EYE[1] + .012, EYE[2] + .031)], .006, .004, 5), '#4c3222'], [ball(.0085, s * .026, 1.722, 1.176, 1, .75, .55), '#0d0908']]), [ball(.022, 0, 1.724, 1.168, 1.25, .8, .5), '#241914'], ...[-1, 1].flatMap(s => antler(s).map(([q, c]) => [q.scale(.86, .86, .86).translate(...hp(0, 1.825, .85)), c]))], 'stag face'); stag.head.add(face);
  const ears = [-1, 1].map(s => { const e = new THREE.Group(), q = new THREE.SphereGeometry(1, 14, 12).scale(.043, .1, .02).translate(0, .095, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * -.45); q.computeVertexNormals(); e.add(mesh([[q, (x, y) => Math.hypot(x / .043, (y - .095) / .1) < .7 ? C('#d9b48c') : C('#7a5236')]], 'stag ear')); e.position.set(...hp(s * .075, 1.8, .79)); e.rotation.set(-.25, s * .55, s * -1.15); stag.head.add(e); return e; });
  // the lower jaw, hinged under his ear; the dark of the mouth shows when it drops
  const jaw = new THREE.Group(); jaw.position.set(...hp(0, 1.715, .9)); const low = new THREE.Mesh(skin([{from: [0, -.022, .0], to: [0, -.034, .2], r: [.042, .026]}], {cell: .012, colour: (x, y, z, n) => o.copy(n.y > .5 ? C('#5a2f2a') : PALE).lerp(DARK, n.y > .5 ? 0 : .35 * ease((z - .16) / .04))}), painted()); low.name = 'stag jaw'; jaw.add(low, mesh([[new THREE.SphereGeometry(1, 10, 8).scale(.02, .009, .075).translate(0, .004, .12), '#c2706a']], 'stag tongue')); stag.head.add(jaw);
  return Object.assign(stag, {ears, jaw, mouth: V3(0, 1.69 - H[1], 1.16 - H[2])});
}
const V3 = (...a) => new THREE.Vector3(...a);
