/* Fuchs at an apple tree. The first time he gives the trunk a good shake until an apple drops on his head, the next time
   he climbs up and picks one, and so on in turn; then he eats it. The tree itself (big/wonders.js) stands still in the
   world: while he is busy its trunk, crown and apples sway a little about the foot of the trunk. Only the figure goes to
   the trunk and up it (`at`), his place on the ground stays beside it (forest3d.js, `react`). */
import {THREE} from '../../scene/materials.js';

const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const SWAYS = ['apple leaves', 'apple bark', 'apple soft'];
// seconds: shaking [at the trunk, the apple lets go, meets his head, lies still, is in his paw] and climbing [on the trunk, up, picked, down again]; then he eats
const SHAKE = {on: .35, off: 2.1, bonk: 2.45, lies: 3.35, taken: 4.15, eat: 4.6}, CLIMB = {on: .4, up: 2, reach: 2.35, picked: 2.7, down: 3.3, eat: 3.8}, EAT = 3.6;
const HIGH = .8, HEAD = 1.62, REACH = [.57, 1.14];   // how far up he climbs, how high his head is, and where his reaching paw is (to his left, which is the child's side, and up)

export function createAppleTree({scene, groundY, gear, size, cue = () => {}}) {
  let climbs = false, run = null;
  const pivot = new THREE.Vector3(), turn = new THREE.Vector3(), axis = new THREE.Vector3();
  function sway(tree, angle) {
    const group = scene.getObjectByName('landmarks ' + tree.id); if (!group) return;
    pivot.set(tree.x, groundY(tree.x, tree.z), tree.z); axis.set(run.dz, 0, -run.dx);
    for (const o of group.children) if (SWAYS.includes(o.name)) { o.quaternion.setFromAxisAngle(axis, angle); o.position.copy(pivot).sub(turn.copy(pivot).applyQuaternion(o.quaternion)); }
  }
  function drop() { if (run.apple) { run.apple.removeFromParent(); run.apple.geometry.dispose(); run.apple = null; } }
  /** His paws on the bark, in time with his climbing (`climb` in fox-gear.js), between `from` and `to` seconds. */
  function scrape(t, from, to) { const k = Math.floor(t * 9 / Math.PI); if (t > from && t < to && k !== run.scrape) { run.scrape = k; cue('bark'); } }
  function stop() { if (!run) return; sway(run.tree, 0); drop(); gear.hold(null); run = null; }
  return {
    stop, get climbing() { return !!run?.up; },
    /** Begin at `tree` ({id, x, z}), standing at (x, z). */
    start(tree, x, z) { stop(); const l = Math.hypot(x - tree.x, z - tree.z) || 1; run = {tree, up: climbs, dx: (x - tree.x) / l, dz: (z - tree.z) / l, x, z, bites: -1}; climbs = !climbs; },
    /** What he does `t` seconds later: {state, yaw, at: where the figure is (null: on the ground)}; null once the apple is eaten. */
    update(t, reduced) {
      if (!run) return null; const {tree, dx, dz, up} = run, T = up ? CLIMB : SHAKE, inward = Math.atan2(-dx, -dz), viewer = Math.sign(dx || 1) * .38, floor = groundY(run.x, run.z);
      const eats = (u, yaw) => { const bites = u > .94 ? 4 : u < .2 ? 0 : u < .46 ? 1 : u < .72 ? 2 : 3; if (bites !== run.bites) { run.bites = bites; gear.hold(bites > 3 ? null : 'apple' + bites); if (bites && bites < 4) cue('crunch', .8); } return {state: {action: 'trick', trick: 'apple', u}, yaw, at: null}; };
      if (reduced) return t > EAT ? null : eats(.1, viewer);
      if (t >= T.eat) return t > T.eat + EAT ? null : eats((t - T.eat) / EAT, viewer);
      const by = (d, y) => ({x: tree.x + dx * d, y, z: tree.z + dz * d}), trick = (name, u) => ({action: 'trick', trick: name, u});
      if (up) {
        sway(tree, Math.sin(t * 9) * .006 * ease(part(t, T.on, 1)) * (1 - part(t, T.picked, T.down + .4)) + Math.sin((t - T.picked) * 16) * .02 * (t > T.picked ? Math.exp(-(t - T.picked) * 5) : 0));
        // the apple he is after hangs where his paw will be
        if (run.bites < 0 && !run.apple) { run.apple = gear.piece('apple0'); scene.add(run.apple); }
        if (run.apple) { run.apple.position.set(tree.x + dx * .64 - dz * REACH[0], floor + .12 + HIGH + REACH[1], tree.z + dz * .64 + dx * REACH[0]); run.apple.scale.setScalar(size * ease(t / .5)); }
        if (t > T.picked && run.bites < 0) { drop(); run.bites = 0; gear.hold('apple0'); cue('twig', 1.5); cue('bush', .45); }
        scrape(t, T.on, T.up); scrape(t, T.picked + .1, T.down);
        const y = floor + .12 + HIGH * (ease(part(t, T.on * .6, T.up)) - ease(part(t, T.picked + .1, T.down)));
        if (t < T.up) return {state: trick('climb', part(t, 0, T.up)), yaw: inward, at: by(.6, y)};
        if (t < T.down) return {state: trick('pluck', part(t, T.up, T.down)), yaw: inward, at: by(.6, y)};
        return {state: trick('apple', 0), yaw: viewer, at: null};
      }
      // the shaking grows until the apple lets go, and the crown swings out
      const k = ease(part(t, T.on, 1)) * (1 - ease(part(t, T.off, T.off + .8))); sway(tree, Math.sin(t * 15) * .03 * k); for (const [i, when] of [.55, 1.25].entries()) if (t > when && (run.rustled || 0) <= i) { run.rustled = i + 1; cue('bush', .6 + .4 * i); }
      const land = {x: run.x + Math.sin(viewer) * .72 * size / 1.6, z: run.z + Math.cos(viewer) * .72 * size / 1.6};
      if (t > T.off && !run.apple && run.bites < 0) { run.apple = gear.piece('apple0'); run.apple.scale.setScalar(size); scene.add(run.apple); }
      if (run.apple) { const a = run.apple.position, fall = part(t, T.off, T.bonk), r = .055 * size;
        if (fall < 1) a.set(run.x, floor + HEAD + r + 1.5 * (1 - fall * fall), run.z);
        else { const s = t - T.bonk, u = part(s, 0, .62), v = part(s, .62, .9), g = groundY(land.x, land.z) + r; a.set(run.x + (land.x - run.x) * u, u < 1 ? floor + HEAD + r + (g - floor - HEAD - r) * u * u + Math.sin(u * Math.PI) * .3 : g + Math.sin(v * Math.PI) * .13, run.z + (land.z - run.z) * u); }
        run.apple.rotation.set(t * 5 * (1 - part(t, T.lies - .3, T.lies)), 0, .4);
        if (t > T.bonk && !run.bonked) { run.bonked = true; cue('bonk', .5); }
        if (t > T.bonk + .62 && !run.fell) { run.fell = true; cue('thud', .8); }
        if (t > T.taken - .35) { drop(); run.bites = 0; gear.hold('apple0'); } }
      if (t < T.off + .1) return {state: trick('shaketree', part(t, 0, T.off + .1)), yaw: inward, at: by(.72, floor), flat: true};
      if (t < T.lies) return {state: trick('bonk', part(t, T.bonk - .12, T.lies)), yaw: t < T.bonk + .25 ? inward : viewer, at: null};
      return {state: trick('fetch', part(t, T.lies, T.eat)), yaw: viewer, at: null};
    }
  };
}
