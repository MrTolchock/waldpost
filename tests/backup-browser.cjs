/* Sicherung in the parents' area: one file with both children's games and logs, saved, refused, loaded after the website data
   was deleted, taken back, and tried in the development copy without touching the real games. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {play,releaseAll}=require('./parents-support.cjs'),{logs}=require('../tools/play-log-file.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',shots=process.env.FARBTUPF_SHOTS||'/tmp/waldpost-backup';fs.mkdirSync(shots,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const context=await browser.newContext({viewport:{width:1080,height:810},reducedMotion:'reduce',acceptDownloads:true,serviceWorkers:'block'}),page=(await releaseAll(context),await context.newPage()),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
 await context.route(u=>!u.toString().startsWith(base),r=>r.abort());
 // A page of the same address without the game, whatever the server does with a missing file.
 await context.route(base+'/blank',r=>r.fulfill({contentType:'text/html',body:'<!DOCTYPE html><title>blank</title>'}));
 const url=base+'/?software=1&channel=main&players=1',at=name=>page.waitForFunction(n=>window.FK?.current?.()===n,name),ready=()=>page.waitForFunction(()=>!!window.FK?.friendsView&&FK.current()==='friends');
 const main=page.locator('.pa-main'),click=name=>page.getByRole('button',{name,exact:true}).click(),status=text=>page.waitForFunction(t=>[...document.querySelectorAll('.pa-status')].some(n=>n.textContent.includes(t)),text);
 const app=async()=>{await page.evaluate(()=>FK.go('settings',{tab:'app'}));await main.getByRole('heading',{name:'Sicherung',exact:true}).scrollIntoViewIfNeeded();};
 // Every saved entry of the children's version; what differs from one page to the next (adult's minute, last backup) is left out.
 const saves=()=>page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>/^farbtupf\.(friends|puzzles|ratings|raetsel|kindergarten)\./.test(k)&&!/development|guest|backup/.test(k)).sort().map(k=>[k,localStorage.getItem(k)])));
 const games=s=>Object.fromEntries(Object.entries(s).filter(([k])=>!k.endsWith('.log'))),events=async child=>page.evaluate(c=>PlayLog.decode(JSON.parse(localStorage.getItem(FK.player.key('friends',c,true)+'.log'))).events,child);
 const pick=file=>page.getByLabel('Datei wählen',{exact:true}).setInputFiles(file),offered=()=>page.locator('.pa-load').innerText();
 await page.goto(url);await at('players');
 // Both children have played: invented results, a journey, a round in the middle, ratings and a switch of the parents.
 await page.evaluate(()=>{FK.player.setName('Testname','child');FK.player.setName('Zweitname','child2');localStorage.setItem('farbtupf.github-review-session.v1','"secret-token"');});
 for(const child of ['child','child2']){
  await play(page,child,child==='child'?[{id:'add',results:'1101111011',daysAgo:2},{id:'mirror',results:'11111',daysAgo:1}]:[{id:'hide',results:'11011',daysAgo:1}]);
  await page.evaluate(c=>FK.player.play(c),child);await ready();
  await page.evaluate(id=>{FK.friends.openLetter();FK.puzzleRounds.start(id);FK.puzzleRating.seed();},child==='child'?'add':'hide');
  await page.evaluate(c=>FK.choices.of(c).pick(c==='child'?'mirror':'picnic',false),child);
  await page.evaluate(()=>{sessionStorage.removeItem('waldpost.player');});await page.goto(url);await at('players');
 }
 await app();const before=await saves();assert.equal(Object.keys(before).length,10,'five entries for each child: '+Object.keys(before));
 assert.match(await main.innerText(),/noch nie gespeichert/);
 const [download]=await Promise.all([page.waitForEvent('download'),click('Datei speichern')]),path=shots+'/spielstand.json';
 assert.match(download.suggestedFilename(),/^waldpost-spielstand-\d{4}-\d\d-\d\d\.json$/);await download.saveAs(path);await status('Die Datei ist erstellt.');assert.match(await main.innerText(),/Zuletzt gespeichert/);
 const text=fs.readFileSync(path,'utf8');assert.doesNotMatch(text,/Testname|Zweitname|secret-token/);
 const [older,younger]=logs(text);assert.equal(older.log.events.filter(e=>e.event==='puzzle_attempt').length,17);assert.ok(older.ratings.child.add.n>=10);assert.ok(younger.ratings.child.hide.n>=5);
 // Refused files say why and change nothing.
 const file=(name,body)=>({name,mimeType:'application/json',buffer:Buffer.from(body)});
 await pick(file('x.json','{"a":1}'));await status('keine Waldpost-Sicherung');await pick(file('cut.json',text.slice(0,-200)));await status('nicht vollständig');
 await pick(file('old.json',JSON.stringify(older.log)));await status('altes Spielprotokoll');
 const broken=JSON.parse(text);broken.children.child.journey.mail.phase='nowhere';await pick(file('broken.json',JSON.stringify(broken)));await status('beschädigt');
 assert.equal(await page.locator('.pa-load').isVisible(),false);assert.deepEqual(games(await saves()),games(before));
 // The website data is deleted, as on a new iPad.
 const empty=async()=>{await page.goto(base+'/blank');await page.evaluate(async()=>{localStorage.clear();sessionStorage.clear();await new Promise(r=>{const q=indexedDB.deleteDatabase('farbklecks');q.onsuccess=q.onerror=q.onblocked=r;});});await page.goto(url);await at('players');};
 await empty();await app();await pick(path);await page.locator('.pa-load').waitFor();assert.doesNotMatch(await main.innerText(),/null|undefined/);assert.equal((await offered()).match(/Jetzt hier: noch nichts gespielt/g).length,2);
 await page.screenshot({path:shots+'/new-device.png'});await click('Laden');await page.waitForFunction(()=>document.getElementById('toast')?.textContent==='Der Spielstand ist geladen.');await at('players');
 assert.deepEqual(await saves(),before,'exactly the same games, ratings, switches and logs');
 // The loaded games go on: the letter, the round in the middle and the log.
 await page.evaluate(()=>FK.player.play('child'));await ready();
 assert.deepEqual(await page.evaluate(()=>[FK.friends.blocked,FK.friends.mail().phase,FK.puzzleRounds.start('add').iterationIds]),[false,'to-friend',JSON.parse(before['farbtupf.puzzles.v1']).sessions.add.iterationIds]);
 assert.ok((await events('child')).length>JSON.parse(before['farbtupf.friends.v1.log']).events.length,'recording continues');
 // She plays on; loading the older file is then not preselected, asks, can be declined, and can be taken back.
 await page.evaluate(()=>{FK.friends.record('puzzle_attempt',{puzzleId:'add',correct:true});const it=FK.puzzleCatalogue.iterations('add')[3];FK.puzzleRating.record('add',it.id,{correct:true,ms:5000});});
 await page.waitForTimeout(100);const patched=JSON.parse(text);patched.children.child.journey.mail.completed=0;patched.children.child.log.events.length=1;fs.writeFileSync(shots+'/older.json',JSON.stringify(patched));
 await app();const played=await saves();await pick(shots+'/older.json');await page.locator('.pa-load').waitFor();
 const line=page.locator('[data-load=child] input');assert.equal(await line.isChecked(),false);assert.match(await offered(),/Hier wurde seither weitergespielt/);await page.locator('[data-load=child2] input').uncheck();assert.equal(await page.getByRole('button',{name:'Laden',exact:true}).isDisabled(),true);
 for(const [name,width,height]of [['ipad',1080,810],['phone',390,844],['small',320,640]]){await page.setViewportSize({width,height});await page.locator('.pa-load').scrollIntoViewIfNeeded();assert.equal(await page.evaluate(()=>{const e=document.querySelector('.pa-main');return e.scrollWidth>e.clientWidth+2;}),false,'fits at '+width);await page.screenshot({path:shots+'/load-'+name+'.png'});}
 await page.setViewportSize({width:1080,height:810});await line.check();await click('Laden');await page.locator('.modal').waitFor();await page.waitForTimeout(400);await page.screenshot({path:shots+'/confirm.png'});await click('Behalten');await page.locator('.modal').waitFor({state:'detached'});assert.deepEqual(games(await saves()),games(played),'declined');
 await click('Laden');await page.locator('.modal').getByRole('button',{name:'Ersetzen',exact:true}).click({noWaitAfter:true});await page.waitForFunction(()=>document.getElementById('toast')?.textContent==='Der Spielstand ist geladen.');await at('players');
 const loaded=await saves();assert.equal(loaded['farbtupf.ratings.v1'],before['farbtupf.ratings.v1']);assert.equal((await events('child')).length,1,'the closing page added nothing to the loaded log');
 for(const k of Object.keys(played).filter(k=>k.includes('child2')))assert.equal(loaded[k],played[k],'the other child stays: '+k);
 await app();await main.getByText('ist noch da').scrollIntoViewIfNeeded();await page.screenshot({path:shots+'/undo.png'});await click('Zurückholen');await page.locator('.modal').getByRole('button',{name:'Zurückholen',exact:true}).click({noWaitAfter:true});await page.waitForFunction(()=>document.getElementById('toast')?.textContent==='Der Spielstand ist geladen.');await at('players');
 assert.deepEqual(games(await saves()),games(played),'taken back');
 // Storage full: nothing changes and the game goes on.
 await app();const full=await saves();await page.evaluate(()=>{const set=Storage.prototype.setItem;let once=false;Storage.prototype.setItem=function(k,v){if(!once&&k==='farbtupf.ratings.v1'){once=true;throw new DOMException('full','QuotaExceededError');}return set.call(this,k,v);};});
 await pick(path);await page.locator('.pa-load').waitFor();await line.check();await click('Laden');await page.locator('.modal').getByRole('button',{name:'Ersetzen',exact:true}).click();await status('nicht genug Platz');assert.deepEqual(games(await saves()),games(full));
 // The development copy saves the real games and loads only into its test games.
 await page.goto(base+'/?software=1&dev=1');await ready();const real=await saves();await page.evaluate(()=>{FK.DEV_SITE=true;});await app();assert.match(await main.innerText(),/geladen wird nur ins Testspiel, ohne Spielprotokoll/);
 const [second]=await Promise.all([page.waitForEvent('download'),click('Datei speichern')]);assert.deepEqual(JSON.parse(fs.readFileSync(await second.path(),'utf8')).children.child.ratings,JSON.parse(real['farbtupf.ratings.v1']));
 await pick(path);await page.locator('.pa-load').waitFor();assert.match(await offered(),/nur das Testspiel/);await page.screenshot({path:shots+'/development.png'});
 for(const child of ['child','child2'])await page.locator('[data-load='+child+'] input').check();await click('Laden');const sure=page.locator('.modal').getByRole('button',{name:'Ersetzen',exact:true});await sure.click({noWaitAfter:true});await page.waitForFunction(()=>document.getElementById('toast')?.textContent==='Der Spielstand ist geladen.');
 assert.deepEqual(await saves(),real,'the real games stay');assert.equal(await page.evaluate(()=>localStorage.getItem('farbtupf.ratings.development.child2.v1')),before['farbtupf.ratings.child2.v1']);assert.equal(await page.evaluate(()=>localStorage.getItem('farbtupf.friends.development.v1.log')),null,'no second copy of the log');
 assert.deepEqual(errors,[]);console.log('PASS Sicherung: one file for both children, no names, refused files, exact restore on an empty device, choice per child, undo, full storage, development copy.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
