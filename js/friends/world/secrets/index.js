/* The little secrets of the forest: small things that answer when the child taps them, without a sign, a counter or a reward.
   Each has its own file and says what it is called (`kind`), how near Fuchs goes (`reach`, m), how big it is to a finger (`size`, m),
   where it is (`places`: {x, z, up, stand?, touch?, off: nothing to do there now}), and how the deed goes: start(place, x, z),
   update(t, dt, reduced) → {state: what Fuchs does, yaw, at: where the figure is while it is off the ground, pos: where he then
   stands, look: what the camera looks at, tight: how much closer it comes (0…1)} or null when it is over, stop(). `clear` [x, z, radius]: no grass there. idle() lets things go on by themselves (a boat drifts,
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
import {woodpecker} from './pecker.js';
import {hareTracks} from './hare.js';
import {touchMeNot} from './balsam.js';
import {fireSalamander} from './salamander.js';
import {peacocks} from './butterfly.js';
import {eveningPrimrose} from './primrose.js';
import {moleHill} from './mole.js';

const ALL = {clock: dandelions, leaves: leafPile, boat: barkBoats, stone: flatStone, puddle: puddles, snowball, pebbles: skipping, web: spiderWeb,
  ants: antHill, pecker: woodpecker, hare: hareTracks, balsam: touchMeNot, salamander: fireSalamander, butterfly: peacocks, primrose: eveningPrimrose, mole: moleHill};
export const SECRETS = Object.keys(ALL);
/** Those that are in the game: Andreas picked these eight (24 December 2026). The others wait for his choice and are only in the proposal. */
export const PICKED = ['clock', 'leaves', 'boat', 'stone', 'puddle', 'snowball', 'pebbles', 'web'];
const FAR = 46;

/** `kinds`: which of them exist. c: {scene, world, groundY, gear, cue, spray, drop, puff}. */
export function createSecrets(c, kinds = PICKED) {
  const list = kinds.filter(k => ALL[k]).map(k => { const s = ALL[k](c); s.built = false; s.group = new THREE.Group(); s.group.name = 'secret ' + k; s.group.visible = false; return s; }), of = Object.fromEntries(list.map(s => [s.kind, s])); let busy = null;
  const near = (s, pos, by) => s.places.some(p => Math.hypot(p.x - pos.x, p.z - pos.z) < by), ready = s => { if (s.built) return; s.built = true; s.build(s.group); c.scene.add(s.group); };
  return {
    of, things: list.flatMap(s => s.places.map(p => Object.assign(p, {kind: s.kind, secret: true}))), tapped: Object.fromEntries(list.map(s => [s.kind, ['secret', Infinity, s.reach, s.size]])),
    start(kind, place, x, z) { this.stop(); busy = of[kind]; ready(busy); busy.group.visible = true; busy.start(busy.places.find(p => p.x === place.x && p.z === place.z) || busy.places[0], x, z); },
    update(t, dt, reduced) { return busy ? busy.update(t, dt, reduced) : null; },
    stop() { const s = busy; busy = null; s?.stop(); },
    /** Every frame, wherever Fuchs is. env: {moving, reduced, rain, wet, dusk}. */
    idle(dt, time, pos, env) { for (const s of list) { const on = s === busy || s.built && s.away?.() || near(s, pos, s.group.visible ? FAR + 4 : FAR); if (on) ready(s); s.group.visible = on; if (on) s.idle(dt, time, pos, env); } },
    /** Where no grass may stand: [x, z, radius] round the nearest secret that lies on the ground, or null. */
    clearing(pos) { let best = null, bd = 22; for (const s of list) if (s.clear) { const d = Math.hypot(s.clear[0] - pos.x, s.clear[1] - pos.z); if (d < bd) { bd = d; best = s.clear; } } return best; },
    renew(kind) { const s = of[kind]; if (s?.built) s.renew(); },
  };
}
