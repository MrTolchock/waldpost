/* The snowless front of the mountain (layout ROCK): the cliffs beside the waterfall, the wall above the way up, the
   rocks at the cave and the pulpit of the Steinbock. Like the snow (mountain.js) the bare rock is one mesh laid over
   the ground, on a quarter-metre grid, only where the ground is steep (terrain `bluff`): beds that step back one over
   the other, buttresses and gullies between them. The ground tiles leave out what is hidden under it.
   Its shader lays turf on every ledge that is flat enough to hold it, moss and running wet where the water is near.
   Also here: broken blocks instead of round boulders, steps on the steep way, ivy, ferns and small stone pines. */
import {THREE} from '../../../scene/materials.js';
import {TAU, clamp, fbm, lerp, rng, sstep} from '../noise.js';
import {Buffer, templates} from '../tiles.js';
import {reach} from '../textures.js';
import {ATLAS} from './atlas.js';
import {RELIEF, alpine, alpsPicture} from './mountain.js';
import {TRI, pine} from './mountain-life.js';

const BOX = {x0: 48, x1: 122, z0: -92, z1: -43}, STEP = .25, BED = 1.9;

/** The rock's own material. Per vertex `mt`: how much rock (its ragged rim is cut away below .25), how wet, how well
    turf holds, a slow noise; `color`: the turf's, and in its fourth part the shade of the rock. Positions are the world's. */
export function crags(look) {
  if (look.M.crags) return look.M.crags;
  const m = new THREE.MeshLambertMaterial({vertexColors: true}); m.name = 'crags';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, {uRock: {value: look.T.crag}, uAlps: {value: look.T.alps}, uAlp: alpine});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mt;varying vec4 vMt;varying vec3 vMw,vMn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMt=mt;vMw=transformed;vMn=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRock,uAlps;uniform vec3 uAlp;varying vec4 vMt;varying vec3 vMw,vMn;float mTurfed;vec3 mN;\n' + RELIEF)
      .replace('#include <color_fragment>', `
      vec3 w=vMw,gn=normalize(vMn);float dist=length(vViewPosition);vec4 a=texture2D(uAlps,w.xz*.13+w.y*vec2(.06,.04));
      float mid=a.r-.5,fine=a.g-.5,rag=mid*.5+fine*.3;if(vMt.x+rag<.25)discard;
      // seen from its broadest side; whole steps of sharpness, frayed by the grain, softer where a wall is seen from the side
      vec3 b=abs(gn)*vec3(1.,.85,1.05)+vec3(.3,0.,-.3)*rag;float lod=floor(log2(max(1.,dist*.11/max(.22,dot(gn,cameraPosition-w)/dist)))+.5+rag);
      vec2 u=b.y>max(b.x,b.z)?w.xz*.12:b.x>b.z?vec2(w.z*.12+w.y*.02,w.y*.15+w.z*.012):vec2(w.x*.12,w.y*.15+w.x*.016)+.37;u+=mid*vec2(.012,.026);   // the beds wander a little
      vec3 q=textureLod(uAlps,u*1.7,lod+1.).rgb;vec4 r=textureLod(uRock,u*1.25,lod);float m2=q.r-.5,f2=q.g-.5;
      float mRel=mix(r.r,r.g,.5)*.62+q.r*.34+f2*.08+.05;
      float side=w.x*.31+w.z*.27,layer=.5+.5*sin(w.y*3.3+side*.6+vMt.w*9.+m2*2.2);
      float band=smoothstep(.25,.75,.5+.5*sin(w.y*.95+side*.35+vMt.w*7.));vec3 rock=mix(mix(vec3(.4,.41,.44),vec3(.56,.52,.47),band),mix(vec3(.6,.57,.52),vec3(.86,.76,.6),band),layer*layer);rock*=(.32+1.22*mRel)*vColor.a;
      rock*=1.-.38*smoothstep(.1,-.16,m2)*(1.-layer);                                       // the soft beds lie deeper, in shade
      rock=mix(rock,vec3(.78,.56,.24)*(.5+mRel),smoothstep(.2,.3,m2+f2*.5)*.4*(1.-vMt.y));    // lichen
      // thick beds: each leans out over the one below it, which lies in its shade; grass has taken root in some of the joints
      float e=fract((w.y+side*.22+vMt.w*4.5+mid*.4+m2*.22)/1.55),strong=smoothstep(.2,-.12,mid)*(1.-smoothstep(.55,.8,gn.y));float soft=max(.05,dist*.004);
      rock*=1.-strong*(.62*smoothstep(.66,.97,e)*smoothstep(1.,.985,e)-.16*smoothstep(.3,.02,e));
      // water runs down in dark threads and leaves moss beside them
      float thread=texture2D(uAlps,vec2(side*.55,w.y*.035+.2)).g-.5,run=clamp(vMt.y*1.25-.25+thread*1.5,0.,1.);
      rock*=mix(vec3(1.),vec3(.42,.46,.5),run*.85);
      float moss=smoothstep(.12,.3,vMt.y*.42+mid*.7+gn.y*.28-.16+fine*.3);rock=mix(rock,vec3(.2,.33,.09)*(.55+.95*q.g+fine*.8),moss*.85);
      // turf: on what is flat enough, thick at its edge, with a dark shade right under it
      float hold=gn.y+mid*.24+fine*.16+(mRel-.62)*.2,need=.74-vMt.z*.3,mTurf=max(smoothstep(need,need+soft,hold),strong*smoothstep(.84,.84+soft,e+fine*.12)*smoothstep(.03,.03+soft,a.g-.5+q.r*.3-.15)*step(0.,vMt.z));
      rock*=mix(1.,.55,smoothstep(need-.17,need-.01,hold)*(1.-mTurf));
      vec3 turf=vColor.rgb*(.66+.72*a.g)*mix(vec3(1.),vec3(1.16,1.1,.7),smoothstep(-.02,.2,mid)*.7);
      diffuseColor.rgb=mix(rock,turf,mTurf);mTurfed=mTurf;
      // relief: the picture's, and the beds' (a bed's back leans to the sky, its lip hangs over)
      mN=crag(gn,b,r,vec2(.15,.1875));mN.y+=strong*(.42*smoothstep(.45,.65,e)*smoothstep(1.,.93,e)-.5*smoothstep(.09,.02,e));mN=normalize(mix(mN,gn,mTurf*.85));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(mN,0.)).xyz);')
      .replace('#include <opaque_fragment>', `
      { float lum=dot(reflectedLight.directDiffuse,vec3(.33)),all=lum+dot(reflectedLight.indirectDiffuse,vec3(.33)),lit=smoothstep(.1,.6,lum/max(all,.001));
        outgoingLight*=mix(mix(vec3(.84,.94,1.14),vec3(1.1,1.03,.92),lit),vec3(1.),mTurfed);
        outgoingLight*=mix(vec3(1.),vec3(1.14,.95,.86),uAlp.x*smoothstep(6.,14.,w.y)*lit); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'wb-crags'; reach(m);
  return look.M.crags = m;
}

const SUMMER = [[.3, .47, .17], [.2, .36, .14], [.11, .24, .1]], IVY = [[.16, .34, .09], [.24, .45, .12], [.36, .56, .17], [.12, .26, .1]];
/** One ivy leaf on a wall that faces (nx, ny, nz): four corners, folded a little along the middle. */
export function leaf(out, x, y, z, nx, ny, nz, s, R) {
  const c = IVY[(R() * 4) | 0], turn = (R() - .5) * 1.6, l = Math.hypot(nx, nz) || 1, ux = -nz / l, uz = nx / l, ca = Math.cos(turn) * s, sa = Math.sin(turn) * s, off = .05 + R() * .06, X = x + nx * off, Y = y + ny * off, Z = z + nz * off, fold = s * .45, tip = c.map(v => v * 1.35);
  const top = [X - ux * sa * .9, Y + ca * .9, Z - uz * sa * .9], low = [X + ux * sa * 1.3 + nx * fold, Y - ca * 1.3, Z + uz * sa * 1.3 + nz * fold], one = [X + ux * ca + nx * .02, Y + sa, Z + uz * ca + nz * .02], two = [X - ux * ca + nx * .02, Y - sa, Z - uz * ca + nz * .02];
  out.tri(top, low, one, c, tip, c); out.tri(top, two, low, c, c, tip);
}

/** A broken block: a cube with worn edges and flat, uneven sides (positions about the size `s`, foot at 0). */
export function blockGeometry(R, sx, sy, sz) {
  const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, k = R() * 40, map = new Map(), idx = [], pos = [];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 2, y = p.getY(i) * 2, z = p.getZ(i) * 2; const id = [x, y, z].map(v => Math.round(v * 5)).join();
    if (!map.has(id)) { const l = Math.hypot(x, y, z), round = lerp(1, 1.12 / l, .42), bed = 1 + .1 * Math.sin(y * 5 + k), n = 1 + (fbm(x * .9 + k, y * .9 + z * .8 + k) - .5) * .55; x *= round * n * bed; z *= round * n * bed; y *= round * (1 + (fbm(x * .8 + k, z * .8) - .5) * .4); map.set(id, pos.length / 3); pos.push(x * sx * .5, (y + .7) * sy * .5, z * sz * .5); }
    idx.push(map.get(id));
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setIndex(Array.from(g.index.array, i => idx[i])); g.dispose(); return out;
}

/** Many blocks and other rocks in one mesh of the rock's material. */
export function rockPile(T) {
  const P = [], C = [], A = [], I = [], c = new THREE.Color();
  return {
    /** `wet` and `turf` 0…1. */
    add(g, x, y, z, ry = 0, tilt = 0, wet = 0, turf = 0) {
      g.rotateZ(tilt).rotateY(ry).translate(x, y, z); const p = g.attributes.position, base = P.length / 3, n = fbm(x * .3, z * .3); T.colour(x, z, c, true);
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); C.push(c.r, c.g, c.b, lerp(.62, 1, sstep(y, y + .5, p.getY(i)))); A.push(1.4, wet, turf, n); }
      for (const i of g.index.array) I.push(base + i); g.dispose();
    },
    mesh(look, name) {
      if (!I.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('mt', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, crags(look)); m.name = name; m.castShadow = m.receiveShadow = look.M.shadows; return m;
    },
  };
}

export function frontRockSteps(look, world, group, out) {
  const T = world.terrain, L = world.layout, F = T.falls, R = rng(4807), nx = Math.round((BOX.x1 - BOX.x0) / STEP) + 1, nz = Math.round((BOX.z1 - BOX.z0) / STEP) + 1, tone = new THREE.Color();
  /** How wet the rock is: along the fall and round its pool. */
  const wetAt = (x, z, y) => { const dx = x - F.lip[0], dz = z - F.lip[1], s = clamp(dx * F.dir[0] + dz * F.dir[1], -2, 7), d = Math.hypot(dx - F.dir[0] * s, dz - F.dir[1] * s); return Math.max(sstep(5.2, 1, d), sstep(1.4, .1, y - F.level) * sstep(9, 5, Math.hypot(x - F.base[0], z - F.base[1]))); };
  /** Where a point of the cliff lies, `inside` metres from the rock's rim: out from the slope by its buttress, its height drawn towards the bed's top. */
  const onFace = (x, z, inside, o) => {
    const e = .5, gx = T.ground(x + e, z) - T.ground(x - e, z), gz = T.ground(x, z + e) - T.ground(x, z - e), l = Math.hypot(gx, gz) || 1, steep = l / (2 * e), y = T.ground(x, z) + T.crag(x, z), amp = sstep(.25, 1.7, inside) * sstep(.85, 1.5, steep);
    const fx = x - F.lip[0], fz = z - F.lip[1], across = Math.abs(fx * -F.dir[1] + fz * F.dir[0]), free = Math.hypot(fx, fz) < 12 ? sstep(1.3, 2.6, across) : 1;   // nothing stands in the fall's way
    const pa = T.pathAt(x, z), near = sstep(pa.w / 2 + .2, pa.w / 2 + 1.4, pa.d), b = fbm(x * .3 + 11, z * .3 + 2), gully = Math.abs(2 * fbm(x * .55 + 4, z * .55) - 1);
    const h = (y + x * .05 + fbm(x * .2, z * .2 + 6) * 2.4) / BED, f = h - Math.floor(h), out = amp * free * near * (.1 + 1.2 * sstep(.36, .62, b) + .5 * sstep(.05, .35, gully) + .75 * sstep(.3, .62, f) + .5 * (fbm(x * 1.1, y * 1.1 + z * .8) - .3));
    o.x = x - gx / l * out; o.z = z - gz / l * out; o.y = y + (sstep(.24, .66, f) - f) * BED * amp * free; o.steep = steep; o.shade = (1 - amp * .5 * sstep(1.5, .1, out)); return o;
  };
  /** What clings to the rock: ivy that hangs down the walls, ferns and grass on the ledges, small stone pines. */
  function* growth(g, at, nx, D) {
    const p = g.attributes.position, n = g.attributes.normal, green = new Buffer(), t = templates(), leaves = TRI(), cell = [...at.keys()].filter(k => at[k] >= 0), tint = new THREE.Color();
    for (let s = 0, tries = 0; s < 74 && tries < 4000; tries++) { let k = cell[(R() * cell.length) | 0], v = at[k]; const x = p.getX(v), z = p.getZ(v), y = p.getY(v), wet = wetAt(x, z, y); if (n.getY(v) > .6 || D[k] < .3 || R() > .25 + wet || Math.hypot(x - F.lip[0], z - F.lip[1]) < 1.9 || T.cave(x, z).k > .2) continue;
      const drop = 5 + R() * 9; for (let q = 0; q < drop; q++) { let low = k; for (const d of [1, -1, nx, -nx, nx + 1, nx - 1, 1 - nx, -1 - nx]) if (at[k + d] >= 0 && p.getY(at[k + d]) < p.getY(at[low])) low = k + d; if (low === k) break; const a = at[k], b = at[low]; k = low;
        const len = Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b)); for (let e = 0; e < len * 9; e++) { const u = R(); leaf(leaves, lerp(p.getX(a), p.getX(b), u) + (R() - .5) * .26, lerp(p.getY(a), p.getY(b), u), lerp(p.getZ(a), p.getZ(b), u) + (R() - .5) * .16, n.getX(a), n.getY(a), n.getZ(a), (.07 + R() * .07) * (1.2 - q / drop * .5), R); } }
      if (++s % 6 === 0) yield; }
    for (let s = 0, tries = 0; s < 230 && tries < 9000; tries++) { const k = cell[(R() * cell.length) | 0], v = at[k]; if (n.getY(v) < .74 || D[k] < .2) continue; const x = p.getX(v), z = p.getZ(v), y = p.getY(v), wet = wetAt(x, z, y), sc = .7 + R() * .6, c = .8 + R() * .3;
      if (R() < .12 + wet * .6) green.add(t.fern, {x, y: y - .02, z, ry: R() * TAU, sx: sc * .8, sy: sc * .8, sz: sc * .8, cell: ATLAS.fern, up: true, c: tint.setRGB(c * .8, c, c * .7)}); else green.add(t.grass, {x, y: y - .02, z, ry: R() * TAU, sx: sc, sy: sc, sz: sc, cell: ATLAS.grass, up: true, c: tint.setRGB(c * 1.02, c, c * .8)}); if (++s % 30 === 0) yield; }
    // stone pines, bent by the wind, on ledges high up
    for (let s = 0, tries = 0, had = []; s < 11 && tries < 6000; tries++) { const k = cell[(R() * cell.length) | 0], v = at[k], x = p.getX(v), y = p.getY(v), z = p.getZ(v); if (n.getY(v) < .55 || y < 5 || D[k] < .4 || world.walkable(x, z, .5) || T.pathAt(x, z).d < 2.2 || Math.hypot(x - F.lip[0], z - F.lip[1]) < 3 || had.some(([a, b]) => Math.hypot(a - x, b - z) < 2)) continue; had.push([x, z]); pine(leaves, x, y - .1, z, 1.1 + R() * 1.3, R, SUMMER); s++; }
    yield; look.M.alpine ||= reach(new THREE.MeshLambertMaterial({vertexColors: true})); const m = leaves.mesh(look.M.alpine); m.name = 'ivy'; out.ivy = m; m.castShadow = false; m.receiveShadow = look.M.shadows; group.add(m);
    yield; { const q = green.geometry(), f = new THREE.Mesh(q, look.M.plants); f.name = 'ledge plants'; f.receiveShadow = look.M.shadows; group.add(f); }
  }
  return [function* () {
    yield* alpsPicture(look.T);
    const at = new Int32Array(nx * nz).fill(-1), K = new Float32Array(nx * nz), D = new Float32Array(nx * nz), P = [], C = [], A = [], I = [], o = {}, rock = {};
    for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) { const x = BOX.x0 + i * STEP, z = BOX.z0 + j * STEP; if (T.rock(x, z, rock).d >= -9) K[j * nx + i] = T.bluff(x, z); } if (j % 2) yield; }
    // how far each point is from the rock's rim: there the mesh meets the ground, so nothing may stick out
    for (let k = 0; k < K.length; k++) D[k] = K[k] > .5 ? 9 : 0;
    for (const [from, to, by] of [[nx + 1, K.length, 1], [K.length - nx - 2, -1, -1]]) { for (let k = from; k !== to; k += by) if (D[k] > 0) D[k] = Math.min(D[k], D[k - by] + STEP, D[k - by * nx] + STEP, D[k - by * (nx + 1)] + STEP * 1.41, D[k - by * (nx - 1)] + STEP * 1.41); yield; }
    for (let j = 0; j < nz; j++) {
      const z = BOX.z0 + j * STEP;
      for (let i = 0; i < nx; i++) {
        const x = BOX.x0 + i * STEP, v = j * nx + i, k = K[v]; if (k <= 0 && !(K[v - 1] > 0 || K[v + 1] > 0 || K[v - nx] > 0 || K[v + nx] > 0 || K[v - nx - 1] > 0 || K[v - nx + 1] > 0 || K[v + nx - 1] > 0 || K[v + nx + 1] > 0)) continue;   // and one point more all round, on the ground
        onFace(x, z, D[v], o); at[v] = P.length / 3; P.push(o.x, o.y + .02, o.z); T.colour(x, z, tone, true); C.push(tone.r, tone.g, tone.b, o.shade); A.push(k, wetAt(x, z, o.y), .25 * sstep(1.4, .8, o.steep), fbm(x * .12 + o.y * .05, z * .12));
      }
      if (j % 2) yield;
    }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = at[j * nx + i], b = at[j * nx + i + 1], c = at[(j + 1) * nx + i], d = at[(j + 1) * nx + i + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; I.push(a, c, b, b, c, d); }
    yield;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('mt', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, crags(look)); m.name = 'front rock'; m.castShadow = m.receiveShadow = look.M.shadows; m.renderOrder = -1; group.add(m);
    yield; yield* growth(g, at, nx, D);
  }, function* () {
    const pile = rockPile(T), put = (x, z, sx, sy, sz, ry, sink = .25, tilt = 0, turf = 0) => { const y = T.ground(x, z); pile.add(blockGeometry(R, sx, sy, sz), x, y - sy * sink, z, ry, tilt, wetAt(x, z, y), turf); };
    // the pulpit: three slabs one on the other, its top where the Steinbock stands
    { const S = L.NEIGHBOURS.ibex, [x, z] = S.at, top = T.ground(x, z) + S.y; for (const [dx, dz, w, h, d, y, ry] of [[.1, -.15, 3.5, 1.5, 2.9, top - 1.62, .3], [-.1, -.25, 2.7, .62, 2.3, top - .52, -.1], [1.9, -.7, 1.7, 1.5, 1.5, top - 1.5, .7], [-1.7, .1, 1.5, 1.1, 1.3, top - 1.35, -.5]]) pile.add(blockGeometry(R, w, h, d), x + dx, y, z + dz, ry, (R() - .5) * .06, 0, .1); }
    for (const [x, z, sz, hh] of L.ROCKS) if (T.rock(x, z).d > -9 && Math.hypot(x - L.NEIGHBOURS.ibex.at[0], z - L.NEIGHBOURS.ibex.at[1]) > 4) { put(x, z, sz * 2.1, sz * hh * 1.25, sz * 1.8, x, .22, .05, .1); put(x + sz * 1.05, z + sz * .35, sz * .9, sz * .7, sz * .8, x * 2, .3, .2); }   // the rocks that are in Fuchs' way
    // broken blocks at the foot of the walls and round the pool, where nobody walks
    for (let k = 0, n = 0; k < 900 && n < 64; k++) { const x = lerp(54, 94, R()), z = lerp(-74, -45, R()); if (T.bluff(x, z) > .4 || T.rock(x, z).d < -7 || world.walkable(x, z, .7) || L.PLANK.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + .75) || T.pathAt(x, z).d < 1.5 || T.cave(x, z).k > .02 || T.slope(x, z) > .8 || T.stillDepth(x, z) > .3 || Math.hypot(x - L.NEIGHBOURS.ibex.at[0], z - L.NEIGHBOURS.ibex.at[1]) < 3) continue;
      let by = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) by = Math.max(by, T.bluff(x + a * 1.2, z + b * 1.2)); if (by < .3) continue; const s = .5 + R() * R() * 1.1; put(x, z, s * (1 + R() * .5), s * (.7 + R() * .5), s, R() * TAU, .3, (R() - .5) * .4); n++; if (n % 8 === 0) yield; }
    yield;
    // steps on the steep part of the way up: flat stones from edge to edge
    const tr = T.trails.find(t => t.id === 'ibex-cave'); let last = null;
    for (const p of tr.samples) { if (T.onRamp(p.x, p.z) === false || last && Math.hypot(p.x - last.x, p.z - last.z) < .82) continue; if (!last) { last = p; continue; } const dx = p.x - last.x, dz = p.z - last.z, rise = Math.abs(T.ground(p.x, p.z) - T.ground(last.x, last.z)) / Math.hypot(dx, dz); last = p; if (rise < .12 || T.onCrossing(p.x, p.z)) continue;
      pile.add(blockGeometry(R, .62, .3, 1.7 + R() * .5), p.x, T.ground(p.x, p.z) - .2, p.z, Math.atan2(-dz, dx) + (R() - .5) * .16, 0, 0, -1.5); }
    const m = pile.mesh(look, 'front blocks'); if (m) group.add(m);
  }];
}

/** The way into the cave: a bastion of rock that stands out of the hill, thick at its feet, with a round arch through it
    and ivy over its brow. `top` is the hill above the cave (cave.js). */
export function* cavePortal(look, world, group, top) {
  yield* alpsPicture(look.T);
  const T = world.terrain, C = world.layout.CAVE, R = rng(1291), SEG = 64, RAD = 18, P = [], K = [], A = [], I = [], c = new THREE.Color(), z0 = C.z - C.open, fy = T.ground(C.x, z0 + .25);
  for (let i = 0; i <= SEG; i++) {
    if (i % 8 === 7) yield; const a = lerp(-.24, Math.PI + .24, i / SEG), below = Math.max(0, -a, a - Math.PI), up = Math.max(0, Math.sin(a)), foot = 1 - sstep(0, .7, up), broad = 5.5 + 1.7 * (fbm(i * .16 + 3, 4.2) - .5) + .5 * sstep(.35, .75, up) * sstep(.95, .7, up);
    for (let j = 0; j <= RAD; j++) {
      const t = j / RAD, r = lerp(2.62, broad, Math.min(1, t / .8)); let u = Math.cos(clamp(a, 0, Math.PI)) * r * 1.03, y = fy + (below ? -below * 7 : Math.sin(a) * r * .98);
      const bed = (y + u * .06 + fbm(u * .3, 7) * 1.2) / 1.05, f = bed - Math.floor(bed), lump = fbm(u * .75 + 3, y * .75), crack = Math.abs(2 * fbm(u * .9 + 8, y * .35 + 2) - 1);
      let z = lerp(-.9, .75 + foot * .55, sstep(0, .17, t)) + sstep(.08, .3, t) * ((lump - .5) * 1.5 + (sstep(.4, .9, f) - .4) * .42 - sstep(.22, .02, crack) * .4); u += Math.cos(a) * (lump - .5) * .35 * sstep(0, .2, t); y += sstep(.1, .5, t) * (sstep(.15, .8, f) - f) * .5;
      if (t > .72) { const q = (t - .72) / .28; z = lerp(z, -3.4, q * q); y -= .12 * q; if (t > .8) y = lerp(y, Math.min(y, top(C.x + u, z0 + z) - .15), sstep(.8, 1, t)); }
      const x = C.x + u, Z = z0 + z; T.colour(x, Math.min(Z, z0 - .5), c, true); P.push(x, y, Z); K.push(c.r, c.g, c.b, lerp(.5, 1.05, sstep(-.4, 1.1, z)) * (1 - .35 * sstep(.05, .16, f) * sstep(.42, .24, f))); A.push(1.4, .3 + .45 * sstep(.3, 0, t), .1, fbm(x * .3, y * .3));
      if (i < SEG && j < RAD) { const v = i * (RAD + 1) + j, w = v + RAD + 1; I.push(v, w + 1, w, v, v + 1, w + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setAttribute('mt', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals();
  if (g.attributes.normal.getZ((SEG / 2) * (RAD + 1) + 7) < 0) { for (let k = 0; k < I.length; k += 3) { const q = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = q; } g.setIndex(I); g.computeVertexNormals(); }
  g.computeBoundingSphere(); const m = new THREE.Mesh(g, crags(look)); m.name = 'cave portal'; m.castShadow = m.receiveShadow = look.M.shadows; group.add(m);
  yield;
  // ivy hangs over the brow: free over the opening's edge, on the rock beside it
  const leaves = TRI(), n = g.attributes.normal, at = (i, j) => i * (RAD + 1) + j;
  for (let s = 0; s < 34; s++) { if (s % 6 === 5) yield; const i = Math.round(lerp(8, SEG - 8, R())), j = 3 + ((R() * 9) | 0), v = at(i, j), x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], len = .5 + R() * R() * 1.7, sway = (R() - .5) * .25;
    for (let q = 0; q < len * 15; q++) { const d = q / 15, ox = (R() - .5) * .16 + sway * d; leaf(leaves, x + ox, y + .1 - d, z + .12 + n.getZ(v) * .05 + Math.max(0, .1 - d * .1), n.getX(v) * .4, .1, 1, (.06 + R() * .06) * (1.25 - d / len * .55), R); } }
  look.M.alpine ||= reach(new THREE.MeshLambertMaterial({vertexColors: true})); const ivy = leaves.mesh(look.M.alpine); ivy.name = 'ivy'; ivy.receiveShadow = look.M.shadows; group.add(ivy);
}
