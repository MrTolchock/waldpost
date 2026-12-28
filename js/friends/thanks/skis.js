/* The Steinbock lends Fuchs his skis, and already he stands on top of the snow with them: down once. Her finger leads him, without it he
   swings by himself; at the bottom he looks back at the line that she has drawn into the snow. */
import {TRICKS} from '../characters3d.js';
import {GESTURES} from '../gestures.js';
import {arm, bend} from '../fox-gear.js';
import {shape, painted} from '../world/secrets/common.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k));
Object.assign(TRICKS, {
  /* On skis: low in the knees, the paws out to the sides. u: {pitch: how steep it goes down, lean: into the turn, turn: where it goes, low, wild} */
  ski(p, u, t) {
    const k = u.low; p.root.rotation.x = u.pitch; p.root.rotation.z = -u.lean; if (p.body) p.body.position.y -= .075 * k; p.legs.forEach((l, i) => { l.rotation.x = -.42 * k; l.rotation.z += (i ? 1 : -1) * .06; }); bend(p, .3 * k); p.legs.forEach(l => { l.rotation.x += .1 * k; });
    for (const i of [0, 1]) arm(p, i, -.7 + (i ? 1 : -1) * u.lean * .5, 1.05 + (i ? -1 : 1) * u.lean * .7 + Math.sin(t * 5 + i * 2) * .05 * u.wild, .4 + .6 * k); if (p.head) { p.head.rotation.x -= .22 * k + u.pitch * .35; p.head.rotation.y += u.turn * .35; p.head.rotation.z += u.lean * .55; }
    if (p.tail) { p.tail.rotation.y += -u.turn * .5 + Math.sin(t * 4) * .1; p.tail.rotation.x += .2 * k; } p.ears.forEach(e => { e.rotation.x -= .4 * u.wild; });
  },
  // both paws high up for what is handed down to him, on tiptoe; u: how far
  reachhigh(p, u) { const k = soft(u); for (const i of [0, 1]) arm(p, i, -2.35, .1, k); if (p.head) p.head.rotation.x -= .34 * k; if (p.body) p.body.rotation.x -= .05 * k; p.root.position.y += .06 * k; },
  // a long thing in both paws: u.k 0 high above his head, 1 before his chest
  holdlong(p, u, t) { for (const i of [0, 1]) arm(p, i, lerp(-2.35, -1.35, u.k), .1, 1); if (p.head) { p.head.rotation.x += lerp(-.34, .14, u.k); p.head.rotation.y += Math.sin(t * 2.4) * .22 * u.k; } if (p.tail) p.tail.rotation.y += Math.sin(t * 12) * .4 * u.k; },
});
// Something held out in both paws, u: how low he bows to a bigger or smaller one; and the same held before the breast. Some have paws that point forward already (Igel, Maus …), others let them hang.
const hangs = (g, i) => { const p = g.paws?.[i]; return p ? Math.atan2(p.z, -p.y) : .15; }, holds = (g, u) => { for (const i of [0, 1]) g.arm(i, hangs(g, i) - 1.10 - .55 * u, .06, 1); };
GESTURES.present = [1, (g, u) => { holds(g, u); g.bow(.62 * u); g.head.rotation.x += .1 * u; return 'friendly'; }];
GESTURES.shows = [1, (g, u, t) => { holds(g, 0); g.head.rotation.z += Math.sin(t * 2) * .05; return 'proud'; }];

const LONG = 1.16, WIDE = .1, TOP = {x: 80.2, z: -92.9}, STOP = -78.4;
/* how wide the snow is free, from the top down: [z, from x, to x] (stones stick out of it between z -82 and -79 from x 79.6 on);
   and the turns he makes by himself */
const FREE = [[-94, 75, 83], [-90, 74.6, 83.4], [-88, 74.6, 83.2], [-86, 75.4, 82], [-84, 75.8, 80.6], [-82.6, 76, 79.3], [-79, 74.4, 79.3], [-77.8, 73.5, 80.6], [-75, 73, 82]], TURNS = [[-93, 80.2], [-90.6, 77.2], [-87.2, 82.2], [-83.6, 77.1], [-80.6, 79.1], [-78, 77.2], [-75, 77.6]];
const along = (list, z, i) => { let k = 0; while (k < list.length - 2 && z > list[k + 1][0]) k++; const a = list[k], b = list[k + 1], u = clamp((z - a[0]) / (b[0] - a[0])); return lerp(a[i], b[i], i === 1 && list === TURNS ? soft(u) : u); };

/** One ski, its middle at the origin, its tip towards +z: light wood, a red line, a leather loop for the foot. */
function skiShape(THREE) {
  const g = new THREE.BoxGeometry(WIDE, .02, LONG, 6, 1, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getZ(i) / LONG + .5, a = clamp((t - .86) / .14), b = clamp((.05 - t) / .05), k = Math.sqrt(1 - a * a * .97) * (1 - .22 * b * b), up = clamp((t - .78) / .22); p.setX(i, p.getX(i) * k * (.92 + .16 * (t - .5) ** 2 * 4)); p.setY(i, p.getY(i) * (1 - .35 * up) + up * up * .15 + .01); } g.computeVertexNormals();
  const wood = (x, y, z) => { const t = z / LONG + .5, grain = .5 + .5 * Math.sin(x * 260 + Math.sin(z * 9) * 1.4); return Math.abs(x) < .011 && t > .06 && t < .84 ? '#c02c22' : t > .84 && t < .875 ? '#c02c22' : grain > .72 ? '#e0bb80' : '#f0d3a0'; };
  return shape([[g, wood], [new THREE.TorusGeometry(.055, .0125, 8, 18, Math.PI).scale(1, .95, 1.9).translate(0, .02, .03), '#6b4226'], [new THREE.BoxGeometry(.085, .008, .2).translate(0, .024, -.03), '#7a4a28']]);
}

export function createSkis(c) {
  const {THREE, V, forest, world, D, cam, fox, ui, sound, fit} = c, T = world.terrain, ground = c.ground, X = V(1, 0, 0), v = V(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const geo = skiShape(THREE), skis = [0, 1].map(i => { const m = new THREE.Mesh(geo, painted()); m.name = 'ski'; m.frustumCulled = false; m.userData.i = i; return m; }), pair = new THREE.Group(), snow = new THREE.Group(); pair.name = 'the pair of skis'; snow.name = 'the ride'; const goat = {x: 75.62, y: 12.86, z: -55.92, yaw: 0, drop: 1.35, state: {rest: 'proud'}};
  let phase = 'off', run = null, finger = null; const me = {get phase() { return phase; }, set phase(p) { phase = p; }, get brisk() { return phase === 'ride'; }, home: null};

  /* ---------- the posts beside the trail stand where mountain-life.js puts them; nobody rides through one ---------- */
  const posts = (() => { const out = [[84.6, -91.6, .7], [85.5, -79.8, .8]]; for (const tr of T.trails) { let last = null; for (let k = 1; k < tr.samples.length - 1; k++) { const p = tr.samples[k], n = tr.samples[k + 1]; if (T.snow(p.x, p.z) < .3 || last && Math.hypot(p.x - last.x, p.z - last.z) < 5.5) continue; last = p; const l = Math.hypot(n.x - p.x, n.z - p.z) || 1; out.push([p.x - (n.z - p.z) / l * (tr.w / 2 + .3), p.z + (n.x - p.x) / l * (tr.w / 2 + .3), .12]); } } return out.filter(p => p[0] > 70 && p[0] < 90 && p[1] < -70); })();

  /* ---------- the track: two fine grooves ---------- */
  const MAX = 420, grooves = [0, 1].map(() => { const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(MAX * 4 * 3), 3), edge = new Float32Array(MAX * 4), idx = []; for (let i = 0; i < MAX; i++) { edge.set([-1, -.45, .45, 1], i * 4); if (i) for (let j = 0; j < 3; j++) { const a = (i - 1) * 4 + j, b = a + 4; idx.push(a, a + 1, b, a + 1, b + 1, b); } } g.setAttribute('position', pos); g.setAttribute('edge', new THREE.BufferAttribute(edge, 1)); g.setIndex(idx); g.setDrawRange(0, 0); return {g, pos, n: 0, last: null}; });
  const groove = new THREE.ShaderMaterial({name: 'track of a ski', transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'attribute float edge;varying float vE;void main(){vE=edge;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float vE;void main(){float e=abs(vE),deep=1.-smoothstep(.3,.62,e),rim=smoothstep(.5,.72,e)*(1.-smoothstep(.72,1.,e));vec3 c=mix(vec3(1.),vec3(.50,.62,.80),deep);gl_FragColor=vec4(c,max(deep*.72,rim*.55));\n#include <colorspace_fragment>\n}'});
  for (const t of grooves) { const m = new THREE.Mesh(t.g, groove); m.frustumCulled = false; m.name = 'track of a ski'; snow.add(m); }
  /** The drawn snow spans a dip in straight pieces, so it lies a little higher there than the calculated ground. */
  const drawn = (x, z, s = .3) => Math.max(ground(x, z), (ground(x - s, z) + ground(x + s, z)) / 2, (ground(x, z - s) + ground(x, z + s)) / 2);
  function mark(t, x, z, yaw, wide) { if (t.last && Math.hypot(x - t.last[0], z - t.last[1]) < .1 || t.n >= MAX) return; t.last = [x, z]; const rx = Math.cos(yaw), rz = -Math.sin(yaw); [-1, -.45, .45, 1].forEach((e, j) => { const w = e * wide, a = x + rx * w, b = z + rz * w; t.pos.setXYZ(t.n * 4 + j, a, drawn(a, b) + .032, b); }); t.n++; t.pos.needsUpdate = true; t.g.setDrawRange(0, Math.max(0, t.n - 1) * 18); }

  /* ---------- the snow that flies from the edges ---------- */
  const FLAKES = 220, bits = Array.from({length: FLAKES}, () => ({life: 0, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, s: 0})), fp = new THREE.BufferAttribute(new Float32Array(FLAKES * 3), 3), fk = new THREE.BufferAttribute(new Float32Array(FLAKES * 2), 2), fg = new THREE.BufferGeometry(); fg.setAttribute('position', fp); fg.setAttribute('kind', fk);
  const spray = new THREE.Points(fg, new THREE.ShaderMaterial({name: 'spray of snow', transparent: true, depthWrite: false, uniforms: {px: {value: 900}}, vertexShader: 'attribute vec2 kind;uniform float px;varying float vA;void main(){vA=kind.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=kind.x*px*projectionMatrix[1][1]*.5/max(.2,-p.z);}', fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.2,1.,d))*vA;if(a<.01)discard;gl_FragColor=vec4(vec3(1.,1.,1.),a);\n#include <colorspace_fragment>\n}'})); spray.name = 'spray of snow'; spray.frustumCulled = false; snow.add(spray); let nextBit = 0;
  function fling(x, y, z, u, up, w, size) { const b = bits[nextBit = (nextBit + 1) % FLAKES]; Object.assign(b, {life: .45 + Math.random() * .4, x, y, z, u, v: up, w, s: size}); b.full = b.life; }
  function flakes(dt) { for (let i = 0; i < FLAKES; i++) { const b = bits[i]; if (b.life > 0) { b.life -= dt; b.v -= 5.2 * dt; b.u *= 1 - dt * 1.4; b.w *= 1 - dt * 1.4; b.x += b.u * dt; b.y += b.v * dt; b.z += b.w * dt; if (b.v < 0 && b.y < ground(b.x, b.z) + .02) b.life = 0; } fp.setXYZ(i, b.x, b.y, b.z); fk.setXY(i, b.life > 0 ? b.s * (1.5 - .6 * b.life / b.full) : 0, b.life > 0 ? .85 * Math.min(1, b.life / b.full * 1.6) : 0); } fp.needsUpdate = fk.needsUpdate = true; spray.material.uniforms.px.value = (ui.height?.() || 600) * (window.devicePixelRatio > 1 ? 1.5 : 1); }


  /* ---------- the skis: on the snow, in paws, on the back ---------- */
  const F = V(), R = V(), U = V();
  /** Flat on the snow at (x, z), the tip towards `yaw`, tilted onto its edge. */
  function flat(ski, x, z, yaw, edge = 0) { const fx = Math.sin(yaw), fz = Math.cos(yaw), d = .4, e = .1, a = ground(x + fx * d, z + fz * d), b = ground(x - fx * d, z - fz * d), side = ground(x + fz * e, z - fx * e) - ground(x - fz * e, z + fx * e); F.set(fx * 2 * d, a - b, fz * 2 * d).normalize(); R.set(fz * 2 * e, side, -fx * 2 * e).normalize(); U.crossVectors(F, R).normalize(); R.crossVectors(U, F); q.setFromAxisAngle(F, edge); R.applyQuaternion(q); U.applyQuaternion(q); m4.makeBasis(R, U, F); const y = Math.max(ground(x, z), (a + b) / 2) + .018; ski.quaternion.setFromRotationMatrix(m4); ski.position.set(x, y, z); return y; }
  const bundle = () => { for (const s of skis) { s.position.set(s.userData.i ? .062 : -.062, 0, 0); s.rotation.set(0, 0, 0); s.scale.setScalar(1); pair.add(s); } pair.position.set(0, 0, 0); pair.rotation.set(0, 0, 0); pair.scale.setScalar(1); return pair; };
  const mid = (rig, off) => { const a = rig.parts.arms; if (!a?.[1]) return null; const p = a[0].localToWorld(V(-off[0], off[1], off[2])), r = a[1].localToWorld(V(...off)); return p.add(r).multiplyScalar(.5); }, foxPaws = () => mid(forest.foxRig, [.034, -.235, .075]), goatPaws = () => mid(forest.friendRig('ibex'), [.03, -.2, .09]);

  /* ---------- the pictures ---------- */
  const tall = () => forest.camera.aspect < 1, near = () => ({x: fox.x, y: fox.y, z: fox.z});
  const shots = {
    give: () => { const y = ground(...MEET); return fit([V(74.9, y + (tall() ? 3.5 : 3.75), -56), V(74.7, y + 1, -56), V(76.5, y - .05, -54.9), V(77.75, y + .6, -55), ...(tall() ? [] : [V(79.3, y + 2, -56)])], tall() ? [-.06, .06, 1] : [.02, .05, 1], .94); },
    out: () => { const p = near(), k = tall() ? 1.25 : 1; return {p: V(p.x - 1.75 * k, p.y + .6, p.z + 3.2 * k), l: V(p.x - .02, p.y + 1.08 + (tall() ? .15 : 0), p.z)}; },
    ride: () => { const d = tall() ? 6.2 : 5.3, x = run.cx, z = run.cz + d, y = Math.max(run.cy + .75, ground(x, z) + 1.05); return {p: V(x + (run.cx - 80) * .12, y, z), l: V(run.cx, run.cy + 1.02 + (tall() ? .35 : .2), run.cz)}; },
    line: () => { const p = near(); return fit([V(80.2, ground(80.2, -93.2) + 2.2, -93.2), V(77, ground(77, -86) + .2, -86), V(83.4, ground(83.4, -86) + .2, -86), V(p.x - 1.2, p.y - .5, p.z), V(p.x + 1.2, p.y - .5, p.z)], [-.05, .2, 1], .92); },
  };

  /* ---------- 1. the Steinbock hands them down ---------- */
  const MEET = [76.66, -55.2], upright = new THREE.Quaternion().setFromAxisAngle(X, -Math.PI / 2);
  function* give() {
    forest.scene.add(bundle()); let holder = goatPaws; D.play((function* () { while (holder) { const p = holder(); if (p) { pair.position.copy(p); pair.position.y -= .04; pair.quaternion.copy(upright); } yield null; } })());
    goat.state = {action: 'gesture', gesture: 'present', u: .6}; sound('pop', .25); yield* D.all(D.over(.45, u => { goat.state = {action: 'gesture', gesture: 'present', u: .6 + .4 * u}; }), c.pose('reachhigh', .45, 'happy')); const a = goatPaws(), b = foxPaws(); holder = null;
    yield* D.over(.3, u => { const p = goatPaws() || a, r = foxPaws() || b; if (p && r) { pair.position.lerpVectors(p, r, u); pair.position.y -= .04; } fox.state = {action: 'trick', trick: 'reachhigh', u: 1, rest: 'delighted'}; }); sound('hollow', .3); holder = foxPaws;
    D.play(D.over(.45, u => { goat.state = u < 1 ? {action: 'gesture', gesture: 'present', u: 1 - u} : {rest: 'happy'}; })); yield* D.over(.3, u => { fox.state = {action: 'trick', trick: 'holdlong', u: {k: u}, rest: 'delighted'}; }); yield* D.over(.5, () => { fox.state = {action: 'trick', trick: 'holdlong', u: {k: 1}, rest: 'delighted'}; }, u => u); holder = null;
    yield* D.over(.18, u => ui.fade?.(u)); yield* top();
  }
  /* ---------- 2. a blink, and he stands on top of the snow with the skis on ---------- */
  function* top() {
    c.free(); forest.teleport(TOP.x, TOP.z); c.place(TOP.x, TOP.z, 0); c.enter({at: [TOP.x, TOP.z, 0]}); cam.k = 1; c.snap(); for (const s of skis) { forest.scene.add(s); s.scale.setScalar(1); } skis.forEach((s, i) => flat(s, fox.x + (i ? .15 : -.15), fox.z + .08, 0)); fox.y = fox.floor + .035;
    run = {x: fox.x, z: fox.z, yaw: 0, w: 0, v: 0, lean: 0, pitch: slope(fox.x, fox.z, 0), t: 0, cx: fox.x, cy: fox.y, cz: fox.z, beat: 0, stop: false}; const stand = k => { fox.state = {action: 'trick', trick: 'ski', u: {pitch: slope(fox.x, fox.z, 0) * .35, lean: Math.sin(k * 1.4) * .03, turn: Math.sin(k * .8) * .5, low: .55, wild: 0}, rest: 'happy'}; }; stand(0); c.cut(shots.out());
    let n = 0; while (forest.build(12) && n++ < 200) yield null; yield null; yield null; forest.redrawShadows(); phase = 'ready'; D.play((function* () { let k = 0; while (phase === 'ready') { k += D.dt; stand(k); yield null; } })()); D.play(D.over(.3, u => ui.fade?.(1 - u))); sound('gust', .4);
    // her finger on the snow before him: he goes, and he goes where it goes
    const from = V(), to = V(); yield* c.turn({kind: 'drag', at: () => from.set(fox.x, fox.y + .62, fox.z + .2), to: () => to.set(TOP.x + .52, ground(TOP.x + .52, TOP.z + .5) + .06, TOP.z + .5), hint: .2, follow: (x, y) => { c.touch({x, y}); lead(x); }}); yield* ride();
  }
  /** How steep it goes down along `yaw` (rad). */
  const slope = (x, z, yaw) => { const d = .5, a = Math.sin(yaw) * d, b = Math.cos(yaw) * d; return Math.atan((ground(x - a, z - b) - ground(x + a, z + b)) / (2 * d)); };
  /* ---------- 4. down ---------- */
  /** One small step of the ride: he turns towards where he wants to go, and the hill pulls. */
  function glideOn(dt) {
    const r = run, left = Math.max(along(FREE, r.z, 1), along(FREE, r.z + 1.4, 1)) + .35, right = Math.min(along(FREE, r.z, 2), along(FREE, r.z + 1.4, 2)) - .35, ahead = r.z + 1.9; let to = finger !== null ? finger : along(TURNS, ahead, 1);
    // round a post, never through it: on which side he passes is settled well before, and there he keeps an arm's length away
    for (const p of posts) { const dz = p[1] - r.z; if (dz < -.6 || dz > 4.4) { p.side = 0; continue; } if (!p.side) { const x = lerp(r.x, to, clamp(dz / 1.9)); p.side = x >= p[0] ? 1 : -1; const gap = p[2] + .7; if (p.side > 0 ? p[0] + gap > right + .35 : p[0] - gap < left - .35) p.side *= -1; } const gap = p[2] + .7; if ((to - p[0]) * p.side < gap) to = lerp(to, p[0] + p.side * gap, 1 - clamp((dz - 2.6) / 1.8)); }
    to = clamp(to, left, right); let want = clamp(Math.atan2(to - r.x, finger !== null ? 1.5 : 1.75), -1.12, 1.12);
    if (r.stop) want = r.stop * 1.5; const w = clamp((want - r.yaw) * (r.stop ? 4.2 : 3.1), -2.3, 2.3); r.w += (w - r.w) * Math.min(1, dt * 7); r.yaw += r.w * dt; const s = slope(r.x, r.z, r.yaw), pull = 9.8 * Math.sin(s) * .46; r.v = Math.max(r.stop ? 0 : Math.min(1.1, r.t * 2.6), r.v + (pull - .2 * r.v * r.v - Math.abs(r.w) * .35 - (r.stop ? 3.4 : 0)) * dt);
    r.x += Math.sin(r.yaw) * r.v * dt; r.z += Math.cos(r.yaw) * r.v * dt; r.x += clamp(clamp(r.x, along(FREE, r.z, 1), along(FREE, r.z, 2)) - r.x, -dt * 3, dt * 3); r.t += dt; r.lean += (clamp(r.w * r.v * .075, -.42, .42) - r.lean) * Math.min(1, dt * 6); r.pitch += (s - r.pitch) * Math.min(1, dt * 7);
    const bite = Math.abs(r.w) * r.v, rx = Math.cos(r.yaw), rz = -Math.sin(r.yaw), way = Math.sign(r.w), plough = r.stop ? .1 : .035; let y = 0;
    skis.forEach((ski, i) => { const o = (i ? .15 : -.15), lead = .08 + way * (i ? -1 : 1) * Math.min(.09, bite * .02), x = r.x + rx * o + Math.sin(r.yaw) * lead, z = r.z + rz * o + Math.cos(r.yaw) * lead; y += flat(ski, x, z, r.yaw + (i ? -1 : 1) * plough, r.lean * 1.1) / 2; mark(grooves[i], x - Math.sin(r.yaw) * .4, z - Math.cos(r.yaw) * .4, r.yaw, .075 + Math.min(.11, Math.max(0, bite - 1.2) * .028)); });
    const outer = way > 0 ? -1 : 1; r.beat += Math.max(0, bite - 1.1) * dt * 26 + (r.stop && r.v > .3 ? dt * 130 : 0); while (r.beat > 1) { r.beat--; const o = outer * (.17 + Math.random() * .1), b = -.35 + Math.random() * .6, x = r.x + rx * o + Math.sin(r.yaw) * b, z = r.z + rz * o + Math.cos(r.yaw) * b, push = .7 + Math.random() * 1.3; fling(x, ground(x, z) + .04, z, rx * outer * push + Math.sin(r.yaw) * r.v * .45, .7 + Math.random() * 1.2, rz * outer * push + Math.cos(r.yaw) * r.v * .45, .05 + Math.random() * .08); }
    Object.assign(fox, {x: r.x, z: r.z, y: y + .02, floor: ground(r.x, r.z), yaw: r.yaw}); fox.state = {action: 'trick', trick: 'ski', u: {pitch: r.pitch * .72, lean: r.lean, turn: clamp(r.w * .5, -1, 1), low: 1, wild: clamp((r.v - 1) / 2.6)}, part: 'down', rest: r.v > 2.6 ? 'delighted' : 'happy'};
    const k = 1 - Math.exp(-dt * 3.4); r.cx += (r.x - r.cx) * k; r.cz += (r.z + Math.cos(r.yaw) * r.v * .28 - r.cz) * (1 - Math.exp(-dt * 5.5)); r.cy += (fox.y - r.cy) * (1 - Math.exp(-dt * 6));
  }
  const small = f => { let left = Math.min(.1, D.dt); while (left > 1e-4) { const d = Math.min(1 / 60, left); f(d); left -= d; } };
  function* ride() {
    phase = 'ride'; forest.scene.add(snow); c.stage.cast = .6; fox.state.rest = 'delighted'; run.v = .7; let hiss = 0; const a = shots.out(); sound('snow', .9);
    while (run.z < STOP && T.snow(run.x, run.z + 2.6) > .8) { small(glideOn); hiss -= D.dt * (.6 + run.v * .2); if (hiss < 0) { hiss = 1; sound('glide', .5 + Math.min(.5, Math.abs(run.w) * .3)); } const k = soft(run.t / 1.4), b = shots.ride(); cam.p.lerpVectors(a.p, b.p, k); cam.l.lerpVectors(a.l, b.l, k); yield null; }
    run.stop = Math.sign(run.w) || 1; if (run.x > 81.5) run.stop = -1; else if (run.x < 75.5) run.stop = 1; sound('snow', 1); while (run.v > .05) { small(glideOn); c.cut(shots.ride()); yield null; } phase = 'down'; finger = null;
    yield* D.over(.3, u => { fox.state = {action: 'trick', trick: 'ski', u: {pitch: run.pitch * .72 * (1 - u), lean: run.lean * (1 - u), turn: 0, low: 1 - u, wild: 0}, part: 'down', rest: 'delighted'}; }); D.play(c.glide(shots.line, 1.9)); yield* c.show('cheer', 1.8, 'delighted');
    // he looks up at the line she has drawn
    yield* c.face(Math.PI * .86 * (run.stop > 0 ? 1 : -1), .5); fox.state = {rest: 'bliss', lookAt: {yaw: 0, pitch: -.4}}; yield 1.3; me.home = [fox.x - .5, fox.z - .1, fox.yaw]; yield* c.finish(me.home);
  }
  /** Behind the last blink the skis stand in the snow beside him; the Steinbock will fetch them. */
  /** He goes where her finger is: the place on the snow beside him, under it. */
  function lead(x) { const w = forest.camera, d = Math.abs(w.position.z - run.z), half = d * Math.tan(THREE.MathUtils.degToRad(w.fov / 2)) * w.aspect; finger = w.position.x + x * half * 1.15; }

  Object.assign(me, {
    get run() { return run; }, posts, skis, pair, shots,
    start() {
      this.stop(); forest.timeOfDay(.35, true); for (const t of grooves) { t.n = 0; t.last = null; t.g.setDrawRange(0, 0); } run = null; finger = null; me.home = null;
      phase = 'give'; forest.teleport(77.4, -54.7); goat.yaw = Math.atan2(MEET[0] - .04 - goat.x, MEET[1] - .02 - goat.z); c.enter({at: [...MEET, Math.atan2(goat.x - MEET[0], goat.z - MEET[1])], friends: {ibex: goat}}); cam.k = 1; c.snap(); c.cut(shots.give()); forest.redrawShadows(); D.play(give());
    },
    stop() { phase = 'off'; pair.removeFromParent(); for (const s of skis) { s.removeFromParent(); s.castShadow = false; } snow.removeFromParent(); },
    press(x) { if (phase !== 'ride' || !run) return false; lead(x); return true; }, drag(x) { if (phase === 'ride' && run) lead(x); }, release() { finger = null; },
    step(dt) { if (snow.parent) flakes(dt); },
    resize() { const s = {give: shots.give, ready: shots.out}[phase]; if (s && cam.k >= 1) c.cut(s()); },
  }); return me;
}
