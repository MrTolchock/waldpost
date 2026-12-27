/* The hut of branches in the south-west. Somebody has begun it: half a ring of long branches leans on the trunk of a beech, and
   more lie ready on both sides. Fuchs takes one after the other, sets its foot on the ground and pushes, and it falls against
   the trunk as a long pole falls: slowly at first, then faster, with a little rebound. When all of them stand he goes in, sits
   down on the leaves and looks out; in the rain he stays dry there. What stands remains; a further tap brings him in again. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, lumpy, mesh, painted, trick, twig, AUTUMN} from './common.js';
import {fbm, rng} from '../noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), C = h => new THREE.Color(h);
/** The beech (layout.js TREES), which way the hut is open, how far out the branches stand, how high they lean on the trunk, how thick it is there. */
const TREE = [-99.6, 70.4], OPEN = .2, FOOT = 1.95, HIGH = 2.1, TRUNK = .53, LONG = 2.65, SEAT = 1.02;
/** Where a branch stands before his chest while he carries it (to his side, ahead of him), and at which places along it he holds it. */
const HOLD = [.27, .45], GRIP = [.46, .66], PACE = 3.3, TIP = .3;   // TIP: how far it leans away from him, clear of his face
const LEAN = Math.atan2(FOOT - TRUNK - .035, HIGH);
/** How a pole falls that leans a little and is pushed: its angle every 1/60 s, until it rests against the trunk. */
const FALL = (() => { const out = []; let a = TIP, v = .3; for (let i = 0; i < 150; i++) { v += 3 * 9.8 / (2 * LONG) * Math.sin(a) / 60; a += v / 60; if (a > LEAN) { a = LEAN; v = Math.abs(v) > .25 ? -.2 * v : 0; } out.push(a); } return out; })();
const LANDS = FALL.findIndex(a => a >= LEAN - 1e-6) / 60, fallen = t => FALL[Math.min(FALL.length - 1, Math.max(0, Math.floor(t * 60)))];
/** What he does with one branch (s): bends down to it, lifts it, turns with it, [walks], sets it down, pushes. */
const DO = {grab: .36, lift: .42, set: .22, push: .32};

export function branchHut(c) {
  const g = (x, z) => c.world.terrain.surface(x, z), [tx, tz] = TREE, y0 = g(tx, tz), at = (a, d) => [tx + Math.sin(a) * d, tz + Math.cos(a) * d], turnBy = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), [sx, sz] = at(OPEN, 2.7), [ix, iz] = at(OPEN, SEAT);
  /** His place and the way he looks when the foot of a branch is to stand at (x, z). */
  const behind = (x, z, yaw) => [x - Math.cos(yaw) * HOLD[0] - Math.sin(yaw) * HOLD[1], z + Math.sin(yaw) * HOLD[0] - Math.cos(yaw) * HOLD[1]];
  /** The four branches that are his work (more stand already, so that building does not take long): where each stands in the end, and where it lies now. */
  const POLES = [[-1, 1.13, 0], [-1, .6, 1], [1, 1.13, 0], [1, .6, 1]].map(([s, a, k], id) => { const way = OPEN + s * a, foot = at(way, FOOT), [px, pz] = at(OPEN + s * 1.2, 3.55), out = OPEN + s * (1.35 + (s > 0 ? .35 : 0)), lie = [px + Math.cos(out) * (k - 1) * .2, pz - Math.sin(out) * (k - 1) * .2]; return {id, s, way, foot, lie, out, state: 'lies', from: behind(...lie, out), to: behind(...foot, way + Math.PI)}; });
  const place = {x: tx, z: tz, up: 1, stand: {x: sx, z: sz}, touch: [[ix, y0 + .8, iz, 1.1], [tx, y0 + 1.2, tz, 1.2], ...[-1, 1].map(s => { const [x, z] = at(OPEN + s * 1.3, 4.2); return [x, y0 + .2, z, .8]; })]};
  let run = null, drops = null; const paws = [V(), V()], pos = {x: 0, z: 0}, D = V(), F = V(), S = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), A = V(); let wet = [];
  /** A branch with its foot at F, along the direction D; `out`: the side its leaves are on. */
  const put = (p, foot, dir, out) => { S.crossVectors(dir, out).normalize(); A.crossVectors(S, dir); M.makeBasis(S, dir, A); p.o.quaternion.setFromRotationMatrix(M); p.o.position.copy(foot); p.at = p.at || V(); p.at.copy(foot); p.dir = p.dir || V(); p.dir.copy(dir); };
  const lying = (p, f = F, d = D) => { const [x, z] = p.lie, X = x + Math.sin(p.out) * LONG, Z = z + Math.cos(p.out) * LONG; f.set(x, g(x, z) + .055, z); d.set(X, g(X, Z) + .16, Z).sub(f).normalize(); return p; };
  const standing = (p, lean, f = F, d = D) => { const [x, z] = p.foot, w = p.way + Math.PI; f.set(x, g(x, z) - .02, z); d.set(Math.sin(w) * Math.sin(lean), Math.cos(lean), Math.cos(w) * Math.sin(lean)); };
  const carried = (x, z, yaw, up, f = F, d = D) => { const s = Math.sin(yaw), k = Math.cos(yaw), X = x + k * HOLD[0] + s * HOLD[1], Z = z - s * HOLD[0] + k * HOLD[1]; f.set(X, g(X, Z) - .02 + up, Z); d.set(s * Math.tan(TIP), 1, k * Math.tan(TIP)).normalize(); };
  const rest = p => { if (p.state === 'stands') { standing(p, LEAN); put(p, F, D, S.set(Math.sin(p.way), .2, Math.cos(p.way)).clone()); } else { lying(p); put(p, F, D, UP); } };
  /** One long branch: crooked, with side twigs and leaves on the side z. Foot at the origin, along y. */
  function branch(parts, R, {long = LONG, thick = .046, leaves = 1, bushy = 1, from = .3, fresh = true, into = null}) {
    const r = (a, b) => a + (b - a) * R(), b1 = r(-.05, .05), b2 = r(-.04, .04), axis = u => [b1 * Math.sin(u * 5) * Math.min(1, u * 4), u * long, b2 * Math.sin(u * 4 + 1) * Math.min(1, u * 4)], bark = (x, y, z) => C('#6f5a47').lerp(C('#a08c76'), clamp(fbm(x * 30 + 3, y * 7 + z * 30) * 1.3 - .15)).lerp(C('#4a392c'), fbm(x * 60, y * 40) > .68 ? .6 : 0), put2 = o => into ? o.applyMatrix4(into) : o, tint = f => into ? (() => { const inv = into.clone().invert(), v = V(); return (x, y, z, up) => { v.set(x, y, z).applyMatrix4(inv); return f(v.x, v.y, v.z, up); }; })() : f;
    parts.push([put2(twig(Array.from({length: 7}, (_, i) => axis(i / 6)), thick, thick * .42, 8)), tint(bark)], [put2(lumpy(new THREE.SphereGeometry(thick * .98, 12, 8), .12, 9).scale(1, .35, 1)), C('#d3ab78')]);
    for (let k = 0; k < Math.round(9 * leaves); k++) { const u = from + (.96 - from) * k / Math.max(1, 9 * leaves - 1), s = k % 2 ? 1 : -1, l = r(.26, .46) * (1.15 - u * .4) * bushy, [x, y, z] = axis(u), q = v => [x + s * l * v, y + l * .62 * v, z + .035 * v + .03 * Math.sin(v * 3)]; parts.push([put2(twig([q(0), q(1)], .012, .004, 4)), tint(bark)]);
      const many = Math.round(9 * bushy); for (let j = 0; j < many; j++) { const v = .16 + .84 * j / (many - 1), [X, Y, Z] = q(v), e = j % 2 ? 1 : -1, o = leaf(r(.13, .18), .66, .1, false).rotateX(Math.PI / 2 * -1 + r(.12, .4)).rotateZ(-s * .95 + e * .75 + r(-.2, .2)).translate(X, Y, Z + r(.012, .05)); const col = fresh ? C(['#6d9a38', '#7fae44', '#8fbb50', '#5f8c30'][Math.floor(R() * 4)]) : C(R() < .5 ? AUTUMN[Math.floor(R() * AUTUMN.length)] : '#8a9a48'); parts.push([put2(o), col.multiplyScalar(r(.85, 1.12))]); } }
  }
  const walkTo = (from, to, t) => { const l = Math.hypot(to[0] - from[0], to[1] - from[1]), k = clamp(t * PACE / Math.max(.01, l)); return {x: mix(from[0], to[0], k), z: mix(from[1], to[1], k), on: k < 1, yaw: Math.atan2(to[0] - from[0], to[1] - from[1]), long: l / PACE}; };
  /** The steps of this visit, one after the other: [what, seconds, …]. */
  function plan(x, z) {
    const list = []; let here = [x, z]; const go = to => { const l = Math.hypot(to[0] - here[0], to[1] - here[1]); if (l > .06) list.push({what: 'walk', from: here, to, lasts: l / PACE}); here = to; }, todo = POLES.filter(p => p.state !== 'stands');
    if (todo.length) { const side = Math.sign(turnBy(OPEN, Math.atan2(x - tx, z - tz))) || 1; todo.sort((a, b) => (a.s === side ? 0 : 1) - (b.s === side ? 0 : 1) || a.id - b.id); let last = null;
      for (const p of todo) { if (last && last.s !== p.s) go(at(OPEN, 3.5)); go(p.from); list.push({what: 'grab', p, lasts: DO.grab}, {what: 'lift', p, lasts: DO.lift}); const l = Math.hypot(p.to[0] - here[0], p.to[1] - here[1]); list.push({what: 'carry', p, from: here, to: p.to, lasts: l / 2.8 + .2}, {what: 'set', p, lasts: DO.set}, {what: 'push', p, lasts: DO.push}); here = p.to; last = p; }
      list.push({what: 'admire', lasts: 1.1}); go(at(OPEN, 3.2)); }
    go(at(OPEN, 2.5)); go([ix, iz]); list.push({what: 'turn', lasts: .55}, {what: 'sit', lasts: 14}, {what: 'up', lasts: .6}); let t = 0; for (const s of list) { s.at = t; t += s.lasts; } return list;
  }
  return {
    kind: 'hut', reach: .6, size: 1.2, at: TREE, clear: [...at(OPEN, .9), 2.5], places: [place],
    build(group) {
      const R = rng(5150), r = (a, b) => a + (b - a) * R(), parts = [];
      // what stands already: long branches side by side round the back, thinner ones between them, old leaves and ferns over them
      const lean = (way, long, opt) => { const d = V(Math.sin(way + Math.PI) * Math.sin(LEAN), Math.cos(LEAN), Math.cos(way + Math.PI) * Math.sin(LEAN)), out = V(Math.sin(way), .2, Math.cos(way)), s = V().crossVectors(d, out).normalize(), n = V().crossVectors(s, d), [x, z] = at(way, FOOT); branch(parts, R, {long, into: new THREE.Matrix4().makeBasis(s, d, n).setPosition(x, g(x, z) - .02, z), ...opt}); };
      for (let k = 0; k < 8; k++) lean(OPEN + 2.03 + k / 7 * (TAU - 4.06), LONG + r(-.15, .2), {leaves: 1.15, fresh: k % 3 !== 1, thick: r(.04, .054)});
      for (const s of [-1, 1]) lean(OPEN + s * 1.66, LONG, {leaves: 2, bushy: 1.5, from: .42});
      for (let k = 0; k < 7; k++) lean(OPEN + 2.2 + k / 6 * (TAU - 4.4), LONG * r(.72, .95), {leaves: 1.3, fresh: k % 2 === 0, thick: .026});
      // the bed inside: dry leaves, thick where he sits
      for (let k = 0; k < 330; k++) { const a = r(0, TAU), d = Math.sqrt(R()), [cx, cz] = at(OPEN, SEAT + .1), x = cx + Math.cos(a) * d * .82, z = cz + Math.sin(a) * d * .72; if (Math.hypot(x - tx, z - tz) < TRUNK + .03) continue; parts.push([leaf(r(.11, .18), .64, r(.1, .35), false).rotateX(r(-.4, .25)).rotateY(r(0, TAU)).translate(x, g(x, z) + r(.005, .07) * (1.15 - d), z), C(AUTUMN[Math.floor(R() * AUTUMN.length)]).multiplyScalar(r(.7, 1.12))]); }
      for (let k = 0; k < 40; k++) { const a = OPEN + r(-1.4, 1.4), d = r(2.1, 3.6), [x, z] = at(a, d); parts.push([leaf(r(.1, .16), .64, r(.1, .3), false).rotateX(r(-.2, .2)).rotateY(r(0, TAU)).translate(x, g(x, z) + .015, z), C(AUTUMN[Math.floor(R() * AUTUMN.length)]).multiplyScalar(r(.7, 1.05))]); }
      // stones at its foot
      for (let k = 0; k < 9; k++) { const w = OPEN + 1.95 + k / 8 * (TAU - 3.9), [x, z] = at(w + r(-.06, .06), FOOT + r(.1, .2)), s = r(.07, .13); parts.push([lumpy(new THREE.SphereGeometry(s, 16, 11), .16, 5, k).scale(1.2, .72, 1).rotateY(k).translate(x, g(x, z) + s * .35, z), (X, y, Z, up) => C('#8d877b').multiplyScalar(.8 + .4 * fbm(X * 22, Z * 22 + y * 16)).lerp(C('#7f9c3d'), clamp((up - .3) * 2) * clamp((fbm(X * 6 + 4, Z * 6) - .36) * 5))]); }
      group.add(mesh(parts, 'hut', true));
      for (const p of POLES) { const own = []; branch(own, rng(90 + p.id * 7), {leaves: 2, bushy: 1.5, from: p.id % 2 ? .52 : .42}); p.o = mesh(own, 'branch'); p.o.name = 'branch ' + p.id; group.add(p.o); rest(p); }
      // in the rain: drops that run off the ends of the leaves at the door
      drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 7, 6).scale(1, 1.5, 1), painted(), 10); drops.name = 'drops'; drops.frustumCulled = false; drops.visible = false; group.add(drops); wet = Array.from({length: 10}, (_, i) => ({a: OPEN + (i % 2 ? 1 : -1) * r(.62, .95), d: r(1.2, 1.8), t: r(0, 1), s: r(.8, 1.4)}));
    },
    start(p, x, z) { run = {t: 0, x, z, list: plan(x, z), i: 0, hold: null, step: 0, faced: null}; },
    again() { return !!run; },
    update(t, dt, reduced) {
      const {list} = run; while (run.i < list.length && t >= list[run.i].at + list[run.i].lasts) { const s = list[run.i]; if (s.what === 'push') { s.p.state = 'falls'; s.p.since ??= t - s.lasts; } run.i++; } const s = list[run.i]; if (!s) return null;
      if (s.what === 'sit' && run.rain > .1 && t - s.at > s.lasts - 1) { s.lasts += dt; list.at(-1).at += dt; }   // while it rains he stays
      const q = t - s.at, k = clamp(q / s.lasts), p = s.p, cue = (w, n, l) => { if (q >= w && q - dt < w) c.cue(n, l); }, face = (yaw, speed = 9) => { run.faced = run.faced === null ? yaw : run.faced + turnBy(run.faced, yaw) * (1 - Math.exp(-dt * speed)); return run.faced; };
      const building = list.some(o => o.p) && run.i < list.length - 5, l = building || ['admire'].includes(s.what) ? {x: tx, z: tz + 2.6, up: .3, tight: .85} : {x: tx + .2, z: tz + 3.2, up: .05, tight: 1.55}; const v = run.view ||= {...l}; for (const n in l) v[n] += (l[n] - v[n]) * (1 - Math.exp(-dt * 1.8));
      const see = {look: {x: 2 * v.x - pos.x, z: 2 * v.z - pos.z, up: v.up}, tight: v.tight, close: 1.2};
      if (s.what === 'walk') { const w = walkTo(s.from, s.to, q); pos.x = w.x; pos.z = w.z; return {state: reduced ? {} : {moving: true, speed: PACE}, yaw: face(w.yaw, 12), pos, ...see}; }
      if (s.what === 'admire') { cue(.2, 'rustle', .2); return {state: trick('proud', {k: Math.min(ease(k / .2), ease((1 - k) / .15))}), yaw: face(OPEN + Math.PI + (pos.x > tx ? -.9 : .9), 6), pos, ...see}; }
      if (s.what === 'turn' || s.what === 'sit' || s.what === 'up') { pos.x = ix; pos.z = iz; const down = s.what === 'sit' ? ease(q / .5) : s.what === 'up' ? 1 - ease(k) : 0; if (s.what === 'sit') cue(.25, 'leaves', .5); return {state: trick('hutsit', {k: down, rain: run.rain || 0, hail: s.what === 'sit' ? ease((q - 1.2) / .3) * (1 - ease((q - 2.6) / .3)) : 0}), yaw: face(OPEN, s.what === 'turn' ? 8 : 12), pos, shade: s.what === 'turn' ? ease(k) : s.what === 'up' ? 1 - ease(k) : 1, ...see}; }
      // with a branch
      run.hold = p; p.state = 'held'; let bent = 0, walk = 0, sway = 0, grip = 1, yaw = p.out; const f1 = V(), d1 = V(), f0 = V(), d0 = V(); let out = UP.clone();
      if (s.what === 'grab') { [pos.x, pos.z] = p.from; bent = ease(k / .8); grip = ease((k - .2) / .6); lying(p); cue(.35, 'twig', .5); }
      if (s.what === 'lift') { bent = 1 - ease(k); lying(p, f0, d0); carried(pos.x, pos.z, p.out, .14, f1, d1); const m = ease(k); D.copy(d0).lerp(d1, m).normalize(); F.copy(f0).lerp(f1, m); out.set(-Math.sin(p.out) * m, 1 - m, -Math.cos(p.out) * m); cue(.05, 'bush', .35); }
      if (s.what === 'carry') { const m = clamp((q - .12) / (s.lasts - .24)), w = ease(m) * .35 + m * .65; pos.x = mix(s.from[0], s.to[0], w); pos.z = mix(s.from[1], s.to[1], w); yaw = p.out + turnBy(p.out, p.way + Math.PI) * ease(k); walk = ease(k / .12) * (1 - ease((k - .9) / .1)); run.step += dt * 9.5 * walk; if (Math.floor(run.step / Math.PI) !== Math.floor((run.step - dt * 9.5 * walk) / Math.PI)) c.cue('pawstep', .8); sway = Math.sin(run.step) * walk; carried(pos.x, pos.z, yaw, .14 + .02 * Math.abs(sway)); D.x += Math.cos(yaw) * .025 * sway; D.z -= Math.sin(yaw) * .025 * sway; D.normalize(); out.set(-Math.sin(yaw), .1, -Math.cos(yaw)); }
      if (s.what === 'set') { [pos.x, pos.z] = p.to; yaw = p.way + Math.PI; const m = ease(k); carried(pos.x, pos.z, yaw, .14, f0, d0); standing(p, TIP, f1, d1); F.copy(f0).lerp(f1, m); D.copy(d0).lerp(d1, m).normalize(); out.set(Math.sin(p.way), .1, Math.cos(p.way)); cue(.24, 'thud', .45); }
      let push = 0; if (s.what === 'push') { yaw = p.way + Math.PI; p.since ??= t; const a = fallen(t - p.since); standing(p, a); out.set(Math.sin(p.way), .2, Math.cos(p.way)); push = ease(k / .7); grip = 1 - ease((k - .45) / .4); }
      put(p, F, D, out); for (const i of [0, 1]) paws[i].copy(p.at).addScaledVector(p.dir, GRIP[i]).addScaledVector(V(-Math.sin(yaw), 0, -Math.cos(yaw)), .055);
      run.faced = yaw; return {state: reduced ? {} : trick('pole', {to: paws, grip, bent, walk, step: run.step, push}), yaw, pos, ...see};
    },
    stop() { const p = run?.hold; if (p && p.state === 'held') { if (p.since !== undefined) p.state = 'falls'; else { p.state = 'drops'; p.drop = {t: 0, f: p.at.clone(), d: p.dir.clone()}; } } run = null; },
    idle(dt, time, at0, {rain, wet: damp}) {
      dt = Math.min(dt, .05); if (run) run.rain = rain;
      for (const p of POLES) {
        if (p.state === 'falls') { p.age = (p.age ?? DO.push) + dt; standing(p, fallen(p.age)); put(p, F, D, V(Math.sin(p.way), .2, Math.cos(p.way))); if (p.age >= LANDS && !p.heard) { p.heard = true; c.cue('lean', 1); } if (p.age > 2.3) { p.state = 'stands'; rest(p); } }
        // he has let it go: it tips over and lies with the others again
        if (p.state === 'drops') { const d = p.drop; d.t += dt; const m = clamp(d.t / .75) ** 2, f1 = V(), d1 = V(); lying(p, f1, d1); put(p, F.copy(d.f).lerp(f1, m), D.copy(d.d).lerp(d1, m).normalize(), UP.clone().lerp(V(-Math.sin(p.out), 0, -Math.cos(p.out)), .9 * (1 - m))); if (d.t > .75) { p.state = 'lies'; c.cue('bush', .4); rest(p); } }
      }
      const runs = Math.max(rain, damp * .5); drops.visible = runs > .15; if (drops.visible) { wet.forEach((o, i) => { o.t += dt * o.s; const y1 = y0 + (FOOT - o.d) / (FOOT - TRUNK) * HIGH - .1, fall = .5 * 9.8 * Math.max(0, o.t - .5) ** 2, [x, z] = at(o.a, o.d), gy = g(x, z); if (y1 - fall < gy) o.t = -Math.random() * (rain > .2 ? .4 : 3); const k = o.t < 0 ? 0 : Math.min(1, o.t * 2.2); M.makeScale(k, k, k).setPosition(x, Math.max(gy, y1 - fall), z); drops.setMatrixAt(i, M); }); drops.instanceMatrix.needsUpdate = true; }
    },
    renew() { for (const p of POLES) { p.state = 'lies'; p.since = p.age = undefined; p.heard = false; if (p.o) rest(p); } },
    /** Under it the rain does not fall, once it stands. */
    get roof() { return POLES.every(p => p.state === 'stands') ? {x: tx, z: tz, y: y0, r: FOOT - .25} : null; },
    get now() { const s = run?.list[run.i]; return {doing: s?.what, stands: POLES.filter(p => p.state === 'stands').length, total: run && +(run.list.at(-1).at).toFixed(1)}; },
    /** For the proposal and the tests: all of them stand. */
    finish() { for (const p of POLES) { p.state = 'stands'; if (p.o) rest(p); } },
  };
}
