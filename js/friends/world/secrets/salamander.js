/* A fire salamander, black and shining with yellow spots. It only comes out when it rains, from under a mossy branch beside
   the path, and walks slowly over the wet leaves. Fuchs squats down and keeps still: it comes up to him, lifts its head, has
   a look, and goes home. When it is dry there is only the branch. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, leaf, lumpy, mesh, trick, twig, AUTUMN} from './common.js';
import {reach} from '../textures.js';
import {fbm, rng} from '../noise.js';

const LONG = .58, RINGS = 34, SIDES = 12, ROUND = [[.55, -.22], [.3, .12], [-.05, .36], [-.5, .42], [-.8, .2], [-.66, -.06], [-.28, .02], [.1, -.12], [.42, -.36], [.75, -.46], [.86, -.34]], T = {come: 4.6, look: 7.0, end: 10.2};

export function fireSalamander(c, AT = [-6.5, 13]) {
  const g = c.groundY, y0 = g(...AT), stand = {x: AT[0] - 1.34, z: AT[1] - .16}, place = {x: AT[0] - .3, z: AT[1] + .15, up: .05, stand, off: true}, path = new THREE.CatmullRomCurve3(ROUND.map(([x, z]) => new THREE.Vector3(AT[0] + x, 0, AT[1] + z)), true), len = path.getLength(), spine = Array.from({length: RINGS}, () => new THREE.Vector3()), v = new THREE.Vector3(), a = new THREE.Vector3(); let body = null, eyes = null, legs = [], shade = null, run = null, d = 0, out = 0, pause = 0, lift = 0, step = 0;
  // the body's half width and half height from the snout (0) to the tip of the tail (1)
  const WIDE = [[0, .012], [.03, .034], [.09, .047], [.15, .043], [.2, .034], [.27, .043], [.38, .049], [.5, .042], [.57, .031], [.66, .026], [.82, .016], [1, .003]], FLAT = [[0, .009], [.05, .02], [.1, .026], [.18, .024], [.27, .033], [.4, .036], [.52, .031], [.6, .026], [.8, .016], [1, .003]], on = (list, u) => { let i = 1; while (i < list.length - 1 && list[i][0] < u) i++; const [u0, a0] = list[i - 1], [u1, a1] = list[i], k = Math.max(0, Math.min(1, (u - u0) / (u1 - u0))); return a0 + (a1 - a0) * k * k * (3 - 2 * k); };
  const at = (s, o) => path.getPointAt(((s / len) % 1 + 1) % 1, o);
  return {
    kind: 'salamander', reach: .5, size: .85, at: AT, clear: [AT[0] - .15, AT[1] + .1, 1.35], places: [place],
    build(group) {
      // home: a thick mossy branch with a hollow below it, old leaves in front
      const R = rng(41), bark = (x, y, z, up) => new THREE.Color('#5d4836').multiplyScalar(.55 + .8 * fbm(x * 7 + 2, y * 30 + z * 30)).lerp(new THREE.Color('#6f8a35').multiplyScalar(.7 + .7 * fbm(x * 22, z * 22)), Math.max(0, Math.min(1, (up - .05) * 2.2 + (fbm(x * 6, z * 8) - .5) * 2)));
      const trunk = twig([[-.15, .1, -.86], [.45, .2, -.62], [.95, .21, -.38], [1.5, .08, -.2]], .17, .12, 14), tp = trunk.attributes.position; for (let i = 0; i < tp.count; i++) { const k = 1 + (fbm(tp.getX(i) * 8, tp.getY(i) * 16 + tp.getZ(i) * 16) - .5) * .12; tp.setY(i, tp.getY(i) * k); } trunk.computeVertexNormals(); const pieces = [[trunk, bark], [twig([[.75, .3, -.45], [.84, .52, -.35], [1.0, .64, -.36]], .035, .012, 7), bark]];
      for (let k = 0; k < 60; k++) { const u = R(), x = -.1 + 1.5 * u, z = -.8 + .55 * u + (R() - .5) * .16; pieces.push([lumpy(new THREE.SphereGeometry(1, 8, 6), .3, 6, k).scale(.03 + R() * .035, .018 + R() * .018, .03 + R() * .03).translate(x, .2 + .14 * Math.sin(u * 2.7) + .02, z + .02), new THREE.Color('#7a9a3b').multiplyScalar(.65 + R() * .55)]); }
      const home = mesh(pieces, 'mossy branch', true); home.position.set(AT[0], y0, AT[1]); group.add(home);
      const litter = []; for (let k = 0; k < 95; k++) { const b = R() * TAU, r = Math.sqrt(R()) * 1.2, x = Math.cos(b) * r - .02, z = Math.sin(b) * r * .75; litter.push([leaf(.13 + R() * .07, .66, .12 + R() * .2).rotateX((R() - .5) * .28).rotateY(R() * TAU).translate(x, g(AT[0] + x, AT[1] + z) - y0 + .008 + R() * .012, z), new THREE.Color(AUTUMN[Math.floor(R() * AUTUMN.length)]).multiplyScalar(.42 + R() * .3)]); } const old = mesh(litter, 'wet leaves'); old.position.set(AT[0], y0, AT[1]); group.add(old);
      const geo = new THREE.BufferGeometry(), n = RINGS * (SIDES + 1), idx = [], col = new Float32Array(n * 3), black = new THREE.Color('#15161a'), yellow = new THREE.Color('#f2b705'), w = new THREE.Color(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      for (let i = 0; i < RINGS; i++) for (let j = 0; j <= SIDES; j++) { const u = i / (RINGS - 1), b = j / SIDES * TAU, side = Math.cos(b), top = Math.sin(b); // two broken rows of spots down the back, patches behind the eyes, some on the flanks
        const row = Math.exp(-(((Math.abs(side) - .52) / .26) ** 2)) * (top > 0 ? 1 : 0) * Math.max(0, Math.sin(u * 27 + (side > 0 ? 1.2 : 0) + Math.sin(u * 11) * .9) * 1.3 + .25), gland = u > .085 && u < .165 && top > .1 && Math.abs(side) > .35 ? 1 : 0, flank = top < .15 && top > -.5 && Math.sin(u * 40 + side) > .72 ? .8 : 0; w.copy(black).lerp(yellow, Math.max(row, gland, flank) > .5 ? 1 : 0); w.toArray(col, (i * (SIDES + 1) + j) * 3); if (i < RINGS - 1 && j < SIDES) { const p = i * (SIDES + 1) + j; idx.push(p, p + 1, p + SIDES + 1, p + 1, p + SIDES + 2, p + SIDES + 1); } }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx); const wet = Object.assign(reach(new THREE.MeshPhongMaterial({vertexColors: true, specular: '#9aa4b0', shininess: 55, side: THREE.DoubleSide})), {name: 'wet skin'}); body = new THREE.Mesh(geo, wet); body.name = 'fire salamander'; body.frustumCulled = false; body.receiveShadow = true; group.add(body);
      eyes = mesh([-1, 1].flatMap(s => [[new THREE.SphereGeometry(.0105, 10, 8).translate(s * .03, .024, 0), '#0a0a0c'], [new THREE.SphereGeometry(.003, 6, 5).translate(s * .034, .032, .004), '#ffffff']]), 'salamander eyes'); group.add(eyes);
      for (const [u, front] of [[.235, 1], [.5, 0]]) for (const s of [-1, 1]) { const o = new THREE.Group(), foot = [-1, 0, 1].map(k => [twig([[s * .07, -.012, front ? .012 : -.008], [s * (.092 - Math.abs(k) * .006), -.02, (front ? .02 : 0) + k * .018]], .0055, .003, 4), k ? '#15161a' : '#e0aa0a']); o.add(mesh([[twig([[0, 0, 0], [s * .042, .01, front ? .012 : -.012], [s * .072, -.014, front ? .014 : -.006]], .0125, .008, 7), x => Math.abs(x) < .034 && Math.abs(x) > .016 ? '#f2b705' : '#15161a'], ...foot], 'salamander leg')); legs.push({o, u, s, front, ph: (front ? 0 : .5) + (s > 0 ? .5 : 0)}); group.add(o); }
      shade = blob(.5); group.add(shade);
    },
    start() { run = {t: 0, from: d, goal: 0}; let near = 0, best = 9; for (let k = 0; k < 60; k++) { at(k / 60 * len, v); const q = Math.hypot(v.x - stand.x, v.z - stand.z); if (q < best) { best = q; near = k / 60 * len; } } run.meet = near - .06; const back = ((run.meet - d) % len + len) % len; run.from = run.meet - (back < 1.1 ? back : 1.1); d = back < 1.1 ? d : run.from; run.from = d; run.goal = d + ((run.meet - d) % len + len) % len; run.last = T.end; },
    update(t, dt, reduced) {
      if (t > T.end || place.off) return null; run.t = t; at(d, v);
      return {state: trick('squat', reduced ? .5 : Math.min(.97, t / T.end)), yaw: Math.atan2(AT[0] - .55 - stand.x, AT[1] + .1 - stand.z), look: {x: stand.x + (v.x + .12 - stand.x) * 1.4, z: stand.z + (v.z - stand.z) * 1.3, up: -.75}, tight: 1.7};
    },
    stop() { run = null; },
    idle(dt, time, pos, {rain, wet, reduced}) {
      const want = Math.max(rain, wet * 1.1) > .3 ? 1 : 0; out += Math.max(-dt * .4, Math.min(dt * .5, want - out)); place.off = out < .6; const show = out > .02; body.visible = eyes.visible = shade.visible = show; for (const l of legs) l.o.visible = show; if (!show) return;
      let speed = .1; if (run) { const t = run.t, near = run.goal - d; speed = t < T.come ? Math.max(.02, Math.min(.3, near / Math.max(.25, T.come - .4 - t))) : t < T.look ? 0 : .13; if (t < T.come && near < .01) speed = 0; } else { pause -= dt; if (pause < -5) pause = 2.6; if (pause > 0) speed = 0; } if (reduced) speed = 0; d += speed * dt; step += speed * dt; const go = Math.min(1, speed * 12), up = run && run.t > T.come && run.t < T.look ? 1 : 0; lift += (up - lift) * Math.min(1, dt * 3);
      const S = 1.15, pose = this.posed ||= {gait: 0}; pose.gait += (go - pose.gait) * Math.min(1, dt * 5); const wave = step / .19 * TAU, swing = .017 * pose.gait + .004;
      for (let i = 0; i < RINGS; i++) { const u = i / (RINGS - 1), p = at(d - u * LONG * S, spine[i]); at(d - u * LONG * S + .02, a); const dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz) || 1, side = Math.sin(wave - u * 7.5) * swing * (.5 + u * 1.6); p.x += -dz / l * side; p.z += dx / l * side; const head = Math.max(0, 1 - u / .24); p.y = g(p.x, p.z) + .012 + on(FLAT, u) * S + (u > .56 ? 0 : .014) + lift * .055 * head * head; }
      const pa = body.geometry.attributes.position; for (let i = 0; i < RINGS; i++) { const u = i / (RINGS - 1), p = spine[i], b = spine[Math.max(0, i - 1)], e = spine[Math.min(RINGS - 1, i + 1)], dx = b.x - e.x, dz = b.z - e.z, l = Math.hypot(dx, dz) || 1, throat = u > .1 && u < .2 ? 1 + .1 * Math.sin(time * 7) : 1, hw = on(WIDE, u) * S, hh = on(FLAT, u) * S; for (let j = 0; j <= SIDES; j++) { const w = j / SIDES * TAU, x = Math.cos(w) * hw, y = Math.sin(w) * hh; pa.setXYZ(i * (SIDES + 1) + j, p.x - dz / l * x, p.y + y * (y < 0 ? throat : 1), p.z + dx / l * x); } } pa.needsUpdate = true; body.geometry.computeVertexNormals();
      const face = (i, k) => { const p = spine[Math.max(0, i - k)], q = spine[Math.min(RINGS - 1, i + k)]; return Math.atan2(p.x - q.x, p.z - q.z); }, e = 3; eyes.position.copy(spine[e]); eyes.rotation.set(-lift * .5, face(e, 2), 0, 'YXZ'); for (const l of legs) { const i = Math.round(l.u * (RINGS - 1)), p = spine[i], yaw = face(i, 2), ph = (step / .19 + l.ph) % 1, fwd = ph < .5 ? 1 - ph * 4 : -3 + ph * 4, up2 = ph >= .5 ? Math.sin((ph - .5) * TAU) : 0; l.o.position.set(p.x, p.y - .006, p.z); l.o.rotation.set(0, yaw - l.s * fwd * .55 * pose.gait, l.s * up2 * .35 * pose.gait, 'YXZ'); }
      const mid = spine[Math.round(RINGS * .35)]; shade.position.set(mid.x, g(mid.x, mid.z) + .024, mid.z); shade.rotation.y = face(Math.round(RINGS * .35), 5); shade.scale.set(.075, 1, .24);
    },
    renew() { d = len * .1; },
    /** For the proposal and the tests: it is out at once. */
    come() { out = 1; place.off = false; },
  };
}
