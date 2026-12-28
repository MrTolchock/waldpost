/* Biber has two sticks for Fuchs, one with its bark, one gnawed white. A tap on the brook just below his dam, and both fly to where she has
   tapped. Then Fuchs runs along the bank to the bridge, the camera swims with the sticks, and from the bridge he sees which one comes first.
   The water does the rest (secrets/drift.js, as for the bark boat): fast in the middle, slow along the banks, round the stones. */
import {TRICKS} from '../characters3d.js';
import {arm, bend, bell} from '../fox-gear.js';
import {mesh, twig, leaf} from '../world/secrets/common.js';
import {createAfloat, createDrift, stonesOf} from '../world/secrets/drift.js';
import {fbm} from '../world/noise.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k));
Object.assign(TRICKS, {
  // a stick in each fist, shown to the front; u: how far
  twosticks(p, u, t) { for (const i of [0, 1]) arm(p, i, -.95 + Math.sin(t * 2.3 + i * 2) * .05, .32, u); if (p.head) { p.head.rotation.x += .1 * u; p.head.rotation.z += Math.sin(t * 1.6) * .06 * u; } if (p.tail) p.tail.rotation.y += Math.sin(t * 8) * .3 * u; },
  // both arms swing back, then forward and up: at u = .44 the sticks fly
  tossboth(p, u) { const back = bell(u / .44, .5, .82), out = soft((u - .32) / .13) * (1 - soft((u - .74) / .26)); for (const i of [0, 1]) { arm(p, i, -.95, .32, 1 - soft(u / .2)); arm(p, i, .85, .3, back); arm(p, i, -1.9, .22, out); } bend(p, .1 * back + .24 * out); if (p.head) p.head.rotation.x -= .12 * out; if (p.tail) p.tail.rotation.x += .3 * out; },
  // at the railing: both paws on it, leaning over a little. u: {k: how far, down: how low he looks, yaw}
  atrail(p, u, t) { bend(p, .2 * u.k); for (const i of [0, 1]) arm(p, i, -1.18, .16, u.k); if (p.head) { p.head.rotation.x += (.34 * u.down - .1) * u.k; p.head.rotation.y += u.yaw * u.k; p.head.rotation.z += Math.sin(t * 1.7) * .05 * u.k; } if (p.tail) p.tail.rotation.y += Math.sin(t * 7) * .35 * u.k; p.ears.forEach(e => { e.rotation.x += .12 * u.k; }); },
});

const LONG = .46, WOOD = '#f1ddb0', TOOTH = '#dcc18c', START = [22.75, -10.72], MEET = [23.74, -17.08];

/** One stick along z, its middle at the origin, both ends gnawed to a blunt point by Biber's teeth. */
function stick(THREE, bark) {
  const C = new THREE.Color(), R = bark ? .031 : .028, pale = (x, y, z) => C.set(WOOD).lerp(new THREE.Color(TOOTH), Math.sin(z * 210 + Math.atan2(y, x) * 1.3) > .55 ? .8 : .15 * fbm(x * 60, z * 40)), skin = (x, y, z) => { const q = fbm(x * 90 + 3, z * 26 + y * 90); return z > .035 && z < .085 ? pale(x, y, z) : q > .66 ? C.set('#c9a57c') : C.set('#6d4a2d').lerp(new THREE.Color('#93683f'), q * 1.2); };
  const parts = [[twig([[0, 0, -LONG / 2 + .05], [.011, .005, -LONG * .18], [-.009, 0, LONG * .16], [0, 0, LONG / 2 - .05]], R, R * .88, 10), bark ? skin : pale]]; for (const s of [-1, 1]) parts.push([new THREE.ConeGeometry(R * (s < 0 ? 1 : .88), .056, 10).rotateX(s * Math.PI / 2).translate(0, 0, s * (LONG / 2 - .023)), pale]);
  if (bark) { parts.push([twig([[.015, .01, -.06], [.05, .035, -.035], [.075, .05, 0]], .01, .006, 6), '#6d4a2d']); const l = leaf(.17, .42, .18), p = l.attributes.color; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * .42, p.getY(i) * .62, p.getZ(i) * .2); l.rotateY(.7).translate(.075, .05, 0); parts.push([l, (x, y) => C.set(y > .062 ? '#7fae3e' : '#94c04c')]); }
  const o = mesh(parts, bark ? 'the stick with bark' : 'the white stick'); o.rotation.order = 'YXZ'; o.frustumCulled = false; return o;
}

export function createSticks(c) {
  const {THREE, V, forest, world, D, cam, fox, ui, sound, ground, fit} = c, T = world.terrain, brook = T.streams.find(s => s.id === 'brook'), S = brook.samples, near = (x, z) => T.streamAt(x, z, {}).i, FROM = near(...START), BRIDGE = near(13, -3), day = forest.look?.M.water?.uniforms.uDay || {value: new THREE.Color(1, 1, 1)};
  const home = world.friends.beaver.at, beaver = {x: home[0], z: home[1], y: ground(...home) + .01, yaw: 0, state: {rest: 'happy'}}, drift = createDrift({stream: brook, stones: stonesOf(T, brook, FROM - 6, BRIDGE + 70), last: BRIDGE + 74}), pair = new THREE.Group();
  const runs = [0, 1].map(k => { const o = stick(THREE, !k); return {k, o, wet: createAfloat([o], day), on: false, turn: 0, i: 0, x: 0, z: 0}; }), v = V(), here = {}, way = V(), eye = {p: V(), l: V(), d: V(-1, 0, 0), on: false};
  for (const r of runs) { r.wet.wash.scale.set(.5, 1, .92); r.o.traverse(m => { m.renderOrder ||= 2; }); }
  const deck = {up: [13, -3.3], down: [13.02, -2.79]}, BANK = (() => { const p = S[FROM], q = S[FROM + 2], l = Math.hypot(q.x - p.x, q.z - p.z), nx = (q.z - p.z) / l, nz = -(q.x - p.x) / l, s = nz < 0 ? 1 : -1, d = brook.width(FROM) / 2 + .55; return [p.x + nx * s * d, p.z + nz * s * d]; })();
  const tall = () => forest.camera.aspect < 1, me = {phase: 'off', home: [...BANK, 0], runs, eye};

  const shots = {
    give: () => { const y = beaver.y; return fit([V(home[0], y + (tall() ? 2.15 : 2.3), home[1]), V(home[0] + .45, y + .5, home[1]), V(MEET[0] - .42, y + 1.7, MEET[1]), V(MEET[0], y - .06, MEET[1] + .1), V(home[0], y - .05, home[1] + .2), ...(tall() ? [] : [V(MEET[0] - 1.1, y + .6, MEET[1])])], [-.28, .2, 1], .93); },
    bank: () => { const [x, z] = BANK, y = ground(x, z), w = S[FROM]; return fit([V(x, y + 1.86, z), V(x - .6, y + 1, z), V(x + .6, y + 1, z), V(w.x - .85, brook.level[FROM], w.z + .7), V(w.x + .85, brook.level[FROM], w.z + .7)], tall() ? [-.12, .42, 1] : [-.16, .34, 1], .93); },
    under: () => { const y = ground(...deck.down); return fit([V(13, y + 1.86, -2.6), V(12.25, y + .3, -2.4), V(13.8, y + .3, -2.4), V(12.7, -.35, -.75), V(13.6, -.35, -.75)], tall() ? [.1, .4, 1] : [.14, .32, 1], .94); },
  };
  /** The camera swims behind the two of them, a little above the water, and looks where they go. */
  function swim(dt, snap) {
    const a = runs[0], b = runs[1], i = (a.i + b.i) / 2, far = Math.hypot(a.x - b.x, a.z - b.z); drift.at(Math.min(BRIDGE - 8, i + 7), here); way.set(here.dx, 0, here.dz); eye.d.lerp(way, snap ? 1 : 1 - Math.exp(-dt * 1.6)).normalize();
    const back = (tall() ? 2.6 : 2.3) + far * .75, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, y = drift.at(i, here).y, x = mx - eye.d.x * back, z = mz - eye.d.z * back; v.set(x, Math.max(y + (tall() ? 1.55 : 1.25) + far * .18, ground(x, z) + .7), z); eye.p.lerp(v, snap ? 1 : 1 - Math.exp(-dt * 3)); v.set(mx + eye.d.x * 1.3, y + (tall() ? .42 : .3), mz + eye.d.z * 1.3); eye.l.lerp(v, snap ? 1 : 1 - Math.exp(-dt * 3.4)); return eye;
  }
  const lying = (o, at, yaw) => { o.position.copy(at); o.position.y += .035; o.rotation.set(0, yaw + Math.PI / 2, 0); };

  function* give() {
    yield* c.gift({id: 'beaver', friend: beaver, thing: pair, lay: lying, up: 1, glad: .35});
    // a blink, and he stands at the brook with a stick in each fist
    yield* c.dip(() => { for (const r of runs) forest.scene.attach(r.o); pair.removeFromParent(); c.place(...BANK, 0); beaver.state = {rest: 'happy'}; c.cut(shots.bank()); me.phase = 'ready'; D.play((function* () { while (me.phase === 'ready') { fox.state = {action: 'trick', trick: 'twosticks', u: 1, rest: 'curious'}; yield null; } })()); D.play(D.all(...runs.map(r => c.toPaw(r.o, r.k ? 0 : 1, .01, [-.5, r.k ? .3 : -.3, 0])))); });
    const w = S[FROM], hit = yield* c.turn({at: () => V(w.x, brook.level[FROM] + .03, w.z), hint: .2}), p = hit.self ? null : c.ground3(hit.x, hit.y), s = p ? S[clamp(near(p.x, p.z) || FROM, FROM - 5, FROM + 6)] : w, on = p && Math.hypot(p.x - s.x, p.z - s.z) < 2.5; yield* race(on ? p.x : s.x, on ? p.z : s.z);
  }
  /** Both fly to where she has tapped, one a little to the left, one a little to the right. */
  function* race(px, pz) {
    me.phase = 'race'; const at = drift.at(near(px, pz), {}), nx = -at.dz, nz = at.dx, room = at.half - .22, off = clamp((px - at.x) * nx + (pz - at.z) * nz, -room, room), first = Math.random() < .5 ? 1 : -1, to = [0, 1].map(k => { const s = (k ? -1 : 1) * first, o = clamp(off + s * .17, -room, room); return V(at.x + nx * o + at.dx * s * .05, at.y, at.z + nz * o + at.dz * s * .05); }); const yaw0 = fox.yaw; let flew = false; sound('rustle', .2);
    D.play(c.face(Math.atan2(at.x - fox.x, at.z - fox.z), .2));
    yield* D.over(.88, u => { fox.state = {action: 'trick', trick: 'tossboth', u, rest: 'happy'}; if (u >= .44 && !flew) { flew = true; for (const r of runs) D.play(c.quick(fly(r, to[r.k]))); } }, u => u);
    fox.state = {rest: 'delighted', lookAt: {yaw: 0, pitch: .5}}; while (!runs.every(r => r.on)) yield null; yield .12;
    D.play(ahead()); c.stage.lens = 2.1; swim(0, true); cam.k = 1; const a = {p: cam.p.clone(), l: cam.l.clone()}; let k = 0, crossed = false;
    for (;;) { k = Math.min(1, k + D.dt / 1.7); const e = swim(D.dt), s = soft(k); cam.p.lerpVectors(a.p, e.p, s); cam.l.lerpVectors(a.l, e.l, s); const lead = Math.max(runs[0].i, runs[1].i); if (lead > BRIDGE - 8) { crossed = true; break; } if (me.phase !== 'race') return; yield null; }
    // they are under the bridge: over to the other railing
    me.phase = 'under'; D.play(across()); yield .32; c.stage.lens = 0; c.cut(shots.under()); let won = null, both = 0, w = 0;
    while (w < 6) { w += D.dt; for (const r of runs) if (r.i > BRIDGE + 4.5 && !r.home) { r.home = true; both++; won ||= r; } if (won && !me.won) { me.won = won.k ? 'white' : 'bark'; w = Math.max(w, 1.5); } if (both === 2 && runs.every(r => r.i > BRIDGE + 9)) break; yield null; }
    me.phase = 'done'; yield* c.show('cheer', 1.8, 'delighted'); yield* c.finish();
  }
  function* fly(r, to) { forest.scene.attach(r.o); const a = r.o.position.clone(), q = r.o.quaternion.clone(), w = drift.at(near(to.x, to.z), {}), yaw = Math.atan2(w.dx, w.dz) + (r.k ? .5 : -.4), end = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0, 'YXZ')), spin = new THREE.Quaternion(), X = V(1, 0, 0); yield* D.over(.62, u => { r.o.position.lerpVectors(a, to, u); r.o.position.y += Math.sin(u * Math.PI) * .55; spin.setFromAxisAngle(X, (1 - u) * -5.2); r.o.quaternion.slerpQuaternions(q, end, soft(u * 1.4)).multiply(spin); }, u => u);
    sound('plop', .8 + r.k * .15); c.drop(to.x, to.z, .9); c.spray.burst(to.x, to.y + .03, to.z, 9, {out: .8, up: 1.7, wide: .12, floor: to.y - .03, drop: .05}); drift.launch(r, near(to.x, to.z), to.x, to.z, yaw, w.dx * .5, w.dz * .5); r.ring = 0; r.on = true; r.home = false; }
  /** Along the bank and onto the bridge; there he waits and sees them come. */
  function* ahead() {
    const west = [11.15, -3.2]; for (const [x, z] of world.plan(fox.x, fox.z, ...west) || [west]) yield* c.walk(x, z, {speed: 3.3}); yield* c.walk(...deck.up, {speed: 2.2}); yield* c.face(Math.PI * .999, .35); if (me.phase !== 'race') return; yield* c.show('waving', 1.5, 'happy'); let k = 0;
    while (me.phase === 'race') { k = Math.min(1, k + D.dt / .5); const r = runs[0].i > runs[1].i ? runs[0] : runs[1], d = Math.hypot(r.x - fox.x, r.z - fox.z); fox.state = {action: 'trick', trick: 'atrail', u: {k: soft(k), down: clamp(1.5 - d / 4), yaw: clamp(c.turned(fox.yaw, Math.atan2(r.x - fox.x, r.z - fox.z)) * .6, -.5, .5)}, rest: d < 4 ? 'delighted' : 'curious'}; yield null; }
  }
  function* across() { D.play((function* () { yield* c.walk(...deck.down, {speed: 2}); yield* c.face(0, .22); let k = 0; while (me.phase === 'under') { k = Math.min(1, k + D.dt / .4); fox.state = {action: 'trick', trick: 'atrail', u: {k: soft(k), down: 1.05, yaw: 0}, rest: me.won ? 'delighted' : 'curious'}; yield null; } })()); }

  return Object.assign(me, {
    shots, BANK, FROM, BRIDGE, drift,
    start() {
      this.stop(); forest.timeOfDay(.3, true); me.phase = 'give'; me.won = null; for (const r of runs) { r.on = r.home = false; r.wet.show(r, 0); r.o.visible = true; r.o.scale.setScalar(1); pair.add(r.o); r.o.position.set((r.k ? -1 : 1) * .036, r.k ? .012 : 0, r.k ? .03 : -.02); r.o.rotation.set(0, r.k ? .06 : -.05, r.k ? 2.4 : .3); }
      forest.teleport(23.2, -15.5); beaver.yaw = Math.atan2(MEET[0] - home[0], MEET[1] - home[1]); c.enter({at: [...MEET, beaver.yaw + Math.PI], friends: {beaver}}); cam.k = 1; c.snap(); c.cut(shots.give()); forest.redrawShadows(); D.play(give());
    },
    stop() { me.phase = 'off'; pair.removeFromParent(); for (const r of runs) { r.on = false; r.wet.show(r, 0); r.wet.wash.removeFromParent(); r.o.removeFromParent(); } },
    step(dt) {
      for (const r of runs) if (r.on) {
        if (!r.wet.wash.parent) forest.scene.add(r.wet.wash); drift.move(r, dt); const o = runs[1 - r.k]; if (o.on) { const dx = r.x - o.x, dz = r.z - o.z, d = Math.hypot(dx, dz) || 1; if (d < .2) { const p = (.2 - d) * Math.min(1, dt * 6) / 2; r.x += dx / d * p; r.z += dz / d * p; } }
        r.turn += r.rollV * dt * .5; r.o.position.set(r.x, r.y + .012 + clamp(r.lift, -.02, .03) * .6, r.z); r.o.rotation.set(r.pitch * .45, r.yaw, r.turn); r.wet.show(r, Math.min(1, r.age * 3)); if (r.age - r.ring > .8) { r.ring = r.age; c.drop(r.x, r.z, .16 + .2 * r.stir); }
      }
    },
    resize() { const s = {give: shots.give, ready: shots.bank, under: shots.under, done: shots.under}[me.phase]; if (s && cam.k >= 1) c.cut(s()); },
  });
}
