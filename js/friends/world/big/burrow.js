/* What Dachs' sett and Biber's lodge have in common (sett-room.js, lodge-room.js): one round chamber far below the
   ground, with a trodden floor, a lumpy dome whose south side is left out for the camera, a short tunnel that lets in
   a little daylight, and an iron lantern (lantern.js). Earth, wood, bark and hay come from craft.js. The light is worked
   out once per corner (`bake`): the lantern, which flickers, the daylight, the shadows of the furniture and the dark of
   the corners; so a room costs a handful of draw calls and no lamps. A room adds its furniture to the builder `W`, tells
   with block() what throws a shadow, and then calls finish(). */
import {THREE} from '../../../scene/materials.js';
import {TAU, rng, fbm, lerp, clamp, sstep} from '../noise.js';
import {canvasTex} from '../textures.js';
import {craft, roomMaterial, bake, EARTH, BARK, WOOD} from './craft.js';
import {ironLantern} from './lantern.js';

export const ROOM_Y = -60;
export const RX = 3.1, RZ = 2.35, WALL = 3.3, LAMP = new THREE.Vector3(.55, 1.95, -.95), DOOR = {a: 2.3, w: .62, h: 1.25};   // the tunnel: its direction (0 east, −π/2 north), half-width and height

/** `T`: the pictures (T.craft must be drawn). `tunnel: false`: no way in through the wall (into Biber's lodge one dives);
    the daylight then comes up through the water. `x`, `z`: where in the forest it lies; the earth colours: walls and floor. */
export function createBurrow({x: cx, z: cz, name, seed, T, wallColour = '#8a6a4c', floorColour = '#9a7a5a', tunnel = true}) {
  const group = new THREE.Group(), R = rng(seed), r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), W = craft(), tmp = new THREE.Color(), clock = {value: 0};
  group.name = name + ' room'; group.position.set(cx, ROOM_Y, cz); group.visible = false;
  const doorX = Math.cos(DOOR.a) * RX, doorZ = -Math.sin(DOOR.a) * RZ, side = new THREE.Vector3(Math.sin(DOOR.a) * RX, 0, Math.cos(DOOR.a) * RZ).normalize(), dir = new THREE.Vector3(-side.z, 0, side.x).multiplyScalar(-1), DAY = tunnel ? new THREE.Vector3(doorX * .96, .75, doorZ * .96) : new THREE.Vector3(doorX * .62, .12, doorZ * .62);
  const blocks = [], L = new THREE.Vector3(), V = new THREE.Vector3(), O = new THREE.Vector3(), at = (g, x, y, z) => g.translate(x, y, z), earth = C(wallColour), clay = C(floorColour);
  /** Something round at (x, y, z) that stands in the light and darkens what is close to it. */
  const block = (x, y, z, q) => { blocks.push([x, y, z, q]); };
  /** How much of a light gets past the furniture: `d` metres along L (unit) from p. */
  const passes = (p, d) => { let k = 1; for (const [x, y, z, q] of blocks) { O.set(x - p.x, y - p.y, z - p.z); const in2 = O.lengthSq(); if (in2 < q * q * 1.15) continue; const t = O.dot(L); if (t <= 0 || t >= d) continue; const off = Math.sqrt(Math.max(0, in2 - t * t)); k *= lerp(1, sstep(q * .55, q * 1.35, off), .8); } return k; };
  function light(p, n, o) {
    let open = 1; for (const [x, y, z, q] of blocks) { O.set(x - p.x, y - p.y, z - p.z); const d = O.length(); if (d < q * 1.02 || d > q * 3.4) continue; open *= 1 - .85 * q * q / (d * d) * Math.max(0, O.dot(n) / d); }
    const h = Math.hypot(p.x / RX, p.z / RZ); open *= lerp(1, .42 + .58 * sstep(1.06, .8, h), p.y < .25 ? 1 : 0) * lerp(1, .6, sstep(.5, .0, p.y) * sstep(.75, .95, h));
    L.copy(LAMP).sub(p); let d = L.length(); L.divideScalar(d); const k = Math.max(0, L.dot(n) * .78 + .22) * 3.1 / (1 + d * d * .36) * passes(p, d) * (L.y < -.75 ? .45 : 1); o.gl[0] = k * 1.5; o.gl[1] = k * 1.14; o.gl[2] = k * .74;
    V.copy(DAY).sub(p); const e = V.length(); V.divideScalar(e); const day = Math.max(0, V.dot(n) * .7 + .3) * 1.1 / (1 + e * e * 1.5), low = (.34 + .12 * n.y) * open; o.day[0] = low * .86 + day * .8; o.day[1] = low * .76 + day * .96; o.day[2] = low * .68 + day;
    o.gl[0] *= .55 + .45 * open; o.gl[1] *= .52 + .48 * open; o.gl[2] *= .5 + .5 * open; const s = k * .8, w = day * .9; o.ld[0] = L.x * s + V.x * w; o.ld[1] = L.y * s + V.y * w + .04; o.ld[2] = L.z * s + V.z * w;
    o.ld[3] = p.y > .3 && h > .6 ? (1 - clamp((p.z + .1) / 1.1, 0, 1)) ** 1.6 : 1;   // dark towards the side that is cut away for the camera
  }

  /* floor: trodden earth, a little hollow in the middle, crumbling away towards the camera */
  { const rings = 26, seg = 96, P = [], I = [];
    for (let k = 0; k <= rings; k++) for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, q = k / rings, edge = 1.08 + .05 * fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3), x = Math.cos(a) * RX * q * edge, z = Math.sin(a) * RZ * q * edge, y = (fbm(x * 1.6 + 3, z * 1.6) - .5) * .09 + .1 * q ** 4 - (Math.sin(a) > 0 ? Math.max(0, q - .93) * 6 : 0); P.push(x, y - .02, z); }
    for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setIndex(I); f.computeVertexNormals();
    W.skin(f, EARTH, (x, y, z) => tmp.copy(clay).multiplyScalar(.72 + .5 * fbm(x * 1.7 + 9, z * 1.7)), {}); }
  /* walls: the north half of a lumpy dome that closes over the room, with a hole where the tunnel comes in; it goes
     dark towards the side where it is cut away for the camera */
  const wall = v => 1.06 * Math.sqrt(Math.max(0, 1 - .97 * v ** 2.4));   // how far out the wall stands at height v (0…1)
  { const seg = 170, rings = 50, P = [], I = [], a0 = -Math.PI - .5, a1 = .5, inDoor = [];
    for (let k = 0; k <= rings; k++) for (let i = 0; i <= seg; i++) { const a = lerp(a0, a1, i / seg), v = k / rings, lump = 1 + (fbm(a * 3.1 + 7, v * 4) - .5) * .16 + (fbm(a * 9 + 2, v * 11) - .5) * .05, x = Math.cos(a) * RX * wall(v) * lump, z = Math.sin(a) * RZ * wall(v) * lump, y = -.1 + v * WALL; P.push(x, y, z);
      const u = (x - doorX) * side.x + (z - doorZ) * side.z; inDoor.push(tunnel && z < 0 && x < 0 && (y < DOOR.h * .55 ? Math.abs(u) < DOOR.w : Math.hypot(u / DOOR.w, (y - DOOR.h * .55) / (DOOR.h * .45)) < 1)); }
    const w = seg + 1; for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * w + i, b = a + 1, c = a + w, d = c + 1; if (inDoor[a] && inDoor[b] && inDoor[c] && inDoor[d]) continue; I.push(a, c, b, b, c, d); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setIndex(I); f.computeVertexNormals(); { const n = f.attributes.normal, p = f.attributes.position; let q = 0; for (let i = 0; i < p.count; i++) q -= n.getX(i) * p.getX(i) + n.getZ(i) * p.getZ(i); if (q < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    W.skin(f, EARTH, (x, y, z) => tmp.copy(earth).multiplyScalar(.62 + .7 * fbm(x * 1.3 + z + 4, y * 2.2)), {ao: (x, y, z) => .62 + .5 * fbm(Math.atan2(z, x) * 6 + 2, y * 3) - .3 * sstep(1.9, 3.1, y)}); }
  /* the tunnel: a short tube climbing outwards into daylight; its far end is the light itself */
  const door = (u, y, d) => [doorX + dir.x * d + side.x * u, y, doorZ + dir.z * d + side.z * u], bright = {pos: [], col: [], idx: []};
  if (tunnel) { const n = 30, D = 8, P = [], I = []; for (let k = 0; k <= D; k++) { const q = k / D; for (let i = 0; i <= n; i++) { const a = i / n * TAU, l = 1 + (fbm(a * 2 + 3, q * 5) - .5) * .12, u = Math.cos(a) * DOOR.w * 1.22 * (1 - .4 * q) * l, y = Math.max(0, DOOR.h * .5 + Math.sin(a) * DOOR.h * .62 * l) * (1 - .3 * q) + q * q * .42; P.push(...door(u, y, -.18 + q * 1.25)); } }
    for (let k = 0; k < D; k++) for (let i = 0; i < n; i++) { const a = k * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setIndex(I); f.computeVertexNormals(); W.skin(f, EARTH, earth.clone().multiplyScalar(.9), {ao: .8});
    // the daylight at its end: bright in the middle, the green of the wood round it
    bright.pos.push(...door(0, .92, 1.07)); bright.col.push(1.15, 1.25, 1.0); for (let i = 0; i <= n; i++) { const o = (D * (n + 1) + i) * 3; bright.pos.push(P[o], P[o + 1], P[o + 2]); bright.col.push(.3, .42, .2); if (i) bright.idx.push(0, i, i + 1); } }
  /** A block of trunk standing on the floor, with its rings on top: a table, a stool. */
  const stump = (x, z, q, h, colour, y0 = 0) => { W.limb([[x, y0 - .04, z], [x, y0 + h * .5, z], [x, y0 + h, z]], q * 1.05, q, BARK, colour, {sides: 20, rough: .035}); const g = new THREE.RingGeometry(.002, q * 1.01, 24, 16).rotateX(-Math.PI / 2).translate(x, y0 + h, z), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .012 * (1 - Math.hypot(p.getX(i) - x, p.getZ(i) - z) / q)); W.skin(g, WOOD, (a, b, c) => { const d = Math.hypot(a - x, c - z) / q; return tmp.set(d > .93 ? '#6d5137' : '#b99468').multiplyScalar(d > .93 ? 1 : .86 + .16 * Math.sin(d * 34 + fbm(a * 9, c * 9) * 3)); }, {uvScale: [q * 2, q * 2]}); block(x, y0 + h * .55, z, q * .92); };
  /** Everything added so far becomes one mesh; then the lantern, its glow, the daylight, and dust in the light. */
  function finish() {
    const mat = roomMaterial(T), mesh = new THREE.Mesh(bake(W.geometry(), light), mat); mesh.name = name + ' chamber'; mesh.frustumCulled = false; group.add(mesh);
    if (bright.idx.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bright.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(bright.col, 3)); g.setIndex(bright.idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide, fog: false})); m.name = 'daylight'; group.add(m); }
    const lamp = ironLantern(clock); lamp.position.copy(LAMP); group.add(lamp);
    const halo = canvasTex(64, 64, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,226,150,.8)'); q.addColorStop(.25, 'rgba(255,190,96,.26)'); q.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    const sprite = (x, y, z, s, colour) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({map: halo, color: colour, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false})); p.position.set(x, y, z); p.scale.setScalar(s); p.renderOrder = 6; group.add(p); return p; };
    const glow = sprite(LAMP.x, LAMP.y, LAMP.z + .1, 1.5, '#ffca8a'), daylight = tunnel ? sprite(...door(0, .95, .9), 2.1, '#cfe0c4') : sprite(DAY.x, .3, DAY.z, 2, '#a9c0b8'); daylight.material.opacity = tunnel ? .24 : .1;
    // dust in the lamplight
    const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 40 * 3}, (_, i) => i % 3 === 1 ? r(.4, 2.2) : r(-2, 2) * (i % 3 ? .7 : 1)), 3)), new THREE.PointsMaterial({map: halo, size: .03, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5, fog: false})); group.add(dust);
    return {mesh, material: mat, light, flicker(time, reduced) { const f = reduced ? 1 : .955 + .045 * Math.sin(time * 7.3) * Math.sin(time * 3.1); mat.uniforms.uFlame.value = f; glow.material.opacity = .7 * f; if (!reduced) { clock.value = time; dust.position.y = Math.sin(time * .4) * .08; dust.rotation.y = time * .02; } }};
  }
  /** Is (x, z) free floor? `solids`: the furniture as [x, z, radius] in the room's own measure. */
  const floorPlan = solids => (x, z, pad = .42) => { const u = x - cx, w = z - cz; return Math.hypot(u / (RX - pad), w / (RZ - pad)) < 1 && !solids.some(([a, b, q]) => Math.hypot(u - a, w - b) < q + .2); };
  return {group, r, R, C, W, tmp, at, block, stump, wall, door, finish, floorPlan,
    mouth: {x: cx + doorX * .8, z: cz + doorZ * .8}, hall: {x: cx + .1, z: cz + .75}, doorAt: new THREE.Vector3(cx + doorX, ROOM_Y + .6, cz + doorZ)};
}
