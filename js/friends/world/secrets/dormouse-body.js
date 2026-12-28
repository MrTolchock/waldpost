/* The hazel dormouse as an animal: golden fur, a cream throat, large black eyes, round ears, a tail furry all along. It has
   one skin from nose to tail over a small skeleton; whoever moves it (dormouse.js) says where its back runs, where
   each foot stands and where its tail lies, and the legs follow by themselves. */
import {THREE} from '../../../scene/materials.js';
import {ease, mesh, painted, twig} from './common.js';
import {pelt, skin, weigh} from './creature.js';
import {fbm} from '../noise.js';

/** Its measures (m), along z: where the joints of its back lie, how long the parts of its legs are, and those of its tail. */
export const BODY = {spine: [0, .07, .14, .185], fore: [.055, .055], hind: [.06, .062], tail: 8, link: .038, root: .07, girth: .078};
const FORE = [.04, -.02, .135], HIND = [.05, -.012, 0], K = 2.6;   // K: the head was drawn at this scale

/** Two kinds: the golden Haselmaus, and the grey Siebenschläfer with a dark ring round its eyes and a tail like a brush. */
export const HAZEL = {back: '#d58a37', deep: '#a9601f', belly: '#f6e3bd', feet: '#e9aea0', sheen: '#ffe2a8', ring: .55, brush: 1, hair: .026, inner: '#e8b48f', outer: '#c57f3a'};
export const GREY = {back: '#a3a5a8', deep: '#6d6f74', belly: '#f4f2ec', feet: '#e6b9ae', sheen: '#eef2f6', ring: .95, brush: 1.9, hair: .046, inner: '#d9b3a8', outer: '#8a8c91'};

export function hazelDormouse(look = HAZEL) {
  const C = new THREE.Color(), gold = new THREE.Color(look.back), deep = new THREE.Color(look.deep), cream = new THREE.Color(look.belly), rose = look.feet, coat = pelt({fine: 300, sheen: look.sheen, shine: .4, deep: .66});
  // the bones, each with its place at rest and the shapes that hang on it
  const bones = [], bone = (at, ...shapes) => { bones.push({at: new THREE.Vector3(...at), shapes}); return bones.length - 1; }, S = BODY.spine;
  bone([0, 0, S[0]], {at: [0, 0, -.008], r: [.078, .076, .084]});
  bone([0, 0, S[1]], {at: [0, .003, .066], r: [.073, .073, .07]});
  bone([0, 0, S[2]], {at: [0, -.002, .132], r: [.059, .062, .058]}, {from: [0, 0, .14], to: [0, .012, .19], r: [.052, .049]});
  bone([0, 0, S[3]], {at: [0, .02, .211], r: [.067, .065, .07]}, {from: [0, .01, .247], to: [0, -.005, .297], r: [.0415, .021]}, ...[-1, 1].map(s => ({at: [s * .031, -.0155, .242], r: [.034, .029, .039]})));
  const legs = [[-1, FORE, BODY.fore, [.023, .016, .011]], [1, FORE, BODY.fore, [.023, .016, .011]], [-1, HIND, BODY.hind, [.043, .025, .013]], [1, HIND, BODY.hind, [.043, .025, .013]]].map(([s, [x, y, z], [a, b], [r0, r1, r2]], i) => { const k = i < 2 ? 0 : 1, from = [s * x, y, z]; return {s, fore: !k, from: new THREE.Vector3(...from), base: k ? 0 : 2, a, b, up: bone(from, {from, to: [from[0], y - a, z], r: [r0, r1]}), low: bone([from[0], y - a, z], {from: [from[0], y - a, z], to: [from[0], y - a - b, z], r: [r1, r2]})}; });
  const tail = []; for (let i = 0; i < BODY.tail; i++) { const z = -BODY.root - i * BODY.link; tail.push(bone([0, 0, z], {from: [0, 0, z], to: [0, 0, z - BODY.link], r: [(.021 - i * .0009) * look.brush, (.0201 - i * .0009) * look.brush]})); }
  const fur = (x, y, z, n) => { C.copy(gold).lerp(deep, Math.max(0, Math.min(.7, n.y * .5 + (fbm(x * 35 + 3, z * 35 + y * 27) - .45) * .8))); return z > -.07 && y > -.1 ? C.lerp(cream, ease((-n.y - .15) / .5) * .9) : C; };
  const eye = (x, y, z) => Math.hypot(Math.abs(x) - .0494, y - .03, z - .2474), foot = (y, z) => z > -.06 && y < -.112;
  const g0 = skin(bones.flatMap(b => b.shapes), {melt: .034, cell: .0125, colour: (x, y, z, n) => { if (foot(y, z)) return C.set(rose); fur(x, y, z, n); if (z > .17 && y < 0) C.lerp(cream, .85 * ease((-y + .008) / .02)); return z > .17 && eye(x, y, z) < .033 + (look.ring - .55) * .02 ? C.lerp(deep, look.ring) : C; },
    hair: (x, y, z) => z < -.07 ? look.hair : z > .17 ? (z > .284 ? .002 : z > .252 ? .0075 : .0175) * Math.min(1, Math.max(0, (eye(x, y, z) - .0247) / .018)) : foot(y, z) ? 0 : y < -.07 ? .011 : .021, comb: (x, y, z) => z < -.07 ? [x * 9, y * 9, -1] : y < -.07 ? [0, -1, -.3] : [x * 3, y * 3 - .3, -1]});
  weigh(g0, bones);
  const g = new THREE.Group(), frame = bones.map(b => { const o = new THREE.Bone(); o.matrixAutoUpdate = false; g.add(o); return o; }), skeleton = new THREE.Skeleton(frame, bones.map(b => new THREE.Matrix4().makeTranslation(-b.at.x, -b.at.y, -b.at.z)));
  const body = new THREE.SkinnedMesh(g0, painted()); body.name = 'dormouse'; body.frustumCulled = false; body.receiveShadow = true; body.bind(skeleton, new THREE.Matrix4()); g.add(body); coat.over(body); body.children[0].frustumCulled = false;
  // face, ears and feet are firm and ride on the bones
  const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 16) => new THREE.SphereGeometry(r, n, Math.round(n * .7)).scale(sx, sy, sz).translate(x, y, z), head = new THREE.Group(); head.matrixAutoUpdate = false; g.add(head); const face = new THREE.Group(); face.scale.setScalar(K); head.add(face);
  face.add(mesh([...[-1, 1].flatMap(s => [[ball(.0092, s * .0178, .0118, .0235, .85, 1, 1, 20), '#0d0806'], [ball(.0026, s * .0228, .0152, .029, 1, 1, 1, 8), '#ffffff'], [ball(.0011, s * .0236, .0085, .0275, 1, 1, 1, 6), '#cfd8e6'], ...[0, 1, 2, 3, 4].map(k => [twig([[s * .006, -.001 - k * .0012, .042], [s * (.024 + k * .002), .002 + (k - 2) * .005, .043 - k * .003], [s * (.043 + k * .002), (k - 2) * .0095, .036 - k * .006]], .00045, .0002, 3), '#4b3626'])]), [ball(.0036, 0, .0012, .0512, 1.15, .8, .7, 10), '#d98f86'], ...[-1, 1].map(s => [ball(.001, s * .0016, .001, .0537, 1, 1, .6, 6), '#6b3b34'])], 'dormouse face'));
  const ears = [-1, 1].map(s => { const e = new THREE.Group(), q = new THREE.SphereGeometry(1, 18, 14).scale(.0135, .0145, .005).translate(0, .011, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * -.5 - .0005); q.computeVertexNormals(); e.add(mesh([[q, (x, y) => Math.hypot(x / .0135, (y - .011) / .0145) < .72 ? new THREE.Color(look.inner) : new THREE.Color(look.outer)]], 'dormouse ear')); e.position.set(s * .0155, .024, -.001); e.rotation.set(-.15, s * .5, s * -.5); face.add(e); return e; });
  const paws = legs.map(l => { const long = l.fore ? 1 : 1.35, o = mesh([[ball(.0125, 0, .002, .002, 1, .7, 1.2 * long, 10), rose], ...[-1.5, -.5, .5, 1.5].map(k => [twig([[k * .005, .001, .008 * long], [k * .0078, .003, .02 * long], [k * .009, -.006, .031 * long]], .0048, .0032, 5), rose])], 'dormouse paw'); o.matrixAutoUpdate = false; g.add(o); return o; });

  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Vector3(), M = new THREE.Matrix4();
  /** A bone at `at` whose z looks along `z`, its back towards `up`. */
  const lay = (m, at, z, up) => { Z.copy(z).normalize(); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X); m.makeBasis(X, Y, Z).setPosition(at); return m; };
  /** A leg bone from `a` to `b`; `ahead`: which way it looks. */
  const hang = (m, a, b, ahead) => { Y.copy(a).sub(b).normalize(); X.crossVectors(Y, ahead).normalize(); Z.crossVectors(X, Y); m.makeBasis(X, Y, Z).setPosition(a); };
  return {
    g, body, coat, ears, legs, head,
    /** pose.spine: 4 points of the back with pose.up, pose.look: which way the head points, pose.crown: its up; pose.feet: 4 × {at, up, ahead}; pose.tail: 9 points; pose.slim: 1 draws its knees in. */
    pose({spine, up, look, crown, feet, tail: T, tailUp, slim = 0}) {
      for (let k = 0; k < 3; k++) lay(frame[k].matrix, spine[k], Q.copy(spine[k + 1]).sub(spine[k]), up[k]);
      lay(frame[3].matrix, spine[3], look, crown); head.matrix.copy(frame[3].matrix);
      legs.forEach((l, i) => { const f = feet[i], from = P.copy(l.from).sub(bones[l.base].at).applyMatrix4(frame[l.base].matrix), wrist = Q.copy(f.at).addScaledVector(f.up, .013), way = wrist.clone().sub(from), far = Math.min(way.length(), (l.a + l.b) * .995), d = way.normalize();
        // elbow back, knee forward, both a little outwards
        const pole = new THREE.Vector3().setFromMatrixColumn(frame[l.base].matrix, 2).multiplyScalar(l.fore ? -1 : 1).addScaledVector(new THREE.Vector3().setFromMatrixColumn(frame[l.base].matrix, 0), l.s * .55 * (l.fore ? 1 : 1 - slim)), k = (l.a * l.a - l.b * l.b + far * far) / (2 * far), h = Math.sqrt(Math.max(0, l.a * l.a - k * k)); pole.addScaledVector(d, -pole.dot(d)).normalize();
        const joint = from.clone().addScaledVector(d, k).addScaledVector(pole, h), end = from.clone().addScaledVector(d, far), ahead = pole.clone().multiplyScalar(l.fore ? -1 : 1); hang(frame[l.up].matrix, from, joint, ahead); hang(frame[l.low].matrix, joint, end, ahead);
        lay(paws[i].matrix, end.clone().addScaledVector(f.up, -.013), f.ahead, f.up); f.slack = end.distanceTo(wrist); });
      tail.forEach((b, i) => lay(frame[b].matrix, T[i], Q.copy(T[i]).sub(T[i + 1]), tailUp)); head.matrixWorldNeedsUpdate = true;
      for (const o of [...frame, ...paws]) o.matrixWorldNeedsUpdate = true;
    },
  };
}
