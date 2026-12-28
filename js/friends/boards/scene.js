/* Waage and Walduhr in the game's own 3D forest. Everything here is code: no picture is loaded.
   One scene, seen twice: first the whole place with the Waldkauz, who lets the thing down, then a step closer, with room
   for the text and the answers below. Five tree slices on a cord show how far she is: one turns over to a leaf for every
   Aufgabe. The camera stands still and only zooms, so the forest behind is two still pictures, both blurred by distance;
   the thing, Fuchs and the Waldkauz are drawn live on top. stage.js plays it, js/screens/board.js holds text and answers.
   The pool of the Fisch (pool.js) borrows the plate, the parts, the bark and the tree slices. */
import {THREE} from '../../scene/materials.js';
import {craft, craftMaterial, BARK} from '../world/big/craft.js';
const FG = 7, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const io = u => u * u * (3 - 2 * u);

/** The hour's light: 0 morning, .5 afternoon, 1 dusk, 1.5 night, 2 the next morning (forest3d.js). */
const LIGHT = [[0, 1.5], [4.5, 1.5], [5.5, 1.72], [6.6, 2], [6.601, 0], [12, .3], [16, .55], [18.5, .82], [19.7, 1], [20.6, 1.3], [21.3, 1.5], [24, 1.5]];
export const lightAt = min => { const h = ((min / 60) % 24 + 24) % 24; let i = 0; while (i < LIGHT.length - 2 && LIGHT[i + 1][0] <= h) i++; const [a, x] = LIGHT[i], [b, y] = LIGHT[i + 1]; return lerp(x, y, clamp((h - a) / (b - a))); };

/* ---------- the forest behind, as one still and soft picture ---------- */
export function createPlate({renderer, scene}) {
  let a = null, b = null, out = null; const kept = [null, null]; const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.Scene(), eye = new THREE.Camera(); quad.frustumCulled = false; flat.add(quad);
  const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', pass = (uniforms, fs, o = {}) => new THREE.ShaderMaterial({uniforms, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false, ...o});
  // depth of field in one gathering pass: every point collects its neighbours on a spiral, as far as its own blur reaches
  const lens = pass({map: {value: null}, depth: {value: null}, near: {value: .1}, far: {value: 400}, focus: {value: 6}, strength: {value: 1}, least: {value: 1}, most: {value: 14}, px: {value: new THREE.Vector2()}}, `varying vec2 vUv;uniform sampler2D map,depth;uniform float near,far,focus,strength,least,most;uniform vec2 px;
    float dist(vec2 p){float d=texture2D(depth,p).x;return near*far/(far-d*(far-near));}
    float size(float z){return clamp(least+abs(1.-focus/z)*strength,least,most);}
    void main(){float z=dist(vUv),s=size(z),t=1.,r=1.,a=0.;vec3 c=min(texture2D(map,vUv).rgb,vec3(3.));for(int i=0;i<150;i++){if(r>most)break;a+=2.39996323;vec2 p=vUv+vec2(cos(a),sin(a))*px*r;vec3 q=min(texture2D(map,p).rgb,vec3(3.));float zq=dist(p),sq=size(zq);if(zq>z)sq=clamp(sq,0.,s*2.);c+=mix(c/t,q,smoothstep(r-.5,r+.5,sq));t+=1.;r+=1./r;}gl_FragColor=vec4(c/t,1.);}`);
  const smooth = pass({map: {value: null}, px: {value: new THREE.Vector2()}}, `varying vec2 vUv;uniform sampler2D map;uniform vec2 px;void main(){vec3 c=vec3(0.);float t=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){float w=exp(-float(x*x+y*y)/3.2);c+=texture2D(map,vUv+vec2(float(x),float(y))*px).rgb*w;t+=w;}gl_FragColor=vec4(c/t,1.);}`);
  // on the screen: a little less colour and a breath of haze, most of it behind the thing
  const U = {far: {value: null}, near: {value: null}, now: {value: new THREE.Vector4()}, wide: {value: new THREE.Vector4()}, tight: {value: new THREE.Vector4()}, k: {value: 0}, haze: {value: new THREE.Color('#f8dc8a')}, warm: {value: new THREE.Color()}, veil: {value: .1}, pale: {value: .15}, feet: {value: [0, 1, 2].map(() => new THREE.Vector4())}};
  // `now`, `wide`, `tight`: which part of the whole view is on the screen, and which part each of the two pictures shows
  const soft = (more, a) => `varying vec2 vUv;uniform sampler2D far,near;uniform vec3 haze,warm;uniform vec4 now,wide,tight,feet[3];uniform float veil,pale,k;${more}
    void main(){vec2 p=now.xy+vUv*now.zw,n=(p-tight.xy)/tight.zw;vec3 c=texture2D(far,(p-wide.xy)/wide.zw).rgb;vec2 e=smoothstep(vec2(0.),vec2(.12),n)*smoothstep(vec2(0.),vec2(.12),1.-n);float m=mix(e.x*e.y,1.,smoothstep(.8,1.,k))*smoothstep(.1,.8,k);if(m>0.)c=mix(c,texture2D(near,clamp(n,0.,1.)).rgb,m);
    float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(l),pale)*warm;c=mix(c,haze*clamp(l*1.6+.12,0.,1.),veil);gl_FragColor=vec4(c,${a});
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`, show = pass(U, soft('', '1.'), {toneMapped: true});
  // the forest once more, over what is drawn live: blades of grass in front of the feet
  const grass = pass(U, soft('float blades(){float a=0.;for(int i=0;i<3;i++){vec4 f=feet[i];if(f.z<=0.)continue;vec2 d=(vUv-f.xy)/f.zw;float n=.5+.28*sin(d.x*23.+float(i))+.22*sin(d.x*51.+1.3);a=max(a,(1.-smoothstep(-.25+.75*n,.25+.75*n,d.y))*(1.-smoothstep(.8,1.,abs(d.x)))*step(-3.,d.y));}return a;}', 'blades()'), {toneMapped: true, transparent: true});
  const draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(flat, eye); };
  function size(w, h) {
    if (a && a.width === w && a.height === h) return; for (const t of [a, b, ...kept]) t?.dispose();
    a = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType)}); b = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, depthBuffer: false}); kept[0] = b.clone(); kept[1] = b.clone();
  }
  return {
    /** Draws the forest again. `hidden`: what is drawn live and must not stand in the picture. */
    take(which, camera, hidden, w, h, look) {
      size(w, h); const c = kept[which]; const was = hidden.map(o => o.visible); hidden.forEach(o => { o.visible = false; }); const cl = renderer.autoClear; renderer.autoClear = true; renderer.setRenderTarget(a); renderer.render(scene, camera); hidden.forEach((o, i) => { o.visible = was[i]; });
      const u = lens.uniforms, k = h / 540; u.map.value = a.texture; u.depth.value = a.depthTexture; u.near.value = camera.near; u.far.value = camera.far; u.focus.value = look.focus; u.strength.value = look.strength * k; u.least.value = look.least * k; u.most.value = Math.min(16.5, look.most * k); u.px.value.set(1 / w, 1 / h); draw(lens, b);
      smooth.uniforms.map.value = b.texture; smooth.uniforms.px.value.set(1 / w, 1 / h); draw(smooth, c); if (look.twice) { u.map.value = c.texture; u.least.value *= .8; draw(lens, b); smooth.uniforms.map.value = b.texture; draw(smooth, c); }
      renderer.setRenderTarget(null); renderer.autoClear = cl; (which ? U.near : U.far).value = c.texture;
    },
    show(o) { for (const n of ['now', 'wide', 'tight']) U[n].value.set(...o[n]); U.k.value = o.k; U.veil.value = o.veil; U.pale.value = o.pale; U.warm.value.setRGB(...o.warm); draw(show, out); }, grass(feet) { U.feet.value.forEach((v, i) => feet[i] ? v.set(...feet[i]) : v.set(0, 0, 0, 0)); draw(grass, out); }, /** Where `show` and `grass` draw to: a picture of its own, or null for the screen. */ set out(v) { out = v; },
    get ready() { return !!a; }, free() { for (const t of [a, b, ...kept]) t?.dispose(); a = b = null; kept.fill(null); },
  };
}

/* ---------- what the things are made of ---------- */
export function createParts({W, font}) {
  const rnd = s => () => { s = (s * 16807 + 7) % 2147483647; return s / 2147483647; };
  const paint = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (!o.data) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  /** Planed wood: long quiet fibres along the thing. */
  const grain = (base, fibre, deep, seed, n = 90) => paint(1024, 256, (g, w, h) => { const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < n; k++) { const y = r() * h, a = 2 + r() * 7, l = .5 + r() * 2.6; g.strokeStyle = r() < .3 ? deep : fibre; g.globalAlpha = .05 + r() * .16; g.lineWidth = l; for (const o of [-h, 0, h]) { g.beginPath(); for (let x = 0; x <= w; x += 32) { const q = x / w * TAU, yy = y + o + Math.sin(q + k) * a + Math.sin(q * 2 + k * 1.7) * a * .4; g[x ? 'lineTo' : 'moveTo'](x, yy); } g.stroke(); } } }, {wrap: true});
  const std = (o) => new THREE.MeshStandardMaterial({roughness: .62, metalness: 0, envMapIntensity: 0, fog: false, ...o});
  const honey = std({map: grain('#b97f49', '#8a5529', '#6d3f1c', 3)}), pale = std({map: grain('#e2bd86', '#bf9058', '#a67642', 8), side: THREE.DoubleSide, vertexColors: true});
  const brass = new THREE.MeshStandardMaterial({fog: false, color: '#d9a441', roughness: .34, metalness: .35, emissive: '#5b3a08', emissiveIntensity: .25});
  const cord = std({roughness: .9, map: paint(64, 64, (g, w) => { g.fillStyle = '#d8b783'; g.fillRect(0, 0, w, w); g.strokeStyle = '#8f6a3c'; g.lineWidth = 9; for (let k = -1; k < 3; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 64, 64); g.stroke(); } g.strokeStyle = 'rgba(255,240,206,.5)'; g.lineWidth = 6; for (let k = -1; k < 3; k++) { g.beginPath(); g.moveTo(k * 32 + 15, 0); g.lineTo(k * 32 + 79, 64); g.stroke(); } }, {wrap: true})});
  const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); if (name) o.name = name; o.castShadow = true; return o; };
  const v2 = l => l.map(([x, y]) => new THREE.Vector2(x, y));
  const white = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f ? f(p.getX(i), p.getY(i), p.getZ(i)) : 1; c[i * 3] = k; c[i * 3 + 1] = k * k * .06 + k * .94; c[i * 3 + 2] = k * k * .14 + k * .86; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const turned = (prof, m, seg = 72, shade) => { const g = new THREE.LatheGeometry(v2(prof), seg); if (m.vertexColors) white(g, shade); return mesh(g, m); };
  function limb(pts, r, m, {seg = 40, sides = 18, rep = 1} = {}) {   // a round stick whose thickness follows r(u)
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(curve, seg, 1, sides), p = g.attributes.position, c = new THREE.Vector3(), uv = g.attributes.uv; for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const k = typeof r === 'function' ? r(i / seg) : r; for (let j = 0; j <= sides; j++) { const n = i * (sides + 1) + j; p.setXYZ(n, c.x + (p.getX(n) - c.x) * k, c.y + (p.getY(n) - c.y) * k, c.z + (p.getZ(n) - c.z) * k); uv.setX(n, uv.getX(n) * rep); } } g.computeVertexNormals(); return mesh(g, m);
  }
  function rope(pts, r = .012) { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), l = curve.getLength(), g = new THREE.TubeGeometry(curve, Math.max(4, Math.ceil(l * 6)), r, 8), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * l / (r * 6), uv.getY(i)); return mesh(g, cord); }
  const ring = (r, t, m = brass) => mesh(new THREE.TorusGeometry(r, t, 12, 36), m);

  /* the card: the same measures and colours as the answer card of the game, only that it can be hung up */
  const cards = new Map(), CARD = {w: .44, h: .34}, px = 520;
  const cardPicture = (text, kind) => { const key = text + kind; if (!cards.has(key)) cards.set(key, new THREE.MeshBasicMaterial({fog: false, transparent: true, toneMapped: false, map: paint(px, Math.round(px * CARD.h / CARD.w), (g, w, h) => {
    const open = kind === 'open', m = 5; g.beginPath(); g.roundRect(m, m, w - 2 * m, h - 2 * m, 62); g.fillStyle = kind === 'yes' ? '#e4edcd' : open ? 'rgba(255,250,240,.9)' : '#fffcf5'; g.fill(); g.lineWidth = open ? 8 : 6; if (open) g.setLineDash([30, 22]); g.strokeStyle = kind === 'yes' ? '#8fa760' : open ? '#a98d61' : '#bda482'; g.stroke();
    g.fillStyle = open ? '#8d7650' : '#4b3b2d'; g.font = `700 ${text.length > 2 ? 160 : 236}px "${font}",Verdana,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const q = g.measureText(/^\d/.test(text) ? '0' : text); g.fillText(text, w / 2, h / 2 + q.actualBoundingBoxAscent / 2); })})); return cards.get(key); };
  const board = (() => { const s = new THREE.Shape(), w = CARD.w / 2 - .004, h = CARD.h / 2 - .004, r = .052; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return new THREE.ExtrudeGeometry(s, {depth: .022, bevelEnabled: false}).translate(0, 0, -.024); })(), edge = new THREE.MeshBasicMaterial({fog: false, color: '#cdb58f', toneMapped: false}), sheet = new THREE.PlaneGeometry(CARD.w, CARD.h);
  function card(text, kind = '') { const g = new THREE.Group(), f = new THREE.Mesh(sheet, cardPicture(String(text), kind)); f.renderOrder = 2; g.add(f); if (kind !== 'open') { const b = new THREE.Mesh(board, edge); b.castShadow = true; g.add(b); } g.userData = {text, set(k) { f.material = cardPicture(String(text), k); }}; return g; }

  /* the clock's face; `quiet` leaves out the rings of the tree */
  const dialPicture = o => paint(1536, 1536, (g, S) => { const c = S / 2, r = rnd(41); g.fillStyle = o.face; g.fillRect(0, 0, S, S);
    for (let k = 1; k < o.rings; k++) { g.strokeStyle = o.ringColour; g.globalAlpha = .10 + .16 * r(); g.lineWidth = 2 + r() * 5; g.beginPath(); for (let a = 0; a <= 120; a++) { const q = a / 120 * TAU, rr = k * S * .5 / o.rings * (1 + .012 * Math.sin(q * 3 + 1) + .008 * Math.sin(q * 5 + k * .2)); g[a ? 'lineTo' : 'moveTo'](c - 14 + Math.cos(q) * rr, c + 18 + Math.sin(q) * rr); } g.stroke(); } g.globalAlpha = 1;
    const sh = g.createRadialGradient(c, c, S * .36, c, c, S * .5); sh.addColorStop(0, 'rgba(120,76,36,0)'); sh.addColorStop(1, 'rgba(120,76,36,.28)'); g.fillStyle = sh; g.fillRect(0, 0, S, S);
    for (let m = 0; m < 60; m++) { const a = m / 60 * TAU, big = m % 5 === 0; g.strokeStyle = big ? o.ink : o.fine; g.lineCap = 'round'; g.lineWidth = big ? 15 : 6; const r0 = S * (big ? .443 : .455), r1 = S * .47; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.stroke(); }
    g.font = `700 ${o.size}px "${font}",Verdana,sans-serif`; g.textAlign = 'center'; g.fillStyle = o.ink; const up = g.measureText('0').actualBoundingBoxAscent; for (let h = 1; h <= 12; h++) { const a = h / 12 * TAU; g.fillText(h, c + Math.sin(a) * S * .362, c - Math.cos(a) * S * .362 + up / 2); } });
  /** The clock itself, one metre in radius; its hands are `hour` and `minute`. */
  function clock() {
    const g = new THREE.Group(), map = dialPicture({face: '#fcf4e1', rings: 0, ringColour: '#000', ink: '#463728', fine: '#a99877', size: 188});
    const dial = mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({fog: false, map, toneMapped: false})); dial.position.z = .02; g.add(dial); const R = 1.16;
    {   // bark all round, in vertical furrows
      const c = W.craft(), t = new THREE.TorusGeometry(1.075, .085, 14, 160), p = t.attributes.position, u = t.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), k = 1 + .016 * Math.sin(a * 5 + 1) + .010 * Math.sin(a * 11) + .006 * Math.sin(a * 23 + 2); p.setXYZ(i, x * k, y * k, p.getZ(i) * 1.45); u.setXY(i, u.getY(i) * .6, a * 1.5); } t.computeVertexNormals(); c.skin(t, W.BARK, new THREE.Color('#7d5a3e'), {moss: (x, y) => clamp((y - .72) * 2.2) * .8}); const b = new THREE.Mesh(c.geometry(), W.material); b.castShadow = true; g.add(b); const inner = turned([[.95, .02], [.955, .09], [.968, .118], [.99, .124], [1.01, .10]], pale, 120); inner.rotation.x = Math.PI / 2; g.add(inner);
    }
    const hand = (l, w, tail, colour, z) => { const s = new THREE.Shape(); s.moveTo(-w * .5, -tail); s.quadraticCurveTo(0, -tail - w * .5, w * .5, -tail); s.lineTo(w * .62, l - w * 2.1); s.quadraticCurveTo(w * .62, l - w * 1.6, 0, l); s.quadraticCurveTo(-w * .62, l - w * 1.6, -w * .62, l - w * 2.1); s.closePath(); const m = mesh(new THREE.ExtrudeGeometry(s, {depth: .018, bevelEnabled: true, bevelSize: .007, bevelThickness: .008, bevelSegments: 3, curveSegments: 10}), std({color: colour, roughness: .45, emissive: colour, emissiveIntensity: .12})); m.position.z = z; const f = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({fog: false, color: '#4a2d10', transparent: true, opacity: .2, depthWrite: false})); f.position.set(0, 0, .024); f.userData.fall = m; g.add(m, f); m.userData.shade = f; return m; };
    const hour = hand(.52, .125, .13, '#c0452b', .06), minute = hand(.80, .068, .17, '#33638c', .10), pin = turned([[0, .05], [.03, .048], [.055, .035], [.066, .012], [.066, -.05]], brass, 36); pin.rotation.x = Math.PI / 2; pin.position.z = .125; g.add(pin);
    const turn = min => { hour.rotation.z = -min / 720 * TAU; minute.rotation.z = -(min % 60) / 60 * TAU; for (const h of [hour, minute]) { const s = h.userData.shade, d = h === hour ? .5 : 1; s.rotation.z = h.rotation.z; s.position.x = .014 * d; s.position.y = -.026 * d; } }; return {g, R, turn, hour, minute, dial};
  }

  /** The balance: `pans` are the two groups that hang from the beam; the cards hang from y = `floor`. */
  function balance() {
    const g = new THREE.Group(), beam = new THREE.Group(), pans = [], ARM = .74, DROP = .30; g.add(beam);
    beam.add(limb(Array.from({length: 13}, (_, k) => { const t = k / 6 - 1; return [t * (ARM + .03), .055 * (1 - Math.abs(t) ** 1.8), 0]; }), u => { const a = Math.abs(u * 2 - 1); return .021 + .026 * (1 - a) ** 1.2; }, honey, {seg: 60, rep: 1.4}));
    for (const s of [-1, 1]) { const c = turned([[0, -.036], [.026, -.036], [.032, -.026], [.032, .026], [.026, .036], [0, .036]], brass, 30); c.rotation.z = Math.PI / 2; c.position.x = s * (ARM + .02); const h = ring(.022, .0065); h.position.set(s * ARM, -.043, 0); beam.add(c, h); }
    const boss = turned([[0, .075], [.03, .072], [.055, .055], [.062, .03], [.062, -.05]], brass, 40); boss.rotation.x = Math.PI / 2; boss.position.y = .05; beam.add(boss);
    for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * ARM, -.065, 0); const eye = ring(.02, .006); eye.rotation.y = Math.PI / 2; p.add(eye); beam.add(p); pans.push(p);
      p.userData.floor = -DROP; }
    return {g, beam, pans, ARM, DROP};
  }
  return {honey, brass, limb, rope, ring, card, CARD, clock, balance, std, paint};
}

/* ---------- where it hangs, and how the forest is photographed: the whole place, and close by ---------- */
const PLACE = {x: 84.9, z: -3.1, a: 0}, FOV = 30, UP = .10, LOOK = [{strength: 26, least: 1.1, most: 13}, {strength: 40, least: 2.2, most: 16, twice: true}];
const DAY = .5, TOP = 2.30, OWL = 2.38;

/** Branches in the forest's own bark, seen where they hang now and not where they were made. */
export function createBark(look) {
  const base = craftMaterial(look), material = base.clone(); material.onBeforeCompile = sh => { base.onBeforeCompile(sh); sh.vertexShader = sh.vertexShader.replace('vAx=ax;vCw=position;vCn=normal;', 'vAx=mat3(modelMatrix)*ax;vCw=(modelMatrix*vec4(position,1.)).xyz;vCn=mat3(modelMatrix)*normal;'); }; material.customProgramCacheKey = () => 'board-bark';
  return {craft, BARK, material, mesh(c, name) { const m = new THREE.Mesh(c.geometry(), material); m.name = name; m.castShadow = m.receiveShadow = true; return m; }, stick: (c, pts, r0, r1, o = {}) => c.limb(pts, r0, r1, BARK, new THREE.Color(o.colour), {sides: 10, seg: Math.max(4, pts.length * 3), ends: ['cut', 'cut'], rough: .1, seed: 3, ...o})};
}

/* ---------- how far she is: five little tree slices on a cord, that turn over to a green leaf ---------- */
export function createCount(P) {
  const veinGreen = P.std({color: '#d3dc8c', roughness: .8, emissive: '#a9b85a', emissiveIntensity: .3});
  const leafShape = (() => { const s = new THREE.Shape(), n = 60, w = t => .088 * Math.sin(Math.PI * Math.min(1, t * .94 + .05)) ** .7 * (.80 + .24 * Math.cos(t * TAU * 3.5 + 2.6)); s.moveTo(0, 0); for (let i = 1; i <= n; i++) s.lineTo(w(i / n) * (i === n ? 0 : 1), i / n * .27); for (let i = n - 1; i >= 0; i--) s.lineTo(-w(i / n) * (i ? 1 : 0), i / n * .27); const g = new THREE.ShapeGeometry(s, 4); g.userData.outline = s.getPoints(); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .22 * Math.abs(p.getX(i)) - .5 * p.getY(i) ** 2); g.computeVertexNormals(); return g; })();
  const sliceFace = P.std({color: '#fff3d6', roughness: .8, emissive: '#f0d59a', emissiveIntensity: .34}), sliceBark = P.std({color: '#7a5337', roughness: .95}), sliceRing = P.std({color: '#e3c994', roughness: .85}), deepGreen = P.std({color: '#3f8a22', roughness: .65, side: THREE.DoubleSide, emissive: '#2b6a12', emissiveIntensity: .25}), faint = P.std({color: '#e6d2a2', roughness: .85, side: THREE.DoubleSide, emissive: '#e0c88e', emissiveIntensity: .25});
  const garland = new THREE.Group(), cordY = x => .66 - .20 * (1 - (x / 1.2) ** 2); garland.add(P.rope(Array.from({length: 13}, (_, i) => { const x = -1.2 + .2 * i; return [x, cordY(x), -.06]; }), .011));
  const flat = new THREE.ShapeGeometry(new THREE.Shape(leafShape.userData.outline), 4);
  const slices = Array.from({length: 5}, (_, i) => { const g = new THREE.Group(), turn = new THREE.Group(), R = .108, rim = new THREE.TorusGeometry(R, .0165, 10, 56), q = rim.attributes.position; for (let k = 0; k < q.count; k++) { const a = Math.atan2(q.getY(k), q.getX(k)), m = 1 + .022 * Math.sin(a * 5 + i * 1.7) + .013 * Math.sin(a * 13 + i); q.setXYZ(k, q.getX(k) * m, q.getY(k) * m, q.getZ(k) * 1.5); } rim.computeVertexNormals(); const bark = new THREE.Mesh(rim, sliceBark), wood = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .034, 48).rotateX(Math.PI / 2), sliceFace); bark.castShadow = wood.castShadow = true; turn.add(bark, wood);
    for (const [side, m, vein] of [[1, faint, null], [-1, deepGreen, veinGreen]]) { const f = new THREE.Group(), leaf = new THREE.Mesh(flat, m), l = new THREE.Group(); l.add(leaf); if (vein) l.add(P.limb([[0, -.03, .002], [0, .12, .003], [0, .235, .002]], u => .0055 - .0035 * u, vein, {seg: 6, sides: 6})); else l.add(P.limb([[0, -.03, 0], [0, 0, .001], [0, .02, .001]], .0045, faint, {seg: 4, sides: 6})); l.scale.setScalar(.60); l.position.set(.008, -.072, 0); l.rotation.z = -.14; f.add(l); f.position.z = side * .0185; if (side < 0) f.rotation.y = Math.PI; turn.add(f); }
    turn.position.y = -.178; turn.scale.setScalar(.92); g.add(P.rope([[0, .008, 0], [0, -.075, 0]], .0075), turn); garland.add(g); return {g, turn, open: 0, to: 0, v: 0}; });
  /** Where the five hang on their cord. */
  function place(x, k = 1) { slices.forEach((t, i) => { t.g.position.set(x(i), cordY(x(i)), -.05); t.g.scale.setScalar(k); }); }
  let count = 0;
  /** `n` of the five show their leaf; with `now` they do not have to turn first. */
  function grown(n, now) { count = n; slices.forEach((t, i) => { t.to = i < n ? 1 : 0; if (now) { t.open = t.to; t.v = 0; } }); }
  function step(dt, time, calm) { slices.forEach((t, i) => { if (calm) { t.open = t.to; t.v = 0; } t.v += ((t.to - t.open) * 30 - t.v * 5) * dt; t.open += t.v * dt; t.turn.rotation.y = Math.PI * t.open + (calm ? 0 : (i === count ? .20 : .06) * Math.sin(time * 1.5 + i * 1.4)); t.g.rotation.z = calm ? 0 : .025 * Math.sin(time * 1.2 + i * 1.7); }); }
  return {garland, place, grown, step};
}

export function createBoards({forest, renderer, font = 'Andika', free}) {
  const scene = forest.scene, W = createBark(forest.look), P = createParts({W, font}), plate = createPlate({renderer, scene}), ground = (x, z) => forest.world.groundY(x, z);
  const cam = new THREE.PerspectiveCamera(30, 1, .15, 400), sight = new THREE.PerspectiveCamera(30, 1, .15, 400), root = new THREE.Group(), hung = new THREE.Group(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); root.name = 'the board'; root.add(hung); scene.add(root);
  const people = {fox: {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}, owl: {x: 0, y: 0, z: 0, yaw: 0, state: {rest: 'happy'}}}; let game = '', task = null, thing = null, view = null, W_ = 0, H_ = 0, stale = [true, true], zoom = 0, lit = -1, drawn = 0, time = 0, on = false, clockMin = 0, lift = 0;
  const at = {x: 0, z: 0, a: 0, y: 0}, out = (dx, dz) => ({x: at.x + Math.cos(at.a) * dx + Math.sin(at.a) * dz, z: at.z - Math.sin(at.a) * dx + Math.cos(at.a) * dz});
  const stand = (who, dx, dz, yaw, y) => { const p = out(dx, dz); who.x = p.x; who.z = p.z; who.floor = ground(p.x, p.z); who.y = y === undefined ? who.floor + .02 : at.y + y; who.yaw = at.a + yaw; };
  for (const l of [...scene.children]) if (l.isLight) l.layers.enable(FG); scene.traverse(o => { if (o.isLight) o.layers.enable(FG); });
  const front = new THREE.DirectionalLight('#ffecc4', 1.15); front.layers.set(FG); root.add(front, front.target); front.position.set(-2.2, 4.5, 6);
  const mark = o => o.traverse(m => { m.layers.enable(FG); }), foxGroup = scene.getObjectByName('fox'), owlGroup = forest.friendRig('owl').group;
  /** Everything that moves or would lie in front of the picture: it is not in the still forest. */
  const loose = () => { const l = [root]; scene.traverse(o => { if (o.isPoints || (o.isSprite && o.visible) || /pollen|leaves in the air|falling|butterfl|rabbit-mailman/i.test(o.name)) l.push(o); }); forest.camera.children.forEach(c => l.push(c)); l.push(foxGroup, owlGroup); return l; };

  /** The cords are made anew for every Aufgabe: the old ones leave the graphics card (what is used again is sent to it again). */
  const forget = group => group.traverse(o => { if (o.geometry?.type === 'TubeGeometry') o.geometry.dispose(); });

  /* what carries the things */
  const branch = (() => { const g = new THREE.Group(), c = W.craft(); W.stick(c, [[-1.5, .02, 0], [-.6, -.015, .015], [.5, .02, -.01], [1.5, -.01, .01]], .055, .046, {seed: 6, colour: '#7b5b41', moss: (x, y) => clamp(y * 9) * .5}); g.add(W.mesh(c, 'branch')); for (const s of [-1, 1]) { g.add(P.rope([[s * 1.2, 0, 0], [s * 1.195, 3, 0], [s * 1.18, 9, 0]], .017)); for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.06, .016, 8, 20).rotateY(Math.PI / 2), P.cord); t.position.set(s * 1.2 + (k - 1) * .028, .004, 0); g.add(t); } } return g; })();
  const under = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({fog: false, transparent: true, depthWrite: false, map: P.paint(128, 128, g => { const q = g.createRadialGradient(64, 64, 6, 64, 64, 64); q.addColorStop(0, 'rgba(36,40,14,.75)'); q.addColorStop(.55, 'rgba(36,40,14,.34)'); q.addColorStop(1, 'rgba(36,40,14,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); })})), shades = [0, 1, 2].map(() => { const m = under.clone(); m.renderOrder = 1; m.visible = false; scene.add(m); return m; });

  const count = createCount(P); branch.add(count.garland);

  /* ---------- the things of each version ---------- */
  const kept = new Map(), keep = (k, f) => { if (!kept.has(k)) kept.set(k, f()); return kept.get(k); };
  function balance() {
    const b = keep('balance', () => P.balance()), g = new THREE.Group(); g.add(b.g);
    { const y = TOP - .30, fork = P.limb([[-.075, .05, 0], [-.085, .13, 0], [-.06, .205, 0], [0, .235, 0], [.06, .205, 0], [.085, .13, 0], [.075, .05, 0]], .013, P.brass, {seg: 40, sides: 12}), eye = P.ring(.03, .008); eye.position.y = .265; b.g.position.y = y; b.g.add(fork, eye); g.add(P.rope([[-.05, TOP + .02, 0], [0, y + .285, 0]], .012), P.rope([[.05, TOP + .02, 0], [0, y + .285, 0]], .012)); }
    const mine = {v: null, m: null}, slots = []; const total = l => l.reduce((a, x) => a + x, 0), S = 1.12; let tip = 0, vt = 0, to = 0; const sway = [0, 0], vs = [0, 0];
    const holders = b.pans.map(p => { const h = new THREE.Group(); h.position.y = p.userData.floor; for (const c of [...p.children]) if (c.userData.holder) p.remove(c); h.userData.holder = true; p.add(h); return h; });
    const spot = (k, n) => V((k - (n - 1) / 2) * P.CARD.w * S * 1.06, -P.CARD.h * S / 2, 0);
    function fill() { b.pans.forEach((p, i) => { const h = holders[i]; forget(h); h.clear(); const l = (i ? task.right : task.left).map(v => P.card(v)); if (i) { const c = mine.v === null ? P.card('?', 'open') : P.card(mine.v); mine.m = c; l.push(c); } l.forEach((c, k) => { c.position.copy(spot(k, l.length)); c.scale.setScalar(S); h.add(c); });
        const w = l.length * P.CARD.w * S * 1.06 - .2; if (l.length > 1) h.add(P.limb([[-w / 2 - .02, .07, -.01], [w / 2 + .02, .07, -.01]], .012, P.honey, {seg: 6, sides: 12})); h.add(P.rope([[0, b.DROP - .02, 0], [-w / 2 * (l.length > 1 ? .9 : .55), l.length > 1 ? .075 : -.012, -.012]], .007), P.rope([[0, b.DROP - .02, 0], [w / 2 * (l.length > 1 ? .9 : .55), l.length > 1 ? .075 : -.012, -.012]], .007)); if (l.length > 1) l.forEach((c, k) => { for (const s of [-.1, .1]) h.add(P.rope([[c.position.x + s, .065, -.01], [c.position.x + s, -.012, -.012]], .006)); }); }); mark(g); }
    const diff = () => total(task.right) + (mine.v || 0) - total(task.left), lean = () => { const d = diff(); to = d ? -Math.sign(d) * Math.min(.16, .05 + Math.abs(d) * .022) : 0; };
    fill(); lean(); tip = to;
    return {g, mine, slot: () => mine.m, get level() { return diff() === 0; }, get diff() { return diff(); },
      put(v) { mine.v = v; fill(); lean(); vt += (v ? -1 : 1) * .25; }, yes() { holders.forEach(h => h.children.forEach(c => c.userData.set?.('yes'))); }, get tip() { return tip; }, get still() { return Math.abs(vt) < .003 && Math.abs(tip - to) < .002; },
      step(dt, calm) { if (calm) { tip = to; vt = 0; } vt += ((to - tip) * 17 - vt * 2.5) * dt; tip += vt * dt; b.beam.rotation.z = tip; b.pans.forEach((p, i) => { vs[i] += (-sway[i] * 26 - vs[i] * 1.7 + vt * (i ? 3 : 2.6)) * dt; sway[i] += vs[i] * dt; p.rotation.z = -tip + clamp(sway[i], -.09, .09); }); }};
  }
  function clock() {
    const c = keep('clock', () => P.clock()), g = new THREE.Group(), S = .78, y = TOP - .24 - c.R * S; c.g.scale.setScalar(S); c.g.position.y = y; g.add(c.g); for (const s of [-1, 1]) g.add(P.rope([[s * .42, TOP + .02, 0], [s * .40, y + Math.sqrt((c.R * S) ** 2 - .16) - .03, 0]], .014));
    let min = task.start, to = min, sway = 0, vs = 0; c.turn(min); clockMin = min; mark(g);
    return {g, face: c.g, R: S, get min() { return to; }, set(m, now) { to = m; if (now) { min = m; c.turn(min); clockMin = min; } }, nudge(v) { vs += v; }, get still() { return Math.abs(vs) < .002 && Math.abs(sway) < .001 && min === to; },
      step(dt, calm) { if (min !== to) { min += (to - min) * Math.min(1, dt * 10); if (Math.abs(to - min) < .3) min = to; c.turn(min); clockMin = min; } { const v = lightAt(clockMin), d = clamp((v - .55) / .45) * (1 - clamp((v - 1.6) / .35)), k = clamp((v - 1) / .4) * (1 - clamp((v - 1.55) / .35)); c.dial.material.color.setRGB(1 - .06 * d - .24 * k, 1 - .16 * d - .16 * k, 1 - .30 * d + .08 * k); } vs += (-sway * 9 - vs * 1.2) * dt; sway += vs * dt; hung.rotation.z = calm ? 0 : sway * .5; }};
  }

  /* ---------- the picture ---------- */
  /* What must be seen, in metres: [the whole place, close by]. */
  const SEEN = {balance: n => { const side = Math.sign(task.right.length + 1 - task.left.length); return [{w: n ? 3.0 : 3.6, top: 4.0, low: -.5}, {w: n ? 2.62 : 2.7, top: 3.72, low: .26, dx: side * .06}]; }, clock: n => [{w: n ? 2.9 : 3.6, top: 4.0, low: -.5, dx: n ? .12 : .3}, {w: n ? 2.2 : 2.6, top: n ? 3.92 : 3.72, low: .16, dx: n ? .02 : .32}]};
  /** The camera stands where it sees the whole place. Both views are parts of that one picture, so a zoom is all that moves. */
  function frame() {
    const n = W_ / H_ < 1, [far, near] = SEEN[game](n), m = n ? 4 : 14, room = [{x: m, y: m, w: W_ - 2 * m, h: H_ - 2 * m}, free()], fit = (b, r) => Math.min(r.w / b.w, r.h / (b.top - b.low)), s0 = fit(far, room[0]), s1 = fit(near, room[1]), d = H_ / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * s0), y0 = (far.top + far.low) / 2, x0 = far.dx || 0, p = out(x0, d * Math.cos(UP)), l = out(x0, 0);
    for (const c of [cam, sight]) { c.fov = FOV; c.aspect = W_ / H_; c.position.set(p.x, at.y + y0 + d * Math.sin(UP), p.z); c.up.set(0, 1, 0); c.lookAt(l.x, at.y + y0, l.z); c.updateMatrixWorld(); } cam.layers.set(FG);
    const part = (b, r, s) => { const m = s / s0; return {x: W_ / 2 + ((b.dx || 0) - x0) * s0 - (r.x + r.w / 2) / m, y: H_ / 2 - ((b.top + b.low) / 2 - y0) * Math.cos(UP) * s0 - (r.y + r.h / 2) / m, w: W_ / m, h: H_ / m}; };
    view = {d, parts: [part(far, room[0], s0), part(near, room[1], s1)]}; view.stills = [whole(view.parts), view.parts[1]]; aim(zoom);
  }
  const uv = p => [p.x / W_, 1 - (p.y + p.h) / H_, p.w / W_, p.h / H_], seePart = (c, p) => { c.setViewOffset(W_, H_, p.x, p.y, p.w, p.h); c.updateProjectionMatrix(); };
  /** 0: the whole place, 1: close by. The zoom has the same speed all the way and runs towards one point. */
  /** The part the far picture shows: all the camera passes on its way in, in the shape of the screen, so the meadow never ends below. */
  function whole([a, b]) { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), W = Math.max(a.x + a.w, b.x + b.w) - x, H = Math.max(a.y + a.h, b.y + b.h) - y, s = Math.max(W / a.w, H / a.h); return {x: x + (W - a.w * s) / 2, y: y + (H - a.h * s) / 2, w: a.w * s, h: a.h * s}; }
  function aim(k) { zoom = k; const [a, b] = view.parts, w = a.w * (b.w / a.w) ** k, u = Math.abs(b.w - a.w) < 1e-6 ? k : (w - a.w) / (b.w - a.w); view.now = {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w, h: lerp(a.h, b.h, u)}; seePart(cam, view.now); }
  const stage = {noCast: true, cave: 2, fox: people.fox, friends: {owl: people.owl}, view: c => { c.position.copy(sight.position); c.quaternion.copy(sight.quaternion); }};
  function cast() {
    const n = W_ / H_ < 1, w = game === 'balance'; if (w) stand(people.fox, -.15 * Math.sign(task.right.length + 1 - task.left.length), -.62, 0); else stand(people.fox, n ? 1.02 : 1.38, n ? -.95 : -.05, n ? -.3 : -.45); stand(people.owl, w ? .62 : -.5, 0, w ? -.25 : .25, OWL + lift);
    const lies = [[people.fox, .62], [{...out(0, -.1), floor: at.y}, 1.1], [null, 0]]; shades.forEach((m, i) => { const [p, r] = lies[i]; m.visible = !!p; if (p) { m.position.set(p.x, p.floor + .05, p.z); m.scale.setScalar(r); } });
  }
  const PIV = 6;
  function build() { forget(hung); hung.clear(); hung.rotation.z = 0; thing = game === 'balance' ? balance() : clock(); const move = new THREE.Group(); move.position.y = -PIV; hung.add(move); branch.position.y = TOP; count.place(i => (game === 'balance' ? -1.03 : .06) + .245 * i); move.add(thing.g, branch); hung.position.y = PIV + lift; mark(hung); }
  const api = {
    CARD: P.CARD, people, get thing() { return thing; }, get view() { return view; }, get zoom() { return zoom; }, get game() { return game; },
    size(w, h) { W_ = w; H_ = h; },
    /** Hangs up game `g` with Aufgabe `t`; whether it is the first one there. */
    start(g, t) { const first = !on || g !== game; game = g; task = t; Object.assign(at, PLACE); at.y = ground(at.x, at.z); root.position.set(at.x, at.y, at.z); root.rotation.y = at.a; build(); cast(); frame(); forest.stage = stage; on = true; if (g === 'balance') { if (first) { forest.timeOfDay(DAY, true); lit = -1; stale = [true, true]; } } else light(true); return first; },
    fit() { if (!on) return; cast(); frame(); stale = [true, true]; }, aim, grown: count.grown,
    /** How far above its place the branch still is, with everything that hangs on it and the Waldkauz. */
    lift(v) { lift = v; if (!on) return; hung.position.y = PIV + v; people.owl.y = at.y + OWL + v; },
    leave() { on = false; plate.free(); root.visible = false; shades.forEach(m => { m.visible = false; }); forest.stage = null; }, redraw() { stale = [true, true]; },
    step(dt, t, calm) { time = t; thing?.step(dt, calm); count.step(dt, time, calm); if (game === 'clock' && on) light(false); }, get still() { return thing?.still; },
    /** One picture. The forest behind is drawn again only when `stale`. */
    draw(scale = 1, out = null) {
      if (!on) return; root.visible = true; for (const g of [foxGroup, owlGroup]) mark(g); const night = game === 'clock' ? clamp((lightAt(clockMin) - .9) / .5) * (1 - clamp((lightAt(clockMin) - 1.55) / .35)) : 0; front.intensity = 1.15 - .75 * night;
      for (const i of [0, 1]) if (stale[i] && (i ? zoom > 0 : zoom < 1) || !plate.ready) { stale[i] = false; const w = Math.round(W_ * scale), h = Math.round(H_ * scale), k = Math.min(1, 900 / Math.max(w, h)); seePart(sight, view.stills[i]); renderer.shadowMap.needsUpdate = true; plate.take(i, sight, loose(), Math.round(w * k), Math.round(h * k), {focus: view.d, ...LOOK[i]}); }
      plate.out = out; renderer.setRenderTarget(out); renderer.autoClear = false; renderer.clear(); const g = 1 - night; plate.show({now: uv(view.now), wide: uv(view.stills[0]), tight: uv(view.stills[1]), k: zoom, veil: .12 * g + .05 + .08 * zoom * g, pale: .10, warm: [1 + .42 * g, 1 + .12 * g, 1 - .42 * g]}); renderer.setRenderTarget(out); renderer.clearDepth(); const bg = scene.background, sv = [foxGroup.visible, owlGroup.visible]; scene.background = null; foxGroup.visible = owlGroup.visible = true; renderer.render(scene, cam); scene.background = bg; [foxGroup.visible, owlGroup.visible] = sv;
      { const w = people.fox, o = V(w.x, w.floor, w.z), z = -o.clone().applyMatrix4(cam.matrixWorldInverse).z, k = 1 / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * z) * H_ / view.now.h; o.project(cam); plate.grass([[(o.x + 1) / 2, (o.y + 1) / 2, .36 * k * H_ / W_, .055 * k]]); } renderer.autoClear = true;
    },
    /** Where a point of the thing is on the screen, in pixels, and how many pixels a metre has there. */
    toScreen(o, p = V()) { o.updateWorldMatrix(true, false); const q = p.clone().applyMatrix4(o.matrixWorld), z = -q.clone().applyMatrix4(cam.matrixWorldInverse).z; q.project(cam); return {x: (q.x + 1) / 2 * W_, y: (1 - q.y) / 2 * H_, k: H_ / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * z) * H_ / view.now.h}; },
  };
  function light(now) { const v = lightAt(clockMin); const t = performance.now(); if (!now && (Math.abs(v - lit) < .012 || t - drawn < 130)) return; drawn = t; /* while she turns the hands the forest is drawn again at most seven times a second */ forest.timeOfDay(v, true); lit = v; stale = [true, true]; }
  return api;
}
