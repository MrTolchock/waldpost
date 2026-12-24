/* Inside Biber's lodge: a round chamber woven from branches and mud, reached by
   diving: the way in is a round hole full of water in the floor, as in a real lodge (visits.js). A
   floor of mud and wood shavings, wet all round the way in, a log gnawed half through that a small beaver is still
   working on, his little sister asleep in the shavings, Biber's plan of the dam on the wall, his cut sticks stacked by
   length, and a lantern. Like Dachs' sett it is only there to be found: nothing to win or to do. The chamber itself and
   its light are burrow.js, wood and mud craft.js. */
import {THREE} from '../../../scene/materials.js';
import {characters} from '../../characters3d.js';
import {canvasTex} from '../textures.js';
import {TAU, fbm, lerp, sstep} from '../noise.js';
import {createBurrow, ROOM_Y, RX, RZ, WALL, LAMP} from './burrow.js';
import {lumpy, BARK, STICK, WOOD, EARTH, HAY} from './craft.js';

export function createLodgeRoom({x: cx, z: cz, T}) {
  const {group, r, R, C, W, tmp, at, block, stump, wall, door, finish, floorPlan} = createBurrow({x: cx, z: cz, name: 'lodge', seed: 41, T, wallColour: '#6f5a47', floorColour: '#8f7459', tunnel: false});
  const BARKS = ['#8b7058', '#75593f', '#9d8369', '#6a5240', '#a89684'].map(C), PALE = ['#d9c099', '#c9ab7c', '#e2cfac'].map(C), bark = () => tmp.copy(BARKS[(R() * 5) | 0]).multiplyScalar(r(.8, 1.12)).clone(), pale = () => PALE[(R() * 3) | 0];
  /** A stick from a to b, a little crooked; its ends: gnawed to a point, or hidden. */
  const stick = (a, b, q, colour, {ends = [null, 'gnawed'], layer = STICK, sides = 6, bend = .04, ao = 1, wet = 0, taper = .75} = {}) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = a.map((v, k) => (v + b[k]) / 2 + r(-bend, bend) * l); W.limb([a, m, b], q, q * taper, layer, colour, {sides, seg: 3, ends, ao, wet, seed: R() * 90, pale: PALE[0]}); };
  /* the walls: branches woven through each other, thick ones first, thin ones over them; the further in the wall, the darker */
  const on = (a, y, k = .95) => { const w = wall(Math.max(0, Math.min(.985, y / WALL))) * k; return [Math.cos(a) * RX * w, y, Math.sin(a) * RZ * w]; };
  for (let k = 0; k < 360; k++) { const thick = k < 90, front = k / 360, a = lerp(-Math.PI - .3, .3, R()), y = 2.8 * R() ** .85 - .1, lean = (k % 2 ? -1 : 1) * (thick ? r(.3, .6) : r(.16, .44)), y2 = Math.min(3.05, y + (thick ? r(.15, .9) : r(.05, .55))), out = lerp(.985, .925, front) + r(-.012, .012), peeled = R() < .13;
    stick(on(a, y, out), on(a + lean, y2, out - r(-.01, .02)), thick ? r(.05, .085) : r(.018, .045), peeled ? pale() : bark(), {layer: peeled ? WOOD : STICK, ends: R() < .5 ? ['gnawed', 'gnawed'] : ['cut', 'gnawed'], ao: lerp(.5, 1, front), sides: thick ? 8 : 6}); }
  // stout branches that meet at the top, where the air goes out
  for (let k = 0; k < 7; k++) { const a = -Math.PI + .15 + k * .47; W.limb([0, .3, .6, .88].map((u, i) => { const p = on(lerp(a, -Math.PI / 2, u * .35), lerp(1.7, 3.14, u), .89 + (i % 2) * .015); return p; }), .075, .045, BARK, bark(), {sides: 9, seg: 9, seed: k}); }

  /* the floor: shavings everywhere, thickest round the log; mud, trodden wet at the way in */
  const curl = (x, y, z, q, c, tilt) => { const g = new THREE.TorusGeometry(q, q * .3, 3, 8, r(2, 4.4)).scale(1, 1, .35).rotateX(-Math.PI / 2 + tilt).rotateY(r(0, 6)); W.skin(at(g, x, y, z), WOOD, c, {uvScale: [.1, .1]}); };
  for (let k = 0; k < 190; k++) { const close = R() < .62, a = r(0, TAU), q = Math.sqrt(R()), x = close ? -.15 + Math.cos(a) * q * 1.1 : Math.cos(a) * q * 2.5, z = close ? -.6 + Math.sin(a) * q * .8 : Math.sin(a) * q * 1.75; curl(x, .045, z, r(.022, .046), pale(), r(-.4, .4)); }
  const [px, , pz] = door(0, 0, -.98), PR = .74;
  { // the hole: a trodden rim of mud, wet all round, with a few sticks and reeds pressed into it
    const g = lumpy(new THREE.TorusGeometry(PR + .1, .15, 14, 72).rotateX(-Math.PI / 2), .035, 3, 4).scale(1.06, .5, .9); W.skin(at(g, px, .02, pz), EARTH, C('#6d5642'), {wet: (x, y, z) => sstep(PR + .34, PR + .05, Math.hypot((x - px) / 1.06, (z - pz) / .9))});
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU + r(-.06, .06), q = PR + r(.05, .3), w = r(.2, .45), f = b => [px + Math.cos(b) * q * 1.06, .075 - .05 * sstep(.14, .3, q - PR) + r(0, .02), pz + Math.sin(b) * q * .9]; stick(f(a), f(a + w), r(.008, .02), R() < .4 ? C(['#84805a', '#949067', '#6f6d4c'][k % 3]) : bark(), {wet: .7, sides: 5}); }
    for (const [a, q, s] of [[.35, 1.16, .17], [1.0, 1.2, .2], [1.75, 1.14, .13]]) { const g2 = new THREE.CircleGeometry(s, 24).rotateX(-Math.PI / 2).scale(1.3, 1, .8), p = g2.attributes.position; for (let i = 1; i < p.count; i++) { const b = Math.atan2(p.getZ(i), p.getX(i)), e = 1 + .16 * Math.sin(b * 3 + a * 5); p.setX(i, p.getX(i) * e); p.setZ(i, p.getZ(i) * e); } W.skin(at(g2, px + Math.cos(a) * q, .05, pz + Math.sin(a) * q * .95), STICK, C('#4a4038'), {wet: 1.3}); } }

  /* the log, gnawed half through in the middle like an hourglass: bark at both ends, tooth marks between */
  const LOG = [-.12, -.66], turn = .16, along = u => [LOG[0] - Math.cos(turn) * u, .24, LOG[1] + Math.sin(turn) * u];
  { W.limb([along(-.72), along(-.45), along(-.2)], .205, .21, BARK, C('#80664f'), {sides: 22, seg: 4, rough: .035, ends: ['cut', null], pale: C('#cdae80')}); W.limb([along(.44), along(.58), along(.72)], .21, .2, BARK, C('#80664f'), {sides: 22, seg: 3, rough: .035, ends: [null, 'cut'], pale: C('#cdae80')});
    const g = new THREE.CylinderGeometry(1, 1, .68, 30, 26, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), bite = Math.max(0, 1 - Math.abs(y) / .34), scoop = Math.abs(Math.sin(a * 4.5 + Math.floor((y + .34) * 13) * 1.7)) * Math.min(1, bite * 3), k = .206 * (1 - .6 * sstep(0, .95, bite)) - .014 * scoop; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); g.rotateZ(Math.PI / 2).rotateY(turn);
    const [ax, ay, az] = along(.12); W.skin(at(g, ax, ay, az), WOOD, (x, y, z) => tmp.set('#dcc094').multiplyScalar(.82 + .3 * fbm(x * 18, y * 14 + z * 9)), {axis: new THREE.Vector3(Math.cos(turn), 0, -Math.sin(turn)), uvScale: [1.2, .7]});
    for (const u of [-.52, -.2, .12, .5]) { const q = along(u); block(q[0], u === .12 ? .22 : .2, q[2], u === .12 ? .12 : .2); } }

  /* the bed of shavings on the right */
  const BED = [1.6, -.8], heap = q => .02 + (.25 * Math.sin(Math.min(1, q * 1.02) * Math.PI) + .1) * sstep(1.02, .7, q);
  { const g = new THREE.SphereGeometry(1, 60, 24, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z), k = 1 + (fbm(Math.atan2(z, x) * 2.5 + 3, q * 3) - .5) * .16 + (q > .9 ? (fbm(x * 9, z * 9) - .5) * .16 : 0); p.setXYZ(i, x * 1.02 * k, heap(q) * (.75 + .5 * fbm(x * 5, z * 5)), z * .76 * k); } g.computeVertexNormals(); W.skin(at(g, BED[0], 0, BED[1]), HAY, (x, y, z) => tmp.set('#b89c72').multiplyScalar(.82 + .36 * fbm(x * 4, z * 4)), {ao: (x, y) => .55 + .6 * sstep(.02, .3, y)}); }
  for (let k = 0; k < 190; k++) { const a = r(0, TAU), q = k % 4 ? Math.sqrt(R()) : r(.9, 1.1); curl(BED[0] + Math.cos(a) * q, heap(q) + .03, BED[1] + Math.sin(a) * q * .74, r(.026, .055), pale(), r(-.5, .5)); }
  block(BED[0], .02, BED[1], .5);

  /* his sticks, stacked by length against the wall; a branch the lantern hangs from; a block to sit on, with a gnawed cup */
  [[0, 0], [.135, 0], [.27, 0], [.4, 0], [.068, .115], [.2, .115], [.335, .115], [.135, .23], [.27, .23]].forEach(([dx, dy], k) => { const l = .95 - (k % 4) * .1; stick([-2.5 + dx, .09 + dy, -.62], [-2.47 + dx, .1 + dy, -.62 + l], .062, bark(), {ends: ['gnawed', 'gnawed'], sides: 9, bend: .012, taper: .92, layer: k % 3 ? STICK : BARK}); }); block(-2.3, .15, -.15, .3);
  W.limb([[.7, 3.12, -1.5], [.63, 2.7, -1.12], [.57, 2.36, -.97], [LAMP.x - .02, 2.2, LAMP.z], [LAMP.x + .06, 2.24, LAMP.z + .05]], .05, .016, STICK, bark(), {sides: 8, seg: 12, ends: [null, 'gnawed']});
  stump(2.12, .5, .2, .26, C('#7d6450')); W.skin(at(new THREE.LatheGeometry([[0, .01], [.055, 0], [.07, .12], [.06, .12], [.048, .05], [0, .04]].map(v => new THREE.Vector2(...v)), 16), 2.15, .27, .5), WOOD, C('#cbaa7a'), {});

  const {flicker} = finish();

  let stir = 0; const water = new THREE.Mesh(new THREE.CircleGeometry(PR, 48).rotateX(-Math.PI / 2).scale(1.06, 1, .9), new THREE.ShaderMaterial({uniforms: {uTime: {value: 0}, uStir: {value: 0}},
      vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime,uStir;varying vec2 vP;void main(){float r=length(vP/vec2(.78,.67)),w=sin(vP.x*13.+uTime*1.3+sin(vP.y*9.+uTime))*sin(vP.y*15.-uTime*1.1+sin(vP.x*8.));
        float rings=sin(r*24.-uTime*9.)*uStir*(1.-r*.6);vec3 c=mix(vec3(.055,.115,.11),vec3(.02,.042,.042),smoothstep(.0,1.,r));c+=vec3(.16,.2,.17)*smoothstep(.55,1.,w)*.4+vec3(.45,.56,.52)*smoothstep(.35,1.,rings)*.6;
        c+=vec3(1.,.75,.38)*smoothstep(.3,.0,length(vP-vec2(.36,.0))+w*.05)*.35;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`})); water.position.set(px, .062, pz); water.name = 'way in'; group.add(water);

  /* Biber's plan: the dam and the lodge, drawn with a burnt stick on birch bark, pinned up beside the way in */
  { const plan = canvasTex(256, 180, (g, w, h) => { g.fillStyle = '#e4d7bd'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,95,60,.28)'; for (let k = 0; k < 26; k++) g.fillRect((k * 71) % w, (k * 47) % h, 12 + (k * 13) % 26, 2.5);
      g.strokeStyle = '#4a3527'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 5; const line = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
      g.beginPath(); g.moveTo(140, 124); g.quadraticCurveTo(150, 62, 186, 60); g.quadraticCurveTo(222, 62, 232, 124); g.stroke(); line([166, 122], [172, 98], [198, 98], [204, 122]); for (const [a, b] of [[158, 78], [186, 56], [214, 76]]) line([a, b], [a + 8, b - 18]);
      for (let k = 0; k < 5; k++) line([28 + k * 17, 128], [44 + k * 14, 74]); line([24, 104], [116, 92]);
      g.strokeStyle = '#5a6f74'; for (const y of [140, 156]) { g.beginPath(); for (let x = 16; x <= 240; x += 4) g[x === 16 ? 'moveTo' : 'lineTo'](x, y + Math.sin(x * .12) * 4); g.stroke(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.98, .69), new THREE.MeshBasicMaterial({map: plan, color: '#c9a67c', fog: false})), [x, , z] = on(-1.8, 1.55, .82); m.position.set(x, 1.5, z); m.rotation.set(.1, .12, -.04); m.name = 'plan'; group.add(m); }

  /* the children: one gnaws at the log and looks up when Fuchs comes, one sleeps */
  const kid = (h, x, y, z, yaw, roll = 0) => { const rig = characters.beaver(h); rig.group.position.set(x, y, z); rig.group.rotation.set(0, yaw, roll); group.add(rig.group); return rig; };
  const worker = kid(.84, LOG[0] - .12, .03, LOG[1] - .52, .1), sleeper = kid(.72, BED[0] + .05, .14, BED[1], -.45, .12);
  let met = false, up = 0, laughing = false, laugh = 0;
  const hall = {x: cx - .4, z: cz + .72}, pool = {x: cx + px, z: cz + pz}, toHall = Math.hypot(hall.x - pool.x, hall.z - pool.z), edge = {x: pool.x + (hall.x - pool.x) / toHall * 1.02, z: pool.z + (hall.z - pool.z) / toHall * 1.02};
  const solids = [[px, pz, .62], [LOG[0] - .4, LOG[1], .28], [LOG[0] + .4, LOG[1], .28], [LOG[0], LOG[1] - .35, .45], [BED[0], BED[1], 1.0], [-2.3, -.15, .5], [2.12, .5, .16]];
  return {
    group, y: ROOM_Y, mouth: edge, hall, pool, inside: floorPlan(solids), solids, kids: [worker, sleeper], doorAt: new THREE.Vector3(pool.x, ROOM_Y + .1, pool.z), /** Somebody splashes in the way in: the water rocks. */ splash() { stir = 1; }, /** He is shaking himself: the little one laughs. */ wet(v) { laughing = v; }, gazeAt: new THREE.Vector3(cx + LOG[0], ROOM_Y + .5, cz + LOG[1]),
    update(dt, time, fox, reduced) {
      flicker(time, reduced); const p = worker.group.position, dx = fox.x - cx - p.x, dz = fox.z - cz - p.z, d = Math.hypot(dx, dz);
      if (d < 2 && !met) { met = true; up = 4; } if (d > 2.7) met = false; up = Math.max(0, up - dt);
      stir = Math.max(0, stir - dt / 2.6); water.material.uniforms.uTime.value = reduced ? 0 : time; water.material.uniforms.uStir.value = stir;
      laugh = laughing ? Math.min(1, laugh + dt / 2.2) : laugh > 0 && laugh < 1 ? Math.min(1, laugh + dt / 2.2) : 0;
      worker.update(dt, laugh > 0 && laugh < 1 ? {action: 'gesture', gesture: 'laugh', u: laugh, lookAt: {yaw: Math.atan2(dx, dz) - worker.group.rotation.y, pitch: -.15}, reduced} : up > 0 ? {action: up > 3.6 ? 'look' : 'hello', lookAt: {yaw: Math.atan2(dx, dz) - worker.group.rotation.y, pitch: -.15}, reduced} : {action: 'eat', lookAt: {yaw: 0, pitch: .45}, reduced});
      sleeper.update(dt, {action: 'sleep', reduced});
    },
  };
}
