/* Development only (docs/CHANNELS.md): «Orte & Wetter», a button beside the ENTWICKLUNG marker. Its list puts Fuchs
   at a place in the forest at once and sets the weather and the hour, so that something new can be looked at without
   walking there and waiting for rain. «Dankeschön» plays a friend's thank-you without its Aufgaben. game.js creates it only in the development version. */
import {forestPlaces as P} from './forest3d.js';
import {christmasTime} from './world/big/season.js';
import {createSpeedTest} from './speed-test.js';
import {THANKS} from './thanks/friends.js';
const {h} = window.FK;

/* The places of the wood that are not a friend's [name, x, z]: where Fuchs stands well to see or tap them. */
const SPOTS = [
  ['Zuhause', P.home.x, P.home.z + 1.5], ...(christmasTime() ? [['Tannenbaum', 4, 2]] : []), ['Pilzhaus', -13.1, -29.5], ['Teich', 38, -8], ['Wasserfall', 57, -42.6], ['Höhle', 88, -59],
  ['Schnee', 80, -91], ['Hohler Stamm', 50.5, 15.6], ['Hochsitz', -80.5, 7], ['Picknick am Feuer', -7, 44], ['Picknicktisch', 27, 20], ['Apfelbaum', -17, 12.6], ['Sumpf', -13, 65.5],
];
const LIGHT = [['Morgen', 0], ['Nachmittag', .5], ['Abend', 1]];

/** `go` leads out of the den first, `relight` applies the hour again. `thank(id)` plays a thank-you.
    Returns {button, list, hour, close, sky}; `hour` is null while the letters decide, `sky` sets the chosen weather again. */
export function createTestPanel({root, go, relight, thank}) {
  const forest = () => window.FK.friendsForest;
  let hour = null, rain = null;
  const chip = (text, onclick, pressed) => h('button', {type: 'button', class: 'ff-test-chip', text, onclick, ...(pressed ? {'aria-pressed': 'false'} : {})});
  const group = (name, chips) => h('section', {}, h('h2', {text: name}), h('div', {class: 'ff-test-chips'}, ...chips));
  const place = (name, x, z) => chip(name, () => { close(); go(); forest().teleport(x, z); });
  const friends = Object.entries(P).filter(([id]) => id !== 'home' && id !== 'mailman').map(([, p]) => place(p.name.replace(/^Zu /, ''), p.x, p.z));
  const thanks = Object.keys(THANKS).map(id => chip(window.FriendsContent.hosts[id].name, () => { close(); go(); thank(id); }));
  // rain, sun and an hour stay until the same button is tapped again: then the forest decides as usual
  const sky = [['Regen', true], ['Kein Regen', false]].map(([name, on]) => [on, chip(name, () => { rain = rain === on ? null : on; forest().weather(on, rain !== null); show(); }, true)]);
  const light = LIGHT.map(([name, v]) => [v, chip(name, () => { hour = hour === v ? null : v; relight(); show(); }, true)]);
  const show = () => { for (const [on, b] of sky) b.setAttribute('aria-pressed', String(rain === on)); for (const [v, b] of light) b.setAttribute('aria-pressed', String(hour === v)); };
  const speed = createSpeedTest({root, go, restore() { forest().weather(rain ?? false, rain !== null, true); relight(); }});
  // how the picture is smoothed and how sharp it is (picture.js): to look at, with the pictures per second in the corner
  const pick = (names, set, now = names[0][1]) => { const chips = names.map(([name, v]) => [v, chip(name, () => { now = v; set(v); mark(); }, true)]), mark = () => { for (const [v, b] of chips) b.setAttribute('aria-pressed', String(now === v)); }; mark(); return chips.map(c => c[1]); };
  const edges = pick([['Nachgeglättet', 'after'], ['Vom Browser geglättet', 'msaa'], ['Ungeglättet', 'none']], v => window.FK.perf.picture.choose(v), window.FK.perf?.picture?.mode);
  const sharpness = pick([['Von selbst', null], ['1,5', 1.5], ['1,25', 1.25], ['1', 1]], v => window.FK.perf.fix(v));
  const list = h('div', {class: 'ff-test-list', id: 'ff-test-list', hidden: true, role: 'group', 'aria-label': 'Orte und Wetter'},
    group('Tempo', [chip('Tempo-Test starten', () => { close(); speed.start(); }), chip('Genaue Messung', () => { close(); speed.start(true); }), chip('Bildvergleich', () => { close(); speed.start(false, true); }), chip('Live-Messung', () => { close(); speed.start(false, false, true); })]), group('Kanten', edges), group('Schärfe', sharpness), group('Wetter', sky.map(s => s[1])), group('Licht', light.map(l => l[1])), group('Orte', SPOTS.map(s => place(...s))), group('Freunde', friends), group('Dankeschön', thanks));
  const button = h('button', {type: 'button', class: 'ff-test-button', text: 'Orte & Wetter', 'aria-expanded': 'false', 'aria-controls': 'ff-test-list', onclick: () => { list.hidden = !list.hidden; button.setAttribute('aria-expanded', String(!list.hidden)); }});
  function close() { list.hidden = true; button.setAttribute('aria-expanded', 'false'); }
  return {button, list, close, sky() { if (rain !== null) forest().weather(rain, true, true); }, get hour() { return hour; }};
}
