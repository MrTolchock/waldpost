/* What makes a plush friend feel alive, layered over the shared poses of characters3d.js (`animator`, MANNERS, TRICKS):
   - follow-through: ears and tail hang on little springs, so they lag behind a turn, a stop, a hop and every step;
   - squash and stretch: the body stretches in a jump and gives when it lands;
   - reach: an arm that is raised grows a little longer, so a wave reads from far away past the big plush head;
   - gaze: the head (and a part of the body) turns to whatever `state.lookAt` names, softly, and back again;
   - idling: standing still for a while, a friend looks round, stretches and yawns, scratches an ear or sways.
   Everything works on the joints alone and costs a few sums per character. Nothing of it runs with reduced motion. */
import {THREE} from '../scene/materials.js';

const clamp = THREE.MathUtils.clamp, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), bell = (u, a = .2, b = .8) => ease(u / a) * (1 - ease((u - b) / (1 - b)));
/** A damped spring; stiff `k`, damping `c`. Stable for long frames (it steps in 1/60 s pieces). */
function spring(k, c) { let x = 0, v = 0; return {get x() { return x; }, kick(dv) { v += dv; }, step(dt, to = 0) { for (let left = Math.min(dt, .1); left > 1e-5; left -= 1 / 60) { const h = Math.min(left, 1 / 60); v += ((to - x) * k - v * c) * h; x += v * h; } return x; }}; }

/* Little things to do while standing: u = 0…1 over the given seconds. Arms: [left, right]; a raised arm points up and out. */
const raise = (a, i, k, out = 2.35, fwd = -.25) => { a.rotation.z += ((i ? 1 : -1) * out - a.rotation.z) * k; a.rotation.x += (fwd - a.rotation.x) * k; };
const IDLES = {
  round: [3.4, (p, u) => { const k = Math.sin(ease(u) * Math.PI * 2) * .75; if (p.head) { p.head.rotation.y += k; p.head.rotation.z += k * .12; } if (p.body) p.body.rotation.y += k * .22; p.ears.forEach(e => { e.rotation.x += .22 * bell(u); }); }],
  stretch: [3, (p, u) => { const k = bell(u, .3, .72), yawn = bell((u - .25) / .5, .3, .7); p.arms.forEach((a, i) => raise(a, i, k, 2.5)); if (p.body) { p.body.scale.y *= 1 + .1 * k; p.body.scale.x *= 1 - .04 * k; p.body.rotation.x -= .1 * k; } if (p.head) p.head.rotation.x -= .34 * yawn; p.eyes.forEach(e => { e.scale.y *= 1 - .85 * yawn; }); if (p.tail) p.tail.rotation.x += .3 * k; }],
  scratch: [2.4, (p, u, t) => { const k = bell(u, .22, .8), a = p.arms[1]; if (a) { raise(a, 1, k, 2.5, -.35); a.rotation.z += Math.sin(t * 30) * .16 * k; } if (p.head) { p.head.rotation.z -= .3 * k; p.head.rotation.y -= .15 * k; } if (p.ears[1]) p.ears[1].rotation.z += Math.sin(t * 30) * .2 * k; p.eyes.forEach(e => { e.scale.y *= 1 - .55 * k; }); }],
  sway: [3.2, (p, u, t) => { const k = bell(u); if (p.body) { p.body.rotation.z += Math.sin(t * 4) * .085 * k; p.body.position.y += Math.abs(Math.cos(t * 4)) * .012 * k; } if (p.head) p.head.rotation.z -= Math.sin(t * 4 - .6) * .15 * k; if (p.tail) p.tail.rotation.y += Math.sin(t * 8) * .3 * k; p.arms.forEach(a => { a.rotation.x += Math.sin(t * 4) * .07 * k; }); }],
  peek: [2.6, (p, u) => { const k = bell(u, .25, .75); if (p.body) p.body.rotation.x += .2 * k; if (p.head) { p.head.rotation.x -= .22 * k; p.head.rotation.z += .2 * k; } p.ears.forEach(e => { e.rotation.x += .3 * k; }); }],
};
/* The big hello: crouch, a jump with both arms thrown up, a soft landing, then a wide wave. */
export const HELLO = 2.7;
function hello(p, t) {
  const crouch = bell(t / .3, .5, .6), j = clamp((t - .24) / .5, 0, 1), air = Math.sin(j * Math.PI), w = ease((t - .75) / .25) * (1 - ease((t - 2.35) / .35));
  p.root.position.y += air * .24; if (p.body) { p.body.scale.y *= 1 - .13 * crouch; p.body.scale.x *= 1 + .07 * crouch; p.body.rotation.z += -.09 * w; }
  p.arms.forEach((a, i) => { raise(a, i, air, 2.6); if (i === 1) { raise(a, 1, w, 2.5); a.rotation.z += Math.sin(t * 13) * .42 * w; } });
  p.legs.forEach(l => { l.rotation.x -= .35 * air; });
  if (p.head) { p.head.rotation.z += .17 * w + Math.sin(t * 6.5) * .04 * w; p.head.rotation.x -= .12 * air; }
  p.wings.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * (.35 + (Math.sin(t * 24) * .5 + .6) * Math.max(air, w)); });
  if (p.tail) p.tail.rotation.y += Math.sin(t * 15) * .42 * Math.max(air, w); p.eyes.forEach(e => { e.scale.y *= 1 - .22 * w; });
}

export function createLiveliness(parts, id) {
  const p = {...parts, arms: parts.arms || [], legs: parts.legs || [], ears: parts.ears || [], eyes: parts.eyes || [], wings: parts.wings || []};
  const rest = new Map(); for (const o of [...p.arms, ...p.ears, ...p.eyes, p.head, p.tail]) if (o) rest.set(o, {s: o.scale.clone(), r: o.rotation.clone()});
  const earBack = p.ears.map(() => spring(170, 11)), earSide = p.ears.map(() => spring(150, 9)), tailSide = spring(70, 6.5), tailUp = spring(90, 7), give = spring(260, 15), lean = spring(90, 12), yaw = spring(42, 11), pitch = spring(42, 11);
  const quiet = id === 'fish' || id === 'frog' ? ['round', 'sway', 'peek'] : ['round', 'stretch', 'scratch', 'sway', 'peek'];
  let was = null, vy = 0, h0 = 0, clock = Math.random() * 9, still = 0, next = 3 + Math.random() * 5, idle = null, greet = null;
  /** Before the shared poses: what this layer bends goes back to rest. */
  function reset() { for (const [o, r] of rest) { o.scale.copy(r.s); if (p.ears.includes(o)) o.rotation.copy(r.r); else if (p.eyes.includes(o)) o.rotation.y = r.r.y; } }
  /** After them. `group` is the character's own group in the world; its movement drives the springs. */
  function apply(dt, state, group) {
    clock += dt; const k = Math.max(dt, 1e-3), g = group.position, turn = group.rotation.y;
    let speed = 0, spin = 0, push = 0; if (was) { const d = Math.hypot(g.x - was.x, g.z - was.z) / k; speed = d > 12 ? 0 : d; let q = turn - was.turn; q = Math.atan2(Math.sin(q), Math.cos(q)) / k; spin = clamp(q, -9, 9); push = clamp((speed - was.speed) / k, -30, 30); }
    was = {x: g.x, z: g.z, turn, speed};
    const act = state.action || '', busy = act === 'trick' || act === 'point' || act === 'sleep', moving = !!state.moving;
    // the big hello runs its course, whatever the friend does afterwards
    if (act === 'hello' && !greet) greet = {t: 0}; else if (act !== 'hello' && greet && greet.t > HELLO) greet = null;
    if (greet && !busy) { greet.t += dt; if (greet.t < HELLO) hello(p, greet.t); }
    const greeting = greet && greet.t < HELLO;
    // idling
    still = moving || busy || greeting ? 0 : still + dt; if (!still) { idle = null; next = 2.5 + Math.random() * 5; }
    if (!idle && still > next) { const kind = quiet[Math.floor(Math.random() * quiet.length)]; idle = {kind, t: 0}; }
    if (idle) { const [dur, pose] = IDLES[idle.kind]; idle.t += dt; if (idle.t >= dur) { idle = null; still = .01; next = 3 + Math.random() * 6; } else if (id !== 'squirrel' && id !== 'deer' && id !== 'ibex' || idle.kind !== 'round') pose(p, idle.t / dur, clock); }
    // gaze
    const at = state.lookAt, w = at ? (act === 'sleep' ? 0 : busy ? .25 : moving ? .7 : 1) : 0, ty = at ? clamp(at.yaw, -1.15, 1.15) * w : 0, tp = at ? clamp(at.pitch || 0, -.45, .5) * w : 0; yaw.step(dt, ty); pitch.step(dt, tp);
    if (p.head) { p.head.rotation.y = p.head.rotation.y * (1 - .8 * w) + yaw.x * .8; p.head.rotation.x += pitch.x; p.head.rotation.z += yaw.x * -.08; } if (p.body && act !== 'sleep') p.body.rotation.y += yaw.x * .2;
    p.eyes.forEach(e => { e.rotation.y += yaw.x * .1; });
    if (act === 'sleep') return;
    // squash and stretch from the height of a hop
    const y = p.root.position.y, v = (y - h0) / k; h0 = y; if (vy < -.25 && v > -.05) give.kick(-Math.min(2.6, -vy * 1.7)); vy = v;
    const sq = clamp(give.step(dt) + clamp(v * .035, -.03, .09), -.2, .16); if (p.body) { p.body.scale.y *= 1 + sq; p.body.scale.x *= 1 - sq * .55; p.body.scale.z *= 1 - sq * .55; p.body.rotation.x += lean.step(dt, clamp(push * .006, -.13, .1)); p.body.rotation.z += clamp(-spin * .018 * Math.min(1, speed / 2), -.13, .13); }
    // ears and tail follow
    const bob = clamp(v * .25, -.35, .35) + (p.body ? clamp((p.body.position.y - (p.bodyY || 0)) * 3, -.2, .2) : 0);
    p.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.x += clamp(earBack[i].step(dt, -clamp(speed * .075, 0, .3) - bob * .9), -.7, .5); e.rotation.z += clamp(earSide[i].step(dt, clamp(spin * .055, -.4, .4)), -.5, .5) + s * -.05 * Math.min(1, speed); });
    if (p.tail) { p.tail.rotation.y += clamp(tailSide.step(dt, clamp(-spin * .13, -.75, .75)), -.9, .9); p.tail.rotation.x += clamp(tailUp.step(dt, bob * .8 + clamp(speed * .035, 0, .14)), -.45, .5); }
    // a raised arm reaches further
    for (const a of p.arms) { const up = Math.max(Math.abs(a.rotation.x), Math.abs(a.rotation.z)); a.scale.y *= 1 + .5 * THREE.MathUtils.smoothstep(up, 1.3, 2.3); }
  }
  return {reset, apply};
}
