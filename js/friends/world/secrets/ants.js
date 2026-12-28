/* The hill of the red wood ants: a dome of spruce needles beside the path, and two roads that lead to it, busy all day.
   There is nothing to tap here, one only watches; the raspberry is the Eisvogel's thank-you (thanks/raspberry.js), and `feast` is what
   the ants do with it. */
import {THREE} from '../../../scene/materials.js';
import {TAU, mesh, shape, painted, twig} from './common.js';
import {fbm, rng} from '../noise.js';
import {BEADS, bead, beadRed, createFeast} from './ant-feast.js';

const RAD = .82, HIGH = .72, ANTS = 84, PACE = .32;
/* PACE: no ant ever goes faster than that, in metres a second: they walk to their road and back, none jumps. */
/** How high the dome is, `r` from its middle. */
const dome = r => { const k = Math.min(1, r / RAD); return HIGH * (1 - k * k) ** 1.25 * (1 + .12 * k); };

/** An ant, its head to +z: rust-red in the middle, dark at both ends. */
const ant = () => shape([[new THREE.SphereGeometry(1, 9, 7).scale(.0125, .0115, .0175).translate(0, .015, -.021), '#2b1712'], [new THREE.SphereGeometry(1, 8, 6).scale(.0075, .0075, .0135).translate(0, .0145, .004), '#8f3d1f'], [new THREE.SphereGeometry(1, 8, 6).scale(.0095, .008, .0095).translate(0, .016, .0215), '#4a2015'],
  ...[-1, 1].flatMap(s => [...[[.009, .02], [.003, 0], [-.003, -.022]].map(([z, dz]) => [twig([[s * .005, .013, z], [s * .017, .021, z + dz * .5], [s * .028, .001, z + dz]], .0016, .001, 3), '#3a1c14']), [twig([[s * .004, .02, .028], [s * .01, .028, .037], [s * .013, .021, .05]], .0012, .0008, 3), '#3a1c14']])]);
/** A raspberry: thirty-four small beads round a dark middle. */
export const raspberry = () => [...Array.from({length: BEADS}, (_, k) => [new THREE.SphereGeometry(.0155, 10, 8).translate(...bead(k)), beadRed(k)]), [new THREE.SphereGeometry(.033, 10, 8).translate(0, .04, 0), '#5e0f1f']];

export function antHill(c, AT = [9.5, 29]) {
  const [hx, hz] = AT, g = c.groundY, y0 = g(...AT), place = {x: hx + .35, z: hz + .35, up: .3, off: true}, R = rng(17), ants = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), n = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let swarm = null, loads = null, feast = null, feet = null;
  // the ground round the hill, looked up once every 25 cm: the ants ask for it hundreds of times in every picture
  const N = 40, STEP = .25, X0 = hx - N * STEP / 2, Z0 = hz - N * STEP / 2, table = new Float32Array((N + 1) * (N + 1)).fill(NaN), corner = (i, j) => { const k = j * (N + 1) + i; if (table[k] !== table[k]) table[k] = g(X0 + i * STEP, Z0 + j * STEP); return table[k]; };
  const soil = (x, z) => { const u = (x - X0) / STEP, v = (z - Z0) / STEP, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= N || j >= N) return g(x, z); const a = u - i, b = v - j; return (corner(i, j) * (1 - a) + corner(i + 1, j) * a) * (1 - b) + (corner(i, j + 1) * (1 - a) + corner(i + 1, j + 1) * a) * b; };
  const high = (x, z) => { const r = Math.hypot(x - hx, z - hz); return Math.max(soil(x, z), y0 - .04 + dome(r)) + .004; };
  // two roads: from the hill's holes down, past the place where Fuchs squats, and out into the grass
  const roads = [[[.12, .16], [.42, .26], [.86, .24], [1.12, .42], [1.7, .72], [2.5, .6], [3.4, .85]], [[-.1, .12], [-.4, .5], [-.62, 1.05], [-.5, 1.7], [-.85, 2.5], [-.7, 3.3]]].map(p => { const curve = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(hx + x, 0, hz + z))), len = curve.getLength(), pts = curve.getSpacedPoints(90); return {len, at(k, o) { const i = Math.max(0, Math.min(89.999, k * 90)), a = pts[Math.floor(i)], b = pts[Math.floor(i) + 1], f = i % 1; o.x = a.x + (b.x - a.x) * f; o.z = a.z + (b.z - a.z) * f; const l = Math.hypot(b.x - a.x, b.z - a.z) || 1; o.dx = (b.x - a.x) / l; o.dz = (b.z - a.z) / l; return o; }}; }), w = {};
  /** Lays something small onto the ground or the dome, turned to `yaw`. */
  const X = new THREE.Vector3(1, 0, 0), HOLES = [[-.1, .12], [.12, .16], [.02, -.1], [-.24, .02], [.2, .02], [-.02, .3]], o = {}; function put(mesh, i, x, z, yaw, size, up = 0, tip = 0) { const e = .03; n.set(high(x - e, z) - high(x + e, z), 2 * e, high(x, z - e) - high(x, z + e)).normalize(); q.setFromUnitVectors(Y, n).multiply(q2.setFromAxisAngle(Y, yaw)); if (tip) q.multiply(q2.setFromAxisAngle(X, -tip)); m.compose(v.set(x, high(x, z) + up, z), q, s.setScalar(size)); mesh.setMatrixAt(i, m); }
  /** Back to its road: to the place on it that is nearest, on foot. */
  function dismiss(a) { let best = 9; for (let k = 0; k <= 60; k++) { roads[a.road].at(k / 60, w); const d = Math.hypot(w.x - a.x, w.z - a.z); if (d < best) { best = d; a.at = k / 60; } } a.held = false; }
  /** One step of ant `a` towards a place, into `w`; true when it has arrived. */
  function walk(a, tx, tz, dt) { const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz), k = Math.min(1, PACE * dt / (d || 1)); w.x = a.x + dx * k; w.z = a.z + dz * k; return k === 1; }
  const NONE = new THREE.Matrix4().makeScale(0, 0, 0), shown = (a, out) => { swarm.getMatrixAt(a.k, out); return a.shown; };
  return {
    kind: 'ants', reach: .5, size: .8, at: AT, clear: [hx + .45, hz + .45, 1.65], places: [place],
    build(group) {
      // the dome: earth below, and on it thousands of needles, stalks and scales of cones; here some hundreds, large enough to be seen
      const dg = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), rings = new THREE.RingGeometry(.001, 1.08, 56, 16).rotateX(-Math.PI / 2), p = rings.attributes.position; dg.dispose(); const tone = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) * RAD, z = p.getZ(i) * RAD, r = Math.hypot(x, z); p.setXYZ(i, x, Math.max(g(hx + x, hz + z) - y0 - .02, dome(r) - .04) + (fbm(x * 9 + 3, z * 9) - .5) * .05 * (r < RAD * .95 ? 1 : 0), z); } rings.computeVertexNormals(); p.needsUpdate = true;
      const needles = [], straw = ['#8a5a33', '#a06c3c', '#6f4527', '#b98a56', '#7d5a38', '#5a3a22'];
      for (let k = 0; k < 1500; k++) { const a = R() * TAU, r = Math.sqrt(R()) * RAD * 1.12, x = Math.cos(a) * r, z = Math.sin(a) * r, y = Math.max(g(hx + x, hz + z) - y0, dome(r) - .045) + .008, l = .06 + R() * .07, o = new THREE.PlaneGeometry(.0095 + R() * .006, l).rotateX(-Math.PI / 2).rotateY(R() * TAU); const e = .04, sx = (dome(Math.hypot(x + e, z)) - dome(Math.hypot(x - e, z))) / (2 * e), sz = (dome(Math.hypot(x, z + e)) - dome(Math.hypot(x, z - e))) / (2 * e); o.applyQuaternion(q.setFromUnitVectors(Y, n.set(-sx + (R() - .5) * .7, 1, -sz + (R() - .5) * .7).normalize())).translate(x, y, z); needles.push([o, tone.set(straw[Math.floor(R() * 6)]).multiplyScalar(.8 + R() * .65).clone()]); }
      for (const [x, z] of HOLES) { const y = dome(Math.hypot(x, z)) - .03, o = new THREE.CircleGeometry(.04, 12).rotateX(-Math.PI / 2); const e = .04, r = Math.hypot(x, z) || 1, d = (dome(r + e) - dome(r - e)) / (2 * e); o.applyQuaternion(q.setFromUnitVectors(Y, n.set(-d * x / r, 1, -d * z / r).normalize())).translate(x, y + .016, z); needles.push([o, '#1d120b']); }
      const hill = mesh([[rings, (x, y, z) => tone.set('#7d5636').multiplyScalar(.5 + .95 * fbm(x * 24, z * 24 + y * 9))], ...needles], 'ant hill', true); hill.position.set(hx, y0, hz); group.add(hill);
      { const lie = [], tint = ['#8a5a33', '#a06c3c', '#7a5230', '#b98a56', '#94683a', '#6f5a34']; for (let k = 0; k < 620; k++) { const a = R() * TAU, r = RAD * .98 + (1 - Math.sqrt(1 - R())) * 1.75, x = hx + Math.cos(a) * r, z = hz + Math.sin(a) * r, o = new THREE.PlaneGeometry(.006 + R() * .005, .045 + R() * .05).rotateX(-Math.PI / 2 + (R() - .5) * .12).rotateY(R() * TAU); lie.push([o.translate(x - hx, g(x, z) - y0 + .007 + R() * .004, z - hz), tone.set(tint[Math.floor(R() * 6)]).multiplyScalar(.75 + R() * .5).clone()]); } const floor = mesh(lie, 'needles round the ant hill'); floor.position.set(hx, y0, hz); group.add(floor); }
      // two dry twigs that they have not finished covering
      const sticks = mesh([[twig([[.3, .0, .74], [.36, .16, .55], [.3, .4, .3]], .014, .007), '#5b4632'], [twig([[-.7, .02, -.3], [-.45, .3, -.22], [-.3, .52, -.1]], .012, .006), '#65503a']], 'twigs on the hill'); sticks.position.set(hx, y0, hz); group.add(sticks);
      swarm = new THREE.InstancedMesh(ant(), painted(), ANTS); swarm.name = 'ants'; swarm.frustumCulled = false; swarm.receiveShadow = true; group.add(swarm); loads = new THREE.InstancedMesh(shape([[new THREE.BoxGeometry(.006, .004, .075).translate(0, .034, .03), '#c69a5e']]), painted(), 22); loads.name = 'needles they carry'; loads.frustumCulled = false; group.add(loads);
      feet = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2).scale(.036, 1, .05).translate(0, .0015, 0), new THREE.ShaderMaterial({name: 'shade under the ants', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 vP;void main(){vP=position.xz/vec2(.036,.05);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vP;void main(){float a=max(0.,1.-length(vP));gl_FragColor=vec4(.05,.04,.02,.5*smoothstep(0.,.75,a));}'}), ANTS); feet.name = 'shade under the ants'; feet.frustumCulled = false; group.add(feet);
      for (let k = 0; k < ANTS; k++) ants.push({k, road: k % 5 < 3 ? 0 : 1, at: R(), dir: k % 2 ? 1 : -1, speed: .15 + R() * .09, side: (R() - .5) * .09, size: 1.05 + R() * .45, x: 0, z: 0, yaw: 0, out: false, seed: R() * 9, held: k % 4 === 1});
      feast = createFeast({hx, hz, high, ants, holes: HOLES, dismiss, group});
    },
    idle(dt, time, pos, {reduced}) {
      feast.begin(dt); let load = 0; for (const a of ants) {
        if (a.crew) { feast.step(a, dt, time, o); a.x = o.x; a.z = o.z; a.shown = o.size; a.yaw += Math.atan2(Math.sin(o.yaw - a.yaw), Math.cos(o.yaw - a.yaw)) * Math.min(1, dt * 9); put(swarm, a.k, a.x, a.z, a.yaw + (o.busy > .5 ? Math.sin(time * 38 + a.seed * 7) * .06 : 0), Math.max(1e-4, o.size), (o.busy > .5 ? Math.abs(Math.sin(time * 31 + a.k)) * .0018 : 0) + o.up, o.tip); feet.setMatrixAt(a.k, o.up < -.004 ? NONE : m); continue; }
        const r = roads[a.road]; let size = a.size, busy = 1;
        if (!reduced) { const slow = Math.sin(time * .9 + a.seed * 5) > .86 ? .12 : 1; a.at += a.dir * a.speed * slow * dt / r.len; busy = slow; } if (a.at > 1 || a.at < 0) { a.at = Math.max(0, Math.min(1, a.at)); a.dir = -a.dir; a.held = a.dir < 0 && R() < .5; }
        r.at(a.at, w); const off = a.side + .022 * a.dir + Math.sin(time * 2.1 + a.seed * 4) * .014, tx = w.x - w.dz * off, tz = w.z + w.dx * off; const ahead = Math.atan2(w.dx * a.dir, w.dz * a.dir), grown = Math.min(1, a.at * 14, (1 - a.at) * 8), near = a.out && grown > .1 ? walk(a, tx, tz, dt) : true, x = near ? tx : w.x, z = near ? tz : w.z; a.out = true;
        const yaw = (near || Math.hypot(tx - x, tz - z) < .05 ? ahead : Math.atan2(tx - x, tz - z)) + Math.sin(time * 3 + a.seed) * .22; size *= grown;
        a.x = x; a.z = z; a.yaw += Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw)) * Math.min(1, dt * 9); put(swarm, a.k, x, z, a.yaw + (busy > .5 && !reduced ? Math.sin(time * 38 + a.seed * 7) * .07 : 0), Math.max(1e-4, size), reduced ? 0 : Math.abs(Math.sin(time * 31 + a.k)) * .0018); feet.setMatrixAt(a.k, m);
        if (a.held && load < 22) put(loads, load++, x, z, a.yaw, Math.max(1e-4, size)); }
      while (load < 22) { m.makeScale(0, 0, 0); loads.setMatrixAt(load++, m); } feast.end(shown); swarm.instanceMatrix.needsUpdate = loads.instanceMatrix.needsUpdate = feet.instanceMatrix.needsUpdate = true;
    },
    /** A present: the raspberry lies at (x, z) now, and they carry it home. `room`: {x, z, r}, where Fuchs lies. */
    feast(x, z, room, how) { feast.start(x, z, room, how); }, get feasting() { return feast; }, high, hill: {x: hx, z: hz, r: RAD},
    renew() { feast?.stop(); for (const a of ants) a.out = false; },
  };
}
