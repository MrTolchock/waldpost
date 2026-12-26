/* An old dry-stone wall in the wood behind Waldkauz, as farmers built them on the pastures of the Jura; its eastern end has
   fallen down. Fuchs jumps up and balances along it. One stone on top is loose and rocks below his feet. On a flat stone at its
   foot a wall lizard basks: when he comes it darts up the wall into a crack, and looks out again when all is quiet. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, leaf, lumpy, mesh, painted, part, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const G = 9.4, WALL = {x: 101, z: 2.9, from: -2.45, to: 1.7, high: .6, deep: .25}, AWAY = 1.2, LOOSE = {x: .42, half: .3}, BASK = [101.42, 3.84], CRACK = {x: 100.42, y: .362};
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* The lizard's shape from the snout (0) to the tip of its tail (1): half width and half height (m, over LONG). */
const LONG = .6, FAT = 1.4, RINGS = 46, SIDES = 14, WIDE = [[0, .004], [.02, .0105], [.055, .017], [.085, .0185], [.12, .0155], [.16, .017], [.24, .0225], [.32, .021], [.385, .0155], [.43, .0125], [.6, .0082], [.85, .0038], [1, .0008]], TALL = [[0, .0035], [.025, .0085], [.06, .0135], [.09, .0145], [.12, .012], [.17, .0125], [.25, .015], [.34, .014], [.4, .011], [.6, .0075], [.85, .0036], [1, .0008]];
const along = (list, u) => { let i = 1; while (i < list.length - 1 && list[i][0] < u) i++; const [a, p] = list[i - 1], [b, q] = list[i], k = clamp((u - a) / (b - a)); return p + (q - p) * k * k * (3 - 2 * k); };

export function stoneWall(c) {
  const g = c.groundY, V = (x, y, z) => new THREE.Vector3(x, y, z), gw = x => g(x, WALL.z), top = Math.max(g(WALL.x + WALL.from, WALL.z), g(WALL.x, WALL.z), g(WALL.x + WALL.to, WALL.z)) + WALL.high, a = WALL.x + WALL.from, b = WALL.x + WALL.to, stand = {x: a - AWAY, z: WALL.z};
  const place = {x: WALL.x - .3, z: WALL.z, up: .5, stand, touch: [-1.9, -.7, .5, 1.7].map(d => [WALL.x + d, top - .25, WALL.z, .75])}, yb = g(...BASK) + .11, face = WALL.z + WALL.deep + .012, yc = gw(CRACK.x) + (top - gw(CRACK.x) - WALL.high) * .7 + CRACK.y;
  let loose = null, rock = 0, rockV = 0, run = null, skin = null, legs = [], eyes = null, shade = null, s = 0, state = 'bask', wait = 0, gait = 0, moved = 0, turn = 0, wantTurn = 0, nextLook = 1;

  // The lizard's round: from the flat stone over the ground, up the wall, into the crack, and out of it again and back to its place in the sun. [x, y, z, how far its back faces up (1) or out of the wall (0)]
  const X = CRACK.x, gy = (x, z, h) => [x, g(x, z) + h, z], stoneAt = (x, z) => [BASK[0] + x, yb, BASK[1] + z, 1];
  const ROUND = [stoneAt(0, 0), stoneAt(.05, -.07), stoneAt(-.02, -.14), stoneAt(-.2, -.17), [BASK[0] - .42, yb - .03, BASK[1] - .22, 1], [...gy(X + .3, 3.42, .02), 1], [...gy(X + .15, 3.26, .035), .75], [X + .05, yc - .2, face + .006, .08], [X + .015, yc - .08, face, 0], [X, yc - .012, face - .03, .3], [X, yc, face - .14, 1], [X, yc, face - .4, 1], [X - .15, yc, face - .4, 1], [X - .15, yc, face - .14, 1], [X - .15, yc - .008, face - .02, .5], [X - .15, yc - .07, face + .002, 0], [X - .12, yc - .2, face + .006, .1], [...gy(X, 3.3, .03), .85], [...gy(X + .2, 3.62, .02), 1], [BASK[0] - .62, yb - .05, BASK[1] - .02, 1], stoneAt(-.45, .04), stoneAt(-.28, .02), stoneAt(-.12, -.015)];
  const path = new THREE.CatmullRomCurve3(ROUND.map(p => V(p[0], p[1], p[2])), true, 'centripetal'); path.arcLengthDivisions = 600; const len = path.getLength(), n = ROUND.length;
  const where = ROUND.map(p => { let best = 0, d = 9; const q = V(), t = V(p[0], p[1], p[2]); for (let i = 0; i < 800; i++) { path.getPointAt(i / 800, q); const e = q.distanceTo(t); if (e < d) { d = e; best = i / 800 * len; } } return best; }), HOME = 0, IN = where[13] - .03, PEEK = where[14] + .035;
  const upAt = q => { q = ((q % len) + len) % len; let i = 0; while (i < n - 1 && where[i + 1] <= q) i++; const e = i === n - 1 ? len : where[i + 1]; return mix(ROUND[i][3], ROUND[(i + 1) % n][3], clamp((q - where[i]) / Math.max(1e-4, e - where[i]))); }, at = (q, o) => path.getPointAt((((q / len) % 1) + 1) % 1, o);

  /** A leap from height y0 to y1 with `up` m/s at the start: how long it lasts, and the height after q seconds. */
  const leap = (y0, y1, up) => ({air: (up + Math.sqrt(up * up + 2 * G * (y0 - y1))) / G, y: q => y0 + up * q - G / 2 * q * q});
  return {
    kind: 'wall', reach: 1.2, size: .8, at: [WALL.x, WALL.z], clear: [BASK[0] - .35, BASK[1] - .2, .95], places: [place],
    build(group) {
      const R = rng(207), r = (p, q) => p + (q - p) * R(), col = new THREE.Color(), lime = new THREE.Color('#cfc6ae'), warm = new THREE.Color('#b9a27c'), grey = new THREE.Color('#918d82'), moss = new THREE.Color('#728a36'), lichen = new THREE.Color('#d9a93f'), white = new THREE.Color('#e9e6d8'), parts = [];
      /** One stone, w × h × d, its middle at (x, y, z): a block with worn corners. flat: its upper side is level. */
      const stone = (x, y, z, w, h, d, k, yaw = 0, lean = 0, flat = false) => { const q = new THREE.SphereGeometry(1, 18, 12), p = q.attributes.position, tint = R(), e = .34 + .16 * R(); for (let i = 0; i < p.count; i++) { let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const f = 1 + (fbm(X * 1.4 + k, Z * 1.4 + Y + k * 2) - .5) * .26; X = Math.sign(X) * Math.abs(X) ** e * f; Y = Math.sign(Y) * Math.abs(Y) ** (e * .85) * (flat && Y > 0 ? 1 : f); Z = Math.sign(Z) * Math.abs(Z) ** e * f; p.setXYZ(i, X * w / 2, Y * h / 2 + (fbm(X * 3 + k, Z * 3 + k) - .5) * (flat && Y > 0 ? .008 : .03), Z * d / 2); }
        q.rotateZ(lean).rotateY(yaw).translate(x, y, z); q.computeVertexNormals(); return [q, (X, Y, Z, up) => { const m = fbm(X * 4 + k, Z * 4 + Y * 5), f = fbm(X * 23, Y * 23 + Z * 23); col.copy(lime).lerp(warm, tint * .8).lerp(grey, clamp((m - .4) * 2.2)).multiplyScalar(.66 + .62 * f); const l = fbm(X * 9 + 31, Z * 9 + Y * 9); if (l > .63) col.lerp(l > .7 ? lichen : white, .62); return col.lerp(moss, clamp((up - .35) * 1.5) * clamp((fbm(X * 1.9 + 4, Z * 5 + 1) - .47) * 7)); }]; };
      // three courses on each other, no joint over a joint, and flat stones on top. At the eastern end they end one before the other.
      const rows = [[.0, .2, WALL.to + 1.0], [.19, .17, WALL.to + .55], [.35, .15, WALL.to + .2]], cap = .115; let k = 1;
      for (const [y, h, to] of rows) { let x = WALL.from + (k % 2 ? -.02 : .06); while (x < to) { const w = Math.min(r(.24, .52), to - x + .1), X = WALL.x + x + w / 2, base = gw(X) - (y ? 0 : .06), lift = (top - gw(X) - WALL.high) * (y / .5); // the courses follow the ground below and are level on top
          const crack = y > .3 && Math.abs(X - CRACK.x) < w / 2 + .03, D = WALL.deep * 2 + r(-.03, .03); if (!crack) parts.push(stone(X, base + lift + y + h / 2 + (y ? 0 : .03), WALL.z + r(-.012, .012), w * 1.03, (h + (y ? 0 : .06)) * 1.08, D, k)); else { const l = CRACK.x - .22 - (X - w / 2); if (l > .06) parts.push(stone(X - w / 2 + l / 2, base + lift + y + h / 2, WALL.z, l * 1.05, h * 1.08, D, k)); const q = X + w / 2 - (CRACK.x + .07); if (q > .06) parts.push(stone(X + w / 2 - q / 2, base + lift + y + h / 2, WALL.z, q * 1.05, h * 1.08, D, k)); }
          x += w; k++; } k++; }
      // darkness in the crack
      parts.push([new THREE.BoxGeometry(.42, .16, .3).translate(CRACK.x - .08, yc + .02, WALL.z - .04), '#1d1712'], [new THREE.BoxGeometry((WALL.to - WALL.from) - .2, WALL.high - .16, .34).translate(WALL.x + (WALL.to + WALL.from) / 2, top - WALL.high / 2 - .06, WALL.z - .02), '#3a3026']);
      let x = WALL.from - .06; const lid = (x, w) => parts.push(stone(WALL.x + x + w / 2, top - cap / 2, WALL.z, w * 1.02, cap, WALL.deep * 2 + r(.05, .1), k++, 0, 0, true)); while (x < LOOSE.x - LOOSE.half - .02) { const w = Math.min(r(.36, .6), LOOSE.x - LOOSE.half - x); lid(x, w < .2 ? .2 : w); x += w; } x = LOOSE.x + LOOSE.half; while (x < WALL.to - .02) { const w = Math.min(r(.36, .6), WALL.to + .06 - x); lid(x, w); x += w; }
      // what has fallen down lies behind it and at its end
      for (const [X, Z, w, h, d] of [[2.35, -.62, .4, .2, .3], [2.9, -.35, .3, .17, .26], [1.6, -.75, .34, .15, .28], [3.05, -.95, .22, .13, .2], [-1.9, -.7, .3, .15, .24], [2.55, .58, .24, .12, .2]]) parts.push(stone(WALL.x + X, g(WALL.x + X, WALL.z + Z) + h * .36, WALL.z + Z, w, h, d, k++, r(0, 3), r(-.2, .2)));
      // the flat stone in the sun
      parts.push(stone(BASK[0] - .22, yb - .075, BASK[1] - .03, .84, .15, .5, k++, .1, 0, true));
      // moss cushions, grass at the foot, wall-rue in the joints, stonecrop on top
      for (let i = 0; i < 46; i++) { const X = WALL.x + r(WALL.from, WALL.to + .3), Y = top - (R() < .6 ? cap : r(.2, .4)), s0 = r(.025, .06); parts.push([lumpy(new THREE.SphereGeometry(1, 8, 6), .3, 5, i).scale(s0 * 1.3, s0 * .6, s0 * .55).translate(X, Y, WALL.z + WALL.deep - .005), new THREE.Color('#7f9a3a').multiplyScalar(r(.7, 1.15))]); }
      for (let i = 0; i < 170; i++) { const X = WALL.x + r(WALL.from - .1, WALL.to + .9), Z = WALL.z + (R() < .75 ? 1 : -1) * (WALL.deep + r(.0, .1)), y = g(X, Z) - .02, h = r(.1, .24), q = r(0, TAU), w = r(.02, .08); if (Math.abs(X - CRACK.x - .05) < .28 && Z > WALL.z) continue; parts.push([twig([[X, y, Z], [X + Math.cos(q) * w * .4, y + h * .6, Z + Math.abs(Math.sin(q)) * w * .4], [X + Math.cos(q) * w, y + h, Z + Math.abs(Math.sin(q)) * w]], .006, .001, 3), ['#6f9a35', '#88aa45', '#5a7f2c'][i % 3]]); }
      for (const [X, Y] of [[-1.7, .3], [-.95, .16], [.55, .32], [1.35, .2]]) for (let f = 0; f < 7; f++) { const q = -1.3 + f * .43, l = r(.13, .2), P = t => [WALL.x + X + Math.sin(q) * l * t, top - Y + .05 * t - l * .75 * t * t, WALL.z + WALL.deep + .015 + .1 * Math.sin(t * 1.7) * Math.cos(q * .6)]; parts.push([twig([P(0), P(.5), P(1)], .0035, .001, 3), '#4d6b2a']); for (let m = 2; m < 9; m++) for (const e of [-1, 1]) { const p = P(m / 9); parts.push([leaf(.036 * (1.15 - m / 11), .7, .1).rotateX(.5).rotateY(q * .4 + e * 1.35).translate(...p), m % 2 ? '#5f8a34' : '#719c3d']); } }
      for (const [X, Z] of [[-2.1, .12], [-.55, -.14], [1.3, .13], [1.72, -.1]]) for (let i = 0; i < 26; i++) parts.push([new THREE.IcosahedronGeometry(r(.009, .017), 0).translate(WALL.x + X + r(-.11, .11), top + r(-.005, .028), WALL.z + Z + r(-.07, .07)), i % 4 ? ['#8ea843', '#a3b552', '#b5803f'][i % 3] : '#f3d23f']);
      group.add(mesh(parts, 'dry-stone wall', true));
      loose = new THREE.Group(); loose.position.set(WALL.x + LOOSE.x, top - cap, WALL.z); loose.add(mesh([stone(0, cap / 2, 0, LOOSE.half * 2 * .98, cap, WALL.deep * 2 + .1, 91, 0, 0, true)], 'loose stone')); group.add(loose);

      // the lizard: brown, with a dark net along its sides and a paler back
      const cells = RINGS * (SIDES + 1), colour = new Float32Array(cells * 3), idx = [], w = new THREE.Color(), brown = new THREE.Color('#9a7f52'), dark = new THREE.Color('#4a3a26'), pale = new THREE.Color('#d9cfae'), green = new THREE.Color('#8c8a4a');
      for (let i = 0; i < RINGS; i++) for (let j = 0; j <= SIDES; j++) { const u = (i / (RINGS - 1)) ** 1.15, q = j / SIDES * TAU, side = Math.cos(q), up = Math.sin(q), net = Math.sin(u * 150 + side * 5) * Math.sin(up * 9 + u * 60); w.copy(brown).lerp(green, clamp(.5 - u) * .7); if (up < -.35) w.copy(pale); else { const line = Math.exp(-(((up - .55) / .13) ** 2)); w.lerp(pale, .55 * line * (u < .7 ? 1 : .4)); if (up < .5 && net > -.15) w.lerp(dark, .78); if (up > .88 && Math.sin(u * 95) > .1 && u > .1) w.lerp(dark, .7); if (u > .4 && Math.sin(u * 190) > .5) w.lerp(dark, .35); } w.toArray(colour, (i * (SIDES + 1) + j) * 3); if (i < RINGS - 1 && j < SIDES) { const p = i * (SIDES + 1) + j; idx.push(p, p + 1, p + SIDES + 1, p + 1, p + SIDES + 2, p + SIDES + 1); } }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cells * 3), 3)); q.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(cells * 3), 3)); q.setAttribute('color', new THREE.BufferAttribute(colour, 3)); q.setIndex(idx); skin = new THREE.Mesh(q, painted()); skin.name = 'wall lizard'; skin.frustumCulled = false; skin.receiveShadow = true; group.add(skin);
      eyes = mesh([-1, 1].flatMap(e => [[new THREE.SphereGeometry(.0052, 12, 9).translate(e * .0148, .006, 0), '#c98a2e'], [new THREE.SphereGeometry(.0039, 10, 8).translate(e * .0168, .0063, .0004), '#0c0a08'], [new THREE.SphereGeometry(.0012, 6, 5).translate(e * .0198, .0084, .0018), '#ffffff']]), 'lizard eyes'); group.add(eyes);
      for (const front of [1, 0]) for (const e of [-1, 1]) { const o = new THREE.Group(), l = front ? .8 : 1.1, foot = [e * .046 * l, -.0125, front ? .012 : -.012], toes = [-.9, -.35, .15, .65, 1.15].map(t => { const y = e * (front ? .5 : .9) + t * .55, d = (front ? .013 : .02) * (1.1 - Math.abs(t) * .15); return [twig([foot, [foot[0] + Math.sin(y) * d * .6, foot[1] + .002, foot[2] + Math.cos(y) * d * .6], [foot[0] + Math.sin(y) * d, foot[1] - .001, foot[2] + Math.cos(y) * d]], .0019, .0007, 4), '#7d6641']; }); o.add(mesh([[twig([[0, 0, 0], [e * .025 * l, .006, front ? -.006 : .012], [foot[0], foot[1] + .003, foot[2]]], front ? .0066 : .0082, .0032, 7), (X, Y, Z) => Math.sin(X * 420 + Z * 260) > .35 ? '#5b492e' : '#96794c'], ...toes], 'lizard leg')); legs.push({o, front, e, u: front ? .165 : .355, ph: (front ? 0 : .5) + (e > 0 ? .5 : 0)}); group.add(o); }
      shade = blob(.42); group.add(shade); s = HOME; this.pose(0, 0);
    },
    /** Lays the lizard along its round with its snout at s. */
    pose(time, still) {
      const S = [], p = skin.geometry.attributes.position, T = V(), N = V(), B = V(), o = V(), e = V(), bend0 = state === 'bask' && !run ? .02 : 0;
      for (let i = 0; i < RINGS; i++) { const u = (i / (RINGS - 1)) ** 1.15, q = s - u * LONG; at(q, o); at(q + .008, T); at(q - .008, e); T.sub(e).normalize(); const k = upAt(q), out = V(0, k, (1 - k) * 1).normalize(); N.copy(out).addScaledVector(T, -out.dot(T)).normalize(); B.crossVectors(N, T);
        const head = clamp(1 - u / .15), wave = Math.sin(moved * 19 - u * 9) * .011 * gait * (.35 + u * 1.6) + bend0 * Math.sin(u * 7 + 1) * u + turn * .055 * head * head, lift = FAT * along(TALL, u) + (u < .4 ? .008 : .008 * clamp(1 - (u - .4) * 5)) + (state === 'bask' ? .012 * head * head : 0) + (state === 'peek' ? .01 * head : 0);
        o.addScaledVector(B, wave).addScaledVector(N, lift); S.push({o: o.clone(), N: N.clone(), T: T.clone(), B: B.clone(), u}); }
      const breath = 1 + .06 * Math.sin(time * 6) * still; S.forEach((c0, i) => { const f = S[Math.max(0, i - 1)].o, l = S[Math.min(RINGS - 1, i + 1)].o; c0.T.copy(f).sub(l).normalize(); c0.B.crossVectors(c0.N, c0.T).normalize(); const hw = FAT * along(WIDE, c0.u) * (c0.u > .15 && c0.u < .36 ? breath : 1), hh = FAT * along(TALL, c0.u); for (let j = 0; j <= SIDES; j++) { const q = j / SIDES * TAU, x = Math.cos(q) * hw, y = Math.sin(q) * hh * (Math.sin(q) < 0 ? .85 : 1); p.setXYZ(i * (SIDES + 1) + j, c0.o.x + c0.B.x * x + c0.N.x * y, c0.o.y + c0.B.y * x + c0.N.y * y, c0.o.z + c0.B.z * x + c0.N.z * y); } }); p.needsUpdate = true; skin.geometry.computeVertexNormals();
      const M = new THREE.Matrix4(), hold = (obj, c0) => { M.makeBasis(c0.B, c0.N, c0.T); obj.quaternion.setFromRotationMatrix(M); obj.scale.setScalar(FAT); obj.position.copy(c0.o); }, ring = u => S[Math.round((u ** (1 / 1.15)) * (RINGS - 1))]; hold(eyes, ring(.055));
      for (const l of legs) { const c0 = ring(l.u); hold(l.o, c0); const ph = (moved / .12 + l.ph) % 1, f = ph < .5 ? 1 - ph * 4 : -3 + ph * 4, up = ph >= .5 ? Math.sin((ph - .5) * TAU) : 0; l.o.rotateY(-l.e * f * .6 * gait); l.o.rotateZ(l.e * up * .4 * gait); }
      const m = ring(.27); shade.position.copy(m.o).addScaledVector(m.N, -.024); shade.quaternion.setFromRotationMatrix(M.makeBasis(m.B, m.N, m.T)); shade.scale.set(.055, 1, .18); const seen = !(state === 'in'); skin.visible = eyes.visible = seen; for (const l of legs) l.o.visible = seen; shade.visible = seen && state !== 'peek';
    },
    start(p, x, z) { run = {x, z, y: g(x, z), done: -1}; },
    /** Up at one end, along it with his arms out, a wild wobble on the loose stone, and down at the other. */
    update(t, dt, reduced) {
      const yaw = Math.PI / 2, foot = stand, end = {x: b + 1.75, z: WALL.z}, up = leap(g(foot.x, foot.z), top + .025, 4.7), down = leap(top, g(end.x, end.z), 1.9), look = x => ({x: 2 * x - foot.x + .2, z: WALL.z + 1.0, up: .1});
      if (reduced) return t > 4 ? null : {state: {}, yaw: .2, at: {x: WALL.x - .8, y: top, z: WALL.z}, flat: true, look: look(WALL.x)};
      const reach = Math.hypot(foot.x - run.x, foot.z - run.z) / 2.8, UP = reach + .3 + up.air, WALK = UP + 5.8, DOWN = WALK + down.air;
      if (t < reach) { const u = t / reach; return {state: {moving: true, speed: 2.8}, yaw: Math.atan2(foot.x - run.x, foot.z - run.z), at: null, pos: {x: mix(run.x, foot.x, u), z: mix(run.z, foot.z, u)}, look: look(a)}; }
      if (t < UP) { const q = t - reach - .3, w = Math.max(0, q) / up.air; return {state: trick('hopin', (t - reach) / (UP - reach)), yaw, at: {x: mix(foot.x, a + .1, w), y: q > 0 ? up.y(q) : g(foot.x, foot.z), z: WALL.z}, flat: true, look: look(a), tight: .5}; }
      if (t < WALK) {
        // slower where the stone rocks; `mid` is the part of the way at which it lies
        const q = (t - UP) / (WALK - UP), mid = (LOOSE.x - WALL.from) / (WALL.to - WALL.from), wild = ease((q - .5) / .05) * (1 - ease((q - .7) / .08)), go = q < .5 ? q / .5 * (mid - .02) : q < .74 ? mid - .02 + (q - .5) * .2 : mid + .028 + (q - .74) / .26 * (1 - mid - .028), stride = go * 14 * Math.PI / 2, x = a + .1 + (b - a - .2) * go, n0 = Math.floor(stride / Math.PI); if (n0 > run.done) { run.done = n0; c.cue('step-rock', 1.4); }
        const onIt = Math.abs(x - WALL.x - LOOSE.x) < LOOSE.half; if (onIt) rockV += (Math.sin(t * 9) * .085 * (.4 + wild) - rock) * 160 * dt; if (onIt && (!run.knock || t - run.knock > .36) && wild > .3) { run.knock = t; c.cue('stone', .55); }
        return {state: trick('balance', {step: stride, lean: Math.sin(t * 2.3) * .13 + Math.sin(t * 9) * .3 * wild, wild}), yaw, at: {x, y: top + .025, z: WALL.z}, flat: true, look: look(x), tight: .7};
      }
      const q = t - WALK, u = q / down.air; if (t < DOWN) return {state: trick('letgo', u), yaw, at: {x: mix(b - .1, end.x, u), y: down.y(q), z: WALL.z}, flat: true, look: look(b), tight: .5};
      const land = t - DOWN, y = g(end.x, end.z), p = {...end, y}, foot2 = {x: end.x, z: end.z}, back = {x: end.x - 1.4, z: end.z + .6, up: .2}; if (!run.down) { run.down = true; c.cue('thud'); c.puff(p.x, y, p.z, 4); } if (land > 2.4) return null;
      return land < .6 ? {state: trick('touchdown', land / .6), yaw, at: p, flat: true, pos: foot2, look: back} : {state: {action: 'gesture', gesture: 'cheer', u: part(land, .6, 2.4)}, yaw: .25, at: p, flat: true, pos: foot2, look: back, tight: .3};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      dt = Math.min(dt, .1); const still = reduced ? 0 : 1; rockV += (-rock * 260 - rockV * 9) * dt; rock += rockV * dt; loose.rotation.x = clamp(rock, -.09, .09);
      const d = Math.hypot(pos.x - BASK[0], pos.z - BASK[1]), scared = d < 1.5 || run && Math.hypot(pos.x - WALL.x, pos.z - WALL.z) < 4 && (run.done >= 0); let v = 0; wait -= dt;
      if (state === 'bask' && scared) { state = 'flee'; c.cue('rustle', .25); }
      if (state === 'flee') { v = 1.9; if (s >= IN) { state = 'in'; s = IN; wait = 2.4; } }
      else if (state === 'in') { if (d < 1.5) wait = Math.max(wait, 1.2); if (wait < 0 && !(run && Math.abs(pos.x - CRACK.x) < 1.2)) { state = 'peek'; wait = 6; } }
      else if (state === 'peek') { v = s < PEEK ? .16 : 0; if (d < 1.1) { state = 'hide'; } else if (wait < 0 && !run && d > 2.6) { state = 'home'; } }
      else if (state === 'hide') { v = -.9; if (s <= IN) { s = IN; state = 'in'; wait = 2.5; } }
      else if (state === 'home') { const left = len - s; v = Math.sin(time * 1.7) > -.35 ? Math.min(.42, .08 + left * 1.6) : 0; if (d < 1.5) { state = 'dash'; } if (s >= len - .004) { s = HOME; state = 'bask'; v = 0; } }
      else if (state === 'dash') { v = 1.9; if (s >= len - .004) { s = HOME; state = 'flee'; } }   // surprised on its way home: on round, and in again
      if (reduced) { v = 0; if (scared && state !== 'in') { state = 'in'; s = IN; } else if (!scared && state !== 'bask') { state = 'bask'; s = HOME; } }
      s += v * dt; if (state === 'peek') s = Math.min(s, PEEK); moved += Math.abs(v) * dt; gait += (Math.min(1, Math.abs(v) * 5) - gait) * Math.min(1, dt * 14);
      nextLook -= dt; if (nextLook < 0) { nextLook = .7 + 1.8 * Math.abs(Math.sin(time * 7.3)); wantTurn = state === 'bask' || state === 'peek' ? Math.sin(time * 13.7) : 0; } if (v) wantTurn = 0; turn += (wantTurn * still - turn) * Math.min(1, dt * 11);
      this.pose(time, still);
    },
    renew() { s = HOME; state = 'bask'; rock = rockV = 0; turn = 0; },
    /** For the page and the tests: what the lizard does. */
    get now() { return {state, s: +s.toFixed(2), IN, PEEK, len}; },
  };
}
