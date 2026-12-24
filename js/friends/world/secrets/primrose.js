/* Evening primrose. By day its buds are shut and it is a plain green stalk by the path. At dusk they open, and so fast that
   one can watch: the green cap folds back, the four yellow petals turn out of their roll, one flower after another. And
   then the hawk moth comes to drink. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, mesh, part, shape, painted, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const AT = [-8.5, -19], T = {first: .9, apart: .62, moth: 4.6, end: 11}, OPENING = 1.7;

export function eveningPrimrose(c) {
  const g = c.groundY, y0 = g(...AT), stand = {x: AT[0] - .98, z: AT[1] - .35}, place = {x: AT[0], z: AT[1], up: .7, stand, touch: [[AT[0], y0 + .75, AT[1], .65]]}, R = rng(77), flowers = [], m = new THREE.Matrix4(), base = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), a = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0); let petals = null, caps = null, moth = null, run = null, dusk = 0, visit = 0;
  return {
    kind: 'primrose', reach: .5, size: .7, at: AT, places: [place],
    build(group) {
      const green = [], tone = k => new THREE.Color(['#6b8a3f', '#7c9a48', '#5d7c38'][k % 3]).multiplyScalar(.85 + R() * .3);
      for (const [i, [px, pz, tall]] of [[-.12, .04, 1.12], [.2, -.1, .98], [.04, .24, .8]].entries()) { const f = g(AT[0] + px, AT[1] + pz) - y0, lx = [-.06, .08, .02][i], lz = [.02, -.02, .08][i], P = u => [px + lx * u * u, f + tall * u, pz + lz * u * u];
        green.push([twig([P(0), P(.33), P(.66), P(1)], .0145, .006, 7), (x, y) => new THREE.Color('#7e9148').lerp(new THREE.Color('#9a4a3c'), Math.max(0, Math.min(.8, .9 - y * 1.1 + (fbm(x * 90, y * 60) - .5))))]);
        for (let k = 0; k < 20; k++) { const u = .05 + k * .037, b = k * 2.4 + i, l = .23 - .13 * u; green.push([leaf(l, .3, -.3).rotateX(-.35).rotateY(b).translate(...P(u)), tone(k)]); }
        for (let k = 0; k < 9; k++) { const b = k * 2.4 + i * 2, r = .28 + R() * .06; if (i === 0) green.push([leaf(r, .26, -.12).rotateX(-.06).rotateY(b).translate(px, f + .02, pz), tone(k)]); }
        // above, bud beside bud: those that open tonight, the next ones, and below them the pods of yesterday
        for (let k = 0; k < 5; k++) { const u = .8 + k * .035, b = k * 2.4 + i + .7, p = P(u), d = [Math.sin(b), Math.cos(b)]; green.push([leaf(.07, .4, -.2).rotateY(b).translate(...p), tone(k)]); if (k < 4 - (i === 2 ? 1 : 0)) { const o = [p[0] + d[0] * .055, p[1] + .05, p[2] + d[1] * .055]; green.push([twig([p, [p[0] + d[0] * .03, p[1] + .016, p[2] + d[1] * .03], o], .0036, .0044, 5), '#a3ad58']); flowers.push({x: AT[0] + o[0], y: y0 + o[1], z: AT[1] + o[2], yaw: b, tilt: .85 - .1 * k, spin: R() * TAU, open: 0, start: -1, size: .95 + R() * .2, i}); } }
        for (let k = 0; k < 6; k++) { const b = k * 1.1, p = P(1); green.push([new THREE.SphereGeometry(1, 7, 6).scale(.0085, .024, .0085).translate(0, .02, 0).rotateX(.5).rotateY(b).translate(...p), '#93a552']); } for (let k = 0; k < 5; k++) { const b = k * 2.4 + 1, p = P(.62 + k * .035); green.push([new THREE.SphereGeometry(1, 7, 6).scale(.008, .026, .008).translate(0, .022, 0).rotateX(.45).rotateY(b).translate(p[0], p[1], p[2]), '#7f8d42']); } }
      const o = mesh(green, 'evening primrose', true); o.position.set(AT[0], y0, AT[1]); group.add(o);
      // one petal, its foot at the origin, spread along +z: broad, notched at the rim, finely veined
      const petal = new THREE.PlaneGeometry(1, 1, 8, 8).rotateX(-Math.PI / 2).translate(0, 0, .5), p = petal.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, z = p.getZ(i), w = .046 * Math.sin(Math.min(1, z * .82 + .12) * Math.PI * .62) ** .9, notch = 1 - .1 * Math.exp(-x * x * 14) * (z > .7 ? (z - .7) / .3 : 0); p.setXYZ(i, x * w, .012 * x * x * (1 - z * .4) + .01 * Math.sin(z * 3), z * .074 * notch); } petal.computeVertexNormals();
      petals = new THREE.InstancedMesh(shape([[petal, (x, y, z) => new THREE.Color('#f3dc3f').lerp(new THREE.Color('#fbf08a'), Math.min(1, z / .07)).multiplyScalar(.93 + .1 * Math.sin(Math.atan2(x, z + .01) * 46))]]), painted(), flowers.length * 4); const cap = new THREE.SphereGeometry(1, 8, 8, 0, Math.PI / 2).scale(.0125, .034, .0125).translate(0, .034, 0); caps = new THREE.InstancedMesh(shape([[cap, (x, y) => y > .05 ? '#b98a4c' : '#a9b25a']]), painted(), flowers.length * 4); petals.name = 'primrose petals'; caps.name = 'primrose caps'; petals.frustumCulled = caps.frustumCulled = false; petals.receiveShadow = caps.receiveShadow = true; group.add(petals, caps);
      moth = new THREE.Group(); moth.name = 'hawk moth'; moth.add(mesh([[new THREE.SphereGeometry(1, 14, 10).scale(.02, .019, .05).translate(0, 0, -.022), (x, y, z) => z < -.02 && Math.abs(Math.sin(z * 210)) > .62 ? '#c98a92' : '#8a7f55'], [new THREE.SphereGeometry(1, 12, 9).scale(.019, .018, .024).translate(0, .003, .03), '#a29562'], [new THREE.SphereGeometry(1, 10, 8).scale(.0125, .012, .013).translate(0, .003, .055), '#8a7f55'], ...[-1, 1].flatMap(k => [[new THREE.SphereGeometry(.0052, 8, 6).translate(k * .0095, .005, .06), '#17120f'], [twig([[k * .005, .011, .06], [k * .018, .026, .08]], .0016, .0012, 3), '#e6d9c0']]), [twig([[0, -.004, .066], [0, -.012, .1], [0, -.022, .135]], .0014, .001, 3), '#3a2c22']], 'hawk moth body'));
      const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .034, .13, .004, .016, .1, .002, -.03, 0, 0, .034, .1, .002, -.03, .05, 0, -.034, 0, 0, .034, .05, 0, -.034, 0, 0, -.004], 3)); wing.computeVertexNormals(); const pink = (x, y, z) => Math.abs(x) > .07 && z < .008 ? '#c98490' : z > .012 ? '#b56f7d' : '#a49a66'; moth.wings = [1, -1].map(k => { const w = mesh([[k > 0 ? wing.clone() : wing.clone().scale(-1, 1, 1), pink]], 'hawk moth wing'); w.position.set(k * .013, .008, .014); moth.add(w); return w; }); moth.scale.setScalar(1.35); moth.visible = false; group.add(moth);
    },
    start() { const eve = dusk > .3; run = {eve, t: 0}; if (eve) flowers.forEach((f, i) => { if (f.start < 0) f.start = -1; f.due = T.first + i * T.apart * .55; }); },
    update(t, dt, reduced) {
      if (t > (run.eve ? T.end : 3)) return null; run.t = t; if (run.eve) for (const f of flowers) if (f.start < 0 && t > f.due) { f.start = 0; if (!run.said) { run.said = true; c.cue('rustle', .35); } }
      const far = run.eve ? part(t, T.moth, T.moth + 1.2) : 0; return {state: run.eve ? trick('marvel', reduced ? .5 : t / T.end) : trick('sniffup', t / 3), yaw: Math.atan2(AT[0] - stand.x, AT[1] - stand.z), look: {x: AT[0] - .12 + .15 * far, z: AT[1] + .1, up: -.45}, tight: 1.55};
    },
    stop() { if (run?.eve) for (const f of flowers) if (f.start < 0) f.start = 0; run = null; },
    idle(dt, time, pos, {reduced, dusk: now = 0}) {
      dusk = now; const night = dusk > .3, seen = Math.hypot(pos.x - AT[0], pos.z - AT[1]); if (night && !run && seen > 14) for (const f of flowers) { f.start = -1; f.open = 0; } if (!night) for (const f of flowers) { if (f.open > 0) f.open = Math.max(0, f.open - dt * .35); if (f.open <= 0) f.start = -1; }
      flowers.forEach((f, i) => {
        if (night && f.start >= 0) { f.start += dt; f.open = reduced ? 1 : Math.min(1, f.start / OPENING); } const o = f.open, free = ease(o / .35), wide = ease((o - .18) / .82), jerk = o > .1 && o < .4 ? Math.sin(o * 90) * .02 : 0, sway = reduced ? 0 : Math.sin(time * 1.2 + i) * .02;
        q.setFromEuler(e.set(f.tilt * (.25 + .55 * wide) + jerk, f.yaw, sway, 'YXZ')); base.compose(v.set(f.x, f.y, f.z), q, s.setScalar(f.size * 1.18)); // rolled up it is a slim bud, each petal round the next; open, a shallow bowl
        for (let k = 0; k < 4; k++) { const turn = f.spin + k * TAU / 4 + (1 - wide) * 1.5; m.makeRotationAxis(Y, turn).multiply(base2.makeRotationAxis(X, -1.5 + 1.22 * wide)); a.set(.34 + .66 * wide, 1, .72 + .28 * wide); m.scale(a); m.setPosition(0, .004, 0); petals.setMatrixAt(i * 4 + k, base3.multiplyMatrices(base, m)); m.makeRotationAxis(Y, f.spin + k * TAU / 4).multiply(base2.makeRotationAxis(X, 2.5 * free)); m.setPosition(0, 0, 0); caps.setMatrixAt(i * 4 + k, base3.multiplyMatrices(base, m)); }
      }); petals.instanceMatrix.needsUpdate = caps.instanceMatrix.needsUpdate = true;
      // the moth: hums from flower to flower and drinks on the wing
      const calls = night && flowers.some(f => f.open > .9) && (run ? run.t > T.moth : seen < 14); visit += Math.max(-dt * .7, Math.min(dt * .75, (calls ? 1 : 0) - visit)); moth.visible = visit > .01 && !reduced; if (moth.visible) { const w = time / 1.9, i = Math.floor(w), k = ease((w - i - .62) / .38), f0 = flowers[i * 3 % 5], f1 = flowers[(i + 1) * 3 % 5]; const put = (f, out) => out.set(f.x + Math.sin(f.yaw) * .2 + .03, f.y + .11, f.z + Math.cos(f.yaw) * .2 + .05); put(f0, v); put(f1, a); v.lerp(a, k); const far = (1 - ease(visit)) * 1; v.x += far * 1.6 + Math.sin(time * 2.7) * .012; v.y += far * .9 + Math.sin(time * 3.9) * .012 + Math.sin(k * Math.PI) * .07; v.z -= far * .8; moth.position.copy(v); const f = k > .5 ? f1 : f0, to = Math.atan2(f.x - v.x, f.z - v.z); moth.rotation.set(.12, moth.rotation.y + Math.atan2(Math.sin(to - moth.rotation.y), Math.cos(to - moth.rotation.y)) * Math.min(1, dt * 7), 0, 'YXZ'); moth.wings.forEach((o, j) => { o.rotation.z = (j ? -1 : 1) * (.15 + Math.sin(time * 71) * .95); }); }
    },
    renew() { for (const f of flowers) { f.start = -1; f.open = 0; } visit = 0; },
  };
}
const base2 = new THREE.Matrix4(), base3 = new THREE.Matrix4();
