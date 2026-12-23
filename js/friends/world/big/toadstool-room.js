/* Inside the toadstool house: the round room in the stem, with pale, fibrous walls, and over it the underside of the
   red cap with its gills, through which the light shines warm. An old toad lives here. She sits at her mushroom table
   over a cup of tea and greets Fuchs; a tiny toad sleeps in a walnut shell that rocks. A round window, a stove with a
   kettle, shelves of bracket fungi, and mushrooms hung up to dry. Like Dachs' sett it is only there to be found: nothing
   to win or to do. */
import {THREE} from '../../../scene/materials.js';
import {characters} from '../../characters3d.js';
import {TAU, fbm, lerp, clamp} from '../noise.js';
import {createBurrow, ROOM_Y, RX, RZ, WALL, LAMP} from './burrow.js';

const RIM = .6, DAY = new THREE.Color(1, 1, 1), DUSK = new THREE.Color(1, .62, .42);   // RIM: at which share of the height the stem ends and the cap begins

export function createToadstoolRoom({x: cx, z: cz}) {
  const CREAM = new THREE.Color('#f3e6cb'), STRAW = new THREE.Color('#cfae7c'), GLOW = new THREE.Color('#e0563a'), DEEP = new THREE.Color('#9c2a1e'), skin = new THREE.Color();
  const {group, r, R, C, tmp, add, at, tube, glow, wall, door, lantern, finish, floorPlan, mouth, doorAt} = createBurrow({x: cx, z: cz, name: 'toadstool', seed: 63, floorColour: '#b98a5c', shade: '#7d5637', frame: '#a8693c',
    // the stem: fine fibres from the floor to the cap; above it the red skin of the cap, seen from below
    wallPaint: p => { const v = p.y / WALL, a = Math.atan2(p.z / RZ, p.x / RX); return v > RIM ? skin.copy(GLOW).lerp(DEEP, clamp((v - RIM) * 1.6, 0, 1)) : skin.copy(CREAM).lerp(STRAW, clamp((fbm(a * 26, p.y * .7) - .4) * 1.5, 0, .75)).lerp(STRAW, clamp(.35 - p.y, 0, .35)).multiplyScalar(.76); }});
  const on = (a, y, k = .95) => { const w = wall(clamp((y + .1) / WALL, 0, 1)) * k; return [Math.cos(a) * RX * w, y, Math.sin(a) * RZ * w]; };

  const fade = z => clamp(1 - (z - .1) / .95, 0, 1) ** 1.3;   // dark towards the side that is left out for the camera, as the walls are

  /* the gills: thin leaves from the edge of the cap to its middle */
  for (let k = 0; k < 64; k++) {
    const a = lerp(-Math.PI - .34, .34, (k + .5) / 64) + r(-.008, .008), n = 9, P = [], I = [], short = k % 2 ? .82 : 1;
    for (let i = 0; i <= n; i++) { const v = lerp(RIM + .015, short, i / n), top = on(a, v * WALL - .1, .985), deep = .3 * Math.sin(Math.min(1, i / n * 1.15 + .12) * Math.PI) ** .7 * short + .02; P.push(...top, top[0] * (1 - deep * .24), top[1] - deep, top[2] * (1 - deep * .24)); if (i < n) { const b = i * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => [Math.cos(a) * -.35, -.8, .45][i % 3]), 3)); g.setIndex(I);
    let i = 0; add(g, p => tmp.set(i++ % 2 ? '#f2dcb8' : '#df8a62').multiplyScalar(.86 * fade(p.z)));
  }
  // the ruffled ring where the stem meets the cap
  { const pts = []; for (let k = 0; k <= 60; k++) { const a = lerp(-Math.PI - .36, .36, k / 60); pts.push(on(a, RIM * WALL - .1 + Math.sin(k * 1.7) * .025, .965)); } tube(pts, .085, .085, p => tmp.set('#f4e2c0').multiplyScalar(.85 * fade(p.z)), 8); const low = pts.map(([x, y, z], k) => [x * .975, y - .1 - .05 * Math.abs(Math.sin(k * .9)), z * .975]); tube(low, .05, .05, p => tmp.set('#dcc498').multiplyScalar(.85 * fade(p.z)), 7); }

  /* floor boards, and a round rug woven of moss and petals */
  for (let k = 0; k < 15; k++) { const w = .4, x = (k - 7) * .415, l = RZ * .97 * Math.sqrt(Math.max(0, 1 - (x / RX / .97) ** 2)); if (l < .3) continue; const shade = r(-.12, .12); add(at(new THREE.BoxGeometry(w, .05, l * 2, 2, 1, 14), x, .035, 0), p => tmp.set('#c4935f').lerp(C(shade > 0 ? '#e0b57f' : '#94643c'), Math.abs(shade) * 3 + clamp((fbm(p.x * 9, p.z * 1.3 + k * 5) - .45) * .9, 0, .4)).multiplyScalar(1 - clamp((Math.abs(p.z) / l - .7) * 1.6, 0, .55))); }
  add(at(new THREE.RingGeometry(.001, .86, 56, 22).rotateX(-Math.PI / 2).scale(1, 1, .66), .62, .07, .82), p => { const u = p.x - .62, v = (p.z - .82) / .66, q = Math.hypot(u, v) / .86, a = Math.atan2(v, u); return tmp.set(q > .9 ? '#f3e2ba' : q > .5 + .12 * Math.cos(a * 8) ? '#7f9a52' : q > .2 ? '#f0ddb4' : '#d0493a'); });

  /* furniture: her table is a broad brown cap, the stools are small red ones */
  const cap = (x, y, z, q, h, colour, dots = 0) => { add(at(new THREE.SphereGeometry(q, 26, 12, 0, TAU, 0, Math.PI / 2).scale(1, h / q, 1), x, y, z), colour); add(at(new THREE.CircleGeometry(q * .99, 26).rotateX(Math.PI / 2), x, y + .002, z), '#f2ddb6');
    for (let k = 0; k < dots; k++) { const a = k * 2.4 + .5, u = k ? .35 + .45 * ((k * .37) % 1) : 0; add(at(new THREE.SphereGeometry(q * (.13 + .05 * (k % 3)), 9, 6).scale(1, .45, 1), x + Math.cos(a) * u * q, y + h * Math.sqrt(1 - u * u), z + Math.sin(a) * u * q), '#fff6e4'); } };
  const stem = (x, z, q, h) => add(at(new THREE.CylinderGeometry(q * .8, q, h, 16), x, h / 2 + .04, z), '#f6e7c8');
  const TABLE = [.0, -.9];
  stem(...TABLE, .15, .5); { const g = new THREE.CylinderGeometry(.58, .5, .1, 40, 1); add(at(g, TABLE[0], .57, TABLE[1]), p => p.y > .61 ? tmp.set('#c98d55').lerp(C('#e6b67c'), clamp(1 - Math.hypot(p.x - TABLE[0], p.z - TABLE[1]) * 1.8, 0, 1)) : tmp.set('#9a5f35')); add(at(new THREE.TorusGeometry(.56, .055, 8, 40).rotateX(Math.PI / 2), TABLE[0], .575, TABLE[1]), '#b87743'); }
  for (const [x, z] of [[.84, -.72], [TABLE[0] - .06, TABLE[1] - .72]]) { stem(x, z, .11, .22); cap(x, .25, z, .27, .15, '#d23b2b', 6); }
  { // teapot, two cups and a plate of blackberries
    const [x, z] = TABLE, y = .625; add(at(new THREE.SphereGeometry(.12, 18, 12).scale(1.08, .88, 1), x + .2, y + .1, z - .08), '#6fa3a8'); add(at(new THREE.SphereGeometry(.03, 8, 6), x + .2, y + .225, z - .08), '#f3e2ba'); tube([[x + .3, y + .08, z - .06], [x + .37, y + .12, z - .04], [x + .4, y + .2, z - .03]], .028, .016, '#6fa3a8', 7); add(at(new THREE.TorusGeometry(.06, .014, 6, 14), x + .08, y + .11, z - .1), '#6fa3a8');
    for (const [dx, dz] of [[-.3, .16], [.06, .34]]) { add(at(new THREE.CylinderGeometry(.055, .04, .08, 14, 1, true), x + dx, y + .04, z + dz), '#f8eed6'); add(at(new THREE.CircleGeometry(.05, 14).rotateX(-Math.PI / 2), x + dx, y + .068, z + dz), '#b5702f'); }
    add(at(new THREE.CylinderGeometry(.13, .09, .025, 20), x - .12, y + .015, z + .36), '#f8eed6'); for (let k = 0; k < 7; k++) add(at(new THREE.SphereGeometry(.028, 8, 6), x - .12 + Math.cos(k) * (k ? .06 : 0), y + .05 + (k > 4 ? .035 : 0), z + .36 + Math.sin(k) * (k ? .05 : 0)), k % 2 ? '#4a2f6d' : '#6b3f8c'); }

  /* the stove by the wall: a fat little pot with a fire behind its door, a kettle on top and a pipe into the cap */
  const STOVE = [1.12, -1.5];
  { const [x, z] = STOVE; add(at(new THREE.SphereGeometry(.36, 26, 16).scale(1, 1.05, .9), x, .5, z), '#59636b'); add(at(new THREE.CylinderGeometry(.29, .31, .06, 24), x, .86, z), '#717c84'); for (const a of [.7, 2.4, 4.4]) add(at(new THREE.CylinderGeometry(.03, .04, .18, 8), x + Math.cos(a) * .22, .12, z + Math.sin(a) * .2), '#3f464c');
    tube([[x + .1, .88, z - .12], [x + .1, 1.5, z - .13], [x + .16, 2.05, z - .1], [x + .2, 2.7, z + .12]], .06, .055, '#59636b', 10); add(at(new THREE.TorusGeometry(.125, .028, 8, 22), x - .02, .5, z + .325), '#8d989f');
    glow(at(new THREE.CircleGeometry(.12, 20), x - .02, .5, z + .33), [2.3, .95, .25]); for (const dx of [-.05, 0, .05]) glow(at(new THREE.BoxGeometry(.014, .22, .01), x - .02 + dx, .5, z + .345), [.18, .16, .15]);
    add(at(new THREE.SphereGeometry(.12, 16, 12).scale(1.1, .8, 1), x - .08, .97, z + .04), '#c98a4a'); tube([[x - .2, .96, z + .06], [x - .27, 1.02, z + .08], [x - .29, 1.08, z + .09]], .022, .013, '#c98a4a', 6); add(at(new THREE.TorusGeometry(.09, .011, 6, 16, Math.PI), x - .08, 1.04, z + .04), '#7d5334'); }

  /* bracket fungi as shelves, with a candle, two books and a jar of honey */
  const shelf = (a, y, q) => { const [x, , z] = on(a, y, .9), g = new THREE.SphereGeometry(q, 22, 10, 0, TAU, 0, Math.PI / 2).scale(1.25, .32, .8); g.rotateX(Math.PI); at(g, x, y, z); add(g, p => tmp.set(Math.floor(Math.hypot((p.x - x) / 1.25, (p.z - z) / .8) / q * 5) % 2 ? '#d9955a' : '#b8713d')); add(at(new THREE.CircleGeometry(q, 22).rotateX(-Math.PI / 2).scale(1.25, 1, .8), x, y, z), '#f1d6a6'); return [x, y, z]; };
  { const [x, y, z] = shelf(-1.98, 1.12, .27); for (const [dx, c, h, t] of [[-.12, '#a8433a', .22, 0], [-.05, '#4f7f79', .2, 0], [.04, '#d9a546', .19, -.25]]) add(at(new THREE.BoxGeometry(.055, h, .15).rotateZ(t), x + dx, y + h / 2, z + .02), c); }
  { const [x, y, z] = shelf(-1.62, 1.45, .2); add(at(new THREE.CylinderGeometry(.07, .065, .14, 14), x, y + .07, z), '#e3a02c'); add(at(new THREE.CylinderGeometry(.078, .078, .03, 14), x, y + .15, z), '#f0e2c2'); }
  { const [x, y, z] = shelf(-.22, 1.2, .24); add(at(new THREE.CylinderGeometry(.04, .045, .16, 12), x - .02, y + .08, z + .03), '#fbf2dc'); glow(at(new THREE.SphereGeometry(.026, 8, 8).scale(1, 1.8, 1), x - .02, y + .205, z + .03), [2.6, 1.9, .7]); add(at(new THREE.SphereGeometry(.05, 10, 8), x + .12, y + .045, z + .04), '#c8412c'); }

  /* mushrooms and herbs on a string to dry */
  { const a = on(-2.1, 1.98, .9), b = on(-1.42, 1.98, .86), pts = [0, .25, .5, .75, 1].map(u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * .2, lerp(a[2], b[2], u) + .04]); tube(pts, .009, .009, '#8d6b45', 5);
    for (let k = 0; k < 7; k++) { const u = (k + .5) / 7, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * .2, z = lerp(a[2], b[2], u) + .05; if (k % 3 === 1) for (let j = 0; j < 5; j++) tube([[x, y, z], [x + (j - 2) * .025, y - .12, z + .01], [x + (j - 2) * .045, y - .24, z + .015]], .012, .02, ['#7f9a52', '#93ab63', '#a58ac0'][j % 3], 5); else { add(at(new THREE.CylinderGeometry(.018, .024, .1, 8), x, y - .1, z), '#f6e7c8'); add(at(new THREE.SphereGeometry(.06, 12, 7, 0, TAU, 0, Math.PI / 2).scale(1, .8, 1), x, y - .07, z), k % 2 ? '#b8713d' : '#d99a4e'); } } }

  /* the lamp hangs from the middle of the cap */
  tube([[LAMP.x + .02, 2.95, -.95], [LAMP.x, 2.5, -.95], [LAMP.x, 2.1, LAMP.z]], .014, .014, '#8d6b45', 6); lantern();

  /* the walnut shell on two rockers: the shell and what lies in it rock together */
  const NUT = [1.8, -.3];

  const {mesh, flicker} = finish(), lay = (g, colour, k = 1) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const q = colour(p.getX(i), p.getY(i), p.getZ(i)), l = k * (.62 + .3 * n.getY(i) - .22 * n.getX(i)); c.set([q.r * l * 1.12, q.g * l * .95, q.b * l * .74], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return new THREE.Mesh(g, mesh.material); };
  const cradle = new THREE.Group(); cradle.name = 'cradle'; cradle.position.set(NUT[0], .06, NUT[1]); cradle.rotation.y = -.35; const rock = new THREE.Group(); cradle.add(rock); group.add(cradle);
  { const shell = new THREE.SphereGeometry(.5, 44, 22, 0, TAU, Math.PI / 2, Math.PI / 2), p = shell.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .035 * Math.sin(a * 9 + Math.sin(y * 14) * 1.4) + .02 * Math.sin(y * 26 + a * 5); p.setXYZ(i, x * 1.22 * k, y * .86 * k + .44, z * .86 * k); } shell.computeVertexNormals(); rock.add(lay(shell, (x, y, z) => tmp.set('#b07a45').lerp(C('#74492a'), clamp((fbm(Math.atan2(z, x) * 5, y * 9) - .35) * 1.7, 0, .8)), 1.15));
    rock.add(lay(at(new THREE.TorusGeometry(.5, .035, 8, 52).rotateX(Math.PI / 2).scale(1.22, 1, .86), 0, .44, 0), () => tmp.set('#dba868'), 1.1));
    const moss = new THREE.SphereGeometry(.46, 26, 10, 0, TAU, 0, Math.PI / 2).scale(1.2, .22, .84); rock.add(lay(at(moss, 0, .34, 0), (x, y, z) => tmp.set('#8fa65c').lerp(C('#c4cf8c'), fbm(x * 14, z * 14))));
    // a leaf for a blanket, with its veins
    const leaf = new THREE.SphereGeometry(1, 40, 14, 0, TAU, 0, Math.PI / 2), q = leaf.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); q.setXYZ(i, x * .4 * (1 + .05 * Math.sin(Math.atan2(z, x) * 9)), y * .15, z * .31 * (1 - .22 * x)); } leaf.computeVertexNormals(); at(leaf, .16, .44, .06); rock.add(lay(leaf, (x, y, z) => { const u = x - .16, v = (z - .06) / (1 - .5 * u), rib = Math.abs(v) < .014 || Math.abs((Math.abs(v) - u * .7 + 2) % .13 - .065) < .012; return tmp.set(rib ? '#e9c26a' : u > .1 ? '#cf6a2e' : '#d98a35'); }, 1.1)); rock.userData.leaf = rock.children[rock.children.length - 1]; }

  /* the round window; its light turns golden in the evening */
  const W = on(-.98, 1.28, .93), pane = new THREE.Group(); pane.position.set(W[0], W[1], W[2]); pane.rotation.y = -.62; pane.name = 'window'; group.add(pane);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.33, 40), new THREE.ShaderMaterial({uniforms: {uLight: {value: new THREE.Color(1, 1, 1)}, uTime: {value: 0}}, vertexShader: 'varying vec2 vP;void main(){vP=position.xy/.33;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // the wood outside, out of focus: sky between the leaves, a slope, two trunks
    fragmentShader: `uniform vec3 uLight;uniform float uTime;varying vec2 vP;float blob(vec2 p,vec2 c,float r){return smoothstep(r,r*.35,length(p-c));}void main(){vec2 p=vP;p.x+=sin(uTime*.6+p.y*2.)*.02;vec3 c=mix(vec3(.62,.82,.45),vec3(.95,1.,.86),smoothstep(-.35,.7,p.y));
      c=mix(c,vec3(.42,.3,.2),smoothstep(.13,.07,abs(p.x+.42+p.y*.05))*.75);c=mix(c,vec3(.46,.33,.22),smoothstep(.09,.04,abs(p.x-.5))*.65);c=mix(c,vec3(.36,.6,.24),max(max(blob(p,vec2(-.7,.75),.6),blob(p,vec2(.75,.8),.62)),blob(p,vec2(.05,1.),.42))*.85);c=mix(c,vec3(.5,.72,.3),smoothstep(-.3,-.52,p.y+.06*sin(p.x*5.)));gl_FragColor=vec4(c*uLight,1.);\n#include <colorspace_fragment>\n}`}));
  glass.position.z = .02; pane.add(glass);
  { const wood = () => tmp.set('#a8693c'); pane.add(lay(at(new THREE.TorusGeometry(.35, .05, 10, 44), 0, 0, .04), wood, 1.25), lay(at(new THREE.BoxGeometry(.66, .035, .035), 0, 0, .05), wood, 1.25), lay(at(new THREE.BoxGeometry(.035, .66, .035), 0, 0, .05), wood, 1.25), lay(at(new THREE.BoxGeometry(.8, .045, .2), 0, -.4, .12), () => tmp.set('#c4935f'), 1.15));
    pane.add(lay(at(new THREE.CylinderGeometry(.065, .05, .11, 14), .2, -.32, .14), () => tmp.set('#c4623a'), 1.2)); for (let k = 0; k < 6; k++) { const a = k * 1.05, s = k % 2 ? .5 : .8; pane.add(lay(at(new THREE.SphereGeometry(.035, 9, 7).scale(1, .7, 1), .2 + Math.cos(a) * .055, -.2 + s * .06, .14 + Math.sin(a) * .04), () => tmp.set(k % 2 ? '#f2c84b' : '#8fb35c'), 1.35)); } }

  /* the toads: brown relatives of Frosch */
  const toad = (h, x, y, z, yaw, into = group) => { const rig = characters.frog(h); rig.group.position.set(x, y, z); rig.group.rotation.y = yaw; rig.ready.then(() => { const seen = new Set(); let skin = null; rig.group.traverse(o => { if (o.isMesh && !seen.has(o.material)) { seen.add(o.material); if (!skin || o.geometry.attributes.position.count > skin.n) skin = {m: o.material, n: o.geometry.attributes.position.count}; } }); skin?.m.color.setRGB(2.1, .72, 1.25); }); into.add(rig.group); return rig; };
  const granny = toad(.9, TABLE[0] - .06, .28, TABLE[1] - .66, .1), baby = toad(.46, -.2, .36, 0, .8, rock); baby.group.rotation.x = -.3;
  let met = false, hello = 0, stir = 0; const hall = {x: cx + .75, z: cz + .85};
  const solids = [[TABLE[0], TABLE[1], .46], [TABLE[0], TABLE[1] - .7, .4], [.84, -.72, .22], [STOVE[0], STOVE[1], .45], [NUT[0], NUT[1], .62]];
  return {
    group, y: ROOM_Y, mouth, hall, inside: floorPlan(solids), solids, toads: [granny, baby], doorAt, gazeAt: new THREE.Vector3(cx + TABLE[0], ROOM_Y + .6, cz + TABLE[1] - .4),
    update(dt, time, fox, reduced, dusk = 0) {
      flicker(time, reduced); glass.material.uniforms.uLight.value.copy(DAY).lerp(DUSK, dusk); glass.material.uniforms.uTime.value = reduced ? 0 : time;
      const near = Math.hypot(fox.x - cx - NUT[0], fox.z - cz - NUT[1]) < 1.5; stir += ((near ? 1 : 0) - stir) * Math.min(1, dt * 1.5); rock.rotation.x = reduced ? 0 : Math.sin(time * 1.5) * (.035 + .05 * stir); rock.userData.leaf.scale.y = reduced ? 1 : 1 + .03 * Math.sin(time * 1.6);
      const p = granny.group.position, dx = fox.x - cx - p.x, dz = fox.z - cz - p.z, d = Math.hypot(dx, dz); if (d < 2.6 && !met) { met = true; hello = 4.4; } if (d > 3.2) met = false; hello = Math.max(0, hello - dt);
      const look = {yaw: clamp(Math.atan2(dx, dz) - granny.group.rotation.y, -1.1, 1.1), pitch: -.1}, sips = time % 9 < 3.2;
      granny.update(dt, hello > 0 ? {action: hello > 3.9 ? 'look' : 'hello', lookAt: look, reduced} : sips ? {action: 'eat', lookAt: {yaw: 0, pitch: .2}, reduced} : {action: 'look', lookAt: look, reduced}); baby.update(dt, {action: 'sleep', reduced});
    },
  };
}
