/* Reh has pressed a bed into the tall grass. It lets itself fall into it and pats the free place beside it; a tap, and Fuchs leaps in too. They
   look at the clouds: whichever she touches becomes at once what one can see in it, a hare, a fish, a fox … and the animal moves. Then a peacock
   butterfly sits down on his nose, until it tickles. */
import {TRICKS} from '../characters3d.js';
import {arm} from '../fox-gear.js';
import {TAU} from '../world/secrets/common.js';
import {peacock} from '../world/secrets/butterfly.js';
import {fbm, rng} from '../world/noise.js';
import {createSky, ANIMALS} from './sky.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k));
Object.assign(TRICKS, {
  /* on his back in the grass, and how he gets there. u: {k: 0 standing … 1 lying, tilt, up, tail: how this figure lies on the ground,
     fly: arms thrown up, point and side, px, py: a paw towards the sky, yaw, pitch: his head, wig: his feet, pat: the left paw pats the grass} */
  lieback(p, u, t) {
    const k = u.k, q = clamp(k); p.root.rotation.x -= (Math.PI / 2 - u.tilt) * k; p.root.position.y += u.up * soft(q * 1.4); for (const i of [0, 1]) { arm(p, i, -.72 + Math.sin(t * 1.6 + i) * .03, -.42, q); arm(p, i, -2.2, 1.0, u.fly || 0); } if (u.point) arm(p, u.side, -1.75 + (u.py || 0), .1 + (u.px || 0), u.point); if (u.pat) arm(p, 0, -.42 - .5 * Math.abs(Math.sin(t * 6.5)), -1.25, u.pat);
    p.legs.forEach((l, i) => { l.rotation.x += (-.2 + Math.sin(t * 2.3 + i * Math.PI) * .13 * (u.wig || 0) - .5 * (u.fly || 0) * q - l.rotation.x) * q; l.rotation.z += (i ? 1 : -1) * .13 * q; });
    if (p.head) { p.head.rotation.x += ((u.pitch || 0) - p.head.rotation.x) * q; p.head.rotation.y += ((u.yaw || 0) - p.head.rotation.y) * q; p.head.rotation.z += (Math.sin(t * .7) * .03 + (u.roll || 0) - p.head.rotation.z) * q; } if (p.tail) { p.tail.rotation.x += u.tail[0] * q; p.tail.rotation.y += u.tail[1] * q; p.tail.rotation.z += (u.tail[2] + Math.sin(t * 1.4) * .06 * (u.wig || 0)) * q; }
    if (p.body) { const b = 1 + Math.sin(t * 1.9) * .018 * q; p.body.scale.x *= b; p.body.scale.z *= b; } p.ears.forEach((e, i) => { e.rotation.x += .25 * q + .5 * (u.fly || 0); e.rotation.z += (i ? 1 : -1) * .05 * Math.sin(t * 1.3) * q; });
  },
});

const B = [-76.7, -12.6], EAST = Math.PI / 2, LIE = {fox: {tilt: .1, up: .205, tail: [0, 1.95, 0]}, deer: {tilt: .1, up: .195, tail: [1.2, 0, 0]}}, at = (r, f) => [B[0] + f, B[1] - r], FEET = {fox: at(-.52, .74), deer: at(.6, .74)}, RIM = [B[0] - .05, B[1] + 1.62], FREE = [FEET.fox[0] - .85, FEET.fox[1] + .06];

/** The bed: long grass laid down in a whorl, half bent at the rim. */
function bed(c) {
  const {THREE, ground} = c, R = rng(517), N = 1500, pos = [], idx = [], n = 5, W = .011; for (let i = 0; i <= n; i++) { const u = i / n, w = W * (1 - u * u * .92); pos.push(-w, u * u * .10, u * .5, w, u * u * .10, u * .5); if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({side: THREE.DoubleSide}), N), d = new THREE.Object3D(), C = new THREE.Color(); m.name = 'the bed in the grass'; m.receiveShadow = true; m.frustumCulled = false; d.rotation.order = 'YXZ';
  for (let i = 0; i < N; i++) { const a = R() * TAU, rim = i > N * .72, r = rim ? 1.18 + R() * .42 : Math.sqrt(R()) * 1.35, x = B[0] - .12 + Math.cos(a) * r * 1.06, z = B[1] + Math.sin(a) * r, lift = rim ? .35 + R() * .75 : .03 + R() * .17; d.position.set(x, ground(x, z) + (rim ? -.01 : .004 + R() * .03), z); d.rotation.set(-lift, -a + Math.PI / 2 + (rim ? .35 : 1.05) + (R() - .5) * .7, (R() - .5) * .5); d.scale.set(.8 + R() * .9, 1, .6 + R() * .75); d.updateMatrix(); m.setMatrixAt(i, d.matrix); const q = fbm(x * 2.2 + 5, z * 2.2); C.set('#7f9b3a').lerp(new THREE.Color('#c9bd63'), clamp(R() * .7 + q * .5 - .2)).multiplyScalar(.72 + R() * .4); m.setColorAt(i, C); }
  return m;
}
/** Petals and bits of grass that fly up when somebody falls into the meadow, and sink down again. */
function bits(c) {
  const {THREE, V, ground} = c, N = 70, m = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 7).scale(.7, 1, 1), new THREE.MeshLambertMaterial({side: THREE.DoubleSide}), N), d = new THREE.Object3D(), C = new THREE.Color(), list = Array.from({length: N}, () => ({life: 0, p: V(), v: V(), r: V(), w: V(), s: 0})); let next = 0; m.name = 'petals'; m.frustumCulled = false; m.count = N; d.scale.setScalar(0); d.updateMatrix(); for (let i = 0; i < N; i++) { m.setMatrixAt(i, d.matrix); m.setColorAt(i, C.set('#fff')); }
  return {m, burst(x, z, n) { for (let k = 0; k < n; k++) { const i = next++ % N, b = list[i], a = Math.random() * TAU, r = .35 + Math.random() * .7, s = Math.random(); b.life = 4.5; b.p.set(x + Math.cos(a) * r, ground(x, z) + .08, z + Math.sin(a) * r * 1.1); b.v.set(Math.cos(a) * (.5 + s * .9), 1.5 + Math.random() * 1.9, Math.sin(a) * (.5 + s * .9)); b.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); b.w.set((Math.random() - .5) * 9, (Math.random() - .5) * 9, (Math.random() - .5) * 9); const red = Math.random(); b.s = red < .4 ? .042 : red < .7 ? .02 : .028; m.setColorAt(i, C.set(red < .4 ? ['#d8331f', '#e2452a', '#c9261c'][k % 3] : red < .7 ? ['#b9ac55', '#8ea342'][k % 2] : ['#f3efe2', '#4f74d0', '#8d74c9'][k % 3])); } m.instanceColor.needsUpdate = true; },
    step(dt) { let any = false; list.forEach((b, i) => { if (b.life <= 0) return; any = true; b.life -= dt; const floor = ground(b.p.x, b.p.z) + .015; if (b.p.y > floor) { b.v.y -= 5.2 * dt; b.v.multiplyScalar(1 - 1.7 * dt); b.v.y = Math.max(b.v.y, -.55); b.p.addScaledVector(b.v, dt); b.p.x += Math.sin(b.life * 4 + i) * .12 * dt; b.r.addScaledVector(b.w, dt * .6); if (b.p.y <= floor) { b.p.y = floor; b.r.x = Math.PI / 2; b.r.y = (i % 5 - 2) * .1; } } d.position.copy(b.p); d.rotation.set(b.r.x, b.r.y, b.r.z); d.scale.setScalar(b.s * clamp(b.life / .6)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); if (any) m.instanceMatrix.needsUpdate = true; m.visible = any; }};
}

export function createClouds(c) {
  const {THREE, V, forest, D, cam, fox, ui, sound, ground, fit} = c, tall = () => forest.camera.aspect < 1, beams = ['light shafts', 'sunbeams'].map(n => forest.scene.getObjectByName(n)).filter(Boolean), shine = v => { for (const b of beams) b.visible = v; }, me = {phase: 'off', home: [-78.6, -11, 2.2]}, reh = {x: 0, z: 0, y: 0, yaw: 0, state: {}}, G = ground(...B), eye = new THREE.PerspectiveCamera(), nose = V(), v = V(); let grass = null, petals = null, sky = null, fly = null, pack = null, plays = 0, fl = {k: 0}, dl = {k: 0}, gaze = [0, 0], aim = [0, 0];

  const shots = {
    // from the foot of the bed: Reh with its back to it, Fuchs at the rim, and between them the free place
    give: () => fit([V(FEET.deer[0], G + 1.82, FEET.deer[1] - .42), V(FEET.deer[0], G, FEET.deer[1] - .45), V(RIM[0], G + 1.66, RIM[1] + .5), V(RIM[0] + .4, G - .05, RIM[1] + .5), V(FEET.fox[0] + .2, G, FEET.fox[1])], tall() ? [1, .66, .12] : [1, .58, .12], tall() ? .98 : .9, tall() ? .04 : 0),
    lie: () => fit([V(B[0] - 1.05, G + .4, B[1] - 1.15), V(B[0] - 1.05, G + .4, B[1] + 1.25), V(B[0] + 1.0, G + .2, B[1] - 1), V(B[0] + 1.0, G + .2, B[1] + 1.15)], [.5, 1, .04], tall() ? .98 : .88, 0),
    near: () => fit([V(FEET.fox[0] - 1.72, G + .6, FEET.fox[1] - .56), V(FEET.fox[0] - 1.72, G + .6, FEET.fox[1] + .56), V(FEET.fox[0] - .5, G + .5, FEET.fox[1] - .5), V(FEET.fox[0] - .5, G + .5, FEET.fox[1] + .5)], [.62, 1, .3], tall() ? .92 : .8, 0),
    // what he sees when he lies there: the sky, and the flowers at the rim of the bed
    sky: () => { const e = tall() ? .47 : .42, p = V(B[0] - .5, G + .96, FEET.fox[1] - (tall() ? .1 : .4)); return {p, l: V(p.x + Math.cos(e) * 5, p.y + Math.sin(e) * 5, p.z - .1)}; },
  };
  // a little to the left: they drift to the right, and none of them may leave the picture
  const spots = () => tall() ? [[-.33, .68, .66], [.2, .22, .68], [-.31, -.26, .66]] : [[-.67, .16, .42], [-.07, .5, .42], [.49, .1, .42]];
  function heaven() { const s = shots.sky(); eye.position.copy(s.p); eye.fov = forest.camera.fov; eye.aspect = forest.camera.aspect; eye.lookAt(s.l); eye.updateMatrixWorld(); eye.updateProjectionMatrix(); sky.place(eye, spots()); }
  /** Both of them as they lie: breathing, wiggling their feet, turning their heads to what there is to see. */
  function lying(dt) {
    for (const i of [0, 1]) gaze[i] += (aim[i] - gaze[i]) * Math.min(1, dt * 5); const head = {yaw: -gaze[0] * .42, pitch: -gaze[1] * .16};
    if (dl.k) reh.state = {action: 'trick', trick: 'lieback', u: {...LIE.deer, k: dl.k, fly: dl.fly || 0, wig: dl.k > .98 ? 1 : 0, yaw: head.yaw * .9 + .05 + (dl.yaw || 0), pitch: head.pitch, pat: dl.pat || 0}, rest: dl.rest || 'happy'};
    if (fl.k) fox.state = {action: 'trick', trick: 'lieback', u: {...LIE.fox, k: fl.k, fly: fl.fly || 0, wig: fl.k > .98 ? 1 : 0, ...head, roll: fl.roll || 0}, rest: fl.rest || 'happy'};
  }
  /** Stiff as a board and arms thrown up: down into the grass, once up again a little, and still. */
  function* fall(who, l) {
    yield* D.over(.26, u => { l.fly = u; l.k = -.07 * u; }); yield* D.over(.56, u => { l.k = lerp(-.07, 1, u); }, u => u ** 2.3); yield* thud(who, l, 26);
  }

  /** Fuchs takes the leap from the rim: up, round, and down on his back. */
  function* flop() {
    const x0 = fox.x, z0 = fox.z, y0 = fox.y, a = fox.yaw, y1 = ground(...FEET.fox) + .01; yield* D.over(.2, u => { fox.state = {action: 'trick', trick: 'plunge', u: .3 * u, rest: 'delighted'}; }); sound('rustle', .35);
    yield* D.over(.62, u => { fox.x = lerp(x0, FEET.fox[0], u); fox.z = lerp(z0, FEET.fox[1], u); fox.floor = ground(fox.x, fox.z); fox.y = lerp(y0, y1, u) + 1.7 * u * (1 - u); fox.yaw = a + c.turned(a, EAST) * soft(u * 1.35); fl.k = .001 + .999 * soft((u - .12) / .88); fl.fly = Math.min(1, u * 5); fl.rest = 'delighted'; }, u => u);
    yield* thud(fox, fl, 34);
  }
  function* thud(who, l, n) { sound('rustle', .8); sound('land', .3); petals.burst(who.x - .8, who.z, n); yield* D.over(.42, u => { l.k = 1 - .055 * Math.sin(u * Math.PI) * (1 - u * .4); l.fly = 1 - u; }, u => u); l.k = 1; l.fly = 0; }

  function* give() {
    fox.state = {rest: 'curious', lookAt: {yaw: 0, pitch: 0}}; yield .25; yield* c.quick(fall(reh, dl)); dl.rest = 'laugh';
    // beside it there is room for one more
    D.play((function* () { yield* D.over(.25, u => { dl.pat = u; dl.yaw = -.55 * u; }); while (me.phase === 'ready' || me.phase === 'give') yield null; yield* D.over(.3, u => { dl.pat = 1 - u; dl.yaw = -.55 * (1 - u); }); })()); fox.state = {rest: 'delighted'}; me.phase = 'ready'; D.play((function* () { while (me.phase === 'ready') { fox.state = {rest: 'delighted', lookAt: {yaw: Math.sin(c.t * 2.4) * .22, pitch: .22}}; yield null; } })());
    yield* c.turn({at: () => V(FREE[0], G + .08, FREE[1]), hint: .1}); me.phase = 'fall'; D.play((function* () { yield .35; yield* c.glide(shots.lie, 1.1); })()); yield* c.quick(flop()); fl.rest = dl.rest = 'laugh'; yield .75;
    yield* up();
  }
  /** What they see: three clouds, and each of them is something. */
  function* up() {
    yield* c.dip(() => { me.phase = 'sky'; c.cut(shots.sky()); heaven(); }); sound('gust', .25); const left = () => sky.clouds.filter(q => !q.animal).map(q => ({id: q, at: q.m.position}));
    for (let i = 0; i < 3; i++) { const {id} = yield* c.turn({list: left, near: .66, hint: i ? .8 : .3}); sky.turn(id); sound('gust', .3); sound('breath', .3); yield .25; } yield 1.5;
    // somebody flies through the picture, close by
    const p = V(), from = [.95, .75, -1.5], over = [-.28, -.42, -.62]; let t = 0; fly.o.visible = true; yield* D.over(1.05, u => { t += D.dt; p.set(...from.map((a, i) => lerp(a, over[i], u))); p.x += Math.sin(u * 8) * .09; p.y += Math.sin(u * 10.5) * .07; fly.o.position.copy(eye.localToWorld(p)); flap(.62 + .85 * Math.sin(t * 30), -1.9, .5); }, u => u);
    yield* guest();
  }
  const flap = (open, face, lean = .25) => { fly.o.rotation.set(lean, face, 0, 'YXZ'); fly.w[0].rotation.z = open; fly.w[1].rotation.z = -open; };
  /** A peacock butterfly, right on his nose. */
  function* guest() {
    const head = forest.foxRig.parts.head, tip = () => { head.updateWorldMatrix(true, false); return head.localToWorld(nose.set(0, .116, .297)); }, p = V(), was = V(), from = V(); let t = 0, face = EAST + Math.PI - .6;
    yield* c.dip(() => { me.phase = 'guest'; aim = [0, 0]; fl.rest = 'curious'; dl.rest = 'happy'; c.cut(shots.near()); from.copy(tip()).add(v.set(.35, .5, .42)); fly.o.position.copy(from); });
    yield* D.over(.85, u => { t += D.dt; p.lerpVectors(from, tip(), u); const k = Math.sin(u * Math.PI); p.x += k * .1 * Math.sin(u * 9); p.y += k * .06 * Math.sin(u * 14); fly.o.position.copy(p); face += c.turned(face, EAST + Math.PI) * Math.min(1, D.dt * 6); flap(.62 + .85 * Math.sin(t * 30), face); });
    // two slow beats of its wings, and nobody moves; then his nose begins to twitch
    t = 0; fl.rest = 'surprised'; while (t < 1.75) { t += D.dt; fly.o.position.copy(tip()); flap(.12 + 1.15 * soft(.5 + .5 * Math.sin(t * 4.4 - 1.2)), EAST + Math.PI, -.1); if (t > .9) { fl.rest = 'bliss'; fl.roll = Math.sin(t * 26) * .022 * clamp((t - .9) / .5); } yield null; }
    // it tickles
    sound('sniff', .6); const start = fly.o.position.clone(), away = V(B[0] - 2.2, G + 2.1, B[1] - .9); let gone = 0; D.play((function* () { while (gone < 1) { gone += D.dt / 1.7; t += D.dt; was.copy(fly.o.position); p.lerpVectors(start, away, soft(gone)); const k = Math.sin(clamp(gone) * Math.PI); p.x += k * .16 * Math.sin(gone * 11); p.z += k * .2 * Math.cos(gone * 9); p.y += k * (.2 + .06 * Math.sin(t * 9)); fly.o.position.copy(p); face += c.turned(face, Math.atan2(p.x - was.x, p.z - was.z) + Math.PI) * Math.min(1, D.dt * 7); flap(.62 + .85 * Math.sin(t * 32), face); yield null; } fly.o.visible = false; })());
    fl.rest = 'laugh'; dl.rest = 'laugh'; petals.burst(fox.x - .9, fox.z, 6); yield* D.over(.16, u => { fl.k = 1 - .075 * u; }); yield* D.over(.2, u => { fl.k = .925 + .075 * u; }, u => u * u); yield* D.over(1.0, u => { fl.roll = Math.sin(u * 22) * .06 * (1 - u); }); fl.roll = 0; me.phase = 'end'; yield* c.finish(me.home);
  }

  return Object.assign(me, {
    shots, reh, get sky() { return sky; },
    start() {
      this.stop(); if (!grass) { grass = bed(c); petals = bits(c); sky = createSky(THREE); fly = peacock()(); fly.o.scale.setScalar(1.9); pack = forest.foxGear.pack.clone(true); pack.name = 'backpack beside the bed'; } const pick = plays++ ? ANIMALS.map(a => [Math.random(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]).slice(0, 3) : ['hare', 'fish', 'fox'];
      forest.scene.add(grass, petals.m, sky.root, fly.o, pack); fly.o.visible = false; sky.fresh(pick); fl = {k: 0, rest: 'happy'}; dl = {k: 0, rest: 'happy'}; gaze = [0, 0]; aim = [0, 0]; forest.timeOfDay(.2, true); me.phase = 'give';
      reh.x = FEET.deer[0]; reh.z = FEET.deer[1]; reh.y = reh.floor = ground(reh.x, reh.z) + .01; reh.yaw = EAST; forest.teleport(-75.2, -11); c.enter({at: [...RIM, Math.PI], friends: {deer: reh}, clear: [B[0] - .3, B[1], 1.6, 1.7]}); cam.k = 1; c.snap(); c.cut(shots.give()); heaven();
      // his backpack stands beside the bed already
      { const own = forest.foxGear.pack, q = [RIM[0] + .55, RIM[1] + .5]; own.updateWorldMatrix(true, false); own.getWorldScale(pack.scale); pack.position.set(q[0], ground(...q) + pack.scale.y * .118, q[1]); pack.rotation.set(-.12, EAST - .5, 0, 'YXZ'); pack.visible = true; own.visible = false; }
      forest.redrawShadows(); D.play(give());
    },
    stop() { me.phase = 'off'; for (const o of [grass, petals?.m, sky?.root, fly?.o, pack]) o?.removeFromParent(); if (forest.foxGear.pack) forest.foxGear.pack.visible = true; shine(true); },
    step(dt) { if (me.phase === 'off') return; petals.step(dt); sky.step(dt); lying(dt); if (me.phase === 'sky') heaven(); shine(me.phase !== 'sky'); },
    resize() { const s = {give: shots.give, ready: shots.give, fall: shots.lie, sky: shots.sky, guest: shots.near, end: shots.near}[me.phase]; if (s && cam.k >= 1) c.cut(s()); if (sky && me.phase !== 'off') heaven(); },
  });
}
