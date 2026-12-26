/* The wallow of the wild boar in the dark spruce wood. The sow lies in the mud, her three piglets root round it. Fuchs lies
   down flat behind a trunk and watches: she rolls on her back, legs in the air. One piglet finds him, comes round the
   end of the trunk and sniffs his cheek, until his whiskers tickle it: a jump, and off it goes to its mother. She gets up and shakes
   the mud out of her bristles. */
import {THREE} from '../../../scene/materials.js';
import {reach} from '../textures.js';
import {TAU, blob, ease, lumpy, mesh, part, trick, twig} from './common.js';
import {standing, walk} from './beast.js';
import {piglet, wildSow} from './boar-body.js';
import {fbm, rng} from '../noise.js';

/** The middle of the mud, how wide it is (half, along x and z), the trunk he hides behind [x from, x to, z, thickness]. */
export const MUD = [8.2, -88], WIDE = [1.75, 1.3], TRUNK = [6.3, 8.5, -85.3, .15];
/** Seconds: he is down; the piglet lifts its head, sets off, is beside him, jumps, is back; the sow gets up, shakes; he gets up; the end. */
const T = {down: 1.3, notice: 2.6, comes: 3.6, there: 7.4, tickled: 10.1, off: 10.6, home: 13, up: 10.9, shakes: 13.4, rise: 15.2, end: 17.4};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), mix = (a, b, k) => a + (b - a) * k, clamp = (k, a = 0, b = 1) => Math.max(a, Math.min(b, k)), bell = (t, a, b, soft = .3) => ease((t - a) / soft) * (1 - ease((t - b + soft) / soft));

export function boarWallow(c) {
  const g = c.groundY, stand = {x: 7.85, z: -83.82}, [mx, mz] = MUD;
  /** The mud over the ground: a shallow dish with a trodden rim. */
  const dish = (x, z) => { const r = Math.hypot((x - mx) / WIDE[0], (z - mz) / WIDE[1]) + (fbm(x * 1.3, z * 1.3) - .5) * .3; return r > 1.12 ? 0 : .055 + .1 * Math.exp(-(((r - .86) / .13) ** 2)) * (.6 + fbm(x * 5, z * 5) * .8) - .08 * ease((r - 1) / .12); }, floor = (x, z) => g(x, z) + Math.max(0, dish(x, z));
  const place = {x: mx, z: mz, up: .5, stand, touch: [[mx, g(mx, mz) + .4, mz, 1.5], [7.4, g(7.4, TRUNK[2]) + .2, TRUNK[2], .8]]};
  let sow = null, young = [], drops = null, run = null, low = 1, turnOver = 0, clock = 0, shaking = 0; const M = new THREE.Matrix4(), flung = Array.from({length: 40}, () => ({p: V(0, -50, 0), v: V(), on: false})), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion();

  /** The sow. low: 1 on her side, .5 on her belly, 0 on her legs; over: how far she rolls on over her back. */
  function mother(time, still) {
    const yaw = 1.45, side = ease((low - .5) / .5), sunk = ease(low / .5), wild = turnOver * still, at0 = standing({x: mx - .42, z: mz + .1, yaw}, sow.homes, floor), roll = -1.42 * side - wild * (.75 + .55 * Math.sin(time * 2.1)) + shaking * Math.sin(time * 27) * .2;
    const y = at0.y + mix(sow.tall, .3, sunk) - .1 * side + wild * .05 + Math.abs(Math.sin(time * 2)) * .004 * still, at = V(at0.x, y, at0.z), pitch = at0.pitch * (1 - side) + .1 * bell(low, .06, .5, .2) , feet = [];
    E.set(pitch, yaw, roll); M.compose(at, Q.setFromEuler(E), V(1, 1, 1)); const up = V().setFromMatrixColumn(M, 1), ahead = V().setFromMatrixColumn(M, 2);
    sow.homes.forEach(([x, z], i) => { const fore = i < 2, k = Math.sin(time * 5.2 + i * 1.7) * wild, folded = V(x * 1.25 + (i % 2 ? .06 : -.06) * wild, -sow.tall * (.7 + .14 * k), z + (fore ? .1 : .16) + .1 * Math.cos(time * 5.2 + i * 1.7) * wild).applyMatrix4(M), belly = at0.feet[i].at.clone().addScaledVector(ahead, fore ? .16 : .2); belly.y = floor(belly.x, belly.z) + .02; const f = belly.lerp(folded, side); f.lerp(at0.feet[i].at, 1 - sunk); f.y = Math.max(f.y, floor(f.x, f.z)); feet.push({at: f, up: UP.clone().lerp(up, side).normalize(), ahead, tilt: (fore ? .5 : .35) * sunk * (1 - side) + .25 * side}); });
    // on her side she lays her head down; she lifts it to look at what her piglet does
    const looks = run ? bell(run.t, T.tickled - .2, T.rise, .5) : 0, nod = Math.sin(time * .9) * .03 * still, rub = wild * Math.sin(time * 4.2) * .16;
    sow.pose({at, yaw, pitch, roll, feet, loin: [rub * .6, .03 * Math.sin(time * 1.9) * still, shaking * Math.sin(time * 27 - .7) * .12], chest: [rub * .6, 0, shaking * Math.sin(time * 27 - 1.4) * .14], neck: [looks * -.25 * (1 - side) - rub, .1 * side * (1 - looks) + nod, 0], nape: [looks * -.3 * (1 - side), nod - .1 * looks, 0], head: [looks * -.25 * (1 - side), .12 - .15 * looks + nod, shaking * Math.sin(time * 27 - 2.2) * .3], tail: [Math.sin(time * 3.1) * .5 * still, .2 + .6 * wild]});
    sow.ears.forEach((e, i) => { e.rotation.x = -.15 - .5 * Math.max(0, Math.sin(time * 1.9 + i * 2.4) - .75) * still * 2 - .5 * shaking * Math.sin(time * 27); }); sow.disc.rotation.x = -.18 + Math.sin(time * 7) * .05 * still * (1 - wild);
  }

  /** A piglet at a frame of its way. root: its snout in the earth; peer: it stretches towards something; hop: how high it is off the ground. */
  function small(a, f, {root = 0, peer = 0, look = 0, hop = 0, time = 0, still = 1, fast = 0}) {
    const bob = Math.abs(Math.sin(f.beat * TAU)) * .018 * fast, at = V(f.x, f.y + a.tall + bob + hop, f.z), feet = hop ? f.feet.map((q, i) => ({at: q.at.clone().addScaledVector(UP, hop * .8), tilt: q.tilt + ease(hop / .06) * (i < 2 ? .7 : .4)})) : f.feet;
    a.pose({at, yaw: f.yaw, pitch: f.pitch + .1 * root - .06 * hop * 10 * .3, feet, loin: [Math.sin(f.beat * TAU) * .05, 0, 0], neck: [look * .4, .34 * root - .12 * peer, 0], nape: [look * .4, .4 * root + .05 * peer, 0], head: [look * .4, .15 * root + Math.sin(time * 17) * .05 * Math.max(root, peer) * still, 0], tail: [Math.sin(time * (5 + 9 * fast)) * .8 * still, .3 + .8 * fast]});
    a.ears.forEach((e, i) => { e.rotation.x = -.15 - .35 * fast - .4 * Math.max(0, Math.sin(time * 2.6 + i * 2 + a.size) - .8) * still; }); a.disc.rotation.set(-.18 + Math.sin(time * 19) * .14 * Math.max(root, peer) * still, 0, 0);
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
      sow = wildSow(); group.add(sow.g); sow.shade = blob(.5); group.add(sow.shade);
      const ways = [loop(mx - 1.75, mz - 1.5, .95, .5, 0, 1), loop(mx + 1.65, mz - 1.35, .85, .55, 2, -1), loop(mx + 1.95, mz + .35, .5, .42, 1.7, 1)];
      young = ways.map((pts, i) => { const a = piglet(); group.add(a.g); a.shade = blob(.42); group.add(a.shade); a.way = walk({points: pts, floor, homes: a.homes, stride: .3, high: .045}); a.s = i * .9; a.pace = 0; a.seed = i * 2.3; a.root = 0; return a; });
      // the way of the bold one: round the end of the trunk to his cheek, and home
      const hero = young[2], [hx, hz] = pts0(hero.way); hero.start = {x: hx, z: hz};
      hero.visit = walk({points: [[hx, hz], [9.95, -86.4], [9.85, -85.2], [9.35, -84.74], [8.86, -84.68]], floor, homes: hero.homes, stride: .34, high: .05}); hero.flight = walk({points: [[8.86, -84.68], [9.4, -84.72], [9.95, -85.5], [10.1, -86.7], [hx, hz]], floor, homes: hero.homes, stride: .62, off: [0, .5, .5, 0], duty: .42, high: .07, fold: 1});
      drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.016, 0), new THREE.MeshLambertMaterial({name: 'mud drops', color: '#4a3220'}), flung.length); drops.name = 'mud drops'; drops.frustumCulled = false; group.add(drops);
    },
    start() { run = {t: 0}; },
    update(t, dt, reduced) {
      if (t > T.end) return null; run.t = t; const cue = (when, name, level) => { if (t >= when && t - dt < when) c.cue(name, level); };
      cue(.5, 'rustle', .4); for (const [when, l] of [[1.7, .7], [2.9, .55], [4.6, .8], [5.3, .5], [6.7, .6], [T.up + .1, .9], [T.up + .7, .6], [14.6, .5]]) cue(when, 'grunt', l); for (const when of [2.2, 3.7, 5.8]) cue(when, 'step-wet', 1); cue(3.1, 'piglet', .5); cue(T.there + .3, 'snuffle', .8); cue(T.there + 1.4, 'snuffle', .7); cue(T.tickled, 'piglet', 1.1); cue(T.tickled + .16, 'piglet', .9); cue(T.off + .4, 'piglet', .6); cue(T.shakes, 'shake', .8);
      const near = bell(t, T.there - 1.6, T.off + .4, 1), wide = [mx + .1, mz + 2.5, .1, 1.2], close = [8.35, -83.35, .05, 2.3], l = wide.map((v, i) => mix(v, close[i], near));
      const k = ease(t / T.down) * (1 - ease((t - T.rise) / .9)), fun = part(t, T.rise + .7, T.end);
      return {state: reduced ? {} : t > T.rise + .8 ? {action: 'gesture', gesture: 'cheer', u: fun} : trick('lurk', {k, still: bell(t, T.there - .5, T.tickled, .4), nose: bell(t, T.tickled - .45, T.off, .25), side: bell(t, T.there - 1.2, T.off + 1, .6)}), yaw: Math.PI, look: {x: 2 * l[0] - stand.x, z: 2 * l[1] - stand.z, up: l[2]}, tight: l[3]};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      dt = Math.min(dt, .1); clock += dt; const still = reduced ? 0 : 1, t = run ? run.t : -1, far = Math.hypot(pos.x - mx, pos.z - mz), to = (v, w, k) => v + Math.sign(w - v) * Math.min(Math.abs(w - v), k * dt);
      low = to(low, t > T.up && t < T.end + 5 ? 0 : 1, .8); if (!run && far > 12) low = 1;
      const rolls = t > 1.5 && t < T.up - 1.6 || !run && Math.sin(clock * .5) > .86 ? 1 : 0; turnOver += ((low > .95 ? rolls : 0) - turnOver) * Math.min(1, dt * 1.7); shaking += ((t > T.shakes && t < T.shakes + 1.1 ? 1 : 0) - shaking) * Math.min(1, dt * 9);
      mother(time, still); sow.shade.position.set(mx + .1, floor(mx + .1, mz + .1) + .03, mz + .12); sow.shade.scale.set(.85, 1, .42);
      if (shaking > .5 || turnOver > .5 && Math.sin(time * 5.2) > .9) for (const f of flung) if (!f.on && Math.random() < (shaking > .5 ? .3 : .06)) { const a = Math.random() * TAU; f.on = true; f.p.set(mx + (Math.random() - .5) * 1.1, floor(mx, mz) + (shaking > .5 ? .75 : .2), mz + (Math.random() - .5) * .3); f.v.set(Math.cos(a) * 1.4, 1 + Math.random() * 1.6, Math.sin(a) * 1.2); }
      flung.forEach((f, i) => { if (f.on) { f.v.y -= 9.4 * dt; f.p.addScaledVector(f.v, dt); if (f.p.y < floor(f.p.x, f.p.z)) { f.on = false; f.p.y = -50; } } M.makeTranslation(f.p.x, f.p.y, f.p.z); drops.setMatrixAt(i, M); }); drops.instanceMatrix.needsUpdate = true;
      young.forEach((a, i) => {
        let f, o = {time: time + a.seed, still}; const hero = i === 2 && run;
        if (hero && t > T.comes - 1.2) {
          if (t < T.off) { // it goes to him in short runs, sniffs, and starts
            const V0 = a.visit, u = part(t, T.comes, T.there), s = V0.long * (u + Math.sin(u * TAU * 3) * .035 * (1 - u)); f = V0.at(t < T.comes ? 0 : s); if (t < T.comes) { a.s = 0; }
            const sniff = bell(t, T.there - .4, T.tickled + .05, .35), j = clamp((t - T.tickled) / (T.off - T.tickled)); o = {...o, root: sniff > .2 ? 0 : .5 * bell(t, T.comes + .9, T.comes + 1.7, .3), peer: sniff, look: sniff * .16 * Math.sin(t * 2.1), fast: t < T.comes || t > T.there ? 0 : .5, hop: Math.sin(j * Math.PI) * .2};
            if (j > 0) { const q = standing({x: f.x, z: f.z, yaw: f.yaw + Math.PI * ease(j)}, a.homes, floor); f = q; }
          } else { const F = a.flight, u = part(t, T.off, T.home); f = F.at(F.long * (u * (1.25 - .25 * u))); o = {...o, fast: u < 1 ? 1 : 0, peer: 0}; if (u >= 1) o.look = .8 * bell(t, T.home + .4, T.end, .5); }
        } else { // it roots its way round, stops and looks up
          const goes = Math.sin(time * .55 + a.seed) + Math.sin(time * 1.3 + a.seed * 2) * .5 > -.1 && still && !(hero && t > T.notice - .8), seen = hero && t > T.notice - .4 ? 1 : 0; a.pace += ((goes ? .34 : 0) - a.pace) * Math.min(1, dt * 4); a.s += a.pace * dt; if (hero) a.s = to(a.s, a.s > a.way.long / 2 ? a.way.long : 0, 1.2); if (a.s >= a.way.long) a.s -= a.way.long; a.root += ((goes ? .35 : seen ? 0 : 1) - a.root) * Math.min(1, dt * 3);
          f = a.way.at(a.s); o = {...o, root: a.root, look: seen * -.5, fast: 0};
        }
        small(a, f, o); a.shade.position.set(f.x, floor(f.x, f.z) + .02, f.z); a.shade.rotation.y = f.yaw; a.shade.position.x += Math.sin(f.yaw) * .13; a.shade.position.z += Math.cos(f.yaw) * .13; a.shade.scale.set(.11, 1, .24); a.now = f; a.coat.far(8 + Math.hypot(pos.x - f.x, pos.z - f.z) * .9);
      });
      sow.coat.far(6 + far);
    },
    renew() { low = 1; turnOver = shaking = 0; for (const f of flung) { f.on = false; f.p.y = -50; } young.forEach((a, i) => { a.s = i * .9; a.root = 0; }); },
    get now() { return {low, over: turnOver, hero: young[2]?.now}; },
  };
}
const pts0 = way => { const f = way.frame(0); return [f.x, f.z]; };
