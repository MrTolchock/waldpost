/* Touch-me-not by the brook: yellow flowers hanging on threads, and between them the green pods. When they are ripe the
   lightest touch is enough: the pod bursts, its five strips roll up and the seeds fly out. Fuchs gets a fright, and then he
   tries the next one. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, mesh, part, shape, painted, trick, twig} from './common.js';
import {reach} from '../textures.js';
import {rng} from '../noise.js';

const AT = [16.5, 16], T = {first: 1.15, second: 3.5, end: 6.6}, SEEDS = 72;

export function touchMeNot(c) {
  const g = c.groundY, y0 = g(...AT), stand = {x: AT[0] - .92, z: AT[1] - .42}, place = {x: AT[0], z: AT[1], up: .6, stand, touch: [[AT[0], y0 + .55, AT[1], .65]]}, R = rng(23), pods = [], seeds = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), uniforms = {uShake: {value: 9}, uTime: {value: 0}}; let shut = null, burst = null, grains = null, run = null, shake = 9, next = 0;
  const lay = () => { for (const p of pods) { p.open = 0; p.at = -1; } };
  const pop = p => { if (p.at >= 0) return; p.at = 0; shake = Math.min(shake, .12); c.cue('pop', .5 + .3 * R()); for (let k = 0; k < 7; k++) { const e = seeds[next = (next + 1) % SEEDS], a = R() * TAU; e.p.set(p.x, p.y - .06, p.z); e.v.set(Math.cos(a) * (.9 + R() * 1.5), 1.5 + R() * 1.9, Math.sin(a) * (.9 + R() * 1.5)); e.life = 4; } };
  return {
    kind: 'balsam', reach: .45, size: .7, at: AT, clear: [AT[0] - .1, AT[1] + .1, 1.0], places: [place],
    build(group) {
      const still = [], green = (h, k = 0) => new THREE.Color(['#6f9a3c', '#83a944', '#5f8a38', '#94b552'][(h + k) % 4]).multiplyScalar(.85 + R() * .3);
      for (const [i, [px, pz, tall]] of [[-.3, .06, .82], [.02, -.12, 1.0], [.3, .1, .9], [-.08, .26, .7], [.5, -.16, .72], [-.52, -.2, .64]].entries()) {
        const f = g(AT[0] + px, AT[1] + pz) - y0, lean = (R() - .5) * .2, joint = k => [px + lean * k * k + Math.sin(k * 9 + i) * .016, f + tall * k, pz + (R() - .5) * .012]; const pts = [0, .2, .4, .6, .8, 1].map(joint); still.push([twig(pts, .0125, .005, 7), (x, y) => new THREE.Color('#a8bf62').lerp(new THREE.Color('#b0705a'), Math.max(0, .5 - y * 1.6))]);
        for (let k = 1; k < 9; k++) { const u = .22 + k * .092, a = i + k * 2.4, l = .2 - .09 * u + R() * .03, b = pts[Math.min(5, Math.round(u * 5))], cx = Math.cos(a), cz = Math.sin(a), y = f + tall * u, bx = px + lean * u * u, st = .055; still.push([twig([[bx, y, b[2]], [bx + cx * st, y + .02, b[2] + cz * st]], .003, .002, 4), '#8fae52']); still.push([leaf(l, .62, -.35).rotateX(-.12 + R() * .2).rotateY(Math.PI / 2 - a).translate(bx + cx * st, y + .02, b[2] + cz * st), green(i, k)]);
          if (k > 2 && k % 2 === (i % 2)) { // a flower: a golden horn on a thread, with a curled spur and two broad lips
            const fx = bx + cx * .1, fz = b[2] + cz * .1, fy = y - .075, dir = Math.atan2(cx, cz), horn = new THREE.CylinderGeometry(.031, .007, .062, 12, 3, true), hp = horn.attributes.position; for (let j = 0; j < hp.count; j++) if (hp.getY(j) > .03) hp.setY(j, .031 + .008 * Math.sin(Math.atan2(hp.getZ(j), hp.getX(j)) * 3)); horn.computeVertexNormals(); const pieces = [[horn.rotateX(Math.PI / 2 - .15), '#f0c02c'], [twig([[0, .002, -.028], [0, -.006, -.05], [0, -.026, -.058], [0, -.034, -.044]], .0068, .002, 5), '#e3a91e'], ...[-1, 1].map(o => [new THREE.SphereGeometry(1, 10, 6).scale(.022, .004, .026).rotateZ(o * -.5).translate(o * .016, -.03, .046), '#f7d047']), [new THREE.SphereGeometry(1, 10, 6).scale(.02, .004, .014).rotateX(-.7).translate(0, .034, .034), '#f5c936'], [new THREE.SphereGeometry(.0065, 6, 5).translate(0, -.012, .03), '#c4561f']];
            for (const [o, col] of pieces) still.push([o.scale(1.75, 1.75, 1.75).rotateY(dir).translate(fx, fy, fz), col]); still.push([twig([[bx + cx * .02, y + .012, b[2] + cz * .02], [bx + cx * .07, y + .018, b[2] + cz * .07], [fx, fy + .06, fz]], .0022, .0016, 4), '#a9b95c']); }
          else if (k > 1) { const px2 = bx + cx * .085, pz2 = b[2] + cz * .085, py = y - .03; still.push([twig([[bx + cx * .015, y + .012, b[2] + cz * .015], [bx + cx * .06, y + .016, b[2] + cz * .06], [px2, py, pz2]], .002, .0015, 4), '#93a94c']); pods.push({x: AT[0] + px2, y: y0 + py, z: AT[1] + pz2, yaw: R() * TAU, tilt: (R() - .5) * .5, size: .85 + R() * .4, open: 0, at: -1}); } } }
      const stuff = reach(new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide})), before = stuff.onBeforeCompile; stuff.name = 'touch-me-not'; stuff.onBeforeCompile = (sh, r) => { before(sh, r); Object.assign(sh.uniforms, uniforms); sh.vertexShader = 'uniform float uShake,uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{float h=max(0.,transformed.y);transformed.x+=h*h*(.018*sin(uTime*1.3+position.x*3.)+.05*exp(-uShake*2.2)*sin(uShake*17.+position.x*4.));transformed.z+=h*h*.02*sin(uTime*1.1+position.z*4.);}'); }; stuff.customProgramCacheKey = () => 'touch-me-not';
      const o = new THREE.Mesh(shape(still), stuff); o.name = 'touch-me-not'; o.castShadow = o.receiveShadow = true; o.position.set(AT[0], y0, AT[1]); group.add(o);
      const pod = new THREE.SphereGeometry(1, 10, 12).scale(.0135, .055, .0135).translate(0, -.055, 0), pp = pod.attributes.position; for (let i = 0; i < pp.count; i++) { const a = Math.atan2(pp.getZ(i), pp.getX(i)), k = 1 + .14 * Math.cos(a * 5); pp.setX(i, pp.getX(i) * k); pp.setZ(i, pp.getZ(i) * k); } pod.computeVertexNormals();
      shut = new THREE.InstancedMesh(shape([[pod, (x, y) => y < -.1 ? '#7f9a3a' : Math.cos(Math.atan2(x, .01) * 5) > .6 ? '#a9c765' : '#8fb24c']]), painted(), pods.length); const strips = []; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, pts = []; for (let j = 0; j < 9; j++) { const w = j / 8 * 4.6, r = .023 * (1 - j / 13); pts.push([.006 + r * (1 - Math.cos(w)) * .9 + .004 * j, -.012 - r * Math.sin(w) * 1.3, 0]); } strips.push([twig(pts, .0052, .0028, 4).rotateY(a), '#b7cf74']); } burst = new THREE.InstancedMesh(shape([...strips, [new THREE.SphereGeometry(.006, 6, 5).translate(0, -.004, 0), '#8fae52']]), painted(), pods.length);
      grains = new THREE.InstancedMesh(shape([[new THREE.SphereGeometry(1, 7, 5).scale(.0085, .0085, .012), '#5a3a1e']]), painted(), SEEDS); for (const [o2, name] of [[shut, 'pods'], [burst, 'burst pods'], [grains, 'seeds of the touch-me-not']]) { o2.name = name; o2.frustumCulled = false; group.add(o2); } for (let k = 0; k < SEEDS; k++) seeds.push({p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0}); lay();
      const near = p => Math.hypot(p.x - stand.x, p.z - stand.z - .25) + Math.abs(p.y - y0 - .55); pods.sort((a, b) => near(a) - near(b));
    },
    start() { if (pods.filter(p => p.at < 0).length < 5) lay(); run = {left: pods.filter(p => p.at < 0), n: 0}; },
    update(t, dt, reduced) {
      if (t > (reduced ? 4 : T.end)) return null; const list = run.left, due = t < T.first ? 0 : t < T.second ? 1 + (t > T.first + .22 ? 1 : 0) : Math.min(list.length, 3 + Math.floor((t - T.second) / .11)); while (run.n < due) pop(list[run.n++]);
      return {state: trick('poke', reduced ? .3 : t / T.end), yaw: Math.atan2(AT[0] - stand.x, AT[1] - stand.z), look: {x: AT[0] + .1, z: AT[1] + .15, up: -.65}, tight: 1.55};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      shake += dt; uniforms.uShake.value = reduced ? 9 : shake; uniforms.uTime.value = reduced ? 0 : time % 1000;
      pods.forEach((p, i) => { if (p.at >= 0) p.at += dt; const o = p.at < 0 ? 0 : reduced ? 1 : ease(p.at / .12), sway = Math.sin(time * 1.3 + p.x * 3) * .05; q.setFromAxisAngle(Y, p.yaw).multiply(q2.setFromAxisAngle(X, p.tilt * .4 + sway)); v.set(p.x, p.y, p.z); shut.setMatrixAt(i, m.compose(v, q, s.setScalar(Math.max(1e-4, p.size * 2.0 * (1 - o))))); const wob = p.at >= 0 && p.at < .8 ? 1 + .35 * Math.exp(-p.at * 6) * Math.sin(p.at * 40) : 1; burst.setMatrixAt(i, m.compose(v, q, s.setScalar(Math.max(1e-4, p.size * 2.2 * o * wob)))); }); shut.instanceMatrix.needsUpdate = burst.instanceMatrix.needsUpdate = true;
      seeds.forEach((e, i) => { if (e.life > 0) { e.life -= dt; e.v.y -= 7 * dt; e.p.addScaledVector(e.v, dt); const f = g(e.p.x, e.p.z) + .008; if (e.p.y < f) { e.p.y = f; e.v.set(e.v.x * .4, Math.abs(e.v.y) > .8 ? -e.v.y * .28 : 0, e.v.z * .4); } } grains.setMatrixAt(i, m.compose(e.p, q.setFromAxisAngle(X, e.life * 9), s.setScalar(e.life > 0 ? Math.min(1, e.life * 2) * 1.5 : 1e-4))); }); grains.instanceMatrix.needsUpdate = true;
      if (!run && pods.some(p => p.at >= 0) && Math.hypot(pos.x - AT[0], pos.z - AT[1]) > 18) lay();
    },
    renew() { lay(); },
  };
}
