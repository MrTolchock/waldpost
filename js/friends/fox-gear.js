/* What Fuchs carries through the forest: a small leather backpack, a knitted hat with a bobble and mittens for the
   snow, and whatever he is just holding (a mushroom, a berry). Built once from a few rounded shapes and hung on the
   joints of the plush fox, so all of it moves with him. Also the poses that go with it (FOX_TRICKS, played by
   characters3d.js over u = 0…1). Sizes are in the fox's own units (he is about one unit tall). */
import {THREE} from '../scene/materials.js';

const C = h => new THREE.Color(h), ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), bell = (u, a = .15, b = .85) => ease(u / a) * (1 - ease((u - b) / (1 - b)));
const pop = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;   // grows a little too far and settles
const span = (u, a, b) => ease((u - a) / (b - a));

/** Bend forward from the hips: the legs stay upright and the feet where they are. */
export function bend(p, a) { if (!p.body) return; p.body.rotation.x += a; p.body.position.y += .2 * (1 - Math.cos(a)); p.body.position.z -= .2 * Math.sin(a); p.legs.forEach(l => { l.rotation.x -= a; }); }
const sit = (p, k) => { if (p.body) p.body.position.y -= .11 * k; p.legs.forEach((l, i) => { l.rotation.x += (-1.4 - l.rotation.x) * k; l.rotation.z += (i ? 1 : -1) * .16 * k; }); };
const arm = (p, i, x, z, k) => { const a = p.arms[i]; if (!a) return; a.rotation.x += (x - a.rotation.x) * k; a.rotation.z += ((i ? 1 : -1) * z - a.rotation.z) * k; };

export const FOX_TRICKS = {
  // out of the backpack: the hat goes on with both paws, then the mittens, then a little hop because it is warm
  dress(p, u) { const back = bell(u / .3, .5, .7), up = bell((u - .2) / .4, .3, .75), rub = bell((u - .62) / .34, .2, .8);
    if (p.body) { p.body.rotation.y -= .42 * back; p.body.scale.y *= 1 - .07 * bell((u - .5) / .12); } arm(p, 1, 1.25, .35, back); for (const i of [0, 1]) { arm(p, i, -.35, 2.45, up); arm(p, i, -1.35 + Math.sin(u * 62 + i * Math.PI) * .22, -.3, rub); }
    if (p.head) { p.head.rotation.x += .16 * up - .1 * rub; p.head.rotation.z += Math.sin(u * 40) * .05 * rub; } p.root.position.y += Math.sin(Math.max(0, Math.min(1, (u - .88) / .12)) * Math.PI) * .1; },
  undress(p, u) { const up = bell(u / .55, .35, .65), back = bell((u - .5) / .45, .35, .7); for (const i of [0, 1]) arm(p, i, -.35, 2.45, up); arm(p, 1, 1.25, .35, back); if (p.body) p.body.rotation.y -= .4 * back; if (p.head) { p.head.rotation.x += .14 * up; p.head.rotation.z += Math.sin(u * 60) * .12 * bell((u - .3) / .3); } },
  // down to the mushroom, up to have a good look at it, and over the shoulder into the backpack
  pick(p, u, t) { const down = bell(u / .42, .5, .62), show = bell((u - .4) / .32, .25, .75), back = bell((u - .7) / .26, .35, .7); bend(p, .95 * down); arm(p, 1, -.75, .1, down); arm(p, 0, .5, .5, down); arm(p, 1, -1.75, .25, show); arm(p, 1, 1.35, .3, back);
    if (p.head) { p.head.rotation.x += -.35 * down - .1 * show; p.head.rotation.z += .2 * show; } if (p.body) p.body.rotation.y -= .4 * back; if (p.tail) p.tail.rotation.y += Math.sin(t * 15) * .4 * Math.max(show, back); },
  // berries: reach into the bush, one into the mouth, chew, and another one
  munch(p, u, t) { const n = 3, q = (u * n) % 1, all = bell(u, .06, .95), reach = bell(q / .42, .4, .7) * all, eat = bell((q - .36) / .3, .3, .75) * all, chew = ease((q - .6) / .06) * all * (1 - ease((q - .94) / .06)), i = Math.floor(u * n) % 2;
    bend(p, .34 * reach); arm(p, i, -1.15, .3, reach); arm(p, i, -2.15, -.28, eat); if (p.head) { p.head.rotation.x += .12 * reach + Math.sin(t * 17) * .075 * chew; p.head.rotation.z += Math.sin(t * 5) * .1 * chew; }
    p.eyes.forEach(e => { e.scale.y *= 1 - .6 * chew; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 13) * .42 * chew; },
  // at the fire he sits down, holds out his paws, turns them and rubs them, as long as he likes
  warm(p, u, t) { const k = ease(u * 5), rub = Math.max(0, Math.sin(t * .9)) ** 3; sit(p, k); for (const i of [0, 1]) arm(p, i, -1.45 + Math.sin(t * 3 + i * 2) * .1 * (1 - rub) + Math.sin(t * 22 + i * Math.PI) * .2 * rub, .1 - .42 * rub, k);
    if (p.body) p.body.rotation.z += Math.sin(t * 1.3) * .05 * k; if (p.head) { p.head.rotation.z += Math.sin(t * 1.3 - .5) * .09 * k; p.head.rotation.x += .06 * k; } p.eyes.forEach(e => { e.scale.y *= 1 - (.3 + .35 * rub) * k; }); if (p.tail) p.tail.rotation.y += Math.sin(t * 2.2) * .22 * k; },
  // a red toadstool: he leans in, straightens up and shakes his head: not that one
  no(p, u, t) { const look = bell(u / .4, .4, .7), no = bell((u - .36) / .6, .15, .82); bend(p, .5 * look); if (p.head) { p.head.rotation.x += .1 * look; p.head.rotation.y += Math.sin(t * 11) * .48 * no; } arm(p, 1, -1.5, .5 + Math.sin(t * 11) * .3, no); p.ears.forEach((e, i) => { e.rotation.z += (i ? -.35 : .35) * no; }); },
  // into the badger's hole on all fours
  crawl(p, u, t) { const k = ease(u * 4); bend(p, .95 * k); for (const i of [0, 1]) arm(p, i, -1.0 + Math.sin(t * 12 + i * Math.PI) * .5, .1, k); p.legs.forEach((l, i) => { l.rotation.x += Math.sin(t * 12 + i * Math.PI) * .4 * k; }); if (p.head) p.head.rotation.x -= .55 * k; },
  // up the rope ladder, paw over paw
  climb(p, u, t) { const k = ease(u * 6); for (const i of [0, 1]) { const s = Math.sin(t * 9 + i * Math.PI); arm(p, i, -2.5 + s * .5, .12, k); p.legs[i] && (p.legs[i].rotation.x += (-.5 - s * .55) * k); } if (p.head) p.head.rotation.x -= .4 * k; if (p.body) p.body.rotation.z += Math.sin(t * 9) * .07 * k; if (p.tail) p.tail.rotation.y += Math.sin(t * 9) * .3 * k; },
  // a present for a friend: over the shoulder into the backpack, hold it out, and let it fly the last bit
  give(p, u, t) { const back = bell(u / .34, .4, .7), out = bell((u - .28) / .34, .3, .72), joy = bell((u - .62) / .36, .3, .75); arm(p, 1, 1.35, .3, back); if (p.body) p.body.rotation.y -= .4 * back; bend(p, .18 * out); arm(p, 1, -1.65, .1, out);
    if (p.head) { p.head.rotation.x += .1 * out; p.head.rotation.z += Math.sin(t * 7) * .1 * joy; } if (p.tail) p.tail.rotation.y += Math.sin(t * 14) * .42 * Math.max(out, joy); p.eyes.forEach(e => { e.scale.y *= 1 - .5 * joy; }); },
  // down the snow on his seat, paws thrown up
  slide(p, u, t) { sit(p, 1); if (p.body) { p.body.rotation.x -= .2; p.body.rotation.z += Math.sin(t * 5) * .1; } for (const i of [0, 1]) arm(p, i, -.3 + Math.sin(t * 11 + i) * .15, 2.35 + Math.sin(t * 9 + i * 2) * .25, 1); if (p.head) { p.head.rotation.x -= .14; p.head.rotation.z += Math.sin(t * 5 + 1) * .12; } if (p.tail) p.tail.rotation.x += .25; p.eyes.forEach(e => { e.scale.y *= .72; }); },
};

/* ---------- the things themselves ---------- */
let cloth = null;
function material() {   // one soft material for all of it, coloured per vertex, with the same warm rim as the fur
  if (cloth) return cloth; cloth = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .9, metalness: 0});
  cloth.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float gRim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);outgoingLight+=diffuseColor.rgb*(vec3(1.,.9,.75)*gRim*.6+.08);\n#include <opaque_fragment>'); };
  cloth.customProgramCacheKey = () => 'fox-gear'; return cloth;
}
/** One mesh from [geometry, colour] pieces. */
function build(pieces, name) {
  const pos = [], nor = [], col = []; for (const [g0, colour] of pieces) { const g = g0.index ? g0.toNonIndexed() : g0, c = C('#fff'), p = g.attributes.position; if (typeof colour === 'string') c.set(colour); pos.push(...p.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < p.count; i++) { if (typeof colour === 'function') c.set(colour(p.getX(i), p.getY(i), p.getZ(i))); col.push(c.r, c.g, c.b); } g.dispose(); g0.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, material()); m.name = name; m.frustumCulled = false; return m;
}
const ball = (r, sx, sy, sz, x = 0, y = 0, z = 0) => new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, sz).translate(x, y, z), rounded = (w, h, d, x = 0, y = 0, z = 0, r = .3) => {   // a cushion: a box whose corners are drawn in
  const g = new THREE.SphereGeometry(1, 20, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * Math.abs(v) ** r; p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2); } g.computeVertexNormals(); return g.translate(x, y, z); };
const RED = '#c4452f', CREAM = '#f4e6cb', LEATHER = '#a56a3a', DARK = '#7a4a28', STRAP = '#6b4226', BRASS = '#d8ad55';

/** A small edible mushroom (brown cep or yellow chanterelle), base at the origin, `h` tall. */
export function mushroomPieces(kind, h = .2) {
  return kind === 'yellow'
    ? [[new THREE.LatheGeometry([[0, 0], [.13, .02], [.12, .3], [.2, .6], [.42, .86], [.5, .95], [.44, 1], [.2, .84], [0, .78]].map(([r, y]) => new THREE.Vector2(r * h, y * h)), 14), (x, y) => y > h * .55 ? '#f2b02c' : '#f7cf72']]
    : [[new THREE.LatheGeometry([[0, 0], [.21, .02], [.25, .2], [.19, .45], [.15, .62], [0, .64]].map(([r, y]) => new THREE.Vector2(r * h, y * h)), 14), '#f1e2c4'], [new THREE.SphereGeometry(.44 * h, 18, 9, 0, Math.PI * 2, 0, Math.PI * .56).scale(1, .82, 1).translate(0, .6 * h, 0), (x, y) => y > h * .86 ? '#9a5c2c' : '#84491f'], [new THREE.CircleGeometry(.43 * h, 18).rotateX(Math.PI / 2).translate(0, .55 * h, 0), '#ecd9ac']];
}

export function createFoxGear(rig) {
  let on = false, hat, mitts, pack, flap, held, contents, store = [], shown = [], wear = 0, wearing = false, bounce = 1, hatOn = 0, held2 = null;
  function attach() {
    const p = rig.parts; if (on || !rig.plush || !p.body?.isBone) return; on = true;
    pack = new THREE.Group(); pack.name = 'backpack'; pack.position.set(-.015, .335, -.165); p.body.add(pack);
    pack.add(build([[rounded(.25, .245, .14), LEATHER], [rounded(.17, .11, .06, 0, -.045, -.075), DARK], [rounded(.05, .035, .02, 0, -.02, -.108), BRASS], [rounded(.05, .1, .07, -.13, -.05, -.005), DARK], [rounded(.05, .1, .07, .13, -.05, -.005), DARK],
      ...[-1, 1].flatMap(s => [[new THREE.TorusGeometry(.105, .0135, 6, 18, Math.PI * 1.1).scale(1, 1.05, 1).rotateY(-Math.PI / 2).rotateZ(s * .1).translate(s * .1, .055, .13), STRAP]]), [new THREE.CylinderGeometry(.042, .042, .25, 12).rotateZ(Math.PI / 2).translate(0, .152, -.012), '#7f9a4c'], ...[-.07, .07].map(x => [new THREE.TorusGeometry(.044, .008, 5, 12).rotateY(Math.PI / 2).translate(x, .152, -.012), STRAP])], 'backpack body'));
    flap = new THREE.Group(); flap.position.set(0, .1, .03); flap.add(build([[rounded(.245, .05, .155, 0, .012, -.072, .5), '#b9794a'], [rounded(.22, .1, .022, 0, -.03, -.148, .5), '#b9794a'], [rounded(.03, .06, .012, 0, -.07, -.162, .5), STRAP]], 'backpack flap')); pack.add(flap);
    contents = new THREE.Group(); contents.position.set(0, .05, -.02); pack.add(contents);
    hat = new THREE.Group(); hat.name = 'hat'; const R = .205;
    hat.add(build([[new THREE.SphereGeometry(R, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .92, .98), (x, y, z) => { const band = Math.floor(y / R * 6.2); return band === 2 || band === 4 ? CREAM : RED; }], [new THREE.TorusGeometry(R * .985, .031, 10, 40).rotateX(Math.PI / 2).scale(1, 1.25, .98), (x, y, z) => Math.sin(Math.atan2(z, x) * 26) > 0 ? '#d9583c' : '#b03a27'], [new THREE.IcosahedronGeometry(.062, 3).translate(0, R * .92 + .04, 0), CREAM]], 'hat'));
    { const pp = hat.children[0].geometry.attributes.position, c = R * .92 + .04; for (let i = 0; i < pp.count; i++) { const y = pp.getY(i), d = Math.hypot(pp.getX(i), y - c, pp.getZ(i)); if (Math.abs(d - .062) < .004) { const k = 1 + .2 * Math.sin(pp.getX(i) * 190) * Math.sin(y * 170) * Math.cos(pp.getZ(i) * 180); pp.setXYZ(i, pp.getX(i) * k, c + (y - c) * k, pp.getZ(i) * k); } } }
    hat.visible = false; p.head.add(hat);
    mitts = p.arms.map((a, i) => { const s = i ? 1 : -1, g = new THREE.Group(); g.position.set(s * .032, -.192, .05); g.add(build([[ball(.057, 1, 1.12, 1.05), RED], [ball(.024, 1, 1.5, 1, s * -.05, .014, .02), RED], [new THREE.TorusGeometry(.046, .018, 8, 18).rotateX(Math.PI / 2 - .25).translate(0, .055, -.012), CREAM]], 'mitten')); g.visible = false; a.add(g); return g; });
    held = new THREE.Group(); held.position.set(.034, -.235, .075); p.arms[1].add(held);
    held2 = new THREE.Group(); held2.position.set(-.034, -.235, .075); p.arms[0].add(held2);
  }
  const things = {}, thing = kind => things[kind] || (things[kind] = kind === 'red' || kind === 'blue' ? build([0, 1, 2].map(k => [new THREE.SphereGeometry(.021, 10, 8).translate(Math.cos(k * 2.1) * .019, Math.sin(k * 2.1) * .019, 0), kind === 'red' ? '#d32a2a' : '#4653b8']), 'berry') : build(mushroomPieces(kind, .15).map(([g, c]) => [g.rotateX(1.6), c]), 'mushroom'));
  rig.ready.then(attach);
  return {
    /** Hold something in the right paw (`left`: the other one); null lets go. */
    hold(kind, left = false) { attach(); if (!on) return; held.clear(); held2.clear(); if (kind) (left ? held2 : held).add(thing(kind)); },
    /** Put a mushroom into the backpack: it looks out from under the flap. */
    store(kind) { attach(); store.push(kind); bounce = 0; if (!on || shown.length > 2) return; const n = shown.length, m = build(mushroomPieces(kind, .165), 'packed mushroom'); m.position.set([-.055, .058, .002][n], [.02, .015, .04][n], [-.012, -.02, .012][n]); m.rotation.set(-.3, n, [.32, -.34, .02][n]); contents.add(m); shown.push(m); },
    /** The mushroom he put in last comes out again (its kind), or null. */
    take() { const kind = store.pop() || null; if (kind) { bounce = 0; if (shown.length > store.length) { const m = shown.pop(); m.removeFromParent(); m.geometry.dispose(); } } return kind; },
    /** One mushroom by itself, the size of the one in his paw (the caller scales it like him and lets go of it). */
    piece(kind) { return build(mushroomPieces(kind, .15), 'present'); },
    /** Where the thing in his right paw is, in the world. */
    paw(out) { return on ? held.getWorldPosition(out) : null; },
    empty() { store = []; for (const m of shown) { m.removeFromParent(); m.geometry.dispose(); } shown = []; },
    get count() { return store.length; }, get wearing() { return wearing; },
    /** Hat and mittens as far as the pose has come: `dir` +1 putting on, -1 taking off, u = 0…1. */
    dress(dir, u) { wearing = dir > 0; wear = u; pose(dir); },
    /** At once (a teleport, or reduced motion). */
    wear(v) { wearing = v; wear = 1; pose(v ? 1 : -1); },
    update(dt) { if (!on) return; bounce = Math.min(1, bounce + dt / .7); const b = Math.sin(bounce * Math.PI * 3) * (1 - bounce); flap.rotation.x = -(shown.length ? .34 : 0) - .75 * Math.max(0, Math.sin(Math.min(1, bounce * 1.6) * Math.PI)) - .1 * b; pack.scale.set(1 + .06 * b, 1 - .08 * b, 1 + .06 * b); contents.children.forEach((m, i) => { m.scale.setScalar(i === shown.length - 1 ? pop(Math.min(1, bounce * 1.8)) : 1); });
      const t = rig.parts.tail; if (t) { t.rotation.y -= .28; t.rotation.x -= .12; }   // the brush swings aside for the backpack
      if (hat.visible && wearing) rig.parts.ears.forEach((e, i) => { e.rotation.z += (i ? -.16 : .16) * hatOn; }); },
  };
  function pose(dir) {
    attach(); if (!on) return; const u = wear, h = dir > 0 ? span(u, .2, .52) : 1 - span(u, .25, .7), land = dir > 0 ? pop((u - .5) / .16) : 1; hatOn = h; hat.visible = h > .02; rig.hat?.(h > .5 ? .24 : null);
    const arc = Math.sin(h * Math.PI); hat.position.set(.0, -.02 + .262 * h + arc * .36, -.2 * (1 - h) + .004); hat.rotation.x = -.05 - 1.6 * (1 - h); hat.scale.set(1, h >= 1 ? .8 + .2 * land : 1, 1).multiplyScalar(.45 + .55 * Math.min(1, h * 1.6));
    mitts.forEach((m, i) => { const k = dir > 0 ? pop((u - .62 - i * .12) / .14) : 1 - span(u, .1 + i * .1, .3 + i * .1); m.visible = k > .02; m.scale.setScalar(Math.max(.01, k)); });
  }
}
