/* The bulrush (Typha latifolia, Breitblättriger Rohrkolben) beside the Steg. Its brown cobs are full of tiny woolly seeds.
   Fuchs touches one with one paw and it begins to come apart; then he shakes the stalks, two more cobs burst, and a cloud
   of white wool drifts away over the swamp. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, lumpy, mesh, part, trick, twig} from './common.js';
import {reach} from '../textures.js';
import {fbm, rng} from '../noise.js';

const SEEDS = 150, T = {bursts: [1.12, 3.9, 4.45], end: 7.6}, FLIGHT = 12;
// the stalks: [x, z, height, lean, ripe: this one may burst]
const STALKS = [[-.12, .1, 1.62, -.05, 0], [.1, .2, 1.4, .06, 1], [.08, -.12, 1.88, .05, 2], [-.32, -.2, 1.72, -.12, -1], [.36, -.05, 1.55, .13, -1], [.3, -.38, 1.95, .1, -1], [-.05, -.42, 1.8, -.03, -1]];

function wool() {
  const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,252,242,.62)'; g.lineWidth = 1.2;
  for (let k = 0; k < 26; k++) { const a = -Math.PI / 2 + (k / 25 - .5) * 3.6, l = 21 + (k * 7 % 5) * 1.9; g.beginPath(); g.moveTo(32, 40); g.quadraticCurveTo(32 + Math.cos(a) * l * .5 + 2, 40 + Math.sin(a) * l * .6, 32 + Math.cos(a) * l, 40 + Math.sin(a) * l); g.stroke(); }
  const r = g.createRadialGradient(32, 34, 0, 32, 34, 22); r.addColorStop(0, 'rgba(255,250,236,.7)'); r.addColorStop(1, 'rgba(255,250,236,0)'); g.fillStyle = r; g.fillRect(0, 0, S, S); g.fillStyle = '#8a6a40'; g.beginPath(); g.ellipse(32, 45, 1.6, 5, 0, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function bulrushes(c, AT = [-36.05, 70.1]) {
  const T0 = c.world.terrain, still = T0.stillLevel(...AT), y0 = Math.max(T0.ground(...AT), still === still ? still - .12 : -9), stand = {x: -37.3, z: 70.4}, place = {x: AT[0], z: AT[1], up: 1.2, stand, touch: [[AT[0], y0 + 1.45, AT[1], .75], [AT[0], y0 + .7, AT[1], .5]]}, R = rng(83), tops = [], seeds = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(); let cards = null, run = null, tuft = null, shaken = 0, shook = 0, bare = false;
  const set = (o, k) => cards.setMatrixAt(o.i, m.compose(o.at, q.setFromEuler(e.set(o.turn, o.yaw, o.turn * .6)), s.setScalar(Math.max(1e-4, k))));
  function burst(n, reduced) { const top = tops.find(t => t.ripe === n); top.open = true; c.cue(n ? 'bush' : 'rustle', n ? .8 : .6); if (reduced) return; let k = 0; for (const o of seeds) if (o.n === n) { const a = R() * TAU, up = R(); o.fly = 0; o.wait = (k++ / SEEDS) * 1.5 * R(); o.at.copy(top.at).add(s.set(Math.cos(a) * .05, (up - .5) * .22, Math.sin(a) * .05)); o.v.set(Math.cos(a) * (.25 + R() * .7) + .2, .15 + R() * .7, Math.sin(a) * (.25 + R() * .7)); } }
  function whole() { bare = false; for (const t of tops) { t.open = false; t.k = 0; } if (cards) { for (const o of seeds) { o.fly = -1; set(o, 0); } cards.instanceMatrix.needsUpdate = true; } }
  return {
    kind: 'cattail', reach: .6, size: .9, at: AT, places: [place],
    build(group) {
      tuft = new THREE.Group(); tuft.position.set(AT[0], y0, AT[1]); group.add(tuft); const green = ['#6f8a3c', '#839a48', '#5d7834', '#94a052'], blades = [], C = new THREE.Color();
      // long flat blades, a few of them bent over
      for (let k = 0; k < 46; k++) { const a = R() * TAU, d = Math.sqrt(R()) * .46, h = 1.05 + R() * .85, lean = .1 + R() * .28, w = .013 + R() * .009, bend = R() < .22 ? 1 : 0, g = new THREE.PlaneGeometry(1, 1, 2, 12), p = g.attributes.position, yaw = R() * TAU, out = a + (R() - .5); for (let i = 0; i < p.count; i++) { const u = p.getY(i) + .5, x = p.getX(i) * 2, wide = w * (1 - u ** 3) + .002, off = lean * u * u * h * (1 + bend * 1.4 * Math.max(0, u - .55)), y = h * (u - bend * .75 * Math.max(0, u - .6) ** 1.35); p.setXYZ(i, Math.cos(a) * d + Math.cos(out) * off + Math.cos(yaw) * x * wide, y - .08, Math.sin(a) * d + Math.sin(out) * off + Math.sin(yaw) * x * wide); } g.computeVertexNormals(); const tone = green[k % 4]; blades.push([g, (x, y) => C.set(tone).lerp(new THREE.Color('#b79a5a'), Math.max(0, Math.min(.8, (y / h - .72) * 2.4))).multiplyScalar(.6 + .5 * Math.min(1, y))]); }
      tuft.add(mesh(blades, 'bulrush leaves', true));
      for (const [x, z, h, lean, ripe] of STALKS) { const o = new THREE.Group(); o.position.set(x, 0, z); tuft.add(o); o.add(mesh([[twig([[0, -.1, 0], [lean * .3, h * .5, 0], [lean, h, 0]], .011, .008, 7), '#8b9650'], [twig([[lean, h + .16, 0], [lean * 1.05, h + .27, 0], [lean * 1.1, h + .37, 0]], .009, .004, 6), '#b79a62']], 'bulrush stalk', true));
        const cob = mesh([[new THREE.CapsuleGeometry(.041, .2, 6, 18), (px, py, pz) => C.set('#6b3f20').multiplyScalar(.72 + .55 * fbm(px * 130, py * 130 + pz * 130))]], 'cob', true), fluff = mesh([[lumpy(new THREE.SphereGeometry(1, 22, 16), .3, 3.4, ripe + 5).scale(.07, .155, .07), (px, py, pz) => C.set('#efe6cf').multiplyScalar(.75 + .4 * fbm(px * 60, py * 60 + pz * 60))]], 'open cob'); cob.position.set(lean, h + .05, 0); fluff.position.copy(cob.position); fluff.visible = false; o.add(cob, fluff);
        tops.push({o, cob, fluff, ripe, k: 0, open: false, lean, sway: R() * 6, at: new THREE.Vector3(AT[0] + x + lean, y0 + h + .05, AT[1] + z)}); }
      const a = new THREE.PlaneGeometry(.1, .1), b = new THREE.PlaneGeometry(.1, .1).rotateY(Math.PI / 2), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a.attributes.position.array, ...b.attributes.position.array], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({length: 24}, (_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([...a.attributes.uv.array, ...b.attributes.uv.array], 2)); g.setIndex([...a.index.array, ...[...b.index.array].map(n => n + 4)]);
      const stuff = reach(new THREE.MeshLambertMaterial({map: wool(), transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaTest: .02})); stuff.name = 'bulrush wool'; stuff.color.setScalar(1.35); cards = new THREE.InstancedMesh(g, stuff, SEEDS * 3); cards.name = 'bulrush wool'; cards.frustumCulled = false; group.add(cards);
      for (let i = 0; i < SEEDS * 3; i++) { const o = {i, n: Math.floor(i / SEEDS), fly: -1, wait: 0, at: new THREE.Vector3(), v: new THREE.Vector3(), yaw: R() * TAU, turn: 0, size: .7 + R() * .7}; seeds.push(o); set(o, 0); }
    },
    start() { if (bare) whole(); run = {n: 0}; },
    update(t, dt, reduced) {
      if (t > (reduced ? 5 : T.end)) return null; while (run.n < 3 && t > T.bursts[run.n]) { burst(run.n++, reduced); bare = true; } shaken = !reduced && t > 3.6 && t < 5.6 ? 1 : t > T.bursts[0] - .1 && t < T.bursts[0] + .3 ? .5 : 0;
      const far = ease(part(t, 4.6, 6.6)); return {state: trick('poke', reduced ? .6 : t / T.end), yaw: Math.atan2(AT[0] - stand.x, AT[1] - stand.z), look: {x: AT[0] + 1.1 * far, z: AT[1], up: .2 + .35 * far}, tight: 1.25 - .5 * far};
    },
    stop() { run = null; shaken = 0; },
    idle(dt, time, pos, {reduced}) {
      const live = reduced ? 0 : 1; shook += ((run ? shaken : 0) - shook) * Math.min(1, dt * 9); for (const o of tops) { const w = Math.sin(time * 1.3 + o.sway) * .018 + Math.sin(time * 17 + o.sway) * .05 * shook; o.o.rotation.set(w * .6 * live, 0, w * live); o.k += ((o.open ? 1 : 0) - o.k) * Math.min(1, dt * 1.8); o.fluff.visible = o.k > .02; o.fluff.scale.set(.55 + .45 * o.k, .8 + .2 * o.k, .55 + .45 * o.k); o.cob.scale.set(1 - .55 * o.k, 1, 1 - .55 * o.k); }
      let moved = false; for (const o of seeds) { if (o.fly < 0) continue; o.fly += dt; const f = o.fly - o.wait; if (f < 0) continue; moved = true; if (f > FLIGHT) { o.fly = -1; set(o, 0); continue; } const k = Math.min(1, dt * 1.3), n = o.i * 1.37; o.v.x += (.5 + .3 * Math.sin(time * .5) + Math.sin(time * 1.1 + n) * .28 - o.v.x) * k; o.v.z += (-.2 + Math.cos(time * .9 + n * 1.3) * .28 - o.v.z) * k; o.v.y += ((f < 3 ? .2 : f < 7 ? .03 : -.12) + Math.sin(time * 1.5 + n) * .14 - o.v.y) * k; o.at.addScaledVector(o.v, dt); const floor = c.groundY(o.at.x, o.at.z) + .04, water = T0.stillLevel(o.at.x, o.at.z), low = water === water ? Math.max(floor, water + .03) : floor; if (o.at.y < low) { o.at.y = low; o.v.multiplyScalar(.2); } o.turn = Math.sin(time * 1.2 + n) * .5; set(o, o.size * Math.min(1, f * 4) * (1 - ease((f - FLIGHT + 3) / 3))); }
      if (moved) cards.instanceMatrix.needsUpdate = true; if (bare && !run && Math.hypot(pos.x - AT[0], pos.z - AT[1]) > 18) whole();
    },
    renew() { whole(); },
  };
}
