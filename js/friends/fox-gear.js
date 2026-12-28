/* What Fuchs carries through the forest: a small leather backpack, a knitted hat with a bobble and mittens for the
   snow, and whatever he is just holding (a mushroom, a berry). Built once from a few rounded shapes and hung on the
   joints of the plush fox, so all of it moves with him. Also the poses that go with it (FOX_TRICKS, played by
   characters3d.js over u = 0…1). Sizes are in the fox's own units (he is about one unit tall). */
import {THREE} from '../scene/materials.js';
import {bendWith} from './joints.js';

const C = h => new THREE.Color(h);
export const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), bell = (u, a = .15, b = .85) => ease(u / a) * (1 - ease((u - b) / (1 - b)));
const pop = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;   // grows a little too far and settles
const span = (u, a, b) => ease((u - a) / (b - a));

/** Bend forward from the hips: the legs stay upright and the feet where they are. */
export function bend(p, a) { if (!p.body) return; p.body.rotation.x += a; p.body.position.y += .2 * (1 - Math.cos(a)); p.body.position.z -= .2 * Math.sin(a); p.legs.forEach(l => { l.rotation.x -= a; }); }
const sit = (p, k) => { if (p.body) p.body.position.y -= .11 * k; p.legs.forEach((l, i) => { l.rotation.x += (-1.4 - l.rotation.x) * k; l.rotation.z += (i ? 1 : -1) * .16 * k; }); };
export const arm = (p, i, x, z, k) => { const a = p.arms[i]; if (!a) return; a.rotation.x += (x - a.rotation.x) * k; a.rotation.z += ((i ? 1 : -1) * z - a.rotation.z) * k; };

/** On a bench: he shuffles into place, and after what he does there he looks about with swinging legs and rests his chin on his paws; then again from the start, for as long as he likes. */
const seated = (p, u, t, busy) => {
  const place = bell(u / .1, .3, .7), look = bell((u - .48) / .26, .15, .85), chin = bell((u - .73) / .27, .14, .9), swing = Math.max(look, busy);
  sit(p, 1); for (const i of [0, 1]) { arm(p, i, -1.22, .02, 1); arm(p, i, -2.0, -.34, chin); } p.legs.forEach((l, i) => { l.rotation.x += Math.sin(t * 5.2 + i * Math.PI) * .3 * swing; });
  if (p.body) { p.body.rotation.x += .1 + .13 * chin; p.body.rotation.z += Math.sin(t * 13) * .07 * place + Math.sin(t * 1.4) * .035 * look; }
  if (p.head) { p.head.rotation.x += -.1 + .06 * chin; p.head.rotation.y += Math.sin((u - .48) / .26 * Math.PI * 2) * .55 * look; p.head.rotation.z += .13 * chin + Math.sin(t * 1.4 - .6) * .07 * look; }
  p.eyes.forEach(e => { e.scale.y *= 1 - .35 * chin; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 2.4) * .16 * (1 - look) + Math.sin(t * 6) * .36 * look;
};

const swings = new WeakMap();
/** How far a swing has come whose speed changes. `sin(t * speed)` would jump with every change, because t is large. */
export function swing(p, name, t, speed) { let all = swings.get(p); if (!all) swings.set(p, all = {}); const s = all[name] ||= {t, a: 0}; s.a += speed * Math.max(0, Math.min(.1, t - s.t)); s.t = t; return s.a; }

export const FOX_TRICKS = {
  // out of the backpack: the hat goes on with both paws, then the mittens, then a little hop because it is warm
  dress(p, u) { const back = bell(u / .3, .5, .7), up = bell((u - .2) / .4, .3, .75), rub = bell((u - .62) / .34, .2, .8);
    if (p.body) { p.body.rotation.y -= .42 * back; p.body.scale.y *= 1 - .07 * bell((u - .5) / .12); } arm(p, 1, 1.25, .35, back); for (const i of [0, 1]) { arm(p, i, -.35, 2.45, up); arm(p, i, -1.35 + Math.sin(u * 62 + i * Math.PI) * .22, -.3, rub); }
    if (p.head) { p.head.rotation.x += .16 * up - .1 * rub; p.head.rotation.z += Math.sin(u * 40) * .05 * rub; } p.root.position.y += Math.sin(Math.max(0, Math.min(1, (u - .88) / .12)) * Math.PI) * .1; },
  undress(p, u) { const up = bell(u / .55, .35, .65), back = bell((u - .5) / .45, .35, .7); for (const i of [0, 1]) arm(p, i, -.35, 2.45, up); arm(p, 1, 1.25, .35, back); if (p.body) p.body.rotation.y -= .4 * back; if (p.head) { p.head.rotation.x += .14 * up; p.head.rotation.z += Math.sin(u * 60) * .12 * bell((u - .3) / .3); } },
  // down to the mushroom, up to have a good look at it, and over the shoulder into the backpack
  pick(p, u, t) { const down = bell(u / .42, .5, .62), show = bell((u - .4) / .32, .25, .75), back = bell((u - .7) / .26, .35, .7); bend(p, .95 * down); arm(p, 1, -.75, .1, down); arm(p, 0, .5, .5, down); arm(p, 1, -1.75, .25, show); arm(p, 1, 1.35, .3, back);
    if (p.head) { p.head.rotation.x += -.35 * down - .1 * show; p.head.rotation.z += .2 * show; } if (p.body) p.body.rotation.y -= .4 * back; if (p.tail) p.tail.rotation.y += Math.sin(t * 15) * .4 * Math.max(show, back); },
  // berries: reach into the bush, one into the mouth, chew, and another one
  munch(p, u, t) { const n = 3, q = (u * n) % 1, all = bell(u, .06, .95), reach = bell(q / .42, .4, .7) * all, eat = bell((q - .36) / .3, .3, .75) * all, chew = ease((q - .6) / .06) * all * (1 - ease((q - .94) / .06)), i = Math.floor(u * n) % 2;
    bend(p, .34 * reach); arm(p, i, -1.15, .3, reach); arm(p, i, -1.72, -.46, eat); if (p.head) { p.head.rotation.x += .12 * reach + Math.sin(t * 17) * .075 * chew; p.head.rotation.z += Math.sin(t * 5) * .1 * chew; }
    p.eyes.forEach(e => { e.scale.y *= 1 - .6 * chew; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 13) * .42 * chew; },
  // at the fire he sits down, holds out his paws, turns them and rubs them, as long as he likes
  warm(p, u, t) { const k = ease(u * 5), rub = Math.max(0, Math.sin(t * .9)) ** 3; sit(p, k); for (const i of [0, 1]) arm(p, i, -1.45 + Math.sin(t * 3 + i * 2) * .1 * (1 - rub) + Math.sin(t * 22 + i * Math.PI) * .2 * rub, .1 - .42 * rub, k);
    if (p.body) p.body.rotation.z += Math.sin(t * 1.3) * .05 * k; if (p.head) { p.head.rotation.z += Math.sin(t * 1.3 - .5) * .09 * k; p.head.rotation.x += .06 * k; } p.eyes.forEach(e => { e.scale.y *= 1 - (.3 + .35 * rub) * k; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 2.2) * .22 * k; },
  // a red toadstool: he leans in, straightens up and shakes his head: not that one
  no(p, u, t) { const look = bell(u / .4, .4, .7), no = bell((u - .36) / .6, .15, .82); bend(p, .5 * look); if (p.head) { p.head.rotation.x += .1 * look; p.head.rotation.y += Math.sin(t * 11) * .48 * no; } arm(p, 1, -1.5, .5 + Math.sin(t * 11) * .3, no); p.ears.forEach((e, i) => { e.rotation.z += (i ? -.35 : .35) * no; }); },
  // into the badger's hole on all fours
  crawl(p, u, t) { const k = ease(u * 4); bend(p, .95 * k); for (const i of [0, 1]) arm(p, i, -1.0 + Math.sin(t * 12 + i * Math.PI) * .5, .1, k); p.legs.forEach((l, i) => { l.rotation.x += Math.sin(t * 12 + i * Math.PI) * .4 * k; }); if (p.head) p.head.rotation.x -= .55 * k; },
  // swimming, like a dog: flat on the water with his nose up, all four paddling, the tail trailing behind; u: how flat he lies (treading water he stands in it)
  swim(p, u, t) { const a = swing(p, 'swim', t, 5 + 4 * u); bend(p, .98 * u); for (const i of [0, 1]) arm(p, i, -1.25 + Math.sin(a + i * Math.PI) * (.3 + .4 * u), .5 - .35 * u, 1); p.legs.forEach((l, i) => { l.rotation.x += 1.5 * u + Math.sin(a + i * Math.PI + 1.6) * .5; }); if (p.body) p.body.rotation.z += Math.sin(a) * .06; if (p.head) { p.head.rotation.x -= .98 * u; p.head.rotation.z -= Math.sin(a) * .04; } if (p.tail) { p.tail.rotation.x -= .75 * u; p.tail.rotation.y += Math.sin(a * .5) * .4; } p.ears.forEach(e => { e.rotation.x -= .15 * u; }); },
  // through the hollow log: low on all fours; at the opening he looks out, ears up, and waves with one paw; outside he shakes the bark out of his fur
  logwalk(p, u, t) { bend(p, 1.05 * u); for (const i of [0, 1]) arm(p, i, -1.05 + Math.sin(t * 9 + i * Math.PI) * .5, .06, u); p.legs.forEach((l, i) => { l.rotation.x += Math.sin(t * 9 + i * Math.PI) * .38 * u; }); if (p.body) p.body.rotation.z += Math.sin(t * 9) * .05 * u; if (p.head) p.head.rotation.x -= .5 * u; p.ears.forEach((e, i) => { e.rotation.x -= .55 * u; e.rotation.z += (i ? -.2 : .2) * u; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 9) * .25 * u; },
  logpeek(p, u, t) { const up = bell(u, .2, .84), wave = bell((u - .26) / .5, .2, .8), low = 1 - up; bend(p, .5 + .55 * low); arm(p, 0, -1.05, .06, 1); arm(p, 1, -1.05, .06, 1); arm(p, 1, -2.2, .35 + Math.sin(t * 14) * .3, wave); if (p.head) { p.head.rotation.x -= .5 + .05 * up; p.head.rotation.z += Math.sin(t * 3) * .1 * up; } p.ears.forEach((e, i) => { e.rotation.x -= .55 * low; e.rotation.z += (i ? -.2 : .2) * low; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 13) * .3 * up; },
  logout(p, u, t) { const low = 1 - ease(u / .25), e = bell((u - .24) / .5, .15, .75), w = Math.sin(t * 38), joy = bell((u - .7) / .3, .3, .7); bend(p, 1.05 * low); for (const i of [0, 1]) { arm(p, i, -1.05, .06, low); arm(p, i, -.5, 1, joy); } if (p.body) p.body.rotation.z += w * .26 * e; if (p.head) { p.head.rotation.x -= .5 * low; p.head.rotation.z += Math.sin(t * 38 + 1.2) * .36 * e; } if (p.tail) p.tail.rotation.y += Math.sin(t * 38 + 2.4) * .6 * e; p.eyes.forEach(y => { y.scale.y *= 1 - .7 * e; }); p.root.position.y += Math.sin(Math.max(0, Math.min(1, (u - .74) / .22)) * Math.PI) * .09; },
  // on tiptoe at the window of the toadstool house, both paws on its sill; his ears turn after what he hears, his tail wags
  peek(p, u, t) { const k = ease(u * 1.6), a = Math.sin(t * .7), b = Math.sin(t * .43 + 1); for (const i of [0, 1]) arm(p, i, -1.75, .22, k); bend(p, .16 * k); if (p.head) { p.head.rotation.x -= .06 * k; p.head.rotation.y += a * .16 * k; p.head.rotation.z += b * .1 * k; } p.ears.forEach((e, i) => { e.rotation.z += (i ? -1 : 1) * .1 * Math.max(0, Math.sin(t * 1.9 + i * 2)) * k; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 6) * .35 * k; p.root.position.y += .05 * k; },
  // behind the waterfall he holds one paw into the falling water, and feels it
  feel(p, u, t) { arm(p, 0, -1.5 + Math.sin(t * 5) * .06, 1.05, u); arm(p, 1, .15, .35, u); bend(p, .12 * u); if (p.head) { p.head.rotation.x += .08 * u; p.head.rotation.z += Math.sin(t * 1.6) * .1 * u; } p.ears.forEach((e, i) => { e.rotation.z += (i ? -.18 : .18) * u; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 9) * .35 * u; },
  // his own paw on the painted wall of the cave: he reaches up, presses it to the rock and blows colour round it
  paint(p, u, t) { const up = bell(u, .22, .78), blow = bell((u - .4) / .34, .2, .8); arm(p, 0, -2.0, .2, up); arm(p, 1, .1, .3, up); bend(p, .1 * up); if (p.head) { p.head.rotation.x -= .16 * up; p.head.position.z += .02 * blow; p.head.rotation.z += .08 * blow * Math.sin(t * 14); } p.ears.forEach((e, i) => { e.rotation.z += (i ? .12 : -.12) * blow; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 7) * .4 * (1 - blow) * up; p.root.position.y += .05 * up; },
  // up the rope ladder, paw over paw
  climb(p, u, t) { const k = ease(u * 6); for (const i of [0, 1]) { const s = Math.sin(t * 9 + i * Math.PI); arm(p, i, -2.5 + s * .5, .12, k); p.legs[i] && (p.legs[i].rotation.x += (-.5 - s * .55) * k); } if (p.head) p.head.rotation.x -= .4 * k; if (p.body) p.body.rotation.z += Math.sin(t * 9) * .07 * k; if (p.tail) p.tail.rotation.y += Math.sin(t * 9) * .3 * k; },
  // the field glasses up to his eyes with both paws, leaning over the sill a little (world/visits.js)
  spy(p, u, t) { const k = ease(u / .8); for (const i of [0, 1]) arm(p, i, -2.15, -.3, k); bend(p, .14 * k); if (p.head) p.head.rotation.x += .06 * k; if (p.tail) p.tail.rotation.y += Math.sin(t * 5) * .3 * k; },
  // up onto the bench at the picnic table, with a little swing
  perch(p, u) { const low = bell(u / .4, .5, .7), up = bell((u - .2) / .6, .3, .75); bend(p, .35 * low); for (const i of [0, 1]) arm(p, i, -.6, .7, up); sit(p, ease((u - .45) / .5)); if (p.tail) p.tail.rotation.x += .3 * up; },
  // at the picnic table he takes the cup, drinks twice and sets it down
  table(p, u, t) {
    const take = bell((u - .1) / .09, .45, .7), drink = bell((u - .165) / .1, .25, .75) + bell((u - .285) / .1, .25, .75), hold = bell((u - .13) / .29, .1, .9), back = Math.max(take, bell((u - .4) / .08, .4, .6));
    seated(p, u, t, .35 * hold); arm(p, 1, -1.38, .12, back); arm(p, 1, -1.5, -.12, hold); arm(p, 1, -1.98, -.4, drink);
    if (p.body) p.body.rotation.x += .1 * back - .1 * drink; if (p.head) p.head.rotation.x += .14 * back - .24 * drink; p.eyes.forEach(e => { e.scale.y *= 1 - .75 * drink; });
  },
  // at the stump there is honey: a paw into the pot, and into the mouth, twice
  honey(p, u, t) {
    const dip = bell((u - .1) / .1, .45, .7) + bell((u - .28) / .1, .45, .7), lick = bell((u - .175) / .12, .2, .85) + bell((u - .355) / .12, .2, .85);
    seated(p, u, t, .35 * lick); arm(p, 1, -1.12 + Math.sin(t * 9) * .06, .02, dip); arm(p, 1, -2.0 + Math.sin(t * 12) * .07, -.4, lick);
    if (p.body) p.body.rotation.x += .2 * dip; if (p.head) { p.head.rotation.x += .16 * dip - .06 * lick + Math.sin(t * 12) * .04 * lick; p.head.rotation.z += .1 * lick; } p.eyes.forEach(e => { e.scale.y *= 1 - .6 * lick; });
  },
  // both paws on the trunk, and shake
  shaketree(p, u, t) { const on = bell(u, .2, .94), k = bell((u - .16) / .8, .45, .9), w = Math.sin(t * 15); for (const i of [0, 1]) arm(p, i, -1.62 + w * .16 * k, .06, on); if (p.body) p.body.rotation.x += (.16 + w * .11 * k) * on; if (p.head) p.head.rotation.x += (-.2 - w * .12 * k) * on; p.legs.forEach((l, i) => { l.rotation.x += (i ? .22 : -.16) * on; }); p.ears.forEach(e => { e.rotation.x += w * .2 * k; }); if (p.tail) p.tail.rotation.y += w * .3 * k; },
  // plop: the apple lands on his head; he ducks, rubs the place and sees where it went
  bonk(p, u, t) { const hit = bell(u / .34, .3, .5), rub = bell((u - .22) / .6, .25, .75); if (p.body) { p.body.scale.y *= 1 - .13 * hit; p.body.scale.x *= 1 + .06 * hit; } if (p.head) { p.head.rotation.x += .22 * hit + .2 * ease((u - .55) / .3); p.head.rotation.z += .12 * rub; } arm(p, 0, -2.9 + Math.sin(t * 16) * .12, .1, rub); arm(p, 1, -.4, .7, hit); p.ears.forEach((e, i) => { e.rotation.z += (i ? -.5 : .5) * hit; }); p.eyes.forEach(e => { e.scale.y *= 1 - .8 * hit; }); },
  // down to the apple and up with it
  fetch(p, u) { const down = bell(u / .82, .5, .62); bend(p, .95 * down); arm(p, 1, -.75, .1, down); arm(p, 0, .5, .5, down); arm(p, 1, -1.5, -.05, ease((u - .7) / .3)); if (p.head) p.head.rotation.x -= .35 * down; },
  // up on the trunk: one paw holds on, the other reaches into the crown for an apple
  pluck(p, u, t) { const reach = bell(u / .66, .4, .9), slide = ease((u - .56) / .2); arm(p, 0, -2.35, .1, 1); arm(p, 1, -2.2, .1, 1); arm(p, 1, -.45, 2.5, reach); arm(p, 1, -1.2, .75, slide); p.legs.forEach((l, i) => { l.rotation.x += -.75 + (i ? .25 : 0); }); if (p.head) { p.head.rotation.x -= .5 * reach; p.head.rotation.y -= .5 * reach; } if (p.tail) p.tail.rotation.y += Math.sin(t * 9) * .3; },
  // the apple: three hearty bites, chewing in between (u: .2, .46 and .72 are the bites, world/apple-tree.js)
  apple(p, u, t) { const bite = [.2, .46, .72].reduce((k, a) => k + bell((u - a + .09) / .14, .55, .75), 0), chew = [.24, .5, .76].reduce((k, a) => k + bell((u - a) / .17, .15, .85), 0), all = 1 - ease((u - .92) / .08); arm(p, 1, -1.5, -.05, all); arm(p, 1, -1.72, -.5, bite); arm(p, 0, -.5, .3, all);
    if (p.head) { p.head.rotation.x += .16 * bite + Math.sin(t * 17) * .075 * chew; p.head.rotation.z += Math.sin(t * 5) * .1 * chew; } p.eyes.forEach(e => { e.scale.y *= 1 - .55 * chew; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 13) * .4 * chew; },
  // a present for a friend: over the shoulder into the backpack, hold it out, and let it fly the last bit
  give(p, u, t) { const back = bell(u / .34, .4, .7), out = bell((u - .28) / .34, .3, .72), joy = bell((u - .62) / .36, .3, .75); arm(p, 1, 1.35, .3, back); if (p.body) p.body.rotation.y -= .4 * back; bend(p, .18 * out); arm(p, 1, -1.65, .1, out);
    if (p.head) { p.head.rotation.x += .1 * out; p.head.rotation.z += Math.sin(t * 7) * .1 * joy; } if (p.tail) p.tail.rotation.y += Math.sin(t * 14) * .42 * Math.max(out, joy); p.eyes.forEach(e => { e.scale.y *= 1 - .5 * joy; }); },
  // down the snow on his seat, paws thrown up
  slide(p, u, t) { sit(p, 1); if (p.body) { p.body.rotation.x -= .2; p.body.rotation.z += Math.sin(t * 5) * .1; } for (const i of [0, 1]) arm(p, i, -.3 + Math.sin(t * 11 + i) * .15, 2.35 + Math.sin(t * 9 + i * 2) * .25, 1); if (p.head) { p.head.rotation.x -= .14; p.head.rotation.z += Math.sin(t * 5 + 1) * .12; } if (p.tail) p.tail.rotation.x += .25; p.eyes.forEach(e => { e.scale.y *= .72; }); },
};

// a dive: down in the knees, off with a stretch, then paws first; and up again out of the water
Object.assign(FOX_TRICKS, {
  divein(p, u) { const low = bell(u / .3, .6, .75), fly = ease((u - .24) / .2), tip = ease((u - .42) / .5); bend(p, .5 * low); for (const i of [0, 1]) { arm(p, i, .9, .3, low); arm(p, i, -3.0, .12, fly); } p.legs.forEach((l, i) => { l.rotation.x += .3 * fly + (i ? .16 : 0) * fly; }); p.root.rotation.x += 2.15 * tip; p.root.position.y += .45 * Math.sin(tip * Math.PI * .5) * (1 - .3 * tip); if (p.head) p.head.rotation.x -= .35 * fly - .3 * tip; if (p.tail) p.tail.rotation.x -= .5 * fly; },
  surface(p, u) { const up = 1 - ease((u - .45) / .4), land = bell((u - .72) / .28, .5, .6); for (const i of [0, 1]) arm(p, i, -2.7, .35, up); p.legs.forEach((l, i) => { l.rotation.x += (i ? -.5 : .25) * bell(u, .3, .7); }); bend(p, .35 * land); if (p.head) p.head.rotation.x -= .3 * up; for (const y of p.eyes) y.scale.y *= 1 - .8 * up; },
});

// the first drops: he pulls the yellow coat out of the backpack, throws it on with a turn and puts the rain hat on top
Object.assign(FOX_TRICKS, {
  raincoat(p, u, t) { const back = bell(u / .3, .5, .7), spin = span(u, .28, .66), top = bell((u - .6) / .3, .35, .7), proud = bell((u - .84) / .16, .4, .8); arm(p, 1, 1.25, .35, back); if (p.body) { p.body.rotation.y -= .42 * back; p.body.scale.y *= 1 - .06 * bell((u - .62) / .1) + .05 * proud; }
    for (const i of [0, 1]) { arm(p, i, -.2, 1.45, bell((u - .26) / .42, .3, .75)); arm(p, i, -.35, 2.45, top); arm(p, i, .4, .85, proud); } p.root.rotation.y += spin * Math.PI * 2; p.root.position.y += Math.sin(Math.min(1, Math.max(0, (u - .28) / .38)) * Math.PI) * .07; if (p.head) { p.head.rotation.x += .12 * top - .14 * proud; } if (p.tail) p.tail.rotation.y += Math.sin(t * 13) * .35 * proud; },
  // the sun is back: a good shake, and the coat goes into the backpack again
  coatoff(p, u, t) { const shake = bell(u / .45, .2, .8), spin = span(u, .4, .8), back = bell((u - .7) / .3, .4, .7), w = Math.sin(t * 34); if (p.body) { p.body.rotation.z += w * .2 * shake; p.body.rotation.y -= .4 * back; } if (p.head) p.head.rotation.z += Math.sin(t * 34 + 1.2) * .28 * shake; p.root.rotation.y -= spin * Math.PI * 2; for (const i of [0, 1]) arm(p, i, -.2, 1.35, bell((u - .36) / .46, .3, .75)); arm(p, 1, 1.25, .35, back); },
});

/* ---------- the things themselves ---------- */
let cloth = null;
function material() {   // one soft material for all of it, coloured per vertex, with the same warm rim as the fur
  if (cloth) return cloth; cloth = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .9, metalness: 0});
  cloth.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float gRim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);outgoingLight+=diffuseColor.rgb*(vec3(1.,.9,.75)*gRim*.6+.08);\n#include <opaque_fragment>'); };
  cloth.customProgramCacheKey = () => 'fox-gear'; return cloth;
}
/** One mesh from [geometry, colour] pieces. */
function build(pieces, name) {
  const pos = [], nor = [], col = []; for (const [g0, colour] of pieces) { const g = g0.index ? g0.toNonIndexed() : g0, c = C('#fff'), p = g.attributes.position; if (typeof colour === 'string') c.set(colour); pos.push(...p.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < p.count; i++) { if (typeof colour === 'function') c.set(colour(p.getX(i), p.getY(i), p.getZ(i))); col.push(c.r, c.g, c.b); } g.dispose(); g0.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, material()); m.name = name; m.frustumCulled = false; return m;
}
/* The raincoat: closed round the body, wider toward the hem, with sleeves that turn at the shoulder.
   Smooth, a little shiny, with a placket, brass buttons, pockets, a stitched hem and a collar. */
let oilskin = null; const YELLOW = '#f5bd1c', DEEP = '#d8960f', PALE = '#ffd95a';
function oil() { return oilskin ||= Object.assign(new THREE.MeshStandardMaterial({vertexColors: true, roughness: .36, metalness: 0, side: THREE.DoubleSide}), {name: 'oilskin'}); }
/** A tube of rings [height, half width, half depth, forward], open below. */
function rings(list, colour, seg = 36, sub = 5) {
  const pos = [], col = [], idx = [], c = C('#fff'), at = u => { const x = Math.min(list.length - 1.0001, Math.max(0, u)), i = Math.floor(x), f = x - i, P = k => list[Math.max(0, Math.min(list.length - 1, k))]; return [0, 1, 2, 3].map(n => { const a = P(i - 1)[n] || 0, b = P(i)[n] || 0, d = P(i + 1)[n] || 0, e = P(i + 2)[n] || 0; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); }); }, N = (list.length - 1) * sub;
  for (let j = 0; j <= N; j++) { const [y, rx, rz, dz] = at(j / sub); for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, fold = 1 + .02 * Math.sin(a * 7 + 1) * (1 - j / N) ** 2; pos.push(Math.sin(a) * rx * fold, y, Math.cos(a) * rz * fold + dz); c.set(colour(a, j / N, y)); col.push(c.r, c.g, c.b); } }
  for (let j = 0; j < N; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  { const n = g.attributes.normal; for (let j = 0; j <= N; j++) { const a = j * (seg + 1), b = a + seg, v = [0, 1, 2].map(k => n.array[a * 3 + k] + n.array[b * 3 + k]), l = Math.hypot(...v) || 1; for (const q of [a, b]) n.setXYZ(q, v[0] / l, v[1] / l, v[2] / l); } } return g;
}
function shell(g, name) { const m = new THREE.Mesh(g, oil()); m.name = name; m.frustumCulled = false; return m; }
/** Pieces like build(), in the coat's own stuff. */
const oiled = (pieces, name) => { const m = build(pieces, name); m.material = oil(); return m; };
const ball = (r, sx, sy, sz, x = 0, y = 0, z = 0) => new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, sz).translate(x, y, z), rounded = (w, h, d, x = 0, y = 0, z = 0, r = .3) => {   // a cushion: a box whose corners are drawn in
  const g = new THREE.SphereGeometry(1, 20, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * Math.abs(v) ** r; p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2); } g.computeVertexNormals(); return g.translate(x, y, z); };
const RED = '#c4452f', CREAM = '#f4e6cb', LEATHER = '#a56a3a', DARK = '#7a4a28', STRAP = '#6b4226', BRASS = '#d8ad55';

/** A small edible mushroom (brown cep or yellow chanterelle), base at the origin, `h` tall. */
export function mushroomPieces(kind, h = .2) {
  return kind === 'yellow'
    ? [[new THREE.LatheGeometry([[0, 0], [.13, .02], [.12, .3], [.2, .6], [.42, .86], [.5, .95], [.44, 1], [.2, .84], [0, .78]].map(([r, y]) => new THREE.Vector2(r * h, y * h)), 14), (x, y) => y > h * .55 ? '#f2b02c' : '#f7cf72']]
    : [[new THREE.LatheGeometry([[0, 0], [.21, .02], [.25, .2], [.19, .45], [.15, .62], [0, .64]].map(([r, y]) => new THREE.Vector2(r * h, y * h)), 14), '#f1e2c4'], [new THREE.SphereGeometry(.44 * h, 18, 9, 0, Math.PI * 2, 0, Math.PI * .56).scale(1, .82, 1).translate(0, .6 * h, 0), (x, y) => y > h * .86 ? '#9a5c2c' : '#84491f'], [new THREE.CircleGeometry(.43 * h, 18).rotateX(Math.PI / 2).translate(0, .55 * h, 0), '#ecd9ac']];
}

/** The red enamel cup from the picnic table, its foot at the origin. */
const cupPieces = () => [[new THREE.LatheGeometry([[0, .004], [.024, .004], [.028, 0], [.03, .012], [.036, .066], [.037, .07], [.033, .068], [.027, .014], [0, .012]].map(([r, y]) => new THREE.Vector2(r, y)), 20), (x, y, z) => y > .064 ? CREAM : Math.hypot(x, z) < .0325 && y > .013 && y < .064 ? '#e9dcc2' : '#c8362b'], [new THREE.CircleGeometry(.031, 18).rotateX(-Math.PI / 2).translate(0, .052, 0), '#8a4a26'], [new THREE.TorusGeometry(.018, .005, 7, 14, Math.PI).rotateZ(-Math.PI / 2).translate(.034, .036, 0), '#b52e24']];

/** An apple with so many bites out of it (0…2), or its core (3); its middle at the origin. */
const applePieces = bites => { const R = .05, g = new THREE.SphereGeometry(R, 30, 22), q = g.attributes.position, mouths = [[-.35, .1, .93], [.62, .12, .77], [-.95, -.05, .3]].slice(0, bites), eaten = [];
  for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); const r = Math.hypot(x, z) / R; y -= .02 * Math.exp(-r * r * 9) * Math.sign(y); let bare = 0;
    if (bites > 2) { const k = 1 - .62 * Math.exp(-((y / R) ** 2) * 3.2); x *= k; z *= k; bare = Math.abs(y / R) < .7 ? 1 : 0; }
    else for (const [a, b, c] of mouths) { const d = Math.hypot(x - a * R * 1.12, y - b * R * 1.12, z - c * R * 1.12), m = R * .72; if (d < m) { const k = 1 - (m - d) / R * .85; x *= k; y *= k; z *= k; bare = 1; } }
    q.setXYZ(i, x, y, z); eaten.push([x, y, z, bare]); }
  const bareAt = (x, y, z) => eaten.reduce((n, e) => { const d = (e[0] - x) ** 2 + (e[1] - y) ** 2 + (e[2] - z) ** 2; return d < n[0] ? [d, e[3]] : n; }, [9, 0])[1];
  return [[g, bites ? (x, y, z) => bareAt(x, y, z) ? '#f6e7b4' : '#c9281d' : (x, y) => y > R * .72 ? '#c98a2a' : '#c9281d'], [new THREE.CylinderGeometry(.0035, .0045, .03, 6).rotateZ(.25).translate(.003, R * .95, 0), '#5b3a20'], [ball(.012, 1.7, .3, .9, .02, R * 1.12, 0), '#5f8f2f']]; };

export function createFoxGear(rig) {
  let carry = 0, on = false, hat, mitts, pack, flap, held, contents, store = [], shown = [], souwester = null, wear = 0, wearing = false, bounce = 1, hatOn = 0, held2 = null, coat = [], coatOn = 0, wet = false;
  function attach() {
    const p = rig.parts; if (on || !rig.plush || !p.body?.isBone) return; on = true;
    const hang = (o, i) => { const l = p.joints?.arms[i]; if (l) { o.position.sub(l.end); l.tip.add(o); } else p.arms[i].add(o); };   // in the paw, wherever the elbow takes it
    pack = new THREE.Group(); pack.name = 'backpack'; pack.position.set(-.015, .335, -.165); p.body.add(pack);
    pack.add(build([[rounded(.25, .245, .14), LEATHER], [rounded(.17, .11, .06, 0, -.045, -.075), DARK], [rounded(.05, .035, .02, 0, -.02, -.108), BRASS], [rounded(.05, .1, .07, -.13, -.05, -.005), DARK], [rounded(.05, .1, .07, .13, -.05, -.005), DARK],
      ...[-1, 1].flatMap(s => [[new THREE.TorusGeometry(.105, .0135, 6, 18, Math.PI * 1.1).scale(1, 1.05, 1).rotateY(-Math.PI / 2).rotateZ(s * .1).translate(s * .1, .055, .13), STRAP]]), [new THREE.CylinderGeometry(.042, .042, .25, 12).rotateZ(Math.PI / 2).translate(0, .152, -.012), '#7f9a4c'], ...[-.07, .07].map(x => [new THREE.TorusGeometry(.044, .008, 5, 12).rotateY(Math.PI / 2).translate(x, .152, -.012), STRAP])], 'backpack body'));
    flap = new THREE.Group(); flap.position.set(0, .1, .03); flap.add(build([[rounded(.245, .05, .155, 0, .012, -.072, .5), '#b9794a'], [rounded(.22, .1, .022, 0, -.03, -.148, .5), '#b9794a'], [rounded(.03, .06, .012, 0, -.07, -.162, .5), STRAP]], 'backpack flap')); pack.add(flap);
    contents = new THREE.Group(); contents.position.set(0, .05, -.02); pack.add(contents);
    hat = new THREE.Group(); hat.name = 'hat'; const R = .205;
    hat.add(build([[new THREE.SphereGeometry(R, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .92, .98), (x, y, z) => { const band = Math.floor(y / R * 6.2); return band === 2 || band === 4 ? CREAM : RED; }], [new THREE.TorusGeometry(R * .985, .031, 10, 40).rotateX(Math.PI / 2).scale(1, 1.25, .98), (x, y, z) => Math.sin(Math.atan2(z, x) * 26) > 0 ? '#d9583c' : '#b03a27'], [new THREE.IcosahedronGeometry(.062, 3).translate(0, R * .92 + .04, 0), CREAM]], 'hat'));
    { const pp = hat.children[0].geometry.attributes.position, c = R * .92 + .04; for (let i = 0; i < pp.count; i++) { const y = pp.getY(i), d = Math.hypot(pp.getX(i), y - c, pp.getZ(i)); if (Math.abs(d - .062) < .004) { const k = 1 + .2 * Math.sin(pp.getX(i) * 190) * Math.sin(y * 170) * Math.cos(pp.getZ(i) * 180); pp.setXYZ(i, pp.getX(i) * k, c + (y - c) * k, pp.getZ(i) * k); } } }
    hat.visible = false; p.head.add(hat);
    mitts = p.arms.map((a, i) => { const s = i ? 1 : -1, g = new THREE.Group(); g.position.set(s * .032, -.192, .05); g.add(build([[ball(.057, 1, 1.12, 1.05), RED], [ball(.024, 1, 1.5, 1, s * -.05, .014, .02), RED], [new THREE.TorusGeometry(.046, .018, 8, 18).rotateX(Math.PI / 2 - .25).translate(0, .055, -.012), CREAM]], 'mitten')); g.visible = false; hang(g, i); return g; });
    // the coat hangs on body, arms and forearms; the rain hat on the head
    {
      const trunk = new THREE.Group(); trunk.name = 'raincoat'; trunk.position.y = .47; const hem = y => y < .172 || Math.abs(y - .186) < .004;
      trunk.add(shell(rings([[.155, .212, .204, .006], [.188, .198, .19, .008], [.27, .185, .174, .012], [.34, .179, .167, .014], [.41, .163, .15, .014], [.46, .15, .13, .01], [.49, .12, .11, .008], [.508, .098, .1, .012]], (a, v, y) => { const f = Math.min(a, Math.PI * 2 - a) * .15; return hem(y) ? DEEP : f < .02 && y < .47 ? PALE : Math.abs(f - .0245) < .0045 ? DEEP : YELLOW; }, 72, 7).translate(0, -.47, 0), 'coat'));
      trunk.add(oiled([...[.245, .315, .385, .445].map((y, i) => [new THREE.SphereGeometry(.0135, 12, 8).scale(1, 1, .5).translate(0, y - .47, [.189, .183, .171, .146][i]), BRASS]), ...[-1, 1].flatMap(s => [[rounded(.066, .062, .014, s * .1, -.222, .152).rotateY(0), YELLOW], [rounded(.07, .024, .02, s * .1, -.196, .152), DEEP]]),
        [new THREE.TorusGeometry(.094, .021, 10, 36).rotateX(Math.PI / 2).scale(1.04, .95, 1).translate(0, .026, .004), YELLOW], [new THREE.TorusGeometry(.1, .006, 6, 36).rotateX(Math.PI / 2).scale(1.05, 1, 1).translate(0, .012, .005), DEEP]], 'coat trimmings'));
      p.body.add(trunk); coat.push(trunk);
      p.arms.forEach((a, i) => { const s = i ? 1 : -1, sleeve = shell(rings([[-.166, .063, .063, .043], [-.152, .063, .063, .038], [-.146, .058, .059, .036], [-.1, .06, .061, .022], [-.05, .061, .062, .012], [0, .066, .068, .002], [.036, .054, .058, 0], [.058, .03, .034, 0], [.066, .003, .003, 0]], (q, v) => v < .16 ? DEEP : YELLOW, 28), 'sleeve'), q = sleeve.geometry.attributes.position; for (let k = 0; k < q.count; k++) q.setX(k, q.getX(k) + s * Math.max(0, -q.getY(k)) * .17); const worn = p.joints ? bendWith(sleeve, p.joints.arms[i]) : sleeve; a.add(worn); coat.push(worn); });
      souwester = new THREE.Group(); souwester.name = 'rain hat';
      { const g = new THREE.SphereGeometry(.205, 40, 16, 0, Math.PI * 2, 0, Math.PI * .5).scale(1, .8, .98), brim = new THREE.RingGeometry(.198, .3, 64, 7).rotateX(-Math.PI / 2), q = brim.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z), out = (r - .198) / .102, back = Math.max(0, -z / r), sideways = Math.abs(x) / r, wave = Math.sin(Math.atan2(x, z) * 5) * .006 * out, w = .197 + out * (.082 + .075 * back ** 1.4 - .012 * sideways); q.setXYZ(i, x / r * w, .004 - out * (.018 + .085 * back) - out * out * .02 * (1 - back) + wave, z / r * w * .98); } { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = Math.max(0, p.getY(i) / .164), a = Math.atan2(p.getX(i), p.getZ(i)), dent = 1 - .035 * h * (1 - h) * 4 * Math.cos(a * 8); p.setXYZ(i, p.getX(i) * dent, p.getY(i), p.getZ(i) * dent - .012 * h); } g.computeVertexNormals(); } brim.computeVertexNormals();
        const seams = [0, 1, 2, 3].map(k => [new THREE.TorusGeometry(.2045, .0032, 5, 40, Math.PI).scale(.985, .802, .985).rotateY(k * Math.PI / 4 + Math.PI / 8).translate(0, 0, -.004), DEEP]); souwester.add(oiled([[g, YELLOW], [brim, (x, y, z) => Math.hypot(x, z) > .268 ? DEEP : YELLOW], ...seams, [new THREE.TorusGeometry(.203, .009, 8, 44).rotateX(Math.PI / 2).scale(1, 1, .98).translate(0, .004, 0), DEEP], [new THREE.SphereGeometry(.014, 10, 8).scale(1, .6, 1).translate(0, .166, -.012), DEEP]], 'souwester')); }
      souwester.visible = false; p.head.add(souwester); for (const o of coat) o.visible = false;
    }
    held = new THREE.Group(); held.position.set(.034, -.235, .075); hang(held, 1);
    held2 = new THREE.Group(); held2.position.set(-.034, -.235, .075); hang(held2, 0);
  }
  const laid = (m, f) => { f(m.geometry); return m; }, things = {}, thing = kind => things[kind] || (things[kind] = kind.startsWith('apple') ? laid(build(applePieces(+kind[5]), 'apple'), g => g.rotateX(1.3).translate(0, -.012, .02)) : kind === 'honey' ? build([[ball(.03, 1.15, .7, 1, 0, -.012, -.012), '#f0a21c'], [ball(.011, .8, 1.7, .8, .008, -.034, -.004), '#f0a21c']], 'honey') : kind === 'cup' ? laid(build(cupPieces(), 'cup'), g => g.translate(0, -.035, 0).rotateX(1.75).translate(0, 0, .018)) : kind === 'red' || kind === 'blue' ? build([0, 1, 2].map(k => [new THREE.SphereGeometry(.021, 10, 8).translate(Math.cos(k * 2.1) * .019, Math.sin(k * 2.1) * .019, 0), kind === 'red' ? '#d32a2a' : '#4653b8']), 'berry') : build(mushroomPieces(kind, .15).map(([g, c]) => [g.rotateX(1.6), c]), 'mushroom'));
  rig.ready.then(attach);
  return {
    /** Hold something in the right paw (`left`: the other one); null lets go. */
    hold(kind, left = false) { attach(); if (!on) return; held.clear(); held2.clear(); if (kind) (left ? held2 : held).add(kind.isObject3D ? kind : thing(kind)); },
    /** Put a mushroom into the backpack: it looks out from under the flap. */
    store(kind) { attach(); store.push(kind); bounce = 0; if (!on || shown.length > 2) return; const n = shown.length, m = build(mushroomPieces(kind, .165), 'packed mushroom'); m.position.set([-.055, .058, .002][n], [.02, .015, .04][n], [-.012, -.02, .012][n]); m.rotation.set(-.3, n, [.32, -.34, .02][n]); contents.add(m); shown.push(m); },
    /** The mushroom he put in last comes out again (its kind), or null. */
    take() { const kind = store.pop() || null; if (kind) { bounce = 0; if (shown.length > store.length) { const m = shown.pop(); m.removeFromParent(); m.geometry.dispose(); } } return kind; },
    /** One mushroom by itself, the size of the one in his paw (the caller scales it like him and lets go of it). */
    piece(kind) { return kind.startsWith('apple') ? build(applePieces(+kind[5]), 'present') : kind === 'cup' ? build(cupPieces(), 'cup') : build(mushroomPieces(kind, .15), 'present'); },
    /** Where the thing in his right paw is, in the world. */
    paw(out, left = false) { return on ? (left ? held2 : held).getWorldPosition(out) : null; }, get pack() { return pack; },
    /** The top of his nose, in the world: a butterfly sits down there. */
    nose(out) { const h = rig.parts.head; if (!h) return null; h.updateWorldMatrix(true, false); return h.localToWorld(out.set(0, .205, .44)); },
    /** Holds the right paw out in front of him (0…1), as for the lantern in the cave. */
    raise(k) { carry = k; },
    empty() { store = []; for (const m of shown) { m.removeFromParent(); m.geometry.dispose(); } shown = []; },
    get count() { return store.length; }, get wearing() { return wearing; },
    /** Hat and mittens as far as the pose has come: `dir` +1 putting on, -1 taking off, u = 0…1. */
    dress(dir, u) { wearing = dir > 0; wear = u; pose(dir); },
    /** The raincoat as far as the pose has come: `dir` +1 putting on, -1 taking off, u = 0…1. */
    raincoat(dir, u) { wet = dir > 0; rainwear(dir, u); }, rain(v) { attach(); wet = v; rainwear(v ? 1 : -1, 1); }, get coated() { return wet; },
    /** At once (a teleport, or reduced motion). */
    wear(v) { wearing = v; wear = 1; pose(v ? 1 : -1); },
    update(dt) { if (!on) return; bounce = Math.min(1, bounce + dt / .7); const b = Math.sin(bounce * Math.PI * 3) * (1 - bounce); flap.rotation.x = -(shown.length ? .34 : 0) - .75 * Math.max(0, Math.sin(Math.min(1, bounce * 1.6) * Math.PI)) - .1 * b; pack.scale.set(1 + .06 * b, 1 - .08 * b, 1 + .06 * b); contents.children.forEach((m, i) => { m.scale.setScalar(i === shown.length - 1 ? pop(Math.min(1, bounce * 1.8)) : 1); });
      if (carry > 0) arm(rig.parts, 1, -1.18, .3, carry);
      const t = rig.parts.tail; if (t) { t.rotation.y -= .28; t.rotation.x -= .12; }   // the brush swings aside for the backpack
      if (hat.visible && wearing) rig.parts.ears.forEach((e, i) => { e.rotation.z += (i ? -.16 : .16) * hatOn; }); else if (souwester?.visible) rig.parts.ears.forEach((e, i) => { e.rotation.z += i ? -.2 : .2; }); },
  };
  function rainwear(dir, u) {
    attach(); if (!souwester) return; const k = dir > 0 ? span(u, .34, .6) : 1 - span(u, .48, .72), h = dir > 0 ? span(u, .6, .8) : 1 - span(u, .3, .5), pull = dir > 0 ? pop((u - .36) / .26) : k; coatOn = k; rig.cloak?.(k);
    coat.forEach((o, i) => { o.visible = k > .03; if (o.userData.worn) o.bindMatrix.makeScale(...Array(3).fill(Math.max(.01, k))); else if (i) o.scale.setScalar(Math.max(.01, k)); else { const flare = 1 + .28 * Math.sin(Math.min(1, k) * Math.PI); o.scale.set((.55 + .45 * k) * flare, Math.max(.05, pull), (.55 + .45 * k) * flare); } }); pack.position.z = -.165 - .035 * k;
    souwester.visible = h > .02; const over = Math.sin(h * Math.PI); souwester.position.set(0, .015 + .25 * h + over * .3, -.2 * (1 - h) + .004); souwester.rotation.x = -.06 - 1.4 * (1 - h); souwester.scale.setScalar(.45 + .65 * Math.min(1, h * 1.5)); if (!hat.visible) rig.hat?.(h > .5 ? .255 : null);
  }
  function pose(dir) {
    attach(); if (!on) return; const u = wear, h = dir > 0 ? span(u, .2, .52) : 1 - span(u, .25, .7), land = dir > 0 ? pop((u - .5) / .16) : 1; hatOn = h; hat.visible = h > .02; rig.hat?.(h > .5 ? .24 : null);
    const arc = Math.sin(h * Math.PI); hat.position.set(.0, -.02 + .262 * h + arc * .36, -.2 * (1 - h) + .004); hat.rotation.x = -.05 - 1.6 * (1 - h); hat.scale.set(1, h >= 1 ? .8 + .2 * land : 1, 1).multiplyScalar(.45 + .55 * Math.min(1, h * 1.6));
    mitts.forEach((m, i) => { const k = dir > 0 ? pop((u - .62 - i * .12) / .14) : 1 - span(u, .1 + i * .1, .3 + i * .1); m.visible = k > .02; m.scale.setScalar(Math.max(.01, k)); });
  }
}
