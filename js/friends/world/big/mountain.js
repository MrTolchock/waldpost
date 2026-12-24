/* The snowy mountain (layout PEAK and CRAGS). The ground tiles carry Fuchs; what one sees is one mesh of its own laid
   over them: snowfields, rock ribs and the two horns, in the same half-metre grid as the tiles, so it never leaves the
   ground he walks on. Its shader decides for every pixel what is rock and what is snow: snow lies where it is flat
   enough, on every ledge, and ends in a crisp, thawing rim.
   - rock: tilted beds in cool and warm grey, cracks, darker under the snow's rim;
   - snow: warm in the sun and blue in the shade, combed by the wind, with crystals that flash close by;
   - late in the day the heights glow (Alpenglühen).
   The horns stand north of the ground one can walk on. */
import {THREE} from '../../../scene/materials.js';
import {fbm, vnoise, sstep} from '../noise.js';
import {reach} from '../textures.js';
import {mountainLife} from './mountain-life.js';

const BOX = {x0: 38, x1: 126, z0: -130, z1: -68}, STEP = .5;
/** [evening 0…1, crystals 0…1, the clock] (forest3d.js). */
export const alpine = {value: new THREE.Vector3(0, 1, 0)};

/* Two programs: `plain` for the open snow, without rock, holes or edges, so that the graphics chip can skip what lies
   behind it, and the full one for the rocks and the snow's rim. */
export function mountainMaterial(look, plain = false) {
  const name = plain ? 'snowfield' : 'mountain'; if (look.M[name]) return look.M[name];
  const m = new THREE.MeshLambertMaterial({color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1}); m.name = name; if (plain) m.defines = {...m.defines, PLAIN: 1};
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, {uRock: {value: look.T.crag}, uAlps: {value: look.T.alps}, uAlp: alpine});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mt;varying vec4 vMt;varying vec3 vMw,vMn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMt=mt;vMw=transformed;vMn=normal;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvFogDepth*=mix(.92,.5,smoothstep(12.,30.,vMw.y));');   // high up the air is clear
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRock,uAlps;uniform vec3 uAlp;varying vec4 vMt;varying vec3 vMw,vMn;float mSnow;vec4 mA;vec3 mN;\n' + RELIEF)
      .replace('#include <color_fragment>', `
      vec3 w=vMw,gn=normalize(vMn);float dist=length(vViewPosition),mRel=.6;mA=texture2D(uAlps,w.xz*.11+w.y*vec2(.05,.03));mN=gn;
      float mid=mA.r-.5,fine=mA.g-.5,rag=mid*.5+fine*.28;
      #ifndef PLAIN
      if(max(vMt.x,vMt.y)+rag<.2)discard;
      #endif
      float path=clamp(vMt.z*(1.+fine),0.,1.);vec3 snow=mix(vec3(1.31,1.36,1.45)*(.98+.16*mid),vec3(1.02,1.06,1.16),path*.75),rock=vec3(0.);mSnow=smoothstep(.22,.42,vMt.x+rag);
      #ifndef PLAIN
      // rock only where some can show
      if(mSnow<.999||vMt.y>.002||gn.y<.8){
        // seen from its broadest side (the grain breaks up the seams), the beds dipping to the east
        vec3 b=abs(gn)*vec3(1.,.9,1.)+vec3(.3,0.,-.3)*rag;float lod=floor(log2(max(1.,dist*.11/max(.22,dot(gn,cameraPosition-w)/dist)))+.5+rag);   // whole steps, frayed by the grain: half the looks into the pictures
        vec2 u=b.y>max(b.x,b.z)?w.xz*.12:b.x>b.z?vec2(w.z*.11+w.y*.03,w.y*.13+w.z*.035):vec2(w.x*.11,w.y*.13+w.x*.04)+.37;
        vec3 q=textureLod(uAlps,u*1.9,lod+1.).rgb;vec4 r=textureLod(uRock,u*1.15,lod);mN=crag(gn,b,r,vec2(.127,.15));mid=q.r-.5;fine=q.g-.5;
        mRel=mix(r.r,r.g,.16)*.62+q.r*.34+fine*.06+.05;
        float layer=.5+.5*sin(w.y*2.1+w.x*.5+w.z*.18+vMt.w*14.+mid*2.5);
        rock=mix(vec3(.34,.35,.39),vec3(.56,.5,.43),layer*layer);rock*=(.3+1.3*mRel)*mix(1.,.72,smoothstep(-.02,.2,mid)*(1.-layer));
        // snow: where it is flat enough; on rock only what a ledge can hold, more of it higher up
        float hold=gn.y+(mRel-.62)*.42+mid*.22+fine*.08,need=mix(.5,.66-.2*smoothstep(13.,27.,w.y),vMt.y);
        float rim=smoothstep(need-.13,need,hold);mSnow*=smoothstep(need,need+.045,hold);
        rock*=mix(vec3(1.),vec3(.62,.68,.8),rim*(1.-mSnow)*.7*smoothstep(.2,.5,vMt.x));
      }
      #endif
      diffuseColor.rgb=mix(rock,snow,mSnow);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { // relief: ripples the wind has combed into the snow; the rock's own comes from its picture
        float hh=mA.b*.045*smoothstep(60.,14.,dist)*(1.-path*.6)+path*mA.r*.22;
        vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
        vec3 grad=sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(det)*normal-clamp(grad,-abs(det)*1.4,abs(det)*1.4));
        #ifndef PLAIN
        normal=normalize(mix((viewMatrix*vec4(mN,0.)).xyz,normal,mSnow));
        #endif
      }`)
      .replace('#include <opaque_fragment>', `
      { float lum=dot(reflectedLight.directDiffuse,vec3(.33)),all=lum+dot(reflectedLight.indirectDiffuse,vec3(.33)),lit=smoothstep(.12,.62,lum/max(all,.001));
        outgoingLight*=mix(vec3(1.),mix(vec3(.7,.86,1.2),vec3(1.04,1.01,.95),lit),mSnow);
        // crystals: a few of the smallest cells face the light just now, as the eye moves
        #ifdef PLAIN
        if(dist<22.&&uAlp.y>.1){vec2 g=w.xz*24.,c=floor(g);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);
          if(h>.965)outgoingLight+=vec3(1.7,1.8,2.)*smoothstep(.9,1.,sin(h*9000.+dot(vViewPosition.xy/dist,vec2(61.,47.))))*smoothstep(.42,.1,length(fract(g)-.5))*lit*uAlp.y*smoothstep(22.,10.,dist); }
        #endif
        outgoingLight*=mix(vec3(1.),vec3(1.16,.92,.88),uAlp.x*smoothstep(15.,30.,w.y)*(.35+.65*lit)); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'wb-' + name; reach(m);
  return look.M[name] = m;
}

/** The rock's relief on a wall seen from its broadest side: `r`, the look into T.crag there (blue and alpha: how its height
    changes across and up). It is read from the picture, not worked out from one pixel to the next: that flickered
    as soon as the camera moved. `s`: the picture's repeats per metre, across and up. */
export const RELIEF = `vec3 crag(vec3 n,vec3 b,vec4 r,vec2 s){vec2 g=(r.ba-.5)*92.*s;g/=1.+.45*length(g);return normalize(n-(b.y>max(b.x,b.z)?vec3(g.x,0.,g.y):b.x>b.z?vec3(0.,g.y,g.x):vec3(g.x,g.y,0.)));}`;
/** T.crag: the wrapping rock picture (red: seen from above, green: from the side, with its beds) with its relief. */
function* cragPicture(T) {
  if (T.crag || !T.rock) return; const c = T.rock.image, N = c.width, src = c.getContext('2d').getImageData(0, 0, N, N).data, data = new Uint8Array(N * N * 4); yield;
  const h = (x, y) => { const o = (((y + N) % N) * N + (x + N) % N) * 4; return (src[o + 1] * .6 + src[o] * .4) / 255; }, code = d => Math.max(0, Math.min(255, 127.5 + 255 * d * N / 256));
  for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) { const o = (y * N + x) * 4; data[o] = src[o + 1]; data[o + 1] = src[o]; data[o + 2] = code(h(x + 1, y) - h(x - 1, y)); data[o + 3] = code(h(x, y + 1) - h(x, y - 1)); } if (y % 16 === 15) yield; }
  const t = new THREE.DataTexture(data, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; T.crag = t;
}

/** One picture for all of the mountain and its sea of fog: soft patches (red), a fine grain (green), ripples the wind has
    combed (blue). One look into it per pixel does what three did. Mirrored at its edges, so it needs none that meet. */
export function* alpsPicture(T) {
  yield* cragPicture(T); if (T.alps) return; const S = 512, data = new Uint8Array(S * S * 4), n = (x, y) => vnoise(x, y);
  for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) { const x = i / S * 16, y = j / S * 16, o = (j * S + i) * 4, wx = n(x * .5 + 9, y * .5) * 1.6;
      data[o] = 255 * (n(x, y) * .55 + n(x * 2 + 7, y * 2) * .3 + n(x * 4, y * 4 + 3) * .15); data[o + 1] = 255 * (n(x * 5.7 + 3, y * 5.7) * .5 + n(x * 11, y * 11 + 5) * .3 + n(x * 21, y * 21) * .2);
      data[o + 2] = 255 * (n(x * .5 + y * .25, y * 3.1 - x * 1.2 + wx) * .7 + n(x * 1.1 + y * .5, y * 6.7 - x * 2.6 + wx * 2) * .3); data[o + 3] = 255; }
    if (j % 8 === 7) yield;
  }
  const t = new THREE.DataTexture(data, S, S); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; T.alps = t;
}

export function mountainSteps(site, look, world, group, out) {
  const T = world.terrain, nx = Math.round((BOX.x1 - BOX.x0) / STEP) + 1, nz = Math.round((BOX.z1 - BOX.z0) / STEP) + 1;
  const pos = new Float32Array(nx * nz * 3), mt = new Float32Array(nx * nz * 4), here = new Uint8Array(nx * nz), tips = [[0, 0, 0, 11], [0, 0, 0, 7]];
  return [function* () {
    yield* alpsPicture(look.T);
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i, x = BOX.x0 + i * STEP, z = BOX.z0 + j * STEP, snow = T.snow(x, z), crag = T.crag(x, z); let px = x, pz = z;
        const y = T.ground(x, z) + crag; if (snow > 0 || crag > 0) here[k] = 1;
        if (crag > .5) { const s = Math.min(1, crag / 3) * .55; px += (fbm(y * .7 + x * .3, z * .7) - .5) * 2 * s; pz += (fbm(x * .7, y * .7 + z * .3 + 5) - .5) * 2 * s; }
        const pa = T.pathAt(x, z);
        pos[k * 3] = px; pos[k * 3 + 1] = y + .01; { const t = tips[x < 84 ? 0 : 1]; if (y > t[1]) { t[0] = px; t[1] = y; t[2] = pz; } } pos[k * 3 + 2] = pz; mt[k * 4] = Math.max(snow, sstep(1, 5, crag) * sstep(10, 14, y)); mt[k * 4 + 1] = sstep(.02, .5, crag); mt[k * 4 + 2] = snow * sstep(pa.w / 2 + .35, pa.w / 2 - .1, pa.d); mt[k * 4 + 3] = fbm(x * .12 + y * .05, z * .12);
      }
      yield;
    }
    const idx = [], field = [], rest = [], use = (i, j) => here[j * nx + i];
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { if (!(use(i, j) || use(i + 1, j) || use(i, j + 1) || use(i + 1, j + 1))) continue; const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1, open = [a, b, c, d].every(k => mt[k * 4] > .97 && mt[k * 4 + 1] === 0) && Math.max(Math.abs(pos[a * 3 + 1] - pos[d * 3 + 1]), Math.abs(pos[b * 3 + 1] - pos[c * 3 + 1])) < STEP * .8; (open ? field : rest).push(a, c, b, b, c, d); }
    idx.push(...field); idx.push(...rest);
    yield;
    // only the corners that are used
    const at = new Map(), P = [], A = []; for (let k = 0; k < idx.length; k++) { let n = at.get(idx[k]); if (n === undefined) { n = at.size; at.set(idx[k], n); const o = idx[k] * 3; P.push(pos[o], pos[o + 1], pos[o + 2]); const q = idx[k] * 4; A.push(mt[q], mt[q + 1], mt[q + 2], mt[q + 3]); } idx[k] = n; }
    yield;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('mt', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    for (const [name, from, count] of [['snowfield', 0, field.length], ['mountain', field.length, rest.length]]) {
      const part = new THREE.BufferGeometry(); for (const a in g.attributes) part.setAttribute(a, g.attributes[a]); part.setIndex(idx.slice(from, from + count)); part.boundingSphere = g.boundingSphere;
      const m = new THREE.Mesh(part, mountainMaterial(look, name === 'snowfield')); m.name = name; m.castShadow = m.receiveShadow = look.M.shadows; m.renderOrder = -1; group.add(m);   // first, so that what lies behind it costs nothing
    }
    yield; yield* mountainLife(world, look, group, tips, alpine);
  }];
}
