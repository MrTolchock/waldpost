/* The hazel dormouse in the hazel bush at the foot of the hill in the south-east. It sleeps through the day in a round nest it has woven from
   grass and leaves. Fuchs keeps quite still, a paw to his mouth: then it looks out, sniffs, climbs up a branch to the
   nuts, eats one, and goes home again. If he walks off meanwhile, it whisks back into its nest. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, lumpy, mesh, painted, part, shape, trick, twig} from './common.js';
import {limb, pelt} from './creature.js';
import {fbm, rng} from '../noise.js';
import {reach} from '../textures.js';

const AT = [58, 87.4], BIG = 2.6, LEAVES = 520;
/** Seconds: the nest stirs, its nose is out, its head, it sets off, sits at the nuts, has eaten, is home; the end. */
const T = {stir: 1.7, nose: 2.5, head: 3.5, off: 5.6, there: 9.2, eaten: 13.6, home: 16.4, end: 17.6};

/** The dormouse, its face to +z: golden fur, a cream throat, large black eyes, round ears, a tail furry all along. */
export function hazelDormouse() {
  const coat = pelt({fine: 620, sheen: '#ffe2a8', shine: .42, deep: .62}), g = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), legs = [], ears = [], tail = [], C = new THREE.Color(), gold = new THREE.Color('#cf8434'), deep = new THREE.Color('#a9601f'), cream = new THREE.Color('#f6e3bd'), rose = new THREE.Color('#e9aea0');
  const fur = (x, y, z, n) => C.copy(gold).lerp(deep, Math.max(0, Math.min(.7, n.y * .5 + (fbm(x * 90 + 3, z * 90 + y * 70) - .45) * .8))).lerp(cream, ease((-n.y - .15) / .5) * .9), ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 16) => new THREE.SphereGeometry(r, n, Math.round(n * .7)).scale(sx, sy, sz).translate(x, y, z);
  body.add(limb([{at: [0, .035, -.022], r: [.035, .034, .044]}, {at: [0, .032, .02], r: [.028, .028, .034]}], {melt: .03, cell: .0098, colour: fur, hair: () => .0085, comb: [0, -.35, -1]}, 'dormouse', coat)); g.add(body);
  neck.position.set(0, .043, .046); body.add(neck);
  neck.add(limb([{at: [0, .008, .01], r: [.0255, .0245, .027]}, {from: [0, .004, .024], to: [0, -.002, .043], r: [.016, .0085]}, ...[-1, 1].map(s => ({at: [s * .012, -.006, .022], r: [.013, .011, .015]}))], {melt: .014, cell: .0066, colour: (x, y, z, n) => { fur(x, y, z, n); if (y < -.001 && z > .0) C.lerp(cream, .85 * ease((-y + .003) / .008)); const eye = Math.hypot(Math.abs(x) - .019, y - .0115, z - .024); return eye < .0125 ? C.lerp(deep, .55) : C; },
    hair: (x, y, z) => { const eye = Math.hypot(Math.abs(x) - .019, y - .0115, z - .024); return (z > .038 ? .001 : z > .026 ? .0028 : .0068) * Math.min(1, Math.max(0, (eye - .0095) / .007)); }, comb: (x, y, z) => [x * 14, y * 10 - .1, -1]}, 'dormouse head', coat));
  neck.add(mesh([...[-1, 1].flatMap(s => [[ball(.0092, s * .0178, .0118, .0235, .85, 1, 1, 20), '#0d0806'], [ball(.0026, s * .0228, .0152, .029, 1, 1, 1, 8), '#ffffff'], [ball(.0011, s * .0236, .0085, .0275, 1, 1, 1, 6), '#cfd8e6'], ...[0, 1, 2, 3, 4].map(k => [twig([[s * .006, -.001 - k * .0012, .042], [s * (.024 + k * .002), .002 + (k - 2) * .005, .043 - k * .003], [s * (.043 + k * .002), (k - 2) * .0095, .036 - k * .006]], .00045, .0002, 3), '#4b3626'])]), [ball(.0036, 0, .0012, .0512, 1.15, .8, .7, 10), '#d98f86'], ...[-1, 1].map(s => [ball(.001, s * .0016, .001, .0537, 1, 1, .6, 6), '#6b3b34'])], 'dormouse face'));
  for (const s of [-1, 1]) { const e = new THREE.Group(), q = new THREE.SphereGeometry(1, 18, 14).scale(.0135, .0145, .005).translate(0, .011, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * -.5 - .0005); q.computeVertexNormals(); e.add(mesh([[q, (x, y, z) => Math.hypot(x / .0135, (y - .011) / .0145) < .72 ? new THREE.Color('#e8b48f') : new THREE.Color('#c57f3a')]], 'dormouse ear')); e.position.set(s * .0155, .024, -.001); e.rotation.set(-.15, s * .5, s * -.5); neck.add(e); ears.push(e); }
  // pink hands with which it can hold a twig, and a nut
  for (const [x, z, fore] of [[-1, .032, true], [1, .032, true], [-1, -.038, false], [1, -.038, false]]) { const l = new THREE.Group(), out = fore ? .021 : .026; l.add(limb([{from: [0, .006, 0], to: [x * .003, -.02, .004], r: fore ? [.0105, .0062] : [.0165, .0078]}, {at: [x * .003, -.0245, .009], r: [.0056, .0038, .0092]}], {melt: .008, cell: .0064, colour: (a, b, c, n) => b < -.017 ? C.copy(rose) : fur(a, b, c, n), hair: (a, b) => b < -.015 ? 0 : .0055, comb: [0, -1, -.3]}, 'dormouse leg', coat)); l.position.set(x * out, fore ? .024 : .026, z); body.add(l); legs.push(l); }
  let at = body; for (let k = 0; k < 5; k++) { const t = new THREE.Group(); t.position.set(0, k ? 0 : .035, k ? -.0235 : -.06); at.add(t); t.add(limb([{from: [0, 0, 0], to: [0, 0, -.0235], r: [.0082 - k * .0003, .008 - k * .0004]}], {cell: .008, colour: (x, y, z, n) => fur(x, y, z, n).lerp(gold, .5), hair: () => .0105, comb: [0, .1, -1]}, 'dormouse tail', coat)); tail.push(t); at = t; }
  return {g, body, neck, legs, ears, tail, coat};
}

export function dormouseBush(c) {
  const g = c.groundY, y0 = g(...AT), R = rng(77), r = (a, b) => a + (b - a) * R(), NEST = new THREE.Vector3(AT[0] + .3, y0 + 1.14, AT[1] + .5), HOLE = new THREE.Vector3(-.28, .12, .95).normalize(), ROUND = .235, stand = {x: AT[0] - .95, z: AT[1] + 1.35}, place = {x: NEST.x, z: NEST.z, up: 1.1, stand, touch: [[NEST.x, NEST.y, NEST.z, .7], [AT[0], y0 + .7, AT[1], 1], [AT[0], y0 + 1.7, AT[1], 1.1]]};
  // its way: out of the hole, onto the branch that carries the nest, and up along it to the nuts
  const branch = [[.02, -.3, .1], [.02, .03, .27], [.2, .17, .245], [.42, .345, .22], [.62, .5, .235], [.8, .585, .27], [.98, .62, .3]].map(([x, y, z]) => [NEST.x + x, NEST.y + y, NEST.z + z]);
  const way = new THREE.CatmullRomCurve3([...[[-.02, -.02, .02], [-.07, .02, .19]].map(([x, y, z]) => new THREE.Vector3(x, y, z).add(NEST)), ...new THREE.CatmullRomCurve3(branch.map(b => new THREE.Vector3(...b))).getPoints(30).filter((b, i) => i > 6 && i < 26).map(b => b.setY(b.y + .017))]), WAY = way.getLength();
  let mouse = null, nest = null, leaves = null, nut = null, run = null, along = 0, gait = 0, shiver = 0; const p = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3(), X = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
  const UP = new THREE.Vector3(0, 1, 0);
  return {
    kind: 'dormouse', reach: .5, size: .9, at: AT, clear: [AT[0] + .1, AT[1] + .5, 1.5], places: [place],
    build(group) {
      const bark = (x, y, z) => new THREE.Color('#8b6a4c').lerp(new THREE.Color('#b19069'), fbm(x * 9 + y * 3, z * 9 + y * 14)), parts = [], tips = [];
      // many slender stems from one stool, leaning outwards, each with a few side twigs
      for (let k = 0; k < 13; k++) { const a = k / 13 * TAU + r(-.15, .15), lean = r(.5, 1.15), h = r(1.9, 2.75), q = [AT[0] + Math.cos(a) * .16, AT[1] + Math.sin(a) * .14], pts = [[q[0], y0 - .1, q[1]], [q[0] + Math.cos(a) * lean * .25, y0 + h * .4, q[1] + Math.sin(a) * lean * .2], [q[0] + Math.cos(a) * lean * .65, y0 + h * .78, q[1] + Math.sin(a) * lean * .5], [q[0] + Math.cos(a) * lean * 1.1, y0 + h, q[1] + Math.sin(a) * lean * .85]]; if (Math.sin(a) > .35 && Math.cos(a) > -.75) for (const v of pts.slice(1)) v[2] -= .5; parts.push([twig(pts, r(.024, .036), .008, 7), bark]);
        const curve = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v))); for (let j = 0; j < 5; j++) { const u = .42 + j * .13, o = curve.getPointAt(Math.min(.98, u)), b = a + (j % 2 ? 1 : -1) * r(.5, 1.3), l = r(.25, .5), e = [o.x + Math.cos(b) * l, o.y + r(.08, .25), o.z + Math.sin(b) * l * .8]; parts.push([twig([[o.x, o.y, o.z], [(o.x + e[0]) / 2, (o.y + e[1]) / 2 + .04, (o.z + e[2]) / 2], e], .009, .004, 5), bark]); tips.push([o, new THREE.Vector3(...e)]); } }
      parts.push([twig(branch, .024, .009, 8), bark], [twig([[AT[0] + .1, y0 - .05, AT[1] + .12], [AT[0] + .2, y0 + .5, AT[1] + .42], branch[0]], .034, .024, 8), bark], [twig([[AT[0] + .05, y0 - .05, AT[1] + .1], [AT[0] + .02, y0 + .6, AT[1] + .5], [NEST.x - .25, NEST.y + .1, NEST.z - .08], [NEST.x - .42, NEST.y + .6, NEST.z - .1]], .03, .01, 7), bark]);
      // hazelnuts in their frilled husks: a bunch at the end of its way, others here and there
      const nuts = (x, y, z, k = 1) => { for (const [a, b] of k > 1 ? [[0, 0], [2.1, .8], [4.2, .8]] : [[0, 0], [2.6, .8]]) { const u = [x + Math.cos(a) * b * .042, y - .035 - b * .006, z + Math.sin(a) * b * .042]; parts.push([new THREE.SphereGeometry(.026, 12, 9).scale(1, 1.1, 1).translate(...u), (px, py) => new THREE.Color('#c58a4c').lerp(new THREE.Color('#e6c08a'), ease((py - u[1]) / .02))]); for (let j = 0; j < 7; j++) { const f = j / 7 * TAU; parts.push([new THREE.ConeGeometry(.011, .05, 4).rotateX(.35).rotateY(-f + Math.PI / 2).translate(u[0] + Math.cos(f) * .023, u[1] + .006, u[2] + Math.sin(f) * .023), j % 2 ? '#8fb04a' : '#a5c15a']); } } };
      nuts(NEST.x + .9, NEST.y + .6, NEST.z + .32, 2); for (const k of [3, 17, 29, 41, 52]) { const e = tips[k % tips.length][1]; nuts(e.x, e.y, e.z); }
      group.add(mesh(parts, 'hazel', true));
      // leaves: broad and round with a tip and a toothed edge; none in front of the nest, so that one sees it
      const N = 6, pos = [0, 0, 0], col = [.62, .62, .62], idx = []; for (let k = 0; k <= N * 2; k++) { const u = k <= N ? k / N : (N * 2 - k) / N, s = k <= N ? 1 : -1, w = Math.sin(Math.PI * Math.min(1, u ** .82)) * .43 * (1 + (k % 2 ? .1 : 0)) * (u > .85 ? .75 : 1), x = s * w; pos.push(x, Math.abs(x) * .22 - .12 * u * u, u); const v = .86 + .14 * (k % 2); col.push(v, v, v); if (k) idx.push(0, s > 0 ? k : k, k + 1); }
      for (let k = 0; k <= N; k++) { pos.push(0, -.12 * (k / N) ** 2, k / N); col.push(.7, .74, .62); } idx.length = 0; const rib = N * 2 + 2; for (let k = 0; k < N; k++) { idx.push(rib + k, rib + k + 1, 1 + k, 1 + k, rib + k + 1, 2 + k); const a = N * 2 + 1 - k, b = N * 2 - k; idx.push(rib + k, a, rib + k + 1, a, b, rib + k + 1); }
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); lg.setIndex(idx); lg.computeVertexNormals();
      // both faces carry the light of the upper one: sun shines through a leaf
      const thin = lg.clone(); thin.setIndex([...idx, ...idx.map((_, i) => idx[i - i % 3 + [0, 2, 1][i % 3]])]);
      leaves = new THREE.InstancedMesh(thin, reach(new THREE.MeshLambertMaterial({name: 'hazel leaf', vertexColors: true})), LEAVES); leaves.name = 'hazel leaves'; leaves.castShadow = true; const tones = ['#5f9a3a', '#74ad45', '#4c8733', '#88b850', '#9dbf57'].map(h => new THREE.Color(h));
      for (let k = 0; k < LEAVES; k++) { const [a, b] = tips[k % tips.length]; let u = r(.15, 1.12); p.copy(a).lerp(b, u); p.x += r(-.08, .08); p.y += r(-.05, .07); p.z += r(-.08, .08); const hides = p.z > NEST.z - .15 && p.x > NEST.x - .45 && p.x < NEST.x + 1.15 && p.y > NEST.y - .4 && p.y < NEST.y + .95; if (hides) p.set(AT[0] + r(-1, .9), y0 + r(1.5, 2.5), AT[1] - r(.1, .8)); M.makeRotationFromEuler(new THREE.Euler(r(-.1, .75), r(0, TAU), r(-.35, .35), 'YXZ')).scale(X.setScalar(r(.16, .27))).setPosition(p); leaves.setMatrixAt(k, M); leaves.setColorAt(k, tones[k % 5]); }
      leaves.computeBoundingSphere(); group.add(leaves);
      // the nest: a ball of dry grass wound round and round, green leaves worked in, a dark way in on the side of the child
      const ballOf = new THREE.SphereGeometry(ROUND * .93, 30, 22), hay = ['#c9a45c', '#b48a45', '#dcbd78', '#a27a3c', '#c4b069'], wound = [[lumpy(ballOf, .05, 9, 4), (x, y, z) => { const q = (x * HOLE.x + y * HOLE.y + z * HOLE.z) / Math.hypot(x, y, z); return q > .9 ? new THREE.Color('#241509') : new THREE.Color('#8d6a35').multiplyScalar(.7 + .6 * fbm(x * 40, y * 40 + z * 30)); }]];
      for (let k = 0; k < 140; k++) { d.set(r(-1, 1), r(-1, 1), r(-1, 1)).normalize(); n.set(r(-1, 1), r(-1, 1), r(-1, 1)).cross(d).normalize(); X.crossVectors(d, n); const a0 = r(0, TAU), long = r(.9, 2), rad = ROUND * r(.94, 1.05), pts = []; for (let j = 0; j <= 4; j++) { const a = a0 + long * j / 4; pts.push(new THREE.Vector3().addScaledVector(d, Math.cos(a)).addScaledVector(X, Math.sin(a)).multiplyScalar(rad * (j === 0 || j === 4 ? 1.03 : 1))); } if (pts.some(v => v.dot(HOLE) > rad * .84)) continue; wound.push([twig(pts.map(v => v.toArray()), .0042, .0028, 3), hay[k % 5]]); }
      X.crossVectors(UP, HOLE).normalize(); n.crossVectors(HOLE, X); for (let k = 0; k < 26; k++) { const a = k / 26 * TAU + r(-.1, .1), b = a + r(.8, 1.4), at = (q, l) => new THREE.Vector3().addScaledVector(HOLE, ROUND * l).addScaledVector(X, Math.cos(q) * ROUND * r(.5, .56)).addScaledVector(n, Math.sin(q) * ROUND * r(.5, .56)).toArray(); wound.push([twig([at(a, .84), at((a + b) / 2, .9), at(b, .84)], .0055, .004, 4), hay[(k * 3) % 5]]); }
      for (let k = 0; k < 9; k++) { d.set(r(-1, 1), r(-.6, 1), r(-1, .5)).normalize(); if (d.dot(HOLE) > .7) continue; const q = lg.clone().toNonIndexed(); q.computeVertexNormals(); q.scale(.13, .13, .13).applyQuaternion(Q.setFromUnitVectors(UP, d)).translate(d.x * ROUND, d.y * ROUND, d.z * ROUND); wound.push([q, k % 2 ? '#8a9b46' : '#a0884a']); }
      nest = mesh(wound, 'dormouse nest', false); nest.position.copy(NEST); group.add(nest);
      const under = blob(.3); under.position.set(NEST.x, g(NEST.x, NEST.z) + .03, NEST.z); under.scale.setScalar(.34); group.add(under);
      mouse = hazelDormouse(); mouse.g.scale.setScalar(BIG); mouse.g.matrixAutoUpdate = true; group.add(mouse.g);
      nut = new THREE.Mesh(shape([[new THREE.SphereGeometry(.0125, 14, 10).scale(1, 1.1, 1), '#c58a4c']]), painted()); nut.name = 'its nut'; nut.position.set(0, -.012, .054); mouse.body.add(nut);
    },
    start() { run = {t: 0, cues: 0}; },
    update(t, dt, reduced) {
      if (t > T.end) return null; run.t = t; const cue = (at, name, level) => { if (t >= at && t - dt < at) c.cue(name, level); };
      cue(T.stir, 'rustle', .3); cue(T.off + .1, 'rustle', .22); cue(T.there + 1, 'bite', .16); cue(T.there + 1.9, 'bite', .13); cue(T.there + 2.9, 'bite', .16); cue(T.home - .2, 'rustle', .28);
      const looks = t > T.off && t < T.home - .6 ? Math.min(1, along / WAY) : 0; return {state: reduced ? {} : trick('hush', .06 + .88 * t / T.end), yaw: Math.atan2(NEST.x + looks * .5 - stand.x, NEST.z - stand.z) - .12, look: {x: NEST.x + .3 + looks * .35, z: NEST.z + .15, up: .45 + .3 * looks}, tight: 1.5};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      /* where it wants to be on its way: 0 asleep in the nest … 1 at the nuts; whatever disturbs it sends it home fast */
      const t = run ? run.t : -1, still = reduced ? 0 : 1, PEEP = .125, HEAD = .245, to = t < T.nose ? 0 : t < T.head ? PEEP : t < T.off ? HEAD : t < T.eaten ? 1 : 0, pace = t < 0 ? 1.7 : t < T.off ? .26 : t < T.eaten ? WAY / (T.there - T.off - 1.0) * (Math.sin(time * 3.1) > -.55 ? 1.12 : .12) : WAY / (T.home - T.eaten) * 1.15, step = Math.sign(to * WAY - along) * Math.min(Math.abs(to * WAY - along), pace * dt), home = t > T.eaten || t < 0;
      along += step; gait += Math.abs(step) * 26; const moves = Math.min(1, Math.abs(step) / Math.max(1e-4, dt) * 3), u = Math.max(.0001, Math.min(.999, along / WAY)), eats = t > T.there && t < T.eaten - .3 && along > WAY * .97, asleep = along < .02 && (t < T.nose || t > T.home);
      // the nest rises and falls with its breath, and shakes while it stirs or slips in
      shiver += ((t > T.stir && t < T.nose + .4 || along > .02 && along < .3 && moves > .2 ? 1 : 0) - shiver) * Math.min(1, dt * 8); nest.rotation.set(Math.sin(time * 31) * .02 * shiver * still, 0, Math.sin(time * 27 + 1) * .025 * shiver * still); nest.scale.setScalar(1 + .012 * Math.sin(time * 1.5) * still);
      const m = mouse; way.getPointAt(u, p); way.getTangentAt(u, d); const back = home && along > .02 && t !== -1 || t < 0 && along > .02; if (back) d.negate();
      n.copy(UP).addScaledVector(d, -UP.dot(d)); if (u < .3) n.lerp(HOLE, .0); n.normalize(); X.crossVectors(n, d).normalize(); M.makeBasis(X, n, d); Q.setFromRotationMatrix(M);
      if (asleep) { // curled up: one sees only its golden back in the way in
        m.g.position.copy(NEST).addScaledVector(HOLE, .105).addScaledVector(UP, -.085); m.g.quaternion.setFromAxisAngle(UP, Math.PI * .62); m.body.scale.set(1, 1 + .035 * Math.sin(time * 1.5) * still, 1); m.body.rotation.set(0, 0, 0); m.body.position.set(0, 0, 0); m.neck.rotation.set(1.0, .6, 0); m.legs.forEach(l => l.rotation.set(-.4, 0, 0)); m.tail.forEach((s, i) => s.rotation.set(0, i ? .55 : .9, 0)); nut.visible = false; m.g.visible = true; m.coat.far(6 + Math.hypot(pos.x - AT[0], pos.z - AT[1])); return; }
      const inside = ease((.16 - along) / .16); m.g.position.copy(p).addScaledVector(n, (.004 - .03 * inside) * BIG); if (m.was) Q2.copy(m.g.quaternion).slerp(Q, 1 - Math.exp(-dt * (back ? 14 : 9))); else Q2.copy(Q); m.g.quaternion.copy(Q2); m.was = true;
      const sit = eats ? ease((t - T.there) / .5) * (1 - ease((t - T.eaten + .8) / .4)) : 0, w = Math.sin(gait), sniff = still * (along < .3 * WAY ? 1 : .3), look = still * (1 - moves) * (1 - sit);
      m.body.scale.setScalar(1); m.body.rotation.set(-.95 * sit, 0, w * .07 * moves); m.body.position.set(0, Math.abs(w) * .003 * moves + .014 * sit, -.022 * sit);
      m.neck.rotation.set(.9 * sit - .12 + Math.sin(time * 11) * .035 * sniff + Math.sin(time * 23) * .05 * sit * still, Math.sin(time * 1.25) * .55 * look - .75 * sit * (.6 + .4 * Math.sin(time * .9)), Math.sin(time * .8 + 1) * .14 * look, 'YXZ');
      m.legs.forEach((l, i) => { const f = i < 2; if (f) l.position.set(l.position.x, .024 - .012 * sit, .032 + .008 * sit); l.rotation.set((i === 0 || i === 3 ? w : -w) * .75 * moves + (f ? -.55 : .75) * sit + (f ? Math.sin(time * 19 + i) * .08 * sit * still : 0), 0, f ? (i ? -.55 : .55) * sit : 0); });
      m.ears.forEach((e, i) => { e.rotation.x = -.15 - .3 * Math.max(0, Math.sin(time * 2.7 + i * 2.2) - .8) * still; }); m.tail.forEach((s, i) => s.rotation.set((i ? .05 : .25) + .28 * sit * (i ? 1 : 0), Math.sin(time * 1.6 - i * .6) * (.1 + .12 * moves) * still + .16 * sit, 0)); nut.visible = sit > .55; if (nut.visible) nut.scale.setScalar(1 - .75 * part(t, T.there + .8, T.eaten - .8));
      m.coat.far(Math.hypot(pos.x - AT[0], pos.z - AT[1]));
    },
    renew() { along = 0; },
  };
}
