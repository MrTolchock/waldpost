/* The night over the sea of fog, as one sees it when one flies there in a dream: a dark sky with a great moon, the Alps in its light, and far
   below the fog with its billows running past. In front of it clouds come by that burst when somebody flies through them, and thin trails that
   show where he has been. The Alps are the game's own picture (world/panorama.js), all round and by night. */
import {cloudKit} from './sky.js';
import {rng} from '../world/noise.js';
import {clamp, lerp} from './director.js';
import {THREE as T3} from '../../scene/materials.js';

const TAU = Math.PI * 2, l2q = new T3.Quaternion();

/** The whole of it on one ball round the camera. moon: which way it stands; big: its radius (rad). */
function backdrop(THREE, {map, noise, low, high}) {
  const u = {uMap: {value: map}, uNoise: {value: noise}, uMoon: {value: new THREE.Vector3(0, .2, -1).normalize()}, uBig: {value: .1}, uTime: {value: 0}, uDrift: {value: new THREE.Vector2()}};
  const m = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.ShaderMaterial({name: 'night over the fog', side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D uMap,uNoise;uniform vec3 uMoon;uniform float uBig,uTime;uniform vec2 uDrift;varying vec3 vD;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec3 d=normalize(vD);float el=asin(clamp(d.y,-1.,1.)),az=atan(d.x,-d.z),a=acos(clamp(dot(d,uMoon),-1.,1.));
        vec3 hor=vec3(.050,.098,.245),col=mix(hor,vec3(.0035,.0085,.045),pow(clamp(d.y,0.,1.),.50));
        float near=exp(-max(0.,a-uBig)*3.2);col+=vec3(.10,.165,.31)*near*.55+vec3(.42,.48,.56)*exp(-max(0.,a-uBig)*17.)*.26;
        // stars, fewer near the moon and none in the haze
        vec2 g=vec2(az*21.*cos(el*.9),el*21.),c=floor(g);vec2 at=vec2(h2(c),h2(c+7.3))*.7+.15;float s=h2(c+3.1),r=length(g-c-at);
        col+=vec3(.75,.82,1.)*smoothstep(.050*(.4+s),.0,r)*step(.62,s)*(.5+.4*sin(uTime*(1.+s*2.)+s*40.))*smoothstep(.1,.34,el)*(1.-near);
        // the moon, with the grey seas that one knows
        vec3 X=normalize(cross(vec3(0.,1.,0.),uMoon)),Y=cross(uMoon,X);vec2 p=vec2(dot(d,X),dot(d,Y))/sin(uBig);float disc=smoothstep(uBig,uBig-.0035,a),R=length(p);
        float sea=smoothstep(.44,.66,texture2D(uNoise,p*.085+vec2(.31,.12)).r*.75+texture2D(uNoise,p*.23+.4).r*.25+.10*(p.y-.3*p.x));vec3 face=mix(vec3(.86,.83,.73),vec3(.40,.43,.47),sea*.72);face*=1.-.20*R*R*R;face+=(texture2D(uNoise,p*.6).g-.5)*.09;
        col=mix(col,face,disc);
        // the sea of fog, far below; it runs past as he flies
        vec3 fog=hor;float cover=smoothstep(.006,-.006,el),drop=max(-d.y,.004);vec2 f=normalize(d.xz),toMoon=normalize(uMoon.xz);
        if(el<.03){float far=smoothstep(.34,.02,drop),lod=max(0.,log2(.0016/(drop*drop)));vec2 q=(uDrift+f*pow(drop,-.72)*.7)*.46,s=toMoon*.045;   // broad soft billows, smaller ones on them
          float k=textureLod(uNoise,q,lod+1.).r*.64+textureLod(uNoise,q*2.3+.37,lod+2.).r*.30+textureLod(uNoise,q*5.1,lod+3.).r*.06,up=textureLod(uNoise,q+s,lod+1.).r*.64+textureLod(uNoise,(q+s)*2.3+.37,lod+2.).r*.30+textureLod(uNoise,(q+s)*5.1,lod+3.).r*.06;
          float path=pow(max(0.,dot(f,toMoon)),9.);vec3 deep=vec3(.034,.066,.165),lit=mix(vec3(.135,.215,.43),vec3(.52,.62,.80),path*.9);float h=smoothstep(.24,.76,k);
          fog=mix(deep,lit,clamp(.10+h*.66*(1.-.35*far)+(k-up)*(2.9+1.6*path)*(1.-.6*far),0.,1.));fog=mix(fog,mix(hor,lit,.36),far*.62);}
        col=mix(col,fog,cover);
        // the Alps, where he flies; farther round they are the same, the other way round
        if(el>${low.toFixed(3)}&&el<${high.toFixed(3)}){float t=mod((az+.42)/2.1+.5,2.);t=t>1.?2.-t:t;vec4 m=textureLod(uMap,vec2(t,(el-(${low.toFixed(3)}))/${(high - low).toFixed(3)}),0.);
          if(m.a>0.){float side=.45+.75*pow(max(0.,dot(f,toMoon)),2.);vec3 rock=mix(vec3(.010,.018,.048),vec3(.050,.074,.14),m.r),snow=mix(vec3(.036,.066,.165),vec3(.30,.38,.56)*side,m.r),alp=mix(rock,snow,m.g);
            alp=mix(alp,hor,m.b*.42);alp=mix(alp,fog,smoothstep(.03,-.004,el)*.85*smoothstep(.15,.4,m.b));col=mix(col,alp,m.a);}}
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  m.name = 'night over the fog'; m.renderOrder = -100; m.frustumCulled = false; return {m, u};
}

const PUFF = `
uniform sampler2D uA,uNoise;uniform float uSeed,uTime,uK,uBurst;uniform vec2 uHit,uLight;varying vec2 vP;
float body(vec2 p){
  vec2 w=p-uHit;float r=length(w),b=uBurst;p-=w/(r+.2)*b*.72*exp(-r*.9);
  float a=texture2D(uA,p*.5+.5).r,sd=(a-.5)*2.,n1=texture2D(uNoise,p*.30+uSeed*1.7+uTime*.004).r,n2=texture2D(uNoise,p*.55-uSeed+uTime*.008).g,n3=texture2D(uNoise,p*1.4+uSeed).b;
  return sd+(n1-.56)*.24+(n2-.5)*.12+(n3-.5)*.05-b*(.03+.42*(1.-n2))*smoothstep(1.9,0.,r)-b*b*b*.42;
}
void main(){
  float f=body(vP);if(f<-.08)discard;vec2 e=vec2(.05,0.);vec2 g=vec2(body(vP+e.xy)-f,body(vP+e.yx)-f)/e.x;
  float thick=1.-exp(-max(f,0.)*5.5),edge=1.-smoothstep(0.,.3,f),lit=dot(normalize(vec3(-g*(.3+.7*edge),1.)),normalize(vec3(uLight*.95,.42))),shade=0.;
  for(int i=1;i<4;i++)shade+=smoothstep(-.03,.3,body(vP+uLight*.10*float(i)))*(.5-.08*float(i));
  float k=clamp(.62+.55*(lit-.35)-shade*.34,0.,1.);vec3 col=mix(vec3(.040,.070,.175),vec3(.155,.235,.44),smoothstep(.05,.55,k));col=mix(col,vec3(.60,.69,.86),smoothstep(.42,.95,k));
  col+=vec3(.30,.36,.45)*edge*smoothstep(.1,.9,dot(normalize(-g+1e-4),uLight));   // a bright rim where the moon shines through
  float a=smoothstep(-.08,.16,f);a=a*a*(3.-2.*a)*(.5+.5*thick);gl_FragColor=vec4(col,min(.96,a*1.1)*uK);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** root: everything together. `layer`: the only layer the camera sees up there. */
export function createDreamSky(THREE, picture, layer) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), root = new THREE.Group(), back = backdrop(THREE, picture), kit = cloudKit(THREE), quad = new THREE.PlaneGeometry(2, 2); root.name = 'dream of flying'; root.add(back.m);
  const puffs = Array.from({length: 9}, (_, i) => { const u = {uA: {value: kit.shape('abc'[i % 3])}, uNoise: {value: kit.tile}, uSeed: {value: i * .37 + .13}, uTime: {value: i * 5}, uK: {value: 0}, uBurst: {value: 0}, uHit: {value: new THREE.Vector2()}, uLight: {value: new THREE.Vector2(0, 1)}}, m = new THREE.Mesh(quad, new THREE.ShaderMaterial({name: 'cloud by night', transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: PUFF})); m.name = 'cloud by night'; m.frustumCulled = false; m.visible = false; root.add(m); return {m, u, at: V(), v: 0, size: 1, burst: 0, on: false, flip: i % 2 ? -1 : 1}; });
  /* what remains in the air behind his paws: two bands, each point carried away by the wind of the flight */
  const N = 46, trails = [0, 1].map(() => { const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(N * 6), 3), al = new THREE.BufferAttribute(new Float32Array(N * 2), 1), idx = []; for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', pos); g.setAttribute('al', al); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({name: 'trail', transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float al;varying float vA;void main(){vA=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float vA;void main(){if(vA<.004)discard;gl_FragColor=vec4(.62,.74,.95,vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})); m.name = 'trail'; m.frustumCulled = false; m.renderOrder = 2; root.add(m); return {m, pos, al, list: []}; });
  root.traverse(o => o.layers.set(layer)); const side = V(), way = V(), q = V(), l2 = V();
  return {
    root, puffs, u: back.u,
    fresh() { for (const p of puffs) { p.on = p.m.visible = false; p.burst = 0; } for (const t of trails) { t.list.length = 0; t.al.array.fill(0); t.al.needsUpdate = true; } back.u.uDrift.value.set(0, 0); },
    /** A cloud comes: at (V3), so fast against him (m/s), its half width. */
    send(at, v, size) { const p = puffs.find(o => !o.on); if (!p) return null; p.on = true; p.at.copy(at); p.v = v; p.size = size; p.age = p.burst = 0; p.hit = false; p.u.uBurst.value = 0; p.m.visible = true; return p; },
    /** He goes through it at `at`: it bursts there. */
    burst(p, at, camera) { p.hit = true; q.copy(at).sub(p.at).applyQuaternion(l2q.copy(camera.quaternion).invert()); p.u.uHit.value.set(q.x / p.size * p.flip, q.y / p.size); },
    /** Everything moves: `wind` the way the air goes against him, tips: his paws, camera: who looks. */
    step(dt, {camera, wind, speed, tips, k = 1}) {
      back.m.position.copy(camera.position); back.u.uTime.value += dt; back.u.uDrift.value.x -= wind.x * speed * dt * .034; back.u.uDrift.value.y -= wind.z * speed * dt * .034;
      const moon = l2.copy(back.u.uMoon.value).applyQuaternion(l2q.copy(camera.quaternion).invert());
      for (const p of puffs) { if (!p.on) continue; p.age += dt; p.at.addScaledVector(wind, p.v * dt); if (p.hit) p.burst = Math.min(1, p.burst + dt / .95); p.u.uBurst.value = 1 - (1 - p.burst) ** 2; p.u.uTime.value += dt; p.m.position.copy(p.at); p.m.quaternion.copy(camera.quaternion); { const g = p.size * (1 + .45 * p.u.uBurst.value); p.m.scale.set(g * p.flip, g, 1); }
        q.copy(p.at).applyMatrix4(camera.matrixWorldInverse); const far = -q.z, off = Math.abs(q.x) / Math.max(.1, far * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect); p.u.uK.value = clamp((far - 1.4) / 1.6) * clamp(p.age / .5) * (1 - p.burst ** 3) * k; p.u.uLight.value.set((moon.x - q.x / far) * p.flip, moon.y - q.y / far + .12).normalize(); p.m.renderOrder = far > 6 ? -10 - Math.round(far) : 4; if (p.burst >= 1 || p.age > 1 && off > 1.9 && p.v * (p.at.dot(wind)) > 0 && p.age > 2.2) { p.on = p.m.visible = false; } }
      trails.forEach((t, i) => { for (const o of t.list) { o.p.addScaledVector(wind, speed * dt * .55); o.t += dt; } const tip = tips?.[i]; if (tip) { t.list.unshift({p: tip.clone(), t: 0}); if (t.list.length > N) t.list.pop(); }
        const L = t.list; for (let j = 0; j < N; j++) { const a = L[Math.min(j, L.length - 1)], b = L[Math.min(j + 1, L.length - 1)], z = L[Math.max(0, j - 1)]; if (!a) break; way.subVectors(b?.p || a.p, z?.p || a.p); side.subVectors(camera.position, a.p).cross(way).normalize(); const w = .012 + .030 * Math.min(1, a.t * 1.6); t.pos.setXYZ(j * 2, a.p.x + side.x * w, a.p.y + side.y * w, a.p.z + side.z * w); t.pos.setXYZ(j * 2 + 1, a.p.x - side.x * w, a.p.y - side.y * w, a.p.z - side.z * w); const al = j < L.length ? .42 * clamp(a.t * 7) * clamp(1 - a.t / 1.35) * k : 0; t.al.setX(j * 2, al); t.al.setX(j * 2 + 1, al); }
        t.pos.needsUpdate = t.al.needsUpdate = true; });
    },
  };
}
/** A soft breast feather of an owl: loose down at its foot, brown bars towards its tip. Its foot lies along -x, LONG from end to end. */
export const LONG = .44;
export function plume(THREE) {
  const W = 256, H = 640, o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d'), R = rng(815), r = (a, b) => a + (b - a) * R(), mid = t => W / 2 + 8 * Math.sin(t * 2.6), at = t => H - 24 - t * (H - 52), bump = k => Math.sin(clamp(k) * Math.PI); x.lineCap = 'round';
  const barb = (t, side, long, lift, colour, wide, curl) => { const n = 8; x.strokeStyle = colour; x.lineWidth = wide; x.beginPath(); let px = mid(t), py = at(t), a = lift; x.moveTo(px, py); for (let i = 1; i <= n; i++) { a += curl * (R() - .42) - .02; px += Math.cos(a) * long / n * side; py -= Math.sin(a) * long / n; x.lineTo(px, py); if (curl > .2) { const b = r(0, TAU); x.moveTo(px, py); x.lineTo(px + Math.cos(b) * 6, py + Math.sin(b) * 6); x.moveTo(px, py); } } x.stroke(); };
  const mix = (a, b, k) => `rgba(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')},`, CREAM = [250, 242, 224], TAN = [222, 196, 156], BROWN = [128, 86, 52], DARK = [84, 54, 34];
  for (let i = 0; i < 800; i++) { const t = r(.02, .55); barb(t, R() < .5 ? -1 : 1, r(56, 110) * (.62 + .38 * bump((t + .1) / .62)), r(.15, .75), mix(CREAM, TAN, r(0, .7)) + r(.42, .78) + ')', r(1.1, 2), .5); }
  for (let i = 0; i < 1200; i++) { const t = .32 + .66 * (i / 1200), k = (t - .32) / .66, long = 74 * Math.pow(Math.max(0, 1 - Math.abs(k * 1.02 - .42) ** 2.2 / .32), .55) + 5, bar = Math.sin(k * 21) > .25 || k > .93; for (const s of [-1, 1]) barb(t, s, long * r(.93, 1.04), .62 + .32 * k, (bar ? mix(BROWN, DARK, r(0, .7)) : mix(CREAM, TAN, .35 + .6 * k * r(.6, 1))) + (.62 + .36 * k) + ')', 1.9, .05); }
  x.strokeStyle = 'rgba(226,206,168,.95)'; x.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30; x.lineWidth = lerp(4, 1, t); x.lineTo(mid(t), at(t) + (t === 0 ? 18 : 0)); } x.stroke();
  const map = new THREE.CanvasTexture(o); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const m = new THREE.MeshStandardMaterial({map, transparent: true, alphaTest: .05, side: THREE.DoubleSide, depthWrite: false, roughness: .95, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .22}), g = new THREE.Group(); g.name = 'the feather of the owl';
  const sheet = (roll, from, to, wide, lift) => { const pos = [], uv = [], idx = [], n = 12, M = 6, WIDE = LONG * .44; for (let i = 0; i <= n; i++) { const t = lerp(from, to, i / n); for (let j = 0; j <= M; j++) { const w = j / M * 2 - 1, y = .07 * (2 * t - 1) ** 2 - .02 * w * w * (t > .4 ? 1 : -.8) + lift, z = w * WIDE / 2 * wide; pos.push((t - .5) * LONG, y + z * Math.sin(roll), z * Math.cos(roll)); uv.push(j / M, t); } } for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; idx.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); const e = new THREE.Mesh(q, m); e.frustumCulled = false; e.renderOrder = 3; g.add(e); };
  sheet(0, 0, 1, 1, 0); for (const s of [-1, 1]) sheet(s * .75, 0, .42, .85, .004); return g;
}
