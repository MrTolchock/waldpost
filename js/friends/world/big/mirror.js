/* The mirror in the water: the wood drawn once more, upside down, as the water's surface sees it, into a small picture
   that the water's shader (big/water.js) bends with its waves. It is kept cheap:
   - only while water is in the picture, and only what stands tall (trunks, crowns, rocks, lodge, friends, sky, land):
     no grass, no flowers, no fur, no particles;
   - only the part of the picture that has water in it (`frame` below): what stands beside it is not even looked at;
   - a small picture, redrawn only in every third frame (fourth when the device is busy). Between two drawings the old one
     is looked up from where it was taken, so it stays in its place while the camera moves;
   - it uses the very same shaders as the wood itself (the picture counts as a screen: same tones and colours), so
     nothing has to be prepared for it.
   One picture serves one height of water: the pool that fills the view best. Near another one it fades over. */
import {THREE} from '../../../scene/materials.js';
import {mirrorAt, waterSeen} from './water.js';
import {foxView} from '../textures.js';
import {forgetDepth} from '../../picture.js';

const LAYER = 3, WIDE = 640, LIFT = .02, CELL = 4, SIGHT = 62;
// how far the waves reach beside the water (water.js: up to a sixth of the picture where they are steep), and what the camera can turn until the next drawing
const EDGE_X = .11, EDGE_Y = .13;
const ALWAYS = new Set(['sky', 'horizon', 'backdrop hills', 'terrain', 'far', 'home canopy', 'leaf cards', 'den-door', 'den-window', 'duck', 'waterfall']);
// casts a shadow, but is too low, too small or too far from any water to be missed in it
const NEVER = new Set(['coat', 'gnawed wood', 'fall boulders', 'cave rocks', 'cave roof', 'bridging stone', 'stepping stones', 'acorns', 'boardwalk']);

export function createMirror({renderer, scene, camera, terrain}) {
  const eye = new THREE.PerspectiveCamera(), target = new THREE.WebGLRenderTarget(WIDE, WIDE / 2, {generateMipmaps: false, depthBuffer: true});
  eye.layers.set(LAYER); target.isXRRenderTarget = true; target.texture.colorSpace = THREE.SRGBColorSpace; target.texture.name = 'water mirror'; mirrorAt.map.value = target.texture;
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), corner = new THREE.Vector4(), look = new THREE.Vector3(), up = new THREE.Vector3(), place = new THREE.Vector3(), turn = new THREE.Matrix4(), half = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  const grounds = new Set(), waters = new Set(), single = new Set(), ball = new THREE.Sphere(), corners = new THREE.Vector4(), part = {x: 0, y: 0, w: 1, h: 1}, crop = new THREE.Matrix4(), stats = {draws: 0, calls: 0, triangles: 0, level: null};
  let level = null, wanted = null, taggedAt = -9, askedAt = -9, seen = 0, drySince = 0, tick = 0, drawn = false, shape = 0, trial = null;
  /** Everything that belongs in the mirror gets its layer (lights too: they light only what a camera of their layer sees). */
  function tag() {
    scene.traverse(o => { if (o.name === 'water' && o.isMesh) waters.add(o); if (o.userData.inMirror !== undefined) return; const m = o.material; if (o.isLight) { o.layers.enable(LAYER); o.userData.inMirror = true; return; } if (!o.isMesh) return;
      const yes = !NEVER.has(o.name) && (ALWAYS.has(o.name) || o.isSkinnedMesh || (o.castShadow && !Array.isArray(m))); if (yes) o.layers.enable(LAYER); o.userData.inMirror = yes; if (yes && o.name === 'terrain') grounds.add(o); else if (yes && !o.isInstancedMesh && !ALWAYS.has(o.name)) single.add(o); });
    // what is far off: small things are not a pixel wide in it, and of rocks and the mountain the woods hide the rest
    const from = camera.position; for (const o of single) { if (!o.parent) { single.delete(o); continue; } const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
      const d = ball.center.distanceTo(from); if (d - ball.radius < SIGHT && ball.radius > d * .035) o.layers.enable(LAYER); else o.layers.disable(LAYER); }
    // ground that hardly rises above the water shows nothing in it
    for (const o of grounds) { if (!o.parent) { grounds.delete(o); continue; } if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.max.y > level + 1.4) o.layers.enable(LAYER); else o.layers.disable(LAYER); }
  }
  /** Where a piece of water lies: boxes of a few metres round its triangles. */
  function cells(o) {
    if (o.userData.cells) return o.userData.cells;
    const at = o.geometry.attributes.position, index = o.geometry.index, n = index ? index.count : at.count, all = new Map(), p = new THREE.Vector3(); o.updateMatrixWorld();
    for (let i = 0; i < n; i += 3) { let b = null; for (let k = 0; k < 3; k++) { p.fromBufferAttribute(at, index ? index.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
      if (!k) { const key = Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL); b = all.get(key); if (!b) all.set(key, b = new THREE.Box3()); } b.expandByPoint(p); } }
    return o.userData.cells = [...all.values()];
  }
  /** The part of the mirror's picture (0 to 1) that is looked up by water of this height; false where there is none. The twin sees left and right swapped, so its own eye measures. */
  function frame() {
    let x0 = 2, x1 = -2, y0 = 2, y1 = -2; const far = scene.fog.far * 1.1;
    for (const o of waters) { if (!o.parent) { waters.delete(o); continue; } if (o.parent.visible === false) continue;
      for (const b of cells(o)) { if (b.min.y > level + 1.5 || b.max.y < level - 1.5) continue; let l = 2, r = -2, d = 2, u = -2, near = false, close = 1e9;
        for (let k = 0; k < 8; k++) { corners.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z, 1).applyMatrix4(eye.matrixWorldInverse); close = Math.min(close, -corners.z); if (-corners.z < camera.near) { near = true; continue; }
          corners.applyMatrix4(eye.projectionMatrix); const x = corners.x / corners.w, y = corners.y / corners.w; l = Math.min(l, x); r = Math.max(r, x); d = Math.min(d, y); u = Math.max(u, y); }
        if (close > far || r < l) continue; if (near) { l = d = -1; r = u = 1; } if (r < -1.1 || l > 1.1 || u < -1.1 || d > 1.1) continue;
        x0 = Math.min(x0, l); x1 = Math.max(x1, r); y0 = Math.min(y0, d); y1 = Math.max(y1, u); } }
    if (x1 < x0) return false;
    // whole blocks of the picture, so that the edge does not wander with every step
    const cut = v => Math.max(0, Math.min(1, v)), down = v => Math.floor(cut(v) * 20) / 20, up2 = v => Math.ceil(cut(v) * 20) / 20;
    part.x = down((x0 + 1) / 2 - EDGE_X); part.y = down((y0 + 1) / 2 - EDGE_Y); part.w = up2((x1 + 1) / 2 + EDGE_X) - part.x; part.h = up2((y1 + 1) / 2 + EDGE_Y) - part.y; return part.w > 0 && part.h > 0;
  }
  /** The height of the water that matters most: near Fuchs and in front of him, still water before running. */
  function choose(pos) {
    const votes = new Map(); let best = null, most = .12;
    for (let dz = 8; dz >= -28; dz -= 4) for (let dx = -16; dx <= 16; dx += 4) {
      const x = pos.x + dx, z = pos.z + dz, w = 1 / (6 + Math.hypot(dx, dz + 6)), s = terrain.site(x, z); let y = null, k = w;
      if (s.still === s.still && s.still > s.h) y = s.still; else { const st = terrain.streamAt(x, z); if (st.stream && st.d < st.w / 2 + 2) { y = Math.round(st.level * 4) / 4; k = w * .3; } }
      if (y !== null) votes.set(y, (votes.get(y) || 0) + k);
    }
    for (const [y, k] of votes) if (k * (y === level ? 1.5 : 1) > most) { most = k * (y === level ? 1.5 : 1); best = y; }
    return best;
  }
  function draw(whole = false) {
    const y = level + LIFT; camera.updateMatrixWorld();
    // the camera's twin below the water, looking up at the same picture
    place.setFromMatrixPosition(camera.matrixWorld); turn.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(turn).add(place); up.set(0, 1, 0).applyMatrix4(turn);
    place.y = 2 * y - place.y; look.y = 2 * y - look.y; up.y = -up.y; eye.position.copy(place); eye.up.copy(up); eye.lookAt(look);
    eye.near = camera.near; eye.far = camera.far; eye.updateMatrixWorld(); eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    mirrorAt.matrix.value.copy(half).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    if (whole) { part.x = part.y = 0; part.w = part.h = 1; } else if (!frame()) return;
    // only the part with water: the lookup above keeps the whole picture's measure
    const W = target.width, H = target.height, X = Math.round(part.x * W), Y = Math.round(part.y * H), PW = Math.max(1, Math.round((part.x + part.w) * W) - X), PH = Math.max(1, Math.round((part.y + part.h) * H) - Y);
    crop.set(W / PW, 0, 0, (W - 2 * X) / PW - 1, 0, H / PH, 0, (H - 2 * Y) / PH - 1, 0, 0, 1, 0, 0, 0, 0, 1); eye.projectionMatrix.premultiply(crop); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); target.viewport.set(X, Y, PW, PH); target.scissor.set(X, Y, PW, PH); target.scissorTest = true;
    // cut off everything below the surface (Lengyel's oblique near plane)
    plane.set(up.set(0, 1, 0), -y).applyMatrix4(eye.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const e = eye.projectionMatrix.elements;
    corner.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(corner)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    // the trees that turn translucent in front of Fuchs stay whole in the water; the shadows wait for the real picture
    const z = foxView.value.z, shadows = renderer.shadowMap.needsUpdate, was = renderer.getRenderTarget(), clear = renderer.info.autoReset; foxView.value.z = 1e4; renderer.shadowMap.needsUpdate = false;
    const count = waterSeen.count; renderer.setRenderTarget(target); const paint = () => renderer.render(scene, eye); if (trial?.around) trial.around(paint, LAYER); else paint(); forgetDepth(renderer); renderer.setRenderTarget(was);
    waterSeen.count = count; foxView.value.z = z; renderer.shadowMap.needsUpdate = shadows; void clear;
    stats.draws++; stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles; drawn = true;
  }
  return {
    stats, target,
    /** Development (speed-parts.js): draws the mirror once more, to measure it; false where none is in use. */
    again() { if (!drawn || mirrorAt.on.value.x <= 0) return false; draw(); return true; },
    /** Development (speed-water.js): draws it differently for a while, to see what it costs: {every: drawn in every n-th frame
        (0: not at all), wide: width of the picture, around(paint, layer): what to do round the drawing}; null: as in the game. */
    set trial(way) { trial = way; shape = 0; },
    /** Once per frame, after the camera has its place. `busy`: the device does not keep up; `off`: no mirror (a room, the cave). */
    update(dt, time, pos, {busy = false, off = false, cave = null, layer = LAYER} = {}) {
      const on = mirrorAt.on.value, wet = waterSeen.count !== seen || cave !== null; seen = waterSeen.count; drySince = wet ? 0 : drySince + dt;
      if (time - askedAt > .4 || time < askedAt) { askedAt = time; wanted = cave ?? choose(pos); } eye.layers.set(layer);
      if (time - taggedAt > .7 || time < taggedAt) { taggedAt = time; tag(); }
      const rest = off || drySince > .25 || wanted === null;
      if (wanted !== level && (on.x <= 0 || level === null)) { level = wanted; drawn = false; stats.level = level; tag(); }
      on.x = Math.max(0, Math.min(1, on.x + (rest || wanted !== level || !drawn ? -dt / .35 : dt / .5))); if (level === null || rest) return;
      on.y = level; const want = Math.round(camera.aspect * 100), wide = trial?.wide || WIDE; if (want !== shape) { shape = want; const w = camera.aspect >= 1 ? wide : Math.round(wide * .62); target.setSize(w, Math.round(w / camera.aspect)); drawn = false; }
      tick++; const every = trial?.every ?? (busy ? 4 : 3); if (drawn && (!every || tick % every)) return; draw(cave !== null);
    },
    dispose() { target.dispose(); mirrorAt.map.value = null; mirrorAt.on.value.set(0, 0); },
  };
}
