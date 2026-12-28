/* What one sees from the top of the snowy mountain: a sea of fog over the lowlands, wooded hills standing out of it like
   islands, and the Alps behind. Drawn on one shell round the camera, on the side the camera looks to (north), and only
   up on the snow (forest3d.js), where it takes the place of the painted band and the woods below.
   The mountains are a real relief, looked at once from the summit while the mountain is being built, in small steps: the
   picture keeps for each point how much light it catches (red), how much snow lies there (green) and how far away it is
   (blue), so that the colours can follow the time of day, up to the Alpenglühen. No download. */
import {THREE} from '../../scene/materials.js';
import {vnoise as noise, sstep, lerp, clamp} from './noise.js';

const W = 2048, H = 512, ARC = 2.1, LOW = -.06, HIGH = .3; export const PICTURE = {arc: ARC, low: LOW, high: HIGH};   // the picture's width in radians, its lowest and highest line

// ridges: folded noise, each finer fold rougher where the mountain is already high
function relief(x, z, far) {
  let sum = 0, amp = .5, f = .058, keep = 1; const wx = (noise(x * .11 + 3, z * .11) - .5) * 7, wz = (noise(x * .11, z * .11 + 8) - .5) * 7; x += wx * far; z += wz * far;
  const mass = .35 + .95 * sstep(.3, .72, noise(x * .045 + 21, z * .045 + 4));   // a few great mountains and lower ranges between them
  for (let k = 0; k < 6; k++) { let n = 1 - Math.abs(2 * noise(x * f + k * 7.3, z * f - k * 3.1) - 1); n = n * n * (k ? 1 : .6 + .4 * n); sum += n * amp * keep; keep = clamp(n * 1.7, 0, 1); f *= 2.07; amp *= .5; }
  const hills = noise(x * .19 + 40, z * .19) * .7 + noise(x * .5, z * .5 + 9) * .3;
  return lerp((hills - .6) * 3.4, sum * mass * 14 - 2.1, far);
}

export function createPanorama({scene, sky, sun, behind, last}) {
  const u = {uMap: {value: null}, uAlps: {value: null}, uK: {value: 0}, uTime: {value: 0}, uDusk: {value: 0}, uSun: {value: sun}, uHor: {value: sky.horizon.value}, uTop: {value: sky.top.value}, uGlow: sky.glow, uRain: {value: 0}};
  const geometry = new THREE.SphereGeometry(100, 40, 40, Math.PI * 1.5 - ARC / 2, ARC, .55, Math.PI / 2 + .6);
  // Fading in, it lies over the painted band; once it is all there, one opaque shell stands for the sky and everything
  // under it, drawn last and only where nothing else is: one look into the picture above the horizon, two into the
  // noise below it, where four layers lay over each other before.
  const shell = full => new THREE.Mesh(geometry, new THREE.ShaderMaterial({side: THREE.BackSide, fog: false, depthWrite: false, transparent: !full, uniforms: u, defines: full ? {FULL: 1} : {},
    vertexShader: 'varying vec3 vD,vE;varying vec2 vA;void main(){vD=position;vA=vec2(atan(position.x,-position.z),asin(clamp(position.y*.01,-1.,1.)));vE=modelMatrix[3].xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D uMap,uAlps;uniform float uK,uTime,uDusk,uRain,uGlow;uniform vec3 uSun,uHor,uTop;varying vec3 vD,vE;varying vec2 vA;
      void main(){
        vec3 d=normalize(vD);float el=vA.y,cover=smoothstep(.006,-.006,el);vec4 m=vec4(0.);vec3 fog=uHor,col=uHor;
        if(el>${LOW}&&el<${HIGH})m=textureLod(uMap,vec2(vA.x/${ARC.toFixed(3)}+.5,(el-(${LOW}))/${(HIGH - LOW).toFixed(3)}),0.);
        float drop=max(-d.y,.004);
        if(el<.03){ // the sea of fog, a level far below the eye; its billows stay round towards the horizon
          float far=smoothstep(.3,.02,drop);vec2 f=normalize(d.xz),s=uSun.xz*.17;vec2 p=vE.xz*.016+f*pow(drop,-.72)*.7+vec2(uTime*.0011,0.);
          float lod=max(0.,log2(.0016/(drop*drop)));vec3 a=textureLod(uAlps,p,lod).rgb;float up=textureLod(uAlps,p+s,lod).r,c=a.r+(a.g-.5)*.16;
          vec3 deep=mix(vec3(.5,.64,.84),vec3(.47,.43,.62),uDusk),lit=mix(vec3(1.3,1.27,1.2),vec3(1.3,.84,.66),uDusk);
          fog=mix(deep,lit,clamp(.47+(c-.5)*2.4*(1.-.4*far)+(c-up)*2.6*(1.-.7*far),0.,1.));fog=mix(fog,mix(uHor,lit,.5),far*.45); }
        #ifdef FULL
        if(el>-.006){float h=clamp(d.y,0.,1.);col=mix(uHor,uTop,pow(h,.55))+vec3(1.,.86,.55)*pow(max(dot(d,uSun),0.),24.)*.6*uGlow;}
        col=mix(col,fog,cover);
        #else
        col=fog;
        #endif
        if(m.a>0.){ // the mountains: cold in the shade, warm in the sun, bluer the farther they are
          vec3 rockS=mix(vec3(.11,.16,.28),vec3(.23,.19,.33),uDusk),rockL=mix(vec3(.4,.38,.37),vec3(.78,.42,.33),uDusk),snowS=mix(vec3(.42,.56,.82),vec3(.5,.43,.66),uDusk),snowL=mix(vec3(1.4,1.36,1.26),vec3(1.5,.8,.6),uDusk);
          vec3 hill=mix(rockS,rockL,m.r)*mix(vec3(.62,.86,.62),vec3(1.),smoothstep(.1,.35,m.b)),alp=mix(hill,mix(snowS,snowL,m.r),m.g);
          alp=mix(alp,mix(uHor,uTop,.6),m.b*.3);alp=mix(alp,fog,smoothstep(.03,-.004,el)*.85*smoothstep(.15,.4,m.b));col=mix(col,alp,m.a); }
        col=mix(col*(1.-.2*uRain),uHor,uRain*.75);   // falling snow hides the distance
        #ifdef FULL
        gl_FragColor=vec4(col,1.);
        #else
        gl_FragColor=vec4(col,max(m.a,cover)*uK);
        #endif
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  const veil = shell(false), whole = shell(true); veil.renderOrder = -8; whole.renderOrder = last; behind(whole);
  for (const m of [veil, whole]) { m.frustumCulled = false; m.visible = false; m.name = 'panorama'; scene.add(m); }

  /** The picture of the mountains, in small steps. */
  function* steps() {
    if (u.uMap.value) return;
    const data = new Uint8Array(W * H * 4), row = el => (el - LOW) / (HIGH - LOW) * H;
    for (let i = 0; i < W; i++) {
      const az = (i / W - .5) * ARC, sa = Math.sin(az), ca = Math.cos(az); let top = 0, pr = 0, pg = 0, pb = 0;
      const look = (d, pd) => {
        const x = sa * d, z = ca * d, far = sstep(26, 48, d), h = relief(x, z, far), y = Math.min(H - 2, row(Math.atan((h - .55) / d)));
        if (h < -.25 || y <= top) return; const dense = Math.max(far, sstep(-.25, .12, h));   // hills stand in the fog up to their shoulders
        if (y - top > 3 && d - pd > .012) { const n = Math.min(10, Math.ceil((y - top) / 2)); for (let k = 1; k <= n; k++) look(pd + (d - pd) * k / n, d); return; }   // a steep face: look closer
        const e = .09, nx = (relief(x - e, z, far) - h) / e, nz = (relief(x, z - e, far) - h) / e, up = 1 / Math.hypot(nx, 1, nz), grain = noise(x * 2.3, z * 2.3 + h * 5) - .5;
        // light from the left, a little from the front
        const r = clamp((-nx * .74 + .5 - nz * .3) * up * 1.15 + .12 + grain * .22, 0, 1), g = far * sstep(.4, .5, up + (h - 3) * .03 + grain * .3) * sstep(.5, 1.6, h + grain), b = clamp((d - 9) / 70, 0, 1);
        const y0 = Math.ceil(top), y1 = Math.floor(y);
        for (let j = y0; j <= y1; j++) { const o = (j * W + i) * 4, t = top > 0 && Math.abs(b - pb) < .03 ? (j - top) / (y - top) : 1; data[o] = 255 * lerp(pr, r, t); data[o + 1] = 255 * lerp(pg, g, t); data[o + 2] = 255 * b; data[o + 3] = 255 * dense; }
        if (y1 + 1 < H) { const o = ((y1 + 1) * W + i) * 4; data[o] = 255 * r; data[o + 1] = 255 * g; data[o + 2] = 255 * b; data[o + 3] = 255 * (y - y1); }
        top = y; pr = r; pg = g; pb = b;
      };
      for (let d = 9, pd = 9; d < 95; pd = d, d *= d < 26 ? 1.009 : 1.0045) { if (top > row(Math.atan(12 / d))) break; look(d, pd); }   // stops where nothing behind can stand out any more
      if (i % 8 === 7) yield;
    }
    const t = new THREE.DataTexture(data, W, H); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; u.uMap.value = t;
  }
  return {steps, get ready() { return !!u.uMap.value; }, get map() { return u.uMap.value; },
    /** k: how much of it shows (0…1). True once it stands for the whole sky, so that the other layers can rest. */
    update(k, eye, time, dusk, rain, picture) {
      u.uAlps.value = picture || null; const on = k > .01 && !!u.uMap.value && !!picture, full = on && k > .995; veil.visible = on && !full; whole.visible = full; if (!on) return false;
      u.uK.value = k; u.uTime.value = time; u.uDusk.value = dusk; u.uRain.value = rain; veil.position.copy(eye); whole.position.copy(eye); return full;
    }};
}
