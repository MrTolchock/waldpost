/* A garden spider's web between two young hazels, hung with dew, before the dark trunk of an old beech. Fuchs touches it, very gently, with one paw: the drops fall,
   the web trembles, and the spider runs to the middle to see what it has caught. Nothing. So it goes home again. */
import {THREE} from '../../../scene/materials.js';
import {TAU, ease, leaf, mesh, part, trick, twig} from './common.js';
import {reach} from '../textures.js';
import {fbm, rng} from '../noise.js';

const AT = [26.1, 6.1], MID = 1.16, SIZE = 1.5, SPOKES = 25, TURNS = 21, T = {touch: 1.35, end: 7.2}, S = 1024;
/** The threads on a square of side 1 about the middle: the spokes of slightly uneven length and the spiral that sags between them. */
function threads() {
  const R = rng(9), spokes = Array.from({length: SPOKES}, (_, k) => { const a = (k + (R() - .5) * .35) / SPOKES * TAU; return {a, r: .47 - .05 * Math.abs(Math.sin(a)) + (R() - .5) * .035}; }), on = (k, r) => { const s = spokes[(k + SPOKES) % SPOKES]; return [Math.cos(s.a) * r * (1 + .06 * Math.sin(s.a)), Math.sin(s.a) * r]; }, spiral = [];
  for (let n = SPOKES * 2; n < SPOKES * TURNS; n++) { const r = .045 + .385 * n / (SPOKES * TURNS); if (r > spokes[n % SPOKES].r * .96) continue; const a = on(n, r), b = on(n + 1, r + .385 / (SPOKES * TURNS)); spiral.push([a, [(a[0] + b[0]) / 2 * .965, (a[1] + b[1]) / 2 * .965 - .0035], b]); }
  return {spokes, on, spiral};
}

export function spiderWeb(c) {
  const web = threads(), y = c.groundY(...AT), place = {x: AT[0], z: AT[1], up: MID, stand: {x: AT[0] - 1.22, z: AT[1] + .02}, touch: [[AT[0], y + MID, AT[1], .75]]}, drops = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(); let net = null, dew = null, spider = null, legs = [], run = null, shake = 9, walk = 0, goal = 0, calm = 0, hit = new THREE.Vector2(-.4, .06);
  const uniforms = {uShake: {value: 0}, uTime: {value: 0}, uDew: {value: 1}, uHit: {value: hit}}, home = [.33, .37];
  const sway = (x, yy, time) => { const near = 1 - Math.min(1, Math.hypot(x, yy) / .56) ** 2; return near * (Math.sin(time * 1.1 + x) * .012 + Math.exp(-shake * 1.6) * Math.sin(shake * 21) * .055); };
  const lay = k => { for (const d of drops) { d.fall = -1; d.size = k; } calm = k; };
  return {
    kind: 'web', reach: .5, size: .7, at: AT, places: [place],
    build(group) {
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.008)'; g.fillRect(0, 0, S, S); const P = ([x, yy]) => [S / 2 + x * S, S / 2 - yy * S], line = (w, a, ...pts) => { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(...P(pts[0])); if (pts.length > 2) g.quadraticCurveTo(...P(pts[1]), ...P(pts[2])); else g.lineTo(...P(pts[1])); g.stroke(); };
      web.spokes.forEach((o, k) => line(3.6, .95, [0, 0], web.on(k, o.r))); for (const t of web.spiral) line(3, .85, ...t); for (let k = 0; k < SPOKES; k++) { const a = web.on(k, web.spokes[k].r), b = web.on(k + 1, web.spokes[(k + 1) % SPOKES].r); line(3, .8, a, [(a[0] + b[0]) / 2 * .97, (a[1] + b[1]) / 2 * .97], b); }
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(S / 2, S / 2, 9, 0, TAU); g.fill(); const map = new THREE.CanvasTexture(cv); map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.anisotropy = 4;
      const stuff = reach(new THREE.MeshLambertMaterial({map, color: '#e9eef2', transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide})), before = stuff.onBeforeCompile; stuff.name = 'spider web'; stuff.onBeforeCompile = (sh, r) => { before(sh, r); Object.assign(sh.uniforms, uniforms); sh.vertexShader = 'uniform float uShake,uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat wNear=1.-pow(min(1.,length(position.xy)/.56),2.);transformed.z+=wNear*(sin(uTime*1.1+position.x)*.012+exp(-uShake*1.6)*sin(uShake*21.)*.055);').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,.8,.6);'); }; stuff.customProgramCacheKey = () => 'spider-web';
      net = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 14, 14).scale(SIZE, SIZE, 1), stuff); net.name = 'spider web'; net.position.set(AT[0], y + MID, AT[1]); net.renderOrder = 3; group.add(net);
      // the two hazels that hold it, and the long threads out to them
      const bark = (x, yy, z) => new THREE.Color('#7b6650').multiplyScalar(.62 + .75 * fbm(x * 40, yy * 11 + z * 30)), stems = [], stalk = (pts, a, b) => stems.push([twig(pts, a, b, 7), bark]);
      for (const k of [-1, 1]) { const x = k * .92, f = c.groundY(AT[0] + x, AT[1]) - y; stalk([[x, f - .08, 0], [x + k * .03, .7, .02], [x - k * .05, 1.4, -.01], [x + k * .1, 2.05, .03], [x + k * .06, 2.55, 0]], .034, .008); stalk([[x + k * .1, f - .06, -.12], [x + k * .24, .8, -.16], [x + k * .4, 1.75, -.12]], .024, .007); stalk([[x - k * .02, 1.3, 0], [x - k * .22, 1.62, .02], [x - k * .42, 1.86, 0]], .013, .004); stalk([[x + k * .02, .52, .01], [x - k * .1, .6, .03], [x - k * .24, .62, .05]], .009, .004);
        const R = rng(k + 5); for (const [lx, ly, lz] of [[x + k * .06, 2.52, 0], [x + k * .1, 2.1, .03], [x - k * .4, 1.85, 0], [x - k * .26, 1.67, .02], [x + k * .4, 1.75, -.12], [x + k * .32, 1.3, -.15], [x + k * .1, 2.3, .02], [x - k * .24, .62, .05], [x + k * .27, 1.0, -.16]]) for (let n = 0; n < 2; n++) stems.push([leaf(.17 + R() * .05, .95, .3).rotateX(.35 + R() * .5).rotateY(R() * TAU).translate(lx, ly, lz), new THREE.Color(['#86a34a', '#a9a845', '#6f9040'][Math.floor(R() * 3)]).multiplyScalar(.85 + R() * .3)]); }
      const threads = mesh([[[-1.0, 2.02], [-.36, .34]], [[.98, 1.98], [.35, .35]], [[-.9, .46], [-.38, -.32]], [[.92, .42], [.37, -.34]], [[-.88, 1.35], [-.5, .06]], [[.88, 1.3], [.5, .05]]].map(([a, b]) => [twig([[a[0], a[1], 0], [(a[0] + b[0] * SIZE * .92) / 2, (a[1] + MID + b[1] * SIZE * .92) / 2 - .01, 0], [b[0] * SIZE * .92, MID + b[1] * SIZE * .92, 0]], .004, .004, 3), '#eef2f4']), 'web threads'); threads.position.set(AT[0], y, AT[1]); group.add(threads);
      const hazels = mesh(stems, 'hazels of the web', true); hazels.position.set(AT[0], y, AT[1]); group.add(hazels);
      const R = rng(12); for (const t of web.spiral) if (R() < .42) drops.push({x: t[1][0] * SIZE, y: t[1][1] * SIZE - .006, r: .008 + R() * R() * .014, fall: -1, wait: R(), size: 1});
      dew = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhongMaterial({color: '#dfeaf0', specular: '#ffffff', shininess: 160, transparent: true, opacity: .88}), drops.length); dew.name = 'dew'; dew.frustumCulled = false; group.add(dew);
      spider = new THREE.Group(); spider.name = 'spider'; const brown = (x, yy, z) => Math.abs(x) < .008 && Math.abs(Math.sin(yy * 170)) > .45 || Math.abs(yy - .016) < .004 && Math.abs(x) < .02 ? '#efe2c0' : '#8a5a2c'; spider.add(mesh([[new THREE.SphereGeometry(1, 16, 12).scale(.031, .038, .026).translate(0, .022, .02), brown], [new THREE.SphereGeometry(1, 12, 9).scale(.018, .021, .014).translate(0, -.026, .014), '#6d4a2a']], 'spider body'));
      for (let k = 0; k < 8; k++) { const side = k < 4 ? -1 : 1, i = k % 4, a = [1.0, .35, -.3, -.95][i], l = [.1, .085, .08, .1][i], o = new THREE.Group(); o.add(mesh([[twig([[0, 0, .012], [side * l * .5, Math.sin(-a) * l * .55, .036], [side * l, Math.sin(-a) * l * 1.25, .004]], .0046, .0022, 4), (x) => Math.floor(Math.abs(x) * 70) % 2 ? '#6b4526' : '#b98a55']], 'spider leg')); o.position.y = -.026 + (i - 1.5) * -.006; spider.add(o); legs.push(o); } group.add(spider); lay(1);
    },
    start() { run = {hit: false}; },
    update(t, dt, reduced) {
      if (t > (reduced ? 3 : T.end)) return null; if (t > T.touch && !run.hit) { run.hit = true; shake = reduced ? 9 : 0; c.cue('tick'); for (const d of drops) if (d.fall < 0) { d.fall = 0; d.fly = d.wait * .5 + Math.hypot(d.x / SIZE - hit.x, d.y / SIZE - hit.y) * .5; } goal = 1; run.since = 0; }
      return {state: trick('touchweb', reduced ? .7 : t / T.end), yaw: Math.atan2(AT[0] - place.stand.x, AT[1] - place.stand.z) - .22, look: {x: AT[0] + .3, z: AT[1] + .1, up: .3}, tight: 1};
    },
    stop() { run = null; },
    idle(dt, time, pos, {reduced}) {
      dew.visible = Math.hypot(pos.x - AT[0], pos.z - AT[1]) < 20;   // a drop is a centimetre wide
      shake += dt; uniforms.uShake.value = shake; uniforms.uTime.value = time % 1000; if (goal && shake > 5.2) goal = 0; const before = walk; walk += Math.max(-dt * .28, Math.min(dt * 1.7, (shake > .35 || !goal ? goal : 0) - walk)); if (reduced) walk = goal;
      const k = 1 - walk, busy = Math.abs(walk - before) > 1e-5, x = home[0] * k * SIZE + .0, yy = home[1] * k * SIZE + .01, z = sway(x, yy, time); spider.position.set(AT[0] + x, y + MID + yy, AT[1] + z + .012); const to = walk > .97 ? Math.PI : Math.atan2(home[1], home[0]) + (goal ? Math.PI / 2 : -Math.PI / 2), turn = Math.atan2(Math.sin(to - spider.rotation.z), Math.cos(to - spider.rotation.z)); spider.rotation.z += reduced ? turn : Math.sign(turn) * Math.min(Math.abs(turn), dt * 9); legs.forEach((o, i) => { o.rotation.z = busy ? Math.sin(time * 34 + i * 2.1) * .28 : Math.sin(time * .7 + i) * .03; o.scale.setScalar(1 - .28 * ease((k - .85) / .15)); });
      let i = 0, any = false; for (const d of drops) { let dy = 0, size = d.size; if (d.fall >= 0) { any = true; d.fall += dt; const f = d.fall - d.fly; if (f > 0) dy = -4.6 * f * f; if (MID + d.y + dy < .02) { d.fall = -1; d.size = size = 0; } } m.compose(v.set(AT[0] + d.x, y + MID + d.y + dy, AT[1] + sway(d.x, d.y, time)), q, s.set(d.r, d.r * (dy ? 1.35 : 1.1), d.r).multiplyScalar(Math.max(1e-4, size))); dew.setMatrixAt(i++, m); } dew.instanceMatrix.needsUpdate = true;
      if (!any && drops[0].size < 1 && (Math.hypot(pos.x - AT[0], pos.z - AT[1]) > 18 || shake > 40)) lay(Math.min(1, calm = (shake > 40 ? drops[0].size + dt * .1 : 1)));
    },
    renew() { shake = 9; goal = walk = 0; lay(1); },
  };
}
