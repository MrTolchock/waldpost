// The speed test of the development version (js/friends/speed-test.js): what it reports.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const code = fs.readFileSync(path.join(__dirname, '../js/friends/speed-test.js'), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '');
const P = new Proxy({}, {get: () => ({x: 0, z: 0})});
const T = vm.runInNewContext(code + ';({summary,slowestFirst,device,capped,report,STOPS})', {window: {FK: {h() {}}}, P, christmasTime: () => false, fpsLevel() {}, navigator: {}, screen: {}, devicePixelRatio: 1});

test('pictures per second count real time, and the longest picture and the usual work are kept', () => {
  const r = T.summary([...Array(50).fill(10), 500], [...Array(9).fill(4), 30]);
  assert.deepEqual({...r}, {fps: 51, longest: 500, work: 30});
  assert.equal(T.summary([]).fps, 0);
});
test('the slowest place comes first, then the longest stall', () => {
  assert.deepEqual([...T.slowestFirst([{name: 'a', fps: 60, longest: 20}, {name: 'b', fps: 41, longest: 30}, {name: 'c', fps: 60, longest: 120}])].map(r => r.name), ['b', 'c', 'a']);
});
test('an iPad is recognised behind its desktop name, and low-power mode is named', () => {
  const pad = {userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15', maxTouchPoints: 5}, phone = {userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)'};
  assert.equal(T.device(phone, {width: 390, height: 844}, 3), 'iPhone, iOS 18.1, Bildschirm 390 × 844 (3×)');
  assert.equal(T.device(pad, {width: 820, height: 1180}, 2), 'iPad, iOS 18.1, Bildschirm 820 × 1180 (2×)');
  assert.ok(T.capped([30, 30, 29].map(fps => ({fps})))); assert.ok(!T.capped([30, 30, 58].map(fps => ({fps}))));
  assert.match(T.report([{name: 'Teich', fps: 30, longest: 40, work: 5}], {version: '1', device: 'x', window: 'y', scale: 1.5}), /30 fps {2}Teich/);
});
test('the comparison of pictures has one line for each way, with the usual and the lowest number', () => {
  const C = vm.runInNewContext(code + ';({compareText,waysOf})', {window: {FK: {h() {}}}, P, christmasTime: () => false, fpsLevel() {}});
  const ways = C.waysOf('after'); assert.equal(C.waysOf('msaa').length, 3); assert.equal(ways.length, 6);
  const text = C.compareText([20, 30, 40].map((v, i) => ({name: 'Ort' + i, fps: [...ways, ...ways].map((w, k) => k ? v + k : v)})), ways, {version: '1', device: 'x', window: 'y'});
  assert.equal(text.split('\n').length, 3 + ways.length); assert.match(text, /nachgeglättet, Schärfe 1\.5: meist 36, am wenigsten 26 fps {2}\(Ort0 20\/31, /);
});
