/* Igel has a small fire of embers in a ring of stones, and a Marroni for Fuchs, cut crosswise as it should be. A tap on the warm stone, and he
   lays it there; a tap on the Marroni, and it leaps, turns over and bursts open. It is too hot, he tosses it from paw to paw, she blows, he eats it. */
import {TRICKS} from '../characters3d.js';
import {arm, bend} from '../fox-gear.js';
import {GESTURES} from '../gestures.js';
import {TAU, lumpy, mesh, shape, twig} from '../world/secrets/common.js';
import {fbm, rng} from '../world/noise.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k));
const sit = (p, k) => { if (p.body) p.body.position.y -= .11 * k; p.legs.forEach((l, i) => { l.rotation.x += (-1.4 - l.rotation.x) * k; l.rotation.z += (i ? 1 : -1) * .16 * k; }); };
Object.assign(TRICKS, {
  // sitting at the fire. u: {k: how far he sits, reach: his right paw goes forward and down, warm: both paws towards the embers}
  fireside(p, u, t) { sit(p, u.k); if (p.body) { p.body.rotation.x += .42 * u.reach; p.body.rotation.z += Math.sin(t * 1.3) * .03 * u.k; } for (const i of [0, 1]) arm(p, i, -1.35 + Math.sin(t * 3 + i * 2) * .08, .1, u.warm * u.k * (1 - u.reach)); arm(p, 1, -1.12, .04, u.reach); arm(p, 0, .35, .4, u.reach); if (p.head) { p.head.rotation.x += .1 * u.k - .2 * u.reach; p.head.rotation.z += Math.sin(t * 1.1) * .07 * u.k * (1 - u.reach); } if (p.tail) p.tail.rotation.y += Math.sin(t * 2.4) * .22; },
  // too hot: from paw to paw. u: a whole number is a throw, even ones to the left; q in between is how far it has flown
  toohot(p, u, t) { sit(p, 1); const n = Math.floor(u), q = u - n, to = n % 2 ? 1 : 0; for (const i of [0, 1]) { const throws = i !== to ? Math.sin(clamp(q * 2.2) * Math.PI) : 0, takes = i === to ? Math.sin(clamp((q - .55) / .45) * Math.PI) : 0; arm(p, i, -1.28 - .3 * throws + .16 * takes, .1, 1); } if (p.head) { p.head.rotation.x += .1; p.head.rotation.y += (to ? -.12 : .12) * (2 * soft(q) - 1); p.head.rotation.z += Math.sin(t * 9) * .05; } p.ears.forEach((e, i) => { e.rotation.x -= .15; e.rotation.z += Math.sin(t * 16 + i) * .12; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 14) * .4; },
  // it lies in both paws before his snout. u: {puff: 0…1 one breath, in and out, up: how near his mouth, chew}
  coolit(p, u, t) { sit(p, 1); for (const i of [0, 1]) arm(p, i, lerp(-1.36, -1.6, u.up), lerp(-.42, -.4, u.up), 1); const inn = Math.sin(clamp(u.puff / .45) * Math.PI), out = Math.sin(clamp((u.puff - .4) / .6) * Math.PI); if (p.body) { p.body.scale.x *= 1 + .06 * inn - .02 * out; p.body.scale.z *= 1 + .06 * inn - .02 * out; } if (p.head) { p.head.rotation.x += .2 - .24 * inn + .1 * out - .06 * u.up + Math.sin(t * 17) * .07 * u.chew; p.head.rotation.z += Math.sin(t * 5) * .06 * u.chew; p.head.position.z += .03 * out; } p.eyes.forEach(e => { e.scale.y *= 1 - .6 * out; }); p.ears.forEach((e, i) => { e.rotation.z += (i ? .16 : -.16) * out; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 3) * .15 * (1 - u.chew) + Math.sin(t * 12) * .45 * u.chew; },
});

// a small one eats something that he holds in both paws before his mouth. u: how far they are up
GESTURES.nibbles = [1, (g, u, t) => { const b = .5 + .5 * Math.sin(t * 5), up = u > .95 ? 1 : 0; for (const i of [0, 1]) g.reach(i, 'mouth', u, (i ? 1 : -1) * .062, -.085 + .012 * b * up, .075); g.head.rotation.x += (.10 + .06 * b * up) * u + Math.sin(t * 17) * .03 * up; g.head.rotation.z += Math.sin(t * 2.1) * .05 * u; g.body.rotation.x += .05 * u; g.wag(9, .3 * u); return up ? 'chew' : 'happy'; }];

const FIRE = [53.1, 46.14], SIZE = 1.0, A = .088, B = .074, HINGE = 64 * Math.PI / 180;

/* ---------- the Marroni: a glossy shell with a pale base and a small tuft, cut crosswise on its round side ---------- */
function chestnut(THREE) {
  const g = new THREE.Group(), C = new THREE.Color(), V = (x, y, z) => new THREE.Vector3(x, y, z), glossy = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .3, side: THREE.DoubleSide}), dull = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .8, side: THREE.DoubleSide});
  /** A point of the shell: th from its round top, ph round it; the tuft points to +z, the pale base to -z. */
  const at = (th, ph, k = 1) => { const s = Math.sin(th), co = Math.cos(th), front = Math.max(0, Math.sin(ph)) ** 6, r = A * (1 + .2 * front - .05 * Math.max(0, -Math.sin(ph)) ** 2); return V(Math.cos(ph) * s * r * k, (co > 0 ? co * B : co * B * .32) * k + B * .32, Math.sin(ph) * s * r * k); };
  const brown = (p, out, hot) => { if (!out) return C.set('#d8b27c').multiplyScalar(.9 - .25 * hot); const q = fbm(p.x * 26 + 2, p.z * 9), base = clamp((-p.z - .058) / .012); C.set('#5b2a12').lerp(new THREE.Color('#8f4a1f'), .2 + .75 * Math.abs(Math.sin(p.x * 120 + p.z * 14)) * q); C.lerp(new THREE.Color('#d9b98a'), base * .9); if (p.z > .09) C.lerp(new THREE.Color('#e6d3ab'), .7); return C.multiplyScalar(1 - .42 * hot); };
  const N = 9, parts = []; let heat = 0, open = 0;
  // the lower part stays whole
  const low = (() => { const pos = [], idx = [], W = 48, H = 12; for (let r = 0; r <= H; r++) for (let k = 0; k <= W; k++) { const p = at(lerp(HINGE, Math.PI, r / H), k / W * TAU); pos.push(p.x, p.y, p.z); } for (let r = 0; r < H; r++) for (let k = 0; k < W; k++) { const i = r * (W + 1) + k; idx.push(i, i + 1, i + W + 1, i + 1, i + W + 2, i + W + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); q.setIndex(idx); q.computeVertexNormals(); const m = new THREE.Mesh(q, glossy); m.castShadow = true; g.add(m); return m; })();
  // four flaps between the cuts, each with an outer and an inner face; they curl back from the hinge
  for (let k = 0; k < 4; k++) for (const out of [1, 0]) { const q = new THREE.BufferGeometry(), idx = []; q.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * N * 3), 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(N * N * 3), 3)); for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) { const i = r * N + c; idx.push(i, i + N, i + 1, i + 1, i + N, i + N + 1); } q.setIndex(idx); const m = new THREE.Mesh(q, out ? glossy : dull); g.add(m); parts.push({m, k, out}); }
  // what is inside: pale yellow, wrinkled; every bite takes a round piece out of it from above, and there it is paler still
  const core = new THREE.Mesh(shape([[lumpy(new THREE.SphereGeometry(1, 44, 32), .05, 3.1, 4).scale(A * .9, B * .86, A * .92).translate(0, B * .3, 0), (x, y, z) => { const w = Math.sin(x * 90 + Math.sin(z * 60) * 2) * .5 + .5; return C.set('#e6bf6a').lerp(new THREE.Color('#f7e2a4'), .3 + .5 * fbm(x * 40, z * 40)).lerp(new THREE.Color('#c08e45'), w > .93 ? .5 : 0); }]]), dull);
  const whole = {p: core.geometry.attributes.position.array.slice(), n: core.geometry.attributes.normal.array.slice(), c: core.geometry.attributes.color.array.slice()}, BITES = [[.03, .096, .026, .056], [-.024, .084, .02, .058], [.004, .078, -.034, .062]]; let eaten = 0;
  function bite(n) {
    if (n === eaten) return; eaten = n; core.visible = n < 4; const P = core.geometry.attributes.position, K = core.geometry.attributes.color, M = core.geometry.attributes.normal, p = V(), b = V(), d = V(); P.array.set(whole.p); K.array.set(whole.c); M.array.set(whole.n);
    if (n && n < 4) for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); let hit = 0; for (let again = 0; again < 3; again++) for (const [x, y, z, r] of BITES.slice(0, n)) { d.subVectors(p, b.set(x, y, z)); const l = d.length(); if (l < r - 1e-5) { hit = 1; p.copy(b).addScaledVector(d, r / (l || 1)); d.copy(b).sub(p).normalize(); M.setXYZ(i, d.x, d.y, d.z); } } if (hit) { P.setXYZ(i, p.x, p.y, p.z); const q = .93 + .1 * fbm(p.x * 70, p.z * 70 + p.y * 50); K.setXYZ(i, .98 * q, .88 * q, .60 * q); } }
    P.needsUpdate = K.needsUpdate = M.needsUpdate = true;
  }
  core.name = 'the Marroni inside'; g.add(core);
  const seg = V(), axis = V(), here = V(), prev = V(), next = V(), qn = new THREE.Quaternion();
  function draw() {
    const cut = .012 + .05 * clamp(open * 2.5);
    for (const {m, k, out} of parts) { const P = m.geometry.attributes.position, c0 = (k + .5) * Math.PI / 2 + Math.PI / 4; axis.set(-Math.sin(c0), 0, Math.cos(c0)); for (let c = 0; c < N; c++) { const v = c / (N - 1) * 2 - 1; for (let r = 0; r < N; r++) { const u = r / (N - 1), th = HINGE * (1 - u) + .02, wide = Math.PI / 4 * (1 - cut * (.3 + 2.4 * u * u)), ph = c0 + v * Math.max(.02, wide); next.copy(at(th, ph, out ? 1 : .955)); if (!r) here.copy(next); else { seg.copy(next).sub(prev); qn.setFromAxisAngle(axis, -open * 2.1 * u); here.add(seg.applyQuaternion(qn)); } prev.copy(next); P.setXYZ(r * N + c, here.x, here.y, here.z); } } P.needsUpdate = true; m.geometry.computeVertexNormals(); }
  }
  function paint() { for (const m of [low, ...parts.map(p => p.m)]) { const out = parts.find(p => p.m === m)?.out ?? 1, P = m.geometry.attributes.position, K = m.geometry.attributes.color, p = V(); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); const c = brown(p, out, heat); K.setXYZ(i, c.r, c.g, c.b); } K.needsUpdate = true; } }
  const api = {g, core, shell: [low, ...parts.map(p => p.m)], set(o, h) { if (Math.abs(o - open) > 1e-4) { open = o; draw(); } if (Math.abs(h - heat) > .02 || h === 0 && heat) { heat = h; const keep = open; open = 0; draw(); paint(); open = keep; draw(); } }, bite, fresh() { open = 0; heat = 0; draw(); paint(); bite(0); for (const m of api.shell) m.visible = true; }};
  api.fresh(); g.name = 'the Marroni'; g.traverse(o => { o.frustumCulled = false; }); return api;
}

/* ---------- the fire: a ring of stones, a bed of embers, small flames that lick about two pieces of wood ---------- */
function hearth(c, x, z) {
  const {THREE, ground} = c, R = rng(9143), r = (a, b) => a + (b - a) * R(), y = ground(x, z), g = new THREE.Group(), C = new THREE.Color(), stones = [], hot = []; g.position.set(x, y, z); g.name = 'the small fire';
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + r(-.07, .07), s = r(.105, .135), flat = k === 7 || k === 8, q = lumpy(new THREE.SphereGeometry(1, 16, 12), .13, 1.3, k * 3.1).scale(s * 1.3, s * (flat ? .62 : .85), s), w = .4 + r(-.012, .012), h = ground(x + Math.cos(a) * w, z + Math.sin(a) * w) - y; q.rotateY(-a + Math.PI / 2).translate(Math.cos(a) * w, h + s * .42, Math.sin(a) * w); const tone = new THREE.Color(['#a9a49a', '#8f8b84', '#b8b2a4'][k % 3]); stones.push([q, (px, py, pz) => { const inside = clamp((.4 - Math.hypot(px, pz)) / .09); return C.copy(tone).multiplyScalar(.72 + .5 * fbm(px * 9, pz * 9 + py * 7)).lerp(new THREE.Color('#3b332e'), inside * .6); }]); }
  const ash = new THREE.RingGeometry(.001, .4, 28, 5).rotateX(-Math.PI / 2), p = ash.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .035 * (1 - (Math.hypot(p.getX(i), p.getZ(i)) / .37) ** 2) + .045 + Math.max(0, ground(x + p.getX(i), z + p.getZ(i)) - y)); stones.push([ash, (px, py, pz) => C.set('#4a4441').lerp(new THREE.Color('#8d8680'), fbm(px * 14, pz * 14) * .9)]);
  for (const [a, tilt, long] of [[.5, .16, .34], [2.35, .2, .3], [-.9, .12, .26]]) { const dx = Math.cos(a), dz = Math.sin(a); stones.push([twig([[-dx * long * .5, .06, -dz * long * .5], [0, .1 + tilt * .2, 0], [dx * long * .5, .08 + tilt * .5, dz * long * .5]], .03, .024, 8), (px, py, pz) => C.set('#1f1a18').lerp(new THREE.Color('#6b5648'), fbm(px * 40, pz * 40) * .55)]); }
  const bed = mesh(stones, 'ring of stones', true); g.add(bed);
  for (let k = 0; k < 34; k++) { const a = r(0, TAU), d = Math.sqrt(R()) * .27, s = r(.018, .036); hot.push([lumpy(new THREE.SphereGeometry(s, 7, 5), .25, 20, k).scale(1.2, .7, 1).translate(Math.cos(a) * d, .062 + r(0, .025) * (1 - d * 2), Math.sin(a) * d), k % 4 ? (px, py, pz) => C.setRGB(1, .3 + .22 * Math.sin(px * 80), .06) : '#ffcf5a']); }
  const glowing = new THREE.Mesh(shape(hot), new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false, fog: false})); glowing.name = 'embers'; g.add(glowing);
  const canvas = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const tongue = canvas(64, 64, q => { const s = q.createRadialGradient(32, 46, 2, 32, 40, 30); s.addColorStop(0, 'rgba(255,250,215,1)'); s.addColorStop(.3, 'rgba(255,214,90,.95)'); s.addColorStop(.62, 'rgba(255,128,36,.7)'); s.addColorStop(1, 'rgba(210,50,20,0)'); q.fillStyle = s; q.beginPath(); q.moveTo(32, 1); q.bezierCurveTo(40, 18, 58, 30, 54, 46); q.bezierCurveTo(52, 60, 12, 60, 10, 46); q.bezierCurveTo(6, 30, 24, 18, 32, 1); q.fill(); });
  const F = 7, S = 9, seeds = Array.from({length: F + S}, () => R()), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((F + S) * 3), 3)); geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1)); geo.setAttribute('aSpark', new THREE.Float32BufferAttribute(seeds.map((_, k) => k < F ? 0 : 1), 1));
  const flames = new THREE.Points(geo, new THREE.ShaderMaterial({name: 'small flames', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uMap: {value: tongue}, uTime: {value: 0}, uScale: {value: 600}, uUp: {value: 0}},
    vertexShader: `attribute float aSeed,aSpark;uniform float uTime,uScale,uUp;varying float vGlow;void main(){float t=uTime*(1.4+aSeed)+aSeed*20.;vec3 p;float size;
      if(aSpark<.5){float tall=.5+.5*sin(t*3.1+sin(t*1.7)*2.);p=vec3(sin(aSeed*31.)*.13+sin(t*2.3)*.014,.1+aSeed*.05+tall*.045,cos(aSeed*17.)*.12+cos(t*1.9)*.014);size=.13+aSeed*.07+tall*.09;vGlow=.62+.3*sin(t*7.+aSeed*9.);}
      else{float age=fract(aSeed+uTime*(.3+aSeed*.25));p=vec3(sin(aSeed*50.+age*4.)*.22*age,.12+age*(.7+uUp*.6),cos(aSeed*30.+age*3.)*.22*age);size=.018*(1.+uUp);vGlow=(1.-age)*1.5*step(aSeed,.35+uUp);}
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=size*uScale/-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: 'uniform sampler2D uMap;varying float vGlow;void main(){vec4 c=texture2D(uMap,vec2(gl_PointCoord.x,1.-gl_PointCoord.y));gl_FragColor=vec4(c.rgb*c.a*vGlow,1.);}'})); flames.name = 'small flames'; flames.frustumCulled = false; flames.renderOrder = 7; g.add(flames);
  const warm = canvas(128, 128, q => { const s = q.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, 'rgba(255,190,96,.9)'); s.addColorStop(.35, 'rgba(255,146,50,.34)'); s.addColorStop(1, 'rgba(255,110,24,0)'); q.fillStyle = s; q.fillRect(0, 0, 128, 128); }), add = {transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false};
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: warm, ...add, opacity: .3})), pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: warm, ...add, opacity: .3, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -30})); halo.position.y = .2; halo.scale.setScalar(1.5); pool.position.y = .05; g.add(halo, pool);
  const look = new THREE.Raycaster(); let t = 0, up = 0; return {g, /** How high the stones are at this place. */ top(px, pz) { look.set(new THREE.Vector3(px, y + 2, pz), new THREE.Vector3(0, -1, 0)); return look.intersectObject(bed)[0]?.point.y ?? y; }, flare() { up = 1; }, step(dt, scale) { t += dt; up = Math.max(0, up - dt * .9); const f = .88 + .08 * Math.sin(t * 9) + .06 * Math.sin(t * 23 + 1); flames.material.uniforms.uTime.value = t; flames.material.uniforms.uUp.value = up; flames.material.uniforms.uScale.value = scale; glowing.material.color.setScalar(.92 + .16 * Math.sin(t * 2.1) + .5 * up); halo.material.opacity = .34 * f + .2 * up; pool.material.opacity = .32 * f + .15 * up; }};
}

export function createMarroni(c) {
  const {THREE, V, forest, world, D, cam, fox, ui, sound, ground, fit} = c, home = world.neighbours.hedgehog.at, F = {x: FIRE[0], z: FIRE[1], y: ground(...FIRE)}, igel = {x: home[0], z: home[1], y: ground(...home) + .01, yaw: 0, state: {rest: 'happy'}}, mine = chestnut(THREE), his = chestnut(THREE);
  const SEAT = [F.x - .52, F.z - .84], NEAR = [lerp(home[0], F.x - .52, .765), lerp(home[1], F.z - .84, .765)], STONE = V(F.x - .22, F.y, F.z - .3), HIS = V(F.x + .25, F.y, F.z - .29), tall = () => forest.camera.aspect < 1, me = {phase: 'off', home: [...SEAT, Math.atan2(F.x - SEAT[0], F.z - SEAT[1])]}; let fire = null, heat = 0, open = 0, steam = 0, air = 0, stare = 0, v = V();
  const shots = {
    give: () => fit([V(home[0] + .3, igel.y + 1.0, home[1]), V(SEAT[0] - .42, F.y + 1.66, SEAT[1]), V(F.x - .5, F.y, F.z + .42), V(F.x + .5, F.y, F.z + .42)], tall() ? [-.1, .42, 1] : [-.1, .34, 1], .97, tall() ? .07 : 0),
    sit: () => fit([V(home[0] + .3, igel.y + .95, home[1]), V(SEAT[0] - .4, F.y + 1.42, SEAT[1]), V(F.x - .5, F.y + .05, F.z + .44), V(F.x + .5, F.y + .05, F.z + .44)], tall() ? [-.08, .5, 1] : [-.1, .4, 1], .97, tall() ? .09 : 0),
    near: () => fit([V(F.x - .5, F.y + .42, F.z - .3), V(F.x + .48, F.y + .42, F.z - .3), V(F.x - .4, F.y + .05, F.z + .36), V(F.x + .4, F.y + .05, F.z + .36), ...(tall() ? [V(SEAT[0] - .3, F.y + 1.3, SEAT[1]), V(home[0] + .2, F.y + .7, home[1])] : [V(SEAT[0], F.y + 1.36, SEAT[1]), V(home[0], F.y + .8, home[1])])], tall() ? [-.06, .56, 1] : [-.08, .5, 1], .98, tall() ? .1 : 0),
    face: () => fit([V(SEAT[0] - .45, F.y + 1.46, SEAT[1]), V(SEAT[0] + .5, F.y + 1.46, SEAT[1]), V(F.x - .4, F.y + .1, F.z), ...(tall() ? [] : [V(home[0] + .24, igel.y + .95, home[1])])], tall() ? [.12, .24, 1] : [.04, .26, 1], .96, tall() ? .05 : 0),
  };
  const lie = (o, at, yaw) => { o.position.copy(at); o.position.y -= .005; o.rotation.set(.25, yaw, 0); }, seated = (reach, warm = 1, rest = 'happy', more = {}) => { fox.state = {action: 'trick', trick: 'fireside', u: {k: 1, reach, warm}, rest, ...more}; };
  const at = (who, p, h) => ({yaw: clamp(c.turned(who.yaw, Math.atan2(p.x - who.x, p.z - who.z)), -.7, .7), pitch: clamp(Math.atan2(who.y + h - p.y, Math.hypot(p.x - who.x, p.z - who.z)) - .2, -.2, .7)});

  function* give() {
    yield* c.gift({id: 'hedgehog', friend: igel, thing: mine.g, lay: lie, sit: 1, up: 1, glad: .35}); mine.g.rotation.order = 'XYZ';
    // a blink, and he sits at the fire with the Marroni in his paw
    yield* c.dip(() => { c.place(...SEAT); fox.yaw = Math.atan2(F.x - fox.x, F.z - fox.z) - .3; igel.yaw = Math.atan2(F.x - igel.x, F.z - igel.z) + .3; D.play(c.toPaw(mine.g, 1, .01, [1.15, 0, 0], [0, 0, .02])); forest.foxGear.raise(1); c.cut(shots.sit()); me.phase = 'ready'; watch('ready', () => { seated(0, 0, 'curious'); fox.state.lookAt = at(fox, STONE, 1.1); }); });
    yield* c.turn({at: () => v.copy(STONE).setY(STONE.y + .03).clone(), hint: .2}); yield* lay();
  }
  /** As long as this phase lasts, Fuchs does this and Igel looks into the fire. */
  const watch = (phase, does) => D.play((function* () { while (me.phase === phase) { does(); igel.state = {rest: stare > .05 ? 'surprised' : 'happy', lookAt: at(igel, STONE, .6)}; yield null; } })());
  const spot = () => V(mine.g.position.x, mine.g.position.y + .06, mine.g.position.z), smoke = k => { if (Math.random() < D.dt * k) c.mist.emit(v.copy(STONE).setY(mine.g.position.y + .1), {size: .07, k: .22}); };
  /** It cracks: a bang, sparks, and both of them start. */
  const crack = n => { sound('twig', .9 + n * .3); sound('crackle', .5); fire.flare(); for (let k = 0; k < 5; k++) c.mist.emit(v.copy(STONE).setY(STONE.y + .08), {size: .09, k: .32, v: [0, .4, 0]}); D.play(D.over(.5, u => { stare = 1 - u; })); };
  const opens = (to, secs) => { const from = open; return D.over(secs, u => { open = lerp(from, to, u); mine.set(open, heat); }, ease.out); };
  /** Onto the warm stone: it gets darker and cracks for the first time. Then it is her turn to turn it over. */
  function* lay() {
    me.phase = 'lay'; forest.foxGear.raise(0); D.play(c.glide(shots.near, 1.3)); yield* D.over(.34, u => { seated(u, 0, 'curious'); }); forest.scene.attach(mine.g); const a = mine.g.position.clone(), q = mine.g.quaternion.clone(), b = new THREE.Quaternion().setFromEuler(new THREE.Euler(.1, .5, .12)); yield* D.over(.2, u => { mine.g.position.lerpVectors(a, STONE, u); mine.g.quaternion.slerpQuaternions(q, b, u); }); sound('stone', .08);
    me.phase = 'roast'; let back = 0; watch('roast', () => { back = Math.min(1, back + D.dt / .4); smoke(open ? 9 : 3); fox.state = {action: 'trick', trick: 'fireside', u: {k: 1, reach: 1 - soft(back), warm: soft(back)}, rest: stare > .05 ? 'surprised' : 'curious', lookAt: at(fox, STONE, 1.1)}; });
    D.play(D.over(2.4, u => { heat = u; mine.set(open, heat); his.set(.9 * soft((u - .55) / .3), .55 + .45 * u); }, u => u)); yield .95; crack(0); D.play(opens(.18, .3)); yield* c.quick(leap(STONE, .05, 0)); yield .25;
    yield* c.turn({at: spot, hint: .1}); crack(1); D.play((function* () { yield .3; yield* opens(1, .55); })()); yield* c.quick(leap(STONE, .3, 1)); sound('stone', .1); crack(.4); yield .5;
    yield* c.turn({at: spot, hint: .1}); yield* take();
  }
  /** From the stone into the air and down again, as high as `high`, with so many turns. */
  function* leap(p, high, turns) { const r0 = mine.g.rotation.x; yield* D.over(2 * Math.sqrt(2 * high / 9.8), u => { mine.g.position.y = p.y + 4 * high * u * (1 - u); mine.g.rotation.x = r0 + turns * TAU * u; }, u => u); mine.g.rotation.x = r0; mine.g.position.y = p.y; }
  /** Out of the fire, from paw to paw, and then her breath. */
  function* take() {
    me.phase = 'take'; D.play(c.glide(shots.face, 1.2)); yield* D.over(.34, u => seated(u, 1 - u, 'happy')); const a = mine.g.position.clone(), right = V(), flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(.2, fox.yaw, 0)), qa = mine.g.quaternion.clone(); steam = 1;
    yield* D.over(.26, u => { seated(1 - u, 0, 'happy'); right.copy(c.pawsOf('fox', 1)); mine.g.position.lerpVectors(a, right.setY(right.y + .04), u); mine.g.quaternion.slerpQuaternions(qa, flat, u); }); sound('pop', .3);
    for (let k = 0; k < 4; k++) { const to = k % 2 ? 1 : 0; yield* c.quick(D.over(.29, u => { fox.state = {action: 'trick', trick: 'toohot', u: k + u * .999, rest: 'surprised'}; const p = c.pawsOf('fox', 1 - to), q = c.pawsOf('fox', to); mine.g.position.lerpVectors(p, q, u); mine.g.position.y += .045 + Math.sin(u * Math.PI) * .2; mine.g.rotation.set(.2 + Math.sin(u * Math.PI) * .5, fox.yaw, (to ? -1 : 1) * Math.sin(u * Math.PI) * .4); }, u => u)); sound('pop', .12); }
    const p0 = mine.g.position.clone(); yield* D.over(.24, u => { cool(0, 0, 0, 'happy'); const p = c.inBoth(); if (p) mine.g.position.lerpVectors(p0, p, u); }); me.phase = 'blow'; air = 0; D.play((function* () { while (me.phase === 'blow') { cool(air, 0, 0, air ? 'happy' : 'curious'); rest(); yield null; } })());
    for (let k = 0; k < 2; k++) { yield* c.turn({at: spot, hint: k ? .35 : .1}); yield* puff(1 - (k + 1) / 2); }
    // now it is just right: three bites, and Igel eats his
    me.phase = 'eat'; D.play(meal()); yield* D.over(.3, u => { cool(0, u, 0, 'happy'); rest(); }); for (let b = 1; b <= 3; b++) { sound('crunch', .5); mine.bite(b < 3 ? b : 4); yield* D.over(.56, u => { cool(0, 1 - .3 * soft(u * 3), 1, u < .22 ? 'delighted' : b < 3 ? 'chew' : 'bliss'); rest(); }, u => u); }
    D.play(c.glide(shots.sit, 1.3)); D.play(c.quick(burns(mine.g, V(F.x - .03, F.y + .085, F.z - .05)))); yield* D.over(.5, u => { seated(Math.sin(u * Math.PI) * .5, 1, 'happy'); });
    let w = 0; while (w < 1) { w += D.dt; fox.state = {action: 'trick', trick: 'fireside', u: {k: 1, reach: 0, warm: 1}, rest: 'bliss'}; yield null; } me.phase = 'end'; yield* c.finish(me.home);
  }
  /** Igel takes his from the stone in both paws, eats it in three bites, and throws the shell into the fire. */
  function* meal() {
    yield* D.over(.35, u => { igel.state = {action: 'gesture', gesture: 'present', u: u * .9}; }); const o = his.g, from = o.position.clone(), q0 = o.quaternion.clone(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(.3, igel.yaw, 0)), hold = k => { const p = c.pawsOf('hedgehog'); if (p) { p.y += .012; o.position.lerpVectors(from, p, k); o.quaternion.slerpQuaternions(q0, q1, k); } };
    yield* D.over(.22, u => { igel.state = {action: 'gesture', gesture: 'present', u: .9}; hold(u); }); sound('pop', .15); yield* D.over(.35, u => { igel.state = {action: 'gesture', gesture: 'nibbles', u}; hold(1); });
    for (let b = 1; b <= 3; b++) { his.bite(b < 3 ? b : 4); sound('crunch', .22); let t = 0; while (t < .5) { t += D.dt; igel.state = {action: 'gesture', gesture: 'nibbles', u: 1}; hold(1); yield null; } }
    D.play(c.quick(burns(o, V(F.x + .11, F.y + .085, F.z - .02)))); yield* D.over(.5, u => { igel.state = {action: 'gesture', gesture: 'present', u: Math.sin(u * Math.PI) * .5}; }); igel.state = {rest: 'happy'};
  }
  /** An empty shell flies into the embers, and lies there. */
  function* burns(o, e) { const s = o.position.clone(), T = .46, x0 = o.rotation.x; yield* D.over(T, u => { const t = u * T; o.position.lerpVectors(s, e, u); o.position.y = s.y + (e.y - s.y) * u + 4.9 * t * (T - t); o.rotation.x = x0 + u * 5.2; }, u => u); o.position.copy(e); fire.flare(); sound('crackle', .7); }
  let chews = 0; const cool = (puff, up, chew, rest) => { chews += (chew - chews) * Math.min(1, D.dt * 9); fox.state = {action: 'trick', trick: 'coolit', u: {puff, up, chew: chews}, rest}; }, rest = () => { const p = c.inBoth(); if (p) { mine.g.position.copy(p); mine.g.rotation.set(.25, fox.yaw, 0); } if (steam > 0 && Math.random() < D.dt * 16 * steam) c.mist.emit(v.copy(mine.g.position).setY(mine.g.position.y + .09), {size: .06, k: .26 * steam}); };
  /** One breath, in and out: the steam flies away over the Marroni. */
  function* puff(left) { sound('blow', .55); const s = Math.sin(fox.yaw), k = Math.cos(fox.yaw); let out = false; yield* D.over(.80, u => { air = u; if (u > .42 && !out) { out = true; steam = left; for (let i = 0; i < 9; i++) c.mist.emit(v.copy(mine.g.position).add(V(s * .04, .1, k * .04)), {v: [s * 1.5, .1, k * 1.5], size: .1, k: .26, life: .8, spread: .06}); } }, u => u); air = 0; }

  return Object.assign(me, {
    shots, F, SEAT, STONE, mine, his,
    start() {
      this.stop(); if (!fire) { fire = hearth(c, F.x, F.z); fire.g.updateMatrixWorld(true); for (const p of [STONE, HIS]) p.y = fire.top(p.x, p.z) - .004; } forest.scene.add(fire.g, his.g); forest.timeOfDay(1.05, true); me.phase = 'give'; mine.fresh(); his.fresh(); his.set(0, .55); his.g.visible = mine.g.visible = true; his.g.position.copy(HIS); his.g.rotation.set(.1, -.7, -.1); heat = open = steam = air = stare = 0; forest.foxGear.hold(null);
      forest.teleport(51.6, 43.8); igel.yaw = Math.atan2(SEAT[0] - home[0], SEAT[1] - home[1]); c.enter({at: [...NEAR, igel.yaw + Math.PI], friends: {hedgehog: igel}, clear: [F.x, F.z, .95, 1.9]}); cam.k = 1; c.snap(); c.cut(shots.give()); forest.redrawShadows(); D.play(give());
    },
    stop() { me.phase = 'off'; fire?.g.removeFromParent(); mine.g.removeFromParent(); his.g.removeFromParent(); c.mist.clear(); },
    step(dt) { if (fire?.g.parent) fire.step(dt, (ui.height?.() || 600) / (2 * Math.tan(THREE.MathUtils.degToRad(forest.camera.fov / 2))) * (window.devicePixelRatio > 1 ? 1.5 : 1)); },
    resize() { const s = {give: shots.give, ready: shots.sit, lay: shots.near, roast: shots.near, take: shots.face, blow: shots.face, eat: shots.face}[me.phase]; if (s && cam.k >= 1) c.cut(s()); },
  });
}
