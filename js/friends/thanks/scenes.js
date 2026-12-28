/* A friend says thank you. Directly after its Aufgaben it gives Fuchs one thing; she uses it once, a few steps away, always
   at the same friend's place, and then it is gone. Everything here runs in the game's own forest: only the moment itself is
   staged (forest.stage), the camera is close, and at the end the forest is hers again, behind a short fade. One file per friend
   (friends.js says which); what lies over the picture and when it starts: stage.js. */
import {THREE} from '../../scene/materials.js';
import {closeBy, foxView, ringsAt} from '../world/textures.js';
import {createSpray} from '../world/spray.js';
import {TRICKS} from '../characters3d.js';
import {arm, bend} from '../fox-gear.js';
import {createDirector, clamp, lerp, ease} from './director.js';
import {createRaspberry} from './raspberry.js';
import {createSkis} from './skis.js';
import {createSticks} from './sticks.js';
import {createMarroni} from './marroni.js';
import {createReed} from './reed.js';
import {createCompany} from './company.js';
import {createClouds} from './clouds.js';
import {createNut} from './nut.js';
import {createGrains} from './grains.js';
import {createFlight} from './flight.js';
import {createBurrow} from './burrow.js';
import {createChicks} from './chicks.js';

const seat = (p, k) => { if (p.body) p.body.position.y -= .11 * k; p.legs.forEach((l, i) => { l.rotation.x += (-1.4 - l.rotation.x) * k; l.rotation.z += (i ? 1 : -1) * .16 * k; }); };
/* What Fuchs does with a thing that a friend hands him; the raspberry and the skis have their own. */
Object.assign(TRICKS, {
  // both paws held out for it, as low as the friend is small. u: {k: how far, low: how deep he bows, sit: he sits before a small one, x: how his arms point (by default straight on)}
  take(p, u) { const k = ease.io(clamp(u.k)); if (u.sit) seat(p, u.sit); bend(p, u.low * k); for (const i of [0, 1]) arm(p, i, u.x ?? -1.12 - .1 * u.low, -.52, k); if (p.head) { p.head.rotation.x -= (.12 + .55 * u.low) * k; if (u.sit) p.head.rotation.x += .16 * u.sit; } },
  // a friend holds something out in both paws. u: {k, up: from half high 0 to straight on 1, bow}. Some have paws that point forward already (Igel, Maus …), others let them hang
  offers(p, u, t) { const k = ease.io(clamp(u.k)); bend(p, u.bow * k); for (const i of [0, 1]) { const q = p.paws?.[i]; arm(p, i, (q ? Math.atan2(q.z, -q.y) : .15) - 1.10 - .55 * u.up, .06, k); } if (p.head) { p.head.rotation.x -= (.10 + .5 * u.bow) * k; p.head.rotation.z += Math.sin(t * 2.4) * .04 * k; } if (p.tail) p.tail.rotation.y += Math.sin(t * 5) * .1 * k; },
  // in both paws, close to his eyes
  treasure(p, u, t) { if (u.sit) seat(p, u.sit); for (const i of [0, 1]) arm(p, i, -1.32, -.5, 1); if (p.head) { p.head.rotation.x += .16; p.head.rotation.z += Math.sin(t * 2.2) * .1; } if (p.tail) p.tail.rotation.y += Math.sin(t * 12) * .4; p.ears.forEach((e, i) => { e.rotation.z += (i ? -.08 : .08) * Math.sin(t * 5); }); },
});

/** Little clouds: emit(at, {v: how it moves, size, life, k: how thick, tint: 0 steam … 1 dust of dry earth}). */
function createMist(scene) {
  const N = 60, pos = new THREE.BufferAttribute(new Float32Array(N * 3), 3), kind = new THREE.BufferAttribute(new Float32Array(N * 3), 3), all = Array.from({length: N}, () => ({life: 0, at: new THREE.Vector3(), v: new THREE.Vector3()})), g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('kind', kind); let next = 0;
  const m = new THREE.Points(g, new THREE.ShaderMaterial({name: 'steam', transparent: true, depthWrite: false, uniforms: {px: {value: 900}}, vertexShader: 'attribute vec3 kind;uniform float px;varying vec2 vA;void main(){vA=kind.yz;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=kind.x*px/max(.2,-p.z);}', fragmentShader: 'varying vec2 vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.05,1.,d))*vA.x;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(1.,.99,.96),vec3(.40,.245,.13),vA.y),a);\n#include <colorspace_fragment>\n}'})); m.name = 'steam'; m.frustumCulled = false; m.renderOrder = 8; m.visible = false; scene.add(m);
  return {
    emit(at, {v = [0, .25, 0], size = .1, life = 1.3, k = .3, spread = .02, tint = 0} = {}) { const b = all[next++ % N]; b.at.set(at.x + (Math.random() - .5) * spread, at.y + (Math.random() - .5) * spread, at.z + (Math.random() - .5) * spread); b.v.set(v[0] + (Math.random() - .5) * .08, v[1] * (.8 + Math.random() * .4), v[2] + (Math.random() - .5) * .08); b.full = b.life = life * (.8 + Math.random() * .4); b.size = size; b.k = k; b.tint = tint; m.visible = true; },
    clear() { for (const b of all) b.life = 0; },
    update(dt, height, fov) { if (!m.visible) return; let any = false; all.forEach((b, i) => { if (b.life > 0) { b.life -= dt; any = true; b.v.x *= 1 - dt * 1.6; b.v.z *= 1 - dt * 1.6; b.at.addScaledVector(b.v, dt); } const u = b.life > 0 ? 1 - b.life / b.full : 1; pos.setXYZ(i, b.at.x, b.at.y, b.at.z); kind.setXYZ(i, b.life > 0 ? b.size * (1 + 1.8 * u) : 0, b.life > 0 ? b.k * Math.min(1, u * 6) * (1 - u) : 0, b.tint || 0); }); pos.needsUpdate = kind.needsUpdate = true; m.material.uniforms.px.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2))) * (window.devicePixelRatio > 1 ? 1.5 : 1); m.visible = any; },
  };
}

/* How calmly each scene runs. Whatever leaps, falls or is thrown runs at its natural speed meanwhile (`quick`, or `brisk` of the scene), because
   slower it would float. */
const CALM = {chicks: .66, burrow: .72, flight: .85, reed: .70, clouds: .66, grains: .70, nut: .62, marroni: .70, company: .70, sticks: .86, raspberry: .78, skis: .62};

export function createThanks({forest, weather, ui, sound = () => {}}) {
  const camera = forest.camera, world = forest.world, D = createDirector(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ground = (x, z) => world.groundY(x, z), Y = V(0, 1, 0), own = new THREE.PerspectiveCamera(), ray = new THREE.Raycaster(), q = V();
  const cam = {p: V(), l: V(0, 0, -1), k: 0}, fox = {x: 0, y: 0, z: 0, yaw: 0, state: {}}, scenes = {}; let act = null, stage = null, tempo = 1, brisk = 0, t = 0, idle = 0, after = null, leaving = false;

  /* ---------- the camera ---------- */
  /** From where all `points` fit into the picture, whatever its shape, seen along `dir` (from the points towards the camera).
      `low`: so far below the middle they may lie (a part of the picture's height), where there is room. */
  function fit(points, dir, margin = .9, low = 0) {
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * margin, th = tv * camera.aspect, z = V(...dir).normalize(), x = V().crossVectors(Y, z).normalize(), y = V().crossVectors(z, x); let r = -1e9, l = -1e9, u = -1e9, d = -1e9, mid = 0;
    for (const p of points) { const a = p.dot(x), b = p.dot(y), c = p.dot(z); mid += c / points.length; r = Math.max(r, a + c * th); l = Math.max(l, c * th - a); u = Math.max(u, b + c * tv); d = Math.max(d, c * tv - b); }
    const far = Math.max((r + l) / 2 / th, (u + d) / 2 / tv), at = V().addScaledVector(x, (r - l) / 2).addScaledVector(y, (u - d) / 2); at.addScaledVector(y, low * 2 * tv / margin * (far - mid)); return {p: at.clone().addScaledVector(z, far), l: at.clone().addScaledVector(z, mid)};
  }
  const cut = s => { cam.p.copy(s.p); cam.l.copy(s.l); };
  /** The camera glides to a shot (a function: the shot is asked for anew while it moves). */
  function* glide(shot, secs, e = ease.io) { const a = cam.p.clone(), b = cam.l.clone(); yield* D.over(secs, u => { const s = typeof shot === 'function' ? shot() : shot; cam.p.lerpVectors(a, s.p, u); cam.l.lerpVectors(b, s.l, u); }, e); }
  /** Between the game's own camera and the one of the scene. */
  function* closer(shot, secs = 1.7) { cut(typeof shot === 'function' ? shot() : shot); yield* D.over(secs, u => { cam.k = u; }); }
  function* away(secs = 1.6) { yield* D.over(secs, u => { cam.k = 1 - u; }); }
  /** In between, both look at a point as far away as Fuchs is, and so he stays in the picture all the way. */
  function view(c) { if (cam.k <= 0) return; const far = c.position.distanceTo(q.set(fox.x, fox.y + .8, fox.z)); own.up.set(0, 1, 0); q.set(0, 0, -far).applyQuaternion(c.quaternion).add(c.position).lerp(cam.l, cam.k); own.position.lerpVectors(c.position, cam.p, cam.k); own.lookAt(q); c.position.copy(own.position); c.quaternion.copy(own.quaternion); if (cam.k > .5) foxView.value.z = 1e4; }

  /* ---------- Fuchs ---------- */
  let fresh = 0; const was = new Map();
  /** Whoever is suddenly somewhere else takes nothing of his old pose with him (`cut` in characters3d.js); everybody else flows from one pose into the next. */
  function settle(dt) { for (const o of stage ? [fox, ...Object.values(stage.friends || {})] : []) { const w = was.get(o), cut = fresh > 0 || !w || Math.hypot(o.x - w[0], o.y - w[1], o.z - w[2]) > Math.max(.45, dt * 16); if (!!o.state?.cut !== cut) o.state = {...o.state, cut}; was.set(o, [o.x, o.y, o.z]); } fresh--; }
  const stand = (x, z, yaw = fox.yaw) => { fox.x = x; fox.z = z; fox.y = fox.floor = ground(x, z) + .01; fox.yaw = yaw; };
  /** He is somewhere else at once (walking there is `walk`, and one pose flows into the next). */
  const place = (...to) => { fresh = 2; stand(...to); };
  /** The scene takes over from the game where Fuchs stands, or gives him back. */
  function enter({at, ...opts} = {}) { const p = forest.position; if (!stage) { place(...(at || [p.x, p.z, forest.foxRig.group.rotation.y])); fox.state = {rest: 'happy'}; forest.mailmanAway(fox.x, fox.z); } stage = {fox, view, get close() { return cam.k > .6 ? .6 : undefined; }, cast: 1, get lift() { return cam.k > .5 ? .06 : undefined; }, ...opts}; forest.stage = stage; return stage; }
  function free() { forest.clearing = stage?.clear || null; forest.stage = null; stage = null; cam.k = 0; }
  const turned = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
  function* face(yaw, secs = .4) { const a = fox.yaw, d = turned(a, yaw); yield* D.over(secs * Math.min(1, Math.abs(d) + .3), u => { fox.yaw = a + d * u; }); }
  /** He puts one foot before the other, on the ground that is there. `back`: backwards, without turning round. */
  function* walk(x, z, {speed = 2, back = false, rest = 'happy', carry = null} = {}) {
    let step = 0; for (;;) { const dx = x - fox.x, dz = z - fox.z, d = Math.hypot(dx, dz), s = speed * D.dt; if (d < Math.max(.02, s)) break; if (!back) fox.yaw += turned(fox.yaw, Math.atan2(dx, dz)) * Math.min(1, D.dt * 9); stand(fox.x + dx / d * s, fox.z + dz / d * s); fox.state = {moving: true, part: 'walk', speed: speed * D.tempo * (back ? .8 : 1), rest, ...carry}; step += s; if (step > .7) { step = 0; sound('step-grass', .4); } yield null; } stand(x, z); fox.state = {rest, ...carry};
  }
  const pose = (trick, secs, rest = 'happy', more = {}) => D.over(secs, u => { fox.state = {action: 'trick', trick, u, rest, ...more}; }, u => u);
  const show = (gesture, secs, rest = 'happy') => D.over(secs, u => { fox.state = {action: 'gesture', gesture, u, rest}; }, u => u);

  /* ---------- where a tap lands ---------- */
  function ground3(x, y) { ray.setFromCamera(q.set(x, y, 0), camera); const o = ray.ray.origin, d = ray.ray.direction, p = V(); let a = 0; for (let s = .2; s < 70; s += Math.max(.05, s * .02)) { p.copy(o).addScaledVector(d, s); if (p.y < ground(p.x, p.z)) { let lo = a, hi = s; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; p.copy(o).addScaledVector(d, m); if (p.y < ground(p.x, p.z)) hi = m; else lo = m; } return p; } a = s; } return null; }
  const beside = (x, y, point) => { ray.setFromCamera(q.set(x, y, 0), camera); return ray.ray.distanceToPoint(point); };

  /* ---------- paws, and what goes from one to the other ---------- */
  const tips = new WeakMap(), spray = createSpray(forest.scene); let nextRing = 0;
  /** The far end of what hangs on an arm, in the arm's own space. */
  function tip(a) { let at = tips.get(a); if (at) return at; a.updateWorldMatrix(true, true); const back = a.matrixWorld.clone().invert(), p = V(), list = []; let far = 0; a.traverse(o => { const g = o.geometry?.attributes.position; if (!g) return; const m = back.clone().multiply(o.matrixWorld), n = Math.max(1, Math.floor(g.count / 400)); for (let i = 0; i < g.count; i += n) { p.fromBufferAttribute(g, i).applyMatrix4(m); list.push(p.clone()); far = Math.max(far, p.length()); } }); at = V(); let n = 0; for (const q of list) if (q.length() > far * .86) { at.add(q); n++; } if (n) at.divideScalar(n); else at.set(0, -.2, .03); tips.set(a, at); return at; }
  /** Where somebody's paws are in the world: between both (`one`: only the left 0 or the right 1). */
  function pawsOf(id, one) { const {arms: a, paws} = (id === 'fox' ? forest.foxRig : forest.friendRig(id)).parts, at = i => a[i].localToWorld((id !== 'fox' && paws?.[i] || tip(a[i])).clone()); if (!a?.[1]) return null; return one === undefined ? at(0).add(at(1)).multiplyScalar(.5) : at(one); }
  /** The top of somebody's head (`on`: so far in front of its middle): a point that moves with it. */
  const crowns = {}; function crown(id, on = 0) { const rig = id === 'fox' ? forest.foxRig : forest.friendRig(id), h = rig.parts.head; h.updateWorldMatrix(true, false); if (!crowns[id + on]) { rig.group.updateWorldMatrix(true, true); const p = h.getWorldPosition(V()).add(V(0, 0, on).applyQuaternion(rig.group.quaternion)); ray.set(V(p.x, p.y + 2, p.z), V(0, -1, 0)); const hit = ray.intersectObject(rig.group, true)[0]; crowns[id + on] = h.worldToLocal(hit ? hit.point.clone() : p.setY(p.y + .4)); } return h.localToWorld(crowns[id + on].clone()); }
  /** What Fuchs holds in both paws lies here. */
  const inBoth = () => { const a = forest.foxGear.paw(V()), b = forest.foxGear.paw(V(), true); return a && b ? a.add(b).multiplyScalar(.5) : null; };
  /** One thing goes out of a friend's paws into his. Both are there already, face to face: the friend holds it out, he takes it, looks at it, and is glad. Not two seconds.
      up, bow: how high the friend holds it and how low he bows; sit: Fuchs sits before a small one; high(): how high his paws take it, by default where the friend's are;
      lay(thing, at, yaw, who): how it lies between two paws. Going from one to the other it is not turned round. */
  function* gift({id, friend, thing, lay, up = .5, bow = 0, low = 0, sit = 0, high, glad = .5, shot}) {
    let holder = null; const put = lay || ((o, at) => { o.position.copy(at); o.position.y += .03; }), keep = who => { holder = who; D.play((function* () { while (holder === who) { const p = who === 'fox' ? inBoth() : pawsOf(id); if (p) put(thing, p, who === 'fox' ? fox.yaw + off : friend.yaw, who); yield null; } })()); };
    const offers = k => { friend.state = k > 0 ? {action: 'trick', trick: 'offers', u: {k, up, bow}, rest: 'friendly'} : {rest: 'happy'}; }, q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(); let x; const takes = (k, l) => { fox.state = {action: 'trick', trick: 'take', u: {k, low: l, sit, x}, rest: k < 1 ? 'happy' : 'delighted'}; };
    thing.visible = true; forest.scene.add(thing); offers(1); fox.yaw = Math.atan2(friend.x - fox.x, friend.z - fox.z); const off = turned(fox.yaw, friend.yaw); if (sit) takes(0, 0); keep(id); sound('pop', .25); yield .3;
    // his paws come to where the friend's are, just as high
    if (!low) x = .15 - clamp(Math.acos(clamp((fox.y + .658 - .11 * sit - (high ? high() : pawsOf(id).y)) / .33, -.3, 1)), .5, 1.75); yield* D.over(.36, u => takes(u, low)); const from = pawsOf(id), b = V(); holder = null; q0.copy(thing.quaternion);
    yield* D.over(.26, u => { const to = inBoth(); takes(1, low); if (from && to) { put(thing, to, fox.yaw + off, 'fox'); q1.copy(thing.quaternion); b.copy(thing.position); put(thing, from, friend.yaw, id); thing.position.lerp(b, u); thing.position.y += Math.sin(u * Math.PI) * .03; thing.quaternion.copy(q0).slerp(q1, u); } }); sound('pop', .4); keep('fox'); if (shot) D.play(glide(shot, 1.1));
    D.play(D.over(.45, u => offers(1 - u))); yield* D.over(.28, u => takes(1, low * (1 - u))); yield* D.over(glad, () => { fox.state = {action: 'trick', trick: 'treasure', u: {sit}, rest: 'delighted'}; }, u => u); holder = null;
  }
  /** Something leaps, falls or flies: natural speed until it is over. */
  function* quick(gen) { brisk++; try { return yield* gen; } finally { brisk--; } }
  /** Another place or another moment, as in a film: a blink, and `then` has happened. */
  function* dip(then, secs = .15) { yield* D.over(secs, u => ui.fade?.(u)); then(); fresh = 2; yield null; yield null; D.play(D.over(secs * 1.7, u => ui.fade?.(1 - u))); }

  /* ---------- her turn ---------- */
  const WAIT = 8;
  let ask = null, early = null; const flat = V();
  const seen = p => { flat.copy(p).project(camera); return {x: flat.x, y: flat.y}; }, apart = (a, x, y) => Math.hypot((a.x - x) * camera.aspect, a.y - y);
  /** The scene waits for her. A sign lies on the thing itself until she touches it; while no sign is there everything goes by itself.
      at(): the point in the world. kind: 'tap', or 'drag' with to(): the way of the finger, `follow(x, y)` hears it. list(): several things
      {id, at}, she takes the one she touches (`mark`: where the light lies, when it would cover something). near: how far beside it a touch still counts (half the picture's height is 1).
      after: so many seconds the light waits for her, 8 at every turn; then it goes on without her. A touch that came a moment too early counts. hint: when the sign comes. Gives {x, y, id, self}. */
  function* turn({at, kind = 'tap', to, list, near = 9, after = WAIT, hint = .12, follow} = {}) {
    const me = ask = {at, kind, to, list, near, follow, hint, t: 0, got: null}; if (kind === 'tap' && early && t - early.t < .8) touch(meant(early.x, early.y)); early = null; while (!me.got && me.t < hint + after) { yield null; me.t += D.dt / D.tempo; } if (ask === me) ask = null; if (me.got) return me.got;
    const all = list?.(), one = all ? all[0] : null; return {self: true, id: one?.id, ...seen(one ? one.at : at?.() || V())};
  }
  /** The scene goes on, whether she has touched or not. */
  const enough = () => { if (ask) { ask.got = {self: true}; ask = null; } };
  /** What a touch at x, y means for the thing she is asked for; null: nothing. */
  function meant(x, y) { if (!ask) return null; if (ask.list) { let best = null; for (const o of ask.list()) { const d = apart(seen(o.at), x, y); if (d < (o.near ?? ask.near) && (!best || d < best.d)) best = {d, id: o.id}; } return best && {x, y, id: best.id}; } return !ask.at || apart(seen(ask.at()), x, y) < ask.near ? {x, y} : null; }
  const touch = got => { if (!ask || !got) return false; ask.got = got; ask = null; idle = 0; ui.touched?.(got.x, got.y); return true; };

  /** From where it is into one of his fists (0 left, 1 right), turned as `turn` says; from then on it moves with that arm. */
  function* toPaw(o, i, secs = .4, turn = [0, 0, 0], off = [0, 0, 0]) {
    const a = forest.foxRig.parts.arms[i], size = o.scale.x; forest.scene.attach(o); const p0 = o.position.clone(), q0 = o.quaternion.clone(), lq = new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), lp = V((i ? 1 : -1) * .034 + off[0], -.235 + off[1], .075 + off[2]), p1 = V(), q1 = new THREE.Quaternion(), aq = new THREE.Quaternion();
    yield* D.over(secs, u => { a.localToWorld(p1.copy(lp)); a.getWorldQuaternion(aq); q1.copy(aq).multiply(lq); o.position.lerpVectors(p0, p1, u); o.quaternion.slerpQuaternions(q0, q1, u); });
    a.add(o); o.position.copy(lp); o.quaternion.copy(lq); a.getWorldScale(p1); const flat = Math.max(Math.abs(p1.x - p1.y), Math.abs(p1.x - p1.z)) > .01 && !turn[0] && !turn[1] && !turn[2]; if (flat) o.scale.set(size / p1.x, size / p1.y, size / p1.z); else o.scale.setScalar(size / (p1.x || 1));
  }
  /** Warm breath and steam: soft little clouds that rise and go. */
  const mist = createMist(forest.scene);
  /** A ring on the water. */
  const drop = (x, z, s = 1) => { ringsAt.value[nextRing].set(x, z, 0, s); nextRing = (nextRing + 1) % ringsAt.value.length; };
  /** Behind a short fade everything of the scene goes, and the forest is hers again. Out of the water, off the bed or from under the
      branch Fuchs is put back where he came from (`to`: x, z, yaw); the game needs a few pictures to see that he stands there. */
  function close(to) {
    const s = scenes[act], fade = ui.fade || (() => {}); let u = 0, n = 0; leaving = true; ask = null;
    after = dt => {
      if (u < 1) { u += dt / .35; fade(Math.min(1, u)); return; }
      if (!n++) { ask = null; D.stop(); s.stop(); forest.foxGear.hold(null); forest.foxGear.raise(0); if (to) place(...to); fox.state = {rest: 'happy'}; }
      if (n < 4) return; if (n === 4) { const {x, z, yaw} = fox; free(); forest.clearing = null; forest.teleport(x, z); forest.foxRig.group.rotation.y = yaw; ui.end?.(); }
      u += dt / .35; fade(clamp(2.6 - u)); if (u > 2.6) { after = null; leaving = false; act = null; ui.gone?.(); }
    };
  }
  /** The last step of every scene. `to`: where Fuchs stands then, by default where he is. */
  function* finish(to = null) { yield .3; close(to); for (;;) yield null; }

  const c = {THREE, V, drop, spray, mist, toPaw, inBoth, pawsOf, crown, finish, forest, weather, world, ground, D, cam, fox, ui, sound, fit, cut, glide, closer, away, enter, free, place, face, walk, pose, show, ground3, beside, turned, gift, dip, quick, turn, enough, seen, apart, touch, get stage() { return stage; }, get t() { return t; }, get idle() { return idle; }, rest() { idle = 0; }, snap() { closeBy.value = .6; }};
  const make = {raspberry: createRaspberry, skis: createSkis, chicks: createChicks, sticks: createSticks, marroni: createMarroni, reed: createReed, company: createCompany, clouds: createClouds, nut: createNut, grains: createGrains, flight: createFlight, burrow: createBurrow};
  const api = {
    D, cam, fox, get scene() { return act && scenes[act]; }, get kind() { return act; }, get phase() { return act ? scenes[act].phase : null; },
    start(kind, from) { this.leave(); act = kind; scenes[kind] ||= make[kind](c); t = idle = brisk = 0; D.tempo = tempo = CALM[kind] || 1; scenes[kind].start(from); },
    leave() { after = null; leaving = false; ask = null; D.stop(); if (act) scenes[act].stop(); act = null; free(); forest.clearing = null; forest.foxGear.hold(null); forest.foxGear.raise(0); forest.stop(); },
    /** She has seen enough. */
    skip() { if (act && !leaving) close(scenes[act].home); },
    /** Whose turn it is: null while the scene goes by itself, else where the sign lies in the picture (from -1 to 1) and what it shows. */
    get sign() { if (!ask || ask.t < ask.hint || leaving) return null; const all = ask.list?.(), p = all ? all[0]?.mark || all[0]?.at : ask.at?.(); if (!p) return null; const a = seen(p), b = ask.to && seen(ask.to()); return {kind: ask.kind, x: a.x, y: a.y, tx: b?.x, ty: b?.y}; },
    get waits() { return !!ask; },
    paws: pawsOf,
    /** A finger. `press` returns true when the scene has taken it: at once, when it comes down on the thing itself. `tap` is a short touch anywhere. */
    press(x, y) { idle = 0; if (ask?.kind === 'drag') { const a = ask; a.held = true; ui.touched?.(x, y); a.follow?.(x, y); return true; } if (ask) { const got = meant(x, y), on = ask.list ? got && apart(seen(ask.list().find(o => o.id === got.id).at), x, y) < .3 : ask.at && apart(seen(ask.at()), x, y) < .3; if (on) touch(got); return !!on; } early = {x, y, t}; return !!scenes[act]?.press?.(x, y); },
    drag(x, y) { idle = 0; if (ask?.held) ask.follow?.(x, y); else scenes[act]?.drag?.(x, y); },
    release(x, y) { if (ask?.held) { ask.held = false; ask.follow?.(x, y, true); } else scenes[act]?.release?.(x, y); },
    tap(x, y) { idle = 0; if (ask) touch(meant(x, y)); else scenes[act]?.tap?.(x, y); },
    step(real) { const calm = CALM[act] || 1; tempo += ((brisk > 0 || scenes[act]?.brisk ? Math.max(.96, calm) : calm) - tempo) * Math.min(1, real * 12); D.tempo = tempo; const dt = real * tempo; t += dt; idle += dt; after?.(real); D.step(dt); scenes[act]?.step?.(dt); if (dt > 0) settle(dt); spray.update(dt); mist.update(dt, ui.height?.() || 600, camera.fov); if (stage) closeBy.value += ((stage.close || 6.5) - closeBy.value) * Math.min(1, dt * 2.5); },
    resize() { scenes[act]?.resize?.(); },
  };
  return api;
}
