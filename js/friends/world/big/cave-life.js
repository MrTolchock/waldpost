/* What happens in the cave (layout CAVE) while Fuchs is there: his lantern, a Räbeliechtli, a hollowed turnip with little
   stars cut into it, whose light wanders over the walls; crystals that sing, each its own note, and send a ring of light
   through the rock; moss that wakes under his feet and goes to sleep again; the painted animals that begin to run when he
   comes near; the olm of the lake, who swims up to look at him; and the light all of that throws on Fuchs himself. */
import {THREE} from '../../../scene/materials.js';
import {TAU, clamp, lerp, sstep, rng} from '../noise.js';
import {caveLight, GLOW, LAMP} from './cave-rock.js';
import {paw as pawPrint} from './cave-paintings.js';

const CELLS = 128, END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
/** The notes of the crystals, in half tones above the lowest: whatever is tapped after one another sounds well together. */
const NOTES = [12, 7, 16, 9, 4, 0, 2, 19, 5, 14];

/** The lantern: the turnip with its lights, three strings and the stick; metres, hanging from (0, 0, 0). */
function lantern() {
  const all = new THREE.Group(), hang = new THREE.Group(), wood = new THREE.MeshLambertMaterial({color: '#8a6238', emissive: '#4a2408', emissiveIntensity: .6}), string = new THREE.MeshBasicMaterial({color: '#c9a878'}); all.name = 'lantern';
  const g = new THREE.LatheGeometry([[0, -.165], [.008, -.15], [.016, -.12], [.05, -.1], [.092, -.062], [.118, -.012], [.122, .03], [.108, .066], [.085, .086], [.07, .09], [.062, .08], [0, .06]].map(([r, y]) => new THREE.Vector2(r, y)), 34);
  const body = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: {uTime: caveLight.time, uK: {value: 1}}, vertexShader: 'varying vec3 vP,vN,vV;void main(){vP=position;vN=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}',
    fragmentShader: `uniform float uTime,uK;varying vec3 vP,vN,vV;float star(vec2 p){p=abs(p);return max(p.x,p.y)*.55+(p.x+p.y)*.62;}
      void main(){vec3 d=normalize(vP+vec3(0.,.005,0.));float f=clamp(dot(normalize(vN),normalize(-vV)),0.,1.);vec2 a=vec2(atan(d.z,d.x)*.9549297,asin(d.y)*1.9+.2);float row=floor(a.y);a.x+=row*.5;vec2 c=fract(a)-.5;float s=smoothstep(.33,.25,star(c*vec2(1.25,1.)))*step(abs(a.y),1.9),flick=.93+.07*sin(uTime*7.3)*sin(uTime*3.1+1.);
        float skin=smoothstep(.03,.07,vP.y);vec3 flesh=mix(vec3(.95,.3,.05),vec3(1.05,.6,.22),pow(f,1.5))*(.45+.6*f);vec3 col=mix(flesh,vec3(.45,.07,.26)*(.4+.6*f),skin*.85);col=mix(col,vec3(3.4,2.5,1.),s*(1.-skin*.6));col=mix(col,vec3(2.2,1.3,.5),step(.079,vP.y)*step(length(vP.xz),.066));gl_FragColor=vec4(col*flick*uK,1.);${END}}`}));
  body.position.y = -.3; hang.add(body); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + .4, p = new THREE.Vector3(Math.cos(a) * .078, -.215, Math.sin(a) * .078), l = p.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(.0028, .0028, l, 4), string); m.position.copy(p).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); hang.add(m); }
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(.011, .015, 1, 7).translate(0, .5, 0), wood); all.add(hang, stick);
  const c = document.createElement('canvas'); c.width = c.height = 64; { const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,196,120,.85)'); r.addColorStop(.3, 'rgba(255,150,60,.28)'); r.addColorStop(1, 'rgba(255,120,30,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55, fog: false})); halo.scale.setScalar(1.5); halo.position.y = -.3; halo.renderOrder = 6; hang.add(halo);
  all.traverse(o => { o.frustumCulled = false; }); return {all, hang, stick, body, halo};
}
/** The olm: a pale, slender creature of dark waters, with red gills like little feathers. Its middle at the origin, head towards +z. */
function olm() {
  const pos = [], col = [], idx = [], tone = new THREE.Color(), add = (g, c) => { const p = g.attributes.position, base = pos.length / 3; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); tone.set(typeof c === 'function' ? c(p.getX(i), p.getY(i), p.getZ(i)) : c); col.push(tone.r, tone.g, tone.b); } for (const i of g.index.array) idx.push(base + i); g.dispose(); };
  const L = .62, rad = t => t < .16 ? .036 + .022 * Math.sin(Math.PI * t / .16 * .9) : lerp(.04, .012, Math.pow((t - .16) / .84, 1.3)), N = 30, S = 12, body = new THREE.CylinderGeometry(1, 1, 1, S, N, true), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), fin = sstep(.55, .85, t) * (1 - sstep(.95, 1, t)), r = t < .01 || t > .99 ? .002 : rad(t) * Math.min(1, Math.sqrt(t / .05)); p.setXYZ(i, Math.sin(a) * r * (t < .16 ? 1.15 : 1) * (1 - .6 * fin), Math.cos(a) * (r * (t < .16 ? .8 : 1) + .034 * fin), L * (.5 - t)); } add(body, (x, y) => y < -.012 ? '#fff1ec' : '#f7c9c0');
  for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) { const g = new THREE.SphereGeometry(.01, 7, 5).scale(.7, 2.6, .8).rotateZ(-s * (.5 + k * .35)).rotateY(s * (.3 + k * .2)).translate(s * (.05 + k * .004), .032 - k * .012, L * .5 - .105 - k * .012); add(g, '#e0453f'); add(new THREE.SphereGeometry(.008, 6, 5).scale(1.6, 1.2, .7).translate(s * (.066 + k * .004), .046 - k * .018, L * .5 - .11 - k * .012), '#ef6a5c'); }
    add(new THREE.SphereGeometry(.0085, 8, 6).translate(s * .034, .02, L * .5 - .035), '#2a1518'); add(new THREE.SphereGeometry(.0028, 6, 4).translate(s * .039, .025, L * .5 - .031), '#ffffff'); for (const z of [.13, -.1]) add(new THREE.CapsuleGeometry(.007, .045, 3, 6).rotateZ(s * 1.15).translate(s * .05, -.022, z), '#f3bcb2'); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const u = {uSwim: {value: 0}, uFast: {value: 0}, uLift: {value: 0}, uSelf: {value: new THREE.Color(.2, .4, .5)}, uA: {value: 1}}, m = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, uniforms: {...u, uLamp: caveLight.lamp, uTurn: caveLight.turn}, vertexShader: `attribute vec3 color;uniform float uSwim,uFast,uLift;varying vec3 vC,vN,vW;varying float vY;void main(){vC=color;vec3 p=position;float t=.31-p.z,w=smoothstep(.02,.6,t);p.x+=sin(t*11.-uSwim)*(.012+.075*uFast)*w+sin(t*7.-uSwim*.5)*.01*w;float up=smoothstep(.25,.0,t);p.y+=uLift*up*.09;vec4 q=modelMatrix*vec4(p,1.);vW=q.xyz;vN=mat3(modelMatrix)*normal;vY=q.y;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `uniform vec3 uSelf;uniform float uA;varying vec3 vC,vN,vW;varying float vY;${LAMP}void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vW),l,warm=lamp(vW,n,l);float fr=pow(1.-max(dot(n,V),0.),2.);vec3 c=vC*(uSelf*(.7+.4*n.y)+warm*.7+.12)+vC*vec3(.9,.6,.6)*fr*.35;gl_FragColor=vec4(c,uA);${END}}`})); m.name = 'olm'; m.renderOrder = 2; m.frustumCulled = false; return {m, u};
}

export function createCaveLife({scene, world, gear, landmark, cue = () => {}}) {
  const T = world.terrain, C = world.layout.CAVE, R = rng(5150), at = (u, v) => [C.x + u, C.z - v], paw = new THREE.Vector3(), tip = new THREE.Vector3(), v = new THREE.Vector3(), light = {glow: new THREE.Color(), day: 0, beam: 0, lamp: 0}, o = new Float32Array(8), sing = caveLight.sing.value;
  const B = T.cave.bounds, x0 = C.x + B.u0, z0 = C.z - B.v1, w = B.u1 - B.u0, h = B.v1 - B.v0, cells = new Uint8Array(CELLS * CELLS), awake = new Float32Array(CELLS * CELLS), moss = new THREE.DataTexture(cells, CELLS, CELLS, THREE.RedFormat);
  moss.minFilter = moss.magFilter = THREE.LinearFilter; moss.unpackAlignment = 1; moss.needsUpdate = true; caveLight.moss.value = moss; caveLight.field.value.set(x0, z0, 1 / w, 1 / h);
  const low = T.ground(C.x, C.z) - C.sink, LAKE = low - C.pool[4], clusters = C.crystals.map(([u, q, s, hue, lu = 0, lv = 0], k) => { const [x, z] = at(u, q), L = s > .7 ? 1.1 + s * 1.55 : .5 + s * 1.15; return {k, x, z, y: T.ground(x, z), tx: x + lu * L * .8, tz: z - lv * L * .8, L, s, hue}; });
  const caster = new THREE.Raycaster();
  let prints = 0, lamp = null, out = 0, sway = 0, swayV = 0, sideways = 0, sideV = 0, ringT = -1, answered = 0, pet = null, last = {x: 0, z: 0}, stillFor = 0, mossT = 0, quiet = true;
  const swim = {x: C.x + C.pool[0] - 2, z: C.z - C.pool[1] + 1.5, yaw: 0, to: null, wait: 0, fast: 0, lift: 0, phase: 0};
  /** The lake's edge: 0 in its middle, 1 at the shore. */
  const shore = (x, z) => Math.hypot((x - C.x - C.pool[0]) / C.pool[2], (C.z - z - C.pool[1]) / C.pool[3]), swims = (x, z) => shore(x, z) < .97 && LAKE - T.ground(x, z) > .16 && !T.onCrossing(x, z);
  let choir = clusters;   // the crystals round him: the cave's, or the hidden chamber's
  function chime(k) { sing[k] = 1; const c = choir[k]; if (!c) return; caveLight.ring.value.set((c.x + c.tx) / 2, (c.y + (c.ty ?? c.y + c.L)) / 2, (c.z + c.tz) / 2, 0); const g = GLOW[c.hue]; caveLight.ringCol.value.set(g[0], g[1], g[2], 1.7); ringT = 0; answered = 1 << k; cue('crystal', 1 + NOTES[k % NOTES.length] / 100); }
  return {
    light, get lantern() { return out; }, clusters, chime,
    /** Which crystal a ray from the camera meets (its number), or -1. */
    crystal(ray, pos) { let best = -1, near = Infinity; for (const c of choir) { if (Math.hypot(c.x - pos.x, c.z - pos.z) > 17) continue; for (const [q, r] of [[.18, .36 + c.s * .55], [.45, .3 + c.s * .4], [.8, .24 + c.s * .22]]) { v.set(lerp(c.x, c.tx, q), lerp(c.y, c.ty ?? c.y + c.L, q), lerp(c.z, c.tz, q)); const d = ray.distanceToPoint(v), far = v.distanceTo(ray.origin); if (d < r + .012 * far && far < near) { near = far; best = c.k; } } } return best; },
    /** Where a ray meets the painted wall: {x, y, z, stand: where he stops in front of it}, or null. */
    wall(ray) { const m = landmark()?.painted; if (!m) return null; caster.ray.copy(ray); const h = caster.intersectObject(m, false)[0]; if (!h) return null; const W = caveLight.wall.value, l = 1 / Math.hypot(W.z, W.w), dx = W.z * l, dz = W.w * l, q = clamp((h.point.x - W.x) * W.z + (h.point.z - W.y) * W.w, .06, .94), t = (h.point.x - W.x) * W.z + (h.point.z - W.y) * W.w; if (t < -.02 || t > 1.02) return null; const x = W.x + dx * q * l, z = W.y + dz * q * l, side = T.cave(x - dz, z + dx).sd < T.cave(x + dz, z - dx).sd ? 1 : -1; const stand = {x: x - dz * side * 1.0, z: z + dx * side * 1.0}, floor = T.ground(stand.x, stand.z); return {x, z, y: clamp(h.point.y, floor + .95, floor + 1.45), stand}; },
    /** His paw print stays on the wall until the game is closed. */
    print(at) { const t = caveLight.paint.value, g = t?.image?.getContext?.('2d'); if (!g) return; const W = caveLight.wall.value, Y = caveLight.wallY.value, x = ((at.x - W.x) * W.z + (at.z - W.y) * W.w) * t.image.width, y = (1 - clamp((at.y - Y.x) / Y.y, .12, .9)) * t.image.height / 2, c = ['#a8442a', '#c98a35', '#d9a441', '#e9dcc3'][prints % 4]; const turn = Math.sin(++prints * 5) * .3; for (const s of [0, 1]) pawPrint(g, x, y + s * t.image.height / 2, 1.05, turn, c, true); t.needsUpdate = true; },
    /** A ring on the lake at (x, z). */
    drop(x, z, k = .5) { caveLight.wake.value.set(x, z, 0, k); },
    get wet() { return shore(last.x, last.z) < 1; }, LAKE, shore,
    /** `pos` Fuchs' place, `y` his feet, `ck` 0…1 how far in the cave he is, `yaw` where he faces. */
    update(dt, time, pos, y, {ck = 0, yaw = 0, moving = false, busy = false, reduced = false, scale = 800, room = null} = {}) {
      if (choir !== (room?.singers || clusters)) { choir = room?.singers || clusters; sing.fill(0); ringT = -1; caveLight.ringCol.value.w = 0; }
      const place = landmark(); caveLight.dots.value = scale; const near = room || Math.hypot(pos.x - C.x - 10, pos.z - C.z + 16) < 60; if (!near && quiet && out <= 0) return light;
      const inside = ck > .5 && !busy; out = clamp(out + (inside ? dt / .8 : -dt / .5), 0, 1); if (reduced) out = inside ? 1 : 0;
      /* the lantern: held out on its stick, it swings after him */
      if (out > 0 && !lamp) { lamp = lantern(); scene.add(lamp.all); }
      gear.raise?.(sstep(0, .5, out)); if (lamp) lamp.all.visible = out > 0;
      if (out > 0 && gear.paw(paw)) {
        const f = out < 1 ? 1 + 2.2 * (out - 1) ** 3 + 1.2 * (out - 1) ** 2 : 1, dx = Math.sin(yaw), dz = Math.cos(yaw); tip.set(paw.x + dx * .26 * f - dz * .06, paw.y + .27 * f, paw.z + dz * .26 * f + dx * .06);
        const speed = dt > 0 ? Math.min(4, Math.hypot(pos.x - last.x, pos.z - last.z) / dt) : 0; if (!reduced) { swayV += (-sway * 34 - swayV * 1.6 + (speed > .3 ? Math.sin(time * 9) * 3.2 - speed * .9 : Math.sin(time * 1.7) * .25)) * dt; sway = clamp(sway + swayV * dt, -.6, .6); sideV += (-sideways * 34 - sideV * 1.6 + (speed > .3 ? Math.sin(time * 4.5) * 3 : Math.cos(time * 1.3) * .22)) * dt; sideways = clamp(sideways + sideV * dt, -.5, .5); }
        lamp.stick.position.copy(paw).addScaledVector(v.set(dx, .9, dz).normalize(), -.09); v.copy(tip).sub(lamp.stick.position); lamp.stick.scale.set(1, v.length(), 1); lamp.stick.quaternion.setFromUnitVectors(paw.set(0, 1, 0), v.normalize());
        lamp.hang.position.copy(tip); lamp.hang.rotation.set(sway * dz + sideways * dx, yaw + time * .12 * (reduced ? 0 : 1), -sway * dx + sideways * dz); lamp.hang.scale.setScalar(Math.max(.01, f * 1.28)); lamp.body.getWorldPosition(v);
        const flick = reduced ? 1 : .95 + .05 * Math.sin(time * 7.3) * Math.sin(time * 3.1 + 1); caveLight.lamp.value.set(v.x, v.y, v.z, 1.75 * sstep(.35, 1, out) * flick * lerp(.25, 1, ck)); caveLight.turn.value = -lamp.hang.rotation.y; light.lamp = caveLight.lamp.value.w; lamp.halo.material.opacity = .75 * flick * out;
      } else { caveLight.lamp.value.w = 0; light.lamp = 0; }
      /* the light on Fuchs */
      if (room) { const g = room.glow; light.glow.setRGB(g[0], g[1], g[2]); light.day = g[3]; } else if (place?.light && ck > 0) { place.light(pos.x, y + .8, pos.z, 0, .75, .66, o); const k = 1 - Math.exp(-dt * 5); light.glow.r += (o[0] - light.glow.r) * k; light.glow.g += (o[1] - light.glow.g) * k; light.glow.b += (o[2] - light.glow.b) * k; light.day += (o[3] - light.day) * k; } else light.glow.setRGB(0, 0, 0), light.day = 0;
      light.beam = room ? 0 : ck * sstep(C.light[2] * 1.3, C.light[2] * .6, Math.hypot(pos.x - C.x - C.light[0], pos.z - C.z + C.light[1]));
      /* singing: the ring of light runs out, and the crystals it reaches answer softly */
      quiet = true; for (let k = 0; k < 16; k++) if (sing[k] > 0) { quiet = false; sing[k] = Math.max(0, sing[k] - dt * (sing[k] > .5 ? .8 : .45)); }
      if (ringT >= 0) { quiet = false; ringT += dt; const r = caveLight.ring.value; r.w = ringT * 7.5; caveLight.ringCol.value.w = 1.7 * Math.exp(-ringT * 1.15); for (const c of choir) if (!(answered >> c.k & 1) && Math.hypot(c.x - r.x, c.z - r.z) < r.w) { answered |= 1 << c.k; sing[c.k] = Math.max(sing[c.k], .55 * Math.exp(-ringT * .8)); } if (ringT > 3.4) { ringT = -1; caveLight.ringCol.value.w = 0; } }
      /* moss: awake where he walks */
      const step = Math.hypot(pos.x - last.x, pos.z - last.z); stillFor = step > .01 ? 0 : stillFor + dt; mossT += dt;
      if (mossT > .033 && ck > .01 && !room) { const d = Math.exp(-mossT * .55); mossT = 0; const ci = (pos.x - x0) / w * CELLS, cj = (pos.z - z0) / h * CELLS, reach = 1.25 / w * CELLS, reachJ = 1.25 / h * CELLS; for (let i = 0; i < awake.length; i++) awake[i] *= d; for (let j = Math.max(0, Math.floor(cj - reachJ)); j <= Math.min(CELLS - 1, cj + reachJ); j++) for (let i = Math.max(0, Math.floor(ci - reach)); i <= Math.min(CELLS - 1, ci + reach); i++) { const q = Math.hypot((i + .5 - ci) / reach, (j + .5 - cj) / reachJ), n = j * CELLS + i; awake[n] = Math.max(awake[n], awake[n] + (sstep(1, .15, q) - awake[n]) * .2); } for (let i = 0; i < cells.length; i++) cells[i] = awake[i] * 255; moss.needsUpdate = true; }
      /* the wall with the paintings */
      { const a = C.wall.from, b = C.wall.to, d = Math.hypot(pos.x - C.x - (a[0] + b[0]) / 2, C.z - pos.z - (a[1] + b[1]) / 2), want = reduced ? 0 : ck * sstep(6.2, 3.6, d); caveLight.alive.value += (want - caveLight.alive.value) * Math.min(1, dt * 1.5); }
      caveLight.wake.value.z += dt;
      /* the olm */
      const wet = shore(pos.x, pos.z); if (ck > .5 && !pet && place?.lake) { pet = olm(); scene.add(pet.m); } if (pet) { pet.m.visible = ck > .02 && wet < 6 && !room; if (pet.m.visible) {
        const s = swim, curious = wet < 1.75 && stillFor > 1.1 && !busy; if (curious && (!s.to || !s.to.fox)) { let best = null, bd = Infinity; for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, [cx, cz] = at(C.pool[0] + Math.cos(a) * C.pool[2] * .84, C.pool[1] + Math.sin(a) * C.pool[3] * .8), d = Math.hypot(cx - pos.x, cz - pos.z); if (d < bd && swims(cx, cz)) { bd = d; best = {x: cx, z: cz, fox: true}; } } s.to = best; } else if (!curious && s.to?.fox) s.to = null;
        if (!s.to && (s.wait -= dt) <= 0) { for (let k = 0; k < 20 && !s.to; k++) { const [cx, cz] = at(C.pool[0] + (R() * 2 - 1) * C.pool[2], C.pool[1] + (R() * 2 - 1) * C.pool[3]); if (swims(cx, cz) && swims((cx + s.x) / 2, (cz + s.z) / 2)) s.to = {x: cx, z: cz}; } s.wait = 1.5 + R() * 3; }
        const d = s.to ? Math.hypot(s.to.x - s.x, s.to.z - s.z) : 0, arrived = d < .12, go = s.to && !arrived; if (arrived && s.to && !s.to.fox) s.to = null; const face = go ? Math.atan2(s.to.x - s.x, s.to.z - s.z) : s.to?.fox ? Math.atan2(pos.x - s.x, pos.z - s.z) : s.yaw, turn = Math.atan2(Math.sin(face - s.yaw), Math.cos(face - s.yaw)); s.yaw += turn * Math.min(1, dt * 2.4); const pace = go ? (s.to.fox ? .85 : .42) * Math.max(.15, Math.cos(turn)) * Math.min(1, d * 1.6 + .2) : 0; s.fast += ((go ? 1 : .15) - s.fast) * Math.min(1, dt * 3); s.lift += ((s.to?.fox && arrived ? 1 : 0) - s.lift) * Math.min(1, dt * 2); if (!reduced) { s.x += Math.sin(s.yaw) * pace * dt; s.z += Math.cos(s.yaw) * pace * dt; s.phase += dt * (2.4 + 5 * s.fast); }
        pet.m.position.set(s.x, LAKE - .035 + .018 * s.lift + Math.sin(time * 1.4) * .006, s.z); pet.m.rotation.y = s.yaw; pet.m.scale.setScalar(1.35); pet.u.uSwim.value = s.phase; pet.u.uFast.value = s.fast; pet.u.uLift.value = s.lift; pet.u.uA.value = .62 + .33 * s.lift; pet.u.uSelf.value.setRGB(.34 + light.glow.r * .5, .5 + light.glow.g * .5, .56 + light.glow.b * .5);
        if (s.lift > .5 && !s.said) { s.said = true; this.drop(s.x, s.z, .25); cue('drip'); } if (s.lift < .1) s.said = false; } }
      last.x = pos.x; last.z = pos.z; return light;
    },
    /** Development and tests. */
    get counts() { return {lantern: out, awake: awake.reduce((a, b) => a + (b > .3), 0), singing: [...sing].filter(q => q > 0).length, olm: swim.lift}; },
  };
}
