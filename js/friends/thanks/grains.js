/* The Maus has a paw full of grains for Fuchs, and a Feldsperling on the edge of her old table has seen it. Wherever she taps, he throws some of
   them, and each time one more bird flies in: a second sparrow, a Buchfink, the Rotkehlchen. When she taps that one, it hops onto his paw. */
import {TRICKS} from '../characters3d.js';
import {arm, bend} from '../fox-gear.js';
import {TAU, mesh} from '../world/secrets/common.js';
import {rng} from '../world/noise.js';
import {createBird} from './bird-ways.js';
import {sawnFace, stool} from './stump.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k)), bump = k => Math.sin(clamp(k) * Math.PI);
Object.assign(TRICKS, {
  // on the stool at the table, his side to the child, his face towards what he looks at. u: {sit, full: the paw with the grains at his breast, toss 0…1: he throws some of them, paw: it lies stretched out on the table, turn, nod: where his head goes, joy}
  attable(p, u, t) {
    const k = u.sit; if (p.body) { p.body.position.y -= .11 * k; p.body.rotation.x += .05 * k + .10 * u.paw + .08 * bump(u.toss); p.body.rotation.z += .03 * Math.sin(t * 1.3) * u.joy; } p.legs.forEach((l, i) => { l.rotation.x += (-1.0 - l.rotation.x) * k; l.rotation.z += (i ? 1 : -1) * .16 * k; l.rotation.x += Math.sin(t * 4.6 + i * Math.PI) * .22 * k * u.joy; });
    arm(p, 0, -.95, .06, k); arm(p, 1, -.95, .06, k); arm(p, 1, -1.2, -.12, u.full); const back = bump(u.toss / .5), out = bump((u.toss - .3) / .7); arm(p, 1, -.95, -.35, back * k); arm(p, 1, -1.75, .85, out * k); arm(p, 1, -1.5, .75, u.paw);
    if (p.head) { p.head.rotation.x += u.nod * k - .05 * bump(u.toss); p.head.rotation.y += u.turn * k; p.head.rotation.z += .05 * u.paw * Math.sin(t * 1.1); } if (p.tail) p.tail.rotation.y += Math.sin(t * 1.2) * .05 * (1 - u.joy) + Math.sin(t * 6) * .3 * u.joy; p.ears.forEach((e, i) => { e.rotation.x += .1 * (1 - u.joy); });
  },
});

const T = {x: -33.4, z: 11.2, r: .75, up: .62}, VIEW = 2.62, D3 = [Math.sin(VIEW), Math.cos(VIEW)], R3 = [D3[1], -D3[0]], at = (a, b) => [T.x + R3[0] * a + D3[0] * b, T.z + R3[1] * a + D3[1] * b]; // a: to the right in the picture, b: towards the child
const SEAT = at(1.02, -.52), MAUS = at(-.16, -1.3), GIVES = at(-.42, 1.06), MEET = at(.38, 1.05), HIGH = .38;

export function createGrains(c) {
  const {THREE, V, forest, D, cam, fox, ui, sound, ground, fit} = c, tall = () => forest.camera.aspect < 1, me = {phase: 'off', home: [-31.5, 9.6, -.6], get birds() { return birds; }}, G = ground(T.x, T.z), TOP = G + T.up + .022, S0 = ground(...SEAT), maus = {x: GIVES[0], z: GIVES[1], y: 0, yaw: 0, state: {}}, R = rng(31), r = (a, b) => a + (b - a) * R();
  let set = null, heap = null, all = [], loose = [], birds = [], tossed = 0, sitting = {sit: 0, full: 0, toss: 0, paw: 0, joy: 0, turn: 0, nod: 0}, look = null, bite = null, riding = null;
  const p3 = (a, h, b = 0) => { const q = at(a, b); return V(q[0], TOP + h, q[1]); }, from = (k, up) => [D3[0] + R3[0] * k, up, D3[1] + R3[1] * k];
  const shots = {
    give: () => fit([p3(-.84, -.62, 1.05), p3(-.45, .56, 1.05), p3(.42, .92, 1.05), p3(1.06, -.4, .9), ...(tall() ? [] : [p3(-1, .3, 0)])], tall() ? from(-.1, .3) : from(-.1, .24), tall() ? .93 : .88, tall() ? .03 : 0),
    table: () => fit([p3(-.78, -.42), p3(1.56, 1.06, -.5), p3(1.3, -.6, -.3), p3(-.6, .6, -1)], tall() ? from(-.02, .44) : from(-.02, .34), tall() ? .98 : .92, tall() ? .05 : 0),
    paw: () => fit([p3(.06, -.12), p3(1.36, 1, -.5), p3(1.1, -.2, -.1), p3(.1, .45, -.4)], tall() ? from(-.08, .34) : from(-.08, .28), tall() ? 1 : .94, tall() ? .04 : 0),
  };
  /* ---------- the table, the stool, the grains ---------- */
  const lie = (o, p, yaw) => { o.position.copy(p); o.position.y += .035; o.rotation.y = yaw; };
  function build() {
    const [face, wood] = sawnFace(.765, {seed: 19, hollow: .008, uneven: .22, cracks: []}); set = new THREE.Group(); const top = mesh([[face, wood]], 'the old table', true); top.position.set(T.x, TOP, T.z); const seat = mesh(stool(.25, HIGH), 'the stool', true); seat.position.set(SEAT[0], S0, SEAT[1]); set.add(top, seat);
    const g = new THREE.SphereGeometry(.0165, 10, 8).scale(.7, .55, 1.3), kinds = ['#e3a63f', '#b9742c', '#6b4122', '#f1cf80'].map(h => new THREE.MeshLambertMaterial({color: h})); heap = new THREE.Group(); heap.name = 'a paw full of grains';
    for (let i = 0; i < 42; i++) { const o = new THREE.Mesh(g, kinds[i % 4]), a = r(0, TAU), q = Math.sqrt(r(0, 1)) * .06; o.position.set(Math.cos(a) * q, .014 + .036 * (1 - (q / .06) ** 2) * r(.4, 1), Math.sin(a) * q); o.rotation.set(r(-.5, .5), r(0, TAU), r(-.5, .5)); o.castShadow = true; o.home = o.position.clone(); o.turn = o.rotation.clone(); all.push(o); heap.add(o); }
  }
  /** From the middle of the eye through a point of the picture down to the table. */
  function onTable(x, y) { const o = forest.camera.position, d = V(x, y, .5).unproject(forest.camera).sub(o); if (d.y > -.01) return null; const k = (TOP - o.y) / d.y, p = V(o.x + d.x * k, TOP, o.z + d.z * k), q = Math.hypot(p.x - T.x, p.z - T.z), m = p3(-.14, 0, .06); if (q > .6) { p.x = T.x + (p.x - T.x) / q * .6; p.z = T.z + (p.z - T.z) / q * .6; } return p.lerp(m, .3); }
  function* toss(to) {
    const u0 = tossed++; yield* D.all(D.over(.6, u => { sitting.toss = u; }, u => u), (function* () { yield .3; sound('drip', .12); const grab = heap.children.slice(-13), p = V(); for (const [n, o] of grab.entries()) { if (n % 4 === 3) yield null; forest.scene.attach(o); const q = Math.sqrt(R()) * .3, a = r(0, TAU); p.set(to.x + Math.cos(a) * q, TOP + .008, to.z + Math.sin(a) * q); const d = Math.hypot(p.x - T.x, p.z - T.z); if (d > .64) { p.x = T.x + (p.x - T.x) / d * .64; p.z = T.z + (p.z - T.z) / d * .64; } const s = r(.3, .44); o.v = V((p.x - o.position.x) / s, (p.y - o.position.y) / s + 4.9 * s, (p.z - o.position.z) / s); o.spin = r(-14, 14); o.hits = 0; loose.push(o); } })()); sitting.toss = 0; if (u0 >= 2) for (const o of [...heap.children]) o.visible = false;
  }
  function falling(dt) { for (const o of loose) { if (o.still) continue; o.v.y -= 9.8 * dt; o.position.addScaledVector(o.v, dt); o.rotation.x += o.spin * dt; o.rotation.z += o.spin * .6 * dt; if (o.position.y < TOP + .007 && o.v.y < 0) { o.position.y = TOP + .007; o.hits++; if (o.hits === 1 && Math.random() < .4) sound('twig', .06 + Math.random() * .05); o.v.set(o.v.x * .3 + r(-.12, .12), -o.v.y * .3, o.v.z * .3 + r(-.12, .12)); o.spin *= .4; if (o.hits > 2) { o.still = true; o.rotation.x = r(-.2, .2); o.rotation.z = r(-.2, .2); } } } }

  /* ---------- the birds ---------- */
  const room = (b, x, z, d = .29) => birds.every(o => o === b || o.mode === 'away' || Math.hypot((o.to?.[0] ?? o.x) - x, (o.to?.[1] ?? o.z) - z) > d && Math.hypot(o.x - x, o.z - z) > d);
  const clampOn = q => { const d = Math.hypot(q[0] - T.x, q[1] - T.z); return d > .62 ? [T.x + (q[0] - T.x) / d * .62, T.z + (q[1] - T.z) / d * .62] : q; };
  /** One bird comes out of the trees behind and lands on the table. */
  function* arrive(b, [a, d]) { const spot = at(a, d); b.to = spot; yield* b.fly([V(...lift(a - 2.7, 2.1, -3.7)), V(...lift(a - 1.0, .95, -1.6))], {to: {x: spot[0], z: spot[1]}, yaw: fox.yaw + Math.PI, speed: 6.4}); b.to = null; }
  const lift = (a, h, b) => { const q = at(a, b); return [q[0], TOP + h, q[1]]; };
  /** It eats what lies about, one grain after the other, and looks up in between. */
  function* eats(b) {
    while (me.phase === 'ready' || me.phase === 'paw') {
      const list = loose.filter(o => o.still && !o.by && room(b, o.position.x, o.position.z, .2)).sort((p, q) => Math.hypot(p.position.x - b.x, p.position.z - b.z) - Math.hypot(q.position.x - b.x, q.position.z - b.z)), o = list[Math.random() < .3 ? 1 : 0] || list[0]; if (!o) { b.look = [(Math.random() - .5) * 1.6, .1]; b.tilt = (Math.random() - .5) * .6; yield .18 + Math.random() * .3; continue; }
      b.look = [0, 0]; b.tilt = 0; o.by = b; const dx = o.position.x - b.x, dz = o.position.z - b.z, far = Math.hypot(dx, dz) || 1, q = [o.position.x - dx / far * .135, o.position.z - dz / far * .135]; b.to = q; if (far > .17 || far < .1) yield* b.hops(far < .1 ? [b.x - dx / far * .08, b.z - dz / far * .08] : q, {long: .2, quick: 1.35}); b.to = null;
      const w = Math.atan2(o.position.x - b.x, o.position.z - b.z); if (Math.abs(Math.atan2(Math.sin(w - b.yaw), Math.cos(w - b.yaw))) > .12) yield* b.turns(w); if (Math.hypot(o.position.x - b.x, o.position.z - b.z) > .24) { o.by = null; continue; } yield* b.pecks(o.position, () => { o.visible = false; sound('twig', .05 + Math.random() * .04); }); loose.splice(loose.indexOf(o), 1); o.removeFromParent(); if (Math.random() < .4) yield* b.looks(.3);
    }
  }
  function* leave(b, late) { yield late; b.alert = 1; b.look = [0, .3]; yield* D.over(.1, u => { b.crouch = .7 * u; }); const from = V(b.x, b.y + .09, b.z); b.p.copy(from); b.v.copy(V(Math.sin(b.yaw), .6, Math.cos(b.yaw))); b.crouch = b.alert = 0; const i = birds.indexOf(b), a = (b.x - T.x) * R3[0] + (b.z - T.z) * R3[1]; yield* b.fly([from, p3(a - .7, .75, -1.1 - i * .2), p3(a - 2.6 + i * .5, 2, -3.6), p3(-5 + i, 4.2, -8), p3(-7 + i * 1.4, 6, -13)], {speed: 6.5}); }
  const pose = () => { fox.state = {action: 'trick', trick: 'attable', u: sitting, rest: me.phase === 'paw' ? 'curious' : sitting.joy ? 'delighted' : 'happy', lookAt: look}; };
  /** Where he looks: at the bird that is nearest to him. */
  function eyes() { let q = null, best = 9; for (const b of birds) if (b.mode !== 'away') { const x = b.mode === 'fly' ? b.p.x : b.x, z = b.mode === 'fly' ? b.p.z : b.z, y = b.mode === 'fly' ? b.p.y : b.y + .1, d = Math.hypot(x - fox.x, z - fox.z); if (d < best && d > .1) { best = d; q = {yaw: clamp(c.turned(fox.yaw, Math.atan2(x - fox.x, z - fox.z)), -.4, .9), pitch: clamp(Math.atan2(fox.y + .92 - y, d) - .12, -.4, .5)}; } } const w = q || {yaw: .5, pitch: .15}; look = look ? {yaw: look.yaw + (w.yaw - look.yaw) * .05, pitch: look.pitch + (w.pitch - look.pitch) * .05} : w; sitting.turn = lerp(clamp(look.yaw, -.2, .75) * .7, .55, sitting.paw); sitting.nod = lerp(look.pitch * .6, .22, sitting.paw); maus.state = {rest: 'happy', lookAt: {yaw: 0, pitch: .1}, ...(me.phase === 'end' ? {action: 'gesture', gesture: 'clapping', u: (c.t * .7) % 1} : {})}; }

  function* give() {
    maus.state = {rest: 'happy'}; yield* c.gift({id: 'mouse', friend: maus, thing: heap, lay: lie, sit: 1, up: .8, glad: .3});
    // a blink, and he sits at the table with the grains in his paw; the first one is already waiting on the edge
    const b = birds[0], s0 = at(-.5, -.12); let sits = false; yield* c.dip(() => { place(); D.play(c.toPaw(heap, 1, .01, [.95, 0, 0], [0, -.015, .035])); c.cut(shots.table()); Object.assign(b, {mode: 'stand', x: s0[0], z: s0[1], y: TOP, yaw: Math.atan2(R3[0], R3[1])}); b.g.visible = true; sits = true; });
    me.phase = 'ready'; D.play((function* () { while (['ready', 'paw', 'end'].includes(me.phase)) { eyes(); pose(); yield null; } })()); D.play(b.flicks(1)); D.play((function* () { yield .3; yield* eats(b); })());
    const land = [[-.1, -.34], [.1, .1], [-.02, -.5]]; for (let i = 0; i < 3; i++) {
      let q = [[-.2, .16], [.12, .3]][i]; const hit = yield* c.turn({at: () => { q ||= bare(); return p3(q[0], .01, q[1]); }, hint: i ? .8 : .15}), p = (!hit.self && onTable(hit.x, hit.y)) || p3((q ||= bare())[0], 0, q[1]); D.play(c.quick(toss(p))); yield .42; const n = birds[i + 1]; D.play((function* () { yield* arrive(n, land[i]); if (n.kind !== 'robin') yield* eats(n); else yield* n.looks(.4); })()); yield .62;
    }
    yield* trust();
  }
  /** The place on the table that is farthest from all birds: there the hand covers nobody. */
  function bare() { let best = null; for (const q of [[-.34, .28], [-.04, .36], [.14, .3], [-.42, .12], [-.3, -.2]]) { const [x, z] = at(...q), d = Math.min(...birds.filter(b => b.mode !== 'away').map(b => Math.hypot(b.x - x, b.z - z))); if (!best || d > best.d) best = {d, q}; } return best.q; }
  function place() { fox.x = SEAT[0]; fox.z = SEAT[1]; fox.yaw = FACE; fox.floor = S0; fox.y = S0 + UP; Object.assign(sitting, {sit: 1, full: 1}); maus.x = MAUS[0]; maus.z = MAUS[1]; maus.y = maus.floor = ground(...MAUS) + .01; maus.yaw = Math.atan2(D3[0] * .8 + R3[0] * .3, D3[1] * .8 + R3[1] * .3); pose(); }
  /** The last grains lie in his open paw, and the Rotkehlchen looks at them. */
  function* trust() {
    const b = birds[3]; D.play(c.glide(shots.paw, 1.8)); bite.visible = true; yield* D.over(.45, u => { sitting.paw = u; sitting.full = 1 - u; }); while (b.mode !== 'stand') yield null; b.look = [-.3, .4]; b.tilt = .35; sound('call:robin', .3);
    yield* c.turn({at: () => V(b.x, b.y + .16, b.z), hint: .1}); me.phase = 'paw'; b.look = [0, 0]; b.tilt = 0; while (b.hop > 0) yield null;
    const A = onPaw(-.235, .075), edge = [A.x - R3[0] * .23 + D3[0] * .05, A.z - R3[1] * .23 + D3[1] * .05]; for (const o of birds) if (o !== b && o.mode === 'stand' && Math.hypot(o.x - edge[0], o.z - edge[1]) < .26) D.play(o.hops(clampOn([o.x - R3[0] * .28, o.z - R3[1] * .28]), {quick: 1.2})); yield* b.hops(edge, {long: .2, quick: 1.5}); yield* b.turns(Math.atan2(R3[0], R3[1]));
    const y0 = b.y, x0 = b.x, z0 = b.z, yaw0 = b.yaw, yaw1 = Math.atan2(R3[0] * .8 + D3[0] * .5, R3[1] * .8 + D3[1] * .5), B = V(); yield* D.over(.07, u => { b.crouch = .6 * u; }); yield* D.over(.2, u => { onPaw(-.235, .072, B); b.x = lerp(x0, B.x, u); b.z = lerp(z0, B.z, u); b.y = lerp(y0, B.y, u); b.yaw = yaw0 + c.turned(yaw0, yaw1) * u; b.hop = bump(u) * .07; b.crouch = .6 * (1 - u); b.wing = .35 * bump(u); }, u => u); b.hop = b.wing = 0; riding = b; sound('pop', .25); yield* b.flicks(1);
    for (let i = 0; i < 3; i++) { const o = bite.children[i]; yield* b.pecks(o.getWorldPosition(V()), () => { o.visible = false; sound('twig', .07); }); if (i < 2) { b.look = [i ? -.8 : .5, .3]; yield .16; b.look = [0, 0]; } } b.look = [-.7, .55]; b.tilt = .3; yield .75; b.tilt = 0;
    // and off they go, one after the other
    riding = null; me.phase = 'end'; sound('flutter', .35); D.play((function* () { yield 1.2; sound('call:robin', .5); })()); D.play(c.glide(shots.table, 1.6)); D.play(D.over(.4, u => { sitting.joy = u; })); for (const [i, k] of [3, 0, 1, 2].entries()) D.play(leave(birds[k], i * .11)); D.play(D.over(.5, u => { sitting.paw = 1 - u; })); yield 1.35; yield* c.finish(me.home);
  }
  /** A place on the back of his outstretched paw; long: how far along it, up: above its middle (in the arm's own measures). */
  const onPaw = (long, up, o = V()) => { const a = forest.foxRig.parts.arms[1]; a.updateWorldMatrix(true, false); return a.localToWorld(o.set(.034, long, up)); };
  const FACE = Math.atan2(-R3[0] * .989 + D3[0] * .15, -R3[1] * .989 + D3[1] * .15), UP = .24;

  return Object.assign(me, {
    shots,
    start() {
      this.stop(); if (!set) { build(); birds = ['sparrow', 'sparrow', 'finch', 'robin'].map(k => createBird(c, k, {floor: () => TOP, sound})); bite = new THREE.Group(); for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(all[0].geometry, all[i % 2 ? 3 : 0].material); bite.add(o); } }
      for (const o of all) { heap.add(o); o.position.copy(o.home); o.rotation.copy(o.turn); o.scale.setScalar(1); o.visible = true; o.still = o.by = null; o.hits = 0; } loose = [];   // every grain comes back, also those the birds have eaten
      bite.visible = false; bite.children.forEach(o => { o.visible = true; });
      forest.scene.add(set, heap, bite, ...birds.map(b => b.g)); heap.visible = true; heap.scale.setScalar(1); for (const b of birds) Object.assign(b, {mode: 'away', to: null, peck: 0, hop: 0, wing: 0, crouch: 0, alert: 0}); for (const b of birds) b.g.visible = false; tossed = 0; look = riding = null; Object.assign(sitting, {sit: 0, full: 0, toss: 0, paw: 0, joy: 0, turn: 0, nod: 0}); forest.foxGear.hold(null); forest.timeOfDay(.12, true); me.phase = 'give';
      maus.x = GIVES[0]; maus.z = GIVES[1]; maus.y = maus.floor = ground(...GIVES) + .01; maus.yaw = Math.atan2(MEET[0] - GIVES[0], MEET[1] - GIVES[1]); forest.teleport(-31.5, 9.6); c.enter({at: [...MEET, Math.atan2(GIVES[0] - MEET[0], GIVES[1] - MEET[1])], friends: {mouse: maus}, clear: [...at(.35, .1), 1.9, 2.1]}); cam.k = 1; c.snap(); c.cut(shots.give()); forest.redrawShadows(); D.play(give());
    },
    stop() { me.phase = 'off'; for (const o of [set, heap, bite, ...loose, ...birds.map(b => b.g)]) o?.removeFromParent(); },
    step(dt) {
      if (me.phase === 'off') return; falling(dt / D.tempo); for (const b of birds) b.step(dt);
      if (bite.visible) { const A = onPaw(-.165, .085), f = fox.yaw; bite.children.forEach((o, i) => { o.position.set(A.x + Math.sin(f + i * 2.1) * .024, A.y + .024, A.z + Math.cos(f + i * 2.1) * .024); o.rotation.y = i * 1.3; }); } if (riding) { const A = onPaw(-.235, .072); riding.x = A.x; riding.y = A.y; riding.z = A.z; }
    },
    resize() { const s = {give: shots.give, ready: shots.table, paw: shots.paw, end: shots.table}[me.phase]; if (s && cam.k >= 1) c.cut(s()); },
  });
}
