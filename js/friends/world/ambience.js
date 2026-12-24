/* Light and air that change with the journey and the weather (forest3d.js drives it):
   - dusk: the den's round window and the lanterns glow brighter, and fireflies dance round Fuchs in the wood
     and the meadow (not in the rain);
   - puddles gather in the dips of the paths while it rains and dry up slowly afterwards.
   Everything is drawn from small pictures made here; with reduced motion it holds still. - thin veils of mist drift over the swamp and the pond: hardly there by day, a little more in the morning and at
     dusk. They stay thin and low on purpose: a thick mist makes still water look pale beside the brook (the swamp also
     keeps its own mist, world/big/sites.js). */
import {THREE} from '../../scene/materials.js';

const TAU = Math.PI * 2, FLIES = 36, PUDDLES = 14;

export function createAmbience({scene, camera, canvasTex, terrain, groundY, random}) {
  const r = (a, b) => a + (b - a) * random();
  const soft = canvasTex(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.45, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const flyTex = canvasTex(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,225,1)'); q.addColorStop(.18, 'rgba(250,250,160,.95)'); q.addColorStop(.45, 'rgba(200,240,110,.35)'); q.addColorStop(1, 'rgba(180,230,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });

  /* ---------- fireflies at dusk ---------- */
  const fseed = new Float32Array(FLIES * 4); for (let i = 0; i < fseed.length; i++) fseed[i] = random();
  const flies = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(FLIES * 3), 3)).setAttribute('aSeed', new THREE.BufferAttribute(fseed, 4)),
    new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uMap: {value: flyTex}, uTime: {value: 0}, uScale: {value: 600}, uCentre: {value: new THREE.Vector3()}, uAmount: {value: 0}},
      vertexShader: `attribute vec4 aSeed;uniform float uTime,uScale,uAmount;uniform vec3 uCentre;varying float vGlow;
        void main(){const float S=22.;vec3 p;p.xz=uCentre.xz+mod(aSeed.xz*S-uCentre.xz+S*.5,S)-S*.5;float t=uTime*(.25+aSeed.w*.3)+aSeed.y*40.;
          p.x+=sin(t)*1.2+sin(t*2.3)*.3;p.z+=cos(t*.8)*1.1;p.y=uCentre.y+.5+aSeed.y*1.8+sin(t*1.7)*.35;
          float blink=pow(max(0.,sin(uTime*(1.1+aSeed.x)+aSeed.z*30.)),4.);vGlow=blink*uAmount*step(aSeed.w,.35+.65*uAmount);
          vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=.38*uScale/-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: 'uniform sampler2D uMap;varying float vGlow;void main(){vec4 c=texture2D(uMap,gl_PointCoord);if(vGlow<.01)discard;gl_FragColor=vec4(c.rgb*c.a*vGlow,1.);}'}));
  flies.name = 'dusk fireflies'; flies.frustumCulled = false; flies.renderOrder = 6; flies.visible = false; scene.add(flies);

  /* ---------- drifting mist over still water ---------- */
  const veilTex = canvasTex(128, 64, g => { for (let k = 0; k < 9; k++) { const x = 24 + random() * 80, y = 26 + random() * 14, q = g.createRadialGradient(x, y, 0, x, y, 24); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 64); } });
  const veils = [], S = terrain.swamp; for (let k = 0; k < 900 && veils.length < 34; k++) { const pool = terrain.pools[k % (terrain.pools.length + 2)], big = pool || {x: S.x, z: S.z, rx: S.rx, rz: S.rz}, x = big.x + r(-1, 1) * big.rx, z = big.z + r(-1, 1) * (big.rz || big.rx); if (terrain.stillDepth(x, z) > .12 && veils.filter(v => Math.hypot(v.x - x, v.z - z) < 3.2).length === 0) veils.push({x, z, y: terrain.stillLevel ? terrain.site(x, z).still : 0, a: r(0, TAU), w: r(5, 8.5), deep: terrain.swampMask(x, z) > .04 ? 1 : 0}); }
  const mist = veils.length ? new THREE.InstancedMesh(new THREE.PlaneGeometry(1, .34), new THREE.MeshBasicMaterial({map: veilTex, color: '#f3f7ef', transparent: true, opacity: .3, depthWrite: false}), veils.length) : null, vm = new THREE.Matrix4();
  // Over the swamp a veil thins out before it reaches the Steg's boards, which would cut it off along a hard line.
  if (mist) { mist.geometry.setAttribute('aDeep', new THREE.InstancedBufferAttribute(new Float32Array(veils.map(v => v.deep)), 1));
    mist.material.onBeforeCompile = s => {
      s.vertexShader = 'attribute float aDeep;varying float vThin;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvThin=mix(9.,position.y*instanceMatrix[1].y,aDeep);');
      s.fragmentShader = 'varying float vThin;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a*=smoothstep(-.4,.35,vThin);'); }; }
  if (mist) { mist.name = 'drifting mist'; mist.frustumCulled = false; mist.renderOrder = 4; scene.add(mist);
    veils.forEach((v, i) => mist.setColorAt(i, new THREE.Color(v.deep ? '#9daa97' : '#ffffff'))); }   // greyer over the dark swamp, where white streaks would shine

  /* ---------- the den window's glow and the lanterns ---------- */
  const windowGlow = new THREE.Sprite(new THREE.SpriteMaterial({map: soft, color: '#ffd27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0}));
  windowGlow.scale.setScalar(1.9); windowGlow.renderOrder = 5; windowGlow.visible = false; scene.add(windowGlow);
  let lights = [], denWindow = null, nextLook = 0; const out = new THREE.Vector3();
  function findLights() { lights = []; scene.traverse(o => { if (o.name === 'lantern glow' || o.name === 'home halos' || o.name === 'lantern halos') { o.userData.day = o.userData.day || {opacity: o.material.opacity, size: o.material.size}; lights.push(o); } if (o.name === 'den-window') denWindow = o; }); }

  /* ---------- puddles on the paths ---------- */
  const pudTex = canvasTex(64, 64, g => { g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr = 24 + 4 * Math.sin(a * 3 + 1) + 3 * Math.sin(a * 5); g.lineTo(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr * .8); } g.fill(); });
  const pudMat = new THREE.MeshBasicMaterial({map: pudTex, color: '#9fb2bb', transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
  const pudShine = new THREE.MeshBasicMaterial({map: soft, color: '#ffffff', transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3});
  const puddles = Array.from({length: PUDDLES}, () => { const g = new THREE.Group(), base = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pudMat), shine = new THREE.Mesh(new THREE.PlaneGeometry(.5, .18).rotateX(-Math.PI / 2), pudShine);
    shine.position.set(-.1, .005, -.1); g.add(base, shine); g.name = 'puddle'; g.visible = false; g.renderOrder = 1; scene.add(g); return {g, life: 0, on: false}; });
  let pudLevel = 0, nextPud = 0;
  function placePuddle(p, pos) {
    for (let k = 0; k < 12; k++) { const a = r(0, TAU), d = r(3, 22), x = pos.x + Math.sin(a) * d, z = pos.z - 4 + Math.cos(a) * d, pa = terrain.pathAt(x, z);
      if (pa.d > pa.w / 2 - .05 || terrain.slope(x, z) > .18 || terrain.snow(x, z) > .1 || terrain.onCrossing(x, z)) continue;
      if (puddles.some(q => q.on && Math.hypot(q.g.position.x - x, q.g.position.z - z) < 2)) continue;
      const s = r(.9, 1.7); p.g.position.set(x, groundY(x, z) + .06, z); p.g.scale.set(s * r(.9, 1.4), 1, s); p.g.rotation.y = r(0, TAU); p.on = true; p.g.visible = true; return true; }
    return false;
  }

  /** dusk 0…1, weather state, Fuchs' position. */
  function update(dt, time, pos, {dusk = 0, weather, trees = 1, meadow = 0, swamp = 0, morning = 0, hidden = false, reduced = false, height = 800, fov = 42}) {
    const rain = weather.rain, wet = weather.wet;
    // fireflies
    const want = dusk * (1 - Math.min(1, rain * 3)) * Math.max(trees, meadow * .8, swamp);
    flies.visible = want > .02; if (flies.visible) { const u = flies.material.uniforms; u.uTime.value = reduced ? 0 : time; u.uAmount.value = want; u.uCentre.value.set(pos.x, groundY(pos.x, pos.z), pos.z - 3); u.uScale.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2))); }
    if (mist) { const near = veils.some(v => Math.hypot(v.x - pos.x, v.z - pos.z) < 34); mist.visible = near && !hidden; if (mist.visible) { mist.material.opacity = (.42 + .5 * Math.max(morning, dusk, swamp * .9)) * (1 - .6 * rain); veils.forEach((v, i) => { const t = reduced ? 0 : time, k = 1 + .15 * Math.sin(t * .21 + v.a); vm.makeScale(v.w * k * (1 + .5 * v.deep), v.w * (.55 + .6 * v.deep) * (2 - k), 1).setPosition(v.x + Math.sin(t * .09 + v.a) * 1.9, v.y + .55 + .3 * v.deep + .12 * Math.sin(t * .3 + v.a * 2), v.z + Math.cos(t * .07 + v.a) * 1.1); mist.setMatrixAt(i, vm); }); mist.instanceMatrix.needsUpdate = true; } }
    // lanterns and the den window
    if (time > nextLook) { nextLook = time + 2; findLights(); }
    for (const o of lights) { const d = o.userData.day; o.material.opacity = Math.min(1, d.opacity * (1 + dusk * .9)); o.material.size = d.size * (1 + dusk * .7); }
    if (denWindow && dusk > .02) { denWindow.getWorldPosition(windowGlow.position); windowGlow.position.addScaledVector(denWindow.getWorldDirection(out), .45); windowGlow.visible = true; windowGlow.material.opacity = dusk * (reduced ? .75 : .7 + .08 * Math.sin(time * 2.3)); } else windowGlow.visible = false;
    // puddles: gather while it rains, shrink and dry when it stops
    pudLevel = rain > .3 ? Math.min(1, pudLevel + dt / 25) : Math.max(0, pudLevel - dt / 140 * (wet > .2 ? .5 : 1.5));
    if (pudLevel > .1 && time > nextPud) { nextPud = time + .7; const free = puddles.find(p => !p.on); if (free) placePuddle(free, pos); }
    for (const p of puddles) { if (!p.on) continue; if (pudLevel <= 0 || Math.hypot(p.g.position.x - pos.x, p.g.position.z - pos.z) > 45) { p.on = false; p.g.visible = false; } }
    pudMat.opacity = .78 * Math.min(1, pudLevel * 1.6); pudShine.opacity = .3 * Math.min(1, pudLevel * 1.6) * (1 - rain * .6) * (1 - dusk * .5);
    for (const p of puddles) if (p.on) p.g.children[0].scale.setScalar(.5 + .5 * Math.min(1, pudLevel * 1.4));
  }
  return {update, get counts() { return {fireflies: flies.visible, puddles: puddles.filter(p => p.on).length}; }};
}
