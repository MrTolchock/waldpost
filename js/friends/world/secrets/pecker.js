/* A great spotted woodpecker on an old beech. One hears it drum before one sees it, and when somebody comes near it slips
   round to the back of the trunk, as they do. Fuchs knocks on the wood with his paw and puts his ear to it. It peeks round
   the trunk, comes out, and answers. Then it climbs on, tail against the bark. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, mesh, part, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const TREE = [-14.35, -21.19], R0 = .72, SIDE = -.45, T = {knock: .55, ear: 1.75, peek: 2.6, out: 3.5, drum: [4.5, 6.3], end: 8.4}, BEAT = .055;
const black = '#1b1d22', white = '#f1ece0', red = '#c22a22', cream = '#d9c7a6';

/** Sitting on a trunk: its belly to -z, its head up. */
function bird() {
  const g = new THREE.Group(), ball = (r, x, y, z, sx, sy, sz, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * .7)).scale(sx, sy, sz).translate(x, y, z), body = new THREE.Group(), head = new THREE.Group(), wings = [];
  const back = (x, y, z) => { if (z < -.008) return y < -.075 ? red : cream; const a = Math.abs(x); if (a > .028 && a < .06 && y > -.03 && y < .075) return white; return black; };
  body.add(mesh([[ball(1, 0, 0, 0, .066, .125, .06, 30), back]], 'woodpecker'));
  // the closed wings, black with rows of white spots, and the stiff tail that holds it to the bark
  for (const s of [-1, 1]) { const w = new THREE.Group(), q = ball(1, 0, -.07, 0, .032, .115, .018, 22); w.add(mesh([[q, (x, y) => Math.abs(Math.sin((y + .02) * 95)) > .8 && Math.abs(x) > .006 ? white : black]], 'woodpecker wing')); w.position.set(s * .052, .035, .022); w.rotation.set(-.1, s * .5, s * .02); body.add(w); wings.push(w); }
  const tail = new THREE.BufferGeometry(); { const p = [], k = [-.026, -.016, -.006, .006, .016, .026]; for (let i = 0; i < 5; i++) { const x0 = k[i], x1 = k[i + 1], l = .115 - Math.abs(i - 2) * .018; p.push(x0 * .8, 0, 0, x1 * .8, 0, 0, (x0 + x1) * .75, -l, -.034, x1 * .8, 0, .004, x0 * .8, 0, .004, (x0 + x1) * .75, -l, -.03); } tail.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); tail.computeVertexNormals(); tail.translate(0, -.1, -.006); }
  body.add(mesh([[tail, x => Math.abs(x) > .02 ? white : black], ...[-1, 1].flatMap(s => [-1, 1].map(k => [twig([[s * .024, -.045, -.045], [s * .03, -.05 + k * .012, -.072], [s * (.034 + k * .006), -.05 + k * .026, -.078]], .0055, .003, 4), '#6d6a62']))], 'woodpecker tail'));
  // the head: white cheeks with the black stripe below them, red at the nape, the beak like a chisel
  const cap = (x, y, z) => { const a = Math.abs(x); if (y > .012 && z > .026) return red; if (z < -.024 && y < .012 && a < .024) return cream; if (a > .024 && y > -.012 && y < .018 && z < .03) return white; if (a > .02 && y < -.02 && z > .012) return white; return black; };
  head.add(mesh([[ball(1, 0, 0, 0, .046, .046, .052, 30), cap], [new THREE.ConeGeometry(.0125, .072, 7).rotateX(-Math.PI / 2 - .12).translate(0, .004, -.083), '#3d3f45'], ...[-1, 1].flatMap(s => [[ball(.0082, s * .0405, .013, -.02, 1, 1, 1, 10), '#120d0b'], [ball(.0026, s * .0475, .0165, -.022, 1, 1, 1, 6), '#ffffff']])], 'woodpecker head'));
  head.position.set(0, .135, -.012); body.add(head); g.add(body); return {g, body, head, wings};
}

export function woodpecker(c) {
  const [tx, tz] = TREE, y0 = c.groundY(tx, tz + R0), at = (a, r) => [tx + Math.sin(a) * r, tz + Math.cos(a) * r], [sx, sz] = at(SIDE, R0 + .58), place = {x: at(-.35, R0)[0], z: at(-.35, R0)[1], up: 1.2, stand: {x: sx, z: sz}, touch: [[tx, y0 + .8, tz + R0, .8], [tx + .3, y0 + 2, tz + R0, .7]]};
  let b = null, run = null, chips = [], a = .55, h = 2.0, toA = .55, toH = 2.0, hop = 0, wait = 3, beat = -1, beats = 0, quiet = 0, scared = 0; const v = new THREE.Vector3(), R = rng(4);
  /** The trunk's radius at height h: wide at its foot. */
  const girth = q => .75 - .012 * q + .5 * Math.exp(-q * 2.4);
  const drum = n => { beats = n; beat = 0; c.cue('drum', run ? 1 : .5); };
  return {
    kind: 'pecker', reach: .5, size: .9, at: TREE, places: [place],
    build(group) {
      b = bird(); b.g.scale.setScalar(1.95); group.add(b.g);
      // its work: holes with splintered rims, pale wood in them, and the chips at the foot of the tree
      const holes = []; for (const [ha, hh, s] of [[.12, 1.62, 1], [.5, 1.2, .7], [-.12, 2.25, .8], [.34, 2.62, .6]]) { const r = girth(hh) + .012, rim = new THREE.CircleGeometry(.075 * s, 20), p = rim.attributes.position; for (let i = 1; i < p.count; i++) { const k = 1 + .3 * (fbm(i * 1.7, hh * 9) - .5) * 2; p.setXY(i, p.getX(i) * k, p.getY(i) * k * 1.3); } const deep = new THREE.CircleGeometry(.047 * s, 16).scale(1, 1.25, 1).translate(0, .004, .006); for (const [q, col] of [[rim, (x, y) => new THREE.Color('#c79a62').multiplyScalar(.7 + .6 * fbm(x * 90, y * 40))], [deep, '#1c120b']]) { q.rotateY(ha); const [x, z] = at(ha, r); q.translate(x - tx, hh, z - tz); holes.push([q, col]); } }
      const o = mesh(holes, 'woodpecker holes'); o.position.set(tx, y0, tz); group.add(o);
      const bits = []; for (let k = 0; k < 46; k++) { const ca = (R() - .5) * 1.7 + .2, cr = girth(0) + .05 + R() * R() * .75, [x, z] = at(ca, cr); bits.push([new THREE.PlaneGeometry(.02 + R() * .025, .05 + R() * .05).rotateX(-Math.PI / 2 + (R() - .5) * .5).rotateY(R() * TAU).translate(x - tx, c.groundY(x, z) - y0 + .022, z - tz), new THREE.Color('#d8b37c').multiplyScalar(.75 + R() * .35)]); }
      const f = mesh(bits, 'wood chips'); f.position.set(tx, y0, tz); group.add(f);
      for (let k = 0; k < 10; k++) { const q = mesh([[new THREE.PlaneGeometry(.022, .05), '#e2c08b']], 'flying chip'); q.visible = false; group.add(q); chips.push({o: q, v: new THREE.Vector3(), life: 0}); }
    },
    start() { run = {step: 0, knocks: 0}; toA = 2.35; toH = 1.6; wait = 99; },
    update(t, dt, reduced) {
      if (t > (reduced ? 5 : T.end)) return null; const listen = t > T.ear && t < T.out;
      if (run.knocks < 3 && t > T.knock + run.knocks * .3) { run.knocks++; c.cue('tock', .9); }
      if (run.step < 1 && t > T.peek) { run.step = 1; toA = 1.3; toH = 1.6; } if (run.step < 2 && t > T.out) { run.step = 2; toA = .42; toH = 1.62; } T.drum.forEach((d, i) => { if (run.step === 2 + i && t > d) { run.step++; drum(i ? 19 : 14); } });
      return {state: trick('knockwood', reduced ? .6 : t / T.end), yaw: Math.atan2(tx - sx, tz - sz), look: {x: tx + .1, z: tz + R0, up: t > T.peek ? .75 : .5}, tight: listen ? .72 : .78};
    },
    stop() { run = null; wait = 5; },
    idle(dt, time, pos, {reduced}) {
      const d = Math.hypot(pos.x - tx, pos.z - tz); if (!run) { scared = d < 3.4 ? 3 : Math.max(0, scared - dt); wait -= dt;
        if (scared > 0) { toA = 2.5; wait = Math.max(wait, 1.5); } else if (wait < 0) { wait = 2.5 + R() * 4; const go = R(); if (go < .4 && d < 18 && beat < 0) drum(12 + Math.floor(R() * 5)); else { toA = (R() - .35) * 1.3; toH = 1.7 + R() * 1.2; } } }
      // it climbs in little jerks: a hop, and a stop
      hop += dt; const da = toA - a, dh = toH - h, far = Math.hypot(da * R0, dh), stepUp = far > .02 && beat < 0; let jerk = 0; if (stepUp) { const ph = hop % .22; jerk = ph < .11 ? Math.sin(ph / .11 * Math.PI) : 0; if (ph < .11) { const k = Math.min(1, dt * (scared > 0 || run && toA > 2 ? 2.6 : 1.5) / far); a += da * k; h += dh * k; } }
      const r = girth(h) + .118 + jerk * .02, [x, z] = at(a, r); b.g.position.set(x, y0 + h, z); b.g.rotation.set(0, a, 0); b.body.rotation.set(-.1, 0, stepUp ? Math.max(-.5, Math.min(.5, -da * .5)) : 0); b.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.02 + jerk * .16); });
      let nod = Math.sin(time * 1.3) > .6 ? .12 : 0, turn = Math.sin(time * .9) > .3 ? .5 : -.35; if (run && a > .8 && a < 1.6) turn = -1.0; else if (run && beat < 0 && a < .6) { turn = -.95; nod = -.1; }
      if (beat >= 0) { beat += dt; const n = beat / BEAT, k = reduced ? 0 : Math.max(0, Math.sin(n * TAU)); turn = 0; nod = .1 - .5 * k; b.body.rotation.x -= .05 * k; b.head.position.z = -.012 - .03 * k; if (Math.floor(n) % 3 === 0 && run) { const q = chips.find(e => e.life <= 0); if (q && R() < .5) { b.head.localToWorld(v.set(0, 0, -.11)); q.o.position.copy(v); q.v.set(Math.sin(a) * .7 + (R() - .5) * .9, .5 + R() * .6, Math.cos(a) * .7 + R() * .4); q.life = 1.6; q.o.visible = true; } } if (n > beats) { beat = -1; b.head.position.z = -.012; } }
      quiet += dt; b.head.rotation.x += (-nod - b.head.rotation.x) * (beat >= 0 ? 1 : Math.min(1, dt * 14)); b.head.rotation.y += (turn - b.head.rotation.y) * Math.min(1, dt * 11);
      for (const q of chips) if (q.life > 0) { q.life -= dt; q.v.y -= 5 * dt; q.o.position.addScaledVector(q.v, dt); q.o.rotation.x += dt * 9; q.o.rotation.y += dt * 6; const f = c.groundY(q.o.position.x, q.o.position.z) + .02; if (q.o.position.y < f) { q.o.position.y = f; q.v.set(0, 0, 0); q.o.rotation.set(-Math.PI / 2, 0, 1); } if (q.life <= 0) q.o.visible = false; }
    },
    renew() { a = toA = .55; h = toH = 2; wait = 2; beat = -1; scared = 0; },
  };
}
