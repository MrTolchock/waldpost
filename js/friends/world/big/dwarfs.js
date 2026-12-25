/* The dwarfs who live in the toadstool house before the lantern works (dwarf-factory.js); the cave behind the waterfall still shapes with `clay`: round tunics, pointed felt hats, big noses, beards or
   plaits. Each is put together from a few smooth shapes with painted colours; body, head, arms and legs move on their
   own. Their light is that of the room's lamps, worked out in the shader, so that they grow warm when they pass one. */
import {THREE} from '../../../scene/materials.js';
import {TAU, fbm, clamp, lerp, sstep} from '../noise.js';

/** The lamps shine on everything that moves in the room. `lamps`: [{at: Vector3, colour: [r, g, b], reach}] */
export function lampMaterial(lamps, low = [.34, .27, .27]) {
  const n = lamps.length;
  return new THREE.ShaderMaterial({vertexColors: true, uniforms: {uAt: {value: lamps.map(l => l.at)}, uLamp: {value: lamps.map(l => new THREE.Vector4(...l.colour, 1 / l.reach ** 2))}, uLow: {value: new THREE.Vector3(...low)}},
    vertexShader: 'varying vec3 vC,vN,vP;void main(){vC=color;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec3 uAt[${n}];uniform vec4 uLamp[${n}];uniform vec3 uLow;varying vec3 vC,vN,vP;
      void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP),l=uLow*(1.+.45*n.y);
        for(int i=0;i<${n};i++){vec3 d=uAt[i]-vP;float q=dot(d,d);l+=uLamp[i].rgb*max(0.,dot(d,n)/sqrt(q)*.72+.28)/(1.+q*uLamp[i].w);}
        float rim=pow(1.-max(0.,dot(n,v)),3.);gl_FragColor=vec4(vC*l+vC*rim*l*.55,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
}

/** Collects shapes with colours into one geometry. */
export function clay() {
  const pos = [], nor = [], col = [], idx = [], c = new THREE.Color(), P = new THREE.Vector3(), N = new THREE.Vector3();
  const api = {
    add(g, colour, shade = null) { const p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3; for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); N.fromBufferAttribute(n, i); const q = typeof colour === 'function' ? colour(P, N) : c.set(colour), k = shade ? shade(P, N) : 1; pos.push(P.x, P.y, P.z); nor.push(N.x, N.y, N.z); col.push(q.r * k, q.g * k, q.b * k); } if (g.index) for (const k of g.index.array) idx.push(base + k); else for (let i = 0; i < p.count; i++) idx.push(base + i); g.dispose(); return api; },
    ball(r, colour, x, y, z, sx = 1, sy = 1, sz = 1, shade = null, seg = 16) { return api.add(new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)).scale(sx, sy, sz).translate(x, y, z), colour, shade); },
    geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g; },
  };
  return api;
}

const SKIN = '#f0b48e', BOOT = '#5a3a28', C = h => new THREE.Color(h), t1 = new THREE.Color();

/** `h`: height with the hat. `hair`: colour; `beard`: how long (0: none, then `plaits`). Faces +z; `hold(i, geometry)` puts something into paw i. */
export function createDwarf({material, h = .6, coat = '#3f6f8c', hat = '#c8402f', hair = '#e9e3d6', beard = 1, plaits = false, trousers = '#6b5138', bend = .5, apron = null}) {
  const group = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), arms = [], legs = []; group.scale.setScalar(h); group.add(body); body.add(head);
  const part = (c, into) => { const m = new THREE.Mesh(c.geometry(), material); into.add(m); return m; };
  /* the tunic, gathered by a belt, a little darker below the beard and at the hem */
  { const c = clay(), pts = [[.0, .125], [.165, .125], [.198, .15], [.203, .19], [.186, .25], [.192, .3], [.178, .37], [.135, .44], [.075, .49], [0, .5]].map(p => new THREE.Vector2(...p)), g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(34).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 30), wool = C(coat), front = apron && C(apron); g.scale(1, 1, .92);
    c.add(g, p => { const fold = 1 - .13 * Math.max(0, Math.sin(Math.atan2(p.z, p.x) * 9)) * sstep(.26, .15, p.y); t1.copy(front && p.z > .04 && Math.abs(p.x) < .12 && p.y < .4 ? front : wool).multiplyScalar(fold * (.72 + .28 * sstep(.13, .2, p.y)) * (1 - .3 * sstep(.4, .48, p.y))); return t1; });
    c.add(new THREE.TorusGeometry(.187, .021, 8, 34).rotateX(Math.PI / 2).scale(1, 1.15, .93).translate(0, .255, 0), '#4b2f1e'); c.add(new THREE.TorusGeometry(.03, .009, 6, 4).rotateZ(Math.PI / 4).translate(0, .255, .196), '#f0c04a');
    if (!beard) c.add(new THREE.TorusGeometry(.1, .032, 8, 26).rotateX(Math.PI / 2).translate(0, .46, 0), t => t1.set(hat).multiplyScalar(.9));
    part(c, body); }
  /* legs in soft boots with a turned-up toe */
  for (const s of [-1, 1]) { const g = new THREE.Group(), c = clay(); g.position.set(s * .085, .17, 0); c.add(new THREE.CylinderGeometry(.062, .055, .13, 14).translate(0, -.05, 0), trousers); c.ball(.062, BOOT, 0, -.13, .03, 1, .72, 1.45).ball(.028, BOOT, 0, -.112, .118, 1, 1, 1).add(new THREE.TorusGeometry(.056, .015, 6, 16).rotateX(Math.PI / 2).translate(0, -.088, 0), '#8a5f40'); part(c, g); body.add(g); legs.push(g); }
  /* the head: cheeks, a big nose, small bright eyes under bushy brows, and the hat with its bent tip */
  { head.position.y = .475; const c = clay(), hairC = C(hair), strand = p => t1.copy(hairC).multiplyScalar(.8 + .3 * fbm(p.x * 40 + 5, p.y * 7 + p.z * 5)), skin = p => t1.set(SKIN).lerp(C('#e2775f'), .75 * Math.exp(-(((Math.abs(p.x) - .074) / .036) ** 2 + ((p.y - .085) / .034) ** 2)) * (p.z > .05 ? 1 : 0));
    c.ball(.125, skin, 0, .11, 0, 1, .96, .96, p => 1 - .3 * sstep(.05, -.02, p.y), 26).ball(.043, p => t1.set('#ec9478'), 0, .1, .135, 1.05, .95, 1).ball(.034, SKIN, -.122, .105, 0, .6, 1, .9).ball(.034, SKIN, .122, .105, 0, .6, 1, .9);
    for (const s of [-1, 1]) { c.ball(.0185, '#1d1512', s * .048, .137, .109, 1, 1.2, .7).ball(.0062, '#ffffff', s * .048 + .006, .146, .122); c.ball(.03, strand, s * .05, .168, .104, 1.05, .38, .55); }
    if (beard) { const g = new THREE.SphereGeometry(.13, 28, 22), p = g.attributes.position, L = .14 + .11 * beard; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.max(0, -y / .13), w = 1.04 - .72 * d ** 2.2, a = Math.sin(x * 95 + y * 14) * .006; p.setXYZ(i, x * w, y < 0 ? y * (L / .13) : y * .42, z * (.62 - .2 * d) + .052 + a + .03 * d); } g.computeVertexNormals(); g.translate(0, .062, .012); c.add(g, strand);
      for (const s of [-1, 1]) c.ball(.046, strand, s * .04, .07, .128, 1.25, .5, .62); c.ball(.022, '#9c4137', 0, .05, .122, 1.1, .55, .7); }
    else { for (const s of [-1, 0, 1]) c.ball(.011, '#a8423a', s * .02, .058 + Math.abs(s) * .006, .112, 1.2, .55, .6); c.ball(.128, strand, 0, .13, -.02, 1.04, .95, 1.02, null, 20); c.ball(.1, skin, 0, .1, .034, 1.08, .92, .92, null, 20); }
    if (plaits) for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) c.ball(.036 - k * .002, strand, s * (.122 + k * .009), .055 - k * .043, .035 + k * .006, 1, .85, 1, null, 10); c.ball(.024, hat, s * .165, -.15, .06, 1, .7, 1, null, 10); }
    if (beard) c.ball(.125, strand, 0, .1, -.03, 1.03, 1, .95, null, 18);
    const cone = new THREE.CylinderGeometry(.004, .152, .43, 30, 18, true), q = cone.attributes.position, felt = C(hat); for (let i = 0; i < q.count; i++) { const u = clamp(q.getY(i) / .43 + .5, 0, 1), k = 1 + .16 * Math.sin(u * Math.PI), wr = 1 + .045 * Math.sin(u * 21) * (1 - u); q.setXYZ(i, q.getX(i) * k * wr + bend * .17 * u ** 2.6, .165 + u * .43 - Math.abs(bend) * .1 * u ** 3, q.getZ(i) * k * wr - .05 * u - .05 * u ** 2); } cone.computeVertexNormals();
    c.add(cone, p => t1.copy(felt).multiplyScalar(.84 + .3 * fbm(p.x * 30 + 9, p.y * 30 + p.z * 24))); c.add(new THREE.TorusGeometry(.143, .03, 10, 34).rotateX(Math.PI / 2 - .1).scale(1, .85, 1).translate(0, .172, -.004), p => t1.copy(felt).multiplyScalar(1.12)); c.ball(.03, hair === '#e9e3d6' ? '#fff4dd' : '#f3d38a', bend * .17, .165 + .43 - Math.abs(bend) * .1, -.1);
    part(c, head); }
  for (const s of [-1, 1]) { const g = new THREE.Group(), c = clay(); g.position.set(s * .15, .425, 0); const sleeve = new THREE.CylinderGeometry(.045, .06, .17, 14, 4).translate(0, -.085, 0); c.add(sleeve, p => t1.set(coat).multiplyScalar(.92)).ball(.048, coat, 0, 0, 0).add(new THREE.TorusGeometry(.052, .016, 7, 16).rotateX(Math.PI / 2).translate(0, -.168, 0), '#f2e3c6').ball(.05, SKIN, 0, -.212, .004, 1, 1.05, .95).ball(.02, SKIN, -s * .03, -.196, .034); part(c, g); body.add(g); arms.push(g); }
  const base = {body: body.position.clone()};
  return {group, body, head, arms, legs,
    hold(i, make) { const c = clay(); make(c); const m = part(c, arms[i]); m.position.y = -.215; return m; },
    /** Back to standing; every pose starts from here. */
    rest() { body.position.copy(base.body); body.rotation.set(0, 0, 0); body.scale.set(1, 1, 1); head.rotation.set(0, 0, 0); arms.forEach((a, i) => a.rotation.set(0, 0, i ? .28 : -.28)); legs.forEach(l => l.rotation.set(0, 0, 0)); },
    walk(t, k = 1) { legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 9 + i * Math.PI) * .65 * k; }); body.position.y = Math.abs(Math.sin(t * 9)) * .025 * k; body.rotation.z = Math.sin(t * 9) * .05 * k; },
    sit() { legs.forEach((l, i) => { l.rotation.x = -1.45; l.rotation.y = i ? .18 : -.18; }); },
    /** Looks at Fuchs in the window and waves; k: 0…1 how much. */
    greet(t, k, yaw) { const a = arms[1]; head.rotation.y = lerp(head.rotation.y, clamp(yaw, -1.1, 1.1), k); head.rotation.x = lerp(head.rotation.x, -.38, k); a.rotation.x = lerp(a.rotation.x, 0, k); a.rotation.z = lerp(a.rotation.z, 2.55 + Math.sin(t * 13) * .35, k); body.position.y += Math.max(0, Math.sin(t * 6.5)) * .06 * k; },
  };
}
