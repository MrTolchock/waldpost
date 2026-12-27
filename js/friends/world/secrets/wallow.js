/* The wallow of the wild boar in the dark spruce wood. The sow lies in the mud, her three piglets root round it. Fuchs lies
   down flat behind a trunk and watches: she rolls on her back, legs in the air. One piglet finds him, comes round the
   end of the trunk and sniffs his cheek, until his whiskers tickle it: a jump, and off it goes to its mother. She gets up and shakes
   the mud out of her bristles. */
import {THREE} from '../../../scene/materials.js';
import {reach} from '../textures.js';
import {TAU, blob, ease, loud, lumpy, mesh, part, trick, twig} from './common.js';
import {standing, walk} from './beast.js';
import {piglet, wildSow} from './boar-body.js';
import {fbm, rng} from '../noise.js';

/** The middle of the mud, how wide it is (half, along x and z), the trunk he hides behind [x from, x to, z, thickness]. */
export const MUD = [8.2, -88], WIDE = [1.75, 1.3], TRUNK = [6.3, 8.5, -85.3, .15];
/** Seconds: he is down; the piglet lifts its head, sets off, is beside him, jumps, is back with its mother; she gets up, shakes, greets it; he gets up; the end. */
const T = {down: 1.3, notice: 2.4, comes: 3.4, there: 7.6, tickled: 10.4, off: 10.95, home: 13, up: 11.2, shakes: 13.6, greets: 15, rise: 17.4, end: 19.6};
/** How loud the recording of the rooting boar is (recordings.js, `rootle`): her head moves to her own grunts. */
const GRUNTS = '0279766599455898567784456844556844548742';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), mix = (a, b, k) => a + (b - a) * k, clamp = (k, a = 0, b = 1) => Math.max(a, Math.min(b, k)), bell = (t, a, b, soft = .3) => ease((t - a) / soft) * (1 - ease((t - b + soft) / soft));

export function boarWallow(c) {
  const g = c.groundY, stand = {x: 7.85, z: -83.82}, [mx, mz] = MUD;
  /** The mud over the ground: a shallow dish with a trodden rim. */
  const dish = (x, z) => { const r = Math.hypot((x - mx) / WIDE[0], (z - mz) / WIDE[1]) + (fbm(x * 1.3, z * 1.3) - .5) * .3; return r > 1.12 ? 0 : .055 + .1 * Math.exp(-(((r - .86) / .13) ** 2)) * (.6 + fbm(x * 5, z * 5) * .8) - .08 * ease((r - 1) / .12); }, floor = (x, z) => g(x, z) + Math.max(0, dish(x, z));
  const place = {x: mx, z: mz, up: .5, stand, touch: [[mx, g(mx, mz) + .4, mz, 1.5], [7.4, g(7.4, TRUNK[2]) + .2, TRUNK[2], .8]]};
  let sow = null, young = [], drops = null, run = null, low = 1, turnOver = 0, clock = 0, greet = 0, groans = -1; const M = new THREE.Matrix4(), flung = Array.from({length: 40}, () => ({p: V(0, -50, 0), v: V(), on: false})), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), W = V();

  /** The sow. low: 1 on her side, .6 on her belly, .3 sitting like a dog, 0 on her legs; turnOver: how wildly she rolls. */
  function mother(time, still) {
    const yaw = 1.45, side = ease((low - .6) / .4), fore = 1 - ease((low - .28) / .32), hind = 1 - ease(low / .3), wild = turnOver * still, ribs = Math.sin(time * 2.3) * still, t = run ? run.t : -9;
    // on her back she throws herself from one side to the other, not evenly: two waves of different length run through her
    const throws = .62 + .6 * Math.sin(time * 2.05) + .2 * Math.sin(time * 5.1 + 1), slide = wild * (.1 * Math.sin(time * 3.4) + .04 * Math.sin(time * 7.3)), wave = d => wild * Math.sin(time * 2.05 - d);
    // the shake begins at her head and runs back to her tail
    const shake = d => { const q = t - T.shakes - d; return q > 0 && q < 1.35 ? Math.sin(q * 27) * Math.sin(Math.min(1, q / .25) * Math.PI / 2) * (1 - ease((q - .75) / .6)) * still : 0; };
    const grunt = groans >= 0 ? loud(GRUNTS, groans) * still : 0, roots = fore * hind * bell(t, T.shakes + 1.5, T.end + 3, .6) * (1 - greet), rummage = roots * Math.sin(time * 5.3);
    const base = standing({x: mx - .42 + Math.sin(yaw) * slide, z: mz + .1 + Math.cos(yaw) * slide, yaw}, sow.homes, floor), roll = -1.42 * side - wild * throws + shake(.22) * .2 + (1 - side) * (1 - fore) * -.12;
    const y = base.y + mix(.3, sow.tall, hind) - .1 * side + wild * (.05 + .03 * Math.sin(time * 4.1)) - .02 * Math.sin(Math.PI * Math.min(1, hind * 1.3)) + ribs * .004 + roots * .012 * Math.sin(time * 5.3), at = V(base.x, y, base.z), pitch = base.pitch * (1 - side) - .4 * fore * (1 - hind) + .16 * Math.sin(Math.PI * hind) + .05 * roots, feet = [];
    E.set(pitch, yaw, roll); M.compose(at, Q.setFromEuler(E), V(1, 1, 1)); const up = V().setFromMatrixColumn(M, 1), ahead = V().setFromMatrixColumn(M, 2);
    sow.homes.forEach(([x, z], i) => {
      const front = i < 2, a = time * (4.1 + i * .63) + i * 1.9, planted = front ? fore : hind, curl = .5 + .5 * Math.sin(a), free = V(x * 1.2 + (i % 2 ? .07 : -.07) * wild * Math.sin(a * .7), -sow.tall * (.74 - .24 * wild * curl), z + (front ? .1 : .14) + wild * .17 * Math.cos(a)).applyMatrix4(M);
      const belly = base.feet[i].at.clone().addScaledVector(ahead, front ? .2 : .24); belly.y = floor(belly.x, belly.z) + .02; const f = belly.lerp(free, side).lerp(base.feet[i].at, planted), step = planted * (1 - planted) * 4; f.y = Math.max(f.y + step * .05, floor(f.x, f.z));
      feet.push({at: f, up: UP.clone().lerp(up, side).normalize(), ahead, tilt: (front ? .6 : .4) * (1 - planted) * (1 - side) + (.25 + .3 * wild * curl) * side});
    });
    const looks = bell(t, T.tickled - .2, T.greets + .2, .5) * fore, rub = wild * Math.sin(time * 4.2) * .2;
    sow.pose({at, yaw, pitch, roll, feet, loin: [rub * .5 + wave(1.2) * .1, .05 * wave(.6) - .05 * wild + ribs * .008, shake(.17) * .16 + wave(.7) * .24], chest: [rub * .6 + wave(1.8) * .12, ribs * .015 - .04 * wild, shake(.1) * .22 + wave(1.3) * .26],
      neck: [looks * -.28 + greet * .1 - rub * 1.2 + rummage * .12, .12 * side * (1 - looks) - .3 * wild + .36 * roots + .3 * greet + .12 * (1 - fore) * (1 - side) - .1 * grunt, shake(.05) * .2 + wave(2) * .15], nape: [looks * -.3 + greet * .14 + rummage * .1, -.12 * wild + .38 * roots + .24 * greet - .06 * looks, shake(.02) * .28],
      head: [looks * -.25 + greet * .18, .12 * side - .2 * wild + .16 * roots * (1 + .5 * Math.sin(time * 5.3 + 1)) - .1 * looks - .16 * grunt + .05 * greet * Math.sin(time * 8), shake(0) * .5], tail: [Math.sin(time * 3.1) * .5 * still + shake(.35), .2 + .6 * wild + .3 * greet]});
    settle(side);
    sow.ears.forEach((e, i) => { e.rotation.x = -.15 - .8 * Math.max(0, Math.sin(time * 1.9 + i * 2.4) - .75) * still * 2 - .75 * shake(-.02) + wild * .2 * Math.sin(time * 4.1 + i); }); sow.disc.rotation.set(-.18 + Math.sin(time * 13) * .1 * Math.max(roots, greet, grunt * .7) * still, rummage * .12, 0);
  }

  /** However she rolls, she lies in the mud: the lowest point of her trunk sinks a finger's breadth into it. side: 1 lying, 0 on her belly or her legs. */
  function settle(side) {
    if (!side) { sow.g.position.y = 0; return; }
    const {geometry: {attributes: {position: P}}} = sow.body, bed = x => { const k = clamp((x - mx + 1.2) / .3, 0, 7.999), i = Math.floor(k); return mix(sow.bed[i], sow.bed[i + 1], k - i); }; let gap = 9; sow.g.updateMatrixWorld(true);
    for (const i of sow.trunk) { sow.body.applyBoneTransform(i, W.fromBufferAttribute(P, i)); gap = Math.min(gap, W.y - bed(W.x)); }
    sow.g.position.y = -(gap + .012) * side;
  }

  /** A piglet at a frame of its way. root: its snout in the earth; peer: it stretches towards something; look: turns its head, tilt: lays it on one side; hop: how high it is off the ground; run: 0 a trot … 1 a gallop; paw: one foreleg lifted. */
  function small(a, f, {root = 0, peer = 0, look = 0, tilt = 0, hop = 0, time = 0, still = 1, fast = 0, gallop = 0, paw = 0}) {
    const w = f.beat * TAU, trot = fast * (1 - gallop), bob = Math.abs(Math.sin(w)) * .022 * trot + Math.max(0, Math.sin(w)) * .07 * gallop, digs = root * Math.sin(time * 9 + a.seed * 3), yaw = f.yaw + Math.sin(w) * .07 * trot + digs * .05, sn = Math.sin(yaw), cs = Math.cos(yaw), shove = .012 * digs;
    const feet = f.feet.map((q, i) => { const p = q.at.clone(); let t2 = q.tilt; if (hop) { p.y += hop * (i < 2 ? 1 : .8); t2 += ease(hop / .06) * (i < 2 ? .9 : -.5); } if (i === 0 && paw) { p.y += .07 * paw; p.x += sn * .03 * paw; p.z += cs * .03 * paw; t2 += .9 * paw; } return {at: p, tilt: t2}; });
    a.pose({at: V(f.x + sn * shove, f.y + a.tall + bob + hop - .012 * root - .02 * peer, f.z + cs * shove), yaw, pitch: f.pitch + .16 * root - hop * .9 + Math.cos(w) * .24 * gallop + Math.sin(w * 2) * .03 * trot, roll: Math.sin(w) * .05 * trot, feet, loin: [-Math.sin(w) * .1 * trot, Math.sin(w + .6) * .3 * gallop, 0], chest: [Math.sin(w) * .06 * trot, Math.sin(w + .2) * .2 * gallop, 0],
      neck: [look * .4 + digs * .12, .38 * root - .1 * peer - .12 * fast - Math.cos(w) * .16 * gallop, tilt * .3], nape: [look * .4 + digs * .1, .44 * root + .08 * peer - Math.sin(w * 2 + 1) * .05 * trot, tilt * .4], head: [look * .4, .2 * root + .1 * digs + Math.sin(time * 15) * .06 * peer * still - .08 * fast, tilt * .5], tail: [Math.sin(time * (5 + 11 * fast) + a.seed) * (.7 + .3 * fast) * still, .3 + 1.1 * Math.max(gallop, hop > 0 ? 1 : 0) + .3 * fast]});
    a.ears.forEach((e, i) => { const flick = Math.max(0, Math.sin(time * 2.6 + i * 2 + a.seed) - .8) * 5 * Math.sin(time * 31); e.rotation.x = -.15 - .5 * gallop - .25 * trot * (1 + Math.sin(w * 2 + i)) + .16 * flick * still + .25 * peer; }); a.disc.rotation.set(-.18 + Math.sin(time * 19) * .16 * Math.max(root, peer) * still, .1 * digs, 0);
  }
  /** Fuchs goes away in the middle of it, or comes back: the bold one trots to its brothers and sisters from wherever it is. */
  function dash() {
    const a = young[2], f = a?.now; if (!f || a.home === undefined || a.dash) return;
    const pts = [[f.x, f.z]]; if (f.z > -84.95) pts.push([9.6, -84.85]); if (f.z > -85.5) pts.push([10, -85.4]); if (f.z > -86.7) pts.push([10.1, -86.5]); pts.push([a.start.x, a.start.z]);
    const way = pts.filter((p, i) => i === pts.length - 1 || !i || Math.hypot(p[0] - f.x, p[1] - f.z) > .25); if (Math.hypot(f.x - a.start.x, f.z - a.start.z) < .12) { a.home = a.wayBack = undefined; a.s = 0; return; }
    a.dash = {s: 0, v: .3, way: walk({points: way, floor, homes: a.homes, stride: .5, off: [0, .5, .5, 0], duty: .5, high: .06, fold: 1})};
  }
  /** From one way to another it takes a few small steps, so that it turns and never jumps. */
  function onward(a, f, mode, dt) {
    if (mode !== a.mode) { a.from = a.mode && a.now; a.lasts = a.mix = mode === 'hop' || mode === 'flight' ? .14 : .4; a.mode = mode; }
    if (!a.from || (a.mix -= dt) <= 0) { a.from = null; return f; }
    const b = a.from, u = 1 - a.mix / a.lasts, k = ease(u), d = Math.atan2(Math.sin(f.yaw - b.yaw), Math.cos(f.yaw - b.yaw));
    return {...f, x: mix(b.x, f.x, k), z: mix(b.z, f.z, k), y: mix(b.y, f.y, k), pitch: mix(b.pitch, f.pitch, k), yaw: b.yaw + d * k, feet: f.feet.map((q, i) => { const n = i === 0 || i === 3 ? part(u, 0, .6) : part(u, .4, 1), at = b.feet[i].at.clone().lerp(q.at, ease(n)); at.y += Math.sin(n * Math.PI) * .03; return {at, tilt: mix(b.feet[i].tilt, q.tilt, n)}; })};
  }
  const loop = (cx, cz, rx, rz, from, turn) => Array.from({length: 13}, (_, i) => { const q = from + turn * i / 12 * TAU, w = 1 + .16 * Math.sin(q * 3 + cx); return [cx + Math.cos(q) * rx * w, cz + Math.sin(q) * rz * w]; });

  return {
    kind: 'boar', reach: .5, size: 1.1, at: MUD, clear: [mx + .3, mz + .9, 3.6], places: [place],
    build(group) {
      const R = rng(1907), r = (a, b) => a + (b - a) * R(), rings = 13, seg = 56, pos = [], idx = [], col = [], wet = new THREE.Color('#3a281a'), mud = new THREE.Color('#5b4029'), dry = new THREE.Color('#84633f'), q = new THREE.Color();
      for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) { const k = i / rings * 1.16, a = j / seg * TAU, x = mx + Math.cos(a) * WIDE[0] * k, z = mz + Math.sin(a) * WIDE[1] * k, d = dish(x, z); pos.push(x, g(x, z) + (i === rings ? -.03 : d), z); q.copy(wet).lerp(mud, ease((k - .35) / .4) * .8 + .3 * (fbm(x * 6, z * 6) - .5)).lerp(dry, ease((k - .8) / .25)); col.push(q.r, q.g, q.b); if (i < rings) { const p = i * seg + j, n = i * seg + (j + 1) % seg; idx.push(p, n, p + seg, n, n + seg, p + seg); } }
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); eg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); eg.setIndex(idx); eg.computeVertexNormals();
      const m = new THREE.Mesh(eg, reach(new THREE.MeshPhongMaterial({name: 'wet mud', vertexColors: true, specular: '#3d4144', shininess: 26, side: THREE.DoubleSide}))); m.name = 'wallow'; m.receiveShadow = true; group.add(m);
      // what they have turned over round it: crumbs of earth, and the prints of their hooves in the mud
      const parts = []; for (let k = 0; k < 90; k++) { const a = r(0, TAU), d = r(.98, 1.5), x = mx + Math.cos(a) * WIDE[0] * d, z = mz + Math.sin(a) * WIDE[1] * d, s = r(.015, .05); if (z > mz + 1.1 && Math.abs(x - 8.9) < .8) continue; parts.push([lumpy(new THREE.IcosahedronGeometry(s, 1), .3, 20, k).scale(1.2, .7, 1).translate(x, floor(x, z) + s * .2, z), k % 3 ? '#6b4b2f' : '#523823']); }
      for (let k = 0; k < 34; k++) { const a = r(0, TAU), d = r(.72, 1.05), x = mx + Math.cos(a) * WIDE[0] * d, z = mz + Math.sin(a) * WIDE[1] * d, y = r(0, TAU); for (const s of [-1, 1]) parts.push([new THREE.SphereGeometry(1, 7, 4).scale(.014, .006, .032).translate(s * .017, 0, 0).rotateY(y).translate(x, floor(x, z) + .004, z), '#24170e']); }
      // the trunk: an old spruce pole with moss, a few stubs of branches, one end broken
      const [x0, x1, tz, tr] = TRUNK, n = 14, line = Array.from({length: n + 1}, (_, i) => { const x = mix(x0, x1, i / n); return [x, g(x, tz) + tr * .8, tz + Math.sin(i * .7) * .015]; }), bark = (x, y, z, up) => new THREE.Color('#6d4c37').lerp(new THREE.Color('#93725a'), fbm(x * 9, z * 26 + y * 26)).lerp(new THREE.Color('#6f8f34'), clamp((up - .45) * 2) * clamp((fbm(x * 2.2, z * 4) - .42) * 5));
      { const pole = twig(line, tr, tr * .86, 14), P = pole.attributes.position; for (let i = 0; i < P.count; i++) { const [x, y, z] = [P.getX(i), P.getY(i), P.getZ(i)], q0 = line[Math.round(clamp((x - x0) / (x1 - x0)) * n)], w = .93 + .16 * fbm(x * 7, z * 22 + y * 22); P.setXYZ(i, x, q0[1] + (y - q0[1]) * w, q0[2] + (z - q0[2]) * w); } pole.computeVertexNormals(); parts.push([pole, bark]); } for (const [p, s, w] of [[line[0], -1, tr], [line[n], 1, tr * .86]]) parts.push([new THREE.CircleGeometry(w * .97, 14).rotateY(s * Math.PI / 2).translate(p[0] + s * .002, p[1], p[2]), (x, y, z) => { const d = Math.hypot(y - p[1], z - p[2]) / w; return new THREE.Color('#d9b57f').lerp(new THREE.Color('#a87b48'), (Math.sin(d * 26) * .5 + .5) * .6); }]);
      for (const [u, a, l] of [[.2, .5, .16], [.43, -.9, .1], [.7, .3, .13]]) { const p = line[Math.round(u * n)]; parts.push([twig([p, [p[0] + .03, p[1] + Math.cos(a) * (tr + l * .5), p[2] + Math.sin(a) * (tr + l * .5)], [p[0] + .07, p[1] + Math.cos(a) * (tr + l), p[2] + Math.sin(a) * (tr + l)]], .022, .012, 6), bark]); }
      group.add(mesh(parts, 'trunk by the wallow', true));
      sow = wildSow(); group.add(sow.g);
      // some points of her skin from the hips to the head, and how high the mud is along her back
      { const {skinIndex: I, skinWeight: K, position: P} = sow.body.geometry.attributes, all = []; for (let i = 0; i < P.count; i++) { let k = 0; for (let j = 0; j < 4; j++) if (I.getComponent(i, j) < 6) k += K.getComponent(i, j); if (k > .95) all.push(i); } const every = Math.ceil(all.length / 260); sow.trunk = all.filter((_, i) => i % every === 0); sow.bed = Array.from({length: 9}, (_, i) => floor(mx - 1.2 + i * .3, mz + .1)); }
      sow.shade = blob(.5); group.add(sow.shade);
      const ways = [loop(mx - 1.75, mz - 1.5, .95, .5, 0, 1), loop(mx + 1.65, mz - 1.35, .85, .55, 2, -1), loop(mx + 1.95, mz + .35, .5, .42, 1.7, 1)];
      young = ways.map((pts, i) => { const a = piglet(); group.add(a.g); a.shade = blob(.42); group.add(a.shade); a.way = walk({points: pts, floor, homes: a.homes, stride: .34, off: [0, .5, .5, 0], duty: .56, high: .05, fold: 1}); a.s = i * .9; a.pace = 0; a.wait = .4 + i; a.runs = false; a.seed = i * 2.3; a.root = 0; return a; });
      // the way of the bold one: round the end of the trunk to his cheek, and home
      const hero = young[2], [hx, hz] = pts0(hero.way); hero.start = {x: hx, z: hz};
      hero.visit = walk({points: [[hx, hz], [9.95, -86.4], [9.85, -85.2], [9.35, -84.74], [8.86, -84.68]], floor, homes: hero.homes, stride: .36, off: [0, .5, .5, 0], duty: .56, high: .055, fold: 1}); hero.flight = walk({points: [[9.11, -84.66], [9.5, -84.8], [10, -85.4], [10.35, -86.6], [10.2, -87.5], [9.72, -87.74]], floor, homes: hero.homes, stride: .78, off: [.5, .58, 0, .08], duty: .4, high: .09, fold: 1.2}); hero.back = walk({points: [[9.72, -87.74], [10.2, -87.95], [10.5, -87.55], [10.3, -87.15], [hx, hz]], floor, homes: hero.homes, stride: .34, off: [0, .5, .5, 0], duty: .56, high: .05, fold: 1});
      drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.016, 0), new THREE.MeshLambertMaterial({name: 'mud drops', color: '#4a3220'}), flung.length); drops.name = 'mud drops'; drops.frustumCulled = false; group.add(drops);
    },
    start() { run = {t: 0}; dash(); },
    update(t, dt, reduced) {
      if (t > T.end) return null; run.t = t; const cue = (when, name, level) => { if (t >= when && t - dt < when) c.cue(name, level); };
      cue(.5, 'rustle', .4); cue(3.2, 'piglet', .45); cue(T.there + .5, 'sniff', .8); cue(T.there + 1.5, 'sniff', .6); cue(T.tickled - .35, 'sniff', 1); cue(T.tickled, 'piglet', 1); cue(T.off + .5, 'piglet', .55); cue(T.shakes, 'shake', .9); cue(T.greets + .3, 'grunt', .8); cue(T.greets + .8, 'piglet', .35); cue(T.greets + 1.1, 'grunt', .6); for (const when of [1.9, 3.5, 5.2, 6.9, 8.7, T.up + 1.3]) cue(when, 'step-wet', .8);
      for (const when of [1.6, 6.3, T.up + .2]) if (t >= when && t - dt < when) { groans = 0; c.cue('rootle', when > 7 ? 1 : .85, {lasts: 5, far: .15}); }
      const near = bell(t, T.there - 1.6, T.off + .4, 1), wide = [mx + .1, mz + 2.2, .1, 1.6], close = [8.35, -83.35, .05, 2.3], l = wide.map((v, i) => mix(v, close[i], near));
      const k = ease(t / T.down) * (1 - ease((t - T.rise) / .8)), fun = part(t, T.rise + .8, T.end);
      return {state: reduced ? {} : t > T.rise + .8 ? {action: 'gesture', gesture: 'cheer', u: fun} : trick('lurk', {k, still: bell(t, T.there - .5, T.tickled, .4), nose: bell(t, T.tickled - .45, T.off, .25), side: bell(t, T.there - 1.2, T.off + 1, .6)}), yaw: Math.PI, look: {x: 2 * l[0] - stand.x, z: 2 * l[1] - stand.z, up: l[2]}, tight: l[3]};
    },
    stop() { run = null; dash(); },
    idle(dt, time, pos, {reduced}) {
      dt = Math.min(dt, .1); clock += dt; const still = reduced ? 0 : 1, t = run ? run.t : -1, far = Math.hypot(pos.x - mx, pos.z - mz), to = (v, w, k) => v + Math.sign(w - v) * Math.min(Math.abs(w - v), k * dt);
      low = to(low, t > T.up && t < T.end + 6 ? 0 : 1, .52); if (!run && far > 12) low = 1; if (groans >= 0) { groans += dt; if (groans > GRUNTS.length / 10) groans = -1; }
      // she lies still for a moment, then rolls again; watched, she has a good long roll
      const rolls = t > 1.2 && t < 5.4 || t > 6.4 && t < T.up - 1 || !run && Math.sin(clock * .47) > .5 ? 1 : 0; turnOver += ((low > .97 ? rolls : 0) - turnOver) * Math.min(1, dt * 2.6); greet += ((t > T.greets && t < T.end + 1 ? 1 : 0) - greet) * Math.min(1, dt * 3);
      mother(time, still); sow.shade.position.set(mx + .1, floor(mx + .1, mz + .1) + .03, mz + .12); sow.shade.scale.set(.85, 1, .42); const shaking = t > T.shakes && t < T.shakes + .9;
      if (still && (shaking || turnOver > .5 && Math.sin(time * 5.1 + 1) > .7)) for (const f of flung) if (!f.on && Math.random() < (shaking ? .22 : .07)) { const a = Math.random() * TAU, q = (t - T.shakes) / .9; f.on = true; f.p.set(mx + (shaking ? .75 - 1.4 * q + (Math.random() - .5) * .3 : (Math.random() - .5) * 1.1), floor(mx, mz) + (shaking ? .8 : .2), mz + (Math.random() - .5) * .3); f.v.set(Math.cos(a) * .6, 1 + Math.random() * 1.7, Math.sin(a) * 1.7); }
      flung.forEach((f, i) => { if (f.on) { f.v.y -= 9.4 * dt; f.p.addScaledVector(f.v, dt); if (f.p.y < floor(f.p.x, f.p.z)) { f.on = false; f.p.y = -50; } } M.makeTranslation(f.p.x, f.p.y, f.p.z); drops.setMatrixAt(i, M); }); drops.instanceMatrix.needsUpdate = true;
      young.forEach((a, i) => {
        let f, mode = 'way', o = {time: time + a.seed, still}; const hero = i === 2, busy = hero && (run && t > T.notice || a.home !== undefined);
        if (hero && a.dash) {
          const d = a.dash; d.v = to(d.v, d.way.long - d.s < .5 ? .7 : 2.2, 6); d.s += d.v * dt; f = d.way.at(d.s); o.fast = 1; mode = 'dash'; if (d.s >= d.way.long) { a.dash = a.home = a.wayBack = undefined; a.s = 0; a.pace = 0; }
        } else if (busy && run && t < T.off) { // it lifts its head, comes in short runs, stops with one foot raised, sniffs him, and starts
          a.home = 0; const L = a.visit.long, legs = [[T.comes, T.comes + .9, .34], [T.comes + 1.7, T.comes + 2.5, .72], [T.comes + 3.4, T.there, 1]]; let from = 0, k = 0, going = 0; for (const [b, e, goal] of legs) { const u = part(t, b, e); if (u > 0) { k = mix(from, goal, u * u * (3 - 2 * u)); going = Math.sin(u * Math.PI); } from = goal; }
          const back = t < T.comes ? a.way.long - a.s : 0; if (t < T.comes) { a.s = to(a.s, a.s > a.way.long / 2 ? a.way.long : 0, 1.6); if (a.s >= a.way.long) a.s = 0; const on = back > .01 && a.s > .01; f = on ? a.way.at(a.s) : a.visit.at(0); if (!on) mode = 'visit'; } else { mode = 'visit'; a.s = 0; f = a.visit.at(L * k); }
          const halt = 1 - ease(going * 4), sniff = bell(t, T.there - .1, T.tickled + .05, .4), nudge = bell(t, T.there + 1.1, T.there + 1.7, .25) + bell(t, T.there + 2, T.there + 2.5, .2), j = clamp((t - T.tickled) / (T.off - T.tickled));
          if (sniff) { const q = [Math.sin(f.yaw), Math.cos(f.yaw)]; f = {...f, x: f.x + q[0] * .035 * nudge, z: f.z + q[1] * .035 * nudge}; }
          o = {...o, peer: Math.max(sniff, halt * .6 * (t > T.comes ? 1 : .3)), paw: halt * (t > T.comes + .9 && t < T.comes + 3.4 ? 1 : 0) * ease((Math.sin(t * 1.7) + .8) * 2), look: sniff * (.2 * Math.sin(t * 2.3)) + (t < T.comes ? -.6 * ease((t - T.notice) / .4) : 0), tilt: sniff * .5 * Math.sin(t * 1.5) + halt * (1 - sniff) * .3, fast: 1 - halt, hop: Math.sin(j * Math.PI) * .26};
          if (j > 0) mode = 'hop'; if (j > 0) f = standing({x: f.x + .25 * ease(j), z: f.z + .02, yaw: f.yaw + (a.flight.at(0).yaw - f.yaw + TAU * 2) % TAU * ease(j)}, a.homes, floor);
        } else if (busy && a.home !== undefined) { // it gallops back, right to its mother's snout; later it goes back to its rooting
          if (run && t >= T.off) a.home = Math.min(a.flight.long, a.flight.long * ease(part(t, T.off - (T.home - T.off), T.home)) * 2 - a.flight.long); const u = a.home / a.flight.long;
          mode = 'flight'; if (u < .999 && run) { f = a.flight.at(Math.max(0, a.home)); o = {...o, fast: 1, gallop: 1 - ease((u - .82) / .16)}; }
          else { a.home = a.flight.long; if (!run && low > .2) a.wayBack = (a.wayBack || 0) + dt * .8; const b = a.wayBack || 0; if (b) mode = 'back'; f = b ? a.back.at(b) : a.flight.at(a.flight.long); const n = b ? 0 : bell(t, T.greets, T.end, .5); o = {...o, peer: n, look: n * .25 * Math.sin(t * 1.9), tilt: n * .4 * Math.sin(t * 1.3), fast: b ? 1 : 0}; if (b >= a.back.long) { a.home = a.wayBack = undefined; a.s = 0; a.pace = 0; } }
        } else { // it roots, stops and looks up, and now and then scampers on
          a.wait -= dt; if (a.wait < 0) { a.runs = !a.runs; a.wait = a.runs ? .6 + Math.random() * .9 : 1.6 + Math.random() * 2.6; a.speed = Math.random() < .5 ? .5 : 1.25; a.up = Math.random() < .35; } const goal = a.runs && still ? a.speed || .5 : 0; a.pace += (goal - a.pace) * Math.min(1, dt * 7); a.s = (a.s + a.pace * dt) % a.way.long; a.root += ((a.runs ? (a.speed < 1 ? .5 : 0) : a.up ? 0 : 1) - a.root) * Math.min(1, dt * 5);
          f = a.way.at(a.s); o = {...o, root: a.root, look: a.up && !a.runs ? .7 * Math.sin(time * 1.1 + a.seed) : 0, tilt: a.up && !a.runs ? .3 : 0, fast: ease(a.pace / .9)};
        }
        if (hero) f = onward(a, f, mode, dt); small(a, f, o); a.shade.position.set(f.x, floor(f.x, f.z) + .02, f.z); a.shade.rotation.y = f.yaw; a.shade.position.x += Math.sin(f.yaw) * .13; a.shade.position.z += Math.cos(f.yaw) * .13; a.shade.scale.set(.11, 1, .24); a.now = f; a.coat.far(8 + Math.hypot(pos.x - f.x, pos.z - f.z) * .9);
      });
      sow.coat.far(6 + far);
    },
    renew() { low = 1; turnOver = greet = 0; groans = -1; for (const f of flung) { f.on = false; f.p.y = -50; } young.forEach((a, i) => { a.s = i * .9; a.root = 0; a.home = a.wayBack = a.dash = a.mode = a.from = undefined; }); },
    get now() { return {low, over: turnOver, hero: young[2]?.now}; },
  };
}
const pts0 = way => { const f = way.frame(0); return [f.x, f.z]; };
