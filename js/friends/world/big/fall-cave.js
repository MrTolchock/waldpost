/* The hollow behind the waterfall: Fuchs swims up to the fall and jumps through it (visits.js). He shakes himself dry
   and looks out through the falling water over the pool and the wood. Like the hollow of the Eule (lookout.js) it
   stands in the forest itself, so what he sees through the water is the real wood at the real time of day; it looks the
   way the water falls, not north as the other places do (`dir`). In here: wet rock in beds, on whose ceiling the light
   of the water plays, moss, ferns, a puddle, and the nest of a dipper, the bird that really lives behind waterfalls. Now and then Fuchs
   holds a paw into the water, and it parts there. The rock is the cliff's own (T.crag, big/mountain.js) and the moss that of
   the friends' homes (T.craft, big/craft.js); the only light is the day in the opening, which wet stone and the puddle mirror. */
import {THREE} from '../../../scene/materials.js';
import {TAU, rng, fbm, lerp, clamp, sstep} from '../noise.js';
import {clay} from './dwarfs.js';
import {craftPictures, MOSS} from './craft.js';
import {RELIEF} from './mountain.js';

const HX = 2.12, HY = 1.36, MID = 1.4, WALL = -.8, WATER = -1.04;   // the opening: half its width and height, the height of its middle; how far in front of the room's middle it is, and the water
const f2 = v => v.toFixed(3), END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// the net of light that moving water throws up on rock: two sheets of slow waves, bright where both are
const NET = 'float net(vec2 p,float t){vec2 q=p+.35*vec2(sin(p.y*2.1+t*.9),cos(p.x*1.9-t*.7));float a=abs(sin(q.x*3.1+sin(q.y*2.3+t)*1.2)),b=abs(sin(q.y*3.7+sin(q.x*2.7-t*1.2)*1.3+1.));return pow(1.-min(a,b),6.);}';
// what wet stone and the puddle mirror: the bright opening, seen from `p` along `r` (sky above, the green wood below), its edge as soft as `s`
const OPENING = `vec3 opening(vec3 p,vec3 r,float s){float k=(${f2(WALL)}-p.z)/min(r.z,-.02);if(r.z>-.02||k<0.)return vec3(0.);vec2 q=(p.xy+r.xy*k-vec2(0.,${f2(MID)}))/vec2(${f2(HX)},${f2(HY)});return mix(vec3(.34,.44,.36),vec3(.82,.9,.88),smoothstep(-.6,.2,q.y))*smoothstep(1.+s,1.-s,length(q));}`;

/** `falls`: where the water comes down (terrain.js); `look`: the forest's pictures. */
export function createFallCave({falls, look}) {
  const [fx, fz] = falls.dir, S = 3.05, cx = falls.lip[0] + fx * S, cz = falls.lip[1] + fz * S, Y = falls.level + 1.35, T = look.T;
  const group = new THREE.Group(), R = rng(83), r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), P = new THREE.Vector3(), N = new THREE.Vector3(), D = new THREE.Vector3(), tmp = new THREE.Color();
  group.name = 'falls room'; group.position.set(cx, Y, cz); group.rotation.y = Math.atan2(-fx, -fz); group.visible = false;
  /** From the room's own measure (−z: out through the water) to the forest's, and back. */
  const world = (x, z) => ({x: cx - fz * x - fx * z, z: cz + fx * x - fz * z}), own = (x, z) => { const u = x - cx, w = z - cz; return [-fz * u + fx * w, -fx * u - fz * w]; };
  const PUDDLE = [-.95, .34, .46], NEST = [1.92, 1.02, -.12], PERCH = [-1.72, -.52];
  // the stones: [x, y, z, size, its three measures, how much moss]
  const STONES = [[-1.86, .06, -.56, .42, 1.15, .72, .95, .5], [-1.42, -.02, -.84, .2, 1.3, .6, 1, .1], [-2.5, .2, .4, .56, 1, .95, 1, 1], [2.02, .1, -.62, .46, 1.05, .9, 1, .6], [1.5, -.02, -.86, .2, 1.35, .6, 1, .15], [2.6, .12, .62, .5, 1, .85, 1, 1], [.4, -.07, -.96, .14, 1.7, .5, 1, 0], [2.32, .62, -.02, .56, 1.25, .5, 1, .8]];
  const blocks = [...STONES.map(([x, y, z, s, a, b, c]) => [x, y, z, s * Math.cbrt(a * b * c)]), [...NEST, .34]];

  /* ---------- rock and moss: one mesh ---------- */
  const pos = [], nor = [], col = [], mt = [], idx = [];
  /** How much of the opening's light reaches a corner: less far in, behind stones and in the joints under them. */
  function reach(p, n) { const d = Math.hypot(clamp(p.x, -HX * .7, HX * .7) - p.x, MID + .25 - p.y, WALL - .4 - p.z); let k = 1; for (const [x, y, z, q] of blocks) { D.set(x - p.x, y - p.y, z - p.z); const l = D.length(); if (l < q * 1.04 || l > q * 3) continue; k *= 1 - .85 * q * q / (l * l) * Math.max(0, D.dot(n) / l * .75 + .25); } return [1.7 / (1 + d * d * .3), k * lerp(.5, 1, sstep(-.05, .3, p.y + n.y * .3))]; }
  /** `moss`: how well it holds there (a value or a function of place and normal); 2 and more: nothing but moss. */
  function add(g, colour, moss, wet = .5) { const p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); const [k, ao] = reach(P, N), c = colour(P, N); pos.push(P.x, P.y, P.z); nor.push(N.x, N.y, N.z); col.push(c.r, c.g, c.b); mt.push(k, ao, typeof moss === 'function' ? moss(P, N) : moss, typeof wet === 'function' ? wet(P, N) : wet); } if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); }
  /** Grey limestone in beds, a warmer one between two cooler ones, like the cliff outside (front-rock.js). */
  const stone = p => { const y = p.y + p.x * .12 + (fbm(p.x * .8 + 3, p.z * .8) - .5) * .9; return tmp.set('#8b8a84').lerp(C('#a2937a'), .75 * sstep(.45, .75, .5 + .5 * Math.sin(y * 5.2))).lerp(C('#5f6668'), .8 * sstep(.42, .68, fbm(p.x * 1.3 + 7, p.y * 1.3 + p.z))); };
  const patch = p => fbm(p.x * 1.7 + 3, p.z * 1.7 + p.y * 1.5) - .5;
  /** An icosahedron has its corners several times over: they get one normal together. */
  function smooth(g) { g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e3)).join(); for (let i = 0; i < p.count; i++) { const k = key(i), v = m.get(k) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); m.set(k, v); } for (let i = 0; i < p.count; i++) { const v = m.get(key(i)), l = Math.hypot(...v) || 1; n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } return g; }

  /* the rock round the opening: it curves back past the camera on every side; its beds stand out as ledges */
  { const seg = 220, rings = 38, p = [], I = []; for (let k = 0; k <= rings; k++) for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, q = (k / rings) ** 1.25, f = 1 + q * q * 3.4 + q * .5, ca = Math.cos(a), sa = Math.sin(a), lump = 1 + (fbm(ca * 2.6 + 5, sa * 2.6 + q * 2.4) - .5) * .34 + (fbm(ca * 8 + 1, sa * 8 + q * 7) - .5) * .12 * Math.min(1, q * 6 + .35);
      const x = ca * HX * lump * lerp(1, f, .75), y = MID + sa * HY * lump * f * (sa < 0 ? 1.12 : 1), z = WALL + q ** 1.5 * 6.2 + (fbm(ca * 6 + q * 9, sa * 6) - .5) * .3, bed = (y + x * .12 + (fbm(x * .9 + 4, z * .9 + sa) - .5) * .5) / .37, e = bed - Math.floor(bed), out = (sstep(0, .22, e) * (1 - sstep(.8, 1, e)) - .5) * .13 * (.4 + 1.2 * fbm(ca * 5, sa * 5 + q * 6)) + (fbm(x * 5 + 2, y * 5 + z * 4) - .5) * .09;
      p.push(x - ca * out, y - sa * out * .5, z); }
    for (let k = 0; k <= rings; k++) for (let j = 0; j < 3; j++) p[(k * (seg + 1) + seg) * 3 + j] = p[k * (seg + 1) * 3 + j];
    for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal, w = g.attributes.position; let q = 0; for (let k = 0; k <= rings; k++) { const a = k * (seg + 1), b = a + seg; P.fromBufferAttribute(n, a).add(N.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, P.x, P.y, P.z); n.setXYZ(b, P.x, P.y, P.z); } /* where the ring closes */ for (let i = 0; i < w.count; i++) q -= n.getX(i) * w.getX(i) + n.getY(i) * (w.getY(i) - MID); if (q < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    add(g, stone, (p, n) => .02 + n.y * .5 + patch(p) * 1.5 + .2 * sstep(1.2, .2, p.y) - .35 * sstep(.9, .5, Math.hypot(p.x - NEST[0], p.y - NEST[1])), p => .35 + .5 * sstep(.8, -.6, p.z)); }
  /** A boulder: a ball with flat sides broken off it, which the water has rounded again. */
  for (const [x, y, z, s, sx, sy, sz, moss] of STONES) { const g = new THREE.IcosahedronGeometry(1, s > .3 ? 10 : 6), p = g.attributes.position, k = r(0, 40), cuts = Array.from({length: 11}, () => { const u = r(-1, 1), a = r(0, TAU), q = Math.sqrt(1 - u * u); return [q * Math.cos(a), u, q * Math.sin(a), r(.74, .98)]; });
    for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i).normalize(); let sum = 1; for (const [a, b, c, h] of cuts) { const d = P.x * a + P.y * b + P.z * c; if (d > .1) sum += (d / h) ** 14; } const f = sum ** (-1 / 14) * (1.04 + (fbm(P.x * 2 + k, P.y * 2 + P.z * 1.7 + k) - .5) * .3 + (fbm(P.x * 7 + k, P.z * 7 + P.y * 6) - .5) * .06); p.setXYZ(i, P.x * f * s * sx, P.y * f * s * sy, P.z * f * s * sz); }
    smooth(g).translate(x, y, z); add(g, q => stone(q).multiplyScalar(.95), (q, n) => moss * (.1 + n.y * .55 + patch(q) * 1.2), .75); }
  /* the floor: worn, wet rock, its edge broken off where the water falls */
  { const g = new THREE.PlaneGeometry(7.4, 5.2, 100, 70).rotateX(-Math.PI / 2).translate(0, 0, 1.5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), edge = z - (WALL - .12 + (fbm(x * 1.6 + 4, 2) - .5) * .5); p.setY(i, (fbm(x * 1.4 + 2, z * 1.4) - .5) * .14 - .03 + (fbm(x * 5, z * 5 + 3) - .5) * .035 - (edge < 0 ? Math.min(1.2, edge * edge * 26) : 0)); if (edge < -.2) p.setZ(i, z - edge - .2); } g.computeVertexNormals();
    const dip = p => Math.hypot((p.x - PUDDLE[0]) / (PUDDLE[2] * 1.25), (p.z - PUDDLE[1]) / (PUDDLE[2] * .8)); add(g, p => stone(p).multiplyScalar(.85), (p, n) => .3 + patch(p) * 1.6 + .35 * sstep(1, 2.2, Math.abs(p.x)) - .8 * sstep(1.7, 1.1, dip(p)) - .5 * sstep(-.3, -.8, p.z), p => .6 + .4 * Math.max(sstep(1.8, 1.1, dip(p)), sstep(0, -.7, p.z))); }
  /** How high the rock is at (x, z). */
  const topAt = (x, z) => { let y = 0, d = .06; for (let i = 0; i < pos.length; i += 3) { if (pos[i + 1] > 1 || Math.hypot(pos[i] - x, pos[i + 2] - z) > d) continue; y = Math.max(y, pos[i + 1]); } return y; }, perch = topAt(...PERCH);

  /* the dipper's nest: a ball of moss on a ledge, its round door towards the water */
  const OUT = new THREE.Vector3(-.72, .02, .42).normalize();
  { const g = new THREE.SphereGeometry(.34, 64, 48), p = g.attributes.position, e = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); const u = e.copy(P).normalize().dot(OUT), hole = sstep(.83, .93, u), rim = sstep(.7, .82, u) * (1 - hole), f = 1 + (fbm(P.x * 9 + 5, P.y * 9 + P.z * 8) - .5) * .3 + (fbm(P.x * 26, P.y * 26 + P.z * 21) - .5) * .1 + rim * .07; P.multiplyScalar(f * (1 - .6 * hole)); p.setXYZ(i, P.x, P.y * .86, P.z); } g.computeVertexNormals(); g.translate(...NEST);
    add(g, q => tmp.set('#8c9a55').lerp(C('#17120b'), sstep(.8, .9, e.copy(q).sub(D.set(...NEST)).normalize().dot(OUT))), q => 3 - 3 * sstep(.8, .88, e.copy(q).sub(D.set(...NEST)).normalize().dot(OUT)), 0); }

  const buffers = (...list) => { const g = new THREE.BufferGeometry(); for (const [name, a, n] of list) g.setAttribute(name, new THREE.Float32BufferAttribute(a, n)); return g; };
  const U = {uTime: {value: 0}, uDay: {value: new THREE.Color(1, 1, 1)}, uNoise: {value: T.noise}, uPaw: {value: new THREE.Vector3(0, 1, 0)}, uEye: {value: new THREE.Vector3()}, uFoot: {value: new THREE.Vector3()}};
  if (!T.craft) for (const _ of craftPictures(T));
  const mesh = new THREE.Mesh(buffers(['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['mt', mt, 4]).setIndex(idx), new THREE.ShaderMaterial({side: THREE.DoubleSide, uniforms: {...U, uRock: {value: T.crag}, uAlps: {value: T.alps}, uCraft: {value: T.craft}},
    vertexShader: 'attribute vec3 color;attribute vec4 mt;varying vec3 vC,vP,vN;varying vec4 vM;void main(){vC=color;vM=mt;vN=normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime;uniform vec3 uDay,uEye,uFoot;uniform sampler2D uRock,uAlps;uniform highp sampler2DArray uCraft;varying vec3 vC,vP,vN;varying vec4 vM;${RELIEF}${NET}${OPENING}
      void main(){vec3 gn=normalize(vN),V=normalize(uEye-vP);if(dot(gn,V)<0.)gn=-gn;
        vec4 a=texture2D(uAlps,vP.xz*.31+vP.y*vec2(.17,.23));float mid=a.r-.5,fine=a.g-.5;
        // the stone, seen from its broadest side, with its relief
        vec3 b=abs(gn)*vec3(1.,.9,1.05)+vec3(.25,0.,-.25)*(mid*.5+fine*.3);bool flat_=b.y>max(b.x,b.z);vec2 q=flat_?vP.xz:b.x>b.z?vP.zy:vP.xy;
        vec4 k=textureLod(uRock,q*vec2(.3,.36)+mid*.03,0.);float rel=mix(k.r,k.g,.5);float over=smoothstep(-.1,-.7,gn.y);rel=mix(rel,.55+.35*mid+.2*fine,over*.6);vec3 N=normalize(mix(gn,crag(gn,b,k,vec2(.17,.2)),.5-.28*over));   // the ceiling is smoother: water has run along it
        vec3 c=vC*(.52+1.05*rel*rel+.35*a.g);c*=1.-.25*smoothstep(.0,-.2,mid);float wet=vM.w*smoothstep(-.35,.25,mid+.25*vM.w);c*=mix(1.,.72,wet);
        // moss: cushions of little stars, where it holds; darker at its edge
        float hold=vM.z+mid*.9+(.5-rel)*.35,m=smoothstep(.42,.66,hold);
        if(m>.01){vec4 s=textureLod(uCraft,vec3(q*1.15,${MOSS}.),.6);m*=smoothstep(-.1,.5,m+s.r-.55);c=mix(c,mix(vec3(.075,.105,.03),vec3(.27,.34,.1),s.r*1.1)*(.75+.5*s.g+mid*.9)*mix(vec3(1.),vec3(1.5,1.22,.95),step(2.,vM.z)),m);N=normalize(mix(N,gn+(flat_?vec3(s.b-.5,0.,s.a-.5):vec3(s.b-.5,s.a-.5,s.b-.5))*-1.7,m));wet*=1.-m;}
        // one light: the day in the opening. A little of it comes up again from the pool, and dances
        vec3 L=normalize(vec3(clamp(vP.x,-1.5,1.5),1.65,-1.25)-vP),B=normalize(vec3(vP.x*.6,-.7,-2.1)-vP);float ao=vM.y*(.7+.35*rel);
        vec3 l=vec3(.97,1.,.97)*vM.x*ao*(max(dot(N,L),0.)*.86+.1)+vec3(.135,.15,.15)*ao*(1.+.35*N.y);
        float up=max(dot(N,B),0.)*vM.x*ao;if(up>.02)l+=vec3(.5,.72,.68)*up*(.2+.75*net(vP.xz*1.7+vP.y*.6,uTime*.8)*smoothstep(1.3,2.3,vP.y));
        l*=1.-.62*smoothstep(.5,.08,length((vP.xz-uFoot.xz)*vec2(1.,.9)))*step(vP.y,.3);c*=l;
        // wet stone mirrors the opening, in every hump of its own
        if(wet>.03){float f=1.-max(dot(N,V),0.);c+=opening(vP,reflect(-V,normalize(N+gn*.5)),.3)*wet*(.04+.36*f*f*f*f)*vM.y*(.4+rel);}
        gl_FragColor=vec4(c*uDay,1.);${END}}`})); mesh.name = 'fall cave'; mesh.frustumCulled = false; mesh.renderOrder = -2; group.add(mesh);   // drawn first: what it hides of the wood need not be painted
  mesh.onBeforeRender = (_, __, camera) => { U.uEye.value.setFromMatrixPosition(camera.matrixWorld); group.worldToLocal(U.uEye.value); };

  /* ---------- ferns, and the moss that hangs from the nest: thin leaves the light shines through ---------- */
  { const p = [], n = [], c = [], sway = [], I = [], X = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Vector3(), A = new THREE.Vector3(), c1 = new THREE.Color();
    /** One blade from `o` along `d` (its length), `w` wide, bent down at its tip; `q`: across it. */
    const blade = (o, d, q, w, sag, tone, tip, move) => { const base = p.length / 3; X.crossVectors(q, d).normalize(); if (X.y < 0) X.negate(); [[0, .35], [.3, 1], [.68, .72], [1, 0]].forEach(([u, k], i) => { for (const s of i === 3 ? [0] : [-1, 1]) { p.push(o.x + d.x * u + q.x * w * k * s, o.y + d.y * u + q.y * w * k * s - sag * u * u, o.z + d.z * u + q.z * w * k * s); n.push(X.x + q.x * s * .35, X.y + q.y * s * .35, X.z + q.z * s * .35); c1.copy(tone).lerp(tip, u); c.push(c1.r, c1.g, c1.b); sway.push(move); } }); for (const i of [0, 2]) I.push(base + i, base + i + 1, base + i + 2, base + i + 1, base + i + 3, base + i + 2); I.push(base + 4, base + 5, base + 6); };
    /** A frond: leaflets close together on both sides of its rib, longest a third of the way along. */
    const frond = (x, y, z, len, yaw, droop, tone) => { const count = Math.round(20 + len * 22), at = (u, o) => o.set(x + Math.sin(yaw) * len * u * (1 - .3 * u * u), y + len * (.34 * u - droop * u * u), z + Math.cos(yaw) * len * u * (1 - .3 * u * u)), dark = C(tone).multiplyScalar(.62), light = C(tone).lerp(C('#c6d67c'), .25); let last = at(0, new THREE.Vector3()).clone();
      for (let k = 1; k <= count; k++) { const u = k / count; at(u, Q); A.subVectors(Q, last).normalize(); W.set(Math.cos(yaw), 0, -Math.sin(yaw)); const l = len * .27 * Math.sin(Math.PI * Math.min(1, .16 + u * .86)) ** .85 * r(.9, 1.08); if (k > 1) for (const s of [-1, 1]) blade(Q.clone(), W.clone().multiplyScalar(s * l).addScaledVector(A, l * .42), A.clone(), len / count * .5, l * .2, dark, light, u * u); blade(last, Q.clone().sub(last).multiplyScalar(1.25), W.clone(), .008 * (1.2 - u), 0, C('#5f5a2c'), C('#7d8a3c'), u * u); last = Q.clone(); } };
    for (const [x, y, z, l, m] of [[-1.82, 2.2, -.62, .66, 6], [1.62, 2.4, -.6, .6, 6], [-.32, 2.82, -.62, .5, 5], [-2.32, .62, -.3, .58, 6], [2.5, .56, .3, .5, 5]]) for (let k = 0; k < m; k++) frond(x + r(-.06, .06), y + r(-.03, .03), z + r(-.05, .05), l * r(.7, 1.12), (k + .5) / m * TAU * .62 - 1.05 + (x > 0 ? -.6 : .6) + r(-.2, .2), r(.75, 1.2), k % 2 ? '#6d9440' : '#87a94e');
    // the nest's shaggy coat, dry grass round its door
    for (let k = 0; k < 1100; k++) { const u = r(-1, 1), a = r(0, TAU), q = Math.sqrt(1 - u * u); D.set(q * Math.cos(a), u, q * Math.sin(a)); const t = D.dot(OUT); if (t > .78) continue; const grass = t > .62 && k % 2, o = new THREE.Vector3(NEST[0] + D.x * .335, NEST[1] + D.y * .29, NEST[2] + D.z * .335), d = D.clone().multiplyScalar(.5).add(X.set(r(-.6, .6), r(-1.1, .1), r(-.6, .6))).normalize().multiplyScalar(grass ? r(.06, .12) : r(.025, .055)), w = new THREE.Vector3().crossVectors(d, D).normalize(); blade(o, d, w, grass ? .003 : .0045, .012, C(grass ? '#8d7a48' : '#5a6a2c'), C(grass ? '#c2ab70' : '#a3ad58'), 0); }
    const m = new THREE.Mesh(buffers(['position', p, 3], ['normal', n, 3], ['color', c, 3], ['sway', sway, 1]).setIndex(I), new THREE.ShaderMaterial({side: THREE.DoubleSide, uniforms: U,
      vertexShader: `attribute vec3 color;attribute float sway;uniform float uTime;varying vec3 vC,vN,vP;void main(){vC=color;vN=normal;vec3 p=position;p+=vec3(.6,.35,.5)*(sin(uTime*1.7+p.x*3.)+.5*sin(uTime*3.1+p.x*7.+p.y*4.))*.016*sway;vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform vec3 uDay;varying vec3 vC,vN,vP;void main(){vec3 d=vec3(clamp(vP.x,-1.5,1.5),1.65,-1.25)-vP,n=normalize(vN),l=normalize(d);float k=dot(n,l),near=1.5/(1.+dot(d,d)*.3);
        vec3 c=vC*(vec3(.1,.115,.11)+near*(max(k,0.)*.75+.2))+vC*vC*vec3(1.9,2.1,.9)*near*(.35+.45*max(-k,0.));gl_FragColor=vec4(c*uDay,1.);${END}}`})); m.name = 'fall ferns'; m.frustumCulled = false; m.renderOrder = -2; group.add(m); }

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
          float thick=clamp(smoothstep(.34,.62,body)+.45*smoothstep(1.1,2.1,abs(vP.x))-.25*smoothstep(1.1,.2,abs(vP.x)),0.,1.);   // it runs thicker where it hugs the rock, thinner where he looks out
          float down=max(0.,uPaw.y-y),wide=.1+.3*sqrt(down),side=abs(vP.x-uPaw.x),gap=uPaw.z*smoothstep(wide+.09,wide-.05,side)*smoothstep(-.03,.1,uPaw.y-y),lip=uPaw.z*smoothstep(.16,.0,abs(side-wide))*smoothstep(-.02,.06,uPaw.y-y)*exp(-down*.9);
          float al=mix(.03,.2,thick)+strand*mix(.12,.34,thick)+fine*mix(.1,.24,thick);al=al*(1.-gap*.96)+lip*.5;
          vec3 col=mix(vec3(.2,.5,.55),vec3(.78,.95,.95),clamp(strand*.45+fine*.65+lip,0.,1.));col+=vec3(1.,.97,.85)*pow(fine,3.)*.35;
          gl_FragColor=vec4(col*uDay*1.12,clamp(al,0.,.94)*mix(1.,.72,uK));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`})); m.name = 'curtain'; m.frustumCulled = false; m.renderOrder = order; group.add(m); return m; };
  sheet(WATER - .32, 0, 4); sheet(WATER, 1, 5);

  /* fine spray that drifts in from below, and drops from the ceiling into a puddle whose rings run out */
  const soft = 'float r=length(gl_PointCoord-.5);', n = 64, at = [], seed = []; for (let k = 0; k < n; k++) { at.push(r(-2.4, 2.4), r(-.5, .1), WATER + r(-.1, .35)); seed.push(R(), R(), k < 40 ? 1 : 0); }
  { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); q.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 3)); const m = new THREE.Points(q, new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {...U, uScale: {value: 800}},
      vertexShader: 'attribute vec3 aSeed;uniform float uTime,uScale;varying float vA;void main(){float u=fract(uTime*mix(.9,.13,aSeed.z)*(.7+.6*aSeed.x)+aSeed.y);vec3 p=position;p.x+=(aSeed.x-.5)*.8*u;p.y+=mix(2.6*u*(1.-u),u*1.5,aSeed.z);p.z+=u*mix(.5,1.1,aSeed.z);vA=mix(.8*(1.-u),sin(u*3.14159)*.13,aSeed.z);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=mix(.035,.9+u,aSeed.z)*uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: `uniform vec3 uDay;varying float vA;void main(){${soft}float a=smoothstep(.5,.05,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vec3(.86,.97,.96)*uDay,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})); m.name = 'spray in'; m.frustumCulled = false; m.renderOrder = 8; group.add(m); }
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 vQ;varying vec3 vP;void main(){vQ=position.xz;vP=position*vec3(' + f2(PUDDLE[2] * 1.25) + ',1.,' + f2(PUDDLE[2] * .8) + ')+vec3(' + f2(PUDDLE[0]) + ',.05,' + f2(PUDDLE[1]) + ');gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime;uniform sampler2D uNoise;uniform vec3 uDay,uEye;varying vec2 vQ;varying vec3 vP;${OPENING}vec2 ring(vec2 c,float t){float k=fract(t),r=length(vQ-c),d=r-k*.85;return (vQ-c)/max(r,.02)*cos(d*30.)*exp(-d*d*90.)*(1.-k)*(1.-k);}
      void main(){float r=length(vQ)+.09*sin(atan(vQ.y,vQ.x)*3.+1.)+.05*sin(atan(vQ.y,vQ.x)*7.)+(texture2D(uNoise,vQ*.35).r-.5)*.45;vec2 w=ring(vec2(.1,-.1),uTime*.42)+ring(vec2(-.3,.2),uTime*.31+.5)+.05*vec2(sin(vQ.y*9.+uTime),cos(vQ.x*8.-uTime*.8));
        vec3 V=normalize(uEye-vP),N=normalize(vec3(w.x*.2,1.,w.y*.2));float f=pow(1.-max(dot(N,V),0.),3.);vec3 m=reflect(-V,N);float k=(${f2(WALL)}-vP.z)/min(m.z,-.05),x=vP.x+m.x*k,y=vP.y+m.y*k;
        // the falling water stands on its head in it, and at the far edge the dark rim of the rock
        float fall=smoothstep(.42,.72,texture2D(uNoise,vec2(x*.75,y*.06+uTime*.25)).r*.6+texture2D(uNoise,vec2(x*2.1+.4,y*.1+uTime*.4)).r*.4);
        vec3 c=vec3(.025,.034,.034)+opening(vP,m,.1)*(.2+.75*f)*mix(.6,1.7,fall)*smoothstep(.05,.45,y);
        gl_FragColor=vec4(c*uDay,.93*smoothstep(.98,.84,r));${END}}`}));
  puddle.position.set(PUDDLE[0], .055, PUDDLE[1]); puddle.scale.set(PUDDLE[2] * 1.25, 1, PUDDLE[2] * .8); puddle.renderOrder = 2; group.add(puddle);
  const dropMat = new THREE.MeshBasicMaterial({color: '#d9f4f2', transparent: true, opacity: .85, fog: false}), dropGeo = new THREE.SphereGeometry(.007, 8, 7).scale(1, 2.6, 1), drops = [[.1, -.1, .42, 0], [-.3, .2, .31, .5]].map(([u, v, s, o]) => { const m = new THREE.Mesh(dropGeo, dropMat); m.userData = {s, o}; m.position.set(PUDDLE[0] + u * puddle.scale.x, 2.6, PUDDLE[1] + v * puddle.scale.z); group.add(m); return m; });

  /* the dippers: brown and round, a white bib; the old one sits on a stone, bobs and blinks, three young ones look out */
  const birdMat = new THREE.ShaderMaterial({vertexColors: true, uniforms: U, vertexShader: 'varying vec3 vC,vN,vP;void main(){vC=color;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec3 uDay;varying vec3 vC,vN,vP;void main(){vec3 n=normalize(vN),out0=vec3(${fx.toFixed(4)},.25,${fz.toFixed(4)});float k=max(0.,dot(n,normalize(out0))*.6+.4),rim=pow(1.-max(0.,dot(n,normalize(cameraPosition-vP))),3.);gl_FragColor=vec4(vC*uDay*(vec3(.34,.4,.42)+vec3(.95,1.05,1.)*k+rim*.4),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
  const t1 = new THREE.Color(), t2 = new THREE.Color(), make = (f, into) => { const c = clay(); f(c); const m = new THREE.Mesh(c.geometry(), birdMat); into.add(m); return m; };
  const mix = (a, b, k) => t1.set(a).lerp(t2.set(b), clamp(k, 0, 1)), BROWN = '#4a3226', BACK = '#3a2f2c', BIB = '#f6f1e6', BELLY = '#7a4229';
  function dipper(s) { const bird = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); bird.scale.setScalar(s); bird.add(body); body.position.y = REST; body.add(head); head.position.set(0, .17, .1);
    make(c => { const barbs = p => .88 + .24 * fbm(p.x * 34 + 4, p.y * 16 + p.z * 22);
      c.ball(.2, p => { const front = p.z * .9 + p.y * .35, white = sstep(.045, .075, front + .012 * Math.sin(p.x * 60)) * sstep(-.05, -.025, p.y + .006 * Math.sin(p.x * 70)); return mix(BACK, BELLY, sstep(-.03, .05, p.z * .7 - p.y * .3)).lerp(t2.set(BIB), white).multiplyScalar(barbs(p)); }, 0, 0, 0, .9, .94, 1.08, null, 56);
      // the wings lie close, their long feathers one over the other; the short tail is cocked
      for (const q of [-1, 1]) { const g = new THREE.SphereGeometry(.15, 36, 24).scale(.3, .62, 1.12).rotateX(.42).rotateY(-q * .12).translate(q * .158, .03, -.075); c.add(g, p => { const v = (p.y + p.z * .45) * 30; return mix('#3d302b', '#6b5143', .75 * sstep(.75, 1, v - Math.floor(v)) * sstep(.05, -.05, p.z) + .12).multiplyScalar(barbs(p)); }); }
      for (const q of [-1, 0, 1]) c.add(new THREE.SphereGeometry(.1, 14, 10).scale(.3, .09, 1).rotateX(.62).rotateY(q * .16).translate(q * .028, .085, -.235), q ? '#3a2d28' : '#45362f'); }, body);
    make(c => { c.ball(.122, p => mix(BROWN, BIB, sstep(-.012, .006, p.z * .55 - p.y - .05 + .004 * Math.sin(p.x * 90))).multiplyScalar(.9 + .2 * fbm(p.x * 40, p.y * 30 + p.z * 30)), 0, .02, 0, .97, .93, 1.04, null, 48); c.add(new THREE.ConeGeometry(.019, .115, 14).scale(1, 1, .8).rotateX(Math.PI / 2 + .06).translate(0, .012, .172), '#2b2624'); for (const q of [-1, 1]) c.ball(.0225, '#7d5a40', q * .076, .042, .079, 1, 1, 1).ball(.019, '#120c09', q * .08, .043, .085).ball(.0055, '#ffffff', q * .083 + .004, .052, .102); }, head);
    make(c => { for (const q of [-1, 1]) { c.add(new THREE.CylinderGeometry(.011, .0095, REST - .13, 8).translate(q * .055, (REST - .13) / 2, 0), '#6f5b4e'); for (const a of [-.5, 0, .5, Math.PI]) c.add(new THREE.CapsuleGeometry(.0085, a > 3 ? .025 : .05, 3, 7).rotateX(Math.PI / 2).translate(0, .008, .034).rotateY(a).translate(q * .055, 0, 0), '#6f5b4e'); } }, bird); return {bird, body, head}; }
  const REST = .225, old = dipper(1.05); old.bird.position.set(PERCH[0], perch - .006, PERCH[1]); old.bird.rotation.y = .75; group.add(old.bird);
  // the young ones sit in the door: grey down, and wide yellow bills
  const SIDE = new THREE.Vector3(OUT.z, 0, -OUT.x), door = new THREE.Vector3(...NEST).addScaledVector(OUT, .2), chicks = [-.095, .0, .095].map((q, i) => { const m = new THREE.Group(); m.position.copy(door).addScaledVector(SIDE, q).add(D.set(0, i === 1 ? .035 : -.03, 0)); m.userData.at = m.position.clone(); m.rotation.y = Math.atan2(OUT.x, OUT.z) + q * 2;
    make(c => { c.ball(.062, p => mix('#5d534c', '#b9ac9b', sstep(.01, -.03, p.y)).multiplyScalar(.85 + .35 * fbm(p.x * 60 + i, p.y * 60 + p.z * 50)), 0, 0, 0, 1, .96, 1, null, 26).ball(.07, '#6a5f57', 0, -.055, -.05, 1.05, .9, 1, null, 14); for (const s of [-1, 1]) c.ball(.0115, '#120c09', s * .037, .016, .045, 1, 1, 1, null, 10).ball(.0035, '#ffffff', s * .039, .021, .055, 1, 1, 1, null, 6); for (let k = 0; k < 7; k++) c.add(new THREE.ConeGeometry(.004, .035, 4).translate(0, .018, 0).rotateZ(-(k - 3) * .24).translate((k - 3) * .009, .052, -.01), '#8d8176'); }, m);
    const bill = (h, tone) => make(c => c.add(new THREE.ConeGeometry(.031, .06, 16).scale(1, 1, .34).rotateX(Math.PI / 2).translate(0, h, .078), p => mix('#f3cf55', tone, sstep(.06, .1, p.z))), m); const up = bill(.004, '#c98a2c'), low = bill(-.006, '#d99538'); group.add(m); return {m, up, low}; });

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
      U.uTime.value = reduced ? 1 : time; U.uDay.value.copy(DAY).lerp(EVENING, dusk); const [x, z] = own(fox.x, fox.z); U.uFoot.value.set(x, 0, z);
      // standing at the edge for a while, he holds a paw into the water
      rest = z < .2 && !fox.moving && !reduced ? rest + dt : 0; const u = rest % 11; feel = sstep(2, 2.5, u) * (1 - sstep(6, 6.5, u)); U.uPaw.value.set(x + .5, 1.02 + .05 * Math.sin(time * 5), sstep(.5, 1, feel));
      const near = Math.hypot(x - NEST[0], z - NEST[2]) < 1.5 ? 1 : 0; beg += (near - beg) * Math.min(1, dt * 3); const open = reduced ? .2 : clamp(beg * .8 + sstep(.55, .9, Math.sin(time * .5)), 0, 1);
      chicks.forEach(({m, up, low}, i) => { const q = open * (.55 + .45 * Math.sin(time * 9 + i * 2)); up.rotation.x = -.5 * q; low.rotation.x = .5 * q; m.position.copy(m.userData.at).addScaledVector(OUT, .045 * open); m.rotation.z = Math.sin(time * 3 + i) * .08 * open; });
      const w = time % 5.2, bob = reduced ? 0 : Math.max(0, Math.sin(w * 9)) * (w < 2.1 ? 1 : 0), look = Math.sin(time * .6) > .2 ? 1 : -.4; old.body.position.y = REST - .05 * bob; old.body.rotation.x = .22 * bob; old.head.rotation.y += (look * .55 - old.head.rotation.y) * Math.min(1, dt * 6);
      for (const d of drops) { const k = ((reduced ? .5 : time) * d.userData.s + d.userData.o) % 1, f = clamp((k - .82) / .18, 0, 1); d.position.y = 2.75 - 2.7 * f * f; d.visible = k > .6; }
    },
  };
}
