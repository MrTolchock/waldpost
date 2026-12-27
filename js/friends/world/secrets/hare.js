/* The mountain hare up in the snow. Only its tracks show the way: two small prints behind each other, two long ones side by
   side, again and again. Fuchs puts his nose to them and follows. The hare hops about by its hollow, nibbles, sits up and
   washes its face. When it hears him it rises on its hind legs and they look at each other. Then it bounds away, stops once
   to look back, and is gone over the edge. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, lumpy, mesh, part, trick, twig} from './common.js';
import {blend, limb, pelt} from './creature.js';
import {fbm, rng} from '../noise.js';

const FROM = [79.5, -78.4], WAY = [[79.5, -78.4], [80.9, -79.6], [82.5, -79.3], [84, -79.9], [85.4, -79.6]], FLEE = [[85.4, -79.6], [86.5, -80.3], [87.3, -81.8], [88.7, -82.1], [90, -84.2], [92.4, -85.2]], HOP = .78, BOUND = 1.35, BIG = 1.9, BACK = 3.4, T = {go: 1.1, walk: 1.02, see: 2.1, stare: 1.1, gone: 5.4}, PRINTS = 220;

/** Its poses: height of the hips, how far hips, chest and neck lean (minus: up), legs (plus: back), ears (minus: laid back). */
export const POSES = {
  sit: {y: .098, hips: -.1, chest: -.32, neck: .3, fore: .4, hip: .0, hock: .1, ears: -.25, out: .16},
  nibble: {y: .1, hips: .06, chest: .16, neck: .62, fore: -.2, hip: 0, hock: -.06, ears: -.75, out: .1},
  wash: {y: .1, hips: -.42, chest: -.5, neck: .85, fore: -1.35, hip: .3, hock: .12, ears: -.5, out: .3},
  alert: {y: .125, hips: -.72, chest: -.5, neck: 1.05, fore: .72, hip: .42, hock: .3, ears: .12, out: .14},
  gather: {y: .13, hips: -.3, chest: .62, neck: -.25, fore: .75, hip: -1.05, hock: .1, ears: -.95, out: .08},
  stretch: {y: .125, hips: .06, chest: -.16, neck: .12, fore: -1.35, hip: 1.25, hock: 1.0, ears: -1.15, out: .06},
};

export function snowHare() {
  const coat = pelt({fine: 300, sheen: '#f4f7ff', shine: .3, deep: .8}), g = new THREE.Group(), hips = new THREE.Group(), waist = new THREE.Group(), neck = new THREE.Group(), fore = [], hind = [], feet = [], ears = [], C = new THREE.Color(), warm = new THREE.Color('#e2d6c3'), white = new THREE.Color('#fdfdfd'), cool = new THREE.Color('#c3ccda');
  // white, with a breath of its summer brown left on the back and the brow, and the blue of the snow from below
  const fur = back => (x, y, z, n) => C.copy(white).lerp(warm, Math.max(0, n.y) * back * (.65 + .7 * (fbm(x * 30 + 5, z * 30 + y * 20) - .3))).lerp(cool, Math.max(0, -n.y - .1) * .75);
  hips.add(limb([{at: [0, .012, -.05], r: [.074, .08, .1]}, {at: [0, .008, .02], r: [.066, .068, .08]}], {melt: .05, cell: .0165, colour: fur(.75), hair: () => .021}, 'snow hare', coat));
  const tail = limb([{at: [0, .012, -.012], r: [.027, .03, .028]}], {cell: .0106, colour: () => white, hair: () => .022, comb: [0, .5, -1]}, 'hare tail', coat); tail.position.set(0, .03, -.146); hips.add(tail);
  waist.position.set(0, .012, .03); hips.add(waist); waist.add(limb([{at: [0, -.002, .055], r: [.056, .062, .085]}, {at: [0, 0, 0], r: [.064, .066, .06]}, {from: [0, .015, .1], to: [0, .052, .148], r: [.045, .033]}], {melt: .05, cell: .0158, colour: fur(.55), hair: (x, y, z) => z > .08 && y < .02 ? .026 : .02}, 'hare chest', coat));
  neck.position.set(0, .058, .148); waist.add(neck);
  const socket = [-1, 1].map(s => ({at: [s * .0465, .03, .036], r: [.0125, .0135, .015], cut: true, melt: .01}));
  neck.add(limb([{at: [0, .022, .012], r: [.042, .043, .05]}, {from: [0, .012, .045], to: [0, -.001, .092], r: [.032, .0185]}, ...[-1, 1].flatMap(s => [{at: [s * .0215, -.004, .05], r: [.022, .022, .03]}, {at: [s * .009, -.006, .1], r: [.0115, .0105, .0105]}]), {at: [0, -.018, .082], r: [.013, .009, .016]}, ...socket], {melt: .02, cell: .0082, colour: (x, y, z, n) => { fur(.8)(x, y, z, n); const eye = Math.hypot(Math.abs(x) - .044, y - .03, z - .036); if (eye < .0215) C.lerp(eye < .0165 ? new THREE.Color('#5b463c') : white, eye < .0165 ? .85 : .7); return C; },
    hair: (x, y, z) => { const eye = Math.hypot(Math.abs(x) - .044, y - .03, z - .036); return (z > .085 ? .003 : z > .06 ? .007 : .014) * Math.min(1, Math.max(0, (eye - .015) / .012)); }, comb: (x, y, z) => [x * 6, y * 5 - .1, -1]}, 'hare head', coat));
  // eyes that shine, set to the sides; the nose; the whiskers
  const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * .7)).scale(sx, sy, sz).translate(x, y, z);
  neck.add(mesh([...[-1, 1].flatMap(s => [[ball(.0142, s * .0372, .03, .037, .72, 1, 1.04, 24), (x, y, z) => { const d = Math.hypot(y - .03, z - .038); return d < .0088 ? '#0b0705' : d < .0112 ? '#4a2a14' : '#1a0f0a'; }], [ball(.0031, s * .0474, .0358, .0405, .5, 1, 1, 10), '#ffffff'], [ball(.0014, s * .0476, .0255, .0335, .5, 1, 1, 8), '#cfd8e6'],
    ...[0, 1, 2, 3].map(k => [twig([[s * .012, -.004 - k * .002, .1], [s * (.04 + k * .004), -.006 + (k - 1.5) * .008, .094 - k * .006], [s * (.066 + k * .003), -.012 + (k - 1.5) * .014, .08 - k * .01]], .0007, .0003, 3), '#ffffff'])])], 'hare eyes'));
  const nose = mesh([[ball(.0072, 0, .003, .1105, 1.05, .7, .6, 14), '#c08c84'], ...[-1, 1].map(s => [ball(.0021, s * .0034, .0028, .1145, 1, .7, .6, 8), '#4d2c28'])], 'hare nose'); neck.add(nose);
  for (const s of [-1, 1]) { const e = new THREE.Group(), q = new THREE.SphereGeometry(1, 20, 20).scale(.021, .074, .0095).translate(0, .068, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .142, z = p.getZ(i); p.setXYZ(i, p.getX(i) * (.62 + .5 * Math.sin(Math.min(1, y * 1.15) * Math.PI * .72)), p.getY(i), (z > 0 ? z * -.55 : z) - .012 * y * y); } q.computeVertexNormals(); // a hollow shell, open to the front, its tip black
    e.add(mesh([[q, (x, y, z, up) => { const tip = ease((y - .104) / .012); if (tip > .5) return '#121216'; const inside = Math.abs(x) < .0125 && z > -.0145 && y > .012; return inside ? new THREE.Color('#e5bdb4').lerp(new THREE.Color('#f7ebe4'), Math.abs(x) / .0125) : new THREE.Color('#fbfaf8').lerp(warm, .35 * (1 - y * 8)); }]], 'hare ear')); e.position.set(s * .019, .056, -.008); neck.add(e); ears.push(e);
    const f = new THREE.Group(); f.add(limb([{from: [0, .006, 0], to: [0, -.05, .004], r: [.0215, .0145]}, {from: [0, -.05, .004], to: [0, -.09, .002], r: [.0135, .0125]}, {at: [0, -.096, .012], r: [.0145, .0115, .021]}], {melt: .016, cell: .0099, colour: fur(.2), hair: (x, y) => y < -.085 ? .006 : .012, comb: [0, -1, -.2]}, 'hare foreleg', coat)); f.position.set(s * .032, -.03, .086); waist.add(f); fore.push(f);
    const h = new THREE.Group(), foot = new THREE.Group(); h.add(limb([{at: [s * .004, -.014, .018], r: [.032, .057, .066]}, {from: [s * .002, -.03, -.01], to: [0, -.066, -.036], r: [.026, .0155]}], {melt: .03, cell: .0125, colour: fur(.45), hair: () => .018, comb: [0, -.8, -.7]}, 'hare thigh', coat)); h.position.set(s * .05, .0, -.045); hips.add(h);
    foot.add(limb([{from: [0, 0, 0], to: [0, -.006, .07], r: [.0145, .0145]}, {at: [0, -.006, .098], r: [.0205, .0125, .036]}], {melt: .02, cell: .0103, colour: fur(.1), hair: () => .009, comb: [0, .1, 1]}, 'hare foot', coat)); foot.position.set(0, -.072, -.036); h.add(foot); hind.push(h); feet.push(foot); }
  g.add(hips); const now = {...POSES.sit, look: 0, tilt: 0};
  return {g, now, coat,
    /** Puts the joints where `now` says. sniff: the nose twitches; paws: 0…1, washing. */
    set(time, {sniff = 0, wash = 0, still = false} = {}) { const p = now, w = Math.sin(time * 13); hips.position.y = p.y; hips.rotation.x = p.hips; waist.rotation.x = p.chest; neck.rotation.set(p.neck + (wash ? w * .12 * wash : 0), p.look, p.tilt, 'YXZ');
      fore.forEach((f, i) => { f.rotation.x = p.fore + (wash ? (i ? w : -w) * .28 * wash : 0); f.rotation.z = (i ? 1 : -1) * -.32 * wash; }); hind.forEach(h => { h.rotation.x = p.hip; }); feet.forEach(f => { f.rotation.x = p.hock; });
      ears.forEach((e, i) => { const flick = still ? 0 : Math.max(0, Math.sin(time * (1.7 + i * .6) + i * 2) - .93) * 5; e.rotation.set(p.ears - flick * .5, (i ? 1 : -1) * (.35 + flick), (i ? -1 : 1) * p.out, 'YXZ'); }); nose.position.y = still ? 0 : Math.sin(time * 21) * .0012 * sniff; nose.scale.y = still ? 1 : 1 + Math.sin(time * 21) * .16 * sniff; },
    pose(to, k) { blend(now, typeof to === 'string' ? POSES[to] : to, k); }};
}

export function hareTracks(c) {
  const g = c.groundY, curve = w => { const k = new THREE.CatmullRomCurve3(w.map(([x, z]) => new THREE.Vector3(x, 0, z))); return {len: k.getLength(), at(d, o) { const u = Math.max(0, Math.min(1, d / this.len)), e = Math.min(1, u + .01), a = k.getPointAt(u), b = k.getPointAt(e), f = k.getPointAt(Math.max(0, u - .01)), l = Math.hypot(b.x - f.x, b.z - f.z) || 1; o.x = a.x; o.z = a.z; o.dx = (b.x - f.x) / l; o.dz = (b.z - f.z) / l; return o; }}; }, way = curve(WAY), flee = curve(FLEE), w = {}, END = way.len - 1.95, from = {x: FROM[0], z: FROM[1]}, place = {x: FROM[0] + .55, z: FROM[1] - .5, up: .05, stand: from, touch: [.6, 2.1, 3.6].map(d => { way.at(d, w); return [w.x, g(w.x, w.z), w.z, .7]; })};
  let h = null, prints = null, shade = null, run = null, next = 0, off = null, away = 0, hollow = null, doing = null; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), n = new THREE.Vector3(), here = {x: 0, z: 0, yaw: 0}, fox = {x: 0, z: 0}, R = rng(41), Y = new THREE.Vector3(0, 1, 0), at = {x: 0, z: 0};
  const lie = (x, z) => { const e = .2; return n.set(g(x - e, z) - g(x + e, z), 2 * e, g(x, z - e) - g(x, z + e)).normalize(); };
  function print(x, z, yaw, l, wide) { m.compose(v.set(x, g(x, z) + .035, z), q.setFromUnitVectors(Y, lie(x, z)).multiply(q2.setFromAxisAngle(Y, yaw)), s.set(wide, 1, l)); prints.setMatrixAt(next, m); next = (next + 1) % PRINTS; prints.instanceMatrix.needsUpdate = true; }
  /** One jump's four prints: the small forepaws behind, the long hind paws in front. */
  function jump(p, k) { const yaw = Math.atan2(p.dx, p.dz), put = (along, side, l, wide) => print(p.x + p.dx * along - p.dz * side, p.z + p.dz * along + p.dx * side, yaw, l, wide); put(-.13 * k, .025, .075, .06); put(-.27 * k, -.02, .075, .06); put(.1 * k, .1, .19, .085); put(.12 * k, -.1, .19, .085); }
  /** Back at its hollow, its tracks fresh. */
  const lay = () => { next = 0; for (let i = 0; i < PRINTS; i++) prints.setMatrixAt(i, m.makeScale(0, 0, 0)); for (let d = .1; d < way.len - .35; d += HOP) jump(way.at(d, w), 1); off = null; away = 0; place.off = false; h.g.visible = true; way.at(way.len, w); here.x = w.x; here.z = w.z; here.yaw = 2.6; doing = {name: 'nibble', t: 0, for: 2.5}; h.pose('sit', 1); };
  /** What it does by itself: nibbles, hops on, sits up, washes. */
  const choose = () => { const k = R(); way.at(way.len, w); if (k < .5 && doing.name !== 'hop') { const a = R() * TAU, l = .1 + R() * .5, x = w.x + Math.sin(a) * l, z = w.z + Math.cos(a) * l * .7, d = Math.hypot(x - here.x, z - here.z); if (d > .2) return {name: 'hop', t: 0, for: .16 + Math.ceil(d / .45) * .42, n: Math.ceil(d / .45), x0: here.x, z0: here.z, x, z}; } return k < .72 ? {name: 'nibble', t: 0, for: 1.6 + R() * 2} : k < .87 ? {name: 'wash', t: 0, for: 2 + R()} : {name: 'sit', t: 0, for: 1.2 + R() * 1.6}; };
  const turn = (to, k) => { here.yaw += Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(to - here.yaw), Math.cos(to - here.yaw)))) * Math.min(1, k); };
  /** One bound, u from 0 to 1: it pushes off long and stretched, and gathers itself in the air, the hind paws past the forepaws. The first one
     grows out of how it sat. */
  let leapt = 0, sat = {}, into = 0;
  const leap = (u, high, dt) => { if (!leapt) { sat = {...h.now}; into = 0; } leapt = 2; into += dt; const own = ease(into / .13), k = .5 + .5 * Math.cos(u * TAU - 1.1); for (const key in POSES.sit) h.now[key] = POSES.gather[key] + (POSES.stretch[key] - POSES.gather[key]) * k; h.now.look *= .8; const c = Math.cos(Math.min(u, .8) * Math.PI); h.now.hips += -.26 * (c + (1 - c) * ease((u - .8) / .2)); if (own < 1) for (const key in POSES.sit) h.now[key] = sat[key] + (h.now[key] - sat[key]) * own; return Math.sin(u * Math.PI) * high; };
  const stand = (x, z, y) => { h.g.position.set(x, g(x, z) - .012 + y, z); h.g.quaternion.setFromUnitVectors(Y, lie(x, z).lerp(Y, .45).normalize()).multiply(q2.setFromAxisAngle(Y, here.yaw)); shade.visible = true; shade.position.set(x, g(x, z) + .03, z); shade.quaternion.setFromUnitVectors(Y, lie(x, z)); shade.scale.setScalar(.3 - .22 * Math.min(.5, y)); };
  return {
    kind: 'hare', reach: .5, size: .75, at: FROM, places: [place],
    build(group) {
      const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); prints = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({name: 'hare tracks', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'varying vec2 vU;varying float vT;void main(){vU=uv*2.-1.;vec3 f=mat3(instanceMatrix)*vec3(0.,0.,1.);vT=atan(f.x,f.z);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', // pressed into the snow: its near wall in shade, its far wall and the raised rim in the light
        fragmentShader: 'varying vec2 vU;varying float vT;float paw(vec2 p){float toe=.1*sin(p.x*10.)*smoothstep(.2,.8,p.y);return length(vec2(p.x*(1.12-.22*p.y),p.y*1.04+toe));}void main(){vec2 p=vec2(vU.x,-vU.y);float r=paw(p*1.12),a=1.-smoothstep(.6,.84,r);vec2 sun=vec2(cos(vT)*-.6+sin(vT)*.5,-sin(vT)*.6-cos(vT)*.5);float wall=dot(p,sun),rim=smoothstep(.72,.88,r)*(1.-smoothstep(.9,1.08,r));vec3 floor_=mix(vec3(.66,.75,.88),vec3(.5,.6,.78),smoothstep(-.1,.55,wall));gl_FragColor=vec4(mix(floor_,vec3(1.),rim*step(a,.5)),max(a*.86,rim*.55*smoothstep(.2,-.5,wall)));}'}), PRINTS); prints.name = 'hare tracks'; prints.frustumCulled = false; prints.renderOrder = 1; group.add(prints);
      way.at(way.len, w); // its hollow in the snow, in the lee of a stone with dry grass
      const snow = (x, y, z) => new THREE.Color('#ffffff').multiplyScalar(1.15).lerp(new THREE.Color('#bccbdd'), Math.min(1, Math.max(0, (fbm(x * 5 + 3, z * 5 + y * 4) - .4) * 1.6 + (y < .05 ? .25 : 0)))), r2 = rng(6), tufts = []; for (let k = 0; k < 34; k++) { const a = r2() * TAU, x = Math.cos(a) * .12 + .5, z = Math.sin(a) * .1 - .34; tufts.push([twig([[x, -.05, z], [x + (r2() - .5) * .1, .16 + r2() * .12, z + (r2() - .5) * .1], [x + (r2() - .3) * .3, .24 + r2() * .2, z + (r2() - .3) * .2]], .005, .0016, 3), r2() < .5 ? '#b79a62' : '#94784a']); }
      const stone = lumpy(new THREE.SphereGeometry(1, 22, 14), .22, 1.8, 6).scale(.44, .3, .3).translate(.1, .04, -.58); hollow = mesh([[stone, (x, y, z, up) => up > .35 + .3 * (fbm(x * 9, z * 9) - .5) ? snow(x, y, z) : new THREE.Color('#77726c').multiplyScalar(.6 + .7 * fbm(x * 16, y * 16 + z * 9))], ...tufts], 'hollow of the hare', true); hollow.position.set(w.x, g(w.x, w.z) - .02, w.z); hollow.quaternion.setFromUnitVectors(Y, lie(w.x, w.z)); group.add(hollow);
      h = snowHare(); h.g.scale.setScalar(BIG); shade = blob(.3); group.add(h.g, shade); lay();
    },
    start() { if (off) { off = null; } lay(); run = {step: 0, stay: null}; },
    update(t, dt, reduced) {
      const walked = Math.min(END, Math.max(0, t - T.go) * T.walk), there = T.go + END / T.walk, seen = there + T.see, flown = seen + T.stare; if (t > flown + (reduced ? 1 : T.gone)) return null; way.at(walked, w); at.x = w.x; at.z = w.z; const yaw = Math.atan2(w.dx, w.dz), it = off ? off.p : here, to = Math.atan2(it.x - at.x, it.z - at.z), d = Math.hypot(it.x - at.x, it.z - at.z), k = t < there ? .9 : off ? Math.min(.8, 3.4 / d) : .75;
      fox.x = at.x; fox.z = at.z; run.near = t > there - .7; run.up = t > there + .15;
      if (t < T.go) { if (!run.step) { run.step = 1; c.cue('sniff'); } return {state: trick('sniffat', t / T.go), yaw, look: {x: place.x, z: place.z, up: -.1}, tight: .7}; }
      if (t > T.go + 1.8 && run.step < 2) { run.step = 2; c.cue('sniff'); }
      if (t > flown && run.step < 3) { run.step = 3; off = {d: 0, t: 0, j: -1, wait: 0, p: {x: here.x, z: here.z}, x: here.x - FLEE[0][0], z: here.z - FLEE[0][1]}; place.off = true; c.cue('snow'); }
      const look = {x: at.x + (it.x - at.x) * k, z: at.z + (it.z - at.z) * k, up: t < there ? -.2 : -.25};
      if (t < there) return {state: trick('sniffalong', Math.min(1, (t - T.go) * 3, (there - t) * 3)), yaw, pos: at, look, tight: .8};
      return {state: off ? trick('gaze', .04 + .8 * part(t, flown, flown + T.gone)) : trick('freeze', part(t, there, flown)), yaw: to, pos: at, look, tight: off ? .55 : 1.5};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      if (leapt) leapt--;
      if (off) { // away it goes in great bounds, kicking up the snow; half way it stops, sits up and looks back
        off.t += dt; if (off.d >= BACK && off.wait < 1.35) { off.wait += dt; turn(Math.atan2(pos.x - off.p.x, pos.z - off.p.z) - .75, dt * 9); h.now.look += (.6 - h.now.look) * Math.min(1, dt * 7); h.pose('alert', Math.min(1, dt * 11)); stand(off.p.x, off.p.z, 0); h.coat.far(Math.hypot(pos.x - off.p.x, pos.z - off.p.z)); h.set(time, {sniff: 1, still: reduced}); return; }
        const second = off.wait > 0, d0 = second ? BACK : 0; off.d += dt * 5 * ease(.25 + (off.d - d0) * .9); if (off.d > flee.len || (!second && off.d > BACK)) { if (!second) off.d = BACK; else { off = null; h.g.visible = shade.visible = false; away = .001; return; } }
        flee.at(off.d, w); const back = 1 - ease(off.d / 1.6), x = off.p.x = w.x + off.x * back, z = off.p.z = w.z + off.z * back, step = BACK / Math.round(BACK / BOUND), j = Math.floor((off.d - d0) / step), u = (off.d - d0) / step % 1; turn(Math.atan2(w.dx, w.dz), dt * 14);
        if (off.j !== j + d0) { off.j = j + d0; jump({x, z, dx: w.dx, dz: w.dz}, 1.35); if (!reduced) c.puff(x, g(x, z) - .1, z, 2); if (off.d < 5) c.cue('pat', .55); }
        const end = 1 - ease((off.d - flee.len + 1.2) / 1.2); stand(x, z, leap(u, .42, dt)); h.g.scale.setScalar(BIG * Math.max(.01, end)); shade.scale.multiplyScalar(end); h.coat.far(Math.hypot(pos.x - x, pos.z - z)); h.set(time, {still: true}); return; }
      if (away) { away += dt; if (!run && (away > 45 || Math.hypot(pos.x - FROM[0], pos.z - FROM[1]) > 22)) lay(); return; }
      const near = run?.near, fast = Math.min(1, dt * 7); let y = 0, wash = 0; h.g.scale.setScalar(BIG); doing.t += dt;
      if (near && doing.name !== 'watch' && (doing.name !== 'hop' || doing.t >= doing.for)) doing = {name: 'watch', t: 0, for: 1e9};
      if (!run && doing.name === 'watch') doing = {name: 'sit', t: 0, for: 1};
      if (doing.t >= doing.for || reduced && doing.name !== 'watch') doing = reduced ? {name: 'sit', t: 0, for: 1e9} : choose();
      if (doing.name === 'hop') { const k = part(doing.t, 0, doing.for - .16), i = Math.min(doing.n - 1, Math.floor(k * doing.n)), u = Math.min(1, k * doing.n - i), at2 = (i + ease(u)) / doing.n; here.x = doing.x0 + (doing.x - doing.x0) * at2; here.z = doing.z0 + (doing.z - doing.z0) * at2; const dx = doing.x - doing.x0, dz = doing.z - doing.z0, l = Math.hypot(dx, dz); turn(Math.atan2(dx, dz), dt * 12); if (k < 1) { y = leap(u, .1, dt); h.now.ears = -.4; } else h.pose('sit', fast); if (doing.last !== i && k < 1) { doing.last = i; jump({x: here.x, z: here.z, dx: dx / l, dz: dz / l}, .7); } }
      else if (doing.name === 'watch') { const up = run?.up, to = Math.atan2(fox.x - here.x, fox.z - here.z); turn(to + .5, dt * 6); h.pose(up ? 'alert' : 'sit', fast); h.now.ears += (.1 - h.now.ears) * fast; h.now.look += (-.4 - h.now.look) * fast; h.now.tilt = up ? .12 * Math.sin(doing.t * 1.7) : 0; }
      else { h.pose(doing.name, fast * .8); h.now.tilt *= 1 - fast; wash = doing.name === 'wash' ? ease(doing.t * 2) * ease((doing.for - doing.t) * 3) : 0; h.now.look += ((doing.name === 'sit' ? .55 * Math.sin(time * 1.1) : doing.name === 'nibble' ? .16 * Math.sin(time * 2.3) : 0) - h.now.look) * fast; if (doing.name === 'nibble') h.now.neck += Math.sin(time * 15) * .012; }
      stand(here.x, here.z, y); h.coat.far(Math.hypot(pos.x - here.x, pos.z - here.z)); h.set(time, {sniff: 1, wash, still: reduced});
    },
    renew() { if (h) lay(); },
  };
}
