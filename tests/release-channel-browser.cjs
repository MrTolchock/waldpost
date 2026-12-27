/* The children's version (?channel=main locally, the site root when published): only the released Rätsel, no review
   function and no GitHub traffic at all. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict');
const {releaseAll}=require('./parents-support.cjs'),{versions}=require('../tools/dev-version.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const context=await browser.newContext({viewport:{width:1080,height:810},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage(),errors=[],github=[];page.setDefaultTimeout(60000);
 page.on('pageerror',e=>errors.push(e.message));await context.route(/github(usercontent)?\.com/,route=>{github.push(route.request().url());return route.abort();});
 // A release (development build 0) is tested with its real list. Between releases a change to the shared layout may leave
 // no Rätsel at its released revision (tests/release-channel.test.cjs names them), so the list then holds the present ones.
 if(versions().dev[2]!==0)await releaseAll(context);
 await page.goto(base+'/?software=1&channel=main');await page.waitForFunction(()=>!!window.FK?.friendsView&&FK.current()==='friends');
 const state=await page.evaluate(()=>{const C=FK.puzzleCatalogue,games=FK.friendsLibrary.catalogue();return {channel:FK.CHANNEL,repository:!!FK.reviewRepository,released:FK.RELEASED.puzzles,games:games.map(g=>({id:g.id,revision:C.puzzleRevision(g.id),ready:FK.puzzleReview.ready(g.id)}))};});
 assert.equal(state.channel,'main');assert.equal(state.repository,false,'no review synchronisation in the children\'s version');
 for(const g of state.games)assert.equal(g.ready,state.released[g.id]===g.revision,g.id);assert.ok(state.games.some(g=>g.ready));
 assert.equal(await page.locator('.ff-test-button,.ff-test-list,.ff-dev').count(),0,'no development marker and no «Orte & Wetter»');
 assert.ok(await page.evaluate(()=>FK.friends.openLetter()||FK.friends.mail().phase!=='den-letter'),'a letter can be opened without any review data');
 await page.evaluate(()=>FK.go('settings',{tab:'raetsel'}));const card=page.locator('.pa-main');
 assert.equal(await card.getByRole('button',{name:'Rätsel-Galerie',exact:true}).count(),1);assert.equal(await card.getByRole('button',{name:'Rätsel-Prüfung',exact:true}).count(),0,'no review function');
 assert.equal(await page.locator('.ff-review-connection, .ff-github').count(),0);
 await card.getByRole('button',{name:'Rätsel-Galerie',exact:true}).click();await page.waitForFunction(()=>FK.current()==='puzzle-gallery');assert.equal(await page.locator('.gallery-puzzle').count(),state.games.filter(g=>g.ready).length);
 await page.waitForTimeout(1500);assert.deepEqual(github,[],'the children\'s version never contacts GitHub');assert.deepEqual(errors,[]);
 console.log('PASS children\'s version: '+state.games.filter(g=>g.ready).length+' released Rätsel from the release list, gallery without review, no GitHub requests.');
 // The development version has «Orte & Wetter»: straight to a place, and weather and light that stay.
 const dev=await context.newPage();dev.setDefaultTimeout(60000);dev.on('pageerror',e=>errors.push(e.message));await dev.goto(base+'/?software=1&dev=1');await dev.waitForFunction(()=>!!window.FK?.friendsView&&FK.current()==='friends');
 const open=dev.getByRole('button',{name:'Orte & Wetter',exact:true}),list=dev.locator('.ff-test-list'),tap=name=>list.getByRole('button',{name,exact:true}).click();
 assert.equal(await list.isVisible(),false);await open.click();await tap('Regen');await tap('Abend');await tap('Teich');assert.equal(await list.isVisible(),false,'a jump closes the list');
 const at=await dev.evaluate(()=>({area:FK.friendsView().area,p:FK.friendsForest.position,rain:FK.friendsForest.weather().phase,left:FK.friendsForest.weather().left===Infinity,light:FK.friendsForest.ambience.timeOfDay}));
 assert.ok(at.area==='forest'&&Math.hypot(at.p.x-38,at.p.z+8)<2,JSON.stringify(at));assert.deepEqual([at.rain,at.left,at.light],['rain',true,1]);
 await open.click();assert.equal(await list.getByRole('button',{name:'Abend',exact:true}).getAttribute('aria-pressed'),'true');await tap('Abend');await tap('Kein Regen');assert.deepEqual(await dev.evaluate(()=>[FK.friendsForest.weather().phase,FK.friendsForest.ambience.timeOfDay]),['dry',0],'the letters decide the hour again');
 // The speed test walks by itself; ending it early shows what was measured and gives weather, hour and place back.
 const before=await dev.evaluate(()=>FK.friendsForest.position);await tap('Tempo-Test starten');await dev.locator('.ff-speed-bar').getByText('Tempo-Test 2/').waitFor();await dev.getByRole('button',{name:'Abbrechen',exact:true}).click();
 const result=dev.getByRole('dialog',{name:'Tempo-Test',exact:true});await result.waitFor();assert.equal(await result.locator('li').count(),1);assert.match(await result.innerText(),/Picknicktisch/);await result.getByRole('button',{name:'Schliessen',exact:true}).click();assert.equal(await dev.locator('.ff-speed').count(),0);
 assert.deepEqual(await dev.evaluate(()=>[FK.friendsForest.weather().phase,FK.friendsForest.ambience.timeOfDay]),['dry',0],'the letters decide the hour again after the speed test');const after=await dev.evaluate(()=>FK.friendsForest.position);assert.ok(Math.hypot(after.x-before.x,after.z-before.z)<1,'back where he was');
 assert.deepEqual(errors,[]);console.log('PASS development version: Orte & Wetter jumps to a place and keeps weather and light; the children\'s version has none of it.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
