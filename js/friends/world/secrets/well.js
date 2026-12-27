/* The well near the den. Fuchs hops onto the stone beside it, pushes the crank and lets the bucket run down until it splashes far
   below. He winds it up again, takes it over the rim, drinks, shakes the drops off his snout and gives what is left to the
   forget-me-nots. Then the bucket hangs on its rope again and sways itself still. What moves is built with the well (big/well.js). */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, lumpy, mesh, part, trick, twig} from './common.js';
import {PAIL, REEL, REST} from '../big/well.js';
import {fbm, rng} from '../noise.js';

const T = {hop: .7, push: .95, splash: 2.75, wind: 3.35, up: 7.3, step: 7.55, there: 8.7, have: 9.75, turned: 10.35, drink: 10.6, full: 13.3, sigh: 14.7, tip: 15.1, poured: 16.7, back: 17.3, hung: 18.2, end: 18.7};
const TURNS = 6, DEEP = 4.6, STEP = [2.12, .02, .32], FRONT = [.86, 1.24], BED = [.24, 1.84], AHEAD = .43, HELD = .72, CHILD = .12;   // [across, to the front(, height)] in the well's directions

/** A small bed of forget-me-nots, their stalks from the origin: [how many, seed]. */
function flowers(n, seed) {
  const R = rng(seed), r = (a, b) => a + (b - a) * R(), pieces = [], C = new THREE.Color();
  for (let k = 0; k < n; k++) { const a = R() * TAU, d = .3 * Math.sqrt(R()), x = Math.cos(a) * d, z = Math.sin(a) * d, h = r(.13, .22), lx = x * 1.25 + r(-.02, .02), lz = z * 1.25 + r(-.02, .02); pieces.push([twig([[x, 0, z], [(x + lx) / 2, h * .55, (z + lz) / 2], [lx, h, lz]], .005, .003, 4), '#6d9a45']);
    for (let j = 0; j < 3; j++) pieces.push([leaf(r(.08, .12), .36, .5).rotateX(-.5).rotateY(R() * TAU).translate(x, h * r(.05, .4), z), (px, py) => C.set('#5f9140').multiplyScalar(.75 + 1.6 * py)]);
    for (let j = 0; j < 6; j++) { const b = j * 2.4, q = j ? r(.018, .036) : 0, fx = lx + Math.cos(b) * q, fz = lz + Math.sin(b) * q, fy = h + .008 - q * .3, blue = R() < .16 ? '#d9a7d6' : R() < .5 ? '#6fa3e8' : '#5b8fdf'; for (let e = 0; e < 5; e++) { const w = e / 5 * TAU + b; pieces.push([new THREE.CircleGeometry(.0085, 6).rotateX(-Math.PI / 2).translate(fx + Math.cos(w) * .0092, fy, fz + Math.sin(w) * .0092), blue]); } pieces.push([new THREE.CircleGeometry(.0042, 6).rotateX(-Math.PI / 2).translate(fx, fy + .0015, fz), '#f3d24a']); } }
  return mesh(pieces, 'forget-me-nots');
}

/** A round stone with a trodden, almost level top, STEP[2] high. */
function boulder() { const g = lumpy(new THREE.SphereGeometry(1, 30, 20), .1, 1.4, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), top = .62; p.setXYZ(i, x * .52, (y > top ? top + (y - top) * .12 : y) / .655 * STEP[2], z * .46); } g.computeVertexNormals(); return g; }

export function drawWell(c) {
  const w = c.world.layout.WONDERS.find(o => o.kind === 'well'), cos = Math.cos(w.yaw), sin = Math.sin(w.yaw), out = (a, b) => ({x: w.x + cos * a + sin * b, z: w.z - sin * a + cos * b}), y0 = c.world.terrain.ground(w.x, w.z), g = c.groundY;
  const step = out(STEP[0], STEP[1]), front = out(...FRONT), bed = out(...BED), stand = out(2.62, .5), high = g(step.x, step.z) + STEP[2] - .02, ALONG = -Math.PI / 2 + w.yaw, toBed = Math.atan2(bed.x - front.x, bed.z - front.z);   // ALONG: looking along the beam to the well
  const place = {x: w.x, z: w.z, up: .8, stand, touch: [[w.x, y0 + .5, w.z, 1.0], [w.x, y0 + 1.9, w.z, 1.05], [out(1.3, 0).x, y0 + 1.3, out(1.3, 0).z, .4]]}, beds = []; let run = null, sway = 0, swing = 0, wet = 0;
  const works = () => { const o = c.scene.getObjectByName?.('well works'); return o?.userData.hang ? o.userData : null; };
  const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), toWell = Math.atan2(w.x - front.x, w.z - front.z), rim = REST - PAIL.bail, under = out(REEL, .1);
  /** The bucket held at q {x, y above the well's ground, z}. */
  const put = (m, q, yaw, tilt, drop, full, slack) => { const x = q.x - w.x, z = q.z - w.z; m.hold(cos * x - sin * z, q.y, sin * x + cos * z, yaw - w.yaw, tilt, drop, full, slack); };
  /** The same, `ahead` of him where he stands at the front, `up` from his feet. */
  const inArms = (yaw, ahead, up) => ({x: front.x + Math.sin(yaw) * ahead, y: up + g(front.x, front.z) - y0, z: front.z + Math.cos(yaw) * ahead});
  const between = (p, q, k, lift) => ({x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k + Math.sin(k * Math.PI) * lift, z: p.z + (q.z - p.z) * k}), hook = {x: under.x, y: rim, z: under.z}, at = new THREE.Vector3();
  /** Drops from the bucket, dy below its rim. */
  function drip(m, dy) { m.bucket.updateWorldMatrix(true, false); at.set(0, dy, 0).applyMatrix4(m.bucket.matrixWorld); c.spray.burst(at.x, at.y, at.z, 1, {up: 0, out: .05, wide: .1, floor: y0 + .05, drop: .035}); }
  return {
    kind: 'bucket', reach: .5, size: 1, at: [w.x, w.z], clear: [(front.x + bed.x) / 2, (front.z + bed.z) / 2, .62], places: [place],
    build(group) {
      const C = new THREE.Color(), s = mesh([[boulder(), (x, y, z, n) => C.set('#a39d92').multiplyScalar(.62 + .55 * fbm(x * 5 + 3, z * 5 + y * 6)).lerp(new THREE.Color('#6d8a3c'), Math.max(0, Math.min(.85, (fbm(x * 3.4 + 9, z * 3.4) - .53) * 7)) * (n > .4 ? 1 : .4))]], 'stone by the well', true); s.position.set(step.x, g(step.x, step.z), step.z); group.add(s);
      [[0, 0, 26, 5], [.42, -.1, 14, 8], [-.36, .16, 12, 11]].forEach(([x, z, n, seed]) => { const f = flowers(n, seed); f.position.set(bed.x + x, g(bed.x + x, bed.z + z) - .01, bed.z + z); group.add(f); beds.push(f); });
    },
    start(p, x, z) { run = {x, z, y: g(x, z), said: {}}; swing = 0; },
    update(t, dt, reduced) {
      const m = works(), {said} = run, once = (k, f) => { if (!said[k]) { said[k] = true; f(); } }; if (!m || t > (reduced ? 4.5 : T.end)) return null; run.m = m; swing = 0;
      const near = {x: front.x, z: front.z, up: .12}, base = {pos: front, look: near, tight: .75}, sways = .05 * Math.sin(t * 5);
      if (reduced) { put(m, inArms(CHILD, .42, .8), CHILD, -.5, 1.2, .8, .3); once('lap', () => c.cue('lap')); return {state: trick('sip', 1), yaw: CHILD, ...base}; }
      if (t < T.step) { // the crank: a push, then it whirls until the bucket hits the water; and back up, heavier now, turn by turn
        const fall = part(t, T.push, T.splash), wound = .35 * ease(part(t, T.wind, T.up)) + .65 * part(t, T.wind, T.up), deep = t < T.wind ? fall * fall * (1.6 - .6 * fall) : 1 - wound, turns = TURNS * deep;
        m.crank.rotation.x = turns * TAU; m.hang(REST - DEEP * deep, sways * part(t, T.up - 1.4, T.up - .3), t > T.splash ? .9 : 0);
        if (fall > 0) once('run', () => c.cue('unwind')); if (fall >= 1) once('splash', () => c.cue('wellsplash')); for (let k = 0; k < TURNS; k++) if (wound > (k + .1) / TURNS) once('turn' + k, () => c.cue('windlass'));
        if (t > T.wind && deep < .12) { once('up', () => c.cue('drip')); if (Math.random() < dt * 14) drip(m, -PAIL.tall); }
        const k = ease(part(t, .1, T.hop)), on = {x: run.x + (step.x - run.x) * k, y: run.y + (high - run.y) * k + Math.sin(k * Math.PI) * .2, z: run.z + (step.z - run.z) * k}; if (k >= 1) once('landed', () => c.cue('pawstone', .8));
        return {state: t < T.hop ? trick('hopin', .24 + .5 * part(t, 0, T.hop)) : t < T.wind ? trick('letdown', part(t, T.hop, T.wind)) : trick('wind', (turns + .5) % 1), yaw: t < .25 ? Math.atan2(step.x - run.x, step.z - run.z) : ALONG, at: on, flat: true, look: {x: w.x + (step.x - w.x) * .5, z: w.z + (step.z - w.z) * .5, up: .3}, tight: .5};
      }
      if (t < T.there) { // down from the stone and round to the front
        const u = part(t, T.step, T.there), k = ease(u), x = step.x + (front.x - step.x) * k, z = step.z + (front.z - step.z) * k, way = Math.atan2(front.x - step.x, front.z - step.z); m.hang(REST, sways, .9); if (Math.random() < dt * 5) drip(m, -PAIL.tall);
        return {state: trick('stroll', u), yaw: way + turnTo(way, toWell) * ease(part(u, .65, 1)), at: {x, y: high + (g(x, z) - high) * ease(part(k, .1, .45)), z}, flat: true, pos: {x, z}, look: near, tight: .6};
      }
      if (t < T.turned) { // from its rope into his arms, and round to the child
        const u = part(t, T.there, T.have), k = ease(part(u, .42, 1)), yaw = toWell + turnTo(toWell, CHILD) * ease(part(t, T.have, T.turned)); if (u > .3) once('grip', () => c.cue('creak', .6));
        if (u < .42) m.hang(REST, sways * (1 - u), .9); else put(m, between(hook, inArms(yaw, AHEAD, HELD), k, .16), yaw, .12 * Math.sin(k * Math.PI), 1.2 * k, .85, .28 * k);
        return {state: t < T.have ? trick('haul', u) : trick('sip', 0), yaw, ...base};
      }
      if (t < T.sigh) { // he drinks, and shakes the drops off
        const up = ease(part(t, T.turned, T.drink)) * (1 - ease(part(t, T.full, T.full + .35))), gone = part(t, T.drink, T.full); put(m, inArms(CHILD, AHEAD - .04 * up, HELD + .1 * up), CHILD, -(.35 + .55 * gone) * up, 1.2, .85 - .5 * gone, .3);
        if (up > .8) { once('lap', () => c.cue('lap')); if (Math.random() < dt * 5) drip(m, 0); }
        if (t > T.full + .75) once('shake', () => { const q = inArms(CHILD, .42, 0); c.spray.burst(q.x, q.y + y0 + .92, q.z, 14, {up: 1.2, out: 1.3, wide: .16, floor: q.y + y0, drop: .035}); });
        return {state: t < T.full + .35 ? trick('sip', up) : trick('refreshed', part(t, T.full + .35, T.sigh)), yaw: CHILD, ...base};
      }
      if (t < T.back) { // what is left goes to the flowers
        const turn = ease(part(t, T.sigh, T.tip)) * (1 - ease(part(t, T.poured + .1, T.back))), tip = ease(part(t, T.tip, T.tip + .6)) * (1 - ease(part(t, T.poured - .1, T.back - .1))), left = 1 - part(t, T.tip + .4, T.poured), yaw = CHILD + turnTo(CHILD, toBed) * turn;
        put(m, inArms(yaw, AHEAD + .1 * tip, HELD - .06 * tip), yaw, 1.75 * tip, 1.2 - .4 * tip, .35 * left * (1 - .6 * tip), .3);
        if (tip > .72 && left > 0) { once('pour', () => c.cue('pour')); wet = Math.min(1, wet + dt * 4); const q = inArms(yaw, AHEAD + .29, HELD - .16); for (run.pours = (run.pours || 0) + dt * 70; run.pours > 1; run.pours--) c.spray.burst(q.x, q.y + y0, q.z, 1, {up: .15, out: .55, wide: .07, floor: g(q.x, q.z), drop: .06}); }
        return {state: trick('water', tip), yaw, ...base, look: {x: front.x + (bed.x - front.x) * .35 * turn, z: front.z + (bed.z - front.z) * .35 * turn, up: .1}};
      }
      // and back over the rim: he lets go, and it swings out over the shaft
      const k = ease(part(t, T.back + .3, T.hung)), yaw = CHILD + turnTo(CHILD, toWell) * ease(part(t, T.back, T.back + .5));
      if (t < T.hung) put(m, between(inArms(yaw, AHEAD, HELD), hook, k, .14), yaw, 0, 1.2 * (1 - k), 0, .28 * (1 - k)); else { once('let go', () => { run.free = true; sway = 0; c.cue('creak', .5); }); swing = 1; this.swings(dt, m); }
      return {state: trick('haul', .8 - .4 * Math.sin(k * Math.PI)), yaw, ...base, tight: .75 * (1 - part(t, T.hung, T.end))};
    },
    /** The empty bucket sways itself still on its rope. */
    swings(dt, m) { sway += dt; swing = Math.max(0, swing - dt * .22); m.hang(REST, .3 * swing * swing * Math.sin(sway * 4.2), 0); },
    stop() { if (run?.m && !run.free) { c.cue('hush'); run.m.crank.rotation.x = 0; swing = .7; sway = 0; } run = null; },
    idle(dt, time, pos, {reduced}) {
      if (!run && swing) { const m = works(); if (m) this.swings(reduced ? 9 : dt, m); }
      wet = Math.max(0, wet - dt * .35); beds.forEach((f, k) => { f.rotation.x = reduced ? 0 : .03 * Math.sin(time * 1.3 + k) + .13 * wet * Math.sin(time * 9 + k * 2); f.rotation.z = reduced ? 0 : .03 * Math.sin(time * 1.1 + k * 2) + .1 * wet * Math.sin(time * 7.3 + k); });
    },
    renew() {},
  };
}
