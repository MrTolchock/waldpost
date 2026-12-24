/* Tracks in the snow: two small prints one behind the other, two long ones side by side in front of them, and again. That
   is how a hare runs. Fuchs puts his nose down and follows them, and where they end a white hare lies in its hollow, only
   the tips of its ears are black. They look at each other. Then it is off, in great bounds. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, lumpy, mesh, part, trick, twig} from './common.js';
import {fbm, rng} from '../noise.js';

const FROM = [79.5, -78.4], WAY = [[79.5, -78.4], [80.9, -79.6], [82.5, -79.3], [84, -79.9], [85.4, -79.6]], FLEE = [[85.4, -79.6], [86.5, -81.2], [88.3, -82.0], [90, -84.2], [92.4, -85.2]], HOP = .78, BOUND = 1.55, T = {go: 1.1, walk: 1.02, see: 1.5, stare: 1.5}, PRINTS = 150;

/** A mountain hare in its winter coat, its nose to +z; about .42 long, sitting. */
function hare() {
  const g = new THREE.Group(), white = (x, y, z) => new THREE.Color('#ffffff').multiplyScalar(1.25).lerp(new THREE.Color('#d3dae4'), Math.min(1, Math.max(0, (.5 - y * 3.2) * .55 + (fbm(x * 26, z * 26 + y * 22) - .5) * .5))), ball = (x, y, z, a, b, d, n = 18) => new THREE.SphereGeometry(1, n, Math.round(n * .7)).scale(a, b, d).translate(x, y, z), body = new THREE.Group(), head = new THREE.Group(), ears = [], legs = [];
  body.add(mesh([[lumpy(ball(0, 0, -.045, .092, .098, .128, 26), .06, 9, 3), white], [ball(0, -.018, .075, .066, .074, .078), white], [ball(0, .012, -.172, .034, .036, .03, 12), '#ffffff']], 'snow hare'));
  head.add(mesh([[ball(0, 0, .028, .046, .046, .066, 22), white], [ball(0, -.016, .07, .029, .026, .032, 14), white], [ball(0, -.002, .1005, .0085, .006, .006, 8), '#8d7672'], ...[-1, 1].flatMap(s => [[ball(s * .0385, .012, .042, .0092, .0115, .0115, 12), '#1a1210'], [ball(s * .0455, .0165, .046, .003, .003, .003, 6), '#ffffff'], ...[0, 1, 2].map(k => [twig([[s * .02, -.012, .09], [s * (.055 + k * .006), -.012 + (k - 1) * .012, .1 - k * .006]], .0012, .0006, 3), '#dfe4ea'])])], 'hare head'));
  for (const s of [-1, 1]) { const e = new THREE.Group(), q = new THREE.SphereGeometry(1, 12, 12).scale(.021, .076, .01).translate(0, .06, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * -.25); q.computeVertexNormals(); e.add(mesh([[q, (x, y, z) => y > .092 ? '#101114' : z > -.002 && Math.abs(x) < .011 ? '#e6cdc6' : '#ffffff']], 'hare ear')); e.position.set(s * .02, .038, .002); head.add(e); ears.push(e); }
  head.position.set(0, .062, .118); body.add(head);
  for (const s of [-1, 1]) { const f = new THREE.Group(); f.add(mesh([[ball(0, -.034, .004, .019, .046, .021, 12), white], [ball(0, -.074, .02, .018, .014, .032, 12), white]], 'hare foreleg')); f.position.set(s * .04, -.04, .095); body.add(f); const b = new THREE.Group(); b.add(mesh([[ball(s * .008, .0, .0, .034, .062, .07, 16), white], [ball(s * .012, -.056, .034, .022, .017, .072, 14), white]], 'hare hindleg')); b.position.set(s * .064, -.035, -.075); body.add(b); legs.push(f, b); }
  g.add(body); return {g, body, head, ears, legs};
}

export function hareTracks(c) {
  const g = c.groundY, curve = w => { const k = new THREE.CatmullRomCurve3(w.map(([x, z]) => new THREE.Vector3(x, 0, z))); return {len: k.getLength(), at(d, o) { const u = Math.max(0, Math.min(1, d / this.len)), e = Math.min(1, u + .01), a = k.getPointAt(u), b = k.getPointAt(e), f = k.getPointAt(Math.max(0, u - .01)), l = Math.hypot(b.x - f.x, b.z - f.z) || 1; o.x = a.x; o.z = a.z; o.dx = (b.x - f.x) / l; o.dz = (b.z - f.z) / l; return o; }}; }, way = curve(WAY), flee = curve(FLEE), w = {}, END = way.len - 1.75, stand = {x: FROM[0], z: FROM[1]}, place = {x: FROM[0] + .55, z: FROM[1] - .5, up: .05, stand, touch: [.6, 2.1, 3.6].map(d => { way.at(d, w); return [w.x, g(w.x, w.z), w.z, .7]; })};
  let h = null, prints = null, shade = null, run = null, next = 0, off = null, away = 0, hollow = null; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), n = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), at = {x: 0, z: 0};
  const lie = (x, z) => { const e = .2; return n.set(g(x - e, z) - g(x + e, z), 2 * e, g(x, z - e) - g(x, z + e)).normalize(); };
  function print(x, z, yaw, l, wide) { m.compose(v.set(x, g(x, z) + .035, z), q.setFromUnitVectors(Y, lie(x, z)).multiply(q2.setFromAxisAngle(Y, yaw)), s.set(wide, 1, l)); prints.setMatrixAt(next, m); next = (next + 1) % PRINTS; prints.instanceMatrix.needsUpdate = true; }
  /** One jump's four prints: the small forepaws behind, the long hind paws in front. */
  function jump(p, k) { const yaw = Math.atan2(p.dx, p.dz), put = (along, side, l, wide) => print(p.x + p.dx * along - p.dz * side, p.z + p.dz * along + p.dx * side, yaw, l, wide); put(-.13 * k, .025, .075, .06); put(-.27 * k, -.02, .075, .06); put(.1 * k, .1, .19, .085); put(.12 * k, -.1, .19, .085); }
  const lay = () => { next = 0; for (let i = 0; i < PRINTS; i++) prints.setMatrixAt(i, m.makeScale(0, 0, 0)); for (let d = .1; d < way.len - .35; d += HOP) jump(way.at(d, w), 1); off = null; away = 0; place.off = false; h.g.visible = true; };
  return {
    kind: 'hare', reach: .5, size: .75, at: FROM, places: [place],
    build(group) {
      const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); prints = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({name: 'hare tracks', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;void main(){vec2 p=vU;float toe=.12*sin(p.x*9.)*step(0.,p.y),r=length(vec2(p.x*(1.05+.25*p.y*-1.),p.y*1.06+toe)),a=1.-smoothstep(.62,.95,r),rim=smoothstep(.6,.85,r)*(1.-smoothstep(.85,1.,r));gl_FragColor=vec4(mix(vec3(.34,.43,.6),vec3(.6,.7,.84),smoothstep(-.8,.9,p.y+p.x*.4)),a*.8+rim*.12);}'}), PRINTS); prints.name = 'hare tracks'; prints.frustumCulled = false; prints.renderOrder = 1; group.add(prints);
      way.at(way.len, w); // its hollow in the snow, in the lee of a stone with dry grass
      const snow = (x, y, z) => new THREE.Color('#ffffff').multiplyScalar(1.15).lerp(new THREE.Color('#bccbdd'), Math.min(1, Math.max(0, (fbm(x * 5 + 3, z * 5 + y * 4) - .4) * 1.6 + (y < .05 ? .25 : 0)))), bank = new THREE.TorusGeometry(.27, .085, 10, 30, Math.PI * 1.25).rotateX(-Math.PI / 2).rotateY(-1.9), R = rng(6), tufts = []; for (let k = 0; k < 26; k++) { const a = R() * TAU, x = Math.cos(a) * .12 + .5, z = Math.sin(a) * .1 - .34; tufts.push([twig([[x, -.05, z], [x + (R() - .5) * .1, .16 + R() * .12, z + (R() - .5) * .1], [x + (R() - .3) * .3, .24 + R() * .2, z + (R() - .3) * .2]], .005, .0016, 3), R() < .5 ? '#b79a62' : '#94784a']); }
      const stone = lumpy(new THREE.SphereGeometry(1, 22, 14), .22, 1.8, 6).scale(.44, .3, .3).translate(.1, .04, -.58); hollow = mesh([[lumpy(bank, .3, 5, 2), snow], [stone, (x, y, z, up) => up > .35 + .3 * (fbm(x * 9, z * 9) - .5) ? snow(x, y, z) : new THREE.Color('#77726c').multiplyScalar(.6 + .7 * fbm(x * 16, y * 16 + z * 9))], ...tufts], 'hollow of the hare', true); hollow.position.set(w.x, g(w.x, w.z) - .02, w.z); hollow.quaternion.setFromUnitVectors(Y, lie(w.x, w.z)); group.add(hollow);
      h = hare(); h.g.scale.setScalar(1.75); shade = blob(.4); group.add(h.g, shade); lay();
    },
    start() { if (off) { off = null; } lay(); run = {step: 0, stay: null}; },
    update(t, dt, reduced) {
      const walked = Math.min(END, Math.max(0, t - T.go) * T.walk), here = T.go + END / T.walk, seen = here + T.see, flown = seen + T.stare; if (t > flown + (reduced ? 1 : 3.4)) return null; way.at(walked, w); at.x = w.x; at.z = w.z; const yaw = Math.atan2(w.dx, w.dz); way.at(way.len, w); const lookAt = off ? off.p : w, to = Math.atan2(lookAt.x - at.x, lookAt.z - at.z), d = Math.hypot(lookAt.x - at.x, lookAt.z - at.z), k = t < here ? .9 : Math.min(1, 7 / d) * (off ? 1.35 : 1.1);
      if (t < T.go) { if (!run.step) { run.step = 1; c.cue('sniff'); } return {state: trick('sniffat', t / T.go), yaw, look: {x: place.x, z: place.z, up: -.1}, tight: .7}; }
      if (t > T.go + 1.8 && run.step < 2) { run.step = 2; c.cue('sniff'); } run.ears = part(t, here - .5, here + .1); run.stare = part(t, here, here + .5);
      if (t > flown && run.step < 3) { run.step = 3; off = {d: 0, t: 0, p: {x: w.x, z: w.z}}; place.off = true; c.cue('snow'); c.puff(w.x, g(w.x, w.z), w.z, 4); }
      const look = {x: at.x + (lookAt.x - at.x) * k, z: at.z + (lookAt.z - at.z) * k, up: t < here ? -.1 : 0};
      if (t < here) return {state: trick('sniffalong', Math.min(1, (t - T.go) * 3, (here - t) * 3)), yaw, pos: at, look, tight: .6};
      return {state: off ? trick('gaze', .04 + .8 * part(t, flown, flown + 3.4)) : trick('freeze', part(t, here, flown)), yaw: to, pos: at, look, tight: off ? -.2 : .8};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      const up = Y; if (off) { // great bounds: stretched in the air, gathered on the snow; its tracks stay behind it
        off.t += dt; off.d += dt * 5.2 * ease(off.t * 3); if (off.d > flee.len) { off = null; h.g.visible = shade.visible = false; away = .001; return; } flee.at(off.d, w); off.p.x = w.x; off.p.z = w.z; const j = Math.floor(off.d / BOUND), u = off.d / BOUND % 1; if (off.j !== j) { off.j = j; jump(flee.at(off.d, w), 1.35); if (!reduced) c.puff(w.x, g(w.x, w.z) - .1, w.z, 1); }
        const y = Math.sin(u * Math.PI), end = 1 - ease((off.d - flee.len + 1.5) / 1.5); h.g.position.set(w.x, g(w.x, w.z) + .15 + y * .46, w.z); h.g.quaternion.setFromUnitVectors(up, lie(w.x, w.z)).multiply(q2.setFromAxisAngle(up, Math.atan2(w.dx, w.dz))); h.g.scale.setScalar(1.75 * Math.max(.01, end)); h.body.rotation.x = -.42 * Math.cos(u * Math.PI); h.body.scale.set(1, 1 - .16 * y, 1 + .28 * y); h.head.rotation.x = .2 * Math.cos(u * Math.PI); for (const e of h.ears) e.rotation.x = -1.25; h.legs.forEach((l, i) => { l.rotation.x = i % 2 ? .15 + 1.25 * Math.cos(u * Math.PI * .95 - .35) * (u > .1 ? 1 : 0) : -1.35 * Math.sin(u * Math.PI) + .3; }); shade.visible = true; shade.position.set(w.x, g(w.x, w.z) + .03, w.z); shade.quaternion.setFromUnitVectors(up, lie(w.x, w.z)); shade.scale.setScalar(.3 - .1 * y); return; }
      if (away) { away += dt; if (!run && (away > 60 || Math.hypot(pos.x - FROM[0], pos.z - FROM[1]) > 26)) lay(); return; }
      // pressed into its hollow, ears flat; when he is near they come up, and it holds quite still
      way.at(way.len, w); const e = run ? run.ears || 0 : 0, st = run ? run.stare || 0 : 0, breath = 1 + (reduced ? 0 : Math.sin(time * (3 + 5 * st)) * .012); h.g.position.set(w.x, g(w.x, w.z) + .09 + .03 * e, w.z); const face = Math.atan2(w.dx, w.dz) + Math.PI + .75 - .35 * st; h.g.quaternion.setFromUnitVectors(up, lie(w.x, w.z)).multiply(q2.setFromAxisAngle(up, face)); h.g.scale.setScalar(1.75); h.body.rotation.x = 0; h.body.scale.set(1, .86 * breath + .1 * e, 1); h.head.rotation.x = .22 - .3 * e; h.head.rotation.y = 0;
      h.ears.forEach((r, i) => { r.rotation.x = -1.35 + 1.3 * e; r.rotation.z = (i ? -1 : 1) * (.05 + .12 * e) + (reduced ? 0 : Math.sin(time * 2.3 + i * 2) * .06 * e); }); h.legs.forEach((l, i) => { l.rotation.x = i % 2 ? .1 : .25; }); shade.visible = true; shade.position.set(w.x, g(w.x, w.z) + .03, w.z); shade.quaternion.setFromUnitVectors(up, lie(w.x, w.z)); shade.scale.setScalar(.26);
    },
    renew() { if (h) lay(); },
  };
}
