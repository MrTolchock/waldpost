/* The Nottingham catchfly (Silene nutans, Nickendes Leimkraut), at home in light woods all over Switzerland. By day its
   flowers hang limp, their petals rolled up, and one walks past them. At dusk they open one after another: five white
   petals, each split into two ribbons, bend right back, the stamens come out, it begins to smell sweet, and the hawk moth
   comes to drink. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, mesh, part, shape, painted, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const AT = [-8.5, -19], T = {first: .9, apart: .62, moth: 4.6, end: 11}, OPENING = 1.7;

export function nightCatchfly(c) {
  const g = c.groundY, y0 = g(...AT), stand = {x: AT[0] - .98, z: AT[1] - .35}, place = {x: AT[0], z: AT[1], up: .7, stand, touch: [[AT[0], y0 + .75, AT[1], .65]]}, R = rng(77), flowers = [], TUBE = .043, m = new THREE.Matrix4(), base = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), a = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0); let petals = null, cups = null, threads = null, moth = null, run = null, dusk = 0, visit = 0;
  return {
    kind: 'catchfly', reach: .5, size: .7, at: AT, places: [place],
    build(group) {
      const green = [], tone = k => new THREE.Color(['#5f8644', '#6d9350', '#547a3e'][k % 3]).multiplyScalar(.85 + R() * .3), stalk = (x, y) => new THREE.Color('#93b064').lerp(new THREE.Color('#a85a56'), Math.max(0, Math.min(.75, y * .95 - .15 + (fbm(x * 90, y * 50) - .5) * .6)));
            for (const [i, [px, pz, tall]] of [[-.1, .05, 1.0], [.13, -.07, .9], [.05, .17, .74], [-.2, -.12, .78], [.25, .12, .66]].entries()) { const f = g(AT[0] + px, AT[1] + pz) - y0, lx = [-.05, .07, .03, -.09, .1][i], lz = [.03, -.02, .08, -.02, .05][i], P = u => [px + lx * u * u, f + tall * u, pz + lz * u * u];
        green.push([twig([P(0), P(.33), P(.66), P(1)], .0105, .0048, 7), stalk]);
        for (let k = 0; k < 11; k++) { const b = k * 2.4 + i, l = .15 + R() * .07; green.push([leaf(l, .3, .22).rotateX(-.32 - R() * .3).rotateY(b).translate(px, f + .015, pz), tone(k)]); }   // the rosette on the ground
        for (let k = 0; k < 3; k++) for (const o of [0, Math.PI]) green.push([leaf(.15 - k * .035, .2, -.12).rotateX(-.75).rotateY(k * 1.57 + i + o).translate(...P(.2 + k * .17)), tone(k)]);   // two and two up the stem
        // all flowers lean to one side, towards whoever comes along the path, and nod
        for (let k = 0; k < 5 - (i > 2 ? 1 : 0); k++) { const u = .64 + k * .09, b = (i % 2 ? .75 : -.35) + (k % 2 ? .55 : -.45) + (R() - .5) * .3, p = P(u), l = .115 - k * .014, d = [Math.sin(b), Math.cos(b)], o = [p[0] + d[0] * l, p[1] + .035, p[2] + d[1] * l]; green.push([twig([p, [p[0] + d[0] * l * .5, p[1] + .045, p[2] + d[1] * l * .5], o], .0032, .0024, 5), stalk]);
          green.push([leaf(.035, .22, 0).rotateX(-.7).rotateY(b).translate(...p), tone(k)]); flowers.push({x: AT[0] + o[0], y: y0 + o[1], z: AT[1] + o[2], yaw: b, spin: R() * TAU, open: 0, start: -1, size: 1.0 + R() * .2, i}); } }
      const o = mesh(green, 'catchfly', true); o.position.set(AT[0], y0, AT[1]); group.add(o);
      // one petal, its foot at the origin, spread along +z and split almost down to the foot into two ribbons
      const ribbon = k => { const q = new THREE.PlaneGeometry(1, 1, 2, 8).rotateX(-Math.PI / 2).translate(0, 0, .5), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = .0062 + .0075 * Math.sin(Math.min(1, z * .9 + .1) * Math.PI) ** .8, apart = z < .28 ? .0035 * z / .28 : .0035 + .017 * ((z - .28) / .72); p.setXYZ(i, k * apart + x * w, .003 * Math.sin(z * 9 + k) - .012 * z * z, z * .058); } q.computeVertexNormals(); return [q, (x, y, z) => new THREE.Color('#f7f3ea').lerp(new THREE.Color('#dfe2c2'), Math.max(0, 1 - z / .02)).multiplyScalar(1.6)]; };
      const crown = [-1, 1].map(k => [new THREE.PlaneGeometry(.005, .008).translate(k * .003, .004, .006), '#ffffff']);
      petals = new THREE.InstancedMesh(shape([ribbon(-1), ribbon(1), ...crown]), painted(), flowers.length * 5);
      // the cup: a slim sticky tube, striped green and red
      const tube = new THREE.CylinderGeometry(.0092, .0055, TUBE, 10, 5, true).translate(0, TUBE / 2, 0), tp = tube.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i) / TUBE, k = 1 + .3 * Math.sin(y * Math.PI); tp.setX(i, tp.getX(i) * k); tp.setZ(i, tp.getZ(i) * k); } tube.computeVertexNormals();
      cups = new THREE.InstancedMesh(shape([[tube, (x, y, z) => Math.cos(Math.atan2(x, z) * 5) > .1 ? '#a65a60' : '#c3d199'], [new THREE.SphereGeometry(.0057, 8, 6), '#7f9a55']]), painted(), flowers.length);
      threads = new THREE.InstancedMesh(shape(Array.from({length: 8}, (_, k) => { const b = k / 8 * TAU, l = .034 + (k % 3) * .007, x = Math.sin(b), z = Math.cos(b); return [[twig([[x * .003, 0, z * .003], [x * .007, l * .6, z * .007], [x * .013, l, z * .013]], .0009, .0007, 3), '#f4f1e2'], [new THREE.SphereGeometry(.0026, 6, 5).scale(1, .7, 1.4).translate(x * .013, l, z * .013), '#b9b05e']]; }).flat()), painted(), flowers.length);
      petals.name = 'catchfly petals'; cups.name = 'catchfly cups'; threads.name = 'catchfly stamens'; for (const o2 of [petals, cups, threads]) { o2.frustumCulled = false; o2.receiveShadow = true; group.add(o2); }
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
        // by day it hangs, its petals rolled in like wilted; at night it lifts its face and they bend right back
        q.setFromEuler(e.set(2.35 - .75 * wide + jerk, f.yaw, sway, 'YXZ')); base.compose(v.set(f.x, f.y, f.z), q, s.setScalar(f.size * 1.35)); cups.setMatrixAt(i, base);
        for (let k = 0; k < 5; k++) { m.makeRotationAxis(Y, f.spin + k * TAU / 5).multiply(base2.makeRotationAxis(X, -1.25 + .55 * free + 1.0 * wide)); m.scale(a.set(.5 + .5 * wide, 1, .3 + .2 * free + .5 * wide)); m.setPosition(Math.sin(f.spin + k * TAU / 5) * .006, TUBE, Math.cos(f.spin + k * TAU / 5) * .006); petals.setMatrixAt(i * 5 + k, base3.multiplyMatrices(base, m)); }
        m.makeScale(.6 + .4 * wide, Math.max(.02, wide), .6 + .4 * wide); m.setPosition(0, TUBE * .9, 0); threads.setMatrixAt(i, base3.multiplyMatrices(base, m));
      }); petals.instanceMatrix.needsUpdate = cups.instanceMatrix.needsUpdate = threads.instanceMatrix.needsUpdate = true;
      // the moth: hums from flower to flower and drinks on the wing
      const calls = night && flowers.some(f => f.open > .9) && (run ? run.t > T.moth : seen < 14); visit += Math.max(-dt * .7, Math.min(dt * .75, (calls ? 1 : 0) - visit)); moth.visible = visit > .01 && !reduced; if (moth.visible) { const w = time / 1.9, i = Math.floor(w), k = ease((w - i - .62) / .38), f0 = flowers[i * 3 % 5], f1 = flowers[(i + 1) * 3 % 5]; const put = (f, out) => out.set(f.x + Math.sin(f.yaw) * .21, f.y - .01, f.z + Math.cos(f.yaw) * .21); put(f0, v); put(f1, a); v.lerp(a, k); const far = (1 - ease(visit)) * 1; v.x += far * 1.6 + Math.sin(time * 2.7) * .012; v.y += far * .9 + Math.sin(time * 3.9) * .012 + Math.sin(k * Math.PI) * .07; v.z -= far * .8; moth.position.copy(v); const f = k > .5 ? f1 : f0, to = Math.atan2(f.x - v.x, f.z - v.z); moth.rotation.set(.12, moth.rotation.y + Math.atan2(Math.sin(to - moth.rotation.y), Math.cos(to - moth.rotation.y)) * Math.min(1, dt * 7), 0, 'YXZ'); moth.wings.forEach((o, j) => { o.rotation.z = (j ? -1 : 1) * (.15 + Math.sin(time * 71) * .95); }); }
    },
    renew() { for (const f of flowers) { f.start = -1; f.open = 0; } visit = 0; },
  };
}
const base2 = new THREE.Matrix4(), base3 = new THREE.Matrix4();
