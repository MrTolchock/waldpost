/* Shared, procedurally drawn textures and the one material per surface kind (blueprint 6.1, 7A).
   Everything is drawn on canvases at start-up: no downloads, so the forest works offline.
   Materials are created once, shared by every tile and never disposed. */
import {waveSteps} from './waves.js';
import {THREE} from '../../scene/materials.js';
import {TAU, rng, hash, vnoise} from './noise.js';
import {drawBigCells} from './big/atlas.js';
import {drawDecals} from './big/decals.js';

export function canvasTex(w, h, draw, {repeat = null, srgb = true} = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function leafShape(g, len, wid, base, mid, light) {
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(wid * .9, -len * .18, wid * .75, -len * .75, 0, -len);
  g.bezierCurveTo(-wid * .75, -len * .75, -wid * .9, -len * .18, 0, 0);
  const gr = g.createLinearGradient(-wid, 0, wid, -len); gr.addColorStop(0, base); gr.addColorStop(.6, mid); gr.addColorStop(1, light);
  g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(255,255,220,.28)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -len * .92); g.stroke();
  g.strokeStyle = 'rgba(30,60,10,.25)'; g.lineWidth = 1;
  for (let k = 1; k < 5; k++) { const y = -len * k / 5.4; g.beginPath(); g.moveTo(0, y); g.lineTo(wid * .55, y - len * .1); g.moveTo(0, y); g.lineTo(-wid * .55, y - len * .1); g.stroke(); }
}

/* ---------- shader patches ---------- */
/* The sun's shadows fade out with the distance from the camera (between shadowReach.x and .y metres) instead of
   ending at the edge of the shadow map, which moves now and then (forest3d.js keeps the map round what the camera
   sees, out to this reach). Materials of the forest set the uniform; anything that does not (0, 0) keeps its shadows. */
export const shadowReach = {value: new THREE.Vector2(0, 0)};
{
  const SC = THREE.ShaderChunk, call = 'getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )';
  const uniforms = 'uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];';
  if (SC.lights_fragment_begin.includes(call) && SC.shadowmap_pars_fragment.includes(uniforms) && !SC.shadowmap_pars_fragment.includes('ffShadowReach')) {
    SC.shadowmap_pars_fragment = SC.shadowmap_pars_fragment.replace(uniforms, uniforms + '\n\t\tuniform vec2 ffShadowReach;\n\t\t#define ffShadowFar( s ) mix( s, 1.0, ffShadowReach.y > 0.0 ? smoothstep( ffShadowReach.x, ffShadowReach.y, length( vViewPosition ) ) : 0.0 )');
    /* The same soft shadow for less work. It is looked up only where it can show: not where the ground turns away from
       the sun, nor beyond the reach. The five spots of each look-up lie on one disc that is turned as a whole for every pixel,
       so one sine and one cosine do for all of them (three.js works them out five times). */
    SC.lights_fragment_begin = SC.lights_fragment_begin.replace(call, '( dot( geometryNormal, directLight.direction ) <= 0.0 || ( ffShadowReach.y > 0.0 && dot( vViewPosition, vViewPosition ) >= ffShadowReach.y * ffShadowReach.y ) ) ? 1.0 : ffShadowFar( ' + call + ' )');
    const spots = [0, 1, 2, 3, 4].map(i => { const r = Math.sqrt((i + .5) / 5), t = i * 2.399963229728653; return `vec2( ${(Math.cos(t) * r).toFixed(8)}, ${(Math.sin(t) * r).toFixed(8)} )`; });
    const once = 'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;\n\t\t\t\tshadow = (';
    if (SC.shadowmap_pars_fragment.includes(once)) {
      let cheap = SC.shadowmap_pars_fragment.replace(once, 'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2, ffC = cos( phi ), ffS = sin( phi );\n\t\t\t\tmat2 ffTurn = mat2( ffC, ffS, - ffS, ffC );\n\t\t\t\tshadow = (');
      const from = cheap.indexOf('mat2 ffTurn'), to = cheap.indexOf(') * 0.2;', from);
      cheap = cheap.slice(0, from) + spots.reduce((t, v, i) => t.replace(`vogelDiskSample( ${i}, 5, phi )`, `ffTurn * ${v}`), cheap.slice(from, to)) + cheap.slice(to);
      SC.shadowmap_pars_fragment = cheap;
    }
  }
}
/** Give a material of the forest the shadows' reach (patch() does this for its own materials). */
export function reach(material) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (sh, renderer) => { before.call(material, sh, renderer); sh.uniforms.ffShadowReach = shadowReach; };
  return material;
}
// Leaves and trunks that stand between the camera and Fuchs turn translucent so he is never hidden: a narrow
// column around him (about 1 m wide, reaching up a trunk), fading out softly over another metre and a half,
// and never clearing completely, so a ghost of the tree stays. The fade is a fine screen-door pattern
// (interleaved gradient noise), which costs no blending or sorting. Anything right at the lens clears too.
// `foxView` is Fuchs' position in view space.
export const foxView = {value: new THREE.Vector3(0, 0, -16)};
/** Trees nearer to the camera than this (m) begin to dissolve. Smaller while Fuchs looks at something on a trunk from close by (stag-beetle.js). */
export const CLOSE = 6.5, closeBy = {value: CLOSE};
/** Grass and flowers nearer to the camera than this (m) dissolve; only while a scene leads the camera low along the ground (0: none do). */
export const lensAt = {value: 0};
/** Where grass and flowers bend aside: eight [x, z, radius, strength]: Fuchs and the friends nearest him (0–3), and the
    last places Fuchs walked through (4–7), where the grass is still getting up again. A strength of 1.7:
    they lie flat under what lies there (world/secrets). A strength of 2: no plants at all there (in the cave behind the waterfall, which stands in the slope). */
export const BENDS = 8;
export const bendAt = {value: Array.from({length: BENDS}, () => 0).map(() => new THREE.Vector4(1e4, 1e4, 1, 0))};
/** How far from Fuchs the last of those places reaches (m): plants beyond it need not look at them. */
export const bendReach = {value: 1e6};
/** Breaths of wind that run out over the ground from where a finger or Fuchs touched it: [x, z, age (s), strength 0…1] (touches.js). */
export const breezeAt = {value: Array.from({length: 5}, () => new THREE.Vector4(0, 0, 9, 0))};
/** The tree that somebody has tapped: [x, z, age (s), strength]: its crown shivers (touches.js). */
export const shakeAt = {value: new THREE.Vector4(1e4, 1e4, 9, 0)};
/** The wind in the plants and leaves: [time, strength 0…1] (forest3d.js: slow gusts, more in rain and up high). */
export const windAt = {value: new THREE.Vector2(0, 0)};
/** The shade of the leaves above, moving with the wind: [offset x, offset z, strength 0…1, 1 / size] (forest3d.js). */
export const dappleAt = {value: new THREE.Vector4(0, 0, 0, .055)};
/** On the water: rings that run out where someone steps in [x, z, age (s), strength], and the stones in it that the
    water breaks against [x, z, radius, 1] (world/water-life.js). */
export const ringsAt = {value: Array.from({length: 6}, () => new THREE.Vector4(0, 0, 9, 0))};
export const stonesAt = {value: Array.from({length: 8}, () => new THREE.Vector4(1e4, 1e4, 0, 0))};
// The top of each plant card (its height within the atlas cell) leans away from whoever stands in it and dips a little.
const BEND = `#include <begin_vertex>
#ifdef USE_MAP
{
#ifdef USE_INSTANCING
  vec3 ffW = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
#else
  vec3 ffW = (modelMatrix * vec4(transformed, 1.)).xyz;
#endif
  ffDw = ffW.xz;
  float ffK = fract(MAP_UV.y * 4.); ffK *= ffK; float ffLoose = ffK;
  // the wind: a slow sway that travels across the ground in waves, and a quicker flutter on top
  float ffPh = ffWind.x * 1.6 + ffW.x * .32 + ffW.z * .24, ffAmp = ffWind.y * (.05 + .04 * sin(ffWind.x * .37 + ffW.x * .06 + ffW.z * .05));
  transformed.x += (sin(ffPh) * .8 + sin(ffPh * 2.7 + ffW.z) * .2) * ffAmp * ffK; transformed.z += cos(ffPh * .8 + ffW.x * .5) * ffAmp * .45 * ffK;
  if (distance(ffW.xz, ffBend[0].xy) < ffBendReach) for (int i = 0; i < 8; i++) { vec4 b = ffBend[i]; vec2 d = ffW.xz - b.xy; float l = length(d), p = b.w * (1. - smoothstep(b.z * .3, b.z, l)) * ffK;
    if (b.w > 1.9) { if (l < b.z) transformed.y -= 900.; } else if (b.w > 1.5) transformed.y -= (.3 + 1.2 * sqrt(ffK)) * (1. - smoothstep(b.z * .7, b.z * 1.1, l)); else if (l > .001) { transformed.xz += d / l * p * .32; transformed.y -= p * .16; } }
  // a breath of wind: its front runs out at 4.5 m/s, and each plant it has reached leans away, swings back and comes to rest
  vec3 ffPush = vec3(0.);
  for (int i = 0; i < 5; i++) if (ffBreeze[i].w > 0.) { vec4 b = ffBreeze[i]; vec2 d = ffW.xz - b.xy; float l = length(d), t = b.z - l / 4.5, far = 1.1 + 2.5 * b.w; if (t > 0. && l < far && l > .001) ffPush.xz += d / l * b.w * (1. - smoothstep(far * .35, far, l)) * sin(t * 8.5) * exp(-t * 2.3) * ffK; }
  if (ffShake.w > 0.) { float l = distance(ffW.xz, ffShake.xy); if (l < 5.) ffPush += vec3(sin(ffShake.z * 21. + ffW.y * 2.1 + ffW.x), .7 * sin(ffShake.z * 25. + ffW.x * 1.7), cos(ffShake.z * 19. + ffW.z * 2.3)) * ffShake.w * .13 * min(1., ffShake.z * 12.) * exp(-ffShake.z * 2.6) * (1. - smoothstep(3.4, 5., l)) * ffLoose; }
  if (dot(ffPush, ffPush) > 1e-7) {
    ffPush.xz *= .62; ffPush.y -= dot(ffPush.xz, ffPush.xz) * .9;
#ifdef USE_INSTANCING
    mat3 ffTo = mat3(instanceMatrix); ffPush = vec3(dot(ffTo[0], ffPush) / max(dot(ffTo[0], ffTo[0]), 1e-4), dot(ffTo[1], ffPush) / max(dot(ffTo[1], ffTo[1]), 1e-4), dot(ffTo[2], ffPush) / max(dot(ffTo[2], ffTo[2]), 1e-4));
#endif
    transformed += ffPush; } }
#endif`;
const NOISE = '\nfloat ffNoise(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}';
const NEAR_COMMON = '#include <common>\nuniform vec3 ffFox;\nuniform float ffClose;' + NOISE;
const LENS_COMMON = '#include <common>\nuniform float ffLens;' + NOISE;
const LENS_CLIP = `#include <clipping_planes_fragment>
 if (ffLens > 0.) { float lensFade = (ffLens - vViewPosition.z) / (ffLens * .22); if (lensFade > 0. && ffNoise(gl_FragCoord.xy) < lensFade) discard; }`;
const NEAR_CLIP = `#include <clipping_planes_fragment>
 vec3 ffP=-vViewPosition;vec2 ffD=ffP.xy*(ffFox.z/min(ffP.z,-.2))-ffFox.xy;ffD.y*=ffD.y>0.?.45:1.;
 float ffLine=(1.-smoothstep(.95,2.5,length(ffD)))*smoothstep(ffFox.z+.6,ffFox.z+2.4,ffP.z)*.92;
 float nearFade=max(ffLine,clamp((ffClose-vViewPosition.z)/2.4,0.,1.));if(nearFade>0.&&ffNoise(gl_FragCoord.xy)<nearFade)discard;`;
// A card of leaves that lies wholly within the reach where NEAR_CLIP leaves nothing (4.1 m before the camera) is not painted
// at all: under a crown such cards fill the screen several times over. (.6: how far a card's farthest corner is from its middle, as a share of its size.)
const GONE = `#include <project_vertex>
#ifdef USE_INSTANCING
 mat4 ffM = modelViewMatrix * instanceMatrix; if (-ffM[3].z + .6 * length(vec2(ffM[0].z, ffM[1].z)) < 4.08) gl_Position = vec4(0., 0., 2., 1.);
#endif`;
// Bare rock: where a mesh says so (`rk` per vertex: the Rock's cliffs and stony ground, boulders), the wrapping rock
// texture is laid on from three sides (cracks and blotches, the level beds only faintly) and is read as relief too.
const ROCK_VERT = '#include <begin_vertex>\nffRk = rk; ffRw = (modelMatrix * vec4(transformed, 1.)).xyz; ffRn = normal;';
const ROCK_COLOUR = `#include <color_fragment>
 float ffRh = 0.;
 if (ffRk > .01) { vec3 ffB = abs(normalize(ffRn)); ffB *= ffB; ffB *= ffB; ffB /= ffB.x + ffB.y + ffB.z;
  // mostly the rock's cracks and blotches; of its level beds only a faint hint, or a whole hill looks ruled
  vec3 ffTx = texture2D(ffRock, ffRw.zy * .2).rgb, ffTy = texture2D(ffRock, ffRw.xz * .2).rgb, ffTz = texture2D(ffRock, ffRw.xy * .2).rgb;
  ffRh = mix(ffTx.g, ffTx.r, .16) * ffB.x + ffTy.g * ffB.y + mix(ffTz.g, ffTz.r, .16) * ffB.z; diffuseColor.rgb *= mix(1., .6 + .7 * ffRh, ffRk); }`;
const ROCK_NORMAL = `#include <normal_fragment_maps>
 if (ffRk > .01) { vec3 ffSx = normalize(dFdx(-vViewPosition)), ffSy = normalize(dFdy(-vViewPosition)), ffR1 = cross(ffSy, normal), ffR2 = cross(normal, ffSx); float ffDet = dot(ffSx, ffR1);
  normal = normalize(abs(ffDet) * normal - sign(ffDet) * (dFdx(ffRh) * ffR1 + dFdy(ffRh) * ffR2) * 4. * ffRk); }`;
// Sunlight falling through the leaves: soft patches of warm light and cool shade that wander with the wind. On the ground
// one look into the noise picture per pixel; on plants one per vertex.
const DAPPLE = 'vec3 ffDapple(sampler2D t, vec4 d, vec2 p){ float n = texture2D(t, (p + d.xy) * d.w).r * .62 + texture2D(t, (p - d.yx * 1.7) * d.w * 2.3 + .37).r * .38; return mix(vec3(1.), mix(vec3(.74, .8, .9), vec3(1.17, 1.11, .93), smoothstep(.4, .6, n)), d.z); }';
/* Plants and leaves are lit per corner of their cards instead of per pixel: a card's light hardly changes across it, and
   leaves cover most of the picture several times over. Only the sun's shadow is looked up per pixel, and not where no sun
   falls. `leafSun` is the sun's share of the light, `leafSky` that of the sky and the fill light, both with the moving shade
   of the leaves above. */
const LEAF_LIGHT = `#include <fog_vertex>
{ vec3 n = normalize(transformedNormal); vec3 shade = FF_SHADE; leafSun = vec3(0.); leafSky = ambientLightColor;
#if NUM_DIR_LIGHTS > 0
  leafSun = directionalLights[0].color * max(dot(n, directionalLights[0].direction), 0.);
  for (int i = 1; i < NUM_DIR_LIGHTS; i++) leafSky += directionalLights[i].color * max(dot(n, directionalLights[i].direction), 0.);
#endif
#if NUM_HEMI_LIGHTS > 0
  for (int i = 0; i < NUM_HEMI_LIGHTS; i++) leafSky += getHemisphereLightIrradiance(hemisphereLights[i], n);
#endif
  leafSun *= shade * RECIPROCAL_PI; leafSky *= shade * RECIPROCAL_PI; }`;
const leafShadow = () => { const call = THREE.ShaderChunk.lights_fragment_begin.match(/ffShadowFar\( getShadow\([^;]*\) \)(?= : 1\.0;)/)?.[0]; return call ? call.replaceAll('[ i ]', '[ 0 ]').replaceAll('directionalLightShadow.', 'directionalLightShadows[ 0 ].') : '1.0'; };
const leafFragment = shader => { const from = shader.indexOf('#include <normal_fragment_begin>'), to = shader.indexOf('#include <aomap_fragment>');
  return shader.slice(0, from) + `float sunny = 1.;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if (receiveShadow && leafSun.r > 0. && !(ffShadowReach.y > 0. && dot(vViewPosition, vViewPosition) >= ffShadowReach.y * ffShadowReach.y)) sunny = ${leafShadow()};
#endif
  reflectedLight.directDiffuse = diffuseColor.rgb * (leafSun * sunny + leafSky);
` + shader.slice(to); };
/** Lights a material that casts no light of its own per corner instead of per pixel; for skins with many small triangles that
    take no shadow (fur.js). The normal of the pixel is still there for whoever needs it. */
export function cornerLight(sh) {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 cornerLit;\n#include <lights_pars_begin>').replace('#include <fog_vertex>', LEAF_LIGHT.replace('FF_SHADE', 'vec3(1.)').replace('{ vec3 n =', '{ vec3 leafSun, leafSky; vec3 n =').replace(/ }$/, ' cornerLit = leafSun + leafSky; }'));
  const f = sh.fragmentShader, from = f.indexOf('#include <lights_lambert_fragment>'), to = f.indexOf('#include <aomap_fragment>');
  if (from > 0 && to > from) sh.fragmentShader = (f.slice(0, from) + 'reflectedLight.directDiffuse = diffuseColor.rgb * cornerLit;\n' + f.slice(to)).replace('#include <common>', '#include <common>\nvarying vec3 cornerLit;');
}
export function patch(material, {foliage = false, near = false, rock = null, dapple = null, floor = null}, key) {
  material.onBeforeCompile = sh => {
    sh.uniforms.ffShadowReach = shadowReach;
    if (rock) { sh.uniforms.ffRock = {value: rock}; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float rk;\nvarying float ffRk;\nvarying vec3 ffRw, ffRn;').replace('#include <begin_vertex>', ROCK_VERT);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D ffRock;\nvarying float ffRk;\nvarying vec3 ffRw, ffRn;').replace('#include <color_fragment>', ROCK_COLOUR).replace('#include <normal_fragment_maps>', ROCK_NORMAL); }
    if (dapple) { sh.uniforms.ffShade = {value: dapple}; sh.uniforms.ffSun = dappleAt;
      if (rock) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D ffShade;\nuniform vec4 ffSun;\n' + DAPPLE).replace('#include <opaque_fragment>', 'outgoingLight *= ffDapple(ffShade, ffSun, ffRw.xz);\n#include <opaque_fragment>');
      else sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D ffShade;\nuniform vec4 ffSun;\n' + DAPPLE); }
    // The bare floor between the plants, from close by: at a few metres its broad colours look like smooth plastic. (The picture is
    // read before any `if`; farther off, on rock and on snow it leaves everything as it was.)
    if (floor) { sh.uniforms.ffFloor = {value: floor}; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D ffFloor;').replace('#include <color_fragment>', `#include <color_fragment>
 { float ffF = texture2D(ffFloor, ffRw.xz * .47).r; float ffN = (1. - smoothstep(3.5, 11., vViewPosition.z)) * (1. - ffRk) * (1. - smoothstep(.55, .8, min(diffuseColor.r, diffuseColor.b))); diffuseColor.rgb *= mix(1., clamp(1. + (ffF - .48) * 2.3, .5, 1.6), ffN); }`); }
    if (near) { sh.uniforms.ffFox = foxView; sh.uniforms.ffClose = closeBy; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', NEAR_COMMON).replace('#include <clipping_planes_fragment>', NEAR_CLIP); }
    if (foliage) { sh.fragmentShader = leafFragment(sh.fragmentShader).replace('#include <common>', '#include <common>\nvarying vec3 leafSun, leafSky;'); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 leafSun, leafSky;\n#include <lights_pars_begin>').replace('#include <fog_vertex>', LEAF_LIGHT.replace('FF_SHADE', dapple ? 'ffDapple(ffShade, ffSun, ffDw)' : 'vec3(1.)')); sh.uniforms.ffBend = bendAt; sh.uniforms.ffBendReach = bendReach; sh.uniforms.ffWind = windAt; sh.uniforms.ffBreeze = breezeAt; sh.uniforms.ffShake = shakeAt; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvec2 ffDw = vec2(0.);\nuniform vec4 ffBend[8];\nuniform float ffBendReach;\nuniform vec2 ffWind;\nuniform vec4 ffBreeze[5];\nuniform vec4 ffShake;').replace('#include <begin_vertex>', near ? BEND.replace('ffK *= ffK; float ffLoose = ffK;', 'ffK = 0.; float ffLoose = 1.;') : BEND);   // (the crowns' cards hang still)
      if (near) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', GONE);
      else { sh.uniforms.ffLens = lensAt; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', LENS_COMMON).replace('#include <clipping_planes_fragment>', LENS_CLIP); } }
  };
  material.customProgramCacheKey = () => key;
  return material;
}

/* ---------- textures and materials, built lazily in small steps ---------- */
export function createLook({software = false, big = false} = {}) {
  const T = {}, M = {};
  function pixelSteps(name, size, value, options) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), img = g.createImageData(size, size), bands = 8, rows = size / bands;
    return [...Array(bands).keys()].map(b => () => {
      for (let y = b * rows; y < (b + 1) * rows; y++) for (let x = 0; x < size; x++) { const n = 255 * value(x, y, size), i = (y * size + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = n; img.data[i + 3] = 255; }
      if (b === bands - 1) T[name] = canvasTex(size, size, (g2) => g2.putImageData(img, 0, 0), options);
    });
  }
  /* Rock, drawn once and wrapped: red is the rock's face seen from the side (bedding planes as fine dark lines that
     wander, cracks, blotches), green the same rock seen from above (cracks and blotches, no bedding), blue a fine
     speckle for the glints of mica. Lighter is higher: the shaders also read it as relief. Every pattern repeats
     over the tile, so it can be laid over any size of cliff. */
  function rockSteps(size) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), img = g.createImageData(size, size), bands = 64, rows = size / bands;
    const known = {};   // the few whole-number spots each repeat asks for, worked out once
    const ph = (x, y, p) => { const i = ((x % p) + p) % p, j = ((y % p) + p) % p, table = known[p] ||= new Float64Array(p * p).fill(-1), k = i * p + j; return table[k] < 0 ? table[k] = hash(i, j + p * 7.3) : table[k]; };
    const pn = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return (ph(xi, yi, p) * (1 - u) + ph(xi + 1, yi, p) * u) * (1 - v) + (ph(xi, yi + 1, p) * (1 - u) + ph(xi + 1, yi + 1, p) * u) * v; };
    const pf = (x, y, p) => pn(x * p, y * p, p) * .5 + pn(x * p * 2 + .5, y * p * 2, p * 2) * .3 + pn(x * p * 4, y * p * 4 + .5, p * 4) * .2;
    // cracks: where the two nearest of a few scattered points are equally far
    const crack = (x, y, p) => { const xi = Math.floor(x * p), yi = Math.floor(y * p); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = xi + i, cy = yi + j, d = Math.hypot(cx + ph(cx, cy, p) - x * p, cy + ph(cx + 31, cy + 17, p) - y * p); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
    return [...Array(bands).keys()].map(k => () => {
      for (let y = k * rows; y < (k + 1) * rows; y++) for (let x = 0; x < size; x++) { const u = x / size, v = y / size, n = pf(u, v, 6), n2 = pf(u + .37, v + .11, 12), wu = (pf(u + .2, v + .7, 5) - .5) * .09, wv = (pf(u + .6, v + .3, 5) - .5) * .09;
        const bed = .5 + .5 * Math.sin((v + (pf(u, v, 3) - .5) * .09) * TAU * 11 + n2 * 2.4), line = Math.max(0, (bed - .78) / .22) ** 1.5, ck = crack(u + wu, v + wv, 3), cr = (1 - Math.min(1, ck / .04)) * Math.min(1, Math.max(0, (n2 - .32) * 4)), ck2 = crack(u + .5 - wv, v + .5 + wu, 7), cr2 = (1 - Math.min(1, ck2 / .04)) * Math.min(1, Math.max(0, (n - .4) * 5));
        const base = .62 + (n - .5) * .5 + (n2 - .5) * .22, i = (y * size + x) * 4;
        img.data[i] = 255 * Math.min(1, Math.max(0, base - line * .34 * (.4 + n) - cr * cr * .34 - cr2 * cr2 * .14));
        img.data[i + 1] = 255 * Math.min(1, Math.max(0, base - cr * cr * .3 - cr2 * cr2 * .12));
        img.data[i + 2] = 255 * hash(x * 1.31, y * 1.77); img.data[i + 3] = 255; }
      if (k === bands - 1) T.rock = canvasTex(size, size, g2 => g2.putImageData(img, 0, 0), {repeat: [1, 1], srgb: false});
    });
  }
  const steps = [
    // Pixel textures are filled in row bands, one band per step.
    ...rockSteps(big ? 512 : 256),
    ...pixelSteps('grain', 256, (x, y) => .82 + .18 * (vnoise(x / 9, y / 9) * .6 + hash(x, y) * .4), {repeat: [1, 1]}),
    ...pixelSteps('noise', 256, (x, y, w) => { const s = 16 / w; return vnoise(x * s, y * s) * .5 + vnoise(x * s * 2 + 7, y * s * 2) * .3 + vnoise(x * s * 4, y * s * 4 + 3) * .2; }, {repeat: [1, 1], srgb: false}),
    ...(big ? waveSteps(t => { T.waves = t; }) : []),   // what all water moves with
    () => { T.leaf = canvasTex(512, 512, (g, w, h) => { const r = rng(5), cols = [['#2f5f1c', '#4f8a2c', '#7fb447'], ['#3b6d22', '#5c9a33', '#94c454'], ['#2a5418', '#467e28', '#6aa63c'], ['#4a7a23', '#77a83e', '#b2d36a']];
      for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()) * w * .3, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (r() - .5) * .9); leafShape(g, 60 + r() * 50, 26 + r() * 16, ...cols[(r() * cols.length) | 0]); g.restore(); } }); },
    // Plant atlas, 4 × 4 cells of 256 px: daisy, buttercup, bellflower, campion / clover, leaf litter, fern frond, reeds /
    // grass (two cells wide) / two crown cards for distant trees (two cells each). One texture for all ground foliage.
    // The big world's atlas is twice as wide: the same cells on the left, new ones on the right (big/atlas.js).
    () => { T.plants = canvasTex(big ? 2048 : 1024, 1024, (g) => {
      const cell = (i, fn) => { g.save(); g.beginPath(); g.rect((i % 4) * 256 + 4, Math.floor(i / 4) * 256 + 4, 248, 248); g.clip(); g.translate((i % 4) * 256 + 128, Math.floor(i / 4) * 256 + 128); fn(); g.restore(); };
      cell(0, () => { g.scale(1.6, 1.6); for (let k = 0; k < 14; k++) { g.rotate(TAU / 14); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(0, -26, 7, 22, 0, 0, TAU); g.fill(); } g.fillStyle = '#f2c230'; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill(); });
      cell(1, () => { g.scale(1.6, 1.6); for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); g.fillStyle = '#ffd53a'; g.beginPath(); g.ellipse(0, -22, 19, 24, 0, 0, TAU); g.fill(); } g.fillStyle = '#e6a020'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); });
      cell(2, () => { g.scale(1.9, 1.9); g.strokeStyle = '#4c7a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 62); g.quadraticCurveTo(10, 0, 0, -58); g.stroke(); for (let k = 0; k < 7; k++) { const y = -50 + k * 13; g.fillStyle = k % 2 ? '#8b6cd6' : '#a387e6'; g.beginPath(); g.ellipse(9 + (k % 2) * 4, y, 10, 8, .5, 0, TAU); g.fill(); } });
      cell(3, () => { g.scale(1.6, 1.6); for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); g.fillStyle = '#ef8fae'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-20, -18, -14, -46, 0, -38); g.bezierCurveTo(14, -46, 20, -18, 0, 0); g.fill(); } g.fillStyle = '#fff2c8'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); });
      cell(4, () => { const r = rng(3); for (let i = 0; i < 46; i++) { const x = -108 + r() * 216, y = -108 + r() * 216, s = 7 + r() * 6; for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + r(); g.fillStyle = r() < .5 ? '#5e9a34' : '#79b043'; g.beginPath(); g.arc(x + Math.cos(a) * s * .8, y + Math.sin(a) * s * .8, s * .75, 0, TAU); g.fill(); } } });
      cell(5, () => { const r = rng(9), cs = ['#c8772f', '#d99a3d', '#a95a2a', '#b8873e', '#8f6a36']; for (let i = 0; i < 26; i++) { g.save(); g.translate(-98 + r() * 196, -98 + r() * 196); g.rotate(r() * TAU); const c = cs[(r() * cs.length) | 0]; leafShape(g, 26 + r() * 18, 12 + r() * 6, c, c, '#f0c070'); g.restore(); } });
      cell(6, () => { g.scale(.5, 1); g.translate(0, 128); g.strokeStyle = '#3d6b22'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -128, 0, -250); g.stroke();
        for (let i = 0; i < 26; i++) { const t = i / 26, y = -18 - t * 222, len = (1 - t) * 112 + 16; for (const s of [-1, 1]) { g.save(); g.translate(0, y); g.rotate(s * (1.15 - t * .4)); g.fillStyle = t < .5 ? '#5f9a34' : '#86bd4c'; g.beginPath(); g.ellipse(0, -len / 2, 12 * (1 - t * .5), len / 2, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(200,240,140,.35)'; g.beginPath(); g.ellipse(-3, -len / 2, 4, len / 2.4, 0, 0, TAU); g.fill(); g.restore(); } } });
      cell(7, () => { const r = rng(23); g.translate(0, 124); for (let i = 0; i < 16; i++) { const x = -70 + r() * 140, hh = 150 + r() * 90, lean = (r() - .5) * 60; const gr = g.createLinearGradient(0, 0, 0, -hh); gr.addColorStop(0, '#3f6a30'); gr.addColorStop(1, '#a8c06a'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 4, 0); g.quadraticCurveTo(x + lean * .3, -hh * .6, x + lean, -hh); g.quadraticCurveTo(x + lean * .3 + 2, -hh * .55, x + 4, 0); g.fill(); }
        for (const [x, y] of [[-24, -190], [22, -205]]) { g.strokeStyle = '#4f6b34'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y + 30); g.stroke(); g.fillStyle = '#6a3e22'; g.beginPath(); g.roundRect(x - 6, y, 12, 34, 6); g.fill(); } });
      // grass: 130 drawn blades in a 512 × 256 strip (cells 8 and 9)
      { g.save(); g.beginPath(); g.rect(4, 516, 504, 248); g.clip(); g.translate(0, 512); const r = rng(17), own = rng(18), w = 512, h = 252;
        for (let i = 0; i < 150; i++) { const x = 14 + r() * (w - 28), hh = h * (.3 + r() * .66), lean = (r() - .5) * 100, bw = 3.6 + r() * 5.2, v = r();
          const gr = g.createLinearGradient(0, h, 0, h - hh); gr.addColorStop(0, v < .5 ? '#6c9a39' : '#78a540'); gr.addColorStop(.55, v < .5 ? '#8fb84b' : '#9ec456'); gr.addColorStop(1, v < .35 ? '#e0e69a' : '#c2d872');
          const foot = h - own() ** 1.5 * 54; g.fillStyle = gr; g.beginPath(); g.moveTo(x - bw * .5, foot); g.lineTo(x - bw, foot - 9); g.quadraticCurveTo(x + lean * .3, h - hh * .6, x + lean, h - hh); g.quadraticCurveTo(x + lean * .3 + bw * .4, h - hh * .55, x + bw, foot - 9); g.lineTo(x + bw * .5, foot); g.fill(); }   // (each blade begins at its own height: a row of them has no straight lower edge)
        g.restore(); }
      // crown cards for distant trees (cells 12–13 and 14–15, 512 × 256 each, drawn as round leafy crowns on a short trunk)
      for (const [k, x0] of [[0, 0], [1, 512]]) { g.save(); g.beginPath(); g.rect(x0 + 4, 772, 504, 248); g.clip(); g.translate(x0 + 256, 768); const r = rng(41 + k);
        g.fillStyle = '#6e4a2c'; g.fillRect(-14, 160, 28, 96);
        const cols = [['#2f5f1c', '#4f8a2c', '#7fb447'], ['#3b6d22', '#5c9a33', '#94c454'], ['#4a7a23', '#77a83e', '#b2d36a']];
        for (let i = 0; i < 120; i++) { const a = r() * TAU, d = Math.sqrt(r()), x = Math.cos(a) * d * 210 * (k ? .82 : 1), y = 108 + Math.sin(a) * d * 92 - (1 - d) * 18; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (r() - .5)); leafShape(g, 34 + r() * 26, 15 + r() * 9, ...cols[(r() * 3) | 0]); g.restore(); }
        g.restore(); }
      if (big) drawBigCells(g);
    }); },
    () => { if (big) T.decals = canvasTex(1024, 512, g => drawDecals(g)); },   // ground detail: roots, moss, needles, pebbles, twigs, worn path, leaves
    () => { T.bark = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#a2683f'; g.fillRect(0, 0, w, h); const r = rng(13); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, l = 30 + r() * 90; g.strokeStyle = r() < .55 ? 'rgba(60,32,16,.45)' : 'rgba(190,130,80,.35)'; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + l * .3, x - 6, y + l * .6, x + 2, y + l); g.stroke(); } }, {repeat: [3, 2]}); },
    // birch bark: white and silver, peeling in thin rolls, dark slits across, black where it bursts open (one turn round the trunk, 2.4 m high)
    ...(big ? [() => { T.birch = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#ece6d8'; g.fillRect(0, 0, w, h); const r = rng(29);
      const over = (x, y, a, fn) => { for (const dx of [0, -w]) for (const dy of [0, -h]) { g.save(); g.translate(x + dx, y + dy); fn(); g.restore(); } };
      for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, a = 40 + r() * 90, b = 8 + r() * 30, c = ['rgba(255,253,246,.35)', 'rgba(214,203,186,.35)', 'rgba(226,196,168,.28)'][i % 3]; over(x, y, a, () => { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, TAU); g.fill(); }); }
      for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h, l = 40 + r() * 120, d = (r() - .5) * 6; over(x, y, l, () => { g.strokeStyle = 'rgba(150,132,112,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l / 2, d, l, d * .4); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, -1.6); g.quadraticCurveTo(l / 2, d - 1.6, l, d * .4 - 1.6); g.stroke(); }); }
      for (let i = 0; i < 150; i++) { const x = r() * w, y = r() * h, l = 5 + r() * r() * 34, t = 1.2 + r() * 1.8; over(x, y, l, () => { g.fillStyle = `rgba(62,50,42,${(.45 + r() * .4).toFixed(2)})`; g.beginPath(); g.ellipse(0, 0, l, t, 0, 0, TAU); g.fill(); }); }
      for (let i = 0; i < 7; i++) { const x = r() * w, y = r() * h, a = 16 + r() * 22, b = 12 + r() * 16, q = [...Array(9)].map(() => .55 + r() * .6); over(x, y, a, () => { g.fillStyle = '#2e2722'; g.beginPath(); q.forEach((k, n) => { const s = n / 9 * TAU; g[n ? 'lineTo' : 'moveTo'](Math.cos(s) * a * k * 1.3, Math.sin(s) * b * k); }); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,98,80,.6)'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-a * 1.9, s * b * .2 + b * .9); g.quadraticCurveTo(0, -b * 1.5, a * 1.9, s * b * .2 + b * .9); g.stroke(); } }); } }, {repeat: [1, 1]}); }] : []),
    // what a hand's breadth of the wood's floor looks like, in grey: moss, short blades, crumbs (grey .5 leaves the colour as it is)
    ...(big ? [() => { T.floor = canvasTex(512, 512, (g, w, h) => { g.fillStyle = 'rgb(122,122,122)'; g.fillRect(0, 0, w, h); const r = rng(43), over = (x, y, fn) => { for (const dx of [0, -w]) for (const dy of [0, -h]) { g.save(); g.translate(x + dx, y + dy); fn(); g.restore(); } };
      for (let i = 0; i < 240; i++) { const x = r() * w, y = r() * h, a = 14 + r() * 34, v = r() < .5 ? 84 : 158; over(x, y, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, a); q.addColorStop(0, `rgba(${v},${v},${v},.28)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(-a, -a, a * 2, a * 2); }); }
      for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, l = 7 + r() * 15, a = r() * TAU, v = Math.round(70 + r() * 125), bend = (r() - .5) * 8; over(x, y, () => { g.rotate(a); g.strokeStyle = `rgba(${v},${v},${v},.75)`; g.lineWidth = 1.2 + r() * 1.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l / 2, bend, l, 0); g.stroke(); }); }
      for (let i = 0; i < 420; i++) { const x = r() * w, y = r() * h, s = 1 + r() * 2.6, v = Math.round(60 + r() * 140); over(x, y, () => { g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); }); } }, {repeat: [1, 1], srgb: false}); T.floor.anisotropy = 8; }] : []),
    () => { T.wood = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#b07a46'; g.fillRect(0, 0, w, h); const r = rng(21); for (let i = 0; i < 40; i++) { g.strokeStyle = r() < .5 ? 'rgba(90,52,26,.35)' : 'rgba(230,180,120,.3)'; g.lineWidth = 1 + r() * 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 4, w * .6, y - 4, w, y + 2); g.stroke(); } }, {repeat: [1, 1]}); },
    () => { T.log = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#9a6740'; g.fillRect(0, 0, w, h); const r = rng(31); for (let i = 0; i < 220; i++) { const y = r() * h, x = r() * w, l = 40 + r() * 160; g.strokeStyle = r() < .55 ? 'rgba(70,40,20,.45)' : 'rgba(200,150,100,.35)'; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + 3, x + l * .6, y - 3, x + l, y + 1); g.stroke(); } }, {repeat: [3, 2]}); },
    () => { T.glow = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(.25, 'rgba(255,228,150,.85)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      T.soft = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(42,26,12,.55)'); r.addColorStop(1, 'rgba(42,26,12,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }); },
    // Materials: one per surface kind, shared by every tile.
    () => {
      const shadows = !software;
      // (the ground is painted after what stands on it, tiles.js: where both are equally far, what stands there stays)
      M.ground = patch(new THREE.MeshLambertMaterial({vertexColors: true, map: T.grain, depthFunc: THREE.LessDepth}), {rock: T.rock, dapple: T.noise, floor: T.floor}, 'wb-ground');
      M.plants = patch(new THREE.MeshLambertMaterial({map: T.plants, alphaTest: .5, side: THREE.DoubleSide, vertexColors: true}), {foliage: true, dapple: T.noise}, 'wb-plants');
      M.rock = patch(new THREE.MeshLambertMaterial({vertexColors: true, map: T.grain}), {rock: T.rock}, 'wb-rock');
      if (T.decals) M.decals = reach(new THREE.MeshLambertMaterial({map: T.decals, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2}));
      M.soft = patch(new THREE.MeshLambertMaterial({vertexColors: true, map: T.grain}), {near: true}, 'wb-soft');   // coloured things tall enough to hide Fuchs: they turn translucent like the trees
      M.bark = patch(new THREE.MeshLambertMaterial({map: T.bark, vertexColors: true}), {near: true}, 'wb-bark');
      M.leaves = patch(new THREE.MeshLambertMaterial({map: T.leaf, alphaTest: .5, side: THREE.DoubleSide}), {foliage: true, near: true}, 'wb-leaves');
      if (T.birch) M.birch = reach(new THREE.MeshLambertMaterial({map: T.birch, vertexColors: true}));
      M.wood = reach(new THREE.MeshLambertMaterial({map: T.wood, vertexColors: true}));
      M.log = reach(new THREE.MeshLambertMaterial({map: T.log, vertexColors: true}));
      M.leafDepth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: T.leaf, alphaTest: .5});
      M.plantDepth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: T.plants, alphaTest: .5});
      M.shadows = shadows;
    },
  ];
  return {T, M, steps};
}
