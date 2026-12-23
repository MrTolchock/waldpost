/* What Dachs' sett, Biber's lodge and the toadstool house have in common (sett-room.js, lodge-room.js, toadstool-room.js): one round chamber far below the
   ground, with a trodden floor, a lumpy dome whose south side is left out for the camera, a short tunnel that lets in
   a little daylight, and a lantern. The light is worked out once per vertex, as in the cave (cave.js), so a room
   costs a handful of draw calls and no lamps. A room adds its furniture with add/tube/glow and then calls finish(). */
import {THREE} from '../../../scene/materials.js';
import {TAU, rng, fbm, lerp, clamp} from '../noise.js';
import {canvasTex} from '../textures.js';

export const ROOM_Y = -60;
export const RX = 3.1, RZ = 2.35, WALL = 3.3, LAMP = new THREE.Vector3(.55, 1.95, -.95), DOOR = {a: 2.3, w: .62, h: 1.25};   // the tunnel: its direction (0 east, −π/2 north), half-width and height

/** `tunnel: false`: no way in through the wall (into Biber's lodge one dives); the daylight then comes up through the water.
    `x`, `z`: where in the forest it lies; the three earth colours: walls, shade and floor.
    `wallPaint(p)`: walls that are not of earth (the toadstool house); `frame`: the arch of the way in. */
export function createBurrow({x: cx, z: cz, name, seed, wallColour = '#8d6848', shade = '#4a3324', floorColour = '#a98462', frame = '#9a6a42', wallPaint = null, tunnel = true}) {
  const group = new THREE.Group(), R = rng(seed), r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), V = new THREE.Vector3(), N = new THREE.Vector3(), L = new THREE.Vector3();
  group.name = name + ' room'; group.position.set(cx, ROOM_Y, cz); group.visible = false;
  const doorX = Math.cos(DOOR.a) * RX, doorZ = -Math.sin(DOOR.a) * RZ, side = new THREE.Vector3(Math.sin(DOOR.a) * RX, 0, Math.cos(DOOR.a) * RZ).normalize(), dir = new THREE.Vector3(-side.z, 0, side.x).multiplyScalar(-1), DAY = tunnel ? new THREE.Vector3(doorX * .96, .75, doorZ * .96) : new THREE.Vector3(doorX * .62, .12, doorZ * .62);
  const pos = [], nor = [], col = [], idx = [];
  /** Lantern light, a little daylight at the tunnel, and the soft brown of the earth everywhere. */
  function lit(p, n, c, out) { L.copy(LAMP).sub(p); const d = L.length(), k = Math.max(0, L.dot(n) / d * .7 + .3) * 2.5 / (1 + d * d * .34); V.copy(DAY).sub(p); const e = V.length(), day = Math.max(0, V.dot(n) / e * .6 + .4) * .75 / (1 + e * e * 1.7), low = .3 + .12 * n.y;
    return out.setRGB(c.r * (low * .8 + k * 1.12 + day * .85), c.g * (low * .68 + k * .84 + day), c.b * (low * .66 + k * .52 + day * 1.05)); }
  const out = new THREE.Color();
  function add(g, colour) { const c0 = typeof colour === 'function' ? null : C(colour), p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3, P = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); lit(P, N, c0 || colour(P, N), out); pos.push(P.x, P.y, P.z); nor.push(N.x, N.y, N.z); col.push(out.r, out.g, out.b); } if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); }
  const at = (g, x, y, z) => g.translate(x, y, z), tmp = new THREE.Color(), earth = C(wallColour), dark = C(shade), clay = C(floorColour);

  /* floor: trodden earth, a little hollow in the middle, crumbling away towards the camera */
  { const g = new THREE.CircleGeometry(1, 64, 0, TAU), rings = 14, seg = 56, P = [], I = []; g.dispose();
    for (let k = 0; k <= rings; k++) for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, q = k / rings, edge = 1.08 + .05 * fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3), x = Math.cos(a) * RX * q * edge, z = Math.sin(a) * RZ * q * edge, y = (fbm(x * 1.6 + 3, z * 1.6) - .5) * .09 + .1 * q ** 4 - (Math.sin(a) > 0 ? Math.max(0, q - .93) * 6 : 0); P.push(x, y - .02, z); }
    for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setIndex(I); f.computeVertexNormals();
    add(f, p => tmp.copy(clay).lerp(dark, clamp((fbm(p.x * 4 + 9, p.z * 4) - .45) * 1.1, 0, .5)).lerp(dark, clamp((Math.hypot(p.x / RX, p.z / RZ) - .78) * 2, 0, .6))); }
  /* walls: the north half of a lumpy dome that closes over the room, with a hole where the tunnel comes in; it goes
     dark towards the side where it is cut away for the camera */
  const wall = v => 1.06 * Math.sqrt(Math.max(0, 1 - .97 * v ** 2.4));   // how far out the wall stands at height v (0…1)
  { const seg = 150, rings = 46, P = [], I = [], a0 = -Math.PI - .5, a1 = .5, inDoor = [], cut = [];
    for (let k = 0; k <= rings; k++) for (let i = 0; i <= seg; i++) { const a = lerp(a0, a1, i / seg), v = k / rings, lump = 1 + (fbm(a * 3.1 + 7, v * 4) - .5) * .16, x = Math.cos(a) * RX * wall(v) * lump, z = Math.sin(a) * RZ * wall(v) * lump, y = -.1 + v * WALL; P.push(x, y, z); cut.push(clamp((z + .1) / 1.1, 0, 1));
      const u = (x - doorX) * side.x + (z - doorZ) * side.z; inDoor.push(tunnel && z < 0 && x < 0 && (y < DOOR.h * .55 ? Math.abs(u) < DOOR.w : Math.hypot(u / DOOR.w, (y - DOOR.h * .55) / (DOOR.h * .45)) < 1)); }
    const w = seg + 1; for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * w + i, b = a + 1, c = a + w, d = c + 1; if (inDoor[a] && inDoor[b] && inDoor[c] && inDoor[d]) continue; I.push(a, c, b, b, c, d); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setIndex(I); f.computeVertexNormals(); { const n = f.attributes.normal, p = f.attributes.position; let q = 0; for (let i = 0; i < p.count; i++) q -= n.getX(i) * p.getX(i) + n.getZ(i) * p.getZ(i); if (q < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    const from = col.length; add(f, wallPaint || (p => tmp.copy(earth).lerp(dark, clamp((fbm(p.x * 2.3 + p.z * 2 + 4, p.y * 5) - .35) * 1.2, 0, .75)).lerp(dark, clamp(p.y / WALL - .5, 0, .5)))); cut.forEach((k, i) => { for (let j = 0; j < 3; j++) col[from + i * 3 + j] *= (1 - k) ** 1.6; }); }
  /* the tunnel: a short tube climbing outwards into daylight, and a lumpy arch of roots round it */
  const door = (u, y, d) => [doorX + dir.x * d + side.x * u, y, doorZ + dir.z * d + side.z * u];
  if (tunnel) { const n = 30, D = 8, base = pos.length / 3; for (let k = 0; k <= D; k++) { const q = k / D; for (let i = 0; i <= n; i++) { const a = i / n * TAU, u = Math.cos(a) * DOOR.w * 1.22 * (1 - .4 * q), y = Math.max(0, DOOR.h * .5 + Math.sin(a) * DOOR.h * .62) * (1 - .3 * q) + q * q * .42, l = (.16 + q ** 3 * .8) * (.72 + .28 * fbm(a * 2 + 3, q * 5)); pos.push(...door(u, y, -.18 + q * 1.25)); nor.push(0, 1, 0); col.push(.5 * l, .4 * l, .25 * l); } }
    for (let k = 0; k < D; k++) for (let i = 0; i < n; i++) { const a = base + k * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const c = pos.length / 3; pos.push(...door(0, .9, 1.07)); nor.push(0, 1, 0); col.push(1.1, 1.25, .8); for (let i = 0; i < n; i++) idx.push(c, base + D * (n + 1) + i, base + D * (n + 1) + i + 1); }
  const tube = (pts, r0, r1, colour, sides = 7) => { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg = pts.length * 5, g = new THREE.TubeGeometry(curve, seg, 1, sides), p = g.attributes.position; for (let i = 0; i <= seg; i++) { const o = curve.getPointAt(i / seg), rr = lerp(r0, r1, i / seg); for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * rr, o.y + (p.getY(k) - o.y) * rr, o.z + (p.getZ(k) - o.z) * rr); } } g.computeVertexNormals(); add(g, colour); };
  if (tunnel) { const arch = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 1.2 - .1 * Math.PI; arch.push(door(Math.cos(a) * DOOR.w * 1.16, Math.max(0, DOOR.h * .5 + Math.sin(a) * DOOR.h * .62) + Math.sin(i * 2.1) * .03, -.14)); } tube(arch, .11, .085, frame, 8); }
  const glow = (g, c) => { const base = pos.length / 3, p = g.attributes.position; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(0, 1, 0); col.push(...c); } for (const k of g.index ? g.index.array : Array.from({length: p.count}, (_, i) => i)) idx.push(base + k); g.dispose(); };
  /** The lantern's own shapes; what it hangs on is the room's business. */
  function lantern() {
    glow(at(new THREE.SphereGeometry(.085, 14, 10).scale(1, 1.2, 1), LAMP.x, LAMP.y, LAMP.z), [2.6, 1.8, .7]); for (const y of [-.13, .13]) glow(at(new THREE.CylinderGeometry(.1, .12, .035, 14), LAMP.x, LAMP.y + y, LAMP.z), [.3, .2, .12]); for (let k = 0; k < 4; k++) glow(at(new THREE.CylinderGeometry(.008, .008, .26, 5), LAMP.x + Math.cos(k * TAU / 4 + .4) * .1, LAMP.y, LAMP.z + Math.sin(k * TAU / 4 + .4) * .1), [.3, .2, .12]);
  }
  /** Everything added so far becomes one mesh; then the glow of the lantern and the daylight, and dust in the light. */
  function finish() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide})); mesh.name = name + ' chamber'; mesh.frustumCulled = false; group.add(mesh);
    const halo = canvasTex(64, 64, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,226,150,.95)'); q.addColorStop(.3, 'rgba(255,190,96,.4)'); q.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    const sprite = (x, y, z, s, colour) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({map: halo, color: colour, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false})); p.position.set(x, y, z); p.scale.setScalar(s); p.renderOrder = 6; group.add(p); return p; };
    const lamp = sprite(LAMP.x, LAMP.y, LAMP.z + .1, 2.1, '#ffd08a'), daylight = tunnel ? sprite(...door(0, .95, .9), 2.3, '#cfe6c0') : sprite(DAY.x, .3, DAY.z, 2.4, '#8fd6dc'); daylight.material.opacity = .32;
    // dust in the lamplight
    const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 40 * 3}, (_, i) => i % 3 === 1 ? r(.4, 2.2) : r(-2, 2) * (i % 3 ? .7 : 1)), 3)), new THREE.PointsMaterial({map: halo, size: .045, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .7, fog: false})); group.add(dust);
    return {mesh, flicker(time, reduced) { const f = reduced ? 1 : .94 + .06 * Math.sin(time * 7.3) * Math.sin(time * 3.1); lamp.material.opacity = .85 * f; if (!reduced) { dust.position.y = Math.sin(time * .4) * .08; dust.rotation.y = time * .02; } }};
  }
  /** Is (x, z) free floor? `solids`: the furniture as [x, z, radius] in the room's own measure. */
  const floorPlan = solids => (x, z, pad = .42) => { const u = x - cx, w = z - cz; return Math.hypot(u / (RX - pad), w / (RZ - pad)) < 1 && !solids.some(([a, b, q]) => Math.hypot(u - a, w - b) < q + .2); };
  return {group, r, R, C, tmp, add, at, tube, glow, lit, wall, door, lantern, finish, floorPlan,
    mouth: {x: cx + doorX * .8, z: cz + doorZ * .8}, hall: {x: cx + .1, z: cz + .75}, doorAt: new THREE.Vector3(cx + doorX, ROOM_Y + .6, cz + doorZ)};
}
