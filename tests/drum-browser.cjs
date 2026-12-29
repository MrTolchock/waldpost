/* The syllable drum in the real forest: beats by finger and by key, too few of them, the log that gives the acorns back,
   unfinished work that is still there, a round of five with its ending, and the forest with its canvas afterwards. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),{installRemote}=require('./review-repository-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const run=async size=>{
  const context=await browser.newContext({viewport:size,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack));page.setDefaultTimeout(90000);await installRemote(context);
  await page.goto(base+'/?software=1');await page.waitForFunction(()=>window.FK?.friendsBoards&&FK.current()==='friends');
  // A round as after a letter; only this test releases the Rätsel.
  await page.evaluate(()=>{FK.settings.set('sound',false);FK.friendsLibrary.canPlay=()=>true;FK.puzzleReview.ready=()=>true;window.finished=[];FK.friendsPuzzleCompleted=h=>{finished.push(h);FK.go('friends');};});
  const open=()=>page.evaluate(()=>FK.go('board',{game:'syllable',returnTo:'friends'})),S=page.locator('.screen-board'),check=page.locator('.bd-check'),status=S.locator('[role=status]');
  const free=n=>page.waitForFunction(n=>{const S=FK.friendsBoards;return S.on&&!S.busy&&!S.board.returning&&!document.querySelector('.bd-low').classList.contains('is-hidden')&&!document.querySelector('.bd-cover').classList.contains('is-on')&&!document.querySelector('.bd-tile.is-right')&&FK.puzzleRounds.start('syllable').round===n;},n,{polling:100});
  const beats=()=>page.evaluate(()=>FK.friendsBoards.beats),task=()=>page.evaluate(()=>{const s=FK.puzzleRounds.start('syllable');return {...s.questions[s.round],work:s.work};});
  /** A tap on the drum (`what` 'skin' or its 'side') or on the log. */
  const tap=async what=>{const p=await page.evaluate(w=>{const B=FK.friendsBoards.board,q=w==='log'?B.toScreen(1,.2,.74):w==='side'?B.toScreen(0,.3,.18):B.toScreen(.1,B.top,-.3),e=document.querySelector('.bd-page'),r=e.getBoundingClientRect(),k=r.width/e.offsetWidth;return [r.left+q.x*k,r.top+q.y*k];},what);await page.touchscreen.tap(...p);};
  await open();await free(0);
  assert.equal(await page.evaluate(()=>{const p=document.querySelector('.bd-page').getBoundingClientRect(),b=[...document.querySelectorAll('.bd-ask,.bd-check,.bd-back button')].map(e=>e.getBoundingClientRect());return b.every(r=>r.left>=p.left&&r.right<=p.right&&r.top>=p.top&&r.bottom<=p.bottom);}),true,'word, check mark and way back stand on the screen');
  assert.equal(await check.isDisabled(),true,'nothing to check before the first beat');
  for(let n=0;n<5;n++){
   await free(n);const q=await task();
   if(n===0){
    await tap('skin');await tap('side');assert.equal(await beats(),2);await tap('log');assert.equal(await beats(),0,'the log gives the acorns back');assert.equal(await check.isDisabled(),true);await free(0);
    for(let i=0;i<=q.answer;i++)await tap('skin');await check.tap();assert.match(await status.textContent(),/nochmals/);assert.equal(await beats(),0,'she drums anew');await free(0);
    await tap('skin');await S.getByRole('button',{name:'Zurück zum Wald'}).tap();await page.waitForFunction(()=>FK.current()==='friends'&&!FK.friendsBoards.on);assert.equal(await page.evaluate(()=>document.querySelector('.bd-page canvas')),null,'the forest has its canvas back');
    await open();await free(0);assert.equal(await beats(),1,'the drummed syllable is still there');assert.equal(await check.isDisabled(),false);
    for(let i=1;i<q.answer;i++)await tap('skin');
   }else if(n===1){await page.locator('.bd-touch').focus();for(let i=0;i<q.answer;i++)await page.keyboard.press('Space');}
   else if(n===2&&size.width>400){ // three wrong tries: the word is drummed for her, then the next Aufgabe comes
    for(let k=0;k<3;k++){for(let i=0;i<(q.answer===1?2:1);i++)await tap('skin');await check.tap();if(k<2)await free(2);}
    await page.waitForFunction(a=>document.querySelectorAll('.bd-syl.is-on').length===a&&!document.querySelector('.is-spoken'),q.answer);assert.equal(await page.locator('.bd-ask.is-good').count(),0,'shown, not praised');assert.equal(await beats(),q.answer,'the acorns were thrown for her');await free(3);continue;}
   else for(let i=0;i<q.answer;i++)await tap('skin');
   assert.equal(await beats(),q.answer);await check.tap();
   await page.waitForFunction(()=>document.querySelector('.screen-board [role=status]').textContent.match(/passt|geschafft/));
   if(n<4){assert.equal(await page.locator('.bd-syl.is-on').count(),q.answer,'every syllable of the word was drummed');assert.equal(await page.locator('.bd-count').textContent(),q.answer===1?'1 Silbe':q.answer+' Silben');}
  }
  await page.waitForFunction(()=>window.finished.length===1);assert.equal(await page.evaluate(()=>finished[0]),'bird');await page.waitForFunction(()=>FK.current()==='friends'&&!FK.friendsBoards.on);
  assert.equal(await page.evaluate(()=>FK.puzzleRounds.pending('syllable')),false);assert.equal(await page.evaluate(()=>['squirrel','beaver','mouse','fish'].every(id=>FK.friendsForest.friendRig(id).group.scale.x===1)),true,'the friends go home at their own size');
  assert.deepEqual(errors,[]);console.log('PASS syllable',size.width+'×'+size.height);await context.close();
 };
 try{await Promise.all([run({width:390,height:664}),run({width:844,height:390})]);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
