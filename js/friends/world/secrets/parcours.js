/* The fitness trail on the hill in the south-east, three stops of round timber beside the path as there are in many Swiss woods: a log to
   balance along, three hurdles, and a pair of rings. A tap on one of them, and Fuchs does what it is for. A small post
   with a cut-in picture stands at each. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, lumpy, mesh, part, trick, twig} from './common.js';
import {rng} from '../noise.js';

const G = 9.4, LOG = {x: 82.6, z: 77.2, half: 2.3, high: .62, r: .17}, HURDLES = {x: 76.6, z: 82.4, apart: 2.7, high: [.26, .33, .4], wide: 1.5, clear: .3}, RINGS = {x: 69.4, z: 85.8, beam: 2.95, rope: .8, apart: .6, half: 1.45};
/** AWAY: how far before the end of the log he springs up; RUN: how far before the first hurdle he starts. He walks there first, round everything. */
const AWAY = 1.2, RUN = 2.1;
const HANG = 1.04;   // from his feet to his paws when he hangs

export function fitnessTrail(c) {
  const g = c.groundY, R = rng(61), r = (a, b) => a + (b - a) * R(), yLog = Math.max(g(LOG.x - LOG.half, LOG.z), g(LOG.x + LOG.half, LOG.z)) + LOG.high, yRing = g(RINGS.x, RINGS.z) + RINGS.beam - RINGS.rope, hurdle = k => ({x: HURDLES.x + (k - 1) * HURDLES.apart, z: HURDLES.z}), gh = g(HURDLES.x, HURDLES.z);
  const places = [
    {k: 0, x: LOG.x, z: LOG.z, up: .7, stand: {x: LOG.x - LOG.half - AWAY, z: LOG.z}, touch: [-1.7, -.6, .6, 1.7].map(d => [LOG.x + d, yLog - .15, LOG.z, .75])},
    {k: 1, x: HURDLES.x, z: HURDLES.z, up: .5, stand: {x: HURDLES.x - HURDLES.apart - RUN, z: HURDLES.z}, touch: [0, 1, 2].map(k => [hurdle(k).x, gh + .35, HURDLES.z, 1.15])},
    {k: 2, x: RINGS.x, z: RINGS.z, up: 1.4, stand: {x: RINGS.x + .1, z: RINGS.z + .95}, touch: [[RINGS.x, yRing - 1.4, RINGS.z, 1], [RINGS.x, yRing - .1, RINGS.z, 1.1], [RINGS.x, yRing + .8, RINGS.z, 1.2]]}];
  let rings = null, shade = null, run = null, theta = 0, omega = 0;
  const long = () => RINGS.rope + (run?.on && !run.off ? .55 : .1);
  /** The rings swing as a pendulum, longer and slower when he hangs on them. */
  function swing(dt, aim) { for (let left = dt; left > 1e-5; left -= .008) { const h = Math.min(.008, left), w2 = G / long(), was = omega; omega -= w2 * Math.sin(theta) * h; if (aim == null) omega *= 1 - .8 * h; else { const e = .5 * omega * omega + w2 * (1 - Math.cos(theta)); omega += Math.sign(omega || 1) * Math.max(-.5, Math.min(1.1, (w2 * (1 - Math.cos(aim)) - e) * .9)) * h; } theta += omega * h; if (run && was * omega < 0 && Math.abs(theta) > .15) c.cue('creak', .3); } }
  /** A leap from height y0 to y1 with `up` m/s at the start: how long it lasts, and the height after s seconds. */
  const leap = (y0, y1, up) => ({air: (up + Math.sqrt(up * up + 2 * G * (y0 - y1))) / G, y: s => y0 + up * s - G / 2 * s * s});
  return {
    kind: 'fitness', reach: 1.2, size: .9, at: [HURDLES.x, HURDLES.z], places,
    build(group) {
      const wood = (tint, seed = 0) => (x, y, z, n) => new THREE.Color(tint).multiplyScalar(.86 + .2 * Math.sin((x * 7 + z * 5 + y * 19) + Math.sin(x * 23 + y * 31 + z * 27 + seed) * 1.5)).lerp(new THREE.Color('#6d8f3e'), Math.max(0, n - .8) * .5), cut = (x, y, z) => new THREE.Color(Math.sin(Math.hypot(y * 1.0, z) * 160) > .3 ? '#e2bd84' : '#c99a5e');
      const V = a => new THREE.Vector3(...a), pole = (a, b, w, sides = 10) => { const A = V(a), B = V(b), d = B.clone().sub(A); return new THREE.CylinderGeometry(w * .95, w, d.length(), sides, 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...A.add(B).multiplyScalar(.5).toArray()); };
      /** The post beside a stop: slanted on top, with a round plate on which one sees what to do. */
      const post = (x, z, lines) => { const y = g(x, z), P = (a, b) => [x + a * .085, y + 1.02 + b * .085, z + .1]; const out = [[pole([x, y - .1, z], [x, y + 1.2, z], .08), wood('#a2744a')], [new THREE.CylinderGeometry(.17, .17, .03, 24).rotateX(Math.PI / 2).translate(x, y + 1.02, z + .085), '#e9d8b0'], [new THREE.TorusGeometry(.17, .014, 6, 28).translate(x, y + 1.02, z + .1), '#4c7a45']]; for (const l of lines) out.push(typeof l[0] === 'number' ? [new THREE.SphereGeometry(l[2] * .085, 10, 8).scale(1, 1, .4).translate(...P(l[0], l[1])), '#c65a26'] : [twig(l.map(p => P(...p)), .0125, .0125, 5), '#c65a26']); return out; };
      const parts = [];
      // the log, flattened on top by many paws, on two crossed trestles
      { const y = yLog - LOG.r, body = new THREE.CylinderGeometry(LOG.r, LOG.r * 1.08, LOG.half * 2 + .5, 20, 24).rotateZ(Math.PI / 2), p = body.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > LOG.r * .72) p.setY(i, LOG.r * .72 + (p.getY(i) - LOG.r * .72) * .25); body.computeVertexNormals(); parts.push([body.translate(LOG.x, y + .02, LOG.z), (a, b, d, n) => Math.abs(a - LOG.x) > LOG.half + .24 ? cut(a, b - y, d - LOG.z) : wood('#b5804f', 2)(a, b, d, 0)]);
        for (const s of [-1, 1]) { const x = LOG.x + s * (LOG.half - .45); for (const e of [-1, 1]) parts.push([pole([x + e * .05, g(x, LOG.z + e * .42) - .12, LOG.z + e * .42], [x + e * .05, y + .1, LOG.z - e * .23], .062), wood('#8b6240', 5)]); } }
      parts.push(...post(LOG.x - LOG.half - 1, LOG.z - 1.2, [[0, 1.05, .32], [[0, .75], [0, -.15]], [[-.95, .5], [0, .42], [.95, .5]], [[0, -.15], [-.3, -.8]], [[0, -.15], [.3, -.8]], [[-1.2, -.95], [1.2, -.95]]]));
      // the hurdles: each a little higher than the one before, seen from the left
      for (let k = 0; k < 3; k++) { const {x, z} = hurdle(k), y = g(x, z), h = HURDLES.high[k]; for (const s of [-1, 1]) parts.push([pole([x, g(x, z + s * HURDLES.wide / 2) - .15, z + s * HURDLES.wide / 2], [x, y + h + .1, z + s * HURDLES.wide / 2], .06), wood('#8b6240', k)]); parts.push([pole([x, y + h - .05, z - HURDLES.wide / 2 - .14], [x, y + h - .05, z + HURDLES.wide / 2 + .14], .05), wood('#c08d58', k)]); }
      parts.push(...post(HURDLES.x - HURDLES.apart - .9, HURDLES.z - 1.05, [[.15, 1.0, .32], [[.1, .7], [-.1, .1]], [[-.1, .1], [.75, .15], [.95, -.3]], [[-.1, .1], [-.85, -.15]], [[.1, .55], [.75, .75]], [[.25, -1.1], [.25, -.5]]]));
      // the frame of the rings: two braced posts and a beam
      { const y = g(RINGS.x, RINGS.z), top = y + RINGS.beam; for (const s of [-1, 1]) { const x = RINGS.x + s * RINGS.half; parts.push([pole([x, g(x, RINGS.z) - .2, RINGS.z], [x, top + .08, RINGS.z], .1), wood('#94693f', s)], [pole([x, top - .62, RINGS.z], [x - s * .55, top - .04, RINGS.z], .05), wood('#8b6240', s)], [pole([x, g(x, RINGS.z - .8) - .1, RINGS.z - .85], [x, y + 1.6, RINGS.z], .055), wood('#8b6240', s + 3)]); }
        parts.push([pole([RINGS.x - RINGS.half - .22, top, RINGS.z], [RINGS.x + RINGS.half + .22, top, RINGS.z], .085), wood('#b5804f', 7)]); for (const s of [-1, 1]) parts.push([new THREE.TorusGeometry(.098, .017, 6, 16).rotateY(Math.PI / 2).translate(RINGS.x + s * RINGS.apart, top, RINGS.z), '#cdb488']); }
      parts.push(...post(RINGS.x - RINGS.half - .75, RINGS.z - .3, [[0, .35, .3], [[0, .05], [0, -.55]], [[0, 0], [-.4, .5], [-.4, .95]], [[0, 0], [.4, .5], [.4, .95]], [[0, -.55], [-.2, -1.1]], [[0, -.55], [.25, -1.05]]]));
      // where many have jumped, the ground is bare and strewn with bark
      for (let k = 0; k < 70; k++) { const which = k % 3, [x0, z0, w, d] = which === 0 ? [RINGS.x, RINGS.z + .1, .85, .8] : which === 1 ? [HURDLES.x, HURDLES.z, 3.8, .5] : [LOG.x + (k % 2 ? 1 : -1) * (LOG.half + .5), LOG.z, .5, .5], x = x0 + r(-w, w), z = z0 + r(-d, d); parts.push([lumpy(new THREE.IcosahedronGeometry(1, 0), .3, 2, k).scale(r(.03, .075), .012, r(.02, .045)).rotateY(r(0, TAU)).translate(x, g(x, z) + .012, z), ['#8a5a34', '#a26e40', '#6f4729'][k % 3]]); }
      group.add(mesh(parts, 'fitness trail', true));
      // the rings hang down from (0, 0, 0)
      const hang = []; for (const s of [-1, 1]) hang.push([new THREE.CylinderGeometry(.02, .02, RINGS.rope - .1, 6, 14, true).translate(s * RINGS.apart, -(RINGS.rope - .1) / 2 - .09, 0), (x, y) => new THREE.Color(Math.sin(y * 95) > 0 ? '#d9c293' : '#b99b67')], [new THREE.TorusGeometry(.125, .028, 10, 28).translate(s * RINGS.apart, -RINGS.rope - .09, 0), '#d49a58']);
      rings = mesh(hang, 'rings'); rings.position.set(RINGS.x, yRing + RINGS.rope, RINGS.z); group.add(rings);
      shade = blob(.36); shade.scale.setScalar(.42); shade.visible = false; group.add(shade);
    },
    start(p, x, z) { run = {k: p.k, x, z, y: g(x, z), done: -1}; },
    update(t, dt, reduced) {
      run.t = t; const step = [this.log, this.hurdles, this.hang][run.k].call(this, t, dt, reduced); if (step?.at) run.at = step.at; return step;
    },
    /** Up at one end, along it with his arms out, a wild wobble in the middle, and down at the other. */
    log(t, dt, reduced) {
      const a = LOG.x - LOG.half, b = LOG.x + LOG.half, d = 1, yaw = Math.PI / 2, foot = {x: a - AWAY, z: LOG.z}, end = {x: b + 1.4, z: LOG.z}, up = leap(g(foot.x, foot.z), yLog, 4.3), down = leap(yLog, g(end.x, end.z), 1.9), look = x => ({x: 2 * x - foot.x, z: LOG.z + .1, up: .3});
      if (reduced) return t > 4 ? null : {state: {}, yaw: .2, at: {x: LOG.x, y: yLog, z: LOG.z}, flat: true, look: look(LOG.x)};
      const reach = Math.hypot(foot.x - run.x, foot.z - run.z) / 2.8, UP = reach + .3 + up.air, WALK = UP + 5.4, DOWN = WALK + down.air;
      if (t < reach) { const u = t / reach; return {state: {moving: true, speed: 2.8}, yaw: Math.atan2(foot.x - run.x, foot.z - run.z), at: null, pos: {x: run.x + (foot.x - run.x) * u, z: run.z + (foot.z - run.z) * u}, look: look(a)}; }
      if (t < UP) { const q = t - reach - .3, w = Math.max(0, q) / up.air; return {state: trick('hopin', (t - reach) / (UP - reach)), yaw, at: {x: foot.x + (a + .1 - foot.x) * w, y: q > 0 ? up.y(q) : g(foot.x, foot.z), z: LOG.z}, flat: true, look: look(a), tight: .3}; }
      if (t < WALK) { // he slows down in the middle, sways, throws his arms about, and goes on
        const q = (t - UP) / (WALK - UP), wild = ease((q - .42) / .06) * (1 - ease((q - .64) / .08)), go = q < .42 ? q / .42 * .52 : q < .68 ? .52 + (q - .42) * .12 : .551 + (q - .68) / .32 * .449, stride = go * 15 * Math.PI / 2, x = a + d * .1 + (b - a - d * .2) * go, n = Math.floor(stride / Math.PI); if (n > run.done) { run.done = n; c.cue('bark', .7); }
        return {state: trick('balance', {step: stride, lean: Math.sin(t * 2.3) * .13 + Math.sin(t * 7.5) * .3 * wild, wild}), yaw, at: {x, y: yLog, z: LOG.z}, flat: true, look: look(x), tight: .3}; }
      const s = t - WALK, u = s / down.air; if (t < DOWN) return {state: trick('letgo', u), yaw, at: {x: b - .1 + (end.x - b + .1) * u, y: down.y(s), z: LOG.z}, flat: true, look: look(b), tight: .2};
      return this.proud(t - DOWN, {...end, y: g(end.x, end.z)}, yaw);
    },
    /** A run-up, and over all three, each with a spring. */
    hurdles(t, dt, reduced) {
      const list = [0, 1, 2].map(hurdle), a = list[0].x - RUN, b = list[2].x + 1.9, d = 1, yaw = Math.PI / 2;
      if (reduced) return t > 2.6 ? null : {state: trick('gaze', t / 2.6), yaw: Math.atan2(HURDLES.x - run.x, HURDLES.z - run.z)};
      const V = 3, reach = Math.hypot(a - run.x, HURDLES.z - run.z) / 2.8; if (t < reach) { const u = t / reach; return {state: {moving: true, speed: 2.8}, yaw: Math.atan2(a - run.x, HURDLES.z - run.z), at: null, pos: {x: run.x + (a - run.x) * u, z: run.z + (HURDLES.z - run.z) * u}, look: {x: a, z: HURDLES.z, up: .3}}; }
      const x = a + d * V * (t - reach), end = {x: b, z: HURDLES.z}; if ((x - b) * d >= 0) return this.proud(t - reach - Math.abs(b - a) / V, {...end, y: g(b, HURDLES.z)}, yaw);
      // in the air the way up and down is that of a thrown stone: how high he must spring says how long he flies, and so how far before the bar he takes off
      const look = {x: 2 * x - a, z: HURDLES.z + .1, up: .3}, half = list.map((h, k) => V * Math.sqrt(2 * (HURDLES.high[k] + HURDLES.clear) / G)), k = list.findIndex((h, k) => Math.abs(x - h.x) < half[k]);
      if (k >= 0) { const l = half[k], u = ((x - list[k].x) * d + l) / (2 * l), y0 = g(list[k].x - d * l, HURDLES.z), y1 = g(list[k].x + d * l, HURDLES.z); if (u < .2) run.air = false; if (u > .93 && !run.air) { run.air = true; c.cue('thud', .6); c.puff(x, y1, HURDLES.z, 2); } return {state: trick('hurdle', u), yaw, at: {x, y: y0 + (y1 - y0) * u + (HURDLES.high[k] + HURDLES.clear) * 4 * u * (1 - u), z: HURDLES.z}, flat: true, look, tight: .2}; }
      const y = g(x, HURDLES.z);
      return {state: {moving: true, speed: V}, yaw, at: {x, y, z: HURDLES.z}, flat: true, look, tight: .2};
    },
    /** He springs up to the rings, swings there and back, and lets go at the front. */
    hang(t, dt, reduced) {
      const look = {x: RINGS.x, z: RINGS.z + .1, up: .5}, y0 = g(RINGS.x, RINGS.z), grip = () => ({x: RINGS.x, y: yRing + RINGS.rope - Math.cos(theta) * (RINGS.rope + .1) - HANG * Math.cos(theta), z: RINGS.z + Math.sin(theta) * (RINGS.rope + .1 + HANG)});
      if (reduced) { theta = 0; return t > 4 ? null : {state: {}, yaw: 0, at: {x: RINGS.x, y: y0, z: RINGS.z + .2}, flat: true, look}; }
      const come = .7, jump = come + .75; if (t < come) { const u = ease(t / come); return {state: {moving: true, speed: 1.8}, yaw: 0, at: null, pos: {x: run.x + (RINGS.x - run.x) * u, z: run.z + (RINGS.z - run.z) * u}, look}; }
      if (t < jump) { const u = (t - come) / .75, k = ease((u - .55) / .45), to = grip(); omega = 0; theta *= .9; return {state: trick('reachup', u), yaw: 0, at: {x: RINGS.x, y: y0 + (to.y - y0) * k, z: RINGS.z}, flat: true, look}; }
      if (!run.on) { run.on = true; omega = 1.0; c.cue('creak', .5); }
      if (!run.off) { swing(dt, t < jump + 4.6 ? .5 : .42); const at = grip(); if (t > jump + 4.6 && omega > 0 && theta > .16 && theta < .34) { const v = omega * (RINGS.rope + HANG * .6); run.off = {t, z: at.z, y: at.y, h: Math.min(2.2, v), v: .35}; } else return {state: trick('hang', {tilt: theta, pump: Math.max(-1, Math.min(1, omega / 1.4))}), yaw: 0, at, flat: true, look, tight: .45}; }
      swing(dt, null); const o = run.off, q = t - o.t, air = o.air ||= (o.v + Math.sqrt(o.v * o.v + 2 * G * Math.max(.05, o.y - g(RINGS.x, o.z + .9)))) / G, w = Math.min(q, air), z = o.z + o.h * w, y = g(RINGS.x, z);
      if (q < air) return {state: trick('letgo', q / air), yaw: 0, at: {x: RINGS.x, y: Math.max(y, o.y + o.v * q - G / 2 * q * q), z}, flat: true, look: {...look, z}};
      return this.proud(q - air, {x: RINGS.x, y, z}, 0);
    },
    /** Down on the ground: his knees give, and he throws up his arms. */
    proud(s, p, yaw) {
      if (!run.down) { run.down = true; c.cue('thud'); c.puff(p.x, p.y, p.z, 4); } if (s > 2.4) return null; const foot = {x: p.x, z: p.z}, look = {x: p.x, z: p.z, up: .2};
      return s < .6 ? {state: trick('touchdown', s / .6), yaw, at: p, flat: true, pos: foot, look} : {state: {action: 'gesture', gesture: 'cheer', u: part(s, .6, 2.4)}, yaw: .25, at: p, flat: true, pos: foot, look, tight: .3};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      if (!(run?.on && !run.off)) { if (!run?.off) { if (Math.abs(omega) + Math.abs(theta) > .01 && !reduced) swing(dt, null); else theta = reduced ? 0 : Math.sin(time * 1.3) * .015; } }
      rings.rotation.x = -theta; const hangs = run?.on && !run.down; shade.visible = !!hangs; if (hangs && run.at) shade.position.set(run.at.x, g(run.at.x, run.at.z) + .03, run.at.z);
    },
    renew() { theta = omega = 0; },
  };
}
