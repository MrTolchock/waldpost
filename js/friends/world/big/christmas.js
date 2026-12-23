/* The Tannenbaum beside the den: it stands there only at Christmas time (season.js), by the device's own date, and
   comes and goes every year without anyone doing anything. Out of season nothing of it is built and its place is free to walk. */
import {THREE} from '../../../scene/materials.js';
import {TAU, lerp, rng} from '../noise.js';
import {Buffer} from '../tiles.js';
import {ATLAS} from './atlas.js';
import {quad} from './tiles.js';
import {CHRISTMAS_TREE, christmasTime} from './season.js';

const H = 4.3, TIERS = 11, LIGHTS = 62;
const green = [.8, .95, .84], warm = ['#ffe9b0', '#ffd98a', '#fff3d2'];
/** How far the boughs reach at a height, 0 at the ground … 1 at the tip. */
const reachAt = u => lerp(1.62, .3, u);

function star() { // a small golden star with five points, thick in the middle
  const pos = [], idx = [], n = 10, r = k => k % 2 ? .115 : .27;
  for (let k = 0; k < n; k++) { const a = k / n * TAU; pos.push(Math.sin(a) * r(k), Math.cos(a) * r(k), 0); }
  pos.push(0, 0, .08, 0, 0, -.08); for (let k = 0; k < n; k++) { const q = (k + 1) % n; idx.push(n, q, k, n + 1, k, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const flat = g.toNonIndexed(); g.dispose(); flat.computeVertexNormals(); return flat;
}

/** Building steps for the den's site; none out of season. `out.christmas(time, dusk, reduced)` lets the lights glow. */
export function christmasSteps(look, world, group, out) {
  if (!christmasTime()) return [];
  const {x, z} = CHRISTMAS_TREE, {M, T} = look, R = rng(2412), y0 = world.terrain.ground(x, z) - .04, sun = world.sunDir;
  return [() => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.03, .13, H, 8).translate(x, y0 + H / 2, z), new THREE.MeshLambertMaterial({color: '#5d4230'})); trunk.name = 'christmas tree trunk'; group.add(trunk);
    const boughs = new Buffer();
    for (let k = 0; k < TIERS; k++) { // dense skirts of boughs right down to the grass
      const u = k / (TIERS - 1), y = y0 + lerp(.62, H - .36, u), rad = reachAt(u) * (.96 + R() * .08), n = Math.round(lerp(15, 6, u)), drop = lerp(.5, .3, u), turn = k * 1.1;
      for (let q = 0; q < n; q++) {
        const a = turn + q / n * TAU + (R() - .5) * .16, ca = Math.cos(a), sa = Math.sin(a), half = rad * Math.tan(Math.PI / n) * 1.35 + .05, light = lerp(.72, 1.08, .5 + .5 * (ca * sun.x + sa * sun.z)) * (.88 + R() * .2) * lerp(.86, 1.08, u);
        const ox = x + ca * rad, oz = z + sa * rad, tx = -sa * half, tz = ca * half;
        quad(boughs, [ox - tx, y - drop, oz - tz, ox + tx, y - drop, oz + tz, x + ca * .04 + tx * .2, y + .34, z + sa * .04 + tz * .2, x + ca * .04 - tx * .2, y + .34, z + sa * .04 - tz * .2], ATLAS.bough, green[0] * light, green[1] * light, green[2] * light, ca * .6, .75, sa * .6);
      }
    }
    for (const a of [.3, .3 + Math.PI / 2]) { const ca = Math.cos(a) * .2, sa = Math.sin(a) * .2, top = y0 + H + .02; quad(boughs, [x - ca, top - .62, z - sa, x + ca, top - .62, z + sa, x + ca * .1, top, z + sa * .1, x - ca * .1, top, z - sa * .1], ATLAS.bough, ...green); }
    const m = new THREE.Mesh(boughs.geometry(), M.plants); m.name = 'christmas tree'; m.castShadow = M.shadows; m.receiveShadow = false; m.customDepthMaterial = M.plantDepth; group.add(m);
  }, () => { // the string of lights winds round the tree from the ground to the star; the bulbs sit at the tips of the boughs
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({toneMapped: false}), LIGHTS), m = new THREE.Matrix4(), c = new THREE.Color(), glow = [[], []];
    for (let k = 0; k < LIGHTS; k++) {
      const u = 1 - Math.sqrt(1 - (k + .5) / LIGHTS * .985), a = k * 2.39996, r = reachAt(u) * .95, px = x + Math.cos(a) * r, py = y0 + lerp(.2, H - .6, u) + (R() - .5) * .08, pz = z + Math.sin(a) * r, s = .054 + R() * .014;
      bulbs.setMatrixAt(k, m.makeScale(s, s * 1.25, s).setPosition(px, py, pz)); bulbs.setColorAt(k, c.set(warm[k % 3])); glow[k % 2].push(px + Math.cos(a) * .12, py, pz + Math.sin(a) * .12);
    }
    bulbs.name = 'christmas lights'; bulbs.computeBoundingSphere(); group.add(bulbs);
    const halo = (points, size) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({map: T.glow, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .6, toneMapped: false})); p.name = 'christmas glow'; group.add(p); return p; };
    const top = new THREE.Mesh(star(), new THREE.MeshLambertMaterial({color: '#ffc93c', emissive: '#d98a12', emissiveIntensity: .75})); top.name = 'christmas star'; top.position.set(x, y0 + H + .15, z); group.add(top);
    const halos = [halo(glow[0], .5), halo(glow[1], .5)], crown = halo([x, y0 + H + .15, z + .1], 1.7);
    // at dusk the tree throws a warm pool of light on the grass round it
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: T.glow, color: '#ffb45a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false})); pool.position.set(x, y0 + .3, z); pool.name = 'christmas pool'; pool.visible = false; group.add(pool);
    out.christmas = (time, dusk, reduced) => { // the two halves of the string breathe slowly in turn: no blinking
      halos.forEach((h, k) => { h.material.opacity = lerp(.5, .95, dusk) * (reduced ? 1 : 1 + .28 * Math.sin(time * .9 + k * Math.PI)); h.material.size = lerp(.42, .72, dusk); });
      crown.material.opacity = lerp(.35, .8, dusk); pool.material.opacity = .34 * dusk; pool.visible = dusk > .02;
    };
    out.christmas(0, 0, true);
  }];
}
