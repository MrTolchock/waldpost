/* The Blaumeise's young: her own model, smaller, rounder and downier, in the yellow and dull blue-green they wear in their first
   weeks, with a stump of a tail and a beak that opens as wide as the head. Measures in metres of a bird .6 high; a chick is HIGH. */
import {THREE} from '../../scene/materials.js';
import {characters} from '../characters3d.js';
import {clamp, lerp, ease} from './director.js';

export const HIGH = .30;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h), sm = (a, b, x) => ease.io(clamp((x - a) / (b - a))), TAU = Math.PI * 2;

/* ---------- its dress: the same mesh in other colours ---------- */
const YELLOW = C('#f4d95a'), CAP = C('#7fa3a0'), BELLY = C('#f7e58a'), WING = C('#6b93a8'), BACK = C('#a3ae5e'), LINE = C('#56604a'), lum = c => .3 * c.r + .59 * c.g + .11 * c.b;
/** Changes place and colour of one point; returns how many times as long the down is there (below 0: how long it is at least). */
function young(p, c, wing) {
  const L = lum(c), blue = c.b > c.r * 1.25 && c.b > .05, dark = Math.max(c.r, c.g, c.b) < .1, pale = Math.min(c.r, c.g, c.b) > .28, near = Math.hypot(p.x * .9, p.y - .425), beak = p.z > .19 && near < .06, pit = p.z > .12 ? sm(1, .55, Math.hypot(p.x / .098, (p.y - .392) / .056)) : 0, back = sm(-.02, -.12, p.z);
  if (beak) { p.set(p.x, p.y, Math.min(p.z, .205)); if (p.y < .425) p.z -= .075 * pit; c.copy(YELLOW); return pit > .02 ? 0 : -.05; }   // the big bird's beak is gone, and behind the new one the face makes room
  if (pit > .02) { p.z -= .075 * pit; c.copy(YELLOW).multiplyScalar(1 - .5 * pit); return 0; }
  if (p.z < -.17 && !wing) p.z = -.17 + (p.z + .17) * .42;                                          // a stump of a tail
  if (wing) { if (blue) c.lerp(C(0).copy(WING).multiplyScalar(clamp(L / .16, .55, 1.35)), .72); else if (pale) c.lerp(BELLY, .45); return .8; }
  if (p.y > .30) { if (blue) c.lerp(CAP, .78); else if (dark) c.lerp(LINE, .55); else if (pale) c.lerp(YELLOW, .80 * sm(.30, .36, p.y)); return p.z > .1 && Math.abs(p.x) < .06 && p.y > .44 ? -.09 : 1.7; }
  if (blue || c.g > c.r * 1.05) c.lerp(BACK, .6); else if (dark && p.y > .08) c.lerp(YELLOW, .7); else if (p.y > .06) c.lerp(BELLY, .55 * (1 - back));
  const fat = 1 + .10 * Math.sin(Math.PI * clamp((p.y - .05) / .26)); if (p.y > .05) { p.x *= fat; p.z = p.z > 0 ? p.z * fat : p.z; } return p.y > .06 ? 1.9 : 0;
}
const dyed = new Map();
/** The two attributes of a mesh that change; worked out once for all the young. `o` belongs to a bird at the origin, `k`: metres of the big bird for one of this. */
function dye(o, k) {
  const g = o.geometry, P = g.attributes.position, K = g.attributes.color; if (!K) return; let made = dyed.get(P);
  if (!made) {
    const S = g.attributes.skinIndex, names = o.skeleton.bones.map(b => b.name), v = V(), raw = V(), c = C(0), n = K.itemSize, pos = new Float32Array(P.count * 3), col = new Float32Array(P.count * n), wing = i => names[S.getX(i)].startsWith('wing'), at = i => { raw.fromBufferAttribute(P, i); v.copy(raw); o.applyBoneTransform(i, v); return v.applyMatrix4(o.matrixWorld).multiplyScalar(k); };
    // the stored places are whole numbers: how many of them make one metre, on each axis
    let lo = -1, hi = -1; for (let i = 0; i < P.count; i++) if (!wing(i)) { if (lo < 0) lo = hi = i; if (P.getZ(i) < P.getZ(lo)) lo = i; if (P.getZ(i) > P.getZ(hi)) hi = i; } const per = (P.getZ(hi) - P.getZ(lo)) / (at(hi).z - at(lo).z || 1), was = V();
    for (let i = 0; i < P.count; i++) { at(i); was.copy(v); c.setRGB(K.getX(i), K.getY(i), K.getZ(i), THREE.LinearSRGBColorSpace); const down = young(v, c, wing(i)); pos[i * 3] = raw.x + (v.x - was.x) * per; pos[i * 3 + 1] = raw.y + (v.y - was.y) * per; pos[i * 3 + 2] = raw.z + (v.z - was.z) * per; col[i * n] = c.r; col[i * n + 1] = c.g; col[i * n + 2] = c.b; if (n > 3) col[i * n + 3] = down < 0 ? Math.max(-down, K.getW(i)) : Math.min(1, K.getW(i) * down); }
    dyed.set(P, made = {position: new THREE.BufferAttribute(pos, 3), color: new THREE.BufferAttribute(col, n), geometry: null});
  }
  if (g.isInstancedBufferGeometry) { g.setAttribute('position', made.position); g.setAttribute('color', made.color); return; }   // the coat has a geometry of its own already
  if (!made.geometry) { const h = made.geometry = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) h.setAttribute(n, a); h.setAttribute('position', made.position); h.setAttribute('color', made.color); h.setIndex(g.index); h.boundingSphere = g.boundingSphere; } o.geometry = made.geometry;
}

/* ---------- the beak ---------- */
const N = 40, WIDE = .098, LONG = .092, HIGHER = .034, LOWER = .028, HINGE = V(0, .392, .196);
/** Two halves that share their corners, a soft yellow rim and a red throat; `set(a)`: 0 shut … 1 as wide as it goes. */
function createGape() {
  const ROWS = 8, pos = new THREE.BufferAttribute(new Float32Array((N + 1) * ROWS * 3), 3), col = [], idx = [], horn = C('#a88f45'), rim = C('#ffd53e'), flesh = C('#f4682c'), deep = C('#c2351c'), throat = C('#5e120c');
  for (let r = 0; r < ROWS; r++) for (let j = 0; j <= N; j++) { const s = Math.abs(Math.sin(j / N * TAU)), k = C(0).copy([horn, horn, rim, rim, flesh, deep, throat, throat][r]); if (r < 2) k.lerp(rim, 1 - sm(.1, .55, s)); if (r === 2) k.lerp(horn, .35 * sm(.8, 1, s)); col.push(k.r, k.g, k.b); }
  for (let r = 0; r < ROWS - 1; r++) for (let j = 0; j < N; j++) { const a = r * (N + 1) + j, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide, emissive: '#3c1004', emissiveIntensity: .55})); m.name = 'beak'; m.frustumCulled = false; let now = -1;
  return {m, set(a) {
    if (Math.abs(a - now) < .004) return; now = a; const big = lerp(.60, 1, sm(0, .7, a));   // shut it is a small beak
    for (let j = 0; j <= N; j++) {
      const t = j / N * TAU, cs = Math.cos(t), sn = Math.sin(t), h = sn >= 0 ? 1 : -1, r = Math.abs(sn), s = sm(0, .45, r), H = (h > 0 ? HIGHER : LOWER) * big, x = WIDE * big * cs, front = big * (h > 0 ? LONG : LONG * .93) * (1 - Math.abs(cs) ** 1.3), arch = Math.sqrt(Math.max(0, 1 - cs * cs)), lip = .0035 + .006 * (1 - s), turn = a * (h > 0 ? .72 : .98) * s;
      const rows = [[x * 1.02, h * H * arch, -.030, .25], [x * .96, h * H * arch * .82 + h * .002, front * .42, 1], [x * 1.05, h * lip, front + .003, 1], [x * 1.0, h * .0006, front, 1], [x * .84, h * .003, front * .82, 1], [x * .62, h * (.004 + .010 * arch), front * .30, .85], [x * .34, h * .008 * arch, -.026, .3], [0, 0, -.045, 0]];
      rows.forEach(([X, Y, Z, k], i) => { const q = turn * k, c = Math.cos(q), z = Math.sin(q) * h, back = -.55 * (X / .16) ** 2 * .16; pos.setXYZ(i * (N + 1) + j, X, Y * c + Z * z, Z * c - Y * z + back); });
    }
    pos.needsUpdate = true; g.computeVertexNormals();
  }};
}

/** at: where its feet are; lean: how far it leans back (-) or forward; gape 0 … 1; open: wings spread; flap: up and down; squash; mood as the friends'. */
export function createChick({high = HIGH, seed = 0} = {}) {
  const r = characters.bird(high), g = r.group, gape = createGape(), me = {g, at: V(), yaw: 0, lean: 0, roll: 0, gape: 0, open: 0, flap: 0, fold: 0, squash: 0, mood: 'calm', time: seed * 1.7, size: high};
  r.update(0, {attend: true}); r.lod(0, .7); g.position.set(0, 0, 0); g.updateMatrixWorld(true); g.traverse(o => { if (o.isSkinnedMesh) { o.skeleton.update(); if (o.material.name !== 'gloss') dye(o, .6 / high); } }); g.name = 'chick';
  const {body, wings} = r.parts, unit = body.getWorldScale(V()).x * .6 / high; gape.m.scale.setScalar(1 / unit); gape.m.position.copy(HINGE).divideScalar(unit); body.add(gape.m); wings.forEach(w => { w.rotation.order = 'ZYX'; }); const tip = V(0, 0, .03);
  return Object.assign(me, {
    rig: r,
    /** Between the two halves of its beak, in the world. */
    mouth(o = V()) { return gape.m.localToWorld(o.copy(tip)); },
    /** Which way the beak points. */
    out(o = V()) { return gape.m.getWorldDirection(o); },
    step(dt) {
      me.time += dt; r.update(dt, {attend: true, rest: me.mood}); body.rotation.set(me.lean, 0, me.roll); const q = me.squash; body.scale.x *= 1 + q * .5; body.scale.z *= 1 + q * .5; body.scale.y *= 1 - q;
      wings.forEach((w, i) => { const s = i ? 1 : -1, o = me.open; w.rotation.set(-.25 * o, -s * 1.25 * o - s * .10 * me.fold, s * (me.flap * lerp(.35, 1, o) + .10)); }); gape.set(me.gape); g.position.copy(me.at); g.rotation.y = me.yaw; g.updateMatrixWorld(true);
    },
  });
}
