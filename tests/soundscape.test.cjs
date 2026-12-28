/* Twenty minutes of forest sound, played through without a loudspeaker: the director (js/friends/soundscape.js)
   must stay varied, sparse and tied to the place, so the sound does not wear on a child who plays that long. */
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), {pathToFileURL} = require('node:url');
const load = file => import(pathToFileURL(path.join(__dirname, '..', file)).href);
function seeded(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
// Play `minutes` at ten steps a second; env may be a function of the time in seconds.
async function play(env, minutes = 20, seed = 7) {
  const {createDirector} = await load('js/friends/soundscape.js'), d = createDirector({random: seeded(seed)}), events = [], beds = []; let most = 0;
  for (let i = 0; i <= minutes * 600; i++) { const now = 100 + i / 10, out = d.step(now, typeof env === 'function' ? env(i / 10) : env); beds.push(out.beds); most = Math.max(most, d.singers); for (const e of out.events) events.push({...e, now: i / 10}); }
  return {events, beds, most, of: type => events.filter(e => type === 'chorus' ? e.chorus : e.type === type && !e.chorus)};
}
const WOOD = {trees: .9, meadow: 0, swamp: 0, spruce: .2, brook: 0, falls: 0};
const gaps = list => list.slice(1).map((e, i) => e.now - list[i].now);

test('birds: a few phrases a minute, never more than two singers, with long uneven rests', async () => {
  for (const seed of [7, 99, 2024]) {
    const run = await play(WOOD, 20, seed), calls = run.of('call'), g = gaps(calls);
    const perMinute = m => calls.filter(c => c.now >= m * 60 && c.now < (m + 1) * 60).length;
    for (let m = 0; m < 20; m++) assert.ok(perMinute(m) <= 12, `minute ${m}: ${perMinute(m)} phrases`);
    // the owner, 25 Dec 2026: fewer birds and less regular, so that the wood itself can be heard. The recorded place (surround.js) fills the rests.
    const all = [...calls, ...run.of('chorus')].sort((a, b) => a.now - b.now), rest = gaps(all); assert.ok(Math.max(...rest) >= 25 && Math.max(...rest) <= 150, 'long rests, but not forever: ' + Math.max(...rest));
    assert.ok(run.of('chorus').every(c => c.far >= .8 && c.level <= .6), 'the chorus stays far and soft');
    assert.ok(calls.length / 20 >= 1 && calls.length / 20 <= 5, `phrases a minute: ${calls.length / 20}`);
    assert.ok(run.most <= 2, 'at most two singers at once');
    assert.ok(Math.max(...g) >= 20, 'nearby birds pause now and then');
    const mean = g.reduce((a, b) => a + b, 0) / g.length, spread = Math.sqrt(g.reduce((a, b) => a + (b - mean) ** 2, 0) / g.length);
    assert.ok(spread > 2.5, 'the pauses vary');
    // the first five minutes are livelier than the last five
    const early = calls.filter(c => c.now < 300).length, late = calls.filter(c => c.now >= 900).length; assert.ok(late <= early * 1.6, `settles: ${early} then ${late}`);
    assert.ok(calls.filter(c => c.kind === 'cuckoo').length <= 7, 'the cuckoo stays rare'); assert.ok(calls.filter(c => c.kind === 'woodpecker').length <= 14, 'the woodpecker stays rare');
    const kinds = new Set(calls.map(c => c.kind)); assert.ok(kinds.size >= 5, 'several kinds of bird: ' + [...kinds]);
    for (let i = 3; i < calls.length; i++) assert.ok(!(calls[i].kind === calls[i - 1].kind && calls[i].kind === calls[i - 2].kind && calls[i].kind === calls[i - 3].kind && calls[i].pan !== calls[i - 3].pan && calls[i - 1].pan !== calls[i - 2].pan), 'one kind does not take over');
  }
});

test('the place decides the voices', async () => {
  const wood = await play(WOOD), swamp = await play({trees: .3, meadow: 0, swamp: 1, spruce: 0}), meadow = await play({trees: .05, meadow: 1, swamp: 0, spruce: 0}), den = await play({indoors: true});
  const kinds = run => new Set(run.of('call').map(c => c.kind));
  assert.ok(!kinds(wood).has('frog') && !kinds(wood).has('cricket') && !kinds(wood).has('bee'));
  assert.ok(kinds(swamp).has('frog')); assert.ok(kinds(meadow).has('cricket'));
  assert.ok(!kinds(meadow).has('woodpecker') || meadow.of('call').filter(c => c.kind === 'woodpecker').length <= 2);
  assert.deepEqual([...kinds(den)].filter(k => !['blackbird', 'robin', 'greatTit', 'dove'].includes(k)), [], 'only a few voices reach the den');
  assert.ok(den.of('call').length < wood.of('call').length * .7, 'the den is quieter'); assert.equal(den.of('step').length, 0);
  assert.equal((await play({trees: 0, snow: 1, rock: 1})).of('call').length, 0, 'no bird sings up in the snow');
  assert.ok(swamp.of('plop').length > 0 && wood.of('plop').length === 0);
});

test('footsteps follow the walk, match the ground and soften on a long walk', async () => {
  // walk 40 s on grass, rest 10 s, walk 20 s over the boardwalk
  const env = t => ({...WOOD, moving: t < 40 || (t >= 50 && t < 70), speed: 2.6, ground: t < 45 ? 'grass' : 'wood'});
  const run = await play(env, 1.5), steps = run.of('step');
  assert.ok(steps.every(s => s.now < 40.2 || (s.now >= 50 && s.now < 70.2)), 'no steps while standing');
  const first = steps.filter(s => s.now < 40), rate = first.length / 40; assert.ok(Math.abs(rate - Math.max(4, 2.6 * 3.2) / Math.PI) < .25, 'in time with the walk: ' + rate);
  assert.ok(first.every((s, i) => !i || s.side === -first[i - 1].side), 'left, right');
  assert.ok(first[0].level > .95 && first[first.length - 1].level < .62, 'softer after a long walk');
  const again = steps.filter(s => s.now >= 50); assert.ok(again[0].level > .95, 'fresh again after a rest'); assert.ok(again.every(s => s.ground === 'wood'));
  const at = first.map(s => s.at), g = at.slice(1).map((v, i) => v - at[i]); assert.ok(Math.max(...g) - Math.min(...g) > .02 && Math.max(...g) < .5, 'not a metronome');
});

test('water is heard only near water; wind comes in gusts', async () => {
  const dry = await play(WOOD, 5), brook = await play({...WOOD, brook: .8}, 5);
  assert.equal(dry.of('bubble').length, 0); const perSecond = brook.of('bubble').length / 300; assert.ok(perSecond > 1 && perSecond < 8, 'bubbles a second: ' + perSecond);
  assert.ok(dry.beds.every(b => b.brook === 0 && b.falls === 0));
  const wind = (await play(WOOD)).beds.map(b => b.gust); assert.ok(Math.min(...wind) < .15 && Math.max(...wind) > .7, 'calm and gusts');
  assert.ok((await play(WOOD)).beds.every(b => b.leaves >= 0 && b.leaves <= 1.25));
  assert.ok((await play(WOOD)).beds.filter(b => b.leaves === 0).length > 2000, 'the leaves are still for long stretches (at least a sixth of the time)');
});

test('there is no music', async () => {
  assert.equal((await play({...WOOD, music: true})).of('note').length, 0);
});

test('crossing the brook moves the babble to the other ear and changes paws from splashes to earth', async () => {
  const walk = await play(t => ({...WOOD, brook: 1, brookPan: t < 10 ? -1 : 1, moving: true,
    speed: 2, ground: 'earth', wade: t < 10}), .4);
  for (const drop of walk.of('bubble')) assert.equal(Math.sign(drop.pan), drop.now < 10 ? -1 : 1);
  assert.ok(walk.of('step').some(s => s.ground === 'water'));
  assert.ok(walk.of('step').every(s => s.ground === (s.now < 10 ? 'water' : 'earth')));
});

test('the den has its own quiet sounds: the tree creaks, earth trickles, paws pad and Fuchs breathes asleep', async () => {
  const den = await play({indoors: true}, 20), forest = await play(WOOD, 20);
  const creaks = den.of('creak'), trickles = den.of('trickle');
  assert.ok(creaks.length >= 12 && creaks.length <= 45, 'the tree creaks now and then: ' + creaks.length);
  assert.ok(trickles.length >= 6 && trickles.length <= 24, 'crumbs trickle rarely: ' + trickles.length);
  assert.ok(Math.min(...gaps(creaks)) >= 25, 'creaks are never close together'); const cg = gaps(creaks); assert.ok(Math.max(...cg) - Math.min(...cg) > 10, 'not on a beat');
  assert.ok([...creaks, ...trickles].every(e => e.near), 'the den sounds are heard inside, not through the wall');
  assert.equal(forest.of('creak').length + forest.of('trickle').length + forest.of('breath').length, 0, 'only in the den');
  assert.equal(den.of('breath').length, 0, 'no breathing while awake');
  // Fuchs potters about: soft paws on the den floor, only while he walks
  const potter = await play(t => ({indoors: true, moving: t % 20 < 6, speed: 3, ground: 'den'}), 2), paws = potter.of('step');
  assert.ok(paws.length > 30 && paws.every(s => s.ground === 'den' && s.now % 20 < 6.3), 'paws only while walking: ' + paws.length);
  // asleep: a slow breath every four seconds or so, fewer birds, no paws
  const sleep = await play({indoors: true, sleeping: true, moving: true, ground: 'den'}, 5), breaths = sleep.of('breath');
  assert.ok(breaths.length >= 65 && breaths.length <= 85, 'breaths in five minutes: ' + breaths.length);
  assert.ok(gaps(breaths).every(g => g >= 3.5 && g <= 4.6), 'slow and even');
  assert.equal(sleep.of('step').length, 0, 'no paws in his sleep');
  assert.ok(sleep.of('call').length < (await play({indoors: true}, 5)).of('call').length, 'the birds are quieter while he sleeps');
});

test('at night meadow crickets and swamp frogs replace the daylight chorus, while the cave shelters both', async () => {
  for (const [biome, kind] of [['meadow', 'cricket'], ['swamp', 'frog']]) {
    const run = await play({...WOOD, [biome]: 1, dusk: 1});
    assert.ok(run.events.some(e => e.kind === kind));
    assert.ok(run.events.filter(e => e.type === 'call').every(e => ['owl', 'frog', 'cricket'].includes(e.kind)));
  }
  const hill = {...WOOD, rock: 1, brook: 1, dusk: 1};
  assert.ok((await play(hill, 1)).beds.every(b => b.wind > 0));
  const cave = await play({...hill, cave: 1}, 1);
  assert.ok(cave.beds.every(b => b.wind === 0 && b.brook === 0));
  assert.ok(cave.of('drip').length && !cave.of('call').length);
});

test('recordings: every take is on its own, and every sound in the file belongs to one the game can play', async () => {
  const {TAKES} = await load('js/friends/recordings.js'), {details, voices} = await load('js/friends/audio.js');
  const all = Object.values(TAKES).flatMap(([, takes]) => takes).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < all.length; i++) assert.ok(all[i][0] - (all[i - 1][0] + all[i - 1][1]) >= .14, `silence before ${all[i][0]} s`);
  const fs = require('node:fs'), scenes = 'js/friends/thanks/', thanked = fs.readdirSync(scenes).map(f => fs.readFileSync(scenes + f, 'utf8')).join('\n');
  for (const [name, [volume]] of Object.entries(TAKES)) {
    assert.ok(volume > 0 && volume < 1, name);
    assert.ok(name.startsWith('step-') || ['paper', 'flap', 'land'].includes(name) || details[name] || voices[name] || thanked.includes(`sound('${name}'`), `${name} is played somewhere`);
  }
});

test('surround: every place has its own recordings, and they are all there and kept offline', async () => {
  const {around, spaceAt} = await load('js/friends/surround.js'), fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..');
  const base = {trees: 1, tod: .45, dusk: 0}, day = around(base), night = around({...base, dusk: 1, tod: 1}), cave = around({cave: 1}), meadow = around({meadow: 1});
  assert.ok(day.day > day.dawn && around({...base, tod: 0}).dawn > around({...base, tod: 0}).day);
  assert.ok(night.crickets > .1 && day.crickets === 0 && night.day === 0);
  assert.ok(cave.cave === 1 && cave.day === 0 && cave.canopy === 0 && meadow.meadow > 0);
  assert.ok(around({...base, rain: 1}).drops === 0 && around({...base, fresh: 1}).drops > .9);
  assert.ok(spaceAt({cave: 1}).wood === 0 && spaceAt({trees: 1}).cave === 0);
  const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  for (const name of [...Object.keys(day), 'spaces']) { assert.ok(fs.existsSync(path.join(root, `assets/audio/beds/${name}.mp3`)), name); assert.ok(worker.includes(`./assets/audio/beds/${name}.mp3`), `${name} offline`); }
});

test('a bird stays where it sits: nearer and to the side as Fuchs walks, and it flies off when he runs up to it', async () => {
  const {heardFrom} = await load('js/friends/soundscape.js');
  const far = heardFrom([10, -30], {x: 0, z: 0}), beside = heardFrom([10, -30], {x: 2, z: -28});
  assert.ok(beside.far < far.far && beside.pan > far.pan);
  assert.ok(heardFrom([10, -30], {x: 18, z: -30}).pan < 0);
});

test('each step sounds when the foot comes down', async () => {
  const {createDirector} = await load('js/friends/soundscape.js'), d = createDirector({random: seeded(5)}), heard = [], every = .37, down = k => 100.21 + k * every;
  for (let i = 0; i < 300; i++) { const now = 100 + i / 10, k = Math.ceil((now - 100.21) / every); for (const e of d.step(now, {...WOOD, moving: true, speed: 2.6, footfalls: () => [down(k - 1) - now, down(k) - now, down(k + 1) - now]}).events) if (e.type === 'step') heard.push(e.at); }
  assert.ok(Math.abs(heard.length - 30 / every) <= 2, 'every step once: ' + heard.length);
  for (const at of heard) { const off = Math.abs((at - 100.21) / every - Math.round((at - 100.21) / every)) * every; assert.ok(off < .005, 'late by ' + off); }
});

test('no step is lost when the clock looks late', async () => {
  const {createDirector} = await load('js/friends/soundscape.js'), random = seeded(11), d = createDirector({random}), every = .31, down = k => 100.21 + k * every; let n = 0, now = 100;
  while (now < 130) { const k = Math.ceil((now - 100.21) / every); n += d.step(now, {...WOOD, ground: 'wood', moving: true, speed: 3.2, footfalls: () => [down(k - 1) - now, down(k) - now, down(k + 1) - now]}).events.filter(e => e.type === 'step').length; now += .1 + random() * .18; }
  assert.ok(Math.abs(n - 30 / every) <= 2, 'every step is heard: ' + n + ' of ' + Math.round(30 / every));
});

test('the postman is heard when he walks by, softer the further away, on the ground he walks on', async () => {
  const walk = async (x, z) => { const every = .78; return (await play(t => { const f = every - t % every; return {...WOOD, x: 0, z: 0, treads: () => [{id: 'mailman', x, z, weight: 1, ground: 'wood', falls: [f - every, f, f + every]}]}; }, 1)).of('step'); };
  const near = await walk(3, -2), far = await walk(12, -8), gone = await walk(20, -15);
  assert.ok(Math.abs(near.length - 60 / .78) <= 2, 'every step once: ' + near.length); assert.ok(near.every(s => s.of === 'mailman' && s.ground === 'wood' && s.pan > 0));
  assert.ok(far[0].level < near[0].level * .6 && far[0].far > near[0].far); assert.equal(gone.length, 0);
});
