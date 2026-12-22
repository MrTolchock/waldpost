/* Water that flies: drops thrown up when somebody dives in, climbs out or shakes himself dry, and the rings they leave
   on the water. One small pool of points and five rings, only drawn while something is wet. */
import {THREE} from '../../scene/materials.js';

const DROPS = 90, RINGS = 5;

export function createSpray(scene, {random = Math.random} = {}) {
  const at = new Float32Array(DROPS * 3), size = new Float32Array(DROPS), drops = Array.from({length: DROPS}, () => ({life: 0, v: new THREE.Vector3(), floor: 0, size: .05}));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  const m = new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {uScale: {value: 700}},
    vertexShader: 'attribute float aSize;uniform float uScale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(44.,aSize*uScale/-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'void main(){vec2 q=gl_PointCoord-.5;float r=length(q);if(r>.5)discard;float lit=smoothstep(.2,.0,length(q-vec2(-.14,-.16)));gl_FragColor=vec4(mix(vec3(.62,.82,.9),vec3(1.),lit*.8+smoothstep(.3,.5,r)*.45),smoothstep(.5,.42,r)*(.55+.45*lit));}'});
  const points = new THREE.Points(g, m); points.name = 'spray'; points.frustumCulled = false; points.renderOrder = 7; points.visible = false; scene.add(points);
  const ringShape = new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), rings = Array.from({length: RINGS}, () => { const o = new THREE.Mesh(ringShape, new THREE.MeshBasicMaterial({color: '#f2fbff', transparent: true, depthWrite: false, opacity: 0, fog: false})); o.name = 'ring'; o.visible = false; o.renderOrder = 6; scene.add(o); return {o, t: 1, dur: 1, to: 1}; });
  let next = 0, nextRing = 0;
  return {
    /** `n` drops from (x, y, z): `out` sideways and `up` speed, within `wide` of the middle; they vanish at `floor`. */
    burst(x, y, z, n, {out = 1.6, up = 2.6, wide = .2, floor = y, drop = .07} = {}) { for (let k = 0; k < n; k++) { const i = next++ % DROPS, d = drops[i], a = random() * Math.PI * 2, w = Math.sqrt(random()); d.life = 1.4; d.floor = floor; d.size = drop * (.45 + .75 * random()); d.v.set(Math.cos(a) * out * (.35 + .65 * w), up * (.45 + .6 * random()), Math.sin(a) * out * (.35 + .65 * w)); at.set([x + Math.cos(a) * wide * w, y, z + Math.sin(a) * wide * w], i * 3); } points.visible = true; },
    ring(x, y, z, to = 1.3, dur = 1.1) { const r = rings[nextRing++ % RINGS]; r.t = 0; r.dur = dur; r.to = to; r.o.position.set(x, y, z); r.o.visible = true; },
    update(dt) {
      if (points.visible) { let any = false; for (let i = 0; i < DROPS; i++) { const d = drops[i]; if (d.life > 0) { d.life -= dt; d.v.y -= 9 * dt; at[i * 3] += d.v.x * dt; at[i * 3 + 1] += d.v.y * dt; at[i * 3 + 2] += d.v.z * dt; if (at[i * 3 + 1] < d.floor && d.v.y < 0) d.life = 0; any = true; } size[i] = d.life > 0 ? d.size * Math.min(1, d.life * 4) : 0; } g.attributes.position.needsUpdate = g.attributes.aSize.needsUpdate = true; points.visible = any; }
      for (const r of rings) if (r.o.visible) { r.t += dt / r.dur; const e = 1 - (1 - Math.min(1, r.t)) ** 2; r.o.scale.setScalar(.12 + r.to * e); r.o.material.opacity = .75 * (1 - e); if (r.t >= 1) r.o.visible = false; }
    },
  };
}
