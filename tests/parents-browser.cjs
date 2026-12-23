/* The way of a parent (js/ui/code-gate.js, js/friends/settings.js): the code, a new round for either child from the start
   screen and from the end of a round, the Lernstand with invented results, the switches, and that a child gets nowhere. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {gate,press,play,CODE}=require('./parents-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',shots=process.env.FARBTUPF_SHOTS||'/tmp/waldpost-parents';fs.mkdirSync(shots,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const context=await browser.newContext({viewport:{width:1080,height:810},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
 const at=name=>page.waitForFunction(n=>window.FK?.current?.()===n,name),ready=async()=>{await page.waitForFunction(()=>!!window.FK?.friendsView&&FK.current()==='friends');},shot=n=>page.screenshot({path:shots+'/'+n+'.png'});
 const lock=()=>page.locator('.pl-lock').click(),text=()=>page.locator('.pa-main').innerText(),wrong=async()=>{await press(page,'1111');};
 await page.goto(base+'/?software=1&channel=main&players=1');await at('players');
 // First time: today's calculation once, then the parents choose the code and see its digits.
 await lock();await page.locator('.gate-task').waitFor();await press(page,'99');if(await page.locator('.gate-body[data-mode=sum]').count())assert.match(await page.locator('.gate-feedback').innerText(),/stimmt noch nicht/);
 await page.getByRole('button',{name:'Schliessen',exact:true}).click();assert.equal(await page.evaluate(()=>FK.current()),'players');assert.equal(await page.evaluate(()=>FK.adult.hasCode()),false);
 await page.evaluate(()=>FK.adult.pass());await lock();await gate(page);await at('settings');assert.equal(await page.evaluate(()=>FK.adult.hasCode()),true);
 // Leaving starts the minute; without it the code is asked.
 await page.getByRole('button',{name:'Fertig',exact:true}).click();await at('players');await lock();await at('settings');await page.getByRole('button',{name:'Fertig',exact:true}).click();await at('players');await page.evaluate(()=>FK.adult.lock());
 await lock();for(let i=0;i<4;i++){await wrong();assert.equal(await page.locator('.gate-feedback').innerText(),'Falscher Code.');}
 await wrong();assert.match(await page.locator('.gate-feedback').innerText(),/eine Minute warten/);assert.equal(await page.getByRole('button',{name:'Ziffer 1',exact:true}).isDisabled(),true);assert.equal(await page.locator('.gate-forgot').isDisabled(),true);await shot('paused');
 await page.keyboard.type(CODE);assert.equal(await page.evaluate(()=>FK.current()),'players','a keyboard does not get around the pause');
 await page.getByRole('button',{name:'Schliessen',exact:true}).click();await page.evaluate(()=>FK.adult.pass());
 // Forgotten: a harder calculation, then a new code, here with a keyboard.
 await lock();await page.getByRole('button',{name:'Code vergessen?',exact:true}).click();const [a,b]=(await page.locator('.gate-task').innerText()).match(/\d+/g).map(Number);assert.ok(a>=12&&b>=6);await page.keyboard.type(String(a*b));await page.locator('.gate-body[data-mode=set]').waitFor();await page.keyboard.type(CODE);await at('settings');
 // A round for the younger child from the start screen: her game opens on a fresh page with the chosen number, and the area is locked.
 await page.locator('[data-child=child2]').click();await page.locator('[data-letters="2"]').click();await shot('runde');await page.getByRole('button',{name:'Runde starten mit 2 Briefen',exact:true}).click({noWaitAfter:true});await page.waitForFunction(()=>window.FK?.friends&&FK.player.id()==='child2');await ready();
 assert.deepEqual(await page.evaluate(()=>[FK.friends.key,FK.friends.mail().session.limit,FK.adult.unlocked(),localStorage.getItem('farbtupf.friends.v1')]),['farbtupf.friends.child2.v1',2,false,null]);
 await page.reload();await ready();assert.equal(await page.evaluate(()=>FK.friends.mail().session.completed),0);const id=await page.evaluate(()=>FK.friends.mail().session.id);
 // The lock in the forest asks for the code; the leaf leads to «Wer spielt?» and straight back into the same game.
 await page.getByRole('button',{name:'Für Eltern',exact:true}).click();await page.locator('.gate-dots').waitFor();await page.getByRole('button',{name:'Schliessen',exact:true}).click();
 await page.evaluate(()=>{window.samePage=true;});await page.getByRole('button',{name:'Wer spielt?',exact:true}).click();await at('players');await page.locator('[data-player=child2]').click();await at('friends');assert.deepEqual(await page.evaluate(()=>[window.samePage,FK.friends.mail().session.id]),[true,id]);
 // The round is over: only a parent starts the next one, and may hand over to the other child.
 await page.evaluate(()=>{const F=FK.friends;for(let i=0;i<2;i++){F.openLetter();F.completeMail(F.mail().host);}F.beginSleep();F.finishLetterSession();FK.go('players');});assert.match(await page.locator('[data-player=child2]').innerText(),/Der Fuchs schläft/);
 await page.locator('[data-player=child2]').click();await page.locator('.ff-session-end').waitFor();assert.match(await page.locator('.ff-session-end').innerText(),/Kind 2 hat 2 Briefe geschafft/);await shot('round-end');
 await page.getByRole('button',{name:'Neue Runde',exact:true}).click();await press(page,CODE);await at('settings');assert.match(await text(),/Neue Runde für Kind 2[\s\S]*ist fertig: 2 Briefe/);assert.equal(await page.locator('[data-letters="2"]').getAttribute('aria-pressed'),'true');
 await page.locator('[data-child=child]').click();assert.match(await text(),/Noch keine Runde gespielt/);await page.locator('[data-letters="1"]').click();await page.getByRole('button',{name:'Runde starten mit 1 Brief',exact:true}).click({noWaitAfter:true});await page.waitForFunction(()=>window.FK?.friends&&FK.player.id()==='child');await ready();assert.equal(await page.evaluate(()=>FK.friends.mail().session.limit),1);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('farbtupf.friends.child2.v1')).mail.phase),'finished','the other child\'s game is untouched');
 // The Lernstand of the child who is not playing.
 await play(page,'child2',[{id:'count',results:'1111111111',daysAgo:12},{id:'count',results:'1111111111',daysAgo:2,step:1},{id:'compare',results:'1110111111',seconds:8,daysAgo:1},{id:'friends-beaver',results:'0100101001',seconds:14,daysAgo:1},{id:'robot',results:'11111',seconds:60,daysAgo:0}]);
 const saves=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.includes('child2'))));const before=await saves();
 await page.evaluate(()=>FK.go('settings',{tab:'stand'}));assert.match(await text(),/Lernstand von Kind 1[\s\S]*Noch keine Rätsel gespielt/);await page.locator('[data-child=child2]').click();
 assert.equal(await page.locator('.pa-hard').count(),1);assert.match(await page.locator('.pa-hard').innerText(),/Reihen ergänzen[\s\S]*4 von 10 auf Anhieb, etwa 14 Sekunden[\s\S]*Reihe, in der [A-ZÄÖÜ][a-zäöü]+ fehlt: zuerst [A-ZÄÖÜ]/);
 assert.deepEqual(await page.locator('.pa-fresh li').allInnerTexts().then(t=>t.includes('Bis 10 zählen')),true,'a step she reached this week');assert.match(await page.locator('.pa-long').innerText(),/Schritte im Raum planen: etwa 60 Sekunden/);
 assert.equal(await page.locator('.pa-raetsel').count(),4);const row=page.locator('.pa-raetsel[data-puzzle=compare]');await row.click();assert.equal(await row.getAttribute('aria-expanded'),'true');assert.match(await page.locator('#pa-more-compare').innerText(),/Fische? vergleichen: zuerst/);
 assert.doesNotMatch(await text(),/undefined|NaN|\b[0-3]\.[1-4]\b/);
 for(const [w,h]of [[1080,810],[810,1080],[844,390],[390,844],[320,640]]){await page.setViewportSize({width:w,height:h});assert.ok(await page.evaluate(()=>{const m=document.querySelector('.pa-main');return m.scrollWidth<=m.clientWidth&&document.querySelector('.pa-bar').scrollWidth<=innerWidth&&m.clientHeight>=180;}),w+' px');await shot('stand-'+w);}
 await page.setViewportSize({width:1080,height:810});assert.deepEqual(await saves(),before,'looking changes nothing');
 // «Zusammen ansehen»: the missed Aufgaben first, no trace, and back to the Lernstand.
 const missed=await page.evaluate(()=>FK.childStats.of('child2').hard[0].missed.map(m=>m.id));await page.getByRole('button',{name:'Zusammen ansehen',exact:true}).click();await at('puzzle');const first=await page.evaluate(()=>document.querySelectorAll('.screen:not([hidden]) .puzzle-paper').length);assert.equal(first,1);assert.ok(missed.length>=5);
 await page.locator('.screen:not([hidden]) .btn-back').click();await at('settings');assert.match(await text(),/Lernstand von Kind 2/);assert.deepEqual(await saves(),before);
 // The switches of the older child reach her letters at once.
 await page.locator('[data-child=child]').click();await page.locator('[data-tab=raetsel]').click();await page.locator('[data-puzzle=add] input').uncheck();assert.equal(await page.evaluate(()=>FK.friendsLibrary.forPlayer().some(g=>g.id==='add')),false);await page.locator('[data-puzzle=add] input').check();
 // A new code, from the App page.
 await page.locator('[data-tab=app]').click();await page.locator('.pa-row',{hasText:'Code für Eltern'}).getByRole('button').click();await page.locator('.gate-body[data-mode=set]').waitFor();await press(page,'7391');await page.waitForFunction(()=>!document.querySelector('.modal'));await page.evaluate(()=>{FK.go('friends');FK.adult.lock();});
 await page.getByRole('button',{name:'Für Eltern',exact:true}).click();await press(page,CODE);assert.equal(await page.locator('.gate-feedback').innerText(),'Falscher Code.');await press(page,'7391');await at('settings');
 // The keypad fits every size.
 await page.evaluate(()=>{FK.go('friends');FK.adult.lock();});for(const [w,h]of [[1080,810],[844,390],[390,844],[320,568]]){await page.setViewportSize({width:w,height:h});await page.getByRole('button',{name:'Für Eltern',exact:true}).click();await page.waitForTimeout(400);assert.ok(await page.locator('.modal-card').evaluate(c=>{const r=c.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&c.scrollHeight<=c.clientHeight+1;}),'keypad at '+w+' × '+h);await shot('code-'+w);await page.getByRole('button',{name:'Schliessen',exact:true}).click();}
 assert.deepEqual(errors,[]);console.log('PASS parents: code (first choice, wrong, paused, forgotten, changed), one minute, rounds for either child from the start and the end screen, Lernstand of the other child at five sizes without writing, round together, switches.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
