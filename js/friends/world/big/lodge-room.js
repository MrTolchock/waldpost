/* Inside Biber's lodge: a round chamber woven from branches and mud, reached by
   diving: the way in is a round hole full of water in the floor, as in a real lodge (visits.js). A
   floor of mud and wood shavings, a wet reed mat at the way in, a log gnawed half through that a small beaver is still
   working on, his little sister asleep in the shavings, Biber's plan of the dam on the wall, his cut sticks stacked by
   length, and a lantern. Like Dachs' sett it is only there to be found: nothing to win or to do. */
import {THREE} from '../../../scene/materials.js';
import {characters} from '../../characters3d.js';
import {canvasTex} from '../textures.js';
import {TAU, fbm, lerp} from '../noise.js';
import {createBurrow, ROOM_Y, RX, RZ, WALL, LAMP} from './burrow.js';

export function createLodgeRoom({x: cx, z: cz}) {
  const {group, r, R, C, tmp, add, at, tube, lit, wall, door, lantern, finish, floorPlan} = createBurrow({x: cx, z: cz, name: 'lodge', seed: 41, wallColour: '#7d6047', shade: '#46362a', floorColour: '#9c7d5c', tunnel: false});
  const BARK = ['#8a5a38', '#74492d', '#9b6b44', '#6b4a34'], PALE = ['#ecd3a0', '#dfbf86', '#f2dfb4'], UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3();
  /** A stick from a to b; `ends`: its gnawed, pointed ends are pale. */
  function stick(a, b, rad, colour, ends = false) {
    A.set(...a); B.set(...b).sub(A); const l = B.length(); Q.setFromUnitVectors(UP, B.normalize());
    add(new THREE.CylinderGeometry(rad * .85, rad, l, 7).translate(0, l / 2, 0).applyQuaternion(Q).translate(...a), colour);
    if (ends) for (const [y, turn] of [[l + rad * .7, 0], [-rad * .7, Math.PI]]) add(new THREE.ConeGeometry(rad * .9, rad * 1.5, 7).rotateX(turn).translate(0, y, 0).applyQuaternion(Q).translate(...a), PALE[0]);
  }
  /* the walls: branches woven through each other, some peeled */
  const on = (a, y, k = .95) => { const w = wall(y / WALL) * k; return [Math.cos(a) * RX * w, y, Math.sin(a) * RZ * w]; };
  for (let k = 0; k < 330; k++) {
    const a = lerp(-Math.PI - .3, .3, R()), y = 2.7 * R() ** .85, lean = (k % 2 ? -1 : 1) * r(.22, .42), b = a + lean, y2 = Math.min(2.95, y + r(.1, .42)), pale = R() < .1;
    stick(on(a, y, r(.93, .97)), on(b, y2, r(.93, .97)), r(.028, .06), (pale ? PALE : BARK)[k % (pale ? 3 : 4)], pale);
  }
  // rafters that meet at the top, where the air goes out
  for (let k = 0; k < 7; k++) { const a = -Math.PI + .15 + k * .47, p = [0, .3, .6, .85].map(u => on(lerp(a, -Math.PI / 2, u * .35), lerp(1.9, 3.12, u), .9)); tube(p, .06, .035, BARK[k % 4]); }

  /* the floor: shavings everywhere, thickest round the log, and the wet mat at the way in */
  for (let k = 0; k < 150; k++) { const near = R() < .6, a = r(0, TAU), q = Math.sqrt(R()), x = near ? -.15 + Math.cos(a) * q * 1.1 : Math.cos(a) * q * 2.5, z = near ? -.6 + Math.sin(a) * q * .8 : Math.sin(a) * q * 1.75; add(at(new THREE.TorusGeometry(r(.03, .055), .012, 4, 8, r(2, 4.6)).rotateX(-Math.PI / 2 + r(-.4, .4)).rotateY(r(0, 6)), x, .055, z), PALE[k % 3]); }
  const [px, , pz] = door(0, 0, -.98), PR = .74;
  {   // the hole: a trodden rim of mud and reeds, wet all round
    add(at(new THREE.TorusGeometry(PR + .07, .125, 12, 56).rotateX(-Math.PI / 2).scale(1.06, .62, .9), px, .03, pz), p => tmp.set('#5d4a36').lerp(C('#8a7050'), fbm(p.x * 6, p.z * 6)));
    for (let k = 0; k < 46; k++) { const a = k / 46 * TAU + r(-.05, .05), q = PR + r(.0, .16); stick([px + Math.cos(a) * q * 1.06, .07 + r(0, .035), pz + Math.sin(a) * q * .9], [px + Math.cos(a + .34) * (q + r(-.03, .06)) * 1.06, .075 + r(0, .04), pz + Math.sin(a + .34) * (q + r(-.03, .06)) * .9], r(.014, .026), ['#7f8a4e', '#9aa05f', '#69733f'][k % 3]); }
    for (const [a, q, s] of [[.35, 1.12, .16], [1.0, 1.16, .2], [1.75, 1.1, .12]]) add(at(new THREE.CircleGeometry(s, 20).rotateX(-Math.PI / 2).scale(1.3, 1, .8), px + Math.cos(a) * q, .062, pz + Math.sin(a) * q * .95), '#9fc6cf'); }

  /* the log, gnawed half through in the middle like an hourglass */
  const LOG = [-.12, -.66];
  { const g = new THREE.CylinderGeometry(1, 1, 1.4, 22, 36, false), p = g.attributes.position, bite = y => Math.max(0, 1 - Math.abs(y - .12) / .3); for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = .21 * (1 - .62 * bite(y) ** 1.2) * (1 + .05 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5 + y * 30) * (bite(y) > 0 ? 1.5 : .6)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); g.rotateZ(Math.PI / 2).rotateY(.16); at(g, LOG[0], .24, LOG[1]);
    const c = Math.cos(.16), sn = Math.sin(.16); add(g, p => { const u = -((p.x - LOG[0]) * c - (p.z - LOG[1]) * sn); return bite(u) > 0 ? tmp.set('#f0d7a2').lerp(C('#cfa566'), fbm(u * 26, p.y * 12) * .8) : Math.abs(u) > .695 ? tmp.set(Math.floor(Math.hypot(p.y - .24, p.z - LOG[1]) * 40) % 2 ? '#e0c18a' : '#c79f65') : tmp.set('#83553a').lerp(C('#5d3a26'), fbm(u * 3, p.y * 16 + p.z * 9)); }); }

  /* the bed of shavings on the right */
  const BED = [1.6, -.8];
  { const g = new THREE.SphereGeometry(1, 40, 16, 0, TAU, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z); p.setXYZ(i, x * 1.02, (.26 * Math.sin(Math.min(1, q * 1.05) * Math.PI) + .1) * (.8 + .4 * fbm(x * 4, z * 4)) * (q > .97 ? .1 : 1), z * .76); } g.computeVertexNormals(); at(g, BED[0], 0, BED[1]); add(g, p => tmp.set('#e3c48c').lerp(C('#b98d55'), fbm(p.x * 11, p.z * 13))); }
  for (let k = 0; k < 90; k++) { const a = r(0, TAU), q = Math.sqrt(R()), y = .26 * Math.sin(Math.min(1, q) * Math.PI) + .12; add(at(new THREE.TorusGeometry(r(.035, .07), .013, 4, 8, r(2, 5)).rotateX(r(-1.8, -1)).rotateY(r(0, 6)), BED[0] + Math.cos(a) * q, y, BED[1] + Math.sin(a) * q * .74), PALE[k % 3]); }

  /* his sticks, stacked by length against the wall, and a stool with a gnawed cup */
  [[0, 0], [.13, 0], [.26, 0], [.39, 0], [.065, .11], [.195, .11], [.325, .11], [.13, .22], [.26, .22]].forEach(([dx, dy], k) => { const l = .95 - (k % 4) * .1; stick([-2.5 + dx, .09 + dy, -.62], [-2.47 + dx, .1 + dy, -.62 + l], .056, BARK[k % 4], true); });
  tube([[.62, 2.98, -1.2], [.6, 2.6, -1.02], [LAMP.x, 2.2, LAMP.z]], .03, .014, '#8a5a38'); lantern();
  for (const [x, z, h] of [[2.12, .5, .26]]) { add(at(new THREE.CylinderGeometry(.2, .23, h, 18), x, h / 2, z), p => p.y > h - .01 ? tmp.set(Math.floor(Math.hypot(p.x - x, p.z - z) * 34) % 2 ? '#e4c58e' : '#cba368') : tmp.set('#7d5136')); add(at(new THREE.CylinderGeometry(.07, .055, .12, 14), x + .03, h + .06, z), '#d9b377'); }

  const {mesh, flicker} = finish();

  let stir = 0; const water = new THREE.Mesh(new THREE.CircleGeometry(PR, 48).rotateX(-Math.PI / 2).scale(1.06, 1, .9), new THREE.ShaderMaterial({uniforms: {uTime: {value: 0}, uStir: {value: 0}},
      vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime,uStir;varying vec2 vP;void main(){float r=length(vP/vec2(.78,.67)),w=sin(vP.x*13.+uTime*1.3+sin(vP.y*9.+uTime))*sin(vP.y*15.-uTime*1.1+sin(vP.x*8.));
        float rings=sin(r*24.-uTime*9.)*uStir*(1.-r*.6);vec3 c=mix(vec3(.13,.42,.46),vec3(.03,.13,.17),smoothstep(.0,1.,r));c+=vec3(.3,.5,.46)*smoothstep(.55,1.,w)*.5+vec3(.55,.75,.72)*smoothstep(.35,1.,rings)*.6;
        c+=vec3(1.,.75,.38)*smoothstep(.3,.0,length(vP-vec2(.36,.0))+w*.05)*.35;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`})); water.position.set(px, .062, pz); water.name = 'way in'; group.add(water);

  /* Biber's plan: the dam and the lodge, drawn with a burnt stick on birch bark, pinned up beside the way in */
  { const plan = canvasTex(256, 180, (g, w, h) => { g.fillStyle = '#efe3c6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,95,60,.28)'; for (let k = 0; k < 26; k++) g.fillRect((k * 71) % w, (k * 47) % h, 12 + (k * 13) % 26, 2.5);
      g.strokeStyle = '#4a3527'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 5; const line = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
      g.beginPath(); g.moveTo(140, 124); g.quadraticCurveTo(150, 62, 186, 60); g.quadraticCurveTo(222, 62, 232, 124); g.stroke(); line([166, 122], [172, 98], [198, 98], [204, 122]); for (const [a, b] of [[158, 78], [186, 56], [214, 76]]) line([a, b], [a + 8, b - 18]);
      for (let k = 0; k < 5; k++) line([28 + k * 17, 128], [44 + k * 14, 74]); line([24, 104], [116, 92]);
      g.strokeStyle = '#5b8fa3'; for (const y of [140, 156]) { g.beginPath(); for (let x = 16; x <= 240; x += 4) g[x === 16 ? 'moveTo' : 'lineTo'](x, y + Math.sin(x * .12) * 4); g.stroke(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.98, .69), new THREE.MeshBasicMaterial({map: plan, color: '#f3d3a2', fog: false})), [x, , z] = on(-1.8, 1.55, .84); m.position.set(x, 1.5, z); m.rotation.set(.1, .12, -.04); m.name = 'plan'; group.add(m); }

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
