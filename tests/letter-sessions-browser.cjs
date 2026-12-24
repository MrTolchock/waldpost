/* Parent budget, actual invitations/answers, character-only access, return home and durable game over. */
const {gate:passGate}=require('./parents-support.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {installRemote,seedFromPage}=require('./review-repository-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',shots=process.env.FARBTUPF_SHOTS||'/tmp/letter-sessions';fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:1080,height:810},hasTouch:true,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
  const reviewServer=await installRemote(context);
  await context.addInitScript(()=>localStorage.setItem('farbtupf.timer.v1','{"version":1,"mode":"countdown","running":true,"durationMs":1000,"elapsedMs":999}'));
  const ready=()=>page.waitForFunction(()=>!!window.FK?.friends&&!!FK.friendsForest&&FK.current()==='friends');
  const active=()=>page.locator('.screen:not([hidden])');
  const gate=async()=>{await passGate(page);};
  const settings=async()=>{await active().getByRole('button',{name:'Für Eltern',exact:true}).first().click();await gate();await page.waitForFunction(()=>FK.current()==='settings');};
  const shot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:shots+'/'+name+'.png',animations:'disabled'});};
  const mail=()=>page.evaluate(()=>FK.friends.mail());
  const visit=async id=>{await page.evaluate(async id=>{const {places}=await import('./js/friends/world.js'),p=places[id];FK.friendsForest.teleport(p.x,p.z);document.querySelector('.ff-hotspots [data-place="'+id+'"]').click();},id);};
  const solve=async id=>{
   assert.equal(await active().getByRole('button',{name:'Spiel erklären',exact:true}).count(),0,'child puzzle has no read-aloud');assert.equal(await active().locator('.review-reject').count(),0,'review controls are absent from child play');
   for(let n=0;n<5;n++){
     const q=await page.evaluate(id=>FK.puzzleRounds.current(FK.puzzleRounds.start(id)),id);
     // The Dachs reads one word wrong (version 13): she taps that word first, then the right one.
     if(q.kind==='correct'){await active().locator('.puzzle-word[data-word="'+q.wrong+'"]').click();await active().locator('[data-answer="'+q.answer+'"]').waitFor();}
     // Muster fortsetzen builds its harder patterns block by block since 10.2.2 (the answer is the row of blocks).
     for(const part of Array.isArray(q.answer)?q.answer:[q.answer])await active().locator('[data-answer]').evaluateAll((nodes,answer)=>{const b=nodes.find(n=>n.dataset.answer===String(answer));if(!b)throw Error('Answer missing');b.click();},part);
    // child play shows progress as five leaves, not a task number
    if(n<4)await page.waitForFunction(n=>document.querySelector('.screen:not([hidden]) .puzzle-progress')?.getAttribute('aria-label')===n+' von 5 Aufgaben geschafft',n+1);
   }
   await active().locator('.puzzle-completion').waitFor();assert.equal(await active().locator('.puzzle-completion .done').count(),5);
   await page.waitForFunction(()=>FK.current()==='friends');
  };
  await page.goto(base+'/?software=1');await ready();assert.equal(await page.evaluate(()=>FK.friendsView().area),'den');
  assert.equal(await page.locator('.ff-nav [aria-label="Waldspiele"],.ff-hotspots [data-place="games"],.play-timer-bar').count(),0);
  assert.equal(await page.evaluate(()=>!!FK.playTimer||!!FK.timerUI),false);assert.equal(await page.locator('.ff-hotspots [data-place="drawing"],.ff-hotspots [data-place="gallery"]').count(),0);assert.equal(await page.evaluate(()=>['book','color','free','gallery'].some(FK.screenExists)),false);
  for(const retired of ['book','color','free','gallery']){await page.evaluate(screen=>FK.go(screen),retired);assert.equal(await page.evaluate(()=>FK.current()),'friends');}
  const courierSites=await page.evaluate(async()=>{
   const {places}=await import('./js/friends/world.js'),forest=FK.friendsForest,start={...forest.position},rows=[];
   for(const host of Object.keys(window.FriendsContent.hosts)){
    const p=places[host];forest.teleport(p.x,p.z);forest.summonMailman();const m=forest.mailman,fox=forest.position;forest.route('mailman');rows.push({host,distance:Math.hypot(fox.x-m.x,fox.z-m.z),reachable:!!forest.destination});forest.stop();
   }forest.teleport(start.x,start.z);return rows;
  });for(const row of courierSites){assert.ok(row.distance>=26&&row.distance<=38.1,row.host+' courier distance '+row.distance);assert.equal(row.reachable,true,row.host+' reachable courier');}console.log('PASS 26-38 m, reachable courier approach at all 12 friends');
  await page.evaluate(()=>{FK.settings.set('sound',false);window.menuClicks=0;const tick=FK.sound.tick;FK.sound.tick=()=>{menuClicks++;tick();};});await seedFromPage(page,reviewServer,await page.evaluate(()=>FK.friendsLibrary.catalogue().filter(g=>g.id.startsWith('friends-')||g.id==='vowels').map(g=>g.id)));
  // Even an approved puzzle cannot start before the letter or from the gallery/router.
  await page.evaluate(()=>FK.go('puzzle',{game:'friends-squirrel',from:'friends'}));assert.equal(await page.evaluate(()=>FK.current()),'friends');assert.equal((await mail()).phase,'den-letter');
  await settings();assert.equal(await active().getByRole('button',{name:/Stoppuhr|Countdown|Uhr starten/}).count(),0);
  assert.equal(await active().getByRole('button',{name:'Spielstand sichern',exact:true}).count(),0);assert.match(await page.locator('.pa-round').innerText(),/wartet schon/);
  await page.locator('[data-letters="2"]').click();assert.equal((await mail()).session.limit,3,'choosing a number changes nothing yet');await shot('settings-tablet');
  await page.setViewportSize({width:390,height:844});assert.equal(await active().evaluate(e=>e.scrollWidth>e.clientWidth+2),false);await shot('settings-phone');await page.setViewportSize({width:1080,height:810});
  await page.locator('[data-tab=raetsel]').click();await page.getByRole('button',{name:"Rätsel-Prüfung",exact:true}).click();assert.equal(await page.locator('.gate-task').count(),0);await page.waitForFunction(()=>FK.current()==='puzzle-review');assert.equal(await page.locator('.review-puzzle').count(),19);
  const beforeReview=await mail();await page.evaluate(()=>FK.puzzleReview.preview('friends-badger',FK.puzzleCatalogue.iterations('friends-badger')[0].id));assert.equal(await active().locator('.review-preview,.review-decision').count(),0);assert.equal(await active().getByRole('button',{name:"Aufgabe ablehnen",exact:true}).count(),1);assert.deepEqual(await mail(),beforeReview);
  await active().getByRole('button',{name:"Zur Rätsel-Prüfung",exact:true}).click();await active().locator('.btn-back').click();await active().locator('.btn-back').click();await page.waitForFunction(()=>FK.current()==='settings');
  await page.locator('[data-tab=runde]').click();await page.locator('[data-letters="2"]').click();await page.getByRole('button',{name:'Runde starten mit 2 Briefen',exact:true}).click();await page.waitForFunction(()=>FK.current()==='friends');assert.equal(await page.evaluate(()=>FK.adult.unlocked()),false,'a started round locks the parents\' area');assert.equal(await page.evaluate(()=>FK.friendsView().area),'den');assert.equal((await mail()).session.limit,2);await shot('den-start');assert.equal(await page.evaluate(()=>menuClicks),0,'parent menu and review navigation are silent');console.log('PASS parent settings and adult-only gallery');
  assert.equal(await page.locator('.ff-letter-status').textContent(),'0/2');assert.equal(await page.getByRole('button',{name:'Dein Brief',exact:true}).count(),0);
  const firstHost=(await mail()).host,otherHost=firstHost==='mouse'?'bird':'mouse';
  await active().getByRole('button',{name:'Brief öffnen',exact:true}).click();assert.equal((await mail()).host,firstHost);await active().getByRole('button',{name:'Zum Freund gehen',exact:true}).click();assert.equal(await page.evaluate(()=>FK.friendsView().mailTarget),firstHost);
  await visit(otherHost);assert.equal(await page.evaluate(()=>FK.current()),'friends');assert.equal((await mail()).session.completed,0);
  await page.evaluate(host=>FK.go('puzzle',{game:FK.friendsLibrary.catalogue().find(g=>g.host===host).id,from:'friends'}),otherHost);await page.evaluate(()=>FK.go('puzzle',{game:'friends-mouse',from:'friends'}));assert.equal(await page.evaluate(()=>FK.current()),'friends','a removed Rätsel returns to the forest');assert.equal(await page.evaluate(()=>FK.current()),'friends');
  await visit(firstHost);await page.waitForFunction(()=>FK.current()==='puzzle');await solve(await active().getAttribute('data-game'));assert.equal((await mail()).session.completed,1);assert.equal(await page.locator('.ff-letter-status').textContent(),'1/2');assert.equal((await mail()).phase,'to-mailman');assert.equal(await page.evaluate(()=>FK.friendsView().mailTarget),'mailman');
  const courier=await page.evaluate(()=>{const p=FK.friendsForest.position,m=FK.friendsForest.mailman;return {distance:Math.hypot(p.x-m.x,p.z-m.z),start:{...p}};});assert.ok(courier.distance>=26&&courier.distance<=38.1,'courier needs a long walk: '+courier.distance);
  assert.equal(await page.evaluate(()=>{document.querySelector('.ff-hotspots [data-place="mailman"]').click();return FK.friends.mail().phase;}),'to-mailman','click routes before offering the letter');
  await page.waitForFunction(()=>FK.friends.mail().phase==='to-friend');const secondHost=(await mail()).host;assert.notEqual(secondHost,firstHost);assert.ok(await page.evaluate(start=>{const p=FK.friendsForest.position;return Math.hypot(p.x-start.x,p.z-start.z)>.5;},courier.start),'fox actually walked');await active().getByRole('button',{name:'Zum Freund gehen',exact:true}).click();
  const saved=await mail();await page.reload();await ready();assert.deepEqual(await mail(),saved);assert.equal(await page.evaluate(()=>FK.friendsView().area),'den');await active().getByRole('button',{name:'Nach draussen',exact:true}).click();
  await visit(firstHost);assert.equal(await page.evaluate(()=>FK.current()),'friends');assert.equal((await mail()).session.completed,1);
  await visit(secondHost);await page.waitForFunction(()=>FK.current()==='puzzle');await solve(await active().getAttribute('data-game'));assert.equal((await mail()).session.completed,2);assert.equal(await page.locator('.ff-letter-status').textContent(),'2/2');assert.equal((await mail()).phase,'return-home');assert.equal(await page.evaluate(()=>FK.friendsView().mailTarget),'home');assert.equal(await page.locator('.ff-hotspots [data-place="mailman"]').count(),0);await shot('return-home');
  await active().getByRole('button',{name:'Bildkarte',exact:true}).click();await active().locator('.ff-map-storybook').waitFor();assert.equal(await active().locator('.ff-map-home.ff-map-invited').count(),1,'the den is the destination');assert.equal(await active().locator('.ff-map-invitation').count(),0,'no letter waits at home when Fuchs goes to sleep');await page.keyboard.press('Escape');await active().locator('.ff-map-storybook').waitFor({state:'detached'});
  console.log('PASS two invitations, ten answers and final home target without a letter on the map');
  assert.equal(await page.evaluate(()=>FK.friends.openLetter()),false);await visit('mouse');assert.equal(await page.evaluate(()=>FK.current()),'friends');
  // Follow the real route/arrival callback for the final few metres into the den.
  await page.evaluate(async()=>{const {places}=await import('./js/friends/world.js'),p=places.home;FK.friendsForest.teleport(p.x+5,p.z);document.querySelector('.ff-hotspots [data-place="home"]').click();});
  await page.waitForFunction(()=>FK.friends.mail().phase==='sleeping'||FK.friends.mail().phase==='finished');await page.waitForFunction(()=>FK.friends.mail().phase==='finished');assert.equal(await page.evaluate(()=>FK.friendsView().area),'den');await page.locator('.ff-session-end').waitFor();await shot('game-over-tablet');
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);assert.ok(await page.locator('.ff-session-end').evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;}));await shot('game-over-phone');await page.keyboard.press('Escape');assert.equal(await page.locator('.ff-session-end').isVisible(),true);
  await page.evaluate(()=>FK.go('puzzle',{game:'vowels',from:'friends'}));assert.equal(await page.evaluate(()=>FK.current()),'friends');assert.equal((await mail()).phase,'finished');
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();await ready();assert.equal((await mail()).phase,'finished');assert.equal(await page.locator('.ff-session-end').isVisible(),true);assert.equal(await page.evaluate(()=>!!FK.timerUI||!!FK.playTimer),false);await context.setOffline(false);console.log('PASS home arrival, sleep, game-over and offline lock');
  // Parent-only restart creates a new allowance at the den; select reading for the next host.
  await active().getByRole('button',{name:'Neue Runde',exact:true}).click();await gate();await page.waitForFunction(()=>FK.current()==='settings');assert.match(await page.locator('.pa-round').innerText(),/ist fertig: 2 Briefe geschafft/);assert.equal(await page.locator('[data-letters="2"]').getAttribute('aria-pressed'),'true','the last number is selected');await page.locator('[data-letters="1"]').click();assert.equal((await mail()).phase,'finished');await page.getByRole('button',{name:'Runde starten mit 1 Brief',exact:true}).click();assert.equal((await mail()).phase,'den-letter');assert.notEqual((await mail()).host,secondHost);assert.equal((await mail()).session.completed,0);assert.equal((await mail()).session.limit,1);assert.equal(await page.evaluate(()=>FK.friendsView().area),'den');
  // Separate mouse invitation fixture: five words still spend exactly one letter.
  await page.evaluate(()=>{const s=FK.friends.get();s.mail.host='mouse';s.mail.index=4;s.mail.remaining=s.mail.remaining.filter(id=>id!=='mouse');localStorage.setItem(FK.friends.key,JSON.stringify(s));FK.settings.set('friends.active.mouse',null);FK.settings.set('friends.queue.mouse',['vowels']);});
  await page.reload();await ready();await active().getByRole('button',{name:'Brief öffnen',exact:true}).click();await active().getByRole('button',{name:'Zum Freund gehen',exact:true}).click();await visit('mouse');await page.waitForFunction(()=>FK.current()==='puzzle');await solve('vowels');assert.equal((await mail()).session.completed,1);assert.equal((await mail()).phase,'return-home');assert.equal(await page.evaluate(()=>FK.friendsView().mailTarget),'home');
  const log=await page.evaluate(()=>FK.friends.exportLog()),outcomes=log.events.filter(e=>e.event==='puzzle_attempt'&&e.correct);assert.equal(outcomes.length,15,'all child answers survive reload/offline');assert.equal(log.events.filter(e=>e.event==='puzzle_completed').length,3);assert.equal(log.events.filter(e=>e.event==='celebration_finished').length,3);assert.equal(log.summary.puzzles.reduce((n,p)=>n+p.completedRuns,0),3);assert.equal(log.summary.iterations.reduce((n,p)=>n+p.completedRuns,0),15);assert.ok(log.summary.flow.journeysFinished>=1);assert.ok(outcomes.every(e=>e.runId&&e.visitId&&e.iterationId&&log.definitions[e.taskKey]&&Number.isFinite(e.activeMs)&&e.appVersion===log.appVersion));assert.equal(log.storage.persisted,true);assert.equal(outcomes.filter(e=>e.puzzleId==='vowels').length>=5,true);
  assert.deepEqual(errors,[]);console.log('PASS: parent letter limit, no timer/gallery in child UI, invited characters only, exact two-puzzle journey, persisted allowance, home route, sleeping game over, offline lock, parent-only restart and fifteen durable AI-log outcomes with three celebrations.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
