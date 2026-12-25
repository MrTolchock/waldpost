/* The hazel dormouse in the hazel bush at the foot of the hill in the south-east. It sleeps through the day in a round nest it has woven from
   grass and leaves. Fuchs keeps quite still, a paw to his mouth: then it looks out, sniffs, climbs up a branch to the
   nuts, eats one, and goes home again. If he walks off meanwhile, it whisks back into its nest. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, mesh, painted, part, shape, trick, twig} from './common.js';
import {BODY, hazelDormouse} from './dormouse-body.js';
import {fbm, rng} from '../noise.js';
import {reach} from '../textures.js';

const AT = [58, 87.4], LEAVES = 520;
/** Seconds: the nest stirs, its nose is out, its head, it sets off, sits at the nuts, has eaten; the end. */
const T = {stir: 1.7, nose: 2.5, head: 3.5, off: 5.4, there: 9.4, eaten: 14.2, end: 18.6};
/** The nest is hollow: ROUND outside, WALL thick, with a way in of the width DOOR (half) towards HOLE. */
const ROUND = .28, WALL = .035, DOOR = .13, HOLE = new THREE.Vector3(.5, .02, .866).normalize(), STANDS = .094, SINKS = .064;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);

export function dormouseBush(c) {
  const g = c.groundY, y0 = g(...AT), R = rng(77), r = (a, b) => a + (b - a) * R(), NEST = new THREE.Vector3(AT[0] + .3, y0 + 1.14, AT[1] + .5), HOLE = new THREE.Vector3(-.28, .12, .95).normalize(), ROUND = .235, stand = {x: AT[0] - .72, z: AT[1] + 1.45}, place = {x: NEST.x, z: NEST.z, up: 1.1, stand, touch: [[NEST.x, NEST.y, NEST.z, .7], [AT[0], y0 + .7, AT[1], 1], [AT[0], y0 + 1.7, AT[1], 1.1]]};
  // the branch: up past the nest, in front of its door, and out to the nuts; as thick as RB(u) at u of its length
  const branch = new THREE.CatmullRomCurve3([[-.3, -1.14, -.42], [-.35, -.78, -.02], [-.27, -.43, .2], [-.08, -.215, .34], [.16, -.12, .375], [.42, -.035, .35], [.7, .06, .3], [.98, .14, .31], [1.24, .185, .35]].map(p => V(...p).add(NEST)), false, 'centripetal'), RB = u => .027 - .015 * u;
  // the way of its back: curled up in the nest, round and out of the door, then along above the branch
  const inside = []; for (let a = 290; a >= -180; a -= 47) { const r = .1; inside.push(V(Math.cos(a / 57.3) * r, -.055, Math.sin(a / 57.3) * r)); }
  const knots = [...inside, V(-.05, -.045, .1), V(.062, -.02, .155), V(.168, .006, .233), V(.226, .012, .32)].map(p => p.add(NEST)), B = []; for (let i = 0; i <= 240; i++) B.push(branch.getPointAt(i / 240));
  for (let i = 0; i <= 240; i += 8) if (B[i].x > NEST.x + .36) knots.push(B[i].clone().addScaledVector(UP, RB(i / 240) + STANDS));
  const way = new THREE.CatmullRomCurve3(knots, false, 'centripetal'); way.arcLengthDivisions = 600; const LONG = way.getLength(), N = 420, step = LONG / N, W = []; for (let i = 0; i <= N; i++) W.push(way.getPointAt(i / N));
  /* what its feet stand on along the way: the floor of the nest, the sill of the door, then the branch */
  const F = W.map(w => { let k = 0, best = 9; B.forEach((b, i) => { const d = b.distanceTo(w); if (d < best) { best = d; k = i; } }); const out = ease((w.distanceTo(NEST) - ROUND * .93) / .07); return {out, axis: B[k], r: RB(k / 240), along: B[Math.min(240, k + 1)].clone().sub(B[Math.max(0, k - 1)]).normalize()}; });
  const at = (list, s, o) => { const q = Math.max(0, Math.min(N - 1e-3, s / step)), i = Math.floor(q); return o.copy(list[i]).lerp(list[i + 1], q - i); }, ahead = (s, o) => { const i = Math.max(1, Math.min(N - 1, Math.round(s / step))); return o.copy(W[i + 1]).sub(W[i - 1]).normalize(); };
  /** Where a foot stands at s of the way, `q` to its right (-1…1), and which way is up there. */
  const ground = (s, q, lift, o) => { const x = Math.max(0, Math.min(N - 1e-3, s / step)), i = Math.floor(x), k = x - i, f = F[i], h = F[i + 1], t = ahead(s, V()), side = V().crossVectors(UP, t).normalize(), n = V().crossVectors(t, side), a = q * .62, out = f.out + (h.out - f.out) * k; o.up = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a)); const on = f.axis.clone().lerp(h.axis, k).addScaledVector(o.up, f.r + .007 + lift), low = at(W, s, V()).addScaledVector(UP, -SINKS + lift).addScaledVector(side, q * .024); o.at = low.lerp(on, out); o.up.lerp(UP, 1 - out).normalize(); o.slim = q.slim; return o; };
  const near2 = (test, from = 0) => { for (let i = from; i <= N; i++) if (test(W[i])) return i * step; return LONG; }, SILL = near2(w => w.distanceTo(NEST) > ROUND * .97), BED = .47, NUTS = near2(w => w.x > NEST.x + .68), REACH = BODY.spine[3] + .11;
  const cluster = V(); at(W, NUTS, cluster).add(V(.115, .125, -.1));
  let mouse = null, nest = null, leaves = null, nut = null, run = null, shiver = 0, s = BED, gait = 0, face = 1, turn = 0, sit = 0, soft = 0, wants = BED, fell = null, was = null; const M = new THREE.Matrix4(), p = V(), d = V(), n = V(), X = V(), Q = new THREE.Quaternion();
  /** The pose at this moment, as mouse.pose() takes it. */
  function pose(time, still, looks, eats, moves) {
    const t = ahead(s, V()), side = V().crossVectors(UP, t).normalize(), up = V().crossVectors(t, side), H = t.clone().multiplyScalar(Math.cos(turn)).addScaledVector(side, Math.sin(turn)), HS = V().crossVectors(UP, H).normalize(), spine = [], ups = [], feet = [], tail = [], breath = Math.sin(time * 2.2) * .002 * still, bob = Math.abs(Math.sin(gait * Math.PI * 2)) * .005 * moves;
    // walking: its back lies along the way; sitting: it rises from its hips
    const low = at(W, s, V()), up0 = low.clone().addScaledVector(up, -.016); [0, .068, .134, .176].forEach((h, k) => { const w = at(W, s + face * BODY.spine[k], V()).addScaledVector(UP, bob + breath), z = up0.clone().addScaledVector(UP, h).addScaledVector(H, [0, .004, .016, .034][k]); spine.push(w.lerp(z, sit)); });
    for (let k = 0; k < 4; k++) ups.push(V().copy(UP).lerp(H.clone().negate().addScaledVector(UP, .15), sit).normalize());
    const dir = spine[3].clone().sub(spine[2]).normalize().lerp(H, sit * .97), yaw = looks[0], right = V().crossVectors(UP, dir).normalize(), look = dir.clone().addScaledVector(right, Math.tan(yaw)).addScaledVector(UP, looks[1] + .12 * (1 - sit) - .2 * eats).normalize(), crown = UP.clone().addScaledVector(right, looks[2]);
    // the nut before its mouth, turned in both hands
    const hold = spine[3].clone().addScaledVector(H, .098).addScaledVector(UP, -.035 + .004 * Math.sin(time * 9) * eats * still);
    for (let i = 0; i < 4; i++) { const fore = i < 2, sd = i % 2 ? 1 : -1, ph = (gait + (i === 0 || i === 3 ? 0 : .5)) % 1, A = .032, rel = ph < .55 ? A - ph / .55 * 2 * A : -A + ease((ph - .55) / .45) * 2 * A, lift = ph < .55 ? 0 : Math.sin((ph - .55) / .45 * Math.PI) * .02, walk = ground(s + face * ((fore ? .152 : .006) + rel), sd * face, lift, {}); walk.ahead = ahead(s, V()).multiplyScalar(face);
      if (sit > 0) { let z; if (fore) { const grab = run ? ease((run.t - T.there) / .5) : 1, over = hold.clone().lerp(cluster, run && run.t < T.there + 1 ? ease((run.t - T.there + .3) / .3) * (1 - ease((run.t - T.there - .35) / .5)) : 0); z = {at: over.addScaledVector(HS, sd * .034), up: HS.clone().multiplyScalar(sd), ahead: H.clone().addScaledVector(UP, .5).normalize(), grab}; } else { const o = H.clone().multiplyScalar(.03).addScaledVector(HS, sd * .034); z = ground(s + o.dot(t), Math.max(-1, Math.min(1, o.dot(side) / .034)), 0, {}); z.ahead = H.clone().addScaledVector(HS, sd * .3).normalize(); }
        walk.at.lerp(z.at, sit); walk.up.lerp(z.up, sit).normalize(); walk.ahead.lerp(z.ahead, sit).normalize(); }
      feet.push(walk); }
    // the tail lies along the branch behind it; in the door it is lifted over the sill; while it turns round it swings over the side and hangs down there
    const c = Math.cos(turn), back = (sit > .5 ? -Math.sign(c || 1) : -face), lies = 1 - sit * (1 - ease(Math.abs(c) * 1.15)); for (let k = 0; k <= BODY.tail; k++) { const l = BODY.root + k * BODY.link, q = {}; ground(s + back * l, Math.sin(time * 1.3 + k * .5) * .12 * still, 0, q); const over = 1 - ease((Math.abs(s + back * l - SILL) - .05) / .12), a = q.at.addScaledVector(q.up, .016 + .055 * (1 - ease(k / 2.2))).lerp(at(W, s + back * l, V()).addScaledVector(UP, -.02), over), b = spine[0].clone().addScaledVector(H, -l * .72).addScaledVector(UP, -.012 * k * (k / 5)); tail.push(b.lerp(a, lies)); }
    return {spine, up: ups, look, crown, feet, tail, tailUp: UP.clone().addScaledVector(H, .01), hold, slim: 1 - ease((Math.abs(s + face * .07 - SILL) - .1) / .1)};
  }
  const slow = (o, q, k) => { for (const key of ['spine', 'up', 'tail']) o[key].forEach((v, i) => v.lerp(q[key][i], k)); for (const key of ['look', 'crown', 'tailUp', 'hold']) o[key].lerp(q[key], k); o.feet.forEach((f, i) => { for (const key of ['at', 'up', 'ahead']) f[key].lerp(q.feet[i][key], k); }); return o; };
  return {
    kind: 'dormouse', reach: .5, size: .9, at: AT, clear: [AT[0] + .1, AT[1] + .5, 1.5], places: [place],
    build(group) {
      const bark = (x, y, z) => new THREE.Color('#8b6a4c').lerp(new THREE.Color('#b19069'), fbm(x * 9 + y * 3, z * 9 + y * 14)), parts = [], tips = [];
      // many slender stems from one stool, leaning outwards, each with a few side twigs
      const smooth = l => new THREE.CatmullRomCurve3(l.map(q => V(...q))).getPoints(6).map(q => q.toArray());
      for (let k = 0; k < 13; k++) { const a = k / 13 * TAU + r(-.15, .15), lean = r(.5, 1.15), h = r(1.9, 2.75), q = [AT[0] + Math.cos(a) * .16, AT[1] + Math.sin(a) * .14], pts = [[q[0], y0 - .1, q[1]], [q[0] + Math.cos(a) * lean * .25, y0 + h * .4, q[1] + Math.sin(a) * lean * .2], [q[0] + Math.cos(a) * lean * .65, y0 + h * .78, q[1] + Math.sin(a) * lean * .5], [q[0] + Math.cos(a) * lean * 1.1, y0 + h, q[1] + Math.sin(a) * lean * .85]]; if (Math.sin(a) > .35 && Math.cos(a) > -.75) for (const v of pts.slice(1)) v[2] -= .5; parts.push([twig(smooth(pts), r(.024, .036), .008, 8), bark]);
        const curve = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v))); for (let j = 0; j < 5; j++) { const u = .42 + j * .13, o = curve.getPointAt(Math.min(.98, u)), b = a + (j % 2 ? 1 : -1) * r(.5, 1.3), l = r(.25, .5), e = [o.x + Math.cos(b) * l, o.y + r(.08, .25), o.z + Math.sin(b) * l * .8]; parts.push([twig([[o.x, o.y, o.z], [(o.x + e[0]) / 2, (o.y + e[1]) / 2 + .04, (o.z + e[2]) / 2], e], .009, .004, 5), bark]); tips.push([o, new THREE.Vector3(...e)]); } }
      parts.push([twig(Array.from({length: 19}, (_, i) => branch.getPointAt(i / 18).toArray()), RB(0), RB(1), 10), bark], [twig(smooth([[AT[0] + .05, y0 - .05, AT[1] + .05], [NEST.x - .3, NEST.y - .5, NEST.z - .28], [NEST.x - .24, NEST.y + .05, NEST.z - .33], [NEST.x - .3, NEST.y + .7, NEST.z - .4]]), .032, .01, 8), bark], [twig([[NEST.x - .1, NEST.y - .62, NEST.z - .22], [NEST.x + .02, NEST.y - .42, NEST.z - .06], [NEST.x + .08, NEST.y - .3, NEST.z + .02]], .022, .015, 7), bark]);
      { const e = branch.getPointAt(.9); parts.push([twig([e.toArray(), [cluster.x + .13, cluster.y + .02, cluster.z - .03], [cluster.x + .05, cluster.y + .085, cluster.z - .03], [cluster.x + .015, cluster.y + .045, cluster.z - .015]], .008, .004, 5), bark]); }
      // hazelnuts in their frilled husks: a bunch at the end of its way, others here and there
      const nuts = (x, y, z, k = 1) => { for (const [a, b] of k > 1 ? [[0, 0], [2.1, .8], [4.2, .8]] : [[0, 0], [2.6, .8]]) { const u = [x + Math.cos(a) * b * .042, y - .035 - b * .006, z + Math.sin(a) * b * .042]; parts.push([new THREE.SphereGeometry(.026, 12, 9).scale(1, 1.1, 1).translate(...u), (px, py) => new THREE.Color('#c58a4c').lerp(new THREE.Color('#e6c08a'), ease((py - u[1]) / .02))]); for (let j = 0; j < 7; j++) { const f = j / 7 * TAU; parts.push([new THREE.ConeGeometry(.011, .05, 4).rotateX(.35).rotateY(-f + Math.PI / 2).translate(u[0] + Math.cos(f) * .023, u[1] + .006, u[2] + Math.sin(f) * .023), j % 2 ? '#8fb04a' : '#a5c15a']); } } };
      nuts(cluster.x + .05, cluster.y + .04, cluster.z - .045); for (const k of [3, 17, 29, 41, 52]) { const e = tips[k % tips.length][1]; nuts(e.x, e.y, e.z); }
      group.add(mesh(parts, 'hazel', true));
      // leaves: broad and round with a tip and a toothed edge; none in front of the nest, so that one sees it
      const N = 6, pos = [0, 0, 0], col = [.62, .62, .62], idx = []; for (let k = 0; k <= N * 2; k++) { const u = k <= N ? k / N : (N * 2 - k) / N, s = k <= N ? 1 : -1, w = Math.sin(Math.PI * Math.min(1, u ** .82)) * .43 * (1 + (k % 2 ? .1 : 0)) * (u > .85 ? .75 : 1), x = s * w; pos.push(x, Math.abs(x) * .22 - .12 * u * u, u); const v = .86 + .14 * (k % 2); col.push(v, v, v); if (k) idx.push(0, s > 0 ? k : k, k + 1); }
      for (let k = 0; k <= N; k++) { pos.push(0, -.12 * (k / N) ** 2, k / N); col.push(.7, .74, .62); } idx.length = 0; const rib = N * 2 + 2; for (let k = 0; k < N; k++) { idx.push(rib + k, rib + k + 1, 1 + k, 1 + k, rib + k + 1, 2 + k); const a = N * 2 + 1 - k, b = N * 2 - k; idx.push(rib + k, a, rib + k + 1, a, b, rib + k + 1); }
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); lg.setIndex(idx); lg.computeVertexNormals();
      // both faces carry the light of the upper one: sun shines through a leaf
      const thin = lg.clone(); thin.setIndex([...idx, ...idx.map((_, i) => idx[i - i % 3 + [0, 2, 1][i % 3]])]);
      leaves = new THREE.InstancedMesh(thin, reach(new THREE.MeshLambertMaterial({name: 'hazel leaf', vertexColors: true})), LEAVES); leaves.name = 'hazel leaves'; leaves.castShadow = true; const tones = ['#5f9a3a', '#74ad45', '#4c8733', '#88b850', '#9dbf57'].map(h => new THREE.Color(h));
      for (let k = 0; k < LEAVES; k++) { const [a, b] = tips[k % tips.length]; let u = r(.15, 1.12); p.copy(a).lerp(b, u); p.x += r(-.08, .08); p.y += r(-.05, .07); p.z += r(-.08, .08); const hides = p.z > NEST.z - .15 && p.x > NEST.x - .45 && p.x < NEST.x + 1.35 && p.y > NEST.y - .4 && p.y < NEST.y + .95; if (hides) p.set(AT[0] + r(-1, .9), y0 + r(1.5, 2.5), AT[1] - r(.1, .8)); M.makeRotationFromEuler(new THREE.Euler(r(-.1, .75), r(0, TAU), r(-.35, .35), 'YXZ')).scale(X.setScalar(r(.16, .27))).setPosition(p); leaves.setMatrixAt(k, M); leaves.setColorAt(k, tones[k % 5]); }
      leaves.computeBoundingSphere(); group.add(leaves);
      // the nest: a ball of dry grass wound round and round, green leaves worked in, a dark way in on the side of the child
      const hay = ['#c9a45c', '#b48a45', '#dcbd78', '#a27a3c', '#c4b069'], from = Math.asin(DOOR / ROUND), rim = [], turnTo = new THREE.Quaternion().setFromUnitVectors(UP, HOLE); for (let k = 0; k <= 15; k++) { const a = Math.PI - (Math.PI - from) * k / 15; rim.push(new THREE.Vector2(Math.max(0, Math.sin(a)) * ROUND * .95, Math.cos(a) * ROUND * .95)); } for (let k = 0; k <= 12; k++) { const a = from + (Math.PI - from) * k / 12, q = ROUND * .95 - WALL; rim.push(new THREE.Vector2(Math.max(0, Math.sin(a)) * q, Math.cos(a) * q)); }
      const wound = [[new THREE.LatheGeometry(rim, 30).applyQuaternion(turnTo), (x, y, z) => { const l = Math.hypot(x, y, z), q = (x * HOLE.x + y * HOLE.y + z * HOLE.z) / l; return l < ROUND * .92 ? new THREE.Color('#5b3f20').lerp(new THREE.Color('#1d1108'), ease((.75 - q) / .8)) : new THREE.Color('#8d6a35').multiplyScalar(.7 + .6 * fbm(x * 40, y * 40 + z * 30)); }]];
      for (let k = 0; k < 140; k++) { d.set(r(-1, 1), r(-1, 1), r(-1, 1)).normalize(); n.set(r(-1, 1), r(-1, 1), r(-1, 1)).cross(d).normalize(); X.crossVectors(d, n); const a0 = r(0, TAU), long = r(.9, 2), rad = ROUND * r(.94, 1.05), pts = []; for (let j = 0; j <= 4; j++) { const a = a0 + long * j / 4; pts.push(new THREE.Vector3().addScaledVector(d, Math.cos(a)).addScaledVector(X, Math.sin(a)).multiplyScalar(rad * (j === 0 || j === 4 ? 1.03 : 1))); } if (pts.some(v => v.dot(HOLE) > rad * .86)) continue; wound.push([twig(pts.map(v => v.toArray()), .0042, .0028, 3), hay[k % 5]]); }
      X.crossVectors(UP, HOLE).normalize(); n.crossVectors(HOLE, X); for (let k = 0; k < 26; k++) { const a = k / 26 * TAU + r(-.1, .1), b = a + r(.8, 1.4), at = (q, l) => new THREE.Vector3().addScaledVector(HOLE, ROUND * l).addScaledVector(X, Math.cos(q) * DOOR * r(1.04, 1.16)).addScaledVector(n, Math.sin(q) * DOOR * r(1.04, 1.16)).toArray(); wound.push([twig([at(a, .84), at((a + b) / 2, .9), at(b, .84)], .0055, .004, 4), hay[(k * 3) % 5]]); }
      for (let k = 0; k < 9; k++) { d.set(r(-1, 1), r(-.6, 1), r(-1, .5)).normalize(); if (d.dot(HOLE) > .7) continue; const q = lg.clone().toNonIndexed(); q.computeVertexNormals(); q.scale(.13, .13, .13).applyQuaternion(Q.setFromUnitVectors(UP, d)).translate(d.x * ROUND, d.y * ROUND, d.z * ROUND); wound.push([q, k % 2 ? '#8a9b46' : '#a0884a']); }
      nest = mesh(wound, 'dormouse nest', false); nest.position.copy(NEST); group.add(nest);
      const under = blob(.3); under.position.set(NEST.x, g(NEST.x, NEST.z) + .03, NEST.z); under.scale.setScalar(.34); group.add(under);
      mouse = hazelDormouse(); group.add(mouse.g);
      nut = new THREE.Mesh(shape([[new THREE.SphereGeometry(.03, 16, 12).scale(1, 1.1, 1), '#c58a4c'], [new THREE.SphereGeometry(.0302, 14, 6, 0, TAU, 0, .75).scale(1, 1.1, 1), '#e6c08a']]), painted()); nut.name = 'its nut'; nut.position.copy(cluster); group.add(nut);
    },
    start() { run = {t: 0}; },
    update(t, dt, reduced) {
      if (t > T.end) return null; run.t = t; const cue = (when, name, level) => { if (t >= when && t - dt < when) c.cue(name, level); };
      cue(T.stir, 'rustle', .3); cue(T.off + .1, 'rustle', .22); cue(T.there + 1.4, 'bite', .16); cue(T.there + 2.4, 'bite', .13); cue(T.there + 3.5, 'bite', .16); cue(T.end - 1.6, 'rustle', .28);
      const looks = Math.max(0, Math.min(1, (s - SILL) / (NUTS - SILL))); return {state: reduced ? {} : trick('hush', .06 + .88 * t / T.end), yaw: Math.atan2(NEST.x + looks * .5 - stand.x, NEST.z - stand.z) - .12, look: {x: 2 * (NEST.x + .02 + looks * .42) - stand.x, z: NEST.z + .15, up: .2 + .2 * looks}, tight: 1.9};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      /* `wants`: where its hips shall be on the way. Whatever disturbs it sends it home, fast. */
      const t = run ? run.t : -1, still = reduced ? 0 : 1, flees = t < 0, was0 = s; dt = Math.min(dt, .1);
      wants = t < T.stir + .3 ? BED : t < T.head - .4 ? SILL - REACH + .06 : t < T.off ? SILL - BODY.spine[3] + .02 : t < T.eaten ? NUTS : BED;
      const home = wants === BED, away = s > SILL - .2, eating = t > T.there - .4 && t < T.eaten && s > NUTS - .06, turning = home && away && face > 0;
      const to = (v, g, k) => v + Math.sign(g - v) * Math.min(Math.abs(g - v), k * dt);
      sit = to(sit, eating || turning && s > SILL + .1 && turn < 3.1 ? 1 : 0, flees ? 4.5 : 2.6);
      if (turning) { if (s > SILL + .1) { if (sit > .98) turn = to(turn, Math.PI, flees ? 7 : 3.4); if (turn > 3.14) { turn = Math.PI; if (sit < .5) face = -1; } } }
      // small rushes with a pause to sniff between them on the way out; straight home
      const pace = home ? flees ? 1.1 : .8 : t < T.off ? .3 : (NUTS - SILL + .2) / (T.there - T.off - .9) * (Math.sin(time * 3.1) > -.5 ? 1.35 : .1), goal = face < 0 ? BED + .3 : wants, free = turning && s > SILL + .1 ? 0 : 1 - sit;
      s = to(s, goal, pace * free); gait += Math.abs(s - was0) / .064 * .55; const moves = Math.min(1, Math.abs(s - was0) / Math.max(1e-4, dt) * 3), asleep = home && s < BED + .31 && (face < 0 || s < BED + .01);
      if (face < 0 && s < BED + .302) { face = 1; turn = 0; s = BED; soft = 1; }   // in its bed it turns over
      soft = Math.max(0, soft - dt * .9);
      shiver += ((t > T.stir && t < T.nose + .4 || s > BED + .02 && s < SILL && moves > .3 || soft > .4 ? 1 : 0) - shiver) * Math.min(1, dt * 8); nest.rotation.set(Math.sin(time * 31) * .008 * shiver * still, 0, Math.sin(time * 27 + 1) * .01 * shiver * still);
      const eats = run && eating ? ease((t - T.there - .9) / .4) * (1 - ease((t - T.eaten + .3) / .3)) : 0, peeps = !asleep && moves < .3 ? 1 : 0, reachOut = run && t < T.there + .9 ? ease((t - T.there + .4) / .4) * (1 - ease((t - T.there - .3) / .5)) : 0;
      const looks = asleep ? [.5, -.25, 0] : [(Math.sin(time * 1.25) * .32 * peeps * (1 - .7 * eats) - .0) * still + .5 * reachOut, Math.sin(time * 11) * .025 * still + .18 * reachOut, Math.sin(time * .8 + 1) * .1 * peeps * still];
      const q = pose(time, still, looks, eats, moves); was = was && dt > 0 ? slow(was, q, soft > 0 ? Math.min(1, dt * 5) : 1 - Math.exp(-dt * 60)) : q; mouse.pose(was);
      mouse.ears.forEach((e, i) => { e.rotation.x = -.15 - .3 * Math.max(0, Math.sin(time * 2.7 + i * 2.2) - .8) * still - (asleep ? .35 : 0); });
      // the nut: on its twig, in its hands, and the empty shell falls
      if (run && t >= T.eaten - .1 && !fell && nut.held) fell = {v: 0}; if (flees && nut.held && !fell) fell = {v: 0};
      if (fell) { nut.held = false; const floor = g(nut.position.x, nut.position.z) + .022; if (nut.position.y > floor) { fell.v += 9.4 * dt; nut.position.y = Math.max(floor, nut.position.y - fell.v * dt); nut.rotation.x += dt * 5; } }
      else if (run && t > T.there + .1 && sit > .6) { nut.held = true; const [a, b] = [was.feet[0].at, was.feet[1].at]; p.copy(a).add(b).multiplyScalar(.5); nut.position.lerp(p, ease((t - T.there - .1) / .3)); nut.rotation.y = Math.sin(time * 2.2) * .8 * eats * still; }
      if (flees && fell && Math.hypot(pos.x - AT[0], pos.z - AT[1]) > 9) { fell = null; nut.position.copy(cluster); nut.rotation.set(0, 0, 0); }
      mouse.coat.far((asleep ? 6 : 0) + Math.hypot(pos.x - AT[0], pos.z - AT[1]));
    },
    renew() { s = BED; face = 1; turn = sit = soft = 0; was = null; fell = null; if (nut) { nut.held = false; nut.position.copy(cluster); nut.rotation.set(0, 0, 0); } },
  };
}
