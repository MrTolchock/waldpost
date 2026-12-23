/* The hollow behind the waterfall: Fuchs swims up to the fall and jumps through it (visits.js). He shakes himself dry
   and looks out through the falling water over the pool and the wood. Like the hollow of the Eule (lookout.js) it
   stands in the forest itself, so what he sees through the water is the real wood at the real time of day; it looks the
   way the water falls, not north as the other places do (`dir`). In here: wet rock on which the light of the water
   plays, ferns, a puddle, and the nest of a dipper, the bird that really lives behind waterfalls. Now and then Fuchs
   holds a paw into the water, and it parts there. */
import {THREE} from '../../../scene/materials.js';
import {TAU, rng, fbm, lerp, clamp, sstep} from '../noise.js';
import {clay} from './dwarfs.js';

const HX = 2.12, HY = 1.36, MID = 1.4, WALL = -.8, WATER = -1.04;   // the opening: half its width and height, the height of its middle; how far in front of the room's middle it is, and the water

/** `falls`: where the water comes down (terrain.js); `noise`: the shared noise picture. */
export function createFallCave({falls, noise}) {
  const [fx, fz] = falls.dir, S = 3.05, cx = falls.lip[0] + fx * S, cz = falls.lip[1] + fz * S, Y = falls.level + 1.35;
  const group = new THREE.Group(), R = rng(83), r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), P = new THREE.Vector3(), N = new THREE.Vector3(), tmp = new THREE.Color(), out = new THREE.Color();
  group.name = 'falls room'; group.position.set(cx, Y, cz); group.rotation.y = Math.atan2(-fx, -fz); group.visible = false;
  /** From the room's own measure (−z: out through the water) to the forest's, and back. */
  const world = (x, z) => ({x: cx - fz * x - fx * z, z: cz + fx * x - fz * z}), own = (x, z) => { const u = x - cx, w = z - cz; return [-fz * u + fx * w, -fx * u - fz * w]; };
  const pos = [], col = [], sun = [], idx = [];
  /** Green-blue daylight comes in through the water; what faces it is bright, and there the light dances (`sun`). */
  function lit(p, n, c) { const dx = clamp(p.x, -HX * .7, HX * .7) - p.x, dy = MID + .25 - p.y, dz = WALL - .4 - p.z, d = Math.hypot(dx, dy, dz) || 1, k = Math.max(0, (dx * n.x + dy * n.y + dz * n.z) / d * .78 + .22) * 1.55 / (1 + d * d * .26), low = .13 + .06 * n.y; out.setRGB(c.r * (low * .8 + k * .86), c.g * (low * .98 + k * 1.02), c.b * (low * 1.08 + k * 1.02)); return k; }
  function add(g, colour, through = 0) { const c0 = typeof colour === 'string' ? C(colour) : null, p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); const c = c0 || colour(P, N), k = lit(P, N, c); pos.push(P.x, P.y, P.z); col.push(out.r + c.r * through, out.g + c.g * through, out.b + c.b * through); sun.push(k); } if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); }
  const stone = (u, v) => tmp.set('#85857a').lerp(C('#3a403f'), clamp((fbm(u * 1.7, v * 1.7) - .32) * 1.7, 0, .95)).lerp(C('#a39a84'), clamp((fbm(u * 5 + 9, v * 5) - .58) * 1.6, 0, .4));
  /** Moss where it is damp and light: on top of things. */
  const mossy = (p, n, k = 1) => stone(p.x + p.z * .7, p.y + p.z * .5).lerp(C('#64813d'), .85 * sstep(.3, .85, n.y) * sstep(.46, .64, fbm(p.x * 2.3 + 3, p.z * 2.3 + p.y * 2)) * k);

  /* the rock round the opening: it curves back past the camera on every side; lumps and cracks */
  { const seg = 120, rings = 30, p = [], I = []; for (let k = 0; k <= rings; k++) for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, q = k / rings, f = 1 + q * q * 3.4 + q * .5, ca = Math.cos(a), sa = Math.sin(a), lump = 1 + (fbm(ca * 2.6 + 5, sa * 2.6 + q * 2.4) - .5) * .34 + (fbm(ca * 8 + 1, sa * 8 + q * 7) - .5) * .12 * Math.min(1, q * 6 + .35); p.push(ca * HX * lump * lerp(1, f, .75), MID + sa * HY * lump * f * (sa < 0 ? 1.12 : 1), WALL + q ** 1.5 * 6.2 + (fbm(ca * 6 + q * 9, sa * 6) - .5) * .3); }
    for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal, w = g.attributes.position; let q = 0; for (let i = 0; i < w.count; i++) q -= n.getX(i) * w.getX(i) + n.getY(i) * (w.getY(i) - MID); if (q < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    add(g, (q, n) => mossy(q, n)); }
  const boulder = (x, y, z, s, sx = 1, sy = .75, sz = .9, moss = 1.2) => { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, k = r(0, 40); for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); const f = 1 + (fbm(P.x * 1.5 + k, P.y * 1.5 + P.z * 1.3 + k) - .5) * .55 + (fbm(P.x * 5 + k, P.z * 5 + P.y * 4) - .5) * .12; p.setXYZ(i, P.x * f * s * sx, P.y * f * s * sy, P.z * f * s * sz); } g.computeVertexNormals(); smooth(g); g.translate(x, y, z); add(g, (q, n) => mossy(q, n, moss)); };
  /** An icosahedron has its corners several times over: they get one normal together. */
  function smooth(g) { const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e3)).join(); for (let i = 0; i < p.count; i++) { const k = key(i), v = m.get(k) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); m.set(k, v); } for (let i = 0; i < p.count; i++) { const v = m.get(key(i)), l = Math.hypot(...v) || 1; n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } }
  /* the floor: worn, wet rock, its edge broken off where the water falls */
  { const g = new THREE.PlaneGeometry(7.4, 5.2, 84, 60).rotateX(-Math.PI / 2).translate(0, 0, 1.5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), edge = z - (WALL - .12 + (fbm(x * 1.6 + 4, 2) - .5) * .5); p.setY(i, (fbm(x * 1.4 + 2, z * 1.4) - .5) * .14 - .03 - (edge < 0 ? Math.min(1.2, edge * edge * 26) : 0)); if (edge < -.2) p.setZ(i, z - edge - .2); } g.computeVertexNormals(); add(g, (q, n) => mossy(q, n, .75).multiplyScalar(.9)); }
  for (const [x, y, z, s, sx, sy] of [[-2.05, .12, -.62, .4, 1.1, .8], [-1.62, .02, -.86, .24, 1.2, .6], [2.0, .16, -.66, .42, 1, .85], [1.5, .0, -.9, .2, 1.3, .6], [-2.5, .2, .35, .5, 1, .9], [2.55, .1, .5, .45, 1, .8], [.35, -.08, -.98, .16, 1.6, .5]]) boulder(x, y, z, s, sx, sy);

  /* ferns and moss that hang into the light */
  const leaf = (x, y, z, len, yaw, droop, tone) => { const n = 13, spine = u => [Math.sin(yaw) * len * u * (1 - .25 * u), droop * -len * u * u + len * .35 * u, Math.cos(yaw) * len * u * (1 - .25 * u)]; for (let k = 1; k <= n; k++) { const u = k / n, a = spine(u), w = .17 * len * 2 * Math.sin(Math.min(1, u * 1.12 + .1) * Math.PI) ** .7 * .55 + .015; for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 7, 5).scale(w / 2, .006, .021 * len * 1.6).translate(w / 2 * s, 0, 0).rotateZ(-s * .3).rotateY(yaw - s * .35).translate(x + a[0], y + a[1], z + a[2]); add(g, p => tmp.set(tone).lerp(C('#c2dc78'), u * .35), .62); } } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, .33, .66, 1].map(u => { const a = spine(u); return new THREE.Vector3(x + a[0], y + a[1], z + a[2]); })), 10, .0055, 5), '#7f9a48', .4); };
  for (const [x, y, z, l, n] of [[-1.85, 2.18, -.62, .62, 6], [1.62, 2.38, -.6, .58, 5], [-.3, 2.78, -.62, .5, 5], [-2.25, .5, -.5, .6, 6], [2.35, .62, -.42, .5, 5], [.75, 2.72, -.58, .42, 4]]) for (let k = 0; k < n; k++) leaf(x + r(-.05, .05), y, z + r(-.04, .04), l * r(.75, 1.1), (k + .5) / n * TAU * .62 - 1.05 + (x > 0 ? -.6 : .6) + r(-.2, .2), r(.7, 1.15), k % 2 ? '#86b84c' : '#a9d063');

  /* the dipper's nest: a ball of moss on a ledge, its round door towards the water */
  const NEST = [1.92, 1.02, -.12]; boulder(NEST[0] + .22, NEST[1] - .36, NEST[2] + .1, .42, 1.15, .5, 1, .6);
  { const g = new THREE.SphereGeometry(.34, 40, 30), p = g.attributes.position, dir = new THREE.Vector3(-.72, .1, .28).normalize(); for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); const u = P.clone().normalize().dot(dir), hole = sstep(.8, .93, u), f = 1 + (fbm(P.x * 16 + 5, P.y * 16 + P.z * 13) - .5) * .22; P.multiplyScalar(f * (1 - .55 * hole)); p.setXYZ(i, P.x, P.y * .86, P.z); } g.computeVertexNormals(); g.translate(...NEST); const seen = new THREE.Vector3(); add(g, q => { const u = seen.set(q.x - NEST[0], q.y - NEST[1], q.z - NEST[2]).normalize().dot(dir); return tmp.set('#7d9c46').lerp(C('#4d6a2b'), clamp((fbm(q.x * 22, q.y * 22 + q.z * 18) - .35) * 1.6, 0, 1)).lerp(C('#1f1a10'), sstep(.84, .93, u)); });
    for (let k = 0; k < 30; k++) { const a = r(0, TAU), s = r(.28, .36), x = NEST[0] + Math.cos(a) * s, y = NEST[1] + r(-.2, .2), z = NEST[2] + Math.sin(a) * s; add(new THREE.CylinderGeometry(.004, .006, r(.12, .24), 4).rotateZ(r(-1.2, 1.2)).rotateY(a).translate(x, y, z), k % 2 ? '#a58a4e' : '#87a24a'); } }

  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aSun', new THREE.Float32BufferAttribute(sun, 1)); g.setIndex(idx);
  const U = {uTime: {value: 0}, uDay: {value: new THREE.Color(1, 1, 1)}, uNoise: {value: noise}, uPaw: {value: new THREE.Vector3(0, 1, 0)}};
  // the net of light that water throws on rock: two sheets of slow waves, bright where both are
  const NET = 'float net(vec2 p,float t){vec2 q=p+.35*vec2(sin(p.y*2.1+t*.9),cos(p.x*1.9-t*.7));float a=abs(sin(q.x*3.1+sin(q.y*2.3+t)*1.2)),b=abs(sin(q.y*3.7+sin(q.x*2.7-t*1.2)*1.3+1.));return pow(1.-min(a,b),11.);}';
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({vertexColors: true, side: THREE.DoubleSide, uniforms: U,
    vertexShader: 'attribute float aSun;varying vec3 vC,vP;varying float vS;void main(){vC=color;vS=aSun;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime;uniform vec3 uDay;uniform sampler2D uNoise;varying vec3 vC,vP;varying float vS;${NET}
      void main(){vec2 q=vec2(vP.x+vP.z*.6,vP.y*.8+vP.z*.7);float n=net(q*1.25,uTime)*smoothstep(.12,.75,vS)*(.35+.65*texture2D(uNoise,q*.13+uTime*.02).r*1.6);
        float g=texture2D(uNoise,q*.55).r*.6+texture2D(uNoise,q.yx*1.9+.3).r*.4,wet=pow(texture2D(uNoise,q*3.1+.6).r,3.)*vS*.35;
        gl_FragColor=vec4((vC*(.5+g)*(1.+n*.75)+vec3(.8,1.,.96)*wet*.16)*uDay,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})); mesh.name = 'fall cave'; mesh.frustumCulled = false; group.add(mesh);

  /* the water: two sheets of falling strands; thin and thick places wander, and where Fuchs holds his paw it parts */
  const sheet = (z, k, order) => { const s = new THREE.PlaneGeometry(7, 6.4, 28, 24).translate(0, 1.6, 0), p = s.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, z - .12 * (p.getX(i) / 2) ** 2 + .05 * Math.sin(p.getX(i) * 3 + k * 2) - .035 * (4.8 - p.getY(i)));
    const m = new THREE.Mesh(s, new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: {...U, uK: {value: k}},
      vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime,uK;uniform vec3 uDay,uPaw;uniform sampler2D uNoise;varying vec2 vP;
        void main(){float x=vP.x+uK*3.7,y=vP.y,t=uTime;
          float bend=(texture2D(uNoise,vec2(x*.1,y*.05+t*.12)).r-.5)*.5;x+=bend*.35;
          float body=texture2D(uNoise,vec2(x*.17+uK*.3,y*.02+t*.05)).r;
          float a=texture2D(uNoise,vec2(x*.62,y*.045+t*.3)).r,b=texture2D(uNoise,vec2(x*1.9+.4,y*.075+t*.47)).r,c=texture2D(uNoise,vec2(x*4.7+.7,y*.16+t*.95)).r;
          float strand=smoothstep(.36,.68,a*.55+b*.5),fine=smoothstep(.5,.78,c*.6+b*.45);
          float thick=smoothstep(.34,.62,body);
          float down=max(0.,uPaw.y-y),wide=.1+.3*sqrt(down),side=abs(vP.x-uPaw.x),gap=uPaw.z*smoothstep(wide+.09,wide-.05,side)*smoothstep(-.03,.1,uPaw.y-y),lip=uPaw.z*smoothstep(.16,.0,abs(side-wide))*smoothstep(-.02,.06,uPaw.y-y)*exp(-down*.9);
          float al=mix(.03,.2,thick)+strand*mix(.12,.34,thick)+fine*mix(.1,.24,thick);al=al*(1.-gap*.96)+lip*.5;
          vec3 col=mix(vec3(.2,.5,.55),vec3(.78,.95,.95),clamp(strand*.45+fine*.65+lip,0.,1.));col+=vec3(1.,.97,.85)*pow(fine,3.)*.35;
          gl_FragColor=vec4(col*uDay*1.12,clamp(al,0.,.94)*mix(1.,.72,uK));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`})); m.name = 'curtain'; m.frustumCulled = false; m.renderOrder = order; group.add(m); return m; };
  sheet(WATER - .32, 0, 4); sheet(WATER, 1, 5);

  /* fine spray that drifts in from below, and drops from the ceiling into a puddle whose rings run out */
  const PUDDLE = [-.95, .34, .46], soft = 'float r=length(gl_PointCoord-.5);', n = 64, at = [], seed = []; for (let k = 0; k < n; k++) { at.push(r(-2.4, 2.4), r(-.5, .1), WATER + r(-.1, .35)); seed.push(R(), R(), k < 40 ? 1 : 0); }
  { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); q.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 3)); const m = new THREE.Points(q, new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {...U, uScale: {value: 800}},
      vertexShader: 'attribute vec3 aSeed;uniform float uTime,uScale;varying float vA;void main(){float u=fract(uTime*mix(.9,.13,aSeed.z)*(.7+.6*aSeed.x)+aSeed.y);vec3 p=position;p.x+=(aSeed.x-.5)*.8*u;p.y+=mix(2.6*u*(1.-u),u*1.5,aSeed.z);p.z+=u*mix(.5,1.1,aSeed.z);vA=mix(.8*(1.-u),sin(u*3.14159)*.13,aSeed.z);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=mix(.035,.9+u,aSeed.z)*uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: `uniform vec3 uDay;varying float vA;void main(){${soft}float a=smoothstep(.5,.05,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vec3(.86,.97,.96)*uDay,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})); m.name = 'spray in'; m.frustumCulled = false; m.renderOrder = 8; group.add(m); }
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime;uniform vec3 uDay;varying vec2 vP;${NET}float ring(vec2 c,float t){float k=fract(t),r=length(vP-c)-k*.85;return sin(r*30.)*exp(-r*r*90.)*(1.-k)*(1.-k);}
      void main(){float r=length(vP)+.09*sin(atan(vP.y,vP.x)*3.+1.)+.05*sin(atan(vP.y,vP.x)*7.),w=ring(vec2(.1,-.1),uTime*.42)+ring(vec2(-.3,.2),uTime*.31+.5);vec3 c=mix(vec3(.1,.2,.21),vec3(.55,.8,.8),clamp(.42-vP.y*.5+w*1.1,0.,1.));c+=net(vP*2.,uTime)*.12;gl_FragColor=vec4(c*uDay,.8*smoothstep(.98,.86,r));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));
  puddle.position.set(PUDDLE[0], .055, PUDDLE[1]); puddle.scale.set(PUDDLE[2] * 1.25, 1, PUDDLE[2] * .8); puddle.renderOrder = 2; group.add(puddle);
  const dropMat = new THREE.MeshBasicMaterial({color: '#d9f4f2', transparent: true, opacity: .85, fog: false}), dropGeo = new THREE.SphereGeometry(.013, 8, 7).scale(1, 2.2, 1), drops = [[.1, -.1, .42, 0], [-.3, .2, .31, .5]].map(([u, v, s, o]) => { const m = new THREE.Mesh(dropGeo, dropMat); m.userData = {s, o}; m.position.set(PUDDLE[0] + u * puddle.scale.x, 2.6, PUDDLE[1] + v * puddle.scale.z); group.add(m); return m; });

  /* the dippers: brown and round, a white bib; the old one sits on a stone, bobs and blinks, three young ones look out */
  const birdMat = new THREE.ShaderMaterial({vertexColors: true, uniforms: U, vertexShader: 'varying vec3 vC,vN,vP;void main(){vC=color;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec3 uDay;varying vec3 vC,vN,vP;void main(){vec3 n=normalize(vN),out0=vec3(${fx.toFixed(4)},.25,${fz.toFixed(4)});float k=max(0.,dot(n,normalize(out0))*.6+.4),rim=pow(1.-max(0.,dot(n,normalize(cameraPosition-vP))),3.);gl_FragColor=vec4(vC*uDay*(vec3(.34,.4,.42)+vec3(.95,1.05,1.)*k+rim*.4),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
  const t1 = new THREE.Color(), make = (f, into) => { const c = clay(); f(c); const m = new THREE.Mesh(c.geometry(), birdMat); into.add(m); return m; };
  function dipper(s) { const bird = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), down = '#5b3a28', dark = '#463129'; bird.scale.setScalar(s); bird.add(body); body.position.y = .24; body.add(head); head.position.set(0, .2, .13);
    make(c => { c.ball(.2, p => t1.set(p.z > .04 && p.y > .02 ? '#fbf7ee' : p.y < -.02 && p.z > -.05 ? '#7a452d' : dark), 0, .02, 0, .92, .95, 1.15, null, 26); for (const q of [-1, 1]) c.ball(.15, p => t1.set(dark).multiplyScalar(.85 + .25 * Math.sin(p.z * 70)), q * .125, .04, -.05, .42, .72, 1.25, null, 18); c.add(new THREE.BoxGeometry(.13, .025, .2, 3, 1, 4).rotateX(.75).translate(0, .12, -.27), dark); }, body);
    make(c => { c.ball(.125, p => t1.set(p.z > .02 && p.y < .0 ? '#fbf7ee' : down), 0, .02, 0, 1, .95, 1.02, null, 22); c.add(new THREE.ConeGeometry(.026, .12, 12).rotateX(Math.PI / 2).translate(0, .015, .175), '#3a332e'); for (const q of [-1, 1]) c.ball(.021, '#17110d', q * .085, .045, .082).ball(.007, '#ffffff', q * .092 + .003, .055, .099); }, head);
    make(c => { for (const q of [-1, 1]) { c.add(new THREE.CylinderGeometry(.012, .012, .13, 7).translate(q * .06, .06, 0), '#8f7b6a'); c.ball(.03, '#8f7b6a', q * .06, .008, .02, .8, .35, 1.5); } }, bird); return {bird, body, head}; }
  const old = dipper(1.05), PERCH = [-1.93, .4, -.5]; old.bird.position.set(...PERCH); old.bird.rotation.y = .9; group.add(old.bird);
  const door = new THREE.Vector3(NEST[0] - .27, NEST[1] + .02, NEST[2] + .1), chicks = [-.075, .015, .105].map((q, i) => { const m = new THREE.Group(); m.position.set(door.x + Math.abs(q) * .3, door.y - .02 + (i === 1 ? .04 : 0), door.z + q * 1.05); m.rotation.y = -1.1; make(c => { c.ball(.062, p => t1.set(p.y < -.01 ? '#cfc6b4' : '#8d7f72'), 0, 0, 0, 1, 1, 1, null, 14); for (const s of [-1, 1]) c.ball(.012, '#17110d', s * .035, .018, .048, 1, 1, 1, null, 8); }, m); const up = make(c => c.add(new THREE.ConeGeometry(.034, .055, 12).scale(1, 1, .5).rotateX(Math.PI / 2).translate(0, .006, .078), '#f2b32e'), m), low = make(c => c.add(new THREE.ConeGeometry(.032, .05, 12).scale(1, 1, .5).rotateX(Math.PI / 2).translate(0, -.008, .074), '#f07f3a'), m); group.add(m); return {m, up, low}; });

  let feel = 0, rest = 0, beg = 0; const EVENING = new THREE.Color(.8, .56, .46), DAY = new THREE.Color(1, 1, 1), SPOT = world(.1, -.12);
  return {
    group, y: Y, open: true, dir: [fx, fz], facing: Math.atan2(fx, fz), ground: 'rock', chicks, dipper: old,
    view: {up: 2.1, back: 4.1, look: 1.12, ahead: 3, dir: [fx, fz]},
    mouth: SPOT, hall: world(.3, -.26), doorAt: new THREE.Vector3(world(0, WALL).x, Y + .6, world(0, WALL).z), gazeAt: new THREE.Vector3(world(NEST[0], NEST[2]).x, Y + NEST[1], world(NEST[0], NEST[2]).z),
    /** How far the paw is in the water (0…1), for his pose. */
    get feel() { return feel; },
    inside(x, z) { const [u, w] = own(x, z); return u > -1.25 && u < 1.35 && w > -.34 && w < 1.0; },
    /** Does this ray leave through the opening, out over the pool? Then he jumps out. */
    leads(ray) { const a = own(ray.origin.x, ray.origin.z), b = own(ray.origin.x + ray.direction.x, ray.origin.z + ray.direction.z), k = (WATER - a[1]) / (b[1] - a[1]); if (!(k > 0)) return false; const x = a[0] + (b[0] - a[0]) * k, y = ray.origin.y + ray.direction.y * k - Y; return y > -.15 && Math.hypot(x / HX, (y - MID) / HY) < 1.15; },
    begin() { rest = feel = 0; },
    update(dt, time, fox, reduced, dusk) {
      U.uTime.value = reduced ? 1 : time; U.uDay.value.copy(DAY).lerp(EVENING, dusk); const [x, z] = own(fox.x, fox.z);
      // standing at the edge for a while, he holds a paw into the water
      rest = z < .2 && !fox.moving && !reduced ? rest + dt : 0; const u = rest % 11; feel = sstep(2, 2.5, u) * (1 - sstep(6, 6.5, u)); U.uPaw.value.set(x + .5, 1.02 + .05 * Math.sin(time * 5), sstep(.5, 1, feel));
      const near = Math.hypot(x - NEST[0], z - NEST[2]) < 1.5 ? 1 : 0; beg += (near - beg) * Math.min(1, dt * 3); const open = reduced ? .2 : clamp(beg * .8 + sstep(.55, .9, Math.sin(time * .5)), 0, 1);
      chicks.forEach(({m, up, low}, i) => { const q = open * (.55 + .45 * Math.sin(time * 9 + i * 2)); up.rotation.x = -.5 * q; low.rotation.x = .5 * q; m.position.x = door.x + Math.abs(i - 1) * .03 - .05 * open; m.rotation.z = Math.sin(time * 3 + i) * .08 * open; });
      const w = time % 5.2, bob = reduced ? 0 : Math.max(0, Math.sin(w * 9)) * (w < 2.1 ? 1 : 0), look = Math.sin(time * .6) > .2 ? 1 : -.4; old.body.position.y = .24 - .055 * bob; old.body.rotation.x = .22 * bob; old.head.rotation.y += (look * .55 - old.head.rotation.y) * Math.min(1, dt * 6);
      for (const d of drops) { const k = ((reduced ? .5 : time) * d.userData.s + d.userData.o) % 1, f = clamp((k - .82) / .18, 0, 1); d.position.y = 2.75 - 2.7 * f * f; d.visible = k > .6; }
    },
  };
}
