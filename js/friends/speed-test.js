/* Development only: «Tempo-Test», started from «Orte & Wetter» (test-panel.js). The game visits the places that cost
   most by itself, stands and walks at each for a few seconds, and lists the pictures per second there, the slowest
   first, with a text to copy. The picture stays at full sharpness meanwhile (perf.watch), so that runs can be compared;
   while playing the game may draw less sharply to stay fluent.
   The places were chosen by measuring drawing time everywhere (23 Dec 2026): water that mirrors the wood is heaviest,
   then the open views with many plants and friends. The rock with the cave's entrance and the snowy mountain are here
   because they were built afresh for 12.1 (24 Dec 2026). */
import {forestPlaces as P} from './forest3d.js';
import {christmasTime} from './world/big/season.js';
import {fpsLevel} from './perf.js';
import {measureParts, partsText} from './speed-parts.js';
const {h} = window.FK;

/* Each stop: name, spot [x, z] or room (a place Fuchs goes into), walk (where he strolls to), rain, hour (0 morning … 1 evening). */
const near = (id, dz = 0) => [P[id].x, P[id].z + dz];
export const STOPS = [
  {name: 'Picknicktisch', at: [27, 20], walk: [22, 12]},
  {name: 'Eisvogel', at: near('kingfisher'), walk: [27, 20]},
  {name: 'Teich', at: [38, -8], walk: [29, -4]},
  {name: 'Biber', at: near('beaver'), walk: [38, -8]},
  {name: 'Wasserfall', at: [57, -42.6], walk: [48, -36]},
  {name: 'Höhle hinter dem Wasserfall', room: 'falls'},
  {name: 'Fels und Höhleneingang', at: [88, -47], walk: [76, -47]},
  {name: 'Schneeberg', at: [80, -78], walk: [80, -90], settle: 8},   // the sea of fog and the Alps are painted on arrival
  {name: 'Reh', at: near('deer'), walk: [P.deer.x + 9, P.deer.z - 4]},
  {name: 'Aussicht vom Hochsitz', room: 'highseat'},
  {name: 'Sumpf', at: [-13, 65.5], walk: near('frog')},
  {name: 'Langer Weg durch den Wald', at: near('home', 1.5), walk: near('squirrel'), walkFor: 12},
  {name: christmasTime() ? 'Tannenbaum am Abend' : 'Zuhause am Abend', at: [4, 2], walk: [2, 12], hour: 1},
  {name: 'Zuhause im Regen', at: near('home', 1.5), walk: [2, 12], rain: true},
  {name: 'Dachs im Regen', at: near('badger'), walk: near('home', 1.5), rain: true},
  {name: 'Teich im Regen', at: [38, -8], walk: [29, -4], rain: true},
];
// «Genaue Messung»: these few places, taken apart (speed-parts.js).
const APART = ['Teich', 'Fels und Höhleneingang', 'Schneeberg', 'Sumpf', 'Zuhause im Regen', 'Dachs im Regen'];
const SETTLE = 1.5, STAND = 3, WALK = 4, ROOM = 4;

/** Pictures per second, the longest picture (ms) and the game's own work per picture (ms) from a stop's frames. */
export function summary(frames, work = []) {
  const time = frames.reduce((a, b) => a + b, 0), sorted = [...work].sort((a, b) => a - b);
  return {fps: time ? Math.round(frames.length * 1000 / time) : 0, longest: Math.round(Math.max(0, ...frames)), work: sorted.length ? +sorted[Math.floor(sorted.length * .9)].toFixed(1) : 0};
}
export const slowestFirst = list => [...list].sort((a, b) => a.fps - b.fps || b.longest - a.longest);

/** What the browser tells about the device: an iPad says it is a Mac with a touch screen; the model is never named. */
export function device(nav = navigator, scr = screen, dpr = devicePixelRatio) {
  const ua = nav.userAgent, os = ua.match(/OS (\d+[_.]\d+)/)?.[1].replace('_', '.') || ua.match(/Version\/(\d+\.\d+)/)?.[1];
  const kind = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Computer';
  return `${kind}${os && /iPhone|iPad/.test(kind) ? ', iOS ' + os : ''}, Bildschirm ${scr.width} × ${scr.height} (${+(+dpr).toFixed(2)}×)`;
}

/** iOS shows at most 30 pictures a second in low-power mode: then every place says 30, whatever it costs. */
export const capped = list => list.length > 2 && list.every(r => r.fps >= 27 && r.fps <= 31);

export function report(list, about) {
  return [`Waldpost Tempo-Test, Entwicklung ${about.version}`, about.device, `Fenster ${about.window}, Schärfe ${about.scale} (volle Schärfe)`,
    ...(capped(list) ? ['Überall etwa 30: vermutlich ist der Stromsparmodus an.'] : []),
    ...slowestFirst(list).map(r => `${r.fps} fps  ${r.name}  (längstes Bild ${r.longest} ms, Rechenzeit ${r.work} ms)`)].join('\n');
}

/** `go` leads out of the den, `restore` gives weather and hour back to the panel. Returns {start, running}. */
export function createSpeedTest({root, go, restore}) {
  const forest = () => window.FK.friendsForest, perf = () => window.FK.perf;
  let cover = null, stopped = false, wake = null;
  const button = (text, onclick) => h('button', {type: 'button', class: 'ff-test-chip', text, onclick});
  const stop = () => { stopped = true; }, hidden = () => { if (document.hidden) stop(); };

  /** Runs for `seconds` of drawn time; collects the frames in `into`. Gives up quietly when the test is stopped. */
  const run = (seconds, into = null, until = null) => new Promise(done => {
    let left = seconds * 1000;
    perf().watch((ms, work) => {
      if (into) { into.frames.push(ms); into.work.push(work); }
      left -= into ? ms : Math.min(ms, 100);   // the long picture of a jump does not count as settling
      if (stopped || left <= 0 || until?.()) { perf().watch(null, true); done(); }
    });
  });
  async function arrive(stop) {
    const f = forest(); f.weather(!!stop.rain, true, true); f.timeOfDay(stop.hour ?? .5, true);
    if (stop.room) { f.visitRoom(stop.room); await run(8, null, () => f.secret); } else f.teleport(...stop.at);
    await run(stop.settle || SETTLE);
  }
  async function visit(stop) {
    const f = forest(), got = {frames: [], work: []}; await arrive(stop);
    if (stop.room) await run(ROOM, got);
    else { await run(STAND, got); if (!stopped) f.walkTo(...stop.walk); await run(stop.walkFor || WALK, got); f.stop(); }
    return {name: stop.name, ...summary(got.frames, got.work)};
  }
  async function start(apart = false) {
    if (cover) return;
    go(); if (window.FK.friendsView?.().area !== 'forest') { window.FK.ui.toast('Der Tempo-Test geht nur im Wald.'); return; }
    const from = forest().position, list = [], label = h('p', {role: 'status'}); stopped = false;
    // The cover takes all taps, so nothing else opens while the game walks by itself.
    cover = h('div', {class: 'ff-speed'}, h('div', {class: 'ff-speed-bar'}, label, button('Abbrechen', stop))); root.append(cover); root.classList.add('ff-speed-on');
    document.addEventListener('visibilitychange', hidden);
    try { wake = navigator.wakeLock?.request('screen').catch(() => null); } catch { wake = null; }   // or the phone darkens its screen half way
    const stops = apart ? STOPS.filter(s => APART.includes(s.name)) : STOPS, texts = [];
    try {
      for (const [i, s] of stops.entries()) {
        label.textContent = `${apart ? 'Genaue Messung' : 'Tempo-Test'} ${i + 1}/${stops.length}: ${s.name}`;
        if (apart) { await arrive(s); const f = forest(); texts.push(partsText(s.name, await measureParts({renderer: perf().renderer, scene: f.scene, camera: f.camera, mirror: f.mirror, rest: () => new Promise(requestAnimationFrame), stopped: () => stopped}))); if (stopped) break; continue; }
        const r = await visit(s); if (stopped) break; list.push(r);
      }
    }
    finally {
      const scale = perf().stats.full; perf().watch(null); document.removeEventListener('visibilitychange', hidden); wake?.then(w => w?.release()).catch(() => {}); wake = null;
      forest().teleport(from.x, from.z); restore(); cover.remove(); cover = null; root.classList.remove('ff-speed-on');
      if (texts.length) showText('Genaue Messung', [`Waldpost Genaue Messung, Entwicklung ${window.FK.DEV_VERSION}`, device(), `Fenster ${innerWidth} × ${innerHeight}, Schärfe ${scale}`, ...texts].join('\n'));
      else if (list.length) show(list, {version: window.FK.DEV_VERSION, device: device(), window: `${innerWidth} × ${innerHeight}`, scale}); else window.FK.ui.toast('Der Tempo-Test wurde abgebrochen.');
    }
  }
  const close = () => { cover?.remove(); cover = null; };
  function copier(text) {
    const copy = button('Kopieren', async () => {
      try { await navigator.clipboard.writeText(text); } catch { const area = h('textarea', {class: 'ff-speed-text', readonly: true}); area.value = text; copy.after(area); area.select(); document.execCommand('copy'); area.remove(); }
      copy.textContent = 'Kopiert';
    });
    return copy;
  }
  function showText(title, text) {
    const copy = copier(text); cover = h('div', {class: 'ff-speed ff-speed-done'}, h('div', {class: 'ff-speed-result', role: 'dialog', 'aria-label': title}, h('h2', {text: title}), h('p', {text: 'Was ein Bild die Grafik kostet. Bitte kopieren und einfügen.'}), h('div', {class: 'ff-test-chips'}, copy, button('Schliessen', close)), h('pre', {text})));
    root.append(cover); copy.focus({preventScroll: true});
  }
  function show(list, about) {
    const copy = copier(report(list, about));
    const box = h('div', {class: 'ff-speed-result', role: 'dialog', 'aria-label': 'Tempo-Test'}, h('h2', {text: 'Tempo-Test'}),
      h('p', {text: (list.length < STOPS.length ? `Abgebrochen nach ${list.length} von ${STOPS.length} Orten. ` : '') + 'Bilder pro Sekunde, das Langsamste zuerst.'}),
      ...(capped(list) ? [h('p', {text: 'Überall etwa 30: vermutlich ist der Stromsparmodus an. Bitte ausschalten und nochmals messen.'})] : []),
      h('ol', {}, ...slowestFirst(list).map(r => h('li', {}, h('span', {class: 'ff-fps', 'data-level': fpsLevel(r.fps), text: String(r.fps)}), h('span', {text: r.name}), ...(r.longest > 100 ? [h('small', {text: `Ruckler ${r.longest} ms`})] : [])))),
      h('p', {class: 'ff-speed-about', text: `${about.device}. Gemessen bei voller Schärfe.`}),
      h('div', {class: 'ff-test-chips'}, copy, button('Nochmals', () => { close(); start(); }), button('Schliessen', close)));
    cover = h('div', {class: 'ff-speed ff-speed-done'}, box); root.append(cover); copy.focus({preventScroll: true});
  }
  return {start, get running() { return !!cover; }};
}
