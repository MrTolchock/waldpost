/* How a small boat floats down a brook. The current carries it: fast in the middle and through the narrows, slow along the
   banks. It keeps a little of its own way, turns as the water turns it, bumps against stones and banks and comes off them
   again. On the water it rocks, pitches and bobs like something light, each on its own spring, so no two moments are alike.
   `Afloat` is the look of it on the water: the shade under the hull, the ripples it sends out, the wake where the water runs
   past it, and its own picture upside down on the surface. */
import {THREE} from '../../../scene/materials.js';
import {bankAt} from '../big/tiles.js';

const RUNS = 1.12, HULL = .15, wander = (t, s) => Math.sin(t * .83 + s) * .5 + Math.sin(t * 1.37 + s * 2.3) * .32 + Math.sin(t * 2.21 + s * 4.1) * .18;

/** The stones of a stream between two samples, as the boat meets them: {x, z, r, k}. */
export function stonesOf(terrain, stream, from, to) {
  const out = []; for (let k = Math.ceil(from / 4) * 4; k <= to; k += 4) { const s = bankAt(terrain, stream, k).stone; if (s) out.push({x: s.x, z: s.z, r: s.sc * .92, k}); } return out;
}

/** c: {stream, stones, last: the sample where it comes to rest}. */
export function createDrift({stream, stones, last}) {
  const S = stream.samples, step = stream.len / stream.N, clampK = k => Math.max(1, Math.min(stream.N - 2, k)), here = {};
  /** The stream at index i: its middle, its direction, half its width, its level and how it falls there. */
  function at(i, o = here) { const k = Math.floor(clampK(i)), f = clampK(i) - k, a = S[k], b = S[k + 1], p = S[Math.max(0, k - 2)], q = S[Math.min(stream.N, k + 3)], l = Math.hypot(q.x - p.x, q.z - p.z) || 1; o.x = a.x + (b.x - a.x) * f; o.z = a.z + (b.z - a.z) * f; o.dx = (q.x - p.x) / l; o.dz = (q.z - p.z) / l; o.half = stream.width(k) / 2; o.y = stream.level[k] + (stream.level[k + 1] - stream.level[k]) * f; o.fall = (stream.level[Math.max(0, k - 2)] - stream.level[Math.min(stream.N, k + 3)]) / (5 * step); return o; }
  return {
    at,
    /** Puts the boat on the water at (x, z), let go with the speed (vx, vz). */
    launch(b, i, x, z, yaw, vx, vz) { Object.assign(b, {i, x, z, yaw, vx, vz, spin: .5, roll: b.roll || 0, rollV: 1.5, pitch: 0, pitchV: -1.3, lift: .03, liftV: -.42, slow: 0, hit: 0, rel: [0, 0], stir: 1, age: 0, seed: (b.k || 0) * 2.4 + i * .01}); return b; },
    /** One picture further. → 'bump' when it has just knocked against something hard, else null. */
    move(b, dt, calm = 1) {
      let said = null; for (let left = Math.min(dt, .1); left > 1e-5;) { const h = Math.min(left, 1 / 90); left -= h; if (step1(b, h, calm)) said = 'bump'; } return said;
    },
  };
  function step1(b, h, calm) {
    b.age += h; const o = at(b.i), nx = -o.dz, nz = o.dx; let off = (b.x - o.x) * nx + (b.z - o.z) * nz, hit = 0;
    b.i = clampK(b.i + ((b.x - o.x) * o.dx + (b.z - o.z) * o.dz) / step);
    // the current where it floats: a parabola across the brook, pressed through the narrows, wandering a little from side to side
    const edge = Math.min(1.15, Math.abs(off) / o.half), rest = Math.max(0, Math.min(1, (last - b.i) / 14)), run = RUNS * Math.max(.82, Math.min(1.35, 1.25 / (o.half * 2))) * (1 - .62 * edge * edge) * (1 + Math.min(1.2, o.fall * 9)) * (1 + .12 * wander(b.age * .9, b.seed + 9)) * rest, side = (.2 * wander(b.age * .7, b.seed) - .16 * off / o.half) * rest;
    const cx = o.dx * run + nx * side, cz = o.dz * run + nz * side; b.rel[0] = b.vx - cx; b.rel[1] = b.vz - cz; const drag = 1 - Math.exp(-h * 1.9), ox = b.vx, oz = b.vz; b.vx -= b.rel[0] * drag; b.vz -= b.rel[1] * drag;
    // against a stone: off it, turned by the knock; against the bank: softer, it scrapes along
    const knock = (px, pz, deep, back, hard) => { const v = b.vx * px + b.vz * pz; b.x += px * deep; b.z += pz * deep; if (v < 0) { const tx = -pz, tz = px, along = b.vx * tx + b.vz * tz; b.vx -= px * v * (1 + back); b.vz -= pz * v * (1 + back); if (v < -.12) { b.spin += (along >= 0 ? 1 : -1) * Math.min(2.6, -v * hard); const s = Math.sin(b.yaw), c = Math.cos(b.yaw); b.pitchV += (px * s + pz * c) * v * 1.9; b.rollV += (px * c - pz * s) * -v * 2.6; hit = Math.max(hit, -v); } } };
    const free = 1 - .75 * Math.max(0, Math.min(1, (b.slow - .9) / .8)); for (const s of stones) if (Math.abs(s.k - b.i) < 14) { const dx = b.x - s.x, dz = b.z - s.z, d = Math.hypot(dx, dz) || 1, r = s.r * free + HULL * .9; if (d < r) knock(dx / d, dz / d, r - d, .35, 3.2); }
    off = (b.x - o.x) * nx + (b.z - o.z) * nz; const room = Math.max(.08, o.half - HULL); if (Math.abs(off) > room) { const s = Math.sign(off); knock(-nx * s, -nz * s, Math.min(Math.abs(off) - room, h * 1.4), .1, 1.6); }
    b.slow = rest > .5 && Math.hypot(b.vx, b.vz) < .22 ? b.slow + h : Math.max(0, b.slow - h * .6);
    b.x += b.vx * h; b.z += b.vz * h;
    // the bow looks for the current, but every swirl turns it
    const want = Math.atan2(o.dx, o.dz), turn = Math.atan2(Math.sin(want - b.yaw), Math.cos(want - b.yaw)); b.spin += (1.15 * Math.sin(turn) + 1.05 * wander(b.age * .8, b.seed + 4) * rest + (off / o.half) * .35 * rest - b.spin * 1.05) * h; b.yaw += b.spin * h;
    // light on the water: three springs, pushed by the waves, by the turns and by each change of speed
    const s = Math.sin(b.yaw), c = Math.cos(b.yaw), ax = (b.vx - ox) / h, az = (b.vz - oz) / h, t = b.age, q = b.seed, rough = calm * (.75 + .5 * Math.min(1, run) + Math.min(1.2, o.fall * 10)), wr = rough * (.085 * Math.sin(t * 4.1 + q) + .06 * Math.sin(t * 6.3 + q * 1.7) + .04 * Math.sin(t * 2.3 + q * 3)), wp = rough * (.06 * Math.sin(t * 3.4 + q * 2) + .045 * Math.sin(t * 5.7 + q)), wl = rough * (.010 * Math.sin(t * 3.4 + q * 2 + .9) + .007 * Math.sin(t * 5.2 + q));
    b.rollV += (-42 * (b.roll - wr - b.spin * .05) - 2.1 * b.rollV - calm * .5 * Math.max(-6, Math.min(6, ax * c - az * s))) * h; b.roll += b.rollV * h;
    b.pitchV += (-58 * (b.pitch - wp - Math.min(.3, Math.max(0, o.fall) * 1.1)) - 2.8 * b.pitchV - calm * .35 * Math.max(-6, Math.min(6, ax * s + az * c))) * h; b.pitch += b.pitchV * h;
    b.liftV += (-52 * (b.lift - wl) - 2.6 * b.liftV) * h; b.lift += b.liftV * h; b.roll = Math.max(-.42, Math.min(.42, b.roll)); b.pitch = Math.max(-.32, Math.min(.32, b.pitch));
    b.y = o.y; b.stir += (Math.min(1, .3 + Math.abs(b.rollV) * .35 + Math.abs(b.liftV) * 2.2 + hit * 2) - b.stir) * (1 - Math.exp(-h * 2.2)); return hit > .22;
  }
}

/** What the water shows of a boat: `parts` are its meshes; `day` the light on the water. */
export function createAfloat(parts, day) {
  const time = {value: 0}, seen = {value: 0}, y = {value: 0}, shared = {transparent: true, depthWrite: false, side: THREE.DoubleSide};
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({name: 'boat wash', ...shared, uniforms: {uTime: time, uSeen: seen, uDay: day, uRel: {value: new THREE.Vector2()}, uStir: {value: 0}},
    vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vP;uniform float uTime,uSeen,uStir;uniform vec2 uRel;uniform vec3 uDay;
    void main(){vec2 p=vP;float a=atan(p.y,p.x),t=uTime,wob=.012*sin(a*3.+t*2.1)+.009*sin(a*5.-t*3.3)+.006*sin(p.x*31.+p.y*23.+t*5.);
      float k=length(p/vec2(.125,.29)),d=(k-1.)*mix(.125,.29,abs(p.y)/(abs(p.x)*2.3+abs(p.y)+.001))+wob;
      float shade=.62*exp(-max(d,0.)*10.);
      float lap=smoothstep(.028,.006,abs(d-.022))*(.45+.55*sin(a*4.+t*3.7)*sin(a*2.3-t*1.9));
      float w=sin(d*40.-t*8.5+wob*20.),ring=smoothstep(.35,1.,w)*exp(-d*6.5)*step(0.,d)*uStir;
      float v=length(uRel),wake=0.;if(v>.02){vec2 b=-uRel/v;float s=dot(p,b)-.1,c=abs(p.x*b.y-p.y*b.x),e=(c-.1-s*.42)/(.022+.05*max(s,0.));wake=exp(-e*e)*exp(-max(s,0.)*1.7)*step(0.,s)*smoothstep(.1,.55,v)*(.7+.3*sin(s*34.-t*12.));}
      float white=clamp(max(lap,0.)*.5+ring*.3+wake*.6,0.,.85)*(1.-smoothstep(.85,1.15,length(p/vec2(1.,1.3)))),A=white+shade*(1.-white);
      gl_FragColor=vec4(uDay*vec3(.95,1.,.98)*white/max(A,.001)+vec3(.02,.07,.07)*(1.-white/max(A,.001)),A*uSeen);
      #include <colorspace_fragment>
    }`})); wash.name = 'boat wash'; wash.renderOrder = 3; wash.visible = false;
  // its picture on the water: every corner is drawn where the eye meets it on the surface, bent by the small waves
  const glass = new THREE.ShaderMaterial({name: 'boat on the water', ...shared, vertexColors: true, uniforms: {uTime: time, uSeen: seen, uDay: day, uLevel: y},
    vertexShader: 'varying vec3 vC;varying float vH;uniform float uTime,uLevel;void main(){vC=color;vec3 w=(modelMatrix*vec4(position,1.)).xyz;float h=max(0.,w.y-uLevel),H=max(.2,cameraPosition.y-uLevel);vH=h;vec2 e=cameraPosition.xz-w.xz,n=normalize(vec2(-e.y,e.x));w.xz+=e*h/(H+h);w.xz+=n*h*.12*sin(h*24.-uTime*5.5);w.y=uLevel+.004;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: 'varying vec3 vC;varying float vH;uniform float uSeen,uTime;uniform vec3 uDay;void main(){float a=.5*(1.-smoothstep(.1,.62,vH))*(.72+.28*sin(vH*60.-uTime*6.));gl_FragColor=vec4(vC*uDay*.62,a*uSeen*step(.004,vH));\n#include <colorspace_fragment>\n}'});
  const twins = parts.map(p => { const m = new THREE.Mesh(p.geometry, glass); m.name = 'boat on the water'; m.renderOrder = 3; m.frustumCulled = false; m.visible = false; p.add(m); return m; });
  return {
    wash,
    show(b, k) { const on = k > .01, r = wash.material.uniforms.uRel.value, s = Math.sin(b.yaw), c = Math.cos(b.yaw); wash.visible = on; for (const m of twins) m.visible = on; if (!on) return; time.value = b.age; seen.value = k; y.value = b.y; wash.position.set(b.x, b.y + .006, b.z); wash.rotation.y = b.yaw; r.set(b.rel[0] * c - b.rel[1] * s, b.rel[0] * s + b.rel[1] * c); wash.material.uniforms.uStir.value = b.stir; },
  };
}
