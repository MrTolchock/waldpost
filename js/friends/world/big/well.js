/* What moves at the well (built by big/wonders.js): the crank with the rope wound on its beam, the rope, and the bucket with its
   handle and the water in it. They hang still until Fuchs winds them (secrets/well.js). Everything is given in the well's own
   directions: x along the beam towards the crank, y up from the ground, z to the front. */
import {THREE} from '../../../scene/materials.js';
import {TAU, mesh, painted} from '../secrets/common.js';
import {fbm} from '../noise.js';

/** The beam's height; where the rope leaves it; how the bucket hangs at rest (the top of its handle). */
export const BEAM = 1.42, REEL = .12, REST = 1.2, HANDLE = {x: 1.55, r: .19}, PAIL = {top: .172, foot: .132, tall: .27, bail: .165};
const RINGS = 14, SIDES = 6, ROPE = .0145;

/** Oak staves held by two iron hoops; the origin lies in the middle of the rim. */
function pail() {
  const {top, foot, tall} = PAIL, C = new THREE.Color(), staves = 14, wood = (x, y, z) => { const a = Math.atan2(z, x) / TAU * staves + 20, k = Math.floor(a), gap = Math.min(a - k, 1 - a + k); return C.set('#a87a4c').multiplyScalar((.8 + .3 * (Math.sin(k * 5.3) * .5 + .5)) * (.8 + .4 * fbm(k * 3.7 + x * 9, y * 26)) * (gap < .09 ? .5 : 1) * (1 - .35 * Math.max(0, (-y - tall * .55) / (tall * .45)))); };
  const wall = (r0, r1, h, flip) => { const g = new THREE.CylinderGeometry(r0, r1, h, staves * 6, 4, true).translate(0, -h / 2, 0); if (flip) { g.scale(-1, 1, 1); const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]]; g.computeVertexNormals(); g.attributes.normal.array.forEach((v, k, n) => { n[k] = k % 3 === 1 ? v : -Math.abs(v) * Math.sign(g.attributes.position.array[k]); }); } return g; };
  const hoop = (y, r) => new THREE.CylinderGeometry(r + .007, r + .0045, .026, 36, 1, true).translate(0, y, 0), iron = (x, y, z) => C.set('#4b4846').multiplyScalar(.75 + .6 * fbm(x * 30 + 2, z * 30 + y * 20)).lerp(new THREE.Color('#7a4a2c'), .35 * fbm(x * 14, z * 14 + 5)), at = y => top + (foot - top) * -y / tall;
  const inside = (x, y, z) => wood(x, y, z).multiplyScalar(.62 + .9 * y / tall + .3);
  return mesh([[wall(top, foot, tall), wood], [wall(top - .018, foot - .016, tall - .02, true), inside], [new THREE.RingGeometry(top - .018, top, staves * 6).rotateX(-Math.PI / 2), wood], [new THREE.CircleGeometry(foot, 24).rotateX(Math.PI / 2).translate(0, -tall + .006, 0), '#6b4a30'], [new THREE.CircleGeometry(foot - .01, 24).rotateX(-Math.PI / 2).translate(0, -tall + .02, 0), '#3d2b1e'],
    [hoop(-.055, at(-.055)), iron], [hoop(-.2, at(-.2)), iron], ...[-1, 1].map(s => [new THREE.BoxGeometry(.02, .06, .045).translate(s * (top + .004), .012, 0), iron])], 'well bucket');
}

export function wellWorks(yaw) {
  const group = new THREE.Group(), C = new THREE.Color(); group.name = 'well works'; group.rotation.y = yaw;
  // the rope on the beam and the crank turn together
  const hemp = (x, y, z) => C.set('#c9b184').multiplyScalar(.72 + .5 * fbm(x * 60 + 3, (y + z) * 60)), oak = (x, y, z) => C.set('#7d5a3b').multiplyScalar(.7 + .6 * fbm(x * 12 + y * 5, z * 30 + y * 30)), iron = '#3f3c3a', turning = [];
  for (let k = -3; k <= 3; k++) turning.push([new THREE.TorusGeometry(.089, .0165, 6, 20).rotateY(Math.PI / 2 + .05).translate(k * .031 + REEL - .05, 0, 0), hemp]);
  turning.push([new THREE.CylinderGeometry(.024, .024, .46, 10).rotateZ(Math.PI / 2).translate(1.23, 0, 0), iron], [new THREE.BoxGeometry(.045, HANDLE.r + .08, .06).translate(HANDLE.x - .1, -HANDLE.r / 2, 0), oak], [new THREE.CylinderGeometry(.028, .031, .2, 10).rotateZ(Math.PI / 2).translate(HANDLE.x, -HANDLE.r, 0), oak], [new THREE.SphereGeometry(.035, 10, 8).translate(HANDLE.x + .1, -HANDLE.r, 0), oak]);
  const crank = mesh(turning, 'well crank'), bucket = pail(), bail = mesh([[new THREE.TorusGeometry(PAIL.bail, .0085, 6, 26, Math.PI), iron]], 'bucket handle'), water = new THREE.Mesh(new THREE.CircleGeometry(PAIL.top - .024, 28).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({color: '#2c4347', specular: '#6f8a94', shininess: 60}));
  water.name = 'bucket water'; crank.position.y = BEAM; bail.position.y = .012; bail.rotation.order = 'YXZ'; bucket.add(bail, water); bucket.rotation.order = 'YXZ';
  const strands = new THREE.BufferGeometry(), at = new Float32Array((RINGS + 1) * SIDES * 3), nor = new Float32Array(at.length), tone = new Float32Array(at.length), index = [];
  for (let i = 0; i <= RINGS; i++) for (let j = 0; j < SIDES; j++) { const k = (i * SIDES + j) * 3; C.set('#c9b184').multiplyScalar((i + j) % 3 ? .95 : .7); tone.set([C.r, C.g, C.b], k); if (i < RINGS) { const p = i * SIDES + j, q = i * SIDES + (j + 1) % SIDES; index.push(p, p + SIDES, q, q, p + SIDES, q + SIDES); } }
  strands.setAttribute('position', new THREE.BufferAttribute(at, 3)); strands.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); strands.setAttribute('color', new THREE.BufferAttribute(tone, 3)); strands.setIndex(index);
  const rope = new THREE.Mesh(strands, painted()); rope.name = 'well rope'; rope.frustumCulled = false; group.add(crank, bucket, rope);
  const a = new THREE.Vector3(REEL, BEAM - .02, .1), b = new THREE.Vector3(), p = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
  /** The rope from the beam to the top of the handle, hanging through by `slack` metres. */
  function lay(slack) {
    b.set(0, PAIL.bail, 0).applyEuler(bail.rotation).add(bail.position).applyEuler(bucket.rotation).add(bucket.position);
    for (let i = 0; i <= RINGS; i++) { const u = i / RINGS, sag = 4 * u * (1 - u); p.lerpVectors(a, b, u); p.y -= sag * slack; d.subVectors(b, a); d.y -= 4 * (1 - 2 * u) * slack; d.normalize(); n.crossVectors(up, d).normalize(); m.crossVectors(d, n);
      for (let j = 0; j < SIDES; j++) { const w = j / SIDES * TAU, x = Math.cos(w), y = Math.sin(w), k = (i * SIDES + j) * 3; for (const [q, c] of [['x', 0], ['y', 1], ['z', 2]]) { nor[k + c] = n[q] * x + m[q] * y; at[k + c] = p[q] + nor[k + c] * ROPE; } } }
    strands.attributes.position.needsUpdate = strands.attributes.normal.needsUpdate = true;
  }
  /** How much water is in it, 0…1. */
  const fill = k => { water.visible = k > .02; const y = -PAIL.tall + .03 + k * (PAIL.tall - .075); water.position.y = y; water.scale.setScalar(1 + (PAIL.foot / PAIL.top - 1) * -y / PAIL.tall); };
  /** It hangs on its rope, the top of the handle at height y, and swings by `sway`. */
  function hang(y, sway = 0, full = 0) { const l = Math.max(.05, BEAM - y); bucket.position.set(REEL + Math.sin(sway) * l * .6, y - PAIL.bail, .1 + Math.sin(sway * 1.3) * l * .4); bucket.rotation.set(sway * .5, .35, -sway); bail.rotation.set(0, 0, 0); water.rotation.set(0, 0, 0); fill(full); lay(0); }
  /** It is held: where the middle of its rim is, which way it faces, how far it is tilted, how far the handle has dropped. */
  function hold(x, y, z, turn, tilt, drop, full, slack) { bucket.position.set(x, y, z); bucket.rotation.set(tilt, turn, 0); bail.rotation.set(drop, 0, 0); water.rotation.set(-tilt * .8, 0, 0); fill(full); lay(slack); }
  hang(REST); group.userData = {crank, bucket, hang, hold};
  return group;
}
