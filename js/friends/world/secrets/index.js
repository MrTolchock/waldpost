/* The little secrets of the forest: small things that answer when the child taps them, without a sign, a counter or a reward.
   Each has its own file and says what it is called (`kind`), how near Fuchs goes (`reach`, m), how big it is to a finger (`size`, m),
   where it is (`places`: {x, z, up, stand?, touch?, off: nothing to do there now}), and how the deed goes: start(place, x, z),
   update(t, dt, reduced) → {state: what Fuchs does, yaw, at: where the figure is while it is off the ground, pos: where he then
   stands, look: what the camera looks at, tight: how much closer it comes (0…1), close: from how near the camera a tree dissolves (m), when he looks at one,
   eye: {x, y, z} the camera looks there instead, near: how close the camera comes, 0 as on a walk, 1 as with the others (without it), swim: he is in the water now and swims on} or null when it is over, stop(). `clear` [x, z, radius]: no grass there. idle() lets things go on by themselves (a boat drifts,
   seeds fly); away() says that something is still under way far from its place; renew() puts everything back. A secret is only built when Fuchs first comes near, and only drawn while he is. */
import {THREE} from '../../../scene/materials.js';
import {dandelions} from './dandelion.js';
import {leafPile} from './leaf-pile.js';
import {barkBoats} from './bark-boat.js';
import {flatStone} from './flat-stone.js';
import {puddles} from './puddles.js';
import {snowball} from './snowball.js';
import {skipping} from './skipping.js';
import {spiderWeb} from './web.js';
import {antHill} from './ants.js';
import {hareTracks} from './hare.js';
import {touchMeNot} from './balsam.js';
import {fireSalamander} from './salamander.js';
import {peacocks} from './butterfly.js';
import {nightCatchfly} from './catchfly.js';
import {moleHill} from './mole.js';
import {grassSnake} from './snake.js';
import {bulrushes} from './cattail.js';
import {stoneCircle} from './stone-circle.js';
import {drawWell} from './well.js';
import {oakSwing} from './swing.js';
import {fitnessTrail} from './parcours.js';
import {dormouseBush} from './dormouse.js';
import {hillWoodpecker} from './woodpecker.js';
import {fossilBank} from './fossil.js';
import {stoneWall} from './stone-wall.js';
import {stagBeetle} from './stag-beetle.js';
import {boarWallow} from './wallow.js';
import {fallenSpruce} from './windfall.js';
import {stagAtDusk} from './stag.js';
import {giantBoulder} from './boulder.js';
import {stoneTowers} from './towers.js';
import {fieldCricket} from './cricket.js';
import {letterTree} from './letter-tree.js';
import {newtPool} from './newts.js';
import {oldBirch} from './birch.js';
import {branchHut} from './hut.js';
import {springPlank} from './springboard.js';
import {fitLoose} from '../loose.js';

const ALL = {clock: dandelions, leaves: leafPile, boat: barkBoats, stone: flatStone, puddle: puddles, snowball, pebbles: skipping, web: spiderWeb,
  ants: antHill, hare: hareTracks, balsam: touchMeNot, salamander: fireSalamander, butterfly: peacocks, catchfly: nightCatchfly, mole: moleHill,
  snake: grassSnake, cattail: bulrushes, circle: stoneCircle, bucket: drawWell, swing: oakSwing, fitness: fitnessTrail, dormouse: dormouseBush, woodpecker: hillWoodpecker, fossil: fossilBank, wall: stoneWall, stag: stagBeetle, boar: boarWallow, windfall: fallenSpruce, deer: stagAtDusk, boulder: giantBoulder, towers: stoneTowers, cricket: fieldCricket, letters: letterTree, newts: newtPool, birch: oldBirch, hut: branchHut, plunge: springPlank};
/* A second place for some of them, on the long paths where one met nothing for a while: [which, x, z]. Each is a secret of its
   own, built only when Fuchs comes near it. */
const SECOND = {ants2: ['ants', 45, -69.5], catchfly2: ['catchfly', 55.5, -85], salamander2: ['salamander', 24.5, 68.5], leaves2: ['leaves', 41, 58.5],
  mole2: ['mole', -55, -.2], clock2: ['clock', -63.5, -27.5], butterfly2: ['butterfly', 80.5, -32.5], stone2: ['stone', 83.7, -40], balsam2: ['balsam', 13, 69.3]};
for (const [kind, [which, x, z]] of Object.entries(SECOND)) { const make = ALL[which]; ALL[kind] = c => Object.assign(make(c, [x, z]), {kind}); }
export const SECRETS = Object.keys(ALL);
/** Those that are in the game: Andreas picked them on 24 December 2026, in two rounds; the last three and the
    second places came the same evening, when he asked for something in the swamp and on the quiet paths; the well (`bucket`) followed on 25 December. A new one waits here for his choice. */
export const PICKED = ['clock', 'leaves', 'boat', 'stone', 'puddle', 'snowball', 'pebbles', 'web', 'ants', 'hare', 'balsam', 'salamander', 'butterfly', 'catchfly', 'mole',
  'snake', 'cattail', 'circle', 'bucket', 'swing', 'fitness', 'dormouse', 'woodpecker', 'fossil', 'wall', 'stag', 'boar', 'windfall', 'deer', 'boulder', 'towers', 'cricket', 'letters', 'newts', 'birch', 'hut', 'plunge', ...Object.keys(SECOND)];
const FAR = 46;

/** `kinds`: which of them exist. c: {scene, world, groundY, gear, cue, spray, drop, puff}. */
export function createSecrets(c, kinds = PICKED) {
  const list = kinds.filter(k => ALL[k]).map(k => { const s = ALL[k](c); s.built = false; s.group = new THREE.Group(); s.group.name = 'secret ' + k; s.group.visible = false; return s; }), of = Object.fromEntries(list.map(s => [s.kind, s])); let busy = null;
  const near = (s, pos, by) => s.places.some(p => Math.hypot(p.x - pos.x, p.z - pos.z) < by), ready = s => { if (s.built) return; s.built = true; s.build(s.group); s.loose = []; s.group.traverse(o => { if (o.isInstancedMesh && !o.frustumCulled) s.loose.push(o); }); c.scene.add(s.group); };
  return {
    of, things: list.flatMap(s => s.places.map(p => Object.assign(p, {kind: s.kind, secret: true}))), tapped: Object.fromEntries(list.map(s => [s.kind, ['secret', Infinity, s.reach, s.size]])),
    start(kind, place, x, z) { this.stop(); busy = of[kind]; ready(busy); busy.group.visible = true; busy.start(busy.places.find(p => p.x === place.x && p.z === place.z) || busy.places[0], x, z); },
    update(t, dt, reduced) { return busy ? busy.update(t, dt, reduced) : null; },
    /** He is where he cannot stand (under the fallen spruce) and has to come out first. */
    get held() { return !!busy?.held; },
    /** Another tap on what he is busy with: true when that changes something there (the swing goes higher), so that he does not begin anew. */
    again(kind) { return busy?.kind === kind && !!busy.again?.(); },
    stop() { const s = busy; busy = null; s?.stop(); },
    /** Every frame, wherever Fuchs is. env: {moving, reduced, rain, wet, dusk}. */
    idle(dt, time, pos, env) { for (const s of list) { const on = s === busy || s.built && s.away?.() || near(s, pos, s.group.visible ? FAR + 4 : FAR); if (on) ready(s); s.group.visible = on; if (on) { s.idle(dt, time, pos, env); for (const o of s.loose) if (o.visible) fitLoose(o); } } },
    /** Where no grass may stand: [x, z, radius] round the nearest secret that lies on the ground, or null. */
    clearing(pos) { let best = null, bd = 22; for (const s of list) if (s.clear) { const d = Math.hypot(s.clear[0] - pos.x, s.clear[1] - pos.z); if (d < bd) { bd = d; best = s.clear; } } return best; },
    /** A roof that keeps the rain off, where one stands near him: {x, z, y, r}, or null. */
    get roof() { return of.hut?.group.visible ? of.hut.roof : null; },
    renew(kind) { const s = of[kind]; if (s?.built) s.renew(); },
  };
}
