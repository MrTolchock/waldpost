/* What stands, hangs, grows, runs and shines in the cave (layout CAVE): crystals, dripping terraces, the lake, the shaft
   of daylight with the little tree that has found it, glow-worms, mushrooms and moss. The rock itself is in cave-rock.js,
   whose lights all of it shares; what changes while Fuchs is here comes from cave-life.js. */
import {THREE} from '../../../scene/materials.js';
import {TAU, clamp, lerp, sstep, fbm} from '../noise.js';
import {canvasTex} from '../textures.js';
import {ATLAS} from './atlas.js';
import {Buffer, templates} from '../tiles.js';
import {mirrorAt} from './water.js';
import {caveLight, HUES, GLOW, HAZE, NET, SIEVE, LAMP, RING, shared, lit} from './cave-rock.js';
import {drawPaintings} from './cave-paintings.js';

const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

/** One crystal: six sides and a slanting point; every corner knows its face, how far up it is and how near an edge. */
export function crystal(out, R, x, y, z, dx, dy, dz, l, r, hue, k, tone = 1) {
  const D = new THREE.Vector3(dx, dy, dz).normalize(), A = new THREE.Vector3(D.y > .9 ? 1 : 0, D.y > .9 ? 0 : 1, 0).cross(D).normalize(), B = D.clone().cross(A), turn = R() * TAU, wide = Array.from({length: 6}, () => .8 + R() * .4), tip = [(R() - .5) * r * .7, (R() - .5) * r * .7], point = .16 + R() * .1, c = HUES[hue], seed = R();
  const at = (i, h, s) => { const a = turn + i * TAU / 6, q = r * wide[(i + 6) % 6] * s, u = Math.cos(a) * q, v = Math.sin(a) * q; return [x + D.x * h + A.x * u + B.x * v, y + D.y * h + A.y * u + B.y * v, z + D.z * h + A.z * u + B.z * v]; };
  const top = [0, 1, 2].map(n => [x, y, z][n] + [D.x, D.y, D.z][n] * l + [A.x, A.y, A.z][n] * tip[0] + [B.x, B.y, B.z][n] * tip[1]);
  const face = (P, up, side) => { const [a, b, q] = P, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
    const base = out.pos.length / 3; P.forEach((p, i) => { out.pos.push(...p); out.nor.push(nx, ny, nz); out.col.push(c[0] * tone, c[1] * tone, c[2] * tone); out.cr.push(up[i], k, side[i], seed); }); out.idx.push(base, base + 1, base + 2); if (P.length === 4) out.idx.push(base, base + 2, base + 3); };
  for (let i = 0; i < 6; i++) { const h = l * (1 - point) * (.92 + .1 * wide[i]), h2 = l * (1 - point) * (.92 + .1 * wide[(i + 1) % 6]); face([at(i, -r * .5, .82), at(i + 1, -r * .5, .82), at(i + 1, h2, .94), at(i, h, .94)], [0, 0, 1 - point, 1 - point], [-1, 1, 1, -1]); face([at(i, h, .94), at(i + 1, h2, .94), top], [1 - point, 1 - point, 1], [-1, 1, 0]); }
}
export const crystalMaterial = look => new THREE.ShaderMaterial({uniforms: {...shared(look), uBeam: caveLight.beam, uSing: caveLight.sing},
  vertexShader: `attribute vec3 color;attribute vec4 cr;uniform float uSing[16];varying vec3 vC,vW,vN,vV;varying vec4 vR;varying float vS;
    void main(){vC=color;vR=cr;vN=normal;vW=position;vS=uSing[int(cr.y+.5)];vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `uniform sampler2D uAlps;uniform float uTime;uniform vec3 uDay;uniform vec4 uBeam;varying vec3 vC,vW,vN,vV;varying vec4 vR;varying float vS;${SIEVE}${LAMP}${RING}
    void main(){sieve(vV);vec3 N=normalize(vN),V=cameraPosition-vW;float dist=length(V);V/=dist;float f=clamp(dot(N,V),0.,1.),fr=pow(1.-f,2.4);
      // a look into the stone: veils and cracks lie deeper than its face, and shift as one walks by
      vec3 T=refract(-V,N,.64),p=vW+T*.3,p2=vW+T*.09;vec4 a=texture2D(uAlps,vec2(p.x*.8+p.z*.7,p.y*.55)+vR.w),e=texture2D(uAlps,vec2(p2.x-p2.z,p2.y*.8)*1.7+vR.w*3.);
      float h=vR.x,veil=smoothstep(.42,.7,a.r*.7+a.g*.4),crack=smoothstep(.62,.7,e.g)*smoothstep(.95,.5,h),edge=smoothstep(.82,.99,abs(vR.z));
      vec3 hue=vC,deep=hue*hue*.42,l,warm=lamp(vW,N,l),R=reflect(-V,N);
      vec3 c=mix(deep*.5,hue*.72,h*h*.8+.2*veil)*(.55+.5*f)+hue*crack*.3;
      float sky=smoothstep(-.1,.95,R.y+(a.r-.5)*.5);c+=mix(vec3(.01,.02,.04),hue*.45+vec3(.22,.26,.3),sky)*(.07+.75*fr)+(hue*.5+.35)*edge*(.18+.5*h);
      vec3 toDay=normalize(vec3(uBeam.x,vW.y+3.,uBeam.y)-vW);c+=uDay*pow(max(dot(R,toDay),0.),18.)*.9;
      vec3 hv=normalize(l+V);c+=warm*(hue*.35+.1)+warm*pow(max(dot(N,hv),0.),60.)*3.+vec3(1.,.72,.42)*uLamp.w*pow(max(dot(refract(-V,N,.7),l),0.),6.)*.16;
      float twinkle=pow(max(0.,sin(uTime*1.3+vR.w*40.+dot(N,V)*24.)),24.);c+=(hue*.4+.6)*twinkle*edge*.9;
      c*=1.+vS*1.5;c+=hue*vS*(.25+.5*h)+ring(vW)*(hue*.4+.2);
      c=mix(c,${HAZE},(1.-exp(-dist*dist*.0008))*mix(.4,1.,uIn));c*=mix(1.,smoothstep(.7,3.4,dist),uIn*.8);
      gl_FragColor=vec4(c*mix(.75,1.,uIn),1.);${END}}`});

/** Leaves, ferns, mushrooms and the little tree: lit like the rock, but the light shines through them too (ex: [sways, , , shines by itself]). */
const greenMaterial = look => new THREE.ShaderMaterial({side: THREE.DoubleSide, uniforms: {...shared(look), uBeam: caveLight.beam, uMoss: caveLight.moss, uField: caveLight.field},
  vertexShader: `attribute vec3 color;attribute vec4 gl,ld,ex;uniform float uTime;varying vec3 vC,vW,vN,vV;varying vec4 vG,vL,vE;
    void main(){vC=color;vG=gl;vL=ld;vE=ex;vN=normal;vec3 p=position;p.xz+=vec2(sin(uTime*.9+p.x*2.+p.y*1.3),cos(uTime*.7+p.z*2.))*.022*ex.x;vW=p;vec4 mv=modelViewMatrix*vec4(p,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `uniform sampler2D uAlps,uMoss;uniform float uTime;uniform vec3 uDay;uniform vec4 uBeam,uField;varying vec3 vC,vW,vN,vV;varying vec4 vG,vL,vE;${SIEVE}${LAMP}${RING}
    void main(){sieve(vV);vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.),l,warm=lamp(vW,N,l);float dist=length(vV),through=.45+.55*abs(dot(N,normalize(vL.xyz)));
      float spot=smoothstep(uBeam.z*1.5,uBeam.z*.4,length(vW.xz-uBeam.xy)),up=.5+.5*abs(N.y),awake=texture2D(uMoss,(vW.xz-uField.xy)*uField.zw).r;
      vec3 light=vec3(.03,.05,.06)+(vG.rgb+uDay*vG.a*1.3)*through+uDay*uBeam.w*spot*up*1.25+warm;
      vec3 c=vC*light+ring(vW)*(vC+.1)+vC*vE.w*(.75+.25*sin(uTime*.9+vW.x*3.+vW.z*2.)+awake*1.1);
      c=mix(c,${HAZE},(1.-exp(-dist*dist*.0011))*mix(.3,1.,uIn));gl_FragColor=vec4(c,1.);${END}}`});

const soft = () => canvasTex(64, 64, q => { const g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.25, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); });
/** Soft dots of light: `size` in metres, `aSeed` [which kind of life they have, phase, size, crystal]. */
const dots = (vertex, map, extra = {}) => new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uTime: caveLight.time, uIn: caveLight.inside, uDay: caveLight.day, uSing: caveLight.sing, uMoss: caveLight.moss, uField: caveLight.field, uRing: caveLight.ring, uRingCol: caveLight.ringCol, uScale: caveLight.dots, uMap: {value: map}, ...extra},
  vertexShader: `attribute vec3 color;attribute vec4 aSeed;uniform float uTime,uIn,uScale;uniform float uSing[16];uniform sampler2D uMoss;uniform vec4 uField,uRing,uRingCol;uniform vec3 uDay;varying vec4 vC;
    void main(){vec3 p=position,c=color;float a=1.,s=aSeed.z;${vertex}
      vec4 mv=modelViewMatrix*vec4(p,1.);vC=vec4(c,a*smoothstep(.6,2.4,-mv.z));gl_PointSize=min(s*uScale/-mv.z,300.);gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `uniform sampler2D uMap;varying vec4 vC;void main(){float a=texture2D(uMap,gl_PointCoord).a*vC.a;if(a<.004)discard;gl_FragColor=vec4(vC.rgb,a);\n#include <colorspace_fragment>\n}`});
function points(name, order, mat, list, group, sphere) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(d => d.p), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(list.flatMap(d => d.c), 3)); g.setAttribute('aSeed', new THREE.Float32BufferAttribute(list.flatMap(d => d.s), 4)); g.boundingSphere = sphere; const m = new THREE.Points(g, mat); m.name = name; m.renderOrder = order; group.add(m); return m; }
/** The crack between the cave's hall and the crystal chamber, as it shows from either side: dark at its edge, and light behind it. */
export const crackLight = (inner, halo) => new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {uTime: caveLight.time}, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uTime;varying vec2 vP;void main(){float y=vP.y+.72,saw=abs(fract(y*1.3+.2)-.5)*.1+abs(fract(y*3.7)-.5)*.035,w=.46*pow(max(0.,1.-y/1.3),.42)*(y>0.?1.:0.);float side=vP.x-.2*y+.1;float d=abs(side)-w+saw*step(0.,side)+(.07-saw)*step(side,0.)*.8,k=smoothstep(.015,-.015,d);vec3 c=mix(vec3(.002,.012,.02),${inner},smoothstep(-.03,-.42,d)*(.8+.1*sin(uTime*.9+vP.y*3.)));float halo=exp(-max(d,0.)*8.)*.3;gl_FragColor=vec4(mix(${halo},c,k),max(k,halo*smoothstep(-.85,-.5,vP.y)*smoothstep(.85,.6,vP.y)*smoothstep(.75,.55,abs(vP.x))));${END}}`}));
/** A mesh from plain lists: pos, nor, col, idx and more. */
export function meshOf(o, mat, name, group) { const g = new THREE.BufferGeometry(); for (const [k, n, key] of [['position', 3, 'pos'], ['normal', 3, 'nor'], ['color', 3, 'col'], ['cr', 4, 'cr']]) if (o[key]) g.setAttribute(k, new THREE.Float32BufferAttribute(o[key], n)); g.setIndex(o.idx); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = name; group.add(m); return m; }

export function thingSteps({look, world, group, out, R, get}) {
  const T = world.terrain, C = world.layout.CAVE, B = T.cave.bounds, at = (u, v) => [C.x + u, C.z - v], cs = {}, low = T.ground(C.x, C.z) - C.sink, LAKE = low - C.pool[4], r = (a, b) => a + (b - a) * R(), whole = new THREE.Sphere(new THREE.Vector3(C.x + 12, low + 5, C.z - 18), 26);
  let map = null; const steps = [];

  steps.push(function* () { // crystals: the clusters, and little ones in the rock round them
    const {H} = get(), o = {pos: [], nor: [], col: [], cr: [], idx: []}, P = H.pos, N = H.nor, halo = []; map = soft();
    for (let k = 0; k < C.crystals.length; k++) { yield; const [u, v, s, hue, lu = 0, lv = 0] = C.crystals[k], [x, z] = at(u, v), y = H.F.floor(x, z) - .05, big = s > .7;
      const L = big ? 1.1 + s * 1.55 : .5 + s * 1.15; crystal(o, R, x, y, z, lu + r(-.1, .1), 1, -lv + r(-.1, .1), L, .06 + s * .17, hue, k, 1);
      for (let n = 0, m = 7 + Math.round(s * 9); n < m; n++) { const a = R() * TAU, q = Math.sqrt(R()), d = (.12 + q * .9) * s * .75, l = L * r(.22, .72) * (1 - q * .45), lean = .18 + q * .75; crystal(o, R, x + Math.cos(a) * d, y - .02, z + Math.sin(a) * d, Math.cos(a) * lean + lu * .7, 1, Math.sin(a) * lean - lv * .7, l, .025 + l * r(.05, .085), hue === 1 && R() < .2 ? 2 : hue, k, r(.75, 1.15)); }
      halo.push({p: [x + lu * L * .5, y + L * .45, z - lv * L * .5], c: GLOW[hue].map(q => q * .5), s: [0, R(), 1.5 + s * 2.6, k]}); }
    // druses: where the rock is near a cluster, small points grow straight out of it
    const near = C.crystals.map(([u, v, s], k) => ({p: [...at(u, v)], s, k})); let n = 0; for (let t = 0; t < 9000 && n < 420; t++) { if (t % 200 === 199) yield; const i = Math.floor(R() * P.length / 3) * 3, x = P[i], y = P[i + 1], z = P[i + 2], c = near.find(q => Math.hypot(q.p[0] - x, q.p[1] - z) < 1.1 + q.s * 1.6 && y < low + 1 + q.s * 2.6); if (!c || N[i + 1] < -.6 || y < LAKE + .12 || R() > .75) continue; if (N[i + 1] > .8 && (T.cave(x, z, cs).sd < -.55 || y < LAKE)) continue;
      const hue = C.crystals[c.k][3], l = r(.06, .2) * (1 + c.s * .7); crystal(o, R, x, y, z, N[i] + r(-.35, .35), N[i + 1] + r(-.2, .35), N[i + 2] + r(-.35, .35), l, .012 + l * .14, hue, c.k, r(.6, 1)); n++; }
    // the crack that leads to the hidden chamber is lined with them
    { const c = H.crack; for (let k = 0; k < 46; k++) { const a = r(-.3, Math.PI + .3), e = r(.92, 1.12), x = c.x + 1.05 * Math.cos(a) * e * .8 + .55, y = c.y - .2 + .78 * Math.sin(a) * e, z = c.z + Math.cos(a) * -.45 * e + .35, l = r(.08, .26); crystal(o, R, x, y, z, Math.cos(a) * .5 + .55, Math.sin(a) * .5, .55, l, .016 + l * .13, k % 4 ? 1 : 2, 14, r(.8, 1.2)); } halo.push({p: [c.x + .5, c.y, c.z + .3], c: [.75, .28, .8], s: [0, R(), 2.7, 14]}); }
    { const c = H.crack, m = crackLight('vec3(1.25,.5,1.5)', 'vec3(.8,.3,1.)'); m.position.set(c.x + .28, c.y + .12, c.z + .12); m.rotation.y = 1.0; m.scale.setScalar(1.22); m.name = 'cave crack'; m.renderOrder = 3; group.add(m); }
    const m = meshOf(o, crystalMaterial(look), 'cave crystals', group); out.crystals = m;
    out.halos = points('cave glow', 5, dots('a=(.34+.04*sin(uTime*1.1+aSeed.y*9.)+uSing[int(aSeed.w+.5)]*.8)*mix(.55,1.,uIn);s*=1.+uSing[int(aSeed.w+.5)]*.35;', map), halo, group, whole);
  });

  steps.push(function* () { // glow-worms on the ceiling, thick over the lake, each with sticky threads that catch the light
    const {H} = get(), list = [], o = {pos: [], nor: [], col: [], idx: []}; let threads = 0; const P = H.pos, N = H.nor;
    for (let t = 0; t < 14000 && list.length < 620; t++) { if (t % 300 === 299) yield; const i = Math.floor(R() * P.length / 3) * 3, x = P[i], y = P[i + 1], z = P[i + 2]; if (N[i + 1] > -.35 || y < low + 2.6) continue; T.cave(x, z, cs); const hall = H.F.hall(cs.s); if (cs.v < C.open + 4 || R() > .1 + .9 * hall || fbm(x * .42 + 2, z * .42) < .43 || Math.hypot(x - H.sky.x, z - H.sky.z) < 1.9) continue;
      const b = r(.35, 1); list.push({p: [x, y - .05, z], c: [.32 * b, .82 * b, 1.05 * b], s: [1, R(), R() < .12 ? .42 : r(.12, .24), 15]});
      if (hall > .5 && threads < 170 && R() < .5) { threads++; const l = r(.25, .9), w = .006, q = o.pos.length / 3; o.pos.push(x - w, y, z, x + w, y, z, x + w, y - l, z, x - w, y - l, z); o.nor.push(...[0, 0, l, l].flatMap(h => [R(), h, l])); o.col.push(...Array(4).fill([.3, .75, .95]).flat()); o.idx.push(q, q + 1, q + 2, q, q + 2, q + 3); } }
    out.worms = points('glow-worms', 5, dots('float tw=.72+.28*sin(uTime*(.6+aSeed.y)+aSeed.y*50.),w=distance(p,uRing.xyz)-uRing.w;a=tw*mix(.12,1.,uIn)+uRingCol.w*exp(-w*w*.6)*1.6;c=mix(c,vec3(.8,1.,1.),.25*tw);', map), list, group, whole);
    const m = meshOf(o, new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: {uTime: caveLight.time, uIn: caveLight.inside}, vertexShader: 'attribute vec3 color;varying vec3 vC,vH;varying float vD;void main(){vC=color;vH=normal;vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}', fragmentShader: `uniform float uTime,uIn;varying vec3 vC,vH;varying float vD;void main(){float bead=pow(.5+.5*sin(vH.y*52.+vH.x*9.),6.);gl_FragColor=vec4(vC,(.1+bead*.75)*(1.-vH.y/vH.z*.6)*uIn*smoothstep(13.,5.,vD));\n#include <colorspace_fragment>\n}`}), 'glow-worm threads', group); m.renderOrder = 5;
  });

  steps.push(function* () { // terraces of sinter: water stands in their pools and runs over their rims
    const {H, light} = get(), F = H.F, [su, sv] = C.steps.from, [tu, tv] = C.steps.to, run = Math.hypot(tu - su, tv - sv), mid = Math.atan2(tv - sv, tu - su), NA = 84, ND = 74, pos = [], ex = [], idx = [], st = {}, SPAN = 2.1;
    for (let j = 0; j <= ND; j++) { if (j % 6 === 5) yield; for (let i = 0; i <= NA; i++) { const a = mid + (i / NA * 2 - 1) * SPAN, d = (.02 + j / ND * 1.2) * run, u = su + Math.cos(a) * d, v = sv + Math.sin(a) * d, [x, z] = at(u, v); F.steps(x, z, st); const bed = Math.min(T.ground(x, z), low), base = Math.max(bed + .03, LAKE - .2), y = st.k ? Math.max(st.y, st.pool * (st.y - st.pool < .09 && st.edge < .05 && st.lip < .4 ? 1 : 0)) : -.25; pos.push(x, st.k ? base + y + .015 : bed - .5, z); ex.push(st.k ? sstep(.35, .05, st.lip) * (1 - sstep(0, .3, st.edge)) : 0, st.edge, st.lip * st.k, a * 3.1 + 7); } }
    const W = NA + 1; for (let j = 0; j < ND; j++) for (let i = 0; i < NA; i++) { const a = j * W + i, b = a + W; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setIndex(idx); g.computeVertexNormals(); { const n = g.attributes.normal; let up = 0; for (let i = 0; i < n.count; i++) up += n.getY(i); if (up < 0) { for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); } }
    yield* lit(g, light); g.setAttribute('ex', new THREE.Float32BufferAttribute(ex, 4)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: {...shared(look), uNoise: {value: look.T.noise}, uBeam: caveLight.beam}, vertexShader: 'attribute vec4 gl,ld,ex;varying vec4 vG,vL,vE;varying vec3 vW,vN,vV;void main(){vG=gl;vL=ld;vE=ex;vW=position;vN=normal;vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}',
      fragmentShader: `uniform sampler2D uAlps,uNoise;uniform float uTime;uniform vec3 uDay;uniform vec4 uBeam;varying vec4 vG,vL,vE;varying vec3 vW,vN,vV;${SIEVE}${LAMP}${RING}${NET}
        void main(){sieve(vV);vec3 n=normalize(vN),V=normalize(cameraPosition-vW),l;float dist=length(vV);vec4 a=texture2D(uAlps,vW.xz*.7+vW.y*.4);
          float pool=smoothstep(.5,.75,vE.x+(a.g-.5)*.3),fall=smoothstep(.15,.6,vE.y);
          vec2 q=vW.xz*.8;float w1=texture2D(uNoise,q*.6+vec2(uTime*.05,-uTime*.04)).r,w2=texture2D(uNoise,q*1.1-vec2(uTime*.06,-uTime*.03)).r;vec3 rip=normalize(vec3((w1-.5)*.5,1.,(w2-.5)*.5)),N=normalize(mix(n+vec3(a.r-.5,0.,a.g-.5)*.5,rip,pool));
          vec3 warm=lamp(vW,N,l),L=normalize(vL.xyz),light=vec3(.05,.07,.09)+(vG.rgb*1.2+uDay*vG.a*1.3)*(.4+.75*max(dot(N,L),0.))+warm;
          vec3 stone=mix(vec3(.62,.5,.36),vec3(.98,.9,.76),clamp(vE.z*.8+a.g*.6,0.,1.))*(.6+.5*a.r);
          vec3 water=mix(vec3(.03,.34,.38),vec3(.16,.72,.7),clamp(w1*.8+net(vW.xz*1.3,uTime)*.5,0.,1.));
          float run=texture2D(uNoise,vec2(vE.w*.9,vW.y*.55+uTime*.34)).r*.6+texture2D(uNoise,vec2(vE.w*2.3+.4,vW.y*.9+uTime*.62)).r*.5;
          vec3 c=mix(stone,water*1.1+.02,pool)*light+water*pool*.1;c=mix(c,vec3(.75,.95,1.)*light*1.15,fall*smoothstep(.5,.72,run)*.85);
          float fr=pow(1.-max(dot(N,V),0.),4.);c+=(vG.rgb+uDay*vG.a)*(fr*pool*.8+pow(max(dot(N,normalize(L+V)),0.),40.)*(1.2+pool))+warm*pow(max(dot(N,normalize(l+V)),0.),50.)*2.5+ring(vW)*(stone*.6+.15);
          c=mix(c,${HAZE},(1.-exp(-dist*dist*.0011))*mix(.3,1.,uIn));gl_FragColor=vec4(c,1.);${END}}`})); m.name = 'cave terraces'; group.add(m);
    // and a thread of water that falls from the rock above into the topmost pool
    { const [x, z] = at(su + .25, sv - .3), top = Math.min(F.ceil(x, z) + .4, low + 7.6), y0 = low + C.steps.high - .1, p = [], uv = [], id = []; for (let k = 0; k <= 16; k++) { const q = k / 16, y = lerp(top, y0, q), w = .1 + .16 * q; for (const s of [-1, 1]) { p.push(x + s * w, y, z + .5 * q * q * .6); uv.push(s, (top - y)); } if (k) id.push(k * 2 - 2, k * 2, k * 2 - 1, k * 2 - 1, k * 2, k * 2 + 1); }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(id); g2.computeBoundingSphere();
      const f = new THREE.Mesh(g2, new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {uTime: caveLight.time, uDay: caveLight.day, uNoise: {value: look.T.noise}}, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uTime;uniform vec3 uDay;uniform sampler2D uNoise;varying vec2 vU;void main(){float a=texture2D(uNoise,vec2(vU.x*.22,vU.y*.09-uTime*.55)).r,b=texture2D(uNoise,vec2(vU.x*.6+.3,vU.y*.2-uTime*.9)).r,k=smoothstep(.4,.7,a*.6+b*.5)*smoothstep(1.,.35,abs(vU.x));gl_FragColor=vec4(vec3(.32,.62,.68)+uDay*.22,k*.62);${END}}`})); f.name = 'cave trickle'; f.renderOrder = 3; group.add(f); }
  });

  steps.push(function* () { // the lake: clear down to its ground near the shore, deep and dark in the middle; it mirrors the hall (big/mirror.js)
    const {light} = get(), [pu, pv, ru, rv] = C.pool, [x0, z0] = at(pu, pv), RINGS = 18, SEG = 64, p = [], gl = [], dp = [], idx = [], o = new Float32Array(8);
    for (let i = 0; i <= RINGS; i++) { yield; for (let j = 0; j < SEG; j++) { const q = i / RINGS * 1.24, a = j / SEG * TAU, x = x0 + Math.cos(a) * ru * q, z = z0 - Math.sin(a) * rv * q; p.push(x, LAKE, z); light(x, LAKE + .05, z, 0, 1, 0, o); gl.push(o[0], o[1], o[2], o[3]); dp.push(LAKE - T.ground(x, z)); } }
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) { const a = i * SEG + j, b = i * SEG + (j + 1) % SEG; idx.push(a, a + SEG, b, b, a + SEG, b + SEG); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('gl', new THREE.Float32BufferAttribute(gl, 4)); g.setAttribute('aDeep', new THREE.Float32BufferAttribute(dp, 1)); g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {...shared(look), uNoise: {value: look.T.noise}, uC: {value: new THREE.Vector3(x0, LAKE, z0)}, uBeam: caveLight.beam, uMirror: mirrorAt.map, uMirrorAt: mirrorAt.matrix, uMirrorOn: mirrorAt.on, uWake: caveLight.wake},
      vertexShader: 'attribute vec4 gl;attribute float aDeep;varying vec4 vG;varying vec3 vW;varying float vP;void main(){vG=gl;vP=aDeep;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime,uIn;uniform sampler2D uNoise,uMirror;uniform vec3 uC,uDay;uniform vec4 uBeam,uWake;uniform mat4 uMirrorAt;uniform vec2 uMirrorOn;varying vec4 vG;varying vec3 vW;varying float vP;${LAMP}${RING}
        vec2 drop(vec2 q,vec2 c,float t,float k){vec2 e=q-c;float d=length(e)+.001,w=d-t*.9;return e/d*sin(w*13.)*exp(-w*w*5.)*k*exp(-t*.55);}
        void main(){vec2 q=vW.xz-uC.xz;vec3 V=cameraPosition-vW;float dist=length(V);V/=dist;
          vec2 s=vec2(texture2D(uNoise,q*.16+vec2(uTime*.011,uTime*.007)).r,texture2D(uNoise,q*.16-vec2(uTime*.009,-uTime*.012)+.4).r)-.5;s+=(vec2(texture2D(uNoise,q*.47-vec2(uTime*.02,0.)).r,texture2D(uNoise,q*.47+vec2(0.,uTime*.018)+.7).r)-.5)*.5;s*=.09;
          for(int i=0;i<3;i++){float fi=float(i),per=6.+fi*2.7,ph=uTime/per+fi*.37,n=floor(ph);s+=drop(q,vec2(sin(n*12.9+fi*4.1)*2.8,cos(n*7.3+fi*2.7)*2.),fract(ph)*per,.16);}
          s+=drop(q,uWake.xy-uC.xz,uWake.z,uWake.w);vec3 N=normalize(vec3(-s.x,1.,-s.y));
          float deep=max(0.,vP),fr=.05+.95*pow(1.-max(dot(N,V),0.),3.2);
          vec3 body=vec3(.004,.05,.066)+(vG.rgb*vec3(.3,.9,1.)+uDay*vG.a*vec3(.25,.95,.9))*.2*(.8+.4*texture2D(uNoise,q*.12).r);
          vec3 mir=vG.rgb*.3+vec3(.01,.03,.05);if(uMirrorOn.x>.01&&abs(uMirrorOn.y-vW.y)<.1){vec4 at=uMirrorAt*vec4(vW.x+s.x*3.2,vW.y,vW.z+s.y*3.2,1.);vec2 uv=clamp(at.xy/at.w,.002,.998);vec3 t=texture2D(uMirror,uv).rgb;mir=mix(mir,t*1.2/(1.05-min(t,vec3(.8))),uMirrorOn.x);}
          vec3 l,warm=lamp(vW,N,l);float spec=pow(max(dot(N,normalize(l+V)),0.),120.);
          float al=clamp(1.-exp(-deep*1.55),0.,.93);vec3 c=body*al;al=max(al,fr);c=c*(1.-fr)+mir*fr;c+=warm*spec*6.+ring(vW)*.3;
          float rim=smoothstep(.07,.015,abs(deep-.02));c+=(vG.rgb+uDay*vG.a+.06)*rim*.35;al=max(al,rim*.4)*smoothstep(-.02,.03,vP);
          float spot=smoothstep(uBeam.z*1.6,uBeam.z*.7,length(vW.xz-uBeam.xy));c+=uDay*vec3(.3,.9,.85)*spot*.16;
          c=mix(c,${HAZE},(1.-exp(-dist*dist*.0009))*uIn);gl_FragColor=vec4(c,al);${END}}`})); m.name = 'cave lake'; m.renderOrder = 1; group.add(m); out.lake = m;
  });

  steps.push(function* () { // the daylight: the hole, the shaft of light with its dust, and what has grown in it
    const {H, light, topAt} = get(), sky = H.sky, top = topAt(sky.x, sky.z), isle = low + .1;
    { const g = new THREE.CircleGeometry(sky.r + 1, 24).rotateX(Math.PI / 2).translate(sky.x, top + .25, sky.z), m = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: {uDay: caveLight.day, uAlps: {value: look.T.alps}, uTime: caveLight.time}, vertexShader: 'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uDay;uniform sampler2D uAlps;uniform float uTime;varying vec3 vW;void main(){float a=texture2D(uAlps,vW.xz*.12+uTime*.002).r;gl_FragColor=vec4(uDay*mix(vec3(.75,1.05,1.3),vec3(1.7,1.65,1.5),smoothstep(.4,.62,a)),1.);${END}}`})); m.name = 'cave sky'; group.add(m); }
    { const g = new THREE.CircleGeometry(sky.r + 1.2, 24).rotateX(-Math.PI / 2).translate(sky.x, top - 1.7, sky.z), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: '#071315', fog: false})); m.name = 'cave well'; group.add(m); }
    // from outside: a hole with ferns and stones round it
    { const plants = new Buffer(), t = templates(), c = new THREE.Color(); for (let k = 0; k < 46; k++) { const a = k / 46 * TAU + r(-.06, .06), d = sky.r + r(.05, .75), x = sky.x + Math.cos(a) * d, z = sky.z + Math.sin(a) * d, s = r(.8, 1.5), q = r(.75, 1.05); plants.add(t.grass, {x, y: topAt(x, z) + .03, z, ry: R() * TAU, sx: s, sy: s * 1.1, sz: s, cell: k % 3 ? ATLAS.grass : ATLAS.heather, up: true, c: c.setRGB(q, q, q * .85)}); } const g = plants.geometry(); if (g) { const m = new THREE.Mesh(g, look.M.plants); m.name = 'cave roof plants'; m.receiveShadow = look.M.shadows; group.add(m); } }
    yield;
    // two sheaths of light, one in the other: bright where one looks through much of them, streaked by the leaves above
    const beam = (r0, r1, k, order) => { const y1 = top + .1, y0 = isle - .2, g = new THREE.CylinderGeometry(r0, r1, y1 - y0, 40, 12, true).translate(sky.x, (y0 + y1) / 2, sky.z), m = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uDay: caveLight.day, uTime: caveLight.time, uNoise: {value: look.T.noise}, uIn: caveLight.inside, uK: {value: k}, uY: {value: new THREE.Vector2(y0, y1)}, uC: {value: new THREE.Vector2(sky.x, sky.z)}},
        vertexShader: 'varying vec3 vW,vN;void main(){vW=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform vec3 uDay;uniform float uTime,uK,uIn;uniform vec2 uY,uC;uniform sampler2D uNoise;varying vec3 vW,vN;void main(){vec3 V=normalize(cameraPosition-vW);float f=abs(dot(normalize(vN),normalize(vec3(V.x,0.,V.z)))),h=(vW.y-uY.x)/(uY.y-uY.x),a=atan(vW.z-uC.y,vW.x-uC.x);float n=texture2D(uNoise,vec2(a*.55+uTime*.008,vW.y*.012+uTime*.01)).r*.65+texture2D(uNoise,vec2(a*1.4-uTime*.012,.3)).r*.45,mist=texture2D(uNoise,vec2(vW.x*.12+uTime*.012,vW.y*.09-uTime*.02)).r;
          float k=pow(f,1.7)*smoothstep(.3,.72,n)*(.55+.7*mist)*mix(.5,1.15,h*h)*smoothstep(0.,.08,h);gl_FragColor=vec4(uDay*vec3(1.,.97,.86)*k*uK*uIn,1.);\n#include <colorspace_fragment>\n}`})); m.name = 'cave beam'; m.renderOrder = order; group.add(m); return m; };
    out.beam = [beam(sky.r * .8, sky.r * 1.35, .2, 6), beam(sky.r * .42, sky.r * .8, .17, 6)];
    { const list = []; for (let k = 0; k < 150; k++) { const a = R() * TAU, d = Math.sqrt(R()) * sky.r * 1.15; list.push({p: [sky.x + Math.cos(a) * d, r(isle, isle + 8.4), sky.z + Math.sin(a) * d], c: [1, .93, .72], s: [2, R(), r(.035, .085), 15]}); }
      points('cave dust', 7, dots(`float f=uTime*.05*(.5+aSeed.y);p.y=${(isle).toFixed(2)}+mod(p.y-${isle.toFixed(2)}-f*2.,8.4);p.x+=sin(uTime*.35+aSeed.y*30.)*.3;p.z+=cos(uTime*.28+aSeed.y*47.)*.3;c*=uDay;a=(.35+.65*pow(.5+.5*sin(uTime*(.8+aSeed.y)+aSeed.y*70.),3.))*uIn;`, map), list, group, whole); }
    yield;
    /* a little maple that has found the light, ferns, grass and white wood-sorrel at its foot */
    const o = {pos: [], nor: [], col: [], idx: [], ex: []}, V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
    const put = (g, colour, sway = 0, glow = 0) => { const p = g.attributes.position, n = g.attributes.normal, base = o.pos.length / 3, c = new THREE.Color(); for (let i = 0; i < p.count; i++) { o.pos.push(p.getX(i), p.getY(i), p.getZ(i)); o.nor.push(n.getX(i), n.getY(i), n.getZ(i)); c.set(typeof colour === 'function' ? colour(p.getX(i), p.getY(i), p.getZ(i)) : colour); o.col.push(c.r, c.g, c.b); o.ex.push(sway, 0, 0, glow); } if (g.index) for (const i of g.index.array) o.idx.push(base + i); else for (let i = 0; i < p.count; i++) o.idx.push(base + i); g.dispose(); };
    /** A leaf with `lobes` points, folded along its middle: from p towards d, `s` long. */
    const leaf = (p, d, s, colour, sway = 1, wide = .42, n = 1) => { const side = V(0, 0, 0).crossVectors(d, up); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize().applyAxisAngle(d, r(-.7, .7)); const face = V(0, 0, 0).crossVectors(side, d).normalize(), P = (a, b, h) => p.clone().addScaledVector(d, a * s).addScaledVector(side, b * s).addScaledVector(face, h * s), c = new THREE.Color(colour), base = o.pos.length / 3;
      const pts = n > 1 ? [P(0, 0, 0), P(.28, wide * 1.05, .1), P(.5, wide * .42, .06), P(1, 0, -.12), P(.5, -wide * .42, .06), P(.28, -wide * 1.05, .1)] : [P(0, 0, 0), P(.45, wide, .1), P(1, 0, -.1), P(.45, -wide, .1)]; for (const q of pts) { o.pos.push(q.x, q.y, q.z); o.nor.push(face.x, face.y, face.z); o.col.push(c.r, c.g, c.b); o.ex.push(sway, 0, 0, .02); } for (let k = 1; k < pts.length - 1; k++) o.idx.push(base, base + k, base + k + 1); };
    const tx = sky.x + .42, tz = sky.z - .45, ty = H.F.floor(tx, tz) - .06, GREEN = ['#8fc243', '#a8d356', '#6fa838', '#c3e070'], bough = (a, b, c, r0, r1) => put(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, c), 10, 1, 7).applyMatrix4(new THREE.Matrix4()), '#7a624c', 0) || [r0, r1];
    void bough; const tube = (a, b, c, r0, r1) => { const q = new THREE.QuadraticBezierCurve3(a, b, c), g = new THREE.TubeGeometry(q, 10, 1, 7), p = g.attributes.position; for (let i = 0; i <= 10; i++) { const m = q.getPoint(i / 10), k = lerp(r0, r1, i / 10); for (let j = 0; j <= 7; j++) { const n = i * 8 + j; p.setXYZ(n, m.x + (p.getX(n) - m.x) * k, m.y + (p.getY(n) - m.y) * k, m.z + (p.getZ(n) - m.z) * k); } } put(g, '#86705a'); return q; };
    const trunk = tube(V(tx, ty, tz), V(tx + .28, ty + .9, tz + .1), V(tx - .12, ty + 1.95, tz + .22), .075, .03), crown = [];
    for (let k = 0; k < 9; k++) { yield; const s = .42 + k * .068, a = trunk.getPoint(Math.min(1, s)), w = k * 2.4 + .6, l = lerp(.85, .42, k / 9), b = a.clone().add(V(Math.cos(w) * l * .55, l * .3, Math.sin(w) * l * .55)), c = a.clone().add(V(Math.cos(w) * l, l * .5 + r(0, .1), Math.sin(w) * l)); crown.push(tube(a, b, c, .022, .008)); }
    crown.push(trunk); for (const q of crown) for (let k = 0; k < 30; k++) { const p = q.getPoint(q === trunk ? r(.75, 1) : r(.3, 1)), d = V(r(-1, 1), r(-.25, .75), r(-1, 1)).normalize(); p.addScaledVector(d, r(0, .13)); leaf(p, d, r(.1, .19), GREEN[(R() * 4) | 0], 1, .5, 2); }
    yield; const fern = (x, z, s, n) => { const y = H.F.floor(x, z) - .03, turn = R() * TAU; for (let f = 0; f < n; f++) { const w = turn + f / n * TAU + r(-.25, .25), l = s * r(.75, 1.1), rise = r(.55, .85), P = q => V(x + Math.cos(w) * l * q, y + l * (rise * 1.6 * q - 1.15 * q * q * 1.05), z + Math.sin(w) * l * q); for (let k = 1; k <= 13; k++) { const q = k / 13, p = P(q), e = P(Math.min(1.05, q + .06)).sub(p).normalize(), side = V(-Math.sin(w), .12, Math.cos(w)), m = l * .3 * Math.sin(Math.min(1, q * 1.1 + .12) * Math.PI) ** .7 + .012; for (const h of [-1, 1]) leaf(p, side.clone().multiplyScalar(h).addScaledVector(e, .55).normalize(), m, ['#5f9a3a', '#7fb547', '#9ccc5a'][(k + f) % 3], .8, .16); } } };
    const [iu, iv, ir] = C.isle; for (const [a, d, s] of [[2.3, .9, .62], [3.3, 1.15, .5], [.4, 1.1, .56], [-.9, 1.25, .42], [1.4, 1.2, .5]]) { yield; const [x, z] = at(iu + Math.cos(a) * d, iv + Math.sin(a) * d); fern(x, z, s, 8); }
    for (const [u, v, s] of [[1.75, 6.5, .5], [-1.9, 7.4, .45], [2.0, 9.2, .38]]) { yield; const [x, z] = at(u, v); fern(x, z, s, 7); }
    for (let k = 0; k < 150; k++) { const a = R() * TAU, d = Math.sqrt(R()) * (ir + .1), [x, z] = at(iu + Math.cos(a) * d, iv + Math.sin(a) * d), y = H.F.floor(x, z) - .02; if (Math.hypot(x - H.sky.x, z - H.sky.z) < .5 && R() < .5) continue; const w = R() * TAU, h = r(.09, .24); for (let q = 0; q < 3; q++) leaf(V(x + r(-.04, .04), y, z + r(-.04, .04)), V(Math.cos(w + q * 2) * .4, 1, Math.sin(w + q * 2) * .4).normalize(), h * r(.7, 1.1), GREEN[(R() * 3) | 0], .6, .075);
      if (k % 6 === 0) { const c = V(x, y + h * .8, z); for (let q = 0; q < 5; q++) { const b = q / 5 * TAU; leaf(c, V(Math.cos(b), .35, Math.sin(b)).normalize(), .05, '#fbfaf2', .6, .34); } } }
    yield; // mushrooms that shine: a slender stem, a cap like a bell, pale gills
    for (const [u, v] of C.mushrooms) for (let k = 0, n = 5 + Math.floor(R() * 4); k < n; k++) { const [x0, z0] = at(u, v), x = x0 + r(-.34, .34), z = z0 + r(-.34, .34); if (T.cave(x, z, cs).sd > -.1) continue; const y = H.F.floor(x, z) - .02, s = r(.5, 1.35), lean = [r(-.05, .05) * s, r(-.05, .05) * s], h = .2 * s;
      put(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(x, y, z), V(x, y + h * .6, z), V(x + lean[0], y + h, z + lean[1])), 5, .0125 * s, 6), '#cfe8c4', .2, .35);
      put(new THREE.LatheGeometry([[0, .062], [.03, .056], [.058, .036], [.074, .006], [.078, -.006], [.07, -.004], [.035, .012], [0, .018]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 14).translate(x + lean[0], y + h, z + lean[1]), (px, py) => py > y + h + .012 * s ? '#4fc79a' : '#b8ffd9', .2, .8); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3)); g.setIndex(o.idx); yield* lit(g, light); g.setAttribute('ex', new THREE.Float32BufferAttribute(o.ex, 4)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, greenMaterial(look)); m.name = 'cave green'; group.add(m);
  });

  steps.push(function* () { // sparks that sleep in the moss and rise where Fuchs walks
    const {H} = get(), g = out.inside.geometry, p = g.attributes.position, e = g.attributes.ex, n = g.attributes.normal, list = []; for (let t = 0; t < 26000 && list.length < 900; t++) { if (t % 800 === 799) yield; const i = Math.floor(R() * p.count); if (e.getY(i) < .4 || n.getY(i) < .3) continue; list.push({p: [p.getX(i) + r(-.12, .12), p.getY(i) + .02, p.getZ(i) + r(-.12, .12)], c: [.55, 1, .38], s: [3, R(), r(.05, .13), 15]}); } void H;
    out.sparks = points('moss sparks', 6, dots('float k=texture2D(uMoss,(p.xz-uField.xy)*uField.zw).r,u=fract(uTime*(.1+.12*aSeed.y)+aSeed.y*7.);p.y+=u*k*.75*step(.45,aSeed.y);p.x+=sin(uTime+aSeed.y*40.)*.06*k;a=(.08+.05*sin(uTime*.8+aSeed.y*30.)+k*1.1)*uIn*mix(1.,sin(u*3.14159),step(.45,aSeed.y)*min(1.,k*3.));', map), list, group, whole);
    caveLight.paint.value ||= drawPaintings();
  });
  void B; void HUES; return steps;
}
