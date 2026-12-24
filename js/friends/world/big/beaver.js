/* Biber's works at the pond (built with the `pond` site, in small steps).
   The dam, as beavers build it: a wall of mud and stones across the outlet; heavy logs laid along its foot and
   leaning into the face; a thatch of sticks pushed in butt-first, bark still on some, others peeled pale; long
   poles laid along both edges of the crest, which stays free in the middle as Fuchs' way across; short sticks and
   drift caught on the pond side; grass and fresh leafy branches growing out of it; water that spills over two low
   places, runs down between the sticks and foams where it meets the brook.
   The lodge on its island: a mound of mud with a wet foot and moss on top, thatched with sticks that all point up
   to the top, where a loose crown of them lets the air out; an arched way in at the waterline, framed with gnawed
   logs, with a warm light inside at dusk; a raft of peeled sticks beside it.
   Around his place: the stumps of the trees he felled, trunks still lying there, a stack of cut poles.
   `s` runs across the dam (downstream positive), `t` along it. */
import {THREE} from '../../../scene/materials.js';
import {TAU, lerp, clamp, sstep, fbm} from '../noise.js';
import {Buffer, templates} from '../tiles.js';
import {craft, craftPictures, lumpy, BARK, STICK, WOOD, EARTH, MOSS, HAY} from './craft.js';
import {waterMaterial} from './water.js';
import {ATLAS} from './atlas.js';

export const LODGE = [37.5, -18.6];
const PALE = new THREE.Color('#d9b98a');

export function beaverSteps(site, look, world, group, lights, R) {
  const T = world.terrain, L = world.layout, M = look.M, steps = [() => craftPictures(look.T)], tpl = templates();
  const green = new Buffer(), stones = new Buffer(), c = T.crossings.find(k => k.kind === 'dam'), D = T.dam;
  const ax = c.a[0], az = c.a[1], ux = (c.b[0] - ax) / D.len, uz = (c.b[1] - az) / D.len, dnx = -D.n[0], dnz = -D.n[1], H = c.y, len = D.len, pond = T.pools.find(p => p.id === 'pond').level;
  const Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), tone = new THREE.Color(), tone2 = new THREE.Color();
  const mesh = (buf, material, name, cast = true) => { const g = buf.geometry(); if (!g) return; const m = new THREE.Mesh(g, material); m.name = name; m.castShadow = cast && M.shadows; m.receiveShadow = M.shadows; group.add(m); };
  const at = (t, s) => [ax + ux * len * t + dnx * s, az + uz * len * t + dnz * s];
  // the dam's surface: flat crest, a steep wet side to the pond, a longer slope down to the brook
  const surface = (t, s) => { const [x, z] = at(t, s), y = Math.abs(s) <= .55 ? H - .02 : s < 0 ? H - .02 + (s + .55) * .8 : H - .02 - (s - .55) * .6; return Math.max(y, T.ground(x, z) + .05); };
  const profile = (t, s) => Math.abs(s) <= .55 ? H - .02 : s < 0 ? H - .02 + (s + .55) * .8 : H - .02 - (s - .55) * .6, onDam = (t, s) => t > 0 && t < 1 && profile(t, s) > T.ground(...at(t, s)) + .1;   // not where the bank stands higher than the dam
  /* How much light reaches a corner: the deeper a stick lies in the heap, the darker. On the dam that is its height over the
     mud, on the lodge how far it stands out of the mound. */
  const shade = (p, n) => { const rx = (p.x - LODGE[0]) / RX, rz = (p.z - LODGE[1]) / RZ, a = Math.atan2(rz, rx), out = Math.hypot(rx, rz); if (out < 4) { const y = p.y - ly; if (y > PROFILE[PROFILE.length - 1][1]) return 1; return .3 + .7 * sstep(-.04, .26, (out - radiusAt(y, a)) * .8 + Math.max(0, n.y) * .06); }
    const dx = p.x - ax, dz = p.z - az, t = (dx * ux + dz * uz) / len, s = dx * dnx + dz * dnz; if (t < -.1 || t > 1.1 || s < -2.4 || s > 4) return 1; return .36 + .64 * sstep(-.05, .2, p.y - surface(clamp(t, 0, 1), s) + Math.max(0, n.y) * .05); };
  const W = craft(shade), col = h => new THREE.Color(h);
  // bark as the weather leaves it: grey-brown, silvery, a few still reddish; peeled sticks go from cream to grey
  const BARKS = ['#97806a', '#a59482', '#85695a', '#b0a496', '#7a604e', '#a08061', '#bdb2a4'].map(col), PEELED = ['#e2caa2', '#d2ba94', '#c8b89e', '#e8d3ae'].map(col), LEAVES = ['#6f8d3f', '#86a24d', '#5b7a36'].map(col);
  const bark = () => BARKS[(R() * BARKS.length) | 0].clone().multiplyScalar(.82 + R() * .34), peeled = () => PEELED[(R() * PEELED.length) | 0].clone().multiplyScalar(.85 + R() * .2);
  const wetAt = level => (x, y) => sstep(level + .3, level + .02, y);
  let moist = wetAt(pond), mossy = 0, serial = 0;
  /** A stick from a point along a direction: a little bent, tapered; its ends gnawed to a point, or broken off. */
  const twig = (x, y, z, dx, dy, dz, l, r, colour, {tip = 'gnawed', butt = null, bend = .09, sides = 5, taper = .62, layer = STICK} = {}) => {
    const d = V.set(dx, dy, dz).normalize().clone(), flat = Math.hypot(d.x, d.z), side = (flat > 1e-3 ? new THREE.Vector3(d.z / flat, 0, -d.x / flat) : new THREE.Vector3(1, 0, 0)).multiplyScalar((R() - .5) * 2 * bend * l);
    const p0 = new THREE.Vector3(x, y, z), p2 = p0.clone().addScaledVector(d, l), p1 = p0.clone().addScaledVector(d, l * .5).add(side); p1.y += (R() - .3) * bend * l;
    W.limb([p0, p1, p2], r, r * taper, layer, colour, {sides: r > .05 ? Math.max(6, sides) : sides, seg: l > 1.1 ? 4 : 3, ends: [butt, tip], wet: moist, moss: mossy && R() < mossy ? .5 + R() * .35 : 0, seed: serial++, pale: PALE.clone().multiplyScalar(.8 + R() * .25)});
    // a side twig that nobody has bitten off
    if (l > .8 && R() < .22) { const at = p0.clone().lerp(p2, .45 + R() * .3).add(side.clone().multiplyScalar(.45)), q = new THREE.Vector3(d.x + (R() - .5) * 1.2, d.y + .35 + R() * .3, d.z + (R() - .5) * 1.2).normalize(), k = .16 + R() * .3; W.limb([at, at.clone().addScaledVector(q, k)], r * .45, r * .18, layer, colour, {sides: 4, wet: moist, seed: serial++}); }
  };
  /** A stick of either kind: most with their bark, some peeled. */
  const stick = (x, y, z, dx, dy, dz, l, r, o = {}) => { const pl = R() < .22; twig(x, y, z, dx, dy, dz, l, r, pl ? peeled() : bark(), {tip: R() < .55 ? 'gnawed' : 'cut', butt: R() < .4 ? 'gnawed' : null, layer: pl ? WOOD : STICK, ...o}); };
  const tuft = (x, y, z, s = 1, cell = ATLAS.grass) => { const v = .85 + R() * .3; green.add(cell === ATLAS.bush ? tpl.crown : cell === ATLAS.reeds ? tpl.reeds : tpl.grass, {x, y, z, ry: R() * TAU, sx: s, sy: s * (cell === ATLAS.bush ? 1 : .8 + R() * .5), sz: s, cell, up: true, c: tone.setRGB(v, v, v * .88)}); };

  /* ---------- the dam ---------- */
  steps.push(() => { // the wall of mud: trodden pale on the crest, dark and wet at the water (where the bank is higher, the wall ends inside it)
    const S = [-1.7, -1.15, -.55, -.2, .2, .55, 1.05, 1.6, 2.2, 2.9], N = 22, pos = [], uv = [], idx = [];
    const S2 = []; for (let k = 0; k < S.length - 1; k++) S2.push(S[k], (S[k] + S[k + 1]) / 2); S2.push(S[S.length - 1]); const M2 = N * 2, w = S2.length;
    for (let i = 0; i <= M2; i++) for (let k = 0; k < w; k++) { const t = lerp(-.03, 1.03, i / M2), s = S2[k] + (k && k < w - 1 ? (R() - .5) * .08 : 0), [x, z] = at(t, s), y = surface(t, s), g0 = T.ground(x, z), yy = y < g0 + .07 ? g0 - .14 : y + (Math.abs(s) < .6 ? (fbm(x * 3, z * 3) - .5) * .05 : (fbm(x * 2.2, z * 2.2) - .4) * .22);
      pos.push(x, yy, z); uv.push(0, 0); }
    for (let i = 0; i < M2; i++) for (let k = 0; k < w - 1; k++) { const p0 = i * w + k, p1 = p0 + w; idx.push(p0, p0 + 1, p1, p1, p0 + 1, p1 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(w + 4) < 0) { g.setIndex(idx.map((v, n) => idx[n - n % 3 + [0, 2, 1][n % 3]])); g.computeVertexNormals(); }
    const over = (x, z) => (x - ax) * dnx + (z - az) * dnz, C = col('#8a6c4e');
    W.skin(g, EARTH, (x, y, z) => tone.copy(C).multiplyScalar(.75 + .5 * fbm(x * 1.3, z * 1.3)).lerp(tone2.set('#a88d6c'), sstep(.5, .2, Math.abs(over(x, z))) * .6), {wet: (x, y, z) => { const s = over(x, z); return s < 0 ? sstep(pond + .26, pond + .02, y) : sstep(H - .8, H - 1.3, y) * .7; }, ao: (x, y, z) => over(x, z) > .7 ? 1.6 : 1.9, moss: (x, y, z) => { const s = Math.abs(over(x, z)); return s > .4 && s < 1 ? .55 : .12; }});
    // stones pressed into both feet of the wall and a few on the crest's edges
    for (let k = 0; k < 22; k++) { const t = .03 + R() * .94, s = k < 9 ? -.5 - R() * .5 : k < 17 ? 2.3 + R() * .9 : (R() < .5 ? -1 : 1) * (.5 + R() * .1), [x, z] = at(t, s), sc = .14 + R() * .16;
      stones.add(tpl.stone, {x, y: surface(t, s) + sc * .1, z, ry: R() * TAU, sx: sc, sy: sc * (.5 + R() * .4), sz: sc * (.7 + R() * .4), c: tone.setRGB(.62, .6, .57).multiplyScalar(.8 + R() * .3)}); }
  });
  steps.push(() => { // heavy logs: some along the foot of the face, some leaning into it
    for (let k = 0; k < 7; k++) { const l = 1.5 + R() * 1.2, t = .08 + R() * Math.max(.05, .84 - l / len), s = 1.7 + R() * 1.2, [x, z] = at(t, s), turn = (R() - .5) * .5, cs = Math.cos(turn), sn = Math.sin(turn), r = .085 + R() * .04; if (!onDam(t, s) || !onDam(t + l / len, s)) continue;
      twig(x, surface(t, s) + r * .5, z, ux * cs - uz * sn, (R() - .5) * .08, uz * cs + ux * sn, l, r, bark(), {tip: 'gnawed', sides: 7, bend: .04, taper: .8}); }
    for (let k = 0; k < 7; k++) { const t = .08 + k / 7 * .84 + (R() - .5) * .06, s = 2.5 + R() * .5, [x, z] = at(t, s), turn = (R() - .5) * .7, cs = Math.cos(turn), sn = Math.sin(turn), r = .06 + R() * .035; if (!onDam(t, s)) continue;
      twig(x, surface(t, s) - .05, z, -(dnx * cs - dnz * sn), .5 + R() * .15, -(dnz * cs + dnx * sn), 1.3 + R() * .5, r, bark(), {tip: 'gnawed', sides: 6, bend: .05, taper: .7}); }
  });
  const face = thick => () => { for (let k = 0; k < 38; k++) { // sticks pushed into the downstream face, butt first, leaning down the slope
    const t = .03 + R() * .94, s0 = .3 + R() * 2.2, turn = (R() - .5) * (R() < .25 ? 2.4 : 1), cs = Math.cos(turn), sn = Math.sin(turn), hx = dnx * cs - dnz * sn, hz = dnz * cs + dnx * sn;
    const l = Math.min(.6 + R() * 1.2, (3.5 - s0) / Math.max(.4, cs)), [x, z] = at(t, s0); if (!onDam(t, s0) || !onDam(t, Math.min(3.3, s0 + l * cs * .8))) continue;
    stick(x, surface(t, s0) + .03 + R() * .14, z, hx, -.58 * cs + (R() - .5) * .2, hz, l, (.024 + R() * .028) * thick);
  } };
  const mat = () => { for (let k = 0; k < 26; k++) { // a mat of brushwood laid across the face, along the dam
    const l = .6 + R() * 1.2, t = .03 + R() * Math.max(.05, .94 - l / len), s = .6 + R() * 2.3, [x, z] = at(t, s), turn = (R() - .5) * .7, cs = Math.cos(turn), sn = Math.sin(turn); if (!onDam(t, s) || !onDam(t + l / len, s)) continue;
    stick(x, surface(t, s) + .02 + R() * .08, z, ux * cs - uz * sn, (R() - .5) * .14, uz * cs + ux * sn, l, .022 + R() * .03); } };
  steps.push(mat, face(1.9), mat, face(1.5), face(1.2), mat, face(1), face(.9), mat, face(.8), face(.62), face(.5));
  steps.push(() => { // the crest: long poles along both edges, cross sticks woven into the face, short ones into the pond side, stakes
    for (const side of [-1, 1]) for (let k = 0; k < 4; k++) { const l = 1.6 + R() * 1.5, t = .02 + R() * Math.max(.05, .95 - l / len), s = side * (.5 + R() * .18), turn = (R() - .5) * .2, [x, z] = at(t, s), r = .05 + R() * .03, cs = Math.cos(turn), sn = Math.sin(turn);
      twig(x, H + r * .4, z, ux * cs - uz * sn, (R() - .5) * .03, uz * cs + ux * sn, l, r, R() < .3 ? peeled() : bark(), {tip: 'gnawed', sides: 6, bend: .03, taper: .8}); }
    for (let k = 0; k < 10; k++) { const l = .9 + R() * 1.1, t = .03 + R() * (.94 - l / len), s = .75 + R() * 1.8, [x, z] = at(t, s), turn = (R() - .5) * .9, cs = Math.cos(turn), sn = Math.sin(turn); if (!onDam(t, s)) continue;
      stick(x, surface(t, s) + .08 + R() * .08, z, ux * cs - uz * sn, (R() - .5) * .16, uz * cs + ux * sn, l, .024 + R() * .026); }
    for (let k = 0; k < 12; k++) { const t = .04 + R() * .92, turn = (R() - .5) * 1.2, cs = Math.cos(turn), sn = Math.sin(turn), [x, z] = at(t, -.55 - R() * .2);
      stick(x, H - .06, z, -(dnx * cs - dnz * sn), -.5 - R() * .2, -(dnz * cs + dnx * sn), .6 + R() * .7, .022 + R() * .025, {tip: 'cut'}); }
    for (let k = 0; k < 6; k++) { const t = .06 + R() * .88, s = .75 + R() * 1.4, [x, z] = at(t, s); if (!onDam(t, s)) continue; stick(x, surface(t, s) - .3, z, -dnx * .4 + (R() - .5) * .4, 1, -dnz * .4 + (R() - .5) * .4, .6 + R() * .35, .03 + R() * .018, {tip: 'gnawed'}); }
    // drift caught against the pond side: peeled sticks afloat, a leaf or two
    for (let k = 0; k < 11; k++) { const t = .06 + R() * .88, s = -1.25 - R() * .9, [x, z] = at(t, s); if (T.stillDepth(x, z) < .05) continue; const a = R() * TAU;
      twig(x, pond + .012, z, Math.cos(a), 0, Math.sin(a), .35 + R() * .5, .02 + R() * .014, peeled(), {tip: 'cut', bend: .03});
      if (R() < .4) green.add(tpl.flat, {x: x + .2, y: pond + .014, z: z + .1, ry: R() * TAU, sx: .3, sy: 1, sz: .3, cell: ATLAS.litter, up: true}); }
  });
  steps.push(() => { // what grows on it: grass along the crest's edges and at both ends, fresh leafy branches stuck in the face
    for (let k = 0; k < 20; k++) { const t = R(), s = (R() < .5 ? -1 : 1) * (.62 + R() * .35), [x, z] = at(t, s); tuft(x, surface(t, s) - .03, z, .55 + R() * .4); }
    for (const t of [-.06, 1.06]) for (let k = 0; k < 5; k++) { const [x, z] = at(t + (R() - .5) * .06, (R() - .5) * 2.2); tuft(x, T.ground(x, z) - .02, z, .9 + R() * .4); }
    for (const [t, s] of [[.16, 1.3], [.5, 1.9], [.83, 1.1], [.67, -.7]]) { const [x, z] = at(t, s); tuft(x, surface(t, s) - .12, z, .5 + R() * .2, ATLAS.bush); }
  });
  steps.push(() => { // water spills over two low places in the crest, runs down between the sticks and foams where it lands
    const pos = [], uv = [], idx = [];
    for (const [t0, w] of [[.44, .5], [.62, .34]]) { const base = pos.length / 3; let run = 0, prev = null, end = null;
      for (let k = 0; k <= 13; k++) { const s = -.5 + k * .29, half = w * (.55 + .45 * Math.sin(k * .9 + t0 * 9)) / len, y = (k < 4 ? Math.max(surface(t0, s), H - .02) : surface(t0, s)) + .05; if (prev !== null) run += Math.hypot(.29, y - prev); prev = y;
        for (const side of [-1, 1]) { const [x, z] = at(t0 + half * side, s); pos.push(x, y, z); uv.push(side < 0 ? 0 : 1, run * 2.2); }
        if (k) { const p0 = base + (k - 1) * 2; idx.push(p0, p0 + 2, p0 + 1, p0 + 1, p0 + 2, p0 + 3); } end = [s, y]; }
      // foam on the brook below (uv.x = -1 marks it; uv.y is the distance from the middle, 0…1)
      const [fx, fz] = at(t0, end[0] - .1), st = T.streamAt(fx, fz), fy = (st.stream ? Math.max(st.level, end[1] - .25) : end[1] - .1) + .03, fb = pos.length / 3, RF = .5 + w;
      pos.push(fx, fy, fz); uv.push(-1, 0); for (let k = 0; k <= 16; k++) { const a = k / 16 * TAU; pos.push(fx + Math.cos(a) * RF, fy, fz + Math.sin(a) * RF); uv.push(-1, 1); if (k) idx.push(fb, fb + k, fb + k + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
    const water = waterMaterial(look, world.fog), fog = world.fog;
    const mat = new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: {uTime: water.uniforms.uTime, uNoise: {value: look.T.noise}, fogColor: {value: fog.color}, fogNear: water.uniforms.fogNear, fogFar: water.uniforms.fogFar},
      vertexShader: 'varying vec2 vUv;varying float vFog;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vFog=-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: `uniform float uTime;uniform sampler2D uNoise;uniform vec3 fogColor;uniform float fogNear,fogFar;varying vec2 vUv;varying float vFog;
      void main(){vec3 c;float a;
        if(vUv.x<-.5){float r=vUv.y,n=texture2D(uNoise,vec2(r*.9-uTime*.2,atan(r)*.4+uTime*.05)).r,rings=.5+.5*sin(r*20.-uTime*4.6+n*6.);a=(1.-smoothstep(.2,1.,r))*(.5+.5*rings)*smoothstep(.3,.6,n+.3*(1.-r));c=vec3(.97,1.,.98);}
        else{float n1=texture2D(uNoise,vec2(vUv.x*.9,vUv.y*.12-uTime*.42)).r,n2=texture2D(uNoise,vec2(vUv.x*2.1+.4,vUv.y*.3-uTime*.7)).r;
          float streak=smoothstep(.36,.7,n1*.55+n2*.6),edge=smoothstep(0.,.25,vUv.x)*(1.-smoothstep(.75,1.,vUv.x));
          c=mix(vec3(.5,.78,.82),vec3(1.),streak*.9);a=edge*(.34+.56*streak)*smoothstep(0.,.5,vUv.y);}
        c=mix(c,fogColor,smoothstep(fogNear,fogFar,vFog)*.85);gl_FragColor=vec4(c,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
    const m = new THREE.Mesh(g, mat); m.name = 'dam spill'; m.renderOrder = 3; group.add(m);
  });

  /* ---------- the lodge ---------- */
  const [lx, lz] = LODGE, ly = T.stillLevel(lx, lz) || H - .3, RX = 1.06, RZ = .92, door = Math.atan2(.97, -.26);
  const PROFILE = [[2.75, -.45], [2.62, 0], [2.36, .38], [1.92, .82], [1.36, 1.24], [.74, 1.54], [.3, 1.66], [0, 1.7]], TOP = 1.7;
  const wave = a => 1 + .055 * Math.sin(a * 2 + 1.1) + .045 * Math.sin(a * 5 + .4) + .03 * Math.sin(a * 9 + 2);
  const radiusAt = (y, a = 0) => { for (let k = 0; k < PROFILE.length - 1; k++) if (y <= PROFILE[k + 1][1]) { const [r0, y0] = PROFILE[k], [r1, y1] = PROFILE[k + 1]; return Math.max(0, lerp(r0, r1, (y - y0) / (y1 - y0))) * wave(a); } return 0; };
  const onLodge = (a, y, lift = 0) => { const r = radiusAt(y, a) + lift; return [lx + Math.cos(a) * r * RX, ly + y, lz + Math.sin(a) * r * RZ]; };
  const away = a => Math.abs(Math.atan2(Math.sin(a - door), Math.cos(a - door)));
  steps.push(() => { // the mound: branches and mud, plastered with the paws; dark and wet at its foot, mossy on top
    moist = wetAt(ly); const g = new THREE.SphereGeometry(1, 56, 22, 0, TAU, 0, Math.PI * .62), p = g.attributes.position, N = 22;
    for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 57) / N, a = (i % 57) / 56 * TAU, y = lerp(TOP, -.45, Math.pow(ring, 1.15)), k = 1 + (fbm(Math.cos(a) * 3 + 4, Math.sin(a) * 3 + y * 2) - .5) * .13, r = radiusAt(y, a) * (ring ? k : 0); p.setXYZ(i, lx + Math.cos(a) * r * RX, ly + y + (fbm(a * 3, y * 4) - .5) * .06, lz + Math.sin(a) * r * RZ); }
    g.computeVertexNormals(); { const n = g.attributes.normal; let up = 0; for (let i = 0; i < n.count; i++) up += n.getY(i); if (up < 0) { for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; } }
    const C = col('#7f644a'); W.skin(g, EARTH, (x, y, z) => tone.copy(C).multiplyScalar(.7 + .55 * fbm(x * 1.4, z * 1.4 + y)), {ao: 1.55, wet: (x, y) => sstep(ly + .28, ly + .02, y), moss: (x, y, z) => .5 * sstep(ly + .5, ly + 1.3, y) + .12});
  });
  /* what it is built of. Logs lie round its foot, half in the water; branches lean on it from all sides, more and more of
     them lying across each other; thin ones and brushwood fill the gaps. The higher up, the thinner. */
  const across = (y0, y1, n, lmin, lmax, r0, lean, o = {}) => () => { for (let k = 0; k < n; k++) { const a = k / n * TAU + R() * .5, y = lerp(y0, y1, R()), l = lerp(lmin, lmax, R()), up = lean + (R() - .5) * .5, turn = (R() < .5 ? -1 : 1) * l * Math.cos(up) / Math.max(.6, radiusAt(y, a)); if ((away(a) < .42 || away(a + turn) < .36 || away(a + turn / 2) < .4) && y < .85) continue;
    const ye = clamp(y + Math.sin(up) * l * .8, -.3, TOP - .04), p = onLodge(a, y, .04 + R() * .1), q = onLodge(a + turn, ye, .05 + R() * .16), dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2]; stick(...p, dx, dy, dz, Math.min(l, Math.hypot(dx, dy, dz) * 1.12), r0 * (.65 + R() * .7), {bend: .07, ...o}); } };
  const upright = (y0, y1, n, lmin, lmax, r0) => () => { for (let k = 0; k < n; k++) { const a = k / n * TAU + R() * .35, y = lerp(y0, y1, R()); if (away(a) < .4 && y < .9) continue;
    const l = lerp(lmin, lmax, R()), p = onLodge(a, y, .05 + R() * .14), q = onLodge(a + (R() - .5) * 1.1, Math.min(TOP - .05, y + l * .6), .06 + R() * .16); stick(...p, q[0] - p[0], q[1] - p[1], q[2] - p[2], l, r0 * (.7 + R() * .6)); } };
  steps.push(across(-.2, .1, 26, 1.2, 2.2, .085, .05), upright(-.35, .1, 26, 1.2, 1.9, .06), across(.05, .5, 34, .9, 1.8, .05, .2), upright(0, .5, 32, 1, 1.7, .046), across(.3, .9, 40, .8, 1.5, .04, .25), upright(.4, .95, 30, .8, 1.4, .036),
    across(.7, 1.3, 40, .6, 1.2, .032, .2), upright(.8, 1.35, 24, .6, 1, .028), across(1.1, 1.55, 26, .5, .9, .025, .1), across(.1, 1.4, 60, .4, .8, .017, .3));
  steps.push(() => { // the loose crown where the air goes out; grass, a young elder and moss on its back; reeds at its foot
    for (let k = 0; k < 13; k++) { const a = k / 13 * TAU + R() * .5, [x, y, z] = onLodge(a, 1.42 + R() * .2, 0); stick(x, y, z, Math.cos(a) * -.6 + (R() - .5) * .9, .45 + R() * .5, Math.sin(a) * -.6 + (R() - .5) * .9, .45 + R() * .45, .02 + R() * .016); }
    for (let k = 0; k < 22; k++) { const a = R() * TAU, y = .75 + R() * .85, [x, yy, z] = onLodge(a, y, -.04); tuft(x, yy, z, .42 + R() * .4); }
    for (const [a, y, s] of [[door + 1.5, .5, .5], [door - 1.9, .85, .6], [door + 2.9, .35, .45], [door + 2.2, 1.3, .55]]) { const [x, yy, z] = onLodge(a, y, .06); tuft(x, yy - .1, z, s, ATLAS.bush); }
    for (let k = 0; k < 15; k++) { const a = door + .9 + R() * 4.5, [x, , z] = onLodge(a, 0, .1 + R() * .5); tuft(x, ly - .06, z, .6 + R() * .45, ATLAS.reeds); }
  });
  steps.push(() => { // the way in, low and half under water: a dark gap under crossed logs, roots and mud hang over it; his raft of food beside it
    const dx = Math.cos(door), dz = Math.sin(door), yaw = Math.atan2(dx * RX, dz * RZ), [x, , z] = onLodge(door, .3, -.02), sx = Math.cos(yaw), sz = -Math.sin(yaw), WW = .74, HH = .82, out = (u, v, h) => [x + sx * u + dx * v, ly + h, z + sz * u + dz * v];
    { const g = new THREE.CircleGeometry(1, 26, 0, Math.PI), p = g.attributes.position, r0 = radiusAt(.3, door); g.rotateY(0); for (let i = 0; i < p.count; i++) { const b = Math.atan2(p.getY(i), p.getX(i)), k = i ? 1 + .06 * Math.sin(b * 5 + 1) : .5, u = p.getX(i) * WW * k, h = (i ? p.getY(i) : .4) * HH * k - .1; p.setXYZ(i, ...out(u, radiusAt(Math.max(h, -.4), door) - r0 + .19 - u * u * .1, h)); } g.computeVertexNormals(); W.skin(g, HAY, new THREE.Color(.012, .009, .007), {ao: .4}); }
    // a brow of mud and roots over it
    { const g = lumpy(new THREE.SphereGeometry(1, 26, 12), .16, 2.2, 3).scale(1.0, .2, .34).rotateY(yaw).translate(...out(0, -.06, HH + .02)); W.skin(g, EARTH, col('#6d553f'), {ao: 1.5, moss: .3}); }
    const log = (u0, h0, v0, u1, h1, v1, r) => { const a = out(u0, v0, h0), b = out(u1, v1, h1); twig(...a, b[0] - a[0], b[1] - a[1], b[2] - a[2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), r, bark(), {tip: 'gnawed', butt: 'gnawed', bend: .04, taper: .85, sides: 7}); };
    log(-1.02, -.25, .3, -.52, HH + .16, .1, .085); log(1.05, -.25, .26, .56, HH + .2, .1, .08); log(-1.15, HH - .06, .16, .95, HH + .16, .26, .085); log(-.75, HH + .2, .2, 1.2, HH - .02, .12, .07); log(-1.2, .3, .1, -.42, HH + .32, .16, .055); log(1.25, .34, .12, .5, HH + .36, .1, .05);
    for (let k = 0; k < 9; k++) { const u = -.5 + k / 8 + (R() - .5) * .1, l = .12 + R() * .2, a = out(u, .22, HH + .04), b = out(u + (R() - .5) * .12, .25, HH + .04 - l); W.limb([a, b], .011, .004, STICK, col('#5d4735'), {sides: 4, seed: serial++}); }
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1, 16, 0, Math.PI).scale(WW * .85, HH * .85, 1).rotateY(yaw).translate(x + dx * .14, ly - .08, z + dz * .14), new THREE.MeshBasicMaterial({color: '#ffb55a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false}));
    glow.name = 'lodge light'; glow.renderOrder = 2; group.add(glow); lights.lodgeGlow = glow;
    // leafy branches he has laid by for the winter, and peeled sticks afloat
    const [rx, , rz] = onLodge(door - .8, 0, .7); for (let k = 0; k < 13; k++) { const a = yaw + Math.PI / 2 + (R() - .5) * 1.1, pl = R() < .6, px = rx + (R() - .5) * .8 - Math.sin(a) * .35, pz = rz + (R() - .5) * .6 - Math.cos(a) * .35; twig(px, ly + .015 + R() * .03, pz, Math.sin(a), 0, Math.cos(a), .5 + R() * .5, .018 + R() * .014, pl ? peeled() : bark(), {tip: pl ? 'gnawed' : 'cut', bend: .04, layer: pl ? WOOD : STICK}); }
    for (let k = 0; k < 3; k++) tuft(rx + (R() - .5) * .9, ly - .1, rz + (R() - .5) * .6, .32 + R() * .15, ATLAS.bush);
  });

  /* ---------- what he felled: stumps gnawed to a point, wood chips, trunks lying where they fell, a stack of cut poles ---------- */
  /** A gnawed end: a cone of scoops, tooth beside tooth. Its foot at (x, y, z), pointing along `dir`. */
  const cone = (x, y, z, dir, r, h) => { const g = new THREE.CylinderGeometry(r * .1, r, h, 14, 7, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = p.getY(i) / h + .5, a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - .14 * Math.abs(Math.sin(a * 3.5 + Math.floor(q * 6) * 1.3)) * (q > 0 && q < 1 ? 1 : 0) - .2 * q * (1 - q); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); g.translate(0, h / 2, 0).applyQuaternion(Q.setFromUnitVectors(UP, dir)).translate(x, y, z); const c = PALE.clone().multiplyScalar(.85 + R() * .2); W.skin(g, WOOD, c, {axis: dir, uvScale: [r * 6, h]}); };
  const OLD = col('#7d6856');
  steps.push(() => { moist = 0; for (const [x, z, r] of L.STUMPS) { const y = T.ground(x, z), h = .26 + R() * .22;
    W.limb([[x, y - .12, z], [x, y + h * .3, z], [x, y + h, z]], r * 1.25, r * .97, BARK, OLD, {sides: 14, rough: .06, moss: .45, ao: (a, b) => .45 + .55 * sstep(y - .05, y + .2, b), seed: serial++});
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R(), l = r * (1.2 + R()); W.limb([[x + Math.cos(a) * r * .8, y + .12, z + Math.sin(a) * r * .8], [x + Math.cos(a) * (r + l * .5), T.ground(x + Math.cos(a) * (r + l * .5), z + Math.sin(a) * (r + l * .5)) + .04, z + Math.sin(a) * (r + l * .5)], [x + Math.cos(a) * (r + l), T.ground(x + Math.cos(a) * (r + l), z + Math.sin(a) * (r + l)) - .06, z + Math.sin(a) * (r + l)]], r * .32, r * .08, BARK, OLD, {sides: 6, moss: .5, seed: serial++}); }
    cone(x, y + h - .02, z, V.set((R() - .5) * .3, 1, (R() - .5) * .3).normalize().clone(), r * .96, r * 1.5);
    for (let k = 0; k < 18; k++) { const a = R() * TAU, d = r + .1 + R() * R() * .9, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d; W.skin(new THREE.BoxGeometry(.05 + R() * .07, .012, .025 + R() * .03).rotateZ((R() - .5) * .6).rotateY(R() * TAU).translate(cx, T.ground(cx, cz) + .025, cz), WOOD, PALE.clone().multiplyScalar(.85 + R() * .3)); } } });
  steps.push(() => { for (const [x, z, r, yaw, l] of L.FELLED) { const dx = Math.sin(yaw), dz = Math.cos(yaw), x0 = x - dx * l / 2, z0 = z - dz * l / 2, y0 = T.ground(x0, z0) + r * .82, x1 = x + dx * l / 2, z1 = z + dz * l / 2, y1 = T.ground(x1, z1) + r * .7, dir = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0).normalize();
      W.limb([[x0, y0, z0], [(x0 + x1) / 2 + dz * .06, (y0 + y1) / 2, (z0 + z1) / 2 - dx * .06], [x1, y1, z1]], r, r * .8, BARK, OLD, {sides: 14, seg: 6, rough: .06, moss: .55, ends: [null, 'cut'], ao: (a, b, c, ny) => .5 + .5 * sstep(-.9, .1, ny), seed: serial++});
      cone(x0, y0, z0, dir.clone().negate(), r * .99, r * 1.6);
      for (let k = 0; k < 4; k++) { const u = .3 + R() * .6, a = (R() - .5) * 1.8; twig(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + r * .5, z0 + (z1 - z0) * u, dx * .5 + Math.cos(yaw) * Math.sin(a), .7, dz * .5 - Math.sin(yaw) * Math.sin(a), .3 + R() * .5, .025 + R() * .02, bark()); } }
    const [px, pz, pyaw] = L.POLES, py = T.ground(px, pz), sx = Math.sin(pyaw), sz = Math.cos(pyaw);   // the stack of poles for the next repair
    [[-.16, 0], [0, 0], [.16, 0], [.31, .01], [-.08, .135], [.08, .135], [.23, .14], [0, .27], [.15, .275]].forEach(([o, up]) => { const l = 1.25 + R() * .4, j = (R() - .5) * .2; twig(px + sz * o - sx * (l / 2 + j), py + .07 + up, pz - sx * o - sz * (l / 2 + j), sx + (R() - .5) * .06, 0, sz + (R() - .5) * .06, l, .062 + R() * .018, bark(), {tip: 'gnawed', butt: 'gnawed', sides: 8, bend: .015, taper: .9}); });
  }, () => group.add(W.mesh(look, 'dam and lodge')), () => mesh(stones, M.rock, 'dam stones', false), () => mesh(green, M.plants, 'beaver greens', false));
  return steps;
}
