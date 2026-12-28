/* A raspberry as a present for the ants, a friend's thank-you: she lays it down beside the hill where she likes. One ant
   finds it, then others turn off their road, or come out of the hill when they are called; each takes one bead between its jaws and carries it up into the hill, on a way
   that is trodden more and more. Whoever has been home comes back for another, until nothing is left. None walks faster than
   GO, none walks through the berry, and on the way each keeps to its side and its distance. */
import {THREE} from '../../../scene/materials.js';
import {reach} from '../textures.js';
import {TAU, ease} from './common.js';

export const BEADS = 34;
/** Where bead `k` sits on the berry, its foot at the origin. */
export const bead = k => { const v = 1 - (k + .5) / BEADS * 1.75, r = Math.sqrt(Math.max(0, 1 - v * v)), a = k * 2.4; return [Math.cos(a) * r * .034, .04 + v * .036, Math.sin(a) * r * .034]; };
export const beadRed = k => ['#c2263f', '#a81c36', '#d13a52', '#b5213a'][k * 7 % 4];

const WALK = .28, SIZE = 1.35, SLOTS = 8, AT = .108, RING = .175, LANE = .042, GAP = .125, HIRE = [.3, 1.7, 2.5, 3.1, 3.6], EVERY = .38;
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** h: {hx, hz, high(x, z), ants, holes, dismiss(ant), group}. */
export function createFeast({hx, hz, high, ants, holes, dismiss, group}) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color(), one = new THREE.Vector3(1, 1, 1);
  let GO = WALK, brisk = 1, may = Infinity, on = false, t = 0, B = null, L = 0, line = [], hired = 0, claimed = 0, home = 0, next = 0, taken = [], slots = [], lastHome = 9, lastOut = 9, foot = 0, trod = 0, avoid = null, late = 0;
  const red = reach(new THREE.MeshStandardMaterial({roughness: .34, metalness: 0})), beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.0155 * SIZE, 14, 10), red, BEADS), core = new THREE.Mesh(new THREE.SphereGeometry(.0315 * SIZE, 14, 10), reach(new THREE.MeshStandardMaterial({color: '#5e0f1f', roughness: .6})));
  beads.name = 'beads of the raspberry'; core.name = 'inside the raspberry'; beads.frustumCulled = false; beads.receiveShadow = core.receiveShadow = true; for (let k = 0; k < BEADS; k++) beads.setColorAt(k, c.set(beadRed(k)));
  // the way they tread: a pale strip on the ground, from the berry to the foot of the hill
  const N = 40, strip = new THREE.BufferGeometry(); strip.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 5 * 3), 3)); strip.setAttribute('soft', new THREE.BufferAttribute(new Float32Array((N + 1) * 5), 1)); { const idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; idx.push(a, a + 1, b, a + 1, b + 1, b); } strip.setIndex(idx); }
  const way = new THREE.Mesh(strip, new THREE.ShaderMaterial({name: 'the way they tread', transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: {k: {value: 0}}, vertexShader: 'attribute float soft;varying float vS;varying vec3 vP;void main(){vS=soft;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float vS;varying vec3 vP;uniform float k;void main(){float g=fract(sin(dot(floor(vP.xz*70.),vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(mix(vec3(.46,.33,.17),vec3(.60,.46,.26),g),smoothstep(0.,.85,vS)*k*(.86+.14*g));}'})); way.name = 'the way they tread'; way.frustumCulled = false;
  group.add(beads, core, way); beads.visible = core.visible = way.visible = false;

  /** The way between the hole and the berry: points every few centimetres, `d` metres from the hole over hill and ground. */
  function lay(hole) {
    const dx = B.x - hx, dz = B.z - hz, r = Math.hypot(dx, dz), ux = dx / r, uz = dz / r, [ox, oz] = hole, P = (k, side) => new THREE.Vector3(hx + ox + (B.x - ux * RING - hx - ox) * k - uz * side, 0, hz + oz + (B.z - uz * RING - hz - oz) * k + ux * side);
    const curve = new THREE.CatmullRomCurve3([P(0, 0), P(.3, .05), P(.62, -.06), P(.85, .02), P(1, 0)]), pts = curve.getSpacedPoints(110); line = []; L = 0;
    pts.forEach((p, i) => { const y = high(p.x, p.z), a = line[i - 1]; if (a) L += Math.hypot(p.x - a.x, y - a.y, p.z - a.z); line.push({x: p.x, y, z: p.z, d: L}); }); foot = line.find(p => Math.hypot(p.x - hx, p.z - hz) > .8)?.d || 0;
    const pos = strip.attributes.position, soft = strip.attributes.soft; for (let i = 0; i <= N; i++) { const o = on3(foot - .06 + (L + .05 - foot + .06) * i / N, 0, {}); for (let j = 0; j < 5; j++) { const w = (j / 2 - 1) * (.105 + .02 * Math.sin(i * 1.7) + (i > N - 5 ? .02 * (i - N + 5) : 0)), x = o.x - o.dz * w, z = o.z + o.dx * w; pos.setXYZ(i * 5 + j, x, high(x, z) + .002, z); soft.setX(i * 5 + j, (j === 0 || j === 4 ? 0 : j === 2 ? 1 : .8) * Math.min(1, i / 3, (N - i) / 2)); } } pos.needsUpdate = soft.needsUpdate = true;
  }
  /** `d` metres along the way, `side` metres beside it (to the right of one who comes from the hole), into `o`. */
  function on3(d, side, o) { let i = 0, j = line.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (line[k].d > d) j = k; else i = k; } const a = line[i], b = line[j], f = Math.max(-.5, Math.min(1.5, (d - a.d) / (b.d - a.d || 1))), l = Math.hypot(b.x - a.x, b.z - a.z) || 1; o.dx = (b.x - a.x) / l; o.dz = (b.z - a.z) / l; o.x = a.x + (b.x - a.x) * f - o.dz * side; o.z = a.z + (b.z - a.z) * f + o.dx * side; return o; }
  const crosses = (a, x, z) => { if (!avoid) return false; const dx = x - a.x, dz = z - a.z, k = Math.max(0, Math.min(1, ((avoid.x - a.x) * dx + (avoid.z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a.x + dx * k - avoid.x, a.z + dz * k - avoid.z) < avoid.r; };
  /** The next one: an ant that passes close by turns off its road; if none does, one comes out of the hill. */
  function hire() {
    const free = ants.filter(a => !a.crew && a.out && !a.held), by = free.map(a => [Math.hypot(a.x - B.x, a.z - B.z), a]).filter(([d, a]) => d < 1.15 && Math.hypot(a.x - hx, a.z - hz) > .84 && !crosses(a, B.x, B.z)).sort((a, b) => a[0] - b[0])[0]?.[1], inside = by ? null : free.filter(a => a.at < .2).sort((a, b) => a.at - b.at)[0];
    if (!by && !inside) return false; const a = by || inside; a.crew = {mode: by ? 'come' : 'in', wait: 0, d: 0, r: 0, ang: 0, bead: -1, first: hired === 0}; hired++; claimed++; return true;
  }
  const slotFor = ang => { let best = -1, bd = 99; for (let i = 0; i < SLOTS; i++) if (!slots[i]) { const d = Math.abs(turn(ang, i / SLOTS * TAU)); if (d < bd) { bd = d; best = i; } } return best; };
  /** The bead that an ant takes: from the top down, and rather one on its own side. */
  function choose(ang) { let best = -1, cost = 1e9; for (let k = 0; k < BEADS; k++) if (!taken[k]) { const [x, y, z] = bead(k), d = Math.abs(turn(ang, Math.atan2(x, z))) * .35 - y * 60; if (d < cost) { cost = d; best = k; } } if (best >= 0) taken[best] = {k: 0}; return best; }
  /** One step of the ant `a`; writes where it is into `o`: x, z, yaw, up, tip (how far it rears up), size, busy. */
  function step(a, dt, time, o) {
    const w = a.crew, go = GO * dt; o.up = 0; o.tip = 0; o.size = a.size; o.busy = 1; let x = a.x, z = a.z, yaw = a.yaw;
    if (w.mode === 'come') { const ang = Math.atan2(a.x - B.x, a.z - B.z), tx = B.x + Math.sin(ang) * RING, tz = B.z + Math.cos(ang) * RING, d = Math.hypot(tx - a.x, tz - a.z), k = Math.min(1, go * 1.15 / (d || 1)), sway = Math.sin(time * 3.1 + a.seed * 3) * .5 * Math.min(1, d * 2); yaw = Math.atan2(tx - a.x, tz - a.z) + sway; x = a.x + (tx - a.x) * k + Math.cos(yaw) * sway * go * .3; z = a.z + (tz - a.z) * k - Math.sin(yaw) * sway * go * .3; if (k === 1) { w.mode = 'round'; w.ang = ang; w.r = RING; w.slot = undefined; } }
    if (w.mode === 'round') { // round the berry to a free place
      if (w.slot === undefined) { const i = slotFor(w.ang); if (i >= 0) { slots[i] = a; w.slot = i; } } if (w.slot !== undefined) { const to = w.slot / SLOTS * TAU, d = turn(w.ang, to), k = Math.min(Math.abs(d), go / RING); w.ang += Math.sign(d) * k; w.r = Math.min(RING + .06, (w.r || RING) + go * .5); yaw = w.ang + Math.sign(d) * Math.PI / 2; if (Math.abs(d) < .02) w.mode = 'near'; } else o.busy = .4;
      x = B.x + Math.sin(w.ang) * w.r; z = B.z + Math.cos(w.ang) * w.r;
    } else if (w.mode === 'near') { w.r = Math.max(AT, w.r - go * .8); yaw = w.ang + Math.PI; x = B.x + Math.sin(w.ang) * w.r; z = B.z + Math.cos(w.ang) * w.r; if (w.r <= AT) { w.mode = 'feed'; w.wait = Math.max(.5, (w.first ? 1.7 : .75 + (a.seed % 1) * .5) / brisk); w.bead = -1; if (taken.every(Boolean)) { w.mode = 'sniff'; w.wait = 1.3; } } }
    else if (w.mode === 'feed') { w.wait -= dt; o.tip = .34 * ease(Math.min(1, (1.2 - w.wait) * 4)); o.busy = .5; yaw = w.ang + Math.PI + Math.sin(time * 9 + a.seed) * .12; if (w.wait < .45 && w.bead < 0) { w.bead = choose(w.ang); if (w.bead < 0) { w.mode = 'sniff'; w.wait = 1.2; } } if (w.bead >= 0) taken[w.bead].k = Math.min(1, taken[w.bead].k + dt / .4); if (w.wait <= 0) { w.mode = 'back'; w.first = false; } }
    else if (w.mode === 'sniff') { w.wait -= dt; yaw = w.ang + Math.PI + Math.sin(time * 4 + a.seed) * .7; if (w.wait <= 0) w.mode = 'back'; }
    else if (w.mode === 'back') { // away from the berry and round it to where the way begins
      if (w.r < RING) { w.r = Math.min(RING, w.r + go * .8); yaw = w.r < RING * .8 ? w.ang + Math.PI : w.ang; if (w.r >= RING) { slots[w.slot] = null; w.slot = undefined; } } else { const to = Math.atan2(hx - B.x, hz - B.z), d = turn(w.ang, to), k = Math.min(Math.abs(d), go / RING); w.ang += Math.sign(d) * k; yaw = w.ang + Math.sign(d) * Math.PI / 2; if (Math.abs(d) < .03) { if (lastHome < L - GAP) { w.mode = 'home'; w.d = L; lastHome = L; } else o.busy = .3; } }
      x = B.x + Math.sin(w.ang) * w.r; z = B.z + Math.cos(w.ang) * w.r;
    }
    if (w.mode === 'home') { w.d -= go; const p = on3(w.d, -LANE * Math.min(1, (L - w.d) * 8, w.d * 6) + Math.sin(a.seed * 5 + w.d * 9) * .006, o); x = p.x; z = p.z; yaw = Math.atan2(-p.dx, -p.dz); o.up = -.075 * ease((.1 - w.d) / .1); o.size *= ease(w.d / .035); if (w.d <= 0) { if (w.bead >= 0) { taken[w.bead].home = true; home++; } w.bead = -1; w.mode = 'in'; w.wait = .4 + (a.seed % 1) * .5; if (claimed <= BEADS) claimed++; else { a.crew = null; a.road = 0; a.at = .01; a.dir = 1; a.job = -1; a.held = a.out = false; o.size = 0; } } }
    else if (w.mode === 'in') { w.wait -= dt; o.size = 0; const p = on3(0, 0, o); x = p.x; z = p.z; if (w.wait <= 0 && lastOut > GAP) { w.mode = 'out'; w.d = 0; lastOut = 0; } }
    else if (w.mode === 'out') { w.d += go; const p = on3(w.d, LANE * Math.min(1, (L - w.d) * 8, w.d * 6) + Math.sin(a.seed * 5 + w.d * 9) * .006, o); x = p.x; z = p.z; yaw = Math.atan2(p.dx, p.dz); o.up = -.075 * ease((.1 - w.d) / .1); o.size *= ease(w.d / .035); if (w.d >= L) { w.mode = 'round'; w.ang = Math.atan2(hx - B.x, hz - B.z); w.slot = undefined; w.r = RING; } }
    w.x = x; w.z = z; w.px = (w.px || 0) * Math.exp(-dt * 5); w.pz = (w.pz || 0) * Math.exp(-dt * 5); o.x = x + w.px; o.z = z + w.pz; o.yaw = yaw; return o;
  }
  /** Two that meet make room for each other, and nobody is pushed into the berry. */
  function room(dt) {
    const crew = ants.filter(a => a.crew && a.crew.mode !== 'in' && a.crew.x !== undefined), k = Math.min(1, dt * 9); for (let i = 0; i < crew.length; i++) for (let j = i + 1; j < crew.length; j++) { const a = crew[i].crew, b = crew[j].crew, dx = b.x + (b.px || 0) - a.x - (a.px || 0), dz = b.z + (b.pz || 0) - a.z - (a.pz || 0), d = Math.hypot(dx, dz) || .001, short = .078 - d; if (short <= 0) continue; const p = short * .5 * k / d; if (a.mode !== 'feed') { a.px = (a.px || 0) - dx * p; a.pz = (a.pz || 0) - dz * p; } if (b.mode !== 'feed') { b.px = (b.px || 0) + dx * p; b.pz = (b.pz || 0) + dz * p; } }
    if (taken.every(Boolean)) return; for (const {crew: a} of crew) { const x = a.x + (a.px || 0) - B.x, z = a.z + (a.pz || 0) - B.z, d = Math.hypot(x, z) || .001; if (d < AT) { a.px = (a.px || 0) + x / d * (AT - d); a.pz = (a.pz || 0) + z / d * (AT - d); } }
  }
  /** Bead `k` is carried: right before the jaws of its ant, whose matrix is `at`. */
  function carry(k, at, from) { v.set(0, .021, .047).applyMatrix4(at); const [x, y, z] = bead(k); if (from < 1) { s.set(B.x + x * SIZE, B.y + y * SIZE, B.z + z * SIZE); v.lerpVectors(s, v, ease(from)); v.y += Math.sin(from * Math.PI) * .02; } }
  return {
    SIZE, way,
    /** Lays the berry at (x, z). `room`: {x, z, r} where no ant may walk, because someone lies there. `pace`: how much faster than usual they
        are; `alone`: after the first one only as many come as are called(). */
    start(x, z, room = null, {pace = 1, alone = false} = {}) {
      this.stop(); on = true; brisk = pace; GO = WALK * pace; may = alone ? 1 : Infinity; t = 0; avoid = room; B = {x, z, y: high(x, z) - .004}; const a = Math.atan2(x - hx, z - hz); hired = claimed = home = 0; next = 0; taken = Array(BEADS).fill(null); slots = Array(SLOTS).fill(null); lastHome = lastOut = 9; trod = 0; way.material.uniforms.k.value = 0;
      lay([...holes].sort((p, q) => Math.abs(turn(a, Math.atan2(p[0], p[1]))) - Math.abs(turn(a, Math.atan2(q[0], q[1]))))[0]); beads.visible = core.visible = way.visible = true;
    },
    called(n) { may = Math.max(may, hired) + n; next = Math.max(next, 1); late = t; },
    stop() { if (!on) return; on = false; for (const a of ants) if (a.crew) { a.crew = null; dismiss(a); } beads.visible = core.visible = way.visible = false; },
    get on() { return on; }, get left() { return on ? BEADS - taken.filter(Boolean).length : 0; }, get home() { return home; }, get time() { return t; }, get done() { return on && home >= BEADS && !ants.some(a => a.crew); }, get line() { return line; }, get at() { return B; }, crew: () => ants.filter(a => a.crew), step,
    /** Once in every picture, before the ants walk. */
    begin(dt) { if (!on) return; t += dt; lastHome = 9; for (const a of ants) if (a.crew?.mode === 'home') lastHome = Math.min(9, lastHome === 9 ? a.crew.d : Math.max(lastHome, a.crew.d)); if (lastHome === 9) lastHome = -9; lastOut += GO * dt; const due = may < Infinity && next ? late : next < HIRE.length ? HIRE[next] : HIRE[HIRE.length - 1] + (next - HIRE.length + 1) * EVERY; if (claimed <= BEADS && hired < may && t > due && hire()) { next++; late = t + .1; } trod += (Math.min(1, home / 14) - trod) * Math.min(1, dt * .8); way.material.uniforms.k.value = .72 * trod; },
    /** Once in every picture, after the ants have walked. `at(ant, out)`: the matrix an ant is drawn with. */
    end(at) {
      if (!on) return; room(1 / 60); const free = taken.filter(x => !x).length, whole = free / BEADS;
      for (let k = 0; k < BEADS; k++) { const b = taken[k]; if (!b) { const [x, y, z] = bead(k); m.makeTranslation(B.x + x * SIZE, B.y + y * SIZE, B.z + z * SIZE); } else m.makeScale(0, 0, 0); beads.setMatrixAt(k, m); }
      for (const a of ants) if (a.crew?.bead >= 0) { const k = a.crew.bead, size = at(a, m); carry(k, m, taken[k].k); beads.setMatrixAt(k, m.compose(v, q.identity(), size > .3 ? one : s.setScalar(Math.max(1e-4, size / .3)))); }
      beads.instanceMatrix.needsUpdate = true; core.visible = whole > .1; const h = Math.min(1, whole * 1.25); core.position.set(B.x, B.y + (.006 + .034 * h) * SIZE, B.z); core.scale.set(.94, Math.max(.05, h), .94);
    },
    dispose() { this.stop(); },
  };
}
