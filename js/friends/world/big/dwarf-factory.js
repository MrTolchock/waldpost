/* What Fuchs sees when he looks through the round window of the toadstool house (wonders.js, `fairyhouse`): a hollow much
   larger than the house, in which the dwarfs make the forest's lanterns. He stays outside, his paws on the sill (visits.js,
   `peek`). Everything hangs together: water turns the wheel, the wheel the toothed wheels, these the long shaft, the
   shaft the cams of the hammers and the bucket lift; ore comes in by rail, melts in the furnace, is poured, hammered and
   put together with glass blown on the left; at the bench a lantern is lit and rides past the window and out into the wood.
   A finger sets each place to work (`poke`). Where things stand: factory/plan.js; hall, light and parts: tools/factory/. */
import {THREE} from '../../../scene/materials.js';
import {ROOM_Y} from './burrow.js';
import * as L from './factory/plan.js';
import {loadWorks, createWorks} from './factory/works.js';
import {createWorker, steer, TAU, clamp, lerp, sstep} from './factory/workers.js';
import {createAir} from './factory/air.js';
import {createWindow, EYE, HOLE} from './factory/window.js';

const {F} = L, V = (...p) => new THREE.Vector3(...p), TINTS = ['#e9f3ec', '#f0b050', '#9dc070', '#7fb4cc'], fract = x => x - Math.floor(x);
const PERIOD = 9, CART = 26, POUR = [.36, .56];   // seconds from one lantern to the next; of the cart's way; when in it the ladle pours
const pathZ = x => -5.05 + .28 * Math.sin(x * .9);   // the way of the two with the pipe
/** 0 … 1 … 0 between a and b, with soft ends of length e. */
const during = (u, a, b, e = .05) => sstep(a, a + e, u) * (1 - sstep(b - e, b, u));

export function createDwarfFactory({x: cx, z: cz, renderer = null, scene = null, cue = () => {}}) {
  const group = new THREE.Group(), win = createWindow(); group.name = 'toadstool room'; group.position.set(cx, ROOM_Y, cz); group.visible = false; group.add(win.group);
  const dwarfs = []; let works = null, open = 0, step = null, mirrored = false;
  const DAY = new THREE.Color('#ffffff'), DUSK = new THREE.Color(.42, .36, .46), eye = V(-.7, 1.35, .3), local = V(), view = {up: 2.05, back: 4, look: 1.0, ahead: 3, fit: HOLE + .12, eye: {at: V(0, 2.05, 4), to: V(0, 1, -3)}};
  let turned = 0, raised = 0, yaw = 0, pitch = 0, free = 0, rest = 0, narrow = false;   // where he looks: by the finger, or slowly from side to side
  const taps = [];   // [name, place, radius, what happens]
  loadWorks().then(f => { works = createWorks(f, renderer); group.add(works.group); step = animate(works); if (renderer && scene) renderer.compileAsync(works.group, new THREE.PerspectiveCamera(), scene).catch(() => {}); }).catch(e => console.warn('dwarf works', e));

  function animate(W) {
    const {part, root, light} = W, air = createAir(W.group, () => (renderer ? renderer.getDrawingBufferSize(S2).y : 900) / (2 * Math.tan(fovNow * Math.PI / 360))), S2 = new THREE.Vector2(), p0 = V(), p1 = V(), p2 = V(), q0 = new THREE.Quaternion();
    const at = (name, x, y, z, parent) => { const o = part(name, parent); o.position.set(x, y, z); return o; };
    /* ---- machines ---- */
    const [A, B, G] = L.GEARS, S = L.SHAFT, wheel = at('waterwheel', L.WHEEL.x, L.WHEEL.y, L.WHEEL.z), gearB = at('gearB', B.x, B.y, B.z), gearG = at('gearG', G.x, G.y, G.z), upright = at('upright', G.x, G.y, S.z), shaft = at('shaft', 0, S.y, S.z), cams = at('cams', 0, L.CAM.y, L.CAM.z), liftwheel = at('liftwheel', L.LIFT.x, L.LIFT.top + .12, L.LIFT.z); part('belts');
    const hammers = L.HAMMERS.map(h => ({...h, o: at('hammer', h.x, h.y, h.z), lift: 0, fall: 0, plate: at('plate', h.x, h.anvil, h.z + h.head), hot: 1 - h.phase, was: 0}));
    const ladle = at('ladle', L.LADLE.x, L.LADLE.y + .05, L.LADLE.z), melt = at('melt', 0, .1, 0, ladle), tipper = at('handwheel', L.LADLE.x + .62, L.LADLE.y + .05, L.LADLE.z), stream = at('stream', 0, 0, 0), gutter = at('stream', 0, 0, 0);
    const table = at('table', L.TABLE.x, L.TABLE.y, L.TABLE.z), casts = Array.from({length: L.TABLE.moulds}, (_, k) => { const a = k / L.TABLE.moulds * TAU, o = at('casting', Math.sin(a) * L.TABLE.r * .7, .062, Math.cos(a) * L.TABLE.r * .7, table); o.rotation.y = a; return o; });
    const bellows = at('bellows', L.BELLOWS.x, F + .05, L.BELLOWS.z), bellowsTop = at('bellowstop', L.BELLOWS.x, F, L.BELLOWS.z);
    const cart = new THREE.Object3D(); root.add(cart); const tray = new THREE.Object3D(); cart.add(tray); part('cart', tray); const load = part('cartload', tray), rolls = [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]].map(([x, z]) => at('cartwheel', x, .1, z, cart));
    const buckets = Array.from({length: 9}, () => part('bucket'));
    /* ---- the chain with its lanterns ---- */
    const curve = new THREE.CatmullRomCurve3(L.CHAIN.map(p => V(...p)), true, 'centripetal'), TABLE = 720, way = curve.getSpacedPoints(TABLE), long = curve.getLength(), pitch = 1 / L.HOOKS;
    const along = (u, to) => { u = fract(u) * TABLE; const i = Math.floor(u); return to.copy(way[i]).lerp(way[i + 1] || way[0], u - i); };
    const hatchU = way.findIndex(p => p.z < -12.05) / TABLE;
    const hooks = Array.from({length: L.HOOKS}, (_, k) => { const o = part('hook'), swing = new THREE.Object3D(); o.add(swing); const frame = part('lanternframe', swing), pane = part('pane', swing), flame = at('flame', 0, -.195, 0, swing); swing.scale.setScalar(1.12); const h = {o, swing, frame, pane, flame, k, lit: 1, tint: 1, kick: 0, was: 1, v: 0, a: 0}; swing.userData.kick = () => { h.kick = 2.4; }; return h; });
    const bench = {frame: part('lanternframe'), pane: part('pane'), glass: part('glass')}; bench.frame.scale.setScalar(1.12); bench.pane.scale.setScalar(1.12);
    const bell = at('bell', ...L.on(-.2, L.RIGHT.r - .03, L.RIGHT.y + .95));
    // the washing between the galleries, and the hammock of the one who works at night
    const line0 = V(...L.on(-2.95, .8, 1.35)), line1 = V(...L.on(-2.05, .93, 1.5)), wash = [['sock', '#8f3a2c'], ['sock', '#8f3a2c'], ['shirt', '#d9ccb0'], ['sock', '#4c6b7a'], ['sock', '#4c6b7a'], ['shirt', '#7d8a55'], ['sock', '#b98a3a']].map(([n, c], k) => { const o = part(n, root, {1: c}), u = .12 + k * .125; o.position.copy(line0).lerp(line1, u); o.position.y -= Math.sin(u * Math.PI) * .12; o.rotation.y = -Math.atan2(line1.z - line0.z, line1.x - line0.x); return o; });
    const cradle = part('hammock'); { const a = V(...L.on(-.02, .8, 1.55)), b = V(...L.on(.3, .8, 1.6)); cradle.position.copy(a).lerp(b, .5); cradle.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); }

    /* ---- the dwarfs ---- */
    const worker = (o, act) => { const d = createWorker(W, {seed: dwarfs.length * 1.37 + .4, far: !o.near, ...o}); d.act = act; d.busy = 0; dwarfs.push(d); return d; };
    let t = 0, tw = 0, travel = 0, rush = 0, flare = 0, turn = 0, tableAt = 0, pourNow = 0, extraPour = 0, bubbleTint = 1, nextTint = 1, ring = 0, fastHammer = 0, wantBig = 0, flash = 0;

    // feeds the fire: a turn to the heap, a scoop, a turn to the mouth, a throw
    const stoker = worker({coat: '#5d4a3a', hat: '#8c2f24', hair: '#b5622f', apron: '#4b3527', head: 'short', goggles: true, h: .88, x: -.36, y: F + .6, z: -9.5}, (d, dt) => {
      const u = fract(tw / 5.2), dig = during(u, .06, .42, .1), throwing = during(u, .56, .8, .09), to = u < .44 ? -1.15 : u < .9 ? 1.72 : -1.15; steer(d, to, dt * 5); const lift = sstep(.3, .5, u);
      d.body.rotation.x = .55 * dig * (1 - lift) + .1; d.body.rotation.y = -.5 * throwing; spade.position.set(.02, lerp(.2, .36, lift) + .16 * throwing, .2 + .14 * throwing); spade.rotation.set(lerp(.75, -.12, lift) - .5 * throwing, 0, 0); d.hold(spade, [0, 0, .12], [0, 0, -.22]);
      coals.visible = u > .26 && u < .66; if (d.last < .66 && u >= .66) { flare = Math.max(flare, .8); air.embers(p0.set(L.FURNACE.x, L.FURNACE.mouth + .35, L.FURNACE.front + .2), 9); cue('stoke', p0); } d.last = u; if (u < .2) d.top.rotation.x = .25; });
    const spade = stoker.tool('shovel'), coals = part('coals', spade); stoker.last = 0;

    // the small one on the bellows: every jump makes the fire breathe
    const jumper = worker({head: 'kid', h: .62, coat: '#b88a34', hat: '#a5402f', hair: '#8f5a30', trousers: '#4e6272', x: L.BELLOWS.x, y: F, z: L.BELLOWS.z, yaw: -.35}, (d) => {
      const u = fract(tw / 1.25), high = d.busy > 0 ? .62 : .36, inAir = clamp((u - .3) / .7, 0, 1), jump = Math.sin(inAir * Math.PI) * high, press = u < .3 ? Math.sin(u / .3 * Math.PI) : 0, full = .7 - .34 * press - .06 * (1 - sstep(.3, .9, u));
      bellows.scale.y = full; bellowsTop.position.y = F + .05 + full; d.root.position.y = F + .11 + full + jump; if (d.last > u) { flare = Math.max(flare, .45 + (d.busy > 0 ? .5 : 0)); cue('bellows', d.root.position, d.busy > 0 ? 1.4 : 1); air.embers(p0.set(L.FURNACE.x, L.FURNACE.mouth + .3, L.FURNACE.front + .2), d.busy > 0 ? 12 : 3); } d.last = u;
      const fly = Math.sin(inAir * Math.PI); d.body.scale.y = 1 - .13 * press; d.arms.forEach((a, i) => d.reach(i, p0.set((i ? 1 : -1) * (.24 + .06 * fly), .4 + .3 * fly, .08))); d.legs.forEach((l, i) => { l.rotation.x = (i ? -.5 : .4) * fly; }); d.top.rotation.x = -.12 * fly; }); jumper.last = 0;

    // turns the wheel that tips the ladle
    const tipping = worker({head: 'long', coat: '#46646e', hat: '#5b4a7a', hair: '#d8d0c0', apron: '#5a3f2b', goggles: true, h: .86, x: L.LADLE.x + 1.04, y: F + .7, z: L.LADLE.z, yaw: -Math.PI / 2}, d => {
      const a = tipper.rotation.x; for (const i of [0, 1]) { const q = a + (i ? 0 : TAU * .4) + 1.2, y = Math.cos(q) * .26, z = Math.sin(q) * .26; d.grasp(i, p0.set(tipper.position.x + .1, tipper.position.y + y * .7, tipper.position.z + z)); } d.body.rotation.x = .12 + .1 * Math.sin(a * 2); d.body.rotation.z = .08 * Math.sin(a); d.look(p1.set(L.TABLE.x, F + .5, L.TABLE.z - .5), .8); });

    // takes the cooled piece out of its mould and lays it on the stand
    const caster = worker({head: 'long', coat: '#7a4a35', hat: '#4e6a4a', hair: '#8a5533', apron: '#4a3426', h: .84, x: -.46, y: F, z: -7.72, yaw: 1.4}, (d, dt) => {
      const u = fract(tw / PERIOD), take = during(u, .02, .22, .06), carry = during(u, .16, .42, .05), side = u > .2 && u < .5; steer(d, side ? .35 : 1.45, dt * 4); d.body.rotation.x = .1 + .25 * during(u, .06, .2, .05) + .2 * during(u, .32, .44, .04); pliers.position.set(.03, .33, .16 + .1 * take); pliers.rotation.set(.25 + .1 * carry, -.05, 0); d.hold(pliers, [.02, 0, .16], [-.02, 0, .02]); taken.visible = u > .14 && u < .42; taken.heat = .42; if (u > .55) { d.look(p1.set(L.LADLE.x, L.LADLE.y, L.LADLE.z), .9); } });
    const pliers = caster.tool('tongs'), taken = at('casting', 0, 0, .43, pliers);

    // two smiths: one turns the iron under the hammer, the other cools it in the tub
    const smith = worker({head: 'short', coat: '#6e3a2c', hat: '#3f4a55', hair: '#5d4030', apron: '#3f2d22', goggles: true, h: .9, x: 2.06, y: F, z: -7.62, yaw: 1.62}, d => { const h = hammers[0], up = clamp(h.lift * 3, 0, 1); grip.position.set(.02, .5, .2); grip.rotation.set(.02, 0, Math.sin(tw * .9) * .5 * up); d.hold(grip, [.02, 0, .16], [-.02, 0, .0]); d.body.rotation.x = .1; d.body.position.y = -.012 * (h.fall > 0 ? 1 : 0); d.top.rotation.x = .18; });
    const grip = smith.tool('tongs');
    const cooler = worker({head: 'long', coat: '#4d6452', hat: '#8a5a2c', hair: '#c9c0b0', apron: '#4b3527', h: .86, x: 4.25, y: F, z: -7.45, yaw: -1.7}, (d, dt) => { const u = fract(tw / 11 + .3), go = during(u, .3, .78, .07), dip = during(u, .4, .62, .05); steer(d, go > .5 ? -.42 : -1.85, dt * 4); dipping.position.set(0, .48 - .16 * dip, .2); dipping.rotation.set(.1 + .85 * dip, 0, 0); d.hold(dipping, [.02, 0, .16], [-.02, 0, .0]); d.body.rotation.x = .1 + .3 * dip; rod.visible = go > .3; hammers[1].plate.visible = go < .3; rod.heat = lerp(.75, .12, sstep(.42, .56, u)); if (u > .43 && u < .58) { if (d.last <= .43) cue('hiss', p1.set(3.95, F + .4, -6.75)); air.steam(p1.set(3.95, F + .42, -6.75), 1, {up: 1.1, spread: .3, size: .16, life: 1.7, a: .4}); } if (d.last > .3 && u >= .74 && d.last < .74) hammers[1].hot = 1; d.last = u; }); cooler.last = 0;
    const dipping = cooler.tool('tongs'), rod = at('plate', 0, 0, .43, dipping); rod.scale.setScalar(.8);

    // the glassblower: a glowing lump out of the kiln, breath by breath a bubble, clear when it has cooled
    const kiln = V(L.KILN.x + Math.sin(L.KILN.yaw) * .56, L.KILN.port, L.KILN.z + Math.cos(L.KILN.yaw) * .56), blower = worker({near: true, head: 'short', coat: '#a08a5e', hat: '#3d6472', hair: '#c4703a', apron: '#6b4c33', h: .9, x: -1.95, y: L.DECK.y, z: -5.42, yaw: -2.2}, (d, dt) => {
      const u = fract(tw / 12), inKiln = u < .22 || u > .97, blow = during(u, .32, .78, .05), show = sstep(.24, .32, u); steer(d, inKiln ? -2.18 : .62, dt * 3.5); if (d.last > u) { bubbleTint = nextTint; d.big = wantBig; wantBig = 0; } d.last = u;
      const puff = .5 + .5 * Math.sin(tw * 3.2); straw.position.set(.0, lerp(.5, .565, show), lerp(.05, .16, show)); straw.rotation.set(lerp(.0, -.1, show) + .06 * Math.sin(tw * .8), 0, tw * 2.4); d.reach(0, p0.set(-.035, straw.position.y - .03, .3)); d.reach(1, p0.set(.05, straw.position.y - .06 + .02 * Math.sin(tw * 2.4), .24)); d.body.rotation.x = inKiln ? .12 : -.04 * blow * puff; d.top.rotation.x = -.04; d.body.scale.z = 1 + .05 * blow * puff;
      const size = u < .97 && u > .1 ? lerp(.04, d.big ? .235 : .13, sstep(.3, .8, u) ** .8) * (1 + .03 * blow * puff) : .001, cool = sstep(.36, .82, u); bubble.scale.set(size * .92, size * .92, size * (1.12 - .1 * cool)); bubble.position.z = .95 + size * .9; bubble.heat = lerp(.92, 0, cool); bubble.tint.set('#fff0dc').lerp(C1.set(TINTS[bubbleTint]), cool); lump.visible = u > .08 && u < .5; lump.scale.setScalar(.035); lump.heat = lerp(1, .1, sstep(.15, .5, u)); lump.position.z = .95; if (u > .3 && Math.sin(tw * 3.2) > .98 && t - (d.puffed || 0) > .8) { d.puffed = t; cue('blow', d.root.position); }
      if (u > .84 && u < .9) d.look(eye, .7); }); blower.last = 0; const C1 = new THREE.Color();
    const straw = blower.tool('straw'), bubble = part('blob', straw), lump = part('melt', straw);
    const carrier = worker({near: true, head: 'plaits', coat: '#7d5a6a', hat: '#b07a35', hair: '#caa45a', apron: '#d6c7a4', h: .8, x: -1.55, y: L.DECK.y, z: -6.05, yaw: -.6}, (d, dt) => { const u = fract(tw / 12 + .06), out = sstep(.02, .3, u) - sstep(.6, .86, u), walk = (u > .02 && u < .3) || (u > .6 && u < .86); d.root.position.set(lerp(-1.55, -2.55, out), L.DECK.y, lerp(-6.15, -4.98, out)); steer(d, u > .02 && u < .42 ? -.75 : u < .6 ? -1.6 : 2.4, dt * 5); if (walk) d.walk(tw * 8, .6); const has = u < .45; cupInHand.visible = has; cupInHand.tint.set(TINTS[bubbleTint]); cupInHand.position.set(0, .38, .23); d.reach(0, p0.set(-.055, .42, .22)); d.reach(1, p0.set(.055, .42, .22)); if (!has) { d.reach(0, p0.set(-.2, .25, .1)); d.reach(1, p0.set(.2, .25, .1)); } });
    const cupInHand = part('glass', carrier.body);

    // at the bench, close to the window: one puts the lantern together, one lights it
    const fitter = worker({near: true, head: 'long', coat: '#3f5f73', hat: '#9c3528', hair: '#ece6da', apron: '#7a5638', h: .9, x: L.FITTER[0], y: L.FITTER[1], z: L.FITTER[2], yaw: -.42}, d => {
      const u = fract(travel / pitch), bring = sstep(.08, .26, u), glass = sstep(.36, .52, u), knock = during(u, .56, .92, .04), beat = fract(tw * 1.7), blow = beat < .55 ? sstep(0, .5, beat) : 1 - sstep(.55, .66, beat); along(0, p2); const by = p2.y + .015 - .02;
      bench.frame.visible = u > .08; bench.frame.position.set(lerp(p2.x + .45, p2.x, bring), by + .12 * Math.sin(bring * Math.PI), p2.z); bench.frame.rotation.y = tw * .25 * knock; bench.pane.visible = u > .5; bench.pane.position.copy(bench.frame.position); bench.pane.rotation.copy(bench.frame.rotation); bench.pane.tint.set(TINTS[bubbleTint]);
      bench.glass.visible = u > .3 && u <= .5; bench.glass.position.set(lerp(p2.x + .4, p2.x, glass), by - .28 + .3 * Math.sin(glass * Math.PI), p2.z); bench.glass.tint.set(TINTS[bubbleTint]);
      d.body.rotation.x = .16; d.body.rotation.y = -.2 * bring * (1 - knock) + .1 * knock; d.top.rotation.x = .16; mallet.visible = u > .54; if (u < .3) { d.grasp(0, p0.copy(bench.frame.position).add(p1.set(-.1, -.12, -.03))); d.grasp(1, p0.copy(bench.frame.position).add(p1.set(.1, -.12, -.03))); } else if (u < .54) { d.grasp(0, p0.set(p2.x - .09, by - .16, p2.z)); d.grasp(1, p0.copy(bench.glass.position).add(p1.set(.05, .08, -.02))); }
      else { d.grasp(0, p0.set(p2.x - .1, by - .14, p2.z - .02)); mallet.position.set(.2, .52 + .12 * blow * knock, .2); mallet.rotation.set(.5 - .95 * blow * knock, -.55, 0); d.hold(mallet, null, [0, 0, -.02]); if (d.last < .6 && beat >= .6 && knock > .5) cue('tap', p2); } d.last = beat; }); fitter.last = 0;
    const mallet = fitter.tool('mallet'), litU = pitch * .52, litP = along(litU, V());
    const lighter = worker({near: true, head: 'plaits', coat: '#8a4a3a', hat: '#4d6b45', hair: '#a5562c', h: .84, x: L.LIGHTER[0], y: L.LIGHTER[1], z: L.LIGHTER[2], yaw: .55}, d => { const u = fract(travel / pitch), k = during(u, .34, .66, .1); taper.position.set(lerp(.24, .16, k), lerp(.42, .5, k), .2); root.updateMatrixWorld(); if (k > .02) { d.root.updateWorldMatrix(true, true); d.body.worldToLocal(p0.copy(litP).setY(litP.y - .21)); p0.sub(taper.position); taper.rotation.set(-Math.atan2(p0.y, Math.hypot(p0.x, p0.z)) * k - .55 * (1 - k), Math.atan2(p0.x, p0.z) * k, 0, 'YXZ'); } else taper.rotation.set(-.55, 0, 0, 'YXZ'); d.hold(taper, null, [0, 0, 0]); spark.position.set(0, 0, .47); spark.scale.setScalar(.55 + .1 * Math.sin(t * 17)); d.look(litP, .8); d.body.rotation.x = .08 * k; });
    const taper = lighter.tool('taper'), spark = part('flame', taper);

    // on the galleries: one sweeps, one watches over everything with her board; below, one oils the great wheels
    const gl = (g, u, q = .9) => L.on(lerp(...g.a, u), q, g.y), sweeper = worker({head: 'short', coat: '#6c6a4a', hat: '#a04a35', hair: '#e2dccd', h: .8, y: L.LEFT.y}, (d, dt) => { const q = fract(tw * .035), u = q < .5 ? q * 2 : 2 - q * 2, a = gl(L.LEFT, lerp(.12, .86, u)), b = gl(L.LEFT, lerp(.12, .86, u) + (q < .5 ? .02 : -.02)); d.root.position.set(...a); steer(d, Math.atan2(b[0] - a[0], b[2] - a[2]), dt * 4); d.walk(tw * 4.5, .4); const s = Math.sin(tw * 3.2); besom.position.set(.05 + .06 * s, .36, .2); besom.rotation.set(-.35, 0, .35 * s); d.hold(besom, [0, .2, 0], [0, -.02, 0]); d.body.rotation.y = .2 * s; if (d.last < 0 && s >= 0) cue('sweep', d.root.position); d.last = s; }); const besom = sweeper.tool('broom'); sweeper.last = 0;
    const foreman = worker({head: 'plaits', coat: '#40586a', hat: '#c39a3e', hair: '#5b3d2a', h: .88, y: L.RIGHT.y}, (d, dt) => { const a = gl(L.RIGHT, .55, .86); d.root.position.set(...a); steer(d, L.inward(lerp(...L.RIGHT.a, .55)) - .25, dt * 4); const u = fract(tw / 7); board.position.set(-.05, .37, .2); board.rotation.set(-.7, .1, 0); d.reach(0, p0.set(-.13, .34, .2)); const write = during(u, .3, .75, .08), pull = ring > 0 ? 1 : 0; d.reach(1, pull ? p0.set(.2, .6, .12) : p0.set(.03 + .03 * Math.sin(t * 11) * write, lerp(.22, .4, write), lerp(.14, .23, write))); d.top.rotation.x = .1 + .22 * write; d.top.rotation.y = (1 - write) * Math.sin(t * .8) * .7; }); const board = foreman.tool('board');
    const oiler = worker({head: 'long', coat: '#5a5f3c', hat: '#6b3f5a', hair: '#a9764a', beard: 1, h: .85, x: -2.0, y: F, z: -7.72, yaw: Math.PI - .35}, (d) => { const u = fract(tw / 6.5), k = during(u, .2, .72, .1); d.body.position.y = .02 * k; can.position.set(.16, lerp(.3, .66, k), .18); can.rotation.set(.35 * k * (.6 + .4 * Math.sin(tw * 5)), 0, 0); d.hold(can, null, [0, .01, -.06]); d.look(p1.set(B.x, B.y, B.z), k); d.reach(0, p0.set(-.2, .3, .1)); }); const can = oiler.tool('oilcan');

    // the cart: full out of the tunnel, tipped, and back with a stowaway
    const rail = new THREE.CatmullRomCurve3(L.RAIL.map(([x, z]) => V(x, F + .11, z))), pusher = worker({head: 'long', coat: '#7a5a2e', hat: '#4a6a86', hair: '#6e4a30', h: .84}, (d) => { const u = fract(tw / CART), out = u < .5, s = out ? sstep(.0, 1, u / .36) : 1 - sstep(0, 1, (u - .56) / .34), moving = out ? u < .355 : u > .565 && u < .895, tip = during(u, .38, .5, .035); rail.getPointAt(clamp(lerp(.0, 1, s), 0, 1), cart.position); rail.getTangentAt(clamp(s, 0, 1), p1); cart.rotation.y = Math.atan2(p1.x, p1.z); tray.rotation.x = .95 * tip; tray.position.set(0, .1 * tip, .16 * tip); load.visible = u < .425; if (d.last < .42 && u >= .42) { cue('tip', cart.position); air.steam(p0.set(L.HOPPER.x, F + .5, L.HOPPER.z), 7, {tone: [.42, .33, .25], size: .16, spread: .4, up: .35, a: .3, life: 1.2}); } d.last = u;
      const roll = s * rail.getLength() / .1; rolls.forEach(w => { w.rotation.x = roll; }); if (moving) { if (t - d.clack > .32) { d.clack = t; cue('rail', cart.position, .6); } } d.root.position.copy(cart.position).addScaledVector(p1, -.72).setY(F + .02); d.root.rotation.y = cart.rotation.y; if (moving) d.walk(roll * .72, .8); d.body.rotation.x = moving ? (out ? .24 : -.12) : .05; const c = Math.cos(cart.rotation.y), n = Math.sin(cart.rotation.y); for (const i of [0, 1]) d.grasp(i, p0.set(cart.position.x - n * .5 + c * (i ? -.14 : .14), F + .11 + .6 + .3 * tip, cart.position.z - c * .5 - n * (i ? -.14 : .14))); }); pusher.last = 0; pusher.clack = 0;
    const rider = worker({head: 'kid', h: .58, coat: '#4f7a72', hat: '#c0682f', hair: '#d9b266', trousers: '#6b5138', parent: tray, y: .2, z: .02}, d => { const u = fract(tw / CART), in0 = u > .54 && u < .95 || d.busy > 0; d.root.visible = in0; const up = sstep(.54, .6, u) + (d.busy > 0 ? 1 : 0); d.root.position.y = lerp(-.05, .2, clamp(up, 0, 1)); d.root.rotation.y = Math.PI * .75 - cart.rotation.y; d.sit(); d.arms.forEach((a, i) => d.reach(i, p0.set((i ? 1 : -1) * .26, .62 + .08 * Math.sin(t * 9 + i), .05))); d.top.rotation.z = .1 * Math.sin(t * 5); });
    // two carry a new pipe through the hall, past the window
    const pipe = part('pipe'), bearers = [0, 1].map(i => worker({near: true, head: i ? 'short' : 'plaits', coat: i ? '#6a4b63' : '#3f6b5a', hat: i ? '#c08a34' : '#a33c2e', hair: i ? '#4d3525' : '#d9bd7a', h: i ? .84 : .8, y: F}, (d, dt) => { const u = fract(tw / 34), go = u < .42 ? u / .42 : u < .5 ? 1 : u < .92 ? 1 - (u - .5) / .42 : 0, moving = u < .42 || u > .5 && u < .92, back = u >= .5 && u < .96, dir = back ? -1 : 1, x = lerp(-6.4, 6.2, go), px = x + (i ? .62 : -.62); d.root.visible = Math.abs(px) < 5.6; d.root.position.set(px, F, pathZ(px)); const w = Math.atan2(dir, (pathZ(px + .1 * dir) - pathZ(px)) * 10); d.root.rotation.y = moving || d.root.visible ? w : d.root.rotation.y; d.walk(tw * 6.4 + i * 1.1, .75); d.arms.forEach((a, k) => { if (a.side * dir < 0) d.reach(k, p0.set(a.side * .2, .56, .06)); }); if (!i) { pipe.visible = !back; pipe.position.set(x, F + .62 + Math.abs(Math.sin(tw * 6.4)) * .02, (pathZ(px) + pathZ(px + 1.24)) / 2 - .16); pipe.rotation.set(0, -Math.atan2(pathZ(px + 1.24) - pathZ(px), 1.24), 0); } }));
    // his night's work is done
    const sleeper = worker({head: 'long', h: .72, coat: '#4a6a6e', hat: '#b0602f', hair: '#e8e0d0', parent: cradle}, () => {}); sleeper.root.position.set(-.38, -.2, 0); sleeper.root.quaternion.setFromAxisAngle(V(0, 0, 1), -Math.PI / 2 + .1).multiply(q0.setFromAxisAngle(V(0, 1, 0), -Math.PI / 2)); sleeper.sleeps = true;
    // one has a break on a barrel, with a hot mug
    const resting = worker({head: 'short', coat: '#8c6a3a', hat: '#5a6e48', hair: '#d8cfbc', h: .82, x: 3.95, y: F + .38, z: -4.95, yaw: -.75}, d => { d.sit(); const u = fract(tw / 8), k = during(u, .3, .55, .08); mug.position.set(.08 - .06 * k, lerp(.36, .54, k), lerp(.24, .19, k)); mug.rotation.x = -.7 * k; d.hold(mug, null, [.05, 0, 0]); d.reach(0, p0.set(-.15, .22, .2)); d.top.rotation.x = -.2 * k; if (fract(tw * .7) < .03) air.steam(p1.copy(d.root.position).add(p2.set(-.1, .4, .2)), 1, {size: .05, grow: .12, a: .18, up: .25, spread: .02}); }); const mug = resting.tool('mug');

    W.seal();

    /* ---- what a finger does ---- */
    const busy = (d, s = 4) => { d.busy = s; };
    taps.push(
      ['fire', V(L.FURNACE.x, L.FURNACE.mouth + .5, L.FURNACE.front), .85, () => { flare = 2.2; busy(jumper, 5); air.embers(p0.set(L.FURNACE.x, L.FURNACE.mouth + .35, L.FURNACE.front + .2), 34); cue('roar', p0); }],
      ['ladle', V(L.LADLE.x, L.LADLE.y - .1, L.LADLE.z + .5), .62, () => { if (!extraPour) extraPour = .001; }],
      ['hammers', V(3.15, F + .75, -8), .8, () => { fastHammer = 4; }],
      ['wheel', V(L.WHEEL.x, L.WHEEL.y, L.WHEEL.z), 1.35, () => { rush = 7; cue('sluice', p0.set(L.WHEEL.x, L.WHEEL.y + 1.6, L.WHEEL.z)); }],
      ['gears', V(-1.75, .5, -8.3), 1.0, () => { rush = 7; cue('sluice', p0.set(L.WHEEL.x, L.WHEEL.y + 1.6, L.WHEEL.z)); }],
      ['glass', V(-2.35, L.DECK.y + .65, -5.6), .95, () => { nextTint = (nextTint + 1) % 4; wantBig = 1; const u = fract(tw / 12); if (u > .3 && u < .8) { bubbleTint = nextTint; blower.big = 1; } cue('blow', p0.set(-2, L.DECK.y, -5.4)); }],
      ['bell', bell.position.clone(), .5, () => { ring = 3.2; cue('bell', bell.position); for (const d of dwarfs) if (!d.sleeps) d.wave = 3.4; }],
      ['cart', cart.position, .7, () => { busy(rider, 4); cue('giggle', cart.position); }],
      ['bench', V(1.9, -.4, -3.3), .42, () => { rush = Math.max(rush, 5); }]);

    let hatFire = .9;
    return (dt, time, reduced, dusk) => {
      t = time; const fast = 1 + 1.1 * clamp(rush, 0, 1); rush = Math.max(0, rush - dt); const dw = dt * fast; tw += dw; travel += dw / PERIOD * pitch; fastHammer = Math.max(0, fastHammer - dt); ring = Math.max(0, ring - dt); for (const d of dwarfs) d.busy = Math.max(0, d.busy - dt);
      /* wheels: each turns the next, tooth in gap */
      turn += dw * .95 * (1 + (fastHammer > 0 ? 1.0 : 0)); wheel.rotation.z = -turn; const phase = (from, to, th) => { const pA = (to.turn - th) * from.n / TAU; return to.turn + Math.PI - (.5 - pA) * TAU / to.n; }; gearB.rotation.z = phase(A, B, -turn); gearG.rotation.z = phase(B, G, gearB.rotation.z); const g = gearG.rotation.z; upright.rotation.y = g; shaft.rotation.x = g; const ca = g * .312 / .272; cams.rotation.x = ca; liftwheel.rotation.x = g * .5; light.uBelt.value = -g * .312 / .5;
      buckets.forEach((b, k) => { const u = fract(-g * .5 * .2 / (2 * (L.LIFT.top - F)) * -1 + k / buckets.length), h = L.LIFT.top - F - .1, up = u < .47, y = up ? u / .47 : u < .5 ? 1 : u < .97 ? 1 - (u - .5) / .47 : 0; b.position.set(L.LIFT.x, F + .1 + y * h, L.LIFT.z + (up ? .22 : u < .5 ? lerp(.22, -.1, (u - .47) / .03) : u < .97 ? -.1 : lerp(-.1, .22, (u - .97) / .03))); b.rotation.x = up ? 0 : u < .5 ? (u - .47) / .03 * -2.6 : u < .97 ? -Math.PI : -Math.PI - (u - .97) / .03 * Math.PI; });
      /* hammers: a cam presses the tail down, slips off, and the head falls */
      hammers.forEach((h, i) => { const c = ca * -1 + (h.phase ? Math.PI / 2 : 0); let a = fract(c / Math.PI + .5) * Math.PI - Math.PI / 2; const REST = .137, tipY = L.CAM.y - .345 * Math.cos(a), want = a < .42 ? Math.max(0, (F + 1.09 - tipY) / h.tail) : 0; if (want >= h.lift - .002) { h.lift = want; h.fall = 0; } else { h.fall += dt * 26; h.lift = Math.max(want, h.lift - h.fall * dt); } if (h.was > .03 && h.lift <= .005) { h.lift = 0; h.hot = Math.max(.18, h.hot - .05); if (h.plate.visible) { air.sparks(p0.set(h.x, h.anvil + .05, h.z + h.head), 7 + Math.round(16 * h.hot), {out: 1.7, up: 1.7, life: .55, hot: .5 + .5 * h.hot}); flash = Math.max(flash, h.hot); } cue('hammer', p0.set(h.x, h.anvil, h.z + h.head), i ? .9 : 1); } h.was = h.lift; h.o.rotation.x = REST - h.lift; h.plate.heat = h.hot; h.plate.rotation.y = Math.sin(tw * .9 + i) * .5; });
      if (hammers[0].hot < .25) hammers[0].reheat = 1; if (hammers[0].reheat) { hammers[0].hot += dt * .8; if (hammers[0].hot >= 1) hammers[0].reheat = 0; }
      /* the ladle fills from the gutter, tips over the mould below its lip, and the table goes on by one */
      const u = fract(tw / PERIOD), n = Math.floor(tw / PERIOD); if (extraPour) { extraPour += dt / 3.2; if (extraPour > 1) extraPour = 0; } const e = extraPour ? during(extraPour, .02, .98, .28) : 0, tip = Math.max(during(u, .26, .66, .1), e), pouring = extraPour ? extraPour > .28 && extraPour < .74 : u > POUR[0] && u < POUR[1], level = clamp(sstep(.7, 1, u) + 1 - sstep(.36, .6, u), 0, 1);
      ladle.rotation.x = .98 * tip; tipper.rotation.x = tip * 5; melt.heat = .95; melt.position.y = lerp(-.02, .17, level); melt.rotation.x = -.98 * tip * .8; const lip = p0.set(L.LADLE.x, L.LADLE.y + .05 + .26 * Math.cos(ladle.rotation.x) - .34 * Math.sin(ladle.rotation.x), L.LADLE.z + .34 * Math.cos(ladle.rotation.x) + .26 * Math.sin(ladle.rotation.x)); const goal = L.TABLE.y + .08; stream.visible = pouring && tip > .9; stream.heat = 1; stream.position.copy(lip).setY(lip.y + .02); stream.scale.set(.8 + .1 * Math.sin(t * 31), lip.y - goal, .8 + .1 * Math.sin(t * 27)); gutter.visible = u > .7 || u < .12; gutter.heat = 1; gutter.position.set(L.LADLE.x, F + .96, -9.42); gutter.rotation.x = 0; gutter.scale.set(.75, .96 - 1.12 + .3, .75);
      if (stream.visible) { if (R() < dt * 34) air.sparks(p1.set(L.LADLE.x, goal + .03, L.TABLE.z - L.TABLE.r * .7), 2, {out: 1.0, up: 1.6, life: .5}); if (R() < dt * 5) air.steam(p1.set(L.LADLE.x, goal + .1, L.TABLE.z - .6), 1, {size: .16, a: .16, tone: [.9, .6, .35], up: .6}); if (!pourNow) cue('pour', p1.set(L.LADLE.x, goal, L.TABLE.z - .6)); pourNow = 1; } else pourNow = 0;
      tableAt = n + sstep(.74, .94, u); table.rotation.y = -tableAt * TAU / L.TABLE.moulds + Math.PI; casts.forEach((c, k) => { const age = ((n - k) % 8 + 8) % 8, fresh = age === 0; c.visible = fresh ? u > .38 : age < 6 || age === 6 && u < .14; const s = fresh ? u - .4 : age - .4 + u; c.heat = clamp(1.02 - s * .19, 0, 1); });
      /* the chain */
      hooks.forEach(h => { const q = fract(travel + h.k * pitch), was = h.was; h.was = q; along(q, h.o.position); along(q + .004, p1); const yaw = Math.atan2(p1.x - h.o.position.x, p1.z - h.o.position.z); h.o.rotation.y = yaw; if (q < was) { h.tint = bubbleTint; h.lit = 0; } if (q >= litU && was < litU && was < q) { h.lit = .01; flash = Math.max(flash, .4); cue('light', h.o.position); air.sparks(p1.copy(h.o.position).setY(h.o.position.y - .2), 5, {out: .35, up: .5, life: .4, size: .02}); }
        if (h.lit) h.lit = Math.min(1, h.lit + dt * 1.6); const show = q < hatchU; h.frame.visible = h.pane.visible = show; h.flame.visible = show && h.lit > 0; h.flame.scale.set(1, .9 + .12 * Math.sin(t * 11 + h.k * 2), 1).multiplyScalar(h.lit || .01); h.pane.tint.set(TINTS[h.tint]); h.v += (-h.a * 26 - h.v * .9) * dt + (h.kick ? h.kick : 0); h.kick = 0; h.a += h.v * dt; h.swing.rotation.set(h.a + (reduced ? 0 : .045 * Math.sin(t * 1.7 + h.k)), 0, reduced ? 0 : .035 * Math.sin(t * 1.3 + h.k * 2)); });
      wash.forEach((o, i) => { o.rotation.x = reduced ? 0 : Math.sin(t * 1.3 + i * 1.1) * .1; }); cradle.rotation.x = reduced ? 0 : Math.sin(t * 1.1) * .13; bell.rotation.x = ring > 0 ? Math.sin(ring * 9) * .5 * Math.min(1, ring) : 0;
      /* the fires breathe with the bellows; the day comes from outside */
      flare = Math.max(0, flare - dt * 1.3); flash = Math.max(0, flash - dt * 6); hatFire += (.86 + .1 * Math.sin(t * 9.1) * Math.sin(t * 5.3) + .06 * Math.sin(t * 17.7) + .34 * Math.min(1.6, flare) + (stream.visible ? .14 : 0) + .2 * flash - hatFire) * Math.min(1, dt * 14); light.uK.value.set((reduced ? 1 : .97 + .03 * Math.sin(t * 7.3)) * .74, reduced ? .95 : hatFire, 1 - .86 * dusk); light.uGlow.value = 2.9 + .9 * (hatFire - .9);
      /* the dwarfs */
      dwarfs.forEach((d, i) => { d.rest(); if (d.sleeps) { d.turnOver = Math.max(0, (d.turnOver || 0) - dt / 2.4); d.body.rotation.z = .5 * Math.sin(Math.PI * sstep(0, 1, d.turnOver)); d.body.scale.z = 1 + (reduced ? 0 : .04 * Math.sin(t * 1.6)); d.face(dt, t, reduced, true); d.arms.forEach((a, k) => d.reach(k, p0.set((k ? 1 : -1) * .06, .3, .2))); return; } d.act(d, dw); const from = 2.8 + (i * 5 % dwarfs.length) * .34, first = open > from && open < from + 3 && i % 2 === 0; d.wave = Math.max(0, d.wave - dt); d.notice += ((first || d.wave > 0 ? 1 : 0) - d.notice) * Math.min(1, dt * 5); if (d.notice > .01 && d.root.visible) d.greet(reduced ? 0 : t + i, eye, d.notice); d.face(dt, t, reduced); });
      /* halos: every flame has one; they show what is hot */
      let k = 0; const f = (q, i) => reduced ? q : q * (.93 + .07 * Math.sin(t * (6 + i % 5) + i * 2.1)); for (const [i, l] of L.LAMPS.entries()) air.halo(k++, p1.set(l[0], l[1] + .01, l[2] + .02), .62, 1, .62, .26, f(.62, i)); air.halo(k++, p1.set(L.FURNACE.x, L.FURNACE.mouth + .38, L.FURNACE.front + .25), 2.5, 1, .42, .12, .34 * hatFire); air.halo(k++, kiln, .75, 1, .5, .18, .4 * hatFire); air.halo(k++, p1.copy(ladle.position).setY(ladle.position.y + .2), .95, 1, .55, .2, .3 * (1 - .4 * tip)); air.halo(k++, p1.set(L.LADLE.x, goal + .1, L.TABLE.z - .55), 1.0, 1, .6, .22, stream.visible ? .75 : 0); for (const h of hammers) air.halo(k++, p1.set(h.x, h.anvil + .06, h.z + h.head + .05), .6 + .7 * flash, 1, .55, .2, h.plate.visible ? h.hot * .35 + flash * .4 : 0); spark.getWorldPosition(p1); air.halo(k++, p1, .22, 1, .7, .3, .6);
      for (const h of hooks) { const q = h.o.position; const c = C2.set(TINTS[h.tint]); air.halo(k++, p1.set(q.x, q.y - .22, q.z + .03), .72, lerp(1, c.r, .4), lerp(.66, c.g, .4), lerp(.3, c.b, .4), h.flame.visible ? f(.72, h.k) * h.lit : 0); }
      if (!reduced) { if (R() < dt * 9) air.spray(p1.set(L.WHEEL.x + 1.5, F + .28, L.WHEEL.z + .1), 2); if (R() < dt * .8) air.steam(p1.set(L.FURNACE.x + 1.1, F + 1.95, L.FURNACE.z + .6), 3, {up: .5, size: .1, a: .2, way: [.5, 0, .3], life: 1.4}); if (R() < dt * 2) air.embers(p1.set(L.FURNACE.x, L.FURNACE.mouth + .3, L.FURNACE.front + .2), 1); if (R() < dt * 3) air.steam(p1.set(L.KILN.x, F + 2.1, L.KILN.z), 1, {up: .55, size: .1, grow: .3, a: .12, tone: [.5, .42, .36], life: 2.6}); }
      air.update(dt); air.flames.uTime.value = reduced ? 1 : t; air.flames.uHot.value = hatFire; air.shaft.material.uniforms.uTime.value = reduced ? 0 : t; air.shaft.material.uniforms.uDay.value = 1 - .85 * dusk; air.water.material.uniforms.uTime.value = reduced ? 0 : turn * 1.05; W.settle();
    };
    function R() { return Math.random(); }
  }
  const C2 = new THREE.Color(); let fovNow = 42;

  return {
    group, y: ROOM_Y, still: true, dwarfs, facing: Math.PI, mouth: {x: cx - 1.28, z: cz + .85}, hall: {x: cx - 1.28, z: cz + .85}, sunk: .42, doorAt: V(cx, ROOM_Y - 5, cz + 3), gazeAt: V(cx, ROOM_Y + 1.2, cz - 2.4), view, centred: true, get ready() { return !!step; }, get works() { return works; }, taps,
    inside: () => true,
    /** How much of the works one hears (0 … 1): more, the closer he leans to the window. */
    get loud() { return step ? .45 * sstep(0, 1.2, open) + .55 * sstep(1.5, 5, open) : 0; },
    /** He has come to the window: nobody has noticed him yet. */
    begin() { open = 0; free = rest = yaw = pitch = 0; for (const d of dwarfs) d.notice = d.wave = 0; },
    /** The camera: first over his shoulder, then he leans in until the works fill the picture, and looks about. */
    look(aspect, fov, zoom, reduced) {
      fovNow = fov; narrow = aspect < 1; const k = reduced ? (open > 1 ? 1 : 0) : sstep(1.5, 5.2, open), q = 1 - free, wide = narrow ? .27 : .09, far = Math.max(view.back, view.fit / (Math.tan(fov * Math.PI / 360) * aspect)), idle = reduced ? 0 : wide * Math.sin((open - 5) * .23) * sstep(5, 9, open); yaw = lerp(yaw, turned * free + idle * q, .08); pitch = lerp(pitch, raised * free, .08);
      const out = clamp((zoom - 1) / .25, 0, 1) * k, m = k * (1 - out), near = lerp(2.35, 1.5, clamp((1 - zoom) / .22, 0, 1)); view.eye.at.set(-yaw * 2.1 * m, lerp(2.05, 1.86 - pitch * 1.4, m), lerp(far, near, m)); view.eye.to.set(view.eye.at.x + Math.sin(yaw * m) * 8, lerp(1.45, 1.86 - 8 * (narrow ? .2 : .235) + pitch * 8, m), lerp(-3, view.eye.at.z - 8, m)); return view.eye;
    },
    /** The finger moves the look: shares of the picture's width and height. */
    lean(dx, dy) { if (free < .5) { turned = yaw; raised = pitch; } free = 1; rest = 9; const w = narrow ? .4 : .2; turned = clamp(turned - dx * (narrow ? .55 : .5), -w, w); raised = clamp(raised + dy * .35, -.12, .12); },
    /** A tap, as a ray: a dwarf waves, a lantern swings, a machine shows what it can do; false: beside the window, he goes on. */
    poke(ray) {
      const k = (cz - ray.origin.z) / ray.direction.z, x = ray.origin.x + ray.direction.x * k - cx, y = ray.origin.y + ray.direction.y * k - ROOM_Y; if (Math.hypot(x, y - EYE) > HOLE + .1) return false; if (!step) return true;
      let best = null, score = 1; const near = (p, r, f, k = 1) => { const q = ray.distanceToPoint(local.copy(p).add(group.position)) / r * k; if (q < score) { score = q; best = f; } };
      for (const d of dwarfs) { if (!d.root.visible) continue; d.root.getWorldPosition(local); const p = local.clone(); p.y += .45 * d.h; near(p, .36, () => { if (d.sleeps) { d.turnOver = 1; cue('snore', p.sub(group.position)); return; } d.wave = 3.2; cue('hello', p.sub(group.position)); }, .8); }
      works.root.traverse(o => { if (o.piece !== 'lanternframe' || !o.visible || o.parent === works.root) return; o.getWorldPosition(local); const p = local.clone(); p.y -= .22; near(p, .22, () => { swingAt(o); cue('chime', p.sub(group.position)); }, .8); });
      for (const [, p, r, f] of taps) near(p, r, f); best?.(); return true;
    },
    update(dt, time, fox, reduced, dusk = 0) {
      open += dt; if (rest > 0) rest -= dt; else free = Math.max(0, free - dt * .3); win.front.material.color.copy(DAY).lerp(DUSK, dusk); if (!step) return; if (!mirrored && renderer && scene) { mirrored = true; works.mirror(renderer, scene); } step(Math.min(dt, .1), time, reduced, dusk);
    },
  };
  function swingAt(frame) { frame.parent.userData.kick(); }
}
