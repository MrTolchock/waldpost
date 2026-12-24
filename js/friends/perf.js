/* Frame budget helpers for the iPad 9 (blueprint section 7).
   - Counters (fps, frame time, render scale, draw calls, triangles, GPU objects, longest build slice,
     tiles waiting to be built, holes and plain ground around Fuchs)
     are always kept, cheaply, so tests can read them from FK.perf.
   - The development version always shows the frame rate as a small number in the corner of the forest (createFpsMeter).
     The full overlay with all counters appears with ?perf=1, like ?dev=1.
   - Adaptive render scale (P1): see createScaler. */
const params = new URLSearchParams(globalThis.location?.search || '');

/* How sharp the picture is drawn: the best the screen gives (at most 1.5 pixels per point, at least 1), in steps of .125.
   Every 60 frames it looks at how long they took, without the slowest tenth: a single stutter, while new ground is built
   or a letter opens, says nothing about the graphics card.
   - Too slow (above 18 ms): one step coarser, at most every 2 s. If even the coarsest picture is not faster, the graphics
     card is not what is slow (iOS draws only 30 pictures a second in low-power mode): sharp again, and no new attempt
     for a minute, then for two, and so on.
   - Fluent for 5 s: one step sharper again. A 60 Hz screen never shows more than that it keeps up, so this is a
     trial: when it fails, the step is taken back and the next trial waits twice as long (at most 5 minutes). */
export function createScaler({min, max, start = max}) {
  const SLOW = 18, STEP = .125; let scale = start, last = -Infinity, calm = 0, wait = 5000, triedAt = -Infinity, before = null, rest = -Infinity, pause = 60000, list = [];
  const to = (next, now) => { scale = Math.min(max, Math.max(min, Math.round(next * 8) / 8)); last = now; calm = now; };
  return {
    get scale() { return scale; },
    /** One frame's interval (ms) at the time `now` (ms); true when the scale has changed. */
    frame(ms, now) {
      list.push(ms); if (list.length < 60) return false;
      const sorted = list.sort((a, b) => a - b).slice(0, 54), avg = sorted.reduce((a, b) => a + b, 0) / sorted.length, was = scale; list = [];
      if (now - last < 2000) return false;
      if (avg > SLOW) {
        calm = now; if (now < rest) return false;
        if (now - triedAt < 10000) { wait = Math.min(300000, wait * 2); triedAt = -Infinity; before = null; to(scale - STEP, now); return scale !== was; }
        if (!before) before = {avg, scale};
        else if (scale === min && avg > before.avg * .94) { const sharp = before.scale; before = null; rest = now + pause; pause = Math.min(600000, pause * 2); to(sharp, now); return scale !== was; }
        to(scale - STEP, now);
      } else {
        before = null; if (now - triedAt > 60000 && triedAt > 0) { wait = 5000; triedAt = -Infinity; }
        if (scale < max && now - calm >= wait) { to(scale + STEP, now); triedAt = now; }
      }
      return scale !== was;
    },
  };
}

/* Pictures per second as the eye gets them: counted over the last second of real time, so a single long stall lowers the
   number too. `frame` returns the new value once a second, otherwise null; `stop` forgets the running second (the forest
   was not being drawn, which is not slowness). */
export function createFpsMeter() {
  let sum = 0, count = 0;
  return {
    frame(ms) { sum += ms; count++; if (sum < 1000) return null; const fps = Math.round(count * 1000 / sum); sum = 0; count = 0; return fps; },
    stop() { sum = 0; count = 0; },
  };
}
/** How the number is coloured: from 50 it looks fluent, below that it is low, below 30 the child sees it stutter. */
export const fpsLevel = fps => fps >= 50 ? 'good' : fps >= 30 ? 'low' : 'bad';

export function createPerf(renderer, {software = false, canvas = renderer.domElement} = {}) {
  const dpr = window.devicePixelRatio || 1;
  const max = software ? .5 : Math.min(dpr, 1.5), min = software ? .5 : Math.min(dpr, 1);
  const stats = {fps: 0, frameMs: 0, scale: max, calls: 0, triangles: 0, textures: 0, geometries: 0, programs: 0,
    maxCalls: 0, maxTriangles: 0, buildSliceMs: 0, maxBuildSliceMs: 0, buildSlices: 0, p95BuildSliceMs: 0, liveTiles: 0, maxLiveTiles: 0, farTiles: 0, maxFarTiles: 0,
    animated: 0, maxAnimated: 0, holes: 0, plain: 0, jobs: 0, maxHoles: 0, maxPlain: 0, lost: false, frames: 0, rendered: 0};
  let sum = 0, count = 0, overlay = null;
  const scaler = createScaler({min, max});
  const sliceBins = new Uint32Array(81);   // build slices in 0.25 ms bins (the last one is 20 ms and more)
  if (params.get('perf') === '1') {
    overlay = document.createElement('pre');
    overlay.className = 'ff-perf'; overlay.setAttribute('aria-hidden', 'true');
    Object.assign(overlay.style, {position: 'fixed', left: '8px', bottom: '8px', zIndex: 99, margin: 0, padding: '6px 9px', borderRadius: '8px',
      background: '#2a180bd9', color: '#fff8e8', font: '12px/1.35 ui-monospace,Menlo,monospace', pointerEvents: 'none', whiteSpace: 'pre'});
    document.body.append(overlay);
  }
  renderer.setPixelRatio(stats.scale);
  // The corner number: one small text, written at most once a second. The children's version never creates it.
  const meter = window.FK?.CHANNEL === 'dev' && params.get('perf') !== '1' ? createFpsMeter() : null;
  // The speed test (speed-test.js) sees every frame, at full sharpness: `watcher` gets the interval and the time the game itself worked.
  let watcher = null, locked = false, fixed = null, began = 0, interval = null; stats.full = max;
  const sharpness = next => { if (next !== stats.scale) { stats.scale = next; renderer.setPixelRatio(next); } };
  let badge = null, shown = null, running = false;
  function showFps(fps) {
    if (!badge) { badge = document.createElement('span'); badge.className = 'ff-fps'; badge.setAttribute('aria-hidden', 'true'); canvas.after(badge); }
    if (fps === shown) return;
    shown = fps; badge.textContent = fps; badge.dataset.level = fpsLevel(fps);
  }
  return {
    stats, renderer,
    /** Call once per animation frame with the interval since the previous one. */
    frame(intervalMs, now, active) {
      stats.frames++;
      if (!active || intervalMs <= 0 || intervalMs > 250) return;
      sum += intervalMs; if (++count >= 60) { stats.frameMs = sum / count; stats.fps = 1000 / stats.frameMs; sum = 0; count = 0; }
      if (!software && !locked && fixed === null && scaler.frame(intervalMs, now)) { stats.scale = scaler.scale; renderer.setPixelRatio(stats.scale); }
    },
    /** The speed test's eye on every drawn frame of the forest; null ends it (`hold` keeps the sharpness for the next one; it is full unless `at` says less). */
    watch(fn, hold = false, at = max) { watcher = fn; interval = null; locked = !!fn || hold; sharpness(locked ? Math.min(max, at) : fixed ?? scaler.scale); },
    /** Development (test-panel.js): this sharpness and no other; null lets the scaler decide again. */
    fix(scale) { fixed = scale === null ? null : Math.min(max, scale); if (!locked) sharpness(fixed ?? scaler.scale); },
    /** Call once per animation frame for the corner number; `drawing` is true while the forest itself is on screen. */
    forest(intervalMs, drawing) {
      if (watcher && drawing) { interval = intervalMs; began = performance.now(); }
      if (!meter) return;
      if (drawing !== running) { running = drawing; meter.stop(); if (badge) badge.hidden = !drawing; return; }
      if (!drawing) return;
      const fps = meter.frame(intervalMs); if (fps !== null) showFps(fps);
    },
    /** Call right after renderer.render() for the frame. */
    rendered(extra = {}) {
      if (watcher && interval !== null) { const ms = interval; interval = null; watcher(ms, performance.now() - began); }
      const r = renderer.info.render, m = renderer.info.memory;
      stats.rendered++; stats.calls = r.calls; stats.triangles = r.triangles; stats.textures = m.textures; stats.geometries = m.geometries; stats.programs = renderer.info.programs?.length || 0;
      Object.assign(stats, extra);
      stats.maxCalls = Math.max(stats.maxCalls, stats.calls); stats.maxTriangles = Math.max(stats.maxTriangles, stats.triangles);
      stats.maxLiveTiles = Math.max(stats.maxLiveTiles, stats.liveTiles); stats.maxFarTiles = Math.max(stats.maxFarTiles, stats.farTiles);
      stats.maxAnimated = Math.max(stats.maxAnimated, stats.animated); stats.maxHoles = Math.max(stats.maxHoles, stats.holes); stats.maxPlain = Math.max(stats.maxPlain, stats.plain);
      if (overlay && stats.rendered % 10 === 0) overlay.textContent =
        `${stats.fps.toFixed(0)} fps  ${stats.frameMs.toFixed(1)} ms  scale ${stats.scale.toFixed(3)}\n` +
        `calls ${stats.calls}  tris ${(stats.triangles / 1000).toFixed(0)}k  tex ${stats.textures}  geo ${stats.geometries}\n` +
        `tiles ${stats.liveTiles}+${stats.farTiles}  slice ${stats.buildSliceMs.toFixed(1)} ms (p95 ${stats.p95BuildSliceMs.toFixed(2)}, max ${stats.maxBuildSliceMs.toFixed(1)})  anim ${stats.animated}\n` +
        `waiting ${stats.jobs}  holes ${stats.holes} (max ${stats.maxHoles})  plain ${stats.plain} (max ${stats.maxPlain})`;
    },
    /** Call with the duration of each frame's build slice (frames that built something). */
    slice(ms) {
      stats.buildSliceMs = ms; stats.maxBuildSliceMs = Math.max(stats.maxBuildSliceMs, ms);
      sliceBins[Math.min(80, Math.floor(ms * 4))]++; stats.buildSlices++;
      // 95th percentile (upper bin edge, and at least the second-longest slice): one stall (garbage
      // collection, the OS) does not decide the result alone
      let left = Math.max(2, Math.ceil(stats.buildSlices * .05)), bin = 80; while (bin > 0 && (left -= sliceBins[bin]) > 0) bin--; stats.p95BuildSliceMs = (bin + 1) / 4;
    },
    reset() { for (const k of ['maxCalls', 'maxTriangles', 'maxBuildSliceMs', 'buildSlices', 'p95BuildSliceMs', 'maxLiveTiles', 'maxFarTiles', 'maxAnimated', 'maxHoles', 'maxPlain']) stats[k] = 0; sliceBins.fill(0); },
    dispose() { overlay?.remove(); badge?.remove(); },
  };
}
