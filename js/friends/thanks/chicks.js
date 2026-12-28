/* The Blaumeise's three young have left the nest this morning and sit in a row on an old broken birch: hungry. She lets a leaf with
   caterpillars fall into Fuchs' paws, he stands behind the trunk, and whichever open beak the child taps gets one. When all are full
   the boldest makes its first flight, onto his head, another lands on his paw, and the smallest waits for its mother. */
import {THREE as T3} from '../../scene/materials.js';
import {TRICKS} from '../characters3d.js';
import {MOODS} from '../faces.js';
import {arm, bend} from '../fox-gear.js';
import {TAU} from '../world/secrets/common.js';
import {createChick} from './tit-chicks.js';
import {brokenBirch, caterpillar, plate} from './birch-log.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k)), bump = k => Math.sin(clamp(k) * Math.PI), v0 = new T3.Vector3(), q0 = new T3.Quaternion(), HANG = [-1, 1].map(s => new T3.Vector3(s * .034, -.235, .075).normalize());
/** One of his arms points at a place in the world. */
function reach(p, i, to, k) { const a = p.arms[i]; a.parent.updateWorldMatrix(true, false); a.rotation.y = 0; a.parent.worldToLocal(v0.copy(to)).sub(a.position).normalize(); a.quaternion.slerp(q0.setFromUnitVectors(HANG[i], v0), k); }
// he feeds them as their mother does: with his own mouth open
MOODS.feeding ||= {...MOODS.delighted, open: 1.05, round: .55, smile: .9, wide: .95, lift: .8, blush: .4};
Object.assign(TRICKS, {
  // he looks up to her and holds his paws out for what falls. u: {k, up: how far he looks up}
  catches(p, u, t) { for (const i of [0, 1]) arm(p, i, -1.34, -.46, u.k); if (p.head) { p.head.rotation.x -= .46 * u.up; p.head.rotation.z += .05 * Math.sin(t * 2); } if (p.tail) p.tail.rotation.y += Math.sin(t * 9) * .3 * u.k; },
  // behind the trunk, each paw at its own place in the world. u: {at: [V, V], k, bow, turn, nod}
  nurse(p, u, t) { bend(p, u.bow); if (p.body) p.body.rotation.y += u.turn * .35; for (const i of [0, 1]) reach(p, i, u.at[i], u.k); if (p.head) { p.head.rotation.x += u.nod - u.bow * .55; p.head.rotation.y += u.turn * .8; p.head.rotation.z += u.turn * -.16 + .03 * Math.sin(t * 1.9); } if (p.tail) p.tail.rotation.y += Math.sin(t * 7) * .22; },
  // stock-still, both arms stretched out like branches. u: {k, sag: [how far each gives under what sits on it], dip: of his head, up: he looks up, shake: he laughs without a sound}
  branches(p, u, t) { for (const i of [0, 1]) { const a = p.arms[i]; a.rotation.y *= 1 - u.k; arm(p, i, 0, 1.92 - u.sag[i] + .02 * Math.sin(t * 2.3 + i * 2), u.k); } if (p.head) { p.head.rotation.x *= 1 - .8 * u.k; p.head.rotation.x += .16 * u.dip - .10 * u.up; p.head.rotation.y *= 1 - .8 * u.k; p.head.rotation.z = p.head.rotation.z * (1 - .8 * u.k) + .035 * Math.sin(t * 31) * u.shake; } p.ears.forEach((e, i) => { e.rotation.z += (i ? 1 : -1) * .24 * u.up; }); if (p.body) p.body.position.y += .008 * Math.sin(t * 31) * u.shake; if (p.tail) p.tail.rotation.y += Math.sin(t * 2) * .08 * (1 - u.shake) + Math.sin(t * 10) * .3 * u.shake; },
  // the big bird's own wings. u: {open, flap, pitch, roll}
  wingbeats(p, u) { p.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.order = 'ZYX'; w.rotation.set(-.25 * u.open, -s * 1.25 * u.open, s * (u.flap * u.open + .08)); }); if (p.body) { p.body.rotation.x += u.pitch; p.body.rotation.z += u.roll; } },
});

const O = [-58.94, 58.8], at = (a, b) => [O[0] + a, O[1] + b], BACK = -.52, PLACES = [-.30, .22, .47], BIRD = [-57.6, 54.45, 2.38], A = 2.40, HERE = [BIRD[0] + Math.sin(A) * 1.02, BIRD[1] + Math.cos(A) * 1.02], SINK = .028;

export function createChicks(c) {
  const {THREE, V, forest, D, cam, fox, ui, sound, ground, fit} = c, tall = () => forest.camera.aspect < 1, me = {phase: 'off', home: [-55.9, 52.6, Math.atan2(BIRD[0] + 55.9, BIRD[1] - 52.6)], get young() { return young; }}, bird = {x: BIRD[0], z: BIRD[1], y: 0, yaw: 0, state: {}}, G = ground(...O);
  let birch = null, leaf = null, begs = 0, cats = [], young = [], shades = [], paw = [V(), V()], job = [0, 0], bow = .2, turn = 0, who = null, stand = null, fall = null; const p3 = (a, h, b = 0) => { const q = at(a, b); return V(q[0], G + h, q[1]); }, top = a => birch.top(O[0] + a), beak = () => V(BIRD[0] + Math.sin(bird.yaw) * .262, bird.y + .425, BIRD[1] + Math.cos(bird.yaw) * .262);
  const shots = {
    give: () => fit([V(BIRD[0] - .36, bird.y + .74, BIRD[1] + .3), V(HERE[0], ground(...HERE) + .02, HERE[1]), V(HERE[0] + .4, ground(...HERE) + 1.66, HERE[1] - .4), V(BIRD[0], bird.y - .05, BIRD[1])], [Math.sin(.72), .10, Math.cos(.72)], tall() ? .92 : .88, tall() ? .02 : 0),
    close: () => { const p = V(HERE[0] - .06, ground(...HERE) + .72, HERE[1] + .34); return fit([p.clone().add(V(-.42, -.26, .1)), p.clone().add(V(.42, -.26, .1)), V(HERE[0], p.y + .72, HERE[1])], [Math.sin(.05), .13, Math.cos(.05)], tall() ? .94 : .86, 0); },
    feed: () => fit([p3(-.63, .5), p3(.63, .5), p3(0, 1.70, -.45), p3(0, .17)], [0, .085, 1], tall() ? .97 : .95, 0),
    all: () => fit([p3(-.74, .8, -.4), p3(.74, .8, -.4), p3(-.70, .62, .04), p3(.70, .62, .04), p3(0, 1.74, -.45), p3(0, tall() ? .30 : .12)], [0, .06, 1], tall() ? 1 : .95, 0),
  };

  /* ---------- the birch, the leaf, the soft shade under each of them ---------- */
  function build() {
    const a = at(1.06, 0), b = at(-2.9, .12); birch = brokenBirch({from: V(a[0], ground(...a) + .55, a[1]), to: V(b[0], ground(...b) + .045, b[1]), foot: V(a[0], ground(...a), a[1])}); leaf = plate(); cats = PLACES.map((_, i) => i).map(i => caterpillar({seed: i, long: .142, thick: .0155}));
    young = PLACES.map((x, i) => ({i, x, small: i === 1, q: createChick({seed: i + 1, high: i === 1 ? .262 : .30}), t: i * .37}));
    shades = young.map(() => { const N = 14, M = 14, pos = [], col = [], idx = [], r = birch.wide(birch.on(O[0])) + .003; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N * 2 - 1, w = j / M * 2 - 1, a = w * 1.15, k = clamp(1 - Math.hypot(u, w)); pos.push(u * .125, Math.cos(a) * r - r, Math.sin(a) * r); col.push(.09, .06, .04, .62 * k * k * (3 - 2 * k)); } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const e = i * (M + 1) + j; idx.push(e, e + 1, e + M + 1, e + 1, e + M + 2, e + M + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1})); m.name = 'soft shade'; m.renderOrder = 1; return m; });
  }
  const SPOTS = [[-.146, .0], [.004, -.028], [.006, .026]];
  function serve() { cats.forEach((o, i) => { leaf.add(o); o.on = o.was = 'leaf'; o.visible = true; o.scale.setScalar(1); o.position.set(SPOTS[i][0], .0155, SPOTS[i][1]); o.rotation.set(0, (i - 1) * .12, 0); }); }
  /** They call as long as they are hungry, and it gets quieter with each that is full; while the leaf falls they are only heard from afar. */
  function begging(dt) { const n = young.filter(b => !b.fed).length; begs -= dt; if (!n || begs > 0) return; begs = lerp(.95, .42, n / 3) * (.8 + .4 * Math.random()); if (me.phase === 'give') { begs *= 1.7; sound('beg', .16); } else sound('beg', .30 + .11 * n); }
  const slope = () => { const a = top(-.1), b = top(.1); return Math.atan2(b.y - a.y, .2); };
  function lay() { leaf.visible = true; { const r = birch.wide(birch.on(O[0])) + .004, p = top(0), a = .30; leaf.position.set(p.x, p.y - r + Math.cos(a) * r + .003, p.z + Math.sin(a) * r); leaf.rotation.set(a, 0, slope()); } leaf.bend(1); }

  /* ---------- the young ---------- */
  /** `yaw` goes the short way round: after a flight in a circle it may stand a whole turn higher. */
  const glide = (o, want, k) => { for (const n in want) o[n] += (n === 'yaw' ? c.turned(o.yaw, want.yaw) : want[n] - o[n]) * k; };
  function acts(b, dt) {
    const {q} = b; b.t += dt; const t = b.t, w = t * (2.0 + .21 * b.i) * TAU, k = .5 + .5 * Math.sin(w), fast = Math.sin(t * 58 + b.i);
    switch (b.state) {
      case 'beg': q.mood = Math.sin(t * 1.7 + b.i * 2.1) > -.25 ? 'sing' : 'calm'; glide(q, {gape: .60 + .40 * k, lean: -.36 - .12 * k, roll: .09 * Math.sin(w * .5 + b.i), squash: -.03 - .07 * k, open: .13 + .07 * k, flap: .55 * fast, yaw: .16 * Math.sin(t * .9 + b.i * 1.4)}, Math.min(1, dt * 22)); break;
      case 'next': q.mood = 'surprised'; glide(q, {gape: 1, lean: -.50, roll: .05 * Math.sin(t * 17), squash: -.13, open: .26, flap: .7 * fast, yaw: 0}, Math.min(1, dt * 20)); break;
      case 'eat': q.mood = 'sing'; glide(q, {gape: .30 + .16 * Math.sin(t * 26), lean: -.62, roll: 0, squash: -.08, open: .05, flap: .3 * fast, yaw: 0}, Math.min(1, dt * 26)); break;
      case 'gulp': q.mood = 'bliss'; glide(q, {gape: 0, lean: .06, squash: .17, open: 0, flap: 0, roll: 0}, Math.min(1, dt * 24)); break;
      case 'full': q.mood = b.since < 1.1 ? 'bliss' : 'friendly'; b.since += dt; glide(q, {gape: 0, lean: .02 * Math.sin(t * 2), squash: .035 + .025 * Math.sin(t * 3.1), open: 0, flap: 0, roll: .10 * Math.sin(t * 1.6 + b.i * 2) , yaw: .35 * Math.sin(t * .8 + b.i * 2.2)}, Math.min(1, dt * 9)); break;
      case 'eager': b.since += dt; q.mood = 'delighted'; glide(q, {gape: .28 * Math.max(0, Math.sin(w * 1.3)), lean: -.12, squash: -.05 - .04 * k, open: 1, yaw: 0, roll: .05 * Math.sin(b.since * 9)}, Math.min(1, dt * 16)); q.flap = .75 * Math.sin(t * TAU * 8) * q.open; q.at.copy(b.home).add(V(0, .028 * Math.sin(b.since * 9) ** 2, 0)); break;
      case 'on': { const p = b.end(); q.mood = b.since < .5 ? 'surprised' : b.i % 2 ? 'delighted' : 'friendly'; b.since += dt; const s = b.since, land = Math.exp(-s * 6); glide(q, {gape: b.since > .5 && b.since < .75 ? .5 : 0, lean: .10 * Math.sin(t * 3 + b.i), roll: .10 * Math.sin(t * 2.3 + b.i) + .22 * Math.sin(s * 15) * land, open: clamp(1.1 - s * 1.7)}, Math.min(1, dt * 14)); glide(q, {yaw: b.face}, Math.min(1, dt * 9)); q.squash = .24 * Math.sin(Math.min(1, s * 5) * Math.PI) * (s < .2 ? 1 : 0) + .03; q.flap = .7 * Math.sin(t * TAU * 8) * q.open; q.at.copy(p); break; }
    }
  }
  /** What hangs from a paw, sticks out of a beak, or lies on the leaf. */
  function hold(o, dt) {
    o.t = (o.t || 0) + dt; if (o.on !== o.was) { o.was = o.on; o.mix = 0; o.p0 = o.position.clone(); o.q0 = o.quaternion.clone(); } if (o.on === 'leaf' || o.on === null) return; o.mix = Math.min(1, o.mix + dt / .13);
    if (typeof o.on === 'number') { const p = c.pawsOf('fox', o.on); o.position.copy(p).add(V(0, -.046, .030)); o.rotation.set(0, 0, -Math.PI / 2 + .20 * Math.sin(o.t * 11)); }
    else if (o.on?.q) { const m = o.on.q.mouth(), d = o.on.q.out(), s = lerp(.095, -.045, o.in); o.position.copy(m).addScaledVector(d, s); o.quaternion.setFromUnitVectors(v0.set(1, 0, 0), d.negate()); }
    if (o.mix < 1) { const k = soft(o.mix); o.position.lerpVectors(o.p0, v0.copy(o.position), k); o.quaternion.slerpQuaternions(o.q0, q0.copy(o.quaternion), k); }
  }

  /* ---------- Fuchs ---------- */
  const rest = i => top((i ? 1 : -1) * .105).add(V(0, .105, -.075));
  function* moves(i, to, secs, high = .04) { const id = ++job[i], a = paw[i].clone(); yield* D.over(secs, u => { if (job[i] !== id) return; paw[i].lerpVectors(a, to(), u); paw[i].y += Math.sin(u * Math.PI) * high; }); return job[i] === id; }
  function nursing(dt) {
    const need = Math.max(...[0, 1].map(i => Math.hypot(paw[i].x - (fox.x + (i ? .236 : -.236)), paw[i].y - fox.y - .64, paw[i].z - fox.z - .047))); bow += (clamp(.10 + 1.25 * (need - .34), .10, .46) - bow) * Math.min(1, dt * 13); turn += ((who ? Math.sign(who.x) * (.06 + 1.35 * Math.max(0, Math.abs(who.x) - .24)) : 0) - turn) * Math.min(1, dt * 9);
    fox.state = {action: 'trick', trick: 'nurse', u: {at: paw, k: 1, bow, turn, nod: .16}, rest: who && !who.fed ? 'feeding' : 'happy'};
  }

  function* give() {
    // she lets go of the stalk, and the leaf rocks down into his paws
    let up = 1; const g = {k: 0}; D.play((function* () { while (me.phase === 'give') { fox.state = {action: 'trick', trick: 'catches', u: {k: g.k, up}, rest: g.k < 1 ? 'happy' : 'delighted'}; yield null; } })()); sound('call:blueTit', .4); const hang = leaf.quaternion.clone(), flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, A + Math.PI, 0)), E = new THREE.Euler(), tilt = new THREE.Quaternion();
    yield* D.over(.34, u => { g.k = u; }); sound('rustle', .16); D.play(c.glide(shots.close, 1.1)); const p0 = leaf.position.clone(), p1 = V(); bird.state = {rest: 'delighted'};
    yield* D.over(.95, u => { p1.copy(c.inBoth()).add(V(0, .045, 0)); leaf.position.lerpVectors(p0, p1, u * u * .55 + u * .45); const w = Math.sin(u * 7.5) * (1 - u); leaf.position.x += Math.sin(A + Math.PI / 2) * .13 * w; leaf.position.z += Math.cos(A + Math.PI / 2) * .13 * w; tilt.setFromEuler(E.set(.35 * w, 0, .5 * w)); leaf.quaternion.slerpQuaternions(hang, flat, soft(u * 1.6)).multiply(tilt); leaf.bend(-.4 * u); up = 1 - .85 * u * u; }, u => u);
    sound('pop', .35); const y0 = fox.yaw, y1 = -.14; let t = 0; while (t < 1.25) { t += D.dt; const s = Math.exp(-t * 9) * Math.sin(t * 22) * .03, w = soft(t / .42); fox.yaw = y0 + c.turned(y0, y1) * w; leaf.position.copy(c.inBoth()).add(V(0, .05 - s, 0)); leaf.quaternion.setFromEuler(E.set(.46 * w, fox.yaw, 0, 'YXZ')); up = .15 - .42 * soft(t / .25) + .40 * soft((t - .42) / .28); yield null; }
    yield* c.dip(() => { me.phase = 'ready'; lay(); c.place(...at(0, BACK), 0); c.stage.clear = [O[0], O[1] + .8, 1.8, 2.1]; bird.yaw = Math.atan2(O[0] - BIRD[0], O[1] - BIRD[1]); bird.state = {rest: 'happy'}; for (const i of [0, 1]) paw[i].copy(rest(i)); bow = .2; turn = 0; c.cut(shots.feed()); });
    // whoever she taps gets the next one
    const ask = [0, 1, 2]; let n = 0; const hungry = () => ask.map(i => young[i]).filter(b => !b.fed).map(b => ({id: b.i, at: b.q.mouth(), mark: b.q.at.clone().add(V(0, .27, 0))}));
    while (hungry().length) { const hit = yield* c.turn({list: hungry, hint: n ? .55 : .15}); yield* feed(young[hit.id]); n++; }
    yield .7; who = null; yield .3; yield* flights();
  }
  function* feed(b) {
    const i = b.x > 0 ? 1 : 0, cat = cats.filter(o => o.on === 'leaf').sort((p, q) => (q.position.x - p.position.x) * (i ? 1 : -1))[0]; b.state = 'next'; who = b; sound('rustle', .08);
    yield* moves(i, () => cat.getWorldPosition(V()).add(V(.06, .055, -.02)), .26, .02); forest.scene.attach(cat); cat.on = i; yield* moves(i, () => b.q.mouth().add(V(0, .176, -.03)), .42, .05);
    yield .05; b.fed = true; cat.on = b; cat.in = 0; b.state = 'eat'; sound('pop', .4); D.play((function* () { yield* D.over(.55, u => { cat.in = u; }, u => u); cat.visible = false; cat.on = null; b.state = 'gulp'; yield .28; b.since = 0; b.state = 'full'; })()); yield .30; D.play(moves(i, () => rest(i), .42, .02)); yield .15;
  }

  /* ---------- the first flight ---------- */
  /** `hover`: a short way up, on which it does not turn its back on us. */
  function* fly(b, via, end, secs, {face = 0, hover = false} = {}) {
    const {q} = b; b.state = 'fly'; q.mood = 'surprised'; sound('flutter', .35); const e0 = end(), way = new THREE.CatmullRomCurve3([q.at.clone(), ...via, e0], false, 'centripetal'), last = q.at.clone(), p = V(), y0 = q.yaw;
    yield* D.over(secs, u => { way.getPointAt(clamp(u), p); p.addScaledVector(end().sub(e0), u * u); const w = bump(u); p.y += .035 * Math.sin(b.t * 17) * w; p.x += .03 * Math.sin(b.t * 11) * w; const dt = Math.max(.004, D.dt), vx = (p.x - last.x) / dt, vz = (p.z - last.z) / dt, sp = Math.hypot(vx, vz), br = soft((u - .68) / .32); last.copy(p); q.at.copy(p); if (sp > .15) { const to = Math.atan2(vx, hover ? Math.max(.5, vz) : vz) * (1 - br) + face * br; q.yaw += clamp(c.turned(q.yaw, to) * Math.min(1, dt * 11), -7 * dt, 7 * dt); } glide(q, {lean: lerp(.5, -.25, br), open: 1, squash: -.05, gape: .35, roll: .28 * Math.sin(b.t * 13) * w}, Math.min(1, dt * 14)); q.flap = .15 + .85 * Math.sin(b.t * TAU * 9); }, u => u < .5 ? 1.7 * u * u + .15 * u : 1 - (1.7 * (1 - u) ** 2 + .15 * (1 - u)));
    b.end = end; b.face = face; b.since = 0; b.state = 'on'; sound('pat', .3);
  }
  const headTop = () => c.crown('fox', .09).add(V(0, -.012, 0)), pawTop = i => c.pawsOf('fox', i).add(V(0, -.008, 0));
  function* flights() {
    me.phase = 'fly'; const [bold, small, right] = young, f = {k: 0, sag: [0, 0], dip: 0, up: 0, shake: 0}; bold.home = bold.q.at.clone(); bold.since = 0; bold.state = 'eager'; sound('flutter', .2); let mood = 'happy';
    yield* c.turn({at: () => bold.q.at.clone().add(V(0, .17, 0)), hint: .3}); const from = {bow, turn}; stand = () => { fox.state = {action: 'trick', trick: 'branches', u: f, rest: mood}; };
    // it goes round before him, once through the air, and comes down between his ears; the wind of it takes the empty leaf along
    const s = f.k; D.play((function* () { yield .55; fall = {t: 0, p: leaf.position.clone()}; yield .35; yield* D.over(.5, u => { f.k = u; }); })()); D.play(c.glide(shots.all, 1.9)); D.play((function* () { mood = 'curious'; yield .55; mood = 'surprised'; yield* D.over(.5, u => { f.up = u; }); })());
    yield* fly(bold, [p3(-.20, .76, .42), p3(.0, .90, .68), p3(.30, 1.16, .46), p3(.30, 1.60, -.02)], headTop, 2.5); D.play(D.over(.45, u => { f.dip = bump(u); }, u => u)); mood = 'delighted';
    yield .5; right.home = right.q.at.clone(); right.since = 0; right.state = 'eager'; yield .6; yield* fly(right, [p3(.47, .92, .20), p3(.52, 1.13, .0)], () => pawTop(1), 1.15, {hover: true}); D.play(sags(f, 1)); yield .45;
    // the smallest beats its wings as hard as it can, and sits down again
    small.home = small.q.at.clone(); small.state = 'try'; sound('flutter', .25); const q = small.q; q.mood = 'surprised'; yield* D.over(.42, u => { q.at.copy(small.home).add(V(0, .075 * Math.sin(u * Math.PI * .5), 0)); glide(q, {open: 1, lean: -.1, squash: -.10, gape: .2, roll: .25 * Math.sin(u * 14)}, Math.min(1, D.dt * 11)); q.flap = .9 * Math.sin(small.t * TAU * 9) * q.open; }, u => u); yield* D.over(.13, u => { q.at.copy(small.home).add(V(0, .075 * (1 - u * u), 0)); q.open = 1 - u; q.flap = .8 * (1 - u); }, u => u); sound('pat', .3); mood = 'laugh'; D.play(D.over(.9, u => { f.shake = bump(u); }, u => u));
    yield* D.over(.36, u => { q.squash = .26 * (1 - u) * Math.cos(u * 9); q.roll = .1 * (1 - u); q.gape = 0; q.lean = -.12 * (1 - u); }, u => u); small.since = 2; small.state = 'full'; yield* home(); mood = 'delighted'; yield .3;
    // there she is: with one flutter it is beside her
    { const p0 = q.at.clone(), p1 = top(-.07).add(V(0, -SINK * .9, .01)), y0 = q.yaw; small.state = 'hop'; q.mood = 'delighted'; sound('flutter', .2); yield* D.over(.55, u => { q.at.lerpVectors(p0, p1, u); q.at.y += .13 * bump(u); q.yaw = y0 * (1 - u) - 1.1 * bump(u) - .35 * u; glide(q, {open: bump(u), lean: .1, squash: -.04, roll: 0, gape: .3}, Math.min(1, D.dt * 15)); q.flap = .8 * Math.sin(small.t * TAU * 9) * q.open; }, u => u); small.x = -.07; small.state = 'nest'; q.mood = 'bliss'; const o0 = q.open, g0 = q.gape; yield* D.over(.4, u => { const away = 1 - clamp(u * 3); q.open = o0 * away; q.gape = g0 * away; q.flap *= away; q.squash = .16 * bump(u) + .04; q.lean = .04; q.yaw = -.35; q.roll = .16 * u; bird.state = {action: 'trick', trick: 'wingbeats', u: {open: 0, flap: 0, pitch: .10 * u, roll: -.10 * u}, rest: 'bliss'}; }); }
    yield 1.0; me.phase = 'end'; yield* c.finish(me.home);
  }
  function* sags(f, i) { yield* D.over(.7, u => { f.sag[i] = .05 * soft(u * 3) + .20 * Math.sin(u * 13) * Math.exp(-u * 4.5); }, u => u); }
  /** She comes down from her branch, round behind Fuchs, and lands beside her smallest. */
  function* home() {
    const end = top(-.40), way = new THREE.CatmullRomCurve3([V(BIRD[0], bird.y, BIRD[1]), p3(.15, 2.35, -2.7), p3(-.95, 1.65, -1.3), p3(-1.02, 1.02, -.10), p3(-.72, .80, .16), end], false, 'centripetal'), last = V(BIRD[0], bird.y, BIRD[1]), p = V(); let n = 0; sound('flutter', .4);
    yield* D.over(2.3, u => { way.getPointAt(clamp(u), p); const dt = Math.max(.004, D.dt), vx = (p.x - last.x) / dt, vz = (p.z - last.z) / dt, br = soft((u - .74) / .26); last.copy(p); n += dt; if (Math.hypot(vx, vz) > .2) bird.yaw += c.turned(bird.yaw, br > .5 ? .55 : Math.atan2(vx, vz)) * Math.min(1, dt * 9); bird.x = p.x; bird.y = p.y; bird.z = p.z; bird.floor = ground(p.x, p.z); bird.state = {action: 'trick', trick: 'wingbeats', u: {open: 1, flap: .12 + .8 * Math.sin(n * TAU * 7), pitch: lerp(.55, -.35, br), roll: .1 * Math.sin(n * 5)}, rest: 'delighted'}; }, u => { const go = 1 / (1 - .3 / 2 - .4 / 2); return u < .3 ? go * u * u / .6 : u > .6 ? 1 - go * (1 - u) ** 2 / .8 : go * (u - .15); });
    sound('land', .2); yield* D.over(.28, u => { bird.state = {action: 'trick', trick: 'wingbeats', u: {open: 1 - u, flap: .4 * (1 - u), pitch: -.35 * (1 - u), roll: 0}, rest: 'delighted'}; bird.yaw += c.turned(bird.yaw, .55) * .2; }); sound('call:blueTit', .3);
  }
  /** The empty leaf slides off the trunk and rocks down into the grass. */
  function sails(dt) { fall.t += dt; const u = clamp(fall.t / 1.15), w = Math.sin(fall.t * 7) * bump(u); const q = at(-.06, .52), y1 = ground(...q) + .035; leaf.position.set(lerp(fall.p.x, q[0], soft(u)) + .07 * w, lerp(fall.p.y, y1, u * u * .6 + u * .4) + .05 * bump(u * 2), lerp(fall.p.z, q[1], soft(u * 1.3))); leaf.rotation.set(lerp(0, .12, u) + .55 * w, .5 * u, slope() * (1 - u) + .4 * w); leaf.bend(1 - u); if (u >= 1) fall = null; }

  return Object.assign(me, {
    shots,
    start() {
      this.stop(); if (!birch) build(); forest.scene.add(birch.g, leaf, ...young.map(b => b.q.g), ...shades); serve(); forest.foxGear.hold(null); forest.timeOfDay(.35, true); me.phase = 'give'; who = stand = fall = null; bow = .2; turn = 0; job = [0, 0]; begs = .5;
      for (const b of young) { b.fed = false; b.since = 0; b.state = 'beg'; b.x = PLACES[b.i]; b.end = null; Object.assign(b.q, {yaw: 0, lean: -.3, roll: 0, gape: .8, open: .1, flap: 0, squash: 0}); b.q.at.copy(top(b.x)).add(V(0, -SINK * b.q.size / .3, 0)); }
      bird.x = BIRD[0]; bird.z = BIRD[1]; bird.y = bird.floor = ground(BIRD[0], BIRD[1]) + BIRD[2]; bird.yaw = A; bird.state = {rest: 'happy'}; forest.teleport(-55.9, 52.6); c.enter({at: [...HERE, A + Math.PI], friends: {bird}, clear: [HERE[0], HERE[1], 1.2, 1.2]});
      cam.k = 1; c.snap(); c.cut(shots.give());
      // the leaf hangs from her beak and shows the child what lies on it
      leaf.visible = true; leaf.bend(-.25); leaf.rotation.set(0, 0, 0); { const b = beak(), eye = Math.atan2(cam.p.x - b.x, cam.p.z - b.z); leaf.quaternion.setFromEuler(new THREE.Euler(0, A + c.turned(A, eye) * .8 - Math.PI / 2, -1.42, 'YXZ')); leaf.position.copy(b).sub(V(-.245, .022, 0).applyQuaternion(leaf.quaternion)); } forest.redrawShadows(); D.play(give());
    },
    stop() { me.phase = 'off'; for (const o of [birch?.g, leaf, ...cats, ...shades, ...young.map(b => b.q.g)]) o?.removeFromParent(); for (const a of forest.foxRig.parts.arms || []) a.rotation.y = 0; for (const w of forest.friendRig('bird').parts.wings || []) w.rotation.set(0, 0, w.rotation.z); stand = fall = null; },
    step(dt) {
      if (me.phase === 'off') return;
      if (stand) stand(); else if (me.phase === 'ready' || me.phase === 'fly') nursing(dt);
      if (me.phase === 'give' || me.phase === 'ready') begging(dt); if (fall) sails(dt); for (const b of young) { b.q.g.visible = true; acts(b, dt); b.q.step(dt); const s = shades[b.i], on = clamp(1 - (b.q.at.y - top(b.x).y) / .12) * (['fly', 'on'].includes(b.state) ? 0 : 1); s.visible = on > .02; if (s.visible) { s.position.copy(top(b.x)); s.rotation.z = slope(); s.material.opacity = on; } } for (const o of cats) hold(o, dt);
    },
    resize() { if (cam.k >= 1) c.cut(me.phase === 'give' ? shots.give() : me.phase === 'ready' ? shots.feed() : shots.all()); },
  });
}
