/* The Eisvogel lets a raspberry fall into Fuchs' paws. A few steps from his willow is the ant hill: a tap, and it lies there. One ant finds it;
   a tap on the hill, and a whole troop comes out. Fuchs lies in the grass and watches how bead by bead walks up into the hill until nothing is left. */
import {TRICKS} from '../characters3d.js';
import {GESTURES} from '../gestures.js';
import {arm, bend} from '../fox-gear.js';
import {raspberry} from '../world/secrets/ants.js';
import {shape} from '../world/secrets/common.js';
import {THREE as T3} from '../../scene/materials.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k)), BOWL = [-1.12, -.52];   // how both arms go forward and inward until the paws meet
Object.assign(TRICKS, {
  /* flat on his belly in the grass, his chin on his paws, his feet in the air now and then.
     u: {k: how far he lies, yaw, pitch: where his head turns} */
  belly(p, u, t) {
    const k = u.k, low = Math.sin(Math.min(1, k * 1.25) * Math.PI) * (1 - k); p.root.rotation.x = 1.45 * k; p.root.position.y = .16 * k; p.root.position.z = -.55 * k;
    if (p.head) { p.head.rotation.x += (-1.2 + (u.pitch || 0) - p.head.rotation.x) * k; p.head.rotation.y += (u.yaw || 0) * k; p.head.rotation.z += (.05 + Math.sin(t * .8) * .035 + (u.yaw || 0) * .25) * k; }
    for (const i of [0, 1]) arm(p, i, lerp(-1.1, -2.9, k), .15, Math.min(1, k * 3)); p.legs.forEach((l, i) => { l.rotation.x += (.12 + .3 * Math.max(0, Math.sin(t * 1.7 + i * Math.PI)) - l.rotation.x) * k - .5 * low; });
    if (p.tail) { p.tail.rotation.y += Math.sin(t * 1.9) * .22 * k; }
  },
  // both paws held out like a bowl, looking up; u: how far
  bowl(p, u) { const k = soft(u); for (const i of [0, 1]) arm(p, i, BOWL[0], BOWL[1], k); if (p.head) p.head.rotation.x -= .3 * k; if (p.body) p.body.rotation.x -= .03 * k; },
  // what lies in both paws, close to his eyes
  marvelat(p, u, t) { for (const i of [0, 1]) arm(p, i, BOWL[0], BOWL[1], 1); if (p.head) { p.head.rotation.x += .2; p.head.rotation.z += Math.sin(t * 2.2) * .1; } if (p.tail) p.tail.rotation.y += Math.sin(t * 12) * .4; p.ears.forEach((e, i) => { e.rotation.z += (i ? -.08 : .08) * Math.sin(t * 5); }); },
});
GESTURES.handdown = [1, (g, u) => { g.bow(BOW * u); return 'friendly'; }];

const BIRD = [12.72, 22.81, 1.645], SIZE = 1.35, BOW = .55, REST = [.088, .02], LEVEL = new T3.Quaternion(), LAY = {x: [-.2, .65], z: [1.15, 1.6]};

export function createRaspberry(c) {
  const {THREE, V, forest, D, cam, fox, ui, sound, ground, fit} = c, ants = forest.secrets.of.ants, H = ants.hill, hy = ground(H.x, H.z), perch = ground(BIRD[0], BIRD[1]) + BIRD[2], bird = {x: BIRD[0], z: BIRD[1], y: perch, yaw: 0, drop: 2, state: {rest: 'happy'}}, clear = ants.clear;
  const berry = new THREE.Mesh(shape(raspberry()), new THREE.MeshStandardMaterial({vertexColors: true, roughness: .34})); berry.name = 'the raspberry'; berry.scale.setScalar(SIZE); berry.frustumCulled = false;
  let phase = 'off', B = null, look = null, gaze = {yaw: 0, pitch: 0, x: 0, y: 0}, mood = 'curious', follow = null;
  const v = V(), at = (x, up, z) => V(H.x + x, hy + up, H.z + z), world = (dx, up, dz) => V(B.x + dx, ground(B.x, B.z) + up, B.z + dz);
  /* ---------- the pictures ---------- */
  const tall = () => forest.camera.aspect < 1;
  const shots = {
    give: () => { const y = ground(12.2, 22); return fit([V(13.35, y + (tall() ? 2.6 : 2.95), 23.1), V(12.95, y + 1.4, 22.9), V(11.6, y + 1.72, 21.5), V(12.1, y - .05, 21.9), V(11.2, y + .5, 21.2)], tall() ? [.78, .13, -.6] : [.8, .14, -.55], .92); },
    hand: () => { const y = ground(12.2, 22); return fit([V(12.75, y + 2.42, 22.85), V(12.95, y + 1.55, 22.9), V(11.65, y + 1.72, 21.55), V(12.15, y + .5, 22.05)], tall() ? [.78, .13, -.6] : [.8, .14, -.55], .94); },
    choose: () => fit([at(-.75, .1, .5), at(0, .8, 0), at(1.95, 1.75, 1.5), at(1.3, -.05, 2.0), at(-.3, -.05, 2.0)], [-.36, .5, .8], .93),
    near: () => fit([world(-.18, -.03, .12), ...(tall() ? [world(-.32, -.12, .3)] : []), world(.55, .02, .2), world(.62, .95, .05), world(1.02, .5, .45), world(1.02, .4, -.4)], tall() ? [-.72, .24, .62] : [-.6, .2, .78], .96, tall() ? .15 : 0),
    line: () => fit([at(.02, .78, .1), at(-.28, .12, .86), world(-.12, -.03, .12), world(.62, .95, .05), world(1.02, .5, .45)], tall() ? [-.62, .26, .74] : [-.56, .22, .8], .96, tall() ? .17 : 0),
    risen: () => fit([world(-.1, 0, .1), world(1.36, 1.85, .02), world(1.36, 0, -.55), world(1.36, 0, .6), world(2, .9, .02)], [-.66, .2, .6], .84),
    face: () => fit([world(-.05, 0, .1), world(.62, .98, .05), world(1.05, .55, .5), world(1.05, .4, -.45)], [-.86, .16, .42], .96, tall() ? .12 : 0),
  };
  /** Where the raspberry is: in his paw, in the beak, or nowhere yet. It has the same size everywhere. */
  const fold = to => { berry.removeFromParent(); berry.position.set(0, 0, 0); berry.rotation.set(0, 0, 0); berry.scale.setScalar(SIZE); if (to === 'paw') { berry.position.set(0, -.062, .015); forest.foxGear.hold(berry); forest.foxGear.raise(1); } else { forest.foxGear.hold(null); forest.foxGear.raise(0); if (to) to.add(berry); } if (berry.parent) berry.scale.setScalar(SIZE / (berry.parent.getWorldScale(v).x || 1)); };
  /** The bird bends down from his feet, and they stay where they are on the branch. */
  const bow = u => { const a = BOW * u, h = .314; bird.state = {action: 'gesture', gesture: 'handdown', u}; bird.x = BIRD[0] + Math.sin(bird.yaw) * h * Math.sin(a); bird.z = BIRD[1] + Math.cos(bird.yaw) * h * Math.sin(a); bird.y = perch - h * (1 - Math.cos(a)); };
  const paws = () => { const a = forest.foxGear.paw(V()), b = forest.foxGear.paw(V(), true); return a && b ? a.add(b).multiplyScalar(.5) : null; };
  /** Lying on both paws. */
  const inPaws = to => { const p = paws(); return p && to.copy(p).add(v.set(Math.sin(fox.yaw) * REST[1], REST[0], Math.cos(fox.yaw) * REST[1])); };

  /* ---------- 1. Danke ---------- */
  function* give() {
    sound('pop', .25); yield* D.all(D.over(.4, bow), c.pose('bowl', .4, 'happy')); yield .12;
    // it lets go, and the raspberry falls as far as there is to fall
    forest.scene.attach(berry); berry.scale.setScalar(SIZE); const top = berry.position.clone(), turn = berry.quaternion.clone(), rest = inPaws(V()) || V(fox.x, fox.y + .8, fox.z), drop = Math.max(.1, top.y - rest.y); yield* c.quick(D.over(Math.sqrt(2 * drop / 9.8), u => { berry.position.set(lerp(top.x, rest.x, u), top.y - drop * u * u, lerp(top.z, rest.z, u)); berry.quaternion.copy(turn).slerp(LEVEL, u); fox.state = {action: 'trick', trick: 'bowl', u: 1, rest: 'surprised'}; }, u => u)); sound('pop', .5);
    D.play(D.over(.4, u => bow(1 - u))); yield* D.over(.7, () => { fox.state = {action: 'trick', trick: 'marvelat', u: 1, rest: 'delighted'}; inPaws(berry.position); }, u => u); 
    // a blink, and he stands at the ant hill with it
    yield* c.dip(() => { fold('paw'); c.enter({friends: {}, clear: null}); ants.clear = [H.x + .4, H.z + 1.05, 2.75]; c.place(H.x + 1.32, H.z + 1.3, Math.atan2(-1, -.25)); c.cut(shots.choose()); phase = 'choose'; fox.state = {rest: 'curious'}; });
    D.play((function* () { let k = 0; while (phase === 'choose') { k += D.dt; fox.state = {rest: 'curious', lookAt: {yaw: -.1 + Math.sin(k * 1.4) * .25, pitch: .35}}; yield null; } })());
    const hit = yield* c.turn({at: () => at(.42, .03 - hy + ground(H.x + .42, H.z + 1.25), 1.25), hint: .2}), p = hit.self ? null : c.ground3(hit.x, hit.y); B = {x: clamp(p ? p.x : H.x + .42, H.x + LAY.x[0], H.x + LAY.x[1]), z: clamp(p ? p.z : H.z + 1.25, H.z + LAY.z[0], H.z + LAY.z[1])}; yield* lay();
  }
  // today a raspberry lies there for everybody who taps the hill: from now on it is a thank-you
  /* ---------- 2. he lays it down, and lies down himself ---------- */
  function* lay() {
    phase = 'lay'; if (Math.hypot(B.x + .66 - fox.x, B.z + .02 - fox.z) > .1) yield* c.walk(B.x + .66, B.z + .02, {speed: 2.4}); yield* c.face(-Math.PI / 2, .16);
    let down = false; yield* D.over(.95, u => { fox.state = {action: 'trick', trick: 'laydown', u, rest: 'curious'}; if (u > .52 && !down) { down = true; fold(null); forest.foxGear.raise(1); D.play(D.over(.3, k => forest.foxGear.raise(1 - k))); ants.feast(B.x, B.z, {x: B.x + .95, z: B.z, r: .62}, {pace: 1.3, alone: true}); sound('rustle', .35); } }, u => u);
    yield* c.dip(() => { const s = c.stage; s.cast = 0; s.noCast = true; c.place(B.x + 1.36, B.z + .02, -Math.PI / 2); phase = 'watch'; lying(0); c.cut(shots.line()); D.play((function* () { while (phase === 'watch') { lying(D.dt); yield null; } })()); });
    yield* watch();
  }
  /* ---------- 4. watching ---------- */
  function lying(dt) {   // his eyes go with one of them, up to the hole, and back to the berry
    const F = ants.feasting; let to = null; if (follow && (!follow.crew || follow.crew.mode !== 'home')) { follow = null; look = c.t + 1.4; } if (!follow && c.t > (look || 0)) follow = F.crew().filter(a => a.crew.mode === 'home' && a.crew.bead >= 0).sort((a, b) => b.crew.d - a.crew.d)[0] || null;
    if (follow) to = v.set(follow.x, ants.high(follow.x, follow.z), follow.z); else to = v.set(B.x, ground(B.x, B.z) + .05, B.z);
    const hx = fox.x + Math.sin(fox.yaw) * .55, hz = fox.z + Math.cos(fox.yaw) * .55, dx = to.x - hx, dz = to.z - hz, yaw = clamp(c.turned(fox.yaw, Math.atan2(dx, dz)), -1.2, 1.2), pitch = Math.atan2(to.y - fox.y - .42, Math.hypot(dx, dz)), k = Math.min(1, dt * 3.2), hy2 = clamp(yaw * .42, -.42, .42), hp = clamp(-pitch * .3 - .06, -.25, .2);
    gaze.yaw += (hy2 - gaze.yaw) * k; gaze.pitch += (hp - gaze.pitch) * k; gaze.x += (clamp((yaw - gaze.yaw) * 1.25, -1, 1) - gaze.x) * k; gaze.y += (clamp((pitch + .35) * 1.4, -.9, .9) - gaze.y) * k; mood = mood === 'bliss' ? mood : F.home > 20 ? 'delighted' : F.left < 30 ? 'happy' : 'curious';
    fox.state = {action: 'trick', trick: 'belly', u: {k: 1, yaw: gaze.yaw, pitch: gaze.pitch}, rest: mood, gaze: {x: gaze.x, y: gaze.y}};
  }
  /** The first one is there. Two taps on the hill call the others. */
  function* watch() {
    const F = ants.feasting, hole = () => { const p = F.line[0]; return V(p.x, p.y + .02, p.z); }; let w = 0; while (w < 2.6 && !F.crew().some(a => a.crew.mode === 'feed')) { w += D.dt; yield null; }
    for (const [n, hint] of [[9, .1], [14, 1.1]]) { yield* c.turn({at: hole, hint}); F.called(n); sound('rustle', .3); const p = hole(); c.spray.burst(p.x, p.y, p.z, 5, {out: .25, up: .5, wide: .04, floor: p.y - .02, drop: .014}); yield .5; }
    w = 0; let close = false; while (F.left > 0 && w < 15) { w += D.dt; if (F.left < 9 && !close) { close = true; D.play(c.glide(shots.face, 2.2)); } yield null; } yield .5;
    yield* D.over(1, () => { mood = 'bliss'; }, u => u); phase = 'end'; const p = [B.x + 1.36, B.z + .02, -Math.PI / 2]; yield* c.finish(p);
  }

  return {
    get phase() { return phase; }, set phase(p) { phase = p; }, berry,
    get home() { return ['lay', 'watch', 'choose', 'end'].includes(phase) ? [H.x + 1.9, H.z + 1.3, -Math.PI / 2] : null; },
    start() {
      this.stop(); phase = 'give'; mood = 'curious'; forest.timeOfDay(.35, true); forest.teleport(11.2, 21.5); c.enter({at: [12.02, 21.98, Math.atan2(BIRD[0] - 12.02, BIRD[1] - 21.98)], friends: {kingfisher: bird}, clear: [12.95, 21.4, 1.35, 1.7]}); bird.yaw = Math.atan2(12.02 - bird.x, 21.98 - bird.z); bird.state = {rest: 'happy'}; fox.state = {rest: 'happy'}; cam.k = 1; c.snap(); c.cut(shots.hand());
      const body = forest.friendRig('kingfisher').parts.body; if (body) { fold(body); berry.position.set(0, .173, .206); } forest.redrawShadows(); D.play(give());
    },
    stop() { phase = 'off'; berry.removeFromParent(); berry.scale.setScalar(SIZE); Object.assign(bird, {x: BIRD[0], y: perch, z: BIRD[1]}); ants.feasting?.stop(); ants.clear = clear; follow = null; },
    step() { if (phase === 'give' && berry.parent?.isBone) berry.rotation.set(0, 0, 0); },
    resize() { const s = {give: shots.hand, choose: shots.choose, lay: shots.choose, watch: shots.line}[phase]; if (s && cam.k >= 1) c.cut(s()); },
  };
}
