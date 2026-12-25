/* The dwarfs at work. Each is put together from parts of works.js: body, head with its beard or plaits, eyelids, legs, and
   arms with elbows. What they work with is moved first; their hands then go to where it has to be held (`reach`). */
import {THREE} from '../../../../scene/materials.js';
import {TAU, clamp, lerp, sstep} from '../../noise.js';

const UPPER = .13, FORE = .15, v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), pole = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion();
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** `head`: long, short (beards), plaits, kid; h: height with the hat. Faces z. */
export function createWorker(W, {head = 'long', h = .86, coat = '#3f6f8c', hat = '#a83a2c', hair = '#e6dfd0', apron = null, trousers = '#5f4835', skin = '#e8a886', goggles = false, x = 0, y = 0, z = 0, yaw = 0, parent = W.root, seed = 0, far = false}) {
  const root = new THREE.Object3D(); parent.add(root); root.position.set(x, y, z); root.rotation.y = yaw; root.scale.setScalar(h);
  const W0 = W; W = {...W0, part: (n, p, c) => W0.part((far ? 'far' : '') + n, p, c)};
  const colours = {1: coat, 2: hat, 3: hair, 4: trousers, 5: apron || '#6b4a32', 6: skin}, body = W.part(apron ? 'bodyapron' : 'body', root, colours), top = W.part('head' + head, body, colours); top.position.y = .475;
  const lids = W.part('lids', top, colours), glass = goggles ? W.part('goggles', top) : null; if (glass) { glass.position.set(0, .205, .148); glass.rotation.x = -.25; }
  const arms = [-1, 1].map((s, i) => { const up = W.part('upperarm', body, colours); up.position.set(s * .165, .42, 0); const fore = W.part(i ? 'armR' : 'armL', up, colours); fore.position.y = -UPPER; return {up, fore, side: s}; });
  const legs = [-1, 1].map(s => { const l = W.part('leg', body, colours); l.position.set(s * .088, .168, 0); return l; });
  const d = {
    root, body, top, arms, legs, lids, glass, home: {x, y, z, yaw}, h, notice: 0, wave: 0, hop: 0, seed, blink: seed * 1.7 % 4,
    /** Puts a tool into the dwarf's keeping: it moves with the body. */
    tool(name, colours = null) { return W0.part(name, body, colours); },
    rest() { body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); body.scale.set(1, 1, 1); top.rotation.set(0, 0, 0); legs.forEach((l, i) => { l.rotation.set(0, 0, 0); l.position.set(legs[i].x0 ??= l.position.x, .168, 0); }); arms.forEach(a => { a.up.quaternion.setFromEuler(E.set(.1, 0, a.side * .32)); a.fore.quaternion.setFromEuler(E.set(-.35, 0, -a.side * .1)); }); },
    /** Hand i goes to a point of the body's own room (1 = the dwarf's height); k: how far on its way. */
    reach(i, p, k = 1) { const a = arms[i], s = a.up.position; v0.copy(p).sub(s); const l = clamp(v0.length(), .06, UPPER + FORE - .002); v0.normalize(); const c = clamp((UPPER * UPPER + l * l - FORE * FORE) / (2 * UPPER * l), -1, 1), b = Math.acos(c); pole.set(a.side * .75, -.8, -.35); v1.crossVectors(v0, pole).normalize(); v2.copy(v0).applyAxisAngle(v1, b); /* the upper arm */ q0.setFromUnitVectors(down, v2); pole.copy(v0).multiplyScalar(l).addScaledVector(v2, -UPPER).normalize(); q1.setFromUnitVectors(down, pole); pole.set(0, 0, 0); q1.premultiply(q2.copy(q0).invert()); if (k >= 1) { a.up.quaternion.copy(q0); a.fore.quaternion.copy(q1); } else { a.up.quaternion.slerp(q0, k); a.fore.quaternion.slerp(q1, k); } },
    /** A point of the hall, seen from his body. */
    local(p) { root.updateMatrix(); body.updateMatrix(); m0.multiplyMatrices(root.matrix, body.matrix).invert(); return p.applyMatrix4(m0); },
    /** The same for a point of the hall. */
    grasp(i, p, k = 1) { root.updateMatrix(); body.updateMatrix(); m0.multiplyMatrices(root.matrix, body.matrix).invert(); d.reach(i, t0.copy(p).applyMatrix4(m0), k); },
    /** Holds a tool of his at points of the tool's own room. */
    hold(tool, ...grips) { tool.updateMatrix(); grips.forEach((g, i) => { if (g) d.reach(i, t0.set(...g).multiply(tool.scale).applyQuaternion(tool.quaternion).add(tool.position)); }); },
    walk(t, k = 1) { legs.forEach((l, i) => { l.rotation.x = Math.sin(t + i * Math.PI) * .7 * k; }); body.position.y = Math.abs(Math.sin(t)) * .03 * k; body.rotation.z = Math.sin(t) * .05 * k; arms.forEach((a, i) => { a.up.quaternion.setFromEuler(E.set(-Math.sin(t + i * Math.PI) * .7 * k, 0, a.side * .3)); }); },
    /** How far a step carries him, in metres for each unit of `walk`'s time: feet that stand on the ground do not slide. */
    stride: (k = 1) => 2 * Math.sin(.7 * k) * .168 * h / Math.PI,
    sit() { legs.forEach((l, i) => { l.rotation.set(-1.5, i ? .2 : -.2, 0); }); },
    /** Looks towards a point of the hall. */
    look(p, k = 1) { const w = t0.copy(p); root.updateMatrix(); body.updateMatrix(); m0.multiplyMatrices(root.matrix, body.matrix).invert(); w.applyMatrix4(m0); w.y -= .6; const yaw = clamp(Math.atan2(w.x, w.z), -1.15, 1.15), pitch = clamp(-Math.atan2(w.y, Math.hypot(w.x, w.z)), -.55, .5); top.rotation.y = lerp(top.rotation.y, yaw, k); top.rotation.x = lerp(top.rotation.x, pitch, k); },
    /** Leaves what he does, looks at Fuchs in the window and waves. */
    greet(t, eye, k) { d.look(eye, k); const s = Math.sin(t * 12) * .05; d.reach(1, t1.set(.25 + s, .66, .1), k); body.position.y += Math.max(0, Math.sin(t * 7)) * .05 * k; top.rotation.z += Math.sin(t * 6) * .07 * k; },
    /** Eyelids; every few seconds, and shut in sleep. */
    face(dt, t, reduced, asleep = false) { d.blink -= dt; if (d.blink < -.13) d.blink = 2 + (Math.sin(t * 7 + seed) + 1) * 2.2; const shut = asleep ? 1 : d.blink < 0 && !reduced ? 1 : 0; lids.visible = !!shut; },
  }; return d;
}
const E = new THREE.Euler(), m0 = new THREE.Matrix4(), t0 = new THREE.Vector3(), t1 = new THREE.Vector3(), q2 = new THREE.Quaternion();
export const steer = (d, yaw, k) => { d.root.rotation.y += turnTo(d.root.rotation.y, yaw) * clamp(k, 0, 1); };
export {TAU, clamp, lerp, sstep};
