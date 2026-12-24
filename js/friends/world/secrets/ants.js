/* The hill of the red wood ants: a dome of spruce needles beside the path, and two roads that lead to it, busy all day.
   Fuchs puts down a raspberry beside the road and watches. First one ant finds it, then more and more; together they lift it,
   carry it up the hill, and it is gone. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, mesh, part, shape, painted, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const RAD = .82, HIGH = .72, ANTS = 84, BEARERS = 11, PACE = .32, T = {down: .95, lift: 4.1, top: 9.8, end: 11.2};
/* PACE: no ant ever goes faster than that, in metres a second: they walk to the berry and back, none jumps. */
/** How high the dome is, `r` from its middle. */
const dome = r => { const k = Math.min(1, r / RAD); return HIGH * (1 - k * k) ** 1.25 * (1 + .12 * k); };

/** An ant, its head to +z: rust-red in the middle, dark at both ends. */
const ant = () => shape([[new THREE.SphereGeometry(1, 9, 7).scale(.0125, .0115, .0175).translate(0, .015, -.021), '#2b1712'], [new THREE.SphereGeometry(1, 8, 6).scale(.0075, .0075, .0135).translate(0, .0145, .004), '#8f3d1f'], [new THREE.SphereGeometry(1, 8, 6).scale(.0095, .008, .0095).translate(0, .016, .0215), '#4a2015'],
  ...[-1, 1].flatMap(s => [...[[.009, .02], [.003, 0], [-.003, -.022]].map(([z, dz]) => [twig([[s * .005, .013, z], [s * .017, .021, z + dz * .5], [s * .028, .001, z + dz]], .0016, .001, 3), '#3a1c14']), [twig([[s * .004, .02, .028], [s * .01, .028, .037], [s * .013, .021, .05]], .0012, .0008, 3), '#3a1c14']])]);
const raspberry = () => { const g = new THREE.SphereGeometry(1, 12, 9), p = g.attributes.position, list = []; g.dispose(); void p; for (let k = 0; k < 34; k++) { const v = 1 - (k + .5) / 34 * 1.75, r = Math.sqrt(Math.max(0, 1 - v * v)), a = k * 2.4; list.push([new THREE.SphereGeometry(.0155, 8, 6).translate(Math.cos(a) * r * .034, .04 + v * .036, Math.sin(a) * r * .034), k % 3 ? '#b3243a' : '#c9354a']); } list.push([new THREE.SphereGeometry(.033, 10, 8).translate(0, .04, 0), '#8f1a2e']); return list; };

export function antHill(c, AT = [9.5, 29]) {
  const [hx, hz] = AT, g = c.groundY, y0 = g(...AT), stand = {x: hx + 1.42, z: hz - .3}, spot = {x: hx + .98, z: hz + .16}, place = {x: hx + .35, z: hz + .35, up: .3, stand, touch: [[hx, y0 + .35, hz, .75]]}, R = rng(17), ants = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), n = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let swarm = null, loads = null, berry = null, shade = null, run = null, gone = 9;
  // the ground round the hill, looked up once every 25 cm: the ants ask for it hundreds of times in every picture
  const N = 40, STEP = .25, X0 = hx - N * STEP / 2, Z0 = hz - N * STEP / 2, table = new Float32Array((N + 1) * (N + 1)).fill(NaN), corner = (i, j) => { const k = j * (N + 1) + i; if (table[k] !== table[k]) table[k] = g(X0 + i * STEP, Z0 + j * STEP); return table[k]; };
  const soil = (x, z) => { const u = (x - X0) / STEP, v = (z - Z0) / STEP, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= N || j >= N) return g(x, z); const a = u - i, b = v - j; return (corner(i, j) * (1 - a) + corner(i + 1, j) * a) * (1 - b) + (corner(i, j + 1) * (1 - a) + corner(i + 1, j + 1) * a) * b; };
  const high = (x, z) => { const r = Math.hypot(x - hx, z - hz); return Math.max(soil(x, z), y0 - .04 + dome(r)) + .004; };
  // two roads: from the hill's holes down, past the place where Fuchs squats, and out into the grass
  const roads = [[[.12, .16], [.42, .26], [.86, .24], [1.12, .42], [1.7, .72], [2.5, .6], [3.4, .85]], [[-.1, .12], [-.4, .5], [-.62, 1.05], [-.5, 1.7], [-.85, 2.5], [-.7, 3.3]]].map(p => { const curve = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(hx + x, 0, hz + z))), len = curve.getLength(), pts = curve.getSpacedPoints(90); return {len, at(k, o) { const i = Math.max(0, Math.min(89.999, k * 90)), a = pts[Math.floor(i)], b = pts[Math.floor(i) + 1], f = i % 1; o.x = a.x + (b.x - a.x) * f; o.z = a.z + (b.z - a.z) * f; const l = Math.hypot(b.x - a.x, b.z - a.z) || 1; o.dx = (b.x - a.x) / l; o.dz = (b.z - a.z) / l; return o; }}; }), w = {};
  /** Lays something small onto the ground or the dome, turned to `yaw`. */
  function put(mesh, i, x, z, yaw, size, up = 0) { const e = .03; n.set(high(x - e, z) - high(x + e, z), 2 * e, high(x, z - e) - high(x, z + e)).normalize(); q.setFromUnitVectors(Y, n).multiply(q2.setFromAxisAngle(Y, yaw)); m.compose(v.set(x, high(x, z) + up, z), q, s.setScalar(size)); mesh.setMatrixAt(i, m); }
  const topple = {x: 0, z: 0};
  /** The ants that are nearest to the berry find it: each walks there on its own feet and takes the side from which it comes. */
  function hire() { for (const a of ants) a.job = -1; [...ants].sort((a, b) => Math.hypot(a.x - spot.x, a.z - spot.z) - Math.hypot(b.x - spot.x, b.z - spot.z)).slice(0, BEARERS).map((a, i) => { a.wait = i * .13; return a; }).sort((a, b) => Math.atan2(a.z - spot.z, a.x - spot.x) - Math.atan2(b.z - spot.z, b.x - spot.x)).forEach((a, i) => { a.job = i; }); }
  /** Back to its road: to the place on it that is nearest, on foot. */
  function dismiss(a) { let best = 9; for (let k = 0; k <= 60; k++) { roads[a.road].at(k / 60, w); const d = Math.hypot(w.x - a.x, w.z - a.z); if (d < best) { best = d; a.at = k / 60; } } a.job = -1; a.held = false; }
  /** One step of ant `a` towards a place, into `w`; true when it has arrived. */
  function walk(a, tx, tz, dt) { const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz), k = Math.min(1, PACE * dt / (d || 1)); w.x = a.x + dx * k; w.z = a.z + dz * k; return k === 1; }
  /** Where the berry is on its way: lying, along the road, up to the hole. */
  function carried(t) { const k = ease(part(t, T.lift, T.top)); topple.x = spot.x + (hx + .12 - spot.x) * k + Math.sin(k * 7) * .05 * (1 - k); topple.z = spot.z + (hz + .16 - spot.z) * k - Math.sin(k * 5) * .04 * (1 - k); return k; }
  return {
    kind: 'ants', reach: .5, size: .8, at: AT, clear: [hx + .45, hz + .45, 1.65], places: [place],
    build(group) {
      // the dome: earth below, and on it thousands of needles, stalks and scales of cones; here some hundreds, large enough to be seen
      const dg = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), rings = new THREE.RingGeometry(.001, 1.08, 56, 16).rotateX(-Math.PI / 2), p = rings.attributes.position; dg.dispose(); const tone = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) * RAD, z = p.getZ(i) * RAD, r = Math.hypot(x, z); p.setXYZ(i, x, Math.max(g(hx + x, hz + z) - y0 - .02, dome(r) - .04) + (fbm(x * 9 + 3, z * 9) - .5) * .05 * (r < RAD * .95 ? 1 : 0), z); } rings.computeVertexNormals(); p.needsUpdate = true;
      const needles = [], straw = ['#8a5a33', '#a06c3c', '#6f4527', '#b98a56', '#7d5a38', '#5a3a22'];
      for (let k = 0; k < 1500; k++) { const a = R() * TAU, r = Math.sqrt(R()) * RAD * 1.12, x = Math.cos(a) * r, z = Math.sin(a) * r, y = Math.max(g(hx + x, hz + z) - y0, dome(r) - .045) + .008, l = .06 + R() * .07, o = new THREE.PlaneGeometry(.0095 + R() * .006, l).rotateX(-Math.PI / 2).rotateY(R() * TAU); const e = .04, sx = (dome(Math.hypot(x + e, z)) - dome(Math.hypot(x - e, z))) / (2 * e), sz = (dome(Math.hypot(x, z + e)) - dome(Math.hypot(x, z - e))) / (2 * e); o.applyQuaternion(q.setFromUnitVectors(Y, n.set(-sx + (R() - .5) * .7, 1, -sz + (R() - .5) * .7).normalize())).translate(x, y, z); needles.push([o, tone.set(straw[Math.floor(R() * 6)]).multiplyScalar(.8 + R() * .65).clone()]); }
      for (const [x, z] of [[-.1, .12], [.12, .16], [.02, -.1], [-.24, .02], [.2, .02], [-.02, .3]]) { const y = dome(Math.hypot(x, z)) - .03, o = new THREE.CircleGeometry(.026, 10).rotateX(-Math.PI / 2); const e = .04, r = Math.hypot(x, z) || 1, d = (dome(r + e) - dome(r - e)) / (2 * e); o.applyQuaternion(q.setFromUnitVectors(Y, n.set(-d * x / r, 1, -d * z / r).normalize())).translate(x, y + .016, z); needles.push([o, '#1d120b']); }
      const hill = mesh([[rings, (x, y, z) => tone.set('#7d5636').multiplyScalar(.5 + .95 * fbm(x * 24, z * 24 + y * 9))], ...needles], 'ant hill', true); hill.position.set(hx, y0, hz); group.add(hill);
      // two dry twigs that they have not finished covering
      const sticks = mesh([[twig([[.3, .0, .74], [.36, .16, .55], [.3, .4, .3]], .014, .007), '#5b4632'], [twig([[-.7, .02, -.3], [-.45, .3, -.22], [-.3, .52, -.1]], .012, .006), '#65503a']], 'twigs on the hill'); sticks.position.set(hx, y0, hz); group.add(sticks);
      swarm = new THREE.InstancedMesh(ant(), painted(), ANTS); swarm.name = 'ants'; swarm.frustumCulled = false; swarm.receiveShadow = true; group.add(swarm); loads = new THREE.InstancedMesh(shape([[new THREE.BoxGeometry(.006, .004, .075).translate(0, .034, .03), '#c69a5e']]), painted(), 22); loads.name = 'needles they carry'; loads.frustumCulled = false; group.add(loads);
      for (let k = 0; k < ANTS; k++) ants.push({k, road: k % 5 < 3 ? 0 : 1, at: R(), dir: k % 2 ? 1 : -1, speed: .15 + R() * .09, side: (R() - .5) * .09, size: 1.05 + R() * .45, x: 0, z: 0, yaw: 0, job: -1, out: false, seed: R() * 9, held: k % 4 === 1});
      berry = mesh(raspberry(), 'raspberry'); berry.visible = false; berry.scale.setScalar(1.35); shade = blob(.45); shade.visible = false; group.add(berry, shade);
    },
    start() { run = {step: 0}; gone = 9; hire(); c.gear.hold?.('red'); },
    update(t, dt, reduced) {
      if (t > (reduced ? 6 : T.end)) return null; run.t = t; if (t > T.down && !run.step) { run.step = 1; c.gear.hold(null); } const k = t > T.lift ? carried(t) : 0, x = run.step ? topple.x || spot.x : spot.x, z = run.step ? topple.z || spot.z : spot.z;
      return {state: t < 1.5 ? trick('laydown', t / 1.5) : trick('squat', reduced ? .5 : part(t, 1.5, T.end)), yaw: Math.atan2(spot.x - .25 * k - stand.x, spot.z - .4 * k - stand.z), look: {x: stand.x + (x - stand.x) * 1.7, z: stand.z + (z - stand.z) * 1.7, up: -.6 + .3 * k}, tight: 1.7};
    },
    stop() { if (run && !run.step) c.gear.hold(null); run = null; berry.visible = shade.visible = false; topple.x = topple.z = 0; },
    idle(dt, time, pos, {reduced}) {
      const t = run ? run.t || 0 : -1, there = t > T.down && t < T.top; if (there) { const k = carried(t), up = ease(part(t, T.lift - .3, T.lift + .2)) * .022, sink = ease(part(t, T.top - .5, T.top)); berry.visible = true; berry.position.set(topple.x, high(topple.x, topple.z) + up - sink * .11, topple.z); berry.rotation.set(Math.sin(time * 5) * .1 * (k > 0 ? 1 : 0), .4 + k * 1.2, Math.cos(time * 4.3) * .1 * (k > 0 ? 1 : 0)); shade.visible = k < .1; shade.position.set(topple.x, high(topple.x, topple.z) + .006, topple.z); shade.scale.setScalar(.075); } else { if (berry.visible) gone = 0; berry.visible = shade.visible = false; } gone += dt;
      let load = 0; for (const a of ants) {
        const r = roads[a.road]; let x, z, yaw, size = a.size, busy = 1;
        if (a.job >= 0 && !there && (!run || t >= T.top)) { if (t >= T.top) { a.road = 0; a.at = .012 * a.job; a.dir = 1; a.job = -1; a.held = a.out = false; } else dismiss(a); }   // down in the hill, they come out again
        if (a.job >= 0 && there && t > T.down + .3 + a.wait) { // round the berry: each has its place, and goes with it
          const b = a.job / BEARERS * TAU - Math.PI, tx = topple.x + Math.cos(b) * .062, tz = topple.z + Math.sin(b) * .062, near = walk(a, tx, tz, dt); x = w.x; z = w.z; yaw = (near ? Math.atan2(topple.x - x, topple.z - z) : Math.atan2(tx - x, tz - z)) + Math.sin(time * 6 + a.seed) * .16; size *= 1 - ease(part(t, T.top - .45, T.top)); busy = !near || t > T.lift ? 1 : .4;
        } else {
          if (!reduced) { const slow = Math.sin(time * .9 + a.seed * 5) > .86 ? .12 : 1; a.at += a.dir * a.speed * slow * dt / r.len; busy = slow; } if (a.at > 1 || a.at < 0) { a.at = Math.max(0, Math.min(1, a.at)); a.dir = -a.dir; a.held = a.dir < 0 && R() < .5; }
          r.at(a.at, w); const off = a.side + .022 * a.dir + Math.sin(time * 2.1 + a.seed * 4) * .014, tx = w.x - w.dz * off, tz = w.z + w.dx * off; const ahead = Math.atan2(w.dx * a.dir, w.dz * a.dir), grown = Math.min(1, a.at * 14, (1 - a.at) * 8), near = a.out && grown > .1 ? walk(a, tx, tz, dt) : true; x = near ? tx : w.x; z = near ? tz : w.z; a.out = true;
          yaw = (near || Math.hypot(tx - x, tz - z) < .05 ? ahead : Math.atan2(tx - x, tz - z)) + Math.sin(time * 3 + a.seed) * .22; size *= grown;
        }
        a.x = x; a.z = z; a.yaw += Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw)) * Math.min(1, dt * 9); put(swarm, a.k, x, z, a.yaw + (busy > .5 && !reduced ? Math.sin(time * 38 + a.seed * 7) * .07 : 0), Math.max(1e-4, size), reduced ? 0 : Math.abs(Math.sin(time * 31 + a.k)) * .0018);
        if (a.held && a.job < 0 && load < 22) put(loads, load++, x, z, a.yaw, Math.max(1e-4, size)); }
      while (load < 22) { m.makeScale(0, 0, 0); loads.setMatrixAt(load++, m); } swarm.instanceMatrix.needsUpdate = loads.instanceMatrix.needsUpdate = true;
    },
    renew() { topple.x = topple.z = 0; for (const a of ants) { a.job = -1; a.out = false; } },
  };
}
