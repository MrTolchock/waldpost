#!/usr/bin/env node
/* Before and after pictures of the forest: the same places, the same light, the same moment, in two versions. Says where
   something looks different and puts those places side by side, so that a change that reaches further than meant is found.

   node tools/forest-pictures/compare.cjs                      origin/dev against the files as they are now
   node tools/forest-pictures/compare.cjs before=HEAD~3 after=HEAD     any two versions (branch, tag, commit)
     all                every place, also each little secret and the wood in between (about 4 minutes; without it the friends, the
                        waters, the den and whatever is new, about a minute)
     only=den,owl       the places whose names contain one of these words        near=12,-40,30    those within 30 m of x,z
     list               names every place and stops
     light=day,dusk,rain,night    each place in these lights (day)               size=900x626     the screen (the iPad's shape; the iPhone 13 is 390x844)
     out=/tmp/forest-pictures     the folder: sheet.jpg to look at, index.html with a slider for the owner, all the pictures
   New places in `after` are photographed in both versions. Exit code 0 whether or not something differs, 1 if a version fails. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), os = require('node:os'), {spawnSync} = require('node:child_process'), {chromium} = require('playwright');
const root = path.resolve(__dirname, '../..'), args = process.argv.slice(2), opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const LIGHT = {day: {t: .4}, dusk: {t: .97}, night: {t: 1.6}, rain: {t: .4, rain: true}}, lights = (opt.light || 'day').split(','), [width, height] = (opt.size || '900x626').split('x').map(Number);
const out = path.resolve(opt.out || '/tmp/forest-pictures'), types = {html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', glb: 'model/gltf-binary', mp3: 'audio/mpeg'};
for (const l of lights) if (!LIGHT[l]) { console.error(`No light "${l}". There are: ${Object.keys(LIGHT).join(', ')}`); process.exit(2); }

const git = (...a) => spawnSync('git', a, {cwd: root, encoding: 'utf8', maxBuffer: 1 << 30});
/** A folder with the game as it was in `ref`; the working tree when there is none. */
function version(ref, scratch) {
  if (!ref) return {dir: root, name: 'the files now'};
  const id = git('rev-parse', '--short', '--verify', ref + '^{commit}').stdout.trim(); if (!id) { console.error(`There is no version "${ref}".`); process.exit(2); }
  const dir = path.join(scratch, id); fs.mkdirSync(dir, {recursive: true});
  const tar = spawnSync('sh', ['-c', 'git archive "$1" js vendor assets | tar -x -C "$2"', 'sh', id, dir], {cwd: root, encoding: 'utf8'}); if (tar.status || !fs.existsSync(path.join(dir, 'js'))) { console.error('Could not unpack ' + ref + ': ' + tar.stderr); process.exit(1); }
  return {dir, name: `${ref} (${id})`};
}
/** The game from `dir`; the page that shows the forest, and this tool, always from here. */
function serve(dir) {
  const server = http.createServer((q, r) => {
    const name = decodeURIComponent(new URL(q.url, 'http://x').pathname), base = /^\/(tests|tools)\//.test(name) ? root : dir, f = path.join(base, name);
    if (!f.startsWith(base + path.sep)) return r.writeHead(403).end();
    fs.readFile(f, (e, data) => e ? r.writeHead(404).end() : r.writeHead(200, {'Content-Type': types[path.extname(f).slice(1)] || 'application/octet-stream'}).end(/^\/vendor\/three\//.test(name) ? data.toString().replaceAll('Math.random()', 'nameDice()') : data));
  });
  return new Promise(done => server.listen(0, '127.0.0.1', () => done({url: `http://127.0.0.1:${server.address().port}`, close() { server.closeAllConnections(); server.close(); }})));
}
async function open(browser, url, faults) {
  const page = await browser.newPage({viewport: {width, height}}); page.on('pageerror', e => faults.add(e.message));
  // no chance and a clock that only this tool moves: what the forest builds or does never depends on how fast the computer is, nor
  // on what else has asked for a random number. three.js keeps numbers of its own (serve), its names must all be different.
  await page.addInitScript(() => { let a = 0; window.nameDice = () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; Math.random = () => .5; window.clock = {now: 1000, time: 0}; performance.now = () => window.clock.now; });
  await page.goto(`${url}/tests/forest-preview.html?still=1&t=.4#1.5,-1`); 
  // (Playwright's own waiting needs the page's clock, which stands still here)
  const ready = await Promise.race([page.evaluate(() => new Promise(done => { const look = () => window.ready ? done(true) : setTimeout(look, 50); look(); })), new Promise(done => { page.on('pageerror', () => done(false)); setTimeout(done, 90e3, false).unref(); })]);
  if (!ready) throw Error(`The forest did not start: ${[...faults].join('; ') || 'no reason given'}`);
  await page.evaluate(async () => { window.pictures = await import('/tools/forest-pictures/shoot.js'); }); return page;
}

(async () => {
  const started = Date.now(), scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'forest-versions-')), browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), closing = [];
  let failed = false;
  try {
    const sides = {before: {...version(opt.before || 'origin/dev', scratch)}, after: {...version(opt.after, scratch)}};
    for (const s of Object.values(sides)) { s.server = await serve(s.dir); closing.push(s.server); s.faults = new Set(); s.shots = new Map(); }
    await Promise.all(Object.values(sides).map(async s => { s.page = await open(browser, s.server.url, s.faults); s.places = await s.page.evaluate(() => pictures.places()); }));
    // the places of `before`, then those that are only in `after`: both versions stand on the same spot
    const known = new Set(sides.before.places.map(p => p.id)), words = opt.only?.split(','), [nx, nz, nr = 30] = opt.near?.split(',').map(Number) || [];
    let list = [...sides.before.places, ...sides.after.places.filter(p => !known.has(p.id) && !p.id.startsWith('wood')).map(p => ({...p, fresh: true}))];
    if (args.includes('list')) { console.log(list.map(p => `${p.id} (${p.x}, ${p.z})`).join('\n')); return; }
    if (words) list = list.filter(p => words.some(w => p.id.includes(w))); if (opt.near) list = list.filter(p => Math.hypot(p.x - nx, p.z - nz) < nr);
    if (!words && !opt.near && !args.includes('all')) list = list.filter(p => p.main || p.fresh);
    if (!list.length) { console.error('No place fits. `list` names them all.'); process.exitCode = 2; return; }
    const jobs = lights.flatMap(light => list.map(p => ({...p, light, name: p.id + (lights.length > 1 ? ' · ' + light : '')})));
    // in the same order on both sides: animals and the postman go on walking from one picture to the next
    await Promise.all(Object.values(sides).map(async s => { for (const j of jobs) try { s.shots.set(j.name, await s.page.evaluate(([p, o]) => pictures.shoot(p, o), [j, LIGHT[j.light]])); } catch (e) { s.faults.add(`${j.name}: ${e.message}`); } }));
    const sheet = await browser.newPage(); await sheet.addScriptTag({path: path.join(__dirname, 'differ.js')});
    const pairs = []; for (const j of jobs) { const a = sides.before.shots.get(j.name), b = sides.after.shots.get(j.name); if (!a || !b) continue; pairs.push({...j, a, b, ...await sheet.evaluate(([x, y]) => differ(x, y), [a.jpg, b.jpg])}); }
    pairs.sort((p, q) => q.part - p.part); const changed = pairs.filter(p => p.part > 0);
    fs.mkdirSync(out, {recursive: true}); for (const f of fs.readdirSync(out)) if (/^(before|after)-.*\.jpg$|^(sheet\.jpg|index\.html)$/.test(f)) fs.unlinkSync(path.join(out, f));
    const save = (f, jpg) => fs.writeFileSync(path.join(out, f), Buffer.from(jpg.split(',')[1], 'base64')), file = p => p.name.replace(/[^\w-]+/g, '_') + '.jpg';
    for (const p of pairs) { save('before-' + file(p), p.a.jpg); save('after-' + file(p), p.b.jpg); }
    if (changed.length) { save('sheet.jpg', await sheet.evaluate(l => contact(l), changed.slice(0, 12).map(p => ({name: p.name, a: p.a.jpg, b: p.b.jpg, cells: p.cells}))));
      const plan = changed.map(p => ({name: p.name, before: 'before-' + file(p), after: 'after-' + file(p)}));
      fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').replace('{{PLAN}}', () => JSON.stringify({width, height, plan}).replace(/</g, '\\u003c'))); }
    const more = (x, y) => { const d = Math.round((y - x) / Math.max(1, x) * 100); return `${d > 0 ? '+' : ''}${d} %`; };
    console.log(`${sides.before.name} → ${sides.after.name}: ${pairs.length} pictures of each, ${changed.length} look different, ${Math.round((Date.now() - started) / 1000)} s`);
    for (const p of changed.slice(0, 25)) console.log(`  ${p.name}${p.fresh ? ' (new)' : ''} at ${p.x},${p.z}: ${(p.part * 100).toFixed(1)} % of the picture; drawing ${more(p.a.calls, p.b.calls)} calls, ${more(p.a.triangles, p.b.triangles)} triangles`);
    if (changed.length > 25) console.log(`  and ${changed.length - 25} more, see index.html`);
    if (changed.length) console.log(`${out}/sheet.jpg (the ${Math.min(12, changed.length)} most different), ${out}/index.html (all of them, with a slider)`);
    for (const [k, s] of Object.entries(sides)) if (s.faults.size) { failed = true; console.error(`${k} had faults:\n  ${[...s.faults].slice(0, 6).map(e => e.slice(0, 240)).join('\n  ')}`); }
  } finally { await browser.close(); for (const s of closing) s.close(); fs.rmSync(scratch, {recursive: true, force: true}); }
  if (failed) process.exitCode = 1;
})().catch(e => { console.error(e.message); process.exit(1); });
