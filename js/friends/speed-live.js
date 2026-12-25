/* Development only: «Live-Messung» (speed-test.js). While the game runs as usual, one thing after the other is switched off
   and on again every second or so, and the time per picture with and without it is compared. That counts all a picture
   takes on the device (the game's own work, the drawing, the waiting for the screen), and a device that grows warm and slows
   down does so for both sides alike. The numbers of «Genaue Messung» count only the drawing of a picture that stands still. */
import {partOf} from './speed-parts.js';

const ROUNDS = 4, PART = 1.2, CHANGE = .25;   // seconds

/** [name, () => undo] for each thing. `forest` is the running game, `perf` its counters. */
export function switches(forest, perf) {
  const {scene} = forest, renderer = perf.renderer;
  const hide = pick => () => { const list = []; scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite) && o.layers.mask && pick(partOf(o), o)) { list.push([o, o.layers.mask]); o.layers.mask = 0; } }); return () => { for (const [o, m] of list) o.layers.mask = m; }; };
  const replace = (owner, name, fn) => () => { const own = Object.prototype.hasOwnProperty.call(owner, name), was = owner[name]; owner[name] = fn(was); return () => { if (own) owner[name] = was; else delete owner[name]; }; };
  return [
    ['ohne Fell', hide(k => k === 'coat')],
    ['ohne Figuren', hide(k => k === 'coat' || k === 'friends')],
    ['ohne Schatten der Figuren', replace(renderer, 'render', was => function (s, c) { if (s.isGroup) return; was.call(renderer, s, c); })],
    ['ohne Pflanzen', hide(k => /^(foliage|near grass|near flowers|leaf cards|far)$/.test(k))],
    ['ohne kleine Geheimnisse', replace(forest.secrets, 'idle', () => () => {})],
    ['Spiel steht still', replace(forest, 'update', () => () => {})],
    ['leeres Bild', hide(() => true)],
    ['Schärfe 1', () => { const was = renderer.getPixelRatio(); renderer.setPixelRatio(1); return () => renderer.setPixelRatio(was); }],
  ];
}

/** `run(seconds, into)` lets the game run and collects the frames. Returns rows [name, with, without, work with, work without], in ms per picture. */
export async function measureLive({forest, perf, run, stopped}) {
  const rows = [], mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
  for (const [name, off] of switches(forest, perf)) {
    const on = {frames: [], work: []}, out = {frames: [], work: []};
    for (let i = 0; i < ROUNDS && !stopped(); i++) { await run(CHANGE); await run(PART, on); if (stopped()) break; const undo = off(); try { await run(CHANGE); await run(PART, out); } finally { undo(); } }
    if (stopped()) break; rows.push([name, mean(on.frames), mean(out.frames), mean(on.work), mean(out.work)]);
  }
  return rows;
}
export function liveText(place, rows) {
  const f = v => v.toFixed(1);
  return [`== ${place}: ms pro Bild, mit → ohne (Rechenzeit mit → ohne)`, ...rows.map(([n, a, b, c, d]) => `${f(a - b).padStart(6)}  ${n}: ${f(a)} → ${f(b)} (${f(c)} → ${f(d)})`)].join('\n');
}
