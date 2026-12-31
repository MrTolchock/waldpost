/* Offline woodland sound. Local field recordings of birds, foliage and running water join
   weather, footsteps and discovery sounds: recordings too (recordings.js), and a few made with Web Audio, which
   also stand in until the files have loaded. soundscape.js
   schedules each source. Recording credits and licences are in assets/audio/credits.html. */
import {createDirector, heardFrom} from './soundscape.js';
import {createSurround, open} from './surround.js';
import {TAKES, ALONE, createRecordings} from './recordings.js';
import {createWorksSounds} from './works-sounds.js';

const r = (a, b) => a + (b - a) * Math.random(), pick = list => list[Math.floor(Math.random() * list.length)];

/* ---------- building blocks ---------- */
export function makeNoise(ctx, colour, seconds) {
  const n = Math.floor(ctx.sampleRate * seconds), buffer = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) { const data = buffer.getChannelData(channel); let brown = 0;
    for (let i = 0; i < n; i++) { const white = Math.random() * 2 - 1; brown = (brown + white * .025) / 1.025; data[i] = colour === 'brown' ? brown * 3 : white * .35; }
    const fade = Math.floor(ctx.sampleRate * .04); for (let i = 0; i < fade; i++) data[i] = data[n - fade + i] * (1 - i / fade) + data[i] * (i / fade);   // seamless loop
  } return buffer;
}
const done = (...nodes) => () => nodes.forEach(n => n.disconnect());
const filter = (ctx, type, frequency, q = .5) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = frequency; f.Q.value = q; return f; };
// One sung or struck tone: glides from f to f1, soft start, soft end.
function tone(ctx, out, {t, dur, f, f1 = f, gain, type = 'sine', attack = .012, release = dur * .55, harm = 0}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.setValueAtTime(gain, t + Math.max(attack, dur - release)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02); o.onended = done(o, g);
  if (harm) tone(ctx, out, {t, dur, f: f * 2, f1: f1 * 2, gain: gain * harm, attack, release});
  return t + dur;
}
// A short breath of filtered noise: rustle, thud, knock.
function hiss(ctx, out, noise, {t, dur, gain, type = 'bandpass', f, f1 = f, q = 1, attack = .004}) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (f1 !== f) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(Math.max(gain * .02, .00002), t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .012);
  s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * Math.max(.1, noise.duration - dur - .3), dur + .05); s.onended = done(s, fl, g);
  return t + dur;
}

// A sung syllable whose pitch follows a curve: `path` is [[fraction of the syllable, frequency], …]; a light
// vibrato and a rounded swell make it sound like a bird rather than a whistle.
function syllable(ctx, out, {t, dur, path, gain, vib = 0, attack = .006}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), n = 24, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const u = i / (n - 1); let k = 0; while (k < path.length - 2 && path[k + 1][0] < u) k++; const [u0, f0] = path[k], [u1, f1] = path[k + 1], e = Math.min(1, Math.max(0, (u - u0) / ((u1 - u0) || 1)));
    curve[i] = (f0 + (f1 - f0) * e * e * (3 - 2 * e)) * (1 + vib * Math.sin(u * dur * 70)); }
  o.frequency.setValueCurveAtTime(curve, t, dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(attack, dur * .3)); g.gain.setTargetAtTime(0, t + dur * .55, dur * .18); g.gain.linearRampToValueAtTime(0, t + dur + .03);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); o.onended = done(o, g); return t + dur;
}

/* ---------- voices: each sings one phrase starting at t and returns when it ends ---------- */
export const voices = {
  // Amsel: a few mellow flute notes, each bending a little, sometimes a soft twitter at the end
  blackbird(ctx, out, t) { const notes = [1568, 1760, 1976, 2093, 2349, 2637, 2794]; let i = Math.floor(r(1, 5));
    for (let k = Math.floor(r(3, 6)); k > 0; k--) { const f = notes[i] * r(.985, 1.015), dur = r(.17, .33); tone(ctx, out, {t, dur, f, f1: f * pick([.92, .96, 1.04, 1.09, 1.12]), gain: .075, attack: .03, release: dur * .5, harm: .22}); t += dur + r(.04, .1); i = Math.min(notes.length - 1, Math.max(0, i + pick([-2, -1, 1, 1, 2]))); }
    if (Math.random() < .4) for (let k = 0; k < 3; k++) { tone(ctx, out, {t, dur: .05, f: r(3300, 3900), f1: r(3600, 4200), gain: .022, attack: .008}); t += .075; }
    return t; },
  // Buchfink: a quick run downhill that ends in a flourish
  chaffinch(ctx, out, t) { const n = Math.floor(r(8, 13)), top = r(4000, 4500);
    for (let k = 0; k < n; k++) { const f = top * (2550 / top) ** (k / (n - 1)) * r(.985, 1.015), dur = .07 - k * .0018; tone(ctx, out, {t, dur, f, f1: f * .93, gain: .042, attack: .008}); t += .135 - k * .005; }
    tone(ctx, out, {t, dur: .09, f: 2600, f1: 3450, gain: .045, attack: .01}); return tone(ctx, out, {t: t + .09, dur: .13, f: 3450, f1: 2250, gain: .045, attack: .005}); },
  // Kohlmeise: two notes, see-saw
  greatTit(ctx, out, t) { const hi = r(3750, 4200), lo = hi * r(.76, .8);
    for (let k = Math.floor(r(3, 5)); k > 0; k--) { tone(ctx, out, {t, dur: .11, f: hi, f1: hi * .985, gain: .045, attack: .01}); tone(ctx, out, {t: t + .15, dur: .12, f: lo, f1: lo * .985, gain: .045, attack: .01}); t += r(.33, .37); }
    return t; },
  // Blaumeise: two or three thin notes and a little trill
  blueTit(ctx, out, t) { const f = r(4700, 5200);
    for (let k = Math.floor(r(2, 4)); k > 0; k--) { tone(ctx, out, {t, dur: .075, f, f1: f * .97, gain: .03, attack: .008}); t += .13; }
    const tr = f * r(.8, .86); for (let k = Math.floor(r(9, 15)); k > 0; k--) { tone(ctx, out, {t, dur: .03, f: tr, f1: tr * .97, gain: .026, attack: .005}); t += .046; }
    return t; },
  // Ringeltaube: five soft low coos
  dove(ctx, out, t) { const f = r(430, 480); for (const [dur, gap, up] of [[.3, .12, 1], [.52, .14, 1.07], [.3, .34, 1], [.28, .12, 1], [.3, 0, .97]]) { tone(ctx, out, {t, dur, f: f * up, f1: f * up * .95, gain: .1, attack: .07, release: dur * .6, harm: .08}); t += dur + gap; } return t; },
  // Kuckuck, far away: two notes, a third apart, two to four times
  cuckoo(ctx, out, t) { const f = r(640, 680); for (let k = Math.floor(r(2, 5)); k > 0; k--) { tone(ctx, out, {t, dur: .2, f, gain: .1, attack: .025, harm: .12}); tone(ctx, out, {t: t + .3, dur: .3, f: f * .8, gain: .1, attack: .025, harm: .12}); t += r(1.1, 1.25); } return t; },
  // Specht, far away: a short drum roll on a hollow trunk
  woodpecker(ctx, out, t, noise) { const n = Math.floor(r(11, 17)), f = r(900, 1300); for (let k = 0; k < n; k++) { const g = .11 * (1 - .55 * k / n); hiss(ctx, out, noise, {t, dur: .022, gain: g, f, q: 4, attack: .002}); tone(ctx, out, {t, dur: .02, f: f * .7, f1: f * .45, gain: g * .5, attack: .002}); t += .058 - k * .0012; } return t; },
  // Rotkehlchen: a wistful, tinkling phrase: thin high notes, little slurs and quick trills, wandering up and down
  robin(ctx, out, t) { for (let k = Math.floor(r(5, 10)); k > 0; k--) { const kind = Math.random();
      if (kind < .45) { const f = r(3200, 7200), dur = r(.06, .16); t = syllable(ctx, out, {t, dur, path: [[0, f], [1, f * pick([.7, .82, 1.18, 1.3])]], gain: .028}); }
      else if (kind < .75) { const f = r(4200, 6800); for (let j = Math.floor(r(3, 7)); j > 0; j--) t = syllable(ctx, out, {t, dur: .028, path: [[0, f], [1, f * .9]], gain: .022}) + .012; }
      else { const f = r(2600, 3600); t = syllable(ctx, out, {t, dur: r(.18, .3), path: [[0, f], [.5, f * 1.25], [1, f * .95]], gain: .03, vib: .012}); }
      t += r(.03, .09); } return t; },
  // Zaunkönig: tiny bird, big voice: a fast, bright tumble of notes and two rattling trills at different pitches
  wren(ctx, out, t) { for (let k = Math.floor(r(4, 8)); k > 0; k--) { const f = r(4500, 7500); t = syllable(ctx, out, {t, dur: .045, path: [[0, f], [1, f * r(.8, 1.15)]], gain: .036}) + .02; }
    for (const f of [r(4200, 5200), r(5600, 6600)]) { for (let j = Math.floor(r(10, 18)); j > 0; j--) t = syllable(ctx, out, {t, dur: .026, path: [[0, f * 1.08], [1, f * .9]], gain: .034}) + .018; t += .04; }
    return t; },
  // Mönchsgrasmücke: a soft chattering warble that breaks into a clear, loud flute phrase
  blackcap(ctx, out, t) { for (let k = Math.floor(r(8, 14)); k > 0; k--) { const f = r(2400, 5200); t = syllable(ctx, out, {t, dur: r(.035, .07), path: [[0, f], [1, f * r(.75, 1.3)]], gain: .016}) + .012; }
    const base = r(1700, 2100); for (const [m, d] of [[1, .14], [1.33, .12], [1.5, .2], [1.2, .14], [1.68, .26]].slice(0, Math.floor(r(3, 6)))) t = syllable(ctx, out, {t, dur: d, path: [[0, base * m * .96], [.4, base * m * 1.04], [1, base * m]], gain: .06, vib: .008}) + .035;
    return t; },
  // Singdrossel: each little motif is sung two to four times before the next
  thrush(ctx, out, t) { for (let m = Math.floor(r(2, 4)); m > 0; m--) { const notes = Array.from({length: Math.floor(r(1, 4))}, () => [r(2200, 4800), r(.07, .16), pick([.8, .95, 1.12, 1.25])]);
      for (let rep = Math.floor(r(2, 5)); rep > 0; rep--) { for (const [f, d, bend] of notes) t = syllable(ctx, out, {t, dur: d, path: [[0, f], [1, f * bend]], gain: .045, vib: .006}) + .025; t += .09; } t += r(.25, .45); } return t; },
  // Kleiber: loud rising whistles, tüi tüi tüi, or a quick wiwiwi
  nuthatch(ctx, out, t) { const fast = Math.random() < .35, f = fast ? r(2600, 3000) : r(1500, 1800);
    for (let k = Math.floor(fast ? r(10, 16) : r(4, 8)); k > 0; k--) t = syllable(ctx, out, {t, dur: fast ? .05 : .17, path: fast ? [[0, f], [1, f * 1.12]] : [[0, f], [.7, f * 1.45], [1, f * 1.5]], gain: .05}) + (fast ? .03 : .11);
    return t; },
  // Tannenmeise (in the spruce): a quick, high see-saw, sitüi sitüi, lighter than the great tit's
  coalTit(ctx, out, t) { const hi = r(6000, 6800), lo = hi * r(.68, .74); for (let k = Math.floor(r(3, 6)); k > 0; k--) { t = syllable(ctx, out, {t, dur: .07, path: [[0, hi], [1, hi * .96]], gain: .03}) + .02; t = syllable(ctx, out, {t, dur: .09, path: [[0, lo], [1, lo * 1.12]], gain: .03}) + .09; } return t; },
  // Eichelhäher, now and then and far: a hoarse screech
  jay(ctx, out, t, noise) { for (let k = Math.floor(r(1, 3)); k > 0; k--) { for (let p = 0; p < 7; p++) hiss(ctx, out, noise, {t: t + p * .028, dur: .03, gain: .09 * (1 - p / 9), f: r(1700, 2400), q: 2.5, attack: .003}); t += .45; } return t; },
  owl(ctx, out, t) {
    const f = r(325, 405);
    for (const [offset, dur] of [[0, .19], [.37, .65]]) {
      syllable(ctx, out, {t: t + offset, dur, path: [[0, f * .9], [.35, f], [1, f * .86]], gain: .085, attack: .06});
    }
    return t + 1.1;
  },
  // Frosch: two to four short, purring croaks
  frog(ctx, out, t) { const f = r(430, 560);
    for (let k = Math.floor(r(2, 5)); k > 0; k--) { const dur = r(.2, .3); for (let p = 0; p * .036 < dur; p++) tone(ctx, out, {t: t + p * .036, dur: .03, f: f * (1 + .25 * Math.sin(p * .5)), f1: f * .8, gain: .06, attack: .004, harm: .3}); t += dur + r(.16, .3); }
    return t; },
  // Grille: a soft, even chirping for a few seconds
  cricket(ctx, out, t) { const f = r(4100, 4600); for (let k = Math.floor(r(6, 12)); k > 0; k--) { for (let p = 0; p < 3; p++) tone(ctx, out, {t: t + p * .03, dur: .02, f, gain: .014, attack: .004}); t += r(.27, .31); } return t; },
  // Biene: a hum that passes by
  bee(ctx, out, t) { const f = r(150, 185), dur = r(1.4, 2.2), o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * r(.9, 1.12), t + dur);
    lp.type = 'lowpass'; lp.frequency.value = 700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + dur * .45); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02); o.onended = done(o, lp, g); return t + dur; },
};
const recordedBirds = ['blackbird', 'blackcap', 'blueTit', 'chaffinch', 'coalTit', 'cuckoo', 'greatTit', 'jay', 'nuthatch', 'robin', 'thrush', 'wren'];

async function readRecording(ctx, name) {
  const url = new URL(`../../assets/audio/${name}.mp3`, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Missing recording: ${name}`);
  return ctx.decodeAudioData(await response.arrayBuffer());
}

const fetchBed = async name => { const response = await fetch(new URL(`../../assets/audio/beds/${name}.mp3`, import.meta.url)); if (!response.ok) throw new Error(`Missing recording: ${name}`); return response.arrayBuffer(); };

let dryLeaves = null;
export const loadDryLeaves = ctx => readRecording(ctx, 'dry-leaves').then(b => { dryLeaves = b; }).catch(() => { /* the made-up rustle stands in */ });

/* A recorded sound in place of a made-up one. The context's own set of recordings is found through the context, so
   the many places that call details[…](ctx, …) and footstep(ctx, …) need not pass it along. */
const recordingsOf = new WeakMap();
export function loadRecordings(ctx) { const set = createRecordings(ctx, readRecording); recordingsOf.set(ctx, set); return set.ready; }
const recorded = (ctx, name, out, t, options) => recordingsOf.get(ctx)?.play(name, out, t, options) || 0;

// Every file holds two phrases in equal-length slots. Each species alternates them
// without repeating the same recording on consecutive calls.
export function createBirdPlayer(ctx) {
  const songs = new Map();
  const ready = Promise.all(recordedBirds.map(async kind => {
    try {
      const buffer = await readRecording(ctx, kind);
      songs.set(kind, {buffer, phrase: Math.floor(Math.random() * 2)});
    } catch { /* The procedural voice also works before the offline cache is ready. */ }
  }));
  function play(kind, out, t, noise) {
    const song = songs.get(kind);
    if (!song) return recorded(ctx, kind, out, t) || voices[kind](ctx, out, t, noise);
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = song.buffer;
    const length = song.buffer.duration / 2;
    source.playbackRate.value = r(.982, 1.018);
    gain.gain.value = .38;
    source.connect(gain);
    gain.connect(out);
    source.onended = done(source, gain);
    source.start(t, song.phrase * length, length);
    song.phrase = 1 - song.phrase;
    return t + length / source.playbackRate.value;
  }
  return {play, ready, get count() { return songs.size; }};
}

/* One footstep on a kind of ground. The meadow shares the grass, the beaver's dam the forest floor with its twigs. */
const STEP_SOUND = {meadow: 'grass', sticks: 'needles'};
export function footstep(ctx, out, noise, ground, t, level = 1, foliage) {
  const v = level * r(.75, 1.1), w = r(.88, 1.12);
  if (recorded(ctx, 'step-' + (STEP_SOUND[ground] || ground), out, t, {level: v, low: .92, high: 1.08})) return;
  const thump = (f, gain, dur = .05) => tone(ctx, out, {t, dur, f, f1: f * .6, gain: gain * v, attack: .004});
  // The lift of the paw brushes real foliage after the weight has landed.
  if (foliage && ['needles', 'grass', 'meadow', 'sticks'].includes(ground)) {
    hiss(ctx, out, foliage, {t: t + r(.035, .075), dur: r(.07, .15), gain: .22 * v,
      type: 'lowpass', f: (ground === 'needles' ? 2600 : 4100) * w, attack: .013});
  }
  // (small loudspeakers carry little below 200 Hz, so a step is mostly its rustle; the thump only rounds it off)
  if (ground === 'water') {
    hiss(ctx, out, noise, {t, dur: .1, f: 2150 * w, f1: 650, q: .7, gain: .3 * v});
    for (let i = 0; i < 3; i++) details.bubble(ctx, out, noise, t + r(.04, .19), v);
  } else if (ground === 'wood') { tone(ctx, out, {t, dur: .09, f: 340 * w, f1: 285 * w, gain: .055 * v, attack: .003, harm: .2}); hiss(ctx, out, noise, {t, dur: .04, gain: .2 * v, f: 900 * w, q: 3}); }
  else if (ground === 'sticks') { hiss(ctx, out, noise, {t, dur: .045, gain: .32 * v, f: 1500 * w, q: 2.5}); hiss(ctx, out, noise, {t: t + .03, dur: .025, gain: .15 * v, f: 2600 * w, q: 2}); thump(210, .02); }
  else if (ground === 'earth') { hiss(ctx, out, noise, {t, dur: .06, gain: .17 * v, type: 'lowpass', f: 1300 * w}); hiss(ctx, out, noise, {t: t + .01, dur: .02, gain: .05 * v, f: 3200, q: 1}); thump(180, .035); }
  else if (ground === 'rock') { hiss(ctx, out, noise, {t, dur: .03, gain: .28 * v, f: 2100 * w, q: 2}); thump(240, .015, .03); }
  else if (ground === 'wet') { hiss(ctx, out, noise, {t, dur: .12, gain: .2 * v, type: 'lowpass', f: 1250 * w, f1: 450, attack: .012}); tone(ctx, out, {t: t + .05, dur: .05, f: 420 * w, f1: 760 * w, gain: .02 * v, attack: .006}); }
  else if (ground === 'snow') { hiss(ctx, out, noise, {t, dur: .11, gain: .2 * v, type: 'lowpass', f: 2100 * w, f1: 900, attack: .012}); hiss(ctx, out, noise, {t: t + .035, dur: .05, gain: .09 * v, f: 3400 * w, q: 1.2, attack: .008}); }   // a soft crunch
  else if (ground === 'meadow') { hiss(ctx, out, noise, {t, dur: .12, gain: .17 * v, f: 3100 * w, q: .6, attack: .02}); thump(190, .012); }
  else if (ground === 'den') { hiss(ctx, out, noise, {t, dur: .07, gain: .15 * v, type: 'lowpass', f: 900 * w, attack: .01}); hiss(ctx, out, noise, {t: t + .015, dur: .03, gain: .04 * v, f: 2400 * w, q: 1.2, attack: .006}); thump(170, .02); }   // a soft paw on the den's packed earth
  else if (ground === 'needles') { hiss(ctx, out, noise, {t, dur: .085, gain: .2 * v, f: 1400 * w, q: .7, attack: .008}); thump(185, .02); }
  else { hiss(ctx, out, noise, {t, dur: .075, gain: .2 * v, f: 2400 * w, q: .8, attack: .006}); thump(195, .016); }   // grass
}
const madeUp = {
  // a hollow knock somewhere in the old wood (a branch, a woodpecker's single blow)
  hollow(ctx, out, noise, t, level = 1) { for (let k = Math.floor(r(1, 4)); k > 0; k--) { const f = r(220, 320); tone(ctx, out, {t, dur: .09, f, f1: f * .85, gain: .07 * level, attack: .002, harm: .5}); hiss(ctx, out, noise, {t, dur: .02, gain: .05 * level, f: 1600, q: 1.5}); t += r(.28, .5); } },
  // wind high on the peak: one gust that swells and dies away (there is no steady wind)
  gust(ctx, out, noise, t, level = 1) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), dur = r(2.6, 4.2); s.buffer = noise; f.type = 'bandpass'; f.Q.value = .6;
    f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(r(800, 1100), t + dur * .45); f.frequency.linearRampToValueAtTime(420, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 * level, t + dur * .4); g.gain.linearRampToValueAtTime(.05 * level, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * Math.max(.1, noise.duration - dur - .3), dur + .1); s.onended = done(s, f, g); },
  // a drop falling into the cave's pool, and the rock giving it back twice
  drip(ctx, out, noise, t, level = 1) { const f = r(1300, 2300); for (let k = 0; k < 3; k++) { const g = .045 * level * Math.pow(.38, k); syllable(ctx, out, {t: t + k * .23, dur: .07, path: [[0, f * .82], [.5, f * 1.15], [1, f * 1.3]], gain: g}); } },
  // A few distant squeaks as the bats leave the cave.
  bats(ctx, out, noise, t, level = 1) {
    for (let k = 0; k < 5; k++) { const f = r(5200, 6800), at = t + .3 + k * r(.28, .5); syllable(ctx, out, {t: at, dur: .05, path: [[0, f], [.5, f * 1.08], [1, f * .9]], gain: .012 * level}); } },
  // the mailman's whistle when a new letter is ready: a short note and a long rising one, a little off-key
  whistle(ctx, out, noise, t, level = 1) { const f = r(1650, 1800); syllable(ctx, out, {t, dur: .16, path: [[0, f * .9], [.6, f * 1.05], [1, f]], gain: .08 * level, vib: .004}); syllable(ctx, out, {t: t + .24, dur: .5, path: [[0, f], [.35, f * 1.33], [1, f * 1.38]], gain: .085 * level, vib: .01}); },
  // one-off sounds for what Fuchs does at the things to discover (forest3d.js `react`)
  sniff(ctx, out, noise, t, level = 1) { for (let k = 0; k < 4; k++) hiss(ctx, out, noise, {t: t + k * r(.11, .15), dur: r(.05, .08), gain: .1 * level, f: r(3200, 4200), q: 1.2, attack: .008}); },
  // the woods up close: his paw on a trunk, the woodpecker's answer, a ripe pod bursting, earth being pushed up from below
  pop(ctx, out, noise, t, level = 1) { const f = r(900, 1300); hiss(ctx, out, noise, {t, dur: .018, gain: .13 * level, f: f * 2.2, q: 1.1, attack: .001}); tone(ctx, out, {t, dur: .035, f, f1: f * .5, gain: .04 * level, attack: .002}); for (let k = 0; k < 4; k++) hiss(ctx, out, noise, {t: t + r(.15, .5), dur: .01, gain: .025 * level, f: r(3000, 5000), q: 2, attack: .001}); },
  dig(ctx, out, noise, t, level = 1) { for (let k = 0; k < 5; k++) hiss(ctx, out, noise, {t: t + k * r(.05, .09), dur: r(.07, .13), gain: .11 * level * r(.6, 1), type: 'lowpass', f: r(700, 1200), f1: 420, attack: .012}); for (let k = 0; k < 5; k++) hiss(ctx, out, noise, {t: t + .25 + k * r(.05, .1), dur: .012, gain: .03 * level, f: r(1800, 3600), q: 1.5, attack: .001}); },
  knock(ctx, out, noise, t, level = 1) { for (let k = 0; k < 2; k++) { const f = r(150, 175); tone(ctx, out, {t: t + k * .2, dur: .22, f, f1: f * .82, gain: .09 * level, attack: .002, harm: .45}); hiss(ctx, out, noise, {t: t + k * .2, dur: .03, gain: .05 * level, type: 'lowpass', f: 900}); } },
  // paws landing on an old stone with moss on it
  pawstone(ctx, out, noise, t, level = 1) { const w = r(.85, 1.15); hiss(ctx, out, noise, {t, dur: .05, gain: .16 * level, type: 'lowpass', f: 1100 * w, attack: .003}); hiss(ctx, out, noise, {t: t + .035, dur: .03, gain: .07 * level, f: 2300 * w, q: 1.6, attack: .002}); tone(ctx, out, {t, dur: .045, f: 230 * w, f1: 140, gain: .03 * level, attack: .003}); },
  // dry beech leaves, a recording: eight short pieces of a second each, the last two for a whole heap that flies up
  dryleaves(ctx, out, noise, t, level = 1) { if (!dryLeaves) return void madeUp.rustle(ctx, out, noise, t, level * .5); const s = ctx.createBufferSource(), g = ctx.createGain(), many = level > 1.2, k = many ? 6 + (Math.random() < .5 ? 0 : 1) : Math.floor(Math.random() * 6); s.buffer = dryLeaves; s.playbackRate.value = r(.9, 1.08); g.gain.value = (many ? .34 : .4) * level; s.connect(g); g.connect(out); s.onended = done(s, g); s.start(t, k + .14, .83); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((many ? .34 : .4) * level, t + .02); },   // each take begins with a stretch of near silence: he would land before it is heard
  crackle(ctx, out, noise, t, level = 1) { for (let k = 0; k < 14; k++) hiss(ctx, out, noise, {t: t + Math.random() * 2.6, dur: r(.006, .02), gain: r(.04, .12) * level, f: r(1500, 5200), q: r(.8, 2.5), attack: .001}); },
  // stepping into the cave: water splashes somewhere further in
  cavesplash(ctx, out, noise, t, level = 1) { madeUp.plop(ctx, out, noise, t, level); },
  twig(ctx, out, noise, t, level) { for (let k = 0; k < 2 + (Math.random() < .5); k++) hiss(ctx, out, noise, {t: t + k * r(.025, .05), dur: .016, gain: .2 * level * r(.6, 1), f: 2600, q: .7, attack: .001}); },
  /* ---- inside the den ---- */
  // the old tree the den is dug under gives a slow, soft creak now and then
  creak(ctx, out, noise, t, level = 1) { const dur = r(.5, 1.1), o = ctx.createOscillator(), bp = filter(ctx, 'bandpass', r(650, 1050), 5), g = ctx.createGain(), f = r(28, 42);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * r(1.4, 1.9), t + dur * .6); o.frequency.linearRampToValueAtTime(f * r(1, 1.3), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2 * level, t + dur * .25); g.gain.linearRampToValueAtTime(.14 * level, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(bp); bp.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02); o.onended = done(o, bp, g); },
  // a few crumbs of earth trickle from the roots in the ceiling
  trickle(ctx, out, noise, t, level = 1) { for (let k = Math.floor(r(5, 10)); k > 0; k--) { t += r(.03, .11); hiss(ctx, out, noise, {t, dur: r(.008, .02), gain: r(.02, .05) * level, f: r(1800, 4200), q: r(1, 2.5), attack: .001}); } },
  // the letter comes through the flap in the door: the lid squeaks open, the envelope slides through, the lid
  // claps shut and the letter lands on the floor (timed to the den-letter animation in css/friends.css)
  letterbox(ctx, out, noise, t, level = 1) {
    syllable(ctx, out, {t: t + .5, dur: .22, path: [[0, 1900], [.6, 2300], [1, 2150]], gain: .012 * level});
    hiss(ctx, out, noise, {t: t + .85, dur: .65, gain: .06 * level, f: 2600, f1: 1500, q: .8, attack: .12});
    for (const [at, f, g] of [[1.72, 1250, .07], [1.78, 1650, .035]]) { tone(ctx, out, {t: t + at, dur: .07, f, f1: f * .92, gain: g * level, attack: .002, harm: .6}); hiss(ctx, out, noise, {t: t + at, dur: .025, gain: g * 1.4 * level, f: 3400, q: 1.5, attack: .001}); }
    hiss(ctx, out, noise, {t: t + 2.2, dur: .12, gain: .07 * level, type: 'lowpass', f: 1600, f1: 700, attack: .006}); },
  // the round door: the latch, a short creak and the door falling to
  door(ctx, out, noise, t, level = 1) { tone(ctx, out, {t, dur: .05, f: 900, f1: 760, gain: .028 * level, attack: .002, harm: .5}); hiss(ctx, out, noise, {t, dur: .02, gain: .04 * level, f: 2800, q: 1.5, attack: .001});
    madeUp.creak(ctx, out, noise, t + .12, .6 * level);
    tone(ctx, out, {t: t + .95, dur: .16, f: 120, f1: 85, gain: .06 * level, attack: .003, harm: .4}); hiss(ctx, out, noise, {t: t + .95, dur: .06, gain: .045 * level, type: 'lowpass', f: 1100}); },
  // Fuchs bites the apple: a crisp crunch, then a little chewing
  crunch(ctx, out, noise, t, level = 1) { for (let k = 0; k < 9; k++) hiss(ctx, out, noise, {t: t + k * r(.012, .022), dur: r(.012, .03), gain: r(.09, .19) * level * (1 - k / 12), f: r(2200, 4800), q: r(1.2, 3), attack: .001});
    for (let k = 0; k < 3; k++) hiss(ctx, out, noise, {t: t + .35 + k * r(.2, .26), dur: .07, gain: .03 * level, type: 'lowpass', f: 1300, attack: .01}); },
  // in the bath tub: water sloshing and a few bubbles
  splash(ctx, out, noise, t, level = 1) { hiss(ctx, out, noise, {t, dur: .5, gain: .12 * level, type: 'lowpass', f: 2600, f1: 700, attack: .05}); hiss(ctx, out, noise, {t: t + .08, dur: .3, gain: .05 * level, f: 4200, f1: 2000, q: .8, attack: .02});
    for (let k = Math.floor(r(3, 6)); k > 0; k--) { const f = r(500, 1300); tone(ctx, out, {t: t + r(.2, .9), dur: r(.04, .08), f, f1: f * r(1.5, 2.2), gain: .025 * level, attack: .005}); } },
  // Fuchs asleep: one slow, soft breath in and out
  breath(ctx, out, noise, t, level = 1) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), inn = r(1.2, 1.5), out2 = r(1.6, 2); s.buffer = noise; f.type = 'bandpass'; f.Q.value = .7;
    f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1100, t + inn); f.frequency.linearRampToValueAtTime(520, t + inn + out2);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.032 * level, t + inn * .8); g.gain.linearRampToValueAtTime(.01 * level, t + inn); g.gain.linearRampToValueAtTime(.04 * level, t + inn + .3); g.gain.linearRampToValueAtTime(0, t + inn + out2);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * Math.max(.1, noise.duration - inn - out2 - .3), inn + out2 + .1); s.onended = done(s, f, g); },
  // the little secrets of the forest: Fuchs blows at a dandelion; dry leaves; a stone is moved; a pebble leaves his paw and
  // skips over the water; snow is patted; a drop falls from the spider's web
  blow(ctx, out, noise, t, level = 1) { hiss(ctx, out, noise, {t, dur: .85, gain: .12 * level, f: 1250, f1: 620, q: .8, attack: .16}); hiss(ctx, out, noise, {t: t + .05, dur: .6, gain: .035 * level, f: 3400, f1: 2300, q: .7, attack: .12}); },
  rustle(ctx, out, noise, t, level = 1) { for (let k = 0; k < 13; k++) hiss(ctx, out, noise, {t: t + r(0, .5) * (.4 + k / 13), dur: r(.02, .07), gain: r(.04, .13) * level, f: r(2300, 5200), q: r(.8, 2), attack: .004}); hiss(ctx, out, noise, {t, dur: .34, gain: .07 * level, f: 2700, f1: 1500, q: .6, attack: .03}); },
  stone(ctx, out, noise, t, level = 1) { tone(ctx, out, {t, dur: .1, f: 150, f1: 95, gain: .07 * level, attack: .004, harm: .3}); hiss(ctx, out, noise, {t, dur: .12, gain: .12 * level, type: 'lowpass', f: 1500, f1: 500, attack: .005}); hiss(ctx, out, noise, {t: t + .05, dur: .16, gain: .035 * level, f: 2600, q: 1.2, attack: .02}); },
  throw(ctx, out, noise, t, level = 1) { hiss(ctx, out, noise, {t, dur: .2, gain: .06 * level, f: 900, f1: 2100, q: 1.1, attack: .07}); },
  skip(ctx, out, noise, t, level = 1) { const f = r(620, 760); hiss(ctx, out, noise, {t, dur: .045, gain: .13 * level, f: 3300, f1: 1900, q: .9, attack: .002}); tone(ctx, out, {t: t + .01, dur: .07, f, f1: f * 1.7, gain: .035 * level, attack: .004}); },
  snow(ctx, out, noise, t, level = 1) { for (let k = 0; k < 3; k++) hiss(ctx, out, noise, {t: t + k * r(.05, .08), dur: .1, gain: .13 * level, type: 'lowpass', f: r(1500, 2300), f1: 800, attack: .014}); },
  tick(ctx, out, noise, t, level = 1) { for (let k = 0; k < 6; k++) { const f = r(1700, 3100); tone(ctx, out, {t: t + .25 + k * r(.07, .13), dur: .05, f, f1: f * 1.25, gain: .012 * level, attack: .003}); } },
  bubble(ctx, out, noise, t, level) { const f = r(480, 1500), dur = r(.035, .09); tone(ctx, out, {t, dur, f, f1: f * r(1.4, 2.1), gain: r(.008, .026) * level, attack: .006}); },
  // the green woodpecker's laugh: ten clear notes, a little lower towards the end
  yaffle(ctx, out, noise, t, level = 1) { for (let k = 0; k < 10; k++) syllable(ctx, out, {t: t + .05 + k * .204, dur: .15, path: [[0, 1500 - k * 22], [.35, 2050 - k * 30], [1, 1450 - k * 22]], gain: .03 * level * (1 - k / 16)}); },
  // the red stag's call: a long groan that sinks, and a shorter one after it
  // stag and boar: only as recordings, and nothing at all until those are there
  roar() {}, bellow() {}, rootle() {}, grunt() {}, piglet() {}, chirp() {},
  // the stag beetle in the air: a deep hum that swells and fades
  hum(ctx, out, noise, t, level = 1) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 700; for (let k = 0; k <= 9; k++) o.frequency.linearRampToValueAtTime(92 + (k % 2 ? 7 : 0) + r(0, 5), t + k * .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.014 * level, t + 1.9); g.gain.linearRampToValueAtTime(.004 * level, t + 3.4); g.gain.linearRampToValueAtTime(0, t + 4.5); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 4.55); o.onended = done(o, f, g); },
  // at the well: the crank runs back and the bucket hits the water, one turn of the crank, lapping, water poured out
  unwind(ctx, out, noise, t, level = 1) { for (let k = 0; k < 10; k++) madeUp.windlass(ctx, out, noise, t + 1.8 * Math.sqrt(k / 10), level * .5); },
  windlass(ctx, out, noise, t, level = 1) { hiss(ctx, out, noise, {t, dur: .07, gain: .07 * level, f: r(700, 950), q: 2}); hiss(ctx, out, noise, {t: t + .2, dur: .05, gain: .05 * level, f: r(900, 1200), q: 2.5}); },
  wellsplash(ctx, out, noise, t, level = 1) { madeUp.splash(ctx, out, noise, t, level); madeUp.splash(ctx, out, noise, t + .4, level * .35); },
  lap(ctx, out, noise, t, level = 1) { for (let k = 0; k < 6; k++) hiss(ctx, out, noise, {t: t + k * .45, dur: .09, gain: .05 * level, f: r(1300, 1900), q: 1.4, attack: .02}); },
  pour(ctx, out, noise, t, level = 1) { hiss(ctx, out, noise, {t, dur: 1.4, gain: .05 * level, f: 2100, f1: 1500, q: .7, attack: .15}); },
  hush() { /* only recordings are long enough to be cut short */ },
  plop(ctx, out, noise, t, level) { const f = r(260, 420); tone(ctx, out, {t, dur: .09, f, f1: f * 2.2, gain: .05 * level, attack: .006}); hiss(ctx, out, noise, {t: t + .02, dur: .08, gain: .02 * level, type: 'lowpass', f: 1200, f1: 500}); },
};
/* What the game plays: the recording where there is one, otherwise the made-up sound. Some are put together here. */
const composed = {
  // the drop, and the rock giving it back twice
  drip(ctx, out, t, level) { const pitch = r(.85, 1.12); let end = 0; for (let k = 0; k < (recordingsOf.get(ctx)?.space ? 1 : 3); k++) end = recorded(ctx, 'drip', out, t + k * .23, {level: level * .38 ** k, low: pitch, high: pitch}); return end; },
  // Fuchs walks off from the well: what was still sounding there ends
  hush(ctx) { recordingsOf.get(ctx)?.hush(['unwind', 'wellsplash', 'lap', 'pour', 'inhale', 'blow', 'crackle']); return true; },
  // one push from below, one pat on the snow, one bite, one sip: the first part of a longer recording
  heave(ctx, out, t, level) { return recorded(ctx, 'dig', out, t, {level, lasts: .42}); },
  pat(ctx, out, t, level) { return recorded(ctx, 'snow', out, t, {level, lasts: .34}); },
  bite(ctx, out, t, level) { return recorded(ctx, 'crunch', out, t, {level, lasts: .3, low: .85, high: 1}); },
  sip(ctx, out, t, level) { return recorded(ctx, 'lap', out, t, {level, lasts: .5, low: .9, high: 1}); },
  // the ball grows as it rolls, and so its crunching gets deeper: `level` .3 … 1
  roll(ctx, out, t, level) { const pitch = 1.15 - .5 * level; return recorded(ctx, 'step-snow', out, t, {level: 1.6 * level, low: pitch, high: pitch * 1.08}); },
  // paws on bark, and all fours in the hollow trunk
  bark(ctx, out, t, level) { return recorded(ctx, 'step-wood', out, t, {level: level * .5, low: .95, high: 1.15}); },
  hollowstep(ctx, out, t, level) { return recorded(ctx, 'step-wood', out, t, {level: level * .7, low: .66, high: .76}); },
  // the apple on his head: once, and lighter than a knock on the trunk; then it falls into the grass
  bonk(ctx, out, t, level) { return recorded(ctx, 'knock', out, t, {level, low: 1.45, high: 1.55}); },
  thud(ctx, out, t, level) { return recorded(ctx, 'step-earth', out, t, {level, low: .8, high: .9}) && recorded(ctx, 'step-grass', out, t, {level: level * .7}); },
  // drops shaken out of the spider's web, one after another
  tick(ctx, out, t, level) { let end = 0; for (let k = 0; k < 7; k++) end = recorded(ctx, 'drip', out, t + .2 + k * r(.09, .15), {level: level * r(.1, .22), low: 1.3, high: 2}); return end; },
  knock(ctx, out, t, level) { return recorded(ctx, 'knock', out, t, {level}) && recorded(ctx, 'knock', out, t + .24, {level: level * .8}); },
  // Fuchs' paw on the hollow birch
  trunk(ctx, out, t, level) { return recorded(ctx, 'hollow', out, t, {level: level * .9, low: .8, high: .92}); },
  // the hut: a branch falls against the trunk with all its leaves; a paw in the grass while he carries it
  lean(ctx, out, t, level) { return recorded(ctx, 'hollow', out, t, {level: level * .8, low: .62, high: .7}) && recorded(ctx, 'bush', out, t, {level: level * .7}); },
  // the bird on the old birch strikes with the first drum roll, always at its own pace (BEATS in world/secrets/birch.js)
  drumroll(ctx, out, t, level) { return recorded(ctx, 'woodpecker', out, t, {level, take: 0, low: 1, high: 1}); },
  pawstep(ctx, out, t, level) { return recorded(ctx, 'step-grass', out, t, {level}); },
  leaves(ctx, out, t, level) { return recorded(ctx, 'rustle', out, t, {level, low: .75, high: .85}); },
  hollow(ctx, out, t, level) { let end = 0; for (let k = Math.floor(r(1, 4)); k > 0; k--) { end = recorded(ctx, 'hollow', out, t, {level: level * r(.6, 1)}); t += r(.28, .5); } return end; },
  // timed to the den-letter animation in css/friends.css: it slides through, the flap claps shut, the letter lands
  letterbox(ctx, out, t, level) { return recorded(ctx, 'paper', out, t + .85, {level: level * .45}) && recorded(ctx, 'flap', out, t + 1.72, {level}) && recorded(ctx, 'land', out, t + 2.2, {level: level * .5}); },
};
// What stands in for a sound that has no made-up one of its own.
const instead = {flutter: 'rustle', inhale: 'sniff', bush: 'rustle', stroke: 'plop', shake: 'rustle', glide: 'snow', heave: 'dig', pat: 'snow', bite: 'crunch', sip: 'lap', roll: 'snow', bark: 'twig', hollowstep: 'twig', bonk: 'knock', trunk: 'knock', lean: 'knock', pawstep: 'twig', leaves: 'rustle', drumroll: 'knock', thud: 'twig'};
export const details = Object.fromEntries(Object.entries({...madeUp, ...Object.fromEntries(Object.entries(instead).map(([name, other]) => [name, madeUp[other]]))}).map(([name, play]) => [name, (ctx, out, noise, t, level = 1) => {
  if (!(composed[name] ? composed[name](ctx, out, t, level) : recorded(ctx, name, out, t, {level}))) play(ctx, out, noise, t, level);
}]));
/* ---------- the game's sound ---------- */
/* Outside sounds go through `room`: open in the forest, and in the den the wood is heard through the round
   window and the walls. Sounds inside the den (Fuchs' paws, the letter flap, the door, the apple, the bath, his
   breathing in his sleep, the tree creaking) go through `near` and stay clear.
   The context is kept alive: every tap, click or key wakes it if the browser suspended or interrupted it (iOS does
   this after the screen locks, a call, Siri, another app's sound or speech), it is woken again when the page comes
   back, and a context that is closed or stopped running is replaced on the next tap. */
export function createAudio(settings, environment = () => null) {
  let surround, singing = [], here = {}, rainTone, ctx, ambience, room, near, direct, analyser, timer, area = 'den', birdCalls = 0, steps = 0, cues = 0, noise, beds = null, director, birds, foliage, wood, works = null;
  let lastClock = -1, clockMoved = 0, stalled = 0, recoveries = 0, sources = [], waking = 0;
  function gain(node, value) { node.gain.cancelScheduledValues(ctx.currentTime); if (document.hidden) node.gain.setValueAtTime(0, ctx.currentTime); else node.gain.setTargetAtTime(value, ctx.currentTime, .3); }
  function update() { if (!ctx || ctx.state === 'closed') return; const s = settings(), audible = !document.hidden;
    gain(ambience, s.ambience && audible ? (area === 'forest' ? 1.4 : 1) : 0);
    room.frequency.setTargetAtTime(area === 'forest' ? 16000 : 2000, ctx.currentTime, .35); }               // in the den the wood is heard through the window and the walls
  const loop = (buffer, rate) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random() * buffer.duration); sources.push(s); return s; };
  const filter = (type, frequency, q = .5) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = frequency; f.Q.value = q; return f; };
  const level = (value = 0) => { const g = ctx.createGain(); g.gain.value = value; return g; };
  const chain = (...nodes) => { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes; };
  function buildBeds(brown, white) {
    const wind = level(), grass = level(), reeds = level();
    chain(loop(brown, .82), filter('bandpass', 460, .65), wind, room);
    chain(loop(white, .76), filter('bandpass', 3200, .65), grass, room);
    chain(loop(brown, 1.24), filter('bandpass', 1250, 1.6), reeds, room);
    const leaves = {synthetic: level(1), tone: filter('bandpass', 3400, .5), out: level()}; chain(loop(white, .87), filter('highpass', 1500, .4), leaves.tone, leaves.synthetic, leaves.out, room);
    const brook = {synthetic: level(1), pan: ctx.createStereoPanner?.(), bands: [[700, 2.2, 1], [1750, 1.6, .7], [2900, 1.2, .35]].map(([f, q, g]) => ({f, node: filter('bandpass', f, q), g: level(g)})), out: level()}, water = loop(white, 1.19);
    for (const b of brook.bands) chain(water, b.node, b.g, brook.synthetic);
    brook.synthetic.connect(brook.out);
    if (brook.pan) chain(brook.out, brook.pan, room); else brook.out.connect(room);
    const falls = {synthetic: level(1), out: level(), pan: ctx.createStereoPanner?.()}; chain(loop(white, .71), filter('lowpass', 2600, .3), falls.synthetic, falls.out); chain(loop(brown, 1.31), filter('lowpass', 520, .3), level(1.6), falls.synthetic); if (falls.pan) chain(falls.out, falls.pan, room); else falls.out.connect(room);
    // A soft wash covers the time before the rain-on-leaves recording has decoded.
    const rain = {synthetic: level(1), out: level()};
    chain(loop(white, .83), filter('highpass', 320), filter('lowpass', 3500), rain.synthetic, rain.out, rainTone = filter('lowpass', 12000, .2), room);
    // Gradually bring in the recorded texture while keeping a little of the
    // procedural motion. The place and weather still control both together.
    loadDryLeaves(ctx); loadRecordings(ctx);
    const owner = ctx;
    for (const [name, bed, volume] of [['leaves', leaves, 1.05], ['brook', brook, .8], ['rain', rain, 1.1], ['waterfall', falls, 2.2]]) {
      readRecording(ctx, name).then(buffer => {
        if (ctx !== owner || owner.state === 'closed') return;
        if (name === 'leaves') foliage = buffer;
        const recorded = level();
        chain(loop(buffer, 1), recorded, bed.out);
        recorded.gain.setTargetAtTime(volume, ctx.currentTime, .45);
        bed.synthetic.gain.setTargetAtTime(.18, ctx.currentTime, .45);
      }).catch(() => {});
    }
    return {leaves, brook, falls, rain, wind, grass, reeds};
  }
  function setBeds(b, rainfall) { const t = ctx.currentTime, to = (param, value, tc = .5) => param.setTargetAtTime(value, t, tc); to(beds.rain.out.gain, .32 * rainfall ** 1.1 * (.78 + .4 * b.gust), 1.5);
    to(beds.wind.gain, .85 * b.wind, .8);
    to(beds.grass.gain, .045 * b.grass, .45);
    to(beds.reeds.gain, .36 * b.reeds, .6);
    to(beds.leaves.out.gain, .11 * b.leaves, .22); to(beds.leaves.tone.frequency, 2500 + 1900 * b.bright, 1.5);
    if (beds.brook.pan) to(beds.brook.pan.pan, b.brookPan * .75, .45);
    to(beds.brook.out.gain, .5 * b.brook ** 1.5, .5); for (const band of beds.brook.bands) to(band.node.frequency, band.f * r(.84, 1.18), .12);   // the bands wander: babbling
    to(beds.falls.out.gain, .17 * b.falls ** 1.7, .6); if (beds.falls.pan) to(beds.falls.pan.pan, b.fallsPan * .7, .6);
  }
  // A place in the wood for one voice: further away is quieter and duller. `bus` is room (outside) or near (in the den).
  function place(pan, far, lasts, bus = room, where = null) { const g = level(1.1 * (1 - .68 * far)), lp = filter('lowpass', 9500 - 6000 * far, .3), p = ctx.createStereoPanner?.(); if (p) { p.pan.value = pan; chain(g, lp, p, bus); } else chain(g, lp, bus);
    // the further off, the more of it comes from the space around (surround.js); in the cave it is nearly all of it
    const wet = bus === room && surround ? level(Math.max(.14 + .75 * far, .7 * (here.cave || 0))) : null; if (wet) { (p || lp).connect(wet); wet.connect(surround.send); }
    if (where) { const s = {where, g, lp, p, wet, until: ctx.currentTime + lasts}; singing.push(s); }
    setTimeout(() => { g.disconnect(); lp.disconnect(); p?.disconnect(); }, (lasts + 1) * 1000); if (wet) setTimeout(() => wet.disconnect(), (lasts + 1) * 1000); return g; }
  const inside = () => area !== 'forest';
  function play(e) { const t = Math.max(e.at, ctx.currentTime + .01);
    if (e.type === 'call') { const out = level(e.level), end = birds.play(e.kind, out, t, noise); out.connect(place(e.pan, e.far, end - ctx.currentTime, room, e.where)); setTimeout(() => out.disconnect(), (end - ctx.currentTime + 2) * 1000); birdCalls++;
      // by the Rock: the same phrase comes back off the cliff, later, softer, duller and from the other side
      if (e.echo) { const d = ctx.createDelay(1), lp = filter('lowpass', 2400, .4), g = level(e.echo); d.delayTime.value = e.echoDelay || .4; chain(out, d, lp, g, place(-e.pan * .6, 1, end - ctx.currentTime + 1)); setTimeout(() => { d.disconnect(); lp.disconnect(); g.disconnect(); }, (end - ctx.currentTime + 2) * 1000); } }
    else if (e.type === 'step' && e.of) { if (!inside()) footstep(ctx, place(e.pan, e.far, .6), noise, e.ground, t, e.level * .5, foliage); }   // someone else walks by
    else if (e.type === 'step') { if (inside()) footstep(ctx, place(e.side * .05 + (e.pan || 0), .1, .4, near), noise, e.ground, t, e.level * .22);   // Fuchs pottering about the den
      else { footstep(ctx, place(e.side * .07, 0, .4), noise, e.ground, t, e.level * (surround?.loaded.length ? .34 + .44 * Math.min(1, (here.trees || 0) + (here.meadow || 0)) * (1 - (e.cave || 0)) : .3), foliage); /* steps stay well under the birds and the water, but can be heard above the wood around */
        if (e.cave > .3 && !surround?.spaces) footstep(ctx, place(-e.side * .3, .8, .8), noise, e.ground, t + .16, e.level * .11 * e.cave); }   // in the cave each step rings back
      steps++; }
    else details[e.type]?.(ctx, place(e.pan || 0, e.far ?? .2, e.lasts || 1.5, e.near && inside() ? near : room), noise, t, e.level);
  }
  /* A single sound right now (the letter flap, the door, what Fuchs does): clear in the den, placed outside in the forest.
     `take`: just one take of the recording of that name, nothing put together. type 'call': a bird of `kind` sings one phrase.
     `own`: a sound she makes herself (the drum): it belongs to the game's sounds and plays without the Waldgeräusche too. */
  function cue(c) { const once = c.take && (TAKES[c.type] || ALONE[c.type]); if (!ctx || ctx.state !== 'running' || document.hidden || !(settings().ambience || c.own) || !(once || c.type === 'call' || details[c.type])) return false;
    if (c.type === 'call') { play({at: 0, pan: 0, far: .2, level: 1, ...c}); return true; }
    const out = c.own ? direct : place(c.pan || 0, c.far ?? 0, c.lasts || 3.5, inside() ? near : room); if (once) recorded(ctx, c.type, out, ctx.currentTime + .02, {level: c.level ?? 1, low: c.low, high: c.high}); else details[c.type](ctx, out, noise, ctx.currentTime + .02, c.level ?? 1); if (!inside()) surround?.stepBack(); cues++; return true; }
  // A context that says "running" but whose clock stands still makes no sound (WebKit after an interruption): replace it on the next tap.
  function watchClock(now) { if (ctx.currentTime !== lastClock) { lastClock = ctx.currentTime; clockMoved = now; } stalled = (now - clockMoved) / 1000; }
  function tick() {
    if (!ctx || document.hidden) return; const now = performance.now();
    if (ctx.state !== 'running') { clockMoved = now; waking ||= now; if (ctx.state !== 'closed') ctx.resume().catch(() => {}); return; }
    waking = 0; watchClock(now); const s = settings();
    here = {...environment(), indoors: inside()}; const now2 = ctx.currentTime, wide = !!surround?.loaded.length; if (settings().ambience) surround?.update(here); const {beds: b, events} = director.step(now2, {...here, wide});
    if (surround?.spaces && recordingsOf.get(ctx)) recordingsOf.get(ctx).space = true;
    // a recording of the place itself plays: what stood in for it goes
    if (wide) { const on = new Set(surround.loaded); if (on.has('needles') || on.has('canopy')) b.wind *= .15; if (on.has('canopy') || on.has('meadow')) b.grass = 0; if (on.has('reeds')) b.reeds = 0; if (on.has('canopy') || on.has('needles')) b.leaves = 0; if (on.has('stream')) b.brook = 0; if (on.has('torrent')) b.falls *= 1.2; }
    rainTone.frequency.setTargetAtTime((here.snow || 0) > .5 ? 900 : inside() ? 12000 : 5200 + 4500 * (1 - (here.trees ?? 1)), now2, 1);
    // those who sing stay where they sit while Fuchs walks past them
    if (here.x !== undefined) singing = singing.filter(s => { if (now2 > s.until) return false; const h = heardFrom(s.where, here); s.p?.pan.setTargetAtTime(h.pan, now2, .15); s.g.gain.setTargetAtTime(1.1 * (1 - .68 * h.far), now2, .15); s.lp.frequency.setTargetAtTime(9500 - 6000 * h.far, now2, .15); s.wet?.gain.setTargetAtTime(.14 + .75 * h.far, now2, .15); return true; });
    if (!s.ambience) { here.cues?.splice(0); here.works?.splice(0); works.hear(0, []); return; }
    works.hear(here.peek || 0, here.works || []); wood.gain.setTargetAtTime(1 - .72 * (here.peek || 0), now2, .4);   // at the dwarfs' window the wood steps back
    setBeds(b, (here.rain || 0) * (1 - .75 * (here.snow || 0)) * (surround?.loaded.includes('rainmeadow') ? 1 - .92 * open(here) : 1));   // out in the open there are no leaves for the rain to fall on
    for (const e of events) play(e);
    if (here.cues?.length) for (const c of here.cues.splice(0)) cue(c);
    if (here.told && !here.told.has(hear)) { here.told.clear(); here.told.add(hear); }
  }
  // what Fuchs does is heard at once, not at the next look at the clock
  function hear() { if (!ctx || ctx.state !== 'running' || document.hidden || inside() || !settings().ambience) return; for (const c of environment()?.cues?.splice(0) || []) cue(c); }
  function teardown() { clearInterval(timer); timer = null; waking = 0; sources.forEach(s => { try { s.stop(); } catch { /* already stopped */ } }); sources = []; const old = ctx; ctx = null; beds = null; birds = null; foliage = null; works = null; surround?.stop(); surround = null; singing = []; if (old && old.state !== 'closed') old.close().catch(() => {}); if (old) old.onstatechange = null; }
  function build() {
    const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio || document.hidden) return;
    try {
      ctx = new Audio(); const master = ctx.createGain(), limiter = ctx.createDynamicsCompressor(); master.gain.value = .55; limiter.threshold.value = -14; limiter.ratio.value = 6; limiter.attack.value = .004; limiter.release.value = .25;
      analyser = ctx.createAnalyser(); analyser.fftSize = 1024; chain(master, limiter, analyser, ctx.destination);
      ambience = ctx.createGain(); ambience.gain.value = 0; ambience.connect(master);
      room = filter('lowpass', 2000, .3); wood = level(1); chain(room, wood, ambience); near = level(1); near.connect(ambience); direct = level(1); direct.connect(master);
      noise = makeNoise(ctx, 'white', 5); beds = buildBeds(makeNoise(ctx, 'brown', 7), noise); director = createDirector(); surround = createSurround(ctx, {bus: room, read: fetchBed}); birds = createBirdPlayer(ctx); works = createWorksSounds(ctx, ambience, readRecording);   // a new clock starts at zero, so the director starts afresh too
      ctx.onstatechange = () => { if (ctx?.state === 'running') { stalled = 0; clockMoved = performance.now(); update(); } };
      lastClock = -1; clockMoved = performance.now(); stalled = 0; timer = setInterval(tick, 100); update(); ctx.resume().catch(() => {});
    } catch { teardown(); }
  }
  // Called from every tap, click and key: start the sound, or wake it if the browser stopped it.
  function unlock() {
    // A context that will not wake (iOS can leave it suspended or interrupted, and resume() never settles) is
    // replaced too, but only once it has refused to wake for 1.5 s, so an ordinary resume still keeps it.
    const stuck = ctx && ctx.state !== 'running' && waking && performance.now() - waking > 1500;
    if (ctx && (ctx.state === 'closed' || stalled > 1.5 || stuck)) { teardown(); recoveries++; }
    if (!ctx) { build(); return; }
    if (ctx.state !== 'running') ctx.resume().then(update, () => {});
  }
  const key = e => { if (e.key === 'Enter' || e.key === ' ') unlock(); };
  const gestures = ['pointerdown', 'pointerup', 'touchend', 'click'];
  const visibility = () => { if (!document.hidden && ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); stalled = 0; lastClock = -1; clockMoved = performance.now(); update(); };
  for (const type of gestures) document.addEventListener(type, unlock, {passive: true, capture: true});
  document.addEventListener('keydown', key); document.addEventListener('visibilitychange', visibility); window.addEventListener('pageshow', visibility);
  const offSettings = window.FK.on('friends-audio', () => { unlock(); update(); });
  return {unlock, update, cue, setArea(value) { area = value; update(); }, get context() { return ctx; },
    /** Where a voice speaks (voice.js): among the game's own sounds, beside the forest. */ get direct() { return direct; },
    get diagnostics() { const data = new Float32Array(analyser?.fftSize || 0); if (ctx) analyser?.getFloatTimeDomainData(data);
      return {recordedBirds: birds?.count || 0, state: ctx?.state || 'locked', area, layers: beds ? Object.keys(beds).length : 0, birdCalls, steps, cues, recoveries, audible: !!ctx && !!ambience && ambience.gain.value > .01, ambience: settings().ambience, rms: data.length ? Math.sqrt(data.reduce((n, v) => n + v * v, 0) / data.length) : 0}; },
    dispose() { teardown(); offSettings(); for (const type of gestures) document.removeEventListener(type, unlock, {capture: true}); document.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pageshow', visibility); }
  };
}
