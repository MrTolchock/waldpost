/* A charcoal pile, as charcoal burners still build them in the Entlebuch: split logs set up close round a shaft, covered with
   spruce twigs and dark earth, smouldering for days. White smoke is steam from the wet wood; when it turns thin and blue the
   charcoal is done there. Fuchs takes the poker, opens a hole, and the smoke changes. Each time it is the next hole. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, lumpy, mesh, painted, part, trick, twig} from './common.js';
import {canvasTex} from '../textures.js';
import {fbm, rng} from '../noise.js';

const K = [-68.5, -71.5], WIDE = 1.8, HIGH = 1.62, STAND = [2.12, 1.5], mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Where he opens it: [round it from the front, height]. */
const HOLES = [[.8, .98], [1.0, .82], [.68, .72], [.88, .56]];
/** Seconds: he has the poker, thrusts three times, waves the smoke away, marvels, lays the poker down. */
const T = {took: 1.0, jabs: [1.75, 2.35, 3.0], fan: 3.35, blue: 4.9, lay: 8.7, end: 9.9}, STAFF = 1.05, GRIP = .3, WISPS = 110, STAYS = 45;

export function charcoalPile(c) {
  const g = c.groundY, y0 = g(...K), R = rng(812), r = (a, b) => a + (b - a) * R(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
  const shape = q => HIGH * (1 - q ** 2.3) ** .82, wideAt = h => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (shape(m) > h) a = m; else b = m; } return a * WIDE; };
  const holes = HOLES.map(([a, h]) => { const q = wideAt(h), n = V(Math.sin(a), 0, Math.cos(a)), p = V(K[0] + n.x * q, y0 + h, K[1] + n.z * q); const up = (wideAt(h - .05) - wideAt(h + .05)) / .1; n.y = up; n.normalize(); return {p, n, open: 0, glow: 0}; });
  const stand = {x: K[0] + STAND[0], z: K[1] + STAND[1]}, home = V(stand.x - .02, 0, stand.z + .46), place = {x: K[0], z: K[1] + .6, up: .7, stand, touch: [[K[0], y0 + .6, K[1], 1.6], [K[0], y0 + 1.5, K[1], .9]]}; home.y = g(home.x, home.z) + .035; const lies = V(-.97, 0, .22).normalize();
  let run = null, staff = null, smoke = null, embers = [], blue = 0, rest = 0, next = 0, puffAt = 0, sideAt = 0, talk = 4; const wisps = Array.from({length: WISPS}, () => ({p: V(0, -50, 0), v: V(), age: 9, life: 1, size: .2, tone: 0, thick: 0})), at = V(), dir = V(), q = new THREE.Quaternion(), paw = V(), tip = V();
  /** A wisp of smoke. tone: 0 white steam, 1 thin blue. */
  function wisp(p, v, size, tone, life = 4) { const w = wisps.reduce((a, b) => b.age / b.life > a.age / a.life ? b : a); w.p.copy(p); w.v.copy(v); w.age = 0; w.life = life * r(.8, 1.2); w.size = size * r(.8, 1.2); w.tone = tone; w.thick = mix(.62, .56, tone); }
  function drift(dt) {
    const a = smoke.geometry.attributes, wind = .16; let k = 0; for (const w of wisps) { w.age += dt; const u = w.age / w.life; if (blue > w.tone) w.tone += (blue - w.tone) * Math.min(1, dt * 1.6); w.v.x += (wind + .1 * Math.sin(w.p.y * 1.7 + w.life * 9) - w.v.x) * Math.min(1, dt * 1.3); w.v.z += (.05 * Math.cos(w.p.y * 2 + w.life * 7) - .05 - w.v.z) * Math.min(1, dt * 1.6); w.v.y += (.62 - w.v.y) * Math.min(1, dt * 1.5); w.p.addScaledVector(w.v, dt);
      a.position.setXYZ(k, w.p.x, w.p.y, w.p.z); a.aLook.setXYZ(k, w.size * (1 + u * 3.4), u < 1 ? w.thick * ease(u / .1) * (1 - u) ** 1.3 : 0, w.tone); k++; } a.position.needsUpdate = a.aLook.needsUpdate = true;
  }
  const put = (from, to) => { dir.subVectors(to, from).normalize(); staff.quaternion.copy(q.setFromUnitVectors(UP, dir)); staff.position.copy(from).addScaledVector(dir, -GRIP); };
  const flat = () => { staff.quaternion.setFromUnitVectors(UP, lies); staff.position.copy(home).addScaledVector(lies, -STAFF / 2); };
  const show = () => holes.forEach((h, i) => { h.o.scale.setScalar(Math.max(.001, h.open)); embers[i].scale.setScalar(Math.max(.001, h.open)); embers[i].material.opacity = h.glow; });
  return {
    kind: 'charcoal', reach: .5, size: 1.2, at: K, clear: [K[0], K[1] + .3, 3.1], places: [place],
    build(group) {
      const parts = [], col = new THREE.Color(), earth = new THREE.Color('#5b4634'), ash = new THREE.Color('#3d3530'), dry = new THREE.Color('#7d6448'), wood = (tint, seed) => (x, y, z) => new THREE.Color(tint).multiplyScalar(.75 + .5 * fbm(x * 6 + seed, y * 6 + z * 6)), on = (a, h, out = 0) => { const w = wideAt(h) + out; return [K[0] + Math.sin(a) * w, y0 + h, K[1] + Math.cos(a) * w]; };
      // the mound itself: earth patted smooth with the shovel, cracked and scorched towards the top
      { const n = 90, m = 34, pos = [], idx = []; for (let j = 0; j <= m; j++) { const u = j / m, w = 1 - u ** 1.25, y = shape(w); for (let i = 0; i < n; i++) { const a = i / n * TAU, l = 1 + (fbm(Math.sin(a) * 2.4 + 5, Math.cos(a) * 2.4 + y * 2) - .5) * .1 * (1 - u) + (fbm(Math.sin(a) * 9, Math.cos(a) * 9 + y * 8) - .5) * .035; const x = K[0] + Math.sin(a) * w * WIDE * l, z = K[1] + Math.cos(a) * w * WIDE * l; pos.push(x, j ? y0 + y * (1 + (l - 1) * .5) : g(x, z) - .1, z); } } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); } const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setIndex(idx); s.computeVertexNormals();
        parts.push([s, (x, y, z) => { const h = (y - y0) / HIGH, f = fbm(x * 5, z * 5 + y * 5), crack = Math.abs(fbm(x * 2.6 + 4, z * 2.6 + y * 3) - .5); col.copy(earth).lerp(dry, clamp((f - .42) * 2.4)).lerp(ash, clamp(h * 1.5 - .75 + f * .4)).multiplyScalar(.72 + .55 * fbm(x * 22, z * 22 + y * 22)); return crack < .014 ? col.multiplyScalar(.5) : col; }]); }
      for (let k = 0; k < 230; k++) { const [x, y, z] = on(r(0, TAU), r(.2, 1.45), -.02), w = r(.02, .06); parts.push([lumpy(new THREE.IcosahedronGeometry(1, 1), .3, 2, k).scale(w * 1.3, w * .7, w * 1.2).rotateY(r(0, 3)).translate(x, y, z), ['#5a4433', '#46372c', '#6b533d', '#51402f', '#57602f'][k % 5]]); }
      // the rim of the shaft on top
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; parts.push([lumpy(new THREE.IcosahedronGeometry(.075, 1), .3, 3, k).translate(K[0] + Math.sin(a) * .2, y0 + HIGH - .02, K[1] + Math.cos(a) * .2), k % 2 ? '#4b3d31' : '#5d4b3a']); } parts.push([new THREE.CircleGeometry(.17, 16).rotateX(-Math.PI / 2).translate(K[0], y0 + HIGH + .012, K[1]), '#171311']);
      // spruce twigs look out all round where the earth ends, held by short logs
      for (let k = 0; k < 150; k++) { const a = r(0, TAU), h = r(.05, .3), [x, y, z] = on(a, h, .01), l = r(.16, .3), sx = Math.sin(a), cz = Math.cos(a), tw = r(-.5, .5); parts.push([twig([[x - sx * .04, y + .05, z - cz * .04], [x + (sx + cz * tw) * l * .35, y - l * .3, z + (cz - sx * tw) * l * .35], [x + (sx + cz * tw) * l * .55, y - l * .8, z + (cz - sx * tw) * l * .55]], .028, .008, 4), ['#3f6b2c', '#4f7d33', '#35592a', '#6b8238'][k % 4]]); }
      for (let k = 0; k < 17; k++) { const a = (k + .5) / 17 * TAU, w = WIDE + .16, x = K[0] + Math.sin(a) * w, z = K[1] + Math.cos(a) * w, y = g(x, z) + .07; parts.push([lumpy(new THREE.CylinderGeometry(.07, .078, .62, 9, 5), .1, 3, k).rotateZ(Math.PI / 2).rotateY(a).translate(x, y, z), wood(['#8a6238', '#7a5733', '#94703f'][k % 3], k)]); }
      // the stack of split logs, still waiting
      const PX = K[0] - 2.95, PZ = K[1] + .25; for (const s of [-1, 1]) parts.push([new THREE.CylinderGeometry(.045, .05, 1.35, 8).translate(PX + s * .78, g(PX, PZ) + .55, PZ), wood('#7a5733', s)]);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 9 - (j === 5 ? 3 : 0); i++) { const x = PX - .65 + i * .162 + (j % 2) * .04, y = g(PX, PZ) + .1 + j * .152, len = r(.78, .92), tint = ['#a87b48', '#95683a', '#b88d58'][(i + j) % 3]; parts.push([new THREE.CylinderGeometry(.082, .082, len, 7, 1, false, r(0, 6), r(2.6, TAU)).rotateX(Math.PI / 2).rotateZ(r(0, TAU)).translate(x, y, PZ + r(-.03, .03)), (a, b, e) => Math.abs(e - PZ) > len / 2 - .05 ? new THREE.Color('#dcb67c').multiplyScalar(.8 + .3 * Math.sin(Math.hypot(a - x, b - y) * 190) * .3 + .1) : wood(tint, i)(a, b, e)]); }
      // charcoal that is done, in a heap, and the basket for it
      const HX = K[0] - 1.75, HZ = K[1] + 2.25; for (let k = 0; k < 120; k++) { const a = r(0, TAU), w = Math.sqrt(R()) * .55, x = HX + Math.cos(a) * w, z = HZ + Math.sin(a) * w * .8, y = g(x, z) + Math.max(0, .34 * (1 - (w / .55) ** 1.4)) * r(.4, 1) + .02; parts.push([new THREE.CylinderGeometry(r(.02, .04), r(.02, .045), r(.08, .17), 6).rotateX(r(0, 3)).rotateY(r(0, 3)).translate(x, y, z), ['#1d1b1c', '#2a2729', '#34302f', '#232024'][k % 4]]); }
      { const BX = HX - .95, BZ = HZ - .1, y = g(BX, BZ); for (let j = 0; j < 9; j++) parts.push([new THREE.TorusGeometry(.19 + j * .011, .02, 6, 26).rotateX(Math.PI / 2).translate(BX, y + .02 + j * .036, BZ), (a, b, e) => new THREE.Color(Math.sin(Math.atan2(e - BZ, a - BX) * 22 + j * Math.PI) > 0 ? '#b58a4f' : '#8a6536')]); parts.push([new THREE.TorusGeometry(.24, .016, 6, 24, Math.PI).translate(BX, y + .3, BZ), '#9a7340']); for (let k = 0; k < 26; k++) parts.push([new THREE.CylinderGeometry(.025, .03, .1, 6).rotateX(r(0, 3)).rotateY(r(0, 3)).translate(BX + r(-.17, .17), y + .29 + r(0, .06), BZ + r(-.17, .17)), k % 2 ? '#232024' : '#302c2d']); }
      // the ladder on the back slope: the shaft is filled from above
      { const a = 2.3, foot = [K[0] + Math.sin(a) * 2.35, 0, K[1] + Math.cos(a) * 2.35], head = on(a, 1.42, .1); foot[1] = g(foot[0], foot[2]); head[1] += .2; const side = [Math.cos(a) * .2, 0, -Math.sin(a) * .2]; for (const s of [-1, 1]) parts.push([twig([foot, [0, 1, 2].map(i => (foot[i] + head[i]) / 2), head].map(p => [p[0] + side[0] * s, p[1], p[2] + side[2] * s]), .035, .028, 7), wood('#9b7142', s)]); for (let k = 1; k < 7; k++) { const m = [0, 1, 2].map(i => mix(foot[i], head[i], k / 7)); parts.push([twig([[m[0] - side[0] * 1.2, m[1], m[2] - side[2] * 1.2], m, [m[0] + side[0] * 1.2, m[1], m[2] + side[2] * 1.2]], .022, .022, 6), wood('#ad8250', k)]); } }
      // black crumbs all round: the ground of a place where charcoal has long been made
      for (let k = 0; k < 170; k++) { const a = r(0, TAU), w = r(1.95, 3), x = K[0] + Math.sin(a) * w, z = K[1] + Math.cos(a) * w; parts.push([new THREE.IcosahedronGeometry(r(.012, .035), 0).scale(1, .5, 1).rotateY(r(0, 3)).translate(x, g(x, z) + .01, z), ['#262224', '#3a332f', '#4a4038'][k % 3]]); }
      group.add(mesh(parts, 'charcoal pile', true));
      const tex = canvasTex(64, 64, d => { const q = d.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(.45, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = q; d.fillRect(0, 0, 64, 64); });
      // the holes: dark, with a glow deep inside
      const ragged = new THREE.CircleGeometry(.11, 18), p = ragged.attributes.position; for (let i = 1; i < p.count; i++) { const k = .8 + .4 * fbm(p.getX(i) * 30, p.getY(i) * 30); p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
      for (const h of holes) { h.o = mesh([[ragged.clone(), '#14100e']], 'hole'); h.o.quaternion.setFromUnitVectors(V(0, 0, 1), h.n); h.o.position.copy(h.p).addScaledVector(h.n, .035); group.add(h.o); const e = new THREE.Mesh(new THREE.PlaneGeometry(.17, .17), new THREE.MeshBasicMaterial({name: 'ember', map: tex, color: '#ff6a1e', transparent: true, opacity: 0, depthWrite: false})); e.name = 'ember shade'; e.quaternion.copy(h.o.quaternion); e.position.copy(h.p).addScaledVector(h.n, .04); embers.push(e); group.add(e); }
      staff = mesh([[twig([[0, 0, 0], [.012, STAFF * .35, .006], [-.008, STAFF * .7, 0], [0, STAFF, 0]], .027, .021, 8), (x, y) => y > STAFF * .84 ? '#2b2320' : new THREE.Color('#c69c63').multiplyScalar(.85 + .3 * fbm(y * 14, x * 40))]], 'poker'); group.add(staff); flat();
      smoke = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(WISPS * 3), 3)).setAttribute('aLook', new THREE.BufferAttribute(new Float32Array(WISPS * 3), 3)), new THREE.ShaderMaterial({name: 'charcoal smoke', transparent: true, depthWrite: false, uniforms: {uMap: {value: tex}, uH: {value: 700}},
        vertexShader: 'attribute vec3 aLook;uniform float uH;varying vec2 vL;void main(){vL=aLook.yz;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(aLook.x*uH*projectionMatrix[1][1]*.5/max(.5,-mv.z),420.);gl_Position=projectionMatrix*mv;}',
        fragmentShader: 'uniform sampler2D uMap;varying vec2 vL;void main(){float a=texture2D(uMap,gl_PointCoord).a*vL.x;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.93,.93,.91),vec3(.34,.55,1.),vL.y),a);}'}));
      smoke.name = 'charcoal smoke shade'; smoke.frustumCulled = false; smoke.renderOrder = 6; smoke.onBeforeRender = (o, s, cam) => { smoke.material.uniforms.uH.value = o.getDrawingBufferSize(new THREE.Vector2()).y; }; group.add(smoke); for (let k = 0; k < 160; k++) this.breathe(.05, 0); show();
    },
    /** The pile smokes: from the shaft and from every open hole. */
    breathe(dt, extra) {
      puffAt -= dt; if (puffAt < 0) { puffAt = mix(.13, .17, blue); wisp(at.set(K[0] + r(-.08, .08), y0 + HIGH + .05, K[1] + r(-.08, .08)), dir.set(r(-.1, .1), mix(.8, .6, blue), r(-.1, .1)), mix(.42, .27, blue), blue, 4.2); }
      sideAt -= dt; if (sideAt < 0) { sideAt = .3; for (const h of holes) if (h.open > .5 && R() < .6) wisp(at.copy(h.p).addScaledVector(h.n, .08), dir.copy(h.n).multiplyScalar(.45), .13, blue, 2.4); }
      for (let k = extra * dt; k > 0; k--) if (R() < k) wisp(at.copy(run.hole.p).addScaledVector(run.hole.n, .1), dir.copy(run.hole.n).multiplyScalar(r(1, 1.9)).add(paw.set(r(-.2, .2), r(0, .3), r(-.1, .1))), .17, Math.min(1, blue * 1.2), 2.2);
      drift(dt);
    },
    start() { if (holes.every(h => h.open > .5)) holes.forEach(h => { h.shut = true; }); const h = holes[next % HOLES.length]; h.shut = false; h.open = 0; next++; blue = Math.min(blue, .02); run = {hole: h, jab: 0}; },
    update(t, dt, reduced) {
      const {hole} = run, yaw = Math.atan2(hole.p.x - stand.x, hole.p.z - stand.z), look = {x: K[0] + .75, z: K[1] + .6, up: .9}, cue = (when, name, level) => { if (t >= when && t - dt < when) c.cue(name, level); }; run.t = t; if (t > T.end) return null;
      if (reduced) { hole.open = 1; blue = 1; return {state: trick('marvel', t / T.end), yaw, look, tight: .6}; }
      cue(.45, 'twig', .8); cue(T.jabs[0], 'dig', .55); cue(T.jabs[1], 'dig', .8); cue(T.jabs[2], 'dig', 1); cue(T.jabs[2] + .15, 'crackle', 1); cue(T.lay + .55, 'twig', .7);
      const jab = T.jabs.reduce((m, w) => Math.max(m, Math.max(0, 1 - Math.abs(t - w) / (t < w ? .3 : .22))), 0), back = ease((t - T.jabs[2] - .25) / .5) * (1 - ease((t - T.lay + .3) / .5)); run.thrust = jab;
      return {state: trick('stoke', {took: ease(t / .45) * (1 - ease((t - .55) / .45)) + ease((t - T.lay) / .5) * (1 - ease((t - T.lay - .65) / .5)), hold: ease((t - .5) / .5) * (1 - ease((t - T.lay) / .3)), jab, back, fan: ease((t - T.fan) / .3) * (1 - ease((t - T.fan - 1.7) / .4)), oh: ease((t - T.blue) / .6) * (1 - ease((t - T.lay + .2) / .5))}), yaw, look, tight: .75};
    },
    stop() { run = null; if (staff) flat(); },
    idle(dt, time, pos, {reduced}) {
      const t = run ? run.t : -1; let extra = 0;
      if (run) { const h = run.hole; h.open = Math.max(h.open, ease((t - T.jabs[1]) / .15) * .45, ease((t - T.jabs[2]) / .15)); extra = t > T.jabs[2] ? 26 * (1 - ease((t - T.jabs[2] - .8) / 1.8)) : 0; blue = Math.max(blue, ease((t - T.jabs[2] - .7) / 1.5)); if (t > T.jabs[2]) { rest = 0; h.glow = Math.max(h.glow, .95); }
        // the poker is in his paw and points where he wants it to
        const p = c.gear.paw(paw), has = t > .5 && t < T.lay + .55; if (p && has) { const k = ease((t - .5) / .35) * (1 - ease((t - T.lay - .1) / .45)), aim = ease((t - 1.2) / .4) * (1 - ease((t - T.jabs[2] - .25) / .4)); tip.set(p.x - .25, p.y + .75, p.z + .05).lerp(at.copy(h.p).addScaledVector(h.n, .3 - .34 * (run.thrust || 0)), aim); at.copy(p).addScaledVector(lies, .5); at.y = home.y; at.lerp(tip, k); put(p, at); if (aim > .5 && run.thrust > 0) { /* the thrust comes from the shoulder: the poker runs through the paw a little */ const far = tip.distanceTo(p); staff.position.copy(p).addScaledVector(dir, far - STAFF); } } else flat(); }
      else { rest += dt; if (rest > STAYS) { blue = Math.max(0, blue - dt * .12); holes.forEach(h => { h.shut = true; }); } }
      for (const h of holes) { if (h.shut) { h.open = Math.max(0, h.open - dt * .8); if (!h.open) h.shut = false; } h.glow += ((h.open > .5 ? .34 + .12 * Math.sin(time * 5.3 + h.p.x * 9) + .08 * Math.sin(time * 11 + h.p.y * 30) : 0) - h.glow) * Math.min(1, dt * .9); }
      show(); if (!reduced) this.breathe(dt, extra);
      const far = Math.hypot(pos.x - K[0], pos.z - K[1]); if ((talk -= dt) < 0 && far < 9) { talk = 7 + R() * 6; c.cue('crackle', .22 * (1 - far / 12), {far: .3}); }
    },
    renew() { holes.forEach(h => { h.open = h.glow = 0; h.shut = false; }); blue = 0; next = 0; rest = 0; show(); },
    get now() { return {blue, next, hole: run?.hole.p}; },
  };
}
