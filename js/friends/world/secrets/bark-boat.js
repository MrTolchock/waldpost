/* Little boats of bark on the bank of the brook: a hollowed piece of bark, a twig for a mast and a leaf for a sail. Fuchs sets
   one on the water, gives it a push and waves after it; the brook takes it along (drift.js), past the stones and round the
   bends. It sails on until he has lost sight of it; who runs along the bank can go with it, as far as the reeds of the swamp. */
import {THREE} from '../../../scene/materials.js';
import {ease, leaf, mesh, part, trick, twig} from './common.js';
import {createAfloat, createDrift, stonesOf} from './drift.js';
import {fbm} from '../noise.js';

const NEAR = [15, 2.5], BOATS = 3, REST = [1.4, 56.3], LOST = 27, T = {taken: .75, turn: 1.1, set: 2.05, end: 9}, LONG = 7.4;

function boat(k) {
  const L = .62, W = .25, g = new THREE.PlaneGeometry(1, 1, 8, 18).rotateX(-Math.PI / 2), hull = [], under = g.clone();
  for (const [q, low] of [[g, 0], [under, 1]]) { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const s = p.getX(i) * 2, v = p.getZ(i) * 2, w = W * Math.sqrt(Math.max(0, 1 - Math.abs(v) ** (v > 0 ? 1.9 : 3.4))) * (1 + .05 * Math.sin(v * 9 + k)); p.setXYZ(i, s * w * .5, .002 + s * s * .066 * (1 - .5 * v * v) + v * v * (v > 0 ? .085 : .05) - low * .024 * (1 - s * s * .4), v * L / 2); } q.computeVertexNormals(); hull.push([q, low ? (x, y, z) => new THREE.Color('#5a4130').multiplyScalar(.6 + .9 * fbm(x * 60, z * 12)) : (x, y, z) => new THREE.Color('#b98552').multiplyScalar(.72 + .5 * fbm(x * 70, z * 9))]); }
  const cloth = leaf(.42, .85, .22), sp = cloth.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, sp.getY(i) + .05 * Math.sin(sp.getZ(i) / .42 * Math.PI)); cloth.rotateX(-Math.PI / 2 + .12).rotateY(Math.PI).translate(0, .06, .03);
  const o = mesh([...hull, [twig([[0, -.01, 0], [.006, .26, .004], [-.004, .52, .012]], .0105, .006), '#6b4a2e']], 'bark boat'), sail = mesh([[cloth, (x, y) => new THREE.Color(['#d9a53c', '#c9742c', '#b9b04a'][k % 3]).multiplyScalar(.8 + .35 * fbm(x * 30, y * 30))]], 'leaf sail'); o.add(sail); o.rotation.order = 'YXZ'; return {o, sail};
}

export function barkBoats(c) {
  const terrain = c.world.terrain, near = {}, spot = terrain.streamAt(...NEAR, near), stream = spot.stream, first = spot.i, rest = {}, last = terrain.streamAt(...REST, rest).i, day = c.look?.M.water?.uniforms.uDay || {value: new THREE.Color(1, 1, 1)}; let drift = null;
  const mid = stream.samples[first], l0 = Math.hypot(NEAR[0] - mid.x, NEAR[1] - mid.z), sx = (NEAR[0] - mid.x) / l0, sz = (NEAR[1] - mid.z) / l0, brim = spot.w / 2;
  const stand = {x: mid.x + sx * (brim + .62), z: mid.z + sz * (brim + .62)}, place = {x: stand.x + .55, z: stand.z - .35, up: .12, stand}, boats = [], paw = new THREE.Vector3(), way = {}; let run = null;
  const lay = b => { const k = b.k; b.o.visible = true; b.sails = false; b.gone = false; b.wet.show(b, 0); b.sail.rotation.y = .25; const x = place.x + [-.12, .3, .16][k], z = place.z + [.1, .22, -.26][k]; b.o.position.set(x, c.groundY(x, z) + .035, z); b.o.rotation.set(.1, [1.1, 2.3, .2][k], [.28, -.24, .2][k]); }, sink = b => { b.sails = false; b.o.visible = false; b.wet.show(b, 0); };
  return {
    kind: 'boat', reach: .55, size: .55, at: [place.x, place.z], clear: [stand.x + .3, stand.z + 1.5, 2.3], places: [place],
    build(group) { drift = createDrift({stream, stones: stonesOf(terrain, stream, first - 8, last + 8), last}); for (let k = 0; k < BOATS; k++) { const {o, sail} = boat(k), b = {k, o, sail, sails: false, gone: false, wet: createAfloat([o, sail], day), yaw: 0}; group.add(o, b.wet.wash); boats.push(b); lay(b); } },
    /** A boat is still under way, so the secret stays while Fuchs runs along beside it. */
    away: () => boats.some(b => b.sails),
    start() { const b = boats.find(q => !q.gone); run = b ? {b, from: b.o.position.clone()} : {b: null}; },
    update(t, dt, reduced) {
      const b = run.b; if (!b || t > (reduced ? 3 : T.end)) return null; drift.at(first + 1, way); const out = brim * .5, on = {x: mid.x + sx * out, z: mid.z + sz * out}, water = way.y;
      if (!b.sails) {
        if (t < T.taken * .5) return {state: trick('pickup', t / T.taken), yaw: Math.atan2(run.from.x - stand.x, run.from.z - stand.z)};
        b.gone = true; const set = ease(part(t, T.turn + .45, T.set)); if (c.gear.paw(paw)) b.o.position.set(paw.x + (on.x - paw.x) * set, Math.max(water + .02, paw.y - .02 + (water - paw.y) * set), paw.z + (on.z - paw.z) * set); else b.o.position.set(on.x, water, on.z); const have = ease(part(t, T.taken * .5, T.taken * .5 + .24)); if (have < 1) b.o.position.lerpVectors(run.from, b.o.position, have);
        const yaw = Math.atan2(way.dx, way.dz); const was = run.was ||= b.o.rotation.clone(), near = Math.atan2(Math.sin(yaw - .5 * (1 - set) - was.y), Math.cos(yaw - .5 * (1 - set) - was.y)); b.o.rotation.set(was.x + (-.1 * (1 - set) - was.x) * have, was.y + near * have, was.z + (.14 * Math.sin(t * 5) * (1 - set) - was.z) * have); if (t >= T.set) { b.sails = true; drift.launch(b, first, on.x, on.z, yaw, way.dx * 1.5 - sx * .3, way.dz * 1.5 - sz * .3); c.cue('plop', .8); c.drop(on.x, on.z, .8); b.ring = 0; place.off = boats.every(k => k.gone); }
      }
      const at = b.o.position, dx = at.x - stand.x, dz = at.z - stand.z, d = Math.max(.1, Math.hypot(dx, dz)), go = part(t, T.set, T.set + 2), far = Math.min(1, 6.5 / d) * (.5 + 1.05 * ease(go));
      return {state: t < T.taken ? trick('pickup', t / T.taken) : trick('launch', reduced ? .7 : part(t, T.taken, T.taken + LONG) ** .8), yaw: t < T.taken ? Math.atan2(run.from.x - stand.x, run.from.z - stand.z) : t < T.set ? Math.atan2(way.x + way.dx * .4 - stand.x, way.z + way.dz * .4 - stand.z) : Math.atan2(dx, dz), look: {x: stand.x + dx * far, z: stand.z + dz * far, up: -.35}, tight: .6 - .25 * part(t, 5, T.end)};
    },
    stop() { if (run?.b && !run.b.sails && run.b.gone) lay(run.b); run = null; },
    idle(dt, time, pos, {reduced}) {
      for (const b of boats) if (b.sails) {
        const said = drift.move(b, dt, reduced ? .3 : 1); b.o.position.set(b.x, b.y + .046 + Math.max(-.02, b.lift), b.z); b.o.rotation.set(b.pitch, b.yaw, b.roll); b.sail.rotation.y = .22 * Math.sin(time * 1.3 + b.k) - Math.max(-.5, Math.min(.5, b.spin * .3)) + .05 * Math.sin(time * 7.3); b.wet.show(b, Math.min(1, b.age * 3));
        const d = Math.hypot(b.x - pos.x, b.z - pos.z); if (said && d < 12) { c.cue('bonk', .12); c.drop(b.x, b.z, .4); } else if (b.age - b.ring > .9 && d < 16) { b.ring = b.age; c.drop(b.x, b.z, .16 + .2 * b.stir); } if (d > LOST) sink(b); }
      if (place.off && (boats.every(b => !b.sails) || Math.hypot(pos.x - place.x, pos.z - place.z) > 20)) this.renew();
    },
    renew() { place.off = false; for (const b of boats) if (b.gone && !b.sails) lay(b); },
  };
}
