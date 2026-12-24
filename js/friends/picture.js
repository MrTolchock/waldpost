/* How the finished picture of the forest gets onto the screen. The children's version draws it straight there, and the
   browser smooths every edge while drawing (MSAA), which costs the iPad a third of its time. The development version can
   be switched («Orte & Wetter», test-panel.js) to compare:
   - 'msaa'  as today;
   - 'after' drawn without smoothing into a picture of its own, whose edges are then smoothed in one go (FXAA: where
             light and dark meet, a pixel takes a share of its neighbour, by how far along the step it lies);
   - 'none'  drawn the same way, edges left as they are.
   Nothing is remembered: a new start draws as today. */
import {THREE} from '../scene/materials.js';

const SMOOTH = `uniform sampler2D uMap;uniform vec2 uPixel;uniform float uOn;varying vec2 vUv;
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
float at(vec2 p){return luma(textureLod(uMap,p,0.).rgb);}
void main(){
  vec4 here=textureLod(uMap,vUv,0.);gl_FragColor=vec4(here.rgb,1.);if(uOn<.5)return;
  vec2 q=uPixel;float m=luma(here.rgb),n=at(vUv+vec2(0.,q.y)),s=at(vUv-vec2(0.,q.y)),e=at(vUv+vec2(q.x,0.)),w=at(vUv-vec2(q.x,0.));
  float hi=max(m,max(max(n,s),max(e,w))),lo=min(m,min(min(n,s),min(e,w))),range=hi-lo;if(range<max(.0312,hi*.125))return;
  float ne=at(vUv+q),nw=at(vUv+vec2(-q.x,q.y)),se=at(vUv+vec2(q.x,-q.y)),sw=at(vUv-q);
  float across=abs(nw+ne-2.*n)+2.*abs(w+e-2.*m)+abs(sw+se-2.*s),along=abs(nw+sw-2.*w)+2.*abs(n+s-2.*m)+abs(ne+se-2.*e);
  bool flat_=along>=across;   // the edge lies level
  float a=flat_?s:w,b=flat_?n:e,stepBy=flat_?q.y:q.x,ga=abs(a-m),gb=abs(b-m),steep=.25*max(ga,gb),mid;
  if(ga>=gb){stepBy=-stepBy;mid=.5*(a+m);}else mid=.5*(b+m);
  // walk along the edge both ways until it ends
  vec2 o=flat_?vec2(q.x,0.):vec2(0.,q.y),p=vUv+(flat_?vec2(0.,stepBy*.5):vec2(stepBy*.5,0.)),p1=p-o,p2=p+o;float l1=at(p1)-mid,l2=at(p2)-mid;bool d1=abs(l1)>=steep,d2=abs(l2)>=steep;
  for(int i=0;i<7&&!(d1&&d2);i++){float far=i<2?1.:i<4?1.5:i<6?2.:4.;if(!d1){p1-=o*far;l1=at(p1)-mid;d1=abs(l1)>=steep;}if(!d2){p2+=o*far;l2=at(p2)-mid;d2=abs(l2)>=steep;}}
  float r1=flat_?vUv.x-p1.x:vUv.y-p1.y,r2=flat_?p2.x-vUv.x:p2.y-vUv.y;bool first=r1<r2;float shift=.5-min(r1,r2)/(r1+r2);
  if((m<mid)==((first?l1:l2)<0.))shift=0.;
  // single bright or dark pixels
  float round_=clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-m)/range,0.,1.);round_=round_*round_*(3.-2.*round_);shift=max(shift,round_*round_*.6);
  gl_FragColor=vec4(textureLod(uMap,vUv+(flat_?vec2(0.,stepBy*shift):vec2(stepBy*shift,0.)),0.).rgb,1.);
}`;

export function createPicture(renderer) {
  let mode = 'msaa', target = null, sheet = null; const size = new THREE.Vector2();
  function ready() {
    if (!sheet) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: {uMap: {value: null}, uPixel: {value: new THREE.Vector2()}, uOn: {value: 1}}, depthTest: false, depthWrite: false, toneMapped: false,
        vertexShader: 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: SMOOTH})); m.frustumCulled = false; sheet = {scene: new THREE.Scene().add(m), camera: new THREE.Camera(), at: m.material.uniforms}; }
    renderer.getDrawingBufferSize(size);
    // the picture counts as a screen: same tones and colours, so the forest needs no other shaders
    if (!target) { target = new THREE.WebGLRenderTarget(size.x, size.y, {generateMipmaps: false}); target.isXRRenderTarget = true; target.texture.colorSpace = THREE.SRGBColorSpace; target.texture.name = 'forest picture'; }
    else if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    sheet.at.uMap.value = target.texture; sheet.at.uPixel.value.set(1 / size.x, 1 / size.y); sheet.at.uOn.value = mode === 'after' ? 1 : 0;
  }
  return {
    get mode() { return mode; },
    set mode(next) { mode = ['after', 'none'].includes(next) ? next : 'msaa'; if (mode === 'msaa') { target?.dispose(); target = null; } },
    render(scene, camera) {
      if (mode === 'msaa') { renderer.render(scene, camera); return; }
      ready(); renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null);
      const info = renderer.info, r = {...info.render}; renderer.render(sheet.scene, sheet.camera); info.render.calls = r.calls; info.render.triangles = r.triangles;   // the counters keep telling of the forest
    },
    dispose() { target?.dispose(); target = null; },
  };
}
