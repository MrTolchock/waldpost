/* The explorable 3D forest in the Waldbuch look (blueprint 6): the big world of js/friends/world/big/
   (hills, the Rock and its waterfall, brook, beaver pond, meadow, swamp, trails), streamed in 16 m tiles
   round Fuchs, with the cast, guidance fireflies, haze per area and a hazy backdrop of distant hills.
   Building is time-sliced while the child is in the den; nothing is downloaded. */
import {THREE} from '../scene/materials.js';
import {characters, TRICK_OF, plushDusk, plushSun} from './characters3d.js';
import {createWorld} from './world/index.js';
import {createWoodEdge} from './world/wood-edge.js';
import {createLook, foxView, closeBy, CLOSE, lensAt, bendAt, bendReach, windAt, dappleAt, BENDS, canvasTex, shadowReach} from './world/textures.js';
import {createStreamer, NEAR} from './world/streamer.js';
import {createFades} from './world/fade.js';
import {TAU, rng, lerp} from './world/noise.js';
import {createLife} from './world/life.js';
import {createRain} from './world/rain.js';
import {createFootprints} from './world/footprints.js';
import {createAmbience} from './world/ambience.js';
import {createWeather} from './weather.js';
import {caveLight} from './world/big/cave.js';
import {alpine} from './world/big/mountain.js';
import {PEAK as MOUNTAIN} from './world/big/layout.js';
import {createPanorama, PICTURE} from './world/panorama.js';
import {alpsPicture} from './world/big/mountain.js';
import {createHaze} from './world/haze.js';
import {createBats} from './world/big/bats.js';
import {createCaveLife} from './world/big/cave-life.js';
import {createCastShadows} from './world/shadows.js';
import {createAppleTree} from './world/apple-tree.js';
import {createLogWalk} from './world/log-walk.js';
import {createSwim} from './world/swim.js';
import {createFinds} from './world/finds.js';
import {createSecrets} from './world/secrets/index.js';
import {createNearGrass} from './world/near-grass.js';
import {createTouches} from './world/touches.js';
import {createWaterLife} from './world/water-life.js';
import {waterNow} from './world/big/water.js';
import {createMirror} from './world/big/mirror.js';
import {sprayScale} from './world/big/sites.js';
import {createVisits} from './world/visits.js';
import {createFoxGear} from './fox-gear.js';
import {HELLO} from './liveliness.js';
import {NATURE, lasts} from './gestures.js';

const WORLD = createWorld();
const DEN_FRONT = [[0, 1, 2.9, 1.7], [0, 2.6, 2.4, 1.9], [0, 4.3, 2, 1.8]];   // where a finger finds the den: its door and the trunk over it [across, height, towards the child, radius]
const FOX_H = 1.6, SPEED = 3.6, MAX_ANIMATED = 6;
export const forestPlaces = WORLD.places;
export const forestExits = {den: forestPlaces.home};
export const walkable = (x, z) => WORLD.walkable(x, z);
const groundY = (x, z) => WORLD.groundY(x, z);
// where a character's feet rest: the lowest ground under them, so they never float on a slope
const feetY = (x, z, r = .2) => Math.min(groundY(x, z), groundY(x + r, z), groundY(x - r, z), groundY(x, z + r), groundY(x, z - r));

export function createForest({renderer, software, onPosition, onAction, onMove, onNear, perf, weather = createWeather(), secrets: secretKinds}) {
  const R = rng(97), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, .1, 160);
  scene.background = WORLD.fog.color; scene.fog = new THREE.Fog(WORLD.fog.color, WORLD.fog.near, WORLD.fog.far); scene.fog.color = WORLD.fog.color;   // the same object, not a copy: the haze changes with the area, the hour and the weather
  const sunDir = WORLD.sunDir;
  /* The sky and the land far away are painted last of all solid things, and only where nothing stands in front of them:
     every pixel of theirs counts as the farthest there is. Drawn first, as they were, most of them was painted over. */
  const BEHIND = 20;
  const behind = mesh => { mesh.onBeforeRender = r => { const gl = r.getContext(); gl.depthRange(1, 1); }; mesh.onAfterRender = r => { const gl = r.getContext(); gl.depthRange(0, 1); }; };
  // Sky: warm haze at the horizon, pale mint above, a soft glow around the low sun.
  const skyU = {top: {value: new THREE.Color('#a9d3c6')}, horizon: {value: new THREE.Color('#f3e3b2')}, sun: {value: sunDir}, glow: {value: 1}}, SKY = {top: skyU.top.value.clone(), horizon: skyU.horizon.value.clone()};
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: skyU,
      vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,horizon,sun;uniform float glow;varying vec3 vD;void main(){float h=clamp(vD.y,0.,1.);vec3 c=mix(horizon,top,pow(h,.55));float g=pow(max(dot(vD,sun),0.),24.);c+=vec3(1.,.86,.55)*g*.6*glow;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
    sky.renderOrder = BEHIND; behind(sky); sky.frustumCulled = false; sky.name = 'sky'; camera.add(sky);
  // A painted horizon band hides the edge of the world beyond the haze.
  // Layers of distance painted round the world, seen in the strip above the trees: a far row of snowy Alpine peaks,
  // hazy blue-green hills and the wooded edge, each melting further into the area's haze. The band is plain haze
  // below the ridges, so it still hides the edge of the world.
  const ridgeTex = canvasTex(2048, 256, (g, w, h) => {
    const ridge = (base, amp, fq, seed, sharp) => x => { let y = 0; for (let k = 1; k <= 5; k++) { const f = fq * k, s = Math.sin(x / w * TAU * f + seed * k * 1.7); y += (sharp ? 1 - Math.abs(s) : .5 + .5 * s) * amp / k; } return base - (y > 110 ? 110 + (y - 110) * .33 : y); };   // the highest peak stays inside the picture
    const fillRidge = (fn, colour, snow) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, fn(x)); g.lineTo(w, h); g.closePath(); g.fillStyle = colour; g.fill();
      if (snow) { g.save(); g.clip(); g.fillStyle = 'rgba(250,252,255,.95)'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 4) g.lineTo(x, Math.min(snow + 10 * Math.sin(x * .05) + 6 * Math.sin(x * .17), h)); g.lineTo(w, 0); g.closePath(); g.fill(); g.restore(); } };
    fillRidge(ridge(150, 95, 3, .4, true), '#a3b3c6', 92);          // the Alps far away, snow on their tops
    fillRidge(ridge(178, 44, 5, 2.1, false), '#94ab9a', 0);         // the hills of the Mittelland
    fillRidge(ridge(206, 22, 11, 4.3, false), '#7b9466', 0);        // the wooded edge, close
    g.fillStyle = '#7b9466'; g.fillRect(0, 214, w, h - 214); });
  const horizon = new THREE.Mesh(new THREE.CylinderGeometry(84, 84, 30, 64, 1, true), new THREE.ShaderMaterial({side: THREE.BackSide, fog: false, depthWrite: false, transparent: true,
    uniforms: {uMap: {value: ridgeTex}, uHaze: {value: WORLD.fog.color}, uClear: {value: 0}, uNight: {value: 0}},
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D uMap;uniform vec3 uHaze;uniform float uClear,uNight;varying vec2 vUv;void main(){vec4 t=texture2D(uMap,vUv);t.rgb*=mix(vec3(1.),vec3(.10,.15,.30),uNight);float far=1.-smoothstep(.0,.55,1.-vUv.y);vec3 c=mix(t.rgb,uHaze,min(1.,(.26+.24*far)*(1.-.55*uClear)));gl_FragColor=vec4(mix(uHaze,c,t.a),max(t.a,step(vUv.y,.62))*.95);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  horizon.position.y = 4; horizon.renderOrder = -9; horizon.name = 'horizon'; scene.add(horizon);
  const woodEdge = createWoodEdge({scene, fog: WORLD.fog.color}); let lowEye = 0;   // and the wood in the distance, for the low cameras of the scenes
  // From the top of the hill one looks down on more woods than the world has: a disc of tree tops far below, which
  // meets the foot of the painted band. Only seen up there.
  const valley = new THREE.Mesh(new THREE.CircleGeometry(84, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({fog: false, depthWrite: false, transparent: true,
    uniforms: {uNoise: {value: null}, uHaze: {value: WORLD.fog.color}, uClear: {value: 0}, uDay: {value: new THREE.Color(1, 1, 1)}},
    vertexShader: 'varying vec3 vW;varying float vR;void main(){vR=length(position.xz)/84.;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'uniform sampler2D uNoise;uniform vec3 uHaze,uDay;uniform float uClear;varying vec3 vW;varying float vR;void main(){vec2 p=vW.xz;float big=texture2D(uNoise,p*.0035).r,mid=texture2D(uNoise,p*.021+.3).r,top=texture2D(uNoise,p*.075).r;vec3 wood=mix(vec3(.045,.12,.06),vec3(.2,.34,.1),smoothstep(.38,.62,mid*.45+top*.55));vec3 open=mix(vec3(.36,.46,.17),vec3(.5,.5,.22),mid);vec3 c=mix(wood,open,smoothstep(.61,.65,big+.14*(mid-.5)))*uDay;c=mix(c,uHaze,.07+.36*smoothstep(.3,1.,vR));gl_FragColor=vec4(c,uClear);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  valley.renderOrder = -8.5; valley.frustumCulled = false; valley.visible = false; valley.name = 'woods below'; scene.add(valley);
  // Up on the snowy mountain a sea of fog and the Alps take their place (world/panorama.js); painted while Fuchs walks towards it.
  const ALP_SKY = new THREE.Color('#2a6fc0'), ALP_HORIZON = new THREE.Color('#b4d6ee');   // the deeper blue of the heights
  const panorama = createPanorama({scene, sky: skyU, sun: sunDir, behind, last: BEHIND}); let panoramaSteps = null, alps = 0, clockNow = 0, skyDone = false;
  /** The picture of the Alps over the sea of fog for somebody who is far from the mountain (a dream of flying): `ms` of work at a time, null until it is there. */
  let heightSteps = null; function fogSea(ms = 6) {
    if (panorama.ready && look.T.alps) return {map: panorama.map, noise: look.T.alps, ...PICTURE}; heightSteps ||= (function* () { yield* alpsPicture(look.T); panoramaSteps ||= panorama.steps(); while (!panoramaSteps.next().done) yield; })();
    const end = performance.now() + ms; do if (heightSteps.next().done) break; while (performance.now() < end); return null;
  }
  const hemi = new THREE.HemisphereLight('#e4f0ff', '#8a7444', 1.35); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe0ab', 2.6); scene.add(sun, sun.target);
  /* The sun's shadow map stands still and is drawn only when needed: its square is kept round the ground the camera
     sees, out to the shadows' reach (they fade out before it, textures.js), with north up. It is drawn again when that
     ground no longer fits, when the sun moves, and soon after trees, rocks or a landmark arrive in it or leave it. The
     square keeps its size (the sharpness of the shadows) and moves by whole texels, so shadows already drawn stay put. */
  const SHADOW_HALF = 30, SHADOW_TEXEL = 2 * SHADOW_HALF / 2048, SHADOW_EYE = 70, SHADOW_MARGIN = 2, SHADOW_SLACK = 6, REACH = [26, 58];
  const shadow = {cx: Infinity, cy: 0, reach: 46, due: Infinity, last: -Infinity, force: true, draws: 0, refits: 0, x: new THREE.Vector3(), y: new THREE.Vector3(), basis: new THREE.Vector3(Infinity, 0, 0)};
  if (!software) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -SHADOW_HALF, right: SHADOW_HALF, top: SHADOW_HALF, bottom: -SHADOW_HALF, near: 5, far: SHADOW_EYE + 75}); sun.shadow.camera.up.set(0, 0, -1); sun.shadow.bias = -.0004 * 90 / 140; sun.shadow.normalBias = .04; }
  sun.target.position.set(forestPlaces.home.x, WORLD.ground(forestPlaces.home.x, forestPlaces.home.z), forestPlaces.home.z); sun.position.copy(sun.target.position).addScaledVector(sunDir, SHADOW_EYE); sun.target.updateMatrixWorld();
  const fill = new THREE.DirectionalLight('#fff4e0', .55); scene.add(fill, fill.target);   // camera-side fill so faces read against the low sun

  /* ---------- the world, streamed in tiles ---------- */
  const look = createLook({software, big: true}), fades = createFades(), nearGrass = createNearGrass({scene, world: WORLD, look, software}), waterLife = createWaterLife({world: WORLD});
  // A landmark's shaders (and those of its dissolve) are compiled before it is shown, without stalling a frame.
  function prepare(group) {
    if (!renderer.compileAsync) return null;
    const undo = fades.rehearse(group); let dissolve;
    try { dissolve = renderer.compileAsync(group, camera, scene); } finally { undo(); }
    return Promise.all([dissolve, renderer.compileAsync(group, camera, scene)]);
  }
  const streamer = createStreamer(WORLD, look, scene, {onSlice: ms => perf?.slice(ms), fades, prepare, onChange: (group, ring) => shadowChange(group, ring)}), haze = createHaze(streamer.root);
  streamer.focus(forestPlaces.home.x, forestPlaces.home.z);
  let compiled = false;
  // Everything built so far, once as it is and once as it dissolves (the copies of each material share one program).
  function compile() {
    if (compiled) return; compiled = true; const run = () => { visits.build(); try { (renderer.compileAsync || renderer.compile).call(renderer, scene, camera); } catch (e) { /* compiled on first draw instead */ } };
    const undo = fades.rehearse(streamer.root); try { run(); } finally { undo(); } run();
  }

  /* ---------- the big world: the land far away, and each area's own light ---------- */
  let backdrop = null; const mood = {near: WORLD.fog.near, far: WORLD.fog.far, bm: {}, colour: WORLD.fog.color.clone()};
  {
    // One coarse mesh of the whole land (tree tops included), drawn behind everything: beyond the tiles it is the land
    // on the horizon (woods, meadows, the Rock and its snowy peak, lit by the sun and fading into the same haze as the
    // tiles), and it fills any gap the tiles leave. Nothing is drawn there closer than the near ring.
    const T = WORLD.terrain, E = WORLD.extent, G = 8, M = 40, nx = (E.x1 - E.x0 + 2 * M) / G, nz = (E.z1 - E.z0 + 2 * M) / G, pos = [], tops = [], col = [], idx = [], bm = {};
    const LAND = {beech: new THREE.Color('#5f8540'), spruce: new THREE.Color('#47693f'), meadow: new THREE.Color('#9db95c'), swamp: new THREE.Color('#7d8c5b'), rock: new THREE.Color('#a2a596'), snow: new THREE.Color('#f1f4f7')}, c = new THREE.Color();
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = E.x0 - M + i * G, z = E.z0 - M + j * G, b = T.biome(x, z, bm), wood = (1 - b.meadow) * (1 - b.swamp) * (1 - b.rock) * (1 - b.glade), top = wood * (b.spruce > .5 ? 9 : 7), h = T.ground(x, z) + top;
      c.copy(LAND.beech).lerp(LAND.spruce, Math.min(1, b.spruce * 1.2)).lerp(LAND.meadow, Math.min(1, b.meadow + b.glade)).lerp(LAND.swamp, b.swamp).lerp(LAND.rock, Math.min(1, b.rock * 1.1)).lerp(LAND.snow, b.snow);
      c.multiplyScalar(.94 + ((i * 7 + j * 13) % 5) * .03); pos.push(x, h, z); tops.push(top); col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }   // north first: the camera looks north
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('top', new THREE.Float32BufferAttribute(tops, 1)); g.setIndex(idx); g.computeVertexNormals();
    backdrop = new THREE.Mesh(g, new THREE.ShaderMaterial({depthWrite: false, uniforms: {uHaze: {value: WORLD.fog.color}, uFox: {value: new THREE.Vector3()}, uSun: {value: sunDir}, uLight: {value: 1}, uFog: {value: new THREE.Vector2(WORLD.fog.near, WORLD.fog.far)}, uFrom: {value: NEAR}, uLow: {value: 0}},
      vertexShader: 'attribute vec3 color;attribute float top;uniform float uLow;varying vec3 vC,vW,vN;varying float vDepth;void main(){vC=color;vW=position;vW.y-=top*uLow;vN=normal;vec4 mv=modelViewMatrix*vec4(vW,1.);vDepth=-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform vec3 uHaze,uFox,uSun;uniform vec2 uFog;uniform float uLight,uFrom;varying vec3 vC,vW,vN;varying float vDepth;void main(){if(distance(vW.xz,uFox.xz)<uFrom)discard;vec3 c=vC*uLight*(.58+.55*max(dot(normalize(vN),uSun),0.));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(uHaze,1.)).rgb,smoothstep(uFog.x,uFog.y,vDepth));}'}));
    backdrop.name = 'backdrop hills'; backdrop.renderOrder = BEHIND + 1; behind(backdrop); backdrop.frustumCulled = false; scene.add(backdrop);
  }
  const MOODS = {wood: ['#e6e1c2', 36, 112], meadow: ['#eeead0', 42, 124], swamp: ['#a9b8a8', 13, 47], rock: ['#e2e7dd', 40, 124], spruce: ['#d9ddc6', 32, 104]}, moodC = new THREE.Color(), moodT = new THREE.Color();
  /** Lean the haze toward the area Fuchs is in (the water and the backdrop share the colour object). */
  /* ---------- weather (js/friends/weather.js): a shower dims and greys the light, the ground darkens and dries again ---------- */
  const CAVE_DARK = new THREE.Color('#040405'), CAVE_FILL = new THREE.Color('#a9dcea'), WATER_SKY = new THREE.Color('#dcefe6'), WATER_SUN = new THREE.Color('#fff1c8'), EVENING = new THREE.Color('#ffb078'), EVENING_FILL = new THREE.Color('#ffb372'), DEN_FILL = new THREE.Color('#ffcf94'), DEN_SKY = new THREE.Color('#e9c79c'), FILL = new THREE.Color('#fff4e0'), RAINY = new THREE.Color('#9fa9a6'), GREY_TOP = new THREE.Color('#9aa6a8'), GREY_HORIZON = new THREE.Color('#c3c6bd'), HEMI_SKY = new THREE.Color('#e4f0ff'), HEMI_RAIN = new THREE.Color('#c9d0d6');
  const rain = createRain({scene, groundY: (x, z) => { const s = WORLD.terrain.site(x, z), st = WORLD.terrain.streamAt(x, z); let y = groundY(x, z); if (s.still === s.still) y = Math.max(y, s.still); if (st.stream && st.d < st.w / 2) y = Math.max(y, st.level); return y; }, isWater: (x, z) => { const s = WORLD.terrain.site(x, z), st = WORLD.terrain.streamAt(x, z); return (s.still === s.still && s.still > s.h + .02) || (!!st.stream && st.d < st.w / 2); }, random: R});
  /* ---------- time of day: it follows the letter journey (game.js) ----------
     0 morning for the first letter, about .5 a golden afternoon in the middle, 1 dusk on the walk home. The light
     eases from one to the next over half a minute; the sun crosses the sky (east, north-west, low in the west). */
  const TOD = [
    {sun: '#fff1d8', si: 2.4, fill: .55, sky: '#e0eeff', ground: '#86744a', hi: 1.38, top: '#b3dcd2', hor: '#f1ecd4', fog: [.99, 1.01, 1.03], glow: .8, dir: [.62, .5, -.6]},
    {sun: '#ffd896', si: 2.75, fill: .55, sky: '#e4f0ff', ground: '#8a7444', hi: 1.35, top: '#a9d3c6', hor: '#f4e0ac', fog: [1.02, .99, .93], glow: 1.05, dir: [-.55, .62, -.56]},
    {sun: '#ff9048', si: 2.6, fill: .85, sky: '#d6b2b4', ground: '#7a5236', hi: 1.08, top: '#6e78ac', hor: '#ffa25e', fog: [1.02, .77, .64], glow: 1.9, dir: [-.78, .24, -.58]},
    // night (only where a Rätsel asks for it, the Walduhr): the moon stands high, everything is blue; then a new morning
    {sun: '#b4c8ff', si: 1.25, fill: .34, sky: '#6d86c8', ground: '#2b3550', hi: .82, top: '#0b1534', hor: '#31477f', fog: [.2, .27, .46], glow: .12, dir: [.35, .74, -.42]}];
  TOD.push(TOD[0]); let todRate = 1 / 30;
  const todBase = {sun: new THREE.Color(), sky: new THREE.Color(), ground: new THREE.Color(), top: new THREE.Color(), hor: new THREE.Color(), fog: new THREE.Color(), dir: new THREE.Vector3(), si: 0, fill: 0, hi: 0, glow: 0}, todA = new THREE.Color(), todB = new THREE.Color();
  let tod = 0, todTo = 0, todSet = false, sunAt = -1, moodSnap = false;
  function blendTod() {
    const k = Math.min(TOD.length - 1.001, tod * 2), i = Math.floor(k), u = k - i, a = TOD[i], b = TOD[i + 1];
    for (const key of ['sun', 'sky', 'ground', 'top', 'hor']) todBase[key].copy(todA.set(a[key])).lerp(todB.set(b[key]), u);
    todBase.fog.setRGB(lerp(a.fog[0], b.fog[0], u), lerp(a.fog[1], b.fog[1], u), lerp(a.fog[2], b.fog[2], u));
    for (const key of ['si', 'fill', 'hi', 'glow']) todBase[key] = lerp(a[key], b[key], u);
    todBase.dir.set(lerp(a.dir[0], b.dir[0], u), lerp(a.dir[1], b.dir[1], u), lerp(a.dir[2], b.dir[2], u)).normalize();
  }
  const night = () => THREE.MathUtils.smoothstep(tod, 1.1, 1.45) * (1 - THREE.MathUtils.smoothstep(tod, 1.55, 1.9));
  const dusk = () => THREE.MathUtils.smoothstep(tod, .62, 1) * (1 - THREE.MathUtils.smoothstep(tod, 1.62, 1.95));
  /* In the cave Fuchs stands in the light of what is near him: a little from the rock all round, the
     lantern from the front, and in the shaft of daylight the sun. */
  const LANTERN = new THREE.Color('#ffa45c'), DIM = new THREE.Color('#7f8288'), caveSky = new THREE.Color(), rimmed = new THREE.Color();
  function underRock(k) {
    const l = caveLife.light, g = l.glow, most = Math.max(.001, g.r, g.g, g.b), lum = Math.min(1.4, most), day = Math.min(1, l.day * 1.3);
    caveSky.copy(DIM).lerp(rimmed.setRGB(g.r / most, g.g / most, g.b / most), Math.min(.72, lum * 1.1)); rimmed.copy(caveSky).lerp(todBase.sun, Math.max(day * .7, l.beam)); caveSky.lerp(todBase.sun, day * .5);
    sun.color.lerp(rimmed, k); sun.intensity = lerp(sun.intensity, .5 + 1.5 * lum + 1.1 * day + 2.6 * l.beam, k);
    hemi.color.lerp(caveSky, k); hemi.groundColor.lerp(CAVE_DARK, k * .8); hemi.intensity = lerp(hemi.intensity, .42 + .6 * lum + .55 * day + .7 * l.beam, k);
    const near = inGeode() ? 1 : lampK;   // not before the rock round the mouth is out of the picture: it would shine on that too
    fill.color.lerp(LANTERN, k * near * Math.min(1, l.lamp)); fill.intensity = lerp(fill.intensity, .3 + near * (.25 + .62 * l.lamp), k);
  }
  function updateWeather(dt, time, reduced) {
    const w = weather.state, f = w.fresh; let r = w.rain;
    tod += THREE.MathUtils.clamp(todTo - tod, -dt * todRate, dt * todRate); blendTod();
    // the sun moves with the day; the (static) shadow map is redrawn only now and then while it does
    if (sunDir.distanceToSquared(todBase.dir) > 1e-6 && (time - sunAt > .5 || Math.abs(todTo - tod) < 1e-4)) { sunDir.copy(todBase.dir); sunAt = time; shadow.force = true; }
    sun.color.copy(todBase.sun); sun.intensity = (todBase.si * (1 - .75 * r) + .25 * f) * (1 - .4 * (sound.swamp || 0));   // the fog over the swamp swallows a part of the sun
    backdrop.material.uniforms.uLight.value = todBase.hi / 1.35 * (1 - .2 * r); fill.intensity = todBase.fill * (1 - .25 * r); hemi.intensity = todBase.hi * (1 - .2 * r); hemi.color.copy(todBase.sky).lerp(HEMI_RAIN, r); hemi.groundColor.copy(todBase.ground);
    skyU.top.value.copy(todBase.top).lerp(GREY_TOP, r * .85); skyU.top.value.lerp(ALP_SKY, alps * .75 * (1 - dusk())); skyU.horizon.value.copy(todBase.hor).lerp(GREY_HORIZON, r * .8); skyU.horizon.value.lerp(ALP_HORIZON, alps * .7 * (1 - dusk())); skyU.glow.value = todBase.glow * (1 - r * .9) + f * .3;
    if (look.M.ground) look.M.ground.color.setScalar(1 - .2 * w.wet);
    // the water takes the light of the hour: the evening sky lies in it, and it darkens with the wood
    horizon.material.uniforms.uNight.value = night();
    { const e = dusk(), day = valley.material.uniforms.uDay.value.setRGB(1 - .38 * e, 1 - .5 * e, 1 - .42 * e).multiplyScalar(1 - .2 * r); if (look.M.water) { const u = look.M.water.uniforms; u.uDay.value.copy(day); u.uSun.value.copy(WATER_SUN).lerp(todBase.sun, e); u.uSky.value.copy(WATER_SKY).lerp(EVENING, e * .9); } }
    // under the rock: no sun and little sky on Fuchs, only what the rock gives back; the sky itself goes out
    { const ck = caveEase(); if (ck > 0 && buried() && !inGeode()) { sun.intensity *= 1 - .9 * ck; hemi.intensity *= 1 - .58 * ck; fill.intensity *= 1 + .5 * ck; } if (ck > 0) { skyU.top.value.multiplyScalar(1 - ck); skyU.horizon.value.multiplyScalar(1 - ck); skyU.glow.value *= 1 - ck; }
      fill.color.copy(FILL).lerp(EVENING_FILL, dusk()).lerp(visits.inside && !inGeode() ? DEN_FILL : CAVE_FILL, ck); if (buried() && !inGeode()) hemi.color.copy(DEN_SKY); else if (ck > 0) underRock(ck); horizon.visible = ck < .97; r *= 1 - ck;
      caveLight.time.value = reduced ? 0 : time; caveLight.day.value.copy(todBase.sun).multiplyScalar(todBase.si / 2.6 * (1 - .55 * w.rain)); { const c = caveLight.day.value, l = .3 * c.r + .6 * c.g + .1 * c.b; c.lerp(rimmed.setRGB(l * 1.06, l, l * .9), .62 * caveEase()); } }
    sound.storm = w.rain;
    sound.rain = r;
    sound.fresh = w.fresh;
    sound.dusk = dusk(); sound.tod = tod;
    rain.update(dt, time, pos, {rain: r, snow: sound.snow || 0, reduced, height, width, pixelRatio: renderer.getPixelRatio(), fov: camera.fov, roof: secrets?.roof});
  }
  /* A soft reveal: walking into a big open area (the meadow, the Rock, the peak, the swamp) for the first time in a
     while, the haze stands close for a moment and then lifts, as if it opened up in front of Fuchs. */
  let vista = 0; const seenArea = {}; let areaNow = 'wood', reveal = 1;
  function revealArea(dt, time) {
    const a = (sound.snow || 0) > .5 ? 'peak' : (sound.rock || 0) > .6 ? 'rock' : sound.meadow > .6 ? 'meadow' : sound.swamp > .6 ? 'swamp' : 'wood';
    if (a !== areaNow) { areaNow = a; if (a !== 'wood' && time - (seenArea[a] ?? -1e9) > 150 && !window.FK.reduced) reveal = 0; }
    if (a !== 'wood') seenArea[a] = time; reveal = Math.min(1, reveal + dt / 4.5);
  }
  function updateMood(dt, x, z) {
    const b = WORLD.terrain.biome(x, z, mood.bm), w = {meadow: b.meadow, swamp: b.swamp, rock: b.rock * .8, spruce: b.spruce}; let rest = 1, near = 0, far = 0; moodT.setRGB(0, 0, 0);
    for (const k in w) { const v = Math.min(rest, w[k]); rest -= v; moodC.set(MOODS[k][0]); moodT.r += moodC.r * v; moodT.g += moodC.g * v; moodT.b += moodC.b * v; near += MOODS[k][1] * v; far += MOODS[k][2] * v; }
    moodC.set(MOODS.wood[0]); moodT.r += moodC.r * rest; moodT.g += moodC.g * rest; moodT.b += moodC.b * rest; near += MOODS.wood[1] * rest; far += MOODS.wood[2] * rest;
    moodT.multiply(todBase.fog);
    const rain = weather.state.rain; if (rain > 0) { moodT.lerp(RAINY, rain * .6); near *= 1 - .4 * rain; far *= 1 - .28 * rain; }
    const k = moodSnap ? 1 : 1 - Math.exp(-dt * Math.max(.9, todRate * 20)); moodSnap = false; mood.colour.lerp(moodT, k); mood.near += (near - mood.near) * k; mood.far += (far - mood.far) * k;
    // in the cave the rock is night: everything beyond its own light fades to black
    const ck = caveEase(); WORLD.fog.color.copy(mood.colour).lerp(CAVE_DARK, ck);
    const lift = reveal * reveal * (3 - 2 * reveal); scene.fog.near = lerp(mood.near * lerp(.75, 1, lift), 8, ck); scene.fog.far = lerp(mood.far * lerp(.85, 1, lift), 32, ck); 
    // up on the snow (and high in the Eule's tree) the air is clear: the whole wood lies below and the Alps stand behind it
    vista += ((visits.open ? 1 : sound.snow || 0) * (1 - rain) - vista) * (k === 1 ? 1 : Math.min(1, dt * .7)); const clearK = vista * (1 - ck); horizon.material.uniforms.uClear.value = clearK - (1.9 + 2.9 * rain) * (1 - ck) * (visits.open ? 0 : b.swamp); valley.material.uniforms.uClear.value = clearK; valley.material.uniforms.uNoise.value = look.T.noise || null; valley.visible = clearK > .01 && !!look.T.noise; if (clearK > .01) { scene.fog.near = lerp(scene.fog.near, 62, clearK); scene.fog.far = lerp(scene.fog.far, 250, clearK); }
    if (!panorama.ready && Math.hypot(pos.x - MOUNTAIN.x, pos.z - MOUNTAIN.z) < 75) { panoramaSteps ||= panorama.steps(); const end = performance.now() + ((sound.snow || 0) > .3 ? 7 : 3); do if (panoramaSteps.next().done) break; while (performance.now() < end); }
    { const want = panorama.ready && !visits.inside ? (sound.snow || 0) * (1 - ck) : 0; alps += (want - alps) * (k === 1 ? 1 : Math.min(1, dt * .9)); }
    alpine.value.set(dusk() * (1 - rain), (1 - rain) * (1 - .6 * dusk()), clockNow);
    { const all = panorama.update(alps, camera.position, clockNow, dusk(), rain, look.T.alps); sky.visible = !all; skyDone = all; if (all) horizon.visible = valley.visible = false; }
    backdrop.material.uniforms.uFog.value.set(scene.fog.near, scene.fog.far);
    // Seen from below, the tree tops of that coarse land would hang in the sky as green strips: they sink into the ground, and the painted wood stands there instead.
    lowEye = played?.view ? (1 - THREE.MathUtils.smoothstep(camera.position.y - groundY(camera.position.x, camera.position.z), 3.6, 6)) * (1 - clearK) * (1 - ck) * (1 - .7 * b.swamp) * (1 - b.rock) : 0; backdrop.material.uniforms.uLow.value = lowEye > 0 ? 1 : 0;
    if (look.M.water) { look.M.water.uniforms.fogNear.value = scene.fog.near; look.M.water.uniforms.fogFar.value = scene.fog.far; }
  }

  /* ---------- atmosphere: light shafts, pollen motes, butterflies, dust, vignette ---------- */
  const glow = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,230,1)'); r.addColorStop(.25, 'rgba(255,228,150,.85)'); r.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const softTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(42,26,12,.55)'); r.addColorStop(1, 'rgba(42,26,12,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const dustTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(236,205,160,.85)'); r.addColorStop(1, 'rgba(236,205,160,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const shaftTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,236,180,0)'); gr.addColorStop(.25, 'rgba(255,236,180,.8)'); gr.addColorStop(1, 'rgba(255,236,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const hg = g.createLinearGradient(0, 0, w, 0); hg.addColorStop(0, 'rgba(0,0,0,1)'); hg.addColorStop(.5, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = hg; g.fillRect(0, 0, w, h); });
  const shaftMat = new THREE.MeshBasicMaterial({map: shaftTex, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, fog: false, toneMapped: false});
  { const g = []; for (const [x, z, w] of [[-4, -14, 2.6], [3, -18, 3.4], [10, -12, 2.4], [-11, -9, 2.2], [6, -26, 4]]) g.push(new THREE.PlaneGeometry(w, 22).rotateZ(.48).rotateY(.5).translate(x, 9, z)); const m = new THREE.Mesh(mergePlain(g), shaftMat); m.name = 'light shafts'; m.renderOrder = 4; scene.add(m); }
  function sprite(map, h, order = 2, anchor = 0) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map, transparent: true, toneMapped: false, depthWrite: false, alphaTest: .02})); s.center.set(.5, anchor); s.renderOrder = order; s.userData.h = h; scene.add(s); return s; }
  function size(s, h = s.userData.h) { const img = s.material.map.image, a = img && img.width ? img.width / img.height : 1; s.scale.set(h * a, h, 1); }
  const life = createLife({scene, canvasTex, groundY, walkable, terrain: WORLD.terrain, random: R, fires: WORLD.layout.WONDERS.filter(w => w.fire).map(w => w.fire), shaftMat, onFlyUp: (x, z) => startle(x, z)});   // falling leaves, butterflies, dragonflies, little birds
  const prints = createFootprints({scene, canvasTex, ground: (x, z) => WORLD.ground(x, z)});
  const ambience = createAmbience({scene, camera, canvasTex, terrain: WORLD.terrain, groundY, random: R});
  const cast = software ? null : createCastShadows({renderer, scene, sunDir, groundY});   // the shadows of Fuchs and those beside him
  const bats = createBats({scene, world: WORLD, fog: WORLD.fog});   // they hang in the cave's hall and wake when Fuchs comes
  const puffs = Array.from({length: 14}, () => { const s = sprite(dustTex, .4, 1, .5); s.visible = false; return {s, life: 0}; });
  const motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 240}, (_, i) => i % 3 === 1 ? .4 + R() * 5 : (R() * 2 - 1) * 15 + (i % 3 === 0 ? 1 : -5)), 3)), new THREE.PointsMaterial({size: .08, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8}));
  motes.name = 'pollen'; scene.add(motes);
  const vignette = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 118, 70, 128, 128, 184); r.addColorStop(0, 'rgba(255,214,150,.07)'); r.addColorStop(.45, 'rgba(180,120,60,.05)'); r.addColorStop(.62, 'rgba(59,36,15,.07)'); r.addColorStop(1, 'rgba(42,23,8,.36)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false}));
  vignette.position.z = -1; vignette.renderOrder = 30; vignette.frustumCulled = false; camera.add(vignette); scene.add(camera);

  /* ---------- characters ---------- */
  function contact(r, o = software ? 1 : .55) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({map: softTex, transparent: true, depthWrite: false, opacity: o, toneMapped: false})); m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); m.renderOrder = 1; scene.add(m); return m; }
  const friends = {}, noCast = rig => { const off = () => rig.group.traverse(o => { o.castShadow = false; }); off(); rig.ready.then(off); return rig; };
  // The puzzle friends and, in the big world, the new neighbours (those whose models exist already).
  for (const [id, f] of Object.entries({...WORLD.friends, ...WORLD.neighbours, ...WORLD.extras})) {
    if (!characters[id]) continue;
    const rig = noCast(characters[id](f.h)), [x, z] = f.at, y = (f.y === 0 ? feetY(x, z, f.h * .15) : groundY(x, z)) + f.y;
    rig.group.position.set(x, y, z); rig.group.rotation.y = f.yaw; scene.add(rig.group);
    friends[id] = {...f, id, rig, x, z, y, hx: x, hz: z, shadow: f.y === 0 ? contact(f.h * .42) : null, body: f.y === 0 && !f.onWater ? Math.max(.3, f.h * .36) : 0,
      roam: f.y === 0 && !f.onWater ? (id === 'deer' ? 3.4 : id === 'hedgehog' || id === 'badger' ? 1.8 : 1.3) : 0, wait: 2 + R() * 6, to: null, moving: false};
    if (friends[id].shadow) friends[id].shadow.position.set(x, y + .03, z);
  }
  const foxRig = noCast(characters.fox(FOX_H)), fox = foxRig.group, foxShadow = contact(.42), pos = new THREE.Vector3(forestPlaces.home.x, 0, forestPlaces.home.z), vel = new THREE.Vector2();
  fox.name = 'fox'; scene.add(fox);
  const gear = createFoxGear(foxRig), finds = createFinds({scene, world: WORLD, software});   // his backpack, hat and mittens; mushrooms beside the trails
  const caveLife = createCaveLife({scene, world: WORLD, gear, landmark: () => streamer.landmarks.cave, cue: (type, level) => cue(type, level)});
  const visits = createVisits({scene, camera, groundY, renderer, heard: (type, p, level = 1) => { sound.works.push({type, x: p.x, y: p.y, z: p.z, level}); if (sound.works.length > 24) sound.works.shift(); }, onIn() { moodSnap = visits.open; if (visits.room.dir) streamer.setView({back: 12, tan: Math.min(3, Math.tan(THREE.MathUtils.degToRad(wideFov / 2)) * camera.aspect * 1.5 + .15), near: .55, far: 68, dir: visits.room.dir}); }, onOut(p, yaw, swim) { moodSnap = true; if (visits.room?.dir) viewWedge(clock, true); if (swim) { pos.set(p.x, 0, p.z); vel.set(0, 0); paddle.start(p.x, p.z, yaw, swim); snapCamera(); return; } const q = nearestWalkable(new THREE.Vector3(p.x, 0, p.z), (a, b) => !crowding(a, b, FOX_BODY, 'fox')); pos.set(q.x, 0, q.z); vel.set(0, 0); fox.rotation.y = yaw; snapCamera(); }, water: WORLD.layout.POOLS?.find(p => p.id === 'pond')?.level ?? .9, falls: WORLD.terrain.falls, look: () => look, cue: k => cue(k)});
  const courierRig = noCast(characters.mailman(1.72)), courier = courierRig.group, mailPos = new THREE.Vector3(forestPlaces.mailman.x, 0, forestPlaces.mailman.z), courierShadow = contact(.48, software ? .85 : .5);
  courier.name = 'rabbit-mailman'; scene.add(courier); let courierGoal = null, courierWait = 2, courierPath = [], round = 0;
  /* Personal space: figures on the ground stand next to each other, never inside each other. Each has a body
     radius; two figures keep at least the sum of their radii apart. Fuchs is 'fox', the mailman 'mailman'. */
  const FOX_BODY = .38, MAIL_BODY = .45;
  function bodies() { const list = [{id: 'fox', x: pos.x, z: pos.z, r: FOX_BODY}, {id: 'mailman', x: mailPos.x, z: mailPos.z, r: MAIL_BODY}];
    for (const [id, f] of Object.entries(friends)) if (f.body) list.push({id, x: f.x, z: f.z, r: f.body}); return list; }
  // the first figure (other than `self`) whose space the spot (x, z) for a body of radius r would enter
  function crowding(x, z, r, self) { for (const b of bodies()) if (b.id !== self && Math.hypot(x - b.x, z - b.z) < r + b.r - 1e-3) return b; return null; }
  // moves (x, z) out of every other figure's space, away from that figure (or from where `from` stands)
  function apart(x, z, r, self, from) { for (let k = 0; k < 3; k++) { const b = crowding(x, z, r, self); if (!b) break; let dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz);
      if (d < 1e-3) { dx = from.x - b.x; dz = from.z - b.z; d = Math.hypot(dx, dz); if (d < 1e-3) { dx = 1; dz = 0; d = 1; } } x = b.x + dx / d * (r + b.r); z = b.z + dz / d * (r + b.r); } return [x, z]; }
  // a spot for Fuchs next to whoever stands at or near `target`, on the side he comes from
  function besideFigures(target) { const [x, z] = apart(target.x, target.z, FOX_BODY + .12, 'fox', pos); return nearestWalkable(new THREE.Vector3(x, 0, z), (a, b) => !crowding(a, b, FOX_BODY + .05, 'fox')); }
  // the mailman's round: the den, the beaver's trail, the signpost in the glade, the kingfisher's willow, the west path
  const ROUND = [[21.5, -8.2], [30, 14], [7, 22], [2, 8], [-18, 4.6], [-9, -14], [3.2, -.8]];

  /* ---------- guidance: fireflies from Fuchs toward the invited friend ---------- */
  // A short string of small fireflies along the way: the near ones a little larger and brighter than the far ones, each
  // with a bright heart and a soft halo, swaying on its own, and a gentle shimmer that runs along them towards the friend.
  const FLIES = 7, FLY_FIRST = 1.4, FLY_GAP = 1.02, flyTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,245,1)'); r.addColorStop(.16, 'rgba(255,250,205,.98)'); r.addColorStop(.34, 'rgba(255,226,120,.6)'); r.addColorStop(.62, 'rgba(226,236,120,.22)'); r.addColorStop(1, 'rgba(200,230,110,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const fireflies = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Array(FLIES * 3).fill(0), 3)).setAttribute('aK', new THREE.Float32BufferAttribute(Array.from({length: FLIES}, (_, k) => k / (FLIES - 1)), 1)),
    new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: {uMap: {value: flyTex}, uTime: {value: 0}, uScale: {value: 600}, opacity: {value: 1}},
      vertexShader: 'attribute float aK;uniform float uTime,uScale;varying float vGlow;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float wave=pow(max(0.,sin(aK*5.-uTime*2.6)),3.),twinkle=.85+.15*sin(uTime*5.+aK*41.);vGlow=(.76+.24*wave)*twinkle*(1.-.25*aK);gl_PointSize=(.64-.2*aK)*(1.+.15*wave)*uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform sampler2D uMap;uniform float opacity;varying float vGlow;void main(){vec4 c=texture2D(uMap,gl_PointCoord);gl_FragColor=vec4(c.rgb*c.a*vGlow*opacity*1.02,1.);}'}));
  fireflies.name = 'letter-fireflies'; fireflies.visible = false; fireflies.frustumCulled = false; fireflies.renderOrder = 6; scene.add(fireflies);
  let guideTarget = null, guidePoints = [], guideFrom = new THREE.Vector3(Infinity, 0, Infinity), guideEnd = new THREE.Vector3(Infinity, 0, Infinity), guideNext = 0;
  const ring = new THREE.Mesh(new THREE.RingGeometry(.4, .52, 32), new THREE.MeshBasicMaterial({color: '#fff3c4', transparent: true, opacity: .85, depthWrite: false, toneMapped: false}));
  ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 1; scene.add(ring);
  const pins = Object.entries(WORLD.pins).map(([id, [x, y, z]]) => ({id, point: new THREE.Vector3(x, y + groundY(x, z), z), x, z, up: y}));
  /* The friends who live on the ground stroll a little round their home spot (the Reh further than the others):
     a few slow steps, a pause, a few more. They stand still and turn to Fuchs when he comes close. */
  // One who lives beside an entrance Fuchs can go into (Dachs) stays on his side of it, never in front of the hole.
  function clearOfDoor(f, x, z) {
    f.door ??= Object.values(visits.all).map(p => p.hole).find(h => Math.hypot(h.x - f.hx, h.z - f.hz) < 5) || false;
    return !f.door || (x - f.door.x) * Math.sign(f.hx - f.door.x) >= 1.2;
  }
  function stroll(f, id, dt) {
    const dF = Math.hypot(pos.x - f.x, pos.z - f.z), turn = (to, k) => { const g = f.rig.group, d = Math.atan2(Math.sin(to - g.rotation.y), Math.cos(to - g.rotation.y)); g.rotation.y += d * Math.min(1, dt * k); };
    f.moving = false; if (f.show) return; if (f.startled > 0) f.startled -= dt; if (clock < (f.alertUntil || 0)) { f.to = null; return; }
    if (dF < 4.2 && !(f.startled > 0)) { f.to = null; f.wait = Math.max(f.wait, 2.5); if (duet?.f !== f) turn(Math.atan2(pos.x - f.x, pos.z - f.z), 4); return; }
    if (!f.to) { if ((f.wait -= dt) > 0) return;
      for (let k = 0; k < 6 && !f.to; k++) { const a = Math.random() * Math.PI * 2, r = f.roam * (.35 + .65 * Math.random()), x = f.hx + Math.sin(a) * r, z = f.hz + Math.cos(a) * r; if (walkable(x, z) && clearOfDoor(f, x, z) && !WORLD.terrain.onCrossing(x, z) && WORLD.terrain.pathAt(x, z).d > .9) f.to = [x, z]; }
      if (!f.to) { f.wait = 2; return; } }
    const dx = f.to[0] - f.x, dz = f.to[1] - f.z, d = Math.hypot(dx, dz), sp = id === 'deer' ? .7 : id === 'squirrel' ? (f.startled > 0 ? 2.6 : 1.45) : .5;   // the squirrel dashes, then stops to look
    if (d < .08) { f.to = null; f.wait = id === 'squirrel' ? .6 + Math.random() * 3.5 : 3 + Math.random() * 9; return; }
    turn(Math.atan2(dx, dz), id === 'squirrel' ? 12 : id === 'deer' ? 2.6 : 5); const s = Math.min(d, sp * dt); if (f.body && crowding(f.x + dx / d * s, f.z + dz / d * s, f.body, id)) { f.to = null; f.wait = 1 + Math.random() * 2; return; } f.x += dx / d * s; f.z += dz / d * s; f.y = feetY(f.x, f.z, f.h * .15); f.moving = true;
    f.rig.group.position.set(f.x, f.y, f.z); if (f.shadow) f.shadow.position.set(f.x, f.y + .03, f.z);
    const pin = pins.find(p => p.id === id); if (pin) pin.point.set(pin.x + f.x - f.hx, pin.up + groundY(pin.x + f.x - f.hx, pin.z + f.z - f.hz), pin.z + f.z - f.hz);
  }

  /* Fisch swims slow rounds near his home spot (`swim` in layout.js: the ring's half-widths), bobbing a little;
     he slows down and turns to Fuchs when he comes close. */
  function swim(f, id, dt, time) {
    const dF = Math.hypot(pos.x - f.x, pos.z - f.z), near = dF < 4.2 || !!f.show; f.sv = (f.sv ?? 1) + ((near ? 0 : 1) - (f.sv ?? 1)) * Math.min(1, dt * 1.5);
    f.sa = (f.sa ?? 0) + dt * .28 * f.sv; const [rx, rz] = f.swim, x = f.hx + Math.sin(f.sa) * rx, z = f.hz + (Math.cos(f.sa) - 1) * rz * .5 + Math.sin(f.sa * 2) * rz * .35;
    const vx = x - f.x, vz = z - f.z; f.x = x; f.z = z; const g = f.rig.group, yaw = near || Math.hypot(vx, vz) < 1e-5 ? Math.atan2(pos.x - f.x, pos.z - f.z) : Math.atan2(vx, vz), d = Math.atan2(Math.sin(yaw - g.rotation.y), Math.cos(yaw - g.rotation.y));
    if (!f.show && duet?.f !== f) g.rotation.y += d * Math.min(1, dt * 3); g.position.set(f.x, f.y + Math.sin(time * 1.8 + f.hx) * .025, f.z); f.moving = f.sv > .3;
    const pin = pins.find(p => p.id === id); if (pin) pin.point.set(pin.x + f.x - f.hx, pin.point.y, pin.z + f.z - f.hz);
  }
  /* Little chains of cause and effect: birds flying up startle a squirrel close by, which dashes off a few steps,
     and make the deer lift its head and listen for a while. */
  function startle(x, z) { for (const [id, f] of Object.entries(friends)) { const d = Math.hypot(f.x - x, f.z - z); if (d > 10 || f.show) continue;
    if (id === 'squirrel') { for (let k = 0; k < 8; k++) { const a = Math.atan2(f.x - x, f.z - z) + (Math.random() - .5) * 1.2, r = 1.2 + Math.random(), tx = f.x + Math.sin(a) * r, tz = f.z + Math.cos(a) * r; if (walkable(tx, tz)) { f.to = [tx, tz]; f.wait = 0; f.startled = 1.6; break; } } }
    if (id === 'deer') f.alertUntil = clock + 3.5; } }
  /* A friend greets Fuchs when he comes close: the birds wave, the others give a hop or two, and then they stand
     and look at him (no endless jumping on the spot). */
  /* A visit without a letter for this friend (game.js meet): they turn to Fuchs and show a little trick, then turn
     and point the way to the friend the letter is for (or to the mailman, or home), and turn back to Fuchs. */
  const TRICK_TIME = 2.6, POINT_TIME = 2.6;
  function perform(f, id, dt, time) {
    const s = f.show; s.t += dt; let yaw = Math.atan2(pos.x - f.x, pos.z - f.z), state;
    if (s.t < TRICK_TIME) { state = {action: 'trick', trick: TRICK_OF[id], u: s.t / TRICK_TIME};
      if (!s.puffed && id !== 'owl' && state.u > (TRICK_OF[id] === 'slap' ? .5 : .35)) { s.puffed = true; puff(f.x, f.y, f.z, TRICK_OF[id] === 'dig' ? 4 : 3); } }
    else if (s.toward && s.t < TRICK_TIME + POINT_TIME) { yaw = Math.atan2(s.toward[0] - f.x, s.toward[1] - f.z); state = {action: 'point', u: (s.t - TRICK_TIME) / .5}; }
    else { f.show = null; return greeting(f, id, 0, time); }
    const g = f.rig.group, d = Math.atan2(Math.sin(yaw - g.rotation.y), Math.cos(yaw - g.rotation.y)); g.rotation.y += d * Math.min(1, dt * 5);
    return state;
  }
  function puff(x, y, z, n) { for (let k = 0; k < n; k++) { const p = puffs.find(q => q.life <= 0); if (!p) return; p.life = .55 + k * .08; p.s.visible = true; p.s.material.color.set('#ffffff'); p.s.position.set(x + (R() - .5) * .5, y + .1, z + (R() - .5) * .5); } }
  /* The Reh feels that someone is watching: after a while it looks up, turns to the Hochsitz and waves. */
  /** A tree stands between the window and the Reh: then it walks back to its place, where it can be seen. */
  const hidden = f => { const e = visits.room.eye, dx = f.x - e.x, dz = f.z - e.z, l = Math.hypot(dx, dz); return WORLD.layout.TREES.some(([x, z, s]) => { const u = ((x - e.x) * dx + (z - e.z) * dz) / l / l; return u > 0 && u < 1 && Math.hypot(e.x + dx * u - x, e.z + dz * u - z) < .5 + .5 * s; }); };
  /* From the window one sees only its head above the flowers: while it stands still it shows its face from the side, not the back of its head. */
  function seenFrom(f, dt) { if (f.moving) return; const e = visits.room.eye, g = f.rig.group, a = facing(e.x - f.x, e.z - f.z, g.rotation.y); if (Math.abs(a) > .9) g.rotation.y += Math.sign(a) * Math.min(Math.abs(a) - .8, f.faced ? dt * 1.6 : 9); f.faced = true; }
  function sensed(f, dt) { f.hidden = hidden(f); if (f.hidden) { f.alertUntil = 0; f.to = [f.hx, f.hz]; return; } if (visits.through < 1.2) return; f.alertUntil = clock + 1; f.moving = false; const e = visits.room.eye, g = f.rig.group, d = facing(e.x - f.x, e.z - f.z, g.rotation.y); g.rotation.y += d * Math.min(1, dt * 2.4); }
  function watched(f) { if (f.hidden) return ''; const t = visits.through, e = visits.room.eye, a = facing(e.x - f.x, e.z - f.z, f.rig.group.rotation.y); return {action: t < 1.2 ? '' : t > 2.6 && t % 9 < 6 ? 'wave' : 'look', mood: t < 1.2 ? 'calm' : t < 2.4 ? 'surprised' : 'happy', lookAt: t > 1.2 && Math.abs(a) < 1.8 ? {yaw: a, pitch: -.12} : null}; }
  function greeting(f, id, d, time) {
    if (time < (f.alertUntil || 0) && d > 4.2) return 'look';
    if (d > 4.2) { if (d > 6.5) f.metAt = null; return ''; }
    if (f.metAt == null) f.metAt = time;
    return time - f.metAt < HELLO ? 'hello' : near === id && (id === 'bird' || id === 'owl') ? 'wave' : 'look';   // a big hello, then he watches
  }

  /* Fuchs at the things to discover: when he stops close to one he faces it and reacts once (until he has walked
     away again): he sniffs a berry bush, warms his paws at the picnic fire, leans over the well and hears a
     pebble fall in, pokes his head into the hollow log, goes to shake or climb an apple tree (world/apple-tree.js). Walking on ends it at once. */
  const REACT = {lake: ['lean', 3.4, 3.4, 'drip'], berries: ['sniff', 2.4, 2.3, 'sniff'], picnic: ['warm', 3.8, 2.8, 'crackle'], well: ['lean', 3.6, 2.2, 'wellsplash'], log: ['peep', 3.2, 1.8, 'knock'], apple: ['lookup', 2.4, 2.6, null]};
  const spots = WORLD.layout.WONDERS.flatMap(w => { const k = REACT[w.kind]; if (!k) return []; const base = {kind: w.kind, trick: k[0], dur: k[1], reach: k[2], cue: k[3], done: false, id: w.id};
    if (w.kind === 'picnic') return [{...base, x: w.fire[0], z: w.fire[1]}];
    if (w.kind === 'log') return [1.8, -1.8].map(t => ({...base, x: w.x + Math.cos(w.yaw) * t, z: w.z - Math.sin(w.yaw) * t}));
    return [{...base, x: w.x, z: w.z}]; });
  { const C = WORLD.layout.CAVE, k = REACT.lake; for (const [u, v] of [[14, 23.6], [20.6, 22.6]]) spots.push({kind: 'lake', trick: k[0], dur: k[1], reach: 1.9, cue: k[3], done: false, x: C.x + u, z: C.z - v}); }   // he leans over the cave's lake, and a drop rings
  const paddle = createSwim({world: WORLD, spray: visits.spray, cue, drop: (x, z, s) => waterLife.drop(x, z, s)});
  let reaction = null, standing = 0, errand = null, noticed = null, dressing = null, hello = null;
  /* How full the coats are (fur.js): thick next to Fuchs, gone where the plainer far model takes over; thinner for all when
     the device has already lowered the picture's resolution as far as it goes, but never where the camera is close to Fuchs
     (in the rooms, in scenes): there one would see the few layers as rings round his tail. */
  const coatShare = () => software ? 0 : perf?.stats && perf.stats.scale <= 1 && (window.devicePixelRatio || 1) > 1 && !visits.inside ? Math.round(11 * (1 - .45 * THREE.MathUtils.smoothstep(camera.position.distanceTo(fox.position), 9, 13))) / 11 : 1;
  const coatAt = d => Math.round(12 * coatShare() * THREE.MathUtils.clamp((8 - d) / 4, 0, 1)) / 12;
  /** more: {far: 0…1 how distant it sounds, lasts: seconds, when longer than 3.5, pan}. */
  function cue(type, level, more) { sound.cues.push({type, ...(level ? {level} : {}), ...more}); if (sound.cues.length > 4) sound.cues.shift(); for (const hear of sound.told) hear(); }
  /* What a tap can send him to: the bushes (he eats a few berries), the fire (he sits down and warms his paws for as
     long as he likes), the mushrooms (he picks one for his backpack; a red toadstool is not for eating), the other
     wonders, the seats, an apple tree (he shakes it or climbs it; he goes there by himself when he stops close by), a friend (who gets a mushroom, if there is one in the backpack), and the secret places (visits.js). [trick, seconds, how far from it he stops, how big it is to the finger (m)] */
  const TAPPED = {berries: ['munch', 5.4, 1.45, .95], picnic: ['warm', Infinity, 1.55, .7], ring: ['no', 2.6, 1.0, .4], mushroom: ['pick', 2.3, .62, .35], friend: ['give', 3, 1.35, .6]};
  /* Where he sits down: at the picnic table (he drinks from the cup that stands there) and at the stump laid as a table (he
     dips a paw into the honey). He climbs onto the seat behind it, so that the child sees his face over the table. `pos`
     stays on the ground meanwhile; only the figure is on the seat, or up an apple tree (perch.k: 0 on the ground … 1).
     held: [what, from, to, from, to …] in shares of the round he goes through until he is sent on (cycle, seconds). */
  Object.assign(TAPPED, {bench: ['table', Infinity, .7, 1.05], stump: ['honey', Infinity, .7, .95], apple: ['apple', Infinity, .95, .9], log: ['through', Infinity, .5, .85], pawprint: ['paint', 2.8, .4, .6]});
  const UP = .62, perch = {k: 0, x: 0, y: 0, z: 0, flat: false}, orchard = createAppleTree({scene, groundY, gear, size: FOX_H, cue}), seats = [],
    through = createLogWalk({site: WORLD.layout.WONDERS.find(w => w.kind === 'log'), walkable, cue, puff: (x, z) => puff(x, groundY(x, z) + .3, z, 3)}); let afterLog = null; let cup = null;
  { const seat = (kind, at, back, stand, high, rest) => { const w = WORLD.layout.WONDERS.find(q => q.kind === at), yaw = w.yaw || 0, y = groundY(w.x, w.z), on = (x, z) => ({x: w.x + x * Math.cos(yaw) + z * Math.sin(yaw), z: w.z - x * Math.sin(yaw) + z * Math.cos(yaw)}); seats.push({kind, x: w.x, z: w.z, up: .7, yaw, stand: on(0, -stand), seat: {...on(0, -back), y: y + high}, ...rest}); return {on, y, yaw}; };
    const t = seat('bench', 'picnic', .8, 1.75, .5, {cycle: 17, held: ['cup', .145, .44], sips: [.195, .22, .315, .34]}), at = t.on(.24, -.3); seat('stump', 'table', 1.2, 1.95, .36, {cycle: 14, held: ['honey', .15, .27, .33, .45]});
    cup = gear.piece('cup'); cup.position.set(at.x, t.y + .816, at.z); cup.rotation.y = t.yaw - .5; cup.scale.setScalar(FOX_H); cup.name = 'picnic cup'; scene.add(cup); }
  for (const [k, p] of Object.entries(visits.all)) TAPPED[k] = ['in', 0, 1.0, p.size];
  // the little secrets: dandelions, leaves, a boat of bark (world/secrets)
  const secrets = createSecrets({scene, world: WORLD, look, groundY, gear, cue, spray: visits.spray, drop: (x, z, s) => waterLife.drop(x, z, s), puff}, secretKinds); Object.assign(TAPPED, secrets.tapped);
  const touches = software ? null : createTouches({scene, world: WORLD, groundY, near: nearGrass, tiles: () => streamer.flowers(), cue, spray: visits.spray, ring: (x, z, s) => waterLife.drop(x, z, s), random: rng(451)});   // the forest answers a finger and his feet
  const things = [...seats, {kind: 'log', ...through.along(0), touch: [-1.3, -.45, .45, 1.3].map(t => { const {x, z} = through.along(t); return [x, groundY(x, z) + .75, z, 1]; })}, ...spots.filter(p => TAPPED[p.kind] && p.kind !== 'log').map(p => ({...p, berry: WORLD.layout.WONDERS.find(w => w.x === p.x && w.z === p.z)?.berry})), ...Object.entries(visits.all).map(([kind, p]) => ({kind, x: p.hole.x, z: p.hole.z, up: p.up, stand: p.stand, touch: p.touch, inCave: !!p.cave})), ...secrets.things];
  { const w = WORLD.layout.WONDERS.find(q => q.kind === 'ring'); if (w) for (let k = 0; k < 12; k++) things.push({kind: 'ring', x: w.x + Math.cos(k / 12 * TAU) * 1.35, z: w.z + Math.sin(k / 12 * TAU) * 1.35}); }
  const seen = new THREE.Vector3();
  const den = {kind: 'place', id: 'home', x: forestPlaces.home.x, z: forestPlaces.home.z, touch: DEN_FRONT.map(([dx, y, dz, r]) => [WORLD.layout.DEN.x + dx, groundY(WORLD.layout.DEN.x, WORLD.layout.DEN.z + 3.4) + y, WORLD.layout.DEN.z + dz, r])};
  /** The friend whose body, or the air between him and his round picture, is under the finger. */
  function friendAt(x, y, metre) {
    let best = null, bd = 1;
    for (const [id, f] of Object.entries(friends)) {
      const pin = !f.hidden && forestPlaces[id] && pins.find(p => p.id === id); if (!pin || Math.hypot(f.x - pos.x, f.z - pos.z) > 34) continue;
      const away = seen.set(f.x, f.rig.group.position.y + f.h * .3, f.z).distanceTo(camera.position), px = q => [(q.x - x) * width / 2, (q.y - y) * height / 2];
      if (seen.project(camera).z > 1) continue; const [ax, ay] = px(seen), [bx, by] = px(seen.copy(pin.point).project(camera)), dx = bx - ax, dy = by - ay;
      const k = THREE.MathUtils.clamp(-(ax * dx + ay * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(ax + k * dx, ay + k * dy) / (f.h * .38 * metre / away + 6);
      if (d < bd) { bd = d; best = gear.count && !f.show && !f.gift ? {kind: 'friend', id, f, x: f.x, z: f.z} : {kind: 'place', id, x: f.x, z: f.z}; }
    }
    return best;
  }
  /** The thing under the finger at (x, y) in screen units, if Fuchs can see it from here. */
  function thingAt(x, y) {
    let best = null, bd = 1; const metre = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const test = (t, up, kind = t.kind, size = TAPPED[kind][3]) => { if (Math.hypot(t.x - pos.x, t.z - pos.z) > 24) return; seen.set(t.x, groundY(t.x, t.z) + up, t.z).project(camera); if (seen.z > 1) return; const dx = (seen.x - x) * width / 2, dy = (seen.y - y) * height / 2, away = Math.hypot(t.x - camera.position.x, t.z - camera.position.z, 6), d = Math.hypot(dx, dy) / Math.max(kind === 'mushroom' ? 34 : 30, size * metre / away); if (d < bd) { bd = d; best = t; } };
    // the secret places: anywhere on them, and a finger's breadth beside them
    const touches = t => { if (t.inCave || Math.hypot(t.x - pos.x, t.z - pos.z) > 34) return; for (const [bx, by, bz, r] of t.touch) { const away = Math.hypot(bx - camera.position.x, by - camera.position.y, bz - camera.position.z); seen.set(bx, by, bz).project(camera); if (seen.z > 1) continue; const d = Math.hypot((seen.x - x) * width / 2, (seen.y - y) * height / 2) / (r * metre / away + 14); if (d < bd) { bd = d; best = t; } } };
    // the den and the friends: a tap on the door or on the friend does what the round picture floating above does
    touches(den); for (const [id, f] of Object.entries(friends)) if (!f.hidden && forestPlaces[id] && !(gear.count && !f.show && !f.gift)) touches({kind: 'place', id, x: f.x, z: f.z, touch: [[f.x, f.rig.group.position.y + f.h * .5, f.z, f.h * .6]]});
    for (const t of things) { if (t.off) continue; if (t.touch) { touches(t); continue; } test(t, t.kind === 'berries' ? .7 : t.kind === 'ring' ? .15 : t.kind === 'apple' ? 1.1 : t.up ?? .3, t.kind, t.finger); if (t.kind === 'apple') test(t, 3.3, 'apple', 1.7); }
    for (const p of finds.places) if (!p.gone) test(p, .15, 'mushroom');
    if (gear.count) for (const [id, f] of Object.entries(friends)) if (!f.show && !f.gift) test({kind: 'friend', id, f, x: f.x, z: f.z}, f.y - groundY(f.x, f.z) + f.h * .5, 'friend', f.h * .6);
    // a friend beside his house: on him, and between him and the round picture above him, the finger means him
    if (!best || best.stand) best = friendAt(x, y, metre) || best;
    return best && (best.grow ? {kind: 'mushroom', x: best.x, z: best.z, find: best} : best);
  }
  /** Go there, stop beside it (on his side, a little behind it, so that the child sees his face) and do what one does there. */
  function goTo(t) {
    if (confined()) { afterLog = () => goTo(t); return; }
    if (paddle.on) { const from = t.stand || t; ring.visible = false; if (t.kind === 'falls') { const p = visits.all.falls.pool; paddle.to(p.x, p.z, () => { paddle.stop(); onMove({event: 'wonder_reaction', kind: 'falls', area: 'forest'}); visits.enter('falls', pos, fox.rotation.y); }); } else if (t.kind === 'lodge') paddle.to(visits.all.lodge.dive.x, visits.all.lodge.dive.z, () => { paddle.stop(); onMove({event: 'wonder_reaction', kind: 'lodge', area: 'forest'}); visits.enter('lodge', pos, fox.rotation.y, true); }); else paddle.ashore(from.x, from.z, () => goTo(t)); return; } if (t.kind === 'falls') { const p = visits.all.falls.pool; swimTo(p, () => goTo(t)); return; } if (t.kind === 'log') t = {...t, stand: through.end(pos.x, pos.z)};
    const [, , stop] = TAPPED[t.kind], d = Math.hypot(pos.x - t.x, pos.z - t.z) || 1, near = pos.x < t.x && t.kind !== 'apple' ? -1 : 1, back = t.kind === 'picnic' ? .8 : t.kind === 'apple' ? -.35 : .38, free = (x, z) => walkable(x, z) && !crowding(x, z, FOX_BODY + .05, 'fox');
    if (t.stand || d > stop + .5 || (t.kind === 'apple' ? pos.z < t.z : pos.z > t.z + stop * .4)) {
      let goal = t.stand && new THREE.Vector3(t.stand.x, 0, t.stand.z);
      if (!t.stand) { goal = null; for (const [side, b] of [[near, back], [-near, back], [near, 0], [-near, 0], [near * .6, -.8]]) { const l = Math.hypot(side, b), x = t.x + side / l * stop, z = t.z - b / l * stop; if (free(x, z)) { goal = new THREE.Vector3(x, 0, z); break; } } goal ||= new THREE.Vector3(t.x + (pos.x - t.x) / d * stop, 0, t.z + (pos.z - t.z) / d * stop); }
      walkTo(goal); if (!destination) return; }
    else { destination = null; path = []; arrival = null; ring.visible = false; }
    endReaction(); errand = t;
  }
  function begin(sp) {
    if (visits.all[sp.kind]) { onMove({event: 'wonder_reaction', kind: sp.kind, area: 'forest'}); visits.enter(sp.kind, pos, fox.rotation.y); return; }
    reaction = {sp, t: 0, cued: false}; sp.done = true; if (sp.trick === 'apple') orchard.start(sp, pos.x, pos.z); if (sp.trick === 'through') through.start(pos.x, pos.z); if (sp.trick === 'secret') secrets.start(sp.kind, sp, pos.x, pos.z); onMove({event: 'wonder_reaction', kind: sp.kind, area: 'forest'});
  }
  /** He is in something narrow, and nothing else may move him until he is out: a tap waits (afterLog). */
  const confined = () => through.inside || secrets.held;
  /** A deed that ends early still ends well: what he holds goes into the backpack. */
  function endReaction() { if (reaction?.held) { if (reaction.sp.find || reaction.sp.f) gear.store(reaction.held); gear.hold(null); } orchard.stop(); through.stop(); secrets.stop(); reaction = null; }
  const tapped = t => { const [trick, dur] = TAPPED[t.kind]; return {...t, trick, dur, reach: 4, cue: t.kind === 'berries' ? 'sniff' : t.kind === 'picnic' ? 'crackle' : null}; };
  function react(dt, moving, reduced) {
    if (moving || destination) { endReaction(); standing = 0; } else standing += dt;
    for (const sp of spots) if (sp.done && Math.hypot(sp.x - pos.x, sp.z - pos.z) > sp.reach + 3) sp.done = false;
    if (errand?.swim && !destination && !moving) { const {swim: to} = errand; errand = null; if (Math.hypot(to.from.x - pos.x, to.from.z - pos.z) < 1.2) { paddle.start(pos.x, pos.z, fox.rotation.y, to); if (to.then) paddle.to(to.x, to.z, to.then); return null; } }
    if (errand && !destination && !moving) { const t = errand; errand = null; if (t.f) { t.x = t.f.x; t.z = t.f.z; } const from = t.stand || t; if (t.kind === 'log') for (const q of spots) if (q.kind === 'log') q.done = true; if (Math.hypot(from.x - pos.x, from.z - pos.z) < (t.f ? 7 : TAPPED[t.kind][2] + 1.5) && (!t.f || gear.count) && !(t.find && t.find.gone)) { for (const q of spots) if ((q.kind === t.kind || t.secret) && Math.hypot(q.x - t.x, q.z - t.z) < .1) q.done = true; begin(tapped(t)); } }
    if (!reaction && !visits.busy && standing > .35) {
      const p = finds.near(pos.x, pos.z, 1.15), sp = p ? tapped({kind: 'mushroom', x: p.x, z: p.z, find: p}) : spots.find(q => !q.done && Math.hypot(q.x - pos.x, q.z - pos.z) < q.reach); if (sp?.kind === 'apple' && !reduced) { sp.done = true; goTo(things.find(q => q.id === sp.id)); ring.visible = false; return null; } if (sp) begin(sp.kind === 'picnic' ? Object.assign(sp, {dur: Infinity}) : sp); }
    if (!reaction) return null;
    const r = reaction, sp = r.sp; r.t += dt; if (r.t >= sp.dur) { endReaction(); return null; }
    const tree = sp.trick === 'apple' ? orchard.update(r.t, reduced) : sp.trick === 'through' ? through.update(dt, reduced) : sp.trick === 'secret' ? secrets.update(r.t, dt, reduced) : null; if (['apple', 'through', 'secret'].includes(sp.trick) && !tree) { endReaction(); return null; } if (tree?.pos) { pos.x = tree.pos.x; pos.z = tree.pos.z; } r.at = sp.seat || tree?.at || null; r.flat = !!tree?.flat; r.shade = tree?.shade || 0;
    r.tight = tree?.tight || 0; r.close = tree?.close || 0; if (tree?.look) { const k = 1 - Math.exp(-dt * 3); sp.x += (tree.look.x - sp.x) * k; sp.z += (tree.look.z - sp.z) * k; r.up = lerp(r.up || 0, tree.look.up || 0, k); }   // the camera goes along with what he looks at
    const u = sp.dur === Infinity ? Math.min(1, r.t / 3.8) : r.t / sp.dur, yaw = tree ? tree.yaw : sp.seat ? sp.yaw : Math.atan2(sp.x - pos.x, sp.z - pos.z), d = Math.atan2(Math.sin(yaw - fox.rotation.y), Math.cos(yaw - fox.rotation.y)); fox.rotation.y += Math.max(-1.2, Math.min(1.2, d)) * Math.min(1, dt * 6);
    if (sp.find) { if (!r.held && !r.stored && u > .3) { r.held = sp.find.kind; finds.take(sp.find); gear.hold(r.held); cue('twig', .8); } if (r.held && u > .86) { gear.store(r.held); gear.hold(null); r.held = null; r.stored = true; } }
    if (sp.f) { sp.x = sp.f.x; sp.z = sp.f.z; if (!r.held && !r.given && u > .2) { r.held = gear.take(); gear.hold(r.held); } if (r.held && u > .56) { r.given = true; present(sp.f, r.held); gear.hold(null); r.held = null; } }
    if (sp.trick === 'munch') { const q = u * 3 % 1, i = Math.floor(u * 3) % 2, on = q > .2 && q < .55 ? (sp.berry || 'red') : null; if (on !== r.held) { r.held = on; gear.hold(null); if (on) gear.hold(on, i === 0); else if (q > .5) cue('bite', .5); } }
    if (sp.trick === 'paint' && !r.cued && u > .4) { r.cued = true; cue('blow', .7); }   // he blows the colour round his paw
    if (sp.trick === 'paint' && !r.stored && u > .52) { r.stored = true; caveLife.print(sp); if (!reduced) puff(sp.x + (pos.x - sp.x) * .15, sp.y - .1, sp.z + (pos.z - sp.z) * .15, 3); }
    if (tree) return tree.state;
    if (sp.seat) { if (reduced) return {action: 'trick', trick: sp.trick, u: .05}; if (r.t < UP) return {action: 'trick', trick: 'perch', u: r.t / UP}; const q = (r.t - UP) % sp.cycle / sp.cycle, [what, ...when] = sp.held, on = when.some((from, i) => i % 2 === 0 && q > from && q < when[i + 1]) ? what : null, sips = sp.sips?.filter(s => q > s).length; if (sips && sips !== r.sips) cue('sip', .7); r.sips = sips; if (on !== (r.held || null)) { r.held = on; gear.hold(on); } return {action: 'trick', trick: sp.trick, u: q}; }
    if (sp.cue && !r.cued && r.t > Math.min(sp.dur, 3.8) * (sp.cue === 'wellsplash' ? .38 : sp.cue === 'knock' ? .3 : .15)) { r.cued = true; cue(sp.cue); }
    if (sp.cue === 'crackle' && r.t > (r.crackles || 1) * 3.2 + .6) { r.crackles = (r.crackles || 1) + 1; cue('crackle'); }   // the fire goes on for as long as he warms himself
    return {action: 'trick', trick: sp.trick, u: reduced ? .5 : u};
  }
  /* A mushroom for a friend: it flies the last bit from Fuchs' paw, the friend eats it in three bites and hops for joy. */
  const FLY = .55, EATEN = 2.5, JOY = 5.4; const giftTo = new THREE.Vector3();
  function present(f, kind) { const m = gear.piece(kind), from = gear.paw(new THREE.Vector3()) || new THREE.Vector3(pos.x, groundY(pos.x, pos.z) + .8, pos.z); scene.add(m); f.gift = {t: 0, m, from}; m.position.copy(from); }
  /** What a friend with a present does now; the present goes with it. */
  function enjoy(f, dt, reduced) {
    const g = f.gift; g.t += dt; const yaw = f.rig.group.rotation.y, u = Math.min(1, g.t / FLY), bites = Math.floor(Math.max(0, g.t - 1) / .5);
    giftTo.set(f.x + Math.sin(yaw) * f.h * .3, f.rig.group.position.y + f.h * .5, f.z + Math.cos(yaw) * f.h * .3);
    if (g.m) { g.m.position.lerpVectors(g.from, giftTo, u); g.m.position.y += Math.sin(u * Math.PI) * .45; g.m.rotation.y = u * 5; g.m.scale.setScalar(FOX_H * (1 - .28 * Math.min(3, bites))); if (g.t > EATEN) { drop(g); if (!reduced) puff(f.x, f.rig.group.position.y, f.z, 2); } }
    if (g.t > JOY) { f.gift = null; return 'look'; } if (reduced) return g.t < EATEN ? 'eat' : 'look'; const u2 = (g.t - EATEN) / (JOY - EATEN); return g.t < FLY ? {action: '', mood: 'surprised'} : g.t < EATEN ? 'eat' : {action: 'gesture', gesture: HUGS.has(f.id) ? 'hug' : 'cheer', u: u2};
  }
  function drop(g) { if (g.m) { g.m.removeFromParent(); g.m.geometry.dispose(); g.m = null; } }
  /** High on the snow he takes his hat and mittens out of the backpack; down in the wood they go back. */
  function dress(dt, reduced) {
    const cold = sound.snow || 0, want = cold > .35 && !gear.coated ? 1 : cold < .04 ? -1 : 0, rains = weather.state.rain, coat = rains > .12 && cold < .04 && !gear.wearing ? 1 : rains < .05 || cold > .3 ? -1 : 0;
    // the first drops: into the yellow raincoat; when it is over he shakes the water off and packs it away
    if (!dressing && coat && (coat > 0) !== !!gear.coated) { if (reduced) gear.rain(coat > 0); else dressing = {dir: coat, t: 0, rain: true}; }
    if (dressing?.rain) { dressing.t += dt; const {dir} = dressing, u = Math.min(1, dressing.t / (dir > 0 ? 3 : 2.6)), at = fox.position; gear.raincoat(dir, u); if (dir < 0 && u > .05 && u < .36 && R() < dt * 30) visits.spray.burst(at.x, at.y + .5 + R() * .5, at.z, 3, {out: 2, up: 1.2, wide: .3, floor: at.y, drop: .05}); if (u >= 1) dressing = null; return {action: 'trick', trick: dir > 0 ? 'raincoat' : 'coatoff', u}; }
    if (!dressing && want && (want > 0) !== gear.wearing) { if (reduced) gear.wear(want > 0); else dressing = {dir: want, t: 0}; }
    if (!dressing) return null; const dur = dressing.dir > 0 ? 2.7 : 1.9; dressing.t += dt; const u = Math.min(1, dressing.t / dur), dir = dressing.dir; gear.dress(dir, u); if (u >= 1) dressing = null;
    return {action: 'trick', trick: dir > 0 ? 'dress' : 'undress', u};
  }
  /** At once, after a jump to another place. */
  function settle() { errand = afterLog = null; paddle.stop(); endReaction(); perch.k = 0; dressing = null; hello = null; duet = null; sound.at = -1; listen(); gear.wear((sound.snow || 0) > .35); gear.rain(weather.state.rain > .12 && !gear.wearing); }
  const facing = (dx, dz, yaw) => { const to = Math.atan2(dx, dz) - yaw; return Math.atan2(Math.sin(to), Math.cos(to)); };
  /** What Fuchs looks at: a mushroom close by, else whoever is near him. */
  function foxGaze(others) {
    noticed = finds.near(pos.x, pos.z, 4.6); let at = null; if (noticed) { const y = facing(noticed.x - pos.x, noticed.z - pos.z, fox.rotation.y); if (Math.abs(y) < 1.9) at = {yaw: y, pitch: .32}; else noticed = null; }
    if (!at) for (const o of others) { if (o.d > 5.6) break; const mail = o.id === 'mailman', x = mail ? mailPos.x : o.f.x, z = mail ? mailPos.z : o.f.z, y = facing(x - pos.x, z - pos.z, fox.rotation.y); if (Math.abs(y) < 1.9) { at = {yaw: y, pitch: mail ? 0 : THREE.MathUtils.clamp(-Math.atan2(o.f.y - groundY(pos.x, pos.z) + o.f.h * .8 - 1.2, Math.max(1, o.d)), -.45, .3)}; break; } }
    return at;
  }
  const towardFox = (x, y, z, eye, yaw, d) => { if (d > 10 || visits.busy) return null; const a = facing(pos.x - x, pos.z - z, yaw); return Math.abs(a) < 2.2 ? {yaw: a, pitch: THREE.MathUtils.clamp(Math.atan2(y + eye - groundY(pos.x, pos.z) - 1.2, Math.max(1, d)), -.3, .45)} : null; };

  /* Fuchs' own manners: a little hop onto the log bridge and from stone to stone, white splashes while he wades, a
     sliding pose on the snow, and when he has been rained on or has waded he shakes himself dry once he stands still. */
  let gaitK = 1, sliding = false, hop = -1, lastCross = null, lastHop = 0, glided = -9, soaked = 0, shaking = -1, stillFor = 0, lastSplash = 0;
  function hopY(dt, time, moving, reduced) {
    const kind = sound.crossing, onStones = kind === 'stones' || kind === 'log';
    if (!reduced && moving && onStones && hop < 0 && (kind !== lastCross || (kind === 'stones' && time - lastHop > .5))) { hop = 0; lastHop = time; }
    lastCross = kind; if (hop < 0) return 0; hop += dt / .32; if (hop >= 1) { hop = -1; return 0; } return Math.sin(hop * Math.PI) * .22;
  }
  /* Two who have met do something together: the friend begins (whispers a secret, hides behind his paws, croaks), Fuchs
     answers, then both at once (they laugh, clap, dance, hug). Once per meeting, only while Fuchs stands still; a step
     ends it. The pairs are in gestures.js (NATURE … duets). Both stand a little toward the child, so that she sees their faces. */
  let duet = null, nearestFriend = null;
  const stage = to => { const y = Math.atan2(Math.sin(to), Math.cos(to)); return Math.abs(y) <= .85 ? y : Math.sign(y || 1) * .85; };
  const turnTo = (g, yaw, k) => { const d = Math.atan2(Math.sin(yaw - g.rotation.y), Math.cos(yaw - g.rotation.y)); g.rotation.y += d * Math.min(1, k); };
  function together(dt, moving, others, time, reduced) {
    const o = others[0], f = o?.f;
    if (!duet) { const list = NATURE[o?.id]?.duets; if (reduced || moving || destination || errand || shot || visits.busy || stillFor < .8 || !list || o.d > 4.4 || f.metAt == null || f.show || f.gift || time - f.metAt < HELLO + .7 || time < (f.duetNext || 0)) return null;
      f.duetN = ((f.duetN ?? Math.floor(R() * list.length)) + 1) % list.length; duet = {f, list: list[f.duetN], step: 0, t: 0}; }
    const d = duet, g = d.f; if (moving || destination || shot || reduced || visits.busy || g.show || g.gift || Math.hypot(g.x - pos.x, g.z - pos.z) > 5.5) { g.duetNext = time + 12; duet = null; return null; }
    d.t += dt; const [a, b, c, e] = d.list, parts = [[a, null], [null, b], [c, e]], long = p => Math.max(...p.map(n => n ? lasts(n) : 0)); if (d.t > long(parts[d.step]) + .15) { d.step++; d.t = 0; if (d.step > 2) { g.duetNext = time + 45; duet = null; return null; } }
    const [his, ours] = parts[d.step], part = (n, rest) => n && d.t < lasts(n) ? {action: 'gesture', gesture: n, u: d.t / lasts(n)} : {action: '', rest, attend: true};
    d.friend = part(his, 'happy'); turnTo(fox, stage(Math.atan2(g.x - pos.x, g.z - pos.z)), dt * 5); if (g.roam || g.swim) turnTo(g.rig.group, stage(Math.atan2(pos.x - g.x, pos.z - g.z)), dt * 5);
    return part(ours, d.step ? 'happy' : 'curious');
  }
  /** While a friend shows his trick Fuchs watches, and claps at the end; after a present they hug. */
  function applaud(dt, moving, others) {
    const f = others[0]?.f; if (moving || !f || others[0].d > 5) return null;
    const t = f.show ? (f.show.t - TRICK_TIME * .8) / lasts('clap') : f.gift ? (f.gift.t - EATEN) / (JOY - EATEN) : -1; if (t < 0 || t > 1) return f.show || f.gift ? {action: '', rest: f.show ? 'curious' : 'happy', attend: true} : null;
    return {action: 'gesture', gesture: f.show ? 'clap' : HUGS.has(others[0].id) ? 'hug' : 'clap', u: t};
  }
  const HUGS = new Set(['squirrel', 'mouse', 'beaver', 'deer', 'hedgehog', 'badger', 'ibex']);
  /** How Fuchs feels when nothing in particular happens. */
  const foxRest = others => noticed ? 'curious' : others[0]?.d < 4.5 ? 'friendly' : weather.state.rain > .4 ? 'friendly' : caveK > .5 ? 'surprised' : dusk() > .8 ? 'sleepy' : (sound.snow || 0) > .4 ? 'friendly' : 'calm';

  /** A friend says hello: Fuchs, once he stands still, waves back. */
  function answer(dt, moving, others, time) {
    if (hello) { hello.t += dt; if (moving || hello.t > HELLO) hello = null; else { const f = nearestFriend?.f; if (f) turnTo(fox, stage(Math.atan2(f.x - pos.x, f.z - pos.z)), dt * 5); return {action: 'hello'}; } }
    if (moving || stillFor < .2) return null;
    const o = others[0]; if (o?.f && o.d < 4.2 && o.f.metAt != null && o.f.metAt !== o.f.answered && time - o.f.metAt < HELLO + 2) { o.f.answered = o.f.metAt; hello = {t: 0}; return {action: 'hello'}; } return null;
  }
  function moods(dt, time, moving, base, reduced) {
    if ((weather.state.rain > .3 && !gear.coated) || sound.wade) soaked = Math.min(1, soaked + dt * .25);
    stillFor = moving ? 0 : stillFor + dt;
    if (sound.wade && moving && !reduced && time - lastSplash > .22) { lastSplash = time; const p = puffs.find(q => q.life <= 0); if (p) { p.life = .5; p.s.visible = true; p.s.material.color.set('#e8f2ff'); p.s.position.set(pos.x + (R() - .5) * .4, base + .08, pos.z + (R() - .5) * .3); } }
    if (shaking < 0 && soaked > .5 && !sound.wade && weather.state.rain < .05 && stillFor > .5 && !reduced) { shaking = 0; soaked = 0; cue('shake'); }
    if (shaking >= 0) { if (moving) { shaking = -1; return null; } shaking += dt / 1.3;
      if (shaking > .25 && shaking < .7 && R() < dt * 14) { const p = puffs.find(q => q.life <= 0); if (p) { p.life = .45; p.s.visible = true; p.s.material.color.set('#eef6ff'); p.s.position.set(pos.x + (R() - .5) * .9, base + .4 + R() * .5, pos.z + (R() - .5) * .9); } }
      if (shaking >= 1) { shaking = -1; return null; } return {action: 'trick', trick: 'shake', u: shaking}; }
    if (sliding && moving && !reduced && time - lastSplash > .07) { lastSplash = time; const p = puffs.find(q => q.life <= 0), s = R() < .5 ? -1 : 1, h = fox.rotation.y; if (p) { p.life = .7; p.s.visible = true; p.s.material.color.set('#ffffff'); p.up = 1.1; p.s.position.set(pos.x + Math.cos(h) * s * .32 - Math.sin(h) * .25, base + .1, pos.z - Math.sin(h) * s * .32 - Math.cos(h) * .25); } }
    if (sliding && moving) return {action: 'trick', trick: 'slide', u: .5};
    return null;
  }

  /* ---------- movement, routes and camera ---------- */
  let destination = null, path = [], arrival = null, near = null, lastSample = 0, lastPuff = 0, narrow = false, width = 1, height = 1, speedScale = 1, stuck = 0, replans = 0;
  const stuckAt = new THREE.Vector2();
  const calm = () => !!window.FK.reduced;
  const focus = new THREE.Vector3(), raycaster = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function clear(a, b, skipStart = false) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(2, Math.ceil(d / .3)); for (let i = skipStart ? 1 : 0; i <= n; i++) { const t = i / n; if (skipStart && t * d < .35) continue; if (!walkable(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false; } return true; }
  /** Where Fuchs gets back to ground he can walk on, when a scene that was broken off has left him inside a trunk or a stone: the nearest free spot with room around it. On free ground: where he stands. */
  function wayOut() { if (walkable(pos.x, pos.z)) return pos; const roomy = nearestWalkable(pos, (x, z) => WORLD.walkable(x, z, .5)); return roomy.distanceTo(pos) > .01 ? roomy : nearestWalkable(pos); }
  // Routes come from the world's grid search; a short straight walk needs none.
  function plan(target) {
    const pos = wayOut();
    if (pos.distanceTo(target) < 10 && clear(pos, target, true)) return [target];
    const way = (a, b) => WORLD.plan(a.x, a.z, b.x, b.z), route = way(pos, target), points = r => r.map(([x, z]) => new THREE.Vector3(x, 0, z)); if (route) return points(route);
    /* Between the old stones there is room for Fuchs, but not for the metre squares of the path search: from in there no
       route leads anywhere. He first steps out through a gap, straight to a spot from which one gets home. */
    const home = forestPlaces.home; if (way(pos, home)) return null;
    for (let r = 2.5; r <= 5; r += 1.25) for (let i = 0; i < 24; i++) {
      const out = new THREE.Vector3(pos.x + Math.cos(i / 24 * TAU) * r, 0, pos.z + Math.sin(i / 24 * TAU) * r); if (!walkable(out.x, out.z) || !clear(pos, out, true) || !way(out, home)) continue;
      const on = way(out, target); return on && [out, ...points(on)];
    }
    return null;
  }
  function nearestWalkable(p, ok = null) { const free = (x, z) => walkable(x, z) && (!ok || ok(x, z)); if (free(p.x, p.z)) return new THREE.Vector3(p.x, 0, p.z); for (let r = .3; r < (ok ? 14 : 6); r += .3) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (free(x, z)) return new THREE.Vector3(x, 0, z); } return pos.clone().setY(0); }
  // The log tells a tap on unreachable ground (water, rock, a wonder seen from afar) from a walk that got stuck:
  // where was tapped, where Fuchs stood, the nearest wonder and whether he was in the cave (play log, 5 Dec 2026).
  const r1 = v => Math.round(v * 10) / 10;
  function routeFailure(reason, tap, id) {
    const near = tap && spots.reduce((best, q) => { const d = Math.hypot(q.x - tap.x, q.z - tap.z); return d < 8 && (!best || d < best.d) ? {kind: q.kind, d} : best; }, null);
    onMove({event: 'route_failure', reason, area: 'forest', destination: id, ...(tap ? {x: r1(tap.x), z: r1(tap.z)} : {}), foxX: r1(pos.x), foxZ: r1(pos.z), nearWonder: near ? near.kind : null, cave: caveK > .5});
  }
  /** Where a ray meets the mountain (its snow, its rocks and the cliffs in front) nearer than `far`, or null. */
  function onMountain(ray, far) {
    const T = WORLD.terrain, p = new THREE.Vector3(), above = d => { ray.at(d, p); return p.y - T.ground(p.x, p.z) - T.crag(p.x, p.z); };
    for (let d = 1.5, last = 1; d < far + .5; last = d, d += .4) {
      if (above(d) > 0) continue; let a = last, b = d; for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (above(m) > 0) a = m; else b = m; }
      ray.at(b, p); return T.snow(p.x, p.z) > .05 || T.crag(p.x, p.z) > 0 || T.bluff(p.x, p.z) > 0 ? p : null;
    }
    return null;
  }
  function walkTo(target, id = null) { if (confined()) { afterLog = () => walkTo(target, id); return; } if (paddle.on) { ring.position.set(target.x, groundY(target.x, target.z) + .05, target.z); ring.visible = true; paddle.ashore(target.x, target.z, () => walkTo(target, id)); return; } errand = null; const tapped = target.clone(); target = besideFigures(nearestWalkable(target)); const route = plan(target); if (!route) { routeFailure('blocked', tapped, id); return; } path = route; destination = path.shift(); arrival = id; stuck = 0; replans = 0; stuckAt.set(pos.x, pos.z); ring.position.set(target.x, groundY(target.x, target.z) + .05, target.z); ring.visible = true; onMove({event: 'movement_destination', destination: id, x: target.x, z: target.z, area: 'forest'}); }
  /** Into the pond or the pool under the waterfall, and to (x, z) there. */
  function swimTo(to, then = null) {
    if (confined()) { afterLog = () => swimTo(to, then); return; }
    onMove({event: 'movement_destination', x: r1(to.x), z: r1(to.z), area: 'forest'});
    if (paddle.on) paddle.to(to.x, to.z); else { const from = paddle.entry(pos.x, pos.z, to); if (!from) return; endReaction(); walkTo(new THREE.Vector3(from.x, 0, from.z)); if (!destination) return; errand = {kind: 'swim', swim: {...to, from, then}}; }
    ring.position.set(to.x, (WORLD.terrain.stillLevel(to.x, to.z) || 0) + .05, to.z); ring.visible = true;
  }
  // On the hills the camera follows the full height of the ground and never sinks into a slope.
  const lift = 1;
  function snapCamera() { caveCamera(-1); if (visits.inside) roomFocus(); else { focus.set(pos.x, groundY(pos.x, pos.z) * lift, pos.z); focusV.set(0, 0, 0); } placeCamera(1); }
  // In a room the camera stands still in front of its open side and leans a little after Fuchs.
  const denBack = () => THREE.MathUtils.clamp(3.15 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect), 5.8, 8.6);
  function roomFocus() { const r = visits.room.group.position, p = visits.place, k = visits.room.centred ? 0 : narrow ? .85 : .22; focus.set(r.x + (p.x - r.x) * k, p.y, r.z + (visits.room.centred ? 0 : (p.z - r.z) * .2)); }
  /* How far the camera stands: the child's pinch (a narrow range), the place (further back where the view is wide:
     the meadow, the Rock and its peak, open water; closer in the dense wood) and a short close shot of Fuchs with the
     invited friend before a puzzle opens. */
  let zoomUser = 1, zoomAuto = 1, shot = null, closeK = 0, tightK = 0, talkK = 0, talkTo = null, talkLeft = 0, inCave = false, caveK = 0;
  /* In the cave the camera comes down and stands close behind Fuchs, inside the rock if need be: the cave's walls
     are drawn from within only, so the view is into the cave as into a diorama. It starts down in the approach, before the roof. */
  const inGeode = () => visits.inside && visits.kind === 'geode';
  const buried = () => visits.inside && !visits.open;   // in a room under the ground (the hollow tree is open to the wood)
  const caveEase = () => caveK * caveK * (3 - 2 * caveK);
  function caveCamera(dt) { if (buried()) { caveK = 1; return; } const to = WORLD.terrain.cave(pos.x, pos.z).into; if (caveK === 1 && !to) caveK = 0; caveK = dt < 0 ? to : caveK + THREE.MathUtils.clamp(to - caveK, -dt * 1.1, dt * 1.6); }
  function framing(dt) {
    const open = Math.max(sound.meadow || 0, Math.min(1, (sound.rock || 0) * 1.2), sound.snow || 0, sound.swamp * .6 || 0, 1 - Math.min(1, (sound.trees ?? 1) * 1.15), (sound.falls || 0) * .7);
    zoomAuto += (lerp(lerp(.9, 1.2, open), .8, sound.cave || 0) - zoomAuto) * Math.min(1, dt * .6);   // closer in the cave
    // stepping into the cave: water splashes somewhere further in
    if ((sound.cave || 0) > .5 && !inCave) { inCave = true; sound.cues.push({type: 'cavesplash'}); } else if ((sound.cave || 0) < .1) inCave = false;
    // the camera comes closer while he does something with his paws, and backs away softly when he walks on
    const close = reaction && TAPPED[reaction.sp.kind] ? 1 : dressing || visits.diving ? .75 : hello ? .85 : duet ? .8 : visits.busy && (visits.inside || visits.kind === 'sett') ? .6 : 0; closeK += (close - closeK) * (1 - Math.exp(-dt * (close > closeK ? 1.9 : 1.3))); tightK += ((reaction?.tight || 0) - tightK) * (1 - Math.exp(-dt * 1.5)); closeBy.value += ((played?.close || reaction?.close || CLOSE) - closeBy.value) * (1 - Math.exp(-dt * 2.5));
    // while two are talking it comes down to them, near enough to read their faces, and stays for the pause in between
    { const o = nearestFriend, on = !visits.busy && !window.FK.reduced && vel.length() < .15 && !destination && o && o.d < 5 && (hello || duet || o.f.show || o.f.gift); if (on) { talkTo = o.f; talkLeft = 1.6; } else talkLeft = vel.length() > .15 || destination || visits.busy ? 0 : talkLeft - dt;
      const want = talkLeft > 0 && !shot ? 1 : 0; talkK += (want - talkK) * (1 - Math.exp(-dt * (want ? 1.7 : 1.9))); if (talkK < .002) talkK = 0; }
    if (shot) { shot.t += dt; if (shot.t > shot.dur + .6) shot = null; }
  }
  const shotK = () => { if (!shot) return 0; const u = shot.t / shot.dur, e = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); return e(u / .35) * (1 - e((shot.t - shot.dur) / .6)); };
  const nearK = () => Math.max(shotK(), closeK * .82);
  /* Through the field glasses of the Hochsitz (visits.js) the picture is that of the Reh, close by; the hands shake a little. */
  let wideFov = 42; const spied = new THREE.Vector3();
  function peer() {
    const t = visits.through, on = t > 0 && visits.room, p = visits.seen, fov = on ? THREE.MathUtils.radToDeg(Math.atan(1.35 / p.distanceTo(visits.room.eye))) * 2 * (narrow ? 1.5 : 1) : wideFov;
    if (Math.abs(camera.fov - fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    if (!on) return; if (t < .1) spied.copy(p); else spied.lerp(p, .06); camera.position.copy(visits.room.eye); const s = window.FK.reduced ? 0 : 1; camera.lookAt(spied.x + Math.sin(t * .9) * .05 * s, spied.y - .32 + Math.sin(t * 1.4 + 1) * .035 * s, spied.z);
  }
  // On the mountain the camera comes down behind Fuchs and looks up: to the horns on the way, over the fog at the top.
  const heights = () => Math.max(THREE.MathUtils.smoothstep(focus.y, 11, 17), .45 * THREE.MathUtils.smoothstep(-Math.hypot(focus.x - MOUNTAIN.x, focus.z - MOUNTAIN.z), -44, -26));
  /* Deep in the cave nothing of the wood can be seen, so none of it is drawn: the camera then sees only layer UNDER, the
     cave with Fuchs and what lives there; its lake mirrors layer UNDER + 1 (big/mirror.js). */
  const UNDER = 4, ABOVE = new Set(['sky', 'light shafts', 'falling leaves', 'sunbeams', 'pollen', 'drifting mist', 'cave portal', 'cave blocks', 'cave roof', 'cave mouth', 'cave night', 'cave rocks', 'cave roof plants', 'cave well', 'backdrop hills', 'horizon', 'woods below', 'grass near']), MIRRORED = new Set(['cave', 'cave wall', 'cave stones', 'cave crystals', 'cave terraces', 'cave green', 'cave sky', 'cave beam', 'glow-worms', 'lantern']), rockDark = new THREE.Color(.0012, .0016, .0026);
  let deep = false, deepSeen = -9, lampK = 0;
  function deepIn(time, dt) {
    lampK += ((deep ? 1 : 0) - lampK) * Math.min(1, dt * (deep ? 2.4 : 6));
    const C = WORLD.layout.CAVE, want = caveK === 1 && !visits.inside && !!streamer.landmarks.cave?.lake && camera.position.z < C.z - C.open + 3.2;
    if (want && (!deep || time - deepSeen > .4 || time < deepSeen)) { deepSeen = time; const mark = (o, cave, rock) => { const mine = cave || /^(cave|glow-worm)/.test(o.name); if (o.userData.under === undefined || !o.userData.under && mine) { const yes = !ABOVE.has(o.name) && (!rock || mine || o.isLight); o.userData.under = yes; if (yes) { o.layers.enable(UNDER); if (o.isLight || o.isSkinnedMesh || o.isInstancedMesh && o.name === 'bats' || MIRRORED.has(o.name) || cave) o.layers.enable(UNDER + 1); } } for (const c of o.children) mark(c, cave || o.name === 'lantern', rock); }; for (const o of scene.children) mark(o, false, o === streamer.root); }
    if (want === deep) return; deep = want; camera.layers.set(want ? UNDER : 0); scene.background = want ? rockDark : WORLD.fog.color; renderer.shadowMap.needsUpdate = true;
  }
  // in the cave's great hall it stands further back and looks up, so that the whole hall is in the picture
  const hallK = () => caveK * THREE.MathUtils.smoothstep(-Math.hypot((focus.x - WORLD.layout.CAVE.x - 17.6) * .8, focus.z - WORLD.layout.CAVE.z + 23), -8.5, -4) * (1 - nearK()) * (1 - talkK);
  function placeCamera(k) { const base = narrow ? [0, 10, 14.4] : [0, 9, 14], e = nearK(), z = zoomUser * zoomAuto * lerp(1, .58, e) * (1 - .34 * tightK) * lerp(1, narrow ? .72 : .64, talkK), ck = caveEase(), hk = visits.inside ? 0 : heights() * (1 - ck) * (1 - talkK), vast = visits.inside ? 0 : hallK(), off = [0, lerp(base[1] * z * lerp(1, .82, e) * lerp(1, .68, talkK) * lerp(1, .56, hk), lerp(2.7, 3.1, vast) * zoomUser, ck), lerp(base[2] * z * lerp(1, .92, hk), lerp(narrow ? 7.4 : 6.6, narrow ? 10.4 : 8.6, vast) * zoomUser, ck)]; const view = visits.inside && visits.room.view || null; if (view) { off[1] = view.up; off[2] = Math.max(view.back * lerp(1, zoomUser, .4), view.fit ? view.fit / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect) : 0); } else if (visits.inside) { off[1] = 2.75; off[2] = denBack() * zoomUser; } const way = view?.dir; if (way) { off[0] = -way[0] * off[2]; off[2] = -way[1] * off[2]; } camera.position.lerp(new THREE.Vector3(focus.x + off[0], focus.y + off[1], focus.z + off[2]), k); if (ck < .98 && !way) camera.position.y = Math.max(camera.position.y, WORLD.ground(camera.position.x, camera.position.z) + lerp(3.5, 1.4, ck)); camera.lookAt(focus.x + (way ? way[0] * view.ahead : 0), focus.y + (view ? view.look : lerp(lerp(1.4, .95, talkK), lerp(1.25, 2.1, vast), ck) + 2.1 * hk), focus.z - (way ? -way[1] * view.ahead : view ? view.ahead : lerp(lerp(3.2, .4, talkK), 2.4, ck))); if (visits.inside && visits.room.look) { const e = visits.room.look(camera.aspect, camera.fov, zoomUser, !!window.FK.reduced), g = visits.room.group.position; camera.position.copy(e.at).add(g); corner.copy(e.to).add(g); camera.lookAt(corner); } peer(); camera.updateMatrixWorld(); { const p = visits.inside ? visits.place : null; if (p) foxView.value.set(p.x, p.y + .9, p.z); else foxView.value.set(pos.x, groundY(pos.x, pos.z) + .9, pos.z); } foxView.value.applyMatrix4(camera.matrixWorldInverse); fill.position.copy(camera.position).add(new THREE.Vector3(0, 4, 0)); fill.target.position.copy(focus); fill.target.updateMatrixWorld(); horizon.position.set(camera.position.x + (way ? way[0] * 20 : 0), camera.position.y - 4, camera.position.z + (way ? way[1] * 20 : -20)); valley.position.set(horizon.position.x, horizon.position.y - 14.9, horizon.position.z); }
  function publishMailPosition() { const p = forestPlaces.mailman; p.x = mailPos.x; p.z = mailPos.z; p.pu = THREE.MathUtils.clamp(.5 + mailPos.x * .023, .07, .93); p.pv = THREE.MathUtils.clamp(.49 + mailPos.z * .025, .1, .9); }
  function summonMailman() {
    // He stands a long walk away (28–34 m), preferably ahead of Fuchs where the camera sees him (north), on a straight
    // clear way; a bend or a narrow crossing may need a routed approach (26–38 m) instead.
    const ANGLES = Array.from({length: 32}, (_, i) => -Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 32);
    let chosen = null; for (const radius of [32, 31, 33, 30, 34, 29, 28]) { for (const a of ANGLES) { const candidate = new THREE.Vector3(pos.x + Math.cos(a) * radius, 0, pos.z + Math.sin(a) * radius); if (walkable(candidate.x, candidate.z) && clear(pos, candidate, true)) { chosen = candidate; break; } } if (chosen) break; }
    if (!chosen) for (const radius of [32, 35, 29, 37, 27]) { for (const a of ANGLES.filter((_, i) => i % 2 === 0)) { const candidate = nearestWalkable(new THREE.Vector3(pos.x + Math.cos(a) * radius, 0, pos.z + Math.sin(a) * radius)), distance = candidate.distanceTo(pos); if (distance >= 26 && distance <= 38 && plan(candidate)) { chosen = candidate; break; } } if (chosen) break; }
    if (chosen) mailPos.copy(chosen);
    courierGoal = null; courierPath = []; courierWait = 20; publishMailPosition(); courier.position.set(mailPos.x, groundY(mailPos.x, mailPos.z), mailPos.z); guidePoints = []; guideNext = 0;
  }
  /** For a scene at (x, z) he goes to the stop of his round that is farthest from it, and stays there for a while. */
  function mailmanAway(x, z) {
    const [a, b] = ROUND.reduce((far, p) => Math.hypot(p[0] - x, p[1] - z) > Math.hypot(far[0] - x, far[1] - z) ? p : far); mailPos.set(a, 0, b); courierGoal = null; courierPath = []; courierWait = 60; publishMailPosition();
  }
  function updateMailman(dt, reduced, animate) {
    courierWait = Math.max(0, courierWait - dt); const distance = mailPos.distanceTo(pos), greeting = guideTarget === 'mailman' && distance < 3.1;
    if (guideTarget === 'mailman') { courierGoal = null; courierWait = Math.max(courierWait, 1.2); }
    // his own round on the paths near the den, with a pause at every stop (unless a letter waits for Fuchs)
    if (!courierGoal && !courierWait) { if (!courierPath.length) { const [x, z] = ROUND[round]; round = (round + 1) % ROUND.length; courierPath = (WORLD.plan(mailPos.x, mailPos.z, x, z) || []).map(([a, b]) => new THREE.Vector3(a, 0, b)); if (!courierPath.length) courierWait = 3; }
      if (courierPath.length) courierGoal = courierPath.shift(); }
    let moving = false; if (courierGoal) { const d = courierGoal.distanceTo(mailPos); if (d < .12) { courierGoal = null; courierWait = courierPath.length ? 0 : 3 + R() * 4; } else { const direction = courierGoal.clone().sub(mailPos).normalize(), step = Math.min(d, dt * .85); let nx = mailPos.x + direction.x * step, nz = mailPos.z + direction.z * step;
      // someone in his way: a sidestep round them, or a short wait
      if (crowding(nx, nz, MAIL_BODY, 'mailman')) { const b = crowding(nx, nz, MAIL_BODY, 'mailman'), side = Math.sign((b.x - mailPos.x) * direction.z - (b.z - mailPos.z) * direction.x) || 1; nx = mailPos.x + direction.z * side * step; nz = mailPos.z - direction.x * side * step; if (!walkable(nx, nz) || crowding(nx, nz, MAIL_BODY, 'mailman')) { nx = mailPos.x; nz = mailPos.z; } }
      moving = nx !== mailPos.x || nz !== mailPos.z; mailPos.x = nx; mailPos.z = nz; const yaw = Math.atan2(direction.x, direction.z), diff = Math.atan2(Math.sin(yaw - courier.rotation.y), Math.cos(yaw - courier.rotation.y)); courier.rotation.y += diff * Math.min(1, dt * 7); } }
    if (greeting) { const yaw = Math.atan2(pos.x - mailPos.x, pos.z - mailPos.z), diff = Math.atan2(Math.sin(yaw - courier.rotation.y), Math.cos(yaw - courier.rotation.y)); courier.rotation.y += diff * Math.min(1, dt * 5); }
    const y = feetY(mailPos.x, mailPos.z, .22); courier.position.set(mailPos.x, y, mailPos.z); courierShadow.position.set(mailPos.x, y + .04, mailPos.z);
    if (animate) courierRig.update(dt, {moving, speed: .75, action: greeting ? 'hello' : '', lookAt: towardFox(mailPos.x, y, mailPos.z, 1.4, courier.rotation.y, distance), reduced}); publishMailPosition();
  }
  function updateGuide(time) {
    const place = forestPlaces[guideTarget]; fireflies.visible = !!place && !visits.inside; if (!place || visits.inside) return;
    const endpoint = nearestWalkable(place);
    if (time > guideNext && (guideFrom.distanceTo(pos) > 3 || guideEnd.distanceTo(endpoint) > 1.2 || !guidePoints.length)) { guidePoints = plan(endpoint) || [endpoint]; guideFrom.copy(pos); guideEnd.copy(endpoint); guideNext = time + 1; }
    while (guidePoints.length > 1 && guidePoints[0].distanceTo(pos) < 1.9) guidePoints.shift();
    // fireflies spaced along the route ahead of Fuchs
    const line = [pos.clone().setY(0), ...guidePoints], p = fireflies.geometry.attributes.position, reduced = window.FK.reduced;
    let seg = 0, along = 0, target = FLY_FIRST;
    for (let k = 0; k < FLIES; k++, target += FLY_GAP) {
      while (seg < line.length - 1 && along + line[seg].distanceTo(line[seg + 1]) < target) { along += line[seg].distanceTo(line[seg + 1]); seg++; }
      const a = line[Math.min(seg, line.length - 1)], b = line[Math.min(seg + 1, line.length - 1)], l = a.distanceTo(b) || 1, u = Math.min(1, (target - along) / l), t = reduced ? 0 : time, x = a.x + (b.x - a.x) * u + Math.sin(k * 1.9 + t * .9) * .22 + Math.sin(k * 5.1 + t * 2.3) * .06, z = a.z + (b.z - a.z) * u + Math.cos(k * 2.7 + t * .7) * .14;
      p.setXYZ(k, x, groundY(x, z) + .5 + k * .012 + Math.sin(k * 2.3 + t * 1.9) * .15, z);
    }
    p.needsUpdate = true; const u = fireflies.material.uniforms; u.uTime.value = reduced ? 0 : time; u.opacity.value = .92; u.uScale.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  }
  /* The postman and the friends are heard when they walk, too: where each one is, what is under his feet, how heavy he
     is, and when his feet come down (as `footfalls`). Only those near enough to be heard. */
  const HEARD = 20, lastGait = {}, falls = rig => { const g = rig.parts?.gait?.(); return g && [g[0] - g[1], g[0], g[0] + g[1]]; };
  function treads() { const list = [], add = (id, rig, x, z, weight) => { const d = Math.hypot(x - pos.x, z - pos.z), when = d < HEARD && falls(rig); if (!when || !rig.group.visible) return; const at = lastGait[id] ||= {ground: 'grass', x: 1e9, z: 0};
      if (Math.hypot(at.x - x, at.z - z) > .25) { at.x = x; at.z = z; at.ground = groundAt(x, z); } list.push({id, x, z, weight, ground: at.ground, falls: when}); };
    add('mailman', courierRig, mailPos.x, mailPos.z, 1); for (const id in friends) { const f = friends[id]; if (f.moving && f.roam) add(id, f.rig, f.x, f.z, clampTo(f.h / 1.7, .3, 1)); } return list; }
  const clampTo = (v, a, b) => Math.min(b, Math.max(a, v)), treadBiome = {};
  function groundAt(x, z) { const c = WORLD.terrain.onCrossing(x, z), b = WORLD.terrain.biome(x, z, treadBiome), pa = WORLD.terrain.pathAt(x, z); return groundOf(c, b, pa); }
  const groundOf = (c, b, pa) => c ? (c.c.kind === 'dam' ? 'sticks' : ['slab', 'stones'].includes(c.c.kind) ? 'rock' : 'wood') : b.snow > .5 ? 'snow' : b.rock > .6 || b.cave > .5 ? 'rock' : b.swamp > .5 ? 'wet' : pa.d < pa.w / 2 + .15 ? 'earth' : b.meadow > .5 ? 'meadow' : b.spruce > .5 ? 'needles' : 'grass';
  /* What the place sounds like where Fuchs stands (for js/friends/audio.js): the ground under his feet, how close
     the brook and the waterfall are, and how much wood, meadow and swamp is around. */
  const sound = {treads, works: [], peek: 0, cues: [], /** Who wants to hear at once that there is a cue. */ told: new Set(), at: -1, /** When Fuchs' last foot came down and the next two will, in seconds from now. */ footfalls() { return falls(foxRig); }, moving: false, speed: 0, ground: 'grass', trees: 1, meadow: 0, swamp: 0, spruce: 0, brook: 0, falls: 0, fallsPan: 0}, soundBiome = {};
  function listen() {
    const T = WORLD.terrain, b = T.biome(pos.x, pos.z, soundBiome), c = T.onCrossing(pos.x, pos.z), pa = T.pathAt(pos.x, pos.z);
    sound.ground = groundOf(c, b, pa);
    sound.crossing = c ? c.c.kind : null;
    { const st = T.site(pos.x, pos.z); sound.wade = st.still === st.still && st.still - st.h > .005 && !c; sound.bank = (st.sd - st.sw / 2 < 1.1) || (st.still === st.still && b.swamp < .5 && st.h - st.still < .4); }
    sound.trees = (1 - b.meadow) * (1 - b.swamp * .6) * (1 - b.rock * .7) * (1 - b.snow); sound.snow = b.snow; sound.rock = b.rock; sound.cave = b.caveRoof || 0; sound.meadow = b.meadow; sound.swamp = b.swamp; sound.spruce = b.spruce;
    let near = Infinity, brookX = pos.x;
    for (const s of T.streams) for (let i = 0; i <= s.N; i += 6) { const q = s.samples[i], d = (q.x - pos.x) ** 2 + (q.z - pos.z) ** 2; if (d < near) { near = d; brookX = q.x; } }
    sound.brookPan = THREE.MathUtils.clamp((brookX - pos.x) / 6, -1, 1);
    sound.brook = THREE.MathUtils.clamp(1 - (Math.sqrt(near) - 1.2) / 13, 0, 1);
    const fx = T.falls.base[0] - pos.x, fz = T.falls.base[1] - pos.z; sound.falls = THREE.MathUtils.clamp(1 - (Math.hypot(fx, fz) - 5) / 42, 0, 1); sound.fallsPan = THREE.MathUtils.clamp(fx / 22, -1, 1);
    if (visits.open) { sound.ground = visits.room.ground || 'wood'; sound.crossing = null; sound.wade = sound.bank = false; }   // high up he still hears the wood
    if (buried()) { sound.ground = 'earth'; sound.crossing = null; sound.wade = sound.bank = false; for (const k of ['trees', 'snow', 'rock', 'meadow', 'swamp', 'spruce', 'brook', 'falls']) sound[k] = 0; }   // quiet, down in the sett
  }
  /* ---------- what the far ring must cover ----------
     Its edge must be (almost) lost in the haze wherever the camera sees it; how far that is depends on the area's haze,
     the zoom and the shape of the screen. Worked out about once a second (not during a close shot or in the cave); the
     tiles that come and go there dissolve anyway. */
  let wedgeAt = -Infinity; const farProbe = new THREE.Vector3(), farSeen = new THREE.Vector3();
  function viewWedge(time, force = false) {
    if (!force && (time - wedgeAt < 1 || shot || closeK > .05 || caveK > .1)) return; wedgeAt = time; camera.updateMatrixWorld();
    const gy = groundY(pos.x, pos.z), hazeAt = R => { let least = 1; for (let a = -1.6; a <= 1.6; a += .08) {
      farProbe.set(pos.x + Math.sin(a) * R, gy, pos.z - Math.cos(a) * R); farSeen.copy(farProbe).project(camera); if (farSeen.z > 1 || Math.abs(farSeen.x) > 1.02 || Math.abs(farSeen.y) > 1.02) continue;
      least = Math.min(least, THREE.MathUtils.smoothstep(-farProbe.applyMatrix4(camera.matrixWorldInverse).z, mood.near, mood.far)); } return least; };
    let lo = 52, hi = 116; for (let k = 0; k < 7; k++) { const mid = (lo + hi) / 2; if (hazeAt(mid - 11) >= .9) hi = mid; else lo = mid; }   // 11 m: a tile's half diagonal
    // the picture's half-width per metre: the far ring a good deal wider, the near ring (full detail) just over it
    const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect), wide = Math.tan(Math.min(1.45, half + .2));
    streamer.setView({back: 24, tan: wide, near: Math.tan(Math.min(.68, half + .06)), far: Math.ceil(hi / 4) * 4});
  }

  /* ---------- the sun's shadow map (see above) ---------- */
  const ray = new THREE.Vector3(), onRay = new THREE.Vector3(), corner = new THREE.Vector3(), RAYS = [];
  for (const u of [-1, 0, 1]) for (const v of [-1, -.35, .35, 1]) RAYS.push([u, v]);
  // the light's axes: x and y across its rays (y as near north as it can be), as three.js aims the shadow camera
  function shadowBasis() {
    if (shadow.basis.distanceToSquared(sunDir) < 1e-10) return false;
    shadow.basis.copy(sunDir); shadow.x.crossVectors(sun.shadow.camera.up, sunDir).normalize(); shadow.y.crossVectors(sunDir, shadow.x); return true;
  }
  /** The square (in the light's axes) round the ground the camera sees with shadows: out to `reach` m from the camera,
      from 8 m in front of it (the trunks between it and Fuchs) down to where each sight line meets the ground. */
  function seenRect(reach) {
    const c = camera.position, r = {x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity}, gy = groundY(pos.x, pos.z);
    const add = p => { const a = p.dot(shadow.x), b = p.dot(shadow.y); if (a < r.x0) r.x0 = a; if (a > r.x1) r.x1 = a; if (b < r.y0) r.y0 = b; if (b > r.y1) r.y1 = b; };
    for (const [u, v] of RAYS) {
      ray.set(u, v, .5).unproject(camera).sub(c).normalize(); let t = reach;
      if (ray.y < -1e-3) { let h = gy; for (let k = 0; k < 3; k++) { const hit = (c.y - h) / -ray.y; if (hit <= 0) break; t = Math.min(reach, hit); onRay.copy(c).addScaledVector(ray, t); h = groundY(onRay.x, onRay.z); } }
      add(onRay.copy(c).addScaledVector(ray, Math.min(t, 8))); add(onRay.copy(c).addScaledVector(ray, t));
    }
    return r;
  }
  const fitsIn = (r, cx, cy, m = SHADOW_MARGIN) => r.x0 - m >= cx - SHADOW_HALF && r.x1 + m <= cx + SHADOW_HALF && r.y0 - m >= cy - SHADOW_HALF && r.y1 + m <= cy + SHADOW_HALF;
  function drawShadow() { renderer.shadowMap.needsUpdate = true; shadow.last = clock; shadow.due = Infinity; shadow.draws++; }
  function fitShadow() {
    if (software) { sun.target.position.set(pos.x, groundY(pos.x, pos.z), pos.z); sun.position.copy(sun.target.position).addScaledVector(sunDir, SHADOW_EYE); sun.target.updateMatrixWorld(); return; }   // light only, no shadow map
    if (shadowBasis()) shadow.force = true;
    camera.updateMatrixWorld();
    if (!shadow.force && fitsIn(seenRect(shadow.reach), shadow.cx, shadow.cy)) {
      if (clock >= shadow.due && clock - shadow.last >= .45) drawShadow();   // trees arrived or left: redraw soon, within their dissolve, not every frame
      return;
    }
    // the farthest reach (within REACH) that fits the square, then the room left over goes ahead of Fuchs' walk
    // (it fits with SHADOW_SLACK to spare on every side, so a walk can go on a while before the next redraw)
    const small = q => Math.max(q.x1 - q.x0, q.y1 - q.y0) + 2 * SHADOW_MARGIN + 2 * SHADOW_SLACK <= 2 * SHADOW_HALF;
    let lo = REACH[0], hi = REACH[1], r = seenRect(hi);
    if (!small(r)) { for (let k = 0; k < 6; k++) { const mid = (lo + hi) / 2; if (small(seenRect(mid))) lo = mid; else hi = mid; } r = seenRect(lo); shadow.reach = lo; }
    else shadow.reach = hi;
    const room = (a, b) => Math.max(0, SHADOW_HALF - SHADOW_MARGIN - (b - a) / 2), lead = (v, s) => THREE.MathUtils.clamp(v * 2.5, -s, s);
    const vx = vel.x * shadow.x.x + vel.y * shadow.x.z, vy = vel.x * shadow.y.x + vel.y * shadow.y.z;
    const cx = Math.round(((r.x0 + r.x1) / 2 + lead(vx, room(r.x0, r.x1))) / SHADOW_TEXEL) * SHADOW_TEXEL, cy = Math.round(((r.y0 + r.y1) / 2 + lead(vy, room(r.y0, r.y1))) / SHADOW_TEXEL) * SHADOW_TEXEL;
    // the shadow camera's target: on the light's axis through the square's centre, level with Fuchs along the rays
    const depth = onRay.set(pos.x, groundY(pos.x, pos.z), pos.z).dot(sunDir);
    sun.target.position.copy(shadow.x).multiplyScalar(cx).addScaledVector(shadow.y, cy).addScaledVector(sunDir, depth); sun.target.updateMatrixWorld();
    sun.position.copy(sun.target.position).addScaledVector(sunDir, SHADOW_EYE); sun.updateMatrixWorld();
    shadow.cx = cx; shadow.cy = cy; shadow.force = false; shadow.refits++; shadowReach.value.set(shadow.reach - 12, shadow.reach); drawShadow();
  }
  /** A tile or landmark that casts shadows appeared or left: redraw the map soon if it reaches into the square. */
  function shadowChange(group, ring) {
    if (software || ring === 'far' || shadow.cx === Infinity) return;
    let x0, x1, y0, y1, z0, z1; const tile = /^tile (-?\d+),(-?\d+) /.exec(group.name);
    if (tile) { x0 = +tile[1] * 16; x1 = x0 + 16; z0 = +tile[2] * 16; z1 = z0 + 16; const g = groundY(x0 + 8, z0 + 8); y0 = g - 6; y1 = g + 22; }
    else { const b = new THREE.Box3().setFromObject(group); if (b.isEmpty()) return; ({x: x0, y: y0, z: z0} = b.min); ({x: x1, y: y1, z: z1} = b.max); }
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { corner.set(x, y, z); const a = corner.dot(shadow.x), b = corner.dot(shadow.y); a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    // only what can shade the ground seen with shadows matters now; the rest of the square is drawn at the next refit
    const seen = seenRect(shadow.reach);
    if (a1 < seen.x0 - SHADOW_MARGIN || a0 > seen.x1 + SHADOW_MARGIN || b1 < seen.y0 - SHADOW_MARGIN || b0 > seen.y1 + SHADOW_MARGIN) return;
    shadow.due = Math.min(shadow.due, clock + .15);
  }

  let clock = 0, wakeAt = 0; const focusV = new THREE.Vector3(), swing = new THREE.Vector3();
  /** A soft follow that starts and stops without a jerk (a critically damped spring; `t`: about the time it lags). */
  function follow(aim, dt, t) { const w = 2 / t, x = w * dt, k = 1 / (1 + x + .48 * x * x + .235 * x * x * x); for (const a of ['x', 'y', 'z']) { const c = focus[a] - aim[a], v = (focusV[a] + w * c) * dt; focusV[a] = (focusV[a] - w * v) * k; focus[a] = aim[a] + (c + v) * k; } }
  function update(dt, time, {keys, stick}) {
    clock = time;
    const reduced = window.FK.reduced;
    let dx = Number(keys.has('ArrowRight') || keys.has('d')) - Number(keys.has('ArrowLeft') || keys.has('a')) + stick.x, dz = Number(keys.has('ArrowDown') || keys.has('s')) - Number(keys.has('ArrowUp') || keys.has('w')) + stick.z;
    { const f = friends.deer; if (f) visits.seen.set(f.x, f.rig.group.position.y + f.h * .8, f.z); }
    const visit = visits.update(dt, time, {dx, dz, reduced, dusk: dusk()}); if (visit) { dx = dz = 0; destination = null; path = []; ring.visible = false; vel.set(0, 0); }   // Fuchs is in one of the secret places: here he stands still in front of it
    if (confined()) { dx = dz = 0; vel.set(0, 0); } else if (afterLog) { const go = afterLog; afterLog = null; go(); }   // in the hollow log and under the fallen spruce he can only go on
    /* In the water he swims (world/swim.js); on the bank he goes on with what he was sent to do. */
    const afloat = visit ? null : paddle.update(dt, dx, dz, reduced); if (afloat) { if (Math.hypot(dx, dz) > 0 || !afloat.moving) ring.visible = false; dx = dz = 0; destination = null; path = []; soaked = 1; pos.set(afloat.x, 0, afloat.z); vel.set(afloat.vx, afloat.vz); fox.rotation.y = afloat.yaw; afloat.then?.(); }
    if (played) { dx = dz = 0; destination = null; path = []; ring.visible = false; vel.set(0, 0); pos.x = played.fox.x; pos.z = played.fox.z; }   // a Rätsel that is played in the forest places everybody itself
    const manual = Math.hypot(dx, dz) > 0, want = new THREE.Vector2();
    /* Fuchs moves with the ground: a little quicker on open earth paths, slower wading or on rock and boards, and on
       the snow he slides down the slope, faster and leaning back. */
    { const g = sound.ground, h = fox.rotation.y, down = WORLD.ground(pos.x + Math.sin(h) * .6, pos.z + Math.cos(h) * .6) - WORLD.ground(pos.x, pos.z); sliding = g === 'snow' && down < -.12 && vel.length() > .8;
      const k = sound.wade ? .66 : sliding ? 1.35 : g === 'snow' ? .92 : g === 'earth' ? 1.14 + .08 * (sound.meadow || 0) : g === 'wet' ? .82 : g === 'rock' ? .9 : g === 'wood' || g === 'sticks' ? .88 : 1;
      gaitK += (k - gaitK) * Math.min(1, dt * 2.5); }
    const speedMax = SPEED * speedScale * gaitK;
    if (manual) { errand = null; destination = null; path = []; arrival = null; ring.visible = false; want.set(dx, dz).normalize().multiplyScalar(speedMax * Math.min(1, Math.hypot(dx, dz))); }
    else if (destination) { let ddx = destination.x - pos.x, ddz = destination.z - pos.z, d = Math.hypot(ddx, ddz);
      // a waypoint counts as reached within one frame's travel too (long frames must not circle it)
      while (path.length && d < Math.max(.55, vel.length() * dt)) { destination = path.shift(); ddx = destination.x - pos.x; ddz = destination.z - pos.z; d = Math.hypot(ddx, ddz); }
      if (!path.length && (d < .1 || (d < .9 && crowding(destination.x, destination.z, FOX_BODY, 'fox')))) { destination = null; ring.visible = false; vel.set(0, 0); onPosition(pos.x, pos.z, WORLD.regionAt(pos.x, pos.z)?.id); const reached = arrival; arrival = null; if (reached) onAction(reached); }
      else { const sp = speedMax * (path.length ? 1 : Math.min(1, .25 + d / 1.2)); want.set(ddx / d * sp, ddz / d * sp); } }
    // where he cannot stand, every way begins with the shortest one out; there nothing stops him, or he would stay for ever
    const freeing = !afloat && !visit && !played && want.lengthSq() > 0 && !walkable(pos.x, pos.z); if (freeing) { const out = wayOut(); want.set(out.x - pos.x, out.z - pos.z).setLength(speedMax); }
    if (!afloat) vel.lerp(want, 1 - Math.exp(-dt * (sliding ? 3 : want.lengthSq() ? 9 : 12))); const speed = vel.length(), moving = speed > .15;   // on snow he glides on a little
    if (sliding && moving && !afloat && !(time - glided < 1.1)) { glided = time; cue('glide', Math.min(1, speed / 6)); }
    sound.peek = visits.inside && visits.room.loud || 0; sound.moving = moving && !afloat && !sliding; sound.speed = speed; if (time - sound.at > .1 || time < sound.at) { sound.at = time; listen(); }
    if (speed > .02 && !afloat) { let nx = pos.x + vel.x * dt, nz = pos.z + vel.y * dt;
      // the last step lands on the target instead of overshooting it (long frames, fast walking)
      if (destination && !path.length && !manual && Math.hypot(destination.x - pos.x, destination.z - pos.z) <= speed * dt) { nx = destination.x; nz = destination.z; } { const b = crowding(nx, nz, FOX_BODY, 'fox'); if (b) {   // someone in the way: step round them on the nearer side, not into them
        const step = Math.hypot(nx - pos.x, nz - pos.z), ax = b.x - pos.x, az = b.z - pos.z, al = Math.hypot(ax, az) || 1, side = Math.sign(ax * vel.y - az * vel.x) || 1;
        nx = pos.x - az / al * side * step; nz = pos.z + ax / al * side * step; } }
      [nx, nz] = apart(nx, nz, FOX_BODY, 'fox', pos); const ox = pos.x, oz = pos.z, inside = crowding(ox, oz, FOX_BODY, 'fox');
      if (freeing || walkable(nx, nz)) { pos.x = nx; pos.z = nz; } else if (manual && paddle.poolAt(pos.x + want.x * .2, pos.z + want.y * .2)) paddle.start(pos.x, pos.z, fox.rotation.y, null, want); else if (walkable(nx, pos.z)) { pos.x = nx; vel.y *= .5; } else if (walkable(pos.x, nz)) { pos.z = nz; vel.x *= .5; } else vel.multiplyScalar(.5);
      if (!inside && crowding(pos.x, pos.z, FOX_BODY, 'fox')) { pos.x = ox; pos.z = oz; vel.multiplyScalar(.5); }   // a wall slide must not end inside a figure either
      // Wedged on the way to a waypoint (a corner cut at speed): after half a second almost on the spot, plan
      // again from where Fuchs stands; after three tries in the same place, stop instead of pushing forever.
      if (destination && !manual && (stuck += dt) > .5) { stuck = 0; const moved = Math.hypot(pos.x - stuckAt.x, pos.z - stuckAt.y); stuckAt.set(pos.x, pos.z);
        if (moved > 1) replans = 0;
        if (moved < .15 && Math.hypot(destination.x - pos.x, destination.z - pos.z) > .3) { const goal = path.length ? path[path.length - 1] : destination, route = replans++ < 3 ? plan(goal.clone()) : null;
          if (route) { path = route; destination = path.shift(); } else { destination = null; path = []; arrival = null; ring.visible = false; vel.set(0, 0); replans = 0; routeFailure('stuck', goal, null); } } }
      if (speed > .2) { const target = Math.atan2(vel.x, vel.y); let diff = target - fox.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); fox.rotation.y += diff * (1 - Math.exp(-dt * 12)); } }
    if (moving && !afloat && time - lastSample > 1) { lastSample = time; onPosition(pos.x, pos.z, WORLD.regionAt(pos.x, pos.z)?.id); }
    let closest = null, best = 3.2; if (!visits.busy) for (const [id, p] of Object.entries(forestPlaces)) { const d = Math.hypot(p.x - pos.x, p.z - pos.z); if (d < best) { closest = id; best = d; } } if (closest !== near) { near = closest; onNear(near); }
    const base = afloat && !afloat.landed ? afloat.y : feetY(pos.x, pos.z, .2), others = [...Object.entries(friends).map(([id, f]) => ({id, f, d: Math.hypot(f.x - pos.x, f.z - pos.z)})), {id: 'mailman', d: mailPos.distanceTo(pos)}].sort((a, b) => a.d - b.d); nearestFriend = others.find(o => o.f) || null;
    if (played) { const s = played.fox; fox.position.set(s.x, s.y, s.z); fox.rotation.y = s.yaw; foxRig.lod(0, coatShare()); foxRig.update(dt, {reduced, ...s.state}); foxShadow.position.set(s.x, (s.floor ?? s.y) + .04, s.z); }
    else if (visit) { sound.moving = visit.moving; sound.speed = visit.speed; fox.position.set(visit.x, visit.y + .01, visit.z); fox.rotation.y = visit.yaw; foxRig.lod(0, coatShare()); foxRig.update(dt, {moving: visit.moving, speed: visit.speed, reduced, ...visit.state}); foxShadow.position.set(visit.x, (visit.floor ?? visit.y) + .05, visit.z); }
    else {
      const doing = afloat && !afloat.landed ? afloat.state : react(dt, moving, reduced) || dress(dt, reduced) || moods(dt, time, moving, base, reduced) || answer(dt, moving, others, time) || (reduced ? null : applaud(dt, moving, others)) || together(dt, moving, others, time, reduced);
      const up = reaction?.at ? 1 : 0; if (up) Object.assign(perch, {x: reaction.at.x, y: reaction.at.y, z: reaction.at.z, flat: reaction.flat}); perch.k = reduced ? up : THREE.MathUtils.clamp(perch.k + Math.sign(up - perch.k) * dt / (up && reaction.sp.seat ? UP : .4), 0, 1); cup.visible = reaction?.held !== 'cup' && Math.hypot(cup.position.x - pos.x, cup.position.z - pos.z) < 45;
      const k = THREE.MathUtils.smoothstep(perch.k, 0, 1), arc = perch.flat ? 0 : Math.sin(perch.k * Math.PI) * .32;
      fox.position.set(lerp(pos.x, perch.x, k), lerp(base + hopY(dt, time, moving, reduced), perch.y, k) + arc, lerp(pos.z, perch.z, k)); foxRig.lod(0, coatShare()); foxRig.update(dt, {moving, speed, reduced, lookAt: foxGaze(others), rest: foxRest(others), ...(doing || {})}); foxShadow.position.set(fox.position.x, base + .04, fox.position.z);
    }
    visits.spray.update(dt); gear.update(dt); finds.update(time, pos, reaction ? null : noticed, reduced); secrets.idle(dt, time, pos, {moving, reduced, rain: weather.state.rain, wet: weather.state.wet, dusk: dusk()});
    { const g = sound.ground, soft = g === 'earth' || g === 'grass' || g === 'meadow' || g === 'needles', where = g === 'snow' ? 'snow' : g === 'wet' || (sound.bank && soft) ? 'mud' : soft && weather.state.wet > .25 ? 'wet' : null;
      prints.update(dt, pos, fox.rotation.y, moving ? where : null, reduced, sliding && where === 'snow'); }
    // Only characters in the near ring are drawn; at most six are animated (Fuchs always).
    let animated = 1;
    for (const o of others) { const show = o.d < NEAR, anim = show && animated < MAX_ANIMATED; if (anim) animated++;
      if (o.id === 'mailman') { courier.visible = courierShadow.visible = show; courierRig.lod(o.d < 8 ? 0 : 1, coatAt(o.d)); updateMailman(dt, reduced, anim); }
      else if (played?.friends?.[o.id]) { const s = played.friends[o.id], g = o.f.rig.group; g.visible = true; g.position.set(s.x, s.y, s.z); g.rotation.y = s.yaw; o.f.x = s.x; o.f.z = s.z; o.f.rig.lod(0, coatShare()); o.f.rig.update(dt, {reduced, ...s.state}); o.f.shadow ||= contact(o.f.h * .3); o.f.shadow.visible = true; o.f.shadow.position.set(s.x, (s.floor ?? s.y) + .04, s.z); }
      else { o.f.rig.group.visible = show; if (o.f.shadow) o.f.shadow.visible = show; const watching = o.id === 'deer' && visits.kind === 'highseat' && visits.open, spied = watching && visits.through > 0; o.f.rig.lod(o.d < 8 || watching ? 0 : 1, spied ? coatShare() : coatAt(o.d)); if (spied) sensed(o.f, dt); else if (watching) seenFrom(o.f, dt); else o.f.faced = false; if (!anim && o.f.gift) { drop(o.f.gift); o.f.gift = null; } if (anim && o.f.roam && !reduced && !o.f.gift && !(reaction?.sp.f === o.f)) stroll(o.f, o.id, dt); if (anim && o.f.swim && !reduced) swim(o.f, o.id, dt, time); if (anim) { const st = o.f.gift ? enjoy(o.f, dt, reduced) : o.f.show ? perform(o.f, o.id, dt, time) : duet?.f === o.f && duet.friend ? duet.friend : spied ? watched(o.f) : {action: visits.busy ? '' : greeting(o.f, o.id, o.d, time)}; o.f.rig.update(dt, {rest: o.d < 4.4 ? 'friendly' : dusk() > .75 ? 'sleepy' : clock < (o.f.alertUntil || 0) ? 'curious' : 'calm', lookAt: towardFox(o.f.x, o.f.rig.group.position.y, o.f.z, o.f.h * .75, o.f.rig.group.rotation.y, o.d), moving: o.f.moving && !o.f.show, speed: o.id === 'squirrel' ? 1.6 : o.id === 'deer' ? .75 : .9, reduced, ...(typeof st === 'string' ? {action: st} : st)}); } } }
    animatedCount = animated;
    if (cast) { const shade = reaction?.shade || 0, lies = played ? 0 : Math.max(shade, Math.max(0, Math.sin(foxRig.parts.root.rotation.x))), who = [{group: fox, x: pos.x + Math.sin(fox.rotation.y) * .55 * lies, y: fox.position.y, z: pos.z + Math.cos(fox.rotation.y) * .55 * lies, h: FOX_H, lies, k: played?.fox?.shade}]; for (const id in played?.friends || {}) { const g = friends[id].rig.group; who.push({group: g, x: g.position.x, y: g.position.y, z: g.position.z, h: friends[id].h, drop: played.friends[id].drop, k: played.friends[id].shade}); } for (const o of others) { if (who.length > 3 || o.d > 15) break; if (played?.friends?.[o.id]) continue; if (o.id === 'mailman') who.push({group: courier, x: mailPos.x, y: courier.position.y, z: mailPos.z, h: 1.72}); else if (!o.f.onWater && o.f.y < 1.2) who.push({group: o.f.rig.group, x: o.f.x, y: o.f.rig.group.position.y, z: o.f.z, h: o.f.h}); }
      // at dusk on the way home the low sun no longer throws long, sharp shadows: they fade out with the light
      cast.update(played?.noCast ? [] : who, (1 - .85 * weather.state.rain) * (1 - caveK) * (1 - dusk()) * (1 - .8 * (reaction?.shade || 0)) * (played?.cast ?? 1), played?.lift); }
    // Those without a letter box (the Steinbock): when Fuchs stops beside one, he shows his trick and points the way the letter leads
    for (const id in WORLD.extras) { const f = friends[id]; if (!f) continue; const d = Math.hypot(f.x - pos.x, f.z - pos.z); if (d > 9) f.shown = false;
      if (!f.show && !f.shown && d < 4.4 && !moving) { f.shown = true; const p = forestPlaces[guideTarget]; f.show = {t: 0, toward: p ? [p.x, p.z] : null, puffed: false}; onMove({event: 'wonder_reaction', kind: id, area: 'forest'}); } }
    // the wind in the plants and leaves: slow gusts and calm spells, more in the rain and high up; still with reduced motion
    { const g = .5 + .5 * Math.sin(time * .13) * Math.sin(time * .071 + 1.3), up = Math.max(sound.snow || 0, (sound.rock || 0) * .6, sound.meadow * .4);
      windAt.value.set(time, reduced ? 0 : (.35 + .65 * g * g) * (1 + .8 * weather.state.rain + .6 * up) + 2.2 * (played?.gust || 0)); sound.x = pos.x; sound.z = pos.z; sound.wind = Math.min(1, ((.35 + .65 * g * g) * (1 + .8 * weather.state.rain + .6 * up) - .3) / 1.1); }
    // the grass bends aside round Fuchs and the three friends nearest him
    { const b = bendAt.value; b[0].set(pos.x, pos.z, .75, 1); let k = 1; for (const o of others) { if (k > 3) break; if (o.id === 'mailman') { if (o.d < 14) b[k++].set(mailPos.x, mailPos.z, .7, .9); continue; } if (o.d < 14 && !o.f.onWater && !o.f.y) b[k++].set(o.f.x, o.f.z, o.f.h * .55, .9); } for (; k < 4; k++) b[k].set(1e4, 1e4, 1, 0);
      lensAt.value = played?.lens || 0;
      { const c = played?.clear || kept || secrets.clearing(pos); if (c) b[3].set(c[0], c[1], c[2], c[3] || 1.7); }   // no grass through the stone or the heap of leaves
      // the grass he has just walked through gets up again slowly
      const last = b[4 + (wakeAt + 3) % 4]; if (moving && !visits.busy && Math.hypot(pos.x - last.x, pos.z - last.y) > .62) { b[4 + wakeAt].set(pos.x, pos.z, .62, .85); wakeAt = (wakeAt + 1) % 4; } for (let i = 4; i < BENDS; i++) b[i].w = b[i].w > 1.5 ? 0 : Math.max(0, b[i].w - dt * .42);
      if (visits.inside && visits.room.dir) b[4].set(visits.room.group.position.x, visits.room.group.position.z, 2.9, 2);   // no plants of the slope in the cave behind the waterfall
      { const ivy = streamer.landmarks.front?.ivy; if (ivy) ivy.visible = !(visits.inside && visits.room.dir); }   // nor the ivy beside the water: it would hang in the view
      let far = 0; for (const q of b) if (q.w > 0) far = Math.max(far, Math.hypot(q.x - pos.x, q.y - pos.z) + q.z); bendReach.value = far + .1; }
    // the shade of the leaves wanders with the wind; none in the open, in the rain or late in the evening
    { const w = windAt.value, sway = reduced ? 0 : 1, open = (sound.trees ?? 1) * (1 - weather.state.rain) * (1 - .55 * dusk()) * (1 - caveK); dappleAt.value.set(Math.sin(time * .37) * .5 * sway * (.5 + w.y) + time * .03 * sway, Math.cos(time * .29) * .4 * sway * (.5 + w.y), dappleAt.value.z + (open * .85 - dappleAt.value.z) * Math.min(1, dt * 1.2), .055); }
    nearGrass.update(pos, visits.inside);
    touches?.update(dt, time, pos, {moving: moving && !afloat && !sliding && !sound.wade, speed, wind: windAt.value.y, hidden: visits.inside || caveK > .5, reduced});
    waterLife.update(dt, time, pos, {wading: sound.wade && !visits.busy, moving, swimmers: others.filter(o => o.f?.onWater && o.d < 24).map(o => o.f), reduced});
    sprayScale.value = height * renderer.getPixelRatio() / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    if (moving && !reduced && !sound.wade && time - lastPuff > .17) { lastPuff = time; const p = puffs.find(q => q.life <= 0); if (p) { p.life = .55; p.s.visible = true; p.s.material.color.set('#ffffff'); p.s.position.set(pos.x + (R() - .5) * .3, base + .12, pos.z + .15); } }
    for (const p of puffs) if (p.life > 0) { p.life -= dt; const k = Math.max(0, 1 - p.life / .55); size(p.s, .25 + k * .45); p.s.material.opacity = .5 * (1 - k); p.s.position.y += dt * (.25 + (p.up || 0) * (1 - k)); if (p.life <= 0) { p.s.visible = false; p.up = 0; } }
    life.update(dt, time, pos, {reduced, rain: Math.max(weather.state.rain, dusk() > .7 ? .3 : 0, caveK), snow: sound.snow || 0, trees: sound.trees * (1 - caveK), meadow: sound.meadow, height, fov: camera.fov, clear: played?.clear || kept, eye: played ? camera.position : null});
    const halos = streamer.landmarks.home?.halos; if (halos) halos.material.opacity = reduced ? .55 : .5 + Math.sin(time * 7) * .06;
    streamer.landmarks.home?.christmas?.(time, dusk(), reduced);
    plushDusk.value = dusk() * (1 - weather.state.rain); plushSun.value.copy(sunDir).transformDirection(camera.matrixWorldInverse).multiplyScalar((1 - .85 * weather.state.rain) * (1 + .3 * dusk())); updateWeather(dt, time, reduced); shaftMat.opacity = (reduced ? .19 : .2 + Math.sin(time * .35) * .045) * (1 - weather.state.rain) * (1 + .4 * weather.state.fresh) * (1 - .5 * dusk()) * (1 - caveK) * (1 - .8 * vista); motes.visible = caveK < .5;
    { const lodge = streamer.landmarks.pond?.lodgeGlow; if (lodge) { lodge.material.opacity = dusk() * (reduced ? .8 : .72 + .1 * Math.sin(time * 2.3)); lodge.visible = lodge.material.opacity > .01; } }   // someone is at home in the lodge at dusk
    // the cave: its lantern, waking moss and the light on Fuchs (world/big/cave-life.js)
    { const room = inGeode() ? visits.room : null, ck = room ? 1 : visits.inside ? 0 : caveEase(), at = room ? visits.place : pos; caveLight.inside.value = ck; caveLife.update(dt, time, at, room ? room.y : base, {ck, room, yaw: fox.rotation.y, moving, busy: visits.busy && !room, reduced, scale: height * renderer.getPixelRatio() / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))}); }
    ambience.update(dt, time, pos, {dusk: dusk() * (1 - caveK), weather: weather.state, trees: sound.trees, meadow: sound.meadow, swamp: sound.swamp, morning: Math.max(0, 1 - tod * 4), hidden: visits.inside, reduced, height, fov: camera.fov});
    if (bats.update(dt, time, pos, {caveK: visits.inside ? 0 : caveK, dusk: dusk() * (1 - weather.state.rain), reduced})) { sound.cues.push({type: 'bats'}); if (sound.cues.length > 4) sound.cues.shift(); onMove({event: 'wonder_reaction', kind: 'bats', area: 'forest'}); }
    if (!reduced) { if (look.M.water) look.M.water.uniforms.uTime.value += dt; motes.position.set(pos.x, Math.sin(time * .35) * .3, pos.z); motes.rotation.y = time * .01; } else motes.position.set(pos.x, 0, pos.z);
    if (ring.visible) ring.material.opacity = .55 + Math.sin(time * 4) * .25;
    updateGuide(time);
    { revealArea(dt, time); updateMood(dt, pos.x, pos.z); backdrop.material.uniforms.uFox.value.copy(visits.open ? visits.place : pos); backdrop.visible = !skyDone && !(visits.inside && visits.room.dir); const sw = streamer.landmarks.swamp; if (sw?.glow) sw.glow.material.opacity = reduced ? .8 : .55 + .4 * Math.sin(time * 1.7); if (sw?.mist && !reduced) sw.mist.position.x = Math.sin(time * .12) * 1.5; }
    framing(dt); caveCamera(dt); const sf = shot && friends[shot.id], e = shotK(), aim = swing.set(pos.x + vel.x * .5, base * lift, pos.z + vel.y * .5);
    if (sf) aim.lerp(new THREE.Vector3((pos.x + sf.x) / 2, (base + groundY(sf.x, sf.z)) / 2, (pos.z + sf.z) / 2 + 1), e);
    if (reaction && closeK > .01) aim.lerp(corner.set((pos.x + reaction.sp.x) / 2, base * lift + (reaction.up || 0) - (reaction.sp.trick === 'secret' && !narrow ? .6 + .5 * tightK : 0), (pos.z + reaction.sp.z) / 2), closeK);   // (a wide picture is low: what he bends over would lie on its lower edge)
    if (talkK > .01 && talkTo && !reaction) aim.lerp(corner.set((pos.x + talkTo.x) / 2, lerp(base * lift, (base + Math.min(talkTo.rig.group.position.y, base + 1.6)) / 2, talkK), (pos.z + talkTo.z) / 2), talkK);
    if (visit && !visits.inside) aim.set(visit.x, lerp(base, Math.max(visit.y, visit.floor ?? visit.y), .5), visit.z);   // in the leap, up the ladder
    if (visits.inside) roomFocus(); else if (reduced) { focus.copy(aim); focusV.set(0, 0, 0); } else follow(aim, dt, .52); placeCamera(1); if (played?.view) { ownEye.copy(camera.position); camera.getWorldDirection(ownAim).add(ownEye); played.view(camera); } woodEdge.update(camera, lowEye, valley.material.uniforms.uDay.value, scene.fog, night());
    // stream tiles around Fuchs and ahead of him (≤ 4 ms per frame; 8 ms while ground near him is missing or plain,
    // which shows more than a slower frame); move the static shadow with him
    // (when frames are already long, a tenth of the frame: the wait for new ground matters more than the slice)
    if (visits.open) streamer.focus(visits.place.x, visits.place.z); else streamer.focus(pos.x, pos.z, pos.x + vel.x * 2, pos.z + vel.y * 2); { const g = streamer.pending() ? streamer.gaps() : null, behind = g && (g.holes || g.plain); streamer.work(behind ? 8 : Math.max(3, Math.min(6, dt * 100))); }
    fades.update(dt); if (!visits.inside) { fitShadow(); viewWedge(time); }
    camera.updateMatrixWorld(); haze.update(time, camera, scene.fog.far);
    // the cave's hall is drawn only while Fuchs is in it, or on the hill right above it, where daylight falls in
    { const C = WORLD.layout.CAVE; streamer.landmarks.cave?.glimpse?.(played?.cave ?? (caveK > 0 || (pos.z < C.z - 6 && Math.hypot(pos.x - C.x - C.light[0], pos.z - C.z + C.light[1]) < 34) ? 2 : Math.hypot(pos.x - C.x, pos.z - C.z) < 32 ? 1 : Math.hypot(pos.x - C.x, pos.z - C.z) < 75 ? 0 : -1)); }
    if (!reduced) clockNow = time;
    waterNow.value.z = weather.state.rain * (1 - caveK); waterNow.value.w = dusk();
    deepIn(time, dt);
    mirror?.update(dt, time, pos, {busy: !!perf?.stats && perf.stats.scale <= 1 && (window.devicePixelRatio || 1) > 1, off: visits.inside || (caveK > .5 && !(streamer.landmarks.cave?.lake && caveLife.shore(pos.x, pos.z) < 3.2)), cave: !visits.inside && caveK > .5 ? caveLife.LAKE : null, layer: deep ? UNDER + 1 : undefined});
  }
  const mirror = software ? null : createMirror({renderer, scene, camera, terrain: WORLD.terrain});   // the wood upside down in the water
  let animatedCount = 0;
  let played = null, kept = null; const lent = new Map(), ownEye = new THREE.Vector3(), ownAim = new THREE.Vector3(0, 0, -1);
  return {scene, camera, mirror,
    /** A Rätsel played in the forest: where Fuchs and the friends stand and what they do ({fox, friends, view(camera)}), or null. */
    set stage(s) {
      played = s;   // whoever is no longer needed goes back to where he lives
      for (const [id, h] of lent) if (!s?.friends?.[id]) { const f = friends[id]; f.x = h.x; f.z = h.z; f.rig.group.position.copy(h.p); f.rig.group.rotation.y = h.yaw; lent.delete(id); }
      for (const id in s?.friends || {}) if (!lent.has(id)) { const f = friends[id]; lent.set(id, {x: f.x, z: f.z, p: f.rig.group.position.clone(), yaw: f.rig.group.rotation.y}); }
    }, get stage() { return played; },
    /** Where the cameras of a scene will stand and look: [{x, z, yaw (0: north), tan}], or null when it is over. The wood is built there too; call it early. */
    looks(list) { if (list) woodEdge.prepare(); streamer.setLooks((list || []).map(l => ({x: l.x, z: l.z, tan: l.tan ?? Math.tan(Math.min(1.3, Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect) + .12)), dir: [Math.sin(l.yaw), -Math.cos(l.yaw)]}))); },
    /** What a friend has set up stays for a while: no grass and no small animals there ([x, z, radius, how flat]), or null. */
    set clearing(c) { kept = c; },
    /** Where the forest's own camera would stand and look, whatever a stage makes of it. */
    view(p, l) { return {p: p.copy(ownEye), l: l.copy(ownAim)}; },
    foxRig, foxGear: gear, friendRig: id => friends[id].rig, puff, redrawShadows() { shadow.force = true; }, get look() { return look; },
    /** Build in slices while the child is in the den; returns true while work remains. */
    build(budget = 8) {
      const t0 = performance.now(), more = streamer.work(budget);
      const filling = !more && WORLD.nav.work(Math.max(1, budget - (performance.now() - t0))); if (!more && !filling) compile(); return more || filling;
    },
    get pending() { return streamer.pending() || WORLD.nav.pending; },
    enter(position) {
      visits.leave(true); gear.empty(); finds.regrow();   // at home the backpack is emptied
      const home = forestPlaces.home, p = position && walkable(position.x, position.z) ? position : home; pos.set(p.x, 0, p.z); if (p !== home && !plan(new THREE.Vector3(home.x, 0, home.z))) pos.set(home.x, 0, home.z);   // the forest may have changed since he last stood there: never where no way leads home
      vel.set(0, 0); fox.rotation.y = 0; destination = null; path = []; arrival = null; ring.visible = false; near = null; settle();
      snapCamera(); viewWedge(clock, true); streamer.focus(pos.x, pos.z); const finishing = streamer.complete(); if (perf) perf.stats.enterBuildMs = finishing; compile(); shadow.force = true; fitShadow();
    },
    resize(w, h) { width = w; height = h; narrow = w < 600; camera.aspect = w / Math.max(1, h); camera.fov = wideFov = narrow ? 54 : 42; camera.updateProjectionMatrix(); const vh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.02; vignette.scale.set(vh * camera.aspect, vh, 1); snapCamera(); viewWedge(clock, true); streamer.focus(pos.x, pos.z); },
    update, route(id) { const extra=WORLD.extras[id],p = forestPlaces[id]||(extra&&{x:extra.at[0],z:extra.at[1]}); if (id === 'mailman') { courierGoal = null; courierPath = []; courierWait = 20; } if (p) { visits.leave(true); walkTo(new THREE.Vector3(p.x, 0, p.z), id); } },
    walkTo(x, z) { visits.leave(true); walkTo(new THREE.Vector3(x, 0, z)); },
    /** A short close shot of Fuchs and the invited friend before the puzzle opens; returns its length (s), 0 with reduced motion. */
    frame(id) { const f = friends[id]; if (!f || window.FK.reduced) return 0; shot = {id, t: 0, dur: 1.5}; const yaw = Math.atan2(f.x - pos.x, f.z - pos.z); fox.rotation.y = yaw; f.metAt = null; return 1.3; },
    /** He looks through a window: a finger that wanders turns his head. */
    get leans() { return visits.inside && !!visits.room.lean; }, lean(dx, dy) { if (this.leans) visits.room.lean(dx, dy); },
    get zoom() { return zoomUser; }, set zoom(v) { zoomUser = THREE.MathUtils.clamp(v, .78, 1.28); },
    /** A friend who is not on the letter shows a trick and points toward `toward` (a place id) or just waves. */
    visit(id, toward) { const f = friends[id]; if (!f) return; const p = toward && forestPlaces[toward]; f.show = {t: 0, toward: p ? [p.x, p.z] : null, puffed: false}; },
    get soundscape() { return sound; },
    /** Development: the weather now, or start (true) / stop (false) a shower at once; `stay` keeps it. */
    weather(on, stay, now) { return on === undefined ? weather.state : weather.force(on, stay, now); },
    /** Development: straight into one of the places he goes into (visits.js), without the tap. */
    visitRoom(kind) { const s = visits.all[kind].stand; this.teleport(s.x, s.z); visits.enter(kind, pos, fox.rotation.y); },
    /** Development: put Fuchs somewhere at once. */
    teleport(x, z) { visits.leave(true); const p = nearestWalkable(new THREE.Vector3(x, 0, z)); pos.set(p.x, 0, p.z); vel.set(0, 0); destination = null; path = []; ring.visible = false; settle(); snapCamera(); viewWedge(clock, true); streamer.focus(pos.x, pos.z); streamer.complete(); shadow.force = true; fitShadow(); },
    mailTarget(id) { const was = guideTarget; guideTarget = forestPlaces[id] ? id : null; guidePoints = []; guideNext = 0;
      // a new letter is ready: the mailman whistles once from where he is, then comes over
      if (id === 'mailman' && was !== 'mailman') { sound.cues.push({type: 'whistle', pan: THREE.MathUtils.clamp((mailPos.x - pos.x) / 10, -.9, .9)}); if (sound.cues.length > 4) sound.cues.shift(); }
      if (id === 'mailman' && mailPos.distanceTo(pos) > 38) summonMailman(); }, summonMailman, mailmanAway, fogSea,
    pick(x, y) {
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      if (visits.busy) { const g = visits.tap(raycaster); if (g) onMove({event: 'movement_destination', destination: visits.kind, x: r1(g.x), z: r1(g.z), area: 'forest'}); return; }
      if (raycaster.intersectObject(courier, true).length) { courierGoal = null; courierPath = []; courierWait = 20; if (mailPos.distanceTo(pos) < 3.2) onAction('mailman'); else walkTo(mailPos.clone(), 'mailman'); return; }
      if (caveK < .5) { const t = thingAt(x, y); if (t?.kind === 'place') { onAction(t.id); return; } if (t?.secret && reaction && secrets.again(t.kind)) return; if (t) { goTo(t); return; } }
      // In the cave a tap means a spot on its floor (the terrain behind the walls is the hillside's); outside, a tap
      // on the hill over the cave means the hill, not the cave floor underneath it.
      const T = WORLD.terrain, under = (x, z) => T.cave(x, z).roof > .5;
      if (caveK > .5) { const hid = things.find(t => t.kind === 'geode'); if (hid.touch.some(([a, b, c, r]) => raycaster.ray.distanceToPoint(corner.set(a, b, c)) < r)) { goTo(hid); return; } const w = caveLife.wall(raycaster.ray); if (w && Math.hypot(w.x - pos.x, w.z - pos.z) < 9) { goTo({kind: 'pawprint', ...w}); return; } const p = raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -groundY(pos.x, pos.z)), new THREE.Vector3()); if (p) walkTo(nearestWalkable(p, (x, z) => T.cave(x, z).k > .5)); return; }
      if (!visits.inside && !calm() && life.tap(raycaster.ray, (d) => 24 * 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / height)) return;   // the snail, the ladybird, the frog: he leaves them their time
      const roof = streamer.landmarks.cave?.roof, onRoof = roof && raycaster.intersectObject(roof, false)[0]?.point;
      // The mountain's snow and rock lie over the ground tiles, which leave out what is hidden: there the ray looks for
      // the mountain itself. A tap on its rocks means the nearest place beside them where Fuchs can stand.
      const tile = raycaster.intersectObjects(streamer.terrain(), false)[0]?.point, high = onMountain(raycaster.ray, tile ? tile.distanceTo(raycaster.ray.origin) : 90);
      if (high) { walkTo(nearestWalkable(high, walkable)); return; }
      const hit = tile || raycaster.ray.intersectPlane(floor, new THREE.Vector3());
      if (!onRoof) { const w = paddle.under(raycaster.ray), st = tile && T.streamAt(tile.x, tile.z), brook = st?.stream && st.d < st.w / 2, y = w ? T.stillLevel(w.x, w.z) : brook ? st.level : 0, at = w && !(tile && tile.y > (y || 0) + .1) ? {x: w.x, y, z: w.z} : brook ? {x: tile.x, y, z: tile.z} : null; const t = touches?.tap(raycaster.ray, tile || null, at, {wet: Math.max(weather.state.rain, weather.state.wet), reduced: calm()});
        if (t?.kind) { walkTo(nearestWalkable(new THREE.Vector3(t.x + .5, 0, t.z + t.r + 1.3), walkable)); return; } }   // he goes and stands before it, not behind
      if (onRoof && hit && under(hit.x, hit.z) && onRoof.distanceTo(raycaster.ray.origin) < hit.distanceTo(raycaster.ray.origin)) { walkTo(nearestWalkable(onRoof, (x, z) => !under(x, z))); return; }
      { const w = paddle.under(raycaster.ray); if (w && !raycaster.intersectObjects(streamer.terrain(), false).some(h => h.point.y > (T.stillLevel(w.x, w.z) || 0) + .1 && h.distance < raycaster.ray.origin.distanceTo(corner.set(w.x, T.stillLevel(w.x, w.z), w.z)))) { swimTo(w); return; } }
      if (hit) walkTo(hit);
    },
    stop() { errand = null; destination = null; path = []; arrival = null; ring.visible = false; vel.set(0, 0); },
    restored() { renderer.shadowMap.needsUpdate = true; },
    get life() { return life.counts; }, touches, creatures: life.creatures,
    /** Development and tests: what Fuchs is doing, carrying and wearing, and which secret place he is in. */
    get fox() { return {spying: visits.through > 0, high: fox.position.y - groundY(pos.x, pos.z), doing: reaction ? reaction.sp.trick : dressing ? 'dress' : hello ? 'hello' : duet ? 'together' : null, duet: duet ? {with: duet.f.id, step: duet.step} : null, mushrooms: gear.count, hat: gear.wearing, raincoat: !!gear.coated, swims: paddle.on, inside: visits.inside, where: visits.busy ? visits.kind : null, place: visits.inside ? visits.place : null}; },
    /** Tests: what a tap at (x, y) on the screen would send him to, or null. */
    under(x, y) { const t = thingAt(x, y); return t ? t.kind === 'place' ? t.id : t.kind : null; },
    /** Tests: the room Fuchs is in, or null. */
    /** Where a friend is just now: they stroll about. */
    friend(id) { const f = friends[id]; return f && {x: f.x, z: f.z}; },
    get secret() { return visits.inside ? visits.room : null; },
    /** The little secrets (world/secrets): for the proposal and the tests. */
    secrets, tapSecret(kind, n = 0) { const p = secrets.of[kind]?.places[n]; if (p) goTo(p); },
    get finds() { return finds.places.map(p => ({x: p.x, z: p.z, kind: p.kind, gone: p.gone})); },
    get prints() { return prints.count; },
    get slideMarks() { return prints.slides; },
    get ambience() { return {...ambience.counts, timeOfDay: tod}; },
    get shadows() { return cast ? cast.count : 0; },
    get cave() { return {...bats.counts, ...caveLife.counts, inside: caveK, deep}; }, caveLife,
    /** The time of day: 0 morning, .5 afternoon, 1 dusk; it eases there unless `snap` (then the light, the haze and
        the sun's shadows are drawn in the new hour at once, with a single shadow redraw). */
    timeOfDay(v, snap = false, rate = 1 / 30) { v = THREE.MathUtils.clamp(v, 0, 2); todRate = rate; todTo = v; if ((snap && tod !== v) || !todSet) { tod = v; todSet = true; moodSnap = true; } },
    budget() { const c = streamer.counts, g = streamer.gaps(); return {liveTiles: c.near, farTiles: c.far, animated: animatedCount, holes: g.holes, plain: g.plain, jobs: c.jobs, slowestStep: streamer.slowest.kind, slowestStepMs: streamer.slowest.ms, dissolving: fades.count, shadowDraws: shadow.draws, shadowRefits: shadow.refits, shadowReach: shadow.reach, farReach: streamer.far}; },
    set speed(k) { speedScale = k; },
    pins() { return [...pins, {id: 'mailman', point: new THREE.Vector3(mailPos.x, groundY(mailPos.x, mailPos.z) + 2.2, mailPos.z)}].map(p => { const q = p.point.clone().project(camera); return {id: p.id, x: (q.x * .5 + .5) * width, y: (-q.y * .5 + .5) * height, visible: !visits.inside && q.z < 1 && Math.abs(q.x) < 1.02 && q.y > -1.02 && q.y < 1.12 && p.point.distanceTo(pos) < NEAR}; }); },
    get mailman() { return {x: mailPos.x, z: mailPos.z}; }, get guideTarget() { return guideTarget; }, get position() { return {x: pos.x, z: pos.z}; }, get destination() { return destination; }, get near() { return near; },
    get world() { return WORLD; },
    get region() { return WORLD.regionAt(pos.x, pos.z)?.id || 'wild'; },
  };
}
function mergePlain(geos) {
  const pos = [], uv = [], nor = [], idx = []; let base = 0;
  for (const g of geos) { const p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); uv.push(u.getX(i), u.getY(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); } for (const k of g.index.array) idx.push(base + k); base += p.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
