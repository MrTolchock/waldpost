/* The two Rätsel at the Igel's in the real forest: strokes over the chestnuts, a wrong and a right number, a number laid by
   herself; the list that comes again after a wrong basket, taking a thing out again; a round of five with its ending and the
   forest with its canvas afterwards. The frames are driven faster than they are drawn. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),{installRemote}=require('./review-repository-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
const ROUND={count:['count/8-4','count/14-2','count/33-0','count/lege-23','count/26-0'],treasure:['treasure/0-0','treasure/2-1','treasure/5-0','treasure/6-0','treasure/7-0']};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const run=async(game,size)=>{
  const context=await browser.newContext({viewport:size,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack));page.setDefaultTimeout(90000);await installRemote(context);
  await page.goto(base+'/?software=1');await page.waitForFunction(()=>window.FK?.friendsBoards&&FK.current()==='friends');
  await page.evaluate(([game,ids])=>{FK.settings.set('sound',false);FK.friendsLibrary.canPlay=()=>true;FK.puzzleReview.ready=()=>true;window.finished=[];FK.friendsPuzzleCompleted=h=>{finished.push(h);FK.go('friends');};
   const C=FK.puzzleCatalogue,pool=C.iterations(game),items=C.prepare(ids.map(id=>pool.find(it=>it.id===id)),1);FK.puzzleRounds.save({id:game,seed:1,round:0,solved:false,work:{},catalogueRevision:C.puzzleRevision(game),iterationIds:ids,questions:items.map(i=>i.question)});FK.puzzleRating.has=()=>false;},[game,ROUND[game]]);
  const S=page.locator('.screen-board'),status=S.locator('[role=status]'),text=()=>page.locator('.bd-ask').textContent();
  const open=async()=>{await page.evaluate(game=>FK.go('board',{game,returnTo:'friends'}),game);await page.waitForFunction(()=>FK.friendsBoards.on&&FK.friendsBoards.board&&!FK.friendsBoards.growing&&!document.querySelector('.bd-cover').classList.contains('is-on'));
   await page.evaluate(()=>{const B=FK.friendsBoards,scene=B.board;if(!scene.fast){scene.fast=true;scene.draw=()=>{};}if(!B.fast){B.fast=true;const frame=B.frame;let t=performance.now();B.frame=(...a)=>{for(let i=0;i<8;i++){t+=33;frame.call(B,1/30,t/1000,33,t);}};}});};
  const rest=n=>page.waitForFunction(([game,n])=>{const S=FK.friendsBoards;return S.on&&!S.busy&&S.board.resting&&!document.querySelector('.bd-tile.is-right')&&FK.puzzleRounds.start(game).round===n;},[game,n],{polling:50});
  const at=async p=>page.evaluate(p=>{const e=document.querySelector('.bd-page'),r=e.getBoundingClientRect(),k=r.width/e.offsetWidth;return [r.left+p.x*k,r.top+p.y*k];},p),tap=async p=>page.touchscreen.tap(...await at(p));
  const press=async sel=>{await page.waitForFunction(sel=>{const e=document.querySelector(sel);return e&&!e.disabled;},sel);await page.locator(sel).tap();},where=(what,i)=>page.evaluate(([what,i])=>{const w=FK.friendsBoards.board.where,r=w[what](i);return r.w?{x:r.x+r.w/2,y:r.y+r.h/2}:r;},[what,i]);
  const inside=()=>page.evaluate(()=>{const p=document.querySelector('.bd-page').getBoundingClientRect();return [...document.querySelectorAll('.bd-ask,.bd-tile,.bd-back button')].map(e=>e.getBoundingClientRect()).every(r=>r.left>=p.left-1&&r.right<=p.right+1&&r.top>=p.top&&r.bottom<=p.bottom+1);});
  const total=()=>page.evaluate(()=>FK.friendsBoards.board.total),packed=()=>page.evaluate(()=>FK.friendsBoards.board.packed.sort().join()),task=()=>page.evaluate(game=>{const s=FK.puzzleRounds.start(game);return s.questions[s.round];},game);
  const pack=async l=>{for(const w of l){await tap(await page.evaluate(w=>{const B=FK.friendsBoards.board;return B.where.item(B.items.findIndex(i=>i.w===w&&i.slot===null&&!i.trip));},w));}};
  await open();
  for(let n=0;n<5;n++){
   await rest(n);const q=await task();assert.equal(await inside(),true,'text, answers and way back stand on the screen');
   if(n===1){await S.getByRole('button',{name:'Zurück zum Wald'}).tap();await page.waitForFunction(()=>FK.current()==='friends'&&!FK.friendsBoards.on);assert.equal(await page.evaluate(()=>document.querySelector('.bd-page canvas')),null,'the forest has its canvas back');await open();await rest(1);}
   if(game==='count'&&!q.lay){
    assert.equal(await page.locator('.bd-number:not(:disabled)').count(),0,'no number before the chestnuts lie in the boards');const [a,b]=await page.evaluate(()=>{const B=FK.friendsBoards.board;return [B.toScreen(-.85,.34,-1.4),B.toScreen(.85,.34,.2)];}),[x0,y0]=await at(a),[x1,y1]=await at(b);
    for(let i=0;i<=12;i++){const y=y0+(y1-y0)*i/12;await page.mouse.move(x0,y);await page.mouse.down();await page.mouse.move((x0+x1)/2,y);await page.mouse.move(x1,y);await page.mouse.up();}
    await page.waitForFunction(()=>!document.querySelector('.bd-number').disabled);assert.equal(await total(),q.answer,'every chestnut and no acorn');assert.match(await text(),/Wie viele/);
    if(!n){const no=q.choices.find(v=>v!==q.answer);await press(`.bd-tile[data-answer="${no}"]`);assert.match(await status.textContent(),/nochmals/);assert.equal(await page.locator(`.bd-tile[data-answer="${no}"]`).isDisabled(),true);}
    await press(`.bd-tile[data-answer="${q.answer}"]`);
   }else if(game==='count'){
    for(let i=0;i<3;i++){await tap(await where('pile'));await rest(n);await page.waitForTimeout(150);}assert.equal(await total(),30);await press('.bd-check');assert.match(await status.textContent(),/zu viele/);
    // three wrong numbers: the boards fill by themselves, then the next Aufgabe comes
    if(size.width>400){await tap(await where('tray',0));await rest(n);await press('.bd-check');await tap(await where('nut'));await rest(n);await press('.bd-check');await page.waitForFunction(()=>document.querySelector('.bd-count')&&FK.friendsBoards.board.total===23&&!document.querySelector('.bd-part:not(.is-on)'));assert.equal(await page.locator('.bd-ask.is-good').count(),0,'shown, not praised');await page.waitForFunction(n=>FK.puzzleRounds.start('count').round===n,n+1);continue;}
    await tap(await where('tray',0));await rest(n);await page.waitForTimeout(150);assert.equal(await total(),20,'a board she taps goes back');for(let i=0;i<3;i++){await tap(await where('nut'));await page.waitForTimeout(60);}await rest(n);assert.equal(await total(),23);await press('.bd-check');
   }else{
    await press('.bd-check');await page.waitForFunction(()=>FK.friendsBoards.board.shows==='bank');await rest(n);assert.equal(await page.locator('.bd-check').isDisabled(),true,'nothing in the basket yet');
    if(!n){await pack([q.bank.flat().find(w=>!q.list.includes(w))]);await rest(n);await press('.bd-check');assert.match(await status.textContent(),/noch nicht/);await page.waitForFunction(()=>FK.friendsBoards.board.shows==='list');await rest(n);assert.equal(await packed(),'','the list comes again and the basket is empty');await press('.bd-check');await page.waitForFunction(()=>FK.friendsBoards.board.shows==='bank');await rest(n);
     await pack([q.answer[0]]);await rest(n);await tap(await page.evaluate(()=>{const B=FK.friendsBoards.board;return B.where.item(B.items.findIndex(i=>i.slot!==null));}));await rest(n);assert.equal(await packed(),'','what she taps in the basket goes back');}
    // three wrong baskets: the right one is packed for her, then the next Aufgabe comes
    if(n===2&&size.width>400){const no=q.bank.flat().find(w=>!q.answer.includes(w));for(let k=0;k<3;k++){await pack([no]);await rest(n);await press('.bd-check');if(k<2){await page.waitForFunction(()=>FK.friendsBoards.board.shows==='list');await rest(n);await press('.bd-check');await page.waitForFunction(()=>FK.friendsBoards.board.shows==='bank');await rest(n);}}
     await page.waitForFunction(want=>/Das war die Liste/.test(document.querySelector('.bd-ask').textContent)&&FK.friendsBoards.board.packed.sort().join()===want,[...q.answer].sort().join());await page.waitForFunction(n=>FK.puzzleRounds.start('treasure').round===n,n+1);continue;}
    if(q.change)assert.match(await text(),/lieber die Kastanie/);await pack(q.answer);await rest(n);assert.equal(await packed(),[...q.answer].sort().join());await press('.bd-check');
   }
   await page.waitForFunction(()=>document.querySelector('.screen-board [role=status]').textContent.match(/passt|geschafft/));if(n<4)assert.equal(await page.locator('.bd-part:not(.is-on)').count(),0,'everything was counted once more');
  }
  await page.waitForFunction(()=>window.finished.length===1);assert.equal(await page.evaluate(()=>finished[0]),'hedgehog');await page.waitForFunction(()=>FK.current()==='friends'&&!FK.friendsBoards.on);assert.equal(await page.evaluate(game=>FK.puzzleRounds.pending(game),game),false);
  assert.deepEqual(errors,[]);console.log('PASS',game,size.width+'×'+size.height);await context.close();
 };
 try{await Promise.all([run('count',{width:390,height:664}),run('treasure',{width:844,height:390})]);await Promise.all([run('treasure',{width:390,height:664}),run('count',{width:844,height:390})]);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
