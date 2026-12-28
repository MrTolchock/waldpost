/* The sawn face of an old stump: rings, a few cracks, its edge a little uneven; [geometry, colour by place] for `mesh`. It lies at y = 0. */
import {THREE} from '../../scene/materials.js';
import {TAU} from '../world/secrets/common.js';
import {fbm, rng} from '../world/noise.js';

export function sawnFace(wide, {seed = 611, hollow = .012, uneven = 1, cracks = [.7, 2.9, 4.6], N = 84, M = 30} = {}) {
  const R = rng(seed), C = new THREE.Color(), rough = Array.from({length: 3}, () => R() * 6.28), edge = a => 1 + uneven * (.045 * Math.sin(a * 3 + rough[0]) + .03 * Math.sin(a * 5 + rough[1]) + .018 * Math.sin(a * 11 + rough[2])), pos = [], idx = [];
  for (let r = 0; r <= M; r++) for (let k = 0; k <= N; k++) { const a = k / N * TAU, u = r / M, w = u * wide * (1 + (edge(a) - 1) * u * u); pos.push(Math.cos(a) * w, -hollow * (1 - u * u) + (u > .97 ? -.008 : 0), Math.sin(a) * w); } for (let r = 0; r < M; r++) for (let k = 0; k < N; k++) { const i = r * (N + 1) + k; idx.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const wood = (x, y, z) => { const d = Math.hypot(x, z), a = Math.atan2(z, x), ring = .5 + .5 * Math.sin((d / edge(a) * 62 + fbm(x * 5 + 3, z * 5) * 2.2) * 2.1), crack = cracks.some(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * d < .0052 && d > .12); C.set('#e2bd86').lerp(new THREE.Color('#b98a52'), ring * .5 + .15 * fbm(x * 30, z * 30)); if (d > wide * edge(a) * .955) C.lerp(new THREE.Color('#7a5436'), .7); return crack ? C.lerp(new THREE.Color('#5d3d22'), .75) : C; };
  return [g, wood];
}
/** A short piece of trunk with bark, its foot at y = 0: a stool. */
export function stool(wide, high, {seed = 88} = {}) {
  const N = 48, pos = [], idx = [], C = new THREE.Color(), ridge = a => .016 * Math.sin(a * 15 + 2 * Math.sin(a * 2)) + .01 * Math.sin(a * 3 + seed); for (const [y, k] of [[-.12, 1.1], [.02, 1.06], [high * .5, 1], [high - .012, 1], [high, .975]]) for (let i = 0; i <= N; i++) { const a = i / N * TAU, w = wide * k + ridge(a); pos.push(Math.cos(a) * w, y, Math.sin(a) * w); } for (let r = 0; r < 4; r++) for (let i = 0; i < N; i++) { const q = r * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const [face, wood] = sawnFace(wide * .99, {seed, hollow: .004, uneven: .12, cracks: [1.9], N: 40, M: 12}); face.translate(0, high, 0);
  return [[g, (x, y, z) => C.set('#6b452b').lerp(new THREE.Color('#9a6b45'), .5 + ridge(Math.atan2(z, x)) * 24 + .25 * fbm(x * 22, z * 22 + y * 6))], [face, wood]];
}
