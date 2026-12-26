/* The fallen spruce in the dark spruce wood. A storm has tipped it over: its flat roots have torn the ground up with them and
   stand like a wall, and behind them the trunk hangs over a hollow. Fuchs goes down on all fours, crawls through underneath,
   whichever side he comes from, and shakes the earth out of his fur. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, lumpy, mesh, part, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

/** Where the roots stand, which way the trunk points [x, z] and how long it is; how far along it he crawls through, and how far from it he starts and ends, on this side and on the far one. */
export const ROOT = [-10.3, -75.7], ALONG = [-.848, -.53], LONG = 6.9, GAP = 2.15, OFF = [1.75, 2.35];
const DUCK = .5, PACE = 1.05, SHAKE = 1.7, WIDE = 1.42, V = (...a) => new THREE.Vector3(...a), mix = (a, b, k) => a + (b - a) * k, C = c => new THREE.Color(c);
/** A place s metres along the trunk and w metres beside it, to the north. */
const spot = (s, w) => [ROOT[0] + ALONG[0] * s - ALONG[1] * w, ROOT[1] + ALONG[1] * s + ALONG[0] * w];

export function fallenSpruce(c) {
  const g = c.groundY, ends = [-1, 1].map(side => { const [x, z] = spot(GAP, side * OFF[side > 0 ? 1 : 0]); return {x, z, side}; }), [gx, gz] = spot(GAP, 0), g0 = g(...ROOT), gEnd = g(...spot(LONG, 0));
  const thick = s => mix(.4, .19, Math.min(1, s / LONG) ** .8) + .13 * Math.exp(-s / .35), high = s => mix(g0 + 1.34, gEnd + .17, (s / LONG) ** 1.12);
  const place = {x: gx, z: gz, up: 1.1, stand: ends[0], touch: [[gx, g(gx, gz) + .7, gz, 1.1], [ROOT[0], g0 + 1.2, ROOT[1], 1.4], [spot(3.6, 0)[0], g0 + .8, spot(3.6, 0)[1], .9]]};
  let run = null; const at = {x: 0, z: 0};
  return {
    kind: 'windfall', reach: .5, size: 1.1, at: [gx, gz], clear: [...spot(.8, 0), 3.3], places: [place],
    build(group) {
      const R = rng(733), r = (a, b) => a + (b - a) * R(), dir = V(ALONG[0], 0, ALONG[1]), side = V(-ALONG[1], 0, ALONG[0]), parts = [];
      /** From its own axes (along the trunk, up, beside it) into the forest. */
      const put = (s, y, w) => V(ROOT[0], g0, ROOT[1]).addScaledVector(dir, s).addScaledVector(side, w).setY(g0 + y), arr = v => [v.x, v.y, v.z];
      // the trunk: scaly bark, moss on its back, dead branches and their stubs, the end torn off
      const n = 130, m = 40, pos = [], idx = [], col = [], q = C('#000'), mid = s => put(s, high(s) - g0, 0);
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = i / n * LONG, a = j / m * TAU, flake = fbm(s * 5 + 3, Math.sin(a) * 5 + Math.cos(a) * 3), scale = fbm(s * 17, a * 5.1), rad = thick(s) * (.93 + .12 * flake + .06 * scale), o = mid(s), p = o.clone().addScaledVector(side, Math.cos(a) * rad); p.y += Math.sin(a) * rad; pos.push(...arr(p));
        q.set('#6a4a3a').lerp(C('#a1846f'), Math.min(1, Math.max(0, (flake - .35) * 1.6 + (scale - .45) * 1.6))).lerp(C('#3f2a20'), .75 * Math.max(0, 1 - Math.abs(fbm(s * 13, a * 4) - .5) * 11)); const green = Math.max(0, Math.sin(a) - .25) * Math.max(0, Math.min(1, (fbm(s * 1.7, a * 1.5 + 9) - .4) * 5)); q.lerp(C('#6f9132'), Math.min(.9, green * 1.4)); col.push(q.r, q.g, q.b); if (i < n && j < m) { const k = i * (m + 1) + j; idx.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); } }
      const tube = new THREE.BufferGeometry(); tube.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tube.setIndex(idx); tube.computeVertexNormals(); { const N = tube.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (m + 1), b = a + m, v = V().fromBufferAttribute(N, a).add(V().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
      const at3 = new Map(); for (let i = 0; i < pos.length; i += 3) at3.set(pos.slice(i, i + 3).map(v => Math.round(v * 2e3)).join(), i); parts.push([tube, (x, y, z) => { const i = at3.get([x, y, z].map(v => Math.round(v * 2e3)).join()); return i === undefined ? q.set('#7d6250') : q.setRGB(col[i], col[i + 1], col[i + 2]); }]);
      const bark = (x, y, z) => q.set('#5d4335').lerp(C('#8f7563'), fbm(x * 12, z * 12 + y * 9)), wood = (x, y, z) => q.set('#d8ae74').lerp(C('#a97743'), fbm(x * 21, z * 21 + y * 21));
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, rad = thick(LONG) * r(.45, .95), o = mid(LONG - .06), b = o.clone().addScaledVector(side, Math.cos(a) * rad); b.y += Math.sin(a) * rad; parts.push([twig([arr(b), arr(b.clone().addScaledVector(dir, r(.06, .2)).add(V(0, r(-.02, .03), 0))), arr(b.clone().addScaledVector(dir, r(.2, .46)))], r(.03, .055), .004, 5), wood]); }
      parts.push([new THREE.SphereGeometry(thick(LONG) * .9, 14, 10).translate(...arr(mid(LONG))), wood]);
      for (let i = 0; i < 30; i++) { const s = r(2.75, LONG - .15), a = r(-.35, Math.PI + .35), l = i % 3 ? r(.12, .3) : r(.55, 1.15) * (s > 3.6 ? 1 : .7), rad = thick(s), b = mid(s), out = side.clone().multiplyScalar(Math.cos(a)).add(V(0, Math.sin(a), 0)); b.addScaledVector(out, rad * .8); const e = b.clone().addScaledVector(out, l).addScaledVector(dir, l * .45), h = b.clone().lerp(e, .5).add(V(0, l * .05, 0)); if (e.y < g(e.x, e.z) + .03) e.y = g(e.x, e.z) + .03; parts.push([twig([arr(b), arr(h), arr(e)], l > .4 ? .032 : .026, l > .4 ? .007 : .017, 6), bark]);
        if (l > .5) for (let k = 0; k < 5; k++) { const u = r(.35, .95), f = b.clone().lerp(e, u).add(V(0, l * .05 * (1 - Math.abs(u - .5) * 2), 0)), t = f.clone().addScaledVector(dir, r(.08, .2)).add(V(r(-.12, .12), r(-.1, .05), r(-.12, .12))); parts.push([twig([arr(f), arr(f.clone().lerp(t, .5).add(V(0, .015, 0))), arr(t)], .008, .003, 4), bark]); } }
      // red-belted brackets, the fungus that grows on dead spruce
      for (const [s, a, k] of [[4.5, -.1, .13], [4.85, .25, .1], [5.5, 3.3, .12], [5.2, -.3, .075]]) { const o = mid(s), out = side.clone().multiplyScalar(-Math.cos(a)), p = o.clone().addScaledVector(out, thick(s) * .93).add(V(0, Math.sin(a) * thick(s) * .8, 0)), b = new THREE.SphereGeometry(1, 20, 12).scale(k, k * .42, k * .8); b.rotateY(Math.atan2(out.x, out.z)).translate(p.x, p.y, p.z); parts.push([b, (x, y, z, up) => { const d = Math.hypot(x - p.x, z - p.z) / k; return up < -.1 ? q.set('#ecd9b0') : d > .88 ? q.set('#f0dcb4') : d > .6 ? q.set('#c9502a') : q.set('#4a3a34'); }]); }
      // the wall: the flat plate of roots and earth; on its back still the floor of the wood it was
      const plate = new THREE.SphereGeometry(1, 72, 44), P = plate.attributes.position, mean = V(...arr(put(-.12, 1.08, 0))); for (let i = 0; i < P.count; i++) { const a = P.getX(i), u = P.getY(i), w = P.getZ(i), ang = Math.atan2(u, w), rim = 1 + .16 * (fbm(Math.cos(ang) * 2.4 + 5, Math.sin(ang) * 2.4) - .5) * 2 + .05 * Math.sin(ang * 7 + 1), flat = Math.sign(a) * Math.abs(a) ** .6, bump = (fbm(u * 3.1 + 7, w * 3.1) - .5) * .34 + (fbm(u * 9, w * 9 + 3) - .5) * .12, p = put(-.12 + flat * (a < 0 ? .27 : .17) + (a < 0 ? bump : bump * .3), 1.08 + u * WIDE * rim * .96, w * WIDE * rim); P.setXYZ(i, p.x, p.y, p.z); } plate.computeVertexNormals();
      const facing = (x, z) => (x - mean.x) * dir.x + (z - mean.z) * dir.z; parts.push([plate, (x, y, z) => { const f = fbm(x * 5 + y * 4, z * 5 + y * 3), back = facing(x, z); q.set('#4d3421').lerp(C('#8c623c'), Math.min(1, Math.max(0, (f - .28) * 2))); if (fbm(y * 11 + 4, z * 11 + x * 7) > .66) q.lerp(C('#b48a5a'), .5); return back > .1 ? q.lerp(C(fbm(y * 3, z * 3) > .47 ? '#6d8c33' : '#8a6a3c'), .85) : q; }]);
      const root = (x, y, z) => q.set('#6b442a').lerp(C('#b98757'), fbm(x * 9 + y * 7, z * 9)), roots = 21;
      for (let i = 0; i < roots; i++) { const a = i / roots * TAU + r(-.12, .12), l = r(1.15, 1.42) * (Math.sin(a) < -.55 ? .78 : 1) * (i % 4 ? 1 : 1.17), k = r(.055, .105) * (i % 3 ? .8 : 1.15), wind = r(-.25, .25), pts = [0, .22, .46, .72, .9, 1].map((u, j) => { const b = a + wind * Math.sin(u * 4 + i), d = Math.max(.12, u * l); return arr(put(-.36 - .1 * Math.sin(u * Math.PI) - (j > 3 ? r(-.03, .16) : 0) + .08 * u, Math.max(.06, 1.12 + Math.sin(b) * d), Math.cos(b) * d)); }); parts.push([twig(pts, k, .012, 8), root]);
        for (let j = 0; j < 3; j++) { const u = 2 + j % 3, p = pts[u], b = a + r(-1, 1), e = [p[0] + side.x * Math.cos(b) * .3 - dir.x * r(0, .14), Math.max(g0 + .05, p[1] + Math.sin(b) * .28 - .05), p[2] + side.z * Math.cos(b) * .3 - dir.z * r(0, .14)], h = p.map((v, o) => (v + e[o]) / 2 + (o === 1 ? .03 : 0)); parts.push([twig([p, h, e], .022, .004, 5), root]); } }
      parts.push([lumpy(new THREE.SphereGeometry(.42, 22, 16), .22, 2.6, 4).scale(.6, 1, 1).rotateY(-Math.atan2(dir.z, dir.x)).translate(...arr(put(-.3, 1.2, 0))), root]);
      for (let i = 0; i < 15; i++) { const a = r(0, TAU), d = r(.4, 1.1), s = r(.03, .085), p = put(-.36, 1.08 + Math.sin(a) * d * .9, Math.cos(a) * d); parts.push([lumpy(new THREE.IcosahedronGeometry(s, 2), .3, 9, i).translate(p.x, p.y, p.z), i % 2 ? '#8f8573' : '#756b5d']); }
      // the bare earth where it stood, and what has crumbled off it
      const rings = 9, seg = 40, ep = [], ei = [], pit = (s, w) => { const d = Math.hypot((s + 1.02) / .92, w / 1.5) + (fbm(s * 2, w * 2 + 4) - .5) * .34; return .02 + .11 * Math.exp(-(((d - .86) / .15) ** 2)) - .09 * ease((d - .98) / .14); }; for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) { const k = i / rings * 1.12, a = j / seg * TAU, s = -1.02 + Math.cos(a) * .92 * k, w = Math.sin(a) * 1.5 * k, [x, z] = spot(s, w); ep.push(x, g(x, z) + pit(s, w), z); if (i < rings) { const A = i * seg + j, B = i * seg + (j + 1) % seg; ei.push(A, A + seg, B, B, A + seg, B + seg); } }
      const earth = new THREE.BufferGeometry(); earth.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3)); earth.setIndex(ei); earth.computeVertexNormals(); parts.push([earth, (x, y, z) => q.set('#38271c').lerp(C('#74512f'), Math.min(1, fbm(x * 4, z * 4) * .6 + Math.max(0, (y - g(x, z)) * 4)))]);
      for (let i = 0; i < 70; i++) { const [x, z] = i < 48 ? spot(-1.02 + r(-1, .7), r(-1.6, 1.6)) : spot(GAP + r(-1.1, .9), r(-.8, .8)), s = r(.014, i < 48 ? .06 : .03); parts.push([lumpy(new THREE.IcosahedronGeometry(s, 1), .3, 20, i).scale(1.2, .75, 1).translate(x, g(x, z) + s * .3 + (i < 48 ? .03 : 0), z), i % 3 ? '#6a4a30' : '#4c3323']); }
      group.add(mesh(parts, 'fallen spruce', true));
    },
    start(p, x, z) { const from = Math.hypot(ends[0].x - x, ends[0].z - z) < Math.hypot(ends[1].x - x, ends[1].z - z) ? ends[0] : ends[1]; run = {from, to: ends[from === ends[0] ? 1 : 0], x, z, paw: 0}; },
    update(t, dt, reduced) {
      const {from, to} = run, long = OFF[0] + OFF[1], crawl = long / PACE + .5, out = DUCK + crawl, dx = to.x - from.x, dz = to.z - from.z, yaw = Math.atan2(dx, dz), cue = (when, name, level) => { if (t >= when && t - dt < when) c.cue(name, level); };
      if (t > out + SHAKE + .35) return null; const duck = ease(t / DUCK), u = part(t, DUCK, out), s = u + Math.sin(u * TAU) * -.035, x0 = mix(run.x, from.x, duck), z0 = mix(run.z, from.z, duck); at.x = mix(x0, to.x, s); at.z = mix(z0, to.z, s);
      if (t > DUCK && t < out) { const paw = Math.floor(t * 9 / Math.PI); if (paw !== run.paw) { run.paw = paw; c.cue('pat', .5); } } cue(DUCK + crawl * .3, 'rustle', .5); cue(DUCK + crawl * .55, 'sniff', .7); cue(out + .45, 'shake', .9);
      if (t - dt < DUCK + crawl * .5 && t >= DUCK + crawl * .5 && !reduced) c.puff?.(gx, gz);
      const q = t - out, look = {x: 2 * gx - at.x, z: 2 * gz - at.z, up: .25}, tight = mix(.7, 1.2, ease(t / 1.2)) - .3 * ease((t - out + .6) / 1.2) * (to.side > 0); if (q > 0) return {state: reduced ? {} : trick('logout', Math.min(1, q / SHAKE)), yaw: yaw + (to.side > 0 ? Math.PI : 0) * ease(q / .7) * .9, pos: at, look, tight};
      return {state: trick('logwalk', duck), yaw, pos: at, look, tight};
    },
    stop() { run = null; },
    idle(dt, time, pos) { if (!run) place.stand = Math.hypot(ends[0].x - pos.x, ends[0].z - pos.z) < Math.hypot(ends[1].x - pos.x, ends[1].z - pos.z) ? ends[0] : ends[1]; },
    renew() {},
    get now() { return {at, stand: place.stand}; },
  };
}
