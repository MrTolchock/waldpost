/* Elbows and knees. The baked friends have one stiff piece for each arm and leg; here such a piece gets a joint in its middle
   and one at the wrist or ankle, without a new model: the same corners follow three bones instead of one.

   arm_i and leg_i stay what all poses move (characters3d.js, gestures.js, the tricks): they say where the paw or the foot
   is. The new bones hang below them and only decide how the limb gets there. So the paw stays exactly where a pose puts it, and
   whatever hangs on arm_i or is held there stays in the paw. A bent limb is a little longer than a straight one: that is what
   the elbow and the knee stick out by. No new triangles, no new draw calls: a few bones and a few sums for each friend. */
import {THREE} from '../scene/materials.js';

const clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* Where the joints are, seen from the shoulder and the hip (x points away from the middle): `mid` elbow or knee, `end` wrist or
   ankle, `soft` how far the bend spreads along the limb. */
const LIMBS = {fox: {arm: {mid: [.014, -.088, .018], end: [.028, -.158, .04], soft: .034, wrist: .016}, leg: {mid: [0, -.084, .008], end: [0, -.146, .014], soft: .036, wrist: .018}}};
export const hasJoints = id => id in LIMBS;

/** The bones for one limb, below the bone the poses move. */
function makeLimb(bone, kind, i, at) {
  const side = i ? 1 : -1, put = ([x, y, z]) => V(x * side, y, z), mid = put(at.mid), end = put(at.end), bones = ['upper', 'lower', 'tip'].map(n => Object.assign(new THREE.Bone(), {name: `${kind}_${n}_${i}`}));
  bones.forEach(b => bone.add(b)); bones[1].position.copy(mid); bones[2].position.copy(end);
  const low = end.clone().sub(mid);
  return {bone, kind, i, side, at, mid, end, low, a: mid.length(), b: low.length(), aim: mid.clone().normalize(), aimLow: low.clone().normalize(), bones, upper: bones[0], lower: bones[1], tip: bones[2], shift: [V(), mid, end], goal: V(), pole: V(), long: 1, was: null};
}
/** How much the corner at height y of the limb follows each of the three bones. */
function share(limb, y, out) {
  const t = -y, {soft, wrist} = limb.at, low = smooth(t, -limb.mid.y - soft, -limb.mid.y + soft), tip = smooth(t, -limb.end.y - wrist, -limb.end.y + wrist);
  out[1] = Math.round((1 - tip) * low * 255); out[2] = Math.round(tip * 255); out[0] = 255 - out[1] - out[2]; return out;
}
/** A piece that is worn on a limb (a sleeve) bends with it. */
export function bendWith(mesh, limb) {
  const g = mesh.geometry, P = g.attributes.position, index = new Uint8Array(P.count * 4), weight = new Uint8Array(P.count * 4), w = [];
  for (let n = 0; n < P.count; n++) { share(limb, P.getY(n), w); index.set([0, 1, 2, 0], n * 4); weight.set(w, n * 4); }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4, true));
  const out = new THREE.SkinnedMesh(g, mesh.material); out.name = mesh.name; out.frustumCulled = false; out.userData.worn = true;
  out.bind(new THREE.Skeleton(limb.bones, limb.shift.map(s => new THREE.Matrix4().makeTranslation(-s.x, -s.y, -s.z))), new THREE.Matrix4()); return out;
}

/** Gives a friend elbows and knees. `parts`: the joints the poses move; `meshes`: all its skinned meshes. */
export function createJoints(id, meshes, parts) {
  const at = LIMBS[id]; if (!at) return null;
  const arms = parts.arms.map((b, i) => makeLimb(b, 'arm', i, at.arm)), legs = parts.legs.map((b, i) => makeLimb(b, 'leg', i, at.leg)), limbs = [...arms, ...legs], v = V(), m = new THREE.Matrix4();
  for (const mesh of meshes) {
    const g = mesh.geometry, s = mesh.skeleton, first = s.bones.length;
    if (!g.userData.joints) {
      g.userData.joints = true; const P = g.attributes.position, J = g.attributes.skinIndex, index = new Uint8Array(P.count * 4), weight = new Uint8Array(P.count * 4), w = [], own = new Map(limbs.map((l, k) => [s.bones.indexOf(l.bone), [l, first + k * 3, m.clone().multiplyMatrices(s.boneInverses[s.bones.indexOf(l.bone)], mesh.bindMatrix)]]));
      for (let n = 0; n < P.count; n++) {
        const j = J.getX(n), hit = own.get(j); index[n * 4] = j;   // the first one stays the bone of the piece: the face, the coat and the paws find their corners by it
        if (!hit) { weight[n * 4] = 255; continue; }
        share(hit[0], v.fromBufferAttribute(P, n).applyMatrix4(hit[2]).y, w); for (const k of [0, 1, 2]) { index[n * 4 + k + 1] = hit[1] + k; weight[n * 4 + k + 1] = w[k]; }
      }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4, true));
    }
    mesh.bind(new THREE.Skeleton([...s.bones, ...limbs.flatMap(l => l.bones)], [...s.boneInverses, ...limbs.flatMap(l => l.shift.map(p => m.clone().makeTranslation(-p.x, -p.y, -p.z).multiply(s.boneInverses[s.bones.indexOf(l.bone)])))]), mesh.bindMatrix);
  }
  let last = 0; const along = V(), out = V(), knee = V(), turn = new THREE.Quaternion(), X = V(1), Y = V(0, 1), Z = V(0, 0, 1), up = V(), v4 = new THREE.Quaternion(), all = new THREE.Quaternion(), body = parts.body, ground = legs.map(l => parts.bodyY + l.bone.position.y + l.end.y);

  /** Two bones from the shoulder to `goal`, `long` times as long as at rest, the joint on the side of `pole`. */
  function solve(l) {
    const d = Math.max(.02, l.goal.length()), far = l.a + l.b; let k = Math.max(l.long, d / far); const a = l.a * k, b = l.b * k, x = clamp((a * a - b * b + d * d) / (2 * d), -a, a), h = Math.sqrt(Math.max(0, a * a - x * x));
    along.copy(l.goal).normalize(); out.copy(l.pole).addScaledVector(along, -l.pole.dot(along)); if (out.lengthSq() < 1e-6) out.set(0, 0, l.kind === 'arm' ? -1 : 1); out.normalize(); knee.copy(along).multiplyScalar(x).addScaledVector(out, h);
    l.upper.quaternion.setFromUnitVectors(l.aim, v.copy(knee).normalize()); l.upper.scale.y = k; l.lower.position.copy(knee); l.lower.quaternion.setFromUnitVectors(l.aimLow, v.copy(l.goal).sub(knee).normalize()); l.lower.scale.y = k; l.tip.position.copy(l.goal);
  }
  /** Something a scene has put on the arm itself: then the paw stays exactly where the pose has it. */
  const laden = l => l.bone.userData.holding || l.bone.userData.placed > .01 || l.bone.children.some(c => !c.isBone && !c.userData.worn && c.visible);

  function arm(l, dt, {walking, asleep, still}) {
    const r = l.bone.rotation, size = l.bone.scale.y, high = smooth(-r.x, 1.7, 2.6), wide = smooth(Math.abs(r.z), .9, 1.7), ahead = clamp(-r.x / .95, -1, 1), free = l.free = (l.free ?? 1) + ((laden(l) ? 0 : 1) - (l.free ?? 1)) * (still ? 1 : Math.min(1, dt * 16));
    const bend = asleep ? .03 : walking ? .06 + .05 * ahead : .05 + .035 * smooth(-r.x, .3, 1.2);
    l.long = Math.max(1 + bend * (1 - smooth(size, 1.1, 1.45) * .75), .985 / size);   // drawn together it bends, instead of growing thick
    l.pole.set(l.side * (.35 + 1.2 * high), .25 * wide, -1 + .9 * high);
    // walking he lifts the forearm; waving it swings further than the upper arm, a little later
    const rise = walking ? (.45 + .4 * ahead) : 0; l.rise = still ? rise * free : (l.rise || 0) + (rise * free - (l.rise || 0)) * Math.min(1, dt * 12);
    l.slow = l.was === null || still ? r.z : l.slow + (r.z - l.slow) * Math.min(1, dt * 7); l.was = r.z; const wave = clamp((r.z - l.slow) * 1.2, -.45, .45) * high * free;
    turn.setFromAxisAngle(X, -l.rise); l.goal.copy(l.low).applyQuaternion(turn); if (wave) l.goal.applyQuaternion(turn.setFromAxisAngle(Z, wave)); l.goal.add(l.mid);
    l.tip.quaternion.setFromAxisAngle(X, -l.rise * .9); if (wave) l.tip.quaternion.premultiply(turn); solve(l);
  }
  function leg(l, dt, {walking, asleep, still, stride}) {
    const go = l.go = still ? 0 : (l.go || 0) + ((walking ? 1 : 0) - (l.go || 0)) * Math.min(1, dt * 14), swing = go * Math.max(0, (l.i ? 1 : -1) * Math.cos(stride));   // go: how much he walks, so that starting and stopping are no jerk
    all.copy(body.quaternion).multiply(l.bone.quaternion); up.copy(Y).applyQuaternion(v4.copy(all).invert());
    const lean = Math.atan2(-up.z, up.y), sat = asleep ? 0 : (1 - go) * smooth(-lean, .65, 1.3);   // lean: how far the leg points forward (-) or back (+), seen from the ground
    l.goal.copy(l.low); if (sat) l.goal.applyQuaternion(turn.setFromAxisAngle(X, .95 * sat)); l.goal.add(l.mid);   // sitting, climbing, leaping: the shank hangs from the knee
    l.long = asleep ? 1 : 1.012 + .018 * go + .03 * (1 - go) * smooth(Math.abs(lean), .15, .6);
    if (swing) l.goal.addScaledVector(up, .05 * swing);
    // a foot never sinks into the ground: he goes down in his knees
    knee.copy(l.goal).applyQuaternion(l.bone.quaternion).add(l.bone.position).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position); const deep = asleep ? 0 : (1 - smooth(Math.abs(parts.root.rotation.x), .08, .3)) * clamp(ground[l.i] + .02 * swing - knee.y, 0, .11); if (deep > 0) l.goal.addScaledVector(up, deep);
    l.pole.set(l.side * (.12 + 2.5 * deep), 0, 1); const flat = go * (.35 * swing * smooth(lean, -.2, .2) - lean * (lean > 0 ? .15 : .62)) - (1 - go) * lean * smooth(deep, .002, .03) * (1 - sat); l.tip.quaternion.setFromAxisAngle(X, flat + .35 * sat); solve(l);
  }
    return {arms, legs, /** Last of all, when the poses have come together. */
    update(dt, state = {}) { const how = {walking: parts.stride !== null && !['trick', 'gesture', 'point'].includes(state.action), asleep: state.action === 'sleep', still: !!state.reduced, stride: parts.stride ?? last}; last = how.stride; for (const l of arms) arm(l, dt, how); for (const l of legs) leg(l, dt, how); }};
}
