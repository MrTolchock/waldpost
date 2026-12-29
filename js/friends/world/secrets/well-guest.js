/* Who now and then comes up in the bucket of the well (well.js): a common frog (Grasfrosch). It looks over the rim, leaps out
   past Fuchs into the grass and hops away. The hind legs are thigh, shin and foot on joints: folded beside it when it sits,
   stretched out behind it in the air. Its front looks to +z; the origin is under its belly. */
import {THREE} from '../../../scene/materials.js';
import {ease, mesh, painted, part} from './common.js';
import {skin} from './creature.js';
import {fbm} from '../noise.js';

/** What a pull at the well brings: one time in six, by chance, a frog or an apple; otherwise only water. */
export const brings = dice => dice() < 1 / 6 ? dice() < .5 ? 'frog' : 'apple' : null;

const G = 9.4, C = new THREE.Color(), D = new THREE.Color(), SIZE = 2.1;
const colour = (x, y, z, n) => { const spots = fbm(x * 70 + 5, z * 70 + y * 40), mask = z > .022 && y > .03 && y < .044 && Math.abs(x) > .011; C.set(mask ? '#4b3a1c' : '#7f9440').lerp(D.set('#4c5a26'), spots > .56 ? .75 : 0).lerp(D.set('#e6d9a8'), Math.max(0, Math.min(1, (.022 - y) * 90)) * (n && n.y < .3 ? 1 : .3)); return C; };
const LEG = [['thigh', .036, .0095, .0075], ['shin', .037, .0072, .004], ['foot', .034, .004, .0062]];
/** The angle of each part of the leg to the one before (0 straight back), folded and stretched. */
const FOLDED = [2.55, -2.75, 2.7], LONG = [.32, -.18, .1];

export function frog() {
  const group = new THREE.Group(); group.name = 'frog from the well'; group.scale.setScalar(SIZE);
  const body = new THREE.Mesh(skin([{at: [0, .026, -.006], r: [.023, .018, .034]}, {at: [0, .034, .026], r: [.02, .0135, .02]}, {at: [.0125, .046, .028], r: [.0062, .0062, .0068], melt: .006}, {at: [-.0125, .046, .028], r: [.0062, .0062, .0068], melt: .006},
    ...[1, -1].flatMap(s => [{from: [s * .015, .026, .014], to: [s * .029, .014, .02], r: [.0065, .0045]}, {from: [s * .029, .014, .02], to: [s * .026, .002, .03], r: [.0045, .0035]}, {from: [s * .026, .002, .03], to: [s * .031, .0015, .041], r: [.0035, .0022]}])], {melt: .012, cell: .0032, colour}), painted()); body.name = 'frog body';
  const eyes = mesh([1, -1].flatMap(s => [[new THREE.SphereGeometry(.0052, 12, 9).translate(s * .0155, .0478, .0295), '#c99a35'], [new THREE.SphereGeometry(.0041, 10, 8).scale(.8, .75, 1).translate(s * .0178, .0482, .0302), '#0f0b07']]), 'frog eyes'); body.add(eyes); group.add(body);
  const legs = [1, -1].map(side => { let at = new THREE.Group(); at.position.set(side * .014, .02, -.022); body.add(at); return LEG.map(([name, long, r0, r1], i) => { const m = new THREE.Mesh(skin([{from: [0, 0, 0], to: [0, 0, -long], r: [r0, r1]}, ...(i === 2 ? [-1, 0, 1].map(k => ({from: [0, 0, -long], to: [k * .009, -.0005, -long - .013], r: [.0028, .0014]})) : [])], {melt: .005, cell: .0032, colour: (x, y, z) => { C.set('#7a8c3c'); return Math.sin(z * 420 + i) > .35 ? C.set('#4c5a26') : C; }}), painted()); m.name = 'frog ' + name; at.add(m); const joint = at; at = new THREE.Group(); at.position.z = -long; joint.add(at); return {joint, side}; }); });
  /** How far the hind legs are stretched, 0…1. */
  function stretch(k) { for (const leg of legs) leg.forEach(({joint, side}, i) => { joint.rotation.y = -side * (FOLDED[i] + (LONG[i] - FOLDED[i]) * k); }); body.position.y = 0; }
  stretch(0);
  return {group, body, stretch,
    sit(x, y, z, yaw, tip = 0, breath = 0) { group.position.set(x, y, z); group.rotation.set(-tip, yaw, 0, 'YXZ'); body.scale.set(1 + .02 * breath, 1 + .03 * breath, 1); stretch(0); },
    /** `u` seconds after it left `a` for `b`, flying `long` seconds: pushes off, stretches out, draws its legs in and lands. */
    leap(a, b, u, long) { const k = Math.min(1, u / long), vy = (b.y - a.y) / long + G / 2 * long, yaw = Math.atan2(b.x - a.x, b.z - a.z), v = Math.hypot(b.x - a.x, b.z - a.z) / long, y = a.y + vy * u - G / 2 * u * u;
      group.position.set(a.x + (b.x - a.x) * k, k < 1 ? y : b.y, a.z + (b.z - a.z) * k); group.rotation.set(-Math.atan2(vy - G * u, v) * .8 * ease(part(k, 0, .12)) * (1 - ease(part(k, .82, 1))), yaw, 0, 'YXZ'); body.scale.set(1, 1, 1); stretch(ease(part(k, 0, .14)) * (1 - ease(part(k, .45, .92)))); return k >= 1; }};
}
