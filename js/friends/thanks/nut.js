/* Eichhörnchen has a hazelnut for Fuchs, but somebody else has already smelt it: a nose looks out of the knothole. She draws the nut up to
   the end of the branch, his paw goes with her finger, and the Siebenschläfer comes along the branch, takes it and nibbles. */
import {TRICKS} from '../characters3d.js';
import {arm} from '../fox-gear.js';
import {TAU, shape} from '../world/secrets/common.js';
import {fbm} from '../world/noise.js';
import {createSiebenschlaefer} from './siebenschlaefer.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k));
Object.assign(TRICKS, {
  // he stands turned to the child, the nut in the paw next to the tree, and stretches that arm up and out towards the branch. u: {k: how high, look: turned to the tree, glad}
  offer(p, u, t) { const k = u.k, n = u.look ?? 1; p.root.position.y += .05 * k; p.root.rotation.z += .06 * k; arm(p, 0, lerp(-.5, 0, k), lerp(.3, 2.22, k), 1); arm(p, 1, .2, .4 + .25 * k + .06 * Math.sin(t * 2.1), .9); if (p.head) { p.head.rotation.y += -.72 * n; p.head.rotation.x += -.22 * n; p.head.rotation.z += .05 * Math.sin(t * 1.3) * n; } if (p.tail) p.tail.rotation.y += Math.sin(t * 1.6) * .1 * (1 - u.cheer) + Math.sin(t * 9) * .35 * u.cheer; p.ears.forEach((e, i) => { e.rotation.x += .1 * n; }); },
});

/** A hazelnut: glossy brown with fine stripes, a pale round base, a small tip. */
function hazelnut(THREE) {
  const g = new THREE.SphereGeometry(.056, 32, 24), p = g.attributes.position, C = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .056, tip = Math.max(0, y - .55) / .45, k = 1 - .13 * tip * tip; p.setXYZ(i, p.getX(i) * k, (y > 0 ? y * .064 : y * .05) + .009 * tip ** 3, p.getZ(i) * k * .94); } g.computeVertexNormals();
  const m = new THREE.Mesh(shape([[g, (x, y, z) => { const a = Math.atan2(z, x), s = .5 + .5 * Math.sin(a * 17 + fbm(a * 3, y * 20) * 5); return C.set('#a8642c').lerp(new THREE.Color('#7f431a'), s * .55).lerp(new THREE.Color('#dcb67e'), clamp((-y - .03) / .01) * .95).lerp(new THREE.Color('#c99a63'), clamp((y - .056) / .01)); }]]), new THREE.MeshStandardMaterial({vertexColors: true, roughness: .38})); m.name = 'the hazelnut'; m.frustumCulled = false; return m;
}

const OAK = {x: -33.6, z: -62.8, r: .598}, E = [.832, .555], S = [.555, -.832], at = (a, b) => [OAK.x + E[0] * a + S[0] * b, OAK.z + E[1] * a + S[1] * b], HERE = at(2.45, -.13), HOME = at(1.71, .254), UNDER = at(1.02, .74), LONG = 1.62;

export function createNut(c) {
  const {THREE, V, forest, D, cam, fox, ui, sound, ground, fit} = c, tall = () => forest.camera.aspect < 1, me = {phase: 'off', home: [-29.5, -59, -2.4], get beast() { return beast; }}, squirrel = {x: 0, z: 0, y: 0, yaw: 0, state: {}}, G = ground(...HERE), T = ground(OAK.x, OAK.z), v = V(), q = new THREE.Quaternion(), e = new THREE.Euler(); let nut = null, beast = null, wood = null, want = 0, high = 0, cheer = 0, glad = false, look = 0, crumbs = 0, owner = null, got = 1;
  const FACE = Math.atan2(-S[0] * .94 - E[0] * .34, -S[1] * .94 - E[1] * .34), TIP = G + 1.25, p3 = (a, h, b = 0) => { const q = at(a, b); return V(q[0], G + h, q[1]); };
  const from = (k, up) => [-S[0] + E[0] * k, up, -S[1] + E[1] * k], shots = {
    give: () => fit([p3(tall() ? .34 : .42, 1.98), p3(2.92, 1.72), p3(2.9, .02), p3(.7, .02, .3)], tall() ? from(.12, .12) : from(.18, .1), tall() ? .98 : .9, tall() ? .03 : 0),
    near: () => fit([p3(tall() ? .5 : .6, 2), p3(2.86, 1.76), p3(2.8, tall() ? .5 : .72), p3(.8, .8)], tall() ? from(.06, .07) : from(.12, .08), tall() ? 1 : .92, 0),
  };
  /** The acorn that she always carries: not here, where she has a hazelnut in her paws. */
  const acorn = k => forest.friendRig('squirrel')?.parts.nut?.scale.setScalar(k || 1e-4);
  const lie = (o, p, yaw) => { o.position.copy(p); o.position.y += .035; o.rotation.set(.35, yaw, 0); };
  const hold = () => { cheer += ((glad ? 1 : 0) - cheer) * Math.min(1, D.dt * 7); fox.state = {action: 'trick', trick: 'offer', u: {k: high, look, cheer}, rest: glad ? 'delighted' : 'happy'}; };

  /** Its nose and its eyes, in the dark of the knothole. */
  function* peep() { yield .5; beast.g.visible = true; beast.s = beast.OUT - .2; sound('rustle', .22); yield* beast.walk(beast.OUT + .05, .55); let t = 0; while (me.phase === 'give' || me.phase === 'ready') { t += D.dt; beast.looks[0] = .3 + .12 * Math.sin(t * 2.1); beast.looks[1] = -.12 + .05 * Math.sin(t * 13) * (Math.sin(t * 1.7) > 0 ? 1 : 0); yield null; } }
  function* give() {
    D.play(peep()); yield* c.gift({id: 'squirrel', friend: squirrel, thing: nut, lay: lie, up: 1, glad: .3});
    // the nut goes into the paw next to the tree, and he turns to the child
    { const y0 = squirrel.yaw, to = Math.atan2(at(1.0, .1)[0] - UNDER[0], at(1.0, .1)[1] - UNDER[1]), f0 = fox.yaw; D.play(D.over(.45, u => { squirrel.x = lerp(HOME[0], UNDER[0], u); squirrel.z = lerp(HOME[1], UNDER[1], u); squirrel.y = squirrel.floor = ground(squirrel.x, squirrel.z) + .01 + Math.abs(Math.sin(u * TAU)) * .05; squirrel.yaw = y0 + c.turned(y0, to) * u; squirrel.state = {rest: 'happy', lookAt: {yaw: 0, pitch: -.35 * u}}; }));
      yield* D.all(c.toPaw(nut, 0, .34, [0, 0, 0], [.007, -.05, .012]), D.over(.34, u => { fox.yaw = f0 + c.turned(f0, FACE) * u; look = u; fox.state = u < .5 ? {action: 'trick', trick: 'take', u: {k: 1 - u * 2, low: 0}, rest: 'happy'} : {action: 'trick', trick: 'offer', u: {k: 0, look: u, cheer: 0}, rest: 'happy'}; })); }
    me.phase = 'ready'; D.play((function* () { while (me.phase === 'ready' || me.phase === 'come') { high += clamp(want - high, -D.dt * 2, D.dt * 2.6); hold(); yield null; } })()); let a = null; const goal = () => p3(1.74, 1.22);
    yield* c.turn({at: () => nut.getWorldPosition(v), kind: 'drag', to: goal, follow(x, y, up) { a ||= c.seen(nut.getWorldPosition(V())); const b = c.seen(goal()), w = forest.camera.aspect, dx = (b.x - a.x) * w, dy = b.y - a.y; want = Math.max(want, clamp(((x - a.x) * w * dx + (y - a.y) * dy) / (dx * dx + dy * dy))); if (up || want > .92) { want = 1; c.touch({x, y}); } }}); want = 1; yield* come();
  }
  /** Out of the knothole, all of it, and along the branch to where the nut is. */
  function* come() {
    me.phase = 'come'; D.play(c.glide(shots.near, 1.9)); while (high < .55) yield null; beast.looks = [0, 0, 0]; yield* beast.walk(lerp(beast.DOOR, beast.TIP, .42), 1.05); { let t = 0; while (t < .22) { t += D.dt; beast.looks[0] = -.35 * Math.sin(clamp(t / .22) * Math.PI); yield null; } } yield* beast.walk(beast.TIP, .95); while (high < .98) yield null;
    // down over the end of the branch, and it has it
    me.phase = 'take'; let t = 0; while (t < 1) { t += D.dt / .42; high += (1 - high) * Math.min(1, D.dt * 6); hold(); nut.getWorldPosition(beast.grab); beast.reach = soft(t); yield null; } sound('sniff', .35); yield .12; glad = true; hold(); sound('pop', .3); forest.scene.attach(nut); nut.scale.setScalar(1); owner = 'beast'; got = 0; const g0 = nut.position.clone(), up = g0.clone().add(V(0, .07, 0)); yield* D.over(.16, u => { beast.grab.lerpVectors(g0, up, u); });
    D.play((function* () { yield* D.over(.5, u => { high = 1 - u; }); })()); me.phase = 'nibble'; D.play((function* () { while (me.phase === 'nibble') { hold(); squirrel.state = {rest: 'happy', lookAt: {yaw: -.1, pitch: -.4}}; yield null; } })());
    // it sits up on its hind feet, then turns to the child, and nibbles
    beast.looks = [0, 0, 0]; const s0 = beast.s, s1 = beast.s - .15; yield* D.over(.42, u => { beast.reach = 1 - u; beast.sit = u; beast.s = lerp(s0, s1, u); }); yield* D.over(.3, u => { beast.turn = -1.05 * u; });
    yield* D.over(.15, u => { beast.eats = u; }); t = 0; let bite = 0; while (t < 2.5) { t += D.dt; bite -= D.dt; if (bite < 0) { bite = .19 + Math.random() * .1; sound('twig', .12 + Math.random() * .1); crumb(); } beast.looks[0] = .12 * Math.sin(t * 2); yield null; } yield* D.over(.15, u => { beast.eats = 1 - u; }); beast.looks[0] = 0;
    // home with the rest of it: round on its hind feet, down on all fours, and the brush of its tail goes in last
    yield* D.over(.36, u => { beast.turn = lerp(-1.05, -Math.PI, u); }); beast.face = -1; yield* D.over(.24, u => { beast.sit = 1 - u; }); beast.turn = 0; me.phase = 'home'; look = 1; D.play((function* () { yield .25; yield* c.show('waving', 1.2, 'delighted'); })()); D.play(D.over(1.2, u => { squirrel.state = u < 1 ? {action: 'gesture', gesture: 'waving', u} : {rest: 'happy'}; }, u => u)); yield* beast.walk(beast.OUT - .55, 1.1); beast.g.visible = nut.visible = false; owner = null; me.phase = 'end'; glad = false; yield .35; yield* c.finish(me.home);
  }
  /** Bits of the shell fall out of its paws. */
  const bits = []; function crumb() { const b = bits[crumbs++ % bits.length]; b.position.copy(beast.nut); b.v = V((Math.random() - .5) * .4 - S[0] * .25, .3 + Math.random() * .4, (Math.random() - .5) * .4 - S[1] * .25); b.visible = true; b.t = 0; }

  return Object.assign(me, {
    shots,
    start() {
      this.stop(); if (!nut) { nut = hazelnut(THREE); beast = createSiebenschlaefer(c, {trunk: OAK, out: E, from: TIP + .27, tip: TIP, long: LONG}); wood = beast.wood(); const g = new THREE.TetrahedronGeometry(.011), m = new THREE.MeshLambertMaterial({color: '#a5682f'}); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(g, m); b.visible = false; b.scale.set(1.3, .5, 1); b.t = 9; b.v = V(); bits.push(b); } }
      forest.scene.add(wood, beast.g, nut, ...bits); beast.g.visible = false; nut.visible = true; nut.scale.setScalar(1); Object.assign(beast, {s: beast.OUT - .3, gait: 0, face: 1, turn: 0, sit: 0, reach: 0, eats: 0, moves: 0, looks: [0, 0, 0]}); glad = false; want = high = look = cheer = 0; owner = null; forest.foxGear.hold(null); forest.timeOfDay(.72, true); me.phase = 'give';
      squirrel.x = HOME[0]; squirrel.z = HOME[1]; squirrel.y = squirrel.floor = ground(...HOME) + .01; squirrel.yaw = Math.atan2(HERE[0] - HOME[0], HERE[1] - HOME[1]); squirrel.state = {rest: 'happy'}; forest.teleport(-29.5, -59); c.enter({at: [...HERE, Math.atan2(HOME[0] - HERE[0], HOME[1] - HERE[1])], friends: {squirrel}, clear: [...at(2.0, -.6), 2.4, 1.8]}); cam.k = 1; c.snap(); c.cut(shots.give()); forest.redrawShadows(); D.play(give());
    },
    stop() { me.phase = 'off'; acorn(1); for (const o of [wood, beast?.g, nut, ...bits]) o?.removeFromParent(); owner = null; },
    step(dt) {
      if (me.phase === 'off') return; acorn(0);
      if (beast.g.visible) beast.pose(dt); if (owner === 'beast') { got = Math.min(1, got + dt / .18); nut.position.lerp(beast.nut, got * got); nut.quaternion.slerp(q.setFromEuler(e.set(.9 + .2 * Math.sin(c.t * 5) * beast.eats, Math.atan2(-S[0], -S[1]), 0)), got * got); }
      const real = dt / D.tempo;   // the crumbs fall as fast as in a real wood, however calm the scene is
      for (const b of bits) if (b.visible) { b.t += real; b.v.y -= 9.8 * real; b.position.addScaledVector(b.v, real); b.rotation.x += real * 9; b.rotation.z += real * 7; const f = ground(b.position.x, b.position.z) + .006; if (b.position.y < f) { b.position.y = f; b.v.set(0, 0, 0); } if (b.t > 4) b.visible = false; }
    },
    resize() { if (cam.k >= 1) c.cut(['give', 'ready'].includes(me.phase) ? shots.give() : shots.near()); },
  });
}
