/* Mushrooms to find: a few brown ceps and yellow chanterelles stand beside the trails, always in the same places, as in
   a wood one knows. Fuchs notices one when he comes near (forest3d.js turns his head), and picks it when the child
   taps it or when he stops beside it. They have grown again when he next leaves the den. No counter and no reward:
   what he has found simply looks out of his backpack. Red toadstools are never picked. */
import {THREE} from '../../scene/materials.js';
import {rng} from './noise.js';
import {reach} from './textures.js';
import {mushroomPieces} from '../fox-gear.js';

const HEIGHT = .4, SPACING = 17, SEEN = 42;

/** Where they stand: beside the trails, on open, level ground, away from friends and landmarks. */
export function findPlaces(world) {
  const T = world.terrain, L = world.layout, R = rng(4711), out = [], bm = {}, keep = [...Object.values(world.places), ...L.WONDERS, ...Object.values({...world.friends, ...world.neighbours}).map(f => ({x: f.at[0], z: f.at[1]}))];
  for (const tr of T.trails) for (let k = 6, n = tr.samples.length; k < n - 6; k += 3) {
    const p = tr.samples[k], q = tr.samples[k + 1], dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1, side = R() < .5 ? -1 : 1, off = tr.w / 2 + .9 + R() * 1.3, x = p.x - dz / l * off * side, z = p.z + dx / l * off * side, roll = R();
    if (!world.walkable(x, z, .45) || T.onCrossing(x, z) || T.slope(x, z) > .35 || T.snow(x, z) > .01 || T.pathAt(x, z).d < tr.w / 2 + .6) continue;
    T.biome(x, z, bm); if (bm.meadow > .4 || bm.swamp > .2 || bm.rock > .4 || bm.cave > 0) continue;
    if (keep.some(c => Math.hypot(c.x - x, c.z - z) < 4.5) || out.some(o => Math.hypot(o.x - x, o.z - z) < SPACING)) continue;
    out.push({x, z, kind: roll < .3 + bm.spruce * .4 ? 'yellow' : 'brown', turn: roll * 9});
  }
  return out;
}

export function createFinds({scene, world, software}) {
  const places = findPlaces(world).map(p => ({...p, y: world.ground(p.x, p.z), gone: false, grow: 1})), kinds = {}, m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const material = reach(new THREE.MeshLambertMaterial({vertexColors: true})); let dirty = true, lookAt = 0;
  for (const kind of ['brown', 'yellow']) { const list = places.filter(p => p.kind === kind), pos = [], nor = [], col = [];
    // a big one with a small one leaning beside it
    for (const [scale, dx, dz, tilt] of [[1, 0, 0, .06], [.55, .13, .07, -.3]]) for (const [g0, colour] of mushroomPieces(kind, HEIGHT * scale)) { const g = (g0.index ? g0.toNonIndexed() : g0).rotateZ(tilt).translate(dx, -.01, dz), p = g.attributes.position, c = new THREE.Color(); pos.push(...p.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < p.count; i++) { c.set(typeof colour === 'function' ? colour(p.getX(i), p.getY(i) / scale, p.getZ(i)) : colour); col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.InstancedMesh(g, material, Math.max(1, list.length)); mesh.name = 'mushrooms ' + kind; mesh.frustumCulled = false; mesh.receiveShadow = !software; mesh.count = 0; scene.add(mesh); kinds[kind] = {mesh, list}; }
  return {
    places,
    /** The nearest one still standing within `reach` metres. */
    near(x, z, reach) { let best = null, bd = reach; for (const p of places) { if (p.gone) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = p; } } return best; },
    take(p) { p.gone = true; dirty = true; },
    regrow() { for (const p of places) p.gone = false; dirty = true; },
    /** Only those Fuchs could see are drawn; `nudge`: the one he is looking at sways a little. */
    update(time, pos, nudge, reduced) {
      if (!dirty && time - lookAt < .5 && !nudge) return; dirty = false; lookAt = time;
      for (const {mesh, list} of Object.values(kinds)) { let n = 0; for (const p of list) { if (p.gone || Math.hypot(p.x - pos.x, p.z - pos.z) > SEEN) continue; const k = p === nudge && !reduced ? Math.sin(time * 5) * .05 : 0; q.setFromAxisAngle(up, p.turn + k); mesh.setMatrixAt(n++, m.compose(v.set(p.x, p.y, p.z), q, s.set(1 + Math.abs(k), 1 - k * .8, 1 + Math.abs(k)))); } mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; }
    },
  };
}
