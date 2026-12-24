/* The hidden chamber of the cave: through the crack in the wall of the great hall Fuchs crawls into a geode, a hollow
   stone lined with amethyst (visits.js). It is seen like a geode that has been cut open: round the edge the bands of
   the agate, inside points of crystal on every side, a polished floor, and a nest of moss to lie down in. A chink in the
   rock lets a little daylight in (KEY); the lantern is the only warm light. */
import {THREE} from '../../../scene/materials.js';
import {TAU, fbm, rng, sstep} from '../noise.js';
import {caveLight, LAMP, shared} from './cave-rock.js';
import {crackLight, crystal, crystalMaterial, meshOf} from './cave-things.js';

const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const A = 3.15, B = 2.55, D = 2.75, MID = 1.02, CUT = 1.35;   // the hollow: half its width, height and depth; how high its middle is; where it is cut open
/** Bands of agate by their distance from the hollow: milky white, greys and a brownish one, a rusty line here and there. */
const BANDS = `vec3 bands(float d,float n){float q=d*7.5+n*1.6;vec3 a=mix(vec3(.72,.7,.68),vec3(.36,.35,.38),smoothstep(-.3,.6,sin(q)));a=mix(a,vec3(.3,.33,.37),smoothstep(.2,.9,sin(q*.53+1.7)));a=mix(a,vec3(.58,.46,.38),smoothstep(.72,.95,sin(q*.31+4.)));float line=smoothstep(.93,.985,sin(q*2.3+n*3.));a=mix(a,vec3(.42,.24,.13),line*.6);return a*(.86+.14*sin(q*9.));}`;

/** `x`, `z`: under the cave; `y`: far enough below it; `look`: the forest's pictures. */
export function createGeode({x: X, y: Y, z: Z, look}) {
  const R = rng(6021), r = (a, b) => a + (b - a) * R(), room = new THREE.Group(), group = new THREE.Group(), o = {pos: [], nor: [], col: [], cr: [], idx: []}, KEY = new THREE.Vector4(X - .75, Y + 3.5, Z - .35, 2.1), u = {...shared(look), uKey: {value: KEY}}; room.name = 'geode'; room.position.set(X, Y, Z); room.visible = false; group.position.set(-X, -Y, -Z); room.add(group);   // everything in it is measured in the forest's own places, as its light is
  const wallAt = (dx, dy, dz) => { const l = Math.hypot(dx / A, dy / B, dz / D), k = (1 + (fbm(dx * 1.7 + 4, dy * 1.7 + dz * 1.4) - .5) * .16) / l; return [dx * k, MID + dy * k, dz * k]; };

  /* the skin of the hollow, behind the crystals */
  { const pos = [], idx = [], N = 34, M = 48; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = i / N * 2.25, a = j / M * TAU, p = wallAt(Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), -Math.cos(t)); pos.push(X + p[0], Y + p[1], Z + p[2]); if (i && j) { const k = i * (M + 1) + j, q = k - M - 1; idx.push(q - 1, k, k - 1, q - 1, q, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({side: THREE.DoubleSide, uniforms: {...u, uC: {value: new THREE.Vector3(X, Y, Z)}}, vertexShader: 'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uC;uniform vec4 uKey;uniform sampler2D uAlps;uniform float uTime;varying vec3 vW;${LAMP}void main(){if(vW.z-uC.z>${CUT})discard;vec3 n=normalize(uC+vec3(0.,1.,0.)-vW),l,w=lamp(vW,n,l);vec4 a=texture2D(uAlps,vW.xy*.6+vW.z*.5);vec3 p=vW-uC;float up=smoothstep(-.2,2.6,p.y),in_=smoothstep(1.3,-2.4,p.z);vec3 k=uKey.xyz-vW;float day=(.35+.65*max(dot(n,normalize(k)),0.))/(1.+dot(k,k)/(uKey.w*uKey.w));vec3 c=mix(vec3(.02,.012,.035),vec3(.08,.05,.13),a.r)*(.35+a.g)*(.12+day*1.1)*mix(1.2,.8,up)*mix(.6,1.2,in_)+w*vec3(.07,.045,.08)*(.3+a.g);gl_FragColor=vec4(c,1.);${END}}`})); m.name = 'geode skin'; group.add(m); }

  /* its lining: great points, each with small ones round it, and between them hardly a gap */
  const NEAR = [];
  const grow = (dx, dy, dz, l, w, hue, k, tone) => { const p = wallAt(dx, dy, dz); if (p[1] < .02 || p[2] > CUT - .1 - w) return null; const q = [-p[0] * .85, (MID + .2 - p[1]) * .85, -p[2] * .7 + .25]; crystal(o, R, X + p[0], Y + p[1], Z + p[2], q[0] + r(-.3, .3), q[1] + r(-.3, .3), q[2] + r(-.2, .3), l, w, hue, k, tone); return {p, q}; };
  [[-.95, .15, -.35, 1.0], [-.62, .75, -.5, .95], [-.12, .92, -.95, 1.15], [.42, .85, -.6, .9], [.85, .42, -.5, 1.1], [1, -.12, -.2, .8], [.55, .12, -.95, 1.0], [-.38, .22, -1, 1.2], [.1, .5, -1, .85], [-.98, -.18, .12, .7]].forEach(([dx, dy, dz, l], k) => { const hue = k % 5 === 1 ? 4 : 3, g = grow(dx, dy, dz, l, .1 + l * .065, hue, k, 1); if (!g) return; NEAR.push([dx, dy, dz, k]);
    for (let n = 0; n < 9; n++) grow(dx + r(-.26, .26), dy + r(-.26, .26), dz + r(-.22, .22), l * r(.25, .62), .03 + l * r(.02, .05), hue, k, r(.75, 1.05)); });
  for (let n = 0; n < 2700; n++) { const a = R() * TAU, c = r(-1, .5), s = Math.sqrt(1 - c * c), d = [Math.cos(a) * s, Math.sin(a) * s, c]; if (d[0] < -.72 && d[1] < -.02 && d[2] < .1 && d[2] > -.75) continue; let k = 0, best = 9; for (const [x, y, z, i] of NEAR) { const q = Math.hypot(x - d[0], y - d[1], z - d[2]); if (q < best) { best = q; k = i; } } const l = r(.13, .26) * (R() < .08 ? 1.6 : 1); grow(...d, l, .05 + l * r(.12, .2), R() < .25 ? 4 : 3, k, r(.6, 1)); }
  const stones = meshOf(o, crystalMaterial(look, KEY), 'geode crystals', group); stones.frustumCulled = false;

  /* where it is cut open: agate, ring round ring, and outside the plain rock it lies in; and the floor, polished */
  const cut = new THREE.Mesh(new THREE.PlaneGeometry(19, 13).translate(X, Y + 1, Z + CUT), new THREE.ShaderMaterial({uniforms: {...u, uC: {value: new THREE.Vector3(X, Y, Z)}}, vertexShader: 'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 uC;uniform vec4 uKey;uniform sampler2D uAlps;uniform float uTime;varying vec3 vW;${LAMP}${BANDS}
      void main(){vec3 p=vW-uC;vec4 a=texture2D(uAlps,p.xy*.16+.3),b=texture2D(uAlps,p.xy*.9);vec2 e=vec2(p.x/${(A * .815).toFixed(3)},(p.y-${MID})/${(B * .815).toFixed(3)});float d=(length(e)-1.)*2.5+(a.r-.5)*.55+(a.g-.5)*.12;if(d<0.&&p.y>0.)discard;
        float below=smoothstep(0.,-.02,p.y)*step(d,.0);float q=d>0.?d:-p.y*1.1+(a.r-.5)*.3;vec3 c=bands(q,a.r*2.);float crust=smoothstep(1.05,1.3,d+(b.g-.5)*.2);c=mix(c,vec3(.2,.185,.17)*(.4+b.r),crust);
        vec3 V=normalize(cameraPosition-vW),l,w=lamp(vW+vec3(0.,0.,.4),vec3(0.,0.,1.),l);float glow=exp(-max(d,0.)*1.5);vec3 light=vec3(.05,.052,.058)*(.2+2.6*glow)+w*.42*glow;
        c=c*light*mix(1.,.55,crust)+vec3(.9)*pow(max(0.,1.-abs(p.x*.12+p.y*.2-.62+(a.g-.5)*.08)),40.)*.12*(1.-crust)*glow*.7;c+=vec3(.6,.57,.64)*smoothstep(.07,0.,abs(d))*step(0.,p.y)*.12;
        c*=smoothstep(2.5,.4,d)*(1.-.5*below);gl_FragColor=vec4(c,1.);${END}}`})); cut.name = 'geode cut'; group.add(cut);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2).scale(A * .96, 1, D * .96).translate(X, Y, Z), new THREE.ShaderMaterial({uniforms: {...u, uC: {value: new THREE.Vector3(X, Y, Z)}, uFoot: {value: new THREE.Vector3()}}, vertexShader: 'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 uC,uFoot;uniform vec4 uKey;uniform sampler2D uAlps;uniform float uTime;varying vec3 vW;${LAMP}${BANDS}
      void main(){vec3 p=vW-uC;if(p.z>${CUT})discard;vec4 a=texture2D(uAlps,p.xz*.17+.6),b=texture2D(uAlps,p.xz*1.1);vec3 V=normalize(cameraPosition-vW),N=normalize(vec3((b.r-.5)*.05,1.,(b.g-.5)*.05)),l,w=lamp(vW,N,l);
        float d=length(p.xz/vec2(${A},${D}));vec3 c=bands(d*2.3+(a.r-.5)*.6,a.r*2.)*vec3(.62,.58,.6);vec3 k=uKey.xyz-vW;float day=1./(1.+dot(k,k)/(uKey.w*uKey.w)),pool=smoothstep(1.15,.2,length(p.xz-vec2(.1,.2)+(a.rg-.5)*.5));vec3 light=vec3(.035,.034,.04)+vec3(.94,.97,1.)*day*(.22+.75*pool)+w*.62;
        // the points of crystal stand on their heads in the polished stone
        vec3 r=reflect(-V,N);vec2 m=vec2(atan(r.x,-r.z)*2.6+p.x*.5,r.y*3.+p.z*.4);vec2 cell=floor(m*vec2(3.,1.5));float h=fract(sin(dot(cell,vec2(12.98,78.2)))*43758.5),t=fract(m.x*3.)-.5,point=smoothstep(.5,.0,abs(t)+fract(m.y*1.5)*.35);float fr=.12+.88*pow(1.-max(dot(N,V),0.),3.);
        c=c*light+mix(vec3(.07,.055,.09),vec3(.36,.29,.44),h*point)*fr*(.25+day)+w*pow(max(dot(N,normalize(l+V)),0.),90.)*3.;c*=1.-.45*smoothstep(.42,.1,length(vW.xz-uFoot.xz));c*=1.-.6*smoothstep(.86,.97,d);
        gl_FragColor=vec4(c,1.);${END}}`})); floor.name = 'geode floor'; group.add(floor);

  /* the way back: a crack through which the lake's light comes */
  const door = new THREE.Vector3(X - 2.3, Y + .5, Z - .72); { const m = crackLight('vec3(.27,.32,.31)', 'vec3(.2,.23,.23)'); m.position.set(door.x + .02, Y + .72, door.z + .02); m.rotation.y = .95; m.name = 'way out'; m.renderOrder = 3; group.add(m); }

  /* the nest: moss, with ferns and little lights */
  const NEST = [1.18, -.78]; { const g = new THREE.SphereGeometry(1, 40, 16, 0, TAU, 0, Math.PI / 2), p = g.attributes.position, col = [], c = new THREE.Color(), hi = new THREE.Color('#8ea35c'), lo = new THREE.Color('#3f5a34'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.hypot(x, z), n = fbm(x * 4 + 3, z * 4), h = .3 * Math.sqrt(Math.max(0, 1 - q ** 6)) - .17 * sstep(.75, .1, q) + (n - .5) * .09; p.setXYZ(i, x * .86 * (1 + (n - .5) * .16), y < .001 ? -.02 : h, z * .7 * (1 + (n - .5) * .16)); c.copy(lo).lerp(hi, sstep(.2, .8, fbm(x * 9, z * 9 + 2)) * .8 + .1); col.push(c.r, c.g, c.b); } g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({vertexColors: true, emissive: '#16240c'})); m.position.set(X + NEST[0], Y, Z + NEST[1]); m.name = 'moss nest'; group.add(m);
    const tuft = [], tc = [], ti = []; for (let k = 0; k < 420; k++) { const a = R() * TAU, q = .62 + R() * .42, x = Math.cos(a) * q * .86, z = Math.sin(a) * q * .7, h = r(.05, .15), w = .012, b = tuft.length / 3, y = q < .95 ? .2 : .06, bx = r(-.05, .05), bz = r(-.05, .05); tuft.push(x - w, y, z, x + w, y, z, x + bx, y + h, z + bz); c.copy(lo).lerp(hi, R()); for (let n = 0; n < 3; n++) tc.push(c.r * (n === 2 ? 1.5 : .7), c.g * (n === 2 ? 1.5 : .7), c.b * (n === 2 ? 1.3 : .7)); ti.push(b, b + 1, b + 2); }
    const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(tuft, 3)); t.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3)); t.setIndex(ti); t.setAttribute('normal', new THREE.Float32BufferAttribute(tuft.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); const f = new THREE.Mesh(t, new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide, emissive: '#16240c'})); f.position.copy(m.position); f.name = 'moss tufts'; group.add(f); }

  /* the daylight that comes through the chink: a narrow shaft, and dust in it */
  { const top = new THREE.Vector3(KEY.x, KEY.y, KEY.z), foot = new THREE.Vector3(X + .1, Y, Z + .2), l = top.distanceTo(foot), g = new THREE.CylinderGeometry(.1, .72, l, 28, 1, true).translate(0, -l / 2, 0), m = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uTime: caveLight.time, uNoise: {value: look.T.noise}, uFoot: floor.material.uniforms.uFoot}, vertexShader: 'varying vec2 vU;varying vec3 vN,vV,vW;void main(){vU=uv;vW=(modelMatrix*vec4(position,1.)).xyz;vN=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(position,1.);vV=mv.xyz;gl_Position=projectionMatrix*mv;}',
      fragmentShader: `uniform float uTime;uniform sampler2D uNoise;varying vec2 vU;varying vec3 vN,vV,vW;uniform vec3 uFoot;void main(){float f=abs(dot(normalize(vN),normalize(vV))),n=texture2D(uNoise,vec2(vU.x*1.3+uTime*.006,vU.y*.05)).r;gl_FragColor=vec4(vec3(.92,.96,1.)*pow(f,2.2)*(.4+.9*n)*(.05+.2*vU.y*vU.y)*smoothstep(0.,.1,vU.y)*max(smoothstep(1.,1.5,vW.y-uFoot.y),smoothstep(.45,.95,length(vW.xz-uFoot.xz))),1.)   /* no edge of light across his fur */;\n#include <colorspace_fragment>\n}`})); m.position.copy(top); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), foot.sub(top).normalize()); m.name = 'geode daylight'; m.renderOrder = 6; group.add(m); }

  /* light that hangs in the air */
  const dust = new THREE.BufferGeometry(); { const p = [], s = []; for (let k = 0; k < 70; k++) { p.push(X + r(-2.6, 2.6), Y + r(.2, 3), Z + r(-2, 1)); s.push(R()); } dust.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); dust.setAttribute('aS', new THREE.Float32BufferAttribute(s, 1)); const m = new THREE.Points(dust, new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uTime: caveLight.time, uDots: caveLight.dots}, vertexShader: 'attribute float aS;uniform float uTime,uDots;varying float vA;void main(){vec3 p=position+vec3(sin(uTime*.2+aS*40.),sin(uTime*.27+aS*70.),cos(uTime*.23+aS*50.))*.22;vA=.35+.65*pow(.5+.5*sin(uTime*(.8+aS)+aS*90.),3.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uDots*(.012+.022*aS)/-mv.z;}', fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.95,.93,.9),vA*pow(max(0.,1.-d),2.2)*.8);\n#include <colorspace_fragment>\n}`})); m.name = 'geode dust'; m.frustumCulled = false; m.renderOrder = 6; group.add(m); }

  const mouth = {x: X - 1.62, z: Z - .28}, hall = {x: X - .1, z: Z + .25}, nest = {x: X + NEST[0], z: Z + NEST[1]}; let rest = 0, still = 0;
  return {
    group: room, y: Y, mouth, hall, nest, doorAt: door, doorSize: .8, gazeAt: new THREE.Vector3(nest.x, Y + .4, nest.z), view: {up: 1.75, back: 7.3, look: 1.28, ahead: .6, fit: 2.75}, /** For the light on Fuchs (cave-life.js). */ glow: [.4, .38, .44, .3],
    inside: (x, z, more = 0) => { const u = (x - X) / (A * .8), v = (z - Z) / (D * .76); return u * u + v * v < 1 - more * .1 && z - Z < CUT - .32; },
    /** He lies in the nest: 0…1. */ get rest() { return rest; },
    update(dt, time, at) { floor.material.uniforms.uFoot.value.set(at.x, Y, at.z); const there = Math.hypot(at.x - nest.x, at.z - nest.z) < .34; still = there && !at.moving ? still + dt : 0; rest = still > .5 ? Math.min(1, rest + dt * 1.6) : 0; },
    /** How high he stands there: in the middle of the nest. */ rise: (x, z) => .13 * sstep(.95, .6, Math.hypot((x - nest.x) / .86, (z - nest.z) / .7)),
  };
}
