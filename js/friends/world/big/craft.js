/* What the friends' homes are made of: old bark, sticks, gnawed wood, dug earth, moss and hay. Six small pictures in one
   stack (T.craft), drawn once: red says how high the stuff stands (lighter is higher), green how its colour changes, blue
   and alpha which way its surface leans. One shader reads them for all of it, so a whole home is one mesh:
   - craftMaterial: outdoors, in the light and shadow of the forest (`near`: lets one see Fuchs through it, like the trees);
   - roomMaterial: in the rooms, where the light is worked out once per corner (big/burrow.js, big/lookout.js).
   The builder (`craft()`) gathers the pieces. Every corner carries `mt` [which stuff, wet 0…1, light that reaches it 0…1,
   moss 0…1] and `ax`, the way the fibres run. */
import {THREE} from '../../../scene/materials.js';
import {TAU, hash, rng, lerp, clamp, sstep, fbm} from '../noise.js';
import {closeBy, foxView, shadowReach} from '../textures.js';

export const BARK = 0, STICK = 1, WOOD = 2, EARTH = 3, MOSS = 4, HAY = 5;
const LAYERS = 6;

/* ---------- the pictures ---------- */
/** Draws T.craft, in small steps. Every picture repeats without a seam. */
export function* craftPictures(T, S = 512) {
  if (T.craft) return; const H = new Float32Array(S * S), G = new Float32Array(S * S), data = new Uint8Array(S * S * 4 * LAYERS), tables = new Map();
  const table = p => { let t = tables.get(p); if (!t) { t = new Float32Array(p * p); for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) t[i * p + j] = hash(i + p * 3.1, j + p * 7.3); tables.set(p, t); } return t; };
  /** Noise that repeats after pu and pv patches. */
  const n2 = (x, y, pu, pv, k = 0) => { const p = Math.max(pu, pv), t = table(p); x = x * pu + k; y = y * pv + k * 3; const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), m = (i, q) => ((i % q) + q) % q, x0 = m(xi, pu) * p, x1 = m(xi + 1, pu) * p, y0 = m(yi, pv), y1 = m(yi + 1, pv); return (t[x0 + y0] * (1 - u) + t[x1 + y0] * u) * (1 - v) + (t[x0 + y1] * (1 - u) + t[x1 + y1] * u) * v; };
  /** Scattered points: how far the nearest is and the one after it. */
  const near = [0, 0, 0], cells = (x, y, p, q = p) => { const t = table(Math.max(p, q)), w = Math.max(p, q), xi = Math.floor(x * p), yi = Math.floor(y * q); let a = 9, b = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = (((xi + i) % p) + p) % p, cy = (((yi + j) % q) + q) % q, h = t[cx * w + cy], h2 = t[((cx + 5) % p) * w + (cy + 3) % q], d = Math.hypot(xi + i + h - x * p, yi + j + h2 - y * q); if (d < a) { b = a; a = d; id = h; } else if (d < b) b = d; } near[0] = a; near[1] = b; near[2] = id; return near; };
  const draw = {
    // the bark of an old tree: long plates with deep furrows between them, broken across here and there
    [BARK](u, v) { const w = (n2(u, v, 6, 4) - .5) * 6.5 + (n2(u, v, 15, 10, 2) - .5) * 2.4, s1 = Math.abs(Math.sin(Math.PI * u * 13 + w)), s2 = Math.abs(Math.sin(Math.PI * u * 31 + w * 2.1 + n2(u, v, 9, 14, 5) * 5)), over = sstep(.1, 0, Math.abs(n2(u, v, 8, 15, 6) - .5) * 2) * sstep(.45, .6, n2(u, v, 7, 7, 8)), fibre = n2(u + w * .012, v, 60, 9) * .6 + n2(u + w * .012, v, 120, 20, 1) * .4, ridge = sstep(.06, .55, s1) * (.62 + .38 * sstep(.02, .45, s2)) * (1 - .55 * over); return [.05 + ridge * (.58 + .32 * fibre) + .1 * n2(u, v, 13, 13), n2(u, v, 5, 5, 3) * .7 + fibre * .3]; },
    // the bark of a branch: fine fibres, little pores across them, a flake that has come off
    [STICK](u, v) { const f = n2(u, v, 24, 3) * .5 + n2(u, v, 60, 7, 1) * .3 + n2(u, v, 110, 16, 2) * .2, flake = sstep(.68, .74, n2(u + (n2(u, v, 21, 9, 3) - .5) * .06, v, 11, 5, 5)), c = cells(u, v, 9, 22); const pore = Math.max(0, 1 - Math.hypot(c[0] * 1.6) * 3); return [.45 + .4 * f - .22 * flake + .16 * pore, flake * .7 + .3 * n2(u, v, 5, 4, 7)]; },
    // wood that has been gnawed: its grain, and the shallow scoops of teeth
    [WOOD](u, v) { const f = n2(u, v, 34, 2) * .6 + n2(u, v, 80, 4, 1) * .4, c = cells(u + (n2(u, v, 4, 4) - .5) * .05, v, 8, 13), scoop = sstep(0, .75, c[0]); return [.55 + .24 * f + .15 * scoop, c[2] * .3 + .6 * n2(u, v, 18, 2, 3)]; },
    // dug earth: crumbs and clods, small stones
    [EARTH](u, v) { const a = n2(u, v, 6, 6) * .4 + n2(u, v, 17, 17, 1) * .3 + n2(u, v, 41, 41, 2) * .2 + n2(u, v, 90, 90, 3) * .1, x = u + (n2(u, v, 23, 23, 5) - .5) * .035, y = v + (n2(u, v, 23, 23, 7) - .5) * .035, c = cells(x, y, 13), big = .16 + .3 * ((c[2] * 7) % 1), stone = c[2] > .74 && c[1] > big ? sstep(big, big * .55, c[0]) : 0, crumb = cells(u + .3, v + .1, 38)[0]; return [clamp(.24 + a * .62 - crumb * .18 + stone * .26, 0, 1), clamp(stone * .85 + .25 * n2(u, v, 4, 4, 9), 0, 1)]; },
    // moss: cushions of little stars
    [MOSS](u, v) { const c = cells(u, v, 12), big = 1 - c[0] * .8, d = cells(u + .07, v + .02, 52), tip = 1 - d[0]; return [clamp(big * .55 + tip * .5 * (.6 + .4 * d[2]) - .05, 0, 1), c[2] * .5 + n2(u, v, 5, 5, 2) * .5]; },
  };
  for (let L = 0; L < LAYERS; L++) {
    if (draw[L]) for (let j = 0; j < S; j++) { for (let i = 0; i < S; i++) { const o = draw[L](i / S, j / S); H[j * S + i] = o[0]; G[j * S + i] = o[1]; } if (j % 6 === 5) yield; }
    else { // hay: stalk over stalk, each with a light upper side
      const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', {willReadFrequently: true}), R = rng(77); g.fillStyle = '#1c0000'; g.fillRect(0, 0, S, S); g.lineCap = 'round';
      for (let k = 0; k < 1500; k++) { const up = k / 1500, x = R() * S, y = R() * S, a = (R() - .5) * 1.5 + (R() < .22 ? 1.4 : 0), l = 60 + R() * 130, dx = Math.cos(a) * l, dy = Math.sin(a) * l, bend = (R() - .5) * 26, tone = 60 + 150 * up + R() * 40, hue = Math.floor(R() * 255), w = 4 + R() * 4; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x + ox < -200 || x + ox > S + 200 || y + oy < -200 || y + oy > S + 200) continue; for (const [ww, t] of [[w + 2.5, .35], [w, .8], [w * .4, 1]]) { g.strokeStyle = `rgb(${tone * t | 0},${hue},0)`; g.lineWidth = ww; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + dx / 2 - Math.sin(a) * bend, y + oy + dy / 2 + Math.cos(a) * bend, x + ox + dx, y + oy + dy); g.stroke(); } } if (k % 60 === 59) yield; }
      const d = g.getImageData(0, 0, S, S).data; for (let k = 0; k < S * S; k++) { H[k] = d[k * 4] / 255; G[k] = d[k * 4 + 1] / 255; } yield; }
    const base = L * S * S * 4, code = d => clamp(127.5 + 300 * d, 0, 255);
    for (let j = 0; j < S; j++) { const up = ((j + 1) % S) * S, dn = ((j + S - 1) % S) * S; for (let i = 0; i < S; i++) { const o = base + (j * S + i) * 4, r = (i + 1) % S, l = (i + S - 1) % S; data[o] = H[j * S + i] * 255; data[o + 1] = clamp(G[j * S + i], 0, 1) * 255; data[o + 2] = code(H[j * S + r] - H[j * S + l]); data[o + 3] = code(H[up + i] - H[dn + i]); } if (j % 64 === 63) yield; }
  }
  const t = new THREE.DataArrayTexture(data, S, S, LAYERS); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; T.craft = t;
}

/* ---------- the shader ---------- */
/** craft(): what the stuff looks like at this spot: its colour; `cN` is the way it faces with all its furrows, `cH` how high it stands. */
const CRAFT = `uniform highp sampler2DArray uCraft;varying vec4 vMt;varying vec3 vAx,vCw,vCn;varying vec2 vCu;varying vec3 vCc;vec3 cN;float cH,cWet;
  vec3 craft(float dist){
    vec3 gn=normalize(vCn),V=normalize(cameraPosition-vCw);if(dot(gn,V)<0.)gn=-gn;float L=floor(vMt.x+.5),slant=1./max(.3,dot(gn,V));bool laid=L>2.5&&L<4.5;vec2 q,s;vec3 t,b;
    vec4 wide=textureLod(uCraft,vec3(vCw.xz*.21+vCw.y*vec2(.13,.17),4.),2.);float mid=wide.g-.5;
    if(laid){vec3 a=abs(gn)+vec3(.12,0.,-.12)*mid*2.;if(a.y>max(a.x,a.z)){q=vCw.xz;t=vec3(1.,0.,0.);b=vec3(0.,0.,1.);}else if(a.x>a.z){q=vCw.zy;t=vec3(0.,0.,1.);b=vec3(0.,1.,0.);}else{q=vCw.xy;t=vec3(1.,0.,0.);b=vec3(0.,1.,0.);}}
    else{q=vCu;b=normalize(vAx-gn*dot(vAx,gn)+vec3(1e-4));t=normalize(cross(b,gn));}
    float k=L<.5?.62:L<1.5?1.5:L<2.5?1.9:L<3.5?.62:L<4.5?1.3:1.15,lod=max(0.,log2(max(1e-3,dist*k*slant*PIX)));
    vec4 r=textureLod(uCraft,vec3(q*k,L),lod);vec2 g=(r.ba-.5)*(L<.5?5.:L<1.5?2.6:L<2.5?2.4:3.8);
    cH=r.r;cWet=vMt.y*(.75+.5*wide.r);vec3 c=vCc*mix(vec3(.34,.33,.36),vec3(1.22,1.18,1.1),r.r)*(.86+.5*mid+.0);
    if(L<.5)c=mix(c,c*vec3(.86,.95,1.02),r.g);else if(L<1.5)c=mix(c,vec3(.5,.36,.24)*(.4+r.r),r.g*.45);else if(L<2.5)c*=mix(vec3(1.05,1.02,.96),vec3(.9,.8,.68),r.g);
    else if(L<3.5)c=mix(c,mix(c,vec3(.2,.18,.155),.6)*(.45+r.r),smoothstep(.45,.8,r.g)*.75);else if(L<4.5)c*=mix(vec3(.8,.95,.8),vec3(1.2,1.08,.8),r.g);else c*=mix(vec3(.82,.76,.66),vec3(1.18,1.14,1.),r.g);
    // moss settles where rain stays: on top, in the furrows
    float hold=vMt.w*1.5+gn.y*.45+mid*1.1-.95+(.5-r.r)*.25;if(vMt.w>.01&&hold>-.12){float m=smoothstep(-.12,.3,hold);vec2 mq=gn.y>.5?vCw.xz:abs(gn.x)>abs(gn.z)?vCw.zy:vCw.xy;vec4 mo=textureLod(uCraft,vec3(mq*1.7,4.),max(0.,lod+.4));
      c=mix(c,mix(vec3(.06,.1,.025),vec3(.27,.36,.1),mo.r)*(.8+.6*mo.g),m);g=mix(g,(mo.ba-.5)*3.2,m);cWet*=1.-m;}
    c*=mix(vec3(1.),vec3(.5,.47,.46),clamp(cWet,0.,1.));
    cN=normalize(gn-t*g.x-b*g.y);return c;}`;
const CRAFT_VERT = 'attribute vec4 mt;attribute vec3 ax;varying vec4 vMt;varying vec3 vAx,vCw,vCn;varying vec2 vCu;varying vec3 vCc;';
const CRAFT_SET = 'vMt=mt;vAx=ax;vCw=position;vCn=normal;vCu=uv;vCc=color;';
const NEAR = [`uniform vec3 ffFox;uniform float ffClose;float ffNoise(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}`,
  `vec3 ffP=-vViewPosition;vec2 ffD=ffP.xy*(ffFox.z/min(ffP.z,-.2))-ffFox.xy;ffD.y*=ffD.y>0.?.45:1.;float ffLine=(1.-smoothstep(.95,2.5,length(ffD)))*smoothstep(ffFox.z+.6,ffFox.z+2.4,ffP.z)*.92;float nearFade=max(ffLine,clamp((ffClose-vViewPosition.z)/2.4,0.,1.));if(nearFade>0.&&ffNoise(gl_FragCoord.xy)<nearFade)discard;`];

/** Outdoors: the forest's sun, sky, shadows and haze fall on it. */
export function craftMaterial(look, near = false) {
  const key = near ? 'craftNear' : 'craft'; if (look.M[key]) return look.M[key];
  const m = new THREE.MeshLambertMaterial({vertexColors: false}); m.name = key;
  m.onBeforeCompile = sh => {
    sh.uniforms.uCraft = {value: look.T.craft}; sh.uniforms.ffShadowReach = shadowReach; if (near) { sh.uniforms.ffFox = foxView; sh.uniforms.ffClose = closeBy; }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 color;' + CRAFT_VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + CRAFT_SET);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#define PIX .9\n' + CRAFT + (near ? NEAR[0] : '')).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (near ? NEAR[1] : ''))
      .replace('#include <color_fragment>', 'float cAo=vMt.z;diffuseColor.rgb=craft(length(vViewPosition))*mix(.2,1.,cAo)*(1.12+.62*cH);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(cN,0.)).xyz);')
      .replace('#include <opaque_fragment>', `
        #if NUM_DIR_LIGHTS > 0
        if(cWet>.05){vec3 h=normalize(directionalLights[0].direction+normalize(vViewPosition));outgoingLight+=directionalLights[0].color*pow(max(dot(normal,h),0.),36.)*cWet*cAo*.12;}
        #endif
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'wb-' + key; look.M[key] = m; return m;
}

/** In a room: `gl` is the light that falls there (lamp and daylight), `ld` where most of it comes from, `uFlame` how the lamp flickers. */
export function roomMaterial(T, {pix = '1.5', tone = [1, 1, 1]} = {}) {
  return new THREE.ShaderMaterial({side: THREE.DoubleSide, uniforms: {uCraft: {value: T.craft}, uFlame: {value: 1}, uTone: {value: new THREE.Color(...tone)}},
    vertexShader: 'attribute vec3 color;attribute vec3 gl,day;attribute vec4 ld;varying vec3 vL,vD;varying vec4 vLd;varying float vZ;' + CRAFT_VERT + 'void main(){' + CRAFT_SET + 'vL=gl;vD=day;vLd=ld;vec4 p=modelMatrix*vec4(position,1.);vCw=p.xyz;vec4 mv=viewMatrix*p;vZ=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader: `#define PIX ${pix}\nuniform float uFlame;uniform vec3 uTone;varying vec3 vL,vD;varying vec4 vLd;varying float vZ;${CRAFT}
      void main(){vec3 c=craft(vZ),gn=normalize(vCn),V=normalize(cameraPosition-vCw),l=normalize(vLd.xyz+vec3(0.,1e-4,0.));if(dot(gn,V)<0.)gn=-gn;
        float k=(.34+max(dot(cN,l),0.))/(.34+max(dot(gn,l),0.)),ao=mix(.2,1.,vMt.z)*(.62+.5*cH);
        vec3 light=vL*uFlame+vD*uTone;vec3 o=c*(light*k*ao+vec3(.03,.026,.024)*ao);float gloss=cWet+(vMt.x>1.5&&vMt.x<2.5?.18:0.);if(gloss>.01)o+=light*pow(max(dot(cN,normalize(l+V)),0.),30.)*gloss*.5*ao;
        o*=vLd.w;gl_FragColor=vec4(o,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
}

/* ---------- the builder ---------- */
const Z = new THREE.Vector3(0, 0, 1);
/** Gathers pieces of all kinds. `shade(p, n)`: how much light reaches a corner (0…1), beside what a piece says itself. */
export function craft(shade = null) {
  const pos = [], nor = [], col = [], uv = [], mt = [], ax = [], idx = [], tone = new THREE.Color(), P = new THREE.Vector3(), N = new THREE.Vector3();
  const put = (x, y, z, nx, ny, nz, c, u, v, layer, wet, ao, moss, a) => { pos.push(x, y, z); nor.push(nx, ny, nz); col.push(c.r, c.g, c.b); uv.push(u, v); if (shade) ao *= shade(P.set(x, y, z), N.set(nx, ny, nz)); mt.push(layer, wet, ao, moss); ax.push(a.x, a.y, a.z); return pos.length / 3 - 1; };
  const val = (f, ...a) => typeof f === 'function' ? f(...a) : f;
  const self = {
    get count() { return pos.length / 3; }, get triangles() { return idx.length / 3; },
    /** A piece of any shape, in its place. colour, wet, ao, moss: a value or a function of the corner (x, y, z, how far it faces up). */
    skin(g, layer, colour, {wet = 0, ao = 1, moss = 0, axis = null, uvScale = null} = {}) {
      const p = g.attributes.position, n = g.attributes.normal, q = g.attributes.uv, base = pos.length / 3; if (typeof colour === 'string') colour = new THREE.Color(colour);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = n.getY(i), c = typeof colour === 'function' ? colour(x, y, z, ny) : colour; put(x, y, z, n.getX(i), ny, n.getZ(i), c, q ? q.getX(i) * (uvScale?.[0] ?? 1) : 0, q ? q.getY(i) * (uvScale?.[1] ?? 1) : 0, layer, val(wet, x, y, z, ny), val(ao, x, y, z, ny), val(moss, x, y, z, ny), axis || Z); }
      if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); return self;
    },
    /** A branch, root or log along points; r0, r1: its thickness at both ends. ends: how each end looks: 'gnawed' (two or three bites, to a point), 'cut' (flat, with rings), 'soft' (runs out), null (hidden). */
    limb(points, r0, r1, layer, colour, {sides = 6, seg = 0, ends = [null, null], wet = 0, ao = 1, moss = 0, rough = .12, seed = 0, pale = null, flat = 1} = {}) {
      const V = points.map(p => p.isVector3 ? p : new THREE.Vector3(...p)); if (typeof colour === 'string') colour = new THREE.Color(colour);
      const curve = V.length === 2 ? new THREE.LineCurve3(V[0], V[1]) : new THREE.CatmullRomCurve3(V), n = seg || Math.max(1, (V.length - 1) * 2), len = curve.getLength(), base = pos.length / 3, T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), O = new THREE.Vector3(), u0 = hash(seed + V[0].x * 3.3, V[0].z * 5.1) * 5;
      A.set(Math.abs(curve.getTangentAt(0, T).y) > .8 ? 1 : 0, Math.abs(T.y) > .8 ? 0 : 1, 0);
      for (let i = 0; i <= n; i++) { const t = i / n; curve.getPointAt(t, O); curve.getTangentAt(t, T); B.crossVectors(T, A).normalize(); A.crossVectors(B, T).normalize(); const R = lerp(r0, r1, t);
        for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, ca = Math.cos(a), sa = Math.sin(a), k = R * (1 + (rough ? (hash(j % sides + seed * 7, i + seed * 3) - .5) * 2 * rough : 0)), nx = B.x * ca + A.x * sa, ny = B.y * ca + A.y * sa, nz = B.z * ca + A.z * sa; const x = O.x + nx * k, y = O.y + (ny * k) * flat, z = O.z + nz * k; put(x, y, z, nx, ny, nz, typeof colour === 'function' ? colour(x, y, z, ny) : colour, u0 + a * (r0 + r1) / 2, u0 + t * len, layer, val(wet, x, y, z, ny), val(ao, x, y, z, ny), val(moss, x, y, z, ny), T); } }
      const w = sides + 1; for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = base + i * w + j, b = a + w; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      for (const s of [0, 1]) { const kind = ends[s]; if (!kind) continue; const R = s ? r1 : r0, dir = s ? 1 : -1; curve.getPointAt(s, O); curve.getTangentAt(s, T).multiplyScalar(dir); A.set(Math.abs(T.y) > .8 ? 1 : 0, Math.abs(T.y) > .8 ? 0 : 1, 0); B.crossVectors(T, A).normalize(); A.crossVectors(B, T).normalize();
        const c = pale || tone.setRGB(.74, .58, .38).clone(), h = kind === 'gnawed' ? R * 1.9 : kind === 'cut' ? R * .04 : R * .8, layer2 = kind === 'soft' ? layer : WOOD, c2 = kind === 'soft' ? (typeof colour === 'function' ? colour(O.x, O.y, O.z, 0) : colour) : c, wetness = val(wet, O.x, O.y, O.z, 0), dark = val(ao, O.x, O.y, O.z, 0);
        const lean = kind === 'gnawed' ? .45 : 0, tip = [O.x + T.x * h + B.x * R * lean, O.y + T.y * h + B.y * R * lean, O.z + T.z * h + B.z * R * lean];
        for (let j = 0; j < sides; j++) { const p = [j, j + 1].map(q => { const a = q / sides * TAU, ca = Math.cos(a), sa = Math.sin(a), k = R * (kind === 'gnawed' ? 1.02 : 1); return [O.x + (B.x * ca + A.x * sa) * k, O.y + (B.y * ca + A.y * sa) * k * flat, O.z + (B.z * ca + A.z * sa) * k, B.x * ca + A.x * sa, B.y * ca + A.y * sa, B.z * ca + A.z * sa]; }), slope = kind === 'cut' ? 0 : .8;
          const v = [...p, null].map(q => q ? put(q[0], q[1], q[2], q[3] * slope + T.x * .6, q[4] * slope + T.y * .6, q[5] * slope + T.z * .6, c2, q[3] * R + 3, q[4] * R + 1, layer2, wetness, dark, 0, T) : put(...tip, T.x, T.y, T.z, c2, 3, 1 + h, layer2, wetness, dark, 0, T)); idx.push(v[1], v[0], v[2]); } }
      return self;
    },
    geometry() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', pos, 3); f('normal', nor, 3); f('color', col, 3); f('uv', uv, 2); f('mt', mt, 4); f('ax', ax, 3); g.setIndex(idx); g.computeBoundingSphere(); return g; },
    mesh(look, name, {near = false, cast = true} = {}) { const m = new THREE.Mesh(self.geometry(), craftMaterial(look, near)); m.name = name; m.castShadow = cast && look.M.shadows; m.receiveShadow = look.M.shadows; return m; },
  };
  return self;
}
/** Makes a round thing lumpy: pushes the corners of `g` out and in by up to `k` of its own size. */
export function lumpy(g, k, f = 2, seed = 0) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + (fbm(x * f + seed, z * f + y * f * .7 + seed) - .5) * 2 * k; p.setXYZ(i, x * q, y * q, z * q); } g.computeVertexNormals(); return g; }
/** Works out the light of a room once per corner of `g`. light(p, n, o) fills o.gl (lamp), o.day (daylight) and o.ld (which way most of it comes from, and 0…1 darkening). */
export function bake(g, light) {
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, gl = new Float32Array(N * 3), day = new Float32Array(N * 3), ld = new Float32Array(N * 4), P = new THREE.Vector3(), Q = new THREE.Vector3(), o = {gl: [0, 0, 0], day: [0, 0, 0], ld: [0, 1, 0, 1]};
  for (let i = 0; i < N; i++) { P.fromBufferAttribute(p, i); Q.fromBufferAttribute(n, i).normalize(); light(P, Q, o); gl.set(o.gl, i * 3); day.set(o.day, i * 3); ld.set(o.ld, i * 4); }
  g.setAttribute('gl', new THREE.BufferAttribute(gl, 3)); g.setAttribute('day', new THREE.BufferAttribute(day, 3)); g.setAttribute('ld', new THREE.BufferAttribute(ld, 4)); return g;
}
