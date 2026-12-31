/* The Rätsel that are played in the forest itself: the Walduhr, which the Waldkauz lets down on ropes, the Waage at the pond of
   the Frosch, the pool of the Fisch at the edge of his lake, the drum at the birch of the Blaumeise, and at the Igel's the stump with the chestnuts and the mossy bank with his list, and in front of the Dachs's home the bench, the stump and the basket, at the Maus's meadow the split log with the letters, and at the Blaumeise's the swing for what rhymes. Their
   screen (js/screens/board.js) holds text, answers, records and reviews; this module lends it the game's own canvas and
   plays what is seen: the opening, the balance, the hands under her finger, the trout, the drum, the ending, the way back. The scenes
   (scene.js, scales.js, pool.js, drum.js, chestnuts.js, gather.js, tidy.js, word.js, rhyme.js) are loaded with the first Rätsel that needs them. The forest keeps nothing of it: afterwards Fuchs stands where he was. */
import {createScaler} from '../perf.js';
import {createPen} from './pen.js';
import {createVoice} from '../voice.js';

/* How loud the sounds are beside those of the forest; the most pixels in one picture (in millions). */
const LOUD = 1.4, PIXELS = 3;
/* Where Fuchs stands, how the scene is made, the seconds of the opening, how far away the thing (the Fisch) still is. */
const PLACES = {
  tree: {x: 84.9, z: 1, make: () => import('./scene.js').then(m => m.createBoards), down: 1.5, rest: .8, zoom: 1.5, comes: u => 3.6 * (1 - u) ** 3, goes: u => 4.6 * u * u, there: 1},
  lake: {x: 57.6, z: -42.8, make: () => import('./pool.js').then(m => m.createPool), down: 1.3, rest: .5, zoom: 1.3, comes: u => (1 - u) ** 2, goes: u => u * u, there: .55},
  pond: {x: -27.2, z: 83.7, make: () => import('./scales.js').then(m => m.createScales), down: 1.2, rest: .35, zoom: 1.3, comes: u => -2.3 * (1 - u) ** 2.4, goes: u => -2.3 * u * u, there: 1},
  birch: {x: -57, z: 60, make: () => import('./drum.js').then(m => m.createDrumming), down: 1.3, rest: .5, zoom: 1.3, comes: u => 3.2 * (1 - u) ** 3, goes: u => 4 * u * u, there: 1},
  stump: {x: 48.6, z: 46.1, make: () => import('./chestnuts.js').then(m => m.createNuts), down: 1.3, rest: .4, zoom: 1.2, comes: u => 3.4 * (1 - u) ** 3, goes: u => 4.2 * u * u, there: 1},
  bank: {x: 55, z: 44.7, make: () => import('./gather.js').then(m => m.createList), down: 1.3, rest: .4, zoom: 1.2, comes: u => 3.4 * (1 - u) ** 3, goes: u => 4.2 * u * u, there: 1},
  sett: {x: -51.75, z: -50.05, make: () => import('./tidy.js').then(m => m.createTidy), down: 1.3, rest: .4, zoom: 1.2, comes: u => 3.4 * (1 - u) ** 3, goes: u => 4.2 * u * u, there: 1},
  meadow: {x: -41, z: 22.3, make: () => import('./word.js').then(m => m.createWords), down: 1.3, rest: .4, zoom: 1.2, comes: u => 3.4 * (1 - u) ** 3, goes: u => 4.2 * u * u, there: 1},
  perch: {x: -57, z: 61.4, make: () => import('./rhyme.js').then(m => m.createRhymes), down: 1.3, rest: .4, zoom: 1.2, comes: u => 3.4 * (1 - u) ** 3, goes: u => 4.2 * u * u, there: 1},
};
const COUNT = .42;  // seconds from board to board, or from thing to thing, when they are counted once more
const PART = .95;   // seconds from sentence part to sentence part when what she read is told once more
const SPELT = .62;  // seconds from syllable to syllable when the laid word leaps once more
const BEAT = .46;   // seconds from syllable to syllable when the word is drummed once more
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), io = u => u * u * (3 - 2 * u);
const gap = (a, b) => ((a - b) % 360 + 540) % 360 - 180;

export function createBoardStage({canvas, forest, weather, renderer, picture, perf, outside}) {
  const FK = window.FK, calm = () => FK.reduced;
  const made = {}; let at = PLACES.tree, B = null, on = null, home = null, film = null, act = null, growing = 0, wanted_ = null, shown = false, W = 0, H = 0, clock = 0, turn = 0, back = null, held = null, was = 0, time = 0, scaler = null, laying = false, wanted = null, visit = 0, there = false, leapt = 0, shows = null, waits = 0, gate = '', replay = null, mending = null, right = 0, last = false, bob = 0, idle = 0, telling = null, asks = '', greets = 0;
  const pen = createPen();
  const voice = createVoice({out: () => { const a = FK.friendsAudio; return a?.context && a.direct ? {context: a.context, node: a.direct} : null; }, off: () => FK.settings.get('sound') === false || document.hidden});
  const load = place => made[place] ||= PLACES[place].make().then(create => create({forest, renderer, free: () => on.free(), heard, says: w => voice.speak(w)})).catch(error => { made[place] = null; throw error; });
  const sett = () => at === PLACES.sett, meadow = () => at === PLACES.meadow, perch = () => at === PLACES.perch, drawn = () => sett() || meadow() || perch(), placed = () => at === PLACES.stump || at === PLACES.bank || drawn(); let knocked = 0, spun = 0;
  /** At the Igel's: the ten hollows sound a little higher one after the other, the tenth like a hollow piece of wood. */
  const rustles = (n, k) => { if (n === 'hole') sound('knock', .24, {low: 1.30 + k * .045, high: 1.31 + k * .045}); else if (n === 'wood') { if (clock - knocked > .035) { knocked = clock; if (sett()) sound('knock', .24, {low: 1.1, high: 1.3}); else sound('knock', .15, {low: 1.5, high: 1.9}); } } else if (n === 'ten') sound('hollow', .5, {low: 1.15, high: 1.2}); else if (n === 'down') sound('land', .34, {low: .95, high: 1.05}); else if (n === 'board') sound('knock', .3, {low: .8, high: .86});
    else if (n === 'laid') sound('knock', .34, {low: 1.25 + k * .05, high: 1.27 + k * .05}); else if (n === 'stump') sound('knock', .5, {low: .8, high: .86}); else if (n === 'hay') sound('rustle', 1.5, {low: 1.2, high: 1.4}); else if (n === 'moss') sound('rustle', 1.1, {low: .95, high: 1.1}); else if (n === 'gust') { sound('gust', 1.2, {low: 1.15, high: 1.2}); sound('rustle', 2, {low: .9, high: 1, at: .1}); } else if (n === 'fall') { sound('rustle', 1.6, {low: .8, high: .9, at: .45}); sound('rustle', 1.6, {low: 1, high: 1.1, at: .85}); } else if (n === 'ropes') ropes(2); };
  /** At the Blaumeise's: the ropes when the swing leaves, a knock on its board, a rustle in the meadow. */
  const swings = n => { if (n === 'swing') ropes(2); else if (clock - knocked > .05) { knocked = clock; if (n === 'seat') sound('knock', .42, {low: 1.05, high: 1.15}); else sound('rustle', .8, {low: 1, high: 1.15}); } };
  const heard = (n, k = 0) => { if (perch()) { swings(n); return; } if (placed()) { rustles(n, k); return; }  if (n === 'open') { sound('hollow', .5); sound('lap', .7, {at: .15}); sound('knock', .25, {at: .7}); } else if (n === 'through') sound('lap', .35); else if (n === 'ten') sound('drip', .8);
    else if (n === 'land') sound('knock', .2, {low: 1.45, high: 1.7}); else if (n === 'skin') sound('hollow', .16, {low: 1.2, high: 1.35}); else if (n === 'log') sound('knock', .55, {low: .85, high: .92}); else if (n === 'swing') ropes(2);
    else if (n === 'in') sound('plop', .7); else if (n === 'up') sound('drip', .5); else if (n === 'pull') { ropes(3); sound('lap', .5); } else if (n === 'dip') sound('lap', .5); };
  const sound = (type, level = 1, {at = 0, ...o} = {}) => { const mine = turn, play = () => { if (on && mine === turn && (!o.own || FK.settings.get('sound') !== false)) FK.friendsAudio?.cue({type, take: true, level: level * LOUD, ...o}); }; if (at) setTimeout(play, at * 1000); else play(); };
  const ropes = n => { for (let i = 0; i < n; i++) sound('windlass', .9, {at: .1 + i * .36}); };
  const gesture = (g, long) => { if (!calm()) act = {g, long, t: 0}; };

  /** Where Fuchs looks: at the heavier side, at the hands, or at her. */
  function look(dt) {
    if (at === PLACES.lake) { watch(dt); return; } if (at === PLACES.birch) { listen(dt); return; } if (at === PLACES.pond) { weigh(dt); return; } if (drawn()) { rests(dt); return; } if (placed()) { help(dt); return; }
    const {fox, owl} = B.people; owl.state = {rest: 'happy', lookAt: {yaw: .25 * Math.sin(clock * .45), pitch: .35}};
    if (act) { act.t += dt; if (act.t < act.long) { fox.state = {action: 'gesture', gesture: act.g, u: act.t / act.long}; return; } act = null; }
    fox.state = {rest: held ? 'curious' : 'happy', lookAt: {yaw: held ? -.55 : -.2, pitch: -.1}};
  }
  /** At the pond Fuchs and the Frosch look at the side that sinks; the Frosch leaps when both are level. */
  function weigh(dt) {
    const {fox, frog} = B.people, t = B.thing.tip, rest = B.thing.level ? 'happy' : 'curious', wide = W > H ? .5 : 0; if (act) { act.t += dt; if (act.t >= act.long) act = null; }
    fox.state = act ? {action: 'gesture', gesture: act.g, u: act.t / act.long} : {rest, lookAt: {yaw: clamp(wide - t * 4, -.7, .7), pitch: -.22}};
    if (leapt > .4 && leapt - dt <= .4) B.splash(...B.people.frog.at, 1.5); if (leapt > 0) leapt -= dt;
    frog.state = leapt > 0 ? {action: 'trick', trick: 'leap', u: 1 - leapt / 1.3} : {rest, lookAt: {yaw: clamp(-wide - t * 4, -.7, .7), pitch: -.28}};
  }
  /** At the lake Fuchs and the Fisch watch the trout; the Fisch leaps when her answer is right. */
  function watch(dt) {
    const {fox, fish} = B.people, first = B.running && B.school.find(f => f.trip); if (act) { act.t += dt; if (act.t >= act.long) act = null; }
    fox.state = act ? {action: 'gesture', gesture: act.g, u: act.t / act.long} : {rest: B.running ? 'curious' : 'happy', lookAt: {yaw: .05, pitch: .16}};
    if (leapt > .28 && leapt - dt <= .28) B.splash(); if (leapt > 0) leapt -= dt;
    fish.state = leapt > 0 ? {action: 'trick', trick: 'jump', u: 1 - leapt / 1.1} : {rest: B.running ? 'curious' : 'happy', lookAt: {yaw: first ? .25 : .05 * Math.sin(clock * .5), pitch: .1}};
  }
  /** At the drum Fuchs nods to her beats and jumps the finished word with her: one jump for each syllable, the arms stay up between them. */
  function listen(dt) {
    const {fox, bird} = B.people, nod = Math.sin(Math.PI * bob); bird.state = replay || right ? {action: 'greet', rest: 'happy'} : {rest: 'happy', lookAt: {yaw: -.25, pitch: .35 - .25 * nod}}; bob = Math.max(0, bob - dt / .3);
    if (replay && !calm()) { const {n} = replay, t = replay.t / BEAT, k = clamp(Math.floor(t), 0, n - 1), f = clamp(t - k, 0, 1), [a, b] = k === n - 1 ? [.66, .86] : k ? [.38, .62] : [.1, .34]; fox.state = {action: 'gesture', gesture: 'cheer', u: t < 0 ? .1 * clamp(1 + t, 0, 1) : t > n ? clamp(.86 + (t - n) * .14, 0, 1) : a + (b - a) * f}; return; }
    if (act) { act.t += dt; if (act.t < act.long) { fox.state = {action: 'gesture', gesture: act.g, u: act.t / act.long}; return; } act = null; } fox.state = {rest: B.out ? 'curious' : 'happy', lookAt: {yaw: B.out ? .3 : .12, pitch: .3 + .3 * nod}};
  }
  /** What goes on at the drum by itself: the finished word syllable by syllable, the acorns on their way back, a little stir before she begins. */
  function drums(dt) {
    if (replay && B.resting) { const R = replay; R.t += dt; while (R.k < R.n && R.t >= R.k * BEAT) { sound('drum', .85, {low: 1, high: 1, own: true}); if (R.throws) B.beat(0, .08); else B.echo(R.k); R.on(R.k++); } if (R.t > R.n * BEAT + .12) { replay = null; R.then(); } }
    if (right && (right -= dt) <= 0) { right = 0; B.again(); if (!last) B.away(); }
    if (!api.busy && !B.out && !replay && !B.returning) { idle += dt; if (idle > 1.2) { idle = -2.2; if (!calm()) B.stir(); } }
  }
  /** At the Igel's both nod to what she puts away, and to every board or thing that is counted. */
  function help(dt) {
    const {fox, friend} = B.people, nod = Math.sin(Math.PI * bob); bob = Math.max(0, bob - dt / .32); friend.state = replay || right ? {action: 'greet', rest: 'happy'} : {rest: 'happy', lookAt: {yaw: -.35, pitch: .22 + .22 * nod}};
    if (act) { act.t += dt; if (act.t < act.long) { fox.state = {action: 'gesture', gesture: act.g, u: act.t / act.long}; return; } act = null; } fox.state = {rest: replay || right ? 'happy' : 'curious', lookAt: {yaw: .3, pitch: .24 + .22 * nod}};
  }
  /** At the Dachs's both watch what she does; in one Aufgabe he falls asleep on the bench she has cleared. So do Fuchs and the Maus, who spins when the word is right. */
  function rests(dt) {
    const {fox, friend} = B.people, s = B.seated, tall = W < 620, calmly = yaw => ({rest: B.held ? 'curious' : 'happy', lookAt: {yaw: tall ? 0 : yaw, pitch: .30}});
    if (spun > 0) spun -= dt; if (greets > 0) greets -= dt; friend.state = spun > 0 ? {action: 'trick', trick: 'spin', u: clamp(1 - spun / 1.3, 0, 1)} : s ? s < .86 ? {rest: 'happy'} : {action: 'sleep'} : replay || right || telling || greets > 0 ? {action: 'greet', rest: 'happy'} : calmly(-.25);
    if (act) { act.t += dt; if (act.t < act.long) { fox.state = {action: 'gesture', gesture: act.g, u: act.t / act.long}; return; } act = null; } fox.state = calmly(.25);
  }
  /** The Blaumeise asks when everything lies there: the question, then every thing says its word and leaps. If no sound was possible
      yet (that needs a first touch), she asks once more as soon as it is, unless something has been chosen since. */
  function speaks(dt) {
    voice.step(dt); if (telling && !voice.talking) { const t = telling; telling = null; t(); if (!on) return; }
    if (!asks || telling || mending || api.busy || !B.resting) return; if (asks === 'again' && (B.moved || B.chosen)) { asks = ''; return; }
    if (asks === 'first' || !voice.talking && voice.heard) { asks = voice.heard || FK.settings.get('sound') === false ? '' : 'again'; question(true); }
  }
  function question(all) { const l = [...wanted_.says]; l[0] = [l[0], () => { greets = 1.6; }, l.length > 1 ? .02 : .35]; if (l.length > 1) l[1] = [l[1], null, .35]; voice.speak(...l, ...(all ? wanted_.loose.map(w => [w, () => B.leap(w), .22]) : [])); }
  /** What goes on there by itself: the counting at the end, the chestnuts that hop off, a little stir before she begins. */
  function tidies(dt) {
    if (perch()) speaks(dt); on.state(); if (mending && (mending.wait -= dt) <= 0 && (!drawn() || B.resting)) { const M = mending; if (B.mend(M.goal)) { M.wait = .2; bob = 1; sound('pop', .4); } else if (B.resting) { mending = null; M.then(); } }
    if (replay) { const R = replay, long = sett() ? PART : meadow() ? SPELT : COUNT; R.t += dt; while (R.k < R.n && R.t >= R.k * long) { if (!sett() || R.what[R.k].length) sound('knock', .5, {low: .9 + .06 * R.k, high: .92 + .06 * R.k}); B.tell(R.what[R.k]); bob = 1; R.on(R.k++); } if (R.t > R.n * long + .1) { replay = null; R.then(); } }
    if (right && (right -= dt) <= 0) { right = 0; if ((at === PLACES.stump || perch()) && !last) B.away(); }
    if (!api.busy && !replay && !mending && !voice.talking && !right && B.resting && (at === PLACES.stump ? !B.went : drawn() ? !B.moved && !B.held : !B.packed.length)) { idle += dt; if (idle > (drawn() ? 3 : 1.6)) { idle = -2.4; if (!calm()) B.stir(); } }
  }
  const leap = () => { if (at === PLACES.pond && !calm()) { leapt = 1.3; return; } if (at === PLACES.lake && !calm()) { leapt = 1.1; sound('plop', .8, {at: .82}); } };
  /** One step of the camera's way: 'in' at the start of a Rätsel, 'out' after its last Aufgabe, 'up' when she leaves. */
  function roll(dt) {
    if (!film || growing) return; film.t += dt; const t = film.t, then = film.then;
    if (film.way === 'up') { film.from ??= B.zoom; const u = clamp(t / 1.5, 0, 1); B.aim(film.from * (1 - io(clamp(t / 1.1, 0, 1)))); B.lift(at.goes(u)); if (u === 1) { film = null; then?.(); } }
    else if (film.way === 'in') { const u = clamp(t / at.down, 0, 1), z = clamp((t - at.down - at.rest) / at.zoom, 0, 1); B.lift(at.comes(u)); if (u >= at.there && !film.sat) { film.sat = true; if (at === PLACES.lake) sound('lap', .6); else if (at === PLACES.birch || placed()) sound('rustle', 1.4); else { B.thing.nudge?.(.12); sound('rustle', 1.6); sound('creak', .7, {at: .1}); B.begin?.(); } } B.aim(io(z)); if (z > .7) on.text(true); if (z === 1) film = null; }
    else { const z = clamp((t - .15) / at.zoom, 0, 1); B.aim(1 - io(z)); if (z > .7 && !film.sat) { film.sat = true; gesture('dance', 2.6); leap(); film.dance?.(); } if (t > at.zoom + 3) { film = null; then?.(); } }
  }
  function play(way, more = {}) { film = {way, t: 0, ...more}; on.text(false); const tree = at !== PLACES.lake; if (way === 'in') { B.aim(0); B.lift(at.comes(0)); if (tree) ropes(4); } if (way === 'up' && tree) ropes(3); }
  function fit() { if (!there || !W) return; B.size(W, H); B.fit(); }
  /** The logs can be tapped as long as they are closed and nothing else moves. */
  function logs() { const can = !api.busy && !B.opened, key = can ? W + '×' + H : ''; if (key === gate) return; gate = key; on.gate(can ? B.logs() : null); }
  function sharp(scale) { renderer.setPixelRatio(scale); }
  function sizes() { const most = Math.max(1, Math.min(devicePixelRatio || 1, 2, Math.sqrt(PIXELS * 1e6 / (W * H)))), top = Math.floor(most * 8) / 8; scaler = createScaler({min: Math.min(1, top), max: top}); if (new URLSearchParams(location.search).has('software')) scaler = {scale: .5, frame: () => false}; sharp(scaler.scale); }

  /** Hangs up what `show` asked for, as soon as the scene is loaded. */
  function hang() {
    if (!on || !there || !W || !wanted) return; const {kind, question, done, opening} = wanted; wanted = null; wanted_ = question; turn++; film = null; telling = null; voice.hush(); greets = 0; asks = perch() ? 'first' : ''; act = null; held = shows = replay = mending = null; laying = false; leapt = right = bob = idle = spun = 0; B.calm = calm();
    B.size(W, H); if (at === PLACES.lake) B.start(question); else if (at === PLACES.birch) { B.start(shown); B.bring(question.word, !shown); if (question.beats) B.fill(question.beats); } else if (at === PLACES.pond) B.start(question, {shown, wait: opening && !calm()}); else if (placed()) B.start(question, !shown); else B.start({start: question.start}); B.grown(done, true); B.lift(0); B.aim(1); time = question.start || 0; if (question.laid) B.thing.put(question.laid);
    if (!shown) { shown = true; growing = 1; on.cover(true); }
    if (opening && !calm()) play('in'); else on.text(true);
  }

  const api = {
    get on() { return !!on; }, get busy() { return !there || !!wanted || !!growing || !!film || laying || !!B.moving; }, /** For tests and films. */ get film() { return film; }, get board() { return B; }, get growing() { return !!growing; },
    get time() { return time; }, get diff() { return B.thing.diff; },
    prepare(place = 'tree') { load(place).catch(() => {}); },
    /** Borrows the canvas for `host`. The screen tells its `place`, where there is room (`free`) and is told what to show: text(yes),
        cover(yes), time(minutes, done), gate(where the logs are, or null), failed(). */
    open(host, screen) {
      if (on) this.close(); on = screen; shown = there = false; growing = 0; gate = ''; at = PLACES[screen.place]; const mine = ++visit; back = document.createComment('forest'); canvas.replaceWith(back); host.prepend(canvas); canvas.after(pen.page); const badge = document.querySelector('.ff-fps'); if (badge) canvas.after(badge);
      home = outside() ? {x: forest.position.x, z: forest.position.z, yaw: forest.foxRig.group.rotation.y} : null; on.cover(true); weather.hold();
      load(screen.place).then(scene => { if (mine !== visit || !on) return; if (!home) forest.enter({x: at.x, z: at.z}); else if (Math.hypot(home.x - at.x, home.z - at.z) > 12) forest.teleport(at.x, at.z); B = scene; there = true; this.resize(canvas.clientWidth, canvas.clientHeight); hang(); }).catch(error => { console.warn('The Rätsel in the forest could not be loaded.', error); if (mine === visit) on?.failed(); });
    },
    /** One Aufgabe: `done` of the five slices show their leaf; with `opening` the Waldkauz lets the thing down first. */
    show(kind, question, done, opening) { wanted = {kind, question, done, opening}; hang(); },
    close() {
      if (!on) return; on = null; there = false; visit++; pen.page.remove(); pen.clear(); turn++; film = act = held = wanted = shows = replay = mending = telling = null; asks = ''; voice.hush(); right = 0; growing = 0; B?.leave(); const badge = canvas.parentElement.querySelector('.ff-fps'); back.replaceWith(canvas); back = null; if (badge) canvas.after(badge); sharp(perf.stats.scale);
      weather.release(); if (home) { forest.teleport(home.x, home.z); forest.foxRig.group.rotation.y = home.yaw; } else forest.stop(); home = null;
    },
    /** She has seen enough of the opening. */
    skip() { if (film?.way !== 'in' || film.t < .3 || growing) return false; if (!film.sat) B.begin?.(); film = null; B.lift(0); B.aim(1); on.text(true); return true; },
    /** Back to the forest: the Waldkauz pulls the thing up again. */
    leave(then) { voice.hush(); asks = ''; telling = null; if (!there || growing || !shown || calm()) { then(); return; } held = null; act = null; if (film?.way !== 'up') { play('up', {then}); if (at === PLACES.pond) B.off(); } },
    /** After the last Aufgabe: the whole place once more, and Fuchs dances (`dance` is called then). */
    finale(dance, then) { if (calm()) { B.aim(0); dance(); setTimeout(then, 2200); return; } play('out', {dance, then}); },
    solved(done) { B.grown(done); if (at === PLACES.birch) { right = 1.3; last = done > 4; sound('hollow', .45, {low: 1.7, high: 1.8, at: .42}); gesture(done % 2 ? 'clap' : 'joy', 1.5); return; } if (at === PLACES.lake) leap(); else if (at === PLACES.pond) { leap(); B.thing.yes(); } else if (placed()) { right = perch() ? 3.4 : 1.2; last = done > 4; if (meadow() || perch()) { B.cheer(); if (!calm()) spun = 1.3; } } else B.thing.nudge(.5); sound('hollow', .45, {low: 1.7, high: 1.8, at: .42}); gesture(['clap', 'cheer', 'joy'][(done + 2) % 3], 1.5); },
    shrug() { gesture('shrug', 1.6); },
    /* the pool */
    /** The logs open and the trout swim; `then` when they have shown it. */
    swim(then) { B.go(); if (then) { shows = then; waits = .25; } },
    /* the drum */
    get beats() { return B.out; },
    /** She taps at a point of the canvas: 'beat' on the drum, 'back' when the log gives its acorns back, null when nothing happens. Without a point: the middle of the drum. */
    strike(x, y) {
      if (this.busy || replay || right || B.returning) return null; const p = x === undefined ? {x: 0, z: .08} : B.at(x, y); if (!p) return null; if (p === 'log') return this.back() ? 'back' : null;
      idle = 0; bob = 1; act = null; const rim = 1 + .16 * clamp((Math.hypot(p.x, p.z) / .6 - .3) * 1.4, 0, 1); sound('drum', 1, {low: rim, high: rim, own: true}); B.beat(p.x, p.z); return 'beat';
    },
    back() { if (this.busy || replay || right || !B.again()) return false; idle = 0; return true; },
    /** The word comes apart into its `n` syllables, each with its beat: `on(k)` when it sounds, `then` after the last. */
    speak(n, on, then, throws = false) { act = null; if (calm()) { if (throws) B.fill(n); for (let k = 0; k < n; k++) on(k); setTimeout(then, 600); return; } replay = {n, on, then, throws, t: throws ? -.6 : -.18, k: 0}; },
    /* at the Igel's */
    /** A finger at a point of the canvas; `first`: it has just come down. Returns what it moved, or null. */
    finger(x, y, first) { if (this.busy || replay || right) return null; const did = B.touch(x, y, first); if (!did) return null; idle = 0; bob = 1; act = null; if (did === 'other') sound('knock', .3, {low: .7, high: .75}); else if (did === 'less' || did === 'out') sound('pop', .5); return did; },
    /** What is right is counted once more, board by board or thing by thing: `on(k)` when its turn comes, `then` after the last. */
    tell(what, on, then) { act = null; if (calm()) { what.forEach((_, k) => on(k)); setTimeout(then, 600); return; } replay = {n: what.length, what, on, then, t: -.12, k: 0}; },
    /** After too many wrong tries the boards or the basket fill by themselves, move by move, with what is right. */
    mend(goal, then) { act = null; if (drawn()) B.again(); mending = {goal, then, wait: .1}; },
    /** What was shown to her leaves again, before the next Aufgabe. */
    over(last) { if (at === PLACES.birch) { B.again(); if (!last) B.away(); } else if ((at === PLACES.stump || perch()) && !last) B.away(); },
    /** She has the list in her head: it goes up and the leaves blow away. */
    packs() { ropes(1); idle = 0; B.ready(); },
    /** The list comes down again and everything lies under the leaves as before. */
    listAgain(question) { idle = 0; B.start(question, false); },
    /* at the Dachs's and the Maus's */
    /** Her finger comes down, moves and lets go, in the canvas's own pixels. A thing is drawn, or tapped and then its place; a letter hops off at the tap. Returns what happened. */
    grab(x, y) { if (this.busy || replay || right || mending || telling) return null; const did = B.down(x, y); if (did) { idle = 0; if (perch()) { if (did === 'bird') { this.ask(); return null; } voice.finish(); asks = ''; } else if (did === 'take') sound('pop', .4); } return did; },
    carry(x, y) { B.move(x, y); }, letGo(yes = true) { return yes ? B.up() : B.drop(); },
    /** Everything goes back to where it lay, so that the picture fits the text again. */
    untidy() { idle = 0; B.again(); },
    /* at the Blaumeise's */
    /** She asks once more. */
    ask() { if (this.busy || replay || right || mending || telling || !wanted_?.says) return; idle = 0; asks = ''; question(false); },
    /** Says `texts` one after the other; a thing whose word is said leaps. `then` when all is said. */
    say(texts, then = () => {}) { asks = ''; act = null; const mine = turn; voice.speak(...texts.map(t => [t, () => B.leap(t)])); telling = () => { if (on && mine === turn) then(); }; },
    get talking() { return voice.talking; }, /** For tests. */ get voice() { return voice; },
    /** The Dachs hops onto his bench and dozes off. */
    doze() { B.sit(); },
    /* the Waage */
    /** Where the next card belongs, in the canvas's own pixels, and how wide a card is there. */
    slot() { const m = B.thing.slot(), p = B.toScreen(m); return {x: p.x, y: p.y, w: p.k * B.CARD.w * 1.12}; },
    hold(yes) { laying = yes; },
    /** The little frogs leap: `n` from the heavier side into the water; `then` when the scale has come to rest. */
    hop(n, then) { act = null; B.hop(n, then); },
    /** After a wrong number: those that left leap back on; `then` when both sides are as at the start. */
    refill(then) { B.hop(0, then); },
    put(value) { B.thing.put(value); sound('land', .25); if (B.thing.diff) sound('creak', .8, {at: .05}); },
    /** Whether a point of the canvas lies on the card she laid. */
    laid(x, y) { if (at !== PLACES.pond || !B.thing || B.thing.mine.v === null) return false; const c = B.toScreen(B.thing.slot()); return Math.abs(x - c.x) <= Math.max(30, c.k * .3) && Math.abs(y - c.y) <= Math.max(30, c.k * .26); },
    /** That card leaves the scale again. */
    take() { B.thing.put(null); sound('pop', .5); },
    /* the Walduhr: a finger on the long hand turns it, in the canvas's own pixels; the short hand only follows */
    dial(x, y) { const c = B.toScreen(B.thing.face), k = c.k * .78; return [Math.atan2(x - c.x, c.y - y) * 180 / Math.PI, Math.hypot(x - c.x, y - c.y) / k, k]; },
    /** Where the two lie close together, the nearer one counts: a finger on the short hand holds nothing. */
    grip(x, y) {
      if (this.busy || at !== PLACES.tree) return false; const [a, r, k] = this.dial(x, y);
      const off = (hand, long) => { const d = gap(a, hand) * Math.PI / 180, along = r * Math.cos(d), over = along - clamp(along, -.15, long); return Math.hypot(r * Math.sin(d), over); }, long = off(time * 6, .8), short = off(time / 2, .52);
      if (long > Math.max(.16, 30 / k) || short < long - .03) return false; held = true; was = a; return true;
    },
    pull(x, y) { if (!held) return; const [a] = this.dial(x, y), d = gap(a, was), o = Math.floor(time / 15); was = a; time += d / 6; if (Math.floor(time / 15) !== o) sound('windlass', .3); B.thing.set(time, true); on.time(time, false); },
    release() { if (!held) return; time = Math.round(time / 5) * 5; held = null; B.thing.set(time); on.time(time, true); },
    /** `at` minutes at once: with the arrow keys, or the same hands at the hour of the day that was asked for. */
    set(at) { time = at; B.thing.set(at); },
    /** After too many wrong tries the hands go to the right time by themselves. */
    lead(at) { held = null; time = at; if (calm()) B.thing.set(at, true); else B.thing.lead(at); sound('windlass', .3); sound('windlass', .3, {at: .4}); sound('windlass', .3, {at: .9}); },

    resize(w, h) { if (!on || w < 40 || h < 40) return; if (w === W && h === H && scaler) { sharp(scaler.scale); if (wanted) hang(); return; } W = w; H = h; sizes(); if (wanted) hang(); else fit(); },
    restored() { if (there) B.redraw(); },
    /** One picture; `ms` is the time since the last one. */
    frame(dt, now, ms, stamp) {
      if (!there || !shown) return; clock += dt; if (!growing && scaler.frame(ms, stamp)) sharp(scaler.scale);
      roll(dt); if (!on) return; if (at === PLACES.lake) { logs(); if (shows && B.swum && (waits -= dt) <= 0) { const then = shows; shows = null; then(); } } if (at === PLACES.birch) drums(dt); if (placed()) tidies(dt); look(dt); B.step(dt, clock, calm()); weather.step(dt); forest.update(dt, now, {keys: new Set(), stick: {x: 0, z: 0}});
      // the wood grows behind the cover; then the picture appears complete
      if (growing) { const more = forest.build(14); growing++; if (more && growing < 200 || growing < 12) return; growing = 0; B.redraw(); picture.paint(out => B.draw(scaler.scale, out)); pen.write(B, W, H); on.cover(false); return; }
      picture.paint(out => B.draw(scaler.scale, out)); pen.write(B, W, H); perf.rendered();
    },
  };
  return api;
}
