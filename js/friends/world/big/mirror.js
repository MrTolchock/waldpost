/* The mirror in the water: the wood drawn once more, upside down, as the water's surface sees it, into a small picture
   that the water's shader (big/water.js) bends with its waves. It is kept cheap:
   - only while water is in the picture, and only what stands tall (trunks, crowns, rocks, lodge, friends, sky, land):
     no grass, no flowers, no fur, no particles;
   - a small picture, redrawn only in every second frame (third when the device is busy). Between two drawings the old one
     is looked up from where it was taken, so it stays in its place while the camera moves;
   - it uses the very same shaders as the wood itself (the picture counts as a screen: same tones and colours), so
     nothing has to be prepared for it.
   One picture serves one height of water: the pool that fills the view best. Near another one it fades over. */
import {THREE} from '../../../scene/materials.js';
import {mirrorAt, waterSeen} from './water.js';
import {foxView} from '../textures.js';

const LAYER = 3, WIDE = 640, LIFT = .02;
const ALWAYS = new Set(['sky', 'horizon', 'backdrop hills', 'terrain', 'far', 'home canopy', 'leaf cards', 'den-door', 'den-window', 'duck', 'waterfall']);
// casts a shadow, but is too low, too small or too far from any water to be missed in it
const NEVER = new Set(['coat', 'gnawed wood', 'fall boulders', 'cave rocks', 'cave roof', 'bridging stone', 'stepping stones', 'acorns', 'boardwalk']);

export function createMirror({renderer, scene, camera, terrain}) {
  const eye = new THREE.PerspectiveCamera(), target = new THREE.WebGLRenderTarget(WIDE, WIDE / 2, {generateMipmaps: false, depthBuffer: true});
  eye.layers.set(LAYER); target.isXRRenderTarget = true; target.texture.colorSpace = THREE.SRGBColorSpace; target.texture.name = 'water mirror'; mirrorAt.map.value = target.texture;
  const plane = new THREE.Plane(), clip = new THREE.Vector4(), corner = new THREE.Vector4(), look = new THREE.Vector3(), up = new THREE.Vector3(), place = new THREE.Vector3(), turn = new THREE.Matrix4(), half = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  const grounds = new Set(), stats = {draws: 0, calls: 0, triangles: 0, level: null};
  let level = null, wanted = null, taggedAt = -9, askedAt = -9, seen = 0, drySince = 0, tick = 0, drawn = false, shape = 0;
  /** Everything that belongs in the mirror gets its layer (lights too: they light only what a camera of their layer sees). */
  function tag() {
    scene.traverse(o => { if (o.userData.inMirror !== undefined) return; const m = o.material; if (o.isLight) { o.layers.enable(LAYER); o.userData.inMirror = true; return; } if (!o.isMesh) return;
      const yes = !NEVER.has(o.name) && (ALWAYS.has(o.name) || o.isSkinnedMesh || (o.castShadow && !Array.isArray(m))); if (yes) o.layers.enable(LAYER); o.userData.inMirror = yes; if (yes && o.name === 'terrain') grounds.add(o); });
    // ground that hardly rises above the water shows nothing in it
    for (const o of grounds) { if (!o.parent) { grounds.delete(o); continue; } if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.max.y > level + 1.4) o.layers.enable(LAYER); else o.layers.disable(LAYER); }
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
  function draw() {
    const y = level + LIFT; camera.updateMatrixWorld();
    // the camera's twin below the water, looking up at the same picture
    place.setFromMatrixPosition(camera.matrixWorld); turn.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(turn).add(place); up.set(0, 1, 0).applyMatrix4(turn);
    place.y = 2 * y - place.y; look.y = 2 * y - look.y; up.y = -up.y; eye.position.copy(place); eye.up.copy(up); eye.lookAt(look);
    eye.near = camera.near; eye.far = camera.far; eye.updateMatrixWorld(); eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    mirrorAt.matrix.value.copy(half).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    // cut off everything below the surface (Lengyel's oblique near plane)
    plane.set(up.set(0, 1, 0), -y).applyMatrix4(eye.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const e = eye.projectionMatrix.elements;
    corner.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(corner)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    // the trees that turn translucent in front of Fuchs stay whole in the water; the shadows wait for the real picture
    const z = foxView.value.z, shadows = renderer.shadowMap.needsUpdate, was = renderer.getRenderTarget(), clear = renderer.info.autoReset; foxView.value.z = 1e4; renderer.shadowMap.needsUpdate = false;
    const count = waterSeen.count; renderer.setRenderTarget(target); renderer.render(scene, eye); renderer.setRenderTarget(was);
    waterSeen.count = count; foxView.value.z = z; renderer.shadowMap.needsUpdate = shadows; void clear;
    stats.draws++; stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles; drawn = true;
  }
  return {
    stats, target,
    /** Development (speed-parts.js): draws the mirror once more, to measure it; false where none is in use. */
    again() { if (!drawn || mirrorAt.on.value.x <= 0) return false; draw(); return true; },
    /** Once per frame, after the camera has its place. `busy`: the device does not keep up; `off`: no mirror (a room, the cave). */
    update(dt, time, pos, {busy = false, off = false, cave = null, layer = LAYER} = {}) {
      const on = mirrorAt.on.value, wet = waterSeen.count !== seen || cave !== null; seen = waterSeen.count; drySince = wet ? 0 : drySince + dt;
      if (time - askedAt > .4 || time < askedAt) { askedAt = time; wanted = cave ?? choose(pos); } eye.layers.set(layer);
      if (time - taggedAt > .7 || time < taggedAt) { taggedAt = time; tag(); }
      const rest = off || drySince > .25 || wanted === null;
      if (wanted !== level && (on.x <= 0 || level === null)) { level = wanted; drawn = false; stats.level = level; tag(); }
      on.x = Math.max(0, Math.min(1, on.x + (rest || wanted !== level || !drawn ? -dt / .35 : dt / .5))); if (level === null || rest) return;
      on.y = level; const want = Math.round(camera.aspect * 100); if (want !== shape) { shape = want; const w = camera.aspect >= 1 ? WIDE : Math.round(WIDE * .62); target.setSize(w, Math.round(w / camera.aspect)); drawn = false; }
      tick++; if (drawn && tick % (busy ? 3 : 2)) return; draw();
    },
    dispose() { target.dispose(); mirrorAt.map.value = null; mirrorAt.on.value.set(0, 0); },
  };
}
