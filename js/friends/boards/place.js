/* What the Rätsel on the ground at a friend's home share (chestnuts.js, gather.js): the still forest behind, the light, the branch with the five slices, the
   shadows that lie, the grass, and a camera that only zooms. A scene says
   where it is, what must be seen and where the two friends stand. */
import {THREE} from '../../scene/materials.js';
import {createPlate, createParts, createBark, createCount} from './scene.js';
const FG = 7, FOV = 36; export const TAU = Math.PI * 2, G = 9.4, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, io = u => u * u * (3 - 2 * u), sm = (a, b, v) => io(clamp((v - a) / (b - a)));
export const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* The forest behind keeps its trunks, ferns and flowers: only as soft as a lens would draw it. */
const LOOK = [{strength: 5, least: .5, most: 3.2}, {strength: 7, least: .6, most: 4.2}];

export function createPlace({forest, renderer, font = 'Andika', free, spot, friend, seen, cast}) {
  const scene = forest.scene, W = createBark(forest.look), P0 = createParts({W, font}), plate = createPlate({renderer, scene}), root = new THREE.Group(), {std, paint} = P0;
  const cam = new THREE.PerspectiveCamera(FOV, 1, .15, 400), sight = cam.clone(), at = {...spot, y: forest.world.groundY(spot.x, spot.z)}, floor = (x, z) => forest.world.groundY(at.x + x, at.z + z) - at.y; root.position.set(at.x, at.y, at.z); scene.add(root);
  for (const l of [...scene.children]) if (l.isLight) l.layers.enable(FG); scene.traverse(o => { if (o.isLight) o.layers.enable(FG); });
  const front = new THREE.DirectionalLight('#ffecc4', 1.25); front.layers.set(FG); root.add(front, front.target); front.position.set(-3, 5, 2.5);
  const grain = (base, fibre, deep, seed, n = 90) => paint(1024, 256, (g, w, h) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < n; k++) { const y = r() * h, a = 2 + r() * 7, l = .5 + r() * 2.6; g.strokeStyle = r() < .3 ? deep : fibre; g.globalAlpha = .05 + r() * .16; g.lineWidth = l; for (const o of [-h, 0, h]) { g.beginPath(); for (let x = 0; x <= w; x += 32) { const q = x / w * TAU, yy = y + o + Math.sin(q + k) * a + Math.sin(q * 2 + k * 1.7) * a * .4; g[x ? 'lineTo' : 'moveTo'](x, yy); } g.stroke(); } } }, {wrap: true});
  const cord = std({roughness: .9, map: paint(64, 64, (g, w) => { g.fillStyle = '#d8b783'; g.fillRect(0, 0, w, w); g.strokeStyle = '#8f6a3c'; g.lineWidth = 9; for (let k = -1; k < 3; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 64, 64); g.stroke(); } }, {wrap: true})});
  const P = {...P0, cord, pale: std({map: grain('#e2bd86', '#bf9058', '#a67642', 8), side: THREE.DoubleSide, vertexColors: true})};
  const mark = o => o.traverse(m => { m.layers.enable(FG); }), foxGroup = scene.getObjectByName('fox'), friendGroup = forest.friendRig(friend).group;
  const people = {fox: {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}, friend: {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}};
  const blob = paint(64, 64, g => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(58,44,16,.62)'); q.addColorStop(.5, 'rgba(58,44,16,.36)'); q.addColorStop(1, 'rgba(58,44,16,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadeOf = () => new THREE.MeshBasicMaterial({map: blob, transparent: true, depthWrite: false, fog: false, toneMapped: false});
  const lies = (x, z, w, d, y = floor(x, z) + .012, to = root) => { const m = new THREE.Mesh(flat, shadeOf()); m.position.set(x, y, z); m.scale.set(w, 1, d); m.renderOrder = -1; to.add(m); return m; };
  const paws = [lies(0, 0, 1, 1), lies(0, 0, 1, 1)];

  /** Tufts of grass at the given places. */
  function grass(at_) {
    const B = [], N = [], C = [], I = [], r = rng(5), blade = (a, l, w, lean) => { const s = B.length / 3, cx = Math.cos(a), cz = Math.sin(a); for (let k = 0; k <= 3; k++) { const t = k / 3, q = lean * t * t, y = l * t * (1 - .25 * t * lean / l), e = w * (1 - t * .9); for (const m of [-1, 1]) { B.push(cx * q - cz * e * m, y, cz * q + cx * e * m); N.push(0, 1, 0); const v = .62 + .5 * t; C.push(v, v, v * .85); } if (k < 3) { const j = s + k * 2; I.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } } }; for (let i = 0; i < 16; i++) blade(r() * TAU, .08 + r() * .11, .009 + r() * .006, .03 + r() * .08);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .9, envMapIntensity: 0, fog: false, side: THREE.DoubleSide, emissive: '#8da02f', emissiveIntensity: .42}), at_.length), o = new THREE.Object3D(), c = new THREE.Color();
    at_.forEach(([x, z], i) => { const q = rng(i * 77 + 3); q(); o.position.set(x, floor(x, z) - .01, z); o.rotation.y = q() * TAU; o.scale.setScalar(.55 + q() * .45); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set('#a3b545').lerp(new THREE.Color(q() < .55 ? '#cdd06a' : '#7f9a38'), q() * .8)); }); m.frustumCulled = false; root.add(m); return m;
  }

  const branch = (() => { const g = new THREE.Group(), c = W.craft(); W.stick(c, [[-1.5, .02, 0], [-.6, -.015, .015], [.5, .02, -.01], [1.5, -.01, .01]], .055, .046, {seed: 6, colour: '#7b5b41', moss: (x, y) => clamp(y * 9) * .5}); g.add(W.mesh(c, 'branch')); for (const s of [-1, 1]) { g.add(P.rope([[s * 1.2, 0, 0], [s * 1.195, 3, 0], [s * 1.18, 9, 0]], .017)); for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.06, .016, 8, 20).rotateY(Math.PI / 2), P.cord); t.position.set(s * 1.2 + (k - 1) * .028, .004, 0); g.add(t); } } return g; })();
  const count = createCount(P), hung = new THREE.Group(); branch.add(count.garland); count.place(i => -.98 + .49 * i, 1.25); hung.add(branch); root.add(hung); count.garland.position.y = -.74;

  let W_ = 0, H_ = 0, view = null, zoom = 0, stale = [true, true], on = false, lift = 0, last = '';
  const narrow = () => W_ / H_ < 1;
  function frame() {
    const {near, far, pitch} = seen(narrow()), T = V(at.x, at.y + .2, at.z), dir = V(0, Math.sin(pitch), Math.cos(pitch)), room = free(), m = narrow() ? 4 : 14, all = {x: m, y: m, w: W_ - 2 * m, h: H_ - 2 * m}; let d = 12;
    const box = l => { let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const p of l) { const q = V(...p).add(root.position).project(sight), x = (q.x + 1) / 2 * W_, y = (1 - q.y) / 2 * H_; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } return {x: a, y: b, w: c - a, h: e - b}; };
    sight.clearViewOffset(); for (let k = 0; k < 6; k++) { for (const c of [cam, sight]) { c.fov = FOV; c.aspect = W_ / H_; c.position.copy(T).addScaledVector(dir, d); c.up.set(0, 1, 0); c.lookAt(T); c.updateMatrixWorld(); c.updateProjectionMatrix(); } const b = box(far); d *= Math.max(b.w / all.w, b.h / all.h); } cam.layers.set(FG);
    const part = (l, r) => { const b = box(l), k = Math.min(r.w / b.w, r.h / b.h); return {x: b.x + b.w / 2 - (r.x + r.w / 2) / k, y: b.y + b.h / 2 - (r.y + r.h / 2) / k, w: W_ / k, h: H_ / k}; }; view = {d, parts: [part(far, all), part(near, room)]}; view.stills = [whole(view.parts), view.parts[1]]; aim(zoom);
    const key = [W_, H_, d, ...view.stills.flatMap(s => Object.values(s))].map(v => Math.round(v)).join(); if (key !== last) { last = key; stale = [true, true]; }
  }
  const uv = p => [p.x / W_, 1 - (p.y + p.h) / H_, p.w / W_, p.h / H_], see = (c, p) => { c.setViewOffset(W_, H_, p.x, p.y, p.w, p.h); c.updateProjectionMatrix(); };
  function whole([a, b]) { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.max(a.x + a.w, b.x + b.w) - x, h = Math.max(a.y + a.h, b.y + b.h) - y, s = Math.max(w / a.w, h / a.h); return {x: x + (w - a.w * s) / 2, y: y + (h - a.h * s) / 2, w: a.w * s, h: a.h * s}; }
  function aim(k) { zoom = k; const [a, b] = view.parts, w = a.w * (b.w / a.w) ** k, u = Math.abs(b.w - a.w) < 1e-6 ? k : (w - a.w) / (b.w - a.w); view.now = {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w, h: lerp(a.h, b.h, u)}; see(cam, view.now); }
  const stage = {noCast: true, cave: 2, fox: people.fox, friends: {[friend]: people.friend}, view: c => { c.position.copy(sight.position); c.quaternion.copy(sight.quaternion); }};
  const loose = () => { const l = [...scene.children.filter(o => o.name === 'rätsel')]; scene.traverse(o => { if (o.isPoints || (o.isSprite && o.visible) || /pollen|leaves in the air|falling|butterfl|rabbit-mailman/i.test(o.name)) l.push(o); }); forest.camera.children.forEach(c => l.push(c)); l.push(foxGroup, friendGroup); if (guest) l.push(guest); return l; };
  /** A friend who takes part as a thing: he stands where `people.guest` says, `k` times his size. */
  let guest = null; function invite(id, k = 1) { if (guest) guest.scale.setScalar(1); guest = id ? forest.friendRig(id).group : null; if (guest) { guest.scale.setScalar(k); people.guest = {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}; } stage.friends = {[friend]: people.friend, ...(id ? {[id]: people.guest} : {})}; if (on) forest.stage = stage; }
  root.name = 'rätsel'; root.visible = false;
  const stand = (who, p, i) => { const {x, z, yaw, y = floor(x, z)} = p; Object.assign(who, {x: at.x + x, z: at.z + z, y: at.y + y, yaw}); paws[i].position.set(x, floor(x, z) + .015, z); paws[i].scale.set(1.15 * (p.k || 1), 1, .8 * (p.k || 1)); };
  function put() { const c = cast(narrow()); stand(people.fox, c.fox, 0); stand(people.friend, c.friend, 1); hung.position.set(c.branch.x, c.branch.y + lift, c.branch.z); branch.scale.setScalar(c.branch.k); }
  return {
    root, W, P, people, floor, lies, blob, flat, shadeOf, grass, mark, narrow, at, count,
    get zoom() { return zoom; }, get lifted() { return lift; }, get size() { return [W_, H_]; },
    api: {
      people, get zoom() { return zoom; }, size(w, h) { W_ = w; H_ = h; }, fit() { put(); frame(); stale = [true, true]; }, aim, grown: count.grown, lift(v) { lift = v; put(); },
      open() { forest.stage = stage; if (!on) { forest.timeOfDay(.5, true); stale = [true, true]; } on = true; put(); frame(); }, redraw() { stale = [true, true]; }, invite, leave() { invite(null); on = false; last = ''; root.visible = false; plate.free(); },
      draw(scale = 1, out = null) {
        root.visible = true; mark(root); mark(foxGroup); mark(friendGroup); if (guest) mark(guest); for (const i of [0, 1]) if (stale[i] && (i ? zoom > 0 : zoom < 1) || !plate.ready) { stale[i] = false; const w = Math.round(W_ * scale), h = Math.round(H_ * scale), k = Math.min(1, 1400 / Math.max(w, h)); see(sight, view.stills[i]); renderer.shadowMap.needsUpdate = true; plate.take(i, sight, loose(), Math.round(w * k), Math.round(h * k), {focus: view.d, ...LOOK[i]}); sight.clearViewOffset(); }
        plate.out = out; renderer.setRenderTarget(out); renderer.autoClear = false; renderer.clear(); plate.show({now: uv(view.now), wide: uv(view.stills[0]), tight: uv(view.stills[1]), k: zoom, veil: .05 + .03 * zoom, pale: .04, warm: [1.14, 1.05, .84]}); renderer.setRenderTarget(out); renderer.clearDepth(); const bg = scene.background, sv = [foxGroup.visible, friendGroup.visible]; scene.background = null; foxGroup.visible = friendGroup.visible = true; if (guest) guest.visible = true; renderer.render(scene, cam); scene.background = bg; [foxGroup.visible, friendGroup.visible] = sv; renderer.autoClear = true;
      },
      /** Point `p` of the object `o`. */ spot(o, p) { o.updateWorldMatrix(true, false); const q = p.applyMatrix4(o.matrixWorld).project(cam); return {x: (q.x + 1) / 2 * W_, y: (1 - q.y) / 2 * H_}; },
      toScreen(x, y, z) { const q = V(x, y, z).add(root.position).project(cam); return {x: (q.x + 1) / 2 * W_, y: (1 - q.y) / 2 * H_}; },
    },
  };
}
