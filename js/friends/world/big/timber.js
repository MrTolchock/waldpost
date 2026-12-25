/* Boards and poles for the places up in the air that Fuchs climbs (high-seat.js, tower.js): with grain, knots and worn
   edges, their light already in their colours. `lit`(point, normal, colour, out): how bright a point is in that place. */
import {THREE} from '../../../scene/materials.js';
import {fbm, clamp} from '../noise.js';

export function timber(group, R, lit) {
  const r = (a, b) => a + (b - a) * R(), C = h => new THREE.Color(h), P = new THREE.Vector3(), N = new THREE.Vector3(), out = new THREE.Color();
  let pos = [], col = [], idx = [];
  function add(g, colour) { const flat = typeof colour === 'string' ? C(colour) : null, p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); lit(P, N, flat || colour(P), out); pos.push(P.x, P.y, P.z); col.push(out.r, out.g, out.b); } if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); }
  function flush(name) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide, fog: false})); m.name = name; m.frustumCulled = false; group.add(m); pos = []; col = []; idx = []; return m; }
  const tones = ['#b08a62', '#a37c56', '#bb966d', '#98744f'], tone = new THREE.Color();
  /** A board of size (w, h, d) along its longest side, with grain and a knot or two, its edges a little worn. */
  function board(w, h, d, x, y, z, turn = null, tint = tones[Math.floor(R() * tones.length)]) {
    const long = w >= h && w >= d ? 0 : h >= d ? 1 : 2, n = [w, h, d].map((s, i) => i === long ? Math.max(6, Math.round(s * 9)) : Math.max(2, Math.round(s * 18))), g = new THREE.BoxGeometry(w, h, d, ...n), seed = r(0, 50), kx = r(-.4, .4), base = C(tint), dark = C('#6d4c32'), q = g.attributes.position, shade = [];
    for (let i = 0; i < q.count; i++) { const v = [q.getX(i), q.getY(i), q.getZ(i)], along = v[long], across = v[(long + 1) % 3] + v[(long + 2) % 3], grain = fbm(along * 1.3 + seed, across * 13 + seed), knot = Math.exp(-(((along - kx * [w, h, d][long]) / .05) ** 2 + ((across - .02) / .025) ** 2)); shade.push(clamp((grain - .42) * 1.5, 0, .55) + knot * .5); }
    if (turn) turn(g); g.translate(x, y, z); let i = 0; add(g, () => tone.copy(base).lerp(dark, Math.min(.8, shade[i++])));
  }
  const pole = (a, b, w, tint = '#a8835a') => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(w, w, d.length(), 14, 12).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())), m = A.add(B).multiplyScalar(.5), base = C(tint), dark = C('#6d4c32'); g.translate(m.x, m.y, m.z); add(g, p => tone.copy(base).lerp(dark, clamp((fbm(p.x * 9 + p.y * 1.2, p.z * 9 + p.y * 1.4) - .45) * 1.6, 0, .6))); };
  return {C, r, tone, add, flush, board, pole};
}
