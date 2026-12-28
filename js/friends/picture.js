/* How the finished picture of the forest gets onto the screen. It is drawn without smoothing into a picture of its own,
   whose edges are then smoothed in one go ('after'; FXAA: where light and dark meet, a pixel is mixed with its neighbours
   along the edge; nine looks at most, no search). Letting the browser smooth every edge while drawing (MSAA) cost the
   child's iPad about ten milliseconds a picture. To compare, the development version can be started in another way
   («Orte & Wetter» → «Kanten», test-panel.js):
   - 'msaa'  smoothed by the browser, as up to 12.0.23;
   - 'none'  drawn straight to the screen, edges left as they are.
   Whether the browser smooths is settled when the canvas is made, so going to or from 'msaa' starts the game again. The
   choice lasts until the app is closed (sessionStorage). */
import {THREE} from '../scene/materials.js';

const KEY = 'waldpost-dev-edges', WAYS = ['msaa', 'after', 'none'];
/** How this start draws; the children's version never looks. */
export function edgesAtStart() { if (window.FK?.CHANNEL !== 'dev') return 'after'; try { const v = sessionStorage.getItem(KEY); return WAYS.includes(v) ? v : 'after'; } catch { return 'after'; } }

const SMOOTH = `uniform sampler2D uMap;uniform vec2 uPixel;uniform float uPlain;varying vec2 vUv;
vec3 at(vec2 p){return textureLod(uMap,p,0.).rgb;}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
  vec4 all=textureLod(uMap,vUv,0.);vec3 here=all.rgb;gl_FragColor=all;if(uPlain>.5)return;vec2 q=uPixel*.5;
  float m=luma(here),nw=luma(at(vUv+vec2(-q.x,q.y))),ne=luma(at(vUv+q)),sw=luma(at(vUv-q)),se=luma(at(vUv+vec2(q.x,-q.y)));
  float lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));if(hi-lo<max(.04,hi*.125))return;
  // along the edge: across the direction in which the light changes
  vec2 d=vec2((sw+se)-(nw+ne),(se+ne)-(sw+nw));d=vec2(d.x,d.y);float small=max((nw+ne+sw+se)*.03125,.0078125);
  d=clamp(d/(min(abs(d.x),abs(d.y))+small),-8.,8.)*uPixel;
  vec3 a=.5*(at(vUv-d*.1667)+at(vUv+d*.1667)),b=a*.5+.25*(at(vUv-d*.5)+at(vUv+d*.5));float l=luma(b);
  gl_FragColor=vec4(l<lo||l>hi?a:b,1.);
}`;

/** After drawing into a picture of its own: what was near and what was far is not needed any more, so the chip need not keep it. */
const DEPTH = [0x8D00];   // DEPTH_ATTACHMENT
export function forgetDepth(renderer) { const gl = renderer.getContext(); gl.invalidateFramebuffer?.(gl.FRAMEBUFFER, DEPTH); }

/** `start` is how the canvas was made (edgesAtStart). */
export function createPicture(renderer, start = 'after') {
  let mode = start, target = null, sheet = null; const size = new THREE.Vector2();
  function ready(fine) {
    if (!sheet) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: {uMap: {value: null}, uPixel: {value: new THREE.Vector2()}, uPlain: {value: 0}}, depthTest: false, depthWrite: false, toneMapped: false,
        vertexShader: 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: SMOOTH})); m.frustumCulled = false; sheet = {scene: new THREE.Scene().add(m), camera: new THREE.Camera(), at: m.material.uniforms}; }
    renderer.getDrawingBufferSize(size);
    // the picture counts as a screen: same tones and colours, so the forest needs no other shaders
    if (target && !!target.samples !== fine) { target.dispose(); target = null; }
    if (!target) { target = new THREE.WebGLRenderTarget(size.x, size.y, {generateMipmaps: false, samples: fine ? 4 : 0}); target.isXRRenderTarget = true; target.texture.colorSpace = THREE.SRGBColorSpace; target.texture.name = 'forest picture'; target.texture.internalFormat = 'RGBA8'; }
    else if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    sheet.at.uMap.value = target.texture; sheet.at.uPixel.value.set(1 / size.x, 1 / size.y); sheet.at.uPlain.value = fine ? 1 : 0;
  }
  return {
    get mode() { return mode; },
    /** 'after' and 'none' change at once in a start without the browser's smoothing; everything else starts the game again. */
    choose(next) { if (next === mode) return; if (start === 'msaa' || next === 'msaa') { try { sessionStorage.setItem(KEY, next); } catch { return; } location.reload(); return; } this.mode = next; },
    set mode(next) { if (start === 'msaa' || next === 'msaa') return; mode = next; try { sessionStorage.setItem(KEY, next); } catch { /* only until the next start */ } if (mode !== 'after') { target?.dispose(); target = null; } },
    /** `fine`: for the little there is to draw at home, smoothed while drawing, so that the painting keeps every stroke. */
    render(scene, camera, fine = false) {
      if (mode !== 'after') { renderer.render(scene, camera); return; }
      ready(fine); renderer.setRenderTarget(target); renderer.render(scene, camera); if (!fine) forgetDepth(renderer); renderer.setRenderTarget(null);
      const info = renderer.info, r = {...info.render}; renderer.render(sheet.scene, sheet.camera); info.render.calls = r.calls; info.render.triangles = r.triangles;   // the counters keep telling of the forest
    },
    /** Several layers in one picture, smoothed while drawing: `draw` gets where to draw to (null: straight to the screen). */
    paint(draw) { if (mode !== 'after') { draw(null); return; } ready(true); draw(target); renderer.setRenderTarget(null); renderer.render(sheet.scene, sheet.camera); },
    dispose() { target?.dispose(); target = null; },
  };
}
