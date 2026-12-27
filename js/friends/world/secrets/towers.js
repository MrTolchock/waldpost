/* Little towers of flat stones, as walkers build them. Fuchs takes a stone from the heap, turns round with it and lays it on
   the next tower, very carefully: it rocks, and it holds. It stays there, also tomorrow. When all three are full, one stone
   more is too many, the last one tumbles down, and he can begin it anew. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, lumpy, mesh, painted, trick} from './common.js';
import {fbm, rng} from '../noise.js';

const H = [-101, -51.2], AWAY = [[-1.62, .1], [-.75, -1.45], [1.74, .1]], FULL = 7, SAVED = 'waldpost.stone-towers', FIRST = [3, 1, 0], mix = (a, b, k) => a + (b - a) * k, G = 9.4;
/** Seconds: he has the stone in his paws, has turned round, lays it down, it rocks, he is glad. */
const T = {grab: .75, up: 1.2, turn: 1.95, lay: 2.95, still: 4.7, end: 6.6, fall: 4.1, fallen: 5.6, fallEnd: 7.6};
/** The stones of a tower from below: [half its width, thickness]. */
const STONES = [[.25, .13], [.225, .1], [.205, .115], [.18, .085], [.155, .095], [.13, .075], [.1, .085], [.115, .07]];

export function stoneTowers(c) {
  const g = c.groundY, R = rng(5150), r = (a, b) => a + (b - a) * R(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
  const towers = AWAY.map(([x, z], k) => { const l = Math.hypot(x, z), X = H[0] + x, Z = H[1] + z, s = l - .78; return {k, x: X, z: Z, y: g(X, Z), stand: {x: H[0] + x / l * s, z: H[1] + z / l * s}, n: 0, stones: []}; });
  const place = {x: H[0], z: H[1] + .1, up: .5, stand: {...towers[0].stand}, touch: [[H[0], g(...H) + .2, H[1], .7], ...towers.map(t => [t.x, t.y + .4, t.z, .75])]};
  const load = () => { try { const a = JSON.parse(localStorage.getItem(SAVED)); if (Array.isArray(a) && a.length === 3 && a.every(n => Number.isInteger(n) && n >= 0 && n <= FULL)) return a; } catch { /* a new forest */ } return [...FIRST]; }, save = () => { try { localStorage.setItem(SAVED, JSON.stringify(towers.map(t => t.n))); } catch { /* then only until the game is closed */ } };
  load().forEach((n, k) => { towers[k].n = n; }); let run = null, built = false, fallen = null; const at = V(), goal = V(), q = new THREE.Quaternion(), e = new THREE.Euler();
  /** Which tower is next: the first that is not full. When all are full, the last one gets one stone too many. */
  const next = () => towers.find(t => t.n < FULL) || towers[2]; const aim = () => { Object.assign(place.stand, next().stand); };
  /** Height of the top of a tower with n stones. */
  const top = n => STONES.slice(0, n).reduce((h, s) => h + s[1], 0);
  const slab = (w, h, seed) => { const s = new THREE.SphereGeometry(1, 26, 16), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = Math.sign(y) * Math.min(1, Math.abs(y) ** .42 * 1.04), a = Math.atan2(z, x), l = Math.hypot(x, z) ** .55 * (1 + (fbm(Math.cos(a) * 1.7 + seed, Math.sin(a) * 1.7 + seed) - .5) * .5); p.setXYZ(i, Math.cos(a) * l * w, f * h / 2, Math.sin(a) * l * w * .86); } s.computeVertexNormals(); return s; };
  const TINTS = ['#9a988f', '#87857f', '#a89c86', '#8d9088', '#b1aca0'], col = new THREE.Color(), rock = (tint, seed) => (x, y, z, up) => { col.set(tint).multiplyScalar(.74 + .5 * fbm(x * 16 + seed, z * 16 + y * 40)); if (Math.sin(y * 150 + fbm(x * 6, z * 6 + seed) * 8) > .86) col.multiplyScalar(1.22); return up > .5 && fbm(x * 8 + seed * 3, z * 8) > .62 ? col.lerp(new THREE.Color('#b9bf84'), .45) : col; };
  const settle = (t, i) => { const s = t.stones[i], [, h] = STONES[i]; s.o.position.set(t.x + s.dx, t.y + top(i) + h / 2, t.z + s.dz); s.o.rotation.set(0, s.turn, 0); s.o.visible = i < t.n; };
  /** The stone in his paws: he draws it out of the heap, carries it between them and lets it down on the tower. `mid`: the middle between his paws; gives where the two take hold of it. */
  const sides = [V(), V()], grip = mid => {
    if (!run || run.fell || run.time === undefined) return null; const {t: tw, i, time: t} = run, s = tw.stones[i], [w, h] = STONES[i], f = c.scene.getObjectByName('fox'); if (!s || !f) return null;
    const yaw = f.rotation.y, sx = Math.sin(yaw), sz = Math.cos(yaw);
    if (!run.laid) { const out = ease((t - T.grab + .3) / .4), k = ease((t - T.lay + .55) / .55), y = tw.y + top(i) + h / 2; at.copy(mid); at.x += sx * .05; at.z += sz * .05; if (k > 0) at.y = Math.max(at.y, y); at.lerp(goal.set(H[0] - .1, g(H[0] - .1, H[1] + .05) + .05, H[1] + .05), 1 - out).lerp(goal.set(tw.x + s.dx, y, tw.z + s.dz), k); s.o.visible = out > 0; s.o.position.copy(at); s.o.rotation.set(0, mix(yaw, s.turn, k), Math.sin(t * 9) * .03 * out * (1 - k)); }
    const loose = ease((t - T.lay) / .35), wide = w * .92 + .045 + .08 * loose; sides.forEach((v, n) => { const side = n ? 1 : -1; v.set(at.x + sz * wide * side, at.y + .01 + .03 * loose, at.z - sx * wide * side); }); return sides;
  };
  const show = () => towers.forEach(t => t.stones.forEach((s, i) => settle(t, i)));
  return {
    kind: 'towers', reach: .5, size: .8, at: H, clear: [H[0], H[1] + .1, 2.6], places: [place],
    build(group) {
      built = true; const parts = [], stack = (x, z, list, seed) => { let y = g(x, z) - .02; list.forEach(([w, h], i) => { parts.push([slab(w, h, seed + i * 3).rotateY(seed + i * 2.1).translate(x + r(-.02, .02), y + h / 2, z + r(-.02, .02)), rock(TINTS[(i + seed) % 5], seed + i)]); y += h - .002; }); };
      // two old ones that others have built, a big stone beside them, and pebbles all round
      stack(H[0] - 1.95, H[1] - 1.85, [[.3, .16], [.27, .12], [.24, .13], [.2, .1], [.17, .11], [.13, .09], [.09, .1]], 2); stack(H[0] + 1.35, H[1] - 1.7, [[.26, .14], [.21, .12], [.17, .1], [.12, .11]], 6); stack(H[0] - 2.35, H[1] - 1.05, [[.2, .12], [.15, .1], [.1, .09]], 9);
      parts.push([lumpy(new THREE.SphereGeometry(1, 26, 18), .28, 1.5, 8).scale(.62, .4, .5).translate(H[0] + 2.3, g(H[0] + 2.3, H[1] - 1.1) + .18, H[1] - 1.1), (x, y, z, up) => { const k = rock('#94928a', 3)(x, y, z, 0); return up > .55 && fbm(x * 3, z * 3) > .45 ? k.lerp(new THREE.Color('#5f8a2f'), .85) : k; }]);
      for (let k = 0; k < 120; k++) { const a = r(0, TAU), w = 2.7 * Math.sqrt(R()), x = H[0] + Math.cos(a) * w, z = H[1] + Math.sin(a) * w * .85; if (towers.some(t => Math.hypot(t.x - x, t.z - z) < .42 || Math.hypot(t.stand.x - x, t.stand.z - z) < .3)) continue; const s = r(.02, .075); parts.push([lumpy(new THREE.IcosahedronGeometry(1, 1), .3, 2, k).scale(s * 1.3, s * .5, s).rotateY(r(0, 3)).translate(x, g(x, z) + s * .2, z), rock(TINTS[k % 5], k)]); }
      // the heap from which he takes them: flat slabs lying over each other
      for (const [x, z, w, h, y, s] of [[-.1, .05, .3, .11, 0, 1], [.24, -.1, .24, .09, 0, 2], [.05, -.22, .22, .1, .0, 3], [-.27, -.17, .19, .08, 0, 4], [.2, .2, .2, .08, 0, 5], [.02, -.04, .24, .08, .1, 6], [.1, .06, .19, .07, .175, 7]]) parts.push([slab(w, h, s * 5).rotateY(s).translate(H[0] + x, g(H[0] + x, H[1] + z) + y + h / 2 - .01, H[1] + z), rock(TINTS[s % 5], s)]);
      group.add(mesh(parts, 'stones', true));
      for (const t of towers) for (let i = 0; i < STONES.length; i++) { const [w, h] = STONES[i], o = mesh([[slab(w, h, t.k * 11 + i * 4 + 1), rock(TINTS[(t.k * 2 + i * 3) % 5], t.k + i)]], 'stone of a tower'); group.add(o); t.stones.push({o, dx: r(-.018, .018), dz: r(-.018, .018), turn: r(0, TAU), v: V(), w: V()}); } show();
    },
    start() { if (fallen) { fallen = null; show(); } const t = next(), over = towers.every(q => q.n >= FULL); run = {t, over, i: t.n, laid: false, fell: false, clicks: 0}; },
    update(t, dt, reduced) {
      const q0 = run.t, st = q0.stand, heap = Math.atan2(H[0] - st.x, H[1] - st.z), to = Math.atan2(q0.x - st.x, q0.z - st.z), end = run.over ? T.fallEnd : T.end, look = {x: 2 * (H[0] + q0.x) / 2 - st.x, z: 2 * (H[1] + q0.z) / 2 - st.z + .2, up: .15}; run.time = t; if (t > end) return null;
      const cue = (when, name, level) => { if (t >= when && t - dt < when) c.cue(name, level); };
      if (reduced) { if (!run.laid) { run.laid = true; if (run.over) { run.t.n = 0; } this.fresh(); c.cue('knock', .4); } return {state: trick('squat', t / end), yaw: to, look, tight: .8}; }
      cue(T.grab, 'pawstone', .8); cue(T.lay, 'stone', .5); const high = (top(run.i) + STONES[run.i][1]) / 1.72;
      if (t < T.lay + .1) return {state: trick('stack', {low: ease(t / T.grab) * (1 - ease((t - T.grab - .05) / .45)), hold: ease(t / T.grab), carry: ease((t - T.grab) / .45) * (1 - ease((t - T.turn - .15) / .7)), place: ease((t - T.turn - .15) / .7), high, hush: 0, glad: 0, laugh: 0, grip}), yaw: t < T.up ? heap : heap + (Math.atan2(Math.sin(to - heap - .001), Math.cos(to - heap - .001))) * ease((t - T.up) / (T.turn - T.up)), pos: st, look, tight: .8};
      const calm = run.over ? T.fall : T.still, hush = ease((t - T.lay) / .4) * (1 - ease((t - calm) / .25)), glad = run.over ? 0 : ease((t - T.still - .1) / .3) * (1 - ease((t - T.end + .35) / .35)), laugh = run.over ? ease((t - T.fallen) / .4) * (1 - ease((t - T.fallEnd + .4) / .4)) : 0;
      return {state: trick('stack', {low: 0, hold: 1 - ease((t - T.lay) / .35), carry: 0, place: 1 - ease((t - T.lay - .1) / .4), high, hush, glad, laugh, grip, over: run.over ? 1 : 0, start: run.over ? ease((t - T.fall) / .15) * (1 - ease((t - T.fall - .7) / .4)) : 0}), yaw: glad || laugh ? mix(to, .1, .6 * Math.max(glad, laugh)) : to, pos: st, look, tight: .8};
    },
    /** Without movement: the stone simply lies there; a full tower begins again. */
    fresh() { const t = run.t; t.n++; save(); show(); },
    /** It lies: that counts, also when the child walks on before he is glad. */
    keep() { const t = run.t; if (!run.over) { t.n++; settle(t, t.n - 1); save(); } },
    stop() { if (run) { if (!fallen) show(); } run = null; aim(); },
    idle(dt, time, pos, {reduced}) {
      if (fallen) { this.tumble(dt, fallen); if (!run && Math.hypot(pos.x - H[0], pos.z - H[1]) > 14) { fallen = null; show(); } }
      if (!run) { aim(); return; } if (reduced) return; const {t: tw, i, time: t} = run, s = tw.stones[i]; if (t === undefined) return;
      if (!run.laid) { if (t >= T.lay) { run.laid = true; this.keep(); } return; }
      const q = t - T.lay; if (!run.over || t < T.fall) { // the whole tower rocks a little, the upper stones more than the lower ones
        const amp = run.over ? .012 + .055 * ease(q / (T.fall - T.lay)) : .05 * Math.exp(-q * 1.7) * (.5 + i / 9), n = i + 1; for (let k = 0; k < n; k++) { const st = tw.stones[k], u = (k + 1) / n, a = Math.sin(q * 8.5 - k * .35) * amp * u; settle(tw, k); st.o.visible = true; st.o.position.x += a * top(k) * .9; st.o.rotation.z = -a * (k ? 1 : 0) * .7; if (k) st.o.position.y += Math.abs(a) * STONES[k][0] * .35; } const beat = Math.floor(q * 8.5 / Math.PI); if (beat > run.clicks && amp > .008) { run.clicks = beat; c.cue('step-rock', Math.min(1, amp * 16)); } return; }
      if (!run.fell) { run.fell = true; const side = Math.atan2(tw.x - tw.stand.x, tw.z - tw.stand.z); tw.stones.forEach((st, k) => { const a = side + r(-.9, .9), h = top(k); st.v.set(Math.sin(a) * h * r(.9, 1.7), r(0, .5), Math.cos(a) * h * r(.9, 1.7)); st.w.set(r(-5, 5), 0, r(-5, 5)); st.rest = k === 0; }); fallen = tw; tw.n = 1; save(); c.cue('stone', 1); }
    },
    /** The stones of the tower that fell: they drop, knock against each other and stay lying until he builds on or is far away. */
    tumble(dt, tw) {
      for (const [k, st] of tw.stones.entries()) if (!st.rest) { st.v.y -= G * dt; st.o.position.addScaledVector(st.v, dt); st.o.rotation.x += st.w.x * dt; st.o.rotation.z += st.w.z * dt; const y = g(st.o.position.x, st.o.position.z) + STONES[k][1] / 2, near = Math.hypot(st.o.position.x - tw.x, st.o.position.z - tw.z) < STONES[0][0] * .8 ? tw.y + STONES[0][1] + STONES[k][1] / 2 : y; if (st.o.position.y < near) { st.o.position.y = near; if (st.v.y < -.7) { c.cue(k % 2 ? 'stone' : 'knock', Math.min(.7, -st.v.y * .2)); st.v.y *= -.22; st.v.x *= .6; st.v.z *= .6; st.w.multiplyScalar(.5); } else if (near > y + .02) { st.v.set(Math.sin(k * 2.4) * .8, .3, Math.cos(k * 2.4) * .8); } else { st.v.set(0, 0, 0); const d = Math.min(1, dt * 14), flat = v => Math.round(v / Math.PI) * Math.PI; st.o.rotation.x += (flat(st.o.rotation.x) - st.o.rotation.x) * d; st.o.rotation.z += (flat(st.o.rotation.z) - st.o.rotation.z) * d; st.w.set(0, 0, 0); } } }
    },
    renew() { fallen = null; FIRST.forEach((n, k) => { towers[k].n = n; }); if (built) show(); aim(); },
    /** Development and tests: how many stones lie on each. */
    get now() { return {counts: towers.map(t => t.n), stand: place.stand}; }, set now(counts) { fallen = null; counts.forEach((n, k) => { towers[k].n = n; }); if (built) show(); aim(); },
  };
}
