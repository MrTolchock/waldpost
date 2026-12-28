/* Frosch gives Fuchs a hollow stalk of reed. He lies on the Steg and blows bubbles into the dark water with it, one breath with every tap. Kaulquappen
   swim up from all sides after the bubbles, more with each breath; and one of them is a frog already: it leaps onto his nose. */
import {TRICKS} from '../characters3d.js';
import {arm} from '../fox-gear.js';
import {TAU, mesh, twig} from '../world/secrets/common.js';
import {fbm} from '../world/noise.js';
import {tadpole, froglet} from './tadpoles.js';
import {clamp, lerp, ease} from './director.js';

const soft = k => ease.io(clamp(k));
Object.assign(TRICKS, {
  // on his belly at the edge of the Steg, the stalk in his mouth. u: {k: how far he lies, yaw, pitch, blow: 0…1}
  reedblow(p, u, t) { TRICKS.belly(p, u, t); const k = u.k; arm(p, 1, -2.42, .3, k); arm(p, 0, -2.75, .34, k); if (p.head) { p.head.rotation.x += Math.sin(t * 21) * .012 * u.blow; p.head.scale.x *= 1; } if (p.body) { p.body.scale.x *= 1 + .05 * u.breath; p.body.scale.z *= 1 + .05 * u.breath; } p.ears.forEach((e, i) => { e.rotation.z += (i ? .1 : -.1) * u.blow; }); },
});

const LONG = 1.12, MOUTH = [0, .095, .27], GRIP = 1;
/** The stalk along z, its cut end for the mouth at +z: joints like bamboo, a dry sheath and one leaf. */
function reed(THREE) {
  const C = new THREE.Color(), pale = (x, y, z) => { const q = fbm(x * 90, z * 7 + 2), joint = Math.min(...[-.3, .02, .33].map(a => Math.abs(z - a))); return C.set('#d8c27a').lerp(new THREE.Color('#a9b45a'), clamp(.7 - z * .9) * .6 + q * .3).lerp(new THREE.Color('#8a6b34'), joint < .012 ? .7 : 0); };
  const parts = [[twig([[0, 0, -LONG / 2], [.006, .004, -.2], [-.004, 0, .2], [0, 0, LONG / 2]], .0155, .0135, 10), pale]]; for (const z of [-.3, .02, .33]) parts.push([new THREE.TorusGeometry(.0155, .0035, 6, 14).translate(0, 0, z), '#9a7b3e']);
  parts.push([new THREE.CircleGeometry(.008, 12).translate(0, 0, LONG / 2 + .0008), '#3b2c17']);
  { const n = 12, pos = [], idx = []; for (let i = 0; i <= n; i++) { const u = i / n, w = .013 * Math.sin(Math.PI * Math.min(1, u * .9 + .12)) + .001; pos.push(-w, .014 + u * .13 - u * u * .1, .02 + u * .3, 0, .012 + u * .13 - u * u * .1, .02 + u * .3, w, .014 + u * .13 - u * u * .1, .02 + u * .3); if (i < n) { const a = i * 3; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); parts.push([g, (x, y, z) => C.set('#9bb052').lerp(new THREE.Color('#c9b765'), clamp((z - .1) * 4))]); }
  const m = mesh(parts, 'the stalk of reed'); m.frustumCulled = false; return m;
}

/* ---------- how one sees a Kaulquappe through brown water: it fades in as it comes up; its tail beats ---------- */
const FISH = {vertexShader: `attribute vec3 color;attribute float aTail;uniform float uBeat,uSwing,uBend;varying vec3 vC,vN,vP;varying float vUp;
    void main(){vec3 p=position;float k=aTail*aTail;p.x+=(sin(uBeat-aTail*3.4)*uSwing*(.12+k)+uBend*k)*.075;p.z-=abs(uBend)*k*.02;vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vUp=w.y;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform float uDeep,uLevel;uniform vec3 uDay,uWater,uOpen;varying vec3 vC,vN,vP;varying float vUp;
    void main(){float air=smoothstep(-.012,.012,vUp-uLevel),l=.62+.5*max(0.,vN.y)+.16*vN.z*vN.z;vec3 c=vC*l*uDay;float d=mix(.14,1.,uDeep)*(1.-air);c=mix(c,uWater*uDay,d*.8);c*=mix(vec3(.9,.93,.76),vec3(1.12),air);float under=smoothstep(uOpen.z-.12,uOpen.z+.16,length(vP.xz-uOpen.xy));gl_FragColor=vec4(c,mix((.93-.93*d*d)*(1.-.9*under),1.,air));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`};

/* ---------- bubbles that rise at the end of the stalk and rest on the water for a moment ---------- */
function bubbles(THREE, scene) {
  const N = 48, pos = new THREE.BufferAttribute(new Float32Array(N * 3), 3), kind = new THREE.BufferAttribute(new Float32Array(N * 2), 2), all = Array.from({length: N}, () => ({life: 0})), g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('kind', kind); let next = 0;
  const m = new THREE.Points(g, new THREE.ShaderMaterial({name: 'bubbles', transparent: true, depthWrite: false, uniforms: {px: {value: 900}}, vertexShader: 'attribute vec2 kind;uniform float px;varying float vA;void main(){vA=kind.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=kind.x*2.*px/max(.2,-p.z);}',
    fragmentShader: `varying float vA;void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q);if(d>1.||vA<=0.)discard;float rim=smoothstep(.6,.93,d)*(1.-smoothstep(.95,1.,d)),base=smoothstep(.45,.62,q.y);
      float glint=smoothstep(.2,.06,length(q-vec2(-.36,-.42)))+.6*smoothstep(.12,.03,length(q-vec2(.42,.3))),arc=smoothstep(.1,.0,abs(d-.78))*smoothstep(.1,.8,-q.x*.7+q.y*.7)*.5;
      gl_FragColor=vec4(mix(vec3(.72,.85,.76),vec3(1.),clamp(glint+rim*.6,0.,1.)),vA*(1.-base*.75)*clamp(.13+rim*.72+glint+arc,0.,1.));
      #include <colorspace_fragment>
    }`})); m.name = 'bubbles'; m.frustumCulled = false; m.renderOrder = 5; m.visible = false; scene.add(m);
  return {mesh: m, all,
    add(x, y, z, r, life, a = Math.random() * TAU, v = .1) { const b = all[next++ % N]; Object.assign(b, {x, y, z, r, life, full: life, vx: Math.cos(a) * v, vz: Math.sin(a) * v}); m.visible = true; return b; },
    clear() { for (const b of all) b.life = 0; m.visible = false; },
    update(dt, height, fov, gone) { if (!m.visible) return; let any = false; all.forEach((b, i) => { if (b.life > 0) { b.life -= dt; any = true; b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= 1 - dt * 1.8; b.vz *= 1 - dt * 1.8; if (b.life <= 0) gone?.(b); } const grown = b.life > 0 ? Math.min(1, (b.full - b.life) / .12) : 0; pos.setXYZ(i, b.x || 0, (b.y || 0) + (b.r || 0) * .55 * grown, b.z || 0); kind.setXY(i, (b.r || 0) * (.3 + .7 * grown), b.life > 0 ? Math.min(1, b.life * 14) : 0); }); pos.needsUpdate = kind.needsUpdate = true; m.material.uniforms.px.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2))) * (window.devicePixelRatio > 1 ? 1.5 : 1); m.visible = any; }};
}

export function createReed(c) {
  const {THREE, V, forest, world, D, cam, fox, ui, sound, ground, fit} = c, T = world.terrain, LEVEL = T.stillLevel(-23.4, 80.2), day = forest.look?.M.water?.uniforms.uDay || {value: new THREE.Color(1, 1, 1)}, open = forest.look?.M.water?.uniforms.uOpen || {value: V()}, PADS = [[-25.52, 82.16, .27], [-26.12, 81.15, .38], [-26.63, 80.76, .26], [-25.4, 80.36, .26]], X = -25.05, FACE = Math.atan2(-.225, -.974), f = {x: Math.sin(FACE), z: Math.cos(FACE)}, r = {x: f.z, z: -f.x};
  let edge = 83.2; while (T.onCrossing(X, edge - .02) && edge > 80) edge -= .02; const EDGE = {x: X, z: edge}, LIE = [X - f.x * .22, edge - f.z * .22], deck = ground(X, edge + .3), out = (a, b = 0) => V(EDGE.x + f.x * a + r.x * b, LEVEL, EDGE.z + f.z * a + r.z * b), R = out(.92, .02);   // `out`: so far out over the water, so far to his right
  const side = out(.42, -1.12), frog = {x: side.x, z: side.z, y: LEVEL + .06, yaw: 0, state: {rest: 'happy'}}, stalk = reed(THREE), foam = bubbles(THREE, forest.scene), kinds = [tadpole(THREE), tadpole(THREE, true)], kid = froglet(THREE), tall = () => forest.camera.aspect < 1, me = {phase: 'off', on: false, home: [...LIE, FACE], guests: 0, wide: 0}, v = V(), q = new THREE.Quaternion(), mouth = V(), aim = V(), back = V(0, 0, 1);
  const swarm = Array.from({length: 18}, (_, k) => { const m = new THREE.Mesh(kinds[k % 4 === 2 ? 1 : 0], new THREE.ShaderMaterial({name: 'Kaulquappe', transparent: true, depthWrite: true, side: THREE.DoubleSide, uniforms: {uBeat: {value: k}, uSwing: {value: .4}, uBend: {value: 0}, uDeep: {value: 1}, uLevel: {value: LEVEL}, uDay: day, uOpen: open, uWater: {value: new THREE.Color('#2a2c1a')}}, ...FISH})); m.name = 'Kaulquappe'; m.renderOrder = 3; m.frustumCulled = false; m.rotation.order = 'YXZ'; m.scale.setScalar(.8 + (k * 37 % 10) * .036 + (k % 4 === 2 ? .12 : 0)); return {m, k, x: 0, z: 0, yaw: 0, v: 0, deep: 1, a: k * 2.4, beat: k, turn: 0, kick: 0, goal: null, wait: 0}; });
  let scare = 0, air = 1, t = 0, mood = 'curious', gaze = {x: 0, y: -.5}, lie = {k: 0, yaw: 0, pitch: 0};

  const shots = {
    give: () => fit([V(LIE[0] + r.x * .3, deck + 1.72, LIE[1] + r.z * .3), V(LIE[0] + r.x * .5, deck + .3, LIE[1]), V(frog.x - r.x * .42, LEVEL + .5, frog.z), V(frog.x, LEVEL - .02, frog.z + f.z * .3), ...(tall() ? [] : [V(frog.x - r.x * 1.1, LEVEL + .8, frog.z)])], [f.x * .87 + r.x * .5, tall() ? .68 : .5, f.z * .87 + r.z * .5], .94, tall() ? .04 : 0),
    up: () => fit([V(LIE[0] + r.x * .75, deck + 1.72, LIE[1] + r.z * .75), V(LIE[0] - r.x * .6, deck + 1.72, LIE[1] - r.z * .6), V(LIE[0], deck - .1, LIE[1]), out(.5, .3), ...(tall() ? [] : [V(frog.x - r.x * .5, LEVEL + .8, frog.z)])], [f.x + .2, tall() ? .52 : .4, f.z], .92, tall() ? .04 : 0),
    play: () => fit([V(LIE[0] + r.x * .46, deck + 1.08, LIE[1] + r.z * .46), V(LIE[0] - r.x * .42, deck + 1.08, LIE[1] - r.z * .42), out(1.5, .55), out(1.5, -.5), ...(tall() ? [] : [V(frog.x - r.x * .3, LEVEL + .6, frog.z)])], tall() ? [f.x + .3, .58, f.z] : [f.x + .34, .46, f.z], .97, tall() ? .02 : 0),
    // eye to eye
    nose: () => fit([V(mouth.x + r.x * .42, mouth.y + .6, mouth.z + r.z * .42), V(mouth.x - r.x * .42, mouth.y + .6, mouth.z - r.z * .42), V(mouth.x + r.x * .34, mouth.y - .2, mouth.z + r.z * .34), V(mouth.x - r.x * .34, mouth.y - .2, mouth.z - r.z * .34)], [f.x * .8 + r.x * .62, .62, f.z * .8 + r.z * .62], .95, 0),
    // Fuchs on the Steg and Frosch in the water, with the little one on his head
    both: () => fit([V(frog.x - r.x * .4, LEVEL + 1.12, frog.z - r.z * .4), V(frog.x, LEVEL + .12, frog.z), V(mouth.x + r.x * .28, mouth.y + .55, mouth.z + r.z * .28), V(mouth.x + r.x * .1, LEVEL + .1, mouth.z + r.z * .1)], tall() ? [f.x + .12, .4, f.z] : [f.x + .2, .34, f.z], .95, 0),
  };

  /* ---------- the Kaulquappen ---------- */
  /* Real ones are no darts: they swim for a second or two with a tail that beats all the time, glide, rest, and go on. A bubble makes them swim
     without a rest, about one and a half of their own lengths in a second; only when the little one leaps they hurry. */
  function swim(s, dt) {
    const here = s.k < me.guests; let gx, gz, want = 0;
    if (s.goal && s.goal.life <= .05) s.goal = null; if (here && !s.goal && !scare && (s.wait -= dt) < 0) { s.wait = .2 + Math.random() * .5; let far = .75; for (const b of foam.all) if (b.life > .5 && !b.by) { const l = Math.hypot(b.x - s.x, b.z - s.z); if (l < far) { far = l; s.goal = b; } } if (s.goal) s.goal.by = s; }
    if (s.goal) { gx = s.goal.x; gz = s.goal.z; } else { s.a += (s.k % 2 ? 1 : -1) * dt * (.17 + .07 * Math.sin(t * .4 + s.k)); const ring = here ? .2 + (s.k * .618 % 1) * .44 + scare * .7 : 1.3 + (s.k % 4) * .1; gx = R.x + Math.cos(s.a) * ring * 1.15; gz = R.z + Math.sin(s.a) * ring; }
    // not into the posts under the boards, nor into Frosch
    { const d = (gx - EDGE.x) * f.x + (gz - EDGE.z) * f.z; if (d < .3) { gx += f.x * (.3 - d); gz += f.z * (.3 - d); } for (const [px, pz, pr] of [[frog.x, frog.z, .46], ...PADS]) { const dx = gx - px, dz = gz - pz, l = Math.hypot(dx, dz) || 1; if (l < pr + .14) { gx = px + dx / l * (pr + .14); gz = pz + dz / l * (pr + .14); } const ex = s.x - px, ez = s.z - pz, m = Math.hypot(ex, ez) || 1; if (m < pr + .1) { const w = (pr + .1 - m) * Math.min(1, dt * 3); s.x += ex / m * w; s.z += ez / m * w; } } }
    const dx = gx - s.x, dz = gz - s.z, d = Math.hypot(dx, dz) || 1e-3, turn = c.turned(s.yaw, Math.atan2(dx, dz)), most = scare > .1 ? 4 : s.goal ? 2.6 : 1.5;
    // a while of swimming, a while of rest
    if ((s.kick -= dt) < 0) { s.swims = !s.swims; s.kick = s.swims ? .9 + Math.random() * 1.3 : .5 + Math.random() * 1.2; }
    if (scare > .1) want = .62; else if (s.goal) want = .40; else if (here && d > .7) want = .44; else if (s.swims && d > .06) want = .15 + .05 * (s.k % 3) / 2; want *= Math.max(.3, Math.cos(turn)) * Math.min(1, .35 + d * 4);
    s.v += (want - s.v) * Math.min(1, dt * (want > s.v ? 2.6 : 1.5)); const a = clamp(turn * 2.6, -most, most) * Math.min(1, .15 + s.v * 6); s.turn += (a - s.turn) * Math.min(1, dt * 5); s.yaw += s.turn * dt; s.x += Math.sin(s.yaw) * s.v * dt; s.z += Math.cos(s.yaw) * s.v * dt;
    if (s.goal && d < .07 + s.goal.r) { s.goal.life = .04; s.goal = null; s.wait = .5 + Math.random() * .7; c.drop(gx, gz, .22); if (Math.random() < .5) sound('drip', .1 + Math.random() * .08); }
    for (const o of swarm) if (o !== s && o.k < me.guests) { const ox = s.x - o.x, oz = s.z - o.z, l = Math.hypot(ox, oz) || 1; if (l < .17) { s.x += ox / l * (.17 - l) * Math.min(1, dt * 2.5); s.z += oz / l * (.17 - l) * Math.min(1, dt * 2.5); } }
    // the faster it swims the quicker and wider its tail beats, and the round body sways a little against it
    s.deep += ((here ? .06 + (s.k * .37 % 1) * .26 + clamp(Math.hypot(s.x - R.x, s.z - R.z) - .55) * .8 : 1) - s.deep) * Math.min(1, dt * 1.5); s.beat += dt * (3.5 + s.v * 52); const M = s.m, u = M.material.uniforms, wide = .05 + Math.min(.38, s.v * .95); u.uBeat.value = s.beat; u.uSwing.value = wide; u.uBend.value = clamp(-s.turn * .16, -.6, .6); u.uDeep.value = s.deep; M.position.set(s.x, LEVEL - .012 - .02 * s.deep, s.z); M.rotation.set(0, s.yaw + Math.sin(s.beat + .6) * wide * .22, clamp(s.turn * .08, -.3, .3));
  }
  const splash = (x, z, n) => { sound(n > 12 ? 'splash' : 'plop', .4); c.drop(x, z, .7); c.spray.burst(x, LEVEL + .02, z, n, {out: .6, up: 1.5, wide: .07, floor: LEVEL - .03, drop: .038}); };
  /** The little one leaps from where it sits to `to()`, which may move meanwhile, and sits there. */
  function* leaps(to, secs, high, face) {
    forest.scene.attach(kid.g); const a = kid.g.position.clone(), b = to(), p = V(), yaw = Math.atan2(b.x - a.x, b.z - a.z), far = Math.hypot(b.x - a.x, b.z - a.z) / secs, y0 = kid.g.rotation.y; yield* D.over(.12, u => { kid.g.rotation.set(-.12 * u, y0 + c.turned(y0, yaw) * u, 0); }); sound('pop', .3);
    yield* D.over(secs, u => { kid.stretch(clamp(Math.min(u * secs / .07, (1 - u) * secs / .13))); p.lerpVectors(a, to(), u); p.y += 4 * high * u * (1 - u); kid.g.position.copy(p); kid.g.rotation.set(-Math.atan2((b.y - a.y + 4 * high * (1 - 2 * u)) / secs, far) * .8 * (1 - u * u * .5), yaw, 0); }, u => u); kid.pose('sit'); kid.g.rotation.set(0, face ?? yaw, 0); sound('pat', .4);
  }

  /* ---------- the stalk goes from his mouth into the water ---------- */
  function hang() { const h = forest.foxRig.parts.head; if (!h) return; h.updateWorldMatrix(true, false); h.localToWorld(mouth.set(...MOUTH)); aim.copy(R).setY(LEVEL - .1).sub(mouth).normalize(); stalk.position.copy(mouth).addScaledVector(aim, LONG / 2 - .035); stalk.quaternion.setFromUnitVectors(back, v.copy(aim).negate()); }
  /** Frosch holds it by its lower end, in one paw, and the other end reaches up to Fuchs; in his paws it lies across. */
  const flat = (o, at, yaw, who) => { if (who !== 'frog') { o.position.copy(at); o.position.y += .045; o.rotation.set(0, yaw + Math.PI / 2, 0); return; } const g = c.pawsOf('frog', GRIP), a = V(fox.x + Math.sin(fox.yaw) * .35, fox.y + .56, fox.z + Math.cos(fox.yaw) * .35).sub(g), far = a.length(); a.normalize(); o.quaternion.setFromUnitVectors(back, a); o.position.copy(g).addScaledVector(a, far + .04 - LONG / 2); o.position.y += .02; };
  let chest = 0; const lies = (rest = 'curious', gaze) => { chest += ((me.on ? -.4 + .8 * air : air < .3 ? 1 : .1 * Math.sin(c.t * 2)) - chest) * Math.min(1, D.dt * 11); fox.state = {action: 'trick', trick: 'reedblow', u: {k: lie.k, yaw: lie.yaw, pitch: lie.pitch, blow: me.on ? 1 : 0, breath: chest}, rest: me.on ? 'whistle' : rest, ...(gaze ? {gaze} : {})}; };
  const nose = () => { const h = forest.foxRig.parts.head; h.updateWorldMatrix(true, false); return h.localToWorld(V(0, .112, .285)); }, looks = p => ({yaw: clamp(c.turned(frog.yaw, Math.atan2(p.x - frog.x, p.z - frog.z)), -.7, .7), pitch: clamp((LEVEL + .7 - p.y) * .8, -.3, .4)});

  function* give() {
    yield* c.gift({id: 'frog', friend: frog, thing: stalk, lay: flat, up: 1, high: () => fox.y + .52, glad: .35});
    // a blink, and he lies on the Steg with the stalk in the water
    yield* c.dip(() => { const s = c.stage; s.cast = 0; s.noCast = true; fox.yaw = FACE; lie = {k: 1, yaw: 0, pitch: .1}; me.set = true; frog.yaw = Math.atan2(R.x - frog.x, R.z - frog.z); frog.state = {rest: 'happy', lookAt: {yaw: 0, pitch: .4}}; lies(mood, gaze); c.cut(shots.play()); me.phase = 'ready'; D.play((function* () { while (me.set) { lies(mood, gaze); yield null; } })()); }); c.drop(R.x, R.z, .5); sound('drip', .4);
    // one breath with every tap, and with each more of them come
    for (let i = 0; i < 3; i++) { yield* c.turn({at: () => V(R.x, LEVEL + .02, R.z), hint: i ? .5 : .15}); yield* breath(i); }
    yield* guest();
  }
  function* breath(i) {
    let left = .85, noise = 0; me.on = true; sound('blow', .3); me.guests = [10, 14, 18][i]; const w0 = me.wide; D.play(D.over(.8, u => { me.wide = lerp(w0, [.98, 1.06, 1.14][i], u); })); while (left > 0) {
      left -= D.dt; air = .15 + .85 * clamp(left / .85); noise -= D.dt; if (noise < 0) { noise = .045 + Math.random() * .05; const big = Math.random() < .22; foam.add(R.x + (Math.random() - .5) * .08, LEVEL, R.z + (Math.random() - .5) * .08, big ? .055 + Math.random() * .025 : .022 + Math.random() * .026, 2 + Math.random() * 2.4, undefined, .16 + Math.random() * .5); if (Math.random() < .4) c.drop(R.x, R.z, .35); sound(Math.random() < .35 ? 'plop' : 'drip', .16 + Math.random() * .16); } yield null; }
    me.on = false; mood = i ? 'delighted' : 'curious'; D.play(D.over(.5, u => { air = .15 + .85 * u; })); yield .5;
  }
  /** Two eyes come up in the middle of them. It looks at him, and then it leaps. */
  function* guest() {
    me.phase = 'guest'; const E = out(1.06, .2), up = Math.atan2(mouth.x - E.x, mouth.z - E.z); yield .3; kid.pose('sit'); kid.croak = 0; kid.g.scale.setScalar(1.4); forest.scene.add(kid.g); kid.g.rotation.set(0, up, 0); kid.g.position.set(E.x, LEVEL - .12, E.z); c.drop(E.x, E.z, .5); sound('drip', .4); mood = 'surprised'; yield* D.over(.35, u => { kid.g.position.y = LEVEL - .12 + .03 * u; }); yield .3; kid.blink = 1; yield .1; kid.blink = 0; yield .25;
    D.play((function* () { yield .1; splash(E.x, E.z, 12); scare = .9; })()); D.play(c.glide(shots.nose, .8)); yield* c.quick(leaps(nose, .46, .34)); const h = forest.foxRig.parts.head; h.attach(kid.g);
    // eye to eye. Quaak!
    D.play(D.over(.5, u => { lie.pitch = .1 + .13 * Math.sin(u * Math.PI) * (1 - u); }, u => u)); gaze = {x: 0, y: -.35}; frog.state = {rest: 'surprised', lookAt: looks(mouth)}; yield .55; sound('frog', .5); for (const secs of [.3, .34]) yield* D.over(secs, u => { kid.croak = Math.sin(u * Math.PI); }, u => u); kid.blink = 1; yield .1; kid.blink = 0; mood = 'laugh'; yield .3;
    // and home to Frosch
    gaze = {x: 0, y: -.1}; frog.state = {rest: 'delighted', lookAt: looks(mouth)}; D.play(c.glide(shots.both, .9)); D.play(D.over(.6, u => { lie.yaw = .3 * u; })); yield* c.quick(leaps(() => c.crown('frog', .14), .6, .3, frog.yaw + .25)); const fh = forest.friendRig('frog').parts.head; fh.attach(kid.g); let w = 0; while (w < 1.5) { w += D.dt; frog.state = {rest: w < .2 ? 'surprised' : 'laugh', lookAt: {yaw: .1, pitch: -.22 * Math.min(1, w * 4)}}; kid.croak = w > .6 && w < .95 ? Math.sin((w - .6) / .35 * Math.PI) : 0; yield null; }
    me.phase = 'end'; yield* c.finish(me.home);
  }

  return Object.assign(me, {
    shots, swarm, kid, R, EDGE, foam, stalk, frog,
    start() {
      this.stop(); forest.timeOfDay(.35, true); me.phase = 'give'; me.on = me.set = false; me.guests = 6; me.wide = .78; air = 1; scare = 0; mood = 'curious'; gaze = {x: 0, y: -.5}; lie = {k: 0, yaw: 0, pitch: 0}; forest.teleport(-27.2, 83.7); frog.x = side.x; frog.z = side.z; frog.yaw = Math.atan2(LIE[0] - frog.x, LIE[1] - frog.z); frog.state = {rest: 'happy'}; stalk.visible = true;
      for (const s of swarm) { const first = s.k < me.guests, p = first ? V(R.x + Math.cos(s.a) * .5, 0, R.z + Math.sin(s.a) * .45) : out(1.9 + (s.k % 3) * .16, (s.k - 11.5) * .17); Object.assign(s, {x: p.x, z: p.z, yaw: s.a, v: 0, turn: 0, deep: first ? .5 : 1, goal: null, wait: s.k * .03, kick: s.k * .09, swims: s.k % 2 === 0}); s.m.material.uniforms.uDeep.value = s.deep; forest.scene.add(s.m); }
      c.enter({at: [...LIE, Math.atan2(frog.x - LIE[0], frog.z - LIE[1])], friends: {frog}}); cam.k = 1; c.snap(); c.cut(shots.give()); forest.redrawShadows(); D.play(give());
    },
    stop() { me.phase = 'off'; me.set = false; open.value.set(0, 0, 0); stalk.removeFromParent(); kid.g.removeFromParent(); foam.clear(); for (const s of swarm) s.m.removeFromParent(); },
    step(dt) { t += dt; if (me.phase === 'off') return; scare = Math.max(0, scare - dt * 1.1); open.value.set(R.x, R.z, me.wide); for (const s of swarm) if (s.m.parent) swim(s, dt); if (me.set) hang(); foam.update(dt, ui.height?.() || 600, forest.camera.fov, b => { if (b.r > .05) { c.drop(b.x, b.z, .35); sound('pop', .08); } }); },
    resize() { const s = {give: shots.give, ready: shots.play, guest: shots.play}[me.phase]; if (s && cam.k >= 1) c.cut(s()); },
  });
}
