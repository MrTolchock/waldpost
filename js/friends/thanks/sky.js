/* A summer sky with fair-weather clouds, and what one can see in them when lying in the grass: each cloud is one plane whose
   shape is a field of distances (how far inside the outline a point lies). Between two shapes the field is mixed, so a cloud
   flows from one into the other; noise makes the rim billow, and the light comes from one side. */
import {clamp} from './director.js';

const S = 112, TAU = Math.PI * 2;

/* ---------- outlines, in a box of 200 × 200 ---------- */
const oval = (g, x, y, a, b = a, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); }, poly = (g, w, ...p) => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) q.length === 2 ? g.lineTo(...q) : g.bezierCurveTo(...q); g.closePath(); g.fill(); if (w) { g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } }, line = (g, w, ...p) => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) q.length === 2 ? g.lineTo(...q) : g.bezierCurveTo(...q); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const SHAPES = {
  // just clouds, as they are on a fine day: a flat base, round heads
  a: g => { oval(g, 62, 122, 40, 26); oval(g, 100, 98, 42, 38); oval(g, 142, 118, 38, 28); oval(g, 78, 88, 26); oval(g, 126, 84, 24); g.fillRect(40, 122, 122, 24); },
  b: g => { oval(g, 50, 124, 32, 20); oval(g, 88, 108, 38, 34); oval(g, 128, 96, 34, 38); oval(g, 158, 122, 28, 22); g.fillRect(38, 122, 130, 20); },
  c: g => { oval(g, 58, 112, 36, 30); oval(g, 92, 92, 30, 34); oval(g, 128, 112, 40, 30); oval(g, 164, 126, 22, 15); g.fillRect(44, 118, 124, 22); },
  hare: g => { oval(g, 74, 126, 50, 40, -.2); oval(g, 58, 140, 38, 32); oval(g, 116, 112, 32, 30); oval(g, 143, 88, 29, 22, .2); oval(g, 112, 36, 10.5, 40, -.5); oval(g, 135, 32, 10.5, 40, -.18); oval(g, 128, 66, 15); oval(g, 17, 122, 15); oval(g, 124, 150, 15, 30, .05); oval(g, 68, 168, 44, 14); oval(g, 134, 176, 17, 8); },
  fish: g => { poly(g, 6, [178, 100], [160, 64, 104, 52, 62, 78], [48, 86, 38, 94, 34, 100], [38, 106, 48, 114, 62, 122], [104, 148, 160, 136, 178, 100]); poly(g, 7, [44, 100], [24, 84, 12, 66, 6, 58], [10, 84, 14, 92, 16, 100], [14, 108, 10, 116, 6, 142], [12, 134, 24, 116, 44, 100]); poly(g, 6, [84, 66], [86, 48, 100, 36, 112, 34], [118, 46, 128, 56, 136, 66]); poly(g, 5, [96, 134], [92, 146, 84, 156, 80, 160], [100, 160, 114, 150, 122, 136]); },
  fox: g => { poly(g, 4, [90, 58], [122, 84, 140, 118, 140, 150], [142, 168, 132, 178, 118, 180], [64, 180], [62, 172, 70, 168, 78, 168], [78, 140, 66, 120, 66, 96]); poly(g, 4, [18, 88], [34, 74, 46, 58, 62, 52], [84, 44, 104, 56, 106, 76], [106, 98, 84, 108, 64, 104], [46, 102, 32, 98, 18, 88]); poly(g, 4, [56, 58], [54, 36, 60, 20, 66, 12], [78, 24, 86, 38, 88, 54]); poly(g, 4, [84, 56], [88, 38, 96, 26, 104, 20], [110, 36, 110, 52, 106, 68]); poly(g, 6, [122, 176], [150, 184, 184, 170, 188, 134], [190, 108, 180, 88, 168, 72], [166, 96, 154, 108, 146, 122], [138, 138, 134, 156, 122, 176]); },
  snail: g => { oval(g, 86, 92, 50, 47); poly(g, 6, [8, 158], [40, 142, 100, 144, 140, 138], [150, 120, 150, 104, 164, 96], [180, 92, 190, 108, 184, 126], [178, 150, 164, 160, 146, 162], [90, 164, 40, 164, 8, 158]); line(g, 6, [168, 104], [164, 84], [158, 66]); line(g, 6, [178, 104], [184, 86], [192, 70]); oval(g, 158, 64, 6.5); oval(g, 192, 68, 6.5); g.globalCompositeOperation = 'destination-out'; line(g, 5.4, [92, 96], [84, 82, 104, 74, 108, 92], [112, 116, 78, 124, 66, 104], [56, 80, 78, 58, 102, 62], [118, 66, 126, 78, 128, 92]); g.globalCompositeOperation = 'source-over'; },
  duck: g => { oval(g, 84, 132, 64, 32, -.06); poly(g, 5, [30, 118], [18, 108, 12, 96, 10, 86], [28, 90, 46, 100, 58, 108]); poly(g, 4, [118, 118], [128, 104, 122, 84, 122, 72], [140, 60, 164, 74, 162, 94], [158, 122, 150, 140, 140, 148]); oval(g, 142, 66, 26, 24); poly(g, 5, [160, 56], [176, 62, 186, 66, 194, 72], [186, 80, 172, 82, 160, 80]); },
  squirrel: g => { oval(g, 84, 134, 32, 42, .12); oval(g, 68, 82, 27, 23, -.2); poly(g, 4, [44, 78], [32, 84, 30, 92, 40, 98], [56, 100]); poly(g, 5, [70, 66], [72, 48, 78, 38, 84, 32], [90, 46, 90, 58, 88, 68]); oval(g, 52, 126, 20, 8, -.5); oval(g, 74, 172, 30, 10); poly(g, 6, [98, 170], [128, 184, 160, 176, 166, 148], [172, 118, 158, 100, 166, 78], [172, 62, 188, 66, 190, 76], [196, 40, 156, 22, 136, 48], [114, 78, 132, 104, 124, 126], [120, 142, 108, 150, 98, 170]); },
};
/* what lives a little in each: from `at` (−1…1) along `way` the shape swings, `much` far, `fast` */
const EYE = {hare: [152, 82], fish: [151, 90], fox: [59, 74], duck: [149, 61], squirrel: [59, 78]};
const LIFE = {hare: {at: [.28, .3], way: [-.35, 1], much: .22, fast: 1.5, wave: 0}, fish: {at: [.1, 0], way: [-1, 0], much: .2, fast: 2.6, wave: 2.2}, fox: {at: [.36, -.3], way: [.7, .8], much: .3, fast: 1.9, wave: .8}, snail: {at: [.62, 0], way: [.1, 1], much: .2, fast: 1.2, wave: 0}, duck: {at: [.3, .1], way: [.2, 1], much: .16, fast: 1.3, wave: 0}, squirrel: {at: [.4, -.4], way: [.45, 1], much: .16, fast: 1.8, wave: .6}};
export const ANIMALS = Object.keys(LIFE);
/* and how the whole animal moves: [across, up, leaning], t seconds after it was there */
const GAIT = {hare: t => [0, .085 * Math.abs(Math.sin(t * 4.2)), .05 * Math.sin(t * 4.2)], fish: t => [.07 * Math.sin(t * 1.5), .022 * Math.sin(t * 3), .07 * Math.sin(t * 3 + .6)], fox: t => [0, .03 * Math.abs(Math.sin(t * 3.4)), .035 * Math.sin(t * 3.4)], snail: t => [-.03 * t / (1 + .3 * t), 0, .03 * Math.sin(t * 2.4)], duck: t => [.03 * Math.sin(t * 1.3), .028 * Math.sin(t * 2.9), .11 * Math.sin(t * 2.9 + .8)], squirrel: t => [0, .07 * Math.abs(Math.sin(t * 3.7)), .05 * Math.sin(t * 3.7)]};

/** How far every point lies inside (+) or outside (−) an outline: exact distances to the rim, in two passes, softened once. */
function field(THREE, draw) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d', {willReadFrequently: true}), k = S / 200 * .74, o = (S - 200 * k) / 2; g.setTransform(k, 0, 0, k, o, o); g.fillStyle = g.strokeStyle = '#fff'; draw(g); const px = g.getImageData(0, 0, S, S).data, BIG = 1e6;
  const far = inside => { const f = new Float32Array(S * S), d = new Float32Array(S), v = new Int16Array(S), z = new Float32Array(S + 1), row = new Float32Array(S); for (let i = 0; i < S * S; i++) f[i] = (px[i * 4 + 3] > 127) === inside ? BIG : 0;
    const pass = (from, step) => { for (let i = 0; i < S; i++) row[i] = f[from + i * step]; let n = 0; v[0] = 0; z[0] = -BIG; z[1] = BIG; for (let q = 1; q < S; q++) { let s; do { const r = v[n]; s = (row[q] + q * q - row[r] - r * r) / (2 * q - 2 * r); } while (s <= z[n] && --n > -1); n++; v[n] = q; z[n] = s; z[n + 1] = BIG; } for (let q = 0, j = 0; q < S; q++) { while (z[j + 1] < q) j++; d[q] = (q - v[j]) ** 2 + row[v[j]]; } for (let i = 0; i < S; i++) f[from + i * step] = d[i]; };
    for (let x = 0; x < S; x++) pass(x, S); for (let y = 0; y < S; y++) pass(y * S, 1); return f; };
  const a = far(true), b = far(false), out = new Uint8Array(S * S), sd = new Float32Array(S * S); for (let i = 0; i < S * S; i++) sd[i] = (Math.sqrt(a[i]) - Math.sqrt(b[i])) / (S / 2);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let s = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= S || Y >= S) continue; const w = (i ? 1 : 2) * (j ? 1 : 2); s += sd[Y * S + X] * w; n += w; } out[(S - 1 - y) * S + x] = clamp(.5 + s / n) * 255; }
  const t = new THREE.DataTexture(out, S, S, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
/** A tile of noise: heaped round lumps in two sizes (red, green) and a plain soft one (blue). */
function noise(THREE) {
  const N = 192, d = new Uint8Array(N * N * 4), hash = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const heap = (x, y, c, s) => { const X = x * c, Y = y * c, ix = Math.floor(X), iy = Math.floor(Y); let m = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = ((ix + i) % c + c) % c, b = ((iy + j) % c + c) % c, dx = ix + i + hash(a, b, s) - X, dy = iy + j + hash(a, b, s + 9) - Y; m = Math.min(m, dx * dx + dy * dy); } return 1 - Math.min(1, Math.sqrt(m)); };
  const plain = (x, y, c, s) => { const X = x * c, Y = y * c, ix = Math.floor(X), iy = Math.floor(Y), u = X - ix, v = Y - iy, e = q => q * q * (3 - 2 * q), at = (i, j) => hash(((ix + i) % c + c) % c, ((iy + j) % c + c) % c, s); const a = at(0, 0) + (at(1, 0) - at(0, 0)) * e(u), b = at(0, 1) + (at(1, 1) - at(0, 1)) * e(u); return a + (b - a) * e(v); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, i = (y * N + x) * 4; d[i] = 255 * (heap(u, v, 5, 1) * .62 + heap(u, v, 11, 2) * .38); d[i + 1] = 255 * (heap(u, v, 13, 3) * .6 + heap(u, v, 29, 4) * .4); d[i + 2] = 255 * (plain(u, v, 4, 5) * .5 + plain(u, v, 9, 6) * .3 + plain(u, v, 21, 7) * .2); d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

const CLOUD = `
uniform sampler2D uA, uB, uNoise; uniform float uMix, uSeed, uTime, uK, uLife, uFast, uMuch, uWave; uniform vec2 uAt, uWay; uniform vec3 uEye; varying vec2 vP;
float body(vec2 p) {
  vec2 w = normalize(uWay); float s = max(0., dot(p - uAt, w)); p += vec2(-w.y, w.x) * sin(uTime * uFast - s * uWave) * uMuch * s * s * uLife * 1.6;   // an ear, a tail
  vec2 q = p * .16 + uSeed; vec3 n0 = texture2D(uNoise, q + uTime * .0016).rgb; p += (n0.bg - .5) * vec2(.11, .09) * (1. - .55 * uMix);
  float a = texture2D(uA, p * .5 + .5).r, b = texture2D(uB, p * .5 + .5).r, sd = (mix(a, b, uMix) - .5) * 2.;
  float n1 = texture2D(uNoise, p * .30 + uSeed * 1.7 + uTime * .0022).r, n2 = texture2D(uNoise, p * .52 - uSeed + uTime * .004).g, n3 = texture2D(uNoise, p * 1.5 + uSeed - uTime * .006).b, calm = 1. - .5 * uMix;
  return sd + (n1 - .56) * .20 * calm + (n2 - .5) * .085 * calm + (n3 - .5) * .05;
}
void main() {
  float f = body(vP); vec2 sun = normalize(vec2(-.62, .78)); float wisp = texture2D(uNoise, vP * vec2(.55, .8) + uSeed * 2.3 + uTime * .003).b; f += (wisp - .5) * .16 * (1. - smoothstep(-.02, .2, f)); if (f < -.09) discard;
  vec2 e = vec2(.045, 0.); float hx = body(vP + e.xy) - body(vP - e.xy), hy = body(vP + e.yx) - body(vP - e.yx);   // the way out of the cloud
  float thick = 1. - exp(-max(f, 0.) * 6.), slope = 1. - smoothstep(0., .34, f);
  vec3 n = normalize(vec3(-vec2(hx, hy) / (2. * e.x) * (.25 + .7 * slope), 1.));
  float lit = dot(n, normalize(vec3(sun * .8, .6))), shade = 0.; for (int i = 1; i < 6; i++) { float q = body(vP + sun * .06 * float(i)); shade += smoothstep(-.03, .3, q) * (1.1 - .12 * float(i)); }   // how much cloud lies between here and the sun
  float low = smoothstep(.5, -.8, vP.y), k = clamp(.80 + .42 * (lit - .6) - shade * .115 - low * .16, 0., 1.);
  vec3 col = mix(vec3(.655, .735, .845), vec3(.875, .912, .955), smoothstep(.08, .55, k)); col = mix(col, vec3(1., .99, .965), smoothstep(.38, .92, k));
  col = mix(col, vec3(1., .995, .98), (1. - thick) * .55 * smoothstep(-.4, .6, dot(normalize(n.xy + 1e-4), sun)));                       // a bright rim where the sun shines through
  float eye = 1. - smoothstep(.012, .058, length(vP - uEye.xy)); col = mix(col, vec3(.50, .61, .77), eye * uEye.z * smoothstep(.55, 1., uMix) * .8);
  float a = smoothstep(-.09, .15, f); a = a * a * (3. - 2. * a) * (.62 + .38 * thick);
  gl_FragColor = vec4(col, min(.985, a * 1.12) * uK);
}`;

/** The tile of noise and the outlines, worked out once for everybody who draws clouds. */
let kit = null; export const cloudKit = THREE => kit ||= {tile: noise(THREE), fields: {}, shape(id) { return this.fields[id] ||= field(THREE, SHAPES[id]); }};

/** The dome and three clouds. `place(camera)` sets them where this camera looks. */
export function createSky(THREE) {
  const root = new THREE.Group(); root.name = 'summer sky'; const {tile} = cloudKit(THREE), shape = id => kit.shape(id);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.ShaderMaterial({name: 'blue', side: THREE.BackSide, transparent: true, depthWrite: false, vertexShader: 'varying float vY;void main(){vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float vY;float r(vec2 p){return fract(sin(dot(p,vec2(12.99,78.2)))*43758.5);}void main(){float h=max(0.,vY);vec3 c=mix(vec3(.72,.85,.93),vec3(.36,.61,.86),smoothstep(.16,.82,h));c+=(r(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,smoothstep(.03,.30,h));}'})); dome.name = 'blue'; dome.renderOrder = -50; dome.frustumCulled = false; dome.scale.setScalar(115); root.add(dome);
  const quad = new THREE.PlaneGeometry(2, 2), clouds = ['a', 'b', 'c'].map((id, i) => { const u = {uA: {value: shape(id)}, uB: {value: shape(id)}, uNoise: {value: tile}, uMix: {value: 0}, uSeed: {value: i * .37 + .11}, uTime: {value: 0}, uK: {value: 1}, uLife: {value: 0}, uFast: {value: 1}, uMuch: {value: 0}, uWave: {value: 0}, uAt: {value: new THREE.Vector2()}, uWay: {value: new THREE.Vector2(0, 1)}, uEye: {value: new THREE.Vector3()}}, m = new THREE.Mesh(quad, new THREE.ShaderMaterial({name: 'cloud', transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: CLOUD})); m.name = 'cloud'; m.renderOrder = -40 + i; m.frustumCulled = false; root.add(m); return {m, u, plain: id, animal: null, k: 0, x: 0, y: 0, s: 1, drift: 0, t: i * 7}; });
  return {
    root, clouds, shape,
    fresh(animals) { clouds.forEach((c, i) => { c.animal = null; c.next = animals[i]; c.k = c.pop = c.on = 0; c.drift = 0; c.u.uMix.value = c.u.uLife.value = 0; c.u.uA.value = shape(c.plain); }); },
    /** Lets the cloud become what it is going to be. */
    turn(c) { if (c.animal) return false; c.animal = c.next; c.pop = 1; const l = LIFE[c.animal], u = c.u; u.uB.value = shape(c.animal); u.uAt.value.set(...l.at); u.uWay.value.set(...l.way); u.uFast.value = l.fast; u.uMuch.value = l.much; u.uWave.value = l.wave; const e = EYE[c.animal]; u.uEye.value.set(e ? (e[0] - 100) * .0074 : 9, e ? (100 - e[1]) * .0074 : 9, e ? 1 : 0); return true; },
    /** Where they stand in the picture of `camera`: at = [[x, y, size]…], x and y −1…1, size as a part of half its width. */
    place(camera, at) { const D = 95, h = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * D, w = h * camera.aspect; dome.position.copy(camera.position); clouds.forEach((c, i) => { const [x, y, s] = at[i], g = c.on ? GAIT[c.animal](c.on) : [0, 0, 0], k = clamp(c.on / .4); c.x = x + c.drift; c.y = y; c.s = s * (1 + .12 * Math.sin(c.pop * Math.PI) - .05 * Math.sin(c.pop * TAU)); c.m.quaternion.copy(camera.quaternion); c.m.position.set((c.x + g[0] * k) * w, y * h + g[1] * k * s * w, -D).applyQuaternion(camera.quaternion).add(camera.position); c.m.scale.setScalar(c.s * w); c.m.rotateZ(g[2] * k); }); },
    step(dt) { for (const c of clouds) { c.t += dt; c.u.uTime.value = c.t; c.drift += dt * .004; c.pop = Math.max(0, (c.pop || 0) - dt / .55); if (c.animal) { c.k = Math.min(1, c.k + dt / 1.05); if (c.k > .75) c.on += dt; const k = c.k * c.k * (3 - 2 * c.k); c.u.uMix.value = k; c.u.uLife.value = clamp((c.k - .8) / .2); } } },
    /** Which cloud lies under a finger at (x, y). */
    at(x, y, aspect) { let best = null, d = 1.05; for (const c of clouds) { const q = Math.hypot((x - c.x) / c.s, (y - c.y) / (c.s * aspect) * 1.15); if (q < d) { d = q; best = c; } } return best; },
  };
}
