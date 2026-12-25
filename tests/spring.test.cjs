/* The spring on the snowy mountain: a thread of water out of a stone that grows into the brook of the waterfall. */
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), {pathToFileURL} = require('node:url');
let world;
const big = async () => world ||= (await import(pathToFileURL(path.join(__dirname, '../js/friends/world/big/index.js')).href)).createBigWorld();
const spring = async () => { const W = await big(); return {W, T: W.terrain, s: W.terrain.streams.find(q => q.id === 'spring')}; };

test('it begins tiny, grows on its way and never runs uphill', async () => {
  const {s} = await spring(), mean = (a, b) => { let n = 0, sum = 0; for (let i = Math.round(a * s.N); i <= b * s.N; i++) { sum += s.width(i); n++; } return sum / n; };
  assert.ok(s.width(0) < .2, `at the stone: ${s.width(0).toFixed(2)} m`);
  const parts = [mean(.1, .3), mean(.3, .5), mean(.5, .7), mean(.8, 1)];
  assert.ok(parts[0] < .4 && parts[3] > .8 && parts.every((w, i) => !i || w > parts[i - 1]), parts.map(w => w.toFixed(2)).join(' '));
  for (let i = 1; i <= s.N; i++) assert.ok(s.level[i] <= s.level[i - 1] + 1e-6, `sample ${i}`);
});

test('it comes out of a stone in the snow', async () => {
  const {T, s} = await spring(), p = s.samples[0]; let rock = 0;
  for (let d = 1; d < 3; d += .25) rock = Math.max(rock, T.crag(p.x, p.z - d));
  assert.ok(rock > 1, `rock behind it: ${rock.toFixed(2)} m`); assert.ok(T.snow(p.x, p.z) > .9);
  for (let i = 0; i <= s.N; i += 2) assert.equal(T.crag(s.samples[i].x, s.samples[i].z), 0, `rock in the water at sample ${i}`);
});

test('the waterfall keeps its height, the young water is stepped over, the brook is crossed on its stone', async () => {
  const {W, T, s} = await spring();
  assert.ok(Math.abs(T.falls.top - 11.39) < .06, `the fall's top: ${T.falls.top.toFixed(3)}`);
  const young = s.samples[Math.round(s.N * .15)], grown = s.samples[Math.round(s.N * .6)];
  assert.ok(W.walkable(young.x, young.z)); assert.ok(!W.walkable(grown.x, grown.z));
  const slab = T.crossings.find(c => c.kind === 'slab'); assert.ok(W.plan(75.2, -70.5, 73, -53.9), 'the way to the Steinbock');
  for (const p of [slab.a, slab.b]) assert.ok(Math.abs(T.ground(...p) - slab.y) < .3, 'the stone lies on both banks');
});
