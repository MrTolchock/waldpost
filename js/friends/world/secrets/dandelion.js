/* Dandelion clocks in the grass near the den. Fuchs breathes in and blows: the seeds let go one after another, the wind takes them
   up and away over the grass, and they sink. The bare stalk stays until he is back another time. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, mesh, part, trick, twig} from './common.js';
import {reach} from '../textures.js';
import {rng} from '../noise.js';

const CLOCKS = [[0, 0, .8], [1.0, .3, .66], [-.95, .5, .7], [.35, -1.0, .82], [-.6, -.85, .6], [.45, 1.1, .56]], SEEDS = 96, BLOW = [1.8, 3.0], LONG = 6.6, FLIGHT = 11;

function seedPicture() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.lineCap = 'round'; g.fillStyle = 'rgba(255,255,255,.012)'; g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(232,226,208,.95)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(64, 112); g.lineTo(64, 62); g.stroke();
  for (let k = 0; k < 19; k++) { const a = (k / 18 - .5) * 2.7, l = 50 + (k % 3) * 4; g.strokeStyle = `rgba(255,255,255,${k % 2 ? .95 : .7})`; g.lineWidth = 1.9; g.beginPath(); g.moveTo(64, 62); g.quadraticCurveTo(64 + Math.sin(a) * l * .5, 62 - Math.cos(a) * l * .42, 64 + Math.sin(a) * l, 62 - Math.cos(a) * l * .9 - 4); g.stroke(); }
  g.fillStyle = '#7a5a34'; g.beginPath(); g.ellipse(64, 116, 4.5, 11, 0, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

export function dandelions(c, AT = [-2.6, 5.4]) {
  const R = rng(66), places = CLOCKS.map(([dx, dz, h]) => ({x: AT[0] + dx, z: AT[1] + dz, h, up: h, bare: false, grown: 1, since: 0})), seeds = []; let heads = null, run = null;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), to = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), spin = new THREE.Quaternion();
  const top = p => c.groundY(p.x, p.z) + p.h;
  function set(i, k = 1) { const o = seeds[i]; m.compose(o.at, o.q, s.setScalar(Math.max(1e-4, k))); heads.setMatrixAt(i, m); }
  function dress(p, k) { for (const o of seeds) if (o.p === p) { o.fly = -1; o.at.set(p.x, top(p), p.z).addScaledVector(o.dir, .022); o.q.copy(o.home); set(o.i, k * o.size); } heads.instanceMatrix.needsUpdate = true; }
  return {
    kind: 'clock', reach: .72, size: .45, at: AT, places,
    build(group) {
      const g = [new THREE.PlaneGeometry(.165, .185).translate(0, .082, 0), new THREE.PlaneGeometry(.165, .185).translate(0, .082, 0).rotateY(Math.PI / 2)], pos = [], uv = [], nor = [], idx = [];
      for (const [k, a] of g.entries()) { pos.push(...a.attributes.position.array); uv.push(...a.attributes.uv.array); for (let i = 0; i < 4; i++) nor.push(0, 1, 0); idx.push(...[...a.index.array].map(n => n + k * 4)); }
      const card = new THREE.BufferGeometry(); card.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); card.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); card.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); card.setIndex(idx);
      const stuff = reach(new THREE.MeshLambertMaterial({map: seedPicture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: .03})); stuff.name = 'dandelion seeds'; stuff.color.setScalar(1.3);
      heads = new THREE.InstancedMesh(card, stuff, places.length * SEEDS); heads.name = 'dandelion seeds'; heads.frustumCulled = false; group.add(heads);
      const stalks = [];
      for (const [k, p] of places.entries()) {
        const y = c.groundY(p.x, p.z), lean = (R() - .5) * .16; stalks.push([twig([[p.x - lean, y - .04, p.z], [p.x - lean * .4, y + p.h * .5, p.z + .02], [p.x, y + p.h, p.z]], .014, .01), '#a9b27a'], [new THREE.SphereGeometry(.03, 10, 8).scale(1, .75, 1).translate(p.x, y + p.h - .004, p.z), '#c9b98a']);
        for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + k, l = .2 + R() * .1, w = .03; const f = new THREE.PlaneGeometry(w, l, 2, 5).rotateX(-Math.PI / 2).translate(0, 0, l / 2), fp = f.attributes.position; for (let i = 0; i < fp.count; i++) { const z = fp.getZ(i) / l; fp.setX(i, fp.getX(i) * (.5 + 1.3 * z) * (Math.round(z * 5) % 2 ? 1.5 : .9)); fp.setY(i, .1 * Math.sin(z * 2.6)); } f.computeVertexNormals(); stalks.push([f.rotateY(a).translate(p.x - lean, y + .01, p.z), '#5f7f36']); }
        for (let i = 0; i < SEEDS; i++) { const up = 1 - 1.86 * (i + .5) / SEEDS, a = i * 2.39996 + k, r = Math.sqrt(1 - up * up), dir = new THREE.Vector3(Math.cos(a) * r, up, Math.sin(a) * r); seeds.push({i: seeds.length, p, dir, home: new THREE.Quaternion().setFromUnitVectors(Y, dir).multiply(spin.setFromAxisAngle(Y, i * 1.7)), q: new THREE.Quaternion(), at: new THREE.Vector3(), v: new THREE.Vector3(), fly: -1, r: R(), size: .9 + R() * .2}); }
      }
      group.add(mesh(stalks, 'dandelion stalks')); for (const p of places) dress(p, 1);
    },
    start(p, x, z) { const l = Math.hypot(p.x - x, p.z - z) || 1; run = {p, dx: (p.x - x) / l, dz: (p.z - z) / l, blown: false, x: p.x, z: p.z, n: 0}; },
    update(t, dt, reduced) {
      if (t > (reduced ? 2.5 : LONG)) return null; const yaw = Math.atan2(run.dx, run.dz);
      if (t > .95 && !run.inhaled) { run.inhaled = true; c.cue('inhale'); }   // he fills his cheeks, then blows for as long as the seeds fly up
      if (t > BLOW[0] && !run.blown) { run.blown = true; run.p.bare = run.p.off = true; run.p.since = 0; c.cue('blow');
        for (const o of seeds) if (o.p === run.p) { const early = .5 - .5 * (o.dir.x * run.dx + o.dir.z * run.dz), wait = Math.min(1, early * .45 + o.r * .55); o.fly = 0; o.wait = reduced ? 0 : wait * (BLOW[1] - BLOW[0]); const push = 1.5 + o.r * 1.6; o.v.set(run.dx * push + o.dir.x * .5, .35 + o.dir.y * .5 + o.r * .3, run.dz * push + o.dir.z * .5); } }
      // the child looks after them a little way
      const far = ease(part(t, 2, 5)); return {state: trick('blow', reduced ? .7 : t / LONG), yaw: yaw + .5 * far, look: {x: run.p.x + run.dx * 1.6 * far + 1.4 * far, z: run.p.z + run.dz * far, up: .7 * far}, tight: 1 - .7 * far};
    },
    stop() { run = null; },
    idle(dt, time, pos) {
      let moved = false; const wind = .62 + .3 * Math.sin(time * .5);
      for (const o of seeds) { if (o.fly < 0) continue; o.fly += dt; const f = o.fly - o.wait; if (f < 0) continue; moved = true; if (f > FLIGHT) { o.fly = -1; set(o.i, 0); continue; }
        const k = Math.min(1, dt * 1.5), n = o.i * 1.37; o.v.x += (wind + Math.sin(time * 1.1 + n) * .3 - o.v.x) * k; o.v.z += (-.16 + Math.cos(time * .9 + n * 1.3) * .3 - o.v.z) * k; o.v.y += ((f < 2.6 ? .34 : f < 6 ? .06 : -.17) + Math.sin(time * 1.6 + n) * .16 - o.v.y) * k;
        o.at.addScaledVector(o.v, dt); const floor = c.groundY(o.at.x, o.at.z) + .02; if (o.at.y < floor) { o.at.y = floor; o.v.multiplyScalar(.2); }
        to.setFromAxisAngle(v.set(Math.cos(n), 0, Math.sin(n)), Math.sin(time * 1.4 + n) * .35); o.q.slerp(to, Math.min(1, dt * 2)); set(o.i, o.size * (1 - ease((f - FLIGHT + 2.5) / 2.5))); }
      for (const p of places) if (p.bare) { p.since += dt; if (p.since > 14 && Math.hypot(p.x - pos.x, p.z - pos.z) > 20) { p.bare = p.off = false; dress(p, 1); } }
      if (moved) heads.instanceMatrix.needsUpdate = true;
    },
    renew() { for (const p of places) if (p.bare) { p.bare = p.off = false; dress(p, 1); } },
  };
}
