/* The springing plank at the top of the waterfall: half a larch trunk, hewn flat, its end held down by a boulder, its tip out over
   the edge. Fuchs hops on, runs to the tip, looks down, lets the wood throw him up once, and jumps ten metres down into the pool:
   the first time rolled up with a somersault, the next time head first, and so on in turn. He comes up again and swims (../swim.js). */
import {THREE} from '../../../scene/materials.js';
import {blob, ease, lumpy, mesh, part, trick} from './common.js';
import {fbm, rng} from '../noise.js';
import {SPLASH} from '../big/layout.js';

const G = 9.4, FLOAT = .86;            // FLOAT: how deep his feet hang when he swims, as in ../swim.js
const SIDE = -1.75;                    // how far beside the middle of the water the plank lies (towards the Steinbock)
const BACK = -2.3, TIP = 2.35, REST = .25, HALF = .27, THICK = .13;   // metres from the lip along the fall: both ends, the stone it bends over; half its width, its thickness
const ON = -.75, OFF = 2.05;           // where he hops on, where he jumps off
const RUN = 2.3, LOOK = .75, LOW = .24, UP1 = 2.7, UP2 = 4.3, DEEP = 2.1, UNDER = .62, RISE = .5;

const face = (rest, name, u) => ({...trick(name, u), rest});   // a pose told by numbers has no face of its own (faces.js)

/** The big splash: a crown of water that rises round him and falls back, a few hundred drops thrown out of it, and foam that
    spreads and melts. Everything runs on one clock (`go`), each drop on the path of a thrown stone. */
function bigSplash(noise) {
  const R = rng(88), N = 320, v = new Float32Array(N * 3), size = new Float32Array(N), U = {uT: {value: 9}, uBig: {value: 1}, uNoise: {value: noise}, uScale: {value: 700}}, END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', group = new THREE.Group(); group.name = 'soft splash';
  for (let i = 0; i < N; i++) { const a = R() * Math.PI * 2, mid = i < N * .3, out = mid ? R() * .7 : 1.1 + R() * 2.1, up = mid ? 4.5 + R() * 4 : 2.4 + R() * 4; v.set([Math.cos(a) * out, up, Math.sin(a) * out], i * 3); size[i] = .05 + R() ** 2 * .15; }
  const made = (g, vertexShader, fragmentShader, order) => { const m = new (g.isPointsShape ? THREE.Points : THREE.Mesh)(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U, vertexShader, fragmentShader: fragmentShader + END})); m.frustumCulled = false; m.renderOrder = order; group.add(m); return m; };
  const drops = new THREE.BufferGeometry(); drops.isPointsShape = true; drops.setAttribute('position', new THREE.BufferAttribute(v, 3)); drops.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  const points = made(drops, `uniform float uT,uBig,uScale;attribute float aSize;varying float vOn;void main(){float t=uT;vec3 p=vec3(position.x*t,position.y*uBig*t-4.7*t*t,position.z*t);p.xz+=normalize(position.xz+1e-4)*.3;vOn=step(-.02,p.y)*step(0.,t);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=vOn*min(60.,aSize*uScale/-mv.z);}`,
    'varying float vOn;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);if(r>.5||vOn<.5)discard;float lit=smoothstep(.25,0.,length(q-vec2(-.12,-.15)));gl_FragColor=vec4(mix(vec3(.72,.89,.94),vec3(1.),lit),smoothstep(.5,.38,r)*(.7+.3*lit));', 7); points.name = 'soft drops';
  points.onBeforeRender = (r, _, camera) => { U.uScale.value = r.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360)); };
  // the crown: u round it, v up its wall; its rim is ragged, and every tongue of it rises and falls by itself
  made(new THREE.CylinderGeometry(1, 1, 1, 64, 12, true).translate(0, .5, 0), `uniform float uT,uBig;uniform sampler2D uNoise;varying vec2 vUv;void main(){vUv=uv;float v=uv.y,t=uT,a=uv.x*6.2832,n=texture2D(uNoise,vec2(cos(a),sin(a))*.23+.5).r,top=max(0.,(3.6+3.6*n)*uBig*t-4.7*t*t),r=.38+1.15*t+v*v*(.25+.75*t);gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r,v*top,sin(a)*r,1.);}`,
    'uniform float uT;uniform sampler2D uNoise;varying vec2 vUv;void main(){if(uT<0.||uT>1.5)discard;float n=texture2D(uNoise,vec2(vUv.x*3.,vUv.y*.35-uT*.5)).r,m=texture2D(uNoise,vec2(vUv.x*7.,vUv.y*.8-uT*.9)).r,a=smoothstep(.3,.62,n*.6+m*.5-vUv.y*.22+.06)*(1.-smoothstep(.75,1.25,uT));gl_FragColor=vec4(mix(vec3(.6,.84,.88),vec3(1.),smoothstep(.35,.7,m+.25*vUv.y)),a*.9);', 6);
  made(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), 'uniform float uT,uBig;varying vec2 vP;void main(){vP=position.xz;float r=(.5+2.3*(1.-exp(-uT*1.8)))*(.55+.45*uBig);gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*r,.035,position.z*r,1.);}',
    'uniform float uT;uniform sampler2D uNoise;varying vec2 vP;void main(){if(uT<0.||uT>2.8)discard;float r=length(vP),n=texture2D(uNoise,vP*.55+uT*.03).r,m=texture2D(uNoise,vP*1.5-uT*.05).r,a=smoothstep(1.,.7,r)*smoothstep(.32+.2*uT,.62+.2*uT,n*.6+m*.55+.22*smoothstep(.5,.9,r))*(1.-smoothstep(1.2,2.8,uT));gl_FragColor=vec4(vec3(.95,1.,.99),a*.85);', 4);
  group.visible = false;
  return {group, go(x, y, z, big) { group.position.set(x, y, z); U.uT.value = 0; U.uBig.value = big; group.visible = true; }, step(dt) { if (group.visible && (U.uT.value += dt) > 2.8) group.visible = false; }};
}

export function springPlank(c) {
  const F = c.world.terrain.falls, g = c.groundY, [dx, dz] = F.dir, yaw = Math.atan2(dx, dz), at = (s, a = SIDE) => ({x: F.lip[0] + dx * s - dz * a, z: F.lip[1] + dz * s + dx * a});
  const high = (s => s + .34)(Math.max(...[-2.2, -1.5, -.8, 0, .3].map(s => g(at(s).x, at(s).z)))), water = F.level, stand = at(ON - .1, SIDE - .95), R = rng(417);
  const top = s => high + (s - REST) * .035;
  let plank = null, splash = null, rest = null, shade = null, run = null, count = 0, bend = 0, speed = 0, held = null, next = 3;
  /** How far the wood has gone down at s, when its tip is `bend` lower. */
  const sag = s => s <= REST ? 0 : bend * ((s - REST) / (TIP - REST)) ** 2;
  /* The beats, in seconds from when he stands beside the plank. */
  const hop = (2.7 + Math.sqrt(2.7 * 2.7 - 2 * G * Math.max(0, top(ON) - g(stand.x, stand.z)))) / G, k0 = ((OFF - REST) / (TIP - REST)) ** 2;
  // landing on the wood with speed v it gives by v·T·2/π, and throws him up again
  const T1 = .17, sink = UP1 * T1 * 2 / Math.PI, T2 = sink * Math.PI / 2 / UP2;
  const A = .2, B = A + hop, C = B + .12 + (OFF - ON) / RUN, D = C + LOOK, E = D + LOW + .1, H = E + 2 * UP1 / G, J = H + T1 + T2, y0 = top(OFF), air = (UP2 + Math.sqrt(UP2 * UP2 + 2 * G * (y0 - water))) / G, W = J + air, V = W + UNDER, END = V + RISE + .35, vIn = G * air - UP2;
  const land = {x: SPLASH[0], z: SPLASH[1]}, from = at(OFF);
  /** Where his feet are s seconds after he has left the wood. */
  const flight = s => { const u = Math.min(1, s / air); return {x: from.x + (land.x - from.x) * u, z: from.z + (land.z - from.z) * u, y: s < air ? y0 + UP2 * s - G / 2 * s * s : water}; };
  return {
    kind: 'plunge', reach: 1.1, size: .9, clear: [at(-.9).x, at(-.9).z, 1.5],
    places: [{...at(.2), up: 1, stand, touch: [-1.2, -.2, .8, 1.8].map(s => [at(s).x, top(s), at(s).z, .85])}],
    /** From up here a tap on the fall or on its pool means the jump. */
    above: p => g(p.x, p.z) > F.top - 1.5 && Math.hypot(p.x - F.lip[0], p.z - F.lip[1]) < 15,
    get held() { return !!run; },
    build(group) {
      const n = 40, ring = 14, pos = [], idx = [], len = TIP - BACK, grain = (x, y, z) => { const k = .84 + .2 * Math.sin(z * 46 + Math.sin(x * 2.1) * 3 + fbm(x * 1.4, z * 9) * 7), moss = Math.max(0, fbm(x * 1.5 + 5, z * 3 + 2) - .5) * 2.2 * (x < .6 ? 1 : .25); return new THREE.Color(y > -.03 ? '#c79a63' : '#7a583a').multiplyScalar(k).lerp(new THREE.Color('#6f8b3c'), Math.min(.75, moss)); };
      // along x from its back end (x = s); flat above, round with bark below, the tip worn round
      for (let i = 0; i <= n; i++) { const u = i / n, s = BACK + u * len, w = HALF * (1 - .1 * u + .05 * (fbm(s * 1.3, 3) - .5)) * Math.sqrt(Math.min(1, (1 - u) * 9 + .25)); for (let j = 0; j < ring; j++) { const flat = j < 5, a = flat ? 0 : Math.PI * (j - 4) / (ring - 4); pos.push(s, flat ? -.006 * Math.abs(j - 2) : -Math.sin(a) * THICK * (1 + .25 * fbm(s * 3, j)) - .012, flat ? w * (j - 2) / 2 : w * Math.cos(a)); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < ring; j++) { const a = i * ring + j, b = i * ring + (j + 1) % ring; idx.push(a, b, a + ring, b, b + ring, a + ring); }
      for (const [i, turn] of [[0, 1], [n, 0]]) for (let j = 1; j < ring - 1; j++) { const a = i * ring; idx.push(...(turn ? [a, a + j + 1, a + j] : [a, a + j, a + j + 1])); }
      const wood = new THREE.BufferGeometry(); wood.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); wood.setIndex(idx); wood.computeVertexNormals();
      plank = mesh([[wood, grain]], 'plank'); const o = at(0); plank.position.set(o.x, 0, o.z); plank.rotation.y = Math.atan2(-dz, dx); plank.frustumCulled = false; group.add(plank); rest = plank.geometry.attributes.position.array.slice();
      // the boulder that holds it down, and the flat stone it bends over
      const stone = (x, y, z, n) => new THREE.Color('#8d8b84').multiplyScalar(.78 + .4 * fbm(x * 2.3, z * 2.3 + y * 3)).lerp(new THREE.Color('#70873f'), Math.max(0, Math.min(.85, (n - .35) * 1.3 + (fbm(x * 2 + 9, z * 2) - .5) * 1.6))), rock = (s, a, y, w, h, d, seed) => { const p = at(s, a); return [lumpy(new THREE.IcosahedronGeometry(1, 4), .22, 1.3, seed).scale(w, h, d).rotateY(yaw).translate(p.x, y, p.z), stone]; }, ground = s => g(at(s).x, at(s).z);
      group.add(mesh([rock(BACK + .25, SIDE, top(BACK) + .24, .58, .4, .5, 3), rock(BACK + .1, SIDE + .55, ground(BACK) + .08, .32, .3, .34, 8), rock(BACK + .2, SIDE - .55, ground(BACK) + .1, .34, .32, .3, 12), rock(REST, SIDE, top(REST) - THICK - .25, .46, .27, .3, 21)], 'plank stones', true));
      splash = bigSplash(c.look.T.noise); group.add(splash.group); shade = blob(.38); shade.visible = false; group.add(shade); this.shape();
    },
    shape() { const p = plank.geometry.attributes.position, a = p.array; for (let i = 0; i < p.count; i++) { const s = rest[i * 3]; a[i * 3 + 1] = rest[i * 3 + 1] + top(s) - sag(s); } p.needsUpdate = true; },
    start(p, x, z) { run = {x, z, done: new Set(), ball: count++ % 2 === 0}; },
    update(t, dt, reduced) {
      const once = (name, when, f) => { if (t >= when && !run.done.has(name)) { run.done.add(name); f(); } };
      const swims = {pos: land, yaw, at: {...land, y: water - FLOAT}, flat: true, swim: true, state: trick('swim', 0)};
      if (reduced) { if (t < 1.4) return {state: trick('peerdown', .5), yaw, at: {...from, y: y0}, flat: true, eye: {...from, y: y0 - 1}}; once('in', 0, () => c.cue('splash')); run = null; return swims; }
      const reach = Math.hypot(stand.x - run.x, stand.z - run.z) / 2.4; if (t < reach) { const u = t / reach; return {state: {moving: true, speed: 2.4}, yaw: Math.atan2(stand.x - run.x, stand.z - run.z), at: null, pos: {x: run.x + (stand.x - run.x) * u, z: run.z + (stand.z - run.z) * u}}; }
      t -= reach; held = null; const on = at(ON), ahead = {x: from.x + dx, y: y0 - .9, z: from.z + dz};
      if (t < B) { const q = Math.max(0, t - A), u = q / hop, y1 = g(stand.x, stand.z); once('hop', A, () => c.cue('step-grass')); return {state: trick('hopin', t / B), yaw: Math.atan2(on.x - stand.x, on.z - stand.z), at: {x: stand.x + (on.x - stand.x) * u, y: y1 + 2.7 * q - G / 2 * q * q, z: stand.z + (on.z - stand.z) * u}, flat: true}; }
      once('on', B, () => { c.cue('step-wood'); speed += .5; });
      if (t < C) { const q = Math.max(0, t - B - .12), s = Math.min(OFF, ON + RUN * q), p = at(s), n = Math.floor(q / .22); if (q > 0) once('step' + n, 0, () => c.cue('step-wood', .8)); held = .1 * ease((s - REST) / (OFF - REST)); return {state: q > 0 ? {moving: true, speed: RUN} : trick('touchdown', .5), yaw, at: {...p, y: top(s) - sag(s)}, flat: true, eye: ahead, near: .75}; }
      const eye = {...ahead, y: y0 - 2.2}, stood = .1;
      if (t < D) { held = stood; return {state: trick('peerdown', part(t, C, D)), yaw, at: {...from, y: top(OFF) - sag(OFF)}, flat: true, eye, near: .6}; }
      if (t < E) { const u = part(t, D, E); held = u < .7 ? stood + .14 * ease(u / .6) : (stood + .14) * Math.cos((u - .7) / .3 * Math.PI / 2); return {state: face('delighted', 'spring', {low: ease(u / .6) * (1 - ease((u - .72) / .28)), up: ease((u - .72) / .28)}), yaw, at: {...from, y: top(OFF) - sag(OFF)}, flat: true, eye, near: .6}; }
      if (t < H) { const q = t - E, u = q / (H - E); once('up', E, () => { c.cue('creak', .7); bend = 0; speed = -2.2; }); return {state: face('delighted', 'spring', {up: 1 - ease((u - .5) / .5), low: .35 * ease((u - .6) / .4)}), yaw, at: {...from, y: y0 + UP1 * q - G / 2 * q * q}, flat: true, eye, near: .5}; }
      if (t < J) { const q = t - H, k = q < T1 ? Math.sin(q / T1 * Math.PI / 2) : Math.cos((q - T1) / T2 * Math.PI / 2), low = q < T1 ? .35 + .65 * ease(q / T1) : 1 - ease((q - T1) / T2); once('press', H, () => { c.cue('step-wood', 1.5); c.cue('creak'); }); held = sink * k / k0; return {state: face('delighted', 'spring', {low, up: q < T1 ? 0 : ease((q - T1) / T2)}), yaw, at: {...from, y: y0 - sink * k + .03 * Math.min(1, k * 3)}, flat: true, eye: {...flight(0), y: y0 - 2.2}, near: .3}; }
      once('away', J, () => { bend = 0; speed = -3.6; });
      const s = t - J, far = flight(s + .5), view = {x: far.x, y: Math.max(water + .2, Math.min(y0 - 1.2, far.y)), z: far.z};
      if (t < W) { const p = flight(s); return {state: face('laugh', run.ball ? 'cannonball' : 'plunge', {s, air, tilt: Math.atan2(land.x === from.x ? 0 : Math.hypot(land.x - from.x, land.z - from.z) / air, G * s - UP2)}), yaw, at: p, pos: p, flat: true, eye: view, near: .3}; }
      const eyeIn = {...land, y: water + .2}, big = run.ball ? 1 : .62;
      once('in', W, () => { c.cue('splash', 1.6 * big); if (run.ball) c.cue('cavesplash', .8); splash.go(land.x, water, land.z, run.ball ? 1 : .6); c.spray.ring(land.x, water + .03, land.z, 2.9 * big, 1.8); c.spray.ring(land.x, water + .03, land.z, 1.6 * big, 1.2); for (let k = 0; k < 5; k++) c.drop(land.x + Math.cos(k * 1.26) * .4, land.z + Math.sin(k * 1.26) * .4, 1); });
      if (t < V) { const q = t - W, y = water - DEEP * (1 - Math.exp(-vIn * q / DEEP)); for (const [n, w] of [.25, .4, .52].entries()) once('bubble' + n, W + w, () => { c.spray.burst(land.x + (R() - .5) * .5, water, land.z + (R() - .5) * .5, 5, {out: .35, up: .7, wide: .2, floor: water - .04, drop: .06}); c.spray.ring(land.x, water + .03, land.z, .6, .8); }); return {state: face('laugh', run.ball ? 'cannonball' : 'plunge', {s: air, air, tilt: 0}), yaw, at: {...land, y}, pos: land, flat: true, eye: eyeIn, near: .6}; }
      // up again: out to his chest, and down to where he swims
      once('out', V + RISE * .45, () => { c.cue('plop'); c.spray.burst(land.x, water, land.z, 24, {out: 1.3, up: 2.6, wide: .3, floor: water - .05, drop: .1}); c.spray.ring(land.x, water + .03, land.z, 1.3, 1.2); });
      const q = t - V, rise = -DEEP + (DEEP - FLOAT + .3) * ease(q / RISE) - .3 * ease((q - RISE) / .35);
      if (t < END) return {state: q < RISE * .9 ? trick('surface', .45 * q / (RISE * .9)) : trick('comeup', part(q, RISE * .9, END - V)), yaw, at: {...land, y: water + rise}, pos: land, flat: true, eye: eyeIn, near: .6};
      run = null; return swims;
    },
    stop() { run = null; held = null; },
    idle(dt, time, pos, {moving, reduced}) {
      // the wood swings by itself as a spring does; now and then the wind rocks it, so that one sees what it can do
      if (held !== null) { bend = held; speed = 0; } else if (reduced) bend = speed = 0; else { if (!run && (next -= dt) < 0) { next = 4.5 + R() * 3; speed += .75; } for (let left = dt; left > 1e-5; left -= .004) { const h = Math.min(.004, left); speed += (-bend * 420 - speed * 4.2) * h; bend += speed * h; } }
      splash.step(dt); this.shape(); shade.visible = !!run && held !== null; if (shade.visible) { const p = at(OFF); shade.position.set(p.x, top(OFF) - sag(OFF) + .012, p.z); shade.scale.setScalar(.24); }
    },
    renew() { bend = speed = 0; count = 0; },
  };
}
