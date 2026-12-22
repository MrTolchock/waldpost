/* Inside Dachs' sett: a round, warm chamber under the old oak, for the child who wants to know what is down the hole.
   It lies far below the ground at the sett's own place (forest3d.js takes Fuchs there and back), so nothing of the
   forest has to be unloaded. A trodden floor, walls of earth with roots, a lantern, two badger cubs asleep in the hay,
   a shelf with Dachs' stores, a table, a few pale mushrooms, and the tunnel with a little daylight, which leads out.
   There is nothing to win or to do here. The light is worked out once per vertex, as in the cave (cave.js), so the
   room costs a handful of draw calls and no lamps. The camera looks in from the south, where the wall is left out. */
import {THREE} from '../../../scene/materials.js';
import {characters} from '../../characters3d.js';
import {TAU, rng, fbm, lerp, clamp} from '../noise.js';
import {canvasTex} from '../textures.js';

export const ROOM_Y = -60;
const RX = 3.1, RZ = 2.35, WALL = 3.3, LAMP = new THREE.Vector3(.55, 1.95, -.95), DOOR = {a: 2.3, w: .62, h: 1.25};   // the tunnel: its direction (0 east, −π/2 north), half-width and height

export function createSettRoom({x: cx, z: cz}) {
  const group = new THREE.Group(), R = rng(88), r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), V = new THREE.Vector3(), N = new THREE.Vector3(), L = new THREE.Vector3();
  group.name = 'sett room'; group.position.set(cx, ROOM_Y, cz); group.visible = false;
  const doorX = Math.cos(DOOR.a) * RX, doorZ = -Math.sin(DOOR.a) * RZ, side = new THREE.Vector3(Math.sin(DOOR.a) * RX, 0, Math.cos(DOOR.a) * RZ).normalize(), dir = new THREE.Vector3(-side.z, 0, side.x).multiplyScalar(-1), DAY = new THREE.Vector3(doorX * .96, .75, doorZ * .96);
  const pos = [], nor = [], col = [], idx = [];
  /** Lantern light, a little daylight at the tunnel, and the soft brown of the earth everywhere. */
  function lit(p, n, c, out) { L.copy(LAMP).sub(p); const d = L.length(), k = Math.max(0, L.dot(n) / d * .7 + .3) * 2.5 / (1 + d * d * .34); V.copy(DAY).sub(p); const e = V.length(), day = Math.max(0, V.dot(n) / e * .6 + .4) * .75 / (1 + e * e * 1.7), low = .3 + .12 * n.y;
    return out.setRGB(c.r * (low * .8 + k * 1.12 + day * .85), c.g * (low * .68 + k * .84 + day), c.b * (low * .66 + k * .52 + day * 1.05)); }
  const out = new THREE.Color();
  function add(g, colour) { const c0 = typeof colour === 'function' ? null : C(colour), p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3, P = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); lit(P, N, c0 || colour(P, N), out); pos.push(P.x, P.y, P.z); nor.push(N.x, N.y, N.z); col.push(out.r, out.g, out.b); } if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); }
  const at = (g, x, y, z) => g.translate(x, y, z), tmp = new THREE.Color(), earth = C('#8d6848'), dark = C('#4a3324'), clay = C('#a98462');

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
      const u = (x - doorX) * side.x + (z - doorZ) * side.z; inDoor.push(z < 0 && x < 0 && (y < DOOR.h * .55 ? Math.abs(u) < DOOR.w : Math.hypot(u / DOOR.w, (y - DOOR.h * .55) / (DOOR.h * .45)) < 1)); }
    const w = seg + 1; for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) { const a = k * w + i, b = a + 1, c = a + w, d = c + 1; if (inDoor[a] && inDoor[b] && inDoor[c] && inDoor[d]) continue; I.push(a, c, b, b, c, d); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setIndex(I); f.computeVertexNormals(); { const n = f.attributes.normal, p = f.attributes.position; let q = 0; for (let i = 0; i < p.count; i++) q -= n.getX(i) * p.getX(i) + n.getZ(i) * p.getZ(i); if (q < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    const from = col.length; add(f, p => tmp.copy(earth).lerp(dark, clamp((fbm(p.x * 2.3 + p.z * 2 + 4, p.y * 5) - .35) * 1.2, 0, .75)).lerp(dark, clamp(p.y / WALL - .5, 0, .5))); cut.forEach((k, i) => { for (let j = 0; j < 3; j++) col[from + i * 3 + j] *= (1 - k) ** 1.6; }); }
  /* the tunnel: a short tube climbing outwards into daylight, and a lumpy arch of roots round it */
  const door = (u, y, d) => [doorX + dir.x * d + side.x * u, y, doorZ + dir.z * d + side.z * u];
  { const n = 30, D = 8, base = pos.length / 3; for (let k = 0; k <= D; k++) { const q = k / D; for (let i = 0; i <= n; i++) { const a = i / n * TAU, u = Math.cos(a) * DOOR.w * 1.22 * (1 - .4 * q), y = Math.max(0, DOOR.h * .5 + Math.sin(a) * DOOR.h * .62) * (1 - .3 * q) + q * q * .42, l = (.16 + q ** 3 * .8) * (.72 + .28 * fbm(a * 2 + 3, q * 5)); pos.push(...door(u, y, -.18 + q * 1.25)); nor.push(0, 1, 0); col.push(.5 * l, .4 * l, .25 * l); } }
    for (let k = 0; k < D; k++) for (let i = 0; i < n; i++) { const a = base + k * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const c = pos.length / 3; pos.push(...door(0, .9, 1.07)); nor.push(0, 1, 0); col.push(1.1, 1.25, .8); for (let i = 0; i < n; i++) idx.push(c, base + D * (n + 1) + i, base + D * (n + 1) + i + 1); }
  const tube = (pts, r0, r1, colour, sides = 7) => { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg = pts.length * 5, g = new THREE.TubeGeometry(curve, seg, 1, sides), p = g.attributes.position; for (let i = 0; i <= seg; i++) { const o = curve.getPointAt(i / seg), rr = lerp(r0, r1, i / seg); for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * rr, o.y + (p.getY(k) - o.y) * rr, o.z + (p.getZ(k) - o.z) * rr); } } g.computeVertexNormals(); add(g, colour); };
  { const arch = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 1.2 - .1 * Math.PI; arch.push(door(Math.cos(a) * DOOR.w * 1.16, Math.max(0, DOOR.h * .5 + Math.sin(a) * DOOR.h * .62) + Math.sin(i * 2.1) * .03, -.14)); } tube(arch, .11, .085, '#9a6a42', 8); }
  /* roots along the wall and hanging from above */
  for (const [a, y0, y1, t] of [[-.35, 2.9, .6, .07], [-1.05, 2.95, 1.2, .06], [-1.95, 2.9, 1.5, .065], [-2.75, 2.8, .8, .05], [-.7, 2.95, 1.7, .04]]) { const w = (b, y) => { const v = y / WALL, k = wall(v) * .93; return [Math.cos(b) * RX * k, y, Math.sin(b) * RZ * k]; }, pts = []; for (let i = 0; i <= 5; i++) pts.push(w(a + Math.sin(i * 1.7 + a) * .09, lerp(y0, y1, i / 5))); tube(pts, t, .012, '#8a5d3a'); for (let j = 0; j < 2; j++) { const o = pts[2 + j]; tube([o, [o[0] * .97 + r(-.12, .12), o[1] - .25, o[2] * .95], [o[0] * .96 + r(-.2, .2), o[1] - .5, o[2] * .94]], .022, .005, '#9a6c46', 5); } }

  /* the bed: a nest of hay under the wall on the right, and a blanket */
  const BED = [1.62, -.85], straw = ['#e6c878', '#d6b05e', '#c99c4c', '#efd792'];
  { const g = new THREE.SphereGeometry(1, 40, 18, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.hypot(x, z), rim = .3 * Math.sin(Math.min(1, q * 1.05) * Math.PI) + .1; p.setXYZ(i, x * 1.12 * (1 + .06 * Math.sin(i * 7.3)), rim * (.85 + .3 * fbm(x * 4 + 2, z * 4)) * (q > .97 ? .1 : 1), z * .82 * (1 + .06 * Math.cos(i * 5.1))); } g.computeVertexNormals(); at(g, BED[0], 0, BED[1]); add(g, p => tmp.set('#d9b566').lerp(C('#a97f3c'), fbm(p.x * 9, p.z * 14))); }
  for (let k = 0; k < 170; k++) { const a = r(0, TAU), q = Math.sqrt(R()) * 1.12, x = BED[0] + Math.cos(a) * q * 1.08, z = BED[1] + Math.sin(a) * q * .82, y = .3 * Math.sin(Math.min(1, q) * Math.PI) + .1; add(at(new THREE.CylinderGeometry(.007, .009, r(.2, .42), 4).rotateZ(Math.PI / 2 + r(-.5, .5)).rotateY(r(0, 3)), x, q > 1 ? .03 : y, z), straw[k % 4]); }
  /* the lantern on a root, the shelf with stores, the table, a rug, mushrooms */
  tube([[.62, 2.95, -1.25], [.6, 2.6, -1.02], [LAMP.x, 2.2, LAMP.z]], .03, .012, '#8a5d3a');
  const glow = (g, c) => { const base = pos.length / 3, p = g.attributes.position; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(0, 1, 0); col.push(...c); } for (const k of g.index ? g.index.array : Array.from({length: p.count}, (_, i) => i)) idx.push(base + k); g.dispose(); };
  glow(at(new THREE.SphereGeometry(.085, 14, 10).scale(1, 1.2, 1), LAMP.x, LAMP.y, LAMP.z), [2.6, 1.8, .7]); for (const y of [-.13, .13]) glow(at(new THREE.CylinderGeometry(.1, .12, .035, 14), LAMP.x, LAMP.y + y, LAMP.z), [.3, .2, .12]); for (let k = 0; k < 4; k++) glow(at(new THREE.CylinderGeometry(.008, .008, .26, 5), LAMP.x + Math.cos(k * TAU / 4 + .4) * .1, LAMP.y, LAMP.z + Math.sin(k * TAU / 4 + .4) * .1), [.3, .2, .12]);
  { const y = 1.12, z = -1.92, x0 = -.62; add(at(new THREE.BoxGeometry(1.3, .055, .3), x0, y, z), '#b07a48'); for (const s of [-.5, .5]) add(at(new THREE.BoxGeometry(.06, .2, .24), x0 + s, y - .12, z - .02), '#8a5a34');
    for (const [dx, c, h] of [[-.48, '#d98a1e', .2], [-.25, '#a8283a', .17], [-.02, '#5360b4', .19]]) { add(at(new THREE.CylinderGeometry(.078, .072, h, 16), x0 + dx, y + .03 + h / 2, z), c); add(at(new THREE.CylinderGeometry(.084, .084, .035, 16), x0 + dx, y + .045 + h, z), '#f0e2c2'); }
    for (let k = 0; k < 6; k++) add(at(new THREE.SphereGeometry(.052, 12, 9), x0 + .28 + (k % 3) * .1 - (k > 2 ? -.05 : 0), y + .08 + (k > 2 ? .08 : 0), z + .02), k % 2 ? '#c8412c' : '#d9a035'); }
  add(at(new THREE.CylinderGeometry(.42, .46, .36, 26), -.62, .17, -.62), p => p.y > .34 ? tmp.set(Math.floor(Math.hypot(p.x + .62, p.z + .62) * 16) % 2 ? '#d9ac74' : '#c4935a') : tmp.set('#7f5433')); add(at(new THREE.CylinderGeometry(.075, .06, .12, 16), -.5, .41, -.56), '#6f8f56'); add(at(new THREE.SphereGeometry(.1, 14, 10).scale(1.35, .7, 1), -.78, .41, -.66), '#c98f4e');
  for (const [x, z] of [[-1.05, -.3], [-.2, -.22]]) add(at(new THREE.CylinderGeometry(.16, .18, .2, 16), x, .09, z), '#a87646');
  { const g = new THREE.RingGeometry(.001, .8, 48, 20).rotateX(-Math.PI / 2).scale(1, 1, .66); add(at(g, .05, .035, .72), p => tmp.set(['#8a9a5a', '#c9b283', '#94683f', '#c9b283'][Math.min(3, Math.floor(Math.hypot(p.x - .05, (p.z - .72) / .66) * 4.95))])); }
  { const m = (x, z, h) => { const g1 = at(new THREE.CylinderGeometry(h * .13, h * .18, h, 10), x, h / 2, z), g2 = at(new THREE.SphereGeometry(h * .42, 14, 8, 0, TAU, 0, Math.PI / 2).scale(1, .75, 1), x, h * .9, z); glow(g1, [.55, .72, .62]); glow(g2, [.5, 1.05, .85]); }; for (const [x, z, h] of [[2.55, .35, .26], [2.38, .55, .17], [2.68, .62, .14], [-2.3, .3, .2], [-2.15, .5, .13]]) m(x, z, h); }

  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide})); mesh.name = 'sett chamber'; mesh.frustumCulled = false; group.add(mesh);
  const halo = canvasTex(64, 64, c => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,226,150,.95)'); q.addColorStop(.3, 'rgba(255,190,96,.4)'); q.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
  const sprite = (x, y, z, s, colour) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({map: halo, color: colour, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false})); p.position.set(x, y, z); p.scale.setScalar(s); p.renderOrder = 6; group.add(p); return p; };
  const lamp = sprite(LAMP.x, LAMP.y, LAMP.z + .1, 2.1, '#ffd08a'), daylight = sprite(...door(0, .95, .9), 2.3, '#cfe6c0'); daylight.material.opacity = .32;
  // dust in the lamplight
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 40 * 3}, (_, i) => i % 3 === 1 ? r(.4, 2.2) : r(-2, 2) * (i % 3 ? .7 : 1)), 3)), new THREE.PointsMaterial({map: halo, size: .045, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .7, fog: false})); group.add(dust);

  /* the cubs: one curled up on its side, one asleep sitting, who wakes for a moment when Fuchs comes close */
  const cubs = [[BED[0] - .3, .13, BED[1] + .06, -.35, .1], [BED[0] + .34, .15, BED[1] - .1, -.5, -.22]].map(([x, y, z, yaw, roll]) => { const rig = characters.badger(.82); rig.group.position.set(x, y, z); rig.group.rotation.set(0, yaw, roll); group.add(rig.group); return {rig, awake: 0, met: false}; });
  { const g = new THREE.SphereGeometry(1, 72, 26, 0, TAU, 0, Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3), q = new THREE.Color(), n = g.attributes.normal, P = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); p.setXYZ(i, x * .82 * (1 + .04 * Math.sin(z * 9)), y * .27 + .02 * Math.sin(x * 11) * Math.cos(z * 9), z * .42); } g.computeVertexNormals(); at(g, BED[0] - .02, .19, BED[1] + .42); for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); const sq = (Math.floor(P.x * 5.5 + 40) + Math.floor(P.z * 6.5 + 40)) % 3; lit(P, N, tmp.set(['#6d86a0', '#d9c8a4', '#a8553e'][sq]), q); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, mesh.material); m.name = 'blanket'; group.add(m); group.userData.blanket = m; }

  const solids = [[-.62, -.62, .72], [BED[0], BED[1], 1.12], [-1.05, -.3, .3]];
  const inside = (x, z, pad = .42) => { const u = x - cx, w = z - cz; return Math.hypot(u / (RX - pad), w / (RZ - pad)) < 1 && !solids.some(([a, b, q]) => Math.hypot(u - a, w - b) < q + .2); };
  const mouth = {x: cx + doorX * .8, z: cz + doorZ * .8}, hall = {x: cx + .1, z: cz + .75};
  return {
    group, y: ROOM_Y, mouth, hall, inside, solids, cubs, lampAt: LAMP, doorAt: new THREE.Vector3(cx + doorX, ROOM_Y + .6, cz + doorZ), bedAt: new THREE.Vector3(cx + BED[0], ROOM_Y + .4, cz + BED[1]),
    floor: () => ROOM_Y + .01,
    update(dt, time, fox, reduced) {
      const f = reduced ? 1 : .94 + .06 * Math.sin(time * 7.3) * Math.sin(time * 3.1); lamp.material.opacity = .85 * f; if (!reduced) { dust.position.y = Math.sin(time * .4) * .08; dust.rotation.y = time * .02; const b = group.userData.blanket; b.scale.y = 1 + .02 * Math.sin(time * 1.4); }
      cubs.forEach((c, i) => { const p = c.rig.group.position, d = Math.hypot(cx + p.x - fox.x, cz + p.z - fox.z); if (i === 0 && d < 1.9 && !c.met) { c.met = true; c.awake = 4.2; } if (d > 2.6) c.met = false; c.awake = Math.max(0, c.awake - dt);
        const yaw = Math.atan2(fox.x - cx - p.x, fox.z - cz - p.z) - c.rig.group.rotation.y; c.rig.update(dt, c.awake > 0 ? {action: c.awake > 3.8 ? 'look' : c.awake > .6 ? 'hello' : 'sleep', lookAt: {yaw, pitch: -.2}, reduced} : {action: 'sleep', reduced}); });
    },
  };
}
