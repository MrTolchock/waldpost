/* The voice that says words and sentences aloud («Reime hören», js/friends/boards/stage.js). Everything it can say is named by its
   text; where the recordings come from is one exchangeable `SOURCE`: `read(text)` returns the bytes of one recording, or fails.
   Now: a computer voice as a STAND-IN for the development version (assets/audio/voice/, spoken by tools/voice/speak.py). The owner
   does not want it published (31 Dec 2026): as long as `standIn` is true no release can be made (tools/dev-version.cjs,
   tools/release-manifest.cjs, tests/release-channel.test.cjs). Another source may read from anywhere, also from the device alone. */
export const fileOf = text => text.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
export const SOURCE = {
  standIn: true,
  async read(text) { const r = await fetch(new URL(`../../assets/audio/voice/${fileOf(text)}.mp3`, import.meta.url)); if (!r.ok) throw new Error('Not spoken yet: ' + text); return r.arrayBuffer(); },
};
const LEVEL = 2.2, GAP = .16, WAIT = 4;   // how loud, the pause after a recording, the longest wait for one that is still loading (seconds)
/** How long a text takes when nothing can be heard, so that everything else goes on in the same rhythm. */
const silently = text => Math.max(.75, text.length * .066);

/** `out()`: {context, node} to play into, or null; `off()`: she has switched the sounds off. */
export function createVoice({out, off = () => false, source = SOURCE}) {
  const kept = new Map(); let line = [], now = null, late = 0;
  const load = text => { if (!kept.has(text)) { const k = {}; kept.set(text, k); source.read(text).then(b => { k.bytes = b; }).catch(() => { k.missing = true; }); } return kept.get(text); };
  /** Browsers decode only with a sound context, which begins with her first touch. */
  const decode = (k, context) => { if (!k.bytes) return; const b = k.bytes; k.bytes = null; k.busy = true; new Promise((ok, no) => context.decodeAudioData(b, ok, no)).then(x => { k.buffer = x; }).catch(() => { k.missing = true; }).finally(() => { k.busy = false; }); };
  const speaker = () => { if (off()) return null; const o = out(); return o?.context?.state === 'running' ? o : null; };
  function hush() { line = []; const n = now; now = null; if (n?.source) { const t = n.context.currentTime; n.gain.gain.setTargetAtTime(0, t, .02); try { n.source.stop(t + .1); } catch { /* it has ended */ } } }
  return {
    prepare(texts) { texts.forEach(load); }, hush,
    /** Says one after the other: a text, or [text, what happens when it begins, the pause after it]. What was being said ends. */
    speak(...parts) { hush(); late = 0; line = parts.map(p => Array.isArray(p) ? p : [p]); for (const [t] of line) load(t); },
    /** Nothing more after what is being said now. */
    finish() { line = []; },
    get talking() { return !!now || line.length > 0; }, get heard() { return !!speaker(); }, /** For tests. */ get now() { return now?.text || null; },
    step(dt) {
      if (now) { if ((now.t -= dt) > 0) return; now = null; } if (!line.length) return;
      const o = speaker(), [text, begin, pause = GAP] = line[0], k = load(text); if (o) decode(k, o.context);
      if (o && !k.buffer && !k.missing && (late += dt) < WAIT) return;
      late = 0; line.shift(); now = {text, t: (k.buffer?.duration || silently(text)) + pause};
      if (o && k.buffer) { const source = o.context.createBufferSource(), gain = o.context.createGain(); source.buffer = k.buffer; gain.gain.value = LEVEL; source.connect(gain); gain.connect(o.node); source.onended = () => { source.disconnect(); gain.disconnect(); }; source.start(); Object.assign(now, {source, gain, context: o.context}); }
      begin?.();
    },
  };
}
