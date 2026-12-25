/* What floats in the works: sparks, embers and halos (light is added), steam, smoke and spray (they veil), drawn in two
   goes; the shaft of daylight; and the water that drives the wheel. */
import {THREE} from '../../../../scene/materials.js';
import {canvasTex} from '../../textures.js';
import {F, SKY, WHEEL, FURNACE, KILN} from './plan.js';

const ball = (stops, n = 64) => canvasTex(n, n, c => { const q = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [a, b] of stops) q.addColorStop(a, b); c.fillStyle = q; c.fillRect(0, 0, n, n); });

export function createAir(group, scaleOf) {
  const R = Math.random;
  /** A cloud of points, each with its own size and colour. */
  function cloud(n, map, additive, order) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 4), size = new Float32Array(n); for (const [k, a, w] of [['position', pos, 3], ['aCol', col, 4], ['aSize', size, 1]]) { const b = new THREE.BufferAttribute(a, w); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    const m = new THREE.Points(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: {uMap: {value: map}, uScale: {value: 400}},
      vertexShader: 'attribute vec4 aCol;attribute float aSize;uniform float uScale;varying vec4 vC;void main(){vC=aCol;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=aCol.a>0.?projectionMatrix*p:vec4(0.,0.,-9.,1.);gl_PointSize=aSize*uScale/max(.3,-p.z);}',
      fragmentShader: 'uniform sampler2D uMap;varying vec4 vC;void main(){vec4 t=texture2D(uMap,gl_PointCoord);gl_FragColor=vec4(vC.rgb*' + (additive ? 't.rgb,t.a*vC.a);' : 't.rgb,t.a*vC.a);') + '\n#include <colorspace_fragment>\n}'})); m.frustumCulled = false; m.renderOrder = order; group.add(m);
    return {m, n, pos, col, size, flush() { for (const k in g.attributes) g.attributes[k].needsUpdate = true; m.material.uniforms.uScale.value = scaleOf(); }};
  }
  const light = cloud(260, ball([[0, 'rgba(255,255,255,1)'], [.18, 'rgba(255,255,255,.55)'], [.45, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]), true, 8);
  const puff = canvasTex(128, 128, c => { for (let k = 0; k < 26; k++) { const a = k * 2.4, d = Math.sqrt(k / 26) * 34, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = 15 + (k * 7 % 13), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); } });
  const veil = cloud(130, puff, false, 7);
  const set = (c, i, x, y, z, s, r, g, b, a) => { c.pos[i * 3] = x; c.pos[i * 3 + 1] = y; c.pos[i * 3 + 2] = z; c.size[i] = s; c.col[i * 4] = r; c.col[i * 4 + 1] = g; c.col[i * 4 + 2] = b; c.col[i * 4 + 3] = a; };
  /* places 0…HALO−1 of the light belong to things that stay (lamps, flames); the rest flies about */
  const HALO = 62, bits = Array.from({length: light.n - HALO}, () => ({life: 0})), clouds = Array.from({length: veil.n}, () => ({life: 0}));
  let nb = 0, nc = 0;
  const api = {
    /** Halo number i: at p, size s, colour, strength. */
    halo(i, p, s, r, g, b, a) { set(light, i, p.x, p.y, p.z, s, r, g, b, a); },
    /** n sparks from p. */
    sparks(p, n, {out = 1.4, up = 1.8, life = .6, size = .035, g = 5.5, way = null, hot = 1} = {}) { for (let k = 0; k < n; k++) { const b = bits[nb = (nb + 1) % bits.length], a = R() * 6.283, v = out * (.25 + .75 * R()); Object.assign(b, {life: life * (.5 + R() * .7), all: life, x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * v + (way ? way[0] : 0), vy: up * (.2 + R()) + (way ? way[1] : 0), vz: Math.sin(a) * v + (way ? way[2] : 0), g, s: size * (.6 + R() * .8), hot}); } },
    embers(p, n = 1) { for (let k = 0; k < n; k++) { const b = bits[nb = (nb + 1) % bits.length]; Object.assign(b, {life: 2.2 + R() * 1.6, all: 3, x: p.x + (R() - .5) * .5, y: p.y, z: p.z + (R() - .5) * .2, vx: (R() - .5) * .25, vy: .5 + R() * .5, vz: .12 + R() * .25, g: -.02, s: .024, hot: .8}); } },
    /** Steam or smoke: tone 0…1 how light, a: how thick. */
    steam(p, n, {up = .8, spread = .18, size = .28, grow = .55, life = 1.8, tone = [.8, .76, .7], a = .34, way = null} = {}) { for (let k = 0; k < n; k++) { const b = clouds[nc = (nc + 1) % clouds.length]; Object.assign(b, {life: life * (.7 + R() * .6), x: p.x + (R() - .5) * spread, y: p.y + (R() - .5) * spread * .4, z: p.z + (R() - .5) * spread, vx: (R() - .5) * .2 + (way ? way[0] : 0), vy: up * (.6 + R() * .7), vz: (R() - .5) * .2 + (way ? way[2] : 0), s: size, grow, tone, a}); b.all = b.life; } },
    spray(p, n) { for (let k = 0; k < n; k++) { const b = clouds[nc = (nc + 1) % clouds.length]; Object.assign(b, {life: .55, all: .55, x: p.x + (R() - .5) * .5, y: p.y, z: p.z + (R() - .5) * .4, vx: (R() - .5) * .9, vy: .5 + R() * .7, vz: (R() - .5) * .5 + .1, s: .13, grow: .35, tone: [.62, .72, .74], a: .26, g: 2.4}); } },
    update(dt) {
      bits.forEach((b, k) => { const i = HALO + k; if (b.life <= 0) { light.col[i * 4 + 3] = 0; return; } b.life -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < F + .02 && b.vy < 0) { b.vy *= -.35; b.vx *= .6; b.vz *= .6; } const h = Math.max(0, b.life / b.all) * b.hot; set(light, i, b.x, b.y, b.z, b.s * 2.6, 1, .45 + .45 * h, .1 + .45 * h * h, Math.min(1, h * 2.4)); });
      clouds.forEach((b, i) => { if (b.life <= 0) { veil.col[i * 4 + 3] = 0; return; } b.life -= dt; if (b.g) b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy *= 1 - dt * .35; b.s += b.grow * dt; const u = 1 - b.life / b.all; set(veil, i, b.x, b.y, b.z, b.s * 2, ...b.tone, b.a * Math.min(1, u * 6) * (1 - u) ** 1.3); });
      light.flush(); veil.flush(); },
  };

  /* the daylight that falls through the cap: a soft shaft with slow dust in it */
  { const from = new THREE.Vector3(SKY.x, SKY.y, SKY.z), to = new THREE.Vector3(1.35, F, -6.9), len = from.distanceTo(to) + .4, g = new THREE.CylinderGeometry(SKY.r * .7, SKY.r * 1.25, len, 40, 1, true);
    api.shaft = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: {uTime: {value: 0}, uDay: {value: 1}},
      vertexShader: 'varying vec3 vN,vV;varying vec2 vU;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);vU=vec2(uv.x,uv.y);gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform float uTime,uDay;varying vec3 vN,vV;varying vec2 vU;float h(float x){return .5+.5*sin(x)*sin(x*1.7+1.3);}void main(){float f=abs(dot(normalize(vN),normalize(vV)));float a=f*f*f*smoothstep(0.,.5,vU.y)*(.6+.4*h(vU.x*50.+uTime*.15))*(.75+.25*h(vU.x*23.-uTime*.1));gl_FragColor=vec4(vec3(.72,.86,1.)*uDay,a*.3);\n#include <colorspace_fragment>\n}'}));
    api.shaft.position.copy(from).lerp(to, .5); api.shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize()); api.shaft.renderOrder = 6; api.shaft.frustumCulled = false; group.add(api.shaft); }

  /* the flames in the mouth of the furnace and of the kiln */
  { const fire = (x, y, z, w, h, yaw, round) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: api.flames, defines: round ? {ROUND: 1} : {},
      vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime,uHot;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
        void main(){vec2 p=vU*vec2(1.,1.);float x=p.x-.5;vec2 q=vec2(p.x*4.2+(n(vec2(p.y*3.,uTime*1.3))-.5)*.9,p.y*2.6-uTime*2.3);float f=n(q)*.55+n(q*2.1+7.)*.3+n(q*4.3)*.18;float top=p.y/(.62+.38*uHot);float v=f+.62-top*1.02-x*x*1.5;v=smoothstep(.12,.95,v);
          #ifdef ROUND
          float edge=1.-smoothstep(.38,.5,length(vU-.5));v=max(v,.35);
          #else
          float r=length(vec2(x*1.02,max(0.,(vU.y-.43)*.9)));float edge=(1.-smoothstep(.44,.5,r));
          #endif
          vec3 c=vec3(1.35,.2,.02)*v+vec3(1.1,.75,.12)*v*v*v+vec3(.5,.55,.5)*pow(v,7.);gl_FragColor=vec4(c*(.55+.5*uHot),edge);\n#include <colorspace_fragment>\n}`})); m.position.set(x, y, z); m.rotation.y = yaw; m.renderOrder = 3; m.frustumCulled = false; group.add(m); return m; };
    api.flames = {uTime: {value: 0}, uHot: {value: 1}}; fire(FURNACE.x, FURNACE.mouth - .02, FURNACE.front + .075, .92, .86, 0, false); fire(KILN.x + Math.sin(KILN.yaw) * .55, KILN.port - .18, KILN.z + Math.cos(KILN.yaw) * .55, .36, .36, KILN.yaw, true); }

  /* the water: along the channel, over the wheel, into the pit */
  { const pts = [], W = WHEEL, y = W.y + W.r + .37, wide = .42; for (let k = 0; k <= 10; k++) pts.push([-5.2 + (W.x - .1 + 5.2) * k / 10, y - .02 * k / 10]); for (let k = 1; k <= 16; k++) { const a = k / 16 * 1.75, q = W.r + .07 + .16 * (k / 16) ** 2; pts.push([W.x - .02 + Math.sin(a) * q, W.y + Math.cos(a) * q]); } const last = pts.at(-1); for (let k = 1; k <= 8; k++) pts.push([last[0] + .03 * k * .5, last[1] - (last[1] - F - .18) * (k / 8) ** 1.2]);
    const P = [], U = [], I = []; let l = 0; pts.forEach(([x, h], k) => { if (k) l += Math.hypot(x - pts[k - 1][0], h - pts[k - 1][1]); for (let j = 0; j <= 4; j++) { P.push(x, h, W.z + (j / 4 - .5) * wide * (k > 20 ? 1.1 : 1)); U.push(j / 4, l); } }); for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < 4; j++) { const a = k * 5 + j; I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
    // the pit
    const b = P.length / 3; for (const [x, z] of [[W.x - 1.75, W.z + .42], [W.x + 1.7, W.z + .42], [W.x + 1.7, W.z - .42], [W.x - 1.75, W.z - .42]]) { P.push(x, F + .2, z); U.push(2 + x, z); } I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    api.water = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {uTime: {value: 0}, uDay: {value: 1}},
      vertexShader: 'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime,uDay;varying vec2 vU;varying vec3 vP;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
        void main(){bool pit=vU.x>1.01||vU.x<-.01||vP.y<${(F + .201).toFixed(3)};float a,w;vec3 c;if(pit){vec2 q=vP.xz*5.;w=n(q+vec2(uTime*.9,uTime*.3))*n(q*1.7-vec2(uTime*.7,0.));c=mix(vec3(.05,.1,.1),vec3(.62,.55,.4),smoothstep(.3,.62,w));a=.82;}
          else{float s=vU.y-uTime*1.9;w=n(vec2(vU.x*9.,s*2.2))*.6+n(vec2(vU.x*24.,s*4.5))*.5;float e=smoothstep(0.,.16,vU.x)*smoothstep(1.,.84,vU.x);c=mix(vec3(.16,.25,.25),vec3(.86,.84,.74),smoothstep(.42,.86,w));a=(.42+.5*smoothstep(.4,.8,w))*mix(.55,1.,e);}
          gl_FragColor=vec4(c*(.6+.4*uDay),a);\n#include <colorspace_fragment>\n}`})); api.water.renderOrder = 2; group.add(api.water); }
  return api;
}
