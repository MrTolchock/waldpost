/* The Rätsel that are played in the forest itself: the Waage and the Walduhr, which the Waldkauz lets down on ropes. Their
   screen (js/screens/board.js) holds text, answers, records and reviews; this module lends it the game's own canvas and
   plays what is seen: the opening, the balance, the hands under her finger, the ending, the way back up. The scene itself
   (scene.js) is loaded with the first of these Rätsel. The forest keeps nothing of it: afterwards Fuchs stands where he was. */
import {createScaler} from '../perf.js';

/* Seconds of the opening; how loud the sounds are beside those of the forest; the most pixels in one picture (in millions). */
const DOWN = 1.5, REST = .8, ZOOM = 1.5, LOUD = 1.4, PIXELS = 3;
const TREE = {x: 84.9, z: 1};   // before the Waldkauz's tree
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), io = u => u * u * (3 - 2 * u);
const gap = (a, b) => ((a - b) % 360 + 540) % 360 - 180;

export function createBoardStage({canvas, forest, weather, renderer, picture, perf, outside}) {
  const FK = window.FK, calm = () => FK.reduced;
  let module = null, B = null, on = null, home = null, film = null, act = null, growing = 0, shown = false, W = 0, H = 0, clock = 0, turn = 0, back = null, held = null, was = 0, time = 0, scaler = null, laying = false, wanted = null, visit = 0, there = false;
  const load = () => module ||= import('./scene.js').catch(error => { module = null; throw error; });
  const sound = (type, level = 1, {at = 0, ...o} = {}) => { const mine = turn, play = () => { if (on && mine === turn) FK.friendsAudio?.cue({type, take: true, level: level * LOUD, ...o}); }; if (at) setTimeout(play, at * 1000); else play(); };
  const ropes = n => { for (let i = 0; i < n; i++) sound('windlass', .9, {at: .1 + i * .36}); };
  const gesture = (g, long) => { if (!calm()) act = {g, long, t: 0}; };

  /** Where Fuchs looks: at the heavier side, at the hands, or at her. */
  function look(dt) {
    const {fox, owl} = B.people; owl.state = {rest: 'happy', lookAt: {yaw: .25 * Math.sin(clock * .45), pitch: .35}};
    if (act) { act.t += dt; if (act.t < act.long) { fox.state = {action: 'gesture', gesture: act.g, u: act.t / act.long}; return; } act = null; }
    if (B.game === 'balance') { const t = B.thing.tip; fox.state = {rest: B.thing.level ? 'happy' : 'curious', lookAt: {yaw: clamp(-t * 5, -.7, .7), pitch: film ? -.35 : -.2}}; } else fox.state = {rest: held ? 'curious' : 'happy', lookAt: {yaw: held ? -.55 : -.2, pitch: -.1}};
  }
  /** One step of the camera's way: 'in' at the start of a Rätsel, 'out' after its last Aufgabe, 'up' when she leaves. */
  function roll(dt) {
    if (!film || growing) return; film.t += dt; const t = film.t, then = film.then;
    if (film.way === 'up') { film.from ??= B.zoom; const u = clamp(t / 1.5, 0, 1); B.aim(film.from * (1 - io(clamp(t / 1.1, 0, 1)))); B.lift(4.6 * u * u); if (u === 1) { film = null; then?.(); } }
    else if (film.way === 'in') { const u = clamp(t / DOWN, 0, 1), z = clamp((t - DOWN - REST) / ZOOM, 0, 1); B.lift(3.6 * (1 - u) ** 3); if (u === 1 && !film.sat) { film.sat = true; B.thing.nudge?.(.12); sound('rustle', 1.6); sound('creak', .7, {at: .1}); } B.aim(io(z)); if (z > .7) on.text(true); if (z === 1) film = null; }
    else { const z = clamp((t - .15) / ZOOM, 0, 1); B.aim(1 - io(z)); if (z > .7 && !film.sat) { film.sat = true; gesture('dance', 2.6); film.dance?.(); } if (t > ZOOM + 3) { film = null; then?.(); } }
  }
  function play(way, more = {}) { film = {way, t: 0, ...more}; on.text(false); if (way === 'in') { B.aim(0); B.lift(3.6); ropes(4); } if (way === 'up') ropes(3); }
  function fit() { if (!there || !W) return; B.size(W, H); B.fit(); }
  function sharp(scale) { renderer.setPixelRatio(scale); }
  function sizes() { const most = Math.max(1, Math.min(devicePixelRatio || 1, 2, Math.sqrt(PIXELS * 1e6 / (W * H)))), top = Math.floor(most * 8) / 8; scaler = createScaler({min: Math.min(1, top), max: top}); if (new URLSearchParams(location.search).has('software')) scaler = {scale: .5, frame: () => false}; sharp(scaler.scale); }

  /** Hangs up what `show` asked for, as soon as the scene is loaded. */
  function hang() {
    if (!on || !there || !W || !wanted) return; const {kind, question, done, opening} = wanted; wanted = null; turn++; film = null; act = null; held = null; laying = false;
    B.size(W, H); const task = kind === 'clock' ? {start: question.start} : {left: question.left, right: question.right}; B.start(kind, task); B.grown(done, true); B.lift(0); B.aim(1); time = question.start || 0; if (question.laid) B.thing.put(question.laid);
    if (!shown) { shown = true; growing = 1; on.cover(true); }
    if (opening && !calm()) play('in'); else on.text(true);
  }

  const api = {
    get on() { return !!on; }, get busy() { return !there || !!wanted || !!growing || !!film || laying; }, /** For tests and films. */ get film() { return film; }, get board() { return B; }, get growing() { return !!growing; },
    get time() { return time; }, get diff() { return B.thing.diff; },
    prepare() { load().catch(() => {}); },
    /** Borrows the canvas for `host`. The screen tells where there is room (`free`) and is told what to show: text(yes),
        cover(yes), time(minutes, done), failed(). */
    open(host, screen) {
      if (on) this.close(); on = screen; shown = there = false; growing = 0; const mine = ++visit; back = document.createComment('forest'); canvas.replaceWith(back); host.prepend(canvas); const badge = document.querySelector('.ff-fps'); if (badge) canvas.after(badge);
      home = outside() ? {x: forest.position.x, z: forest.position.z, yaw: forest.foxRig.group.rotation.y} : null; on.cover(true); weather.force(false, true, true);
      load().then(made => { if (mine !== visit || !on) return; if (!home) forest.enter(TREE); else if (Math.hypot(home.x - TREE.x, home.z - TREE.z) > 12) forest.teleport(TREE.x, TREE.z); B ||= made.createBoards({forest, renderer, free: () => on.free()}); there = true; this.resize(canvas.clientWidth, canvas.clientHeight); hang(); }).catch(error => { console.warn('The Rätsel in the forest could not be loaded.', error); if (mine === visit) on?.failed(); });
    },
    /** One Aufgabe: `done` of the five slices show their leaf; with `opening` the Waldkauz lets the thing down first. */
    show(kind, question, done, opening) { wanted = {kind, question, done, opening}; hang(); },
    close() {
      if (!on) return; on = null; there = false; visit++; turn++; film = act = held = wanted = null; growing = 0; B?.leave(); const badge = canvas.parentElement.querySelector('.ff-fps'); back.replaceWith(canvas); back = null; if (badge) canvas.after(badge); sharp(perf.stats.scale);
      weather.force(false); if (home) { forest.teleport(home.x, home.z); forest.foxRig.group.rotation.y = home.yaw; } else forest.stop(); home = null;
    },
    /** She has seen enough of the opening. */
    skip() { if (film?.way !== 'in' || film.t < .3 || growing) return false; film = null; B.lift(0); B.aim(1); on.text(true); return true; },
    /** Back to the forest: the Waldkauz pulls the thing up again. */
    leave(then) { if (!there || growing || !shown || calm()) { then(); return; } held = null; act = null; if (film?.way !== 'up') play('up', {then}); },
    /** After the last Aufgabe: the whole place once more, and Fuchs dances (`dance` is called then). */
    finale(dance, then) { if (calm()) { B.aim(0); dance(); setTimeout(then, 2200); return; } play('out', {dance, then}); },
    solved(done) { B.grown(done); B.game === 'balance' ? B.thing.yes() : B.thing.nudge(.5); sound('hollow', .45, {low: 1.7, high: 1.8, at: .42}); gesture(['clap', 'cheer', 'joy'][(done + 2) % 3], 1.5); },
    shrug() { gesture('shrug', 1.6); },
    /* the Waage */
    /** Where the next card belongs, in the canvas's own pixels, and how wide a card is there. */
    slot() { const m = B.thing.slot(), p = B.toScreen(m); return {x: p.x, y: p.y, w: p.k * B.CARD.w * 1.12}; },
    hold(yes) { laying = yes; },
    put(value) { B.thing.put(value); sound('land', .25); if (B.thing.diff) sound('creak', .8, {at: .05}); },
    /** A tap on the card in the scale takes it off again; whether one was hit. */
    take(x, y) { if (this.busy || B.game !== 'balance' || B.thing.mine.v === null) return false; const c = B.toScreen(B.thing.slot()); if (Math.abs(x - c.x) > Math.max(26, c.k * .26) || Math.abs(y - c.y) > Math.max(26, c.k * .22)) return false; B.thing.put(null); sound('pop', .5); return true; },
    /* the Walduhr: a finger on the hand she means turns it, in the canvas's own pixels */
    dial(x, y) { const c = B.toScreen(B.thing.face); return [Math.atan2(x - c.x, c.y - y) * 180 / Math.PI, Math.hypot(x - c.x, y - c.y) / (c.k * .78)]; },
    grip(x, y) { if (this.busy || B.game !== 'clock') return false; const [a, r] = this.dial(x, y); if (r > 1.3) return false; const h = Math.abs(gap(a, time / 2)), m = Math.abs(gap(a, time * 6)); held = r < .56 && h < m + 8 || h < 16 && m > 30 ? 'hour' : 'minute'; was = a; return true; },
    pull(x, y) { if (!held) return; const [a] = this.dial(x, y), d = gap(a, was), o = Math.floor(time / 15); was = a; time += held === 'hour' ? d * 2 : d / 6; if (Math.floor(time / 15) !== o) sound('windlass', .3); B.thing.set(time, true); on.time(time, false); },
    release() { if (!held) return; time = held === 'hour' ? Math.round(time / 30) * 30 : Math.round(time / 5) * 5; held = null; B.thing.set(time); on.time(time, true); },
    /** `at` minutes at once: with the arrow keys, or the same hands at the hour of the day that was asked for. */
    set(at) { time = at; B.thing.set(at); }, 

    resize(w, h) { if (!on || w < 40 || h < 40) return; if (w === W && h === H && scaler) { sharp(scaler.scale); if (wanted) hang(); return; } W = w; H = h; sizes(); if (wanted) hang(); else fit(); },
    restored() { if (there) B.redraw(); },
    /** One picture; `ms` is the time since the last one. */
    frame(dt, now, ms, stamp) {
      if (!there || !shown) return; clock += dt; if (!growing && scaler.frame(ms, stamp)) sharp(scaler.scale);
      roll(dt); if (!on) return; look(dt); B.step(dt, clock, calm()); weather.step(dt); forest.update(dt, now, {keys: new Set(), stick: {x: 0, z: 0}});
      // the wood grows behind the cover; then the picture appears complete
      if (growing) { const more = forest.build(14); growing++; if (more && growing < 200 || growing < 12) return; growing = 0; B.redraw(); picture.paint(out => B.draw(scaler.scale, out)); on.cover(false); return; }
      picture.paint(out => B.draw(scaler.scale, out)); perf.rendered();
    },
  };
  return api;
}
