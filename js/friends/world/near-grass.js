/* A second, finer layer of grass and flowers right round Fuchs, on top of the tiles' own: the ground he walks through is
   the one the child looks at. It stands on a grid that wraps round him: a blade keeps its place in the wood, and only
   the row he leaves behind moves to the front. Towards its edge it gets
   lower and thinner: every blade has a reach of its own, and it rises so slowly over the whole of it that one does not see
   it grow while Fuchs walks. It uses
   the plants' picture, wind, shade and bending (textures.js); two draw calls. */
import {THREE} from '../../scene/materials.js';
import {patch, bendAt} from './textures.js';
import {hash} from './noise.js';
import {bank, Buffer, templates} from './tiles.js';
import {ATLAS} from './big/atlas.js';

const N = 52, STEP = .5, REACH = N * STEP / 2;

export function createNearGrass({scene, world, look, software}) {
  if (software) return {update() {}, get count() { return 0; }};   // too slow without a graphics card
  const T = world.terrain, bm = {}, slot = new Float64Array(N * N * 2).fill(NaN), m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), n = new THREE.Vector3(), lie = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  let grass = null, flowers = null, cells = null, count = 0, atI = NaN, atJ = NaN;
  function material(key, pick) {
    const mat = patch(new THREE.MeshLambertMaterial({map: look.T.plants, alphaTest: .5, side: THREE.DoubleSide, vertexColors: true}), {foliage: true, dapple: look.T.noise}, key), before = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => { before.call(mat, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n{ vec2 ffO = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xz - ffBend[0].xy; float ffR = ${REACH.toFixed(1)} * (.4 + .6 * fract(sin(dot(ffO + ffBend[0].xy, vec2(12.9898, 78.233))) * 43758.5453)); transformed *= max(0., 1. - dot(ffO, ffO) / (ffR * ffR)); }`);
      if (pick) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x += aCell;'); };
    return mat;
  }
  function build() {
    const t = templates(), one = (tpl, cell) => { const b = new Buffer(); b.add(tpl, {cell, up: true}); return b.geometry(); };
    const mesh = (g, mat, name) => { const x = new THREE.InstancedMesh(g, mat, N * N); x.name = name; x.frustumCulled = false; x.receiveShadow = true; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); x.setColorAt(0, c.set('#fff')); m.makeScale(0, 0, 0); for (let i = 0; i < N * N; i++) x.setMatrixAt(i, m); scene.add(x); return x; };
    grass = mesh(one(t.grass, ATLAS.grass), material('wb-near-grass'), 'near grass');
    const g = one(t.flower, ATLAS.daisy); cells = new THREE.InstancedBufferAttribute(new Float32Array(N * N), 1); g.setAttribute('aCell', cells); flowers = mesh(g, material('wb-near-flowers', true), 'near flowers');
  }
  /** What grows at grid place (i, j) of the wood: always the same. */
  function plant(k, i, j) {
    const h1 = hash(i * 1.13 + 3, j * 1.71), h2 = hash(i * 2.3, j * 3.1 + 7), h3 = hash(i * 5.7 + 1, j * 1.9), x = (i + .5 + (h1 - .5) * .9) * STEP, z = (j + .5 + (h2 - .5) * .9) * STEP, s0 = T.site(x, z);
    let ok = s0.sd - s0.sw / 2 > .3 && !(s0.still - s0.h > -.03) && s0.pd > s0.pw / 2 + .04 && !(T.snow(x, z) > .05) && !(T.under(x, z) > .02) && T.cave(x, z).k < .05 && T.sett(x, z).dug < .3 && !world.blocked(x, z, -.1) && !T.onCrossing(x, z);
    if (ok) { T.biome(x, z, bm); ok = h3 >= bm.spruce * .62 + bm.rock * .55 + bm.swamp * .5; }
    const turn = h1 * 40, y = s0.h - .02; q.setFromAxisAngle(up, turn); if (ok) { n.set(T.ground(x - .4, z) - T.ground(x + .4, z), .8, T.ground(x, z - .4) - T.ground(x, z + .4)).normalize(); q.premultiply(lie.setFromUnitVectors(up, n)); } p.set(x, y, z);   // it leans with the slope: a level card would stand out of it with its lower edge
    const v = .84 + h2 * .3, wide = bank(s0), tall = ok ? (.62 + h3 * .5 + bm.meadow * .35) * (.55 + .45 * wide) : 0; grass.setMatrixAt(k, m.compose(p, q, s.set(ok ? (.6 + h1 * .45) * wide : 0, tall, ok ? (.6 + h1 * .45) * wide : 0))); grass.setColorAt(k, c.setRGB(v * 1.04, v, v * .82));
    const bloom = ok && hash(i * 7.7, j * 4.3) < .1 + bm.meadow * .12 ? .75 + h3 * .4 : 0; cells.setX(k, Math.floor(h1 * 3.99 % 4) === 2 ? 0 : Math.floor(h1 * 3.99) / 8); flowers.setMatrixAt(k, m.compose(p, q, s.setScalar(bloom)));
  }
  const KIND = [0, 1, 0, 3];   // the atlas cells of the flowers here, as kinds of touches.js
  return {
    /** The flowers within `by` of (x, z), added to `out`: [x, y of the blossom, z, kind]. */
    flowers(x, z, by, out) { if (!flowers) return; for (let k = 0; k < N * N; k++) { flowers.getMatrixAt(k, m); const e = m.elements; if (e[5] > .3 && Math.hypot(e[12] - x, e[14] - z) < by) out.push([e[12], e[13] + .2 * e[5], e[14], KIND[Math.round(cells.getX(k) * 8)] ?? 0]); } },
    get count() { return count; },
    /** After Fuchs moved: the places that came into reach on one side take over from those left behind on the other. */
    update(pos, hidden) {
      if (!look.M.plants) return; if (!grass) build(); grass.visible = flowers.visible = !hidden; if (hidden) return;
      const ci = Math.floor(pos.x / STEP), cj = Math.floor(pos.z / STEP); if (ci === atI && cj === atJ) return; atI = ci; atJ = cj; let changed = 0;
      for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const i = ci - N / 2 + ((a - ci + N / 2) % N + N) % N, j = cj - N / 2 + ((b - cj + N / 2) % N + N) % N, k = a * N + b; if (slot[k * 2] === i && slot[k * 2 + 1] === j) continue; slot[k * 2] = i; slot[k * 2 + 1] = j; plant(k, i, j); changed++; }
      if (changed) { count = N * N; for (const x of [grass, flowers]) x.instanceMatrix.needsUpdate = true; grass.instanceColor.needsUpdate = true; cells.needsUpdate = true; }
    },
  };
}
