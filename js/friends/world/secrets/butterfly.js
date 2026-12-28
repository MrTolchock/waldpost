/* Peacock butterflies on a stand of hemp agrimony in the sun. Whoever comes running sees them fly up. Whoever stands quite
   still, as Fuchs does now, may have one sit down on his nose. It opens its wings twice, and goes back to its flowers. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, mesh, part, trick, twig} from './common.js';
import {reach} from '../textures.js';
import {rng} from '../noise.js';

const MANY = 5, T = {off: 1.3, land: 3.6, leave: 7.4, end: 9.0}, S = 256;

/** The right wings of a peacock, seen from above: rust-red, a dark edge, one great eye on each. */
function wings() {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), P = (x, y) => [x * S, (1 - y) * S], path = pts => { g.beginPath(); g.moveTo(...P(...pts[0])); for (let i = 1; i < pts.length; i += 3) g.bezierCurveTo(...P(...pts[i]), ...P(...pts[i + 1]), ...P(...pts[i + 2])); g.closePath(); };
  const fore = [[.02, .5], [.1, .72], [.4, .95], [.86, .97], [.94, .9], [.86, .8], [.88, .7], [.8, .56], [.62, .5], [.5, .47], [.3, .46], [.12, .46], [.02, .5]], hind = [[.02, .5], [.2, .52], [.45, .53], [.62, .5], [.78, .42], [.76, .22], [.6, .12], [.5, .04], [.36, .06], [.28, .1], [.14, .16], [.06, .3], [.02, .5]];
  const eye = (x, y, r, rings) => { for (const [k, col] of rings) { g.fillStyle = col; g.beginPath(); g.ellipse(...P(x, y), r * k * S, r * k * S * .92, 0, 0, TAU); g.fill(); } };
  path(hind); g.save(); g.clip(); g.fillStyle = '#4a2a1c'; g.fillRect(0, 0, S, S); { const [x, y] = P(.24, .4), q = g.createRadialGradient(x, y, 4, x, y, S * .4); q.addColorStop(0, '#7a3a1e'); q.addColorStop(.6, '#8f4121'); q.addColorStop(1, '#3a241b'); g.fillStyle = q; g.fillRect(0, 0, S, S); } eye(.52, .28, .15, [[1.15, '#b9a27a'], [1, '#17120f'], [.7, '#3f62a8'], [.42, '#86a7da'], [.24, '#1a1626']]); g.restore();
  path(fore); g.save(); g.clip(); g.fillStyle = '#a8431d'; g.fillRect(0, 0, S, S); { const q = g.createLinearGradient(...P(.2, .5), ...P(.9, .92)); q.addColorStop(0, '#8c3c1c'); q.addColorStop(.5, '#b84c20'); q.addColorStop(1, '#a5421d'); g.fillStyle = q; g.fillRect(0, 0, S, S); } g.fillStyle = '#1c1512'; for (const [x, y, a, b, r] of [[.38, .8, .1, .05, -.7], [.24, .68, .07, .045, -.7]]) { g.beginPath(); g.ellipse(...P(x, y), a * S, b * S, r, 0, TAU); g.fill(); } g.fillStyle = '#e8c273'; for (const [x, y] of [[.52, .88], [.31, .75]]) { g.beginPath(); g.ellipse(...P(x, y), .045 * S, .04 * S, -.7, 0, TAU); g.fill(); }
  eye(.75, .8, .15, [[1.05, '#e7c987'], [.86, '#7b2d1c'], [.7, '#42518f'], [.4, '#1d1a26']]); g.fillStyle = '#f3ead2'; for (const [x, y] of [[.83, .86], [.86, .78], [.83, .7], [.78, .63]]) { g.beginPath(); g.arc(...P(x, y), .014 * S, 0, TAU); g.fill(); } g.restore();
  g.lineWidth = .022 * S; g.strokeStyle = '#3c2a20'; path(hind); g.stroke(); path(fore); g.stroke(); g.lineWidth = .004 * S; g.strokeStyle = 'rgba(40,20,12,.35)'; for (const [x, y] of [[.9, .9], [.88, .74], [.8, .6], [.72, .4], [.62, .16], [.4, .08]]) { g.beginPath(); g.moveTo(...P(.04, .5)); g.quadraticCurveTo(...P(x * .5, .5 + (y - .5) * .65), ...P(x, y)); g.stroke(); }
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return map;
}

/** Builds peacock butterflies: every call one more, {o: the butterfly, w: its right and its left wing}. */
export function peacock() {
  const stuff = Object.assign(reach(new THREE.MeshLambertMaterial({map: wings(), side: THREE.DoubleSide, alphaTest: .4})), {name: 'peacock wings'}), wing = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(.5, 0, 0).scale(.105, 1, .13), nrm = wing.attributes.normal; for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0); const other = wing.clone().scale(-1, 1, 1);
  return () => { const o = new THREE.Group(), w = [new THREE.Mesh(wing, stuff), new THREE.Mesh(other, stuff)]; w.forEach(q => { q.name = 'peacock wing'; o.add(q); }); o.add(mesh([[new THREE.SphereGeometry(1, 8, 6).scale(.0068, .0068, .02), '#2c1d18'], [new THREE.SphereGeometry(1, 8, 6).scale(.005, .005, .026).translate(0, -.002, .036), '#3a261d'], [new THREE.SphereGeometry(.0062, 8, 6).translate(0, .001, -.024), '#241814'], ...[-1, 1].map(s => [twig([[s * .002, .003, -.028], [s * .014, .016, -.05], [s * .021, .022, -.068]], .0011, .0016, 3), '#1c1411'])], 'peacock body')); return {o, w}; };
}

export function peacocks(c, AT = [-24, 4]) {
  const g = c.groundY, y0 = g(...AT), stand = {x: AT[0] - 1.0, z: AT[1] - .1}, place = {x: AT[0], z: AT[1], up: .7, stand, touch: [[AT[0], y0 + .75, AT[1], .7]]}, R = rng(31), seats = [], list = [], v = new THREE.Vector3(), nose = new THREE.Vector3(); let run = null;
  const seat = b => { const free = seats.filter(s => !list.some(o => o !== b && o.seat === s)); return free[Math.floor(R() * free.length)]; };
  const fly = (b, to, time) => { b.from.copy(b.p); b.to = to; b.t = 0; b.dur = time; b.seat = to === 'nose' ? null : to; b.turn = R() * TAU; };
  return {
    kind: 'butterfly', reach: .5, size: .75, at: AT, places: [place],
    build(group) {
      const pieces = [], pink = ['#c98a9c', '#b87388', '#d6a3af', '#a9657c'];
      for (const [i, [px, pz, tall]] of [[-.26, .1, .95], [.02, -.14, 1.18], [.28, .12, 1.02], [.5, -.14, .84], [-.48, -.16, .8], [.06, .32, .74]].entries()) {
        const f = g(AT[0] + px, AT[1] + pz) - y0, lx = (R() - .5) * .16, lz = (R() - .5) * .1, top = [px + lx, f + tall, pz + lz]; pieces.push([twig([[px, f, pz], [px + lx * .2, f + tall * .5, pz + lz * .3], top], .012, .006, 6), (x, y) => y < .4 ? '#7d4a40' : '#7f7a48']);
        for (let k = 1; k < 7; k++) for (const s of [0, 1]) for (const e of [-.55, 0, .55]) { const u = .1 + k * .115, a = k * 1.57 + s * Math.PI + e; pieces.push([leaf((e ? .15 : .2) * (1.15 - u * .5), .38, -.25).rotateX(-.1).rotateY(a).translate(px + lx * u * u, f + tall * u, pz + lz * u * u), new THREE.Color(['#5f8138', '#6d8f40', '#54752f'][(i + k) % 3]).multiplyScalar(.85 + R() * .3)]); }
        // the head: a loose dome of many small tufts, dusky pink
        for (let k = 0; k < 34; k++) { const a = k * 2.4, r = Math.sqrt(k / 34) * .15, x = top[0] + Math.cos(a) * r, z = top[2] + Math.sin(a) * r, y = top[1] + .065 - r * r * 2.2 + (R() - .5) * .02; if (k % 3 === 0) pieces.push([twig([[top[0], top[1] - .04, top[2]], [(top[0] + x) / 2, (top[1] + y) / 2 - .02, (top[2] + z) / 2], [x, y - .008, z]], .0028, .0016, 3), '#8c5a52']); pieces.push([new THREE.IcosahedronGeometry(.021 + R() * .009, 1).scale(1, .8, 1).translate(x, y, z), new THREE.Color(pink[Math.floor(R() * 4)]).multiplyScalar(.85 + R() * .35)]); }
        seats.push({x: AT[0] + top[0] + .02, y: y0 + top[1] + .092, z: AT[1] + top[2] + .02, yaw: R() * 2 - 1, i}); if (i < 3) seats.push({x: AT[0] + top[0] - .1, y: y0 + top[1] + .06, z: AT[1] + top[2] + .06, yaw: R() * 3, i});
      }
      const plant = mesh(pieces, 'hemp agrimony', true); plant.position.set(AT[0], y0, AT[1]); group.add(plant);
      const make = peacock();
      for (let k = 0; k < MANY; k++) { const {o, w} = make(); o.scale.setScalar(1.75 + R() * .25); group.add(o); const b = {o, w, k, p: new THREE.Vector3(), from: new THREE.Vector3(), to: null, t: 0, dur: 1, seed: R() * 9, wait: 2 + R() * 7, yaw: 0, seat: null}; list.push(b); b.seat = seats[[0, 3, 5, 6, 2][k]] || seat(b); b.p.set(b.seat.x, b.seat.y, b.seat.z); b.yaw = b.seat.yaw; }
    },
    start() { run = {step: 0}; for (const b of list) b.wait = 12; },
    update(t, dt, reduced) {
      if (t > (reduced ? 5 : T.end)) return null; const b = list[0]; run.t = t; if (t > T.off && !run.step) { run.step = 1; run.guest = b; fly(b, 'nose', reduced ? .1 : T.land - T.off); } if (t > T.leave && run.step < 2) { run.step = 2; run.guest = null; fly(b, seat(b), 2.2); }
      return {state: trick('still', reduced ? .6 : t / T.end), yaw: t < T.off - .5 ? 1.35 : t < T.leave ? .42 : 1.0, look: {x: stand.x + .55, z: stand.z + .2, up: -.5}, tight: 1.6};
    },
    stop() { if (run?.guest) fly(run.guest, seat(run.guest), 1.8); run = null; },
    idle(dt, time, pos, {moving, reduced}) {
      const rush = moving && !run && !reduced && Math.hypot(pos.x - AT[0], pos.z - AT[1]) < 1.35;
      for (const b of list) {
        b.wait -= dt; if (b.to === null && (rush && !b.fled || b.wait < 0 && !reduced)) { b.fled = rush; b.wait = 4 + R() * 9; fly(b, seat(b), rush ? 3 + R() * 1.5 : 1.6 + R()); }
        let open = 0, up = 0; if (b.to) { // flutters: up and down, here and there, never straight
          b.t += dt; const u = Math.min(1, b.t / b.dur), k = ease(u), free = Math.sin(u * Math.PI); if (b.to === 'nose') { c.gear.nose?.(nose) || nose.set(stand.x, y0 + 1, stand.z); v.copy(nose); } else v.set(b.to.x, b.to.y, b.to.z); const ox = b.p.x, oz = b.p.z; b.p.lerpVectors(b.from, v, k); b.p.x += free * (.34 * Math.sin(u * 9 + b.turn) + .1 * Math.sin(b.t * 7 + b.seed)); b.p.z += free * (.3 * Math.cos(u * 8 + b.turn) + .1 * Math.sin(b.t * 6)); b.p.y += free * (.34 + .13 * Math.sin(b.t * 8.3 + b.seed) + .05 * Math.sin(b.t * 14));
          const way = Math.atan2(b.p.x - ox, b.p.z - oz) + Math.PI, near = u > .85, want = near ? (b.to === 'nose' ? 0 : b.to.yaw) : way; b.yaw += Math.atan2(Math.sin(want - b.yaw), Math.cos(want - b.yaw)) * Math.min(1, dt * 6); open = reduced ? .3 : .62 + .85 * Math.sin(b.t * 30 + b.seed); up = .25; if (u >= 1) { if (b.to !== 'nose') { b.to = null; b.fled = false; } else { open = -1; up = 0; } }
        }
        if (!b.to || open === -1) { if (b.seat) b.p.set(b.seat.x, b.seat.y, b.seat.z); else { c.gear.nose?.(nose); b.p.copy(nose); } const s = Math.sin(time * (b.seat ? 1.1 : 1.7) + b.seed); open = reduced ? .3 : .12 + 1.2 * ease((s + .35) / 1.1); up = 0; }
        b.o.position.copy(b.p); b.o.rotation.set(up, b.yaw, 0, 'YXZ'); b.w[0].rotation.z = open; b.w[1].rotation.z = -open;
      }
    },
    renew() { for (const b of list) { b.to = null; b.fled = false; b.seat ||= seat(b); b.wait = 3 + R() * 6; } },
  };
}
