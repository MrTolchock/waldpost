/* Flat pebbles on the shore of the pond. Fuchs throws one low over the water: it skips, three times or six, each time with
   a ring and each hop shorter than the last, and goes under with a small plop. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, lumpy, mesh, part, trick} from './common.js';
import {fbm} from '../noise.js';

const NEAR = [25, -16], T = {taken: .8, thrown: 1.62, long: 2.3}, HOPS = [4, 6, 3, 5, 7], FAST = 5.2, G = 9.4;

export function skipping(c) {
  const terrain = c.world.terrain, paw = new THREE.Vector3(), pebbles = []; let run = null, flying = null, turnNo = 0;
  // where the shore gives the longest stretch of open water
  let way = 0, stand = {x: NEAR[0], z: NEAR[1]}; { let best = -1; for (let dx = -2; dx <= 2; dx += .5) for (let dz = -2; dz <= 2; dz += .5) { const x = NEAR[0] + dx, z = NEAR[1] + dz; if (!c.world.walkable(x, z, .3)) continue; for (let k = 0; k < 48; k++) { const a = k / 48 * TAU, sx = Math.sin(a), sz = Math.cos(a); let dry = 0, wet = 0; while (dry < 2.6 && !(terrain.stillDepth(x + sx * dry, z + sz * dry) > .06)) dry += .2; while (wet < 13 && terrain.stillDepth(x + sx * (dry + wet), z + sz * (dry + wet)) > .06) wet += .25; const score = wet - dry * 2.2 - Math.hypot(dx, dz) * .3 - Math.max(0, -sx) * 3 - Math.max(0, sz) * 5; if (wet > 5 && score > best) { best = score; way = a; stand = {x, z, dry, wet}; } } } }
  const sx = Math.sin(way), sz = Math.cos(way), level = terrain.stillLevel(stand.x + sx * (stand.dry + 1.5), stand.z + sz * (stand.dry + 1.5)), heap = {x: stand.x + sx * .42 + sz * .34, z: stand.z + sz * .42 - sx * .34}, place = {x: heap.x, z: heap.z, up: .06, stand};
  const lay = (o, k) => { const a = k * 2.4, r = .06 + .07 * k, x = heap.x + Math.cos(a) * r, z = heap.z + Math.sin(a) * r; o.visible = true; o.position.set(x, c.groundY(x, z) + .022, z); o.rotation.set(.1 * Math.sin(k), k * 1.3, .12 * Math.cos(k * 2)); };
  return {
    kind: 'pebbles', reach: .5, size: .6, at: [heap.x, heap.z], clear: [heap.x, heap.z, .7], places: [place], stand, way,
    build(group) { const tone = new THREE.Color(); for (let k = 0; k < 7; k++) { const r = .062 + .02 * ((k * 3) % 4) / 3, o = mesh([[lumpy(new THREE.SphereGeometry(1, 18, 12), .12, 1.4, k + 2).scale(r, r * .3, r * .82), (x, y, z) => tone.set(['#8e8c88', '#a79c8a', '#6f7478', '#b4ab9c'][k % 4]).multiplyScalar(.75 + .5 * fbm(x * 40 + k, z * 40 + y * 60))]], 'pebble'); group.add(o); pebbles.push(o); lay(o, k); } },
    start() { const o = pebbles.find(q => q.visible && q !== flying?.o) || pebbles[0]; run = {o, hops: HOPS[turnNo++ % HOPS.length], to: {x: stand.x, z: stand.z}, end: 0}; },
    update(t, dt, reduced) {
      const {o} = run, over = run.end && t - run.end; if (over > 2.2 || t > 12) return null;
      if (t > T.taken * .5 && !run.away) { run.from ||= o.position.clone(); if (c.gear.paw(paw)) o.position.lerpVectors(run.from, paw, ease(part(t, T.taken * .5, T.taken * .5 + .22))); o.rotation.set(0, t * 3, 0); }
      if (t > T.thrown && !run.away) { run.away = true; const y = o.position.y; flying = {o, y, x: o.position.x, z: o.position.z, n: run.hops, k: -1, t: 0, dur: 0, run}; flying.first = Math.min(stand.dry + 1.7, stand.dry + stand.wet * .3); c.cue('throw'); }
      const f = flying?.run === run ? flying : null, at = f || run.last || stand; if (f) run.last = {x: f.o.position.x, z: f.o.position.z}; if (run.away && !f && !run.end) run.end = t; const far = run.away ? Math.min(1, 2.6 / Math.max(.1, Math.hypot(at.x - stand.x, at.z - stand.z))) : 0, look = {x: stand.x + ((run.last?.x ?? stand.x) - stand.x) * far, z: stand.z + ((run.last?.z ?? stand.z) - stand.z) * far};
      if (t < T.taken) return {state: trick('pickup', t / T.taken), yaw: Math.atan2(heap.x - stand.x, heap.z - stand.z), look, tight: .5};
      if (t < T.taken + 1.65) return {state: trick('skim', (t - T.taken) / 1.65), yaw: way, look};
      return {state: run.end && run.hops > 4 ? {action: 'gesture', gesture: 'cheer', u: Math.min(1, over / 2.2)} : trick('gaze', Math.min(.8, .15 + (t - T.taken - 1.65) * .5)), yaw: way, look};
    },
    stop() { if (run && !run.away) lay(run.o, pebbles.indexOf(run.o)); run = null; },
    idle(dt, time, pos, {reduced}) {
      if (flying) { const f = flying, o = f.o; f.t += dt;
        if (f.k < 0 ? f.t > .34 : f.t > f.dur) { // it touches the water
          if (f.k < 0) { f.x = stand.x + sx * f.first; f.z = stand.z + sz * f.first; } else { f.x += sx * f.len; f.z += sz * f.len; } f.k++; f.t = 0; const s = 1 - f.k / (f.n + 2), wet = terrain.stillDepth(f.x, f.z) > .05, last = f.k >= f.n || !wet;
          if (wet) { c.drop(f.x, f.z, last ? 1 : .55 + .4 * s); if (!reduced) { c.spray.ring(f.x, level + .025, f.z, last ? .75 : .45 + .3 * s, last ? 1.5 : 1.1); c.spray.burst(f.x, level + .04, f.z, last ? 9 : 5, {up: last ? 1.7 : 1.2, out: .7, wide: .06, floor: level, drop: .05}); } c.cue(last ? 'plop' : 'skip', last ? 1.3 : .5 + .5 * s); }
          if (last) { o.visible = false; flying = null; return; } f.high = .34 * s * s + .05; f.dur = Math.sqrt(8 * f.high / G); f.len = Math.min(Math.min(stand.wet / (f.n + 1.2) * 1.5, 2.1) * (.45 + .75 * s), f.dur * FAST * (.45 + .4 * s));   // as long in the air as its height lets it
          }
        const u = f.k < 0 ? Math.min(1, f.t / .34) : Math.min(1, f.t / f.dur); if (f.k < 0) o.position.set(f.x + (stand.x + sx * f.first - f.x) * u, f.y + (level + .02 - f.y) * u * u, f.z + (stand.z + sz * f.first - f.z) * u); else o.position.set(f.x + sx * f.len * u, level + .02 + 4 * f.high * u * (1 - u), f.z + sz * f.len * u); o.rotation.set(.12, o.rotation.y + dt * 22, .1); }
      if (!run && !flying && pebbles.some(o => !o.visible) && (Math.hypot(pos.x - heap.x, pos.z - heap.z) > 18 || !pebbles.some(o => o.visible))) this.renew();
    },
    renew() { flying = null; pebbles.forEach(lay); },
  };
}
