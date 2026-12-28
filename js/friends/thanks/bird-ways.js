/* How a small bird stands, looks about, hops, pecks and flies. `spot` is where it is: {x, z, y: what it stands on, yaw}. Everything a
   scene wants from it goes through the generators at the end; `step(dt)` puts the body where all of it says. */
import {THREE} from '../../scene/materials.js';
import {BIRD, SIZE as S, songbird} from './songbird.js';
import {clamp, lerp, ease} from './director.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), soft = k => ease.io(clamp(k)), bump = k => Math.sin(clamp(k) * Math.PI), E = new THREE.Euler();
const quat = (yaw, pitch, roll = 0) => new THREE.Quaternion().setFromEuler(E.set(-pitch, yaw, roll, 'YXZ')), away = yaw => V(Math.sin(yaw), 0, Math.cos(yaw)), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** How each kind holds itself: [how upright, how far the neck is up]. */
const HOLD = {robin: [.62, .12], sparrow: [.5, .15], finch: [.55, .4]};

export function createBird(c, kind, {floor = () => 0, sound = () => {}} = {}) {
  const b = songbird(kind), [upright, neck] = HOLD[kind], me = {kind, g: b.g, mode: 'away', x: 0, z: 0, y: 0, yaw: 0, look: [0, 0], tilt: 0, hop: 0, crouch: 0, peck: 0, aim: V(), beak: 0, flick: 0, wing: 0, alert: 0, puff: 0, p: V(), v: V(0, 0, 1), beat: 0, brake: 0, time: Math.random() * 9}; b.g.visible = false;
  const now = {look: [0, 0], tilt: 0, alert: 0};
  function stand(dt) {
    const f = away(me.yaw), r = V(f.z, 0, -f.x), k = soft(me.peck), pitch = lerp(upright + .25 * me.alert - .3 * me.crouch, -.47, k), low = .22 * me.crouch, lift = me.hop, y = me.y; now.look = now.look.map((n, i) => n + (me.look[i] - n) * Math.min(1, dt * 22)); now.tilt += (me.tilt - now.tilt) * Math.min(1, dt * 18);
    const at = V(me.x, y + lift + BIRD.stand * S * (1 - low) + Math.sin(me.time * 5) * .0006, me.z).addScaledVector(f, (-.006 - .007 * Math.cos(pitch) + .004 * k) * S), q = quat(me.yaw, pitch), bend = .12 * (1 - k), rest = b.rest(at, q, bend, neck * (1 - k) + .5 * me.alert);
    const way = f.clone().multiplyScalar(Math.cos(now.look[0]) * Math.cos(now.look[1])).addScaledVector(r, Math.sin(now.look[0]) * Math.cos(now.look[1])).addScaledVector(UP, Math.sin(now.look[1])), up = UP.clone().addScaledVector(r, Math.sin(now.tilt)).addScaledVector(f, .1), down = f.clone().multiplyScalar(.62).addScaledVector(UP, -.78).normalize();
    const z = way.lerp(down, k).normalize(), h = rest.lerp(me.aim.clone().addScaledVector(down, -BIRD.beak * S), k); const air = clamp(lift / .02), feet = b.legs.map(l => ({at: V(me.x, y + Math.max(0, lift - .008), me.z).addScaledVector(r, l.s * -BIRD.apart * S * -1).addScaledVector(f, -.006 * air), up: UP, ahead: f.clone().addScaledVector(UP, -.7 * air).normalize()}));
    const w = me.wing, flap = w * .5 * Math.sin(me.time * 62), one = {open: .06 * me.flick + w * .8, flap: .1 * me.flick + flap, hand: flap * .5, twist: 0}; b.pose({at, q, bend, head: {at: h, z, up: k > .5 ? UP.clone().lerp(f, .5) : up}, feet, wings: [one, one], tail: {pitch: .10 - .5 * me.flick + .12 * k, spread: .06 + .25 * me.flick, yaw: 0}, beak: me.beak});
  }
  function flying(dt) {
    const v = me.v.clone(), flat = Math.hypot(v.x, v.z), yaw = Math.atan2(v.x, v.z), climb = Math.atan2(v.y, flat), br = me.brake; me.yaw = yaw; const pitch = lerp(clamp(climb * .7 + .22, -.4, .9), 1.05, br), roll = clamp(-(me.bank || 0), -.8, .8); me.beat += dt * lerp(8.5, 11.5, br) * Math.PI * 2 * (me.glide ? .001 : 1);
    const s = Math.sin(me.beat), c0 = Math.cos(me.beat), f = away(yaw), at = me.p.clone().addScaledVector(UP, -.010 * s * S * .5), q = quat(yaw, pitch, roll), rest = b.rest(at, q, .05, .3), wing = me.glide ? {open: .12, flap: 0, hand: 0, twist: 0} : {open: .78 + .2 * Math.max(0, c0), flap: .12 + .95 * s, hand: -.55 * c0, twist: lerp(.1, .55, br) * c0}; const look = f.clone().multiplyScalar(flat || 1).addScaledVector(UP, v.y * .6).normalize();
    const feet = b.legs.map(l => { const tucked = b.at(l.s * .009, -.026, -.008), out = me.land ? V(me.land.x, me.land.y, me.land.z).addScaledVector(V(f.z, 0, -f.x), l.s * BIRD.apart * S) : tucked; const e = soft((br - .35) / .65), w = tucked.lerp(out, e); return {at: w, up: UP.clone().lerp(f, .5 * (1 - e)).normalize(), ahead: f.clone().addScaledVector(UP, -.8 * (1 - e)).normalize()}; });
    b.pose({at, q, bend: .05, head: {at: rest, z: look, up: UP}, feet, wings: [wing, wing], tail: {pitch: -.05 - .35 * br, spread: .15 + .8 * br, yaw: 0}, beak: 0});
  }
  Object.assign(me, {
    step(dt) { me.time += dt; if (!b.g.visible) return; if (me.mode === 'fly') flying(dt); else stand(dt); },
    /** From p0 in a bow to {x, z}, and lands there; `via`: the points between. */
    *fly(points, {to = null, speed = 5.2, yaw = null} = {}) {
      const end = to ? V(to.x, floor(to.x, to.z) + BIRD.stand * S, to.z) : null, list = points.map(p => p.isVector3 ? p : V(...p)); if (end) list.push(end); const way = new THREE.CatmullRomCurve3(list, false, 'centripetal'), long = way.getLength(), a = V(), p = V(); let s = 0; me.land = to ? {x: to.x, y: floor(to.x, to.z), z: to.z} : null; me.mode = 'fly'; b.g.visible = true; me.brake = 0; sound('flutter', .3);
      while (s < long) { const left = long - s, k = to ? clamp((1 - left / .95)) : 0; me.brake = k; const v = to ? speed * lerp(1, .28, soft(k)) : speed * Math.min(1, .45 + s * .6); s = Math.min(long, s + v * c.D.dt); const u = s / long; way.getPointAt(u, me.p); way.getTangentAt(Math.min(1, u + .001), a); const yaw0 = Math.atan2(me.v.x, me.v.z), yaw1 = Math.atan2(a.x, a.z); me.bank = lerp(me.bank || 0, turn(yaw0, yaw1) / Math.max(.004, c.D.dt) * .12, .2); me.v.copy(a).multiplyScalar(v); if (yaw !== null && k > 0) { const w = Math.atan2(me.v.x, me.v.z), n = w + turn(w, yaw) * soft(k), h = Math.hypot(me.v.x, me.v.z); me.v.x = Math.sin(n) * h; me.v.z = Math.cos(n) * h; } yield null; }
      if (!to) { b.g.visible = false; me.mode = 'away'; return; }
      Object.assign(me, {mode: 'stand', x: to.x, z: to.z, y: me.land.y, hop: 0, crouch: .8, wing: 1, yaw: Math.atan2(me.v.x, me.v.z), look: [0, 0], peck: 0, bank: 0}); yield* c.D.over(.28, u => { me.wing = 1 - u; me.crouch = .8 * (1 - u); }); me.wing = 0; yield* me.flicks(1);
    },
    /** Wings and tail twitch, as they do after landing or when something moves. */
    *flicks(n = 1) { for (let i = 0; i < n; i++) { yield* c.D.over(.16, u => { me.flick = bump(u); }, u => u); me.flick = 0; yield .05; } },
    /** Hops both feet at once to {x, z}, as many as it takes; `stop()` ends it after the hop it is in. */
    *hops(to, {long = .15, quick = 1, stop = () => false, face = true} = {}) {
      const d0 = Math.hypot(to[0] - me.x, to[1] - me.z); if (d0 < .02) return; const want = Math.atan2(to[0] - me.x, to[1] - me.z); if (face && Math.abs(turn(me.yaw, want)) > .5) yield* me.turns(want); const n = Math.max(1, Math.round(d0 / long)), x0 = me.x, z0 = me.z, y0 = me.yaw;
      for (let i = 0; i < n && !stop(); i++) { const a = i / n, e = (i + 1) / n, h = .028 + .05 * d0 / n; yield* c.D.over(.07 / quick, u => { me.crouch = .55 * u; }); const f0 = me.y, f1 = floor(lerp(x0, to[0], e), lerp(z0, to[1], e)); yield* c.D.over(.15 / quick, u => { const w = lerp(a, e, u); me.x = lerp(x0, to[0], w); me.z = lerp(z0, to[1], w); me.y = lerp(f0, f1, u); me.hop = bump(u) * h; me.crouch = .55 * (1 - u); if (face) me.yaw = y0 + turn(y0, want) * Math.min(1, w * 1.6); }, u => u); me.hop = 0; me.y = f1; yield* c.D.over(.06 / quick, u => { me.crouch = .4 * bump(u); }, u => u); yield .05 + Math.random() * .12; }
    },
    /** Turns on the spot with one or two small hops. */
    *turns(yaw) { const y0 = me.yaw, d = turn(y0, yaw), n = Math.abs(d) > 1.5 ? 2 : 1; for (let i = 0; i < n; i++) yield* c.D.over(.15, u => { me.yaw = y0 + d * (i + u) / n; me.hop = bump(u) * .022; }, u => u); me.hop = 0; },
    /** Picks up what lies at `at` (Vector3); `taken` is called when the beak has it. */
    *pecks(at, taken) { me.aim.copy(at); me.look = [0, 0]; yield* c.D.over(.13, u => { me.peck = u; }, u => u); taken?.(); me.beak = .25; yield .05; yield* c.D.over(.17, u => { me.peck = 1 - u; me.beak = .25 * (1 - u); }, u => u); me.peck = 0; for (let i = 0; i < 3; i++) yield* c.D.over(.11, u => { me.beak = .16 * bump(u); }, u => u); me.beak = 0; },
    /** Looks here and there, quick and still in between, as birds do. */
    *looks(secs) { let t = 0; while (t < secs) { me.look = [(Math.random() - .5) * 2, (Math.random() - .3) * .4]; me.tilt = (Math.random() - .5) * .8; const w = .22 + Math.random() * .5; t += w; yield w; } me.look = [0, 0]; me.tilt = 0; },
  });
  return me;
}
