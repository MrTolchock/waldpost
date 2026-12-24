/* Which corners the fur's layers need (js/friends/fur.js): the coat of every friend is thinned to about a third of its
   triangles, keeping its outline, colours, hair length and the way the hair lies, and written to assets/characters/coats.bin
   as [points, corners, kept corners] per friend and then the kept corners themselves (Uint16).
   Run it again after a character's .glb or the combing in fur.js has changed:
     npm install --prefix /tmp/mo meshoptimizer
     python3 -m http.server 8000 &
     MESHOPT=/tmp/mo/node_modules/meshoptimizer/index.js node tools/characters/coats.cjs [share, .33] */
const fs = require('node:fs'), path = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.FARBTUPF_BASE_URL || 'http://127.0.0.1:8000', share = +process.argv[2] || .33;
(async () => {
  const {MeshoptSimplifier: S} = await import(process.env.MESHOPT || 'meshoptimizer'); await S.ready;
  const browser = await chromium.launch({args: ['--no-sandbox']}), page = await browser.newPage();
  await page.route('**/coats.bin', r => r.fulfill({status: 404, body: ''}));   // the full coats, not those thinned before
  await page.goto(base + '/tests/characters-preview.html');
  const coats = await page.evaluate(async () => {
    const {ORDER} = await import('/js/friends/fur.js'), {characters, castReady} = await import('/js/friends/characters3d.js'); await castReady; const out = [];
    for (const id of ORDER) {
      const rig = characters[id](1); await rig.ready; let coat = null; rig.group.traverse(o => { if (o.name === 'coat' && o.geometry.isInstancedBufferGeometry) coat = o; });
      const g = coat.geometry, read = name => { const a = g.attributes[name], v = []; for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) v.push(a.getComponent(i, k)); return v; };
      out.push({id, position: read('position'), normal: read('normal'), color: read('color'), comb: read('comb'), index: [...g.index.array]});
    }
    return out;
  });
  await browser.close();
  const head = [], body = [];
  for (const {id, position, normal, color, comb, index} of coats) {
    const n = position.length / 3, look = new Float32Array(n * 11);
    for (let i = 0; i < n; i++) look.set([...normal.slice(i * 3, i * 3 + 3), ...color.slice(i * 4, i * 4 + 4), ...comb.slice(i * 4, i * 4 + 4)], i * 11);
    const [kept] = S.simplifyWithAttributes(new Uint32Array(index), new Float32Array(position), 3, look, 11, [.5, .5, .5, 2.5, 2.5, 2.5, 2.5, .12, .12, .12, 1], null, Math.max(1100, Math.round(index.length / 3 * share)) * 3, .05, []);
    head.push(n, index.length, kept.length); body.push(...kept); console.log(id, index.length / 3, '→', kept.length / 3);
  }
  fs.writeFileSync(path.join(__dirname, '../../assets/characters/coats.bin'), Buffer.from(new Uint16Array([...head, ...body]).buffer));
})();
