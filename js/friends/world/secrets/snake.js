/* The barred grass snake (Natrix helvetica, Barrenringelnatter), harmless and at home in Swiss wetlands. It lies in loose bends
   on a log in the swamp and warms itself. Fuchs stops on the Steg and keeps still. It lifts its head and tastes the air with
   its tongue; they look at each other. Then it flows down from the log and swims off, head above the water, and away
   under the boards on which he stands. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, mesh, painted, part, trick, twig} from './common.js';
import {limb} from './creature.js';
import {fbm, rng} from '../noise.js';

const LONG = 2.05, RINGS = 230, SIDES = 14, STEP = .02, LIFT = .5, T = {up: .5, high: 1.7, turn: 4.4, go: 5.0, end: 12.6};
/** How thick it is, `a` of its length behind the head. */
const thick = a => a < .3 ? .0265 + .0185 * ease(a / .3) : .045 * (1 - ((a - .3) / .7) ** 2.1 * .93);

/** Its head, looking to +z, the neck at the origin. */
function snakeHead() {
  const g = new THREE.Group(), tongue = new THREE.Group(), C = new THREE.Color(), olive = new THREE.Color('#6d7150'), dark = new THREE.Color('#1d1f17'), cream = new THREE.Color('#e9e2bd');
  g.add(limb([{from: [0, 0, -.03], to: [0, .002, .03], r: [.0265, .03]}, {at: [0, .003, .045], r: [.037, .0255, .048]}, {at: [0, -.001, .088], r: [.0245, .019, .036]}], {melt: .03, cell: .0058, colour: (x, y, z, n) => {
    C.copy(olive).multiplyScalar(.8 + .4 * fbm(x * 70 + 4, z * 70)); if (y < -.006) C.copy(cream).multiplyScalar(.95);
    if (z > .04 && y < .002 && y > -.012 && Math.sin(z * 330) > .55) C.lerp(dark, .85);   // the dark seams of the lip
    if (z < -.004) C.lerp(new THREE.Color('#f0cb35'), y > -.016 && Math.abs(x) > .007 ? .95 : 0); return C; }}, 'snake head'));
  const ball = (r, x, y, z) => new THREE.SphereGeometry(r, 14, 10).translate(x, y, z);
  g.add(mesh([-1, 1].flatMap(s => [[ball(.0098, s * .0245, .0105, .071), '#d8b653'], [ball(.0072, s * .0283, .0112, .0725), '#0b0a08'], [ball(.0021, s * .0333, .0145, .0755), '#ffffff'], [ball(.0022, s * .009, .007, .1205), dark]]), 'snake eyes'));
  tongue.position.set(0, -.003, .118); tongue.add(mesh([[twig([[0, 0, 0], [0, .002, .03], [0, 0, .05]], .0022, .0018, 5), '#3a1418'], ...[-1, 1].map(s => [twig([[0, 0, .05], [s * .006, .001, .062], [s * .014, .004, .075]], .0016, .0007, 4), '#3a1418'])], 'forked tongue')); g.add(tongue); return {g, tongue};
}

export function grassSnake(c, AT = [-37.3, 79.3]) {
  const level = c.world.terrain.swamp.level, stand = {x: -34.85, z: 78.6}, place = {x: AT[0], z: AT[1], up: .35, stand}, R = rng(58), pads = [], v = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3();
  let body = null, head = null, run = null, gone = false, seen = -1;
  // the log as it lies there: its middle and its thickness at x
  const bark = new THREE.CatmullRomCurve3([[-1.55, -.16, .2], [-.5, .02, .05], [.5, .05, 0], [1.35, .1, -.18]].map(p => new THREE.Vector3(...p))).getPoints(60), onLog = (x, z) => { let i = 0; while (i < 59 && bark[i + 1].x < x) i++; const a = bark[i], b = bark[i + 1], k = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x))), y = a.y + (b.y - a.y) * k, d = z - a.z - (b.z - a.z) * k, r = .235 - .065 * (i + k) / 60; return Math.abs(d) < r && x < 1.35 ? level + .02 + y + Math.sqrt(r * r - d * d) : -9; };
  // the way that its body follows, from the tail's place on the log down into the water and under the Steg, a point every 2 cm
  const way = (() => {
    const flat = []; for (let k = 0; k <= 60; k++) { const u = k / 60, x = -.98 + 1.5 * u; flat.push([x, .05 - .06 * (x + .5) + .105 * Math.sin(u * TAU * 2.6) * Math.min(1, u * 6)]); }
    const swim = new THREE.CatmullRomCurve3([[.56, .06], [.7, .3], [.62, .58], [.75, .92], [1.25, 1.02], [1.85, .7], [2.4, .15], [2.45, -.7], [2.3, -1.7], [2.1, -3.0], [1.95, -4.2]].map(p => new THREE.Vector3(p[0], 0, p[1]))), n = 160; for (let k = 1; k <= n; k++) { const u = k / n, p = swim.getPointAt(u), t = swim.getTangentAt(u), w = .085 * ease((u - .14) / .1) * Math.sin(u * swim.getLength() * TAU / .62); flat.push([p.x - t.z * w, p.z + t.x * w]); }
    const fine = []; for (let i = 0; i < flat.length - 1; i++) for (let k = 0; k < 6; k++) fine.push([flat[i][0] + (flat[i + 1][0] - flat[i][0]) * k / 6, flat[i][1] + (flat[i + 1][1] - flat[i][1]) * k / 6]);
    const high = fine.map(([x, z]) => Math.max(level - .012, onLog(x, z) + .03)), soft = high.map((_, i) => { let s = 0, w = 0; for (let k = -9; k <= 9; k++) { const y = high[i + k]; if (y != null) { s += y * (10 - Math.abs(k)); w += 10 - Math.abs(k); } } return Math.max(s / w, onLog(...fine[i]) + .026); });
    const out = [], a = new THREE.Vector3(), b = new THREE.Vector3(); let need = 0; for (let i = 0; i < fine.length - 1; i++) { a.set(fine[i][0], soft[i], fine[i][1]); b.set(fine[i + 1][0], soft[i + 1], fine[i + 1][1]); const l = a.distanceTo(b); while (need < l) { const p = a.clone().lerp(b, need / l); p.x += AT[0]; p.z += AT[1]; out.push(p); need += STEP; } need -= l; } return out;
  })();
  const along = (s, o) => { const i = Math.max(0, Math.min(way.length - 1.001, s / STEP)), k = Math.floor(i); return o.copy(way[k]).lerp(way[k + 1], i - k); };
  const spine = Array.from({length: RINGS + 1}, () => new THREE.Vector3()), START = LONG + .02, GOES = way.length * STEP - START - .1;
  /** Lays the body along its way, the head at `s`; `rise` 0…1 lifts the head, `bend` turns it (radians). */
  function lay(s, rise, bend, sway) {
    for (let i = 0; i <= RINGS; i++) along(s - i / RINGS * LONG, spine[i]);
    const F = Math.round(LIFT / LONG * RINGS), l = LONG / RINGS; if (rise > 0 || bend) { // from the bend forward, step by step in the direction in which it now looks
      const steps = []; for (let i = F; i > 0; i--) steps.push([Math.atan2(spine[i - 1].x - spine[i].x, spine[i - 1].z - spine[i].z), Math.asin(Math.max(-1, Math.min(1, (spine[i - 1].y - spine[i].y) / l)))]);
      steps.forEach(([yaw, pitch], k) => { const u = (k + 1) / F, i = F - k, y = yaw + bend * ease(u * 1.15) + sway * Math.sin(u * 3), q = pitch + rise * (u < .72 ? .95 * Math.sin(u / .72 * Math.PI) ** .8 : -.12 * ease((u - .72) / .28)); spine[i - 1].set(spine[i].x + Math.sin(y) * Math.cos(q) * l, spine[i].y + Math.sin(q) * l, spine[i].z + Math.cos(y) * Math.cos(q) * l); }); }
    const p = body.geometry.attributes.position, n = body.geometry.attributes.normal;
    for (let i = 0; i <= RINGS; i++) { v.copy(spine[Math.max(0, i - 1)]).sub(spine[Math.min(RINGS, i + 1)]).normalize(); side.set(v.z, 0, -v.x).normalize(); up.crossVectors(v, side); const r = thick(i / RINGS), o = spine[i];
      for (let j = 0; j <= SIDES; j++) { const a = j / SIDES * TAU, sx = Math.sin(a), cy = Math.cos(a), k = i * (SIDES + 1) + j, h = cy < 0 ? cy * .72 : cy * .94; p.setXYZ(k, o.x + side.x * sx * r + up.x * h * r, o.y + side.y * sx * r + up.y * h * r, o.z + side.z * sx * r + up.z * h * r); n.setXYZ(k, side.x * sx + up.x * cy, side.y * sx + up.y * cy, side.z * sx + up.z * cy); } }
    p.needsUpdate = n.needsUpdate = true; v.copy(spine[0]).sub(spine[4]).normalize(); head.g.position.copy(spine[0]); head.g.rotation.set(-Math.asin(v.y) * .6, Math.atan2(v.x, v.z), 0, 'YXZ');
  }
  return {
    kind: 'snake', reach: .6, size: .8, at: AT, places: [place],
    build(group) {
      // the log: grey, split by the sun, moss on its shoulders, one end under water
      const wood = (x, y, z, up) => new THREE.Color('#7d6c56').multiplyScalar(.42 + .85 * fbm(x * 3 + 2, y * 34 + z * 34)).lerp(new THREE.Color('#6d8a34').multiplyScalar(.6 + .7 * fbm(x * 20, z * 20)), Math.max(0, Math.min(.9, (up - .1) * 1.3 + (fbm(x * 4 + 5, z * 6) - .62) * 5))), trunk = twig([[-1.55, -.16, .2], [-.5, .02, .05], [.5, .05, 0], [1.35, .1, -.18]], .235, .17, 22), tp = trunk.attributes.position;
      for (let i = 0; i < tp.count; i++) { const k = 1 + (fbm(tp.getX(i) * 5, tp.getY(i) * 14 + tp.getZ(i) * 14) - .5) * .16; tp.setY(i, tp.getY(i) * k); tp.setZ(i, tp.getZ(i) * k); } trunk.computeVertexNormals();
      const log = mesh([[trunk, wood], [new THREE.SphereGeometry(.17, 16, 10).scale(.25, 1, 1).translate(1.36, .1, -.18), (x, y, z) => new THREE.Color('#b89a6c').multiplyScalar(.65 + .4 * Math.abs(Math.sin(Math.hypot(y - .1, z + .18) * 120)))], [twig([[.75, .16, -.05], [.92, .42, -.16], [1.22, .6, -.2]], .05, .018, 9), wood], [twig([[-1.0, .1, .1], [-1.12, .3, .02], [-1.3, .4, .05]], .035, .012, 7), wood]], 'log in the swamp', true); log.position.set(AT[0], level + .02, AT[1]); group.add(log);
      // water-lily leaves round about it
      for (let k = 0; k < 9; k++) { const a = R() * 6.283, d = 1.1 + R() * 1.7, x = AT[0] + Math.cos(a) * d, z = AT[1] + Math.sin(a) * d * .8 + .5, r = .16 + R() * .13; if (!(c.world.terrain.stillDepth(x, z) > .12) || c.world.terrain.onCrossing(x, z) || way.some(o => Math.hypot(x - o.x, z - o.z) < r + .16)) continue; const o = new THREE.CircleGeometry(r, 26, .28, Math.PI * 2 - .56).rotateX(-Math.PI / 2), q = o.attributes.position; for (let i = 0; i < q.count; i++) { const l = Math.hypot(q.getX(i), q.getZ(i)) / r; q.setY(i, .012 * l * l + .006 * Math.sin(i * 1.7) * l); } o.computeVertexNormals(); const m = mesh([[o, (px, py, pz) => { const an = Math.atan2(pz, px); return new THREE.Color('#5f7f34').lerp(new THREE.Color('#86984a'), Math.max(0, Math.cos(an * 9) - .8) * 3).multiplyScalar(.75 + .45 * fbm(px * 12 + k, pz * 12)); }]], 'lily leaf'); m.position.set(x, level + .012, z); m.rotation.y = R() * 6.283; pads.push({m, k: R() * 6}); group.add(m); }
      // its skin: olive grey, dark bars down the flanks, behind the head the two yellow half-moons with their black edge
      const g = new THREE.BufferGeometry(), N = (RINGS + 1) * (SIDES + 1), col = new Float32Array(N * 3), idx = [], C = new THREE.Color(), dark = new THREE.Color('#1f211a');
      for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SIDES; j++) { const m = i / RINGS * LONG, a = Math.abs(j / SIDES * 2 - (j / SIDES > .5 ? 2 : 0)), left = j < SIDES / 2 ? 0 : 1, q = fbm(i * .35, j * .8 + 3), b = ((m + left * .031) / .062) % 1;
        C.set('#70745a').lerp(new THREE.Color('#8d8f6c'), q * .8).multiplyScalar(.72 + .4 * (1 - a)); if (a > .66) C.lerp(new THREE.Color('#d9d5b4'), ease((a - .66) / .1)); if (a > .8 && b < .5) C.lerp(dark, .7);
        if (a > .3 && a < .68 && b < .4) C.lerp(dark, .85); if (a < .16 && b > .5 && b < .72) C.lerp(dark, .45);
        if (m < .05 && a > .1 && a < .72) C.set('#f0cb35'); else if (m < .098 && a < .7) C.copy(dark); C.multiplyScalar(.94 + .12 * ((i + j) % 2)); C.toArray(col, (i * (SIDES + 1) + j) * 3); if (i < RINGS && j < SIDES) { const k = i * (SIDES + 1) + j, e = k + SIDES + 1; idx.push(k, k + 1, e, k + 1, e + 1, e); } }
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
      body = new THREE.Mesh(g, painted()); body.name = 'grass snake'; body.frustumCulled = false; body.receiveShadow = true; head = snakeHead(); group.add(body, head.g); lay(START, .12, 0, 0);
    },
    start() { run = {t: 0, ring: 0, wet: false}; gone = false; seen = -1; },
    update(t, dt, reduced) {
      if (t > (reduced ? T.go : T.end)) return null; run.t = t; const h = head.g.position, away = t > T.go, k = ease(part(t, T.go, T.go + 1.6));
      return {state: trick(away ? 'gaze' : 'freeze', away ? .05 + .85 * part(t, T.go, T.end) : Math.min(.9, t / T.go)), yaw: Math.atan2(h.x - stand.x, h.z - stand.z + .01), look: {x: stand.x + (place.x - stand.x) * (1.35 - .55 * k), z: place.z + 1.5, up: -1.1}, tight: 1.8};
    },
    stop() { if (run && run.t > T.go) gone = true; run = null; },
    idle(dt, time, pos, {reduced}) {
      const t = run ? run.t : -1, far = Math.hypot(pos.x - AT[0], pos.z - AT[1]), still = reduced ? 0 : 1; if (gone && !run && far > 17) gone = false;
      for (const o of pads) o.m.position.y = level + .012 + .004 * Math.sin(time * 1.1 + o.k) * still;
      body.visible = head.g.visible = !gone; if (gone || (!run && time - seen < .05 && time >= seen)) return; seen = time;
      const look = ease(part(t, T.up, T.high)) * (1 - ease(part(t, T.turn, T.go))), u = part(t, T.go, T.end - .2), s = START + GOES * (run && !reduced ? u * u * (3 - 2 * u) * .35 + u * .65 : 0), swims = ease(part(s, START + .5, START + .9)), h0 = way[Math.min(way.length - 1, Math.round((START - LIFT) / STEP))], h1 = way[Math.round(START / STEP)], toFox = Math.atan2(stand.x - h0.x, stand.z - h0.z), is = Math.atan2(h1.x - h0.x, h1.z - h0.z), bend = Math.atan2(Math.sin(toFox - is), Math.cos(toFox - is));
      lay(s, .12 * (1 - swims) + .8 * look + .3 * swims, bend * look * .9, (.05 * Math.sin(time * .9) + .1 * look * Math.sin(time * 1.7)) * still * (1 - swims));
      // the tongue: now and then in the sun, quickly again and again when it wants to know who is there
      const beat = time % (look > .3 ? 1.15 : 4.2), out = beat < .5 && !swims ? Math.sin(beat / .5 * Math.PI) : 0; head.tongue.scale.set(1, 1, Math.max(.001, out)); head.tongue.rotation.x = Math.sin(time * 34) * .3 * out * still;
      if (run && s > START + .45 && !run.wet) { run.wet = true; c.cue('plop', .3); } if (run && still && swims > .3 && u < .75 && time - run.ring > .42) { run.ring = time; c.spray.ring(spine[6].x, level + .02, spine[6].z, .42, 1.5); }
    },
    renew() { gone = false; seen = -1; },
  };
}
