/* The pool of the Fisch: plus and minus up to twenty, with trout. At the edge of the Fisch's lake under the waterfall lies a ring of stones
   in shallow water, with ten pale hollows at the back, a row of stones, and ten more in front. Four floating logs close the
   way in. When she taps them they swing open: for plus the trout wait in the lake and swim in, first until the ten are full;
   for minus they swim out and away. Text, cards and tree slices are those of the Waage (scene.js); the camera looks down.
   stage.js plays it, js/screens/board.js holds text and answers. */
import {THREE} from '../../scene/materials.js';
import {createPlate, createParts, createBark, createCount} from './scene.js';
import {createShoal} from './trout.js';
import {BOOM, FPS} from './boom.js';
const FG = 7, FOV = 30, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, io = u => u * u * (3 - 2 * u), sm = (a, b, v) => io(clamp((v - a) / (b - a)));
const PLACE = {x: 59.7, z: -47.6, a: -.65, level: 1.5}, LOOK = [{strength: 16, least: 1, most: 9}, {strength: 34, least: 2, most: 16, twice: true}], WATER = -.04, REST = -.20;

/* ---------- where things are, in metres round the middle of the pool; +z runs towards her ---------- */
export const CELL = .43, ROWS = [-1.17, -.76, .06, .47], BROOK = [1.55, 1.95], MOUTH = .43, GATE = 1.0;
/** Place `i` of the twenty: 0 to 9 are the ten at the back. */
export const place = i => ({x: (i % 5 - 2) * CELL, z: ROWS[Math.floor(i / 5)]});
const waiting = i => ({x: (i % 5 - 2) * CELL - .12, z: BROOK[Math.floor(i / 5)]});
// the numbers of the noise are kept, because the ground asks for the same ones again and again
const noise = (() => { const make = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, R = 300, kept = new Float64Array(4 * R * R).fill(-1);
  const h = (x, y) => { if (x < -R || x >= R || y < -R || y >= R) return make(x, y); const i = (x + R) * 2 * R + y + R; return kept[i] < 0 ? kept[i] = make(x, y) : kept[i]; };
  return (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = io(x - a), v = io(y - b); return lerp(lerp(h(a, b), h(a + 1, b), u), lerp(h(a, b + 1), h(a + 1, b + 1), u), v); }; })();
/** How far inside the ring of stones (+) or outside (-). */
const ringAt = (x, z) => { const qx = Math.abs(x) - .86, qz = Math.abs(z + .32) - .78; return .50 - Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - Math.min(Math.max(qx, qz), 0); };
/** How far from the shore, which lies towards her: + in the lake, - on the meadow. */
const bank = (x, z) => 2.27 + .05 * Math.sin(x * .9 + .6) + .02 * Math.sin(x * 2.3) + .035 * x * x * .4 - z + .10 * (noise(x * 2.1 + 7, z * 2.1) - .5) + .04 * (noise(x * 6, z * 6 + 3) - .5);
/** The lake gets deep behind the ring and at its sides. */
const away = (x, z) => { const w = noise(x * .9 + 4, z * .9) - .5, qx = Math.max(0, Math.abs(x) - 1.5 + w * .7), qz = Math.max(0, -1.45 - z + w * .6), front = Math.max(0, z - .5); return sm(.35, 1.75, Math.hypot(qx * (1 - .5 * sm(0, 1.6, front)), qz * 1.05)); };
function height(x, z) {
  const d = bank(x, z), ring = ringAt(x, z); let y = d < 0 ? .10 * sm(0, -.35, d) + .05 * (noise(x * 1.3, z * 1.3) - .5) * sm(0, -.5, d) : -.27 * sm(-.02, .24, d);
  if (d > 0) {
    y -= .16 * away(x, z); const open = Math.abs(x) < MOUTH + .06 && z > .5 ? sm(MOUTH - .06, MOUTH + .06, Math.abs(x)) : 1; y += .15 * Math.exp(-(((ring + .03) / .13) ** 2)) * open;
    if (ring > 0) y += .10 * Math.exp(-(((z + .33) / .10) ** 2)) * sm(.16, .4, Math.abs(x));
    for (let i = 0; i < 20; i++) { const p = place(i), q = Math.hypot((x - p.x) / .17, (z - p.z) / .13); if (q < 1) y -= .02 * (1 - q * q); }
  }
  return y;
}

/** One point for every place, so that the light runs smoothly over the stone. */
function mergeVertices(g) { const p = g.attributes.position, c = g.attributes.color, seen = new Map(), P = [], C = [], I = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 5e4)).join(); if (!seen.has(k)) { seen.set(k, P.length / 3); P.push(p.getX(i), p.getY(i), p.getZ(i)); C.push(c.getX(i), c.getY(i), c.getZ(i)); } I.push(seen.get(k)); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setIndex(I); o.computeVertexNormals(); return o; }

/* ---------- the ground, painted once: meadow, wet edge, sand, pebbles, the pale hollows ---------- */
const AREA = {x: -6, z: -4, w: 12, d: 8.2};
function createGround(P) {
  const NX = 260, NZ = 170, g = new THREE.PlaneGeometry(AREA.w, AREA.d, NX, NZ).rotateX(-Math.PI / 2).translate(AREA.x + AREA.w / 2, 0, AREA.z + AREA.d / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const S = 170, W = Math.round(AREA.w * S), H = Math.round(AREA.d * S), map = P.paint(W, H, (c) => {
    const im = c.createImageData(W, H), D = im.data, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), grass = hex('#7d8f3a'), light = hex('#a5ad4f'), moss = hex('#5f7a2c'), soil = hex('#7a6236'), wet = hex('#9c8450'), sand = hex('#cfae6c'), deep = hex('#b39a5e'), pale = hex('#f2dca6'), dusk = hex('#3d5a4c'), out = [0, 0, 0], put = (a, k) => { for (let i = 0; i < 3; i++) out[i] += (a[i] - out[i]) * k; }, holes = Array.from({length: 20}, (_, i) => place(i));
    const coarse = 4, cw = Math.ceil(W / coarse) + 2, far = new Float32Array(cw * (Math.ceil(H / coarse) + 2)); for (let j = 0; j * coarse <= H + coarse; j++) for (let i = 0; i < cw; i++) far[j * cw + i] = bank(AREA.x + i * coarse / S, AREA.z + j * coarse / S);
    for (let j = 0; j < H; j++) { const z = AREA.z + j / S, v = j / coarse, b = Math.floor(v), fv = v - b; for (let i = 0; i < W; i++) { const x = AREA.x + i / S, u = i / coarse, a = Math.floor(u), fu = u - a, q = b * cw + a, d = lerp(lerp(far[q], far[q + 1], fu), lerp(far[q + cw], far[q + cw + 1], fu), fv), n1 = noise(x * 2.3, z * 2.3), n2 = noise(x * 11 + 5, z * 11), n3 = noise(x * 48, z * 30);
        if (d < .03) { out[0] = grass[0]; out[1] = grass[1]; out[2] = grass[2]; put(light, sm(.35, .9, n1) * .45); put(moss, sm(.4, .95, 1 - n1) * .35); put(moss, n2 * .25); for (let c = 0; c < 3; c++) out[c] *= .95 + .10 * n3; put(soil, .8 * sm(-.07, -.02, d + (n2 - .5) * .07)); put(wet, sm(-.035, .01, d + (n2 - .5) * .02)); }
        else { out[0] = wet[0]; out[1] = wet[1]; out[2] = wet[2]; put(sand, sm(.02, .12, d)); put(deep, clamp(.32 + (n1 - .5) * .35)); { const g = ringAt(x, z); put(wet, .45 * Math.exp(-(((g + .03) / .12) ** 2)) * (Math.abs(x) < MOUTH && z > .5 ? 0 : 1)); } put(dusk, .75 * away(x, z)); for (let c = 0; c < 3; c++) out[c] *= .95 + .08 * n3 + .04 * n2; if (z < .8) for (const h of holes) { const r = Math.hypot((x - h.x) / .185, (z - h.z) / .135) + (n2 - .5) * .12; if (r < 1.25) { put(deep, (sm(1.25, 1, r) - sm(1, .8, r)) * .55); put(pale, sm(1, .72, r) * .85); } } }
        const k = (j * W + i) * 4; D[k] = out[0]; D[k + 1] = out[1]; D[k + 2] = out[2]; const e = noise(x * 1.7 + 2, 9) * .5; D[k + 3] = 255 * sm(-3.7 + e, -2.7 + e, z); } }
    c.putImageData(im, 0, 0);
    // small pebbles, never in a hollow
    let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let n = 0; n < 1100; n++) { const x = AREA.x + r() * AREA.w, z = -1.6 + r() * 4, d = bank(x, z); if (d < -.02 || d > .5 && r() < .55 || holes.some(h => Math.hypot((x - h.x) / .24, (z - h.z) / .18) < 1) || ringAt(x, z) > 0 && r() < .8 || away(x, z) > .3) continue; const a = 2 + r() * 5, X = (x - AREA.x) * S, Y = (z - AREA.z) * S; c.globalAlpha = .75; c.fillStyle = 'rgba(80,62,30,.35)'; c.beginPath(); c.ellipse(X + 1, Y + 2, a, a * .7, 0, 0, 7); c.fill(); c.fillStyle = ['#b3a07a', '#a08f70', '#cdbd97', '#8f8467'][n % 4]; c.beginPath(); c.ellipse(X, Y, a, a * .7, r() * 3, 0, 7); c.fill(); } c.globalAlpha = 1;
  }); const m = new THREE.Mesh(g, P.std({map, roughness: 1, transparent: true})); m.name = 'the ground of the pool'; m.receiveShadow = true; m.renderOrder = -2; return m;
}
function createStones() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .92, envMapIntensity: 0, fog: false}), all = [], add = (x, z, r, flat, seed, y = 0) => { const q = new THREE.IcosahedronGeometry(1, 3), p = q.attributes.position, c = new Float32Array(p.count * 3), v = new THREE.Vector3(), a = new THREE.Color(), grey = new THREE.Color('#a69c86').lerp(new THREE.Color('#8b8573'), noise(seed, 3)), moss = new THREE.Color('#7f8f3e'); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .34 * (noise(v.x * 1.3 + seed, v.z * 1.3 + v.y) - .5) + .10 * (noise(v.x * 4 + seed, v.z * 4 + v.y * 3) - .5); v.multiplyScalar(k); const t = noise(v.x * 5 + seed * 3, v.z * 5 + v.y * 2); a.copy(grey).multiplyScalar(.82 + .32 * t).lerp(moss, seed % 3 < 1.4 ? sm(.35, .85, v.y + (t - .5) * .8) * .75 : 0); if (v.y * r * flat + y + .3 * r * flat < WATER + .012) a.multiplyScalar(.72); c.set([a.r, a.g, a.b], i * 3); p.setXYZ(i, v.x * r, v.y * r * flat, v.z * r * .86); } q.setAttribute('color', new THREE.BufferAttribute(c, 3)); const w = mergeVertices(q); const o = new THREE.Mesh(w, m); o.position.set(x, y + .3 * r * flat, z); o.rotation.y = seed * 1.7; o.castShadow = o.receiveShadow = true; g.add(o); all.push({x, z, r}); };
  // the row between the ten and the rest, with a way in the middle
  for (const [x, r] of [[-1.10, .115], [-.88, .10], [-.67, .115], [-.46, .095], [.46, .10], [.68, .115], [.89, .095], [1.10, .12]]) add(x, -.33 + .02 * Math.sin(x * 9), r, .62, x * 5 + 9, -.115);
  // the ring itself: along its edge, a way left open for the logs
  { const edge = []; for (let a = 0; a < 720; a++) { const t = a / 720 * TAU, c = Math.cos(t), q = Math.sin(t); let k = .5; while (ringAt(c * k, q * k - .32) > -.03 && k < 3) k += .01; edge.push([c * k, q * k - .32]); } let since = 9, n = 0, last = null; for (const [x, z] of edge) { if (last) since += Math.hypot(x - last[0], z - last[1]); last = [x, z]; const r = .105 + .045 * noise(n * 3.7, 2); if (since < r * 1.75 || z > .5 && Math.abs(x) < .64) continue; add(x, z, r, .74, n * 2.3 + 11, -.10); since = 0; n++; } for (const m of [-1, 1]) add(m * .66, .97, .12, .74, 30 + m, -.10); }
  // a few in the lake and on the shore
  for (const [x, z, r] of [[-2.75, 1.55, .15], [-2.5, 1.72, .09], [2.9, 1.75, .17], [2.35, 2.42, .11], [-2.1, 2.5, .13], [-3.2, 2.3, .16]]) add(x, z, r, .72, x * 3 + z + 20, height(x, z) - .02); g.userData.all = all; return g;
}
/** Grass on the banks: tufts of a few bent blades, none on the way of the fish. */
function createGrass() {
  const P = [], N = [], C = [], I = [], blade = (a, l, w, lean) => { const s = P.length / 3, cx = Math.cos(a), cz = Math.sin(a); for (let k = 0; k <= 3; k++) { const t = k / 3, r = lean * t * t, y = l * t * (1 - .25 * t * lean / l), e = w * (1 - t * .9); for (const m of [-1, 1]) { P.push(cx * r - cz * e * m, y, cz * r + cx * e * m); N.push(0, 1, 0); const v = .72 + .4 * t; C.push(v, v, v * .85); } if (k < 3) { const q = s + k * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }; let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) blade(r() * TAU, .10 + r() * .09, .011 + r() * .006, .03 + r() * .07);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const at = []; for (let i = 0; i < 9000 && at.length < 420; i++) { const x = -5 + r() * 10, z = -2.5 + r() * 6, d = bank(x, z); if (d > -.05 || r() > sm(-.9, -.08, d) * .8 + .2 || false) continue; at.push([x, z, d]); }
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .9, envMapIntensity: 0, fog: false, side: THREE.DoubleSide, emissive: '#6f7d2c', emissiveIntensity: .35}), at.length), o = new THREE.Object3D(), c = new THREE.Color(); at.forEach(([x, z, d], i) => { o.position.set(x, height(x, z) - .01, z); o.rotation.y = r() * TAU; o.scale.setScalar((.6 + r() * .5) * (d > -.15 ? 1.1 : .8)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set('#8d9c40').lerp(new THREE.Color(r() < .5 ? '#b3b455' : '#66802f'), r() * .8)); }); m.frustumCulled = false; m.name = 'grass of the pool'; return m;
}
/** The water: clear, a breath of green where it is deep, slow light on the bed, thin rings. */
function createWater(waves) {
  const NX = 200, NZ = 114, g = new THREE.PlaneGeometry(12, 6.8, NX, NZ).rotateX(-Math.PI / 2).translate(0, WATER, -.6), p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); a[i * 3] = WATER - height(x, z) + .95 * away(x, z); a[i * 3 + 1] = Math.max(sm(.95, 1.35, z), away(x, z) * .6) * (ringAt(x, z) > 0 ? .1 : 1); a[i * 3 + 2] = sm(-3.8, -2.8, z); } g.setAttribute('bed', new THREE.BufferAttribute(a, 3));
  const rings = Array.from({length: 8}, () => new THREE.Vector4(0, 0, 9, 0)), u = {t: {value: 0}, waves: {value: waves}, rings: {value: rings}};
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({name: 'pool water', transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: u,
    vertexShader: 'attribute vec3 bed;varying vec3 vB;varying vec2 vP;void main(){vB=bed;vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t;uniform sampler2D waves;uniform vec4 rings[8];varying vec3 vB;varying vec2 vP;
    void main(){vec2 p=vP;float flow=vB.y,d=vB.x;
      vec4 a=texture2D(waves,p*vec2(.30,.42)+vec2(-t*.055*flow,0.)+t*vec2(.006,.004)),b=texture2D(waves,p.yx*vec2(.62,.41)+vec2(0.,-t*.12*flow)-t*vec2(.005,.007)+.3);
      float net=min(texture2D(waves,p*.33+a.rg*.10+t*vec2(.008,.006)).a,texture2D(waves,p*.27-b.rg*.10+vec2(.4-t*.007,t*.008)).a);
      float ring=0.;for(int i=0;i<8;i++){vec4 g=rings[i];float l=length(p-g.xy),o=l-g.z*.55;ring+=sin(o*46.)*exp(-o*o*160.)*g.w;}
      float deep=smoothstep(.02,.22,d),thick=.03+.13*deep,shine=smoothstep(.62,.86,a.b*.6+b.b*.4)*(.03+.02*flow)+max(ring,0.)*.20;
      float far=smoothstep(.26,.95,d);vec3 c=mix(mix(vec3(.26,.44,.34),vec3(.05,.34,.36),deep),vec3(.03,.17,.19),far);thick=mix(thick,.90,far);float edge=smoothstep(.0,.016,d)*(1.-smoothstep(.016,.05,d));
      vec3 K=c*thick+vec3(1.,.93,.70)*net*.04*smoothstep(.03,.14,d)*(1.-far)+vec3(.95,1.,.92)*(shine+edge*.10);float A=clamp(thick+shine+edge*.16+max(-ring,0.)*.12,0.,1.),in_=smoothstep(-.004,.008,d)*vB.z;
      gl_FragColor=vec4(K,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*in_,A*in_);}`}));
  m.renderOrder = 3; m.name = 'the water of the pool'; let next = 0; const v = rings.map(() => 0);
  return {mesh: m, ring(x, z, w = 1) { rings[next].set(x, z, .02, w); v[next] = w; next = (next + 1) % 8; }, step(dt, t) { u.t.value = t; rings.forEach((r, i) => { if (v[i] > 0) { r.z += dt; r.w = v[i] * Math.max(0, 1 - r.z / 1.6) ** 1.5; if (r.w <= 0) v[i] = 0; } }); }};
}

/* ---------- the ways of the fish: smooth curves with a direction at every point ---------- */
function way(points) {   // [x, z, tangent x, tangent z, height]
  const P = [], len = [0]; for (let k = 0; k < points.length - 1; k++) { const [ax, az, tx, tz, ay] = points[k], [bx, bz, sx, sz, by] = points[k + 1], L = Math.hypot(bx - ax, bz - az); for (let i = k ? 1 : 0; i <= 40; i++) { const t = i / 40, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = 3 * t2 - 2 * t3, d = t3 - t2, e = 6 * t2 - 6 * t, f = 3 * t2 - 4 * t + 1, g = 3 * t2 - 2 * t; P.push([a * ax + b * tx * L + c * bx + d * sx * L, a * az + b * tz * L + c * bz + d * sz * L, e * ax + f * tx * L - e * bx + g * sx * L, e * az + f * tz * L - e * bz + g * sz * L, lerp(ay, by, io(by > ay ? clamp(t * 3.4) : clamp(t * 2.4 - 1.4)))]); } }
  for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const total = len.at(-1); let turn = 0; const yaw = P.map(p => Math.atan2(p[3], -p[2])); for (let i = 1; i < yaw.length; i++) { turn = yaw[i] - yaw[i - 1]; yaw[i] -= Math.round(turn / TAU) * TAU; }
  return {total, at(s) { s = clamp(s, 0, total); let i = 1; while (i < len.length - 1 && len[i] < s) i++; const k = (s - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]), a = P[i - 1], b = P[i]; return {x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k), y: lerp(a[4], b[4], k), yaw: lerp(yaw[i - 1], yaw[i], k)}; }};
}
const HIGH = -.115;
const inward = (from, to, n) => { const lane = ((n % 3) - 1) * .07, u = Math.hypot(lane - from.x, GATE - from.z), l = [[from.x, from.z, (lane - from.x) / u * .8, (GATE - from.z) / u * .5, REST], [lane, GATE + .02, 0, -.8, HIGH]]; if (to.z < -.3) l.push([lane * 1.2, -.30, 0, -.8, HIGH]); if (to.x > .3) l.push([to.x + .10, to.z + .19, .55, -.45, HIGH]); l.push([to.x, to.z, -.8, 0, REST]); return way(l); };
const outward = (from, n) => { const lane = ((n % 3) - 1) * .07, deep = from.z < -.3, tz = deep ? -.33 : GATE, u = Math.hypot(lane - from.x, tz - from.z), last = deep && from.x > .6, l = [[from.x, from.z, (lane - from.x) / u * (last ? .55 : .8), last ? 1 : (tz - from.z) / u * .7, REST]]; /* the outermost swims forward first, not over its neighbour */ if (from.z < -.3) l.push([lane, -.33, 0, .8, HIGH]); l.push([lane, GATE, 0, .9, HIGH], [1.2, 1.80 + lane, .9, .12, HIGH], [4.6, 1.85 + lane, 1, 0, REST]); return way(l); };

/** How far along her way a trout is: a start from rest, and for those that stay a quiet arrival. */
const pace = (u, out) => { const h = u ** 1.4; return out ? h : 1 - (1 - h) ** 1.7 * (1 + .7 * h); };

export function createPool({forest, renderer, font = 'Andika', free, heard = () => {}}) {
  const scene = forest.scene, W = createBark(forest.look), P = createParts({W, font}), plate = createPlate({renderer, scene}), root = new THREE.Group(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const cam = new THREE.PerspectiveCamera(FOV, 1, .15, 400), sight = cam.clone(), at = {...PLACE, y: PLACE.level - WATER}; root.position.set(at.x, at.y, at.z); root.rotation.y = at.a; root.updateMatrixWorld(); root.name = 'the pool'; scene.add(root);
  for (const l of [...scene.children]) if (l.isLight) l.layers.enable(FG); scene.traverse(o => { if (o.isLight) o.layers.enable(FG); });
  const front = new THREE.DirectionalLight('#ffecc4', 1.25); front.layers.set(FG); root.add(front, front.target); front.position.set(-3, 5, 1.5);
  const mark = o => o.traverse(m => { m.layers.enable(FG); }), foxGroup = scene.getObjectByName('fox'), fishGroup = forest.friendRig('fish').group, people = {fox: {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}, fish: {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}};
  const ground = createGround(P), stones = createStones(), water = createWater(forest.look.T.waves); root.add(ground, stones, createGrass(), water.mesh);
  const blob = P.paint(64, 64, g => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(58,44,16,.62)'); q.addColorStop(.5, 'rgba(58,44,16,.36)'); q.addColorStop(1, 'rgba(58,44,16,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadeOf = () => new THREE.MeshBasicMaterial({map: blob, transparent: true, depthWrite: false, fog: false, toneMapped: false}), MAX = 20;
  const under = new THREE.InstancedMesh(flat, shadeOf(), MAX + 4 + 64); under.frustumCulled = false; under.renderOrder = -1; root.add(under); const dark = (() => { const o = new THREE.Object3D(); return (i, x, y, z, w, d, yaw = 0) => { o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.set(w || 1e-5, 1, d || 1e-5); o.updateMatrix(); under.setMatrixAt(i, o.matrix); }; })();
  for (let i = 0; i < MAX + 4 + 64; i++) dark(i, 0, 0, 0, 0, 0);
  stones.userData.all.slice(0, 64).forEach((s, i) => dark(MAX + 4 + i, s.x + .03, Math.max(height(s.x, s.z), -.16) + .012, s.z + .03, s.r * 2.7, s.r * 2.3));
  const shoal = createShoal(MAX); root.add(shoal.mesh);

  /* the logs that close the way */
  const logs = Array.from({length: 4}, (_, i) => { const c = W.craft(); W.stick(c, [[-.095, 0, 0], [0, .002, .001], [.095, 0, 0]], .05, .047, {seed: 3 + i, colour: ['#8a6547', '#7d5a3e', '#93704e', '#805d42'][i]}); const g = new THREE.Group(), m = W.mesh(c, 'log'); m.rotation.z = Math.PI / 2; g.add(m); root.add(g); return g; });
  for (const s of [-1, 1]) { const c = W.craft(); W.stick(c, [[0, -.25, 0], [.004, 0, .003], [0, .17, 0]], .05, .045, {seed: 9 + s, colour: '#6f5139'}); const m = W.mesh(c, 'post'); m.position.set(s * .49, 0, GATE); root.add(m); const t = new THREE.Mesh(new THREE.TorusGeometry(.052, .012, 8, 22).rotateX(Math.PI / 2), P.cord); t.position.set(s * .49, .02, GATE); root.add(t); }
  const cords = Array.from({length: 5}, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, 1, 8), P.cord); root.add(m); return m; });
  const gate = {open: false, t: 0, back: 0}, qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = V(), vb = V(), ends = Array.from({length: 4}, () => [V(), V()]), LAST = (BOOM.length - 1) / FPS;
  function stepGate(dt, t, calm) {
    if (gate.open) gate.t = Math.min(LAST, gate.t + dt * 1.15); else gate.t = calm ? 0 : Math.max(0, gate.t - dt * 3.4); const f = gate.t * FPS, i = Math.min(BOOM.length - 2, Math.floor(f)), k = f - i;
    logs.forEach((g, n) => { const a = BOOM[i][n], b = BOOM[i + 1][n], live = calm ? 0 : 1, nudge = !gate.open && gate.t === 0 ? .010 * Math.max(0, Math.sin(t * 1.25)) ** 6 * Math.sin(t * 9 - n * 1.1) : 0;
      g.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); qa.set(a[3], a[4], a[5], a[6]); qb.set(b[3], b[4], b[5], b[6]); g.quaternion.copy(qa.slerp(qb, k));
      g.position.y += live * .004 * Math.sin(t * 1.7 + n * .9) + nudge; g.updateMatrix(); ends[n][0].set(0, -.095, 0).applyMatrix4(g.matrix); ends[n][1].set(0, .095, 0).applyMatrix4(g.matrix); dark(MAX + n, g.position.x + .02, -.235, g.position.z + .03, .24, .15, Math.atan2(-(ends[n][1].z - ends[n][0].z), ends[n][1].x - ends[n][0].x)); });
    const L = V(-.49, .01, GATE), R = V(.49, .01, GATE), free = sm(.05, .3, gate.t); cords.forEach((c, n) => { va.copy(n ? ends[n - 1][1] : L); vb.copy(n < 4 ? ends[n][0] : R); if (!n) va.lerp(vb.clone().add(V(-.07, -.02, .03)), free); c.position.copy(va).lerp(vb, .5); const d = vb.clone().sub(va), l = d.length(); c.scale.set(1, Math.max(.001, l + .012), 1); if (l > 1e-4) c.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)); });
  }

  /* the count of the Aufgaben: the five tree slices of the Waage, here on a cord between two poles in the lake */
  const count = createCount(P), hung = new THREE.Group(); hung.add(count.garland); count.place(i => -.98 + .49 * i, 1.25); count.garland.position.y = -.70; for (const m of [-1, 1]) { const c = W.craft(); W.stick(c, [[m * 1.2, -3, 0], [m * 1.205, -1, .01], [m * 1.2, .06, 0]], .05, .042, {seed: 21 + m, colour: '#7b5b41'}); hung.add(W.mesh(c, 'pole')); for (let k = 0; k < 2; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.05, .013, 8, 20).rotateX(Math.PI / 2), P.cord); t.position.set(m * 1.2, -.05 + k * .024, 0); hung.add(t); } } root.add(hung);
  let W_ = 0, H_ = 0, view = null, zoom = 0, stale = [true, true], time = 0, on = false, lift = 0, task = null, run = null, calm = false; const school = Array.from({length: MAX}, () => ({on: false, x: 0, y: REST, z: 0, yaw: 0, phase: 0, beat: 0, curl: 0, trip: null, spot: 0}));

  /** Lays out an Aufgabe: {kind: 'add' | 'subtract', a, b}. */
  function start(q) {
    task = q; run = null; gate.open = false; school.forEach((f, i) => { const home = i < q.a ? place(i) : q.kind === 'add' && i < q.a + q.b ? waiting(i - q.a) : null; Object.assign(f, {on: !!home, trip: null, y: REST, yaw: 0, beat: 0, curl: 0, phase: i * 2.4, spot: i}); if (home) Object.assign(f, home); f.home = home; }); on = true;
  }
  /** The logs open and the fish swim, one after the other, with a breath where the ten is full (plus) or left (minus). */
  function go() {
    if (run) return; gate.open = true; const {kind, a, b} = task, order = Array.from({length: b}, (_, k) => kind === 'add' ? a + k : a - 1 - k); let t = calm ? 0 : .45; run = {t: 0, end: 0, rest: null};
    order.forEach((i, k) => { const f = school[i], first = kind === 'add' ? i === 10 && a < 10 && k : i === 9 && a > 10 && k; if (first) { run.rest = t; t += .75; } f.trip = {from: t, way: kind === 'add' ? inward(f.home, place(i), k) : outward(f.home, k), out: kind !== 'add'}; t += kind !== 'add' && (i === 9 || i === 8) ? .56 : .34; /* these two pass close by the next one: it waits until they are gone */ });
    // nobody catches up with the one in front: they come through between the posts one after the other
    let free = -1; for (const i of order) { const T = school[i].trip; T.long = T.way.total / 1.9; let u = 0; while (u < 1 && (T.way.at(T.way.total * pace(u, T.out)).z - GATE) * (T.out ? 1 : -1) < 0) u += .02; const wait = Math.max(0, free + .34 - T.from - u * T.long); if (wait) for (const j of order.slice(order.indexOf(i))) school[j].trip.from += wait; free = T.from + u * T.long; if (run.rest !== null && i !== order[0] && !run.late && (kind === 'add' ? i === 10 : i === 9)) { run.late = true; run.rest = T.from - .75; } }
    for (const i of order) { const f = school[i], T = f.trip; run.end = Math.max(run.end, T.from + (T.out ? Math.min(T.long, 1.7) : T.long)); }
    if (run.rest !== null) { const before = order.filter(i => kind === 'add' ? i < 10 : i > 9).map(i => school[i].trip), all = Math.max(...before.map(T => T.from + (T.out ? .8 : T.long))), late = Math.max(0, all + .25 - run.rest - .75); order.filter(i => kind === 'add' ? i >= 10 : i <= 9).forEach(i => { school[i].trip.from += late; }); run.end += late; run.full = all; }
    if (!calm) heard('open'); return run.end;
  }
  function stepFish(dt, t) {
    if (run) { run.t += dt; if (calm) run.t = Math.max(run.t, run.end + 5); if (run.full && !run.told && run.t > run.full - .1) { run.told = true; if (task.kind === 'add') { heard('ten'); if (!calm) water.ring(0, -.96, 1); } } }
    const s = shoal; school.forEach((f, i) => {
      let size = f.on ? 1 : 0; const idle = calm ? 0 : 1, T = f.trip, home = f.home || {x: 0, z: 0};
      if (T && run && run.t > T.from) {
        const u = clamp((run.t - T.from) / T.long), s = T.way.total * pace(u, T.out), p = T.way.at(s), v = Math.max(0, s - (T.s || 0)) / Math.max(dt, .001); T.s = s; f.x = p.x; f.z = p.z; f.y = p.y;
        // she turns on the spot first, as trout do, and then follows her way
        const off = ((p.yaw - f.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI, turn = clamp(off * clamp(dt * 16), -11 * dt, 11 * dt); f.yaw += turn; f.phase += dt * (5 + v * 9); f.beat = lerp(f.beat, .012 + Math.min(.030, v * .018), clamp(dt * 9)); f.curl = lerp(f.curl, clamp(turn / Math.max(dt, .001) * .035, -.22, .22), clamp(dt * 12));
        if (!T.wet && Math.abs(p.z - GATE) < .1) { T.wet = true; heard('through'); if (!calm) water.ring(p.x, p.z, .55); } if (u === 1) { if (T.out) f.on = false; else { f.home = place(i); f.trip = null; } } if (T.out && p.x > 4.4) size = 0;
      } else { f.phase += dt * (3.1 + .5 * Math.sin(i * 1.9)); f.beat = lerp(f.beat, .0065 * idle, clamp(dt * 4)); f.curl = lerp(f.curl, 0, clamp(dt * 5)); const k = calm ? 1 : clamp(dt * 7), to = (a, b) => lerp(a, b, k); f.x = to(f.x, home.x + idle * .012 * Math.sin(t * .8 + i * 1.7)); f.z = to(f.z, home.z + idle * .007 * Math.sin(t * .63 + i * 2.3)); f.y = to(f.y, REST + idle * .005 * Math.sin(t * .9 + i)); f.yaw = to(f.yaw - Math.round(f.yaw / TAU) * TAU, idle * .035 * Math.sin(t * .5 + i * 1.3)); }
      s.set(i, f.x, f.y, f.z, f.yaw, f.phase, f.beat, f.curl, size * 1.04); dark(i, f.x + .035, height(f.x, f.z) + .010, f.z + .030, size && .40, size && .13, f.yaw);
    }); s.send(); under.instanceMatrix.needsUpdate = true;
  }

  /* ---------- the picture ---------- */
  const TOP = n => n ? 1.02 : .82, BACK = -2.1, PITCH = n => n ? .80 : .80;
  function frame() {
    const n = W_ / H_ < 1, pitch = PITCH(n), T = V(at.x, at.y, at.z), turn = p => p.applyAxisAngle(V(0, 1, 0), at.a), dir = turn(V(0, Math.sin(pitch), Math.cos(pitch))); let d = 12; const w = n ? 1.36 : 2.72, top = TOP(n);
    const near = [[-w, 0, 1.6], [w, 0, 1.6], [0, 0, 2.24], n ? [0, 1.3, -2.15] : [-2, .86, -.35], [0, .1, -1.80]], far = [[-w - .15, 0, 1.6], [w + .15, 0, 1.6], [0, 0, 2.6], [0, n ? 2.3 : 1.7, n ? -4.2 : -3.9]], room = free(), m = n ? 4 : 14, all = {x: m, y: m, w: W_ - 2 * m, h: H_ - 2 * m};
    const box = l => { let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const p of l) { const q = turn(V(...p)).add(T).project(sight), x = (q.x + 1) / 2 * W_, y = (1 - q.y) / 2 * H_; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } return {x: a, y: b, w: c - a, h: e - b}; };
    sight.clearViewOffset(); for (let k = 0; k < 6; k++) { for (const c of [cam, sight]) { c.fov = FOV; c.aspect = W_ / H_; c.position.copy(T).addScaledVector(dir, d); c.up.set(0, 1, 0); c.lookAt(T); c.updateMatrixWorld(); c.updateProjectionMatrix(); } const b = box(far); d *= Math.max(b.w / all.w, b.h / all.h); } cam.layers.set(FG);
    const part = (l, r) => { const b = box(l), k = Math.min(r.w / b.w, r.h / b.h); return {x: b.x + b.w / 2 - (r.x + r.w / 2) / k, y: b.y + b.h / 2 - (r.y + r.h / 2) / k, w: W_ / k, h: H_ / k}; }; view = {d, parts: [part(far, all), part(near, room)]}; view.stills = [whole(view.parts), view.parts[1]]; aim(zoom);
  }
  const uv = p => [p.x / W_, 1 - (p.y + p.h) / H_, p.w / W_, p.h / H_], see = (c, p) => { c.setViewOffset(W_, H_, p.x, p.y, p.w, p.h); c.updateProjectionMatrix(); };
  function whole([a, b]) { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.max(a.x + a.w, b.x + b.w) - x, h = Math.max(a.y + a.h, b.y + b.h) - y, s = Math.max(w / a.w, h / a.h); return {x: x + (w - a.w * s) / 2, y: y + (h - a.h * s) / 2, w: a.w * s, h: a.h * s}; }
  function aim(k) { zoom = k; const [a, b] = view.parts, w = a.w * (b.w / a.w) ** k, u = Math.abs(b.w - a.w) < 1e-6 ? k : (w - a.w) / (b.w - a.w); view.now = {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w, h: lerp(a.h, b.h, u)}; see(cam, view.now); }
  const stage = {noCast: true, cave: 2, fox: people.fox, friends: {fish: people.fish}, view: c => { c.position.copy(sight.position); c.quaternion.copy(sight.quaternion); }}, loose = () => { const l = [root]; scene.traverse(o => { if (o.isPoints || (o.isSprite && o.visible) || /pollen|leaves in the air|falling|butterfl|rabbit-mailman/i.test(o.name)) l.push(o); }); forest.camera.children.forEach(c => l.push(c)); l.push(foxGroup, fishGroup); return l; };
  const paw = new THREE.Mesh(flat, shadeOf()), belly = new THREE.Mesh(flat, shadeOf()); belly.renderOrder = -1; root.add(belly); paw.renderOrder = -1; root.add(paw); mark(root); root.visible = false;
  const swim = {x: 0, z: 0, k: 1};
  /** Fuchs wades beside the ring; the Fisch swims next to it and watches the trout. `lift`: how far he still has to come. */
  function cast() {
    const n = W_ / H_ < 1, put = (who, x, y, z, yaw) => { const p = V(x, 0, z).applyAxisAngle(V(0, 1, 0), at.a); who.x = at.x + p.x; who.z = at.z + p.z; who.y = at.y + y; who.yaw = at.a + yaw; };
    const [x, z] = n ? [-.80, -2.12] : [2.02, 1.0]; put(people.fox, x, -.26, z, n ? .2 : -.6); paw.position.set(x, WATER + .004, z); paw.scale.set(.8, 1, .6);
    const [u, v] = n ? [.72, -2.2] : [-2.12, .1], far = 2.4 * lift, bob = calm ? 0 : .022 * Math.sin(time * 1.5), S = calm ? 0 : .05; put(people.fish, u + (n ? far : -far) + S * Math.sin(time * .6), -.05 + bob, v + far * .3 + S * .6 * Math.cos(time * .47), n ? lerp(-.35, -1.4, clamp(lift * 3)) : lerp(.85, 1.35, clamp(lift * 3)));
    belly.position.set(u + (n ? far : -far) + .05, -.17, v + far * .3 + .12); belly.scale.set(.95, 1, .55);
    hung.position.set(n ? .45 : 2.12, TOP(n), n ? -2.75 : -.72); hung.scale.setScalar(n ? .62 : .54);
  }
  return {
    /** Where the Fisch comes down after his leap. */ splash() { if (W_ / H_ < 1) water.ring(.72, -2.1, 1); else water.ring(-2.05, .2, 1); },
    people, water, school, gate, get zoom() { return zoom; }, get on() { return on; }, get task() { return task; }, get swum() { return !!run && run.t >= run.end; }, get running() { return !!run && run.t < run.end; }, get opened() { return !!run; },
    size(w, h) { W_ = w; H_ = h; }, start(q) { const first = !on; forest.stage = stage; start(q); cast(); frame(); if (first) { forest.timeOfDay(.5, true); stale = [true, true]; } }, fit() { cast(); frame(); stale = [true, true]; }, go, aim, grown: count.grown, /** 1: the Fisch is still away, 0: he is at his place. */ lift(v) { lift = v; cast(); },
    set calm(v) { calm = v; },
    /** For pictures: the part of the screen round a point, `k` times as large. */
    closer(p, k) { const n = view.now; view.now = {x: n.x + (p.x - W_ / 2 / k) * n.w / W_, y: n.y + (p.y - H_ / 2 / k) * n.h / H_, w: n.w / k, h: n.h / k}; see(cam, view.now); },
    redraw() { stale = [true, true]; }, leave() { on = false; root.visible = false; plate.free(); forest.stage = null; },
    step(dt, t) { time = t; cast(); stepGate(dt, t, calm); stepFish(dt, t); water.step(dt, calm ? 0 : t); count.step(dt, t, calm); },
    draw(scale = 1, out = null) {
      root.visible = true; mark(foxGroup); mark(fishGroup); for (const i of [0, 1]) if (stale[i] && (i ? zoom > 0 : zoom < 1) || !plate.ready) { stale[i] = false; const w = Math.round(W_ * scale), h = Math.round(H_ * scale), k = Math.min(1, 900 / Math.max(w, h)); see(sight, view.stills[i]); renderer.shadowMap.needsUpdate = true; plate.take(i, sight, loose(), Math.round(w * k), Math.round(h * k), {focus: view.d, ...LOOK[i]}); sight.clearViewOffset(); }
      plate.out = out; renderer.setRenderTarget(out); renderer.autoClear = false; renderer.clear(); plate.show({now: uv(view.now), wide: uv(view.stills[0]), tight: uv(view.stills[1]), k: zoom, veil: .03 + .03 * zoom, pale: .06, warm: [1.10, 1.06, .92]}); renderer.setRenderTarget(out); renderer.clearDepth(); const bg = scene.background, sv = [foxGroup.visible, fishGroup.visible]; scene.background = null; foxGroup.visible = fishGroup.visible = true; renderer.render(scene, cam); scene.background = bg; [foxGroup.visible, fishGroup.visible] = sv; renderer.autoClear = true;
    },
    /** Where the closed logs are on the screen, in pixels, large enough for a finger. */
    logs() { const a = this.toScreen(-.5, 0, GATE), b = this.toScreen(.5, 0, GATE), h = Math.max(52, (b.x - a.x) * .42); return {x: a.x - 8, y: a.y - h * .55, w: b.x - a.x + 16, h}; },
    /** Where a point of the pool is on the screen, in pixels. */
    toScreen(x, y, z) { const q = root.localToWorld(V(x, y, z)).project(cam); return {x: (q.x + 1) / 2 * W_, y: (1 - q.y) / 2 * H_}; },
  };
}
