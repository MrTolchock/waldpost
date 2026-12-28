/* Waldkauz gives Fuchs a dream. Under his tree it is night; a soft feather sails down on Fuchs' nose, his eyes fall shut, and he flies: beside
   the owl, high over the sea of fog and towards a great moon. He goes where her finger is, and a cloud that he flies through bursts.
   Then he lies in the grass again, with the feather on his nose. */
import {TRICKS} from '../characters3d.js';
import {createDreamSky, plume, LONG} from './dream-sky.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k)), UP = 7;
Object.assign(TRICKS, {
  /* he lies on the air: arms out like wings, the tail streams behind. u: {lean: how far forward, roll: round his long way, flap −1…1, head: how far
     back, look: towards the camera, sway: his tail, wing: how the flat of an owl's wing lies, k} */
  soar(p, u, t) {
    const k = u.k ?? 1; for (const i of [0, 1]) { const a = p.arms[i], s = i ? 1 : -1; a.rotation.x += ((u.wing || 0) - a.rotation.x) * k; a.rotation.y += (-s * (u.flap || 0) * -.75 - a.rotation.y) * k; a.rotation.z += (s * (u.out ?? 1.5) - a.rotation.z) * k; }
    p.legs.forEach((l, i) => { l.rotation.x += (.1 + (i ? .11 : -.11) + Math.sin(t * 5 + i * 2.6) * .09 - l.rotation.x) * k; l.rotation.z += (i ? 1 : -1) * .1 * k; }); if (p.body) p.body.rotation.z *= 1 - k;
    if (p.head) { p.head.rotation.x += (-(u.head ?? .75) - p.head.rotation.x) * k; p.head.rotation.y += ((u.look || 0) - p.head.rotation.y) * k; p.head.rotation.z += ((u.look || 0) * -.35 - p.head.rotation.z) * k; } p.ears.forEach((e, i) => { e.rotation.x += (-.3 + Math.sin(t * 17 + i * 2) * .05) * k; }); if (p.tail) { p.tail.rotation.x += (-1.85 + Math.sin(t * 3.1) * .12) * k; p.tail.rotation.y += (Math.sin(t * 2.3) * .16 + (u.sway || 0)) * k; }
    // round the middle of the body, which stays where it is
    const r = p.root; r.rotation.order = 'ZYX'; r.rotation.set(u.lean * k, 0, (u.roll || 0) * k); const c = Math.cos(u.lean * k), s = Math.sin(u.lean * k), h = u.mid ?? .62, y = h * c, z = h * s, w = (u.roll || 0) * k; r.position.x += Math.sin(w) * y; r.position.y += h - Math.cos(w) * y; r.position.z -= z * k;
  },
});

// TWIG: where her toes are, on top of her branch; her body is behind it.
const TWIG = [86.4, -7.19, 2.122], YAW = -.25, FACE = [Math.sin(YAW), Math.cos(YAW)], OWL = [TWIG[0] - FACE[0] * .21, TWIG[1] - FACE[1] * .21], AHEAD = [.62, -.785], RIGHT = [.785, .62], BED = [85.274, -6.128], LOOK = {yaw: -.32, pitch: .5}, LIE = {tilt: .1, up: .205, tail: [0, 1.95, 0]}, SECS = 11;

export function createFlight(c) {
  const {THREE, V, forest, D, cam, fox, ui, sound, ground, fit} = c, tall = () => forest.camera.aspect < 1, me = {phase: 'off', home: [BED[0] - AHEAD[0] * .9 + .1, BED[1] - AHEAD[1] * .9, -.6]}, owl = {x: OWL[0], z: OWL[1], y: 0, yaw: YAW, state: {}}, G = ground(...BED), bed = (a, b, h) => { const x = BED[0] + AHEAD[0] * a + RIGHT[0] * b, z = BED[1] + AHEAD[1] * a + RIGHT[1] * b; return V(x, ground(x, z) + h, z); };
  const AIR = V(BED[0], G + 70, BED[1]), WIND = V(-1, 0, 0), dir = V(), q = V(), Q = new THREE.Quaternion(), ray = new THREE.Raycaster(); let sky = null, down = null, pack = null, lights = null, me2 = null;
  const f = {a: 0, b: 0, va: 0, vb: 0, aim: null, roll: 0, turn: 0, flap: 0, t: 0, lead: 1}, o = {a: 0, b: 1.4, va: 0, vb: 0, look: 0}, eye = {a: .9, k: 0}; let asleep = {k: 1, rest: 'happy', yaw: 0, pitch: 0}, breath = 0, sent = 0, next = 0, over = 0;

  const shots = {
    give: () => fit([bed(0, -.35, .0), bed(0, 1.75, .1), bed(-.6, .6, 0), V(OWL[0], owl.y + 1.38, OWL[1]), V(OWL[0] - .5, owl.y + .6, OWL[1])], [-AHEAD[0], .03, -AHEAD[1]], tall() ? .93 : .9, tall() ? .02 : 0),
    near: () => fit([bed(0, .3, .75), bed(0, 1.85, .1), bed(-.4, .1, .1), V(OWL[0], owl.y + 1.36, OWL[1])], [-AHEAD[0] * .9 - RIGHT[0] * .3, .07, -AHEAD[1] * .9 - RIGHT[1] * .3], tall() ? .92 : .88, 0),
  };
  /** Up there: she looks at them from the side; at first a little from the front. */
  const far = () => tall() ? 6.7 : 5.7, half = () => { const h = Math.tan(THREE.MathUtils.degToRad(forest.camera.fov / 2)) * far(); return [h * forest.camera.aspect, h]; };
  function look() { const a = eye.a, d = far() * (1 + .1 * eye.k), up = lerp(.10, tall() ? .19 : .17, eye.k); dir.set(Math.sin(a), -up, Math.cos(a)); cam.p.copy(AIR).addScaledVector(dir, d); cam.l.copy(AIR); }

  /* ---------- the wood at night ---------- */
  const NOSE = () => { const h = forest.foxRig.parts.head; h.updateWorldMatrix(true, false); return h.localToWorld(q.set(0, .128, .292)); };
  function lying() { fox.state = {action: 'trick', trick: 'lieback', u: {...LIE, k: 1, wig: asleep.rest === 'asleep' ? 0 : .6, yaw: asleep.yaw, pitch: asleep.pitch}, rest: asleep.rest, ...(asleep.cross ? {gaze: {x: 0, y: -.7, cross: asleep.cross}} : {})}; }
  const onNose = (k = 1) => { const p = NOSE(); down.position.copy(p); down.position.y += .012 + .010 * Math.sin(breath * 2.4); down.rotation.set(0, Math.atan2(-RIGHT[1], RIGHT[0]) + Math.PI / 2 + .35, .06 * Math.sin(breath * 2.4 + .6), 'YXZ'); };
  function* give() {
    owl.state = {action: 'gesture', gesture: 'preen', u: .15}; sound('pop', .2); yield* D.over(.35, u => { owl.state = {action: 'gesture', gesture: 'preen', u: .15 + .45 * u}; }, u => u); owl.state = {rest: 'happy', lookAt: LOOK};
    // out of his breast it sails down, rocking, on Fuchs' nose
    down.visible = true; const p0 = V(OWL[0], owl.y + .52, OWL[1]).addScaledVector(V(FACE[0], 0, FACE[1]), .34), p1 = NOSE().clone(), yaw = Math.atan2(-RIGHT[1], RIGHT[0]); asleep.rest = 'curious'; sound('sniff', .1);
    yield* D.over(1.35, u => { const s = Math.sin(u * 8.6) * (1 - u) * Math.min(1, u * 4); NOSE(); p1.copy(q); down.position.lerpVectors(p0, p1, u); down.position.x += RIGHT[0] * .34 * s; down.position.z += RIGHT[1] * .34 * s; down.position.y += .05 * Math.cos(u * 17) * (1 - u) * Math.min(1, u * 4) + .012; down.rotation.set(.25 * (1 - u), yaw + (Math.PI / 2 + .35) * u + .8 * (1 - u) * u, .62 * Math.cos(u * 8.6) * (1 - u), 'YXZ'); asleep.pitch = -.05 * u; }, u => 1 - (1 - u) ** 1.35);
    me.nose = true; asleep.cross = 1; asleep.rest = 'surprised'; yield .4; asleep.cross = 0; asleep.rest = 'bliss'; D.play(c.glide(shots.near, 1.5)); yield .6; asleep.rest = 'asleep'; asleep.pitch = -.05; sound('breath', .35); yield 1.5;
    yield* fly();
  }

  /* ---------- the flight ---------- */
  const point = (s, z = 0) => V(AIR.x + s.a, AIR.y + s.b, AIR.z + z);
  function places() {
    const x = fox, w = Math.PI / 2; x.x = AIR.x + f.a; x.z = AIR.z; x.y = AIR.y + f.b - .62; x.floor = x.y - 9; x.yaw = w;
    const climb = clamp(f.vb / 3.4, -.75, .75), glad = f.joy > 0; x.state = {action: 'trick', trick: 'soar', u: {lean: 1.22 - climb, roll: f.turn + f.roll, flap: f.flap, head: .75 + .25 * climb, look: f.look, sway: -f.vb * .05}, rest: glad ? 'bliss' : 'delighted'};
    owl.x = AIR.x + o.a; owl.z = AIR.z - 1.5; owl.y = AIR.y + o.b - .6; owl.yaw = w - .12; const c2 = clamp(o.vb / 3.4, -.6, .6), beat = Math.sin(f.t * 6.6) * (.75 + .25 * Math.sin(f.t * .9)); owl.state = {action: 'trick', trick: 'soar', u: {lean: 1.02 - c2, roll: -o.va * .08, flap: beat * .8, wing: -.45, out: 1.62, head: .72 + .2 * c2, look: o.look, mid: .55}, rest: 'happy'};
  }
  /** Clouds that drift towards him, slowly enough to steer for them, and others farther away or close by. */
  const LANE = [.62, -.1, -.72, -.2, .55, .9, .1, -.6];
  function clouds(dt) {
    next -= dt; const [w, h] = half(); if (next <= 0 && f.t < SECS - 3) { const b = LANE[sent % LANE.length] * h * .62, s = 1 + .16 * (sent % 3), p = sky.send(point({a: (sent ? w * 1.1 + s : w * .78), b}, .05), 1.75, s); if (p) p.lane = true; if (sent % 2) sky.send(point({a: w * 2.4 + 5, b: -h * .8 + (sent % 3) * h * 1.3}, -9 - (sent % 2) * 4), 3.4, 2.6 + (sent % 3) * .5); if (sent % 3 === 2) sky.send(point({a: w * 1.4, b: sent % 2 ? -h * .95 : h * .9}, 2.2), 5.2, 1.1); sent++; next = tall() ? 1.45 : 1.25; }
    for (const p of sky.puffs) if (p.on && p.lane && !p.hit && Math.abs(p.at.x - AIR.x - f.a - .3) < .62 && Math.abs(p.at.y - AIR.y - f.b) < .42 + p.size * .42) { sky.burst(p, point({a: f.a + .35, b: f.b}), forest.camera); f.joy = .55; sound('breath', .5); sound('gust', .18); for (let i = 0; i < 9; i++) c.mist.emit(q.set(p.at.x + (Math.random() - .3) * .7, p.at.y + (Math.random() - .5) * .8, AIR.z + (Math.random() - .5) * .5), {v: [-2.2 - Math.random() * 1.6, (Math.random() - .5) * 1.3, 0], size: .16 + Math.random() * .2, life: .9, k: .30}); }
  }
  function flying(dt) {
    f.t += dt; const [w, h] = half(), A = w * (tall() ? .42 : .62), B = h * (tall() ? .62 : .5), end = soft((f.t - (SECS - 2.3)) / 1.5), next2 = sky.puffs.filter(p => p.on && p.lane && !p.hit && p.at.x > AIR.x + f.a - .2).sort((a, b) => a.at.x - b.at.x)[0];
    // where he wants to be: under her finger, else on the way to the next cloud; in the end before the moon
    let ta, tb; if (f.aim) { ta = f.aim[0]; tb = f.aim[1]; f.idle = 0; } else { f.idle += dt; ta = Math.sin(f.t * .8) * A * .3 - A * .1; tb = next2 ? next2.at.y - AIR.y : Math.sin(f.t * 1.2) * B * .4; } ta = lerp(clamp(ta, -A, A), tall() ? -.3 : -.75, end); tb = lerp(clamp(tb, -B, B), -.62, end);
    const k = f.aim ? 17 : 7, d = f.aim ? 7 : 4.6; f.va += ((ta - f.a) * k - f.va * d) * dt; f.vb += ((tb - f.b) * k - f.vb * d) * dt; f.a += f.va * dt; f.b += f.vb * dt; f.joy = Math.max(0, (f.joy || 0) - dt); if (f.roll > 0) { f.spin = Math.min(1, f.spin + dt / .8); f.roll = Math.PI * 2 * soft(f.spin); if (f.spin >= 1) f.roll = 0; }
    f.turn += (clamp(-f.va * .06, -.35, .35) - f.turn) * Math.min(1, dt * 6); const work = clamp(.25 + f.vb * .6, 0, 1); f.flap += (Math.sin(f.t * 10.5) * work * .8 - .18 * (1 - work) - f.flap) * Math.min(1, dt * 16); f.look = lerp(-.55, -.25, soft(eye.k)) + .1 * Math.sin(f.t * .9);
    // the owl keeps on the other side of him, a little behind
    const side = f.side = tb > .35 ? -1 : tb < -.15 ? 1 : f.side || 1, oa = lerp(-f.a * .3 + (tall() ? .35 : 1.5), tall() ? .85 : 1.35, end), ob = lerp(clamp(tb + side * 1.85, -B * 1.2, B * 1.25), tall() ? 1.3 : 1.15, end) + Math.sin(f.t * 1.7) * .09; o.va += ((oa - o.a) * 7 - o.va * 5) * dt; o.vb += ((ob - o.b) * 7 - o.vb * 5) * dt; o.a += o.va * dt; o.b += o.vb * dt; o.look += ((f.t > SECS - 2 ? -.9 : -.35 + .35 * Math.sin(f.t * .7)) - o.look) * Math.min(1, dt * 4);
    eye.k = soft((f.t - .6) / (SECS - 2.6)); eye.a = lerp(.86, 0, eye.k); sky.u.uBig.value = lerp(.08, tall() ? .185 : .20, soft((f.t - 2) / (SECS - 3))); { const e = lerp(.2, .245, soft((f.t - 3) / (SECS - 4.4))); sky.u.uMoon.value.set(0, Math.sin(e), -Math.cos(e)); } look(); places(); clouds(dt);
  }
  function* fly() {
    let picture = null; while (!(picture = forest.fogSea(26))) yield null; const nap = forest.foxRig.parts.head.getWorldPosition(V()).add(V(0, .3, 0)), at = c.seen(nap), dream = ui.dream;
    // three small puffs rise from his head, and in the cloud above him the dream begins; then the cloud grows until she is in it
    c.cut(shots.near()); if (dream) { dream.start(at.x, at.y); sound('breath', .3); yield* D.over(1.1, u => dream.set(u), u => u); } else yield* D.over(.32, u => ui.fade?.(u)); if (!sky) sky = createDreamSky(THREE, picture, UP); me.nose = false; down.visible = false;
    me.phase = 'fly'; forest.scene.add(sky.root); sky.fresh(); Object.assign(f, {a: tall() ? -.3 : -.8, b: -.3, va: 0, vb: .6, aim: null, roll: 0, spin: 0, turn: 0, flap: 0, t: 0, joy: 0, idle: 0, side: 1, look: -.5}); Object.assign(o, {a: .6, b: 1.35, va: 0, vb: 0, look: -.3}); sent = 0; next = 0; eye.a = .86; eye.k = 0; aloft(true); flying(.001); yield null; yield null; if (dream) D.play((function* () { yield* D.over(.7, u => dream.set(1 + u)); yield 1.1; yield* D.over(1.2, u => dream.set(2 + u)); })()); else D.play(D.over(.5, u => ui.fade?.(1 - u))); sound('gust', .5);
    // her finger on him: he goes where it goes
    D.play(c.turn({kind: 'drag', at: () => point(f), to: () => { const p = sky.puffs.find(e => e.on && e.lane && !e.hit && e.at.x > AIR.x + f.a); return p ? p.at : point({a: f.a + .4, b: f.b + (f.b > 0 ? -1 : 1)}); }, hint: 3.1, after: 99, follow: (x, y) => { c.touch({x, y}); lead(x, y); }}));
    let hoot = false; while (f.t < SECS) { if (!hoot && f.t > SECS - 1.6) { hoot = true; c.enough(); f.aim = null; me.phase = 'moon'; sound('owl', .6); } yield null; } c.enough(); if (dream) { yield* D.over(1.1, u => dream.set(3 - u)); yield .7; yield* D.over(.55, u => dream.set(2 - u)); } else yield* D.over(.4, u => ui.fade?.(u)); yield* wake();
  }
  const lead = (x, y) => { ray.setFromCamera(q.set(x, y, 0), forest.camera); const r = ray.ray, s = (AIR.z - r.origin.z) / r.direction.z; if (s > 0) f.aim = [r.origin.x + r.direction.x * s - AIR.x, r.origin.y + r.direction.y * s - AIR.y]; };
  /** Up there the camera sees only what flies, and the moon shines on it from where it stands. */
  function aloft(on) {
    if (!lights) { lights = []; forest.scene.traverse(e => { if (e.isLight) lights.push(e); }); } if (on) { for (const l of lights) l.layers.enable(UP); for (const g of [forest.foxRig.group, forest.friendRig('owl').group]) g.traverse(e => e.layers.enable(UP)); forest.scene.traverse(e => { if (e.name === 'steam') e.layers.enable(UP); }); }
    forest.camera.layers.set(on ? UP : 0); me2 = on; if (!on) forest.redrawShadows();
  }
  function shine() { const [sun, fill] = lights.filter(l => l.isDirectionalLight), hemi = lights.find(l => l.isHemisphereLight); if (sun) { sun.position.copy(sun.target.position).add(q.set(-.42, .62, -.66).normalize().multiplyScalar(70)); sun.intensity = 2.6; sun.updateMatrixWorld(); } if (fill) { fill.position.copy(fill.target.position).add(q.set(-.25, .35, .9).normalize().multiplyScalar(40)); fill.intensity = .95; fill.updateMatrixWorld(); } if (hemi) hemi.intensity = 1.15; }

  /* ---------- and he wakes up ---------- */
  function* wake() {
    aloft(false); sky.root.removeFromParent(); me.phase = 'wake'; settle(); asleep = {k: 1, rest: 'asleep', yaw: 0, pitch: -.05}; me.nose = true; down.visible = true; c.cut(shots.near()); yield null; yield null; yield null; if (ui.dream) { yield* D.over(.7, u => ui.dream.set(1 - u)); ui.dream.end(); } else D.play(D.over(.45, u => ui.fade?.(1 - u))); yield .8;
    asleep.rest = 'surprised'; asleep.cross = 1; sound('sniff', .3); yield .55; asleep.cross = 0; asleep.rest = 'delighted'; asleep.pitch = -.12; D.play(innocent()); yield 1.5; me.phase = 'end'; yield* c.finish(me.home);
  }
  /** She knows nothing about it: her head goes right round, as an owl's can, and then she beams at him. */
  function* innocent() { yield* D.over(1.1, u => { owl.state = {action: 'trick', trick: 'headturn', u: .45 * u}; }); owl.state = {rest: 'bliss', lookAt: LOOK}; yield .7; owl.state = {rest: 'happy', lookAt: LOOK}; }
  /** Both at their places under and in the tree. */
  function settle() { fox.x = BED[0]; fox.z = BED[1]; fox.y = G + .01; fox.floor = G; fox.yaw = Math.atan2(-RIGHT[0], -RIGHT[1]); owl.x = OWL[0]; owl.z = OWL[1]; owl.y = ground(TWIG[0], TWIG[1]) + TWIG[2]; owl.yaw = YAW; owl.floor = owl.y; owl.state = {rest: 'happy', lookAt: LOOK}; for (const r of [forest.foxRig, forest.friendRig('owl')]) if (r.parts.root) r.parts.root.rotation.order = 'XYZ'; }

  return Object.assign(me, {
    shots, get brisk() { return !!me2; }, get sky() { return sky; }, f, o, eye,
    start() {
      this.stop(); if (!down) { down = plume(THREE); pack = forest.foxGear.pack.clone(true); pack.name = 'backpack in the grass'; } forest.scene.add(down, pack); down.visible = false; me.nose = false; asleep = {k: 1, rest: 'happy', yaw: 0, pitch: -.06}; breath = 0; settle(); forest.timeOfDay(1.5, true); me.phase = 'give';
      forest.teleport(84.5, -4.5); c.enter({at: [BED[0], BED[1], Math.atan2(-RIGHT[0], -RIGHT[1])], friends: {owl}, clear: [BED[0] + RIGHT[0] * .6, BED[1] + RIGHT[1] * .6, 1.5, 1.3]}); settle(); lying(); cam.k = 1; c.snap(); c.cut(shots.give());
      { const own = forest.foxGear.pack, p = bed(.35, -.75, 0); own.updateWorldMatrix(true, false); own.getWorldScale(pack.scale); pack.position.set(p.x, p.y + pack.scale.y * .118, p.z); pack.rotation.set(-.12, Math.atan2(-AHEAD[0], -AHEAD[1]) + .5, 0, 'YXZ'); pack.visible = true; own.visible = false; }
      forest.redrawShadows(); D.play(give());
    },
    stop() { if (me2) aloft(false); me.phase = 'off'; f.aim = null; for (const e of [down, pack, sky?.root]) e?.removeFromParent(); if (forest.foxGear.pack) forest.foxGear.pack.visible = true; for (const r of [forest.foxRig, forest.friendRig('owl')]) if (r?.parts?.root) r.parts.root.rotation.order = 'XYZ'; ui.dream?.end(); },
    press(x, y) { if (me.phase !== 'fly') return false; me.down = {x, y, t: f.t}; lead(x, y); return true; }, drag(x, y) { if (me.phase === 'fly') lead(x, y); },
    release(x, y) { f.aim = null; const d = me.down; me.down = null; if (me.phase === 'fly' && d && f.t - d.t < .28 && Math.hypot(d.x - x, d.y - y) < .08 && !f.roll) { f.roll = .001; f.spin = 0; sound('gust', .3); } },
    step(dt) {
      if (me.phase === 'off') return; 
      breath += dt; if (me.phase === 'give' && !sky) forest.fogSea(7); if (me2) { flying(dt); shine(); sky.step(dt, {camera: forest.camera, wind: WIND, speed: 4.3, tips: f.t > .25 ? [c.pawsOf('fox', 0), c.pawsOf('fox', 1)] : null}); } else { lying(); if (me.nose) onNose(); }
    },
    resize() { const s = {give: shots.give, wake: shots.near, end: shots.near}[me.phase]; if (s && cam.k >= 1) c.cut(s()); if (me2) look(); },
  });
}
