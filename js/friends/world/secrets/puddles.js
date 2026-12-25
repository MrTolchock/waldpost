/* Puddles on the paths: they fill while it rains and dry up slowly afterwards. The sky and the dark trees lie in them, the
   drops draw rings. Fuchs hops in with both feet, once and once more; and when he just runs through, it splashes too. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, part, trick} from './common.js';
import {fbm} from '../noise.js';

const AT = [[8, -3.05, .85], [0, 10, .9], [-17, 4.2, .95], [20.5, 2.5, .85], [5.5, 21.5, .85], [-8, -12, .85], [68.6, -37.1, .9], [-63.8, 32.5, .85], [29.9, 68.2, .9], [59, 6.1, .9], [-8.6, 57.1, .85], [-29.1, 35, .9]], HOP = 1.05, T = {first: .2, end: 4.1}, DEEP = .035;

export function puddles(c) {
  const places = AT.map(([x, z, r]) => ({x, z, r, up: .05, off: true})); let run = null, pool = null, lastStep = 0, level = 0;
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {uTime: {value: 0}, uLevel: {value: 0}, uRain: {value: 0}, uSky: {value: new THREE.Color()}, uHit: {value: new THREE.Vector4(0, 0, 9, 0)}}]);
  return {
    kind: 'puddle', reach: 1.15, size: .75, at: null, clear: null, places,
    build(group) {
      const pos = [], hold = [], idx = [], N = 80, M = 7;
      for (const [k, p] of places.entries()) { const base = pos.length / 3; let y = 0; for (let i = 0; i < 8; i++) y += c.groundY(p.x + Math.cos(i / 8 * TAU) * p.r * .5, p.z + Math.sin(i / 8 * TAU) * p.r * .5) / 8; p.y = Math.max(y, c.groundY(p.x, p.z)) + .02;
        for (let j = 0; j <= M; j++) for (let i = 0; i < N; i++) { const a = i / N * TAU, edge = p.r * (.82 + .5 * (fbm(Math.cos(a) * 1.3 + k * 4, Math.sin(a) * 1.3 + 3) - .3)), r = edge * j / M, x = p.x + Math.cos(a) * r * 1.12, z = p.z + Math.sin(a) * r * .82; pos.push(x, Math.max(p.y, c.groundY(x, z) + .012), z); hold.push(1 - j / M); }
        for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = base + j * N + i, b = base + j * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDeep', new THREE.Float32BufferAttribute(hold, 1)); g.setIndex(idx);
      const stuff = new THREE.ShaderMaterial({name: 'puddle', uniforms, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        vertexShader: 'attribute float aDeep;varying float vDeep;varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){vDeep=aDeep;vP=position;vec4 mvPosition=viewMatrix*vec4(position,1.);\n#include <fog_vertex>\ngl_Position=projectionMatrix*mvPosition;}',
        fragmentShader: `uniform float uTime,uLevel,uRain;uniform vec3 uSky;uniform vec4 uHit;varying float vDeep;varying vec3 vP;
          #include <fog_pars_fragment>
          float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
          float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
          vec2 ring(vec2 d,float age,float wide){float r=length(d),q=r-age*.55;return d/max(r,.02)*sin(q*46.)*exp(-q*q*wide)*exp(-age*2.2);}
          void main(){
            float full=uLevel*1.25-(1.-vDeep)-n1(vP.xz*7.)*.24-n1(vP.xz*2.3)*.12;float a=smoothstep(0.,.3,full);if(a<.01)discard;
            vec2 tilt=(vec2(n1(vP.xz*5.+uTime*.35),n1(vP.xz*5.+9.-uTime*.3))-.5)*.035;
            for(int k=0;k<2;k++){vec2 q=vP.xz*(k==0?3.1:4.3)+float(k)*7.,id=floor(q);float t=uTime*1.15+h1(id)*7.,n=floor(t);vec2 at=id+.25+.5*vec2(h1(id+n),h1(id+n+5.));tilt+=ring((q-at)*.36,fract(t)*.62,420.)*.2*uRain*step(h1(id+n*1.7),.75);}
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
      pool = new THREE.Mesh(g, stuff); pool.name = 'puddles'; pool.renderOrder = 2; pool.frustumCulled = false; group.add(pool);
    },
    start(p, x, z) { const l = Math.hypot(p.x - x, p.z - z) || 1; run = {p, x, z, dx: (p.x - x) / l, dz: (p.z - z) / l, hits: 0}; },
    update(t, dt, reduced) {
      const {p} = run, water = p.y - DEEP, floor = c.groundY(run.x, run.z), look = {x: p.x, z: p.z, up: .1}, tight = .55; if (t > T.end) return null;
      const splash = k => { if (run.hits >= k) return; run.hits = k; uniforms.uHit.value.set(p.x, p.z, 0, 1); c.cue('splash', 1.3); if (reduced) return; for (const [n, up, out, drop] of [[30, 3.0, 2.3, .09], [22, 4.2, 1.0, .075]]) c.spray.burst(p.x, p.y + .05, p.z, n, {up, out, wide: .32, floor: p.y, drop}); c.spray.ring(p.x, p.y + .02, p.z, p.r * 1.05, .8); };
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
      pool.visible = level > .02; for (const p of places) p.off = level < .45;
      this.clear = null; if (level > .1) { const p = places.reduce((a, b) => Math.hypot(b.x - pos.x, b.z - pos.z) < Math.hypot(a.x - pos.x, a.z - pos.z) ? b : a); this.clear = [p.x, p.z, p.r * .85]; }
      if (!run && moving && level > .4 && !reduced && time - lastStep > .27) for (const p of places) if (Math.hypot(p.x - pos.x, p.z - pos.z) < p.r * .75) { lastStep = time; c.spray.burst(pos.x, p.y + .03, pos.z, 7, {up: 1.5, out: 1.1, wide: .18, floor: p.y, drop: .05}); uniforms.uHit.value.set(pos.x, pos.z, 0, .5); c.cue('splash', .5); }
    },
    fill() { level = 1; }, renew() {},
  };
}
