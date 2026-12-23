/* The kindergarten child on «Wer spielt?»: name, own save next to the older child's, only her Rätsel, own play log.
   SHOTS=<folder> also saves the screens. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',shots=process.env.SHOTS;
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const context=await browser.newContext({viewport:{width:1080,height:810},deviceScaleFactor:shots?2:1,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(60000);
 page.on('pageerror',e=>errors.push(e.message));await context.route(u=>!u.toString().startsWith(base),r=>r.abort());
 const shot=async name=>{if(shots){await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);await page.screenshot({path:shots+'/'+name+'.jpg',type:'jpeg',quality:82});}};
 const url=base+'/?software=1&channel=main&players=1',ready=()=>page.waitForFunction(()=>!!window.FK?.friendsView&&FK.current()==='friends');
 const cards=async()=>{await page.goto(url);await page.waitForFunction(()=>window.FK?.current?.()==='players');};
 await cards();assert.deepEqual(await page.locator('.pl-card').evaluateAll(xs=>xs.map(x=>x.dataset.player)),['child','child2','guest','dev']);
 for(const [w,h]of [[1080,810],[780,900],[700,900],[390,844],[320,640]]){await page.setViewportSize({width:w,height:h});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.pl-name')].every(n=>n.getClientRects().length===1&&n.offsetHeight<parseFloat(getComputedStyle(n).fontSize)*1.8)),w+' px keeps each name on one line');assert.ok(await page.evaluate(()=>{const s=document.querySelector('.pl-screen');return s.scrollWidth<=s.clientWidth;}),w+' px does not scroll sideways');await shot('cards-'+w);}
 await page.setViewportSize({width:1080,height:810});
 // The older child plays first; her save must stay as it is.
 await page.locator('[data-player=child]').click();await ready();await page.evaluate(()=>{FK.friends.openLetter();FK.friends.flushLog();});
 const before=await page.evaluate(()=>localStorage.getItem('farbtupf.friends.v1'));assert.ok(before);
 await page.evaluate(()=>FK.go('settings'));await page.locator('[data-player-name=child2]').fill('Probe');await page.locator('[data-player-name=child2]').blur();await page.locator('[data-player-name=child2]').scrollIntoViewIfNeeded();await shot('settings');
 // The most used card comes first; the names fold away once every child has one.
 assert.equal(await page.locator('.ff-settings-body>.setting-card').first().evaluate(n=>n.classList.contains('ff-letter-settings')),true);assert.equal(await page.locator('.ff-player-names').evaluate(n=>n.open),true,'a missing name keeps the fields open');
 assert.equal(await page.evaluate(()=>{FK.player.setName('Probe 1','child');FK.go('friends');FK.go('settings');const open=document.querySelector('.ff-player-names').open;FK.player.setName('','child');return open;}),false);
 await page.evaluate(()=>FK.player.change());await page.waitForFunction(()=>window.FK?.current?.()==='players');
 assert.equal(await page.locator('[data-player=child2] .pl-name').innerText(),'Probe');
 await page.locator('[data-player=child2]').click();await ready();
 // Six letters: always a friend and a Rätsel of hers.
 const letters=await page.evaluate(()=>{const F=FK.friends,out=[];F.startLetterSession(6);for(let i=0;i<6;i++){F.openLetter();const host=F.mail().host,g=FK.friendsLibrary.pick(host);out.push([host,g?.id,!!g&&FK.kindergarten.has(g.id)]);F.completeMail(host);}return out;});
 assert.equal(letters.length,6);assert.ok(letters.every(l=>l[2]),JSON.stringify(letters));
 // One real round through the normal screen, answered in the page.
 const hers=await page.evaluate(()=>{const F=FK.friends;F.startLetterSession(3);F.openLetter();const g=FK.friendsLibrary.pick(F.mail().host);FK.friendsLibrary.visit(g);return g.id;});
 await page.waitForFunction(()=>FK.current()==='puzzle');await page.locator('.screen:not([hidden]) .puzzle-paper').waitFor();
 await shot('round');
 const state=await page.evaluate(id=>{const s=FK.puzzleRounds.start(id);FK.friends.flushLog();return {mine:s.iterationIds.every(i=>FK.kindergarten.items(id).some(x=>x.id===i)),log:FK.friends.exportLog().events.length,older:localStorage.getItem('farbtupf.friends.v1'),keys:Object.keys(localStorage)};},hers);
 assert.ok(state.mine);assert.ok(state.log>0,'her own play log records');assert.equal(state.older,before,'the older child\'s journey is untouched');
 for(const k of ['farbtupf.friends.child2.v1','farbtupf.friends.child2.v1.log','farbtupf.puzzles.child2.v1'])assert.ok(state.keys.includes(k),k);
 assert.equal(state.keys.includes('farbtupf.puzzles.v1'),false,'her round is not in the older child\'s memory');
 // Her Settings recommend Mengen addieren once counting and small gaps work; the parent accepts, and switches Rätsel off in the middle of a letter.
 await page.evaluate(()=>{const K=FK.kindergarten,R=FK.puzzleRating;for(const id of ['count','rocket'])for(const it of K.items(id).sort((a,b)=>K.step(K.level(id,a)).rank-K.step(K.level(id,b)).rank).slice(0,28))R.record(id,it.id,{correct:true,ms:5000});FK.go('settings');});
 await page.locator('.ff-recommend').waitFor();assert.match(await page.locator('.ff-recommend').innerText(),/Mengen addieren[\s\S]*Plus bis 5/);
 for(const [w,h]of [[1080,810],[390,844],[320,640]]){await page.setViewportSize({width:w,height:h});await page.locator('.ff-recommend').scrollIntoViewIfNeeded();assert.ok(await page.evaluate(()=>{const s=document.querySelector('.ff-recommend').closest('.scroll');return s.scrollWidth<=s.clientWidth;}),w+' px: the recommendation fits');await shot('recommend-'+w);await page.locator('.ff-choice-settings h2').scrollIntoViewIfNeeded();await shot('choice-'+w);}
 await page.setViewportSize({width:1080,height:810});
 await page.locator('.ff-recommend button').first().click();assert.equal(await page.locator('[data-puzzle=add] input').isChecked(),true);assert.ok(await page.evaluate(()=>FK.friendsLibrary.forPlayer().some(g=>g.id==='add')));
 const moved=await page.evaluate(()=>{const F=FK.friends,host=F.mail().host,index=F.mail().index,count=F.mail().completed;return {host,index,count,phase:F.mail().phase,ids:FK.friendsLibrary.forPlayer().filter(g=>g.host===host).map(g=>g.id)};});
 for(const id of moved.ids)await page.locator(`[data-puzzle="${id}"] input`).uncheck();
 const after=await page.evaluate(()=>{const m=FK.friends.mail();return {host:m.host,index:m.index,count:m.completed,phase:m.phase,playable:!!FK.friendsLibrary.pick(m.host)};});
 assert.notEqual(after.host,moved.host,'the letter goes to a friend who still has a Rätsel');assert.ok(after.playable);assert.deepEqual([after.index,after.count,after.phase],[moved.index,moved.count,moved.phase]);
 await page.locator('[data-puzzle=friends-bird] input').check();
 await page.goto(url);await ready();assert.ok(await page.evaluate(()=>FK.friendsLibrary.forPlayer().some(g=>g.id==='friends-bird')&&!!FK.friendsLibrary.pick(FK.friends.mail().host)),'the choice and the letter survive a reload');
 assert.ok(await page.evaluate(()=>{const F=FK.friends,seen=new Set();for(let r=0;r<5;r++){F.startLetterSession(8);for(let i=0;i<8;i++){F.openLetter();seen.add(F.mail().host);if(!FK.friendsLibrary.pick(F.mail().host))return false;F.completeMail(F.mail().host);}}return seen.has('bird');}),'Blaumeise gets letters after Reime erkennen is switched on');
 // A guest's Rätsel stay out of both children's memory too.
 await page.evaluate(()=>FK.player.change());await page.waitForFunction(()=>window.FK?.current?.()==='players');await page.locator('[data-player=guest]').click();await ready();
 assert.deepEqual(await page.evaluate(()=>{const old=localStorage.getItem('farbtupf.puzzles.child2.v1');FK.puzzleRounds.start('count');return [!!localStorage.getItem('farbtupf.puzzles.guest.v1'),localStorage.getItem('farbtupf.puzzles.v1'),localStorage.getItem('farbtupf.puzzles.child2.v1')===old];}),[true,null,true]);
 assert.deepEqual(errors,[]);console.log('PASS kindergarten player: name, own save and log, six letters with her Rätsel only ('+letters.map(l=>l[1]).join(', ')+').');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
