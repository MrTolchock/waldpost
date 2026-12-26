/* Red deer in the dark spruce wood. By day only what a stag leaves behind is there: a young spruce he has rubbed bare with his
   antlers, and his prints. Fuchs stands still, a paw at his mouth; then the stag steps out between the trees, lifts his
   head and calls, and when Fuchs moves he turns his head to him. He stays for a while, his eyes on Fuchs, and walks off
   the other side; if Fuchs comes too near, he trots away. At dusk he comes by himself and calls now and then. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, lumpy, mesh, part, trick, twig} from './common.js';
import {standing, walk} from './beast.js';
import {DEER_PATHS} from '../big/layout.js';
import {redStag} from './red-deer-body.js';
import {fbm, rng} from '../noise.js';

/** The rubbed spruce; the stag's way in and his way out again, one after the other in a straight line where he stands. */
export const RUBBED = [25.7, -84.9], [IN, OUT] = DEER_PATHS;
/** Seconds: he comes from `from` metres on, `at` this pace; the call begins; Fuchs moves; the end. The recording: how wide his mouth is open, [from, to, how far]. */
const PACE = 1.2, SKIP = 3.4, CALLS = 1.1, MOVES = 10.2, END = 14.2, MOUTH = [[.55, 3.95, 1], [4.2, 6.7, .75]], LONG = 8.3;
const V = (...a) => new THREE.Vector3(...a), clamp = (k, a = 0, b = 1) => Math.max(a, Math.min(b, k)), mix = (a, b, k) => a + (b - a) * k, C = c => new THREE.Color(c), near = (v, w, k, dt) => v + (w - v) * Math.min(1, k * dt), turn = a => Math.atan2(Math.sin(a), Math.cos(a));

export function stagAtDusk(c) {
  const g = c.groundY, stand = {x: 27.6, z: -81.3}, [rx, rz] = RUBBED, [ex, ez] = OUT[0], still = [rx, g(rx, rz) + 1, rz, .9], him = [ex, g(ex, ez) - 60, ez, 1.3], place = {x: rx, z: rz, up: 1.2, stand, touch: [still, him]};
  let stag = null, ways = null, run = null, mode = 'gone', s = 0, v = 0, wait = 0, call = -1, head = 0, gaze = 0, lift = 0, here = 0, now = null, evening = 0;
  const arrive = () => { const d = ways.in.long - SKIP; return d / PACE + .5; };   // how long he walks before he stands
  const enter = from => { mode = 'in'; s = from; v = 0; call = -1; here = 0; };

  return {
    kind: 'deer', reach: .6, size: 1.2, at: [28.6, -85], clear: [28.7, -86.8, 2.6], places: [place],
    build(group) {
      const R = rng(4711), r = (a, b) => a + (b - a) * R(), parts = [], q = C('#000'), y0 = g(rx, rz), bare = (x, y, z) => { const h = y - y0, k = ease((h - .42) / .12) * (1 - ease((h - 1.32) / .14)) * ease((fbm(x * 14, y * 5 + z * 14) - .22) / .1); return q.set('#6a4c3b').lerp(C('#94775f'), fbm(x * 22, y * 16 + z * 22)).lerp(C('#e2b777').lerp(C('#b9803f'), fbm(x * 40, y * 5) * .8), k); };
      // the young spruce: its bark in shreds where he rubbed, the lower boughs broken off
      const line = [0, .5, 1, 1.5, 2, 2.45, 2.8].map((h, i) => [rx + .02 * Math.sin(i * 1.7), y0 - .05 + h, rz + .02 * Math.cos(i * 2.1)]); parts.push([twig(line, .062, .012, 12), bare]);
      for (let i = 0; i < 13; i++) { const a = r(0, TAU), h = r(.45, 1.35), l = r(.08, .22), p = [rx + Math.cos(a) * .06, y0 + h, rz + Math.sin(a) * .06]; parts.push([twig([p, [p[0] + Math.cos(a) * .05, p[1] - l * .4, p[2] + Math.sin(a) * .05], [p[0] + Math.cos(a) * .035, p[1] - l, p[2] + Math.sin(a) * .035]], .009, .003, 4), i % 2 ? '#8a6248' : '#c79a62']); }
      for (let i = 0; i < 9; i++) { const a = r(0, TAU), h = r(.5, 1.5), l = r(.07, .2), p = [rx + Math.cos(a) * .05, y0 + h, rz + Math.sin(a) * .05]; parts.push([twig([p, [p[0] + Math.cos(a) * l * .6, p[1] + .02, p[2] + Math.sin(a) * l * .6], [p[0] + Math.cos(a) * l, p[1] - .01, p[2] + Math.sin(a) * l]], .012, .006, 5), '#7a5a45']); }
      const bough = (h, a, l) => { const n = 9, P = [], w = l * .34; for (let i = 0; i < n; i++) for (const o of [-1, 1]) { const u0 = i / n, u1 = (i + 1.9) / n, d = [Math.cos(a), Math.sin(a)], e = [-d[1], d[0]], at = (u, k) => [rx + d[0] * l * u + e[0] * k, y0 + h - l * .42 * u * u + .05 * Math.sin(u * 3) - Math.abs(k) * .35, rz + d[1] * l * u + e[1] * k], wide = w * (1 - u0 * .82) * (i % 2 ? 1 : .8); P.push(...at(u0, 0), ...at(Math.min(1.06, u1), o * wide), ...at(Math.min(1, u0 + 1.15 / n), 0)); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.computeVertexNormals(); const N = b.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); return b; };
      for (let k = 0; k < 7; k++) { const h = 1.5 + k * .185, m = 7 - Math.floor(k / 2), l = .72 - k * .085; for (let i = 0; i < m; i++) { const b = bough(h + r(-.05, .05), i / m * TAU + k * .7 + r(-.15, .15), l * r(.85, 1.1)); parts.push([b, (x, y, z) => { const d = Math.hypot(x - rx, z - rz) / l; return q.set('#1f4a2a').lerp(C('#4d8a45'), clamp(d * .75 + (fbm(x * 20, z * 20) - .5) * .4)); }]); } }
      for (let i = 0; i < 26; i++) { const a = r(0, TAU), d = r(.1, .6), x = rx + Math.cos(a) * d, z = rz + Math.sin(a) * d, b = r(0, TAU), l = r(.04, .1); parts.push([twig([[x, g(x, z) + .012, z], [x + Math.cos(b) * l / 2, g(x, z) + .022, z + Math.sin(b) * l / 2], [x + Math.cos(b) * l, g(x, z) + .01, z + Math.sin(b) * l]], .009, .004, 4), i % 3 ? '#8a6248' : '#d3a567']); }
      // his prints: two pointed halves each, a scrape of dark earth where he pawed the ground
      const scrape = lumpy(new THREE.SphereGeometry(1, 26, 10), .25, 2.2, 3); { const p = scrape.attributes.position; for (let i = 0; i < p.count; i++) { const x = rx + .95 + p.getX(i) * .42, z = rz + .75 + p.getZ(i) * .3; p.setXYZ(i, x, g(x, z) + p.getY(i) * .016, z); } scrape.computeVertexNormals(); } parts.push([scrape, (x, y, z) => q.set('#4a3322').lerp(C('#6f5034'), fbm(x * 12, z * 12))]);
      for (let i = 0; i < 11; i++) { const u = i / 10, x = mix(28.9, 26.1, u) + (i % 2 ? .1 : -.1), z = mix(-86.9, -84.2, u) + Math.sin(u * 5) * .2 + (i % 2 ? -.09 : .09), a = Math.atan2(-2.8, 2.7) + r(-.12, .12); for (const o of [-1, 1]) parts.push([new THREE.SphereGeometry(1, 8, 5).scale(.021, .007, .05).translate(o * .025, 0, 0).rotateX(.05).rotateY(a).translate(x, g(x, z) + .006, z), '#2f2015']); }
      group.add(mesh(parts, 'rubbed spruce', true));
      stag = redStag(); stag.g.visible = false; group.add(stag.g); stag.shade = blob(.45); stag.shade.visible = false; group.add(stag.shade);
      const W = (points, o) => walk({points, floor: g, homes: stag.homes, ...o}); ways = {in: W(IN, {stride: 1.25, high: .13}), out: W(OUT, {stride: 1.25, high: .13}), flee: W(OUT, {stride: 2, off: [0, .5, .5, 0], duty: .46, high: .22, fold: 1})};
    },
    start() { run = {t: 0, called: false}; if (mode === 'gone' || mode === 'out' || mode === 'flee') { enter(SKIP); run.due = arrive() + CALLS; } else run.due = mode === 'in' ? Math.max(0, ways.in.long - s) / PACE + CALLS + .4 : 1.4; if (call >= 0 && call < LONG) run.due = 0; },
    update(t, dt, reduced) {
      const due = run.due, moves = due + MOVES - CALLS, end = due + END - CALLS; if (t > end) return null; run.t = t; run.turned = t > moves;
      if (!run.called && t >= due) { run.called = true; if (call < 0) { call = 0; c.cue('roar', 1); } } if (t >= .25 && t - dt < .25 && mode === 'in') c.cue('twig', .7); if (t >= 2.2 && t - dt < 2.2 && mode === 'in') c.cue('rustle', .4); if (t >= moves && t - dt < moves) c.cue('rustle', .35);
      const p = now || {x: ex, z: ez}, k = ease(t / 1.5), tx = clamp(mix(p.x, ex, .55), 27, 32.5), tz = clamp(mix(p.z, ez, .55), -91, ez), yaw = Math.atan2(p.x - stand.x, p.z - stand.z), quiet = 3.4;
      const what = reduced ? {} : t < quiet && due > 2 ? trick('hush', t / quiet) : t < moves ? trick('watch', {k: due > 2 ? ease((t - quiet) / .6) : ease(t / .6), up: .3 * ease((t - due) / 1.2)}) : {action: 'gesture', gesture: 'wave', u: part(t, moves, end)};
      return {state: what, yaw, look: {x: 2 * mix(stand.x, tx, mix(.75, .5, ease((t - due + 4) / 3))) - stand.x, z: 2 * mix(stand.z, tz, .28) - stand.z, up: .5 * k}, tight: mix(.8, 1.05, ease((t - due + 2) / 2.5))};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced, dusk = 0}) {
      dt = Math.min(dt, .1); evening = dusk; wait -= dt; const far = now ? Math.hypot(pos.x - now.x, pos.z - now.z) : 99, eve = dusk > .3, home = Math.hypot(pos.x - ex, pos.z - ez);
      if (mode === 'gone') { if (eve && !run && wait < 0 && home > 6 && home < 34 && pos.z > -90) enter(0); else { stag.g.visible = stag.shade.visible = false; him[1] = g(ex, ez) - 60; now = null; return; } }
      // where he is on his way
      if (mode === 'in') { const left = ways.in.long - s, full = PACE * (far < 4 ? 1.8 : 1); v = near(v, Math.min(full, .12 + left * 1.6), 4, dt); s += v * dt; if (left < .02) { mode = 'here'; here = 0; s = 0; v = 0; } }
      else if (mode === 'here') { here += dt; if (!run && far < 3.4 && call < 0) { mode = 'flee'; s = 0; v = .4; c.cue('twig', .9); } else if (!run && call < 0 && here > (eve ? 150 : 32)) { mode = 'out'; s = 0; v = 0; } else if (!run && eve && call < 0 && here > 3 && wait < 0 && home < 30) { call = 0; c.cue('roar', clamp(1.1 - home / 30, .25, .8)); wait = LONG + 22 + Math.random() * 14; } }
      else { const w = ways[mode], full = mode === 'flee' ? 3.6 : PACE; v = near(v, full, 2.2, dt); s += v * dt; if (mode === 'out' && !run && far < 2.6) v = near(v, 2.2, 3, dt); if (s >= w.long - .02) { mode = 'gone'; wait = 45; stag.g.visible = stag.shade.visible = false; return; } }
      const f = mode === 'here' ? ways.in.at(ways.in.long) : ways[mode].at(s); if (mode !== 'in') { const k = mode === 'here' ? ease(here / .5) : 1 - ease(s / .5), q = k ? standing(f, stag.homes, g).feet : null; if (q) f.feet = f.feet.map((a, i) => ({at: a.at.clone().lerp(q[i].at, k), tilt: a.tilt * (1 - k)})); } now = f; stag.g.visible = stag.shade.visible = true; him[0] = f.x; him[1] = g(f.x, f.z) + 1; him[2] = f.z;
      // the call: neck stretched out and up, mouth open for as long as the recording sounds
      if (call >= 0) { call += dt; if (call > LONG) call = -1; } const o = call < 0 ? 0 : MOUTH.reduce((m, [a, b, k]) => Math.max(m, k * ease((call - a) / .35) * (1 - ease((call - b + .5) / .5))), 0), up = call < 0 ? 0 : ease(call / .7) * (1 - ease((call - 6.6) / 1.2)); lift = near(lift, up, 6, dt);
      const sees = mode === 'here' && lift < .5 && (run ? run.turned : here > 1.5 && far < 16) || mode === 'flee' && s < 1, w = clamp(turn(Math.atan2(pos.x - f.x, pos.z - f.z) - f.yaw), -1.9, 1.9); gaze = near(gaze, sees ? w : 0, 2.6, dt); head = near(head, mode === 'here' ? 1 : 0, 2, dt);
      const go = reduced ? 0 : 1, fast = mode === 'flee' ? 1 : 0, nod = Math.sin(f.beat * TAU * 2 + .6) * (mode === 'here' ? 0 : .045), breath = Math.sin(time * 1.5) * .012 * go, alert = head * (1 - lift), shake = o * Math.sin(time * 23) * .012 * go;
      stag.pose({at: V(f.x, f.y + stag.tall + Math.abs(Math.sin(f.beat * TAU * (fast ? 1 : 2))) * (mode === 'here' ? 0 : fast ? .05 : .014) + breath * .3, f.z), yaw: f.yaw, pitch: f.pitch, feet: f.feet, loin: [Math.sin(f.beat * TAU) * .03 * (mode === 'here' ? 0 : 1), 0, 0], chest: [0, breath, 0],
        neck: [gaze * .3, .34 * (1 - head) + nod + lift * .34 - .04 * alert, 0], nape: [gaze * .32, -.1 * (1 - head) + lift * .1 + breath, 0], head: [gaze * .38 + Math.sin(time * .37) * .05 * alert * go, -.2 * (1 - head) - nod - lift * .86 + shake + .06 * alert, 0], tail: [Math.sin(time * 6) * .35 * Math.max(0, Math.sin(time * .8) - .6) * go * 2, .1 + .5 * fast]});
      stag.jaw.rotation.x = .5 * o * (1 + .07 * Math.sin(time * 19)); const back = Math.max(lift, fast * .7); stag.ears.forEach((e, i) => { const a = i ? 1 : -1; e.rotation.set(-.25 - .75 * back, a * (.55 - .3 * alert) + .3 * alert * Math.sin(time * .9 + i * 2) * Math.max(0, Math.sin(time * .53 + i)) * go, a * -(1.15 - .25 * alert * (gaze ? 1 : .5))); });
      const d = [Math.sin(f.yaw) * .42, Math.cos(f.yaw) * .42]; stag.shade.position.set(f.x + d[0], g(f.x + d[0], f.z + d[1]) + .03, f.z + d[1]); stag.shade.rotation.set(f.pitch, f.yaw, 0, 'YXZ'); stag.shade.scale.set(.36, 1, .85); stag.coat.far(3.5 + far);
    },
    renew() { mode = 'gone'; wait = 0; call = -1; now = null; gaze = lift = 0; },
    get now() { return {mode, s, x: now?.x, z: now?.z, yaw: now?.yaw, call, evening}; },
  };
}
