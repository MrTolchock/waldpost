/* The coat of a plush friend: real short fur over the painted model. The near model is drawn again in thin layers, each a
   little further out (one instanced draw call); in every layer the fragment shader keeps only the hairs that reach so high,
   thinner toward their tips. How long the hair is comes with the model (alpha of its vertex colours, tools/characters/
   plush.js): long on tail, cheeks and chest, short on the muzzle, none on paws, cloth, nose and eyes. Which way it lies is
   worked out once here: down the body, back from the nose, along the tail. The face (faces.js) is painted on it too.
   The number of layers follows the distance and how well the device keeps up. */
import {THREE} from '../scene/materials.js';

/** Longest hair in model units (a friend is about one unit tall). */
export const LONGEST = .085;
const MOST = 11;

const VERTEX = `
attribute vec3 comb;uniform float coLayers,coUnit,coHat,coGrown;varying float vCoH,vCoLen;varying vec3 vCoP,vCoN;`;
const GROW = `
 float coH=(float(gl_InstanceID)+1.)/coLayers,coL=color.a*${LONGEST.toFixed(4)}*coGrown;coL*=1.-vFc.w*smoothstep(coHat-.035,coHat,vFc.y);vCoH=coH;vCoLen=coL;vCoP=position*coUnit;vCoN=normal;
 transformed+=(normal*coL*coH*(1.-.38*coH)+comb*coL*(.35*coH+.75*coH*coH))/coUnit;`;
const FRAGMENT = `
varying float vCoH,vCoLen;varying vec3 vCoP,vCoN;uniform float coFine,coSoft;uniform vec3 plSun;uniform float plDusk;
vec3 coHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float coHair;`;
/* One hair per small cell of space; it stands on the skin, so every layer finds it at the same place. */
const HAIR = `
 if(vCoLen<.0025)discard;
 vec3 coQ=vCoP*coFine,coC=floor(coQ),coR=coHash(coC+17.);vec3 coD=coQ-coC-.5-(coR-.5)*.55,coN=normalize(vCoN);coD-=coN*dot(coD,coN);
 float coTall=.55+.45*coR.y,coU=vCoH/coTall,coW=length(fwidth(coQ))*.6;
 float coThick=.62*sqrt(max(0.,1.-coU)),coA=coU>=1.?0.:smoothstep(coThick+coW*.5,coThick-coW*.5-.12,length(coD));
 coA=mix(coA,smoothstep(1.,.35,vCoH)*.8,smoothstep(.55,1.5,coW))*coSoft;
 if(coA<.16)discard;coHair=coR.z;`;

/* Which way the hair lies at p (in the space of its joint). */
function lie(name, p, face, out) {
  if (name === 'head' || (name === 'body' && face?.joint === 'body' && p.y > face.eye.y - face.eye.r * 3)) { const y = (face.mouth?.y ?? face.eye.y) + .02; out.set(p.x * 1.25, p.y - y - .05, (p.z - face.eye.z - .08) * .9); if (p.y < y) out.y -= .12; return out.normalize(); }
  if (name.startsWith('ear')) return out.set(p.x * .5, 1, -.35).normalize();
  if (name === 'tail') return out.copy(p).multiplyScalar(4).add(s2.set(0, .5, -.4)).normalize();
  return out.set(p.x * .8, -1, -.12).normalize();
}
const s1 = new THREE.Vector3(), s2 = new THREE.Vector3(), s3 = new THREE.Vector3();
// slow waves through space: they part the coat into small tufts
const wave = (x, y, z, f, o) => Math.sin(x * f + 1.7 * Math.sin(y * f * .8 + o)) * Math.cos(z * f * 1.1 + y * f + o * 2);

const combed = new Map();   // one geometry per friend, shared by all who look like it
function coatGeometry(id, mesh, frame, face) {
  if (combed.has(id)) return combed.get(id);
  const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color, joint = g.attributes.skinIndex, bones = mesh.skeleton.bones;
  if (col.itemSize < 4) { combed.set(id, null); return null; }
  const comb = new Int8Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    if (col.getW(i) < .02) continue; const b = bones[joint.getX(i)], f = frame(b), p = s1.set(pos.getX(i) * f.s + f.x, pos.getY(i) * f.s + f.y, pos.getZ(i) * f.s + f.z), n = s2.set(nor.getX(i), nor.getY(i), nor.getZ(i)).normalize();
    const nx = n.x, ny = n.y, nz = n.z, d = lie(b.name, p, face, s3); d.x += wave(p.x, p.y, p.z, 34, 0) * .42; d.y += wave(p.y, p.z, p.x, 31, 1) * .3; d.z += wave(p.z, p.x, p.y, 34, 2) * .42;
    n.set(nx, ny, nz); d.addScaledVector(n, -d.dot(n)); const l = Math.min(1, d.length()); if (l > .001) d.normalize().multiplyScalar(l);
    comb.set([d.x * 127, d.y * 127, d.z * 127, 0], i * 4);
  }
  // only what has hair is drawn again
  const index = g.index.array, keep = []; for (let i = 0; i < index.length; i += 3) if (col.getW(index[i]) + col.getW(index[i + 1]) + col.getW(index[i + 2]) > .09) keep.push(index[i], index[i + 1], index[i + 2]);
  const out = new THREE.InstancedBufferGeometry(); for (const [name, a] of Object.entries(g.attributes)) out.setAttribute(name, a);
  out.setAttribute('comb', new THREE.BufferAttribute(comb, 4, true)); out.setIndex(new THREE.BufferAttribute(new index.constructor(keep), 1)); out.instanceCount = MOST; out.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);
  const made = keep.length ? out : null; combed.set(id, made); return made;
}

/** The coat over `mesh` (the near fur of a friend); null where the model has no hair. */
export function createCoat(id, mesh, face, {dusk, sun}) {
  const shared = face && coatGeometry(id, mesh, face.frame, face.at); if (!shared) return null;
  const g = new THREE.InstancedBufferGeometry(); Object.assign(g.attributes, shared.attributes); g.setIndex(shared.index); g.boundingSphere = shared.boundingSphere;
  const small = id === 'bird' || id === 'kingfisher', uniforms = {coLayers: {value: MOST}, coUnit: {value: face.frame(mesh.skeleton.bones.find(b => b.name === 'body')).s}, coFine: {value: small ? 420 : 150}, coSoft: {value: 1}, coHat: {value: 9}, coGrown: {value: 1}, plDusk: dusk, plSun: sun};
  const m = new THREE.MeshLambertMaterial({name: 'coat', vertexColors: true, transparent: true});
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + VERTEX).replace('#include <begin_vertex>', '#include <begin_vertex>' + GROW);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FRAGMENT).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + HAIR)
      .replace('#include <opaque_fragment>', `if(fcIn>.5)discard;float coLong=smoothstep(.004,.018,vCoLen),coDeep=mix(1.,mix(.62,1.14,smoothstep(0.,.8,vCoH))*(.86+.28*coHair),.3+.7*coLong);
        float coRim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2);
        outgoingLight=outgoingLight*coDeep+diffuseColor.rgb*(.07+coRim*vCoH*(vec3(1.,.9,.78)*.6+vec3(1.,.8,.52)*(max(0.,dot(normal,plSun))+max(0.,-plSun.z)*.6)))+vec3(1.,.58,.28)*coRim*coRim*plDusk*.3;
        diffuseColor.a=coA;\n#include <opaque_fragment>`);
    face.fur(sh);
  };
  m.customProgramCacheKey = () => 'plush-coat';
  const coat = new THREE.SkinnedMesh(g, m); coat.name = 'coat'; coat.bind(mesh.skeleton, mesh.bindMatrix); coat.frustumCulled = false; coat.castShadow = coat.receiveShadow = false;
  coat.position.copy(mesh.position); coat.quaternion.copy(mesh.quaternion); coat.scale.copy(mesh.scale); mesh.parent.add(coat);
  return {mesh: coat, /** Under a hat the hair lies flat: from height y of the head upwards (null: no hat). */
    hat(y) { uniforms.coHat.value = y ?? 9; },
    /** How full the coat is, 0 (none) … 1: fewer layers, and at last shorter hair, so that it goes without a jump. */
    layers(k) { const n = Math.min(MOST, Math.max(4, Math.round(MOST * k))); coat.visible = k > .02; g.instanceCount = n; uniforms.coLayers.value = n; uniforms.coGrown.value = Math.min(1, k * 2.2); }};
}
