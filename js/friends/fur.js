/* The coat of a plush friend: real short fur over the painted model. The near model is drawn again in thin layers, each a
   little further out (one instanced draw call); in every layer the fragment shader keeps only the hairs that reach so high,
   thinner toward their tips. How long the hair is comes with the model (alpha of its vertex colours, tools/characters/
   plush.js): long on tail, cheeks and chest, short on the muzzle, none on paws, cloth, nose and eyes. Which way it lies is
   worked out once here: down the body, back from the nose, along the tail. The face (faces.js) is painted on it too.
   The number of layers follows the distance and how well the device keeps up. */
import {THREE} from '../scene/materials.js';
import {cornerLight} from './world/textures.js';

/** Longest hair in model units (a friend is about one unit tall): most wear a short coat, the fluffy ones a long one with
    loose hairs in the outline. */
const SHORT = .085, LONG = .14, FLUFFY = new Set(['squirrel', 'badger', 'mailman', 'ibex', 'owl', 'bird', 'kingfisher']);
const MOST = 11, LOCKS = 7000;
/** Who wears a wild coat: hair that gathers in tufts, dark at the roots and light at the tips, in one colour or the other
    where two colours meet. */
const WILD = new Set(['fox']), WILDEST = .112;
/** The friends in assets/characters/coats.bin, in this order. */
export const ORDER = ['fox', 'squirrel', 'badger', 'mailman', 'ibex', 'owl', 'bird', 'kingfisher', 'beaver', 'mouse', 'hedgehog', 'deer'];

const VERTEX = `
attribute vec4 comb;uniform float coCloak,coLayers,coUnit,coHat,coGrown,coLongest,coFluffy;varying float vCoH,vCoLen;varying vec3 vCoP,vCoN;`;
const GROW = `
 float coH=(float(gl_InstanceID)+1.)/coLayers,coL=color.a*coLongest*coGrown;coL*=(1.-vFc.w*smoothstep(coHat-.035,coHat,vFc.y))*(1.-coCloak*comb.w);vCoH=coH;vCoLen=coL;vCoP=position*coUnit;vCoN=normal;
 transformed+=(normal*coL*coH*(1.-.38*coH)+comb.xyz*coL*(mix(.35,.3,coFluffy)*coH+mix(.75,.85,coFluffy)*coH*coH))/coUnit;`;
const FRAGMENT = `
varying float vCoH,vCoLen;varying vec3 vCoP,vCoN;uniform float coFine,coSoft,coFluffy;uniform vec3 plSun;uniform float plDusk;
vec3 coHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float coHair;`;
/* One hair per small cell of space; it stands on the skin, so every layer finds it at the same place. */
const HAIR = `
 vec3 coQ=vCoP*coFine;float coW=length(fwidth(coQ))*.6;   // before any discard: afterwards it is undefined on some phones
 if(vCoLen<.0025)discard;
 vec3 coC=floor(coQ),coR=coHash(coC+17.);vec3 coD=coQ-coC-.5-(coR-.5)*.55,coN=normalize(vCoN);coD-=coN*dot(coD,coN);
 float coTall=.55+.45*coR.y,coU=vCoH/coTall;
 float coThick=.62*sqrt(max(0.,1.-coU)),coA=coU>=1.?0.:smoothstep(coThick+coW*.5,coThick-coW*.5-.12,length(coD));
 coA=mix(coA,smoothstep(1.,.35,vCoH)*.8,smoothstep(.55,1.5,coW))*coSoft;
 coA*=mix(1.,smoothstep(.02,.4,abs(dot(normalize(vNormal),normalize(vViewPosition)))),smoothstep(.15,.6,vCoH)*coFluffy);
 if(coA<.16)discard;coHair=coR.z;`;

/* The wild coat. Every tuft has a middle: `tufts` holds, for each point of a cube that repeats, the way to the nearest one
   (rgb) and a number of that tuft's own (a). The hairs of a tuft lean together toward their tips and are longest in its
   middle; tufts differ in length and shade. */
const TUFT = 3.9, TUFTS = 7, GRID = 42;
let tuftMap = null;
function tufts() {
  if (tuftMap) return tuftMap;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n = TUFTS, at = Float32Array.from({length: n * n * n * 4}, rnd), out = new Uint8Array(GRID ** 3 * 4), step = n / GRID, wrap = i => (i + n) % n;
  for (let z = 0, o = 0; z < GRID; z++) for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++, o += 4) {
    const px = (x + .5) * step, py = (y + .5) * step, pz = (z + .5) * step, cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz); let best = 9, bx = 0, by = 0, bz = 0, id = 0;
    for (let k = cz - 1; k < cz + 2; k++) for (let j = cy - 1; j < cy + 2; j++) for (let i = cx - 1; i < cx + 2; i++) { const c = (wrap(k) * n * n + wrap(j) * n + wrap(i)) * 4, dx = i + at[c] - px, dy = j + at[c + 1] - py, dz = k + at[c + 2] - pz, d = dx * dx + dy * dy + dz * dz; if (d < best) { best = d; bx = dx; by = dy; bz = dz; id = at[c + 3]; } }
    out[o] = 127.5 + bx * 100; out[o + 1] = 127.5 + by * 100; out[o + 2] = 127.5 + bz * 100; out[o + 3] = id * 255;
  }
  tuftMap = new THREE.Data3DTexture(out, GRID, GRID, GRID); tuftMap.wrapS = tuftMap.wrapT = tuftMap.wrapR = THREE.RepeatWrapping; tuftMap.minFilter = tuftMap.magFilter = THREE.LinearFilter; tuftMap.needsUpdate = true; return tuftMap;
}
const WILD_HAIR = `
 vec3 coN=normalize(vCoN);vec4 coK=texture(coTufts,vCoP*${TUFT.toFixed(2)});vec3 coTo=(coK.xyz-.5)*2.55;coTo-=coN*dot(coTo,coN);
 float coE=min(1.,dot(coTo,coTo)*1.7),coPull=vCoH*vCoH*.85*smoothstep(.015,.07,vCoLen);
 vec3 coQ=vCoP*coFine,coFlat=coQ;coQ-=coTo*coPull*coFine/${(TUFT * TUFTS).toFixed(2)};float coW=length(fwidth(coFlat))*.6;
 if(vCoLen<.0025)discard;
 vec3 coC=floor(coQ),coR=coHash(coC+17.),coD=coQ-coC-.5-(coR-.5)*.55;coD-=coN*dot(coD,coN);
 float coNear=smoothstep(1.05,.35,coW),coTall=(.5+.5*coR.y)*(1.-.5*coE*smoothstep(.015,.07,vCoLen))*(.72+.28*coK.a),coU=vCoH/coTall;if(coU>=1.)discard;   // from afar one no longer sees single hairs: there the colours stay smooth
 float coThick=.66*sqrt(max(0.,1.-coU)),coA=smoothstep(coThick+coW*.5,coThick-coW*.5-.12,length(coD));
 coA=mix(coA,smoothstep(1.,.45,coU*.8)*.8,smoothstep(.55,1.5,coW))*coSoft;
 if(coA<.16)discard;coHair=coR.z;`;
/* Where the long cream hair meets the orange, each hair takes one of the two colours. */
const WILD_COLOUR = `
 float coPale;
 { vec3 c=diffuseColor.rgb;float odd=(coK.a-.5)*.45+(coHair-.5)*.6,m=max(c.r,.001),cream=smoothstep(.06,.7,c.b/m)*smoothstep(.12,.4,c.r);
   diffuseColor.rgb=mix(c,cream+odd>.5?vec3(.8,.72,.6):vec3(.62,.16,.025),smoothstep(0.,.12,cream)*smoothstep(1.,.88,cream)*coNear*smoothstep(.045,.08,vCoLen));coPale=cream; }`;

/* Which way the hair lies at p (in the space of its joint). */
function lie(name, p, face, out, wild) {
  if (name === 'head' || (name === 'body' && face?.joint === 'body' && p.y > face.eye.y - face.eye.r * 3)) { const y = (face.mouth?.y ?? face.eye.y) + .02; out.set(p.x * 1.25, p.y - y - .05, (p.z - face.eye.z - .08) * .9); if (p.y < y) out.y -= .12;
    if (wild) { const back = Math.min(1, Math.max(0, .5 - p.z * 5)); out.x *= 1 - .6 * back; out.y -= .75 * back; }   // behind the ears it falls down the neck instead of meeting in a whorl
    return out.normalize(); }
  if (name.startsWith('ear')) return out.set(p.x * .5, 1, -.35).normalize();
  if (name === 'tail') return out.copy(p).multiplyScalar(4).add(s2.set(0, .5, -.4)).normalize();
  return out.set(p.x * .8, -1, -.12).normalize();
}
const s1 = new THREE.Vector3(), s2 = new THREE.Vector3(), s3 = new THREE.Vector3();
// slow waves through space: they part the coat into small tufts
const wave = (x, y, z, f, o) => Math.sin(x * f + 1.7 * Math.sin(y * f * .8 + o)) * Math.cos(z * f * 1.1 + y * f + o * 2);

// what the raincoat covers (fox-gear.js): there the hair lies flat under it
const clothed = (name, p) => name === 'body' || (name.startsWith('arm') && p.y > -.15) || (name.startsWith('leg') && p.y > -.03);
const combed = new Map();   // one geometry per friend, shared by all who look like it
function coatGeometry(id, mesh, frame, face) {
  if (combed.has(id)) return combed.get(id);
  const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color, joint = g.attributes.skinIndex, bones = mesh.skeleton.bones;
  if (col.itemSize < 4) { combed.set(id, null); return null; }
  const comb = new Int8Array(pos.count * 4), curl = WILD.has(id) ? .22 : .42;
  for (let i = 0; i < pos.count; i++) {
    if (col.getW(i) < .02) continue; const b = bones[joint.getX(i)], f = frame(b), p = s1.set(pos.getX(i) * f.s + f.x, pos.getY(i) * f.s + f.y, pos.getZ(i) * f.s + f.z), n = s2.set(nor.getX(i), nor.getY(i), nor.getZ(i)).normalize();
    const nx = n.x, ny = n.y, nz = n.z, d = lie(b.name, p, face, s3, WILD.has(id)); d.x += wave(p.x, p.y, p.z, 34, 0) * curl; d.y += wave(p.y, p.z, p.x, 31, 1) * .3; d.z += wave(p.z, p.x, p.y, 34, 2) * curl;
    n.set(nx, ny, nz); d.addScaledVector(n, -d.dot(n)); const l = Math.min(1, d.length()); if (l > .001) d.normalize().multiplyScalar(l);
    comb.set([d.x * 127, d.y * 127, d.z * 127, id === 'fox' && clothed(b.name, p) ? 127 : 0], i * 4);
  }
  // only what has hair is drawn again
  const index = g.index.array, keep = []; for (let i = 0; i < index.length; i += 3) if (col.getW(index[i]) + col.getW(index[i + 1]) + col.getW(index[i + 2]) > .09) keep.push(index[i], index[i + 1], index[i + 2]);
  const out = new THREE.InstancedBufferGeometry(); for (const [name, a] of Object.entries(g.attributes)) out.setAttribute(name, a);
  out.setAttribute('comb', new THREE.BufferAttribute(comb, 4, true)); out.setIndex(new THREE.BufferAttribute(new index.constructor(keep), 1)); out.instanceCount = MOST - 1; out.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);
  const made = keep.length ? out : null; combed.set(id, made); return made;
}

/* Loose hairs that stand out of the coat: thin, bent blades, spread evenly over all that has hair. They give the outline
   its fluff, where the layers alone would show as rows of dots. `reach` holds how far each point stands off the skin. */
const loose = new Map();
function locksGeometry(id, shared, unit) {
  if (loose.has(id)) return loose.get(id);
  const A = shared.attributes, ix = shared.index.array, pos = A.position, col = A.color, small = id === 'bird' || id === 'kingfisher', wild = WILD.has(id), wide = small ? .0009 : wild ? .0015 : .0025, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3(), side = new THREE.Vector3(), sum = new Float32Array(ix.length / 3);
  let seed = 7, total = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < sum.length; i++) { a.fromBufferAttribute(pos, ix[i * 3]); b.fromBufferAttribute(pos, ix[i * 3 + 1]).sub(a); c.fromBufferAttribute(pos, ix[i * 3 + 2]).sub(a); total += b.cross(c).length() * Math.min(col.getW(ix[i * 3]), col.getW(ix[i * 3 + 1]), col.getW(ix[i * 3 + 2])) ** .5; sum[i] = total; }
  const cube = wild && tufts().image.data, near = (x, y, z) => { const c = v => ((Math.floor(v * unit * TUFT * GRID) % GRID) + GRID) % GRID; return ((c(z) * GRID + c(y)) * GRID + c(x)) * 4; }, to = new THREE.Vector3();
  const P = [], N = [], K = [], J = [], R = [], I = [], reach = new THREE.Vector3(), mixed = (attr, i, u, v, w, get) => attr[get](ix[i]) * w + attr[get](ix[i + 1]) * u + attr[get](ix[i + 2]) * v; let t = 0;
  for (let k = 0; k < LOCKS; k++) {
    const want = (k + rnd()) / LOCKS * total; while (t < sum.length - 1 && sum[t] < want) t++;
    let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, i = t * 3, at = (attr, get) => mixed(attr, i, u, v, w, get), hair = at(col, 'getW'); if (hair < .06) continue;
    n.set(at(A.normal, 'getX'), at(A.normal, 'getY'), at(A.normal, 'getZ')).normalize(); if (wild && hair < .5 && n.z > .25) continue; d.set(at(A.comb, 'getX'), at(A.comb, 'getY'), at(A.comb, 'getZ')); side.crossVectors(n, d); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize().applyAxisAngle(n, (rnd() - .5) * 1.6);
    const len = (wild ? hair ** .85 * (1 - .4 * Math.min(1, Math.max(0, n.z * 1.4 - .1))) * WILDEST : hair * LONG) * (.72 + .36 * rnd()), half = wide * (.6 + .4 * Math.min(1, hair * 3)), tone = .9 + .28 * rnd(), first = P.length / 3, px = at(pos, 'getX'), py = at(pos, 'getY'), pz = at(pos, 'getZ'), up = wild ? .62 : 1, jo = A.skinIndex.getX(ix[i]); let cr = at(col, 'getX'), cg = at(col, 'getY'), cb = at(col, 'getZ');
    if (wild) { const o = near(px, py, pz); to.set(cube[o] / 255 - .5, cube[o + 1] / 255 - .5, cube[o + 2] / 255 - .5).multiplyScalar(2.55 / TUFT / TUFTS * .8); to.addScaledVector(n, -to.dot(n)); const cream = cb / Math.max(cr, .001); if (cream > .12 && cream < .6 && hair > .5) { const pale = cream > .28 + .16 * rnd(); [cr, cg, cb] = pale ? [.8, .72, .6] : [.62, .16, .025]; } }
    for (const [h, s] of [[0, -1], [0, 1], [.55, -.7], [.55, .7], [1, 0]]) { reach.copy(n).multiplyScalar(len * up * h * (1 - .42 * h)).addScaledVector(d, len * (.35 * h + 1.05 * h * h)).addScaledVector(side, s * half); if (wild) reach.addScaledVector(to, h * h); reach.divideScalar(unit);
      P.push(px, py, pz); N.push(n.x, n.y, n.z); const shade = tone * (.7 + .42 * h); K.push(cr * shade, cg * shade, cb * shade); J.push(jo, 0, 0, 0); R.push(reach.x, reach.y, reach.z); }
    I.push(first, first + 1, first + 2, first + 1, first + 3, first + 2, first + 2, first + 3, first + 4);
  }
  const g = new THREE.BufferGeometry(), weight = new Float32Array(J.length); for (let i = 0; i < weight.length; i += 4) weight[i] = 1;
  for (const [name, list, size] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['reach', R, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4)); g.setIndex(I); g.boundingSphere = shared.boundingSphere; loose.set(id, g); return g;
}

function looseHairs(id, mesh, face, shared, uniforms) {
  const lm = new THREE.MeshLambertMaterial({name: 'coat', vertexColors: true, side: THREE.DoubleSide});
  lm.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 reach;uniform float coHat,coGrown;varying float vCoBare;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCoBare=vFc.w*smoothstep(coHat-.035,coHat,vFc.y);transformed+=reach*coGrown*(1.-vCoBare);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCoBare;uniform vec3 plSun;uniform float plDusk;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vCoBare>.5)discard;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);')   // lit like the coat it stands in, on both sides
      .replace('#include <opaque_fragment>', `if(fcIn>.5)discard;float coRim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2)*(.2+.8*smoothstep(-.75,.1,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
        outgoingLight+=diffuseColor.rgb*(.07+coRim*(vec3(1.,.9,.78)*.6+vec3(1.,.8,.52)*(max(0.,dot(normal,plSun))+max(0.,-plSun.z)*.6)))+vec3(1.,.58,.28)*coRim*coRim*plDusk*.3;\n#include <opaque_fragment>`);
    face.fur(sh); cornerLight(sh);
  };
  lm.customProgramCacheKey = () => 'plush-locks';
  const locks = new THREE.SkinnedMesh(locksGeometry(id, shared, uniforms.coUnit.value), lm); locks.name = 'coat'; locks.bind(mesh.skeleton, mesh.bindMatrix); locks.frustumCulled = false; locks.castShadow = locks.receiveShadow = false;
  locks.position.copy(mesh.position); locks.quaternion.copy(mesh.quaternion); locks.scale.copy(mesh.scale); mesh.parent.add(locks); return locks;
}

/* The layers need far fewer triangles than the skin under them: which corners do is worked out beforehand (tools/characters/
   coats.mjs → assets/characters/coats.bin). Without that file, or after a model has changed, every triangle is drawn. */
let fewer = {};
export const coatsReady = fetch(new URL('../../assets/characters/coats.bin', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).then(b => {
  if (!b) return; const list = new Uint16Array(b), ids = ORDER; let at = ids.length * 3;
  ids.forEach((id, i) => { const [points, corners, count] = list.subarray(i * 3, i * 3 + 3); fewer[id] = {points, corners, index: list.slice(at, at + count)}; at += count; });
}).catch(() => {});
function layerIndex(id, shared) { const f = fewer[id], n = shared.attributes.position.count; return f && f.points === n && f.corners === shared.index.count % 65536 ? new THREE.BufferAttribute(f.index, 1) : shared.index; }

/** The coat over `mesh` (the near fur of a friend); null where the model has no hair. */
export function createCoat(id, mesh, face, {dusk, sun, cloak = {value: 0}}) {
  const shared = face && coatGeometry(id, mesh, face.frame, face.at); if (!shared) return null;
  const g = new THREE.InstancedBufferGeometry(); Object.assign(g.attributes, shared.attributes); g.setIndex(layerIndex(id, shared)); g.instanceCount = MOST - 1; g.boundingSphere = shared.boundingSphere;
  const small = id === 'bird' || id === 'kingfisher', fluffy = FLUFFY.has(id), wild = WILD.has(id), uniforms = {coLongest: {value: wild ? WILDEST : fluffy ? LONG : SHORT}, coFluffy: {value: fluffy ? 1 : 0}, coLayers: {value: MOST}, coUnit: {value: face.frame(mesh.skeleton.bones.find(b => b.name === 'body')).s}, coFine: {value: small ? 420 : 150}, coSoft: {value: 1}, coHat: {value: 9}, coCloak: cloak, coGrown: {value: 1}, plDusk: dusk, plSun: sun};
  if (wild) uniforms.coTufts = {value: tufts()};
  const m = new THREE.MeshLambertMaterial({name: 'coat', vertexColors: true, transparent: true});
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VERTEX).replace('#include <begin_vertex>', '#include <begin_vertex>' + (wild ? GROW.replace('color.a*', 'pow(color.a,.85)*(1.-.4*smoothstep(.1,.8,normal.z))*').replace('.75,.85', '.95,.95') : GROW));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FRAGMENT + (wild ? '\nuniform highp sampler3D coTufts;' : '')).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + (wild ? WILD_HAIR : HAIR)).replace('#include <color_fragment>', '#include <color_fragment>' + (wild ? WILD_COLOUR : ''))
      .replace('#include <opaque_fragment>', `if(fcIn>.5)discard;float coLong=smoothstep(.004,.018,vCoLen),coDeep=mix(1.,mix(.62,1.14,smoothstep(0.,.8,vCoH))*(.86+.28*coHair),.3+.7*coLong);${wild ? 'coDeep*=mix(.64,1.36,smoothstep(.0,.7,vCoH))*mix(1.02,(1.12-.42*coE*smoothstep(.0,.07,vCoLen))*(.88+.26*coK.a),(.12+.88*coNear)*(1.-.7*coPale));' : ''}
        float coRim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2)*(.2+.8*smoothstep(-.75,.1,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
        outgoingLight=outgoingLight*coDeep+diffuseColor.rgb*(.07+coRim*vCoH*(vec3(1.,.9,.78)*.6+vec3(1.,.8,.52)*(max(0.,dot(normal,plSun))+max(0.,-plSun.z)*.6)))+vec3(1.,.58,.28)*coRim*coRim*plDusk*.3;
        diffuseColor.a=coA;\n#include <opaque_fragment>`);
    face.fur(sh); cornerLight(sh);
  };
  m.customProgramCacheKey = () => wild ? 'plush-coat-wild' : 'plush-coat';
  const coat = new THREE.SkinnedMesh(g, m); coat.name = 'coat'; coat.bind(mesh.skeleton, mesh.bindMatrix); coat.frustumCulled = false; coat.castShadow = coat.receiveShadow = false;
  coat.position.copy(mesh.position); coat.quaternion.copy(mesh.quaternion); coat.scale.copy(mesh.scale); mesh.parent.add(coat);
  const locks = (fluffy || wild) && looseHairs(id, mesh, face, shared, uniforms);
  return {mesh: coat, /** Under a hat the hair lies flat: from height y of the head upwards (null: no hat). */
    hat(y) { uniforms.coHat.value = y ?? 9; }, /** Under the raincoat, 0…1. */ cloak(k) { uniforms.coCloak.value = k; },
    /** How full the coat is, 0 (none) … 1: fewer layers, and at last shorter hair, so that it goes without a jump. */
    // (the outermost layer is where the last hair has just ended, so it is never drawn)
    layers(k) { const most = wild ? MOST - 2 : MOST, n = Math.min(most, Math.max(4, Math.round(most * k))); coat.visible = k > .02; if (locks) locks.visible = coat.visible; g.instanceCount = n - 1; uniforms.coLayers.value = n; uniforms.coGrown.value = Math.min(1, k * 2.2); }};
}
