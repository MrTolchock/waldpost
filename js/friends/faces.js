/* The living face of a plush friend. Brows, mouth, eyelids, iris and blush are drawn on the model by its own fur and eye
   shaders, at the places the look-dev characters give (face-data.js), so a face can take any expression without extra
   meshes or draw calls:
   - eyes: iris and pupil that look about, upper and lower lids in the colour of the fur (blink, sleepy, cross, sad, the
     happy arch), larger pupils for delight, two fixed catchlights;
   - brows: rise, frown and lean, each on its own;
   - mouth: from the resting smile to a grin, a laugh, an "oh", a pout; it chews and chatters; the chin drops with it and
     the cheeks rise in a smile (a few vertices move in the vertex shader).
   A MOOD names where all of this should be; the face glides there. Poses still close the eyes by `eye.scale.y`
   (blink, sleep, a squint): that becomes a lid here. With reduced motion faces change their mood, but nothing darts about. */
import {THREE} from '../scene/materials.js';
import {FACE} from './face-data.js';

const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
// Friends without a drawn smile: the owl's beak opens when it calls or yawns.
const BEAK = {owl: {kind: 'beak', y: .128, w: .03, r: .003, drop: 0, lift: 0, top: null, color: '7a4a16'}};
const KIND = {smile: 0, wide: 0, round: 1, beak: 2};

/* What a face does. Lids: up/low 0 open … 1 shut, lean + cross … - sad, arch + "^" … - "‿". Brows: lift, lean (+ sad/anxious,
   - cross), odd (one higher). Mouth: smile 1 = as painted, wide = width, open, round (an "oh"), side (to one side).
   Pupil size, big = eye size, blush, puff = cheeks. */
const CALM = {up: 0, low: 0, lean: 0, arch: -.35, lift: 0, brow: 0, odd: 0, smile: 1, wide: 1, open: 0, round: 0, side: 0, tongue: 0, pupil: 1, big: 1, blush: .12, puff: 0};
const mood = o => ({...CALM, ...o});
export const MOODS = {
  calm: CALM,
  friendly: mood({low: .16, arch: .6, lift: .25, smile: 1.45, wide: 1.1, blush: .3, pupil: 1.08}),
  happy: mood({up: .1, low: .55, arch: .8, lift: .55, smile: 1.8, wide: 1.2, open: .45, blush: .55, pupil: 1.12}),
  delighted: mood({lift: 1, brow: .15, smile: 1.7, wide: 1.2, open: .85, blush: .6, pupil: 1.32, big: 1.08}),
  laugh: mood({up: 1, low: 1, arch: 1, lift: .75, brow: .1, smile: 1.9, wide: 1.3, open: 1, tongue: 1, blush: .75}),
  giggle: mood({up: .9, low: .95, arch: .95, lift: .6, brow: .25, smile: 1.9, wide: 1, open: .25, blush: .9}),
  surprised: mood({lift: 1.35, brow: .25, smile: .1, wide: .62, open: .8, round: 1, pupil: .72, big: 1.13}),
  startled: mood({lift: 1.5, brow: .7, smile: -.5, wide: .8, open: .55, round: .5, pupil: .55, big: 1.17}),
  curious: mood({lift: .55, odd: .8, smile: .9, wide: .85, side: .3, pupil: 1.15, big: 1.03}),
  thinking: mood({up: .2, lift: .3, odd: 1, brow: -.15, smile: .15, wide: .72, side: .75, pupil: .95}),
  shy: mood({up: .3, low: .2, lean: -.35, arch: .4, lift: .45, brow: .7, smile: 1.25, wide: .75, blush: 1, pupil: 1.15}),
  proud: mood({up: .52, low: .22, arch: .3, lift: .75, smile: 1.6, wide: 1.1, side: .25, blush: .3}),
  sly: mood({up: .38, low: .3, lean: .3, lift: .35, odd: .9, brow: -.4, smile: 1.6, wide: 1.05, side: .8, blush: .25}),
  sleepy: mood({up: .62, low: .12, arch: -.6, lift: .1, brow: .3, smile: .7, wide: .85}),
  asleep: mood({up: 1, low: 1, arch: -.75, lift: -.1, smile: 1.1, wide: .9, blush: .35}),
  bliss: mood({up: 1, low: 1, arch: .75, lift: .5, brow: .15, smile: 1.7, wide: 1.1, blush: .7}),
  yawn: mood({up: 1, low: .9, arch: -.2, lift: .9, brow: .5, smile: .2, wide: .9, open: 1.25, round: 1, tongue: 1}),
  sad: mood({up: .3, low: .05, lean: -.75, lift: .1, brow: 1.1, smile: -1.1, wide: .8, pupil: 1.2, blush: .05}),
  cross: mood({up: .3, low: .22, lean: .85, lift: -.55, brow: -1.1, smile: -.9, wide: .8, pupil: .85, blush: .35, puff: .5}),
  disgust: mood({up: .45, low: .5, lean: .35, lift: -.1, odd: .6, brow: -.4, smile: -1.4, wide: .85, side: .6, puff: .3}),
  effort: mood({up: .85, low: .85, lean: .5, arch: .1, lift: -.35, brow: -.7, smile: .2, wide: 1.05, puff: .8, blush: .5}),
  sing: mood({up: 1, low: 1, arch: .7, lift: .9, brow: .3, smile: .6, wide: .7, open: .8, round: .9, blush: .4}),
  chew: mood({low: .35, arch: .6, lift: .35, smile: 1.2, wide: .9, puff: .7, blush: .45}),
  whistle: mood({up: .15, lift: .9, smile: .2, wide: .4, open: .3, round: 1, puff: .5}),
};
// What a face does while a friend is busy with something the forest or the den names (a gesture brings its own mood).
const ACTION = {hello: 'delighted', wave: 'friendly', happy: 'laugh', eat: 'chew', bath: 'bliss', sleep: 'asleep', greet: 'friendly', hop: 'delighted', point: 'delighted'};
const TRICK = {   // [until u, mood] …
  dig: [[.72, 'effort'], [1, 'proud']], slap: [[.48, 'sly'], [.6, 'effort'], [1, 'laugh']], headturn: [[.6, 'thinking'], [1, 'proud']], spin: [[.75, 'happy'], [1, 'laugh']], flutter: [[1, 'happy']],
  curl: [[.75, 'shy'], [1, 'friendly']], leap: [[.25, 'effort'], [.7, 'delighted'], [1, 'proud']], butt: [[.5, 'cross'], [1, 'proud']], jump: [[1, 'delighted']],
  sniff: [[.55, 'curious'], [1, 'happy']], lean: [[.45, 'curious'], [.75, 'surprised'], [1, 'friendly']], poke: [[.6, 'curious'], [.74, 'surprised'], [1, 'giggle']], peep: [[.6, 'curious'], [.74, 'surprised'], [1, 'giggle']], lookup: [[.7, 'surprised'], [1, 'friendly']], shake: [[.85, 'effort'], [1, 'friendly']],
  peerdown: [[.45, 'surprised'], [.75, 'surprised'], [1, 'delighted']], comeup: [[1, 'delighted']],
  munch: [[.18, 'curious'], [.85, 'chew'], [1, 'bliss']], warm: [[.15, 'friendly'], [1, 'bliss']], dress: [[.7, 'thinking'], [1, 'proud']], undress: [[1, 'friendly']], raincoat: [[.3, 'curious'], [.75, 'delighted'], [1, 'proud']], coatoff: [[.35, 'effort'], [1, 'friendly']], divein: [[.22, 'sly'], [1, 'delighted']], surface: [[.5, 'effort'], [1, 'surprised']], gather: [[.35, 'curious'], [.7, 'delighted'], [1, 'proud']],
  refuse: [[.35, 'curious'], [.8, 'disgust'], [1, 'sly']], slide: [[1, 'laugh']], give: [[1, 'friendly']], climb: [[1, 'effort']],
  perch: [[1, 'delighted']], table: [[.1, 'happy'], [.17, 'curious'], [.42, 'bliss'], [.48, 'happy'], [.74, 'friendly'], [1, 'bliss']], honey: [[.1, 'delighted'], [.17, 'curious'], [.28, 'bliss'], [.34, 'curious'], [.48, 'bliss'], [.74, 'friendly'], [1, 'bliss']],
  spy: [[1, 'curious']], shaketree: [[1, 'effort']], bonk: [[.1, 'happy'], [.45, 'surprised'], [1, 'curious']], fetch: [[.6, 'curious'], [1, 'delighted']], pluck: [[.35, 'curious'], [1, 'delighted']], apple: [[.12, 'delighted'], [.9, 'chew'], [1, 'bliss']],
};
export function moodOf(state = {}) {
  if (state.mood && MOODS[state.mood]) return state.mood;
  if (state.action === 'trick') { const u = state.u || 0; return TRICK[state.trick]?.find(([to]) => u <= to)?.[1] || (typeof u === 'object' && MOODS[state.rest] ? state.rest : 'friendly'); }   // a pose that is told how far it is (u: {…}) comes with its own face
  return ACTION[state.action] || (state.rest && MOODS[state.rest] ? state.rest : 'calm');
}

const COLOURS = {ink: '#2a1810', ball: '#fbf3e4', white: '#f4e6cf', edge: '#c9ac86', low: '#a5642e', iris: '#6f3d1b', rim: '#33190b', pupil: '#150b06', gum: '#56191a', deep: '#2a0c0e', tongue: '#e0736b', blush: '#f0705c'};
const glsl = Object.entries(COLOURS).map(([k, v]) => { const c = new THREE.Color(v); return `const vec3 fc_${k}=vec3(${[c.r, c.g, c.b].map(x => x.toFixed(4)).join()});`; }).join('\n');

const FUR_VERTEX = `
uniform vec4 fcQ;uniform vec4 fcAt;uniform vec4 fcMouth;uniform vec4 fcSay;uniform vec4 fcEye;uniform vec2 fcCheek;varying vec4 vFc;`;
/* The chin gives way below an open mouth and the cheeks rise and fill (face space: the joint that carries the face). */
const FUR_MOVE = `
 vFc=vec4(position*fcQ.w+fcQ.xyz,abs(float(skinIndex.x)-fcAt.x)<.5?1.:0.);
 if(vFc.w>.5){vec3 q=vFc.xyz;float front=smoothstep(fcAt.y-.14,fcAt.y-.02,q.z),w=fcMouth.w;
  float chin=smoothstep(fcMouth.y,fcMouth.y-w*.9,q.y)*exp(-q.x*q.x/(w*w*2.6))*front;
  vec2 ch=vec2(abs(q.x)-fcEye.x*1.12,q.y-mix(fcEye.y,fcMouth.y,.62));float cheek=exp(-dot(ch,ch)/(w*w*1.1))*front;
  transformed+=vec3(sign(q.x)*cheek*.1*fcCheek.y,cheek*.16*fcCheek.x-chin*.34*fcSay.x,cheek*(.1*fcCheek.x+.26*fcCheek.y)+chin*.03*fcSay.x)*w/fcQ.w;}`;
const FUR_FRAGMENT = `
varying vec4 vFc;uniform vec4 fcAt;uniform vec4 fcMouth;uniform vec4 fcLine;uniform vec4 fcSay;uniform vec4 fcForm;uniform vec4 fcEye;uniform vec4 fcBrow;uniform vec4 fcBrowAt;uniform vec3 fcBrowUp;uniform vec3 fcInk;uniform vec3 fcBrowInk;uniform vec2 fcCheek;uniform float fcBlush;
${glsl}
float fcIn;
void fcPaint(inout vec3 col){
 // The softness of an edge comes from the neighbouring pixels, so it is worked out before anything returns: after the
 // return a phone's graphics chip leaves it undefined along the border, which drew a dotted line down the side of the head.
 vec2 q=vFc.xy;float aa=min(length(fwidth(q))*.75+1e-5,.03);fcIn=0.;if(vFc.w<.5||vFc.z<fcAt.z)return;float near=smoothstep(fcAt.z,fcAt.z+.05,vFc.z);
 // blush, soft, under the eyes
 vec2 ch=vec2(abs(q.x)-fcEye.x*1.38,(q.y-mix(fcEye.y,fcMouth.y,.62))*1.35);float cr=fcEye.w*1.05;
 col=mix(col,fc_blush,exp(-dot(ch,ch)/(cr*cr*.55))*fcBlush*.55*near);
 // brows: thick arcs, higher in the middle, each at its own height and lean
 if(fcBrow.w>0.){float s=sign(q.x),up=s<0.?fcBrowUp.x:fcBrowUp.y;float t=(abs(q.x)-fcBrow.x)/(fcBrow.z*.5),k=clamp(t,-1.,1.);
  float by=fcBrow.y+up+fcBrowAt.x+fcBrowAt.y*k+fcBrowAt.z*(1.-k*k)-fcBrowUp.z*k;float slope=(fcBrowAt.y-2.*fcBrowAt.z*k-fcBrowUp.z)/(fcBrow.z*.5);
  float r=fcBrow.w*(.4+.6*pow(1.-k*k*.96,.45));float d=length(vec2((t-k)*fcBrow.z*.5,(q.y-by)/sqrt(1.+slope*slope)))-r;
  col=mix(col,fcBrowInk*(1.+.5*smoothstep(-r,r,q.y-by)),smoothstep(aa,-aa,d));}
 // mouth
 float w=fcMouth.x*fcForm.y,r=fcMouth.z;vec2 m=vec2(q.x-fcForm.w*fcMouth.x*.22*(1.-.4*fcSay.x),q.y-fcMouth.y);
 if(fcLine.w<2.5){
  float u=clamp(abs(m.x)/w,0.,1.),flatten=1.-fcForm.z;
  float corner=(fcLine.y+.45*fcLine.x)*fcForm.x+(fcForm.x-1.)*fcMouth.x*.05;
  // the resting line: down from the middle, up to the corners
  float line=(-fcLine.x*(.45+.55*sin(3.1416*min(u/.9,1.)))*mix(1.,.55,clamp(fcSay.x,0.,1.))+corner*u*u*u)*flatten;
  float tall=fcSay.z*fcSay.x*mix(.95,1.05,fcForm.z),roof=sqrt(max(0.,1.-u*u));
  float top=line+roof*tall*.38*fcForm.z,low=line-roof*tall*mix(1.,.72,fcForm.z);
  float ends=length(vec2(max(abs(m.x)-w,0.),m.y-line));
  float edge=abs(m.x)<w?min(abs(m.y-top),abs(m.y-low))*mix(1.,.8,u):ends;
  float inside=step(abs(m.x),w)*smoothstep(-aa,aa,top-m.y)*smoothstep(-aa,aa,m.y-low)*step(.012,fcSay.x);
  float deep=(top-m.y)/max(top-low,1e-4);
  vec3 maw=mix(fc_deep,fc_gum,smoothstep(.05,.7,deep));
  vec2 tg=vec2(m.x/(w*.62),(m.y-low)/(tall*.42+1e-4));maw=mix(maw,fc_tongue,smoothstep(1.05,.85,length(tg))*fcSay.y);
  col=mix(col,maw,inside);fcIn=inside;
  float thick=r*(.55+.45*sqrt(max(0.,1.-u*u)))*mix(1.,1.15,fcSay.x);
  float show=fcLine.w>1.5?step(.04,fcSay.x):1.;
  col=mix(col,fcInk,smoothstep(aa,-aa,edge-thick)*show);
  // the short line under the nose
  if(fcLine.z>0.&&fcForm.z<.99){float ty=clamp(m.y,-fcLine.x*.45,fcLine.z);float d=length(vec2(q.x-fcForm.w*fcMouth.x*.22*smoothstep(fcLine.z,0.,ty),m.y-ty))-r*.85;col=mix(col,fcInk,smoothstep(aa,-aa,d)*(1.-inside));}
 }
}`;
const EYE_FRAGMENT = `
varying vec4 vFc;uniform vec4 fcLidL;uniform vec4 fcLidR;uniform vec4 fcLook;uniform vec3 fcFur;uniform vec3 fcFurLow;
${glsl}
float fcGlow,fcLid,fcSoft;
vec3 fcEyeball(vec2 uv){
 float s=vFc.x<0.?-1.:1.;vec4 L=s<0.?fcLidL:fcLidR;vec2 e=uv*2.-1.,lk=fcLook.xy-vec2(s*fcLook.w,0.);float d=length(e),aa=fcSoft;
 vec3 c=mix(fc_ball,fc_white,smoothstep(.47,.8,d));c=mix(c,fc_edge,smoothstep(.75,1.,d));
 vec2 i=e-vec2(0.,-.075)-lk;float ir=length(i);
 vec3 iris=mix(fc_low,fc_iris,smoothstep(.05,.42,length(i+vec2(0.,.3))));iris=mix(iris,fc_rim,smoothstep(.5,.66,ir)*.85+smoothstep(-.2,.6,i.y)*.35);
 c=mix(c,iris,smoothstep(.66+aa,.66-aa,ir));c=mix(c,fc_pupil,smoothstep(aa*1.5,-aa*1.5,ir-.39*fcLook.z));
 vec2 h=e-vec2(.235,.19)-lk*.25;float a=smoothstep(aa,-aa,length(h/vec2(1.,.88))-.15),b=smoothstep(aa,-aa,length(e-vec2(-.2,-.33)-lk*.25)-.065)*.9;fcGlow=max(a,b);c=mix(c,vec3(1.),fcGlow);
 // lids: both close toward one curve, "^" for a happy eye, a soft bow for a sleeping one
 float x=e.x*s,up=clamp(L.x,0.,1.),lo=clamp(L.y,0.,1.),meet=-.1+L.w*(.3-.62*e.x*e.x)-.0*x;
 float restU=-.27+sqrt(max(0.,1.09-e.x*e.x)),restL=-sqrt(max(0.,.9-e.x*e.x));
 float U=mix(restU,meet,up)+L.z*x*.42*smoothstep(0.,.25,up)*(1.-smoothstep(.75,1.,up)),D=mix(restL,meet,lo);U=max(U,D);
 float lash=mix(.5,.17,smoothstep(0.,.18,up)),under=mix(.02,.075,smoothstep(0.,.3,lo));
 float dark=max(smoothstep(-aa,aa,e.y-U),smoothstep(aa,-aa,e.y-D));c=mix(c,fc_ink,dark);
 fcLid=max(smoothstep(-aa,aa,e.y-U-lash),smoothstep(aa,-aa,e.y-D+under)*smoothstep(0.,.05,lo));
 fcLid*=smoothstep(1.06,.98,d);c=mix(c,(e.y>meet?fcFur:fcFurLow)*(.86+.2*smoothstep(0.,.6,abs(e.y-meet))),fcLid);fcGlow*=1.-dark;return c;
}`;

const s1 = new THREE.Vector3();
/** The shader parts and the clockwork of one friend's face. `bones`, `meshes`, `eyes` come from the loaded model. */
export function createFace(id, {bones, meshes, eyes}) {
  const at = FACE[id], joint = at && bones[at.joint]; if (!joint) return null;
  const mouth = at.mouth || BEAK[id] || null, brow = at.brow || null, uniforms = {
    fcQ: {value: new THREE.Vector4(0, 0, 0, 1)}, fcAt: {value: new THREE.Vector4()}, fcMouth: {value: new THREE.Vector4(1, -9, .001, .06)}, fcLine: {value: new THREE.Vector4()}, fcSay: {value: new THREE.Vector4()}, fcForm: {value: new THREE.Vector4(1, 1, 0, 0)},
    fcEye: {value: new THREE.Vector4(at.eye.x, at.eye.y, at.eye.z, at.eye.r)}, fcBrow: {value: new THREE.Vector4()}, fcBrowAt: {value: new THREE.Vector4()}, fcBrowUp: {value: new THREE.Vector3()}, fcInk: {value: new THREE.Color()}, fcBrowInk: {value: new THREE.Color()}, fcCheek: {value: new THREE.Vector2()}, fcBlush: {value: 0},
    fcLidL: {value: new THREE.Vector4()}, fcLidR: {value: new THREE.Vector4()}, fcLook: {value: new THREE.Vector4(0, 0, 1, 0)}, fcFur: {value: new THREE.Color('#c97a3f')}, fcFurLow: {value: new THREE.Color('#c97a3f')},
  }, U = uniforms;
  // stored vertices → face space (the files are quantised: every inverse bind matrix carries the same scale)
  const mesh = meshes.find(m => m.material.name === 'fur'), index = mesh.skeleton.bones.indexOf(joint), toModel = new THREE.Matrix4(), place = new THREE.Vector3();
  { let m = new THREE.Matrix4(), b = joint; const chain = []; while (b?.isBone) { chain.unshift(b); b = b.parent; } for (const c of chain) { c.updateMatrix(); m.multiply(c.matrix); } toModel.multiplyMatrices(m.clone(), mesh.skeleton.boneInverses[index]); place.setFromMatrixPosition(m); }
  const e = toModel.elements, S = Math.hypot(e[0], e[1], e[2]); U.fcQ.value.set(e[12] - place.x, e[13] - place.y, e[14] - place.z, S);
  const small = at.joint === 'body', my = mouth ? mouth.y : at.eye.y - at.eye.r * 2.2, mw = mouth ? mouth.w : at.eye.r, tall = mouth?.kind === 'wide' ? mw * .42 : mw;
  U.fcAt.value.set(index, at.eye.z, small ? .05 : at.eye.z * .35, 0);
  U.fcMouth.value.set(mw, my, mouth ? mouth.r : .0001, tall); U.fcLine.value.w = 3; if (mouth) { U.fcLine.value.set(mouth.drop, mouth.lift, mouth.top == null ? 0 : mouth.top - my, KIND[mouth.kind]); U.fcInk.value.set('#' + mouth.color); }
  if (brow) { U.fcBrow.value.set(brow.x, brow.y, brow.w, brow.r); const inner = brow.tilt * .4, outer = -brow.tilt; U.fcBrowAt.value.set((inner + outer) / 2, (outer - inner) / 2, brow.arch - (inner + outer) / 2, 0); U.fcBrowInk.value.set('#' + brow.color); }
  // the lids take the colour of the fur above and below the eye
  { const p = mesh.geometry.attributes.position, c = mesh.geometry.attributes.color, j = mesh.geometry.attributes.skinIndex, q = U.fcQ.value, sum = [[0, 0, 0, 0], [0, 0, 0, 0]];
    for (let i = 0; i < p.count; i++) { if (j.getX(i) !== index) continue; const x = Math.abs(p.getX(i) * q.w + q.x) - at.eye.x, y = p.getY(i) * q.w + q.y - at.eye.y, z = p.getZ(i) * q.w + q.z, d = Math.hypot(x, y); if (z < 0 || d > at.eye.r * 1.55 || Math.abs(y) < at.eye.r * .4) continue; const t = sum[y > 0 ? 0 : 1]; t[0] += c.getX(i); t[1] += c.getY(i); t[2] += c.getZ(i); t[3]++; }
    [U.fcFur, U.fcFurLow].forEach((u, k) => { const t = sum[k][3] ? sum[k] : sum[1 - k]; if (t[3]) u.value.setRGB(t[0] / t[3] * .94, t[1] / t[3] * .94, t[2] / t[3] * .94); if (id === 'badger') u.value.lerp(new THREE.Color('#8d8983'), .42); }); }

  /* Places a paw can touch. On the head (they turn with it): the surface there; on the body: the belly, the heart, the
     hips, the air in front and up high, measured on the model. */
  const attr = mesh.geometry.attributes, body = bones.body, bodyIndex = mesh.skeleton.bones.indexOf(body), frames = new Map();
  const local = bone => { if (frames.has(bone)) return frames.get(bone); const m = new THREE.Matrix4(), chain = []; let b = bone; while (b?.isBone) { chain.unshift(b); b = b.parent; } for (const c of chain) m.multiply(c.matrix); const k = m.multiply(mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(bone)]), o = new THREE.Vector3(); { let b2 = bone; while (b2?.isBone) { o.add(b2.position); b2 = b2.parent; } } const f = {s: k.elements[0], x: k.elements[12] - o.x, y: k.elements[13] - o.y, z: k.elements[14] - o.z}; frames.set(bone, f); return f; };
  function surface(bone, x, y, r = .035) { const f = local(bone), n = mesh.skeleton.bones.indexOf(bone); let z = -9; for (let i = 0; i < attr.position.count; i++) { if (attr.skinIndex.getX(i) !== n) continue; const dx = attr.position.getX(i) * f.s + f.x - x, dy = attr.position.getY(i) * f.s + f.y - y; if (dx * dx + dy * dy < r * r) z = Math.max(z, attr.position.getZ(i) * f.s + f.z); } return z; }
  const spots = {};
  if (bones.head) { const E = at.eye, on = (n, x, y, off = .025) => { const z = surface(bones.head, x, y); spots[n] = {head: true, x, y, z: (z > -1 ? z : E.z) + off}; }, mid = lerp(E.y, my, .6);
    on('mouth', 0, my - .01); on('chin', .02, my - mw * .75, .02); on('nose', 0, my + (E.y - my) * .35, .05); on('cheekL', -E.x * 1.35, mid); on('cheekR', E.x * 1.35, mid);
    spots.eyeL = {head: true, x: -E.x, y: E.y, z: E.z + E.r * .95}; spots.eyeR = {head: true, x: E.x, y: E.y, z: E.z + E.r * .95}; on('brow', E.x * 1.05, E.y + E.r * 1.5, .03);
    const ear = bones.ear_1; spots.earR = ear ? {head: true, x: ear.position.x * 1.15, y: ear.position.y, z: ear.position.z + .03} : {head: true, x: E.x * 2.1, y: E.y, z: .06}; }
  if (body && bones.arm_1) { const a = bones.arm_1.position, ax = Math.abs(a.x), on = (n, x, y, off) => { const z = surface(body, x, y, .05); spots[n] = {x, y, z: (z > -1 ? z : .15) + off}; }; on('belly', 0, a.y * .62, .03); on('heart', -ax * .3, a.y * .9, .03); on('front', 0, a.y * .92, .1);
    spots.high = {x: ax * 1.05, y: a.y + .2, z: .26};
    spots.hipL = {x: -ax * 1.12, y: a.y * .5, z: .05}; spots.hipR = {x: ax * 1.12, y: a.y * .5, z: .05}; }
  /** The paw at the end of an arm, seen from its shoulder. */
  function paw(arm) { const f = local(arm), n = mesh.skeleton.bones.indexOf(arm), v = new THREE.Vector3(); let best = 0; const list = []; for (let i = 0; i < attr.position.count; i++) { if (attr.skinIndex.getX(i) !== n) continue; const x = attr.position.getX(i) * f.s + f.x, y = attr.position.getY(i) * f.s + f.y, z = attr.position.getZ(i) * f.s + f.z, d = Math.hypot(x, y, z); best = Math.max(best, d); list.push([x, y, z, d]); } const far = list.filter(q => q[3] > best * .82); for (const q of far) v.add(s1.set(q[0], q[1], q[2])); return far.length ? v.divideScalar(far.length) : null; }

  const now = {...CALM}, gaze = {x: 0, y: 0, tx: 0, ty: 0, t: 1, in: 0}, wink = [0, 0]; let clock = Math.random() * 9, noise = 0;
  /** After every pose: `state.mood` or the action set the expression; `say` 0…1 = chattering, `chew`; `gaze` {x, y} −1…1 looks there, `cross` 0…1 at his own nose. */
  function update(dt, state = {}) {
    clock += dt; const to = MOODS[moodOf(state)], quick = 1 - Math.exp(-dt * (state.snap || 11)), reduced = state.reduced;
    for (const k in now) now[k] += (to[k] - now[k]) * quick;
    const act = state.action, talk = reduced ? 0 : state.say || 0, chew = reduced ? 0 : state.chew ?? (act === 'eat' || moodOf(state) === 'chew' ? 1 : 0);
    // lids: what the poses do with the eyes' height, and the mood
    eyes.forEach((o, i) => { const shut = clamp((1 - o.scale.y) / .88, 0, 1); o.scale.setScalar(now.big); const L = i ? U.fcLidR.value : U.fcLidL.value;
      wink[i] += ((state.wink === (i ? 'r' : 'l') ? 1 : 0) - wink[i]) * Math.min(1, dt * 16); const c = Math.max(shut, wink[i]), arch = wink[i] > .05 ? .7 : now.arch;
      L.set(1 - (1 - now.up) * (1 - c), 1 - (1 - now.low) * (1 - c * .8), now.lean, arch); });
    // eyes lead: they dart to what is of interest before the head follows, and wander a little when nothing is
    gaze.t -= dt; const g = state.gaze, l = state.lookAt;
    if (reduced) { gaze.tx = gaze.ty = 0; } else if (g) { gaze.tx = g.x || 0; gaze.ty = g.y || 0; } else if (gaze.t < 0) { gaze.t = .5 + Math.random() * (l ? 2.6 : 1.9); const near = l ? .16 : .75; gaze.tx = (Math.random() - .5) * near * 2 * (Math.random() < .4 ? 0 : 1); gaze.ty = (Math.random() - .5) * near; }
    const lead = l && !g && !reduced ? clamp(l.yaw * .5, -.6, .6) : 0; const q = 1 - Math.exp(-dt * 26); gaze.x += (clamp(gaze.tx + lead, -1, 1) - gaze.x) * q; gaze.y += (gaze.ty - gaze.y) * q;
    gaze.in += ((reduced ? 0 : g?.cross || 0) - gaze.in) * Math.min(1, dt * 9); U.fcLook.value.set(gaze.x * .2, gaze.y * .16, now.pupil, gaze.in * .27);
    // mouth: chatter opens and shuts it unevenly, chewing goes round
    noise = talk ? Math.max(0, Math.sin(clock * 17) * .5 + Math.sin(clock * 27.3 + 1) * .5) * talk : 0; const munch = Math.sin(clock * 11);
    const open = Math.max(now.open * (1 - talk * .45), 0) + noise * .75 + chew * (.05 + .05 * munch);
    U.fcSay.value.set(mouth ? open : 0, Math.max(now.tongue, talk * .8, clamp(now.open * 1.3 - .5, 0, 1)), tall, 0);
    U.fcForm.value.set(now.smile, now.wide * (1 - chew * .12 + (talk ? Math.sin(clock * 9.1) * .12 * talk : 0)), clamp(now.round + noise * .2, 0, 1), now.side + chew * munch * .55);
    U.fcCheek.value.set(clamp((now.smile - 1) * 1.1, -.3, 1), now.puff + chew * (.25 + .25 * munch)); U.fcBlush.value = now.blush;
    if (brow) { const h = brow.r, odd = now.odd * h * 1.3; U.fcBrowUp.value.set(now.lift * h * 1.55 - odd * .4 + (talk ? noise * h * .5 : 0), now.lift * h * 1.55 + odd + (talk ? noise * h * .5 : 0), now.brow * h * 1.35); }
  }
  update(0);
  const bind = sh => { for (const k in uniforms) sh.uniforms[k] = uniforms[k]; };
  return {uniforms, update, spots, paw, at, frame: local, get now() { return now; },
    fur(sh) { bind(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + FUR_VERTEX).replace('#include <begin_vertex>', '#include <begin_vertex>' + FUR_MOVE);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FUR_FRAGMENT).replace('#include <normal_fragment_begin>', 'fcPaint(diffuseColor.rgb);\n#include <normal_fragment_begin>'); },
    gloss(sh) { bind(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 fcQ;varying vec4 vFc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFc=vec4(position*fcQ.w+fcQ.xyz,1.);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + EYE_FRAGMENT).replace('#include <color_fragment>', '#include <color_fragment>\nfcGlow=0.;fcLid=0.;fcSoft=min(length(fwidth(vec2(vMapUv.x*4.,vMapUv.y*2.)))*.75+1e-4,.3);if(vMapUv.x<.5)diffuseColor.rgb=fcEyeball(vec2(vMapUv.x*2.,vMapUv.y));')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.92,fcLid);').replace('#include <opaque_fragment>', 'outgoingLight+=vec3(fcGlow*.75)+diffuseColor.rgb*fcLid*.07;\n#include <opaque_fragment>'); }};
}
