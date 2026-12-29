/* The way of a parent (js/ui/parent-gate.js, js/friends/settings.js): the calculation, a new round for either child from the start
   screen and from the end of a round, the Lernstand with invented results, the switches, and that a child gets nowhere. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {answer,gate,press,play,releaseAll}=require('./parents-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',shots=process.env.FARBTUPF_SHOTS||'/tmp/waldpost-parents';fs.mkdirSync(shots,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const context=await browser.newContext({viewport:{width:1080,height:810},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}),page=(await releaseAll(context),await context.newPage()),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
 const at=name=>page.waitForFunction(n=>window.FK?.current?.()===n,name),ready=async()=>{await page.waitForFunction(()=>!!window.FK?.friendsView&&FK.current()==='friends');},shot=n=>page.screenshot({path:shots+'/'+n+'.png'});
 const lock=()=>page.locator('.pl-lock').click(),text=()=>page.locator('.pa-main').innerText(),wrong=async()=>{const right=await answer(page);await press(page,right===11||right<10?(right+1)%10:11);};
 await page.goto(base+'/?software=1&channel=main&players=1');await at('players');
 // A wrong answer opens nothing, the X leads back, and the right answer opens the area.
 await lock();await page.locator('.gate-task').waitFor();await wrong();assert.equal(await page.locator('.gate-feedback').innerText(),'Das stimmt noch nicht.');
 await page.getByRole('button',{name:'Schliessen',exact:true}).click();assert.equal(await page.evaluate(()=>FK.current()),'players');
 await page.evaluate(()=>FK.adult.pass());await lock();await gate(page);await at('settings');
 // Leaving starts the minute: nothing is asked again until it is over.
 await page.getByRole('button',{name:'Fertig',exact:true}).click();await at('players');await lock();await at('settings');await page.getByRole('button',{name:'Fertig',exact:true}).click();await at('players');await page.evaluate(()=>FK.adult.lock());
 await lock();for(let i=0;i<4;i++){await wrong();assert.equal(await page.locator('.gate-feedback').innerText(),'Das stimmt noch nicht.');}
 await wrong();assert.match(await page.locator('.gate-feedback').innerText(),/eine Minute warten/);assert.equal(await page.getByRole('button',{name:'Ziffer 1',exact:true}).isDisabled(),true);await shot('paused');
 await page.keyboard.type(String(await answer(page)));assert.equal(await page.evaluate(()=>FK.current()),'players','a keyboard does not get around the pause');
 await page.getByRole('button',{name:'Schliessen',exact:true}).click();await page.evaluate(()=>FK.adult.pass());
 // With a keyboard, also after a correction.
 await lock();await page.keyboard.type('1');await page.keyboard.press('Backspace');await page.keyboard.type(String(await answer(page)));await at('settings');
 // A round for the younger child from the start screen: her game opens on a fresh page with the chosen number, and the area is locked.
 await page.locator('[data-child=child2]').click();await page.locator('[data-letters="2"]').click();await shot('runde');await page.getByRole('button',{name:'Runde starten mit 2 Briefen',exact:true}).click({noWaitAfter:true});await page.waitForFunction(()=>window.FK?.friends&&FK.player.id()==='child2');await ready();
 assert.deepEqual(await page.evaluate(()=>[FK.friends.key,FK.friends.mail().session.limit,FK.adult.unlocked(),localStorage.getItem('farbtupf.friends.v1')]),['farbtupf.friends.child2.v1',2,false,null]);
 await page.reload();await ready();assert.equal(await page.evaluate(()=>FK.friends.mail().session.completed),0);const id=await page.evaluate(()=>FK.friends.mail().session.id);
 // The lock in the forest asks again; the leaf leads to «Wer spielt?» and straight back into the same game.
 await page.getByRole('button',{name:'Für Eltern',exact:true}).click();await page.locator('.gate-task').waitFor();await page.getByRole('button',{name:'Schliessen',exact:true}).click();
 await page.evaluate(()=>{window.samePage=true;});await page.getByRole('button',{name:'Wer spielt?',exact:true}).click();await at('players');await page.locator('[data-player=child2]').click();await at('friends');assert.deepEqual(await page.evaluate(()=>[window.samePage,FK.friends.mail().session.id]),[true,id]);
 // The round is over: only a parent starts the next one, and may hand over to the other child.
 await page.evaluate(()=>{const F=FK.friends;for(let i=0;i<2;i++){F.openLetter();F.completeMail(F.mail().host);}F.beginSleep();F.finishLetterSession();FK.go('players');});assert.match(await page.locator('[data-player=child2]').innerText(),/Der Fuchs schläft/);
 await page.locator('[data-player=child2]').click();await page.locator('.ff-session-end').waitFor();assert.match(await page.locator('.ff-session-end').innerText(),/Kind 2 hat 2 Briefe geschafft/);await shot('round-end');
 await page.getByRole('button',{name:'Neue Runde',exact:true}).click();await gate(page);await at('settings');assert.match(await text(),/Neue Runde für Kind 2[\s\S]*ist fertig: 2 Briefe/);assert.equal(await page.locator('[data-letters="2"]').getAttribute('aria-pressed'),'true');
 await page.locator('[data-child=child]').click();assert.match(await text(),/Noch keine Runde gespielt/);await page.locator('[data-letters="1"]').click();await page.getByRole('button',{name:'Runde starten mit 1 Brief',exact:true}).click({noWaitAfter:true});await page.waitForFunction(()=>window.FK?.friends&&FK.player.id()==='child');await ready();assert.equal(await page.evaluate(()=>FK.friends.mail().session.limit),1);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('farbtupf.friends.child2.v1')).mail.phase),'finished','the other child\'s game is untouched');
 // The Lernstand of the child who is not playing.
 await play(page,'child2',[{id:'count',results:'1111111111',daysAgo:12},{id:'count',results:'1111111111',daysAgo:2,step:1},{id:'balance',results:'1110111111',seconds:8,daysAgo:1},{id:'friends-ibex',results:'0100101001',seconds:14,daysAgo:1},{id:'robot',results:'11111',seconds:30,daysAgo:0},{id:'neighbours',results:'11111',seconds:60,daysAgo:0}]);
 const saves=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.includes('child2'))));const before=await saves();
 await page.evaluate(()=>FK.go('settings',{tab:'stand'}));assert.match(await text(),/Lernstand von Kind 1[\s\S]*Noch keine Rätsel gespielt/);await page.locator('[data-child=child2]').click();
 assert.equal(await page.locator('.pa-hard').count(),1);assert.match(await page.locator('.pa-hard').innerText(),/Muster fortsetzen[\s\S]*4 von 10 auf Anhieb, etwa 14 Sekunden[\s\S]*Reihe, in der [A-ZÄÖÜ][a-zäöü]+ fehlt: zuerst [A-ZÄÖÜ]/);
 assert.deepEqual(await page.locator('.pa-fresh li').allInnerTexts().then(t=>t.includes('Bis 10 zählen')),true,'a step she reached this week');assert.match(await page.locator('.pa-long').innerText(),/Zahlennachbarn bestimmen: etwa 60 Sekunden/);assert.equal(await page.locator('.pa-long').count(),1,'a way of many arrows is not slow at 30 seconds');
 assert.match(await page.locator('.pa-raetsel[data-puzzle=count]').innerText(),/Kann: /);assert.match(await page.locator('.pa-raetsel[data-puzzle=balance]').innerText(),/Übt: /,'one day is not enough to say what she can');
 assert.equal(await page.locator('.pa-raetsel').count(),5);const row=page.locator('.pa-raetsel[data-puzzle=balance]');await row.click();assert.equal(await row.getAttribute('aria-expanded'),'true');assert.match(await page.locator('#pa-more-balance').innerText(),/Frösche?.*: zuerst/);
 assert.doesNotMatch(await text(),/undefined|NaN|\b[0-3]\.[1-4]\b/);
 for(const [w,h]of [[1080,810],[810,1080],[844,390],[390,844],[320,640]]){await page.setViewportSize({width:w,height:h});assert.ok(await page.evaluate(()=>{const m=document.querySelector('.pa-main');return m.scrollWidth<=m.clientWidth&&document.querySelector('.pa-bar').scrollWidth<=innerWidth&&m.clientHeight>=180;}),w+' px');await shot('stand-'+w);}
 await page.setViewportSize({width:1080,height:810});assert.deepEqual(await saves(),before,'looking changes nothing');
 // «Zusammen ansehen»: the missed Aufgaben first, no trace, and back to the Lernstand.
 const missed=await page.evaluate(()=>FK.childStats.of('child2').hard[0].missed.map(m=>m.id));await page.getByRole('button',{name:'Zusammen ansehen',exact:true}).click();await at('puzzle');const first=await page.evaluate(()=>document.querySelectorAll('.screen:not([hidden]) .puzzle-paper').length);assert.equal(first,1);assert.ok(missed.length>=5);
 await page.locator('.screen:not([hidden]) .btn-back').click();await at('settings');assert.match(await text(),/Lernstand von Kind 2/);assert.deepEqual(await saves(),before);
 // The switches of the older child reach her letters at once.
 await page.locator('[data-child=child]').click();await page.locator('[data-tab=raetsel]').click();await page.locator('[data-puzzle=add] input').uncheck();assert.equal(await page.evaluate(()=>FK.friendsLibrary.forPlayer().some(g=>g.id==='add')),false);await page.locator('[data-puzzle=add] input').check();
 // The keypad fits every size.
 await page.evaluate(()=>{FK.go('friends');FK.adult.lock();});for(const [w,h]of [[1080,810],[844,390],[390,844],[320,568]]){await page.setViewportSize({width:w,height:h});await page.getByRole('button',{name:'Für Eltern',exact:true}).click();await page.waitForTimeout(400);assert.ok(await page.locator('.modal-card').evaluate(c=>{const r=c.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&c.scrollHeight<=c.clientHeight+1;}),'keypad at '+w+' × '+h);await shot('gate-'+w);await page.getByRole('button',{name:'Schliessen',exact:true}).click();}
 assert.deepEqual(errors,[]);console.log('PASS parents: calculation (wrong, paused, keyboard), one minute, rounds for either child from the start and the end screen, Lernstand of the other child at five sizes without writing, round together, switches.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
