/* The movement check of the little secrets (tools/secrets/measure.cjs) on a small scene of its own: it says nothing about
   things that move as they should, and it finds each fault that is put in on purpose. */
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), {pathToFileURL} = require('node:url'), measure = require('../tools/secrets/measure.cjs');

const three = import(pathToFileURL(path.join(__dirname, '../vendor/three/three.module.js')));
/** Plays `act(t, things)` for two seconds on level ground. A ball is dropped from 1 m, a box stands, an animal with one leg and a nut in its paw stand beside them. */
async function play(act = () => {}, opt = {}) {
  const THREE = await three, scene = new THREE.Scene(), group = new THREE.Group(), fox = new THREE.Group(), camera = new THREE.PerspectiveCamera(60, 1, .1, 100), add = (name, geometry, x, y, to = group) => { const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial()); m.name = name; m.position.set(x, y, 0); to.add(m); return m; };
  camera.position.set(0, 1, 6); camera.updateMatrixWorld(); scene.add(group, fox); add('trunk', new THREE.BoxGeometry(.3, .8, .3, 6, 12, 6), 0, .4, fox);
  const body = new THREE.BoxGeometry(.3, .6, .3, 4, 20, 4).translate(.2, .3, 0), n = body.attributes.position.count, index = new Uint16Array(n * 4), weight = new Float32Array(n * 4); for (let i = 0; i < n; i++) { index[i * 4] = body.attributes.position.getY(i) < .3 ? 1 : 0; weight[i * 4] = 1; } body.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)); body.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
  const root = new THREE.Bone(), leg = new THREE.Bone(); root.name = 'body'; leg.name = 'leg_0'; root.add(leg); const animal = new THREE.SkinnedMesh(body, new THREE.MeshBasicMaterial()); animal.name = 'animal'; animal.position.x = 2; animal.add(root); group.add(animal); animal.updateMatrixWorld(true); animal.bind(new THREE.Skeleton([root, leg]));
  const things = {fox, animal, root, leg, ball: add('ball', new THREE.SphereGeometry(.08, 16, 12), 1, 1.08), box: add('box', new THREE.BoxGeometry(.2, .2, .2, 4, 4, 4), -1, .1), nut: add('nut', new THREE.SphereGeometry(.03, 12, 8), .19, .6)};
  const move = t => { things.ball.position.y = .08 + Math.max(0, 1 - 4.7 * t * t); act(t, things); };
  global.stage = {F: {scene, camera}, THREE, group, fox, t: 0, over: null, walked: 0, level: () => 0, start() { move(0); return true; }, step(dt) { this.t += dt; move(this.t); return this.t < 2; }};
  try { return (await measure({opt})).found.filter(f => !!opt.quiet === (f.kind === 'quiet')); } finally { delete global.stage; }
}
const only = (found, kind, thing) => { assert.deepEqual([...new Set(found.map(f => f.kind + ' ' + f.thing.split(' ')[0]))], [`${kind} ${thing}`], JSON.stringify(found)); return found[0]; };

test('things that fall, stand and are held as they should get no mark', async () => assert.deepEqual(await play(), []));
test('a ball that sinks slowly is found', async () => only(await play((t, {ball}) => { ball.position.y = .08 + Math.max(0, 1 - 1.6 * t * t); }), 'slow', 'ball'));
test('what hangs in the air is found, unless it has wings', async () => {
  const act = (t, {box}) => { box.position.y = .6 + .02 * Math.sin(t); }; only(await play(act), 'hangs', 'box'); assert.deepEqual(await play(act, {fly: 'box'}), []);
});
test('what is held may move about; a gap between paw and thing is found', async () => {
  assert.deepEqual(await play((t, {fox, nut}) => { fox.position.x = Math.sin(t) * .2; nut.position.x = fox.position.x + .19; }), []); only(await play((t, {nut}) => { nut.position.x = .3 + .02 * Math.sin(t); }), 'hangs', 'nut');
});
test('what stands still in the air is shown for a look', async () => only(await play((t, {box}) => { box.position.y = .6; }), 'stands', 'box'));
test('a jump from one place to another is found', async () => assert.equal(only(await play((t, {box}) => { box.position.x = t > 1 ? -1.5 : -1; }), 'jump', 'box').from, 1));
test('a long stretch in which nothing happens is found', async () => assert.match(only(await play(undefined, {quiet: true}), 'quiet', 'everything').text, /^stands still for 1\.[45] s$/));
test('what changes its size is found', async () => only(await play((t, {box}) => { const k = 1 + .2 * Math.min(1, t); box.scale.setScalar(k); box.position.y = .1 * k; }), 'size', 'box'));
test('what comes out of nothing is found', async () => only(await play((t, {box}) => { box.visible = t > .5; }), 'pop', 'box'));
test('a foot that slides is found, and told from turning on the spot', async () => {
  assert.match(only(await play((t, {animal}) => { animal.position.x = 2 + t * .2; }), 'slide', 'animal').text, /slides 4\d cm|slides 3\d cm/);
  only(await play((t, {animal}) => { animal.rotation.y = t * 1.5; }), 'turn', 'animal');
});
