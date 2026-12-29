/* Waage, Walduhr and the pool of the Fisch in the real forest: a round of five with a wrong try, hands turned by finger, trout let in and out, the ending, the way
   back, frogs that leap off the Waage and back on after a wrong number, only the long hand that can be held, unfinished work that is still there, and the Rätsel-Prüfung. The canvas always returns to the forest. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),{installRemote}=require('./review-repository-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const run=async(game,size)=>{
  const context=await browser.newContext({viewport:size,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack));page.setDefaultTimeout(90000);await installRemote(context);
  await page.goto(base+'/?software=1');await page.waitForFunction(()=>window.FK?.friendsBoards&&FK.current()==='friends');
  // A round as after a letter; only this test releases the Rätsel.
  await page.evaluate(()=>{FK.settings.set('sound',false);FK.friendsLibrary.canPlay=()=>true;FK.puzzleReview.ready=()=>true;window.finished=[];FK.friendsPuzzleCompleted=h=>{finished.push([h,FK.friendsBoards.on]);FK.go('friends');};window.home=document.querySelector('.ff-game canvas,.screen-friends canvas')?.parentElement;});
  const open=()=>page.evaluate(g=>FK.go('board',{game:g,returnTo:'friends'}),game),S=page.locator('.screen-board'),low=page.locator('.bd-low');
  const rest=async n=>{await page.waitForFunction(n=>FK.friendsBoards.on&&!FK.friendsBoards.busy&&!document.querySelector('.bd-low').classList.contains('is-hidden')&&!document.querySelector('.bd-cover').classList.contains('is-on')&&!document.querySelector('.bd-tile.is-right')&&FK.puzzleRounds.start(document.querySelector('.screen-board').dataset.game).round===n,n,{polling:100});};
  const task=()=>page.evaluate(g=>{const s=FK.puzzleRounds.start(g);return {...s.questions[s.round],round:s.round,work:s.work};},game);
  // The Waage shows cards and frogs in one round, so that it changes between the two and back.
  if(game==='balance')await page.evaluate(()=>{const R=FK.puzzleRounds,s=R.start('balance'),all=FK.puzzleCatalogue.iterations('balance'),pick=['balance/8=5','rocket/9-5','compare/10-7','balance/8+4=6','rocket/9-6'].map(id=>all.find(it=>it.id===id));s.iterationIds=pick.map(it=>it.id);s.questions=pick.map(it=>JSON.parse(JSON.stringify(it.question)));R.save(s);});
  await open();
  // Once the cards are to be seen a tap counts, even while the picture still moves closer; a wrong card, taken off again.
  if(game==='balance'){await page.waitForFunction(()=>!document.querySelector('.bd-low').classList.contains('is-hidden'),null,{polling:50});const q=await page.evaluate(()=>FK.puzzleRounds.start('balance').questions[0]),v=q.choices.find(c=>c!==q.answer);
   await page.locator(`.bd-tile[data-answer="${v}"]`).evaluate(b=>b.click());await page.waitForFunction(v=>FK.puzzleRounds.start('balance').work.laid===v&&!FK.friendsBoards.busy,v);
   await page.evaluate(()=>{const S=FK.friendsBoards,c=S.board.toScreen(S.board.thing.slot()),p=document.querySelector('.bd-page').getBoundingClientRect();document.querySelector('.bd-touch').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:5,clientX:p.left+c.x,clientY:p.top+c.y}));});
   await page.waitForFunction(()=>FK.puzzleRounds.start('balance').work.laid===undefined&&!document.querySelector('.bd-tile.is-away,.bd-fly')&&FK.friendsBoards.board.thing.mine.v===null);} // a tap on the laid card takes it back to the others
  await rest(0);
  assert.equal(await page.evaluate(()=>document.querySelector('.bd-page>canvas')!==null),true,'the forest itself is the picture');
  assert.equal(await page.evaluate(()=>{const p=document.querySelector('.bd-page').getBoundingClientRect(),b=[...document.querySelectorAll('.bd-ask,.bd-answers .bd-tile,.bd-back button')].map(e=>e.getBoundingClientRect());return b.every(r=>r.left>=p.left&&r.right<=p.right&&r.top>=p.top&&r.bottom<=p.bottom);}),true,'question, cards and way back stand on the screen');
  for(let n=0;n<5;n++){
   await rest(n);const q=await task();
   if(game==='balance'){
    // the numbers on the cards are written over the forest, on a page with every pixel of the screen
    await page.waitForFunction(yes=>{const c=document.querySelector('.bd-pen');return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v)===yes;},q.kind==='balance');
    if(n===0){const wrong=q.choices.find(v=>v!==q.answer);await page.locator(`.bd-tile[data-answer="${wrong}"]`).tap();await page.waitForFunction(v=>FK.puzzleRounds.start('balance').work.laid===v&&!FK.friendsBoards.busy,wrong);assert.match(await S.locator('[role=status]').textContent(),/zu (schwer|leicht)/);assert.equal(Math.sign(await page.evaluate(()=>FK.friendsBoards.diff)),Math.sign(wrong-q.answer));
     await S.getByRole('button',{name:'Zurück zum Wald'}).tap();await page.waitForFunction(()=>FK.current()==='friends'&&!FK.friendsBoards.on);assert.equal(await page.evaluate(()=>document.querySelector('.bd-page canvas')),null,'the forest has its canvas back');
     await open();await rest(0);assert.equal((await task()).work.laid,wrong,'the laid card is still there');}
    if(q.kind==='frogs'){ // a wrong number of frogs leaps and the scale stays crooked; the right number makes it level
     const wrong=q.choices.find(v=>v!==q.answer);assert.equal(await page.evaluate(()=>FK.friendsBoards.board.landed.join()),[q.left,q.right].join());
     await page.locator(`.bd-tile[data-answer="${wrong}"]`).tap();await page.waitForFunction(()=>/zu viele|zu wenige/.test(document.querySelector('.screen-board [role=status]').textContent));assert.notEqual(await page.evaluate(()=>FK.friendsBoards.board.thing.diff),0);
     // then they all come back, so that both sides can be counted again
     await page.waitForFunction(q=>!FK.friendsBoards.busy&&FK.friendsBoards.board.landed.join()===[q.left,q.right].join(),q);}
    await page.locator(`.bd-tile[data-answer="${q.answer}"]`).tap();
    if(q.kind==='frogs'){await page.waitForFunction(()=>document.querySelector('.bd-ask.is-good'));assert.equal(await page.evaluate(()=>FK.friendsBoards.board.thing.diff),0);}
   }else if(game==='add'){
    const pool=()=>page.evaluate(()=>{const B=FK.friendsBoards.board;return {swum:B.swum,opened:B.opened,trout:B.school.filter(f=>f.on&&f.z<1).length};}),card=v=>page.locator(`.bd-tile[data-answer="${v}"]`);
    assert.deepEqual(await pool(),{swum:false,opened:false,trout:q.a},'the pool starts with the first number');await page.locator('.bd-gate:not([hidden])').waitFor();
    // she may guess first (a wrong card shows her the trout), look first, or know it
    if(n===0){const wrong=q.choices.find(v=>v!==q.answer);await card(wrong).tap();assert.match(await S.locator('[role=status]').textContent(),/Schau nochmals/);assert.equal(await card(wrong).isDisabled(),true);}
    if(n===1)await page.locator('.bd-gate').tap();
    if(n<2){await page.waitForFunction(()=>FK.friendsBoards.board.swum);assert.equal(await page.locator('.bd-gate').isHidden(),true);await page.waitForFunction(v=>FK.friendsBoards.board.school.filter(f=>f.on&&f.z<1).length===v,q.answer);}
    await card(q.answer).tap();await page.waitForFunction(q=>document.querySelector('.bd-ask.is-good .bd-sum')?.textContent===q.a+(q.kind==='add'?' + ':' − ')+q.b+' = '+q.answer,q);
   }else{
    if(n===0){await page.locator('.bd-check').tap();assert.match(await S.locator('[role=status]').textContent(),/noch einmal/);
     // the minute hand is drawn half a turn by finger
     const at=await page.evaluate(()=>{const B=FK.friendsBoards.board,d=B.toScreen(B.thing.face),r=document.querySelector('.bd-page').getBoundingClientRect(),k=r.width/document.querySelector('.bd-page').offsetWidth;return {x:r.left+d.x*k,y:r.top+d.y*k,r:d.k*.78*k,time:FK.friendsBoards.time};});
     const cdp=await context.newCDPSession(page),down=(at.time%60)*6,send=(type,a,far=.6)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:at.x+Math.sin(a*Math.PI/180)*at.r*far,y:at.y-Math.cos(a*Math.PI/180)*at.r*far,id:1}]});
     // the short hand cannot be held
     await send('touchStart',at.time/2,.45);for(let a=15;a<=60;a+=15)await send('touchMove',at.time/2+a,.45);await send('touchEnd');assert.equal(await page.evaluate(()=>FK.friendsBoards.time),at.time,'the short hand only follows');
     await send('touchStart',down);for(let a=15;a<=90;a+=15)await send('touchMove',down+a);await send('touchEnd');
     await page.waitForFunction(t=>FK.puzzleRounds.start('clock').work.time===t,(at.time+15),{timeout:15000}).catch(async()=>assert.fail('hands: '+at.time+' → '+await page.evaluate(()=>FK.friendsBoards.time)));}
    if(n===1){ // three different wrong times: the hands go to the right one by themselves, and the next Aufgabe comes
     for(const off of [35,70,70,105]){assert.equal(await page.locator('.bd-check').isDisabled(),false);await page.evaluate(m=>FK.friendsBoards.set(m),q.answer+off);await page.locator('.bd-check').tap();}
     assert.equal(await page.locator('.bd-check').isDisabled(),true);await page.waitForFunction(q=>/steht die Uhr richtig/.test(document.querySelector('.bd-ask').textContent)&&Math.abs(FK.friendsBoards.board.thing.min-q.answer)<.5,q);await page.waitForFunction(()=>FK.puzzleRounds.start('clock').round===2);continue;}
    await page.locator('.bd-touch').focus();await page.evaluate(({answer})=>{const S=FK.friendsBoards,touch=document.querySelector('.bd-touch');S.set(answer-5);touch.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));},q);
    assert.equal(await page.evaluate(()=>FK.friendsBoards.time%720),q.answer%720);await page.locator('.bd-check').tap();
   }
   await page.waitForFunction(()=>document.querySelector('.screen-board [role=status]').textContent.match(/passt|geschafft/));
  }
  await page.waitForFunction(()=>window.finished.length===1);assert.deepEqual(await page.evaluate(()=>finished[0][0]),{add:'fish',balance:'frog'}[game]||'owl');await page.waitForFunction(()=>FK.current()==='friends'&&!FK.friendsBoards.on);
  assert.equal(await page.evaluate(g=>FK.puzzleRounds.pending(g),game),false);assert.equal(await page.evaluate(()=>document.querySelectorAll('canvas').length>0&&!document.querySelector('.bd-page canvas')),true);
  assert.deepEqual(errors,[]);console.log('PASS',game,size.width+'×'+size.height);await context.close();
 };
 try{await Promise.all([run('balance',{width:390,height:664}),run('clock',{width:590,height:420}),run('add',{width:844,height:390})]);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
