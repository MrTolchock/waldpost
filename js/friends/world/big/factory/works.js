/* What the dwarfs' works are made of (assets/factory/works.bin and surfaces.webp, written by tools/factory/): the hall in
   one piece, with its light worked out beforehand in three parts (lanterns, fires, the day from above) which can be
   turned up and down; and everything that moves in it as one more piece: each part knows its number, and a small picture
   holds where every part is, so that a hundred machines and dwarfs cost no more than one. What moves takes its light
   from a grid of points in the air of the hall. */
import {THREE} from '../../../../scene/materials.js';
import {AIR, LIFT} from './plan.js';

/** The belts and how fast each runs when the long shaft turns: 128 + the radius of the wheel that moves it, in centimetres. */
const BELTS = {9: 128 + 31, 10: 128 + 13, 11: 128 - Math.round(100 * (LIFT.r + .01) * LIFT.by / LIFT.pulley)};
const TYPES = {u8: Uint8Array, i8: Int8Array, u16: Uint16Array, i16: Int16Array, u32: Uint32Array}, PICTURES = 8;
let loading = null, files = {bin: () => fetch(new URL('../../../../../assets/factory/works.bin', import.meta.url)).then(r => { if (!r.ok) throw new Error('works ' + r.status); return r.arrayBuffer(); }), picture: () => new URL('../../../../../assets/factory/surfaces.webp', import.meta.url).href};
/** For a page that keeps its files elsewhere. */
export const filesFrom = f => { files = f; };

/** Loads both files once; everybody gets the same promise. */
export function loadWorks() { return loading ||= Promise.all([files.bin().then(unzip).then(read), surfaces()]).then(([works, picture]) => ({...works, picture})).catch(e => { loading = null; throw e; }); }
const unzip = b => new Uint8Array(b, 0, 2)[0] === 0x1f ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
function read(buf) {
  const n = new Uint32Array(buf, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), bytes = new Uint8Array(buf, 4 + n);
  const column = c => { const A = new TYPES[c.type](c.n * c.w), B = A.BYTES_PER_ELEMENT, m = c.n, at = c.data[0]; for (let k = 0; k < c.w; k++) { let v = 0; for (let i = 0; i < m; i++) { let d = 0; for (let b = 0; b < B; b++) d |= bytes[at + (b * c.w + k) * m + i] << 8 * b; v = v + d | 0; A[i * c.w + k] = v; } } return A; };
  const open = p => { const o = {}; for (const k in p) o[k] = p[k]?.data ? column(p[k]) : p[k]; return o; };
  const hall = open(head.hall), pieces = {}; for (const k in head.pieces) pieces[k] = open(head.pieces[k]);
  return {hall, pieces, air: {...head.air, data: bytes.slice(head.air.data[0], head.air.data[0] + head.air.data[1])}};
}
async function surfaces() {
  const img = new Image(); img.src = await files.picture(); await img.decode(); const n = img.naturalWidth, c = document.createElement('canvas'); c.width = n; c.height = n * PICTURES; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(img, 0, 0);
  const t = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, n, n * PICTURES).data.buffer), n, n, PICTURES); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; c.width = 0; return t;
}

const COMMON = `
  vec3 fromOct(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);return normalize(n);}`;
const PAINT = `
  uniform highp sampler2DArray uSurf;uniform samplerCube uEnv;uniform vec3 uHaze;uniform float uGlow,uThick;
  varying vec3 vC,vL,vN,vP;varying vec2 vUv;varying vec4 vM;varying float vBelt;
  // paint, light, what it mirrors, its own glow, the warm dust in the air
  vec4 painted(vec3 heat,float clear){
    vec3 t=texture(uSurf,vec3(vUv,floor(vM.x+.5))).rgb*2.;t*=t*.55+.45;vec3 a=vC*t,n=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)n=-n;
    float f=pow(1.-max(0.,dot(n,v)),4.),shine=vM.y*clamp(dot(t,vec3(.33)),.35,1.5);
    vec3 c=a*vL*(1.-.62*vM.z),r=reflect(-v,n);float open=clamp(dot(vL,vec3(.33))*1.6+.12,0.,1.3);
    if(vM.y>.02){vec3 e=textureLod(uEnv,r,mix(4.2,1.1,vM.y)).rgb;c+=e*open*shine*mix(vec3(.05+.5*f),min(a*1.7+.06,vec3(1.))+.3*f,vM.z);}
    c+=a*vL*f*.35;c+=vC*vM.w*vM.w*uGlow;c+=heat;if(vBelt>-.5)c*=.75+.5*step(.12,abs(fract(vBelt*4.)-.5));
    float d=length(cameraPosition-vP);c=mix(c,uHaze,(1.-exp(-max(0.,d-5.)*uThick))*step(vM.w,.5)*.9);
    return vec4(c,clear<1.?clamp(clear+f*.5+dot(c,vec3(.1)),0.,1.):1.);}
`, END = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;

export function createWorks(files, renderer) {
  const {hall, pieces, air, picture} = files, group = new THREE.Group();
  /* the light, for all: how strong the lanterns, the fires and the day are now */
  const env = new THREE.WebGLCubeRenderTarget(64, {type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
  const light = {uSurf: {value: picture}, uEnv: {value: env.texture}, uK: {value: new THREE.Vector3(1, 1, 1)}, uFireC: {value: new THREE.Color(1.75, .72, .2)}, uDayC: {value: new THREE.Color(.86, 1.02, 1.22)}, uGlow: {value: 3.4}, uHaze: {value: new THREE.Color(.13, .075, .038)}, uThick: {value: .022}, uBelt: {value: 0}};
  const attr = (A, w, norm) => new THREE.BufferAttribute(A, w, norm);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', attr(hall.position, 3, true)); g.setAttribute('uv', attr(hall.uv, 2)); g.setAttribute('aN', attr(hall.normal, 2, true)); g.setAttribute('aMat', attr(hall.aMat, 4)); g.setAttribute('color', attr(hall.color, 3, true)); g.setAttribute('aLamp', attr(hall.aLamp, 3, true)); g.setAttribute('aFire', attr(hall.aFire, 2, true)); g.setIndex(attr(hall.index, 1));
  const still = new THREE.Mesh(g, new THREE.ShaderMaterial({vertexColors: true, uniforms: {...light, uLo: {value: new THREE.Vector3(...hall.lo)}, uBig: {value: new THREE.Vector3(...hall.hi.map((h, i) => h - hall.lo[i]))}, uPeak: {value: new THREE.Vector3(...hall.peak)}},
    vertexShader: `attribute vec2 aN,aFire;attribute vec3 aLamp;attribute vec4 aMat;uniform vec3 uLo,uBig,uPeak,uK,uFireC,uDayC;varying vec3 vC,vL,vN,vP;varying vec2 vUv;varying vec4 vM;varying float vBelt;${COMMON}
      void main(){vec4 w=modelMatrix*vec4(uLo+position*uBig,1.);vP=w.xyz;vN=mat3(modelMatrix)*fromOct(aN);vUv=uv/600.;vC=color*color;vM=vec4(aMat.x,aMat.yzw/255.);vBelt=-1.;
        vL=aLamp*aLamp*uPeak.x*uK.x+uFireC*(aFire.x*aFire.x*uPeak.y*uK.y)+uDayC*(aFire.y*aFire.y*uPeak.z*uK.z);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${PAINT}void main(){gl_FragColor=painted(vec3(0.),1.);${END}}`})); still.frustumCulled = false; still.name = 'works hall'; group.add(still);
  still.userData.mirror = () => { const cam = new THREE.CubeCamera(.1, 30, env); return cam; };

  /* the air: three small blocks of light, one for each kind */
  const [nx, ny, nz] = air.n, block = nx * ny * nz * 4, airs = [0, 1, 2].map(k => { const t = new THREE.Data3DTexture(air.data.slice(k * block, (k + 1) * block), nx, ny, nz); t.minFilter = t.magFilter = THREE.LinearFilter; t.format = THREE.RGBAFormat; t.unpackAlignment = 1; t.needsUpdate = true; return t; });

  /* the parts: added one by one, then sealed into two meshes (solid, glass) */
  const root = new THREE.Object3D(), parts = [];
  /** A part of its own kind; `colours`: slot → colour. It is an Object3D: move it, hang things on it, hide it. */
  function part(name, parent = root, colours = null) { if (!pieces[name]) throw new Error('no piece ' + name); const o = new THREE.Object3D(); Object.assign(o, {piece: name, colours, heat: 0, tint: new THREE.Color(1, 1, 1), number: parts.length}); parts.push(o); parent.add(o); return o; }
  let where = null, data = null; const moving = {uWhere: {value: null}};
  function seal() {
    const N = parts.length, H = N; data = new Float32Array(4 * 4 * H); where = new THREE.DataTexture(data, 4, H, THREE.RGBAFormat, THREE.FloatType); where.needsUpdate = true; moving.uWhere.value = where;
    const made = [false, true].map(glassy => {
      const want = parts.filter(p => (p.piece === 'pane' || p.piece === 'glass' || p.piece === 'blob') === glassy); let nv = 0, ni = 0; for (const p of want) { nv += pieces[p.piece].corners; ni += pieces[p.piece].index.length; }
      const pos = new Float32Array(nv * 3), uv = new Int16Array(nv * 2), nor = new Int8Array(nv * 2), mat = new Uint8Array(nv * 4), col = new Uint8Array(nv * 4), num = new Uint16Array(nv), belt = new Uint8Array(nv), idx = new Uint32Array(ni), c = new THREE.Color(); let v = 0, i = 0;
      for (const p of want) { const q = pieces[p.piece], k = q.size / 32767, tone = {}; for (const s in p.colours || {}) { c.set(p.colours[s]); tone[s] = [c.r, c.g, c.b].map(x => Math.sqrt(x)); }
        for (let a = 0; a < q.position.length; a++) pos[v * 3 + a] = q.position[a] * k; uv.set(q.uv, v * 2); nor.set(q.normal, v * 2); mat.set(q.aMat, v * 4); col.set(q.color, v * 4); num.fill(p.number, v, v + q.corners);
        for (let a = 0; a < q.corners; a++) { const s = q.slot[a], t = tone[s]; if (t) for (let b = 0; b < 3; b++) col[(v + a) * 4 + b] = Math.min(255, q.color[a * 4 + b] * t[b]); belt[v + a] = BELTS[s] || 0; }
        for (let a = 0; a < q.index.length; a++) idx[i + a] = q.index[a] + v; v += q.corners; i += q.index.length; }
      const m = new THREE.BufferGeometry(); m.setAttribute('position', attr(pos, 3)); m.setAttribute('uv', attr(uv, 2)); m.setAttribute('aN', attr(nor, 2, true)); m.setAttribute('aMat', attr(mat, 4)); m.setAttribute('color', attr(col, 4, true)); m.setAttribute('aPart', attr(num, 1)); m.setAttribute('aBelt', attr(belt, 1)); m.setIndex(attr(idx, 1));
      const from = new THREE.Vector3(...AIR.from), size = new THREE.Vector3(...AIR.to).sub(from);
      const mesh = new THREE.Mesh(m, new THREE.ShaderMaterial({vertexColors: true, transparent: glassy, depthWrite: !glassy, uniforms: {...light, ...moving, uFrom: {value: from}, uSize: {value: size}, uTop: {value: new THREE.Vector3(...air.top)}, uA: {value: airs[0]}, uB: {value: airs[1]}, uD: {value: airs[2]}},
        vertexShader: `attribute vec2 aN;attribute vec4 aMat;attribute float aPart,aBelt;uniform highp sampler2D uWhere;uniform highp sampler3D uA,uB,uD;uniform vec3 uFrom,uSize,uTop,uK,uFireC,uDayC;uniform float uBelt;varying vec3 vC,vL,vN,vP,vHeat;varying vec2 vUv;varying vec4 vM;varying float vBelt;${COMMON}
          float from(vec4 q,float top,vec3 n){float l=q.r*q.r*top;return max(l*.18,l*(1.+dot((q.gba*2.-1.)*2.2,n)));}
          void main(){int k=int(aPart+.5);vec4 a=texelFetch(uWhere,ivec2(0,k),0),b=texelFetch(uWhere,ivec2(1,k),0),c=texelFetch(uWhere,ivec2(2,k),0),e=texelFetch(uWhere,ivec2(3,k),0);
            vec4 o=vec4(position,1.);vec3 p=vec3(dot(a,o),dot(b,o),dot(c,o)),q=fromOct(aN),n=normalize(vec3(dot(a.xyz,q),dot(b.xyz,q),dot(c.xyz,q))+1e-6);
            vec3 s=clamp((p-uFrom)/uSize,.01,.99);float ao=color.a;
            vL=(vec3(1.32,.82,.38)*from(texture(uA,s),uTop.x,n)*uK.x+uFireC*from(texture(uB,s),uTop.y,n)*uK.y+uDayC*from(texture(uD,s),uTop.z,n)*uK.z)*(.25+.75*ao)*1.15;
            vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;vC=color.rgb*color.rgb*1.4*e.gba;vM=vec4(aMat.x,aMat.yzw/255.);vUv=uv/600.;vBelt=aBelt>.5?vUv.y+fract(uBelt*(aBelt-128.)*.08)*.25:-1.;
            float h=e.r;vHeat=h*h*vec3(3.4,1.25*h,.5*h*h*h)*1.3;gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader: `varying vec3 vHeat;${PAINT}void main(){gl_FragColor=painted(vHeat,${glassy ? '.3' : '1.'});${END}}`})); mesh.frustumCulled = false; mesh.name = glassy ? 'works glass' : 'works parts'; mesh.renderOrder = glassy ? 5 : 0; group.add(mesh); return mesh; });
    return made;
  }
  /** Writes where every part is now. */
  function settle() { root.updateMatrixWorld(true); for (const p of parts) { let show = true; for (let o = p; o; o = o.parent) if (!o.visible) { show = false; break; } const e = p.matrixWorld.elements, o = p.number * 16; if (!show) { data.fill(0, o, o + 16); continue; } for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[o + r * 4 + c] = e[c * 4 + r]; data[o + 12] = p.heat; data[o + 13] = p.tint.r; data[o + 14] = p.tint.g; data[o + 15] = p.tint.b; } where.needsUpdate = true; }
  /** What copper and glass mirror: the hall itself, looked at once from its middle. */
  function mirror(renderer, scene) { const cam = new THREE.CubeCamera(.1, 30, env); cam.position.set(.2, -.4, -6.6); group.add(cam); group.updateWorldMatrix(true, true); const was = {tone: renderer.toneMapping, vis: []}; scene.children.forEach(o => { was.vis.push(o.visible); o.visible = false; }); let top = group; while (top.parent && top.parent !== scene) top = top.parent; top.visible = true; for (const c of group.children) { c.userData.was = c.visible; c.visible = c === still; } still.material.uniforms.uEnv = {value: null}; renderer.toneMapping = THREE.NoToneMapping; const bg = scene.background; scene.background = new THREE.Color(.17, .1, .05); cam.update(renderer, scene); scene.background = bg; renderer.toneMapping = was.tone; still.material.uniforms.uEnv = light.uEnv; for (const c of group.children) c.visible = c.userData.was ?? true; scene.children.forEach((o, i) => { o.visible = was.vis[i]; }); group.remove(cam); }
  return {group, still, light, root, parts, part, seal, settle, mirror, pieces};
}
