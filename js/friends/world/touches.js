/* The forest answers a finger, and Fuchs' feet, with very small things; nobody has to find them and nothing is counted:
   - a tap in grass or flowers: a breath of wind runs out from the finger, blossoms and blades swing and come to rest, and
     the flowers there lose a petal or two. The same, smaller, behind Fuchs when he runs;
   - dry leaves lie about in the wood; they fly up round his feet or under a finger, sink and lie somewhere else;
   - a tap on a trunk: the crown shivers and a few leaves come down (a cone from a spruce, drops while the wood is wet);
   - a tap on water: a ring and a few drops.
   (The snail, the ladybird, the frog and the butterflies are in life.js.) Fuchs goes where he is sent all the same.
   Leaves lie on a grid that wraps round him like the near grass, so the same leaf is always at the same place of the wood
   until somebody moves it. Two draw calls, one more while a cone lies about; only what flies is worked out anew. */
import {THREE} from '../../scene/materials.js';
import {reach, breezeAt, shakeAt} from './textures.js';
import {hash, fbm} from './noise.js';
import {fitLoose} from './loose.js';
import {leaf, shape, AUTUMN} from './secrets/common.js';

const N = 28, STEP = .75, HALF = N * STEP / 2, AHEAD = 4, PETALS = 44, CONES = 3, GRASS = .1, SINK = 1.5, G = 9.4, TAU = Math.PI * 2;
/** One petal of each kind of flower (the order of `kinds` in big/tiles.js): its colour and length (m). */
const PETAL = [['#fbf8ee', .1], ['#f6cf3a', .095], ['#7f86d8', .11], ['#e78fb4', .1], ['#e2432c', .17], ['#4f79e6', .11]];
const GREEN = {beech: ['#6f9a3c', '#8aa845', '#c98a3a'], alder: ['#5f8a3a', '#7a9a44'], birch: ['#b6b84a', '#d9b940', '#93ab45'], willow: ['#a9bf62', '#8fae50']};

export function createTouches({scene, world, groundY, near, tiles, cue, spray, ring, random = Math.random}) {
  const T = world.terrain, r = (a, b) => a + (b - a) * random(), bm = {}, m = new THREE.Matrix4(), q = new THREE.Quaternion(), lie = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), n = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), here = {value: new THREE.Vector2()};
  let litter = null, petals = null, cones = null, atI = NaN, atJ = NaN, next = 0, nextCone = 0, gust = 0, lastX = NaN, lastZ = NaN, rustled = -9, clock = 0, dirty = false;
  const slot = new Float64Array(N * N * 2).fill(NaN), lying = [], loose = [], fir = [];

  /* ---------- the pieces ---------- */
  const material = grows => { const mat = reach(new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide})), before = mat.onBeforeCompile; mat.name = 'fallen';
    // light shines through a leaf: it is lit much as if it lay flat, from whichever side one sees it
    const lit = sh => { sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = normalMatrix * vec3(0., 1., 0.) + .45 * normalize(transformedNormal) * sign(dot(normalize(transformedNormal), normalMatrix * vec3(0., 1., 0.)));'); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;'); };
    mat.onBeforeCompile = (sh, x) => { before.call(mat, sh, x); lit(sh); }; mat.customProgramCacheKey = () => 'wb-fallen';
    // at the rim of the grid a leaf is still nothing, so that one never sees it come
    if (grows) { mat.onBeforeCompile = (sh, x) => { before.call(mat, sh, x); lit(sh); sh.uniforms.uHere = here; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uHere;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ vec2 o = abs((modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xz - uHere); transformed *= 1. - smoothstep(${(HALF - 3).toFixed(1)}, ${(HALF - .4).toFixed(1)}, max(o.x, o.y)); }`); }; mat.customProgramCacheKey = () => 'wb-litter'; }
    return mat; };
  const many = (g, mat, count, name) => { const x = new THREE.InstancedMesh(g, mat, count); x.name = name; x.receiveShadow = true; x.frustumCulled = false; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); x.setColorAt(0, c.set('#fff')); m.makeScale(0, 0, 0); for (let i = 0; i < count; i++) x.setMatrixAt(i, m); scene.add(x); return x; };
  function coneShape() { const scales = []; for (let k = 0; k < 42; k++) { const u = k / 42, a = k * 2.4, w = .021 * Math.sin(Math.PI * Math.min(1, .16 + u * .8)) + .003; scales.push([new THREE.SphereGeometry(.0105, 5, 3).scale(1, .5, 1.25).rotateX(.7).translate(0, 0, w).rotateY(a).translate(0, (u - .5) * .13, 0), k % 3 ? '#8a5a33' : '#a06d40']); } return shape(scales); }   // hangs along y, 13 cm long like those of the Fichte
  function build() {
    const g = leaf(.27, .62, .35).translate(0, .012, -.135); litter = many(g, material(true), N * N, 'dry leaves'); litter.setColorAt(N * N - 1, c);
    const one = leaf(1, .8, .3).translate(0, 0, -.5); one.attributes.color.array.forEach((v, i, a) => { a[i] = .6 + .4 * v; }); petals = many(one, material(false), PETALS, 'petals'); petals.setColorAt(PETALS - 1, c); cones = many(coneShape(), material(false), CONES, 'cones');
    for (let i = 0; i < N * N; i++) lying.push(piece()); for (let i = 0; i < PETALS; i++) loose.push(piece()); for (let i = 0; i < CONES; i++) fir.push(piece());
  }
  const piece = () => ({on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, turn: 0, tip: 0, roll: 0, spin: 0, phase: 0, size: 1, fly: false, rest: 1, floor: 0, wait: 0});
  /** How it lies on the slope: its up is the ground's. */
  const slope = (x, z) => lie.setFromUnitVectors(up, n.set(groundY(x - .15, z) - groundY(x + .15, z), .3, groundY(x, z - .15) - groundY(x, z + .15)).normalize());
  function put(mesh, i, o, flat = 0) { if (!o.on) m.makeScale(0, 0, 0); else { q.setFromEuler(e.set(o.tip, o.turn, o.roll, 'YXZ')); if (!o.fly) q.premultiply(slope(o.x, o.z)); m.compose(p.set(o.x, o.y, o.z), q, s.setScalar(o.size)); } mesh.setMatrixAt(i, m); mesh.instanceMatrix.needsUpdate = true; }

  /* ---------- the leaves that lie in the wood ---------- */
  function home(k, i, j) {
    const o = lying[k], h1 = hash(i * 1.9 + 5, j * 2.3), h2 = hash(i * 3.7, j * 1.3 + 9), h3 = hash(i * 6.1 + 2, j * 5.3), x = (i + h1) * STEP, z = (j + h2) * STEP; o.fly = false; o.rest = 1; o.on = false;
    if (h3 < .2 + .75 * fbm(x * .35 + 4, z * .35)) { T.biome(x, z, bm); const st = T.site(x, z), wood = 1 - Math.max(bm.meadow, bm.swamp, bm.rock, bm.spruce * .85, bm.snow > .02 ? 1 : 0, bm.glade * .6);
      o.on = h3 < wood * .8 && st.sd - st.sw / 2 > .15 && !(st.still - st.h > -.03) && T.cave(x, z).k < .05 && !(T.under(x, z) > .02) && !T.onCrossing(x, z) && T.sett(x, z).dug < .3 && !world.blocked(x, z, .02); }
    if (o.on) { o.x = x; o.z = z; o.y = floorAt(x, z); o.turn = h1 * 40; o.tip = (h2 - .5) * .5; o.roll = (h3 - .4) * .5; o.size = .75 + h2 * .55; litter.setColorAt(k, c.set(AUTUMN[Math.floor(h1 * 7.99)]).multiplyScalar(.8 + h2 * .4)); }
    put(litter, k, o);
  }
  function follow(pos) {
    const ci = Math.round(pos.x / STEP), cj = Math.round((pos.z - AHEAD) / STEP); here.value.set(ci * STEP, cj * STEP); if (ci === atI && cj === atJ) return; atI = ci; atJ = cj;
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const i = ci - N / 2 + ((a - ci + N / 2) % N + N) % N, j = cj - N / 2 + ((b - cj + N / 2) % N + N) % N, k = a * N + b; if (slot[k * 2] === i && slot[k * 2 + 1] === j) continue; slot[k * 2] = i; slot[k * 2 + 1] = j; home(k, i, j); dirty = true; }
    if (dirty) { litter.instanceColor.needsUpdate = true; dirty = false; }
  }
  /** Throws up what lies within `by` of (x, z); `hard` 0…1, (dx, dz) the way it is swept along. */
  function sweep(x, z, by, hard, dx = 0, dz = 0) { let moved = 0;
    for (const o of lying) { if (!o.on || o.fly || o.rest < .5) continue; const ax = o.x - x, az = o.z - z, d = Math.hypot(ax, az); if (d > by) continue; const k = hard * (1 - .55 * d / by); moved++;
      o.fly = true; o.rest = 0; o.vy = r(6, 10) * k; o.vx = (ax / (d || 1) * r(1.2, 3) + dx * r(.3, .9)) * k; o.vz = (az / (d || 1) * r(1.2, 3) + dz * r(.3, .9)) * k; o.spin = r(3, 7) * (random() < .5 ? -1 : 1); o.phase = r(0, TAU); }
    return moved; }

  /* ---------- what flies ---------- */
  /** The air carries a leaf: it sinks at SINK m/s, swings from side to side and turns. */
  function drift(o, dt, wind) {
    if (o.wait > 0) { o.wait -= dt; return; }
    const drag = Math.exp(-G / SINK * dt), slow = Math.exp(-2.2 * dt); o.vy = (o.vy + SINK) * drag - SINK; o.vx = (o.vx - wind) * slow + wind; o.vz *= slow; o.phase += dt * 5.2;
    const sway = Math.min(1, Math.max(0, .6 - o.vy)) * .55; o.x += (o.vx + Math.sin(o.phase) * sway) * dt; o.z += (o.vz + Math.cos(o.phase * .8) * sway * .5) * dt; o.y += o.vy * dt; o.turn += o.spin * dt * .5; o.tip = Math.sin(o.phase * .9) * .75; o.roll = -Math.cos(o.phase) * .8;
    const g = floorAt(o.x, o.z); if (o.y <= g && o.vy < 0) { o.y = g; o.fly = false; o.rest = 0; o.tip0 = o.tip; o.roll0 = o.roll; }
  }
  /** What a leaf comes to lie on: the ground of a path, the tips of the grass beside it, or water. */
  const floorAt = (x, z) => { const st = T.site(x, z), w = T.streamAt(x, z), wet = st.still === st.still ? st.still : w.stream && w.d < w.w / 2 ? w.level ?? -1e9 : -1e9; return Math.max(groundY(x, z) + (st.pd < st.pw / 2 + .05 ? 0 : GRASS), wet) + .012; };
  /** Once down it lays itself flat in a quarter of a second. */
  function settle(o, dt) { o.rest = Math.min(1, o.rest + dt * 4); const k = (1 - o.rest) ** 2; o.tip = .12 + (o.tip0 - .12) * k; o.roll = o.roll0 * k; o.y = floorAt(o.x, o.z); }
  function release(x, y, z, colour, size, v = {}) { const i = next++ % PETALS, o = loose[i]; Object.assign(o, {on: true, fly: true, x, y, z, vx: r(-.4, .4), vy: r(.2, .8), vz: r(-.4, .4), turn: r(0, TAU), tip: r(-.5, .5), roll: r(-.5, .5), spin: r(2, 5) * (random() < .5 ? -1 : 1), phase: r(0, TAU), size, rest: 0, wait: 0, still: false}, v); petals.setColorAt(i, c.set(colour).multiplyScalar(r(.88, 1.08))); petals.instanceColor.needsUpdate = true; put(petals, i, o); }

  /* ---------- the answers ---------- */
  function breeze(x, z, k) { const v = breezeAt.value[gust]; gust = (gust + 1) % breezeAt.value.length; v.set(x, z, 0, k); }
  /** The flowers within `by` of (x, z): [x, y of the blossom, z, kind]. */
  function flowers(x, z, by) { const out = []; near.flowers(x, z, by, out); for (const list of tiles()) for (let i = 0; i < list.length; i += 4) if (Math.hypot(list[i] - x, list[i + 2] - z) < by) out.push([list[i], list[i + 1], list[i + 2], list[i + 3]]); return out; }
  function shed(x, z, by, most, push = 1) { const list = flowers(x, z, by); for (let k = Math.min(most, list.length); k > 0; k--) { const [fx, fy, fz, kind] = list.splice(Math.floor(random() * list.length), 1)[0], d = Math.hypot(fx - x, fz - z) || 1, [colour, size] = PETAL[kind]; for (let i = random() < .5 ? 2 : 1; i > 0; i--) release(fx + r(-.03, .03), fy, fz + r(-.03, .03), colour, size, {vx: (fx - x) / d * r(.8, 1.8) * push, vz: (fz - z) / d * r(.8, 1.8) * push, vy: r(4, 8) * push}); } return list.length; }
  /** The trunk under the finger that is nearer than what the ray meets behind it, or null. */
  function trunk(ray, far) { let best = null, bd = Math.min(far, 34); const dx = ray.direction.x, dz = ray.direction.z, l = Math.hypot(dx, dz) || 1, seen = new Set();
    for (let d = 2; d < bd + 4; d += 8) { const i = Math.floor((ray.origin.x + dx / l * d) / 16), j = Math.floor((ray.origin.z + dz / l * d) / 16); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const key = (i + a) * 4096 + j + b; if (seen.has(key)) continue; seen.add(key);
      for (const t of world.treesIn(i + a, j + b)) { const u = ((t.x - ray.origin.x) * dx + (t.z - ray.origin.z) * dz) / (l * l); if (u < 1 || u > bd) continue; const off = Math.abs((t.x - ray.origin.x) * dz - (t.z - ray.origin.z) * dx) / l, h = ray.origin.y + ray.direction.y * u - groundY(t.x, t.z); if (off < Math.max(.2, t.r * .75) + .05 && h > .15 && h < 6) { bd = u; best = t; } } } }
    return best; }
  function shake(t, wet) { shakeAt.value.set(t.x, t.z, 0, 1); cue('leaves', .5); const g = groundY(t.x, t.z), spruce = t.kind === 'spruce', side = () => { const a = r(-.35, Math.PI + .35), d = t.r + r(.5, 1.9); return [t.x + Math.cos(a) * d, t.z + Math.sin(a) * d]; };   // on the child's side of the trunk
    if (spruce) { const i = nextCone++ % CONES, o = fir[i], [x, z] = side(); Object.assign(o, {on: true, fly: true, x, z, y: g + r(3.4, 4.2), vx: 0, vy: 0, vz: 0, tip: 0, roll: 0, turn: r(0, TAU), size: 1.9, spin: r(-1, 1), wait: .3, hits: 0}); put(cones, i, o); }
    else for (let k = 0; k < (GREEN[t.kind] ? 11 : t.kind === 'snag' ? 0 : 5); k++) { const [x, z] = side(), list = GREEN[t.kind] || GREEN.beech; release(x, g + (t.kind === 'beech' ? r(4.6, 6.2) : r(3.4, 4.6)), z, list[Math.floor(random() * list.length)], t.kind === 'beech' ? .27 : .18, {vy: 0, wait: k * .05}); }
    if (wet > .25) for (let k = 0; k < 7; k++) { const [x, z] = side(); spray.burst(x, g + r(2.6, 4), z, 3, {up: 0, out: .25, wide: .5, floor: g, drop: .05}); } }
  const floor = (x, z) => Math.max(groundY(x, z), floorAt(x, z) - GRASS - .012) + .04;   // it sinks into the grass
  function cone(o, dt) {   // heavy: it falls as a stone does, hits the ground, hops once and rolls out
    if (o.wait > 0) { o.wait -= dt; return; }
    o.vy -= G * dt; o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt; o.tip += o.spin * dt; const g = floor(o.x, o.z);
    if (o.y <= g && o.vy < 0) { o.y = g; if (o.hits++ === 0) { cue('twig', .3); const a = r(0, TAU); o.vx = Math.cos(a) * .7; o.vz = Math.sin(a) * .7; o.vy = Math.min(1.5, -o.vy * .2); o.spin = 7; } else if (o.hits === 2) { o.vy = .45; o.vx *= .5; o.vz *= .5; } else { o.fly = false; o.rest = 0; o.tip0 = o.tip; } }
  }
  const lay = (o, dt) => { o.rest = Math.min(1, o.rest + dt * 5); const flat = Math.round((o.tip0 - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2, k = (1 - o.rest) ** 2; o.tip = flat + (o.tip0 - flat) * k; o.y = floor(o.x, o.z); };

  return {
    /** A finger at `hit` on the ground (or null), along `ray`. env: {wet: 0…1, reduced}. Says what answered, for the tests. */
    tap(ray, hit, water, {wet = 0, reduced = false} = {}) {
      if (!litter || reduced) return null;
      if (water) { ring(water.x, water.z, 1); spray.ring(water.x, water.y + .025, water.z, 1.1, 1.3); spray.burst(water.x, water.y + .02, water.z, 10, {out: .7, up: 2.6, wide: .06, floor: water.y, drop: .06}); cue('plop', .45); return 'water'; }
      const t = trunk(ray, hit ? hit.distanceTo(ray.origin) * Math.hypot(1, 0) : 40); if (t) { shake(t, wet); return 'tree'; }
      if (!hit) return null; T.biome(hit.x, hit.z, bm); if (bm.snow > .3 || T.onCrossing(hit.x, hit.z)) return null;
      const n = sweep(hit.x, hit.z, .95, .85); breeze(hit.x, hit.z, 1); shed(hit.x, hit.z, 1.1, 5); if (n > 1) cue('dryleaves', .45); else cue('pawstep', .55); return n ? 'leaves' : 'grass';
    },
    /** Every frame, wherever he is. env: {moving, speed (m/s), wind 0…1, hidden, reduced}. */
    update(dt, time, pos, {moving = false, speed = 0, wind = 0, hidden = false, reduced = false} = {}) {
      clock = time; if (!litter) build(); litter.visible = !hidden; petals.visible = cones.visible = false;
      for (const v of breezeAt.value) if (v.w > 0) { v.z += dt; if (v.z > 2.6) v.w = 0; } { const v = shakeAt.value; if (v.w > 0) { v.z += dt; if (v.z > 2.2) v.w = 0; } }
      if (hidden) return; follow(pos);
      if (moving && !reduced && speed > 1.2) {   // his feet: the leaves fly up beside and behind him, the flowers swing after he is past
        const step = Math.hypot(pos.x - lastX, pos.z - lastZ); if (!(step < 1)) { const dx = pos.x - lastX, dz = pos.z - lastZ, near1 = step < 3; lastX = pos.x; lastZ = pos.z; if (near1) { breeze(pos.x, pos.z, .42); shed(pos.x, pos.z, .5, 1, .55); } }
        const v = Math.min(1, speed / 5); if (sweep(pos.x, pos.z, .62, .45 + .3 * v) && time - rustled > .5) { rustled = time; cue('dryleaves', .16 + .14 * v); } }
      let any = false; lying.forEach((o, k) => { if (o.fly) drift(o, dt, wind * .3); else if (o.rest < 1) settle(o, dt); else return; put(litter, k, o); });
      loose.forEach((o, k) => { if (!o.on) return; if (o.fly) drift(o, dt, wind * .5); else if (o.rest < 1) settle(o, dt); else if (Math.hypot(o.x - pos.x, o.z - pos.z) > 26) o.on = false; else { any = true; return; } any = true; put(petals, k, o); }); petals.visible = any; if (any) fitLoose(petals);
      any = false; fir.forEach((o, k) => { if (!o.on) return; if (o.fly) cone(o, dt); else if (o.rest < 1) lay(o, dt); else if (Math.hypot(o.x - pos.x, o.z - pos.z) > 26) o.on = false; any = true; put(cones, k, o); }); cones.visible = any; if (any) fitLoose(cones);
    },
    /** Tests: what lies and what flies. */
    get counts() { return {leaves: lying.filter(o => o.on).length, up: lying.filter(o => o.fly).length, petals: loose.filter(o => o.on).length, cones: fir.filter(o => o.on).length}; },
    pieces: {lying, loose, fir},
  };
}
