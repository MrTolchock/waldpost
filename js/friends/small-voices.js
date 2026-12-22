/* The small voices of Fuchs and his friends: a giggle, a yawn, a sneeze and a hum, quiet and without words. They are
   made here with Web Audio like the other discovery sounds of audio.js: a soft reed (the throat) and a breath of noise
   pass two resonances (the mouth) that open and close. `WHO` gives each friend his own pitch, size and little tune.
   gestures.js says when one is due, forest3d.js and painted.js hand it to the sound with its place. */
const r = (a, b) => a + (b - a) * Math.random();

/* pitch: the middle of the voice in Hz; size: how small the mouth is (small friends sound brighter); breath: how airy;
   tune: the hummed melody, [semitones above the pitch, length]. Birds and the fish have no such voice. */
export const WHO = {
  fox: {pitch: 310, size: 1.2, breath: .5, tune: [[0, 1], [4, 1], [7, 1.5], [4, .5], [5, 1], [2, 1], [0, 2]]},
  squirrel: {pitch: 455, size: 1.5, breath: .5, tune: [[0, .5], [2, .5], [4, .5], [7, 1], [4, .5], [7, .5], [9, .5], [7, 1.5]]},
  mouse: {pitch: 540, size: 1.65, breath: .7, tune: [[7, .5], [4, .5], [7, .5], [4, .5], [2, 1], [0, 1.5]]},
  hedgehog: {pitch: 395, size: 1.4, breath: .7, tune: [[4, 1], [2, 1], [0, 1], [2, .5], [4, 2]]},
  mailman: {pitch: 340, size: 1.2, breath: .45, tune: [[0, .5], [0, .5], [4, .5], [7, 1], [4, .5], [7, 2]]},
  deer: {pitch: 300, size: 1.15, breath: .75, tune: [[7, 1.5], [5, .5], [4, 1], [0, 2]]},
  owl: {pitch: 245, size: 1.05, breath: .6, tune: [[4, 1.5], [0, 1.5], [2, .5], [0, 2]]},
  beaver: {pitch: 225, size: 1, breath: .4, tune: [[0, 1], [0, .5], [2, .5], [4, 1], [2, 1], [0, 1.5]]},
  frog: {pitch: 205, size: .95, breath: .3, tune: [[0, .5], [7, 1], [0, .5], [7, 1], [5, .5], [0, 1.5]]},
  ibex: {pitch: 180, size: .92, breath: .45, tune: [[0, 1.5], [5, 1], [7, 1], [5, 2]]},
  badger: {pitch: 160, size: .86, breath: .4, tune: [[0, 1], [4, 1], [2, 1], [-3, 1], [0, 2]]},
};

// `path` is [[fraction, value], …]; the values in between run smoothly.
function curve(path, n = 48, each = v => v) {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const u = i / (n - 1); let k = 0; while (k < path.length - 2 && path[k + 1][0] < u) k++;
    const [a, x] = path[k], [b, y] = path[k + 1], e = Math.min(1, Math.max(0, (u - a) / ((b - a) || 1))); out[i] = each(x + (y - x) * e * e * (3 - 2 * e), u); }
  return out;
}
/* One sound of a voice: `pitch` in Hz, `mouth` 0 closed (a hum) … 1 wide open, `loud` the swell; `throat` and `breath`
   are how much reed and how much air it has. */
function utter(ctx, out, noise, who, {t, dur, pitch = null, mouth, loud, throat = 1, breath = 0, vib = 0}) {
  const nodes = [], make = node => { nodes.push(node); return node; }, sum = make(ctx.createGain()), low = make(ctx.createBiquadFilter());
  const open = (from, to) => curve(mouth, 48, v => Math.min(9000, (from + (to - from) * v) * who.size));
  low.type = 'lowpass'; low.Q.value = .3; low.frequency.setValueCurveAtTime(open(900, 4200), t, dur);
  sum.gain.value = 0; sum.gain.setValueCurveAtTime(curve([[0, 0], ...loud, [1, 0]]), t, dur);
  for (const [from, to, q, level] of [[260, 720, 3, 1], [820, 1500, 5, .55]]) { const f = make(ctx.createBiquadFilter()), g = make(ctx.createGain()); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueCurveAtTime(open(from, to), t, dur); g.gain.value = level; f.connect(g); g.connect(low); (nodes.inputs ||= []).push(f); }
  low.connect(sum); sum.connect(out);
  const feed = (source, level) => { const g = make(ctx.createGain()); g.gain.value = level; source.connect(g); for (const f of nodes.inputs) g.connect(f); return g; };
  let last;
  if (pitch) { const o = make(ctx.createOscillator()); o.type = 'sawtooth'; o.frequency.setValueCurveAtTime(curve(pitch, 96, (v, u) => v * (1 + vib * Math.sin(u * dur * 33))), t, dur); feed(o, throat);
    // some of the plain tone keeps it round and soft instead of buzzing
    const s = make(ctx.createOscillator()), sg = make(ctx.createGain()); s.frequency.setValueCurveAtTime(curve(pitch, 96, (v, u) => v * (1 + vib * Math.sin(u * dur * 33))), t, dur); sg.gain.value = .5 * throat; s.connect(sg); sg.connect(low); s.start(t); s.stop(t + dur + .02); o.start(t); o.stop(t + dur + .02); last = o; }
  if (breath) { const s = make(ctx.createBufferSource()); s.buffer = noise; feed(s, breath * 3); s.start(t, Math.random() * Math.max(.1, noise.duration - dur - .3), dur + .02); last ||= s; }
  last.onended = () => nodes.forEach(n => n.disconnect());
  return t + dur;
}
// The hiss of a sneeze and the small sniff after it.
function puff(ctx, out, noise, {t, dur, f, f1 = f, q = .8, gain}) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(.012, dur * .2)); g.gain.exponentialRampToValueAtTime(gain * .02, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .02);
  s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * Math.max(.1, noise.duration - dur - .3), dur + .05); s.onended = () => [s, b, g].forEach(n => n.disconnect());
}

/* Each returns when it ends. The moments fit the gestures of the same name (gestures.js, VOICED). */
export const smallVoices = {
  // hi-hi-hi: short soft bursts that climb a little, tumble down and run out of air
  giggle(ctx, out, noise, t, level, who) { const n = Math.round(r(6, 9)), top = who.pitch * r(1.25, 1.4), beat = r(.125, .15) / Math.sqrt(who.size);
    for (let k = 0; k < n; k++) { const u = k / (n - 1), f = top * (1 + .16 * Math.sin(u * 2.6) - .22 * u) * r(.97, 1.03), dur = beat * r(.68, .8), g = (.13 - .075 * u) * level;
      utter(ctx, out, noise, who, {t, dur, pitch: [[0, f * 1.02], [.3, f * 1.08], [1, f * .84]], mouth: [[0, .35], [.4, .6], [1, .3]], loud: [[.22, g], [.6, g * .6]], breath: .4 * who.breath + .1 * u}); t += beat * (1 + .35 * u); }
    return t; },
  // a long breath in, a wide falling sigh, and a small smack of the lips
  yawn(ctx, out, noise, t, level, who) { const f = who.pitch, g = .085 * level;
    utter(ctx, out, noise, who, {t, dur: .75, mouth: [[0, .1], [1, .9]], loud: [[.7, g * .55], [.9, g * .3]], breath: .5});
    utter(ctx, out, noise, who, {t: t + .7, dur: 1.45, pitch: [[0, f * .95], [.22, f * 1.32], [.6, f * 1.02], [1, f * .62]], mouth: [[0, .5], [.25, 1], [.65, .7], [1, .02]], loud: [[.18, g], [.5, g * .75], [.8, g * .3]], breath: .3 * who.breath, vib: .008});
    puff(ctx, out, noise, {t: t + 2.35, dur: .035, f: 1500 * who.size, gain: .025 * level}); return t + 2.45; },
  // two little gasps, higher and higher, then a tiny outburst and a sniff
  sneeze(ctx, out, noise, t, level, who) { const f = who.pitch, g = .065 * level;
    for (const [at, up] of [[0, 1.05], [.52, 1.3]]) utter(ctx, out, noise, who, {t: t + at, dur: .36, pitch: [[0, f * up * .85], [1, f * up * 1.15]], mouth: [[0, .4], [1, .9]], loud: [[.5, g * .6], [.8, g * .7]], throat: .5, breath: .8});
    const at = t + 1.24; puff(ctx, out, noise, {t: at, dur: .13, f: 3300 * Math.sqrt(who.size), f1: 2300, gain: .13 * level});
    utter(ctx, out, noise, who, {t: at + .05, dur: .24, pitch: [[0, f * 1.75], [1, f * .9]], mouth: [[0, .3], [.3, .6], [1, .1]], loud: [[.12, g * 1.7], [.5, g * .7]], breath: .7});
    puff(ctx, out, noise, {t: t + 2.05, dur: .09, f: 2600, f1: 3600, q: 1.2, gain: .035 * level}); return t + 2.2; },
  // a few notes of his own little tune with the mouth closed
  hum(ctx, out, noise, t, level, who) { const beat = .3, g = .05 * level;
    for (const [note, long] of who.tune) { const f = who.pitch * 2 ** (note / 12) * r(.994, 1.006), dur = long * beat * .96;
      utter(ctx, out, noise, who, {t, dur, pitch: [[0, f * .965], [Math.min(.4, .06 / dur), f], [1, f * .995]], mouth: [[0, .02], [.5, .1], [1, .02]], loud: [[Math.min(.3, .05 / dur), g], [.7, g * .72]], breath: .05, vib: dur > .4 ? .006 : 0}); t += long * beat; }
    return t; },
};
