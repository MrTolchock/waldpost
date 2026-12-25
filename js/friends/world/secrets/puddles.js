/* Puddles on the paths: they fill while it rains and dry up slowly afterwards. The sky and the dark trees lie in them, the
   drops draw rings. Fuchs hops in with both feet, once and once more; and when he just runs through, it splashes too.
   These are all the puddles there are. They always lie in the same dips. To stay light on the iPad, a puddle is only made
   once it rains and Fuchs comes near it (at most one in a picture), only drawn while it is on the screen, and its shader
   looks its noise up in a small picture. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, part, trick} from './common.js';
import {fbm, rng} from '../noise.js';

const AT = [[8, -3.05, .85], [0, 10, .9], [-17, 4.2, .95], [20.5, 2.5, .85], [5.5, 21.5, .85], [-8, -12, .85], [68.6, -37.1, .9], [-63.8, 32.5, .85], [29.9, 68.2, .9], [59, 6.1, .9], [-8.6, 57.1, .85], [-29.1, 35, .9]],
  // the smaller ones between them: [x, z, radius], in the dips of the paths, clear of everything else and not under the tall grass of the meadows (tests/little-secrets.test.cjs)
  MORE = [[-58.2, 49.3, .87], [46.4, 9.3, .78], [29.8, 14, .57], [83.1, -31.8, .58], [-4.9, 14.5, .51], [-4.6, -.5, .67], [37.7, -34.8, .7], [-11.5, 21.3, .71], [79.7, -22.6, .56],
    [-48.4, 58.5, .85], [84.7, -35.4, .54], [-47, 47.3, .54], [87.2, -46.2, .68], [49.5, 45, .5], [45.3, -41.6, .59], [-15.1, -32.8, .53], [1.8, 4.7, .79], [35.9, 21.2, .53],
    [18.1, 71.4, .51], [28.9, -28.1, .52], [-40.9, 43.6, .5], [24.2, -22.1, .57], [-55.7, -35, .55], [-10.5, -21.5, .51], [1.8, 39.6, .52], [3.9, 36.4, .55], [81.4, -25.9, .5],
    [-5.6, 51.8, .54], [72.4, -47.2, .51], [47.4, -43.6, .51], [32.5, -31.3, .52], [43.8, -65.6, .56], [16.6, -3.9, .53], [-37.1, 41.3, .51], [-53.4, 54, .6], [-25.3, 7.3, .54],
    [-50, 49.5, .5], [42.5, 30.2, .57], [6.8, 29.3, .54], [42.9, -39.4, .51], [34.3, 13.1, .53], [-43.8, 45.6, .54], [-.7, 44.2, .52], [-10.4, -17.3, .59], [47.5, 38.1, .5],
    [3.6, 15.2, .51], [73.7, -32.1, .52], [77.5, -27.1, .51], [-21.5, -43.4, .52], [61.6, -41.7, .52], [5.5, 32.1, .52], [68, 3, .55], [-24.5, 31.8, .5], [-18, 26.8, .56],
    [40.1, 26.7, .5], [44.7, 32.9, .53], [-49.5, -42.3, .53], [-29, 8.8, .5], [50, 40.8, .5], [40.3, 11.4, .57], [-6.7, 17, .5], [-37.8, 8.2, .57], [27.1, 10.6, .59],
    [82.2, -3.4, .52]],
  SEEN = 40, HOP = 1.05, T = {first: .2, end: 4.1}, DEEP = .035;

/** Random values at whole numbers, 256 × 256 of them, repeating. */
function noisePicture() {
  const n = 256, random = rng(41), data = new Uint8Array(n * n); for (let i = 0; i < data.length; i++) data[i] = random() * 256;
  const t = new THREE.DataTexture(data, n, n, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function puddles(c) {
  // `finger`: how big a small one is to the finger (m), so that a tap on the path beside it still sends Fuchs there
  const places = [...AT, ...MORE].map(([x, z, r], k) => ({x, z, r, up: .05, off: true, finger: Math.min(.75, r * .85), wide: k < AT.length, seed: k})); let run = null, home = null, lastStep = 0, level = 0;
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {uTime: {value: 0}, uLevel: {value: 0}, uRain: {value: 0}, uSky: {value: new THREE.Color()}, uHit: {value: new THREE.Vector4(0, 0, 9, 0)}}]);
  uniforms.uNoise = {value: noisePicture()};
  const stuff = new THREE.ShaderMaterial({name: 'puddle', uniforms, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute float aDeep;varying float vDeep;varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){vDeep=aDeep;vP=position;vec4 mvPosition=viewMatrix*vec4(position,1.);\n#include <fog_vertex>\ngl_Position=projectionMatrix*mvPosition;}',
    fragmentShader: `uniform float uTime,uLevel,uRain;uniform sampler2D uNoise;uniform vec3 uSky;uniform vec4 uHit;varying float vDeep;varying vec3 vP;
      #include <fog_pars_fragment>
      float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n1(vec2 p){vec2 i=floor(p),f=fract(p);return texture2D(uNoise,(i+f*f*(3.-2.*f)+.5)/256.).r;}
      vec2 ring(vec2 d,float age,float wide){float r=length(d),q=r-age*.55;return d/max(r,.02)*sin(q*46.)*exp(-q*q*wide)*exp(-age*2.2);}
      void main(){
        float full=uLevel*1.25-(1.-vDeep)-n1(vP.xz*7.)*.24-n1(vP.xz*2.3)*.12;float a=smoothstep(0.,.3,full);if(a<.01)discard;
        vec2 tilt=(vec2(n1(vP.xz*5.+uTime*.35),n1(vP.xz*5.+9.-uTime*.3))-.5)*.035;
        if(uRain>.01&&distance(cameraPosition,vP)<24.)for(int k=0;k<2;k++){vec2 q=vP.xz*(k==0?3.1:4.3)+float(k)*7.,id=floor(q);float t=uTime*1.15+h1(id)*7.,n=floor(t);vec2 at=id+.25+.5*vec2(h1(id+n),h1(id+n+5.));tilt+=ring((q-at)*.36,fract(t)*.62,420.)*.2*uRain*step(h1(id+n*1.7),.75);}
        if(uHit.z<2.2)tilt+=ring(vP.xz-uHit.xy,uHit.z*1.4,60.)*.42*uHit.w;
        vec3 V=normalize(cameraPosition-vP),N=normalize(vec3(tilt.x,1.,tilt.y)),R=reflect(-V,N);float F=.05+.95*pow(1.-max(dot(N,V),0.),3.2);
        // the sky between dark crowns, as it stands on its head in the water
        vec2 up=R.xz/max(.18,R.y);float crowns=smoothstep(.36,.74,n1(vP.xz*.55+up*1.5)*.65+n1(vP.xz*1.3+up*3.7)*.35+.1);vec3 sky=mix(uSky*vec3(.13,.16,.1),uSky*.84,crowns);
        vec3 mud=vec3(.16,.115,.075)*(.35+.65*dot(uSky,vec3(.333)))*(.8+.35*n1(vP.xz*14.));vec3 o=mix(mud*(1.-.35*smoothstep(0.,.6,full)),sky,clamp(F*1.75+.16,0.,.92));
        gl_FragColor=vec4(o,a*(.62+.36*smoothstep(0.,.4,full)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`});
  // out of sight from the start, so that the shader is ready before the first rain
  const ready = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)), stuff); ready.name = 'puddle shader'; ready.visible = false; c.scene.add(ready);
  /** One puddle: its rim follows the noise, its water lies level and climbs with the ground where that is higher. */
  function make(p) {
    const pos = [], hold = [], idx = [], N = p.wide ? 64 : 44, M = p.wide ? 6 : 4, k = p.seed; let y = 0; for (let i = 0; i < 8; i++) y += c.groundY(p.x + Math.cos(i / 8 * TAU) * p.r * .5, p.z + Math.sin(i / 8 * TAU) * p.r * .5) / 8; p.y = Math.max(y, c.groundY(p.x, p.z)) + .02;
    for (let i = 0; i < N; i++) { const a = i / N * TAU, edge = p.r * (.82 + .5 * (fbm(Math.cos(a) * 1.3 + k * 4, Math.sin(a) * 1.3 + 3) - .3));
      for (let j = 0; j <= M; j++) { const r = edge * j / M, x = p.x + Math.cos(a) * r * 1.12, z = p.z + Math.sin(a) * r * .82; pos.push(x, Math.max(p.y, c.groundY(x, z) + .012), z); hold.push(1 - j / M); }
      for (let j = 0; j < M; j++) { const q = i * (M + 1) + j, n = (i + 1) % N * (M + 1) + j; idx.push(q + 1, n, n + 1); if (j) idx.push(q, n, q + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDeep', new THREE.Float32BufferAttribute(hold, 1)); g.setIndex(idx);
    p.pool = new THREE.Mesh(g, stuff); p.pool.name = 'puddle'; p.pool.renderOrder = 2; p.pool.matrixAutoUpdate = false; home.add(p.pool);
  }
  return {
    kind: 'puddle', reach: 1.15, size: .75, at: null, clear: null, places,
    build(group) { home = group; },
    start(p, x, z) { if (!p.pool) make(p); const l = Math.hypot(p.x - x, p.z - z) || 1; run = {p, x, z, dx: (p.x - x) / l, dz: (p.z - z) / l, hits: 0}; },
    update(t, dt, reduced) {
      const {p} = run, water = p.y - DEEP, floor = c.groundY(run.x, run.z), look = {x: p.x, z: p.z, up: .1}, tight = .55; if (t > T.end) return null;
      const splash = k => { if (run.hits >= k) return; run.hits = k; uniforms.uHit.value.set(p.x, p.z, 0, 1); c.cue('splash', 3.4); if (reduced) return; for (const [n, up, out, drop] of [[30, 3.0, 2.3, .09], [22, 4.2, 1.0, .075]]) c.spray.burst(p.x, p.y + .05, p.z, n, {up, out, wide: .32, floor: p.y, drop}); c.spray.ring(p.x, p.y + .02, p.z, p.r * 1.05, .8); };
      if (reduced) { splash(1); return t > 2 ? null : {state: {action: 'gesture', gesture: 'giggle', u: .5}, yaw: .3, look}; }
      const yaw = run.dx > 0 ? .55 : -.55, first = t - T.first, second = first - HOP - .12;
      if (first < 0) return {state: trick('hopin', 0), yaw: Math.atan2(run.dx, run.dz), at: {x: run.x, y: floor, z: run.z}, flat: true, look};
      if (second > .8 * HOP) splash(2); else if (first > .8 * HOP) splash(1);   // also when a slow picture skips the moment itself
      if (first < HOP) { const u = first / HOP, k = ease(part(u, .22, .82)); return {state: trick('hopin', u), yaw: Math.atan2(run.dx, run.dz) * (1 - k) + yaw * k, at: {x: run.x + (p.x - run.x) * k, y: floor + (water - floor) * k + Math.sin(part(u, .22, .82) * Math.PI) * .62, z: run.z + (p.z - run.z) * k}, flat: true, look, tight}; }
      const on = {at: {x: p.x, y: water, z: p.z}, pos: {x: p.x, z: p.z}, flat: true, yaw, look, tight};
      if (second < 0) return {state: trick('hopin', 0), ...on};
      if (second < HOP) { const u = second / HOP; on.at.y += Math.sin(part(u, .22, .82) * Math.PI) * .5; return {state: trick('hopin', u), ...on}; }
      return {state: {action: 'gesture', gesture: 'giggle', u: part(t, T.first + 2 * HOP + .12, T.end)}, ...on};
    },
    stop() { run = null; },
    idle(dt, time, pos, {moving, reduced, rain, wet}) {
      const want = Math.min(1, Math.max(rain, (wet - .12) * 1.25)); level += Math.max(-dt * .035, Math.min(dt * .3, want - level)); uniforms.uLevel.value = level; uniforms.uTime.value = time % 1000; uniforms.uRain.value = rain; uniforms.uSky.value.copy(c.scene.fog.color); uniforms.uHit.value.z += dt;
      let first = null, nearest = SEEN, wide = null, bd = Infinity;
      for (const p of places) { const d = Math.hypot(p.x - pos.x, p.z - pos.z); if (p.wide && d < bd) { bd = d; wide = p; } if (p.pool) p.pool.visible = level > .02 && d < SEEN; else if (level > 0 && d < nearest) { nearest = d; first = p; } p.off = level < .45 || !p.pool; }
      if (first) make(first);
      this.clear = level > .1 ? [wide.x, wide.z, wide.r * .85] : null;   // the small ones lie where no grass grows
      if (!run && moving && level > .4 && !reduced && time - lastStep > .27) for (const p of places) if (p.pool && Math.hypot(p.x - pos.x, p.z - pos.z) < p.r * .75) { lastStep = time; c.spray.burst(pos.x, p.y + .03, pos.z, 7, {up: 1.5, out: 1.1, wide: .18, floor: p.y, drop: .05}); uniforms.uHit.value.set(pos.x, pos.z, 0, .5); c.cue('splash', 1.1); }
    },
    fill() { level = 1; }, renew() {},
  };
}
