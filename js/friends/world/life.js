/* Small moving life around Fuchs, wherever he is in the big world (it all travels with him, so it costs the
   same everywhere): leaves falling under the trees, butterflies, dragonflies over the water and little birds
   on the ground that fly up when he comes close, smoke from the picnic fire, ducks and a jumping fish on the beaver
   pond and sunbeams slanting through the trees. Everything is drawn from small pictures made here; about
   a dozen draw calls together. With reduced motion the leaves hang still and the animals stay put. */
import {THREE} from '../../scene/materials.js';

const TAU = Math.PI * 2;

export function createLife({scene, canvasTex, groundY, walkable, terrain, random, fires = [], shaftMat = null, onFlyUp = null}) {
  const r = (a, b) => a + (b - a) * random();
  function sprite(map, h, order = 4) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map, transparent: true, toneMapped: false, depthWrite: false, alphaTest: .02})); s.center.set(.5, .5); s.renderOrder = order; s.visible = false; s.userData.h = h; scene.add(s); return s; }
  const fit = (s, k = 1) => { const img = s.material.map.image; s.scale.set(s.userData.h * img.width / img.height * k, s.userData.h, 1); };
  // a free spot on walkable ground 8 to 16 m from Fuchs, preferably ahead of him
  function spotNear(pos, heading, from = 8, to = 16, test = walkable) { for (let k = 0; k < 10; k++) { const a = heading + r(-1.3, 1.3) + (k > 5 ? Math.PI : 0), d = r(from, to), x = pos.x + Math.sin(a) * d, z = pos.z + Math.cos(a) * d; if (test(x, z)) return [x, z]; } return null; }

  /* ---------- falling leaves ---------- */
  const FLIGHT = 1.9, LEAVES = 46, leafTex = canvasTex(64, 64, g => { g.translate(32, 32); g.rotate(-.6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -27); g.bezierCurveTo(21, -15, 19, 14, 0, 27); g.bezierCurveTo(-19, 14, -21, -15, 0, -27); g.fill(); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 25); g.stroke(); });
  const seeds = new Float32Array(LEAVES * 4); for (let i = 0; i < seeds.length; i++) seeds[i] = random();
  const leaves = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(LEAVES * 3), 3)).setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4)),
    new THREE.ShaderMaterial({uniforms: {uMap: {value: leafTex}, uTime: {value: 0}, uScale: {value: 600}, uCentre: {value: new THREE.Vector3()}, uAmount: {value: 0}, uSnow: {value: 0}},
      vertexShader: `attribute vec4 aSeed;uniform float uTime,uScale,uAmount,uSnow;uniform vec3 uCentre;varying float vShow,vTurn,vTint;
        void main(){const float H=8.5,S=30.;vec3 p;p.xz=uCentre.xz+mod(aSeed.xz*S-uCentre.xz+S*.5,S)-S*.5;
          float fall=mod(aSeed.y*H+uTime*(.5+.45*aSeed.w),H);p.y=uCentre.y+H-fall;
          p.x+=sin(uTime*(.8+aSeed.w)+aSeed.x*40.)*.7*(.25+fall/H);p.z+=cos(uTime*.65+aSeed.z*40.)*.45;
          vShow=smoothstep(0.,.8,fall)*smoothstep(H,H-.5,fall)*step(fract(aSeed.w*7.13),uAmount);vTurn=uTime*(1.2+2.2*aSeed.w)+aSeed.x*6.28;vTint=aSeed.z;
          vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(.34*uScale/-mv.z,44.)*mix(1.,.36,step(.5,uSnow));gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `uniform sampler2D uMap;uniform float uSnow;varying float vShow,vTurn,vTint;
        void main(){if(vShow<.5)discard;if(uSnow>.5){if(length(gl_PointCoord-.5)>.42)discard;gl_FragColor=vec4(1.);return;}vec2 c=gl_PointCoord-.5;float s=sin(vTurn),k=cos(vTurn);c=vec2(c.x*k-c.y*s,c.x*s+c.y*k);c.y/=max(.3,abs(cos(vTurn*.6)));vec2 uv=c+.5;
          if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)discard;vec4 t=texture2D(uMap,uv);if(t.a<.5)discard;
          vec3 col=vTint<.45?mix(vec3(.2,.42,.07),vec3(.36,.56,.1),vTint*2.2):vTint<.8?vec3(.72,.56,.08):vec3(.66,.3,.06);
          gl_FragColor=vec4(col*t.rgb*(.82+.3*abs(cos(vTurn*.6))),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}));
  leaves.name = 'falling leaves'; leaves.frustumCulled = false; scene.add(leaves);

  /* ---------- butterflies: a handful that stay in Fuchs' neighbourhood ---------- */
  const wingTex = ['#f29a3a', '#7fb6e8', '#f5d24a', '#f7f3e6', '#e98fb0'].map(c => canvasTex(64, 48, g => { g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(32 + s * 14, 16, 13, 12, s * .3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(32 + s * 11, 33, 9, 8, -s * .3, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.6)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(32 + s * 16, 13, 3, 0, TAU); g.fill(); } g.fillStyle = 'rgba(60,40,30,.5)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(32 + s * 12, 33, 2.4, 0, TAU); g.fill(); } g.fillStyle = '#4a3424'; g.fillRect(30, 8, 4, 32); }));
  const butterflies = wingTex.map((map, i) => ({s: sprite(map, .3), hx: 0, hz: 0, x: 0, z: 0, y: 1, phase: i * 1.7, flee: 0, placed: false}));

  /* ---------- dragonflies over brook and pond ---------- */
  const dragonTex = ['#3aa7c9', '#5fb04a', '#d9603a'].map(c => canvasTex(96, 48, g => { g.fillStyle = 'rgba(235,248,255,.62)'; for (const [x, y, a] of [[30, 14, -.25], [30, 34, .25], [58, 13, .2], [58, 35, -.2]]) { g.beginPath(); g.ellipse(x, y, 22, 6.5, a, 0, TAU); g.fill(); } g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(8, 24); g.lineTo(70, 24); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(76, 24, 7.5, 0, TAU); g.fill(); g.fillStyle = '#1d2a33'; g.beginPath(); g.arc(80, 21, 2.6, 0, TAU); g.fill(); }));
  const dragons = dragonTex.map((map, i) => ({s: sprite(map, .15), x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, tx: 0, ty: 0, tz: 0, t: 1, dur: 1, wait: i * .7, face: 1, flip: 1, on: false}));
  let water = null, nextWater = 0;
  function nearestWater(pos) { let best = 144, at = null; for (const s of terrain.streams) for (let i = 0; i <= s.N; i += 5) { const q = s.samples[i], d = (q.x - pos.x) ** 2 + (q.z - pos.z) ** 2; if (d < best) { best = d; at = [q.x, s.level[i], q.z]; } } return at; }

  /* ---------- little birds on the ground ---------- */
  const birdTex = [0, 1].map(up => canvasTex(64, 48, g => { g.fillStyle = '#8a6a4c'; g.beginPath(); g.ellipse(30, 28, 17, 12, -.15, 0, TAU); g.fill(); g.fillStyle = '#e9d6b8'; g.beginPath(); g.ellipse(33, 32, 11, 7, -.1, 0, TAU); g.fill();
    g.fillStyle = '#7a5a3e'; g.beginPath(); g.arc(46, 18, 9, 0, TAU); g.fill(); g.fillStyle = '#e3a13a'; g.beginPath(); g.moveTo(54, 16); g.lineTo(62, 19); g.lineTo(54, 22); g.fill(); g.fillStyle = '#1c120c'; g.beginPath(); g.arc(49, 16, 2, 0, TAU); g.fill();
    g.fillStyle = '#5e4630'; g.beginPath(); if (up) { g.moveTo(20, 24); g.quadraticCurveTo(22, 0, 38, 4); g.quadraticCurveTo(34, 18, 36, 26); } else { g.ellipse(27, 28, 12, 7, .35, 0, TAU); } g.fill(); g.beginPath(); g.moveTo(14, 26); g.lineTo(2, 22); g.lineTo(3, 31); g.fill(); }));
  const birds = [0, 1, 2].map(i => ({s: sprite(birdTex[0], .2, 3), state: 'wait', t: 1 + i * 1.5, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, hop: 0, face: 1}));
  let flockAt = null, heading = 0, last = null;

  /* ---------- smoke rising from the picnic place's fire ---------- */
  const SMOKE = 9, smokeTex = canvasTex(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.5, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const smoke = fires.length ? new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SMOKE * 3), 3)).setAttribute('aSeed', new THREE.Float32BufferAttribute(Array.from({length: SMOKE}, (_, k) => (k + random() * .6) / SMOKE), 1)),
    new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {uMap: {value: smokeTex}, uTime: {value: 0}, uScale: {value: 600}, uFire: {value: new THREE.Vector3(fires[0][0], groundY(fires[0][0], fires[0][1]) + .35, fires[0][1])}},
      vertexShader: 'attribute float aSeed;uniform float uTime,uScale;uniform vec3 uFire;varying float vAge;void main(){vAge=fract(aSeed+uTime*.085);vec3 p=uFire+vec3(sin(aSeed*40.+vAge*3.)*.22*vAge+vAge*vAge*.5,vAge*2.9,cos(aSeed*23.+vAge*2.)*.2*vAge);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=(.28+vAge*.95)*uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform sampler2D uMap;varying float vAge;void main(){float a=texture2D(uMap,gl_PointCoord).a*smoothstep(0.,.12,vAge)*(1.-vAge)*.34;gl_FragColor=vec4(vec3(.93,.92,.9),a);}'})) : null;
  // the flames: tongues that lick and flicker over the logs, and sparks that fly up and go out
  const FLAMES = 9, SPARKS = 10, flameTex = canvasTex(64, 64, g => { const q = g.createRadialGradient(32, 46, 2, 32, 40, 30); q.addColorStop(0, 'rgba(255,250,215,1)'); q.addColorStop(.3, 'rgba(255,214,90,.95)'); q.addColorStop(.62, 'rgba(255,128,36,.7)'); q.addColorStop(1, 'rgba(210,50,20,0)');
    g.fillStyle = q; g.beginPath(); g.moveTo(32, 1); g.bezierCurveTo(40, 18, 58, 30, 54, 46); g.bezierCurveTo(52, 60, 12, 60, 10, 46); g.bezierCurveTo(6, 30, 24, 18, 32, 1); g.fill(); });
  const flames = fires.length ? new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((FLAMES + SPARKS) * 3), 3)).setAttribute('aSeed', new THREE.Float32BufferAttribute(Array.from({length: FLAMES + SPARKS}, () => random()), 1)).setAttribute('aSpark', new THREE.Float32BufferAttribute(Array.from({length: FLAMES + SPARKS}, (_, k) => k < FLAMES ? 0 : 1), 1)),
    new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uMap: {value: flameTex}, uTime: {value: 0}, uScale: {value: 600}, uFire: {value: new THREE.Vector3(fires[0][0], groundY(fires[0][0], fires[0][1]), fires[0][1])}},
      vertexShader: `attribute float aSeed,aSpark;uniform float uTime,uScale;uniform vec3 uFire;varying float vGlow;
        void main(){float t=uTime*(1.5+aSeed)+aSeed*20.;vec3 p;float size;
          if(aSpark<.5){float tall=.5+.5*sin(t*3.1+sin(t*1.7)*2.);p=uFire+vec3(sin(aSeed*31.)*.13+sin(t*2.3)*.03,.18+aSeed*.14+tall*.08,cos(aSeed*17.)*.13+cos(t*1.9)*.03);size=.3+aSeed*.14+tall*.16;vGlow=.7+.3*sin(t*7.+aSeed*9.);}
          else{float age=fract(aSeed+uTime*(.35+aSeed*.3));p=uFire+vec3(sin(aSeed*50.+age*4.)*.3*age,.35+age*1.7,cos(aSeed*30.+age*3.)*.3*age);size=.05;vGlow=(1.-age)*1.6;}
          vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=size*uScale/-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: 'uniform sampler2D uMap;varying float vGlow;void main(){vec4 c=texture2D(uMap,vec2(gl_PointCoord.x,1.-gl_PointCoord.y));gl_FragColor=vec4(c.rgb*c.a*vGlow,1.);}'})) : null;
  if (flames) { flames.name = 'flames'; flames.frustumCulled = false; flames.renderOrder = 7; flames.visible = false; scene.add(flames); }
  if (smoke) { smoke.name = 'smoke'; smoke.frustumCulled = false; smoke.renderOrder = 6; smoke.visible = false; scene.add(smoke); }

  /* ---------- the beaver pond: two ducks swimming their rounds, and now and then a fish jumps ---------- */
  const pond = terrain.pools.find(q => q.id === 'pond'), pc = Math.cos(pond.rot), ps = Math.sin(pond.rot), onPond = (u, v) => [pond.x + u * pc - v * ps, pond.z + u * ps + v * pc];
  // Ducks are little models (a drake and a hen), built once from a dozen rounded shapes with painted colours.
  function duckModel(c) { const parts = [], add = (g, hex) => { g = g.toNonIndexed(); const col = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g); };
    const ball = (r2, sx, sy, sz, x, y, z, hex, rx = 0) => add(new THREE.SphereGeometry(r2, 14, 10).scale(sx, sy, sz).rotateX(rx).translate(x, y, z), hex);
    ball(.16, .88, .72, 1.4, 0, .05, 0, c.body); ball(.125, .85, .8, .85, 0, .06, .15, c.breast); ball(.075, .75, .5, 1.5, 0, .13, -.24, c.tail, .45);
    for (const s of [-1, 1]) ball(.13, .38, .58, 1.15, s * .11, .1, -.03, c.wing, -.08);
    add(new THREE.CylinderGeometry(.045, .055, .14, 10).rotateX(.25).translate(0, .18, .16), c.head); if (c.ring) add(new THREE.TorusGeometry(.052, .014, 6, 14).rotateX(Math.PI / 2 + .25).translate(0, .14, .15), c.ring);
    ball(.078, 1, .95, 1.05, 0, .265, .19, c.head); ball(.05, .9, .42, 1.5, 0, .25, .275, c.beak);
    for (const s of [-1, 1]) ball(.013, 1, 1, 1, s * .052, .285, .225, '#14100c');
    const g = new THREE.BufferGeometry(); for (const name of ['position', 'normal', 'color']) { const n = parts.reduce((t, q) => t + q.attributes[name].array.length, 0), a = new Float32Array(n); let o = 0; for (const q of parts) { a.set(q.attributes[name].array, o); o += q.attributes[name].array.length; } g.setAttribute(name, new THREE.BufferAttribute(a, 3)); }
    parts.forEach(q => q.dispose()); return g; }
  const duckMat = new THREE.MeshLambertMaterial({vertexColors: true});
  const duckLooks = [{body: '#b9b1a4', breast: '#7d4c32', tail: '#2c2722', wing: '#8f8272', head: '#2f6f4c', ring: '#f3f0e8', beak: '#e9ab2e'}, {body: '#a98562', breast: '#b9946f', tail: '#6e5238', wing: '#8a6a48', head: '#9c7854', ring: null, beak: '#d98d2a'}];
  const solid = s => { Object.assign(s.material, {transparent: false, alphaTest: .5, depthWrite: true}); return s; };   // a cut-out that the blended water, drawn later, cannot cover
  const ducks = duckLooks.map((look, i) => { const m = new THREE.Mesh(duckModel(look), duckMat); m.name = 'duck'; m.scale.setScalar(i ? 1.45 : 1.6); m.visible = false; scene.add(m); return {m, a: i * 2.4, k: i ? .34 : .5, speed: i ? .075 : .06}; });
  const fishTex = canvasTex(64, 32, g => { g.fillStyle = '#4aa0b4'; g.beginPath(); g.ellipse(34, 16, 20, 10, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(16, 16); g.lineTo(2, 5); g.lineTo(2, 27); g.fill(); g.fillStyle = '#e8f0e4'; g.beginPath(); g.ellipse(36, 20, 15, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#14100c'; g.beginPath(); g.arc(47, 13, 2, 0, TAU); g.fill(); });
  const fish = {s: solid(sprite(fishTex, .2, 4)), t: -1, next: 4, from: [0, 0], to: [0, 0]};
  const ringTex = canvasTex(64, 64, g => { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 26, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, 17, 0, TAU); g.stroke(); });
  const rings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({map: ringTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0})); m.visible = false; m.renderOrder = 9; scene.add(m); return {m, t: -1}; });
  const splash = (k, x, z) => { rings[k].t = 0; rings[k].m.position.set(x, pond.level + .03, z); };   // the ring travels out and rocks a duck it passes (below)

  /* ---------- small creatures on the ground: snails, ladybirds and little frogs near the water ---------- */
  // Drawn small, from the side; they live a few metres from Fuchs, move in their own way (the snail creeps, the
  // ladybird scurries and stops, the frog hops) and move off when he steps close. They hide in the rain and at dusk.
  const snailTex = canvasTex(64, 40, g => { g.fillStyle = '#c9b48a'; g.beginPath(); g.moveTo(4, 34); g.quadraticCurveTo(30, 30, 60, 34); g.quadraticCurveTo(62, 26, 54, 24); g.lineTo(10, 30); g.fill(); g.strokeStyle = '#a89470'; g.lineWidth = 2; g.beginPath(); g.moveTo(56, 25); g.lineTo(60, 14); g.moveTo(52, 25); g.lineTo(53, 15); g.stroke();
    const sh = g.createRadialGradient(26, 18, 2, 26, 20, 16); sh.addColorStop(0, '#e2a65a'); sh.addColorStop(1, '#8a5530'); g.fillStyle = sh; g.beginPath(); g.arc(26, 20, 14, 0, TAU); g.fill(); g.strokeStyle = '#5e3a20'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 40; k++) { const a = k * .38, rr = 12 - k * .28; g.lineTo(26 + Math.cos(a) * rr, 20 + Math.sin(a) * rr); } g.stroke(); });
  const bugTex = canvasTex(40, 32, g => { g.fillStyle = '#1e1a16'; g.beginPath(); g.arc(30, 18, 5, 0, TAU); g.fill(); g.fillStyle = '#d33a2a'; g.beginPath(); g.ellipse(18, 18, 13, 10, 0, 0, TAU); g.fill(); g.strokeStyle = '#1e1a16'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(18, 8); g.lineTo(18, 28); g.stroke(); g.fillStyle = '#1e1a16'; for (const [x, y] of [[12, 13], [24, 14], [13, 23], [23, 23]]) { g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(14, 12, 2, 0, TAU); g.fill(); });
  const frogTex = canvasTex(56, 44, g => { g.fillStyle = '#4f8a34'; g.beginPath(); g.ellipse(26, 28, 18, 12, -.15, 0, TAU); g.fill(); g.beginPath(); g.ellipse(14, 34, 10, 6, .4, 0, TAU); g.fill(); g.fillStyle = '#7fb24a'; g.beginPath(); g.ellipse(30, 32, 12, 6, -.1, 0, TAU); g.fill();
    g.fillStyle = '#4f8a34'; g.beginPath(); g.arc(38, 17, 6, 0, TAU); g.fill(); g.fillStyle = '#f4f0d0'; g.beginPath(); g.arc(39, 15, 3.4, 0, TAU); g.fill(); g.fillStyle = '#14100c'; g.beginPath(); g.arc(40, 15, 1.8, 0, TAU); g.fill(); g.strokeStyle = '#2f5a24'; g.lineWidth = 1.5; g.beginPath(); g.arc(44, 26, 5, .2, 1.4); g.stroke(); });
  const critters = [['snail', snailTex, .26], ['snail', snailTex, .23], ['bug', bugTex, .15], ['bug', bugTex, .14], ['frog', frogTex, .3], ['frog', frogTex, .27]].map(([kind, map, h]) => ({kind, s: solid(sprite(map, h, 3)), on: false, x: 0, z: 0, y: 0, vx: 0, vz: 0, t: 0, hop: -1, face: 1}));
  // the snail's house and the snail are two pictures: when a finger or Fuchs comes near, only the house is left (the body draws itself in)
  const shellTex = canvasTex(64, 40, g => { const sh = g.createRadialGradient(26, 18, 2, 26, 20, 16); sh.addColorStop(0, '#e2a65a'); sh.addColorStop(1, '#8a5530'); g.fillStyle = sh; g.beginPath(); g.arc(26, 20, 14, 0, TAU); g.fill(); g.strokeStyle = '#5e3a20'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 40; k++) { const a = k * .38, rr = 12 - k * .28; g.lineTo(26 + Math.cos(a) * rr, 20 + Math.sin(a) * rr); } g.stroke(); });
  const footTex = canvasTex(64, 40, g => { g.fillStyle = '#c9b48a'; g.beginPath(); g.moveTo(4, 34); g.quadraticCurveTo(30, 30, 60, 34); g.quadraticCurveTo(62, 26, 54, 24); g.lineTo(10, 30); g.fill(); g.strokeStyle = '#a89470'; g.lineWidth = 2; g.beginPath(); g.moveTo(56, 25); g.lineTo(60, 14); g.moveTo(52, 25); g.lineTo(53, 15); g.stroke(); });
  // the ladybird with its wings out, seen in flight
  const wingsTex = canvasTex(64, 48, g => { g.fillStyle = 'rgba(225,232,238,.95)'; for (const [x, y, a] of [[20, 15, .5], [36, 13, -.1]]) { g.beginPath(); g.ellipse(x, y, 14, 6, a, 0, TAU); g.fill(); } g.fillStyle = '#1e1a16'; g.beginPath(); g.ellipse(32, 30, 13, 7, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(45, 29, 5, 0, TAU); g.fill(); g.fillStyle = '#d33a2a'; for (const [x, y, a] of [[24, 20, .9], [38, 18, -.7]]) { g.beginPath(); g.ellipse(x, y, 11, 6, a, 0, TAU); g.fill(); } g.fillStyle = '#1e1a16'; for (const [x, y] of [[21, 18], [27, 23], [39, 16]]) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); } });
  for (const c of critters) if (c.kind === 'snail') { c.s.material.map = shellTex; c.foot = solid(sprite(footTex, c.s.userData.h, 2)); c.out = 1; c.hide = 0; }
  const nearWet = (x, z) => { const s0 = terrain.site(x, z); return (s0.sd - s0.sw / 2 < 2.5 && s0.sd - s0.sw / 2 > .4) || (s0.still === s0.still && s0.h - s0.still > .05 && s0.h - s0.still < .5); };

  /* ---------- sunbeams through the trees, wherever Fuchs walks in the wood ---------- */
  const BEAMS = 9, beamPos = new Float32Array(BEAMS * 18), beamUv = new Float32Array(BEAMS * 12), quad = [[-.5, -.5, 0, 0], [.5, -.5, 1, 0], [.5, .5, 1, 1], [-.5, -.5, 0, 0], [.5, .5, 1, 1], [-.5, .5, 0, 1]];
  for (let b = 0; b < BEAMS; b++) quad.forEach((q, i) => { beamUv[b * 12 + i * 2] = q[2]; beamUv[b * 12 + i * 2 + 1] = q[3]; });
  const beams = shaftMat ? new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(beamPos, 3)).setAttribute('uv', new THREE.BufferAttribute(beamUv, 2)), shaftMat) : null;
  if (beams) { beams.name = 'sunbeams'; beams.frustumCulled = false; beams.renderOrder = 4; scene.add(beams); }
  let beamCell = null; const bm = {}, hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }, turn = new THREE.Matrix4(), v3 = new THREE.Vector3();
  function placeBeams(pos) { const C = 15, ci = Math.round(pos.x / C), cj = Math.round(pos.z / C), key = ci + ',' + cj; if (key === beamCell) return; beamCell = key;
    const found = []; for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) { if (hash(i, j) > .66) continue; const x = (i + hash(j, i) - .5) * C, z = (j + hash(i + 7, j) - .5) * C; if (Math.hypot(x, z + 12) < 34) continue;   // the den has its own
      const b = terrain.biome(x, z, bm); if (b.meadow > .3 || b.swamp > .3 || b.rock > .3) continue; found.push([x, z, 2.2 + hash(i, j + 3) * 2.2, Math.hypot(x - pos.x, z - pos.z)]); }
    found.sort((a, b) => a[3] - b[3]);
    for (let b = 0; b < BEAMS; b++) { const f = found[b]; if (!f) { beamPos.fill(0, b * 18, b * 18 + 18); continue; }
      turn.makeRotationY(.5).multiply(new THREE.Matrix4().makeRotationZ(.48)); const y = groundY(f[0], f[1]) + 9;
      quad.forEach((q, i) => { v3.set(q[0] * f[2], q[1] * 22, 0).applyMatrix4(turn); beamPos.set([v3.x + f[0], v3.y + y, v3.z + f[1]], b * 18 + i * 3); }); }
    beams.geometry.attributes.position.needsUpdate = true; }

  function update(dt, time, pos, {reduced = false, rain = 0, snow = 0, trees = 1, meadow = 0, height = 800, fov = 42, clear = null, eye = null} = {}) {
    const gy = groundY(pos.x, pos.z), room = (x, y, z) => eye ? THREE.MathUtils.clamp(Math.hypot(x - eye.x, y - eye.y, z - eye.z) - 2.2, 0, 1) : 1;   // none right before the camera of a scene
    if (last) { const dx = pos.x - last.x, dz = pos.z - last.z; if (dx * dx + dz * dz > 1e-5) heading = Math.atan2(dx, dz); } last = {x: pos.x, z: pos.z};
    // leaves
    const u = leaves.material.uniforms; if (!reduced) u.uTime.value = time; u.uCentre.value.set(pos.x, gy, pos.z); u.uSnow.value = snow > .5 ? 1 : 0; u.uAmount.value += (Math.min(1, Math.max(trees * 1.1, snow)) - u.uAmount.value) * Math.min(1, dt * .5);   // on the peak the leaves are snowflakes
    u.uScale.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));
    // butterflies: any that Fuchs has left behind settle somewhere new near him
    const shelter = rain > .25 || snow > .3;   // in the rain the butterflies, dragonflies and little birds take shelter
    for (const b of butterflies) { if (shelter) { b.s.visible = false; b.placed = false; continue; }
      if (!b.placed || Math.hypot(b.hx - pos.x, b.hz - pos.z) > 24) { const p = spotNear(pos, heading, b.placed ? 12 : 3, b.placed ? 18 : 12, () => true); b.hx = b.x = p[0]; b.hz = b.z = p[1]; b.placed = true; fit(b.s); }
      const t = time * .55 + b.phase, d = Math.hypot(b.x - pos.x, b.z - pos.z); if (d < 2.2) b.flee = 1.2; b.flee = Math.max(0, b.flee - dt);
      if (!reduced) { const tx = b.hx + Math.sin(t) * 2.4 + (b.flee ? (b.x - pos.x) / (d || 1) * 3 : 0), tz = b.hz + Math.cos(t * 1.3) * 1.8 + (b.flee ? (b.z - pos.z) / (d || 1) * 3 : 0), k = Math.min(1, dt * (b.flee ? 2.5 : .8)); b.x += (tx - b.x) * k; b.z += (tz - b.z) * k; }
      b.y = groundY(b.x, b.z) + 1 + Math.sin(t * 2.3) * .35 + (b.flee ? .8 : 0) - meadow * .2;
      const k = room(b.x, b.y, b.z); b.s.visible = k > 0; b.s.position.set(b.x, b.y, b.z); const flap = reduced ? 1 : .25 + Math.abs(Math.cos(time * 14 + b.phase)) * .75; b.s.scale.set(.4 * flap * k, .3 * k, 1);
    }
    // dragonflies over the closest water: hover with a gentle drift, then glide along a soft curve to a new spot
    // (eased start and stop, no jumping back and forth); they turn round only before a glide, quickly but smoothly
    if (time > nextWater) { water = nearestWater(pos); nextWater = time + 1; }
    for (const d of dragons) {
      if (!water || shelter) { d.s.visible = d.on = false; continue; }
      if (!d.on || Math.hypot(d.x - water[0], d.z - water[2]) > 9) { d.x = d.fx = d.tx = water[0] + r(-1.5, 1.5); d.z = d.fz = d.tz = water[2] + r(-1.5, 1.5); d.y = d.fy = d.ty = water[1] + r(.35, .9); d.t = 1; d.on = true; fit(d.s); }
      if (!reduced) {
        if (d.t >= 1 && (d.wait -= dt) < 0) { d.fx = d.x; d.fy = d.y; d.fz = d.z; const a = r(0, TAU), far = r(.9, 2.4);
          d.tx = THREE.MathUtils.clamp(d.x + Math.sin(a) * far, water[0] - 2.8, water[0] + 2.8); d.tz = THREE.MathUtils.clamp(d.z + Math.cos(a) * far, water[2] - 2.8, water[2] + 2.8); d.ty = Math.max(water[1], groundY(d.tx, d.tz)) + r(.35, .95);
          d.t = 0; d.dur = .55 + Math.hypot(d.tx - d.x, d.tz - d.z) * .28; d.bend = r(-.6, .6); d.wait = r(1.2, 3.2); if (Math.abs(d.tx - d.x) > .25) d.face = d.tx < d.x ? -1 : 1; }
        if (d.t < 1) { d.t = Math.min(1, d.t + dt / d.dur); const e = d.t * d.t * (3 - 2 * d.t), side = Math.sin(d.t * Math.PI) * d.bend, ox = d.tz - d.fz, oz = -(d.tx - d.fx);
          d.x = d.fx + (d.tx - d.fx) * e + ox * side * .3; d.y = d.fy + (d.ty - d.fy) * e; d.z = d.fz + (d.tz - d.fz) * e + oz * side * .3; }
        d.flip += (d.face - d.flip) * Math.min(1, dt * 9); }
      const hover = reduced ? 0 : 1 - Math.sin(Math.min(1, d.t) * Math.PI);
      const k = room(d.x, d.y, d.z); d.s.visible = k > 0; d.s.position.set(d.x + hover * Math.sin(time * 1.3 + d.wait * 9) * .05, d.y + hover * Math.sin(time * 2.1 + d.tx) * .04, d.z + hover * Math.cos(time * 1.1 + d.tz) * .04);
      const h = d.s.userData.h * k, img = d.s.material.map.image; d.s.material.rotation = 0; d.s.scale.set(h * img.width / img.height * (Math.abs(d.flip) < .15 ? .15 * Math.sign(d.flip || 1) : d.flip), h, 1);
    }
    if (flames) { flames.visible = Math.hypot(fires[0][0] - pos.x, fires[0][1] - pos.z) < 40; if (!reduced) flames.material.uniforms.uTime.value = time; flames.material.uniforms.uScale.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2))); }
    if (smoke) { smoke.visible = Math.hypot(fires[0][0] - pos.x, fires[0][1] - pos.z) < 40; if (!reduced) smoke.material.uniforms.uTime.value = time; smoke.material.uniforms.uScale.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2))); }
    // the pond: ducks swim their rounds; a fish jumps now and then (only when Fuchs is near enough to see it)
    { const nearPond = Math.hypot(pos.x - pond.x, pos.z - pond.z) < 38;
      for (const d of ducks) { d.m.visible = nearPond; if (!nearPond) continue; if (!reduced) d.a += dt * d.speed;
        const [x, z] = onPond(Math.cos(d.a) * pond.rx * d.k, Math.sin(d.a) * pond.rz * d.k), [x2, z2] = onPond(Math.cos(d.a + .05) * pond.rx * d.k, Math.sin(d.a + .05) * pond.rz * d.k), t = reduced ? 0 : time;
        // they paddle along, bob a little, and now and then dip their heads
        // a ripple from the jumping fish rocks the duck as it passes under her
        for (const g of rings) if (g.t >= 0) { const rr = (.3 + g.t * 2.6) * .5, dd = Math.hypot(x - g.m.position.x, z - g.m.position.z); if (Math.abs(dd - rr) < .35) d.rock = Math.max(d.rock || 0, 1 - g.t); }
        d.rock = (d.rock || 0) * Math.exp(-dt * 1.4); const rock = reduced ? 0 : d.rock;
        const dip = Math.max(0, Math.sin(t * .31 + d.a * 3) - .94) * 14; d.m.position.set(x, pond.level + .03 + Math.sin(t * 2 + d.a * 9) * .012 + rock * .045 * Math.sin(time * 7), z); d.m.rotation.set(dip + rock * .18 * Math.sin(time * 6 + 1), Math.atan2(x2 - x, z2 - z), Math.sin(t * 2.6 + d.a * 5) * .05 + rock * .3 * Math.sin(time * 7), 'YXZ'); }
      // the fish often jumps near a duck, whom its ripple then rocks
      if (nearPond && !reduced && fish.t < 0 && (fish.next -= dt) < 0) { const a = r(0, TAU), k = r(.1, .45), duck = random() < .5 ? ducks[random() < .5 ? 0 : 1].m.position : null; fish.from = duck ? [duck.x + r(-1.1, 1.1), duck.z + r(-1.1, 1.1)] : onPond(Math.cos(a) * pond.rx * k, Math.sin(a) * pond.rz * k); const b = r(0, TAU); fish.to = [fish.from[0] + Math.cos(b) * .9, fish.from[1] + Math.sin(b) * .9]; fish.t = 0; fish.next = r(5, 12); splash(0, ...fish.from); fit(fish.s); }
      if (fish.t >= 0) { fish.t += dt / .8; const u = fish.t, x = fish.from[0] + (fish.to[0] - fish.from[0]) * u, z = fish.from[1] + (fish.to[1] - fish.from[1]) * u, right = fish.to[0] >= fish.from[0] ? 1 : -1;
        fish.s.visible = u < 1; fish.s.position.set(x, pond.level + Math.sin(u * Math.PI) * .6, z); fish.s.scale.set(.4 * right, .2, 1); fish.s.material.rotation = right * Math.cos(u * Math.PI) * 1.1;
        if (u >= 1) { fish.t = -1; splash(1, ...fish.to); } }
      for (const g of rings) { if (g.t < 0) { g.m.visible = false; continue; } g.t += dt / 1.3; g.m.visible = true; g.m.scale.setScalar(.3 + g.t * 2.6); g.m.material.opacity = Math.max(0, .75 * (1 - g.t)); if (g.t >= 1) g.t = -1; } }
    if (beams) placeBeams(pos);
    // small creatures: placed a few metres from Fuchs, moving in their own way; they hide in the rain and at dusk
    for (const c of critters) {
      if (c.foot) c.foot.visible = false;
      if (shelter || reduced && !c.on) { c.s.visible = c.on = false; continue; }
      if (clear && c.on && Math.hypot(c.x - clear[0], c.z - clear[1]) < clear[2] + .4) { c.s.visible = c.on = false; continue; }   // somebody has set something up there
      if (!c.on || Math.hypot(c.x - pos.x, c.z - pos.z) > 16) { const p = spotNear(pos, (random() - .5) * 2.2, 2.5, 6.5, (x, z) => walkable(x, z) && !terrain.onCrossing(x, z) && !(clear && Math.hypot(x - clear[0], z - clear[1]) < clear[2] + 1) && (c.kind === 'frog' ? nearWet(x, z) : terrain.biome(x, z, bm).meadow < .8 && bm.snow < .1));
        if (!p) { c.s.visible = c.on = false; continue; } c.x = p[0]; c.z = p[1]; c.on = true; c.t = r(.5, 3); c.hop = -1; fit(c.s); }
      const d = Math.hypot(c.x - pos.x, c.z - pos.z), away = Math.atan2(c.x - pos.x, c.z - pos.z), base = groundY(c.x, c.z);
      if (!reduced) { c.t -= dt;
        if (c.kind === 'snail') { c.hide = Math.max(d < 1 ? .8 : 0, c.hide - dt); c.out += THREE.MathUtils.clamp((c.hide > 0 ? 0 : 1) - c.out, -dt * 5, dt * .9); if (c.t < 0) { const a = r(0, TAU); c.vx = Math.sin(a) * .035; c.vz = Math.cos(a) * .035; c.t = r(4, 9); } }
        else if (c.fly > 0) { c.fly = Math.max(0, c.fly - dt); }
        else if (c.kind === 'bug') { if (d < 1.4) { c.vx = Math.sin(away) * .5; c.vz = Math.cos(away) * .5; c.t = .6; } else if (c.t < 0) { const go = random() < .55, a = r(0, TAU); c.vx = go ? Math.sin(a) * .22 : 0; c.vz = go ? Math.cos(a) * .22 : 0; c.t = r(.4, 1.6); } }
        else if (c.hop < 0 && (d < 2.2 || c.t < 0)) { const a = d < 2.2 ? away + r(-.5, .5) : r(0, TAU), l = d < 2.2 ? r(.7, 1.1) : r(.3, .6); c.hop = 0; c.vx = Math.sin(a) * l / .45; c.vz = Math.cos(a) * l / .45; c.t = r(2, 5); }
        const slow = c.kind === 'snail' ? Math.max(0, c.out * 2 - 1) : 1; let nx = c.x + c.vx * dt * slow, nz = c.z + c.vz * dt * slow;
        if (c.kind === 'frog') { if (c.hop >= 0) { c.hop += dt / .45; if (c.hop >= 1) c.hop = -1; } else { nx = c.x; nz = c.z; } }
        if (c.fly > 0 || walkable(nx, nz)) { c.x = nx; c.z = nz; } else { c.vx = -c.vx; c.vz = -c.vz; }
        if (Math.abs(c.vx) > .01) c.face = c.vx < 0 ? -1 : 1; }
      c.y = base + c.s.userData.h * .45 + (c.kind === 'frog' && c.hop >= 0 ? Math.sin(c.hop * Math.PI) * .22 : 0) + (c.fly > 0 ? Math.sin(Math.min(1, (FLIGHT - c.fly) / FLIGHT) ** .7 * Math.PI) * .95 : 0);
      c.s.visible = true; c.s.position.set(c.x, c.y, c.z); const h = c.s.userData.h, img = c.s.material.map.image; c.s.scale.set(h * img.width / img.height * c.face, h, 1);
      if (c.kind === 'bug') { const up = c.fly > 0; if (up !== !!c.up) { c.up = up; c.s.material.map = up ? wingsTex : bugTex; } if (up) c.s.scale.set(h * 1.9 * c.face, h * 1.42 * (.86 + .14 * Math.cos(time * 60)), 1); }
      if (c.foot) { const k = .12 + .88 * c.out, w = h * 1.6; c.foot.visible = c.out > .02; c.foot.position.set(c.x - .094 * w * c.face * (1 - k), c.y - h * .3 * (1 - k), c.z); c.foot.scale.set(w * c.face * k, h * (.4 + .6 * c.out), 1); c.s.position.y -= h * .1 * (1 - c.out); } }
    // little birds: a few hop about together ahead of Fuchs and fly off when he is close
    if (!flockAt && !reduced && !shelter && birds.every(b => b.state === 'wait' && b.t <= 0)) { flockAt = spotNear(pos, heading, 9, 15, (x, z) => walkable(x, z) && !terrain.onCrossing(x, z)); if (flockAt) for (const b of birds) { b.told = birds.indexOf(b) > 0; b.state = 'ground'; b.x = flockAt[0] + r(-.9, .9); b.z = flockAt[1] + r(-.9, .9); b.y = groundY(b.x, b.z) + .1; b.t = r(.3, 1.5); b.s.material.map = birdTex[0]; fit(b.s); } }
    for (const b of birds) {
      b.t -= dt; const d = Math.hypot(b.x - pos.x, b.z - pos.z);
      if (b.state === 'ground') { const base = groundY(b.x, b.z) + .1;
        if (d < 3.4 || d > 30 || b.startled) { b.startled = false; if (d < 3.4 && !b.told) { b.told = true; onFlyUp?.(b.x, b.z); } b.state = 'fly'; b.t = 2.6; const a = Math.atan2(b.x - pos.x, b.z - pos.z) + r(-.5, .5); b.vx = Math.sin(a) * r(3, 4.5); b.vz = Math.cos(a) * r(3, 4.5); b.vy = r(2.2, 3.2); b.face = b.vx < 0 ? -1 : 1; if (d > 30) { b.state = 'wait'; b.t = 0; b.s.visible = false; flockAt = null; continue; } }
        else { if (b.t < 0) { b.t = r(.6, 2.4); b.hop = .22; const a = r(0, TAU); b.vx = Math.sin(a) * .9; b.vz = Math.cos(a) * .9; b.face = b.vx < 0 ? -1 : 1; }
          if (b.hop > 0) { b.hop -= dt; const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt; if (walkable(nx, nz)) { b.x = nx; b.z = nz; } b.y = base + Math.sin((1 - b.hop / .22) * Math.PI) * .09; } else b.y = base + (Math.sin(time * 5 + b.x * 9) > .86 ? -.025 : 0); }
      } else if (b.state === 'fly') { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.s.material.map = birdTex[Math.floor(time * 11) % 2]; if (b.t < 0) { b.state = 'wait'; b.t = r(5, 11); b.s.visible = false; flockAt = null; } }
      if (b.state !== 'wait') { b.s.visible = true; b.s.position.set(b.x, b.y, b.z); const k = b.state === 'fly' ? Math.max(.2, b.t / 2.6) : 1; b.s.scale.set(b.s.userData.h * 64 / 48 * b.face * k, b.s.userData.h * k, 1); }
    }
  }
  /** A finger along `ray`: the small animal under it answers. `finger(d)`: how wide a finger is at that distance (m). True when one did and Fuchs should leave it its time. */
  function tap(ray, finger) {
    let best = null, bd = 1; const test = (o, y, size, what) => { v3.set(o.x, y, o.z); const away = v3.distanceTo(ray.origin); if (away > 26) return; const d = ray.distanceToPoint(v3) / Math.max(size, finger(away) * .75); if (d < bd) { bd = d; best = [what, o]; } };
    for (const c of critters) if (c.on) test(c, c.y, c.s.userData.h * .7, c.kind); for (const b of butterflies) if (b.placed && b.s.visible) test(b, b.y, .2, 'butterfly'); for (const b of birds) if (b.state === 'ground') test(b, b.y, .16, 'bird');
    if (!best) return false; const [what, o] = best, a = r(0, TAU);
    if (what === 'snail') { o.hide = 2.2; return true; }
    if (what === 'bug') { if (o.fly > 0) return true; for (let k = 0; k < 12; k++) { const b = a + k * .52, x = o.x + Math.sin(b) * 2.4, z = o.z + Math.cos(b) * 2.4; if (walkable(x, z)) { o.vx = Math.sin(b) * 2.4 / FLIGHT; o.vz = Math.cos(b) * 2.4 / FLIGHT; break; } } o.fly = FLIGHT; o.t = r(.4, 1.6); return true; }
    if (what === 'frog') { if (o.hop < 0) o.t = 0; return true; }
    if (what === 'bird') { for (const b of birds) if (b.state === 'ground') b.startled = true; return true; }
    o.flee = 1.6; return false;   // (a butterfly only flutters off: behind it the finger means the ground)
  }
  return {update, tap, creatures: {critters, butterflies, birds}, get counts() { return {leaves: LEAVES, butterflies: butterflies.length, dragonflies: dragons.filter(d => d.on).length, birds: birds.filter(b => b.state !== 'wait').length}; }};
}
