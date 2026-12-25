/* High up in the snow. Fuchs pats a snowball round and pushes it over the edge: it rolls down the slope, faster and faster,
   and grows with the snow it picks up, with its track behind it, until it bursts on the rocks below. */
import {THREE} from '../../../scene/materials.js';
import {TAU, blob, ease, lumpy, mesh, part, shape, trick} from './common.js';
import {reach} from '../textures.js';
import {fbm} from '../noise.js';

const AT = [78.4, -92.2], T = {round: 1.95, off: 2.45, joy: 2.3}, LONG = 3.1, SMALL = .13, FIRST = .21, BIG = .74, TRACK = 110;

export function snowball(c) {
  const up = new THREE.Vector3(0, 1, 0), g = c.groundY, terrain = c.world.terrain, place = {x: AT[0], z: AT[1], up: .12}, axis = new THREE.Vector3(), turn = new THREE.Quaternion(), old = {x: 0, z: 0}, bits = []; let ball = null, shade = null, track = null, run = null, roll = null, heaps = null, size = SMALL, points = 0;
  const lie = () => { size = SMALL; ball.visible = true; ball.scale.setScalar(size); ball.position.set(AT[0], g(...AT) + size * .8, AT[1]); place.off = false; };
  const slope = (x, z) => { const e = .45; return [(g(x + e, z) - g(x - e, z)) / (2 * e), (g(x, z + e) - g(x, z - e)) / (2 * e)]; };
  function mark(x, z, dx, dz, w) { if (points >= TRACK) return; const p = track.geometry.attributes.position, a = track.geometry.attributes.uv, i = points * 3; for (const [k, s] of [[0, -1], [1, 0], [2, 1]]) { const px = x - dz * s * w, pz = z + dx * s * w; p.setXYZ(i + k, px, g(px, pz) + .03, pz); a.setXY(i + k, k / 2, points); } points++; track.geometry.setDrawRange(0, Math.max(0, points - 1) * 12); p.needsUpdate = a.needsUpdate = true; }
  function burst() { const r = roll; roll = null; ball.visible = false; c.cue('snow'); c.puff(r.x, g(r.x, r.z) + size * .8, r.z, 7); for (const [k, b] of bits.entries()) { const a = k / bits.length * TAU + .3; b.life = 3.2; b.o.visible = true; b.o.scale.setScalar(size * (.22 + .24 * ((k * 7) % 5) / 5)); b.o.position.set(r.x + Math.cos(a) * size * .4, g(r.x, r.z) + size * (.5 + (k % 3) * .3), r.z + Math.sin(a) * size * .4); b.v.set(r.vx * .45 + Math.cos(a) * 1.5, 1.6 + (k % 4) * .5, r.vz * .45 + Math.sin(a) * 1.5); } }
  return {
    kind: 'snowball', reach: .62, size: .6, at: AT, places: [place],
    build(group) {
      const white = new THREE.Color(), snow = (x, y, z) => white.set('#e9eff6').lerp(new THREE.Color('#c4d3e4'), Math.min(1, Math.max(0, (fbm(x * 5 + 3, z * 5 + y * 4) - .38) * 1.9))), round = (k, seed) => lumpy(new THREE.SphereGeometry(1, k * 1.4 | 0, k), .16, 2.4, seed);
      ball = mesh([[round(30, 2), snow]], 'snowball'); shade = blob(.42); group.add(ball, shade);
      for (let k = 0; k < 9; k++) { const o = mesh([[round(9, k + 3), snow]], 'lump of snow'); o.visible = false; group.add(o); bits.push({o, v: new THREE.Vector3(), life: 0}); }
      heaps = mesh([[lumpy(new THREE.SphereGeometry(1, 18, 10), .2, 2, 9).scale(.34, .13, .3).translate(.34, 0, .16), snow], [lumpy(new THREE.SphereGeometry(1, 14, 8), .2, 2, 5).scale(.13, .1, .12).translate(-.2, .04, .24), snow]], 'loose snow'); heaps.position.set(AT[0], g(...AT) - .01, AT[1]); { const [sx, sz] = slope(...AT); heaps.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.set(-sx, 1, -sz).normalize()); } group.add(heaps);
      const t = new THREE.BufferGeometry(), idx = []; t.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRACK * 9), 3)); t.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(TRACK * 6), 2)); for (let i = 0; i < TRACK - 1; i++) for (const k of [0, 1]) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } t.setIndex(idx); t.setDrawRange(0, 0);
      track = new THREE.Mesh(t, new THREE.ShaderMaterial({name: 'snow track', transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: {uFade: {value: 1}}, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;uniform float uFade;void main(){float x=vU.x*2.-1.,a=(1.-x*x)*(.8+.2*sin(vU.y*2.1))*smoothstep(0.,3.,vU.y);gl_FragColor=vec4(mix(vec3(.5,.6,.75),vec3(.72,.8,.9),smoothstep(-.2,.9,x)),a*.5*uFade);}'})); track.name = 'track of the snowball'; track.frustumCulled = false; track.renderOrder = 1; group.add(track); lie();
    },
    start(p, x, z) { run = {x, z, step: 0}; roll = null; points = 0; track.geometry.setDrawRange(0, 0); track.material.uniforms.uFade.value = 1; lie(); },
    update(t, dt, reduced) {
      const [sx, sz] = slope(...AT), l = Math.hypot(sx, sz) || 1; if (reduced ? t > 3 : run.done && t > run.done + T.joy) return null; const to = Math.atan2(AT[0] - run.x, AT[1] - run.z);
      if (t < T.off) { size = SMALL + (FIRST - SMALL) * ease(part(t, .3, T.round)); ball.scale.setScalar(size); ball.position.y = g(...AT) + size * .8; ball.rotation.y = Math.sin(t * 9) * .3 * part(t, .3, .6); if (Math.floor(t / .42) > run.step && t < T.round) { run.step++; c.cue('pat', .7); } }
      else if (!run.off) { run.off = true; place.off = true; roll = {x: AT[0], z: AT[1], vx: -sx / l * .8, vz: -sz / l * .8, far: 0, t: 0}; c.cue('snow'); }
      const at = (roll && {x: roll.x + roll.vx * .75, z: roll.z + roll.vz * .75}) || (run.last ||= {x: AT[0], z: AT[1]}); if (roll) run.last = {x: roll.x + roll.vx * .75, z: roll.z + roll.vz * .75}; else if (run.off && !run.done) run.done = t; const k = roll || run.off ? Math.min(1, 13 / Math.max(.1, Math.hypot(at.x - run.x, at.z - run.z))) : 1, go = roll || run.off ? 1.75 * k : 1, look = {x: run.x + (at.x - run.x) * go, z: run.z + (at.z - run.z) * go, up: roll || run.off ? -Math.min(8, Math.max(0, g(run.x, run.z) - g(at.x, at.z)) * .85) : 0};
      if (t < LONG) return {state: trick('pat', part(t, 0, LONG)), yaw: to, look, tight: t < T.off ? .6 : -.7};
      const watch = Math.atan2(at.x - run.x, at.z - run.z); return {state: !run.done ? trick('gaze', Math.min(.8, .02 + (t - LONG) * .3)) : {action: 'gesture', gesture: 'cheer', u: part(t, run.done, run.done + T.joy)}, yaw: watch, look, tight: -.7};
    },
    stop() { run = null; },
    idle(dt, time, pos) {
      if (roll) { const r = roll, h = Math.min(dt, .05); r.t += h; const [sx, sz] = slope(r.x, r.z); r.vx += (-sx * 3 - r.vx * .42) * h; r.vz += (-sz * 3 - r.vz * .42) * h; old.x = r.x; old.z = r.z; r.x += r.vx * h; r.z += r.vz * h; const d = Math.hypot(r.x - old.x, r.z - old.z), v = Math.hypot(r.vx, r.vz) || 1; r.far += d; size = Math.min(BIG, FIRST + r.far * .036); ball.scale.setScalar(size); ball.position.set(r.x, g(r.x, r.z) + size * .82, r.z); turn.setFromAxisAngle(axis.set(r.vz / v, 0, -r.vx / v), d / size); ball.quaternion.premultiply(turn);
        r.sound = (r.sound || 0) + d; if (r.sound > .35 + size * .8) { r.sound = 0; c.cue('roll', Math.min(1, .3 + size) * Math.max(.35, 1 - Math.hypot(r.x - pos.x, r.z - pos.z) / 34)); }   // it crunches as it rolls, deeper as it grows, softer as it gets away
        if (r.far > points * .22) mark(r.x, r.z, r.vx / v, r.vz / v, size * .62); if (terrain.snow(r.x, r.z) < .6 || terrain.crag(r.x, r.z) > .05) burst(); else if (r.t > 1.5 && v < .4 || r.t > 11) roll = null; }
      shade.visible = ball.visible; if (ball.visible) { const p = ball.position, [sx, sz] = slope(p.x, p.z); shade.quaternion.setFromUnitVectors(up, axis.set(-sx, 1, -sz).normalize()); shade.position.set(p.x + size * .25, g(p.x + size * .25, p.z + size * .3) + .03, p.z + size * .3); shade.scale.setScalar(size * 1.25); }
      for (const b of bits) if (b.life > 0) { b.life -= dt; b.v.y -= 9 * dt; b.o.position.addScaledVector(b.v, dt); const f = g(b.o.position.x, b.o.position.z) + b.o.scale.x * .5; if (b.o.position.y < f) { b.o.position.y = f; b.v.set(b.v.x * .5, Math.abs(b.v.y) * .22, b.v.z * .5); } b.o.rotation.x += b.v.z * dt * 3; b.o.rotation.z -= b.v.x * dt * 3; if (b.life < .6) b.o.scale.multiplyScalar(Math.exp(-dt * 5)); if (b.life <= 0) b.o.visible = false; }
      if (place.off && !run && !roll) { const u = track.material.uniforms.uFade; u.value = Math.max(0, u.value - dt * .09); if (u.value <= 0 || Math.hypot(pos.x - AT[0], pos.z - AT[1]) > 24) { points = 0; track.geometry.setDrawRange(0, 0); lie(); } }
    },
    renew() { roll = null; points = 0; track.geometry.setDrawRange(0, 0); lie(); },
  };
}
