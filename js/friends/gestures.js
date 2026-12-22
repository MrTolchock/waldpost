/* The body language of Fuchs and his friends: whole little performances in which body, paws, ears, tail and face
   (faces.js) tell the same thing. A gesture is a pose over u = 0…1 on the joints of the plush model and returns the mood
   its face shows; paws that touch something (chin, eyes, belly, an ear) are led there by `reach`, whatever the friend's
   proportions are. `NATURE` says who each friend is: how he says hello, what he does when he stands about, and what he
   and Fuchs do together (`DUETS`, played by forest3d.js). Nothing of it runs with reduced motion. */
import {THREE} from '../scene/materials.js';

const clamp = THREE.MathUtils.clamp, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), bell = (u, a = .15, b = .85) => ease(u / a) * (1 - ease((u - b) / (1 - b)));
const span = (u, a, b) => ease((u - a) / (b - a)), during = (u, a, b, soft = .06) => ease((u - a) / soft) * (1 - ease((u - b + soft) / soft)), sin = Math.sin, abs = Math.abs, PI = Math.PI;
const arc = (u, a, b) => { const k = (u - a) / (b - a); return k <= 0 || k >= 1 ? 0 : sin(k * PI); };   // a jump

/* name: [seconds, (g, u, t) => mood]. g: body, head, tail, ears, legs, wings, root; arm(i, forward, out, k) turns a paw
   (i 0 left, 1 right), reach(i, place, k, dx, dy, dz) lays it on a place; bow(a) bends forward from the hips. */
export const GESTURES = {
  /* ---- hello: the way each one greets ---- */
  hello: [2.7, (g, u, t) => { const s = u * 2.7, crouch = bell(s / .3, .5, .6), j = arc(s, .24, .74), w = during(s, .75, 2.7, .3); g.root.position.y += j * .26; g.squash(-.13 * crouch); g.body.rotation.z -= .1 * w;
    for (const i of [0, 1]) g.arm(i, -.25, 2.6, j); g.arm(1, -.25, 2.5 + sin(t * 13) * .42, w); g.legs.forEach(l => { l.rotation.x -= .35 * j; }); g.head.rotation.z += .17 * w + sin(t * 6.5) * .04 * w; g.head.rotation.x -= .12 * j; g.wag(15, .42 * Math.max(j, w)); g.flap(24, Math.max(j, w)); return s < .75 ? 'delighted' : 'happy'; }],
  // the squirrel cannot stand still: three quick hops, both paws waving at once
  bounce: [2.7, (g, u, t) => { const s = u * 2.7, h = Math.max(arc(s, .1, .42), arc(s, .5, .82), arc(s, .9, 1.22)), w = during(s, .1, 2.6, .2); g.root.position.y += h * .17; g.squash(h * .06); for (const i of [0, 1]) g.arm(i, -.4 + sin(t * 21 + i * 2) * .1, 2.2 + sin(t * 21 + i * PI) * .5, w * .9); g.head.rotation.z += sin(t * 10) * .14 * w; g.wag(20, .3 * w); g.perk(.2 * w); return {mood: 'delighted', say: during(s, 1.2, 2.5)}; }],
  // the owl bows, one wing on her heart, the other spread
  bowing: [2.7, (g, u, t) => { const k = during(u, .1, .72, .16), w = during(u, .74, 1, .08); g.bow(.5 * k); g.reach(1, 'heart', k); g.arm(0, .3, 1.5, k); g.head.rotation.x += .22 * k; g.arm(1, -.3, 2.2 + sin(t * 9) * .25, w); g.flap(8, .4 * k); g.wag(7, .2); return u < .72 ? 'bliss' : 'friendly'; }],
  // the mouse hides behind its paws first, then dares a small quick wave
  shywave: [2.7, (g, u, t) => { const hide = during(u, .02, .38, .1), w = during(u, .42, 1, .1), sway = sin(t * 5) * .1; g.reach(0, 'eyeL', hide); g.reach(1, 'eyeR', hide); g.reach(0, 'mouth', w * .9, -.02, -.02); g.arm(1, -.5, 2.1 + sin(t * 19) * .3, w); g.body.rotation.y += sway * w; g.head.rotation.z += .22 * w; g.head.rotation.x += .2 * hide; g.perk(-.35 * hide); g.squash(-.08 * hide); g.wag(12, .3 * w); return u < .38 ? 'asleep' : 'shy'; }],
  // the postman stands to attention and lifts his paw to the cap
  salute: [2.7, (g, u, t) => { const k = during(u, .06, .56, .08), w = during(u, .6, 1, .08), tap = arc(u, .07, .14); g.squash(.07 * k); g.body.rotation.x -= .08 * k; g.reach(1, 'brow', k); g.arm(0, .1, .05, k); g.root.position.y += tap * .06; g.head.rotation.x -= .06 * k; g.arm(1, -.25, 2.4 + sin(t * 13) * .35, w); g.head.rotation.z += .14 * w; return u < .58 ? 'proud' : 'happy'; }],
  // the deer sinks into a curtsy and flicks its ears
  curtsy: [2.7, (g, u, t) => { const k = during(u, .08, .7, .2); g.body.position.y -= .05 * k; g.bow(.26 * k); g.head.rotation.x += .3 * k; g.head.rotation.z += .16 * k; for (const i of [0, 1]) g.arm(i, .35, .95, k); if (g.legs[1]) { g.legs[1].rotation.x += .55 * k; g.legs[1].rotation.z -= .2 * k; } g.ears.forEach((e, i) => { e.rotation.z += sin(t * 9 + i * 2) * .14 * during(u, .6, 1); }); const w = during(u, .72, 1, .08); g.arm(1, -.4, 2.1 + sin(t * 10) * .25, w); return u < .66 ? 'bliss' : 'shy'; }],
  // the frog leaps straight up and lands on a wide grin
  bigleap: [2.7, (g, u, t) => { const s = u * 2.7, c = bell(s / .4, .5, .7), j = arc(s, .34, .95), w = during(s, 1.05, 2.7, .15); g.squash(-.2 * c + .16 * j - .16 * arc(s, .95, 1.15)); g.root.position.y += j * .5; g.legs.forEach((l, i) => { l.rotation.x -= .9 * j; l.rotation.z += (i ? 1 : -1) * .5 * j; }); for (const i of [0, 1]) { g.arm(i, -.3, 2.3, j); g.arm(i, -.4, 1.9 + sin(t * 12 + i * PI) * .5, w); } g.body.rotation.z += sin(t * 6) * .1 * w; return s < 1 ? 'delighted' : 'laugh'; }],
  // the badger takes his time: a slow wide wave and a deep laugh from the belly
  bigwave: [2.7, (g, u, t) => { const k = during(u, .04, 1, .14); g.arm(1, -.2, 2.35 + sin(t * 6.5) * .5, k); g.reach(0, 'belly', k); g.body.rotation.z -= .1 * k + sin(t * 6.5) * .06 * k; g.body.position.y += abs(sin(t * 13)) * .016 * during(u, .45, 1); g.head.rotation.z += .15 * k; g.head.rotation.x -= .12 * during(u, .45, 1); g.wag(9, .3 * k); return u < .45 ? 'happy' : 'laugh'; }],
  // the Steinbock draws himself up and nods slowly, once, twice, and stamps
  dignity: [2.7, (g, u, t) => { const k = during(u, .04, 1, .12), n = arc(u, .15, .42) + arc(u, .48, .7); g.squash(.09 * k); g.body.rotation.x -= .13 * k; for (const i of [0, 1]) g.arm(i, .4, .75, k); g.head.rotation.x += .5 * n - .16 * k; const st = arc(u, .74, .84); if (g.legs[1]) g.legs[1].rotation.x -= .8 * st; g.arm(1, -.3, 2.1, during(u, .76, 1, .06)); return n > .3 ? 'bliss' : 'proud'; }],
  // wings instead of paws: up into the air, a loop of the head, wings wide
  flutterhello: [2.7, (g, u, t) => { const k = during(u, .04, .62, .1), w = during(u, .62, 1, .08); g.root.position.y += (.16 + sin(t * 9) * .03) * k; g.flap(30, k); g.flap(12, w * .8); g.body.rotation.z += sin(t * 7) * .2 * (k * .5 + w); g.body.rotation.x -= .2 * k; return {mood: u < .6 ? 'delighted' : 'sing', say: w}; }],
  finwave: [2.7, (g, u, t) => { const j = arc(u, .08, .42), w = during(u, .42, 1, .08); g.root.position.y += j * .5; g.root.rotation.x = (clamp((u - .08) / .34, 0, 1) - .5) * 2 * (j > 0 ? 1 : 0); for (const i of [0, 1]) g.arm(i, 0, .5 + sin(t * 16) * .6, Math.max(j, w)); g.body.rotation.z += sin(t * 6) * .22 * w; g.wag(16, .5); return {mood: u < .42 ? 'delighted' : 'friendly', say: w * .8}; }],

  /* ---- as long as it lasts (the den and the branch): a wave, joy, a bite to eat ---- */
  waving: [1, (g, u, t) => { g.arm(1, -.25, 2.45 + sin(t * 12) * .4, 1); g.body.rotation.z -= .09; g.head.rotation.z += .13 + sin(t * 6) * .04; g.wag(13, .35); g.flap(12, 1); return 'happy'; }],
  bite: [1, (g, u, t) => { const b = .5 + .5 * sin(t * 4.2); g.reach(1, 'mouth', .72 + .28 * b, .05 - .02 * b, -.015, .07); g.head.rotation.x += .08 + .1 * b + sin(t * 17) * .03; g.head.rotation.z += sin(t * 2.1) * .07; g.body.rotation.x += .04 * b; g.wag(9, .3); return 'chew'; }],
  joy: [1, (g, u, t) => { for (const i of [0, 1]) g.arm(i, -.3, 2.4 + sin(t * 13 + i * 2) * .22, 1); g.root.position.y += abs(sin(t * 6)) * .09; g.legs.forEach(l => { l.rotation.x -= .3 * abs(sin(t * 6)); }); g.head.rotation.x -= .12; g.head.rotation.z += sin(t * 6) * .12; g.wag(15, .45); g.flap(22, 1); return 'laugh'; }],

  /* ---- what goes on in a head ---- */
  think: [4, (g, u, t) => { const k = during(u, .03, .7, .1), idea = during(u, .72, 1, .05); g.reach(1, 'chin', k, 0, sin(t * 5) * .012); g.reach(0, 'belly', k); g.head.rotation.z += .2 * k; g.head.rotation.x -= .14 * k; g.head.rotation.y -= .22 * k; g.body.rotation.z += sin(t * 1.6) * .04 * k; if (g.legs[1]) g.legs[1].rotation.x -= .16 * abs(sin(t * 7)) * k;
    g.arm(1, -.45, 2.75, idea); g.root.position.y += arc(u, .72, .82) * .14; g.squash(.06 * idea); g.perk(.3 * idea); g.wag(14, .4 * idea); return u < .71 ? {mood: 'thinking', gaze: {x: -.8 + sin(t * .9) * .5, y: .85}} : 'delighted'; }],
  listen: [2.8, (g, u, t) => { const k = bell(u, .16, .85); g.reach(1, 'earR', k, .03, 0, .05); g.body.rotation.z -= .16 * k; g.body.rotation.x += .1 * k; g.head.rotation.z += -.26 * k; g.head.rotation.y -= .3 * k; if (g.ears[1]) g.ears[1].rotation.z -= .2 * k * abs(sin(t * 4)); g.ears.forEach(e => { e.rotation.x += .2 * k; }); return {mood: 'curious', gaze: {x: .7, y: .1}}; }],
  shrug: [2.2, (g, u, t) => { const k = bell(u, .2, .72); for (const i of [0, 1]) { g.arm(i, -.95, 1.35, k); g.lift(i, .035 * k); } g.head.rotation.z += .3 * k; g.head.position.y -= .02 * k; return {mood: 'thinking', wink: null}; }],
  nod: [1.8, (g, u) => { const k = bell(u); g.head.rotation.x += (.12 + sin(u * PI * 6) * .24) * k; g.body.rotation.x += .05 * k; return 'friendly'; }],
  no: [2, (g, u, t) => { const k = bell(u); g.head.rotation.y += sin(t * 11) * .5 * k; g.ears.forEach((e, i) => { e.rotation.z += (i ? -.3 : .3) * k; }); return 'sly'; }],
  /* ---- joy ---- */
  giggle: [2.4, (g, u, t) => { const k = bell(u, .12, .86); g.reach(0, 'mouth', k, -.03, 0, .01); g.reach(1, 'mouth', k, .03, 0, .01); g.body.position.y += abs(sin(t * 15)) * .018 * k; g.body.rotation.x += .16 * k; g.head.rotation.x += .1 * k + sin(t * 30) * .03 * k; g.head.rotation.z += sin(t * 4) * .14 * k; g.perk(-.12 * k); g.wag(17, .3 * k); return 'giggle'; }],
  laugh: [3, (g, u, t) => { const k = bell(u, .1, .72), wipe = during(u, .74, .98, .07), ha = abs(sin(t * 13)); g.reach(0, 'belly', Math.max(k, wipe * .8)); g.reach(1, 'belly', k * (1 - wipe)); g.reach(1, 'eyeR', wipe, .02, sin(t * 16) * .012, .01); g.body.rotation.x -= (.2 + ha * .07) * k; g.body.position.y += ha * .022 * k; g.squash(ha * .05 * k); g.head.rotation.x -= (.24 + ha * .1) * k; g.head.rotation.z += sin(t * 3) * .1 * k; g.wag(13, .4 * k); return u < .8 ? 'laugh' : 'happy'; }],
  clap: [2.4, (g, u, t) => { const k = bell(u, .12, .86), c = abs(sin(t * 9.5)); for (const i of [0, 1]) g.reach(i, 'front', k, (i ? 1 : -1) * (.015 + .13 * c), .02 + .03 * c, 0); g.root.position.y += (1 - c) * .035 * k; g.head.rotation.z += sin(t * 4.7) * .13 * k; g.head.rotation.x -= .1 * k; g.wag(16, .4 * k); g.flap(18, k); return 'happy'; }],
  cheer: [2.4, (g, u, t) => { const h = Math.max(arc(u, .1, .34), arc(u, .38, .62), arc(u, .66, .86)), k = bell(u, .1, .9); g.root.position.y += h * .22; g.squash(h * .07 - .05); for (const i of [0, 1]) g.arm(i, -.3, 2.45 + sin(t * 16 + i) * .16, k); g.legs.forEach(l => { l.rotation.x -= .4 * h; }); g.head.rotation.x -= .18 * k; g.wag(18, .5 * k); g.flap(26, k); return {mood: 'delighted', say: .3}; }],
  dance: [4, (g, u, t) => { const k = during(u, .02, .99, .06), b = t * 7.2, turn = span(u, .55, .8); for (const i of [0, 1]) { g.arm(i, -.5, 1.55 + sin(b + (i ? 0 : PI)) * .85, k); if (g.legs[i]) g.legs[i].rotation.x -= Math.max(0, sin(b + i * PI)) * .55 * k; } g.root.position.y += abs(sin(b)) * .045 * k; g.body.rotation.z += sin(b) * .15 * k; g.head.rotation.z -= sin(b - .5) * .2 * k; g.root.rotation.y += turn * PI * 2; g.wag(7.2, .5 * k); g.flap(9, k * .8); return u > .5 && u < .85 ? 'laugh' : 'happy'; }],
  highfive: [2, (g, u) => { const up = during(u, .08, .5, .16), hit = arc(u, .3, .52), after = during(u, .56, 1, .08); g.reach(1, 'high', Math.max(up, hit), 0, -.1 * up * (1 - hit), .1 * hit); g.body.rotation.x += .16 * hit; g.root.position.y += arc(u, .22, .5) * .1; for (const i of [0, 1]) g.arm(i, -.3, 2.4, after); g.root.position.y += arc(u, .6, .82) * .13; g.wag(16, .4); return u < .5 ? 'delighted' : 'laugh'; }],
  hug: [3, (g, u, t) => { const open = during(u, .04, .36, .14), close = during(u, .32, .92, .14); for (const i of [0, 1]) { g.arm(i, -1.1, 1.25, open); g.reach(i, 'front', close, (i ? -1 : 1) * .035, .04, -.03); } g.body.rotation.x += .14 * close; g.body.rotation.z += sin(t * 2.6) * .1 * close; g.head.rotation.z += .26 * close; g.head.rotation.x += .1 * close; g.squash(-.05 * close); g.wag(10, .4); return u < .32 ? 'delighted' : 'bliss'; }],
  sing: [3.6, (g, u, t) => { const k = bell(u, .1, .9); g.reach(1, 'heart', k); g.arm(0, -.7, 1.3 + sin(t * 2.6) * .4, k); g.body.rotation.z += sin(t * 2.6) * .13 * k; g.head.rotation.x -= .24 * k; g.head.rotation.z += sin(t * 2.6 + .6) * .16 * k; g.flap(5, k * .5); g.wag(2.6, .35 * k); return {mood: 'sing', say: .5 * k}; }],
  wink: [2.2, (g, u) => { const k = bell(u, .16, .82), w = during(u, .34, .62, .05); g.head.rotation.z += .24 * k; g.head.rotation.x += .08 * w; g.arm(1, -1.55, .15, k); g.body.rotation.y -= .16 * k; return {mood: 'sly', wink: w > .4 ? 'r' : null}; }],
  /* ---- shy, scared, secret ---- */
  shy: [3.4, (g, u, t) => { const k = bell(u, .16, .86); g.reach(0, 'front', k, -.012, -.05, -.03); g.reach(1, 'front', k, .012, -.05, -.03); g.body.rotation.y += sin(t * 2.6) * .28 * k; g.head.rotation.x += .2 * k; g.head.rotation.y -= sin(t * 2.6) * .2 * k + .18 * k; g.head.rotation.z += .16 * k; if (g.legs[1]) { g.legs[1].rotation.x += .3 * sin(t * 5) * k; g.legs[1].rotation.z += .16 * k; } g.perk(-.2 * k); return {mood: 'shy', gaze: {x: .45, y: u > .5 ? .7 : -.5}}; }],
  peekaboo: [3.4, (g, u, t) => { const hide = during(u, .04, .5, .08), boo = during(u, .5, .98, .05); g.reach(0, 'eyeL', hide, 0, 0, .01); g.reach(1, 'eyeR', hide, 0, 0, .01); g.head.rotation.x += .14 * hide; g.body.rotation.z += sin(t * 5) * .06 * hide; g.squash(-.07 * hide + .08 * arc(u, .5, .62)); for (const i of [0, 1]) g.arm(i, -.9, 1.7 + sin(t * 18) * .1, boo); g.body.rotation.x += .2 * boo; g.root.position.y += arc(u, .5, .64) * .14; g.wag(16, .4 * boo); return u < .28 ? 'asleep' : u < .5 ? 'giggle' : u < .68 ? 'surprised' : 'laugh'; }],
  whisper: [3.4, (g, u, t) => { const spy = during(u, .02, .32, .08), k = during(u, .3, .96, .1); g.head.rotation.y += sin(clamp(u / .3, 0, 1) * PI * 2) * .7 * spy; g.reach(1, 'cheekR', k, .0, -.03, .07); g.body.rotation.x += .24 * k; g.head.rotation.x -= .1 * k; g.head.rotation.y -= .12 * k; g.root.position.y += .02 * k; g.perk(.16 * k); return {mood: 'sly', say: k * .55, gaze: u < .3 ? {x: sin(u / .3 * PI * 2) * .9, y: 0} : null}; }],
  startle: [2.6, (g, u, t) => { const j = arc(u, .03, .2), k = during(u, .04, .52, .04), phew = during(u, .55, .97, .1); g.root.position.y += j * .24; g.body.position.z -= .07 * k; g.body.rotation.x -= .2 * k; for (const i of [0, 1]) g.arm(i, -.7, 1.75 + sin(t * 40) * .06, k); g.perk(.55 * k); g.head.rotation.x -= .1 * k; g.reach(1, 'heart', phew); g.squash(-.05 * phew + .08 * j); g.head.rotation.z += .16 * phew; if (g.tail) g.tail.rotation.x += .5 * k; return u < .52 ? 'startled' : u < .72 ? 'yawn' : 'giggle'; }],
  /* ---- the body ---- */
  yawn: [3.6, (g, u, t) => { const k = bell(u, .22, .72), y = during(u, .2, .66, .16), rub = during(u, .7, .97, .08); g.arm(0, -.3, 2.4, k); g.reach(1, 'mouth', y, .015, -.02, .05); g.squash(.1 * k); g.body.rotation.x -= .12 * k; g.head.rotation.x -= .34 * y; g.head.rotation.z += .1 * k; g.perk(-.3 * y); g.reach(1, 'eyeR', rub, sin(t * 12) * .012, cosy(t) * .012, .015); g.tail && (g.tail.rotation.x += .3 * k); return u < .14 ? 'sleepy' : u < .66 ? 'yawn' : 'sleepy'; }],
  sneeze: [3, (g, u, t) => { const up = during(u, .05, .5, .2), atchoo = arc(u, .47, .64), rub = during(u, .68, .97, .08); g.head.rotation.x -= (.4 + sin(t * 24) * .03) * up; g.body.rotation.x -= .16 * up; g.reach(0, 'nose', up * .6, -.03, -.04, .05); g.bow(.55 * atchoo); g.head.rotation.x += .5 * atchoo; g.root.position.y += atchoo * .07; g.perk(-.5 * atchoo + .2 * up); g.arm(0, .8, .8, atchoo); g.arm(1, .8, .8, atchoo); g.reach(1, 'nose', rub, sin(t * 16) * .02, -.01, .03); g.tail && (g.tail.rotation.x -= .8 * atchoo); return u < .46 ? {mood: 'surprised', gaze: {x: 0, y: .9}} : u < .66 ? 'effort' : 'giggle'; }],
  stretch: [3.2, (g, u, t) => { const k = bell(u, .28, .74); for (const i of [0, 1]) g.arm(i, -.2, 2.55 + sin(t * 9 + i) * .05, k); g.squash(.13 * k); g.body.rotation.x -= .13 * k; g.body.rotation.z += sin(u * PI * 2) * .16 * k; g.head.rotation.x -= .2 * k; g.tail && (g.tail.rotation.x += .35 * k); return u < .8 ? 'effort' : 'bliss'; }],
  wash: [3.6, (g, u, t) => { const k = bell(u, .1, .9), s = u < .55 ? 1 : 0; for (const i of [0, 1]) { const d = i ? 1 : -1; g.reach(i, i ? 'cheekR' : 'cheekL', k, d * sin(t * 13) * .015, cosy(t) * .045 + (s ? 0 : .07), .02); } g.head.rotation.x += .16 * k + sin(t * 13) * .05 * k; g.head.rotation.z += sin(t * 3) * .16 * k; g.body.rotation.x += .1 * k; g.ears.forEach((e, i) => { e.rotation.x += (s ? 0 : .5) * k * abs(sin(t * 6 + i)); }); return 'bliss'; }],
  preen: [3.2, (g, u, t) => { const k = bell(u, .18, .84), n = sin(t * 19) * .06 * k; g.head.rotation.y += 1.15 * k; g.head.rotation.x += (.32 + n) * k; g.head.rotation.z += .1 * k; g.arm(1, -.3, .75, k); g.wings[1] && (g.wings[1].rotation.z += .5 * k); g.body.rotation.z -= .08 * k; return 'bliss'; }],
  sniffair: [3, (g, u, t) => { const k = bell(u, .18, .84), s = Math.max(0, sin(t * 5)) * sin(t * 30); g.head.rotation.x -= .34 * k - s * .05 * k; g.head.rotation.y += sin(u * PI * 2) * .55 * k; g.body.rotation.x -= .06 * k; g.perk(.22 * k); g.arm(1, -.9, .1, k * .7); if (g.legs[1]) g.legs[1].rotation.x -= .4 * k; return u < .75 ? 'curious' : 'bliss'; }],
  belly: [3.2, (g, u, t) => { const k = bell(u, .1, .88); for (const i of [0, 1]) g.reach(i, 'belly', k, (i ? 1 : -1) * .05, .02, .05 * Math.max(0, sin(t * 9 + i * PI))); g.body.rotation.x -= .13 * k; g.squash(-.03 * abs(sin(t * 9)) * k); g.head.rotation.z += sin(t * 2.2) * .13 * k; g.wag(5, .2 * k); return 'bliss'; }],
  scratch: [3, (g, u, t) => { const k = bell(u, .14, .86); g.reach(1, 'belly', k, .07 + sin(t * 26) * .02, -.05 + sin(t * 26) * .02, 0); g.body.rotation.z += .14 * k; g.head.rotation.x -= .16 * k; g.head.rotation.z += .2 * k; if (g.legs[1]) g.legs[1].rotation.x -= (.25 + sin(t * 26) * .22) * k; g.wag(9, .2 * k); return 'bliss'; }],
  proud: [3, (g, u, t) => { const k = bell(u, .16, .84); for (const i of [0, 1]) g.arm(i, .45, .8, k); g.squash(.08 * k); g.body.rotation.x -= .15 * k; g.body.rotation.y += sin(t * 1.9) * .2 * k; g.head.rotation.x -= .18 * k; g.wag(4, .25 * k); return 'proud'; }],
  wipe: [2.6, (g, u, t) => { const k = bell(u, .16, .7), s = (u - .4) * 2.4; g.reach(1, 'brow', k, clamp(-s, -1, 1) * .09 - .04, .01, .03); g.reach(0, 'hipL', k); g.head.rotation.z -= .12 * k; g.body.rotation.x -= .06 * k; const f = during(u, .7, .95, .06); g.arm(1, -.5, .9 + sin(t * 24) * .25, f); return u < .65 ? 'effort' : 'proud'; }],
  beard: [3.4, (g, u, t) => { const k = bell(u, .14, .86), s = (t * .9) % 1; g.reach(1, 'chin', k, 0, .015 - .1 * ease(s), .01); g.reach(0, 'hipL', k); g.head.rotation.x += .04 * k; g.head.rotation.z += .12 * k; g.body.rotation.x -= .06 * k; return {mood: u > .8 ? 'proud' : 'thinking', gaze: {x: .6, y: .5}}; }],
  // eyes fall shut, the head sinks lower and lower … and up with a start
  doze: [4.4, (g, u, t) => { const k = during(u, .02, .74, .3), n = k * (.55 + .12 * sin(t * 2)), wake = during(u, .75, 1, .04); g.head.rotation.x += n; g.head.rotation.z += .2 * k; g.body.rotation.x += .1 * k; g.body.position.y += sin(t * 1.8) * .01 * k; g.squash(-.03 * k + .06 * arc(u, .74, .84)); g.root.position.y += arc(u, .74, .84) * .08; g.head.rotation.y += sin(t * 9) * .3 * during(u, .8, 1); g.perk(-.3 * k + .4 * wake); return u < .16 ? 'sleepy' : u < .74 ? 'asleep' : u < .88 ? 'startled' : 'shy'; }],
  // the owl turns her head as only owls can
  tilt: [3.2, (g, u, t) => { const a = sin(clamp(u, 0, 1) * PI * 2) * 1.05 * bell(u, .1, .9); g.head.rotation.z += a; g.head.position.y += abs(a) * .012; g.body.rotation.z -= a * .1; return 'curious'; }],
  // the frog blows himself up and lets go
  croak: [2.8, (g, u, t) => { const k = Math.max(during(u, .08, .42, .16), during(u, .5, .84, .16)), out = Math.max(arc(u, .4, .52), arc(u, .82, .96)); g.body.scale.x *= 1 + .16 * k; g.body.scale.z *= 1 + .18 * k; g.squash(-.03 * k); g.head.rotation.x -= .16 * k - .16 * out; g.root.position.y += out * .05; return out > .2 ? {mood: 'laugh', say: 0} : k > .2 ? 'effort' : 'sly'; }],
  bubbles: [2.8, (g, u, t) => { const k = bell(u); g.body.rotation.x -= .22 * k; g.body.rotation.z += sin(t * 3) * .1 * k; for (const i of [0, 1]) g.arm(i, 0, sin(t * 7) * .4, k); g.wag(8, .3 * k); return {mood: sin(t * 7) > 0 ? 'whistle' : 'surprised'}; }],
  hopabout: [2.4, (g, u, t) => { const h = Math.max(arc(u, .08, .3), arc(u, .34, .56), arc(u, .6, .82)); g.root.position.y += h * .16; g.root.rotation.y += sin(u * PI * 2) * .7; g.body.rotation.x += .18 * h; g.flap(26, h); g.body.rotation.z += sin(t * 8) * .1; return 'happy'; }],
  beckon: [2.4, (g, u, t) => { const k = bell(u, .14, .86); g.arm(1, -1.45 + sin(t * 9) * .5, .3, k); g.body.rotation.y += .25 * k; g.head.rotation.z += .14 * k; g.body.rotation.x += .08 * k; g.wag(12, .35 * k); return {mood: 'happy', say: .4 * k}; }],
};
function cosy(t) { return Math.cos(t * 13); }

/* Who they are. `hello`: the greeting; `idle`: what they do while they stand about; `duets`: what they and Fuchs do
   together, [the friend, Fuchs, the friend again, Fuchs again]: the first is told, the second answers, then both at once. */
export const NATURE = {
  fox: {hello: 'hello', idle: ['think', 'stretch', 'sniffair', 'scratch', 'yawn', 'listen', 'proud', 'wink']},
  squirrel: {hello: 'bounce', idle: ['wash', 'startle', 'giggle', 'sniffair', 'listen'], duets: [['whisper', 'listen', 'giggle', 'laugh'], ['cheer', 'clap', 'dance', 'dance']]},
  owl: {hello: 'bowing', idle: ['tilt', 'doze', 'think', 'preen'], duets: [['think', 'think', 'nod', 'clap'], ['doze', 'giggle', 'shy', 'laugh'], ['bowing', 'bowing', 'wink', 'giggle']]},
  mouse: {hello: 'shywave', idle: ['shy', 'wash', 'giggle', 'sniffair', 'peekaboo'], duets: [['peekaboo', 'startle', 'giggle', 'laugh'], ['whisper', 'listen', 'giggle', 'giggle'], ['shy', 'hug', 'hug', 'hug']]},
  beaver: {hello: 'hello', idle: ['wipe', 'belly', 'proud', 'yawn'], duets: [['proud', 'clap', 'highfive', 'highfive'], ['belly', 'belly', 'laugh', 'laugh']]},
  mailman: {hello: 'salute', idle: ['wipe', 'proud', 'sniffair', 'stretch']},
  deer: {hello: 'curtsy', idle: ['sniffair', 'shy', 'listen'], duets: [['shy', 'bowing', 'curtsy', 'clap'], ['sniffair', 'sniffair', 'hug', 'hug']]},
  frog: {hello: 'bigleap', idle: ['croak', 'yawn', 'belly', 'wink'], duets: [['croak', 'startle', 'laugh', 'laugh'], ['sing', 'dance', 'cheer', 'clap']]},
  hedgehog: {hello: 'shywave', idle: ['doze', 'sneeze', 'sniffair', 'yawn'], duets: [['sneeze', 'startle', 'shy', 'giggle'], ['yawn', 'yawn', 'giggle', 'laugh']]},
  badger: {hello: 'bigwave', idle: ['scratch', 'yawn', 'belly', 'laugh'], duets: [['laugh', 'laugh', 'highfive', 'highfive'], ['yawn', 'yawn', 'hug', 'hug']]},
  ibex: {hello: 'dignity', idle: ['beard', 'proud', 'sniffair'], duets: [['proud', 'proud', 'laugh', 'laugh'], ['beard', 'think', 'nod', 'cheer']]},
  bird: {hello: 'flutterhello', idle: ['preen', 'hopabout', 'sing'], duets: [['sing', 'dance', 'hopabout', 'clap']]},
  kingfisher: {hello: 'flutterhello', idle: ['preen', 'hopabout', 'sing'], duets: [['hopabout', 'clap', 'sing', 'sing']]},
  fish: {hello: 'finwave', idle: ['bubbles'], duets: [['bubbles', 'giggle', 'finwave', 'cheer']]},
};
/* Gestures with a small voice (small-voices.js): [when it begins, which one, how often]. */
export const VOICED = {giggle: [.1, 'giggle', 1], laugh: [.08, 'giggle', 1], yawn: [.16, 'yawn', 1], sneeze: [.06, 'sneeze', 1], sing: [.1, 'hum', 1], belly: [.12, 'hum', .6], wash: [.12, 'hum', .35], wipe: [.1, 'hum', .5]};
export const lasts = name => GESTURES[name]?.[0] || 0;

/** The gestures of one friend: `play` poses him (after the shared poses), `settle` lays the paws where they belong (last). */
export function createGestures(parts, face, id) {
  const none = () => ({rotation: new THREE.Euler(), position: new THREE.Vector3()}), ghost = none(), p = parts, arms = p.arms || [], queue = [], held = new Map(), at = new THREE.Vector3(), q = new THREE.Quaternion();
  // where a paw is, seen from its shoulder: the far end of what hangs on the arm
  const paws = arms.map(a => face?.paw(a) || new THREE.Vector3(0, -.2, .03)), spots = face?.spots || {}, body = p.body;
  let expression = null, voice = null, played = null, playedU = 0;
  const g = {root: p.root, body, tail: p.tail || null, ears: p.ears || [], legs: p.legs || [], wings: p.wings || [], head: p.head || ghost,
    squash(k) { body.scale.y *= 1 + k; body.scale.x *= 1 - k * .55; body.scale.z *= 1 - k * .55; },
    bow(a) { body.rotation.x += a; body.position.y += .2 * (1 - Math.cos(a)); body.position.z -= .2 * sin(a); g.legs.forEach(l => { l.rotation.x -= a; }); },
    arm(i, x, z, k) { const a = arms[i]; if (!a || k <= 0) return; k = Math.min(1, k); a.rotation.x += (x - a.rotation.x) * k; a.rotation.z += ((i ? 1 : -1) * z - a.rotation.z) * k; if (a.rotation.y) a.rotation.y *= 1 - k; },
    reach(i, spot, k, dx = 0, dy = 0, dz = 0) { if (k > .002 && arms[i] && spots[spot]) queue.push([i, spot, Math.min(1, k), dx, dy, dz]); },
    lift(i, d) { if (arms[i]) arms[i].position.y += d; },
    wag(speed, k) { if (g.tail) g.tail.rotation.y += sin(clock * speed) * k; },
    perk(k) { g.ears.forEach((e, i) => { e.rotation.x += k; e.rotation.z += (i ? .3 : -.3) * -k; }); },
    flap(speed, k) { if (k > 0) g.wings.forEach((w, i) => { w.rotation.z += ((i ? -1 : 1) * (.5 + sin(clock * speed) * .7) - w.rotation.z) * Math.min(1, k); }); }};
  let clock = 0;
  return {
    /** Before the shared poses: the arms go back to where these left them. */
    reset() { for (const [a, r] of held) a.rotation.copy(r); held.clear(); queue.length = 0; expression = null; },
    play(name, u, t) { const d = GESTURES[name]; if (!d || !body) return; clock = t; ghost.rotation.set(0, 0, 0); ghost.position.set(0, 0, 0); const m = d[1](g, clamp(u, 0, 1), t); expression = typeof m === 'string' ? {mood: m} : m;
      const v = VOICED[name]; if (name !== played || u < playedU) { played = name; playedU = 0; } if (v && playedU < v[0] && u >= v[0] && Math.random() < v[2]) voice = v[1]; playedU = u;
      if (!p.head) { body.rotation.x += ghost.rotation.x * .5; body.rotation.y += ghost.rotation.y * .7; body.rotation.z += ghost.rotation.z * .6; } },
    /** After everything else: the paws find their places on the turned head. */
    settle() {
      for (const [i, name, k, dx, dy, dz] of queue) {
        const a = arms[i], s = spots[name], paw = paws[i]; if (!held.has(a)) held.set(a, a.rotation.clone());
        at.set(s.x + dx, s.y + dy, s.z + dz); if (s.head && p.head) at.applyQuaternion(p.head.quaternion).add(p.head.position); at.sub(a.position);
        const far = at.length(), len = paw.length(), grow = clamp(far / len, .8, 1.75); q.setFromUnitVectors(s1.copy(paw).normalize(), at.normalize()); a.quaternion.slerp(q, k);
        const hang = abs(paw.y) > len * .8, wide = hang ? 1 + (grow - 1) * .18 : 1 + (grow - 1) * .7; a.scale.set(lerp(a.scale.x, wide, k), lerp(a.scale.y, hang ? grow : wide, k), lerp(a.scale.z, hang ? wide : grow, k));
      }
      queue.length = 0;
    },
    /** The small voice that is due now, once. */
    takeVoice() { const v = voice; voice = null; return v; },
    /** What the face shows meanwhile (faces.js), or null. */
    get face() { return expression; },
  };
}
const s1 = new THREE.Vector3(), lerp = THREE.MathUtils.lerp;
