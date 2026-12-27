/* What the little secrets of the forest (index.js) share: small painted shapes, leaves, and the curves their deeds run on. */
import {THREE} from '../../../scene/materials.js';
import {reach} from '../textures.js';
import {fbm} from '../noise.js';

export const TAU = Math.PI * 2, ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const trick = (name, u) => ({action: 'trick', trick: name, u});
/** How loud a recording is at second t, 0…1: one digit for each tenth of a second. A mouth, a chest or a snout moves by it. */
export const loud = (digits, t) => { const k = t * 10 - .5, i = Math.floor(k), v = n => +(digits[n] || 0) / 9; return t < 0 ? 0 : v(i) + (v(i + 1) - v(i)) * (k - i); };
let paint = null;
/** One soft material for all of them, coloured per corner; the forest's sun, sky and haze fall on it. */
export const painted = () => paint ||= Object.assign(reach(new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide})), {name: 'secret'});
/** One shape from [geometry, colour] pieces; a colour is a name or a function of the corner (x, y, z, how far it faces up). */
export function shape(pieces) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const [g0, colour] of pieces) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; pos.push(...p.array); nor.push(...n.array); for (let i = 0; i < p.count; i++) { const v = typeof colour === 'function' ? colour(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)) : colour; if (v.isColor) c.copy(v); else c.set(v); col.push(c.r, c.g, c.b); } g.dispose(); if (g !== g0) g0.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
/** `cast`: only for what stands still, because the forest's shadows are not drawn anew in every picture; what moves gets a blob(). */
export function mesh(pieces, name, cast = false) { const m = new THREE.Mesh(shape(pieces), painted()); m.name = name; m.castShadow = cast; m.receiveShadow = true; return m; }
/** A twig or stem along points, thinner towards its end. */
export function twig(points, r0, r1, sides = 5) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), n = Math.max(3, (points.length - 1) * 4), g = new THREE.TubeGeometry(curve, n, 1, sides), p = g.attributes.position, q = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, o); const r = r0 + (r1 - r0) * i / n; for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; q.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, q.x, q.y, q.z); } }
  return g;
}
/** Until its pictures have loaded a material would be black; for that moment it shines in one tone of its own. */
export function whenPainted(material, tone) {
  let tries = 0; material.emissive.set(tone);
  const look = () => { if (material.map.image || ++tries > 200) material.emissive.set('#000000'); else setTimeout(look, 40); }; look(); return material;
}
/** Pushes the corners of a round shape out and in by up to `k` of its size. */
export function lumpy(g, k, f = 2, seed = 0) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + (fbm(x * f + seed, z * f + y * f * .7 + seed) - .5) * 2 * k; p.setXYZ(i, x * q, y * q, z * q); } g.computeVertexNormals(); return g; }
/** A beech leaf lying flat, its stalk at the origin and its tip towards +z: folded a little along the middle, waved at the rim, curled at the tip. White with darker veins, to be tinted. */
export function leaf(length = .2, width = .62, curl = .3, fine = true) {   // fine: false for the many of a thick foliage, a third of the triangles
  const rows = fine ? 5 : 3, across = fine ? [-1, -.5, 0, .5, 1] : [-1, 0, 1], n = across.length, pos = [], col = [], idx = [];
  for (let i = 0; i <= rows; i++) { const v = i / rows, w = Math.sin(Math.PI * Math.min(1, v * .94 + .06) ** .8) * width * length * .5 + .002, z = v * length, y = curl * length * v * v; for (const s of across) { pos.push(s * w, y + Math.abs(s) * w * .35 + Math.sin(v * 17 + s * 2) * .012 * Math.abs(s) * length * 5, z); const k = s ? .84 + .16 * Math.abs(s) + (i % 2 ? .05 : -.05) : .62; col.push(k, k, k); } }
  for (let i = 0; i < rows; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** The soft shade right under something that moves. */
export function blob(strength = .4) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({name: 'soft shade', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: {uK: {value: strength}}, vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vP;uniform float uK;void main(){float a=1.-smoothstep(.25,1.,length(vP));gl_FragColor=vec4(.1,.13,.2,a*uK);}'})); m.name = 'soft shade'; m.renderOrder = 1; return m; }
export const AUTUMN = ['#b8692a', '#9c5524', '#c98a3a', '#a8772f', '#8a4a22', '#d3a04a', '#b4562a', '#7d4a26'];
