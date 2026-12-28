/* Fisch has nothing to give but company. He leaps once, so that Fuchs sees what fun it is; a tap, and Fuchs is in the pool too. They swim
   side by side, and with every tap both leap out of the water together, three times. Then Fuchs stands on the bank and shakes himself dry. */
import {TRICKS} from '../characters3d.js';
import {arm, bend, bell, swing} from '../fox-gear.js';
import {TAU} from '../world/secrets/common.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k));
/** Turns the whole figure about its middle (y, z above its feet) instead of about its feet. */
const pitchAbout = (p, a, y, z) => { const c = Math.cos(a), s = Math.sin(a); p.root.rotation.x += a; p.root.position.y += y - (y * c - z * s); p.root.position.z += z - (y * s + z * c); };
Object.assign(TRICKS, {
  // out of the water in a bow: stretched out from his nose to the tip of his tail, the paws spread wide, the legs trailing and kicking a little. u: {k: how much of it, pitch: nose up (+) or down}
  leapout(p, u, t) { const k = u.k; TRICKS.swim(p, 1, t); for (const i of [0, 1]) arm(p, i, -2, .82 + Math.sin(t * 11 + i * 2) * .06, k); p.legs.forEach((l, i) => { l.rotation.x += (.1 + Math.sin(t * 13 + i * Math.PI) * .16 - l.rotation.x) * k; l.rotation.z += (i ? 1 : -1) * .14 * k; }); if (p.body) p.body.rotation.z *= 1 - k; if (p.head) p.head.rotation.x += .05 * k; if (p.tail) { p.tail.rotation.x -= 1.0 * k; p.tail.rotation.y *= 1 - .6 * k; } p.ears.forEach(e => { e.rotation.x -= .3 * k; }); pitchAbout(p, -u.pitch, .62, .28); },
  // standing on the bank with bent knees, arms swinging back, then off: at u = .4 he leaves the ground
  plunge(p, u, t) { const low = bell(u / .42, .5, .82), fly = soft((u - .36) / .16); bend(p, .5 * low + .5 * fly); for (const i of [0, 1]) { arm(p, i, .9, .3, low * (1 - fly)); arm(p, i, -2.9, .5, fly); } p.legs.forEach((l, i) => { l.rotation.x += (.55 + (i ? .5 : 0)) * fly; }); if (p.head) p.head.rotation.x -= .4 * fly; if (p.tail) { p.tail.rotation.x += .4 * fly; p.tail.rotation.y += Math.sin(t * 16) * .3; } },
  // the water out of the fur: the twist begins at the head and runs down through the body into the tail, the ears and arms fly out, the eyes are shut
  twistdry(p, u, t) { const e = bell(u, .12, .8), w = t * 36; bend(p, .15 * e); if (p.body) { p.body.rotation.y += Math.sin(w - .9) * .3 * e; p.body.rotation.z += Math.sin(w - .9) * .06 * e; } if (p.head) { p.head.rotation.y += Math.sin(w) * .42 * e; p.head.rotation.z += Math.sin(w + .5) * .17 * e; p.head.rotation.x -= .02 * e; } for (const i of [0, 1]) arm(p, i, -.1, .42 + Math.sin(w - 1.3 + i * Math.PI) * .2, e); if (p.tail) p.tail.rotation.y += Math.sin(w - 2.2) * .75 * e; p.ears.forEach((r, i) => { r.rotation.z += ((i ? 1 : -1) * .3 + Math.sin(w - 1.1) * .34) * e; }); for (const y of p.eyes) y.scale.y *= 1 - .9 * clamp(e * 1.6); },
  // Fisch: his whole body swings when he swims. u: {v: how fast, pitch, turn}
  fishgo(p, u, t) { const w = swing(p, 'fish', t, 7 + 5 * u.v), k = .35 + .4 * Math.min(1.4, u.v); if (p.body) { p.body.rotation.y += Math.sin(w) * .1 * k - .12 * (u.turn || 0); p.body.rotation.z += (u.turn || 0) * .16; } if (p.tail) p.tail.rotation.y += Math.sin(w - 1.1) * .62 * k; p.arms.forEach((a, i) => { a.rotation.z += (i ? 1 : -1) * (.25 + .2 * Math.sin(w * .5 + i)); }); pitchAbout(p, -(u.pitch || 0), .4, 0); },
});

const MID = [60.8, -47.4], RX = 2.4, RZ = 1.75, BANK = [57.55, -42.7], FAR = [58.4, -46], IN = [58.3, -44.95], FLOAT = .86, PACE = 1.75;

export function createCompany(c) {
  const {THREE, V, forest, world, D, cam, fox, ui, sound, ground, fit} = c, T = world.terrain, LEVEL = T.stillLevel(59.6, -47.5), tall = () => forest.camera.aspect < 1, MEET = [57.95, -44.4], NEAR = [59.35, -44.75], fish = {x: MEET[0], z: MEET[1], y: LEVEL - .3, yaw: 0, state: {rest: 'happy'}}, me = {phase: 'off', home: [...BANK, .6], leaps: 0}, v = V();
  const at = (a, off = 0) => { const x = Math.cos(a) * RX, z = Math.sin(a) * RZ, nx = Math.cos(a) / RX, nz = Math.sin(a) / RZ, l = Math.hypot(nx, nz); return [MID[0] + x + nx / l * off, MID[1] + z + nz / l * off]; };
  let swims = false, a = 0, flat = 0, vf = 0, lead = 0, ring = 0, stroke = 0, strokes = 0, leap = null, own = null, again = false, eye = V(), look = V(), mood = 'happy', left = 0;

  const shots = {
    give: () => { const g = ground(...BANK); return fit([V(BANK[0], g + 1.75, BANK[1]), V(BANK[0] + .1, g - .05, BANK[1] + .55), V(FAR[0] + .3, LEVEL + .95, FAR[1] - .55), V(FAR[0], LEVEL - .25, FAR[1] - .5), V(NEAR[0] + .3, LEVEL + .5, NEAR[1])], tall() ? [-.86, .52, .5] : [-1, .36, .2], tall() ? .93 : .9, tall() ? .02 : 0); },
    bank: () => fit([V(BANK[0] - .74, ground(...BANK) + 1.78, BANK[1]), V(BANK[0] + .74, ground(...BANK) + 1.78, BANK[1]), V(BANK[0], ground(...BANK) - .05, BANK[1] + .2), V(MEET[0] + .7, LEVEL + .5, MEET[1] - .3)], tall() ? [.42, .34, 1] : [.5, .28, 1], .92, tall() ? .06 : 0),
  };
  /** The camera stands on the south bank and turns with them, a little closer when they come near. */
  function follow(dt, snap) { const x = (fox.x + fish.x) / 2, z = (fox.z + fish.z) / 2, k = snap ? 1 : 1 - Math.exp(-dt * 2.2), far = tall() ? 5.9 : 4.7; v.set(x * .86 + MID[0] * .14, LEVEL + .28 + (leap ? .2 : 0), z * .86 + MID[1] * .14); look.lerp(v, k); v.set(look.x - far * .3, LEVEL + far * (tall() ? .46 : .38), look.z + far * .92); v.y = Math.max(v.y, ground(v.x, v.z) + .7); eye.lerp(v, k); }

  /* ---------- swimming ---------- */
  /** Fuchs in the water at (x, z): how deep he lies, what his paws do. */
  function float(dt, speed) { const bed = ground(fox.x, fox.z), deep = clamp((LEVEL - bed) / FLOAT), goal = deep > .98 ? .35 + .65 * Math.min(1, speed / 1.4) : deep * .3; flat += (goal - flat) * Math.min(1, dt * 4); fox.y = Math.max(bed + .01, LEVEL - FLOAT + Math.sin(c.t * 2.1) * .025 * deep) + flat * .3; fox.floor = Math.max(bed, LEVEL - .6);
    fox.state = deep > .3 ? {action: 'trick', trick: 'swim', u: flat, rest: mood} : {moving: speed > .1, speed, rest: mood}; if (deep > .3) { if ((ring -= dt) < 0) { ring = speed > .5 ? .4 : 1.2; c.drop(fox.x + Math.sin(fox.yaw) * .3, fox.z + Math.cos(fox.yaw) * .3, speed > .5 ? .8 : .45); } if (speed > .5 && (stroke -= dt) < 0) { stroke = .36; if (++strokes % 2) sound('stroke', .45); const s = strokes % 2 ? 1 : -1, co = Math.cos(fox.yaw), si = Math.sin(fox.yaw); c.spray.burst(fox.x + si * .5 + co * s * .34, LEVEL, fox.z + co * .5 - si * s * .34, 3, {out: .5, up: 1, wide: .1, floor: LEVEL - .04, drop: .05}); } } return deep; }
  const splash = (x, z, big) => { sound('splash', big ? .8 : .45); c.drop(x, z, big ? 1.1 : .8); c.spray.burst(x, LEVEL, z, big ? 24 : 12, {out: big ? 1.5 : .9, up: big ? 2.6 : 2, wide: big ? .32 : .16, floor: LEVEL - .05, drop: big ? .1 : .07}); c.spray.ring(x, LEVEL + .03, z, big ? 1.5 : 1, 1.3); };
  const go = (who, p, dt, turn = 6) => { const dx = p[0] - who.x, dz = p[1] - who.z, d = Math.hypot(dx, dz); who.x = p[0]; who.z = p[1]; if (d > 1e-5) { const to = c.turned(who.yaw, Math.atan2(dx, dz)); who.yaw += to * Math.min(1, dt * turn); who.bend = to; } return dt ? d / dt : 0; };
  /** One round after the other; a leap carries both of them on in a bow. Fisch swims far enough ahead and outside that the two never touch; for the last leap,
      when they come towards us, he lets himself fall back beside Fuchs. */
  function round(dt) {
    vf += (PACE - vf) * Math.min(1, dt * 1.6); const [x0, z0] = at(a), [x1, z1] = at(a + .02), per = .02 / Math.hypot(x1 - x0, z1 - z0); a -= vf * dt * per; if (left > 0) left = Math.max(0, left - dt); const p = at(a), blend = left / 1.2; const s = go(fox, [lerp(p[0], fox.x + Math.sin(fox.yaw) * vf * dt, blend), lerp(p[1], fox.z + Math.cos(fox.yaw) * vf * dt, blend)], dt, 5);
    lead += ((me.leaps < 2 ? .86 : .5) + .06 * Math.sin(c.t * .9) - lead) * Math.min(1, dt * 2); const q = at(a - lead, 1 + Math.max(0, .86 - lead) * .8), fv = go(fish, [fish.x + (q[0] - fish.x) * Math.min(1, dt * 3.2), fish.z + (q[1] - fish.z) * Math.min(1, dt * 3.2)], dt, 7);
    const deep = float(dt, s); fish.y = LEVEL - .3 + Math.sin(c.t * 2.6) * .02; fish.floor = LEVEL - .5; fish.state = {action: 'trick', trick: 'fishgo', u: {v: fv, pitch: 0, turn: clamp((fish.bend || 0) * 3, -1, 1)}, rest: 'happy'}; if ((own ? own.t : 1) > .2 && Math.random() < dt * 2.2) c.drop(fish.x, fish.z, .4);
    if (own) { own.t += dt; hop(own, fish, 1.0); if (own.done) own = null; } if (leap) { leap.t += dt; for (const l of [leap.fox, leap.fish]) { l.t += dt; hop(l, l.who, l.high); } if (leap.fox.done && leap.fish.done) { leap = null; mood = 'laugh'; D.play((function* () { yield 1.3; if (!leap) mood = 'happy'; })()); me.leaps++; } } return deep;
  }
  /** One of them in the air: up, over, nose down, in. */
  function hop(l, who, high) {
    const T0 = .98, u = l.t / T0; if (u < 0) return; if (!l.out) { l.out = true; splash(who.x, who.z, false); } if (u >= 1) { if (!l.done) { l.done = true; splash(who.x + Math.sin(who.yaw) * .2, who.z + Math.cos(who.yaw) * .2, who === fox); } return; } const y = 4 * high * u * (1 - u), pitch = Math.atan2(4 * high * (1 - 2 * u) / T0, 1.9) * 1.05, k = Math.min(1, u * 7, (1 - u) * 7);
    if (who === fox) { fox.y = LEVEL - FLOAT + .3 + y; fox.state = {action: 'trick', trick: 'leapout', u: {k: soft(k), pitch: pitch * k}, rest: 'delighted'}; if (Math.random() < .5) c.spray.burst(fox.x, fox.y + .5, fox.z, 1, {out: .3, up: .2, wide: .25, floor: LEVEL - .05, drop: .05}); } else { fish.y = LEVEL - .3 + y; fish.state = {action: 'trick', trick: 'fishgo', u: {v: 1.6, pitch: pitch * k, turn: 0}, rest: 'delighted'}; }
  }
  const together = () => { if (leap || own) return false; leap = {t: 0, fox: {who: fox, t: -.1, high: .92}, fish: {who: fish, t: 0, high: 1.12}}; return true; }, between = () => V((fox.x + fish.x) / 2, LEVEL + .2, (fox.z + fish.z) / 2), looksAt = () => ({yaw: clamp(c.turned(fox.yaw, Math.atan2(fish.x - fox.x, fish.z - fox.z)), -.6, .6), pitch: .2});

  function* give() {
    yield* D.over(.75, u => { fish.state = {action: 'gesture', gesture: 'waving', u}; }, u => u); 
    // come on in: he shows how
    const b = NEAR, x0 = fish.x, z0 = fish.z, y0 = fish.yaw, to = Math.atan2(b[0] - x0, b[1] - z0); own = {t: 0, high: .85}; yield* D.over(.98, u => { { const k = soft(u * 4); fox.state = {rest: 'surprised', lookAt: {yaw: .1 * k, pitch: .15 * k}}; } fish.yaw = y0 + c.turned(y0, to) * Math.min(1, u * 5); fish.x = lerp(x0, b[0], u); fish.z = lerp(z0, b[1], u); own.t = u * .98; hop(own, fish, .85); }, u => u); own = null; fox.state = {rest: 'delighted', lookAt: looksAt()};
    D.play((function* () { yield* D.over(.5, u => { fish.yaw = to + c.turned(to, Math.atan2(BANK[0] - b[0], BANK[1] - b[1])) * u; fish.y = LEVEL - .3; fish.state = {action: 'trick', trick: 'fishgo', u: {v: .4, pitch: 0, turn: .6}, rest: 'happy'}; }); fish.state = {rest: 'delighted'}; })());
    me.phase = 'ready'; D.play((function* () { while (me.phase === 'ready') { fox.state = {rest: 'delighted', lookAt: looksAt()}; yield null; } })()); yield* c.turn({at: () => V(IN[0], LEVEL + .02, IN[1])}); yield* into();
  }
  /** In with a big splash, and off. */
  function* into() {
    me.phase = 'in'; const p0 = [fox.x, fox.z], y0 = fox.y, yaw = Math.atan2(IN[0] - p0[0], IN[1] - p0[1]), from = fox.yaw; let wet = false; eye.copy(cam.p); look.copy(cam.l); const s0 = {p: cam.p.clone(), l: cam.l.clone()};
    D.play((function* () { let k = 0; follow(0, true); while (k < 1) { k = Math.min(1, k + D.dt / 1.5); follow(D.dt); const e = soft(k); cam.p.lerpVectors(s0.p, eye, e); cam.l.lerpVectors(s0.l, look, e); yield null; } while (me.phase === 'swim' || me.phase === 'in') { follow(D.dt); cam.p.copy(eye); cam.l.copy(look); yield null; } })());
    const TIME = .72, y2 = LEVEL - 1.0, v0 = (y2 - y0) / TIME + 4.8 * TIME; yield* c.quick(D.over(.24 + TIME, u => { const s = u * (.24 + TIME) - .24, f = clamp(s / TIME); fox.yaw = from + c.turned(from, yaw) * Math.min(1, u * 5); fox.x = lerp(p0[0], IN[0], f); fox.z = lerp(p0[1], IN[1], f); fox.floor = Math.max(ground(fox.x, fox.z), LEVEL - .5); fox.y = s < 0 ? y0 : y0 + v0 * s - 4.8 * s * s; fox.state = {action: 'trick', trick: 'plunge', u: s < 0 ? .12 + .26 * (1 + s / .24) : .38 + .62 * f, rest: 'delighted'}; if (fox.y < LEVEL - .32 && s > .2 && !wet) { wet = true; splash(fox.x, fox.z, true); c.spray.burst(fox.x, LEVEL, fox.z, 26, {out: 1.9, up: 3, wide: .4, floor: LEVEL - .05, drop: .11}); } }, u => u));
    flat = 0; const y1 = fox.y; yield* D.over(.4, u => { float(D.dt, .4); fox.y = lerp(y1, fox.y, soft(u)); }); mood = 'happy'; a = 2.62; left = 1.2; vf = .9; lead = .3; swims = true; me.phase = 'swim'; me.leaps = 0; again = false; yield .85;
    // every tap: both leap; one that comes while they are in the air counts for the next time
    for (let n = 0; n < 3; n++) { if (!again) yield* c.turn({at: between, hint: n ? 1.1 : .1}); again = false; together(); while (leap) yield null; yield n < 2 ? .35 : .5; }
    yield* out();
  }
  /** A blink, and he is on the bank: out of the fur with it. */
  function* out() {
    yield* c.dip(() => { me.phase = 'out'; swims = false; own = leap = null; c.place(...BANK, Math.PI * .1); Object.assign(fish, {x: MEET[0] + .35, z: MEET[1] - .5, y: LEVEL - .3, floor: LEVEL - .5}); fish.yaw = Math.atan2(fox.x - fish.x, fox.z - fish.z); fish.state = {rest: 'laugh'}; fox.state = {rest: 'happy'}; c.cut(shots.bank()); });
    sound('shake', .7); let n = 0; yield* D.over(1.25, q => { fox.state = {action: 'trick', trick: 'twistdry', u: q, rest: 'happy'}; if (q > .1 && q < .8 && (n += D.dt) > .05) { n = 0; c.spray.burst(fox.x, fox.y + .5 + Math.random() * .7, fox.z, 6, {out: 2.2, up: 1.2, wide: .34, floor: ground(fox.x, fox.z), drop: .065}); } }, q => q);
    D.play(D.over(1.95, q => { fish.state = q < 1 ? {action: 'gesture', gesture: 'finwave', u: q} : {rest: 'happy'}; }, q => q)); yield* c.show('waving', 1.1, 'delighted'); me.phase = 'end'; yield* c.finish();
  }

  return Object.assign(me, {
    get brisk() { return !!(own || leap); },
    shots, fish, LEVEL, at, together,
    start() {
      this.stop(); forest.timeOfDay(.35, true); me.phase = 'give'; me.leaps = 0; Object.assign(fish, {x: FAR[0], z: FAR[1], y: LEVEL - .3, floor: LEVEL - .5, yaw: Math.atan2(BANK[0] - FAR[0], BANK[1] - FAR[1]), state: {rest: 'happy'}}); forest.teleport(57.6, -42.8);
      c.enter({at: [...BANK, Math.atan2(FAR[0] - BANK[0], FAR[1] - BANK[1])], friends: {fish}}); cam.k = 1; c.snap(); c.cut(shots.give()); forest.redrawShadows(); D.play(give());
    },
    stop() { me.phase = 'off'; swims = false; own = leap = null; mood = 'happy'; left = 0; },
    press(x, y) { if (me.phase === 'swim') { again = true; ui.touched?.(x, y); return true; } return false; },
    step(dt) { if (swims) round(dt); },
    resize() { const s = {give: shots.give, ready: shots.give}[me.phase]; if (s && cam.k >= 1) c.cut(s()); if (me.phase === 'swim') follow(0, true); },
  });
}
