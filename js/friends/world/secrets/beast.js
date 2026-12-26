/* A hoofed animal of the forest (red-deer.js, boar-body.js): one skin with fur over a skeleton of hips, loin, chest, neck and
   head, four legs of three parts each and a tail. Whoever moves it says where its hips are, how its neck and head are
   held and where each hoof stands; the legs follow by themselves, so that a hoof on the ground stays where it is.
   At rest an animal looks along +z, its back up, its soles at y = 0. */
import {THREE} from '../../../scene/materials.js';
import {painted} from './common.js';
import {pelt, skin, weigh} from './creature.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), LINE = ['hips', 'loin', 'chest', 'neck', 'nape', 'head'];
const X = V(), Y = V(), Z = V();
/** A part that hangs from `a` down to `b`, its front towards `ahead`. */
const hang = (m, a, b, ahead) => { Y.copy(a).sub(b).normalize(); X.crossVectors(Y, ahead).normalize(); Z.crossVectors(X, Y); return m.makeBasis(X, Y, Z).setPosition(a); };

/** spec: {name, joints: {hips, loin, chest, neck, nape, head: [x, y, z]}, shapes: the same names → shapes of the skin,
    legs: {fore, hind: {at: [x, y, z] of the shoulder or hip on its left, long: [upper, lower, cannon], r: [at the top, elbow, wrist, ankle]}},
    tail: {at, long, r: [..], n, lean}, hoof(fore) → a mesh with its sole at the origin, colour, hair, comb, melt, cell, fur: options of its coat}. */
export function beast(spec) {
  const {joints: J, legs: L, tail: T} = spec, bones = [], bone = (at, ...shapes) => { bones.push({at: V(...at), shapes}); return bones.length - 1; }, line = LINE.map(k => bone(J[k], ...spec.shapes[k]));
  const legs = [0, 1, 2, 3].map(i => { const fore = i < 2, l = fore ? L.fore : L.hind, s = i % 2 ? 1 : -1, [x, y, z] = [s * l.at[0], l.at[1], l.at[2]], [a, b, c] = l.long, [r0, r1, r2, r3] = l.r;
    return {fore, s, a, b, c, base: line[fore ? 2 : 0], from: V(x, y, z), up: bone([x, y, z], {from: [x, y, z], to: [x, y - a, z], r: [r0, r1]}), low: bone([x, y - a, z], {from: [x, y - a, z], to: [x, y - a - b, z], r: [r1, r2]}), foot: bone([x, y - a - b, z], {from: [x, y - a - b, z], to: [x, y - a - b - c * .93, z], r: [r2, r3]})}; });
  const tail = Array.from({length: T.n}, (_, i) => { const d = V(0, -Math.cos(T.lean), -Math.sin(T.lean)).multiplyScalar(T.long / T.n), p = V(...T.at).addScaledVector(d, i), q = p.clone().add(d); return bone(p.toArray(), {from: p.toArray(), to: q.toArray(), r: [T.r[0] + (T.r[1] - T.r[0]) * i / T.n, T.r[0] + (T.r[1] - T.r[0]) * (i + 1) / T.n]}); });
  const g0 = weigh(skin(bones.flatMap(b => b.shapes), {melt: spec.melt, cell: spec.cell, colour: spec.colour, hair: spec.hair, comb: spec.comb}), bones, spec.soft ?? 6e-4);
  const g = new THREE.Group(), frame = bones.map(() => { const o = new THREE.Bone(); o.matrixAutoUpdate = false; g.add(o); return o; }), skeleton = new THREE.Skeleton(frame, bones.map(b => new THREE.Matrix4().makeTranslation(-b.at.x, -b.at.y, -b.at.z)));
  const coat = pelt(spec.fur), body = new THREE.SkinnedMesh(g0, painted()); g.name = spec.name; body.name = spec.name + ' skin'; body.frustumCulled = false; body.receiveShadow = true; body.bind(skeleton, new THREE.Matrix4()); g.add(body); coat.over(body); body.children[0].frustumCulled = false;
  const head = new THREE.Group(); head.matrixAutoUpdate = false; g.add(head); const hooves = legs.map(l => { const o = spec.hoof(l.fore); o.matrixAutoUpdate = false; g.add(o); return o; });
  const steps = LINE.map((k, i) => i ? V(...J[k]).sub(V(...J[LINE[i - 1]])) : V()), E = new THREE.Euler(0, 0, 0, 'YXZ'), R = new THREE.Matrix4(), Q = new THREE.Quaternion(), ONE = V(1, 1, 1), tailStep = V(0, -Math.cos(T.lean), -Math.sin(T.lean)).multiplyScalar(T.long / T.n), tailFrom = V(...T.at).sub(V(...J.hips));
  return {
    g, head, body, coat, legs,
    /** What a foot stands under when it is at ease: [to its left, ahead] from the middle of the hips, for legs 0…3 (fore −1, fore 1, hind −1, hind 1). */
    homes: legs.map(l => [l.from.x * 1.02, l.from.z - J.hips[2] + (l.fore ? 0 : -.05 * J.hips[1])]), tall: J.hips[1],
    /** at: where the hips are; yaw, pitch (nose down), roll; loin, chest, neck, nape, head: [yaw, pitch, roll] against the part before it; feet: 4 × {at, up, ahead, tilt: how far the wrist is ahead of the hoof (rad)}; tail: [sideways, up]. */
    pose({at, yaw = 0, pitch = 0, roll = 0, feet, tail: wag = [0, 0], ...line3}) {
      LINE.forEach((k, i) => { const m = frame[line[i]].matrix, [y, p, r] = i ? line3[k] || [0, 0, 0] : [yaw, pitch, roll]; R.compose(i ? steps[i] : at, Q.setFromEuler(E.set(p, y, r || 0)), ONE); if (i) m.multiplyMatrices(frame[line[i - 1]].matrix, R); else m.copy(R); });
      head.matrix.copy(frame[line[5]].matrix);
      legs.forEach((l, i) => {
        const f = feet[i], B = frame[l.base].matrix, from = l.from.clone().sub(bones[l.base].at).applyMatrix4(B), fwd = V().setFromMatrixColumn(B, 2), side = V().setFromMatrixColumn(B, 0), up = f.up || UP, t = (f.tilt || 0) + (l.fore ? .02 : -.2), ahead = (f.ahead || fwd).clone().addScaledVector(up, -(f.ahead || fwd).dot(up)).normalize();
        const wrist = f.at.clone().addScaledVector(up, l.c * Math.cos(t)).addScaledVector(ahead, l.c * Math.sin(t)), way = wrist.clone().sub(from), far = Math.max(Math.abs(l.a - l.b) * 1.1, Math.min(way.length(), (l.a + l.b) * .998)), d = way.normalize(), pole = fwd.multiplyScalar(l.fore ? -1 : 1).addScaledVector(side, l.s * .12); pole.addScaledVector(d, -pole.dot(d)).normalize();
        const k = (l.a * l.a - l.b * l.b + far * far) / (2 * far), h = Math.sqrt(Math.max(0, l.a * l.a - k * k)), joint = from.clone().addScaledVector(d, k).addScaledVector(pole, h), end = from.clone().addScaledVector(d, far), sole = f.at.clone().sub(end).normalize().multiplyScalar(l.c).add(end), front = pole.clone().multiplyScalar(l.fore ? -1 : 1);
        hang(frame[l.up].matrix, from, joint, front); hang(frame[l.low].matrix, joint, end, front); hang(frame[l.foot].matrix, end, sole, ahead); hang(hooves[i].matrix, V().copy(sole).addScaledVector(up, 1 - Math.abs(t) * .4).add(V().copy(end).sub(sole).multiplyScalar(Math.abs(t) * 2)), sole, ahead).setPosition(sole); f.slack = sole.distanceTo(f.at); });
      { const m = R.copy(frame[line[0]].matrix), p = tailFrom.clone(); tail.forEach((b, i) => { frame[b].matrix.multiplyMatrices(i ? frame[tail[i - 1]].matrix : m, new THREE.Matrix4().compose(i ? tailStep : p, new THREE.Quaternion().setFromEuler(E.set(wag[1] / T.n * 1.2, 0, wag[0] / T.n * 1.2)), ONE)); }); }
      head.matrixWorldNeedsUpdate = true; for (const o of [...frame, ...hooves]) o.matrixWorldNeedsUpdate = true;
    },
  };
}

/** Walking along a way so that no hoof slides: each one stands still while the body passes over it, and swings on to where it will stand
    next. points: [x, z]…; floor(x, z) → height; homes: of the animal; stride: metres the body goes in one round of all four legs;
    off: when in the round each leg begins to stand (a walk, unless given); duty: which part of the round it stands. */
export function walk({points, floor, homes, stride, off = [.25, .75, 0, .5], duty = .64, high = .12, fold = .8}) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); curve.arcLengthDivisions = 400; const long = curve.getLength(), P = V(), D = V();
  const frame = s => { const u = Math.max(0, Math.min(1, s / long)); curve.getPointAt(u, P); curve.getTangentAt(u, D); return {x: P.x, z: P.z, yaw: Math.atan2(D.x, D.z)}; };
  const stand = (s, [x, z]) => { const f = frame(s), c = Math.cos(f.yaw), n = Math.sin(f.yaw), px = f.x + x * c + z * n, pz = f.z - x * n + z * c; return V(px, floor(px, pz), pz); };
  return {long, frame, stand,
    /** How the animal stands at s of its way: where the middle of its hips is on the ground, how it slopes, and its feet. back: it walks this way in the other direction. */
    at(s) { const f = frame(s), feet = homes.map((h, i) => { const u = s / stride + off[i], n = Math.floor(u), q = u - n, a = Math.max(0, Math.min(long, (n - off[i] + duty / 2) * stride)); if (q < duty) return {at: stand(a, h), tilt: (q / duty - .5) * .24}; const b = Math.max(0, Math.min(long, a + stride)), k = (q - duty) / (1 - duty), e = k * k * (3 - 2 * k), w = Math.sin(k * Math.PI), r = Math.min(1, (b - a) / stride * 1.3), p = stand(a, h).lerp(stand(b, h), e); p.y += w * high * r; return {at: p, tilt: w * fold * r * (i < 2 ? 1 : .75)}; });
      const y = i => feet.slice(i, i + 2).reduce((m, p) => m + Math.min(p.at.y, floor(p.at.x, p.at.z)), 0) / 2, long2 = homes[0][1] - homes[2][1]; return {...f, y: y(2), pitch: -Math.atan2(y(0) - y(2), long2), feet, beat: s / stride}; }};
}
/** The same for an animal that stands somewhere, its body turned to `yaw`. */
export function standing({x, z, yaw}, homes, floor) { const c = Math.cos(yaw), n = Math.sin(yaw), feet = homes.map(([a, b]) => { const px = x + a * c + b * n, pz = z - a * n + b * c; return {at: V(px, floor(px, pz), pz), tilt: 0}; }), y = i => (feet[i].at.y + feet[i + 1].at.y) / 2; return {x, z, yaw, y: y(2), pitch: -Math.atan2(y(0) - y(2), homes[0][1] - homes[2][1]), feet, beat: 0}; }
