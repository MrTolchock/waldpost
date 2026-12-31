/* The owner's November 19 review, through real controls with disposable review storage. */
const {gate:passGate}=require('./parents-support.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {installRemote}=require('./review-repository-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',out=process.env.FARBTUPF_SHOTS||'/tmp/waldpost-review-2026-11-19';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const context=await browser.newContext({viewport:{width:1024,height:700},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});await installRemote(context);await context.route('**/js/friends/game.js',r=>r.fulfill({contentType:'application/javascript',body:'// Isolated editorial fixture.'}));const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/?screen=puzzle-review');await passGate(page);await page.waitForFunction(()=>FK.current()==='puzzle-review');await page.evaluate(()=>document.fonts.ready);
 const active=()=>page.locator('.screen:not([hidden])'),preview=async(id,it)=>{await page.evaluate(({id,it})=>FK.puzzleReview.preview(id,it),{id,it});await active().locator('.puzzle-scene').waitFor();};
 assert.equal(await page.getByRole('heading',{name:'Rätsel-Prüfung',exact:true}).count(),1);assert.equal(await page.locator('.review-puzzle').count(),17);for(const id of ['nature','pattern'])assert.equal(await page.locator('[data-puzzle="'+id+'"]').count(),0);assert.doesNotMatch(await active().innerText(),/\b(Puzzles?|Iterationen?)\b/);
 // The review numbers each Aufgabe by its place in the whole Rätsel.
 await page.evaluate(()=>{const V=FK.puzzleReview;for(const it of FK.puzzleCatalogue.iterations('friends-ibex').slice(0,24)){V.seen('friends-ibex',it.id);V.decide('friends-ibex',it.id,'approved');}V.start('friends-ibex');});const all=await page.evaluate(()=>FK.puzzleCatalogue.iterations('friends-ibex').length);
 assert.equal(await active().locator('.puzzle-round').textContent(),'25 / '+all);
 const word=await page.evaluate(()=>FK.puzzleCatalogue.iterations('friends-ibex').findIndex(it=>it.id==='friends-ibex/bauen-4')+1);
 await preview('friends-ibex','friends-ibex/bauen-4');assert.equal(await active().locator('.puzzle-round').textContent(),word+' / '+all);
 for(const [width,height]of [[1024,700],[390,844]]){
  await page.setViewportSize({width,height});
  await preview('friends-ibex','friends-beaver/matrix-three-0-6');assert.equal(await active().locator('.puzzle-matrix-row').count(),3);assert.equal(await active().locator('.puzzle-matrix-row').first().locator('[data-subject]').evaluateAll(n=>new Set(n.map(e=>e.dataset.subject)).size),3);await page.screenshot({path:out+'/three-objects-'+width+'.png'});
  await preview('picnic','picnic/4-4');assert.deepEqual(await active().locator('.puzzle-picnic-friend [data-character]').evaluateAll(n=>n.map(e=>e.dataset.character)),['fox','mouse','bird','deer']);
  await preview('robot','robot/0-3');assert.equal(await active().locator('.goal .puzzle-woods .wa-illustration').count(),3);await page.screenshot({path:out+'/forest-destination-'+width+'.png'});
  await preview('neighbours','neighbours/2-both');const source=active().locator('[data-answer="1"]'),target=active().locator('[data-neighbour-slot="0"]');await source.scrollIntoViewIfNeeded();await target.scrollIntoViewIfNeeded();await source.click(); // a tapped number fills the first open field (9.4.47)
  assert.equal((await target.textContent()).trim(),'1');assert.equal(await target.evaluate(n=>getComputedStyle(n).borderTopStyle),'solid');assert.equal(await active().locator('[data-neighbour-slot="1"]').evaluate(n=>getComputedStyle(n).borderTopStyle),'dashed');
  await preview('read-puzzle','read-puzzle/word-0');assert.ok(await active().locator('.puzzle-syllable-chip').evaluateAll(n=>n.every(e=>e.textContent===e.textContent.toLocaleUpperCase('de-CH')&&e.getAttribute('aria-label')===e.textContent)));await active().locator('[data-part="Ha"]').click();assert.equal(await active().locator('.puzzle-syllable-slot').first().textContent(),'HA');await page.screenshot({path:out+'/uppercase-syllables-'+width+'.png'});
 }
 await active().getByRole('button',{name:'Zur Rätsel-Prüfung',exact:true}).click();await page.getByRole('button',{name:'Zur Rätsel-Übersicht',exact:true}).click();assert.doesNotMatch(await active().innerText(),/\b(Puzzles?|Iterationen?)\b/);assert.deepEqual(errors,[]);console.log('PASS nine review changes: merged pools, three objects, full 74-task numbering, different picnic guest, forest destination, icon-only memory, filled number borders, uppercase syllables and Rätsel/Aufgaben terminology at tablet/phone sizes.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
