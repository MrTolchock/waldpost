/* Wild boar as animals: the sow with her dark bristles and long snout, and her piglets, which wear pale stripes for their first
   months. Both are made to the same plan; a piglet has a larger head and shorter legs for its size. */
import {THREE} from '../../../scene/materials.js';
import {ease, mesh, twig} from './common.js';
import {beast} from './beast.js';
import {fbm} from '../noise.js';

const C = h => new THREE.Color(h), DARK = C('#3b2f28'), GREY = C('#6f6052'), EARTH = C('#54402f'), LEG = C('#1f1814'), FACE = C('#8b7a68'), RUST = C('#a8683a'), STRIPE = C('#ecd2a0'), UMBER = C('#69401f'), MUD = C('#4a3524'), NOSE = C('#6d544c'), o = C(0);

/** k: its size against the sow; young: a piglet. */
function boar({k, young}) {
  const h = young ? 1.3 : 1, w = young ? .92 : 1, leg = young ? .9 : 1, len = young ? .86 : 1, low = y => (y - .4) * 1 + .4 * leg, p = (x, y, z) => [x * k, low(y) * k, z * k * len], r = (...a) => a.map(v => v * k * w);
  const J = {hips: p(0, .5, -.34), loin: p(0, .52, -.1), chest: p(0, .53, .14), neck: p(0, .54, .34), nape: p(0, .54, .46), head: p(0, .54, .55)}, H = J.head, hz = z => .55 + (z - .55) * (young ? 1.18 : 1), hy = y => .54 + (y - .54) * h, q = (x, y, z) => p(x * h, hy(y), young ? .55 + (z - .55) * 1.18 : z), rh = (...a) => a.map(v => v * k * h);
  const EYE = q(.074, .585, .68), S = k * h;
  const colour = (x, y, z, n) => {
    const X = x / k, Y = y / k - .4 * leg + .4, Zz = z / k / len, e = Math.hypot(Math.abs(x) - EYE[0], y - EYE[1], z - EYE[2]) / S, headed = ease((Zz - .5) / .1), f = fbm(x / k * 13 + 3, z / k * 13 + y / k * 9);
    if (young) {
      // the stripes run along its flanks, five on each side, broken here and there
      const a = Math.atan2(Math.abs(X), Y - .47), s = Math.sin(a * 9 + 1.5 + fbm(Zz * 6, a * 2) * .9); o.copy(RUST).lerp(UMBER, .5 * f); if (a < 2.1) o.lerp(STRIPE, ease((s + .05) / .45) * ease((Zz + .56) / .1) * ease((.52 - Zz) / .14) * .95); if (a < 2.1) o.lerp(UMBER, ease((-s - .35) / .4) * .6 * (1 - headed)); if (n.y < -.4) o.lerp(STRIPE, .35);
      if (Y < .3) o.lerp(UMBER, .7 * ease((.3 - Y) / .1));
    } else { o.copy(DARK).lerp(GREY, Math.max(0, f - .3) * 1.1 + .25 * ease((n.y - .1) / .6)); o.lerp(EARTH, .5 * ease((Math.abs(n.x) - .5) / .4)); if (Y < .36) o.lerp(LEG, ease((.36 - Y) / .12)); if (Y < .42 && Zz < .45) o.lerp(MUD, .5 * f); }
    if (headed > 0) { o.lerp(young ? RUST : DARK, headed * .4); if (Zz > hz(.7)) o.lerp(FACE, (young ? .3 : .6) * ease((Zz - hz(.7)) / .08)); if (e < .02) o.lerp(LEG, .9); if (Zz > hz(.875)) o.copy(NOSE); if (!young && Y < .5 && Zz > .58) o.lerp(FACE, .45); }
    return o;
  };
  const hair = (x, y, z, n) => { const X = x / k, Y = y / k - .4 * leg + .4, Zz = z / k / len, e = Math.hypot(Math.abs(x) - EYE[0], y - EYE[1], z - EYE[2]) / S; if (Zz > hz(.86)) return 0; if (e < .024) return 0; if (Y < .2) return .006 * k; if (Zz > hz(.64)) return (young ? .012 : .016) * k * ease((hz(.88) - Zz) / .1); const crest = young ? 0 : ease((.055 - Math.abs(X)) / .03) * ease((n.y - .5) / .3) * ease((Zz + .3) / .25); return ((young ? .026 : .034) + .07 * crest) * k; };
  const a = beast({name: young ? 'piglet' : 'wild boar', joints: J, cell: young ? .0135 : .021, melt: .07 * k, soft: 3e-4 * k * k,
    shapes: {hips: [{at: p(0, .5, -.36), r: r(.135, .165, .17)}], loin: [{at: p(0, .5, -.1), r: r(.155, .19, .28)}, {from: p(0, .57, -.34), to: p(0, .6, .08), r: r(.092, .1)}], chest: [{at: p(0, .51, .17), r: r(.15, .205, .22)}, {at: p(0, .6, .16), r: r(.08, .13, .17)}], neck: [{from: p(0, .53, .3), to: p(0, .53, .46), r: r(.15, .125)}], nape: [{from: p(0, .53, .44), to: p(0, .54, .55), r: r(.128, .112)}],
      head: [{at: q(0, .54, .62), r: rh(.095, .105, .12)}, {from: q(0, .53, .67), to: q(0, .475, .87), r: rh(.07, .042), melt: .05 * S}, {at: q(0, .5, .62), r: rh(.08, .07, .1)}]},
    legs: {fore: {at: p(.085, .44, .22), long: [.13 * leg * k, .15 * leg * k, .17 * leg * k], r: r(.082, .05, .031, .024)}, hind: {at: p(.08, .46, -.35), long: [.17 * leg * k, .165 * leg * k, .17 * leg * k], r: r(.105, .06, .033, .025)}}, tail: {at: p(0, .55, -.51), long: .2 * k, r: [.014 * k, .008 * k], n: 3, lean: .35},
    hoof: () => mesh([...[-1, 1].map(s => [new THREE.SphereGeometry(1, 8, 6).scale(.014 * k, .032 * k, .031 * k).translate(s * .0135 * k, .018 * k, .008 * k), '#1c1613']), ...[-1, 1].map(s => [new THREE.SphereGeometry(.008 * k, 5, 4).translate(s * .015 * k, .04 * k, -.022 * k), '#1c1613'])], 'trotter'),
    colour, hair, comb: (x, y, z) => y < .2 * k ? [0, -1, -.1] : z > hz(.64) * k * len ? [x * 3 / k, .1, -1] : [x * 1.5 / k, y > low(.6) * k ? .35 : -.5, -1], fur: {fine: young ? 260 : 125, sheen: young ? '#ffe2b0' : '#cbbba6', shine: .3, deep: .55}});
  const at = (x, y, z) => { const v = q(x, y, z); return [v[0] - H[0], v[1] - H[1], v[2] - H[2]]; }, ball = (rad, x, y, z, A = 1, B = 1, D = 1) => new THREE.SphereGeometry(rad * S, 14, 10).scale(A, B, D).translate(...at(x, y, z));
  const eye = s => [s * EYE[0] - H[0], EYE[1] - H[1], EYE[2] - H[2]], disc = new THREE.Group(); disc.position.set(...at(0, .474, .893)); disc.rotation.x = -.18;
  a.head.add(mesh([...[-1, 1].flatMap(s => { const e = eye(s), R = (young ? .0155 : .012) * S; return [[new THREE.SphereGeometry(R, 14, 10).scale(.8, 1, 1).translate(...e), '#0d0806'], [new THREE.SphereGeometry(R * .3, 6, 5).translate(e[0] + s * R * .62, e[1] + R * .4, e[2] + R * .45), '#ffffff']]; }), ...(young ? [] : [-1, 1].map(s => [twig([at(s * .034, .468, .8), at(s * .052, .478, .81), at(s * .054, .498, .802)], .006 * S, .003 * S, 5), '#efe6d0']))], 'boar face'));
  disc.add(mesh([[new THREE.CylinderGeometry(.041 * S, .044 * S, .018 * S, 20).rotateX(Math.PI / 2).scale(1.05, .92, 1), (x, y, z) => z > .008 * S ? C('#8d6f66') : NOSE], ...[-1, 1].map(s => [new THREE.SphereGeometry(.0095 * S, 8, 6).scale(.75, 1.15, .5).translate(s * .0165 * S, .001 * S, .0085 * S), '#2a1c18'])], 'boar snout')); a.head.add(disc);
  const ears = [-1, 1].map(s => { const e = new THREE.Group(), g = new THREE.SphereGeometry(1, 12, 10).scale(.036 * S, .066 * S, .013 * S).translate(0, .055 * S, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) > 0) P.setZ(i, P.getZ(i) * -.4); g.computeVertexNormals(); e.add(mesh([[g, (x, y) => Math.hypot(x / .036, (y / S - .055) / .066 * S) < .7 * S ? C('#a08470') : young ? C('#8a5630') : DARK]], 'boar ear')); e.position.set(...at(s * .066, .618, .575)); e.rotation.set(-.15, s * .5, s * -.55); a.head.add(e); return e; });
  return Object.assign(a, {ears, disc, size: k, snout: V3(...at(0, .474, .905))});
}
const V3 = (...v) => new THREE.Vector3(...v);
export const wildSow = () => boar({k: 1.12, young: false}), piglet = () => boar({k: .47, young: true});
