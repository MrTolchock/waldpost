/* The green woodpecker on the hilltop in the south-east. It lives on ants, and the grassy mound up there is a nest of yellow meadow
   ants. Fuchs keeps quite still, a paw to his mouth: it hops up to the mound, opens it with its beak, licks the ants out
   with its long tongue, looks round, laughs, and flies off in waves to the beech, where it climbs up the trunk. A
   further tap calls it back. If he runs at it, it is gone at once, and returns when he has left. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, mesh, part, trick, twig} from './common.js';
import {BIRD, SIZE as K, greenWoodpecker} from './woodpecker-body.js';
import {fbm, rng} from '../noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), mix = (a, b, k) => a + (b - a) * k;
/** The mound: where, how wide (half), how high. TREE: the beech it flies to, on which side it sits, how thick the trunk is at 1.5, 2, 2.5 and 3 m there. */
const MOUND = [92.7, 61.2], WIDE = .6, HIGH = .32, TREE = [98.8, 55], SIDE = 118 / 57.3, TRUNK = [.571, .562, .55, .539];
const HEAD = .5, FEED = [MOUND[0] + .735, MOUND[1] + .02], START = [FEED[0] + .95, FEED[1] + .22], FACES = -Math.PI / 2, FLEES = 1.9;
/** What it does, one after the other: [name, seconds]. */
const MEAL = [['watch', 1.1], ['hops', 1.75], ['dig', 2.1], ['lick', 3.4], ['listen', 1.3], ['laugh', 2.75], ['turn', .8], ['fly', 2.35], ['climb', 3]], CALLED = [['call', 2.6], ['back', 2.4], ...MEAL.slice(1)];
/** When the notes of its laugh begin (s), as in the recording. */
const NOTES = [.06, .23, .43, .63, .84, 1.05, 1.25, 1.46, 1.66, 1.88];

export function hillWoodpecker(c) {
  const g = c.groundY, m0 = g(...MOUND), stand = {x: MOUND[0] - 1.75, z: MOUND[1] + 1.15}, dome = (x, z) => { const r = Math.hypot(x - MOUND[0], z - MOUND[1]) / WIDE; return r >= 1 ? 0 : HIGH * (1 - r * r) ** 1.3; }, floor = (x, z) => g(x, z) + dome(x, z);
  const place = {x: MOUND[0] + .55, z: MOUND[1] + .1, up: .4, stand, touch: [[MOUND[0], m0 + .25, MOUND[1], .8], [FEED[0] + .5, m0 + .35, FEED[1], .8]]};
  // the hole it digs, on the side it comes from
  const HOLE = V(MOUND[0] + .43, 0, MOUND[1] + .02); HOLE.y = floor(HOLE.x, HOLE.z) + .004; const INTO = V(-.7, -.71, 0).normalize();
  let bird = null, shade = null, ants = null, acts = [], act = null, at = 0, clock = 0, on = 'ground', was = null, blend = 1, run = null, spot = [...START], heading = FACES, alone = 0, idleHop = null, path = null, high = 0, crumbs = null; const seen = [], hole = {k: 0};
  const E = new THREE.Euler(), Qa = new THREE.Quaternion(), M = new THREE.Matrix4();
  const quat = (yaw, pitch, roll = 0) => new THREE.Quaternion().setFromEuler(E.set(-pitch, yaw, roll, 'YXZ')), away = yaw => V(Math.sin(yaw), 0, Math.cos(yaw));
  const WING = {open: 0, flap: 0, hand: 0, twist: 0};

  /** On its feet at (x, z). pitch: how upright; up: how far the neck is stretched; look: [to the side, up]; hop: null or {from, to, k}; aim: where the tip of its beak shall be, and `dir` which way it points; reach: 0…1. */
  function standing({x, z, yaw, pitch = .55, up = 0, look = [0, 0], tilt = 0, crouch = 0, hop = null, aim = null, dir = null, reach = 0, beak = 0, tongue = 0, tail = .12, spread = 0, bend = .1, wing = 0}) {
    let k = 1, lift = 0, fx = x, fz = z; if (hop) { k = hop.k; const e = part(k, .16, .84); lift = Math.sin(e * Math.PI) * hop.high; x = mix(hop.from[0], hop.to[0], ease(k * .9 + .1 * k)); z = mix(hop.from[1], hop.to[1], ease(k)); const f = ease(e); fx = mix(hop.from[0], hop.to[0], f); fz = mix(hop.from[1], hop.to[1], f); crouch += .3 * (1 - part(k, 0, .16)) * part(k, 0, .08) + .35 * part(k, .84, .92) * (1 - part(k, .92, 1)); pitch -= .22 * Math.sin(e * Math.PI); }
    const f = away(yaw), s = V(f.z, 0, -f.x), y = floor(x, z), H = V(x, y + BIRD.stand * K * (1 - .32 * crouch) + lift * .9, z).addScaledVector(f, -.012 * K), q = quat(yaw, pitch), airy = hop ? Math.sin(part(k, .16, .84) * Math.PI) : 0;
    const feet = [-1, 1].map(d => { const p = V(fx, 0, fz).addScaledVector(s, d * .0225 * K).addScaledVector(f, .010 * K + airy * .012); p.y = floor(p.x, p.z) + lift * 1.0; return {at: p, up: UP.clone().addScaledVector(f, .5 * airy).normalize(), ahead: f.clone().addScaledVector(s, d * .16).addScaledVector(UP, -.35 * airy).normalize()}; });
    const z1 = away(yaw + look[0]).multiplyScalar(Math.cos(look[1])).addScaledVector(UP, Math.sin(look[1])), rest = bird.rest(H, q, bend, up), u1 = UP.clone().addScaledVector(s, tilt);
    if (reach > 0) { const d = dir.clone(), goal = aim.clone().addScaledVector(d, -BIRD.beak * K); rest.lerp(goal, reach); z1.lerp(d, reach).normalize(); u1.lerp(f.clone().addScaledVector(UP, .6), reach); }
    const w = {...WING, open: wing, flap: wing * .5}; return {at: H, q, bend, head: {at: rest, z: z1, up: u1}, feet, wings: [w, w], tail: {pitch: tail, spread, yaw: 0}, beak, tongue};
  }
  /** Held to the trunk at the height h, the angle a round it. push: how far off it is; look as above, but sideways round the trunk. */
  const thick = h => { const u = Math.max(0, Math.min(2.999, (h - 1.5) * 2)), i = Math.floor(u); return mix(TRUNK[i], TRUNK[i + 1], u - i); }, ty = g(...TREE);
  function clinging({a = SIDE, h, off = 0, look = [0, 0], up = 0, beak = 0, wing = 0, flap = 0, tail = 0, lean = .16, hand = 0}) {
    const out = V(Math.cos(a), 0, Math.sin(a)), side = V(-out.z, 0, out.x).multiplyScalar(-1), H = V(TREE[0], ty + h, TREE[1]).addScaledVector(out, thick(h) + .062 * K + off), z = UP.clone().addScaledVector(out, lean).normalize(), y = out.clone().addScaledVector(UP, -lean).normalize(), x = V().crossVectors(y, z), q = new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(x, y, z));
    const feet = [-1, 1].map(d => { const b = a - d * .03 * K / thick(h), n = V(Math.cos(b), 0, Math.sin(b)), hh = h + .024 * K; return {at: V(TREE[0], ty + hh, TREE[1]).addScaledVector(n, thick(hh) + .004 + off * .8), up: n, ahead: UP.clone().addScaledVector(side, d * .22).normalize()}; });
    const z1 = UP.clone().multiplyScalar(Math.cos(look[0]) * .75).addScaledVector(side, Math.sin(look[0])).addScaledVector(out, .34 + look[1]).normalize(), w = {...WING, open: wing, flap, hand}; return {at: H, q, bend: -.05, head: {at: bird.rest(H, q, -.05, up).addScaledVector(out, .012 * K), z: z1, up: out.clone().addScaledVector(UP, .25)}, feet, wings: [w, w], tail: {pitch: -.27 + tail, spread: .35, yaw: 0}, beak, tongue: 0};
  }
  /** In the air: at p, flying along `d`; beat: phase of the wings; shut: 1 with closed wings; brake: 1 when it throws itself upright before landing. */
  function flying(p, d, beat, shut, brake) {
    const flat = Math.hypot(d.x, d.z), yaw = Math.atan2(d.x, d.z), pitch = mix(Math.atan2(d.y, flat) * .7 + .06, 1.25, brake), q = quat(yaw, pitch), down = Math.cos(beat), A = mix(.82, .6, brake), w = {open: mix(mix(1, .7, Math.max(0, down)), .02, shut), flap: mix(.12 + A * Math.sin(beat), .1, shut), hand: mix(.42 * Math.sin(beat - 1.25), 0, shut), twist: mix(-.22 * down, 0, shut) - .3 * brake * (1 - shut)}, low = -Math.max(0, Math.min(1, (p.y - floor(p.x, p.z) - .2) / .4)); w.flap = Math.max(w.flap, low); w.hand = Math.max(w.hand, low * .6);
    const f = V(0, 0, 1).applyQuaternion(q), u = V(0, 1, 0).applyQuaternion(q), s = V(1, 0, 0).applyQuaternion(q), feet = [-1, 1].map(k => ({at: p.clone().addScaledVector(s, k * .02 * K).addScaledVector(u, mix(-.034, -.056, brake) * K).addScaledVector(f, mix(-.03, .02, brake) * K), up: u.clone().addScaledVector(f, -.9 * (1 - brake)).normalize(), ahead: u.clone().multiplyScalar(-.8 * (1 - brake)).addScaledVector(f, mix(-.4, 1, brake)).normalize()}));
    const ahead = away(yaw).addScaledVector(UP, Math.sin(pitch * (1 - brake)) * .8).normalize(); return {at: p.clone(), q, bend: mix(0, -.15, brake), head: {at: bird.rest(p, q, 0, -.4).lerp(bird.rest(p, q, 0, .3), brake), z: ahead, up: UP.clone().addScaledVector(away(yaw), -.1)}, feet, wings: [w, w], tail: {pitch: .02 - .35 * brake, spread: mix(.12 + .3 * (1 - shut), 1, brake), yaw: 0}, beak: 0, tongue: 0};
  }
  const ghost = (a, b, k) => { a.at.lerp(b.at, k); a.q.slerp(b.q, k); a.bend = mix(a.bend, b.bend, k); for (const n of ['at', 'z', 'up']) a.head[n].lerp(b.head[n], k); a.feet.forEach((f, i) => { for (const n of ['at', 'up', 'ahead']) f[n].lerp(b.feet[i][n], k); f.up.normalize(); f.ahead.normalize(); }); a.wings = a.wings.map((w, i) => Object.fromEntries(Object.keys(w).map(n => [n, mix(w[n], b.wings[i][n], k)]))); for (const n of ['pitch', 'spread', 'yaw']) a.tail[n] = mix(a.tail[n], b.tail[n], k); a.beak = mix(a.beak, b.beak, k); a.tongue = mix(a.tongue, b.tongue, k); return a; };

  /** The flight between two places as a curve with waves in it: it beats its wings, shuts them and sinks, beats again. */
  function route(from, to, back) {
    const d = to.clone().sub(from), l = d.length(), mid = [.22, .5, .8].map((u, i) => from.clone().addScaledVector(d, u).add(V(0, back ? [.12, .05, .25][i] : [.7, .4, -.35][i], back ? 0 : [-.3, -.2, .1][i]))); return new THREE.CatmullRomCurve3([from, ...mid, to], false, 'centripetal');
  }
  const WAVES = [[0, .66], [1.04, 1.46], [1.78, 9]], beats = t => WAVES.some(([a, b]) => t >= a && t < b), wave = t => .17 * Math.sin((t - .32) / .8 * TAU) * ease(t / .5) * ease((1.95 - t) / .5);
  function flight(t, long, out) { const u = t / long, s = (u < .2 ? 2.5 * u * u : u - .1) / .9 * 1.0, k = Math.min(1, s * (1 - .0) + .0), slow = k < .8 ? k : .8 + .2 * Math.sin((k - .8) / .2 * Math.PI / 2) ** 1; path.getPointAt(Math.min(1, slow), out); out.y += wave(t); return out; }

  const cry = t => { let o = 0; for (const n of NOTES) o = Math.max(o, Math.max(0, 1 - Math.abs(t - n - .07) / .075)); return o; };
  const once = (name, when, dt) => at >= when && at - dt < when;
  /** Keeps its tail out of the grass: it lifts the tail, and if that is not enough it stands less upright. */
  function clearTail(p) {
    let n = 0; const tip = a => V(0, (.007 + Math.sin(a) * BIRD.tail) * K, -(.076 + Math.cos(a) * BIRD.tail) * K).applyQuaternion(p.q).add(p.at);
    while (n++ < 40) { const t = tip(p.tail.pitch); if (t.y > floor(t.x, t.z) + .02) break; if (p.tail.pitch < .5) p.tail.pitch += .05; else p.q.multiply(Qa.setFromAxisAngle(V(1, 0, 0), .04)); }
    return p;
  }
  /** The next picture of the bird: moves on by dt within what it is doing. */
  function doing(dt, time, still, pos) {
    const [name, long] = act || ['idle', Infinity], u = at / long, yawTo = (x, z) => { let a = Math.atan2(x - spot[0], z - spot[1]) - heading; while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return Math.max(-1.5, Math.min(1.5, a)); }, base = {x: spot[0], z: spot[1], yaw: heading};
    const flick = Math.max(0, Math.sin(time * 1.9) - .93) * 10 * still, glance = t => { const i = Math.floor(t * 1.5), k = ease(part(t * 1.5 - i, 0, .22)), v = n => Math.sin(n * 91.7) * .85; return mix(v(i - 1), v(i), k); };   // a bird's head stands still, then is somewhere else
    if (name === 'idle' && on === 'trunk') return clinging({h: high, look: [glance(time * .6) * .9 * still, .1], up: .3, tail: .04 * flick});
    if (name === 'idle') {
      // pecks here and there, hops a step and back, looks up
      const t = clock % 9, pecks = t > 3 && t < 5.6 ? bell(part(t, 3, 5.6)) : 0, aim = V(spot[0] + Math.sin(heading) * .36, 0, spot[1] + Math.cos(heading) * .36), dir = away(heading).multiplyScalar(.5).addScaledVector(UP, -.86); aim.y = floor(aim.x, aim.z) + .015 + .035 * Math.max(0, Math.sin(t * 9)) * still;
      return standing({...base, pitch: .55 - .5 * pecks, bend: .1 - .35 * pecks, look: [glance(time) * still, -.05], up: .35, tilt: .2 * Math.sin(time * .7) * still, tail: .1 + .12 * flick, aim, dir, reach: pecks});
    }
    if (name === 'watch') return standing({...base, pitch: .66, up: 1, look: [yawTo(pos.x, pos.z) * .75 * ease(at / .2) * (1 - ease((at - .75) / .2)), .08], tilt: .22 * ease((at - .35) / .15) * (1 - ease((at - .8) / .15)), tail: .1});
    if (name === 'hops') { const n = 3, each = long / n, i = Math.min(n - 1, Math.floor(at / each)), k = part(at - i * each, .1, .4), P = j => [mix(act.from[0], FEED[0], j / n), mix(act.from[1], FEED[1], j / n)], want = Math.atan2(FEED[0] - act.from[0], FEED[1] - act.from[1]); heading = mix(act.yaw, i === n - 1 ? FACES : want, ease(at / .3)); if (at - i * each >= .4 && at - dt - i * each < .4) c.cue('step-grass', .25); const a = P(i), b = P(i + 1); spot = k < 1 ? a : b; return standing({x: spot[0], z: spot[1], yaw: heading, pitch: .5, up: .4, look: [glance(time * .8) * .4 * (k > 0 && k < 1 ? 0 : 1), 0], hop: k > 0 && k < 1 ? {from: a, to: b, k, high: .1} : null, tail: .1 + .2 * (k > 0 && k < 1 ? 1 : 0)}); }
    if (name === 'dig' || name === 'lick') {
      const inn = name === 'dig' ? ease(at / .3) : 1, stroke = name === 'dig' && at > .35 ? (at - .35) * 3.4 : 0, i = Math.floor(stroke), f = stroke - i, hit = name === 'dig' ? (f < .62 ? ease(f / .62) : 1 - ease((f - .62) / .2)) : 0, fling = name === 'dig' ? (i % 2 ? 1 : -1) * Math.sin(part(f, .82, 1) * Math.PI) * .35 : 0, out = name === 'lick' ? ease((at - long + .35) / .35) : 0;
      if (name === 'dig') { if (stroke && f > .8 && !seen[i]) { seen[i] = 1; hole.k = Math.min(1, hole.k + .2); c.cue('step-earth', .35); throwCrumbs(i); } }
      // the tongue: three times deep into the galleries, and each time ants come out with it
      const l = name === 'lick' ? ease((at - .15) / .3) : 0, lickT = Math.max(0, at - .45), wavey = name === 'lick' && at > .45 && at < long - .4 ? (.5 - .5 * Math.cos(lickT * TAU / .62)) : 0, tongue = (.012 + .05 * wavey) * l * (1 - out), gap = name === 'dig' ? .085 * hit - .012 * hole.k : mix(-.012, .046, l);
      const dir = INTO.clone().applyAxisAngle(UP, fling * .6), aim = HOLE.clone().addScaledVector(INTO, -gap); aim.y += Math.abs(fling) * .05; act.tongue = tongue; return standing({...base, pitch: mix(.5, -.12, inn * (1 - out)) + .05 * hit, bend: mix(.1, -.3, inn * (1 - out)), up: .3 * out, aim, dir, reach: inn * (1 - out), beak: .16 * l * (1 - out), tongue, tail: .1 + .25 * inn * (1 - out), crouch: .1 * inn * (1 - out)});
    }
    if (name === 'listen') return standing({...base, pitch: mix(.5, .68, ease(at / .3)), up: ease(at / .3), look: [at < .55 ? -.9 * ease(at / .15) : mix(-.9, .8, ease((at - .55) / .15)), .1], tilt: at > .9 ? .25 : 0, tail: .1});
    if (name === 'laugh') { if (once(name, .28, dt)) c.cue('yaffle', 1); const o = cry(at - .3), up = ease(at / .25) * (1 - ease((at - long + .3) / .3)); return standing({...base, pitch: mix(.6, .74, up), up: 1, look: [.15, .1 + .38 * up + .05 * o], beak: .04 + .3 * o * up, tail: .1 + .06 * o, bend: .1 + .05 * o}); }
    if (name === 'call') { if (once(name, .25, dt)) c.cue('yaffle', 1); const o = cry(at - .27); return clinging({h: high, look: [.45, .25], up: .6, beak: .03 + .3 * o, tail: .03 * o}); }
    if (name === 'turn') { const to = Math.atan2(TREE[0] - spot[0], TREE[1] - spot[1]); let a = to - act.yaw; while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; const i = at < .4 ? 0 : 1, k = part(at - i * .4, .03, .3); heading = act.yaw + a * (i + ease(k)) / 2; return standing({...base, yaw: heading, pitch: .6, up: .6, hop: k > 0 && k < 1 ? {from: spot, to: spot, k, high: .07} : null}); }
    if (name === 'fly' || name === 'back') {
      const back = name === 'back', gather = .16; if (at < gather) { const k = ease(at / gather); return back ? clinging({h: high, off: .02 * k, wing: .5 * k, flap: .5 * k}) : standing({...base, crouch: 1.3 * k, pitch: .5, wing: .55 * k, tail: -.05}); }
      if (!path) { on = 'air'; const s = was.at.clone(); let e; if (back) { e = V(START[0], 0, START[1]); e.y = floor(e.x, e.z) + BIRD.stand * K + .05; } else e = clinging({h: 1.62}).at; path = route(s, e, back); c.cue('flutter', 1); }
      const t = at - gather, l = long - gather, p = flight(t, l, V()), n = flight(Math.min(l, t + .03), l, V()), d = n.sub(flight(Math.max(0, t - .03), l, V())), brake = Math.max(ease((t - l + .42) / .34), back ? 1 - ease((t - .12) / .3) : 0), shut = beats(t) ? 0 : 1; act.shut = mix(act.shut ?? 0, shut, 1 - Math.exp(-dt * 26)); act.beat = (act.beat ?? .9) + dt * TAU * mix(7.2, 8.4, brake) * (1 - .85 * act.shut);
      const q = flying(p, brake > .95 && act.dir ? act.dir : d.lengthSq() > 1e-7 ? (act.dir = d.clone().normalize()) : act.dir, act.beat, act.shut, brake); const land = ease((t - l + .16) / .16);
      if (land > 0) { let e; if (back) { heading = act.yawTo ??= Math.atan2(act.dir.x, act.dir.z); spot = [...START]; e = standing({x: spot[0], z: spot[1], yaw: heading, pitch: .7, wing: .8 * (1 - land * .7), crouch: .6, spread: .6}); } else e = clinging({h: 1.62, wing: .75 * (1 - land), flap: .4}); ghost(q, e, land); } return q;
    }
    if (name === 'climb') { if (once(name, .02, dt)) c.cue('hollowstep', .5); const n = 5, each = .4, i = Math.min(n, Math.floor(Math.max(0, at - .45) / each)), f = Math.max(0, at - .45) - i * each, k = i < n ? ease(f / .15) : 0; high = 1.62 + (i + k) * .15; if (i < n && at > .45 && f < .15 && f + 0 >= 0 && f - dt < 0) c.cue('hollowstep', .22); const jump = i < n && f < .15 ? Math.sin(f / .15 * Math.PI) : 0; return clinging({h: high, off: .016 * jump, look: [i >= n ? .5 * ease((at - .45 - n * each) / .2) : 0, .05 + .1 * (1 - jump)], up: .5 * (1 - jump), tail: -.05 * jump, wing: .12 * (1 - ease(at / .2))}); }
    return standing(base);
  }
  const bell = u => Math.min(1, ease(u / .16), ease((1 - u) / .16)); let flung = [];
  function throwCrumbs(i) { const R = rng(31 + i); for (let k = 0; k < 3; k++) { const f = flung[(i * 3 + k) % flung.length], s = i % 2 ? 1 : -1; f.p.copy(HOLE); f.v.set(.35 + R() * .7, 1 + R() * .7, s * (.3 + R() * .8)); f.on = true; } }
  function begin(list) { acts = list.map(a => [...a]); next(); }
  function next() { act = acts.shift() || null; at = 0; path = null; seen.length = 0; if (act) { act.from = [...spot]; act.yaw = heading; } if (was) blend = 0; }

  return {
    kind: 'woodpecker', reach: .5, size: .8, at: MOUND, clear: [MOUND[0] + .55, MOUND[1] + .1, 1.35], places: [place],
    build(group) {
      // the mound: fine earth that the ants have carried up, grown over with grass and thyme; bare where the bird has been before
      const dg = new THREE.CircleGeometry(WIDE * 1.12, 40, 0, TAU), rings = 14, seg = 40, pos = [], idx = []; dg.dispose(); for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) { const r = WIDE * 1.06 * i / rings, a = j / seg * TAU, x = MOUND[0] + Math.cos(a) * r, z = MOUND[1] + Math.sin(a) * r; pos.push(x, floor(x, z) + (fbm(x * 9, z * 9) - .5) * .02 * (1 - i / rings) - (i === rings ? .05 : -.004) , z); if (i < rings) { const p = i * seg + j, q = i * seg + (j + 1) % seg; idx.push(p, q, p + seg, q, q + seg, p + seg); } }
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); eg.setIndex(idx); eg.computeVertexNormals();
      const bare = (x, z) => ease((.27 - Math.hypot(x - HOLE.x, (z - HOLE.z) * .9)) / .1), parts = [[eg, (x, y, z) => new THREE.Color('#7f9a3c').lerp(new THREE.Color('#5f7d2e'), fbm(x * 14, z * 14)).lerp(new THREE.Color('#a9763f').lerp(new THREE.Color('#7d5128'), fbm(x * 40, z * 40)), bare(x, z))]], R = rng(911);
      for (let k = 0; k < 230; k++) { const a = R() * TAU, r = WIDE * 1.12 * Math.sqrt(R()), x = MOUND[0] + Math.cos(a) * r, z = MOUND[1] + Math.sin(a) * r; if (bare(x, z) > .15) continue; const y = floor(x, z) - .01, h = .07 + R() * .1, q = R() * TAU, b = .02 + R() * .05; parts.push([twig([[x, y, z], [x + Math.cos(q) * b * .4, y + h * .6, z + Math.sin(q) * b * .4], [x + Math.cos(q) * b, y + h, z + Math.sin(q) * b]], .009, .0015, 3), ['#8fae45', '#7a9c39', '#a3bb58', '#6b8c33'][k % 4]]); }
      for (let k = 0; k < 46; k++) { const a = R() * TAU, r = WIDE * (.35 + .6 * R()), x = MOUND[0] + Math.cos(a) * r, z = MOUND[1] + Math.sin(a) * r; if (bare(x, z) > .02) continue; parts.push([new THREE.IcosahedronGeometry(.013 + R() * .008, 0).translate(x, floor(x, z) + .045 + R() * .03, z), ['#c58ad0', '#b574c4', '#d8a6df'][k % 3]]); }
      for (let k = 0; k < 40; k++) { const a = R() * TAU, r = .05 + R() * .24, x = HOLE.x + Math.cos(a) * r, z = HOLE.z + Math.sin(a) * r; parts.push([new THREE.IcosahedronGeometry(.006 + R() * .009, 0).translate(x, floor(x, z) + .006, z), k % 2 ? '#8a5a2d' : '#b98549']); }
      group.add(mesh(parts, 'ant mound', false));
      // the hole: a dark dent that grows while it digs
      hole.m = new THREE.Mesh(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({name: 'ant hole', color: '#24150b', transparent: true, opacity: .92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6})); hole.m.name = 'ant hole'; const e = .02, nx = (floor(HOLE.x - e, HOLE.z) - floor(HOLE.x + e, HOLE.z)) / (2 * e), nz = (floor(HOLE.x, HOLE.z - e) - floor(HOLE.x, HOLE.z + e)) / (2 * e); hole.m.quaternion.setFromUnitVectors(UP, V(nx, 1, nz).normalize()); hole.m.position.copy(HOLE); hole.m.position.y += .004; group.add(hole.m);
      // yellow meadow ants, busy round the hole
      const ag = mesh([[new THREE.SphereGeometry(.0055, 7, 5).scale(.8, .8, 1.25).translate(0, .006, -.009), '#b87a24'], [new THREE.SphereGeometry(.0034, 6, 5).translate(0, .006, 0), '#cc9133'], [new THREE.SphereGeometry(.0042, 6, 5).translate(0, .0065, .0075), '#c2822a'], ...[-1, 1].flatMap(s => [-.004, 0, .004].map(z => [twig([[0, .006, z], [s * .006, .009, z * 1.6], [s * .011, 0, z * 2.4]], .0008, .0005, 3), '#8f5a18']))], 'ant'); ants = new THREE.InstancedMesh(ag.geometry, ag.material, 26); ants.name = 'yellow ants'; ants.frustumCulled = false; group.add(ants);
      crumbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.011, 0), new THREE.MeshLambertMaterial({name: 'crumbs', color: '#8a5a2d'}), 18); crumbs.name = 'crumbs'; crumbs.frustumCulled = false; group.add(crumbs); flung = Array.from({length: 18}, () => ({p: V(0, -50, 0), v: V(), on: false}));
      shade = blob(.36); group.add(shade); bird = greenWoodpecker(); group.add(bird.g);
    },
    start() { run = {t: 0}; begin(on === 'trunk' ? CALLED : MEAL); if (on !== 'trunk') spot = [...spot]; },
    update(t, dt, reduced) {
      if (!act && t > .3) return null;
      // the camera looks half-way between him and `look`: so that lies as far beyond the bird as he stands before it
      const b = was?.at || V(FEED[0], m0 + .2, FEED[1]), far = on === 'ground' ? 0 : 1, to = far ? [b.x - .1, b.z + 2.6, .5 + (b.y - m0) * .75, 1.55] : [Math.min(b.x, FEED[0] + .5) - .5, b.z + 1.95, .45, 2.2], k = 1 - Math.exp(-dt * (far ? 7 : 2.6)), l = run.l ||= [...to]; for (let i = 0; i < 4; i++) l[i] = mix(l[i], to[i], k);
      if (!far) run.away = 0; else run.away = (run.away || 0) + dt; const quiet = .06 + .8 * Math.min(1, t / 18);
      // when it has flown up his paw comes down from his mouth, and goes over his eyes to look after it
      return {state: reduced ? {} : far && run.quiet ? run.away < .3 ? trick('hush', mix(run.quiet, 1, run.away / .3)) : trick('gaze', Math.min(.5, (run.away - .3) * .35)) : far ? trick('gaze', Math.min(.5, run.away * .35)) : trick('hush', run.quiet = quiet), yaw: Math.atan2(b.x - stand.x, b.z - stand.z), look: {x: 2 * l[0] - stand.x, z: 2 * l[1] - stand.z, up: l[2]}, tight: l[3]};
    },
    stop() { run = null; if (act && on === 'ground') begin([['turn', .5], ['fly', 2.35], ['climb', 3]]); },
    idle(dt, time, pos, {reduced}) {
      const still = reduced ? 0 : 1; dt = Math.min(dt, .1); clock += dt; at += dt; if (act && at >= act[1]) { if (act[0] === 'fly') { on = 'trunk'; high = 1.62; } if (act[0] === 'back') { on = 'ground'; spot = [...START]; } next(); blend = 1; }
      const d = Math.hypot(pos.x - (was?.at.x ?? START[0]), pos.z - (was?.at.z ?? START[1])), home = Math.hypot(pos.x - START[0], pos.z - START[1]);
      // he comes too close without keeping still: off it goes; it comes back when he has been away for a while
      if (!run && !act && on === 'ground' && d < FLEES) begin([['fly', 2.35], ['climb', 3]]);
      alone = !run && !act && on === 'trunk' && home > 6 ? alone + dt : 0; if (alone > 7) { alone = 0; begin([['back', 2.4]]); }
      const q = doing(dt, time, still, pos); if (on !== 'trunk') { clearTail(q); for (const f of q.feet) f.at.y = Math.max(f.at.y, floor(f.at.x, f.at.z)); } if (blend < 1 && was) { blend = Math.min(1, blend + dt / .16); const old = was; was = q; const b = ease(blend); const o = ghost(old, q, Math.max(b, 1 - Math.exp(-dt * 30))); bird.pose(o); was = o; } else { was = q; bird.pose(q); }
      const y = floor(was.at.x, was.at.z), up = was.at.y - y; shade.position.set(was.at.x, y + .015, was.at.z); shade.scale.setScalar(.2 + up * .12); shade.material.uniforms.uK.value = on === 'trunk' ? 0 : .4 * Math.max(0, 1 - up / 2.2);
      const size = .012 + .05 * ease(hole.k); hole.m.scale.set(size * 1.15, 1, size); if (!act && home > 10) hole.k = 0;
      ants.instanceColor ||= null; for (let i = 0; i < ants.count; i++) { const sp = .05 + (i % 5) * .012, r = .07 + (i * 37 % 19) / 100, a = i * 2.4 + time * sp / r * (i % 2 ? 1 : -1) * still, rr = r + .025 * Math.sin(time * .9 + i * 1.7), x = HOLE.x + Math.cos(a) * rr, z = HOLE.z + Math.sin(a) * rr; M.compose(V(x, floor(x, z) + .002, z), Qa.setFromEuler(E.set(0, Math.atan2(-Math.sin(a), Math.cos(a)) * (i % 2 ? 1 : -1) + (i % 2 ? 0 : Math.PI) * 0, 0, 'YXZ')), V(1, 1, 1)); ants.setMatrixAt(i, M); } ants.instanceMatrix.needsUpdate = true;
      flung.forEach((f, i) => { if (f.on) { f.v.y -= 9.4 * dt; f.p.addScaledVector(f.v, dt); const y = floor(f.p.x, f.p.z) + .008; if (f.p.y < y) { f.p.y = y; f.v.multiplyScalar(0); if (f.v.y <= 0) f.on = false; } } M.makeTranslation(f.p.x, f.p.y, f.p.z); crumbs.setMatrixAt(i, M); }); crumbs.instanceMatrix.needsUpdate = true;
    },
    renew() { acts = []; act = null; at = 0; on = 'ground'; was = null; path = null; blend = 1; spot = [...START]; heading = FACES; hole.k = 0; alone = 0; for (const f of flung) { f.on = false; f.p.y = -50; } },
    /** For the tests and for looking closely: what it is doing now. */
    floorAt: floor, treeY: ty,
    get now() { return {on, act: act?.[0] || 'idle', at, p: was?.at, slack: Math.max(0, ...(was?.feet || []).map(f => f.slack || 0))}; },
  };
}
