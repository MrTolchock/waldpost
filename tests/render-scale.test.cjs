// How sharp the forest is drawn (js/friends/perf.js): coarser only when that helps, and sharp again afterwards.
const {test} = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), {pathToFileURL} = require('node:url');
const load = () => import(pathToFileURL(path.join(__dirname, '../js/friends/perf.js')).href);
/* A device drawing for `seconds`: `cost(scale, t)` is what a frame takes (ms); the screen shows it at its next refresh. */
function play(scaler, seconds, cost, state, refresh = 1000 / 60) {
  const end = state.now + seconds * 1000; state.min ??= scaler.scale;
  while (state.now < end) { const ms = Math.max(1, Math.ceil(cost(scaler.scale, state.now) / refresh - 1e-6)) * refresh; state.now += ms; const was = scaler.scale; if (scaler.frame(ms, state.now)) state.changes = (state.changes || 0) + 1; state.min = Math.min(state.min, was); }
  return scaler.scale;
}
test('a device that keeps up stays sharp, also with single stutters', async () => {
  const {createScaler} = await load(), s = createScaler({min: 1, max: 1.5}), at = {now: 0}; let n = 0;
  assert.equal(play(s, 60, () => ++n % 25 ? 9 : 60, at), 1.5); assert.equal(at.min, 1.5);
});
test('after a slow stretch the picture gets sharp again on a 60 Hz screen', async () => {
  const {createScaler} = await load(), s = createScaler({min: 1, max: 1.5}), at = {now: 0};
  play(s, 10, scale => 14 * scale * scale, at); assert.ok(s.scale < 1.5, 'coarser while it is too slow');
  assert.equal(play(s, 60, () => 8, at), 1.5);
});
test('a picture that is too heavy settles where it is fluent and is not tried again and again', async () => {
  const {createScaler} = await load(), s = createScaler({min: 1, max: 1.5}), at = {now: 0}, cost = scale => 11 * scale * scale;   // fluent up to 1.125 (13.9 ms) and not at 1.25 (17.2 ms)
  play(s, 60, cost, at); const from = at.changes; play(s, 600, cost, at); assert.ok(s.scale >= 1.125 && s.scale <= 1.25); assert.ok(at.changes - from <= 14, 'tries in ten minutes: ' + (at.changes - from));
});
test('30 pictures a second in low-power mode do not make the picture coarse for good', async () => {
  const {createScaler} = await load(), s = createScaler({min: 1, max: 1.5}), at = {now: 0};
  let coarse = 0; for (let i = 0; i < 600; i++) { play(s, 1, () => 8, at, 1000 / 30); if (s.scale < 1.5) coarse++; }
  assert.ok(coarse < 60, 'coarse for ' + coarse + ' of 600 s');
});

test('the corner number counts real time, so a stall lowers it, and turns orange and red when low', async () => {
  const {createFpsMeter, fpsLevel} = await load();
  const run = (meter, times) => times.map(ms => meter.frame(ms)).filter(v => v !== null);
  assert.deepEqual(run(createFpsMeter(), Array(61).fill(1000 / 60)), [60]);
  assert.deepEqual(run(createFpsMeter(), Array(31).fill(1000 / 30)), [30]);
  assert.deepEqual(run(createFpsMeter(), [500, ...Array(31).fill(1000 / 60)]), [31], 'half a second of standstill');
  const paused = createFpsMeter(); paused.frame(900); paused.stop();
  assert.equal(paused.frame(200), null, 'a pause does not count');
  assert.deepEqual([60, 50, 49, 30, 29, 5].map(fpsLevel), ['good', 'good', 'low', 'low', 'bad', 'bad']);
});
