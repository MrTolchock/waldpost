/* The swing on the old oak on the hill in the south-east. Fuchs hops onto the board; every further tap and he swings higher, until he
   lets go at the front and flies off into the grass. The swing is a real pendulum: its speed comes from its length and
   the height it has, he only adds a little push in each round. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, leaf, mesh, part, trick, twig} from './common.js';

const LONG = 2.95, SEAT = .52, G = 9.4, OUT = 2.25, YAW = Math.PI / 2 - .38, UP = .85, FACE = [Math.sin(YAW), Math.cos(YAW)];
/** How far out he swings after so many taps (rad); after the last of them he lets go. */
/** SIT: how far below the board his feet would be, and how far back he sits; APART: half the width between the ropes. */
const HIGH = [.34, .5, .66, .8, .92], ALONE = 13, SIT = [.05, .0], APART = .55;

export function oakSwing(c) {
  const [ox, oz] = c.world.layout.TREES.find(([x, z]) => x === 72 && z === 45.2), g = c.groundY, side = [-FACE[1], FACE[0]], at = {x: ox + side[0] * OUT, z: oz + side[1] * OUT}, y0 = g(at.x, at.z), top = y0 + SEAT + LONG, place = {x: at.x, z: at.z, up: 1, stand: {x: at.x + .1, z: at.z + 1.1}, touch: [[at.x, y0 + .7, at.z, 1], [at.x, y0 + 1.9, at.z, 1.1]]};
  let ropes = null, shade = null, theta = 0, omega = 0, run = null, turned = 0;
  const seat = (l = LONG) => ({x: at.x + FACE[0] * Math.sin(theta) * l, y: top - Math.cos(theta) * l, z: at.z + FACE[1] * Math.sin(theta) * l});
  /** On by dt, in small steps. `aim`: how far out it shall swing (null: nobody pushes, and it comes to rest). */
  function swing(dt, aim) {
    for (let left = dt; left > 1e-5; left -= .008) { const h = Math.min(.008, left), w2 = G / LONG, was = omega; omega -= w2 * Math.sin(theta) * h;
      if (aim == null) omega *= 1 - .42 * h; else { const e = .5 * omega * omega + w2 * (1 - Math.cos(theta)), want = w2 * (1 - Math.cos(aim)); omega += Math.sign(omega || 1) * Math.max(-.25, Math.min(.42, (want - e) * .9)) * h; }
      theta += omega * h; if (was * omega < 0 && Math.abs(theta) > .2) { turned++; c.cue('creak', .35 + .3 * Math.abs(theta)); } }
  }
  return {
    kind: 'swing', reach: 1.15, size: 1.1, at: [at.x, at.z], places: [place], clear: [at.x, at.z, 1.5],
    build(group) {
      // the oak's bough reaches out level over the clearing: rough bark, moss along its top, two smaller boughs with leaves
      const bark = (x, y, z, n) => new THREE.Color('#8d5233').lerp(new THREE.Color('#bd7848'), .5 + .5 * Math.sin(x * 31 + z * 37 + y * 11) * Math.sin(y * 23 - x * 9)).lerp(new THREE.Color('#5f7f36'), Math.max(0, n - .55) * 1.5), along = (d, y, s = 0) => [ox + side[0] * d + FACE[0] * s, y, oz + side[1] * d + FACE[1] * s];
      const parts = [[twig([along(.2, top - .55), along(.8, top - .12), along(1.6, top + .09), along(OUT, top + .1), along(3.1, top + .12), along(3.9, top + .34)], .24, .1, 12), bark], [twig([along(2.9, top + .1), along(3.3, top + .3, .35), along(3.6, top + .62, .8)], .075, .02, 7), bark], [twig([along(1.2, top + .05), along(1.5, top + .4, -.4), along(1.7, top + .7, -.95)], .08, .02, 7), bark]];
      const R = k => { const v = Math.sin(k * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); }, greens = ['#4f8a34', '#6aa23f', '#3f7a2e', '#7fae48'];
      for (let k = 0; k < 74; k++) { const [d, y, s] = k < 30 ? [3.5 + R(k) * .6, .3 + R(k + 9) * .3, (R(k + 3) - .5) * .5] : k < 52 ? [3.2 + R(k) * .5, .3 + R(k + 9) * .5, .4 + R(k + 3) * .6] : [1.4 + R(k) * .5, .4 + R(k + 9) * .45, -.4 - R(k + 3) * .7], p = along(d, top + y, s); parts.push([leaf(.2 + R(k + 5) * .1, .66, .2).rotateX(-.5 + R(k + 1) * 1.3).rotateY(R(k + 2) * TAU).translate(...p), greens[k % 4]]); }
      // the ropes' loops round the bough
      for (const s of [-1, 1]) for (const w of [-.03, .03]) parts.push([new THREE.TorusGeometry(.155, .022, 6, 16).rotateY(YAW + Math.PI / 2 + Math.PI / 2).translate(...along(OUT + s * APART + w, top + .1)), '#cdb488']);
      group.add(mesh(parts, 'swing bough', true));
      // the swing hangs down from (0, 0, 0) and swings towards +z
      const grain = (x, y, z) => new THREE.Color('#a9794a').lerp(new THREE.Color('#7d5433'), .5 + .5 * Math.sin(z * 70 + Math.sin(x * 9) * 2)), rope = (x, y) => new THREE.Color(Math.sin(y * 95 + x * 40) > 0 ? '#d9c293' : '#b99b67'), board = [];
      board.push([new THREE.BoxGeometry(APART * 2 + .2, .055, .4, 12, 1, 8).translate(0, -LONG, 0), grain]); for (const s of [-1, 1]) { board.push([new THREE.CylinderGeometry(.019, .019, LONG - .02, 7, 60, true).translate(s * APART, -LONG / 2, 0), rope], [new THREE.SphereGeometry(.045, 10, 8).scale(1, 1.2, 1).translate(s * APART, -LONG - .06, 0), '#c4a973'], [new THREE.CylinderGeometry(.03, .024, .09, 8).translate(s * APART, -LONG - .13, 0), '#d9c293']); }
      ropes = mesh(board, 'swing', false); ropes.rotation.order = 'YXZ'; ropes.rotation.y = YAW; ropes.position.set(at.x, top, at.z); group.add(ropes);
      shade = blob(.34); shade.scale.set(.5, 1, .34); shade.rotation.y = YAW; group.add(shade);
    },
    start(p, x, z) { run = {x, z, y: g(x, z), taps: 0, last: 0, off: null, on: false}; },
    /** Another tap while he swings: higher. */
    again() { if (run && !run.off) { run.taps++; run.last = run.t || 0; } return true; },
    update(t, dt, reduced) {
      run.t = t; const face = {x: at.x + .35, z: at.z + .1, up: .9};
      if (reduced) { theta = omega = 0; if (t > 5) return null; const s = seat(); return {state: {}, yaw: YAW - .7, at: {x: s.x, y: s.y + .03, z: s.z}, flat: true, look: face}; }
      if (t < UP) { const u = t / UP, k = part(u, .26, .82), s = seat(); theta *= 1 - Math.min(1, dt * 5); omega = 0; return {state: trick('hopin', u), yaw: YAW, at: {x: run.x + (s.x - run.x) * k, y: run.y + (s.y - SIT[0] - run.y) * k + Math.sin(k * Math.PI) * .4, z: run.z + (s.z - run.z) * k}, flat: true, look: face}; }
      if (!run.on) { run.on = true; omega = .75; c.cue('creak', .5); }
      if (!run.off) {
        const level = Math.min(HIGH.length - 1, run.taps); swing(dt, HIGH[level]);
        // he lets go on the way up at the front: after the last tap, or by himself when nobody taps any more
        const leave = run.taps >= HIGH.length || t - Math.max(run.last, UP) > ALONE; if (leave && omega > 0 && theta > .55 * HIGH[level] && theta < .8 * HIGH[level]) { const s = seat(), v = Math.min(3.3, omega * LONG); run.off = {t, x: s.x, y: s.y - SIT[0], z: s.z, h: v * Math.cos(theta), v: v * Math.sin(theta) + .5}; let y = 0, q = 0; do { q += .01; y = run.off.y + run.off.v * q - G / 2 * q * q; } while (y > g(run.off.x + FACE[0] * run.off.h * q, run.off.z + FACE[1] * run.off.h * q)); run.off.air = q; omega *= .7; }   // as he pushes off, the board falls back
       
        else { const s = seat(LONG + SIT[0]), pump = Math.max(-1, Math.min(1, omega / (.35 + 1.3 * HIGH[level]))); return {state: trick('swing', {tilt: theta, pump}), yaw: YAW, at: {x: s.x - FACE[0] * SIT[1], y: s.y, z: s.z - FACE[1] * SIT[1]}, flat: true, look: {x: at.x + FACE[0] * Math.sin(theta) * .9, z: at.z + .3, up: 1}}; }
      }
      swing(dt, null); const o = run.off, q = t - o.t, w = Math.min(q, o.air), x = o.x + FACE[0] * o.h * w, z = o.z + FACE[1] * o.h * w, foot = {x, z};
      if (q < o.air) return {state: trick('letgo', q / o.air), yaw: YAW - .1, at: {x, y: o.y + o.v * q - G / 2 * q * q, z}, flat: true, look: {x, z, up: .8}};
      if (!o.down) { o.down = true; c.cue('thud'); c.puff(x, g(x, z), z, 5); }
      const s = q - o.air; if (s > 2.5) return null; const ground = {x, y: g(x, z), z};
      return s < .7 ? {state: trick('touchdown', s / .7), yaw: YAW - .3 * s, at: ground, flat: true, pos: foot, look: {x, z, up: .3}} : {state: {action: 'gesture', gesture: 'cheer', u: part(s, .7, 2.5)}, yaw: .3, at: ground, flat: true, pos: foot, look: {x, z, up: .2}, tight: .3};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      if (!run) { if (Math.abs(omega) + Math.abs(theta) > .01 && !reduced) swing(dt, null); else theta = reduced ? 0 : Math.sin(time * .9) * .012; }
      ropes.rotation.x = -theta; const s = seat(); shade.position.set(s.x, g(s.x, s.z) + .03, s.z);
    },
    renew() { theta = omega = 0; },
  };
}
