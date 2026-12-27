/* The giant boulder in the north-west: a block of gneiss that the glacier left there. Fuchs hops up it from ledge to ledge,
   looks out over the wood, sits down and slides along the mossy hollow on its front, into the leaves. The shape of the
   rock is one function of the place (`rock`); what one sees, where he stands and how fast he slides all come from it. */
import {THREE} from '../../../scene/materials.js';
import {AUTUMN, TAU, ease, leaf, lumpy, mesh, painted, part, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const G = 9.4, C = [-86.5, -78.8], HIGH = 2.55, WIDE = [2.75, 2.15], mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** The slide: where it begins on top, its direction, how long it is, how steep at most, how wide; GRIP: moss holds, LEAVES: leaves hold more. */
const TOP = [.05, -.3], WAY = -.66, D = [Math.sin(WAY), Math.cos(WAY)], LONG = 4.3, BROAD = .5, GRIP = .37, LEAVES = .62;
/** The way up from the right: the loose block, then two ledges in the rock [x, z, height over the ground there or in the middle]. */
const FOOT = [4.15, 1.05], BLOCK = [3.05, .75], LEDGES = [[2.02, .1, 1.45], [1.05, -.2, 2.02]];
/** Flat faces where the rock has split: [direction, how far out, how steep]. */
const FACES = [[1.25, 2.02, 2.6], [.55, 2.25, 3.1], [2.05, 1.5, .62], [-.35, 1.7, .5], [-1.5, 1.75, 2.2], [3.0, 2.3, 2.4], [-2.4, 2.15, 1.7], [.95, 1.35, .42]];
const HOP = .95, AIR = [.24, .8], LOOK = 1.9, SEAT = .75, JOY = 1.9, SOFT = .06;   // SOFT: his seat's fur is that thick

export function giantBoulder(c) {
  const g = c.groundY, y0 = g(...C), at = (x, z) => [C[0] + x, C[1] + z], R = rng(404), r = (a, b) => a + (b - a) * R();
  // the slide's height at each centimetre of its length: flat, ever steeper, and flat again where it runs out on the ground
  const [ex, ez] = at(TOP[0] + D[0] * LONG, TOP[1] + D[1] * LONG), drop = HIGH - (g(ex, ez) - y0) - .02, N = 430, slope = s => ease((s - .35) / .9) * (1 - ease((s - 3.1) / 1.1)), chute = new Float32Array(N + 1); let sum = 0; for (let i = 0; i < N; i++) sum += slope((i + .5) / N * LONG); { let y = HIGH; for (let i = 0; i <= N; i++) { chute[i] = y; y -= slope((i + .5) / N * LONG) / sum * drop; } }
  const along = s => { const k = clamp(s / LONG) * N, i = Math.min(N - 1, Math.floor(k)); return mix(chute[i], chute[i + 1], k - i); };
  const steep = s => Math.atan2(along(s - .1) - along(s + .1), .2);
  /** Height of the rock over the ground in its middle, at (x, z) from there. */
  function rock(x, z) {
    const a = Math.atan2(z, x), R0 = 1 + (fbm(Math.cos(a) * 1.3 + 4, Math.sin(a) * 1.3 + 9) - .5) * .42, q = Math.hypot(x / WIDE[0], z / WIDE[1]) / R0;
    let h = q < 1 ? HIGH * (1 - q ** 4.4) ** .5 * (1 + .05 * x / WIDE[0]) : -(q - 1) * 7;
    h += (fbm(x * .8 + 3, z * .8 + 1) - .5) * .7 * clamp((1.05 - q) * 5) + (fbm(x * 2.3, z * 2.3 + 7) - .5) * .22;
    for (const [w, out, m] of FACES) h = Math.min(h, HIGH * .86 - (x * Math.cos(w) + z * Math.sin(w) - out * .72) * m + (fbm(x * 3 + w, z * 3) - .5) * .12);
    // breaks in the rock: here and there it steps down
    const crack = Math.abs(fbm(x * .9 + 11, z * .9 + 5) - .5); h -= .16 * clamp(1 - crack / .03) * clamp(h);
    const s = (x - TOP[0]) * D[0] + (z - TOP[1]) * D[1], d = Math.abs((x - TOP[0]) * D[1] - (z - TOP[1]) * D[0]);
    if (s > -.5 && s < LONG + .4) { const y = along(s) + .22 * Math.min(d, BROAD) ** 2, cut = y + Math.max(0, d - BROAD) * 1.9 + clamp(-s) * 2, ton = y - Math.max(0, d - BROAD * .9) ** 1.4 * 3.4 - Math.max(0, s - LONG + .3) * 2; h = Math.max(Math.min(h, cut), ton); }
    for (const [lx, lz, ly] of LEDGES) { const k = 1 - ease((Math.hypot(x - lx, z - lz) - .4) / .24); h = mix(h, ly + (fbm(x * 5, z * 5) - .5) * .03, k); } { const k = 1 - ease((Math.hypot(x - TOP[0], z - TOP[1]) - .42) / .3); h = mix(h, HIGH, k); }
    return h;
  }
  const blockTop = g(...at(...BLOCK)) + .54, foot = {x: C[0] + FOOT[0], z: C[1] + FOOT[1]}, place = {x: C[0] - .3, z: C[1] + .9, up: 1.2, stand: foot, touch: [[C[0], y0 + 1.6, C[1], 1.9], [C[0] - 1.5, y0 + .9, C[1] + 1, 1.5], [C[0] + 2, y0 + .9, C[1] + .3, 1.3]]};
  const stops = [[...at(...BLOCK), blockTop], ...LEDGES.map(([x, z, y]) => [...at(x, z), y0 + y]), [...at(...TOP), y0 + HIGH]].map(([x, z, y]) => ({x, z, y})); let run = null, leaves = null; const flown = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  /** How far his knees give in the trick `hopin`: his feet stay on the stone meanwhile. */
  const knees = u => { const bell = (v, a, b) => ease(v / a) * (1 - ease((v - b) / (1 - b))); return 1.72 * (.06 * bell(u / .3, .5, .75) + .07 * bell((u - .8) / .2, .2, .5)); };
  const lay = () => { flown.forEach(f => { f.p.copy(f.home); f.v.set(0, 0, 0); f.e.set(f.tilt, f.turn, 0); f.on = false; }); draw(); }, draw = () => { flown.forEach((f, i) => leaves.setMatrixAt(i, M.compose(f.p, Q.setFromEuler(f.e), ONE))); leaves.instanceMatrix.needsUpdate = true; };
  return {
    kind: 'boulder', reach: .5, size: 1.4, at: C, clear: [C[0] - .6, C[1] + .6, 4.3], places: [place], rock, solids: null,
    build(group) {
      const n = 220, rows = 66, pos = [], idx = [], parts = [], col = new THREE.Color(), grey = new THREE.Color('#a3a199'), dark = new THREE.Color('#7f7d78'), warm = new THREE.Color('#b3a58d'), moss = new THREE.Color('#5f8a2f'), deep = new THREE.Color('#41691f'), lichen = new THREE.Color('#c3c98a');
      for (let j = 0; j < n; j++) { // the edge lies where the rock goes into the ground
        const a = j / n * TAU, ca = Math.cos(a), sa = Math.sin(a); let e = .6; for (let q = 5.4; q > .6; q -= .03) if (rock(ca * q, sa * q) > g(...at(ca * q, sa * q)) - y0 - .22) { e = q + .05; break; }
        // rows at even distances along the surface, so that the steep sides are as fine as the top
        const M = 180, len = [0], ys = [rock(0, 0)]; for (let k = 1; k <= M; k++) { const q = e * k / M; ys.push(k === M ? g(...at(ca * q, sa * q)) - y0 - .3 : rock(ca * q, sa * q)); len.push(len[k - 1] + Math.hypot(e / M, ys[k] - ys[k - 1])); }
        for (let i = 0, k = 1; i < rows; i++) { const l = len[M] * i / (rows - 1); while (k < M && len[k] < l) k++; const f = clamp((l - len[k - 1]) / (len[k] - len[k - 1] || 1)), q = e * (k - 1 + f) / M, y = mix(ys[k - 1], ys[k], f), steep = clamp(Math.abs(ys[k] - ys[k - 1]) / (e / M) - 1.1);
          // on the steep sides the roughness goes in and out, which a height alone cannot do; not where he slides or steps
          const x = ca * q, z = sa * q, s = (x - TOP[0]) * D[0] + (z - TOP[1]) * D[1], d = Math.abs((x - TOP[0]) * D[1] - (z - TOP[1]) * D[0]), free = (s > -.4 ? clamp((d - BROAD - .1) * 3) : 1) * (x > .5 && z > -.95 && z < 1.1 ? 0 : 1), out = Math.min(1, steep) * free * ((fbm(a * 5 + 3, y * 2.6) - .5) * .42 + (Math.round(fbm(a * 3, y * 3.4 + 7) * 7) / 7 - .5) * .3);
          pos.push(C[0] + x + ca * out, y0 + y, C[1] + z + sa * out); }
      }
      for (let j = 0; j < n; j++) for (let i = 0; i < rows - 1; i++) { const a = j * rows + i, b = (j + 1) % n * rows + i; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      pos.push(C[0], y0 - .6, C[1]); for (let j = 0; j < n; j++) idx.push(j * rows + rows - 1, (j + 1) % n * rows + rows - 1, n * rows);   // closed below, so that one can measure what is inside
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals();
      const stone = (x, y, z, up, slide = true) => {
        const u = x - C[0], w = z - C[1], f = fbm(u * 1.4 + 3, w * 1.4 + y * 1.1), band = Math.sin((y * 5 + u * 1.3 - w * .8 + fbm(u, w) * 5) * 2.2), grain = fbm(u * 19 + y * 23, w * 19);
        col.copy(grey).lerp(dark, clamp((f - .4) * 2.6)).lerp(warm, clamp((fbm(u * .9 + 8, w * .9 + y) - .55) * 3)).multiplyScalar(.74 + .5 * grain + .07 * band); if (band > .93) col.lerp(new THREE.Color('#dcd8cd'), .5);
        if (fbm(u * 5.5 + 20, w * 5.5 + y * 5) > .66) col.lerp(lichen, .5);
        const s = (u - TOP[0]) * D[0] + (w - TOP[1]) * D[1], d = Math.abs((u - TOP[0]) * D[1] - (w - TOP[1]) * D[0]), run = slide && s > .3 ? clamp((BROAD + .22 - d + (fbm(u * 3.2, w * 3.2 + y * 2) - .5) * 1.5 + (fbm(u * 11, w * 11) - .5) * .5) * 4.5) : 0;
        const k = Math.max(run, clamp((up - .62) * 3) * clamp((fbm(u * 1.5 + 2, w * 1.5 + 6) - .4) * 5) * clamp(1.4 - 1.4 * (s < .6 && Math.hypot(u - TOP[0], w - TOP[1]) < .5)), clamp(.35 - (y - g(x, z))) * 2.2 * clamp((fbm(u * 3, w * 3 + 3) - .3) * 3));
        const green = moss.clone().lerp(deep, clamp((fbm(u * 7, w * 7 + y * 6) - .35) * 2)).multiplyScalar(.76 + .5 * fbm(u * 31, w * 31 + y * 20)); if (run) green.lerp(new THREE.Color('#7b7a3c'), clamp(1 - d / .34) * clamp(s - .5) * (.25 + .5 * fbm(u * 9, w * 5))); return col.lerp(green, k * .96);
      };
      { const v = q.attributes.position, m = q.attributes.normal, tint = new Float32Array(v.count * 3); for (let i = 0; i < v.count; i++) stone(v.getX(i), v.getY(i), v.getZ(i), m.getY(i)).toArray(tint, i * 3); q.setAttribute('color', new THREE.BufferAttribute(tint, 3)); const m0 = new THREE.Mesh(q, painted()); m0.name = 'giant boulder'; m0.castShadow = m0.receiveShadow = true; group.add(m0); }
      // the block that lies against it, and smaller ones that broke off
      const loose = (x, z, w, h, d, top, seed, yaw) => { const [X, Z] = at(x, z), b = new THREE.SphereGeometry(1, 34, 22), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * Math.abs(v) ** .5; let a = f(p.getX(i)), y = f(p.getY(i)), k = f(p.getZ(i)); const l = 1 + (fbm(a * 1.6 + seed, k * 1.6 + y) - .5) * .4; a *= l; k *= l; if (y > .8) y = .8 + (y - .8) * .25; p.setXYZ(i, a * w, y * h / .85, k * d); } b.computeVertexNormals(); b.rotateY(yaw).translate(X, top - h, Z); parts.push([b, (a, y, e, up) => stone(a, y, e, up, false)]); };
      loose(...BLOCK, .5, .42, .46, blockTop, 3, .4); for (const [x, z, s, seed] of [[-3.3, -.9, .42, 7], [2.7, 1.75, .26, 11], [3.6, -.8, .34, 13], [-3.75, -.25, .2, 17], [.9, 2.65, .2, 19]]) loose(x, z, s, s * .7, s * .85, g(...at(x, z)) + s * .8, seed, seed);
      // cushions of moss along the edges of the slide
      for (let k = 0; k < 130; k++) { const s = r(.5, LONG + .25), side = R() < .5 ? -1 : 1, d = side * (BROAD + r(.02, .34)), x = TOP[0] + D[0] * s + D[1] * d, z = TOP[1] + D[1] * s - D[0] * d, [X, Z] = at(x, z), w = r(.03, .085), y = Math.max(y0 + rock(x, z), g(X, Z)); parts.push([lumpy(new THREE.SphereGeometry(1, 12, 8), .35, 2.5, k).scale(w, w * .7, w * .9).translate(X, y, Z), (a, b, e, up) => new THREE.Color('#4d7a24').lerp(new THREE.Color('#8aac40'), clamp(up) * .75).multiplyScalar(.75 + .5 * fbm(a * 45, e * 45 + b * 30))]); }
      // polypody and grass where a little earth has gathered, away from where he goes
      for (let k = 0; k < 34; k++) { const a = r(0, TAU), q = r(.7, 1.9), x = Math.cos(a) * q, z = Math.sin(a) * q * .8, s = (x - TOP[0]) * D[0] + (z - TOP[1]) * D[1], d = Math.abs((x - TOP[0]) * D[1] - (z - TOP[1]) * D[0]); if (s > -.6 && d < 1 || x > .2 && z > -.85 && z < .8 || rock(x, z) < 1) continue; const [X, Z] = at(x, z), Y = y0 + rock(x, z) - .02;
        for (let m = 0; m < 4; m++) { const b = r(0, TAU), l = r(.16, .3), tip = [X + Math.cos(b) * l * .8, Y + l * .7, Z + Math.sin(b) * l * .8], mid = [X + Math.cos(b) * l * .4, Y + l * .75, Z + Math.sin(b) * l * .4]; parts.push([twig([[X, Y, Z], mid, tip], .006, .002, 3), '#4f7a2c']); for (let v = 1; v < 7; v++) { const e = v / 7, px = mix(X, tip[0], e), pz = mix(Z, tip[2], e), py = Y + l * (1.5 * e - .8 * e * e), w = l * .24 * (1.1 - e); for (const side of [-1, 1]) parts.push([new THREE.SphereGeometry(1, 5, 4).scale(w, .004, .014).rotateY(-b + Math.PI / 2).translate(px - Math.sin(b) * side * w, py, pz + Math.cos(b) * side * w), v % 2 ? '#6f9d3c' : '#5f8d34']); } } }
      group.add(mesh(parts, 'stones at the boulder', true));
      // the leaves at the end of the slide
      leaves = new THREE.InstancedMesh(leaf(.17, .62, .2), painted(), 64); leaves.name = 'leaves at the slide'; leaves.frustumCulled = false; for (let k = 0; k < 64; k++) { const s = LONG + .15 + r(0, 1.7), d = r(-.75, .75), x = TOP[0] + D[0] * s + D[1] * d, z = TOP[1] + D[1] * s - D[0] * d, [X, Z] = at(x, z); flown.push({home: new THREE.Vector3(X, g(X, Z) + .012 + r(0, .02), Z), p: new THREE.Vector3(), v: new THREE.Vector3(), e: new THREE.Euler(), tilt: r(-.12, .12), turn: r(0, TAU), on: false}); leaves.setColorAt(k, new THREE.Color(AUTUMN[k % AUTUMN.length])); } group.add(leaves); lay();
    },
    start(p, x, z) { run = {x, z, spot: {x, z}, landed: 0, s: 0, v: 0, end: 0}; },
    update(t, dt, reduced) {
      const way = [{x: run.x, z: run.z, y: g(run.x, run.z)}, ...stops], n = stops.length, up = n * HOP, sit = up + LOOK, go = sit + SEAT, aim = (x, z, up) => { const p = run.spot; return {x: 2 * x - p.x, z: 2 * z - p.z, up}; }, view = aim(C[0] - .7, C[1] + 1.2, .5), top = stops[n - 1];
      if (reduced) return t > 2.6 ? null : {state: trick('gaze', t / 2.6), yaw: Math.atan2(C[0] - run.x, C[1] - run.z)};
      if (t < up) { const i = Math.min(n - 1, Math.floor(t / HOP)), u = t / HOP - i, a = way[i], b = way[i + 1], k = part(u, ...AIR), done = i + (u >= AIR[1] ? 1 : 0); if (done > run.landed) { run.landed = done; c.cue('pawstone', .9); c.puff(b.x, b.y, b.z, 2); }
        return {state: trick('hopin', u), yaw: Math.atan2(b.x - a.x, b.z - a.z), at: {x: mix(a.x, b.x, k), y: mix(a.y, b.y, ease(k * 1.7)) + Math.sin(k * Math.PI) * .34 + knees(u), z: mix(a.z, b.z, k)}, flat: true, look: view, tight: .1}; }
      if (t < sit) return {state: trick('gaze', (t - up) / LOOK), yaw: WAY + .5 * Math.sin((t - up) / LOOK * TAU) * ease((t - up) * 2), at: top, flat: true, look: view, tight: .15};
      if (t < go) return {state: trick('mossride', {k: ease((t - sit) / .5), tilt: 0, glee: 0, push: t - sit}), yaw: WAY, at: {...top, y: top.y + SOFT * ease((t - sit) / .4)}, flat: true, look: view, tight: .15};
      // his own weight pulls him down the hollow, the moss holds him back a little; in the leaves he comes to rest
      if (!run.end) { if (!run.s) { run.v = .75; c.cue('glide', 1); } for (let left = dt; left > 1e-5; left -= .004) { const h = Math.min(.004, left), a = steep(run.s); run.v += (G * Math.sin(a) - (run.s > LONG - .3 ? LEAVES : GRIP * (run.s < 1 ? .3 : 1)) * G * Math.cos(a) - .22 * run.v * Math.max(0, run.v - 1)) * h; if (run.v < .5 && run.s < 1.3) run.v = .5; run.s += run.v * h; if (run.v <= .03) { run.end = t; break; } } if (run.s > LONG - .1 && !run.leaves) { run.leaves = true; c.cue('rustle', 1.2); this.fling(); } }
      const s = run.s, x = C[0] + TOP[0] + D[0] * s, z = C[1] + TOP[1] + D[1] * s, on = s < LONG ? Math.max(y0 + along(s), g(x, z)) : g(x, z), spot = {x, y: on + SOFT * (run.end ? 1 - ease((t - run.end) / .6) : 1), z}, q = run.end ? t - run.end : 0; if (run.end) run.spot = spot; if (q > .7 + JOY) return null;
      const look = aim(mix(C[0] - .7, x, .8), mix(C[1] + 1.2, z, .8) + .2, .3), foot = {x, z};
      if (q > .7) return {state: {action: 'gesture', gesture: 'cheer', u: part(q, .7, .7 + JOY)}, yaw: .1, at: null, pos: foot, look, tight: .3};
      return {state: trick('mossride', {k: 1 - ease(q / .7), tilt: this.tilt(s) * (run.end ? 1 - ease((t - run.end) / .5) : 1), glee: run.glee = (run.glee || 0) + (clamp(run.v / 2.2) * (run.end ? 0 : 1) - (run.glee || 0)) * Math.min(1, dt * 9), push: t - sit}), yaw: WAY, at: spot, flat: true, pos: run.end ? foot : undefined, look, tight: .2};
    },
    /** How steep it is under him; he is long, so it is what lies behind him that counts. */
    tilt(s) { return Math.atan2(along(s - .55) - along(s + .1), .65); },
    fling() { for (const f of flown) { f.on = true; const s = (f.p.x - C[0] - TOP[0]) * D[0] + (f.p.z - C[1] - TOP[1]) * D[1] - LONG, d = (f.p.x - C[0] - TOP[0]) * D[1] - (f.p.z - C[1] - TOP[1]) * D[0]; f.wait = Math.max(0, s / 3); f.v.set(D[0] * r(.4, 1.8) + D[1] * d * r(.8, 2.4), r(.9, 2.4), D[1] * r(.4, 1.8) - D[0] * d * r(.8, 2.4)); } },
    stop() { run = null; },
    idle(dt) { let any = false; for (const f of flown) if (f.on) { any = true; if ((f.wait -= dt) > 0) continue; f.v.y -= 3.2 * dt; f.v.multiplyScalar(1 - 1.5 * dt); f.p.addScaledVector(f.v, dt); f.e.x += f.v.y * 3 * dt; f.e.y += dt * 2; f.e.z += dt * f.v.x * 2; const y = g(f.p.x, f.p.z) + .014; if (f.p.y < y) { f.p.y = y; f.on = false; f.e.x = f.tilt; f.e.z = 0; } } if (any) draw(); },
    renew() { lay(); },
    get now() { return run && {s: run.s, v: run.v, end: run.end}; },
  };
}
