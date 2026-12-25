/* What lies wholly behind the haze is not drawn: there it has the colour of the haze anyway. three.js leaves out only what
   is beside the picture; in the foggy swamp half of what it draws cannot be seen. Lamps that shine through the haze and
   everything without a fixed place (three.js' `frustumCulled = false`) stay. */
import {THREE} from '../../scene/materials.js';

/** Up on the mountain the air is clearer than down here (mountain.js). */
const CLEAR = new Set(['mountain', 'snowfield']);

/** The ground stays: it is what hides the painted hills and the open sky behind it, and it costs next to nothing. */
const GROUND = new Set(['terrain', 'far']);

/** Only what one looks down on: a tree in full haze is still a shape before the painted hills on the horizon. */
const DOWN = .11;

export function createHaze(root) {
  const forward = new THREE.Vector3(), box = new THREE.Box3(), list = []; let listedAt = -9, hidden = 0;
  function collect() {
    list.length = 0; root.updateMatrixWorld();
    root.traverse(o => { if (!o.isMesh || !o.frustumCulled || o.userData.loose || o.isSkinnedMesh || GROUND.has(o.name) || Array.isArray(o.material) || !(o.material.fog ?? true) || CLEAR.has(o.material.name)) return;
      let s = o.userData.hazeAt; if (!s) { const g = o.isInstancedMesh ? o : o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); s = o.userData.hazeAt = g.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (!g.boundingBox) g.computeBoundingBox(); s.top = box.copy(g.boundingBox).applyMatrix4(o.matrixWorld).max.y; } list.push(o); });
  }
  return {
    get hidden() { return hidden; },
    /** After the camera has its place; `far` is where the haze is full (scene.fog.far). */
    update(time, camera, far) {
      if (time - listedAt > .5 || time < listedAt) { listedAt = time; collect(); }
      const e = camera.matrixWorld.elements; forward.set(-e[8], -e[9], -e[10]); const c = camera.position, at = forward.dot(c) + far; hidden = 0;
      for (const o of list) { const s = o.userData.hazeAt, gone = s.center.dot(forward) - s.radius > at && c.y - s.top > DOWN * (Math.hypot(s.center.x - c.x, s.center.z - c.z) + s.radius); if (gone) hidden++; if (gone !== !!o.userData.inHaze) { o.userData.inHaze = gone; if (gone) o.layers.disable(0); else o.layers.enable(0); } }
    },
  };
}
