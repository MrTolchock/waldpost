/* The wood in the distance, for a camera that stands low between the trees. From high behind Fuchs one looks down on
   the ground and never far under the crowns; from a scene's camera, a hand above the grass, one looks through between the
   trunks to where the land stops being built, and saw pale painted hills there as if the wood ended behind the next tree.
   Here the wood goes on: three rows of trees and undergrowth, painted once on a band that stands round the camera.
   The picture holds no colours but light, distance and kind, so that hour, rain and the area's haze colour it. */
import {THREE} from '../../scene/materials.js';
import {canvasTex} from './textures.js';
import {rng, TAU} from './noise.js';

const FAR = 78, LOW = -.06, HIGH = .22, TURNS = 3;   // how far away the band stands (m), what it covers (rise per metre), how often the picture goes round
const LEAF = 0, NEEDLE = 128, WOOD = 255;

function paint(g, w, h) {
  const r = rng(77), m = h / ((HIGH - LOW) * FAR), foot = h - -LOW * FAR * m;   // m: pixels per metre
  const ink = (light, away, kind) => { g.fillStyle = `rgb(${Math.round(255 * Math.min(1, Math.max(0, light)))},${away},${kind})`; };
  const blob = (x, y, a, b) => { for (const s of [x, x < w / 2 ? x + w : x - w]) { if (s < -a || s > w + a) continue; g.beginPath(); g.ellipse(s, y, a, b, 0, 0, TAU); g.fill(); } };
  const post = (x, y0, y1, a, b) => { for (const s of [x, x < w / 2 ? x + w : x - w]) { g.beginPath(); g.moveTo(s - a, y0); g.lineTo(s - b, y1); g.lineTo(s + b, y1); g.lineTo(s + a, y0); g.fill(); } };
  function broadleaf(x, tall, wide, away) {
    ink(.34, away, WOOD); post(x, foot, foot - tall * .7 * m, .3 * m, .17 * m); ink(.62, away, WOOD); post(x - .1 * m, foot, foot - tall * .6 * m, .08 * m, .04 * m);
    const cy = foot - tall * .74 * m, b = tall * .27 * m, a = wide * m, all = [];
    for (let k = 0; k < 74; k++) { const t = r() * TAU, d = Math.sqrt(r()); all.push([Math.cos(t) * d, Math.sin(t) * d]); }
    for (const [u, v] of all.sort((p, q) => q[1] - p[1])) { ink(.4 - v * .3 - u * .1 + (r() - .5) * .26, away, LEAF); const s = (.34 + r() * .5) * m; blob(x + u * a, cy + v * b, s * 1.15, s * .85); }
  }
  function spruce(x, tall, away) {
    ink(.25, away, WOOD); post(x, foot, foot - tall * .5 * m, .2 * m, .1 * m); const n = Math.round(tall * 1.5);
    for (let k = 0; k < n; k++) { const t = k / n, y = foot - (1.3 + t * (tall - 1.3)) * m, half = (1 - t) ** .85 * tall * .2 * m + 1.5;
      for (let q = 0; q < 7; q++) { const u = (q / 6 - .5) * 2; ink(.3 + t * .22 - u * .1 + (r() - .5) * .2, away, NEEDLE); blob(x + u * half, y + (Math.abs(u) * .5 + r() * .2) * m, half * .24 + 1.2, .42 * m); } }
  }
  // from the farthest row to the nearest; in each, first the dusk between its trunks
  for (const [away, count, tall, shade, hedge] of [[165, 62, 12.5, 7.5, 3.4], [92, 40, 13.5, 0, 2.5], [28, 21, 14.5, 0, 1.7]]) {
    if (shade) { ink(.2, away, LEAF); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, foot - (shade + Math.sin(x / w * TAU * 7) * .8 + Math.sin(x / w * TAU * 19 + 1) * .5) * m); g.lineTo(w, h); g.fill(); }
    for (let k = 0; k < count; k++) { const x = (k + .15 + r() * .7) / count * w, t = tall * (.8 + r() * .36); if (r() < .4) spruce(x, t * 1.1, away); else broadleaf(x, t, 2.6 + r() * 1.7, away); }
    for (let k = 0, n = count * 9; k < n; k++) { const y = r(); ink(.24 + y * .32 + (r() - .5) * .2, away, r() < .3 ? NEEDLE : LEAF); blob((k + r()) / n * w, foot - y * y * hedge * m, (.5 + r() * .6) * m, (.35 + r() * .35) * m); }
    ink(.3, away, LEAF); g.fillRect(0, foot - .3 * m, w, h);
  }
}

export function createWoodEdge({scene, fog}) {
  let mesh = null; const dark = new THREE.Color();
  const u = {uMap: {value: null}, uHaze: {value: fog}, uDay: {value: new THREE.Color(1, 1, 1)}, uAir: {value: .5}, uShow: {value: 0}};
  function build() {
    const map = canvasTex(2048, 256, paint, {repeat: [1, 1], srgb: false}); map.wrapT = THREE.ClampToEdgeWrapping; u.uMap.value = map;
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(FAR, FAR, (HIGH - LOW) * FAR, 64, 1, true).translate(0, (HIGH + LOW) / 2 * FAR, 0), new THREE.ShaderMaterial({side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, uniforms: u,
      vertexShader: `varying vec2 vUv;void main(){vUv=vec2(uv.x*${TURNS}.,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D uMap;uniform vec3 uHaze,uDay;uniform float uAir,uShow;varying vec2 vUv;
void main(){vec4 t=texture2D(uMap,vUv);
vec3 leaf=mix(vec3(.030,.075,.018),vec3(.34,.50,.12),t.r),needle=mix(vec3(.016,.050,.022),vec3(.14,.27,.09),t.r),wood=mix(vec3(.055,.028,.014),vec3(.42,.23,.12),t.r);
vec3 c=(t.b<.5?mix(leaf,needle,t.b*2.):mix(needle,wood,t.b*2.-1.))*uDay;
c=mix(c,uHaze,1.-(1.-uAir)*(1.-.74*t.g));gl_FragColor=vec4(c,t.a*uShow);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));
    mesh.name = 'wood edge'; mesh.renderOrder = -8.9; mesh.frustumCulled = false; scene.add(mesh);
  }
  return {
    /** Paint it ahead of time (before a scene that needs it). */
    prepare() { if (!mesh) build(); },
    /** `show`: 0 none … 1 all of it; `day`: the light of the hour; the haze between here and there comes from the scene's own. */
    update(camera, show, day, haze, night = 0) {
      if (show <= .01) { if (mesh) mesh.visible = false; return; } if (!mesh) build();
      mesh.visible = true; mesh.position.copy(camera.position); u.uShow.value = Math.min(1, show); u.uDay.value.copy(day).multiply(dark.setRGB(1 - .9 * night, 1 - .85 * night, 1 - .7 * night)); u.uAir.value = Math.min(.92, .7 * THREE.MathUtils.smoothstep(FAR * .8, haze.near, haze.far));
    },
  };
}
