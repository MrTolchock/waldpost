/* Many small things that move in one mesh (ants, pods, drops of dew): three.js leaves out what is beside the picture, but it
   looks only once where the instances lie. Meshes whose instances move were therefore always drawn, also behind the camera
   and while every single one was shrunk to nothing. Here the ball round those that can be seen is worked out from where they are now. */
import {THREE} from '../../scene/materials.js';

const box = new THREE.Box3(), p = new THREE.Vector3(), NOTHING = .0006;   // smaller than that (m) is how the secrets hide an instance

/** After the instances have moved. The mesh itself must stand at the origin or be placed by its parents as usual. */
export function fitLoose(mesh) {
  const g = mesh.geometry, a = mesh.instanceMatrix.array, ball = mesh.boundingSphere ||= new THREE.Sphere(); let most = 0; box.makeEmpty();
  if (!g.boundingSphere) g.computeBoundingSphere(); const reach = g.boundingSphere.center.length() + g.boundingSphere.radius;
  for (let i = 0, k = 0; i < mesh.count; i++, k += 16) {
    const size = reach * Math.sqrt(Math.max(a[k] * a[k] + a[k + 1] * a[k + 1] + a[k + 2] * a[k + 2], a[k + 4] * a[k + 4] + a[k + 5] * a[k + 5] + a[k + 6] * a[k + 6], a[k + 8] * a[k + 8] + a[k + 9] * a[k + 9] + a[k + 10] * a[k + 10]));
    if (size < NOTHING) continue; most = Math.max(most, size); box.expandByPoint(p.set(a[k + 12], a[k + 13], a[k + 14]));
  }
  if (box.isEmpty()) { ball.center.set(0, -1e6, 0); ball.radius = 0; } else { box.getBoundingSphere(ball); ball.radius += most; }
  mesh.frustumCulled = true; mesh.userData.loose = true;   // (haze.js asks only once where a thing lies: it passes these over)
}
