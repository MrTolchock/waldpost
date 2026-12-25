/* The secret places Fuchs can visit: Dachs' sett (big/sett-room.js), Biber's lodge (big/lodge-room.js) by a dive into
   the pond, the hollow of the Eule's tree (big/lookout.js), from which he looks out over the wood, and the Hochsitz at
   the edge of the meadow (big/high-seat.js), from which he watches the Reh, also through field glasses, the lookout
   tower (big/tower.js), up whose stairs he runs and whose telescope reaches his friends all over the forest, and
   the cave behind the waterfall (big/fall-cave.js), into which he jumps from the pool, and the crystal chamber behind
   the door in the cave's hall (big/geode.js). Into the toadstool house he only
   looks, through its window (big/dwarf-factory.js). He goes in, the picture goes dark for a moment, and he comes out in the room, where he walks about on its own small floor;
   a tap on the way out (or walking into it) brings him back. For the rest of the forest he stands in front of the
   place all the while, so friends, tiles, letters and the saved place need to know nothing of it. */
import {THREE} from '../../scene/materials.js';
import {CAVE, SETT, TREES, WONDERS} from './big/layout.js';
import {createSettRoom} from './big/sett-room.js';
import {createLodgeRoom} from './big/lodge-room.js';
import {createLookout} from './big/lookout.js';
import {createHighSeat} from './big/high-seat.js';
import {TOWER, climbing, createTower} from './big/tower.js';
import {createDwarfFactory} from './big/dwarf-factory.js';
import {createFallCave} from './big/fall-cave.js';
import {createGeode} from './big/geode.js';
import {craftPictures} from './big/craft.js';
import {createSpray} from './spray.js';

const IN = .95, OUT = .75, SPEED = 2.3, STAIRS = 3.7, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const ahead = f => ({x: SETT[0] + Math.sin(SETT[2]) * f, z: SETT[1] + Math.cos(SETT[2]) * f});

/* The lookout stands a little west of the tree and higher than it is, where the view is widest: nobody can tell.
   hole: where he goes in; stand: where he stops in front of it; yaw: how he faces when he is out again; up: how high
   above the ground the hole is to the finger; dive: where he leaps into the pond from there; climb: how far he climbs
   (top: where the ladder ends); way: points along which he runs up the stairs; touch: what a finger may hit to send him in, as balls [x, height, z, radius (m)], for the whole of a place counts, not only
   its small door; outside: what must not be seen from the room, which stands in its place;
   peek: he does not go in but looks through the window of the toadstool house, from outside;
   pool, away, water: into the cave behind the waterfall he jumps from the water, and back into it. */
function places(groundY, falls, look, {renderer, scene, heard}) {
  const oak = TREES.find(t => t[3]?.kind === 'hollow'), lodge = {x: 37, z: -17.75}, seat = WONDERS.find(w => w.kind === 'highseat'), box = {x: seat.x + seat.box[0], z: seat.z + seat.box[1]};
  const house = WONDERS.find(w => w.kind === 'fairyhouse'), before = f => ({x: house.x + Math.sin(house.yaw) * f + Math.cos(house.yaw) * .36, z: house.z + Math.cos(house.yaw) * f - Math.sin(house.yaw) * .36});
  const tower = WONDERS.find(w => w.kind === 'tower'), foot = groundY(tower.x, tower.z), up = climbing(tower, groundY);
  // the waterfall: along its middle, `s` metres from the lip; he comes and goes through the pool it falls into
  const fall = s => ({x: falls.lip[0] + falls.dir[0] * s, z: falls.lip[1] + falls.dir[1] * s});
  // the door in the back wall of the cave's hall: `out` metres in front of it
  const door = out => ({x: CAVE.x + CAVE.crack[0] + Math.sin(CAVE.crack[2]) * out, z: CAVE.z - CAVE.crack[1] + Math.cos(CAVE.crack[2]) * out}), hall = groundY(door(1.4).x, door(1.4).z);
  // the pictures of wood, bark, earth and hay: mostly drawn already, with the homes outside
  const T = () => { const t = look().T; if (!t.craft) for (const _ of craftPictures(t)); return t; };
  return {
    geode: {cave: true, hole: door(-.35), stand: door(1.35), yaw: CAVE.crack[2], up: .9, size: 1, touch: [[door(0).x, hall + .85, door(0).z, 1.2]], make: () => createGeode({x: CAVE.x + 9, y: hall - 46, z: CAVE.z - 27, look: look()})},
    falls: {outside: ['waterfall', 'fall boulders'], hole: fall(4.6), pool: fall(7.1), away: fall(9.6), stand: {x: 57.5, z: -42.3}, yaw: Math.atan2(falls.dir[0], falls.dir[1]), up: 2.6, size: 1.6, water: falls.level, touch: [[5, .7, 1.2], [4, 2.6, 1.7], [3.4, 5, 1.8], [2.6, 7.6, 1.4]].map(([s, h, r]) => [fall(s).x, falls.level + h, fall(s).z, r]), make: () => createFallCave({falls, look: look()})},
    toadstool: {hole: before(1.2), stand: before(1.75), yaw: house.yaw + Math.PI, up: .95, size: 1, peek: true, touch: [[house.x, groundY(house.x, house.z) + 1.5, house.z, 1.35], [before(.4).x, groundY(house.x, house.z) + .5, before(.4).z, .9]], make: () => createDwarfFactory({x: house.x, z: house.z, renderer, scene, cue: heard})},
    sett: {hole: ahead(2.5), stand: ahead(3.55), yaw: SETT[2], up: .3, size: .85, touch: [[ahead(2.5).x, groundY(ahead(2.5).x, ahead(2.5).z) + .45, ahead(2.5).z, 1.15]], make: () => createSettRoom({x: SETT[0], z: SETT[1], T: T()})},
    lodge: {hole: {x: 36.98, z: -16.5}, stand: {x: 37.3, z: -10.1}, yaw: 0, up: .5, size: 1.7, dive: {x: 38.75, z: -13.1}, touch: [[37.5, 1.7, -18.6, 2.7], [37.3, 1.1, -16.6, 2]], make: () => createLodgeRoom({...lodge, T: T()})},
    hollow: {hole: {x: oak[0] + .1, z: oak[1] + 1.35}, stand: {x: oak[0] + .1, z: oak[1] + 1.95}, yaw: 0, up: 2.6, size: .8, climb: 1.5, touch: [.8, 1.9, 3.1].map((y, k) => [oak[0] + .1, groundY(oak[0], oak[1]) + y, oak[1] + 1.2, [1, 1.1, 1.4][k]]), make: () => createLookout({T: T(), x: oak[0] - 17, z: oak[1] - 6, y: groundY(oak[0], oak[1]) + 17.5})},
    // the Hochsitz: up the ladder at its back (from its foot to its top), and out of the window over the meadow to the Reh
    highseat: {hole: {x: box.x, z: box.z + 2.05}, top: {x: box.x, z: box.z + .8}, stand: {x: box.x, z: box.z + 2.85}, yaw: .3, up: 2.6, size: 1.6, climb: seat.floor, outside: 'landmarks ' + seat.id, touch: [[box.x, groundY(box.x, box.z) + 4.2, box.z, 2], [box.x, groundY(box.x, box.z) + 2.3, box.z + 1.4, 1.2], [box.x, groundY(box.x, box.z) + 1, box.z + 1.9, 1.1]], make: () => createHighSeat({x: box.x, z: box.z, y: groundY(box.x, box.z) + 5})},
    // the lookout tower: all of it is there for the finger, from the stairs to the roof
    tower: {hole: up[up.length - 1], stand: {x: up[0].x - .6, z: up[0].z + .55}, yaw: .35, up: 3, size: 1.6, way: up, outside: 'landmarks ' + tower.id, touch: [[0, 1.2, 3.2, 2.1], [0, 3.6, 2, 2.6], [0, 7, 1.5, 2.8], [0, 10.6, 1, 3], [0, 13.5, 0, 3]].map(([x, h, z, r]) => [tower.x + x, foot + h, tower.z + z, r]), make: () => createTower({x: tower.x, z: tower.z, y: foot + TOWER.floor})},
  };
}

/* Into Biber's lodge he dives, as beavers do: a run-up, a leap, under water to the lodge, up through the hole in the floor and a good shake; the same way back. */
const DUCK = .5, RUN = .38, LEAP = .78, UNDER = 1.15, RISE = .6, SHAKE = 1.55;

export function createVisits({scene, camera, groundY, onIn, onOut, water = 0, falls, look = () => null, cue = () => {}, renderer = null, heard = () => {}}) {
  const all = places(groundY, falls, look, {renderer, scene, heard}), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({color: '#0d0805', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false}));
  veil.name = 'veil'; veil.position.z = -.9; veil.renderOrder = 40; veil.frustumCulled = false; veil.visible = false; camera.add(veil);
  /* What one sees through the field glasses of the Hochsitz: two round pictures that run into each other; through the telescope (uOne) one. */
  const lenses = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, uniforms: {uAspect: {value: 1}, uOne: {value: 0}},
    vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'varying vec2 vP;uniform float uAspect,uOne;void main(){vec2 p=vP;p.x*=uAspect;float r=mix(min(.86,uAspect*.62),min(.9,uAspect*.94),uOne),s=mix(min(r*.62,uAspect*.96-r),0.,uOne),d=min(length(p-vec2(s,0.)),length(p+vec2(s,0.)))-r;float w=max(fwidth(d),.004);gl_FragColor=vec4(vec3(.045,.035,.03),mix(.34*smoothstep(-.3,0.,d),1.,smoothstep(-w*2.,w*2.,d)));}'}));
  lenses.name = 'lenses'; lenses.renderOrder = 39; lenses.frustumCulled = false; lenses.visible = false; scene.add(lenses);
  /* The telescope of the lookout tower goes from friend to friend. far: {n: the how manieth, t: seconds since he sees him, back: he puts it
     away, ready: what it points at has been built (forest3d.js says so); it stays dark until then}. */
  const LOOK = 7.5, ROUND = 4; let far = null, looks = 0;
  /** On to the next friend; after `ROUND` of them he puts the telescope away. */
  const onward = () => { looks++; if (looks % ROUND) { far = {n: looks, t: 0}; dark = 1; } else lower(); };
  const RAISE = .65, seen = new THREE.Vector3(); let spy = -1;   // seconds since he took the field glasses, -1: they lie on the sill
  const lower = () => { if (spy < 0) return; if (spy > RAISE) dark = 1; if (far) far = {back: true}; spy = -1; if (room?.glasses) room.glasses.visible = true; };
  const spray = createSpray(scene); let arrive = -1, wetT = 0;
  let kind = 'sett', place = all.sett, room = null, phase = null, t = 0, dark = 0, from = null, goal = null, speed = 0; const at = {x: 0, z: 0, yaw: 0}; let dry = -1, ducks = false;   // he is swimming already, and only dives under
  function build(k) { const p = all[k]; if (!p.room) { p.room = p.make(); scene.add(p.room.group); } return p.room; }
  const inside = () => phase === 'room' || phase === 'out';
  /** `d` metres along the way `w` ([{x, y, z}, …]) from `from`: where that is and which way it goes; `last`: how long the whole way is. */
  function along(w, from, d) { let a = from, last = 0, at = null; for (const b of w) { const l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1e-6; if (!at && d < last + l) { const u = (d - last) / l; at = {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, yaw: Math.atan2(b.x - a.x, b.z - a.z)}; } last += l; a = b; } return {...(at || {...a, yaw: null}), last}; }
  /** From a to b in an arc, `h` high; u 0…1. */
  const arc = (a, b, u, h) => ({x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, y: a.y + (b.y - a.y) * u + Math.sin(u * Math.PI) * h});
  const splash = (p, n, big = 1) => { spray.burst(p.x, p.y, p.z, n, {out: 1.7 * big, up: 4 * big, wide: .35, floor: p.y - .05, drop: .17}); spray.ring(p.x, p.y + .03, p.z, 1.7 * big, 1.5); spray.ring(p.x, p.y + .03, p.z, .9 * big, 1.1); cue('splash'); };
  /** Drops fly off him while he shakes; u 0…1. */
  const fling = (dt, u, x, y, z) => { wetT += dt; if (u > .12 && u < .75 && wetT > .035) { wetT = 0; spray.burst(x, y + .45 + .35 * Math.random(), z, 4, {out: 2.3, up: 1.5, wide: .28, floor: y + .05, drop: .08}); } };
  /** The dive from the bank, and the climb back out onto it. */
  function dip(dt, reduced) {
    const {stand, hole, dive} = place, bank = {x: stand.x, z: stand.z, y: groundY(stand.x, stand.z)}, sea = {...dive, y: water}, there = Math.atan2(dive.x - bank.x, dive.z - bank.z), was = t; t += dt; const over = (at, f) => { if (was < at && t >= at) f(); };
    if (phase === 'dive') { if (reduced && t < RUN + LEAP) t = RUN + LEAP + .3; turn(ducks ? Math.atan2(hole.x - sea.x, hole.z - sea.z) : there, dt * 10); const end = RUN + LEAP; dark = ease((t - end - UNDER + .6) / .5); over(end - (ducks ? .3 : .07), () => splash(sea, ducks ? 26 : 60, ducks ? .6 : 1)); for (const [d, k] of [[.35, .3], [.65, .6], [.95, .85]]) if (!reduced) over(end + d, () => { const x = sea.x + (hole.x - sea.x) * k, z = sea.z + (hole.z + .6 - sea.z) * k; spray.ring(x, water + .03, z, .55, .9); spray.burst(x, water, z, 4, {out: .4, up: .9, wide: .16, floor: water - .05, drop: .06}); });
      if (t >= end + UNDER) { phase = 'room'; onIn?.(kind); room.group.visible = true; at.x = room.pool.x; at.z = room.pool.z; at.yaw = Math.atan2(room.mouth.x - at.x, room.mouth.z - at.z); goal = null; dark = 1; dry = -1; arrive = reduced ? RISE + SHAKE : 0; return null; }
      if (ducks && t < end) { const u = 1 - (end - t) / DUCK; return {...sea, y: water - .7 - 1.1 * ease(u), floor: water, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'divein', u: .55 + .45 * u}}; }
      if (t < RUN) return {...bank, floor: bank.y, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'divein', u: .25 * t / RUN}};
      if (t < end) { const u = (t - RUN) / LEAP, p = arc(bank, {...sea, y: water - .9}, u, 1.25); return {...p, floor: Math.min(p.y, u < .3 ? bank.y : water), yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'divein', u: .25 + .75 * u}}; }
      const k = ease((t - end) / UNDER); return {x: sea.x + (hole.x - sea.x) * k, z: sea.z + (hole.z + .6 - sea.z) * k, y: water - 3, floor: water, yaw: at.yaw, moving: false, speed: 0, state: {}}; }
    // 'ashore'
    if (reduced || t >= RISE + SHAKE + .15) { end(); return null; }
    over(.03, () => splash(sea, 40, .85)); if (t < RISE) { at.yaw = there + Math.PI; const p = arc({...sea, y: water - .9}, bank, ease(t / RISE), 1.0); return {...p, floor: Math.min(p.y, bank.y), yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'surface', u: t / RISE}}; }
    over(RISE, () => cue('shake')); turn(.35, dt * 7); const u = Math.min(1, (t - RISE) / SHAKE); fling(dt, u, bank.x, bank.y, bank.z); return {...bank, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'shake', u}};
  }
  /** Up through the hole in the lodge's floor and a shake; null once he is dry. */
  function emerge(dt, time, reduced, dusk) {
    const was = arrive; arrive += dt; const y = room.y, m = room.mouth, pool = {x: room.pool.x, z: room.pool.z, y: y - 1.5}, edge = {x: m.x, z: m.z, y}; room.update(dt, time, at, reduced, dusk);
    if (was <= .05 && arrive > .05) { splash({x: pool.x, y: y + .08, z: pool.z}, 20, .55); room.splash(); }
    if (arrive < RISE) { const p = arc(pool, edge, ease(arrive / RISE), .95); at.x = p.x; at.z = p.z; return {...p, floor: Math.min(p.y, y), yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'surface', u: arrive / RISE}}; }
    at.x = m.x; at.z = m.z; if (was < RISE) cue('shake'); const u = (arrive - RISE) / SHAKE; room.wet(u > .2 && u < .9); turn(.25, dt * 6); if (u >= 1) { arrive = -1; room.wet(false); goal = free(room.hall.x, room.hall.z); return null; }
    fling(dt, u, at.x, y, at.z); return {x: at.x, y, z: at.z, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'shake', u}};
  }
  /** Through the falling water: from the pool into the cave behind it (u 0…1), or `back` out again. */
  function burst(dt, reduced, back) {
    const {pool, hole} = place, sea = {...pool, y: place.water - .56}, ledge = {...hole, y: place.water + 1.1}, last = back ? OUT : IN, was = t - dt, u = Math.min(1, t / last), over = (at, f) => { if (was < at && t >= at) f(); };
    over(last * .1, () => splash({...pool, y: place.water}, 22, .7)); if (!reduced) over(last * .55, () => { spray.burst(hole.x + (pool.x - hole.x) * .45, place.water + 1.5, hole.z + (pool.z - hole.z) * .45, 44, {out: 2.2, up: 2.4, wide: .5, floor: place.water, drop: .13}); cue('splash'); });
    turn(place.yaw + Math.PI, dt * 12); const p = arc(sea, ledge, ease(u), .75); return {...p, floor: place.water, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'surface', u: .15 + .7 * u}};
  }
  /** The nearest free spot on the floor to (x, z). */
  function free(x, z) { if (room.inside(x, z)) return {x, z}; const h = room.hall; let best = null, bd = Infinity; for (let r = .15; r < 5; r += .15) { for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, u = x + Math.cos(a) * r, w = z + Math.sin(a) * r, d = Math.hypot(u - x, w - z); if (d < bd && room.inside(u, w)) { bd = d; best = {x: u, z: w}; } } if (best) return best; } return {x: h.x, z: h.z}; }
  /** Straight there, or past the furniture by way of the middle of the room. */
  function aim(g) { if (!g) return null; for (let k = 1; k < 20; k++) { const u = k / 20; if (!room.inside(at.x + (g.x - at.x) * u, at.z + (g.z - at.z) * u, .4) && Math.hypot(at.x + (g.x - at.x) * u - g.x, at.z + (g.z - at.z) * u - g.z) > .3) return {...room.hall, then: g}; } return g; }
  function turn(to, k) { const d = Math.atan2(Math.sin(to - at.yaw), Math.cos(to - at.yaw)); at.yaw += d * Math.min(1, k); }
  function outside(on) { for (const name of [place.outside || []].flat()) { const o = scene.getObjectByName(name); if (o) o.visible = on; } }
  function end() { lower(); far = null; dry = -1; lenses.visible = false; outside(true); phase = null; arrive = -1; goal = null; speed = 0; if (room) room.group.visible = false; }
  return {
    all, spray,
    build() { for (const k in all) build(k); },
    /** Where the Reh is (its head), for the field glasses; and how long he has been looking at it through them (0: he is not). */
    seen, get far() { return far; }, get through() { return room?.telescope ? far?.ready && !far.back ? Math.max(.001, far.t) : 0 : Math.max(0, spy - RAISE); },
    /** He is on the stairs of the lookout tower. */ get running() { return phase === 'in' && !!place.way; },
    get kind() { return kind; }, get open() { return inside() && !!room.open; },
    get inside() { return inside(); }, /** In the leap, under water or climbing out of the pond. */ get diving() { return phase === 'dive' || phase === 'ashore'; }, get busy() { return !!phase; }, get place() { return room && {x: at.x, y: room.y, z: at.z}; }, get room() { return room; },
    /** Fuchs stands in front of place `k` at `pos` and goes in. */
    enter(k, pos, yaw, afloat = false) { if (phase) return; kind = k; place = all[k]; room = build(k); room.load?.(); floor.constant = -room.y; phase = place.dive ? 'dive' : 'in'; t = 0; ducks = afloat; if (afloat) t = RUN + LEAP - DUCK; from = {x: pos.x, z: pos.z}; at.yaw = yaw; },
    /** Out through the tunnel; `now`: at once, without the way (a letter, a teleport). */
    leave(now = false) { if (!phase) return; if (now) { const was = inside(); end(); dark = 0; veil.visible = false; if (was || place.pool || ducks) onOut(place.stand, place.yaw); return; } if (phase === 'room') { phase = 'out'; t = 0; goal = null; } },
    /** A tap in the room, as a ray from the camera. */
    tap(raycaster) { if (phase !== 'room' || arrive >= 0) return null; if (room.still) { if (!room.poke(raycaster.ray)) this.leave(); return null; } if (far?.back) return null; if (spy >= 0) { if (!room.telescope) lower(); else if (far?.t > .8) onward(); return null; }
      if ((room.glasses || room.telescope) && (raycaster.ray.distanceToPoint(room.glassAt) < (room.telescope ? .55 : .3) || !room.telescope && raycaster.ray.distanceToPoint(seen) < 1.3)) { goal = {...room.spot, spy: true}; return goal; }
      const d = room.doorAt, m = room.mouth, near = raycaster.ray.distanceToPoint(d) < (room.doorSize || .75), p = raycaster.ray.intersectPlane(floor, new THREE.Vector3()); const to = near || room.leads?.(raycaster.ray) ? {x: m.x, z: m.z, out: true} : p ? free(p.x, p.z) : null; goal = aim(to); return to; },
    get goal() { return goal; },
    /** Moves Fuchs on; returns where he is and what he does while the visit lasts, else null. */
    update(dt, time, {dx, dz, reduced, dusk = 0}) {
      const {hole, stand, climb = 0, top = hole} = place;
      if (phase !== 'in' && phase !== 'out') dark = Math.max(0, dark - dt / .55);
      if (phase === 'dive' || phase === 'ashore') { const v = dip(dt, reduced); veil.material.opacity = dark; veil.visible = dark > .01; veil.scale.set(2 * camera.aspect, 2, 1); if (v) return v; if (!phase) return null; }
      const run = place.way && phase === 'in' ? along(place.way, {x: from.x, y: from.y ?? groundY(from.x, from.z), z: from.z}, reduced ? 1e3 : t * STAIRS) : null, last = run ? (reduced ? IN : run.last / STAIRS) : climb ? IN + climb / 2 : IN;
      if (phase === 'in') { t += dt; dark = ease((t - last + .55) / .45);
        if (t >= last && room.ready === false) { if (t > last + 6) { end(); return null; } return {x: hole.x, z: hole.z, y: groundY(hole.x, hole.z), yaw: at.yaw, moving: false, speed: 0, state: {}}; }   // still loading: the dark holds until everything is there
        if (t >= last) { phase = 'room'; onIn?.(kind); room.group.visible = true; outside(false); at.x = room.mouth.x; at.z = room.mouth.z; at.yaw = Math.atan2(room.hall.x - at.x, room.hall.z - at.z); goal = free(room.hall.x, room.hall.z); dark = 1; if (room.still) { goal = null; at.yaw = room.facing; t = 0; room.begin(); } if (place.pool) { room.begin(); at.yaw = place.yaw + Math.PI; at.x = room.mouth.x; at.z = room.mouth.z; dry = reduced ? -1 : 0; } } }
      else if (phase === 'out') { t += dt; dark = ease((t - .2) / .45); if (t >= OUT) { dark = 1; if (place.dive) { room.group.visible = false; phase = 'ashore'; t = 0; speed = 0; } else end(); onOut(place.pool || stand, place.yaw, place.away); } }
      veil.material.opacity = dark; veil.visible = dark > .01; veil.scale.set(2 * camera.aspect, 2, 1);
      if (!phase) return null;
      if (phase === 'ashore') { t = 0; return dip(0, reduced); }
      if (phase === 'room' && arrive >= 0) { const v = emerge(dt, time, reduced, dusk); if (v) return v; }
      if (phase === 'in' && place.pool) return burst(dt, reduced, false);
      if (run) { if (run.yaw != null) turn(run.yaw, dt * 12); return {x: run.x, y: run.y, z: run.z, yaw: at.yaw, moving: true, speed: STAIRS, state: {}}; }
      if (phase === 'in') { const u = ease(t / (climb ? .4 : IN)), v = climb ? ease((t - .3) / (last - .3)) : 0, x = from.x + (hole.x - from.x) * u + (top.x - hole.x) * v, z = from.z + (hole.z - from.z) * u + (top.z - hole.z) * v, to = place.peek ? place.yaw : Math.atan2(hole.x - from.x, hole.z - from.z); turn(to, dt * 9); return {x, y: (from.y ?? groundY(from.x, from.z)) + climb * v, z, yaw: at.yaw, moving: false, speed: 1.6, state: {action: 'trick', trick: place.peek ? 'peek' : climb ? 'climb' : 'crawl', u: Math.min(1, t / last)}}; }
      if (dry >= 0) { if (!dry) cue('shake'); dry += dt; const u = Math.min(1, dry / SHAKE); room.update(dt, time, at, reduced, dusk); if (u >= 1) dry = -1; else { fling(dt, u, at.x, room.y, at.z); return {x: at.x, y: room.y, z: at.z, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'shake', u}}; } }
      // a room that looks another way than north: the stick means left, right, on and back as the child sees them
      if (room.dir) { const [fx, fz] = room.dir, x = dx, z = dz; dx = -fz * x - fx * z; dz = fx * x - fz * z; }
      let vx = 0, vz = 0; let push = Math.hypot(dx, dz);
      // at the window he stays where he is; the stick, or a tap beside the window, and he goes on
      if (room.still) { if (phase === 'room') { t += dt; if (push > 0 && t > .5) { phase = 'out'; t = 0; } } room.update(dt, time, at, reduced, dusk); return {x: at.x, y: room.y - room.sunk, z: at.z, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'peek', u: 1}}; }
      // through the field glasses: up to his eyes, a blink, and the Reh is close
      if (spy >= 0 && (push > 0 || phase !== 'room')) lower(); if (far?.back) { if (far.ready) far = null; else { dark = 1; push = 0; } }
      if (spy >= 0) { const was = spy; spy += dt; if (spy <= RAISE) dark = ease((spy - RAISE + .25) / .25); else if (was <= RAISE) { dark = 1; if (room.telescope) far = {n: looks, t: 0}; } if (far) { if (!far.ready) dark = 1; else if ((far.t += dt) > LOOK) onward(); } veil.material.opacity = dark; veil.visible = dark > .01; }
      lenses.visible = spy > RAISE; lenses.material.uniforms.uOne.value = room.telescope ? 1 : 0; if (room.glasses) room.glasses.visible = spy < 0;
      if (spy >= 0) { lenses.material.uniforms.uAspect.value = camera.aspect; turn(room.facing, dt * 9); room.update(dt, time, at, reduced, dusk); return {x: at.x, y: room.y, z: at.z, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'spy', u: Math.min(1, spy / RAISE)}}; }
      if (phase === 'out' && room.pool) { const u = Math.min(1, t / (OUT * .8)), y = room.y, p = arc({x: at.x, z: at.z, y}, {x: room.pool.x, z: room.pool.z, y: y - 1.5}, u, .8); if (t - dt < OUT * .55 && t >= OUT * .55) { splash({x: room.pool.x, y: y + .08, z: room.pool.z}, 16, .5); room.splash(); } turn(Math.atan2(room.pool.x - at.x, room.pool.z - at.z), dt * 12); room.update(dt, time, at, reduced, dusk); return {...p, floor: Math.min(p.y, y), yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'divein', u: .25 + .75 * u}}; }
      if (phase === 'out' && place.pool) { const {away} = place, u = ease(t / OUT), a = {x: at.x, z: at.z, y: room.y}, p = arc(a, {x: a.x + (away.x - a.x) * .5, z: a.z + (away.z - a.z) * .5, y: room.y - .4}, u, .7); turn(place.yaw, dt * 14); room.update(dt, time, at, reduced, dusk); if (t - dt < OUT * .35 && t >= OUT * .35) { spray.burst(a.x + room.dir[0] * 1.2, room.y + 1, a.z + room.dir[1] * 1.2, 40, {out: 2, up: 2, wide: .5, floor: room.y - 1, drop: .12}); cue('splash'); } return {...p, floor: room.y, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'divein', u: .25 + .75 * u}}; }
      if (phase === 'out') { const d = room.doorAt; vx = d.x - at.x; vz = d.z - at.z; const l = Math.hypot(vx, vz) || 1; vx /= l; vz /= l; if (l > .1) { at.x += vx * dt * 1.1; at.z += vz * dt * 1.1; } turn(Math.atan2(vx, vz), dt * 10); room.update(dt, time, at, reduced, dusk); return {x: at.x, y: room.y, z: at.z, yaw: at.yaw, moving: false, speed: 1.2, state: {action: 'trick', trick: 'crawl', u: Math.min(1, t / OUT)}}; }
      if (push > 0) { goal = null; vx = dx / Math.max(1, push) * SPEED; vz = dz / Math.max(1, push) * SPEED; }
      else if (goal) { const gx = goal.x - at.x, gz = goal.z - at.z, l = Math.hypot(gx, gz); if (l < (goal.then ? .3 : .08)) { const out = goal.out; if (goal.spy) { spy = 0; cue('sniff'); } goal = goal.then || null; if (out) { phase = 'out'; t = 0; } } else { const s = Math.min(SPEED, .5 + l * 2.6); vx = gx / l * s; vz = gz / l * s; } }
      const want = Math.hypot(vx, vz), step = Math.min(dt, .1);
      if (want > .05) { const nx = at.x + vx * step, nz = at.z + vz * step, ok = room.inside, toDoor = Math.hypot(nx - room.mouth.x, nz - room.mouth.z);
        // round the furniture: straight on, along one axis, or a step aside
        if (ok(nx, nz) || toDoor < .3) { at.x = nx; at.z = nz; } else { const l = want * step, a = Math.atan2(vz, vx); let done = false; for (const s of [.5, -.5, 1, -1, 1.5, -1.5]) { const u = at.x + Math.cos(a + s) * l, w = at.z + Math.sin(a + s) * l; if (ok(u, w)) { at.x = u; at.z = w; done = true; break; } } if (!done) goal = null; }
        turn(Math.atan2(vx, vz), dt * 11);
        if (push > 0 && toDoor < .34 && vx * (room.doorAt.x - at.x) + vz * (room.doorAt.z - at.z) > 0) { phase = 'out'; t = 0; } }
      if (want <= .05 && room.facing != null && !goal) turn(room.facing, dt * 4);   // at the hole of the Eule he turns to the view
      speed += (want - speed) * Math.min(1, dt * 12); at.moving = speed > .15; room.update(dt, time, at, reduced, dusk);
      if (room.feel > .01) return {x: at.x, y: room.y, z: at.z, yaw: at.yaw, moving: false, speed: 0, state: {action: 'trick', trick: 'feel', u: room.feel}};
      if (room.rest > .01) { turn(.35, dt * 3); return {x: at.x, y: room.y + room.rise(at.x, at.z), z: at.z, yaw: at.yaw, moving: false, speed: 0, state: {action: 'sleep'}}; }
      const b = room.gazeAt, by = Math.atan2(b.x - at.x, b.z - at.z), q = Math.atan2(Math.sin(by - at.yaw), Math.cos(by - at.yaw));
      return {x: at.x, y: room.y + (room.rise?.(at.x, at.z) || 0), z: at.z, yaw: at.yaw, moving: speed > .15, speed, state: {lookAt: Math.abs(q) < 1.9 && Math.hypot(b.x - at.x, b.z - at.z) < 2.6 ? {yaw: q, pitch: .18} : null}};
    },
  };
}
