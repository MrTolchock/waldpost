/* Whole words at the Maus's in the real forest: drawing and tapping, a wrong try after which all goes back, three wrong tries after
   which the word is laid, one long hollow in which the letters close up, a turned screen, the ending. The frames are driven faster than they are drawn. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),{installRemote}=require('./review-repository-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
const game='vowels',ROUND=['luecke-hase','ganz-nest','mehr-baum','laenge-tanne','lang-schaufel'].map(k=>'vowels/'+k);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const run=async size=>{
  const context=await browser.newContext({viewport:size,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack));page.setDefaultTimeout(90000);await installRemote(context);
  await page.goto(base+'/?software=1');await page.waitForFunction(()=>window.FK?.friendsBoards&&FK.current()==='friends');
  await page.evaluate(([game,ids])=>{FK.settings.set('sound',false);FK.friendsLibrary.canPlay=()=>true;FK.puzzleReview.ready=()=>true;window.finished=[];FK.friendsPuzzleCompleted=h=>{finished.push(h);FK.go('friends');};
   const C=FK.puzzleCatalogue,pool=C.iterations(game),items=C.prepare(ids.map(id=>pool.find(it=>it.id===id)),1);FK.puzzleRounds.save({id:game,seed:1,round:0,solved:false,work:{},catalogueRevision:C.puzzleRevision(game),iterationIds:ids,questions:items.map(i=>i.question)});FK.puzzleRating.has=()=>false;},[game,ROUND]);
  const S=page.locator('.screen-board'),status=S.locator('[role=status]'),text=()=>page.locator('.bd-ask').textContent();
  const open=async()=>{await page.evaluate(game=>FK.go('board',{game,returnTo:'friends'}),game);await page.waitForFunction(()=>FK.friendsBoards.on&&FK.friendsBoards.board&&!FK.friendsBoards.growing&&!document.querySelector('.bd-cover').classList.contains('is-on'));
   await page.evaluate(()=>{const B=FK.friendsBoards,scene=B.board;if(!scene.fast){scene.fast=true;scene.draw=()=>{};}if(!B.fast){B.fast=true;const frame=B.frame;let t=performance.now();B.frame=(...a)=>{for(let i=0;i<8;i++){t+=33;frame.call(B,1/30,t/1000,33,t);}};}});};
  const rest=n=>page.waitForFunction(([game,n])=>{const S=FK.friendsBoards;return S.on&&!S.busy&&S.board.resting&&!document.querySelector('.bd-tile.is-right')&&FK.puzzleRounds.start(game).round===n;},[game,n],{polling:50});
  const at=async p=>page.evaluate(p=>{const e=document.querySelector('.bd-page'),r=e.getBoundingClientRect(),k=r.width/e.offsetWidth;return [r.left+p.x*k,r.top+p.y*k];},p),tap=async p=>page.touchscreen.tap(...await at(p));
  const check=async()=>{await page.waitForFunction(()=>{const e=document.querySelector('.bd-check');return e&&!e.disabled;},null,{polling:30});await page.locator('.bd-check').tap();},task=()=>page.evaluate(game=>{const s=FK.puzzleRounds.start(game);return s.questions[s.round];},game),said=()=>page.evaluate(()=>FK.friendsBoards.board.said);
  const inside=()=>page.evaluate(()=>{const p=document.querySelector('.bd-page').getBoundingClientRect(),top=document.querySelector('.bd-low').getBoundingClientRect().top,k=p.width/document.querySelector('.bd-page').offsetWidth,B=FK.friendsBoards.board;return [...document.querySelectorAll('.bd-ask,.bd-tile,.bd-back button')].map(e=>e.getBoundingClientRect()).every(r=>r.left>=p.left-1&&r.right<=p.right+1&&r.top>=p.top&&r.bottom<=p.bottom+1)&&B.tiles.every((_,i)=>p.top+B.where.tile(i).y*k<top);});
  const find=c=>page.evaluate(c=>FK.friendsBoards.board.tiles.findIndex(t=>!t.fixed&&t.cell===null&&(!c||t.t===c)),c);
  /** Letter i: tapped, or drawn into a hollow. */
  const put=async(i,cell,drawn,n)=>{const [a,b]=await page.evaluate(([i,c])=>{const B=FK.friendsBoards.board;return [B.where.tile(i),B.where.cell(c)];},[i,cell]),[x0,y0]=await at(a),[x1,y1]=await at(b);
   if(drawn){await page.mouse.move(x0,y0);await page.mouse.down();await page.mouse.move((x0+x1)/2,(y0+y1)/2-10,{steps:3});await page.mouse.move(x1,y1+4,{steps:3});await page.waitForTimeout(60);await page.mouse.up();}else await tap(a);await rest(n);};
  const lay=async(word,given,n)=>{for(let i=0;i<word.length;i++)if(!given.includes(i)){const t=await find(word[i]);assert.ok(t>=0,word+' has '+word[i]);await put(t,i,i%2,n);}};
  await open();
  for(let n=0;n<5;n++){
   await rest(n);const q=await task(),given=q.given||[];assert.equal(await inside(),true,'text, check mark and letters stand on the screen');assert.equal(await text(),'Wie heisst das? Lege das Wort.');assert.equal(await page.locator('.bd-check').isDisabled(),true,'nothing is laid yet');
   if(n===1){ // three wrong tries: the word is laid, then the next Aufgabe comes
    for(let k=0;k<3;k++){await lay('tseN',[],n);assert.equal(await page.evaluate(()=>FK.friendsBoards.board.right),false);await check();if(k<2){assert.match(await status.textContent(),/noch nicht/);await page.waitForFunction(()=>!FK.friendsBoards.board.moved);await rest(n);}}
    await page.waitForFunction(()=>FK.friendsBoards.board.right,null,{polling:30});await page.waitForFunction(([game,n])=>FK.puzzleRounds.start(game).round===n,[game,n+1]);continue;
   }
   if(!n){await put(await find('i'),1,true,n);await put(await find('e'),3,false,n);assert.equal(await said(),'Hise');await check();assert.match(await status.textContent(),/noch nicht/);await page.waitForFunction(()=>!FK.friendsBoards.board.moved);await rest(n);assert.equal(await page.evaluate(()=>FK.friendsBoards.board.tiles.filter(t=>!t.fixed&&t.cell!==null).length),0,'every letter goes back');}
   await lay(q.word,given,n);
   if(q.open){assert.equal(await page.evaluate(()=>FK.friendsBoards.board.ready),true);const t=await page.evaluate(()=>FK.friendsBoards.board.tiles.findIndex(t=>t.cell===1));await put(t,0,false,n);assert.equal(await said(),q.word[0]+q.word.slice(2),'the others close up');await put(t,1,true,n);assert.equal(await said(),q.word,'and make room again');}
   if(n===2){await page.setViewportSize({width:size.height,height:size.width});await rest(n);await page.waitForTimeout(400);assert.equal(await said(),q.word,'a turned screen keeps what she laid');await page.setViewportSize(size);await rest(n);await page.waitForTimeout(400);}
   await check();await page.waitForFunction(name=>document.querySelector('.bd-ask').textContent==='Das ist '+name+'.',q.name,{polling:20});
  }
  await page.waitForFunction(()=>window.finished.length===1);assert.equal(await page.evaluate(()=>finished[0]),'mouse');await page.waitForFunction(()=>FK.current()==='friends'&&!FK.friendsBoards.on);assert.equal(await page.evaluate(()=>document.querySelector('.bd-page canvas')),null,'the forest has its canvas back');
  assert.deepEqual(errors,[]);console.log('PASS',game,size.width+'×'+size.height);await context.close();
 };
 try{await Promise.all([run({width:390,height:720}),run({width:1024,height:768})]);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
