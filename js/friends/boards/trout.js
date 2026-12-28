/* The trout of the pool, built in code: along x with the nose at -x, .38 m long, swimming by a few lines in the vertex shader. */
import {THREE} from '../../scene/materials.js';
export const LENGTH = .39;
const io = t => t * t * (3 - 2 * t), steps = (u, l) => { for (let i = 1; i < l.length; i++) if (u <= l[i][0]) { const [a, x] = l[i - 1], [b, y] = l[i]; return x + (y - x) * io((u - a) / (b - a)); } return l.at(-1)[1]; };

function trout() {
  const P = [], U = [], I = [], N = 40, M = 20, L = .33;
  for (let i = 0; i <= N; i++) { const u = i / N, a = steps(u, [[0, .006], [.06, .022], [.22, .043], [.42, .048], [.7, .034], [.9, .019], [1, .019]]), w = steps(u, [[0, .007], [.05, .022], [.18, .034], [.38, .037], [.7, .021], [.9, .008], [1, .005]]); for (let j = 0; j <= M; j++) { const t = j / M * Math.PI * 2; P.push(u * L - .19, Math.cos(t) * a, Math.sin(t) * w); U.push(u * .9, j / M); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const fin = (pts, f) => { const s = P.length / 3; for (const p of pts) { P.push(...f(p)); U.push(.95, .5); } for (let i = 1; i < pts.length - 1; i++) I.push(s, s + i, s + i + 1, s, s + i + 1, s + i); };
  fin([[.31, 0], [.31, -.012], [.335, -.03], [.385, -.052], [.383, 0], [.385, .052], [.335, .03], [.31, .012]], ([x, y]) => [x - .19, y, 0]); fin([[.135, .035], [.15, .073], [.165, .08], [.198, .062], [.205, .034]], ([x, y]) => [x - .19, y, 0]);
  for (const s of [-1, 1]) { fin([[0, 0], [.022, .062], [.04, .066], [.048, .048], [.024, 0]], ([x, y]) => [x + .072 - .19, -.022 - y * .35, s * (.024 + y * .93)]); fin([[0, 0], [.018, .04], [.03, .041], [.034, .026], [.018, 0]], ([x, y]) => [x + .172 - .19, -.034 - y * .5, s * (.017 + y * .85)]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 256); for (const [t, k] of [[0, '#41371a'], [.12, '#6c5321'], [.26, '#cf9238'], [.4, '#efdcae'], [.6, '#efdcae'], [.74, '#cf9238'], [.88, '#6c5321'], [1, '#41371a']]) q.addColorStop(t, k); x.fillStyle = q; x.fillRect(0, 0, 512, 256); x.fillStyle = '#b98f45'; x.fillRect(465, 0, 47, 256);
  let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647, dot = (a, b, w, k) => { x.fillStyle = k; x.beginPath(); x.ellipse(a, b, w, w * .9, 0, 0, 7); x.fill(); };
  for (let i = 0; i < 30; i++) { const a = 60 + r() * 360, b = (r() * 2 - 1) * 44; dot(a, (b + 256) % 256, 6, '#2c2715'); } for (let i = 0; i < 16; i++) { const a = 90 + r() * 320, b = i % 2 ? 58 + r() * 14 : 184 + r() * 14; dot(a, b, 9, '#f0d79a'); dot(a, b, 5, '#c8391f'); } for (const b of [46, 210]) { dot(42, b, 9, '#e9c25c'); dot(42, b, 5, '#15120c'); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return {g, map};
}

/** `max` fish in one draw call. `set(i, x, y, z, yaw, phase, beat, bend, size)`; size 0 hides one. */
export function createShoal(max) {
  const {g, map} = trout(), swim = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); swim.setUsage(THREE.DynamicDrawUsage); g.setAttribute('swim', swim);
  const m = new THREE.MeshStandardMaterial({map, roughness: .55, envMapIntensity: 0, fog: false, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .22});
  m.onBeforeCompile = s => { const was = s.vertexShader; s.vertexShader = was.replace('#include <common>', 'attribute vec3 swim;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat su=clamp((transformed.x+.19)/.39,0.,1.);transformed.z+=(.10+.90*su*su)*swim.y*sin(swim.x-su*4.6)+swim.z*(su-.35)*(su-.35)*sign(su-.35);'); if (!s.vertexShader.includes('swim.y*sin')) console.error('the swimming was not put in'); }; m.customProgramCacheKey = () => 'trout';
  const mesh = new THREE.InstancedMesh(g, m, max); mesh.frustumCulled = false; mesh.name = 'trout'; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const o = new THREE.Object3D(); o.rotation.order = 'YXZ';
  return {mesh, set(i, x, y, z, yaw, phase, beat, bend, size) { o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.setScalar(size || 1e-5); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); swim.setXYZ(i, phase, beat, bend); }, send() { mesh.instanceMatrix.needsUpdate = swim.needsUpdate = true; }};
}
