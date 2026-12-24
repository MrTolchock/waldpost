/* What stands and moves on the snowy mountain (big/mountain.js): stone pines under their load of snow at the foot of the
   rocks, the red and white posts that mark the way to the top, snow that the wind blows off the two horns, and jackdaws
   circling over the ridge. Three draw calls; what moves is moved by its shader. */
import {THREE} from '../../../scene/materials.js';
import {TAU, lerp, rng} from '../noise.js';
import {reach} from '../textures.js';

export const TRI = () => { const pos = [], col = []; return {pos, col, tri(a, b, c, ca, cb = ca, cc = ca) { pos.push(...a, ...b, ...c); col.push(...ca, ...cb, ...cc); },
  mesh(material) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return new THREE.Mesh(g, material); }}; };
const SNOW = [1.36, 1.42, 1.54], SHADE = [.92, 1.03, 1.26], NEEDLE = [.09, .2, .13], DARK = [.04, .1, .08], BARK = [.3, .19, .12], WINTER = [SNOW, SHADE, NEEDLE];

// one pine: tiers of drooping boughs with a ragged hem; the snow lies on them and leaves the tips free
export function pine(out, x, y, z, h, R, [SNOW, SHADE, NEEDLE] = WINTER) {
  const N = 9, tiers = 5 + Math.round(h * .6), turn = R() * TAU, lean = (R() - .5) * .08 * h, r0 = h * (.24 + R() * .05);
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, b = (k + 1) / 5 * TAU, w = .05 * h; out.tri([x + Math.cos(a) * w, y - .4, z + Math.sin(a) * w], [x + lean * .3, y + h * .4, z], [x + Math.cos(b) * w, y - .4, z + Math.sin(b) * w], BARK); }
  for (let t = 0; t < tiers; t++) {
    const u = t / tiers, r = r0 * (1 - u) ** .85 + .05 * h * (1 - u) + .03, foot = y + h * lerp(.14, .86, u), top = foot + h * .8 / tiers * 1.7, cx = x + lean * u, off = turn + t * 1.1, load = .55 + R() * .3;
    const hem = Array.from({length: N * 2}, (_, k) => { const a = off + k / (N * 2) * TAU, q = r * (k % 2 ? .7 : 1 + (R() - .5) * .22); return [cx + Math.cos(a) * q, foot - (k % 2 ? -.02 : .1) * h * .5 - q * .12, z + Math.sin(a) * q]; }), peak = [cx, top, z];
    for (let k = 0; k < N * 2; k++) { const a = hem[k], b = hem[(k + 1) % (N * 2)], la = lerp(load, .45, R()), m = p => [lerp(peak[0], p[0], la), lerp(peak[1], p[1], la) + .035 * h, lerp(peak[2], p[2], la)], ma = m(a), mb = m(b);
      out.tri(peak, mb, ma, SNOW); out.tri(ma, mb, a, k % 2 ? SNOW : SHADE, k % 2 ? SHADE : SNOW, NEEDLE); out.tri(mb, b, a, NEEDLE, NEEDLE, NEEDLE);
      out.tri(a, b, [cx, foot + .06 * h, z], DARK); }
  }
}

export function* mountainLife(world, look, group, tips, clock) {
  const T = world.terrain, R = rng(8848), out = TRI();
  // pines where nobody walks: along the foot of the rocks, smaller and rarer higher up
  let n = 0; for (let k = 0; k < 2600 && n < 34; k++) {
    const x = lerp(44, 116, R()), z = lerp(-108, -74, R()), c = T.crag(x, z), y = T.ground(x, z); if (c < .3 || c > 2.2 || T.pathAt(x, z).d < 3.2 || T.streamAt(x, z).d < 3.5 || T.snow(x, z) < .1 && R() < .7) continue;
    if (R() < (y - 8) * .07) continue; pine(out, x, y + c - .15, z, lerp(2.6, 1.3, Math.min(1, Math.max(0, (y - 6) / 12))) * (.8 + R() * .7), R); n++; if (n % 6 === 0) yield;
  }
  // the posts: every few steps beside the trail, from the snow line to the top
  const red = [.75, .06, .05], white = [1.2, 1.2, 1.2], box = (x, y, z, w, h, c, l = 0) => { const p = (i, j, k) => [x + i * w + (j ? l : 0), y + j * h, z + k * w]; for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { out.tri(p(a[0], 0, a[1]), p(a[0], 1, a[1]), p(b[0], 1, b[1]), c); out.tri(p(a[0], 0, a[1]), p(b[0], 1, b[1]), p(b[0], 0, b[1]), c); } out.tri(p(-1, 1, -1), p(-1, 1, 1), p(1, 1, 1), SNOW); out.tri(p(-1, 1, -1), p(1, 1, 1), p(1, 1, -1), SNOW); };
  for (const tr of T.trails) { let last = null; for (let k = 1; k < tr.samples.length - 1; k++) {
    const p = tr.samples[k], q = tr.samples[k + 1]; if (T.snow(p.x, p.z) < .3 && !/^ibex/.test(tr.id) || last && Math.hypot(p.x - last.x, p.z - last.z) < 5.5) continue; last = p;
    const l = Math.hypot(q.x - p.x, q.z - p.z) || 1, x = p.x - (q.z - p.z) / l * (tr.w / 2 + .3), z = p.z + (q.x - p.x) / l * (tr.w / 2 + .3), y = T.ground(x, z) - .1; box(x, y, z, .035, .55, [.62, .45, .3]); box(x, y + .55, z, .04, .16, red); box(x, y + .71, z, .04, .16, white); box(x, y + .87, z, .04, .16, red); box(x, y + 1.03, z, .05, .05, SNOW); } }
  yield;
  { look.M.alpine ||= reach(new THREE.MeshLambertMaterial({vertexColors: true})); const m = out.mesh(look.M.alpine); m.name = 'pines and posts'; m.castShadow = m.receiveShadow = look.M.shadows; group.add(m); }
  yield;
  // snow blown off the horns: two long veils that thin out with the wind
  { const pos = [], uv = [], idx = [], S = 14; for (const [x, y, z, len] of tips) for (const [dz, dy, turn] of [[0, -.6, 0], [.5, -1.1, .3]]) { const b = pos.length / 3; for (let i = 0; i <= S; i++) { const u = i / S, w = .5 + u * 2.6; for (const v of [0, 1]) { pos.push(x + u * len * Math.cos(turn), y + dy + u * 1.1 + (v - .35) * w, z + dz + u * len * Math.sin(turn)); uv.push(u, v + dz * 4); } } for (let i = 0; i < S; i++) { const a = b + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
    look.M.drift ||= new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {uNoise: {value: look.T.noise}, uAlp: clock},
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D uNoise;uniform vec3 uAlp;varying vec2 vUv;float n(vec2 p){return texture2D(uNoise,abs(fract(p*.5)*2.-1.)).r;}void main(){float v=fract(vUv.y*.9999),t=uAlp.z,a=n(vec2(vUv.x*.5-t*.11,vUv.y*.16+t*.006))*.65+n(vec2(vUv.x*1.3-t*.24,vUv.y*.42))*.35;a=smoothstep(.36+.2*vUv.x,.72+.1*vUv.x,a)*smoothstep(0.,.06,vUv.x)*(1.-vUv.x)*smoothstep(0.,.3,v)*smoothstep(1.,.6,v);gl_FragColor=vec4(mix(vec3(1.1,1.13,1.2),vec3(1.2,.86,.76),uAlp.x),a*.75*(.4+.6*uAlp.y));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
    const m = new THREE.Mesh(g, look.M.drift); m.name = 'blown snow'; m.renderOrder = 2; group.add(m); }
  // jackdaws: each on its own circle over the ridge, gliding and now and then beating their wings
  { const pos = [], bird = [], N = 7, F = [[0, 0, .2], [0, 0, -.22], [.5, 0, -.04], [0, 0, .2], [-.5, 0, -.04], [0, 0, -.22], [0, 0, -.16], [.09, 0, -.36], [-.09, 0, -.36]]; for (let k = 0; k < N; k++) for (const p of F) { pos.push(...p); bird.push(k, R() * 0 + (k * .618) % 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('bird', new THREE.Float32BufferAttribute(bird, 2)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(78, 27, -101), 22);
    look.M.jackdaw ||= new THREE.ShaderMaterial({side: THREE.DoubleSide, uniforms: {uAlp: clock},
      vertexShader: `attribute vec2 bird;uniform vec3 uAlp;void main(){float k=bird.x,q=bird.y,t=uAlp.z*(.2+.07*q)+q*6.283,r=7.+q*7.;vec3 c=vec3(77.+3.*sin(k*2.1),25.+q*5.+sin(t*1.7+k)*.9,-103.+2.*cos(k*1.3));
        vec3 at=c+vec3(cos(t)*r*1.25,0.,sin(t)*r*.7),f=normalize(vec3(-sin(t)*1.25,.08*cos(t*1.7+k),cos(t)*.7)),s=normalize(cross(f,vec3(0.,1.,0.)));float beat=smoothstep(.2,.8,sin(uAlp.z*.7+k*2.)),lift=abs(position.x)*(.25+beat*sin(uAlp.z*13.+k)*.5);
        vec3 up=normalize(cross(s,f)+s*-.35);vec3 p=at+(s*position.x+f*position.z+up*lift)*.95;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: 'uniform vec3 uAlp;void main(){gl_FragColor=vec4(mix(vec3(.035,.04,.06),vec3(.09,.04,.05),uAlp.x),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
    const m = new THREE.Mesh(g, look.M.jackdaw); m.name = 'jackdaws'; group.add(m); }
}
