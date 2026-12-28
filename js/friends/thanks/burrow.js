/* Dachs lets Fuchs into his burrow. He dives in head first, Fuchs after him, and then it rumbles somewhere in the bank: whichever
   of the three holes the child taps, somebody comes out of it. First Fuchs with a clod of earth on his head, then a tail the
   wrong way round, and at last everybody at once, with the two young ones in the third hole. Then they shake off the earth.
   Who is in a hole is drawn between its tunnel and the ground of the bank, and the deeper, the darker (`dusk`). */
import {TRICKS, characters} from '../characters3d.js';
import {arm, bend} from '../fox-gear.js';
import {settHoles} from '../world/big/sett.js';
import * as LAYOUT from '../world/big/layout.js';
import {TAU, blob, lumpy, mesh, twig} from '../world/secrets/common.js';
import {fbm} from '../world/noise.js';
import {THREE as T3} from '../../scene/materials.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k)), bump = k => Math.sin(clamp(k) * Math.PI), out = k => 1 - (1 - clamp(k)) ** 3, v0 = new T3.Vector3(), q0 = new T3.Quaternion(), HANG = [-1, 1].map(s => new T3.Vector3(s * .034, -.235, .075).normalize());
const pitchAbout = (p, a, y, z) => { const c = Math.cos(a), s = Math.sin(a); p.root.rotation.x += a; p.root.position.y += y - (y * c - z * s); p.root.position.z += z - (y * s + z * c); };
/** One of the arms points at a place in the world. */
function reach(p, i, to, k) { const a = p.arms[i]; a.parent.updateWorldMatrix(true, false); a.rotation.y = 0; a.parent.worldToLocal(v0.copy(to)).sub(a.position).normalize(); a.quaternion.slerp(q0.setFromUnitVectors(HANG[i], v0), k); }

Object.assign(TRICKS, {
  /* On the belly in a tunnel, or on the way into it. u: {pitch: how far the body leans over, chest: how high above the feet it turns,
     look: how far the face looks up from level, side, tilt: the head to a side, ears: 0…1 laid back, ahead: arms stretched out before him,
     hold: [V, V] where the paws lie and k how firmly, kick, wag, tail: how far it trails, twist} */
  burrow(p, u, t) {
    if (p.body) { p.body.rotation.x *= .3; p.body.rotation.z = p.body.rotation.z * .3 + (u.twist || 0); } if (u.crouch) bend(p, u.crouch); pitchAbout(p, u.pitch, u.chest, 0);
    if (p.head) p.head.rotation.set(-u.pitch * (u.level ?? 1) - (u.look || 0), u.side || 0, u.tilt || 0);
    for (const i of [0, 1]) if (p.arms[i]) { if (u.ahead) arm(p, i, -2.75, .22, u.ahead); if (u.k) reach(p, i, u.hold[i], u.k); }
    p.legs?.forEach((l, i) => { l.rotation.x = .10 + (u.kick || 0) * .62 * Math.sin(t * 19 + i * Math.PI); l.rotation.z = (i ? 1 : -1) * .06; });
    if (p.tail) { p.tail.rotation.x -= u.tail || 0; p.tail.rotation.y = (u.wag || 0) * Math.sin(t * 15) * .62; }
    p.ears?.forEach((e, i) => { e.rotation.x -= .95 * (u.ears || 0); e.rotation.z += (i ? 1 : -1) * (u.flop || 0); });
  },
});

/* ---------- earth that flies and falls ---------- */
/** Crumbs of earth: thrown up, they fall, roll down the bank and stay lying there. */
function createCrumbs(scene, ground, N = 130) {
  const g = lumpy(new T3.IcosahedronGeometry(1, 1).scale(1.25, .8, 1), .6, 1.9, 3), m = new T3.InstancedMesh(g, new T3.MeshLambertMaterial({color: '#ffffff', flatShading: true}), N), all = Array.from({length: N}, () => ({on: false, p: new T3.Vector3(), v: new T3.Vector3(), a: new T3.Vector3(1, 0, 0), q: new T3.Quaternion(), w: 0, s: .02})), M = new T3.Matrix4(), S = new T3.Vector3(), dq = new T3.Quaternion(), tones = ['#a0724a', '#865a3a', '#b98a5c', '#75503a'].map(c => new T3.Color(c)); m.name = 'crumbs of earth'; m.frustumCulled = false; m.count = N; m.castShadow = false; m.receiveShadow = true; let next = 0; for (let i = 0; i < N; i++) m.setColorAt(i, tones[i % 4]);
  const hide = i => { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); };
  return {
    mesh: m,
    throw(at, n, {v = [0, 1.5, 0], wide = .9, spread = .3, size = .022, up = .6} = {}) { for (let k = 0; k < n; k++) { const o = all[next++ % N]; o.on = true; o.still = 0; o.p.set(at.x + (Math.random() - .5) * spread, at.y + (Math.random() - .5) * spread * .6, at.z + (Math.random() - .5) * spread); o.v.set(v[0] + (Math.random() - .5) * wide, v[1] + (Math.random() - .3) * up, v[2] + (Math.random() - .5) * wide); o.s = size * (.45 + Math.random() ** 2 * 1.5); o.a.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(); o.w = 6 + Math.random() * 14; } },
    clear() { for (const o of all) o.on = false; for (let i = 0; i < N; i++) hide(i); m.instanceMatrix.needsUpdate = true; },
    step(dt) { if (dt <= 0) return; all.forEach((o, i) => { if (!o.on || o.still > 5) return;
      o.v.y -= 9.2 * dt; o.p.addScaledVector(o.v, dt); const y = ground(o.p.x, o.p.z) + o.s * .55; if (o.p.y < y) { const e = .12, gx = (ground(o.p.x + e, o.p.z) - ground(o.p.x - e, o.p.z)) / 2 / e, gz = (ground(o.p.x, o.p.z + e) - ground(o.p.x, o.p.z - e)) / 2 / e, l = 1 / Math.hypot(gx, 1, gz), nv = (o.v.x * -gx + o.v.y + o.v.z * -gz) * l; o.p.y = y; if (nv < 0) { const b = nv < -1 ? 1.24 : 1; o.v.x += gx * l * nv * b; o.v.y -= l * nv * b; o.v.z += gz * l * nv * b; } const f = Math.max(0, 1 - dt * (Math.hypot(gx, gz) > .5 ? 2.2 : 6)); o.v.x *= f; o.v.z *= f; o.w = Math.min(o.w, o.v.length() / o.s * .8); if (o.v.length() < .12) o.still++; else o.still = 0; if (o.still > 5) o.w = 0; }
      o.q.premultiply(dq.setFromAxisAngle(o.a, o.w * dt)); M.compose(o.p, o.q, S.setScalar(o.s)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; },
  };
}
/** What he carries out on his head: a clod with a few blades of grass and roots still in it, its underside at y = 0. */
function clod(size, seed) {
  const g = new T3.SphereGeometry(1, 22, 13), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + (fbm(x * 1.6 + seed, z * 1.6 + y + seed) - .5) * .62 + (fbm(x * 5 + seed, z * 5 + y * 4) - .5) * .28; p.setXYZ(i, x * k * 1.15, Math.max(-.12, y * k * .72 + .3), z * k); } g.computeVertexNormals(); g.scale(size, size, size);
  const list = [[g, (x, y, z) => new T3.Color('#6b4629').lerp(new T3.Color('#a87a4d'), clamp(fbm(x * 30 + seed, z * 30 + y * 20) * 1.3 - .15))]]; for (let i = 0; i < 7; i++) { const a = i * 2.4 + seed, r = size * .5 * Math.sqrt((i + .5) / 7), l = size * (.9 + .5 * Math.sin(i * 3.1 + seed)), x = Math.cos(a) * r, z = Math.sin(a) * r, up = size * .72; list.push([twig([[x, up * .7, z], [x * 1.3, up + l * .5, z * 1.3], [x * 2.1, up + l * .85, z * 2.1]], size * .055, size * .008, 4), i % 3 ? '#7fae3c' : '#97c04e']); }
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed + .6; list.push([twig([[Math.cos(a) * size * .9, size * .2, Math.sin(a) * size * .9], [Math.cos(a) * size * 1.3, size * .12, Math.sin(a) * size * 1.3], [Math.cos(a + .2) * size * 1.6, -size * .04, Math.sin(a + .2) * size * 1.6]], size * .035, size * .008, 4), '#cdb08a']); }
  const m = mesh(list, 'a clod of earth'); m.frustumCulled = false; return m;
}

export function createBurrow(c) {
  const {THREE, V, forest, world, D, cam, fox, ui, sound, ground, fit} = c, tall = () => forest.camera.aspect < 1, [cx, cz, yaw] = LAYOUT.SETT, FX = Math.sin(yaw), FZ = Math.cos(yaw), at = (f, s) => [cx + FX * f + FZ * s, cz + FZ * f - FX * s], H = settHoles(world.terrain, LAYOUT), G = ground(...at(3.7, 0));
  const me = {phase: 'off', home: [...at(4.6, -.6), yaw + .3]}, badger = {x: 0, z: 0, y: 0, floor: 0, yaw: 0, state: {}}, up = V(0, 1, 0), pt = (f, s, h) => { const p = at(f, s); return V(p[0], G + h, p[1]); };
  /* Who is in there: how high his chest is above his feet, how thick he is, and how far his paws are apart. */
  const who = {fox: {id: 'fox', o: fox, chest: .62, r: .28, paws: .31, head: .46}, badger: {id: 'badger', o: badger, chest: .47, r: .26, paws: .27, head: .36}}; let cubs = [], dusk = null, chin = null, crumbs = null, clods = {}, order = [], sums = 0;
  const mid = (h, w) => h.steep ? Math.min(h.h * .47, w ? w.r + .06 : 9) : .31, axis = (h, a, side = 0, w = null) => { const d = clamp(-a / h.depth, 0, 1), p = V(); return p.copy(h.o).addScaledVector(h.u, mid(h, w)).addScaledVector(h.r, side).addScaledVector(h.n, a).setY(p.y - .16 * d * d * h.depth); }, facing = h => Math.atan2(h.n.x, h.n.z), lean = h => Math.acos(clamp(h.n.y, -1, 1)), mouth = (h, a = .08) => h.o.clone().addScaledVector(h.u, h.h * .5).addScaledVector(h.n, a);
  const shots = {
    all: () => fit([pt(1.9, -2.12, .3), pt(1.3, 1.62, 1.6), pt(1.4, .98, tall() ? 2.5 : 2.62), pt(3.4, 0, tall() ? -.1 : .05)], [Math.sin(yaw - .06), .125, Math.cos(yaw - .06)], tall() ? 1 : .95, 0),
    give: () => fit([pt(3.3, -1.25, .05), pt(3.3, .98, .05), pt(3.5, -.6, tall() ? 1.62 : 1.8), pt(3.7, 0, tall() ? -.12 : -.2)], [Math.sin(yaw - .06), .125, Math.cos(yaw - .06)], tall() ? 1 : .95, 0),
    /** The same way of looking, but close to one of the holes. */
    near: h => fit((() => { const p = mouth(h, .25), r = V(Math.cos(yaw - .06), 0, -Math.sin(yaw - .06)), e = tall() ? 1.12 : 1.3; return [p.clone().addScaledVector(r, -e), p.clone().addScaledVector(r, e), p.clone().add(V(0, h.steep ? 1.05 : .95, 0)), p.clone().add(V(0, h.steep ? -.72 : -.66, 0))]; })(), [Math.sin(yaw - .06), .125, Math.cos(yaw - .06)], tall() ? 1 : .95, 0),
  };
  const toChild = h => { const p = mouth(h, .3); return clamp(c.turned(facing(h), Math.atan2(cam.p.x - p.x, cam.p.z - p.z)), -.85, .85); };

  /* ---------- who is where ---------- */
  /** Puts somebody on the axis of a hole: `a` before (+) or behind (−) its mouth. back: his other end first. */
  function put(w, h, a, u = {}, {back = false, side = 0, rest = 'happy', ...more} = {}) {
    const p = axis(h, a, side, w), l = lean(h), {o} = w; o.x = p.x; o.z = p.z; o.y = o.floor = p.y - w.chest; o.shade = 0; o.yaw = facing(h) + (back ? Math.PI : 0); o.state = {action: 'trick', trick: 'burrow', u: {pitch: back ? Math.PI - l : l, chest: w.chest, tail: 2.25, ears: 0, ...u}, rest, ...more}; w.at = h; w.a = a; return p;
  }
  /** On the lip of the hole, where his paws lie. */
  const holds = (h, w, side = 0) => [-1, 1].map(s => h.steep ? h.o.clone().addScaledVector(h.r, side + s * w.paws * .92).addScaledVector(h.u, .03).addScaledVector(h.n, .17) : h.o.clone().addScaledVector(h.r, side + s * w.paws).addScaledVector(h.n, .36).add(V(0, .05, 0)));
  const away = w => { w.o.y = G - 6; w.o.floor = G - 6; w.a = -9; w.at = null; w.o.state = {rest: 'happy'}; };
  function layer(rig, on) { rig.group.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isSprite) return; if (on) { if (o.userData.layerWas === undefined) o.userData.layerWas = o.renderOrder; o.renderOrder = -1.5; } else if (o.userData.layerWas !== undefined) { o.renderOrder = o.userData.layerWas; delete o.userData.layerWas; } }); }
  function build() {
    crumbs = createCrumbs(forest.scene, ground); clods = {fox: clod(.105, 1), badger: clod(.088, 4), cubs: [clod(.05, 7), clod(.045, 9)]};
    cubs = [0, 1].map(i => { const rig = characters.badger(.70 - .04 * i); return {id: 'cub' + i, i, rig, chest: .27 - .015 * i, r: .15, paws: .13, head: .2, o: {x: 0, y: -99, z: 0, yaw: 0, state: {}}}; });
    // the dark in the tunnels: thin grey panes one behind the other, each lets less through
    chin = blob(.55); chin.scale.set(.50, 1, .30); { const h = H[0], q = h.o.clone().addScaledVector(h.n, .30); chin.position.set(q.x, ground(q.x, q.z) + .02, q.z); chin.rotation.y = facing(h); chin.visible = false; }
    dusk = new THREE.Group(); dusk.name = 'the dark in the burrow'; for (const h of H) for (let i = 0; i < 14; i++) { const a = .08 + i * .066, k = .90 - .012 * i; const m = new THREE.Mesh(new THREE.CircleGeometry(.62, 24), new THREE.MeshBasicMaterial({color: new THREE.Color(k, k * .96, k * .9), blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false})); m.position.copy(axis(h, -a)); m.quaternion.setFromUnitVectors(V(0, 0, 1), h.n); m.renderOrder = -1.4; m.name = 'dusk'; dusk.add(m); }
  }

  /* ---------- earth ---------- */
  const spill = (h, n, k = 1) => { const e = mouth(h, .06); crumbs.throw(e, n, {v: [h.n.x * 1.5 * k, h.n.y * 1.3 * k + .9 * k, h.n.z * 1.5 * k], wide: 1.5 * k, spread: .55, size: .017, up: 1.1 * k}); }, dust = (p, n, {v = [0, .3, 0], size = .3, k = .34, spread = .4, life = .9} = {}) => { for (let i = 0; i < n; i++) c.mist.emit(p, {v: [v[0] * (.6 + .8 * Math.random()), v[1], v[2] * (.6 + .8 * Math.random())], size: size * (.7 + .6 * Math.random()), k, spread, life, tint: 1}); };
  /** It rumbles in there: crumbs come loose at the upper edge and trickle down. */
  function trickle(h, dt) { sums -= dt; if (sums > 0) return; sums = .10 + Math.random() * .16; const a = Math.random() * Math.PI, e = h.o.clone().addScaledVector(h.r, Math.cos(a) * h.w * .46).addScaledVector(h.u, h.h * (.5 + .46 * Math.sin(a))).addScaledVector(h.n, .08); crumbs.throw(e, 2, {v: [h.n.x * .35, .1, h.n.z * .35], wide: .3, spread: .08, size: .017, up: .3}); if (Math.random() < .3) dust(mouth(h, .02), 1, {v: [h.n.x * .3, .16, h.n.z * .3], size: .2, k: .2, life: .8}); if (Math.random() < .55) sound('dig', .16 + .1 * Math.random()); }

  /* ---------- in, out and about ---------- */
  /** A leap, head first into the big hole, and gone. */
  function* dive(w, S, secs = .92) {
    const h = H[0], {o} = w, A = V(S[0], ground(...S) + w.chest, S[1]), M = axis(h, .34).add(V(0, .10, 0)), E = axis(h, -2.1), way = new THREE.CubicBezierCurve3(A, A.clone().lerp(M, .4).add(V(0, .24, 0)), M.clone().add(V(0, .12, 0)).addScaledVector(h.n, .30), M), line = facing(h) + Math.PI, to = line + c.turned(line, Math.atan2(M.x - S[0], M.z - S[1])) * .8, y0 = o.yaw, p = V(), id = w.id === 'fox' ? 1 : 0; let thud = false;
    yield* D.over(.16, u => { o.yaw = y0 + c.turned(y0, to) * soft(u); o.state = {action: 'trick', trick: 'burrow', u: {pitch: .10 * u, chest: w.chest, crouch: .42 * u, ahead: -.0, ears: .3 * u, level: .5}, rest: 'happy'}; }); sound('step-earth', .5); spillAt(S, 5);
    yield* D.over(secs - .16, u => { const a = clamp(u / .46), b = clamp((u - .46) / .54); if (a < 1) way.getPoint(a, p); else p.copy(M).lerp(E, b * (1.15 - .15 * b)); o.x = p.x; o.z = p.z; o.y = p.y - w.chest; o.floor = ground(p.x, p.z); o.yaw = lerp(to, line, soft(a * 1.3 - .3)); o.state = {action: 'trick', trick: 'burrow', u: {pitch: lerp(.10, 1.5, soft(a * 1.15)), chest: w.chest, crouch: .42 * (1 - soft(a * 2)), ahead: soft(a * 1.8), ears: soft(a * 1.4), level: .82, kick: .5 * b, tail: 2.1 * soft(a * 1.2), wag: .5 * b}, rest: 'delighted'}; o.shade = 1 - clamp(b * 3); if (b > .1 && !thud) { thud = true; sound('dig', .9); spill(h, 12 + 5 * id, .8); dust(mouth(h, .3), 5, {v: [h.n.x * .7, .3, h.n.z * .7], size: .34}); } }, u => u); w.at = h; away(w);
  }
  const spillAt = (S, n) => crumbs.throw(V(S[0], ground(...S) + .05, S[1]), n, {v: [0, 1.1, 0], wide: 1.4, spread: .2, size: .016});
  const load = (w, o) => { const rig = w.rig || (w.id === 'fox' ? forest.foxRig : forest.friendRig(w.id)), h = rig.parts.head; o.removeFromParent(); forest.scene.add(o); o.scale.setScalar(1); o.visible = true; o.on = {h, w}; o.t = 0; o.free = null; };
  /** The clods ride on their heads until they are shaken off; then they fall as fast as anywhere, however calm the scene is. */
  function ride(o, dt) {
    if (!o.on && !o.free) return; if (o.on) { const {w} = o.on, p = top(w); o.position.copy(p); o.on.h.getWorldQuaternion(o.quaternion); o.visible = w.a > -.45; return; }
    dt /= D.tempo; const f = o.free; f.v.y -= 9.2 * dt; o.position.addScaledVector(f.v, dt); o.rotateOnAxis(f.a, f.w * dt); const y = ground(o.position.x, o.position.z); if (o.position.y < y) { o.position.y = y; crumbs.throw(o.position, 10, {v: [f.v.x * .5, .7, f.v.z * .5], wide: 1.3, spread: .12, size: .022}); sound('step-earth', .7); o.visible = false; o.free = null; }
  }
  const crowns = {}; function top(w) { if (!w.rig) return c.crown(w.id, .02).add(V(0, -.02, 0)); const h = w.rig.parts.head; h.updateWorldMatrix(true, false); if (!crowns[w.id]) { w.rig.group.updateWorldMatrix(true, true); const p = h.getWorldPosition(V()); crowns[w.id] = h.worldToLocal(p.setY(p.y + .27 * w.chest / .235 * .5)); } return h.localToWorld(crowns[w.id].clone()); }
  function fling(o, v) { if (!o.on) return; o.on = null; o.free = {v: V(...v), a: V(.6, .2, .7).normalize(), w: 9}; }

  /** Fuchs' head comes out, with a clod on it: he looks, he sneezes, it flies off, and he is gone again. */
  function* first(h) {
    const w = who.fox, k = {a: -1.35, look: 0, side: 0, tilt: 0, ears: 1, hold: 0, sq: 0}, p = holds(h, w), OUT = h.steep ? .06 : .10, up0 = h.steep ? Math.PI / 2 - lean(h) : 0; let rest = 'surprised', gaze = null, live = true, nod = 0; const me0 = toChild(h) * .92; load(w, clods.fox);
    D.play((function* () { while (live) { put(w, h, k.a, {look: k.look + nod, side: k.side, tilt: k.tilt, ears: k.ears, k: k.hold, hold: p, flop: k.sq}, {rest, gaze}); yield null; } })());
    burst(h); D.play(c.glide(shots.near(h), .5)); yield* D.over(.26, u => { k.a = lerp(-1.35, OUT + .10, u); k.look = up0; }, out); sound('pop', .5); D.play(D.over(.45, u => { k.ears = 1 - out(u * 1.6); k.sq = .34 * Math.sin(u * 17) * Math.exp(-u * 4); }, u => u));
    yield* D.over(.22, u => { k.a = lerp(OUT + .10, OUT, u); k.look = up0 * (1 - u) - .04; k.hold = u; k.side = me0 * u; }); rest = 'delighted'; gaze = {x: 0, y: -.1}; yield* D.over(.42, u => { k.tilt = .16 * Math.sin(u * TAU); k.side = me0 + .08 * Math.sin(u * TAU); }, u => u);
    // the earth tickles
    rest = 'surprised'; gaze = {x: 0, y: .9}; sound('inhale', .5); yield* D.over(.26, u => { nod = .30 * u; }); rest = 'proud'; sound('blow', .8); const e = top(w); fling(clods.fox, [h.n.x * 1.7 + .3, 1.9, h.n.z * 1.7]); dust(e, 4, {v: [h.n.x * .9, .3, h.n.z * .9], size: .16, spread: .12}); crumbs.throw(e, 10, {v: [h.n.x * 1.6, 1.4, h.n.z * 1.6], wide: 1.3, spread: .14, size: .017}); yield* D.over(.13, u => { nod = lerp(.30, -.34, u); }); yield* D.over(.22, u => { nod = -.34 * (1 - u); }); rest = 'laugh'; gaze = null; yield .34;
    D.play(c.glide(shots.all, .5)); sound('dig', .7); yield* D.over(.34, u => { k.hold = 1 - clamp(u * 2); k.ears = u; k.a = lerp(OUT, -1.5, u * u); k.look = up0 * u; k.side = me0 * (1 - clamp(u * 3)); }, u => u); spill(h, 5, .5); live = false; yield null; away(w);
  }
  /** The wrong end: first the white tip, then all of the tail, then his legs, kicking. */
  function* second(h) {
    const w = who.fox, k = {a: -2.0, wag: 0, kick: 0, tail: 2.3, twist: 0}, OUT = h.steep ? -.45 : -.38, UPR = 2.0; let live = true; D.play((function* () { while (live) { put(w, h, k.a, {wag: k.wag, kick: k.kick, tail: k.tail, twist: k.twist, ahead: 1, ears: 1, level: .3}, {back: true, rest: 'surprised'}); yield null; } })());
    burst(h); D.play(c.glide(shots.near(h), .5)); D.play((function* () { yield .16; yield* D.over(.30, u => { k.tail = lerp(2.3, UPR, u); }); })()); yield* D.over(.34, u => { k.a = lerp(-2.0, OUT, u); }, out); sound('pop', .5);
    D.play(D.over(1.15, u => { k.wag = Math.min(1, u * 6) * Math.min(1, (1 - u) * 5); k.twist = .16 * Math.sin(u * 30) * Math.min(1, (1 - u) * 4); }, u => u)); yield .30; sound('rustle', .3); D.play(D.over(.72, u => { k.kick = bump(u); }, u => u)); for (let i = 0; i < 3; i++) { crumbs.throw(axis(h, .12), 6, {v: [h.n.x * 1.8, 1.7, h.n.z * 1.8], wide: 1.1, spread: .3, size: .015}); sound('dig', .4); yield .2; } yield .34; D.play(c.glide(shots.all, .5));
    sound('dig', .7); yield* D.over(.36, u => { k.a = lerp(OUT, -2.1, u * u); k.tail = lerp(UPR, 2.3, clamp(u * 1.6)); }, u => u); spill(h, 5, .5); live = false; yield null; away(w);
  }
  const burst = h => { spill(h, 16, 1); dust(mouth(h, .1), 6, {v: [h.n.x * .9, .35, h.n.z * .9], size: .36}); sound('dig', 1); sound('rustle', .35); };
  /** Everybody at once: Fuchs in the hole that she has tapped, Dachs in the next, and in the third the two young ones. */
  function* third(h) {
    const rest3 = H.filter(o => o !== h), hb = rest3.find(o => o === H[0]) || rest3[0], hc = rest3.find(o => o !== hb), all = [{w: who.fox, h, wait: 0, OUT: h.steep ? .06 : .10}, {w: who.badger, h: hb, wait: .34, OUT: hb.steep ? .06 : .12}, ...cubs.map((w, i) => ({w, h: hc, wait: .72 + .16 * i, OUT: hc.steep ? .10 : .14, x: (i ? 1 : -1) * .215}))]; let shaking = 0, live = true; const heads = [];
    for (const m of all) { const {w} = m, x = m.x || 0, p = holds(m.h, w, x), up0 = m.h.steep ? Math.PI / 2 - lean(m.h) : 0, k = m.k = {a: -1.4, look: up0, side: 0, tilt: 0, ears: 1, hold: 0, flop: 0}; const me0 = m.me = toChild(m.h) * .92; m.rest = 'delighted'; heads.push(m); load(w, w.id === 'fox' ? clods.fox : w.id === 'badger' ? clods.badger : clods.cubs[w.i]);
      D.play((function* () { let n = 0; while (live) { n += D.dt; const s = shaking * Math.sin(n * 34 + (w.i || 0)); put(w, m.h, k.a, {look: k.look, side: k.side + .42 * s, tilt: k.tilt + .20 * s, ears: k.ears, flop: k.flop + .3 * s, k: k.hold, hold: p}, {side: x, rest: m.rest}); yield null; } })());
      D.play((function* () { yield m.wait; if (!w.i) burst(m.h); yield* D.over(.26, u => { k.a = lerp(-1.4, m.OUT + .09, u); }, out); sound('pop', w.rig ? .35 : .5); D.play(D.over(.5, u => { k.ears = 1 - out(u * 1.6); k.flop = .32 * Math.sin(u * 17) * Math.exp(-u * 4); }, u => u)); yield* D.over(.22, u => { k.a = lerp(m.OUT + .09, m.OUT, u); k.look = up0 * (1 - u); k.hold = u; k.side = me0 * u; }); })()); }
    // they look at each other, and then at her
    yield 1.25; const see = (m, o) => { const a = c.pawsOf ? mouth(m.h, .3) : 0, b = mouth(o.h, .3); return clamp(c.turned(facing(m.h), Math.atan2(b.x - a.x, b.z - a.z)), -.75, .75); }, [f, b, y, z] = heads; const looks = [see(f, b), see(b, f), see(y, f), see(z, b)]; yield* D.over(.26, u => { heads.forEach((m, i) => { m.k.side = lerp(m.me, looks[i], u); }); }); yield .34; for (const m of heads) m.rest = 'laugh'; yield* D.over(.26, u => { heads.forEach((m, i) => { m.k.side = lerp(looks[i], m.me, u); }); }); yield .10;
    // and off with the earth, all at once
    sound('shake', .8); D.play(D.over(.85, u => { shaking = Math.min(1, u * 7) * Math.min(1, (1 - u) * 3.5); }, u => u)); yield .16; for (const m of heads) { const o = m.w.id === 'fox' ? clods.fox : m.w.id === 'badger' ? clods.badger : clods.cubs[m.w.i], s = m.w.rig ? .6 : 1; fling(o, [m.h.n.x * 1.2 * s + (Math.random() - .5), 1.9 * s, m.h.n.z * 1.5 * s + .3]); }
    for (let i = 0; i < 4; i++) { for (const m of heads) { const e = top(m.w); crumbs.throw(e, m.w.rig ? 3 : 6, {v: [m.h.n.x * .8, 1.2, m.h.n.z * .8], wide: 2.6, spread: .25, size: m.w.rig ? .012 : .018}); dust(e, 1, {v: [m.h.n.x * .5, .2, m.h.n.z * .5], size: m.w.rig ? .22 : .36, spread: .3}); } yield .13; }
    yield .45; for (const m of heads) m.rest = m.w.i === 0 ? 'bliss' : 'delighted'; D.play((function* () { for (;;) { yield* D.over(1.5, u => { heads.forEach((m, i) => { m.k.tilt = .12 * Math.sin(u * TAU + i * 1.6); }); }, u => u); } })()); yield .8;
  }

  function* go() {
    // he waves him along, and is gone
    sound('rustle', .2); const B = [badger.x, badger.z], F = [fox.x, fox.z]; yield* D.over(.62, u => { badger.state = {action: 'gesture', gesture: 'come', u, rest: 'happy'}; }, u => u); D.play(c.quick(dive(who.badger, B, .84))); yield .42; fox.state = {rest: 'delighted'}; yield .16; D.play(c.glide(shots.all, 1.0)); yield* c.quick(dive(who.fox, F, .98));
    // it rumbles in the bank: in there somewhere he is, and wherever she taps he comes out
    me.phase = 'ready'; const acts = [first, second, third], hint = [2, 1, 0]; let last = -1;
    for (let n = 0; n < 3; n++) { const here = hint[n] === last ? hint[(n + 1) % 3] : hint[n]; order = [here, ...[0, 1, 2].filter(i => i !== here)]; sums = 0; const list = () => order.map(i => ({id: i, at: mouth(H[i], .05)})); let waiting = true; D.play((function* () { while (waiting) { trickle(H[here], D.dt); yield null; } })()); if (n) yield .1; const hit = yield* c.turn({list, hint: n ? .5 : .25}); waiting = false; last = hit.id; yield* acts[n](H[hit.id]); }
    me.phase = 'end'; yield* c.finish(me.home);
  }

  return Object.assign(me, {
    shots, holes: H, who, get cubs() { return cubs; }, put, axis, mouth, first, second, third, dive,
    start() {
      this.stop(); if (!dusk) build(); forest.foxGear.hold(null); forest.timeOfDay(.4, true); me.phase = 'give'; forest.scene.add(dusk, chin, crumbs.mesh); crumbs.clear(); sums = 0; for (const w of cubs) { forest.scene.add(w.rig.group); w.rig.lod(0, .6); w.rig.update(.01, {rest: 'happy'}); w.o.y = G - 6; w.a = -9; } fox.shade = badger.shade = 1;
      forest.teleport(...at(5.4, 1.4)); const B = at(3.30, .50), F = at(3.52, -.60); badger.x = B[0]; badger.z = B[1]; badger.y = badger.floor = ground(...B); badger.yaw = Math.atan2(F[0] - B[0], F[1] - B[1]) + .35; badger.state = {rest: 'happy'}; who.fox.a = who.badger.a = 1;
      c.enter({at: [...F, Math.atan2(B[0] - F[0], B[1] - F[1]) - .3], friends: {badger}, clear: [...at(3.3, 0), 2.6, 1.9]}); layer(forest.foxRig, true); layer(forest.friendRig('badger'), true); for (const w of cubs) layer(w.rig, true);
      cam.k = 1; c.snap(); c.cut(shots.give()); forest.redrawShadows(); D.play(go());
    },
    stop() { me.phase = 'off'; for (const o of [dusk, chin, crumbs?.mesh, ...cubs.map(w => w.rig.group), clods.fox, clods.badger, ...(clods.cubs || [])]) o?.removeFromParent(); for (const o of [clods.fox, clods.badger, ...(clods.cubs || [])]) if (o) o.on = o.free = null; layer(forest.foxRig, false); layer(forest.friendRig('badger'), false); for (const a of [...(forest.foxRig.parts.arms || []), ...(forest.friendRig('badger').parts.arms || [])]) a.rotation.y = 0; },
    step(dt) {
      if (me.phase === 'off') return;
      { const k = Math.max(0, ...[who.fox, who.badger, ...cubs].map(w => w.at === H[0] ? clamp((w.a + .25) / .3) : 0)); chin.visible = k > .01; chin.material.uniforms.uK.value = .55 * k; }
      crumbs.step(dt / D.tempo); for (const w of cubs) { const {o} = w; w.rig.group.position.set(o.x, o.y, o.z); w.rig.group.rotation.set(0, o.yaw, 0); w.rig.group.visible = o.y > G - 3; if (w.rig.group.visible) w.rig.update(dt, o.state); } for (const o of [clods.fox, clods.badger, ...clods.cubs]) ride(o, dt);
    },
    resize() { if (cam.k >= 1) c.cut(me.phase === 'give' ? shots.give() : shots.all()); },
  });
}
