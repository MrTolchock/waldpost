/* The European pond turtle (Emys orbicularis, Europäische Sumpfschildkröte), the only turtle at home in Switzerland. It lies
   on a log in the swamp and warms itself, its neck stretched out. Fuchs stops on the Steg and keeps still. It has pulled its
   head in; after a while the head comes out again, further and further, and they look at each other. Then it has had enough:
   it turns round, slides into the water, and a little further on its head comes up once more. */
import {THREE} from '../../../scene/materials.js';
import {blob, ease, leaf, lumpy, mesh, part, trick, twig} from './common.js';
import {limb} from './creature.js';
import {fbm, rng} from '../noise.js';

const LONG = .3, WIDE = .235, HIGH = .175, T = {in: .35, peek: 2.1, out: 4.2, turn: 6.6, slide: 7.7, wet: 8.35, up: 9.6, down: 11.6, end: 12.4};
/** The horny plates of the shell seen from above, x across and z along, both -1 … 1: five down the middle, four on each side. */
const PLATES = [...[-.82, -.42, 0, .42, .82].map(z => [0, z]), ...[-1, 1].flatMap(s => [-.62, -.2, .22, .62].map(z => [s * .62, z]))];
const plate = (x, z) => { let a = 9, b = 9, at = null; for (const p of PLATES) { const d = Math.hypot((x - p[0]) * 1.05, z - p[1]); if (d < a) { b = a; a = d; at = p; } else if (d < b) b = d; } return {at, d: a, seam: b - a}; };

/** The turtle, looking to +z, its belly at y = 0. */
export function pondTurtle() {
  const g = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group(), legs = [], C = new THREE.Color(), dark = new THREE.Color('#2b3020'), brown = new THREE.Color('#4a4a2c'), gold = new THREE.Color('#e2c64a'), seam = new THREE.Color('#12150e');
  const o = new THREE.SphereGeometry(1, 72, 48), p = o.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rim = 1 + .07 * Math.exp(-(((y - .06) / .16) ** 2)), q = plate(x, z), cut = y > .22 ? .035 * (1 - ease(q.seam / .07)) : 0, back = 1 + .06 * Math.max(0, -z); p.setXYZ(i, x * WIDE * rim * back, y > 0 ? .055 + (Math.min(1, y) ** .92) * (HIGH - .055) * (1 - cut) : .055 + y * .05, z * LONG * rim); }
  o.computeVertexNormals();
  g.add(mesh([[o, (x, y, z, up) => {
    const u = x / WIDE, v = z / LONG, q = plate(u, v), n = fbm(u * 9 + 3, v * 9 + 1); if (y < .05) return C.copy(gold).multiplyScalar(.55 + .3 * n);
    C.copy(dark).lerp(brown, .3 + .55 * n).lerp(new THREE.Color('#6b6a3c'), .35 * ease((.16 - q.d) / .16)); const a = Math.atan2(u - q.at[0], v - q.at[1]), ray = ease((Math.cos(a * 7 + q.at[1] * 5 + q.at[0]) - .72) / .2) * ease((q.d - .07) / .05) * (1 - ease((q.d - .17) / .07));
    C.lerp(gold, .62 * ray); if (y > .075) C.lerp(seam, .8 * (1 - ease(q.seam / .055))); else { const m = Math.sin(Math.atan2(u, v) * 12); C.lerp(gold, m > .8 ? .55 : 0).lerp(seam, Math.abs(m) < .12 ? .6 : 0); } return C.multiplyScalar(.85 + .3 * Math.max(0, up)); }]], 'turtle shell', false));
  // the skin: nearly black, sprinkled with yellow
  const skinned = (x, y, z, n) => { C.copy(dark).multiplyScalar(.75 + .5 * fbm(x * 60, z * 60 + y * 40)); const dot = fbm(x * 105 + 7, y * 105 + z * 105); return C.lerp(gold, dot > .69 ? .85 : 0).multiplyScalar(.9 + .2 * Math.max(0, n.y)); };
  neck.position.set(0, .075, LONG * .8); g.add(neck); neck.add(limb([{from: [0, 0, -.12], to: [0, .012, .1], r: [.05, .039]}], {cell: .009, colour: skinned}, 'turtle neck'));
  neck.add(head); head.add(limb([{at: [0, .008, .035], r: [.048, .04, .058]}, {from: [0, .004, .06], to: [0, 0, .098], r: [.034, .02]}], {melt: .025, cell: .0062, colour: (x, y, z, n) => { skinned(x, y, z, n); if (Math.abs(y + .008 - (z - .07) * .1) < .003 && z > .05) C.set('#0f110b'); return C; }}, 'turtle head'));
  const ball = (r, x, y, z) => new THREE.SphereGeometry(r, 14, 10).translate(x, y, z), eyes = mesh([-1, 1].flatMap(s => [[ball(.0115, s * .036, .021, .062), '#e9b92e'], [ball(.0068, s * .0425, .0225, .066), '#0b0a07'], [ball(.0022, s * .0462, .0265, .0695), '#ffffff'], [ball(.0026, s * .007, .009, .1165), '#0b0a07']]), 'turtle eyes'); head.add(eyes);
  const lids = mesh([-1, 1].map(s => [ball(.0132, s * .0362, .0215, .062), '#5d6136']), 'turtle eyelids'); lids.visible = false; head.add(lids);
  for (const [x, z, yaw] of [[.15, .17, .75], [-.15, .17, -.75], [.15, -.17, 2.25], [-.15, -.17, -2.25]]) { const leg = new THREE.Group(); leg.position.set(x, .05, z); leg.rotation.y = yaw; leg.add(limb([{from: [0, 0, -.02], to: [0, -.012, .09], r: [.043, .034]}, {at: [0, -.03, .125], r: [.042, .018, .04]}], {melt: .03, cell: .0095, colour: skinned}, 'turtle leg')); leg.add(mesh([-2, -1, 0, 1, 2].map(k => [twig([[k * .014, -.03, .152], [k * .017, -.034, .168], [k * .019, -.044, .18]], .0042, .0012, 5), '#cbbf95']), 'turtle claws')); legs.push(leg); g.add(leg); }
  g.add(mesh([[twig([[0, .05, -.27], [.03, .035, -.36], [.075, .02, -.43]], .021, .003, 8), (x, y, z) => fbm(x * 90, z * 90) > .62 ? '#cdb545' : '#2b3020']], 'turtle tail'));
  return {g, neck, head, legs, lids};
}

export function pondTurtles(c, AT = [-37.3, 79.3]) {
  const level = c.world.terrain.swamp.level, top = level + .235, stand = {x: -34.85, z: 78.6}, place = {x: AT[0], z: AT[1], up: .35, stand}, BASK = .95, OFF = {x: AT[0] + .4, z: AT[1] + .7}, SEEN = {x: AT[0] + 1.1, z: AT[1] + .95}, BIG = 1.4, R = rng(58);
  let him = null, shade = null, run = null, gone = false, still = 0, out = 1;
  const pads = [];
  return {
    kind: 'turtle', reach: .6, size: .8, at: AT, places: [place],
    build(group) {
      // the log: grey, split by the sun, moss on its shoulders, one end under water
      const wood = (x, y, z, up) => new THREE.Color('#7d6c56').multiplyScalar(.42 + .85 * fbm(x * 3 + 2, y * 34 + z * 34)).lerp(new THREE.Color('#6d8a34').multiplyScalar(.6 + .7 * fbm(x * 20, z * 20)), Math.max(0, Math.min(.9, (up - .1) * 1.3 + (fbm(x * 4 + 5, z * 6) - .62) * 5))), trunk = twig([[-1.55, -.16, .2], [-.5, .02, .05], [.5, .05, 0], [1.35, .1, -.18]], .235, .17, 22), tp = trunk.attributes.position;
      for (let i = 0; i < tp.count; i++) { const k = 1 + (fbm(tp.getX(i) * 5, tp.getY(i) * 14 + tp.getZ(i) * 14) - .5) * .16; tp.setY(i, tp.getY(i) * k); tp.setZ(i, tp.getZ(i) * k); } trunk.computeVertexNormals();
      const log = mesh([[trunk, wood], [new THREE.SphereGeometry(.17, 16, 10).scale(.25, 1, 1).translate(1.36, .1, -.18), (x, y, z) => new THREE.Color('#b89a6c').multiplyScalar(.65 + .4 * Math.abs(Math.sin(Math.hypot(y - .1, z + .18) * 120)))], [twig([[.75, .16, -.05], [.92, .42, -.16], [1.22, .6, -.2]], .05, .018, 9), wood], [twig([[-1.0, .1, .1], [-1.12, .3, .02], [-1.3, .4, .05]], .035, .012, 7), wood]], 'log in the swamp', true); log.position.set(AT[0], level + .02, AT[1]); group.add(log);
      // water-lily leaves round about it
      for (let k = 0; k < 9; k++) { const a = R() * 6.283, d = 1.1 + R() * 1.7, x = AT[0] + Math.cos(a) * d, z = AT[1] + Math.sin(a) * d * .8 + .5, r = .16 + R() * .13; if (!(c.world.terrain.stillDepth(x, z) > .12) || c.world.terrain.onCrossing(x, z) || Math.hypot(x - SEEN.x, z - SEEN.z) < .75) continue; const o = new THREE.CircleGeometry(r, 26, .28, Math.PI * 2 - .56).rotateX(-Math.PI / 2), q = o.attributes.position; for (let i = 0; i < q.count; i++) { const l = Math.hypot(q.getX(i), q.getZ(i)) / r; q.setY(i, .012 * l * l + .006 * Math.sin(i * 1.7) * l); } o.computeVertexNormals(); const m = mesh([[o, (px, py, pz) => { const an = Math.atan2(pz, px); return new THREE.Color('#5f7f34').lerp(new THREE.Color('#86984a'), Math.max(0, Math.cos(an * 9) - .8) * 3).multiplyScalar(.75 + .45 * fbm(px * 12 + k, pz * 12)); }]], 'lily leaf'); m.position.set(x, level + .012, z); m.rotation.y = R() * 6.283; pads.push({m, k: R() * 6}); group.add(m); }
      him = pondTurtle(); him.g.scale.setScalar(BIG); shade = blob(.42); shade.scale.set(.4, 1, .4); group.add(him.g, shade);
    },
    start() { run = {t: 0, step: 0}; },
    update(t, dt, reduced) {
      if (t > (reduced ? 6 : T.end)) return null; run.t = t; const swims = t > T.wet, eye = swims ? SEEN : place;
      return {state: trick(t < T.turn ? 'freeze' : 'gaze', t < T.turn ? Math.min(.9, t / T.turn) : .05 + .85 * part(t, T.turn, T.end)), yaw: Math.atan2(eye.x - stand.x, eye.z - stand.z), look: {x: stand.x + (eye.x - stand.x) * 1.35, z: eye.z + 1.5, up: -1.1}, tight: 1.8};
    },
    stop() { if (run && run.t > T.turn) gone = true; run = null; },
    idle(dt, time, pos, {reduced, moving}) {
      const t = run ? run.t : -1, far = Math.hypot(pos.x - AT[0], pos.z - AT[1]); still = reduced ? 0 : 1; if (gone && !run && far > 17) gone = false;
      for (const o of pads) o.m.position.y = level + .012 + .004 * Math.sin(time * 1.1 + o.k) * still;
      // how far the neck is out: it lies long in the sun, goes in when somebody comes, and out again little by little
      const want = run ? (t < T.in ? 1 : t < T.peek ? .05 : .05 + 1.05 * ease(part(t, T.peek, T.out))) : moving && far < 3.6 ? .2 : 1; out += (want - out) * Math.min(1, dt * (want < out ? 9 : 5)); const turn = ease(part(t, T.turn, T.slide)), slide = part(t, T.slide, T.wet), show = ease(part(t, T.up, T.up + .5)) * (1 - ease(part(t, T.down, T.down + .5)));
      him.g.visible = !(gone && !run) && !(t > T.wet && show <= 0); shade.visible = him.g.visible && t < T.slide; if (!him.g.visible && t < T.wet) return;
      if (t > T.slide && run && run.step < 1) { run.step = 1; c.cue('rustle', .3); } if (t > T.wet - .05 && run && run.step < 2) { run.step = 2; c.cue('plop', 1.5); c.drop(OFF.x, OFF.z, 1); if (still) { c.spray.ring(OFF.x, level + .03, OFF.z, 1.1, 1.7); c.spray.burst(OFF.x, level + .05, OFF.z, 14, {up: 1.7, out: .8, wide: .16, floor: level, drop: .055}); } } if (t > T.up && run && run.step < 3) { run.step = 3; c.drop(SEEN.x, SEEN.z, .6); if (still) c.spray.ring(SEEN.x, level + .025, SEEN.z, .7, 1.8); }
      const toFox = Math.atan2(stand.x - AT[0], stand.z - AT[1]), leave = Math.atan2(OFF.x - AT[0], OFF.z - AT[1]), spin = BASK + (leave - BASK) * turn, breath = Math.sin(time * 1.6) * .004 * still;
      if (t > T.wet) { him.g.position.set(SEEN.x, level - .4 + .24 * show + .008 * Math.sin(time * 2.4) * still, SEEN.z); him.g.rotation.set(-.42, Math.atan2(stand.x - SEEN.x, stand.z - SEEN.z) - 1.4, 0); }
      else { const k = slide * slide; him.g.position.set(AT[0] + (OFF.x - AT[0]) * (.25 * turn + .75 * k), top + breath + .04 * Math.sin(Math.min(1, slide * 2) * Math.PI) - .5 * k, AT[1] + (OFF.z - AT[1]) * (.25 * turn + .75 * k)); him.g.rotation.set(.95 * slide, spin, Math.sin(t * 9) * .05 * (turn > 0 && turn < 1 ? 1 : 0) * still); }
      shade.position.set(him.g.position.x, top + .012, him.g.position.z);
      const look = run && t > T.peek && t < T.turn ? Math.max(-1, Math.min(1, toFox - spin)) * ease(part(t, T.peek + .5, T.out)) : run ? 0 : Math.sin(time * .31) * .3 * still, w = t > T.wet ? 1 : out;
      him.neck.position.z = LONG * (.42 + .5 * w); him.neck.scale.z = .55 + .5 * w; him.neck.rotation.set(-.28 * w - (t > T.wet ? .15 : 0), look * .55, 0, 'YXZ'); him.head.position.set(0, .012, .1); him.head.scale.z = 1 / him.neck.scale.z; him.head.rotation.set(.18 * w, look * .55, Math.sin(time * .7) * .06 * still + (t > T.out && t < T.turn ? .2 * Math.sin((t - T.out) * 1.7) : 0), 'YXZ');
      const beat = run ? t : time; him.lids.visible = run ? t > T.in && t < T.peek - .2 || beat % 1.9 > 1.75 : beat % 7 > 4.4;   // in the sun it dozes
      const walk = turn > 0 && turn < 1 ? 1 : slide > 0 && slide < 1 ? 1.6 : 0; him.legs.forEach((l, i) => { const s = i % 2 ? -1 : 1, yaw0 = [.75, -.75, 2.25, -2.25][i], lazy = !run && i === 3 ? 1 : 0; l.rotation.set(.12 + .3 * lazy * (Math.sin(time * .5) * .2 + .4), yaw0 + s * Math.sin(t * 9 + (i > 0 && i < 3 ? Math.PI : 0)) * .45 * walk, 0, 'YXZ'); l.scale.z = 1 + .22 * lazy - (run && t > T.in && t < T.peek ? .3 : 0); });
    },
    renew() { gone = false; },
  };
}
