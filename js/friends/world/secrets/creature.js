/* Small wild animals of the forest (hare.js, mole.js). A body is made of round shapes that melt into each other, so it has
   one skin without seams; over it lies real short fur in thin layers, as on the friends (fur.js). Both are worked out once,
   when Fuchs first comes near. */
import {THREE} from '../../../scene/materials.js';
import {cornerLight, reach} from '../textures.js';
import {painted} from './common.js';

/** How far p is from one shape: a ball {at, r: [x, y, z]} or a limb {from, to, r: [at its start, at its end]}. */
function distance(s, x, y, z) {
  if (s.at) { const a = (x - s.at[0]) / s.r[0], b = (y - s.at[1]) / s.r[1], c = (z - s.at[2]) / s.r[2], k = Math.hypot(a, b, c); return k < 1e-4 ? -Math.min(...s.r) : k * (k - 1) / Math.hypot(a / s.r[0], b / s.r[1], c / s.r[2]); }
  const [ax, ay, az] = s.from, dx = s.to[0] - ax, dy = s.to[1] - ay, dz = s.to[2] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz))); return Math.hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - s.r[0] - (s.r[1] - s.r[0]) * t;
}

/** One smooth skin over all `shapes`. melt: how softly they run into each other; cell: how fine the net is.
    colour(x, y, z, normal) → THREE.Color; hair(x, y, z, normal) → length of the fur there; comb: which way it lies. */
export function skin(shapes, {melt = .02, cell = .01, colour, hair = null, comb = [0, -.4, -1]}) {
  const field = (x, y, z) => { let d = 9; for (const s of shapes) { const e = distance(s, x, y, z), m = s.melt ?? melt; if (s.cut) { const h = Math.max(0, m - Math.abs(-e - d)) / m; d = Math.max(d, -e) + h * h * m * .25; } else { const h = Math.max(0, m - Math.abs(d - e)) / m; d = Math.min(d, e) - h * h * m * .25; } } return d; };
  const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const s of shapes) if (!s.cut) for (let i = 0; i < 3; i++) { const list = s.at ? [s.at[i] - s.r[i], s.at[i] + s.r[i]] : [s.from[i] - s.r[0], s.from[i] + s.r[0], s.to[i] - s.r[1], s.to[i] + s.r[1]]; lo[i] = Math.min(lo[i], ...list); hi[i] = Math.max(hi[i], ...list); }
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / cell) + 5), o = lo.map(v => v - cell * 2), sx = n[0], sy = n[1], sz = n[2], val = new Float32Array(sx * sy * sz), id = (i, j, k) => i + sx * (j + sy * k);
  for (let k = 0; k < sz; k++) for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) val[id(i, j, k)] = field(o[0] + i * cell, o[1] + j * cell, o[2] + k * cell);
  // a net over the surface: one knot in every small cube that it crosses, in the middle of the crossings
  const knot = new Int32Array(val.length).fill(-1), pos = [], idx = [];
  for (let k = 0; k < sz - 1; k++) for (let j = 0; j < sy - 1; j++) for (let i = 0; i < sx - 1; i++) {
    let x = 0, y = 0, z = 0, c = 0; for (let a = 0; a < 3; a++) for (let q = 0; q < 4; q++) { const u = q & 1, v = q >> 1, p = a === 0 ? [0, u, v] : a === 1 ? [u, 0, v] : [u, v, 0], e = [...p]; e[a] = 1; const f = val[id(i + p[0], j + p[1], k + p[2])], g = val[id(i + e[0], j + e[1], k + e[2])]; if (f < 0 === g < 0) continue; p[a] = f / (f - g); x += p[0]; y += p[1]; z += p[2]; c++; }
    if (c) { knot[id(i, j, k)] = pos.length / 3; pos.push(o[0] + (i + x / c) * cell, o[1] + (j + y / c) * cell, o[2] + (k + z / c) * cell); }
  }
  const quad = (a, b, c, d, turn) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turn) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < sz - 1; k++) for (let j = 1; j < sy - 1; j++) for (let i = 1; i < sx - 1; i++) { const f = val[id(i, j, k)] < 0;
    if (f !== val[id(i + 1, j, k)] < 0) quad(knot[id(i, j - 1, k - 1)], knot[id(i, j, k - 1)], knot[id(i, j, k)], knot[id(i, j - 1, k)], !f);
    if (f !== val[id(i, j + 1, k)] < 0) quad(knot[id(i - 1, j, k - 1)], knot[id(i - 1, j, k)], knot[id(i, j, k)], knot[id(i, j, k - 1)], !f);
    if (f !== val[id(i, j, k + 1)] < 0) quad(knot[id(i - 1, j - 1, k)], knot[id(i, j - 1, k)], knot[id(i, j, k)], knot[id(i - 1, j, k)], !f); }
  const count = pos.length / 3, nor = new Float32Array(count * 3), col = new Float32Array(count * 3), long = new Float32Array(count), lie = new Float32Array(count * 3), N = new THREE.Vector3(), D = new THREE.Vector3(), e = cell * .5;
  for (let i = 0; i < count; i++) { const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]; N.set(field(x + e, y, z) - field(x - e, y, z), field(x, y + e, z) - field(x, y - e, z), field(x, y, z + e) - field(x, y, z - e)).normalize(); N.toArray(nor, i * 3); colour(x, y, z, N).toArray(col, i * 3);
    if (hair) { long[i] = Math.max(0, hair(x, y, z, N)); D.fromArray(typeof comb === 'function' ? comb(x, y, z) : comb).normalize(); D.x += Math.sin(y * 95 + z * 60) * .28; D.y += Math.sin(z * 88 + x * 70) * .22; D.addScaledVector(N, -D.dot(N)).toArray(lie, i * 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); if (hair) { g.setAttribute('hair', new THREE.BufferAttribute(long, 1)); g.setAttribute('comb', new THREE.BufferAttribute(lie, 3)); } return g;
}

/** Ties a skin to a skeleton: each corner follows the bones whose shapes it lies on, up to four. bones: [{shapes}]; soft: over what depth (m²) two of them share it. */
export function weigh(g, bones, soft = 6e-5) {
  const P = g.attributes.position, n = P.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const off = s => { if (s.at) { a.set(...s.at); const k = c.copy(v).sub(a).divide(b.set(...s.r)).length(); return Math.max(0, (k - 1) * Math.min(...s.r)); } a.set(...s.from); b.set(...s.to).sub(a); const t = Math.max(0, Math.min(1, c.copy(v).sub(a).dot(b) / b.lengthSq())); return Math.max(0, c.copy(a).addScaledVector(b, t).distanceTo(v) - s.r[0] - (s.r[1] - s.r[0]) * t); };
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); const l = bones.map((q, k) => [k, 1 / (Math.min(...q.shapes.map(off)) ** 2 + soft) ** 2]).sort((p, q) => q[1] - p[1]).slice(0, 4), sum = l.reduce((s, q) => s + q[1], 0); l.forEach(([k, w], j) => { I[i * 4 + j] = k; W[i * 4 + j] = w / sum; }); }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); return g;
}

const LAYERS = 11;
/** The coat of one animal. fine: hairs per metre; sheen: colour of the light along the outline. `over(mesh)` lays it over a part. */
export function pelt({fine = 260, sheen = '#ffffff', shine = .35, deep = .6}) {
  const uniforms = {peLayers: {value: LAYERS}, peFine: {value: fine}, peSheen: {value: new THREE.Color(sheen).multiplyScalar(shine)}, peDeep: {value: deep}}, parts = [], m = reach(new THREE.MeshLambertMaterial({name: 'pelt', vertexColors: true, transparent: true}));
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float hair;attribute vec3 comb;uniform float peLayers;varying float vH,vLen;varying vec3 vP,vN2;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=(float(gl_InstanceID)+1.)/peLayers;vLen=hair;vP=position;vN2=normal;transformed+=normal*hair*vH*(1.-.38*vH)+comb*hair*(.35*vH+.8*vH*vH);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying float vH,vLen;varying vec3 vP,vN2;uniform float peFine,peDeep;uniform vec3 peSheen;
      vec3 peHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}float peTone;`)
      // one hair per small cell of space, thinner towards its tip; from afar they run together into a soft edge
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      vec3 q=vP*peFine;float w=length(fwidth(q))*.6;if(vLen<.0012)discard;vec3 c=floor(q),r=peHash(c+17.),d=q-c-.5-(r-.5)*.55,n2=normalize(vN2);d-=n2*dot(d,n2);
      float u=vH/(.5+.5*r.y),thick=.64*sqrt(max(0.,1.-u)),a=u>=1.?0.:smoothstep(thick+w*.5,thick-w*.5-.12,length(d));a=mix(a,smoothstep(1.,.3,vH)*.8,smoothstep(.55,1.5,w));if(a<.14)discard;peTone=r.z;`)
      .replace('#include <opaque_fragment>', `float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4)*(.25+.75*smoothstep(-.6,.2,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
      outgoingLight=outgoingLight*(mix(peDeep,1.1,smoothstep(0.,.8,vH))*(.9+.18*peTone))+peSheen*rim*vH;diffuseColor.a=a;\n#include <opaque_fragment>`);
    cornerLight(sh);
  };
  m.customProgramCacheKey = () => 'pelt';
  return {
    over(mesh) { const g = new THREE.InstancedBufferGeometry(); Object.assign(g.attributes, mesh.geometry.attributes); g.setIndex(mesh.geometry.index); g.instanceCount = LAYERS - 1; const o = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(g, m) : new THREE.Mesh(g, m); if (mesh.isSkinnedMesh) o.bind(mesh.skeleton, mesh.bindMatrix); o.name = 'pelt'; o.frustumCulled = false; mesh.add(o); parts.push(o); return mesh; },
    /** Fewer layers from further away, none from afar. */
    far(d) { const n = d < 9 ? LAYERS : d < 15 ? 6 : 0; uniforms.peLayers.value = n || 1; for (const o of parts) { o.visible = n > 0; o.geometry.instanceCount = Math.max(1, n - 1); } },
  };
}

/** A part of an animal, with its fur when it has any. */
export function limb(shapes, options, name, coat = null) { const o = new THREE.Mesh(skin(shapes, options), painted()); o.name = name; o.receiveShadow = true; return coat && options.hair ? coat.over(o) : o; }

/** Moves every number of `now` towards `want`, `k` of the way. */
export function blend(now, want, k) { for (const key in want) now[key] += (want[key] - now[key]) * k; return now; }
