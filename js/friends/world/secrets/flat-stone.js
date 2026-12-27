/* A flat stone beside the path. Fuchs lifts it by its edge: below it is dark and damp, and those who live there hurry away
   from the light, beetles and woodlice; one rolls itself up, and the worm draws back into the earth. Then he lays the stone
   down again, gently, for it is their roof. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, lumpy, mesh, part, shape, painted, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const T = {hands: .55, up: 1.55, down: 6.1, laid: 7.0, end: 7.6}, OPEN = 1.12, HALF = .56, DEEP = .45, TURN = 1.0;   // TURN: the edge it turns on lies to the back, so that the child sees below it

const woodlouse = () => { const g = new THREE.SphereGeometry(1, 14, 10).scale(.04, .024, .064), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(.001, p.getY(i) + .008)); g.computeVertexNormals(); return shape([[g, (x, y, z) => Math.sin(z * 520) > .55 ? '#26262b' : '#5a5b63'], ...[-1, 1].map(s => [twig([[s * .008, .012, .05], [s * .022, .016, .072], [s * .034, .006, .084]], .0022, .001, 3), '#3c3c42'])]); };
const beetle = () => shape([[new THREE.SphereGeometry(1, 16, 10).scale(.036, .028, .054).translate(0, .034, -.014), (x, y) => Math.abs(x) < .0022 ? '#0d0d12' : y > .052 ? '#5a6890' : '#23283c'], [new THREE.SphereGeometry(1, 12, 8).scale(.027, .02, .02).translate(0, .031, .044), '#1f2334'], [new THREE.SphereGeometry(1, 10, 8).scale(.015, .013, .014).translate(0, .028, .066), '#14161f'], ...[-1, 1].flatMap(s => [[.03, .02, .5], [0, .028, 0], [-.03, .034, -.6]].map(([z, w, a]) => [twig([[s * .024, .028, z], [s * (.046 + w * .3), .04, z + a * .026], [s * (.062 + w * .4), .002, z + a * .055]], .0036, .002, 4), '#15171f'])), ...[-1, 1].map(s => [twig([[s * .008, .032, .074], [s * .026, .042, .1], [s * .042, .034, .118]], .0024, .0014, 3), '#15171f'])]);

export function flatStone(c, AT = [-10, 3.5]) {
  const R = rng(35), place = {x: AT[0], z: AT[1], up: .1, stand: {x: AT[0] - HALF - .4, z: AT[1] - .05}}; let slab = null, bugs = [], worm = null, run = null, lid = 0, y0 = 0;
  const hinge = new THREE.Vector3(), v = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), WORM = 17;
  const home = b => { b.x = b.hx; b.z = b.hz; b.yaw = b.hy; b.away = 0; b.o.visible = false; b.o.scale.setScalar(1); b.ball = 0; };
  return {
    kind: 'stone', reach: .5, size: .6, at: AT, clear: [...AT, .95], places: [place],
    build(group) {
      y0 = c.groundY(...AT); const g = lumpy(new THREE.SphereGeometry(1, 40, 22), .16, 1.6, 3), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), out = 1 + .09 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 5); p.setXYZ(i, x * HALF * out, (Math.sign(y) * Math.abs(y) ** .55) * .085 * (1 + .25 * fbm(x * 3 + 4, z * 3)) , z * DEEP * out); } g.computeVertexNormals();
      const grey = new THREE.Color(), moss = new THREE.Color('#6f7f3a'), pale = new THREE.Color('#c9c7b0');
      const stone = mesh([[g, (x, y, z, up) => { const n = fbm(x * 14 + 3, z * 14 + y * 20), k = fbm(x * 5 + 9, z * 5 + 2); if (up < -.15) return grey.set('#75593f').multiplyScalar(.5 + 1.0 * n); grey.set('#8f8a80').multiplyScalar(.62 + .7 * n); if (k > .6) grey.lerp(pale, Math.min(.8, (k - .6) * 8)); const e = Math.hypot(x / HALF, z / DEEP); return grey.lerp(moss, Math.min(.85, Math.max(0, (e - .72) * 2.2 + (fbm(x * 8, z * 8 + 7) - .5) * 2.4))); }]], 'flat stone');
      slab = new THREE.Group(); { const e = DEEP * 1.02; slab.position.set(AT[0] + Math.cos(TURN) * e, y0 + .05, AT[1] - Math.sin(TURN) * e); stone.rotation.y = 0; stone.position.set(-Math.cos(TURN) * e, .035, Math.sin(TURN) * e); } hinge.set(Math.sin(TURN), 0, Math.cos(TURN)); slab.add(stone); group.add(slab);
      // the hollow it has pressed into the ground: damp earth with the runs of those who live there
      const bed = new THREE.CircleGeometry(1, 44, 0, TAU).rotateX(-Math.PI / 2), rings = new THREE.RingGeometry(.001, 1, 44, 9).rotateX(-Math.PI / 2), bp = rings.attributes.position; bed.dispose(); for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), out = (1 + .09 * Math.sin(-a * 3 + 1)) * .97, X = x * HALF * out, Z = z * DEEP * out; bp.setXYZ(i, X, c.groundY(AT[0] + X, AT[1] + Z) - y0 + .022 - .012 * Math.max(0, 1 - r * r) + (fbm(X * 20, Z * 20) - .5) * .014, Z); } rings.computeVertexNormals();
      const earth = mesh([[rings, (x, y, z) => { const r = Math.abs(fbm(x * 6 + 2, z * 6) - .5), run2 = r < .028 ? .55 : 1; return grey.set('#4a3322').multiplyScalar((.55 + .75 * fbm(x * 26, z * 26)) * run2); }]], 'under the stone'); earth.position.set(AT[0], y0, AT[1]); group.add(earth);
      for (let k = 0; k < 8; k++) { const kind = k < 2 ? 'beetle' : 'louse', o = new THREE.Mesh(kind === 'beetle' ? beetle() : woodlouse(), painted()); o.name = kind; o.castShadow = false; o.receiveShadow = true; const a = R() * TAU, r = .1 + R() * .55, b = {o, kind, k, hx: AT[0] + Math.cos(a) * r * HALF, hz: AT[1] + Math.sin(a) * r * DEEP, hy: R() * TAU, speed: kind === 'beetle' ? .5 : .16 + R() * .08, wait: kind === 'beetle' ? .15 + R() * .3 : .2 + R() * 1.1, out: k < 2 ? [1.0, 2.5][k] : a + (R() - .5), shy: k === 4}; group.add(o); home(b); bugs.push(b); }
      worm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial({color: '#c4826e'}), WORM); worm.name = 'worm'; worm.frustumCulled = false; worm.visible = false; worm.receiveShadow = true; for (let i = 0; i < WORM; i++) worm.setColorAt(i, new THREE.Color(i > 10 && i < 14 ? '#d99a80' : i % 2 ? '#b87a68' : '#c98a76')); group.add(worm);
    },
    start() { run = {step: 0}; for (const b of bugs) home(b); },
    update(t, dt, reduced) {
      if (t > T.end) { return null; } const yaw = Math.PI / 2 - .12, u = reduced ? (t > .3 && t < T.down ? 1 : 0) : t < T.down ? ease(part(t, T.hands, T.up)) : 1 - ease(part(t, T.down, T.laid)); lid = u;
      if (t > T.hands && !run.step) { run.step = 1; c.cue('stone', .7); } if (t > T.laid - .08 && run.step < 2) { run.step = 2; c.cue('stone'); }
      return {state: t < T.laid ? trick('lift', Math.max(.001, u)) : trick('gaze', .02), yaw, look: {x: AT[0] + .1, z: AT[1] + .1, up: -.35}, tight: t < T.down ? 1 : .4};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      if (!run) lid = Math.max(0, lid - dt * 1.4); slab.quaternion.setFromAxisAngle(hinge, -lid * OPEN); const lit = lid > .25;
      for (const b of bugs) {
        if (lid < .04) { if (b.o.visible) home(b); continue; } b.o.visible = b.away < 1; if (lit) b.t = (b.t || 0) + dt; else b.t = 0;
        if (b.shy) { b.ball += ((lit && b.t > .3 && b.t < 3.6 ? 1 : 0) - b.ball) * Math.min(1, dt * 7); b.o.scale.set(1 + .1 * b.ball, 1 + 1.0 * b.ball, 1 - .42 * b.ball); }
        if (b.t > b.wait && !(b.shy && b.t < 4) && !reduced) { const turn = Math.atan2(Math.sin(b.out - b.yaw), Math.cos(b.out - b.yaw)); b.yaw += turn * Math.min(1, dt * 3) + Math.sin(time * 7 + b.k * 2) * dt * 1.3; b.x += Math.sin(b.yaw) * b.speed * dt; b.z += Math.cos(b.yaw) * b.speed * dt; const r = Math.hypot(b.x - AT[0], b.z - AT[1]); if (r > .75) { b.away = Math.min(1, b.away + dt * 1.6); b.o.scale.setScalar(1 - ease(b.away)); } }
        b.o.position.set(b.x, c.groundY(b.x, b.z) + .02 + Math.abs(Math.sin(time * 30 + b.k)) * .002, b.z); b.o.rotation.y = b.yaw;
      }
      worm.visible = lid > .04; if (worm.visible) { const pull = ease(((this.wt = (this.wt || 0) + (lit ? dt : 0)) - 1.6) / 3); for (let i = 0; i < WORM; i++) { const w = i / (WORM - 1) - pull * 1.08, a = w * 5 + Math.sin(time * 2.2 - i * .5) * .12, x = AT[0] + .16 - .36 * w, z = AT[1] + .15 + Math.sin(a) * .05, r = w < 0 ? .0001 : .0165 * (1 + .14 * Math.sin(time * 4 - i * .9)) * (i > WORM - 4 ? .55 + .15 * (WORM - 1 - i) : 1); m.compose(v.set(x, c.groundY(x, z) + .034, z), q.setFromAxisAngle(Y, Math.cos(a) * .6), s.set(r * 1.35, r, r)); worm.setMatrixAt(i, m); } worm.instanceMatrix.needsUpdate = true; } else this.wt = 0;   // it comes back when the stone lies on it
    },
    renew() {},
  };
}
