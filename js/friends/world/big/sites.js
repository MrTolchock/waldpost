/* Landmark sites of the big world: one-off objects built when Fuchs comes near (the streamer asks
   for a site's steps once). The den tree, the arched bridge and the log come from world/landmarks.js;
   stepping stones, the swamp's boardwalk, the waterfall and the friends' props are built here; the beaver's dam,
   lodge and felled trees in beaver.js, the cave in cave.js, the badger's sett in sett.js. */
import {THREE} from '../../../scene/materials.js';
import {rng} from '../noise.js';
import {TAU, lerp, sstep} from '../noise.js';
import {Buffer, templates} from '../tiles.js';
import {canvasTex} from '../textures.js';
import {stony} from './tiles.js';
import {waterMaterial} from './water.js';
import {landmarkSteps} from '../landmarks.js';
import {wonderSteps} from './wonders.js';
import {caveSteps} from './cave.js';
import {beaverSteps} from './beaver.js';
import {settSteps} from './sett.js';
import {mountainSteps} from './mountain.js';
import {christmasSteps} from './christmas.js';

/** Give a geometry one colour (the materials multiply their texture by it). */
function tinted(g, r, gr, b) { const c = new Float32Array(g.attributes.position.count * 3); for (let k = 0; k < c.length; k += 3) { c[k] = r; c[k + 1] = gr; c[k + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }

/** Pixels per metre at one metre's distance, for points drawn by their own shaders (forest3d.js). */
export const sprayScale = {value: 700};
export function siteSteps(site, look, world, group, out) {
  if (site.kind) return wonderSteps(site, look, world, group);
  const T = world.terrain, L = world.layout, M = look.M, R = rng(site.x * 31 + site.z);
  // the home builders expect a region: give them the parts they read
  const asRegion = landmarks => ({seed: 20261109, origin: [0, 0], ground: T.ground, deck: T.deck, home: L.DEN, crossings: T.crossings, landmarks, brook: null});
  const mesh = (buf, material, name, cast = true) => { const g = buf.geometry(); if (!g) return; const m = new THREE.Mesh(g, material); m.name = name; m.castShadow = cast && M.shadows; m.receiveShadow = M.shadows; group.add(m); };
  const near = c => Math.hypot((c.a[0] + c.b[0]) / 2 - site.x, (c.a[1] + c.b[1]) / 2 - site.z) < site.r;
  const add = (buf, g, r = 1, gr = r, b = r) => { buf.addGeometry(tinted(g, r, gr, b)); g.dispose(); };

  if (site.id === 'home') return [...landmarkSteps(asRegion(['homeTree', 'bridge']), look, world, group, out), ...christmasSteps(look, world, group, out)];   // in December the Tannenbaum beside the den
  if (site.id === 'mountain') return mountainSteps(site, look, world, group, out);
  const steps = [];
  if (site.id === 'swamp') {
    steps.push(...landmarkSteps(asRegion(['logBridge']), look, world, group, out));
    steps.push(() => { // the boardwalk: planks on posts
      const wood = new Buffer();
      for (const c of T.crossings.filter(k => k.kind === 'planks')) {
        const dx = c.b[0] - c.a[0], dz = c.b[1] - c.a[1], len = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz), n = Math.round(len / .34);
        for (let k = 0; k <= n; k++) { const t = k / n, x = c.a[0] + dx * t, z = c.a[1] + dz * t, v = .82 + R() * .3; add(wood, new THREE.BoxGeometry(c.width + .1 + R() * .12, .07, .28).rotateY(yaw + (R() - .5) * .08).translate(x, c.y - .035 + (R() - .5) * .02, z), v, v, v); }
        for (let k = 0; k <= Math.ceil(len / 2.2); k++) { const t = k / Math.ceil(len / 2.2), x = c.a[0] + dx * t, z = c.a[1] + dz * t; for (const s of [-1, 1]) add(wood, new THREE.CylinderGeometry(.07, .08, 1.5, 6).translate(x + dz / len * s * c.width * .5, c.y - .6, z - dx / len * s * c.width * .5), .7, .66, .6); }
      }
      mesh(wood, M.wood, 'boardwalk');
    });
  }
  if (site.id === 'swamp') steps.push(() => { // mist over the pools, fireflies among the reeds
    const S = T.swamp, soft = canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(240,250,235,.6)'); r.addColorStop(1, 'rgba(240,250,235,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
    const mist = [], glow = [];
    for (let k = 0; k < 400 && mist.length < 46 * 3; k++) { const x = S.x + (R() * 2 - 1) * S.rx, z = S.z + (R() * 2 - 1) * S.rz; if (T.stillDepth(x, z) > .1) mist.push(x, S.level + .5 + R() * .7, z); }
    for (let k = 0; k < 400 && glow.length < 40 * 3; k++) { const x = S.x + (R() * 2 - 1) * S.rx, z = S.z + (R() * 2 - 1) * S.rz; if (T.swampMask(x, z) > .3) glow.push(x, Math.max(T.ground(x, z), S.level) + .4 + R() * 1.3, z); }
    const points = (arr, mat, name) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); const p = new THREE.Points(g, mat); p.name = name; p.renderOrder = 4; group.add(p); return p; };
    out.mist = points(mist, new THREE.PointsMaterial({map: soft, size: 6.5, transparent: true, opacity: .26, depthWrite: false}), 'swamp mist');
    out.glow = points(glow, new THREE.PointsMaterial({map: look.T.glow, size: .42, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: '#d8ff9a'}), 'swamp fireflies');
  });
  if (site.id === 'falls') steps.push(() => { // stepping stones across the upper brook: round, flat-topped stones, their tops at the crossing's height
    const stones = new Buffer(), tp = templates();
    for (const c of T.crossings.filter(k => k.kind === 'stones')) { const n = 4; for (let k = 0; k <= n; k++) { const t = k / n, x = c.a[0] + (c.b[0] - c.a[0]) * t + (R() - .5) * .12, z = c.a[1] + (c.b[1] - c.a[1]) * t + (R() - .5) * .12, v = .85 + R() * .2, r = .4 + R() * .08; stones.add(tp.bigStone, {x, y: c.y - .25, z, ry: k * 1.9 + x, sx: r, sy: .4, sz: r * .92, c: new THREE.Color(v, v, v * .95)}); } }
    mesh(stones, M.rock, 'stepping stones', false);
  });
  if (site.id === 'falls') steps.push(() => { // the bridging stone over the spring on the Rock: one long flat slab from bank to bank, a boulder under each end
    const slab = new Buffer(), t = templates(), c3 = new THREE.Color();
    for (const c of T.crossings.filter(k => k.kind === 'slab')) { const dx = c.b[0] - c.a[0], dz = c.b[1] - c.a[1], len = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx), mx = (c.a[0] + c.b[0]) / 2, mz = (c.a[1] + c.b[1]) / 2;
      slab.add(t.bigStone, {x: mx, y: c.y - .2, z: mz, ry, sx: len * .5 + .55, sy: .42, sz: 1.02, c: c3.setRGB(.86, .85, .82)});
      for (const [end, s] of [[c.a, -1], [c.b, 1]]) { const x = end[0] + dx / len * s * .1, z = end[1] + dz / len * s * .1, sc = .55 + R() * .15; slab.add(t.boulder, {x: x - dz / len * .7, y: T.ground(x, z) - .18, z: z + dx / len * .7, ry: R() * TAU, sx: sc, sy: sc * .7, sz: sc, c: c3.setRGB(.85, .84, .8)}); slab.add(t.boulder, {x: x + dz / len * .75, y: T.ground(x, z) - .2, z: z - dx / len * .75, ry: R() * TAU, sx: sc * .8, sy: sc * .6, sz: sc * .8, c: c3.setRGB(.8, .8, .77)}); } }
    const g = slab.geometry(); if (g) { const m = stony(new THREE.Mesh(g, M.rock)); m.name = 'bridging stone'; m.castShadow = M.shadows; m.receiveShadow = M.shadows; group.add(m); }
  });
  if (site.id === 'falls') steps.push(() => { // the waterfall: a ribbon of white water down the cliff, foam where it lands, mist
    const F = T.falls, [dx, dz] = F.dir, sx = -dz, sz = dx, pos = [], uv = [], idx = []; let y = F.top, run = 0, prev = null, rows = 0;
    for (let s = -1.2; s < 9 && y > F.level + .03; s += .14) {
      const u = sstep(-1.2, 4.2, s), half = lerp(.5, 1.25, u), cx = F.lip[0] + dx * s, cz = F.lip[1] + dz * s;
      let g = -Infinity; for (const o of [-1.1, -.55, 0, .55, 1.1]) for (const f of [0, .3]) g = Math.max(g, T.ground(cx + sx * half * o + dx * f, cz + sz * half * o + dz * f)); g += .32;
      y = Math.max(F.level + .02, Math.min(y, s < 0 ? F.top + .02 : g));
      if (prev) run += Math.hypot(.14, y - prev); prev = y;
      for (const side of [-1, 1]) { pos.push(cx + sx * half * side, y, cz + sz * half * side); uv.push(side < 0 ? 0 : 1, run); }
      if (rows) { const a = (rows - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } rows++;
    }
    // foam on the pool where the water lands (uv.x = -1 marks it; uv.y is the distance from the middle, 0…1)
    const fx = pos[pos.length - 6] * .5 + pos[pos.length - 3] * .5, fz = pos[pos.length - 4] * .5 + pos[pos.length - 1] * .5, base = pos.length / 3, RF = 2.6;
    pos.push(fx, F.level + .03, fz); uv.push(-1, 0);
    for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU; pos.push(fx + Math.cos(a) * RF, F.level + .03, fz + Math.sin(a) * RF); uv.push(-1, 1); if (k) idx.push(base, base + k, base + k + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
    const water = waterMaterial(look, world.fog), fog = world.fog;
    const mat = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {uTime: water.uniforms.uTime, uNoise: {value: look.T.noise}, fogColor: {value: fog.color}, fogNear: {value: fog.near}, fogFar: {value: fog.far}},
      vertexShader: 'varying vec2 vUv;varying float vFog;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vFog=-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: `uniform float uTime;uniform sampler2D uNoise;uniform vec3 fogColor;uniform float fogNear,fogFar;varying vec2 vUv;varying float vFog;
      void main(){vec3 c;float a;
        if(vUv.x<-.5){float r=vUv.y;float n=texture2D(uNoise,vec2(r*.9-uTime*.22,atan(r)*.4+uTime*.05)).r;float rings=.5+.5*sin(r*26.-uTime*5.+n*6.);
          a=(1.-smoothstep(.25,1.,r))*(.55+.45*rings)*smoothstep(.3,.6,n+.25*(1.-r));c=vec3(.97,1.,.98);}
        else{float n1=texture2D(uNoise,vec2(vUv.x*1.1,vUv.y*.1-uTime*.5)).r,n2=texture2D(uNoise,vec2(vUv.x*2.4+.4,vUv.y*.23-uTime*.85)).r;
          float streak=smoothstep(.36,.7,n1*.55+n2*.6);float edge=smoothstep(0.,.2,vUv.x)*smoothstep(1.,.8,vUv.x);
          c=mix(vec3(.52,.8,.84),vec3(1.),streak*.9);a=edge*(.62+.38*streak)*smoothstep(0.,.5,vUv.y);}
        c=mix(c,fogColor,smoothstep(fogNear,fogFar,vFog)*.85);gl_FragColor=vec4(c,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
    const m = new THREE.Mesh(g, mat); m.name = 'waterfall'; m.renderOrder = 3; group.add(m);
    const soft = canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
    // spray: soft clouds that well up where the water lands and drift off, and drops that leap out of them and fall back
    const mist = [], seed = []; for (let k = 0; k < 110; k++) { const a = R() * TAU, d = R(); mist.push(fx + Math.cos(a) * d * .9, F.level + .1, fz + Math.sin(a) * d * .9); seed.push(k < 26 ? 1 : 0, R(), Math.cos(a) * (.4 + R()), Math.sin(a) * (.4 + R())); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(mist, 3)); pg.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 4)); pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(fx, F.level + 1.5, fz), 5);
    const pts = new THREE.Points(pg, new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {uTime: water.uniforms.uTime, uMap: {value: soft}, uScale: sprayScale, fogColor: {value: fog.color}, fogNear: {value: fog.near}, fogFar: {value: fog.far}},
      vertexShader: 'attribute vec4 aSeed;uniform float uTime,uScale;varying float vA;varying float vFog;void main(){float cloud=aSeed.x,u=fract(uTime*mix(.95,.16,cloud)*(.75+.5*aSeed.y)+aSeed.y*7.);vec3 p=position;p.xz+=aSeed.zw*mix(.75,1.9,cloud)*u;p.y+=mix((2.6+aSeed.y*1.7)*u*(1.-u)*1.5,u*2.5,cloud);vA=mix((1.-u)*.95,sin(u*3.14159)*.3,cloud);vec4 mv=modelViewMatrix*vec4(p,1.);vFog=-mv.z;gl_PointSize=mix(.13,1.5+2.1*u,cloud)*uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform sampler2D uMap;uniform vec3 fogColor;uniform float fogNear,fogFar;varying float vA,vFog;void main(){float a=texture2D(uMap,gl_PointCoord).a*vA;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.97,1.,.98),fogColor,smoothstep(fogNear,fogFar,vFog)*.7),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})); pts.name = 'mist'; pts.renderOrder = 4; group.add(pts); out.mist = pts;
  }, () => { // boulders flank the fall and lie at the cliff's foot
    const rocks = new Buffer(), t = templates(), F = T.falls, [dx, dz] = F.dir, sx = -dz, sz = dx;
    for (let k = 0; k < 26; k++) { const s = -1 + R() * 7.5, side = (R() < .5 ? -1 : 1) * (1.5 + R() * R() * 7), x = F.lip[0] + dx * s + sx * side, z = F.lip[1] + dz * s + sz * side; if (T.slope(x, z) < .8 || world.walkable(x, z, .9) || T.stillDepth(x, z) > .25) continue; const sc = .45 + R() * .8, v = .8 + R() * .25;
      rocks.add(t.boulder, {x, y: T.ground(x, z) - sc * .3, z, ry: R() * TAU, sx: sc, sy: sc * (.6 + R() * .5), sz: sc * (.8 + R() * .4), c: new THREE.Color(v, v, v * .97)}); }
    mesh(rocks, M.rock, 'fall boulders');
  });
  if (site.id === 'pond') steps.push(...beaverSteps(site, look, world, group, out, R));   // Biber's dam, lodge and felled trees: world/big/beaver.js
  if (site.id === 'cave') steps.push(...caveSteps(site, look, world, group, out));   // the cave in the Rock: world/big/cave.js
  if (site.id === 'sett') steps.push(...settSteps(site, look, world, group, R));   // Dachs' sett: world/big/sett.js (its bank is part of the ground)
  if (site.id === 'friends') steps.push(() => { // the friends' props: the mouse's stump, the squirrel's acorns
    const wood = new Buffer(), bits = new Buffer(), [mx, mz] = L.FRIENDS.mouse.at, my = T.ground(mx, mz);
    add(wood, new THREE.CylinderGeometry(.75, .9, .62, 18, 1).translate(mx, my + .31, mz), 1.25, 1, .78);
    const [qx, qz] = L.FRIENDS.squirrel.at; for (let i = 0; i < 5; i++) { const x = qx + .5 + i * .22, z = qz + .5 + (i % 2) * .2; add(bits, new THREE.SphereGeometry(.09, 10, 7).scale(1, 1.2, 1).translate(x, T.ground(x, z) + .08, z), .6, .39, .2); }
    mesh(wood, M.log, 'stump'); mesh(bits, M.rock, 'acorns', false);
  });
  return steps;
}
