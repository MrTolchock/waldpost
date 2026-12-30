/* Read, then do it, at the Dachs's in the real forest: drawing and tapping, two chestnuts of three, a wrong try after which all
   goes back, three wrong tries after which it is shown, a turned screen, the Dachs asleep on his bench, the ending. The frames are driven faster than they are drawn. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),{installRemote}=require('./review-repository-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
const game='friends-badger',ROUND=['kastanie-stumpf','zwei-kastanien','tauschen-zapfen','pilz-auf-stumpf','muede'].map(k=>'friends-badger/leg-'+k);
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
  const check=async()=>{await page.waitForFunction(()=>{const e=document.querySelector('.bd-check');return e&&!e.disabled;},null,{polling:30});await page.locator('.bd-check').tap();},task=()=>page.evaluate(game=>{const s=FK.puzzleRounds.start(game);return s.questions[s.round];},game),lies=()=>page.evaluate(()=>FK.friendsBoards.board.lies);
  const inside=()=>page.evaluate(()=>{const p=document.querySelector('.bd-page').getBoundingClientRect(),top=document.querySelector('.bd-low').getBoundingClientRect().top,k=p.width/document.querySelector('.bd-page').offsetWidth,B=FK.friendsBoards.board;return [...document.querySelectorAll('.bd-ask,.bd-tile,.bd-back button')].map(e=>e.getBoundingClientRect()).every(r=>r.left>=p.left-1&&r.right<=p.right+1&&r.top>=p.top&&r.bottom<=p.bottom+1)&&B.items.every((_,i)=>p.top+B.where.item(i).y*k<top);});
  /** Thing i into a place: drawn with the finger, or tapped and then the place. */
  const put=async(i,to,drawn,n)=>{const [a,b]=await page.evaluate(([i,to])=>{const B=FK.friendsBoards.board,all=B.where.all(to),taken=B.items.filter(x=>x.slot.at===to).map(x=>B.where.item(x.i).x);return [B.where.item(i),all.find(p=>taken.every(x=>Math.abs(x-p.x)>8))||all[0]];},[i,to]),[x0,y0]=await at(a),[x1,y1]=await at(b);
   if(drawn){await page.mouse.move(x0,y0);await page.mouse.down();await page.mouse.move((x0+x1)/2,(y0+y1)/2-20,{steps:3});await page.mouse.move(x1,y1+5,{steps:3});await page.waitForTimeout(60);await page.mouse.up();}else{await tap(a);await page.waitForTimeout(60);await tap(b);}await rest(n);assert.equal((await lies())[i],to);};
  await open();
  for(let n=0;n<5;n++){
   await rest(n);const q=await task(),moves=Object.entries(q.answer).map(([i,to])=>[Number(i),to]);assert.equal(await inside(),true,'text, check mark and things stand on the screen');assert.equal((await text()).startsWith(q.text),true);assert.equal(await page.locator('.bd-check').isDisabled(),true,'nothing has moved yet');
   if(n===1){ // the other two of the three chestnuts are just as right
    await put(4,'Korb',true,n);assert.equal(await page.evaluate(()=>FK.friendsBoards.board.right),false);await put(2,'Korb',false,n);await put(1,'unter der Bank',true,n);await check();
   }else if(n===3){ // three wrong tries: it is shown, then the next Aufgabe comes
    for(let k=0;k<3;k++){await put(1,'unter der Bank',k%2,n);await check();if(k<2){assert.match(await status.textContent(),/noch nicht/);await page.waitForFunction(()=>!FK.friendsBoards.board.moved);await rest(n);}}
    await page.waitForFunction(()=>/richtig/.test(document.querySelector('.bd-ask').textContent)&&FK.friendsBoards.board.right,null,{polling:30});await page.waitForFunction(([game,n])=>FK.puzzleRounds.start(game).round===n,[game,n+1]);continue;
   }else{
    if(!n){await put(0,'Korb',true,n);await check();assert.match(await status.textContent(),/noch nicht/);await page.waitForFunction(()=>!FK.friendsBoards.board.moved);await rest(n);assert.deepEqual(await lies(),['Boden','Boden','Boden','Boden'],'everything goes back');}
    for(const [k,[i,to]] of moves.entries())if((await lies())[i]!==to){await put(i,to,k%2,n);
     if(n===2&&!k){const was=await lies();await page.setViewportSize({width:size.height,height:size.width});await rest(n);await page.waitForTimeout(400);assert.deepEqual(await lies(),was,'a turned screen keeps what she did');await page.setViewportSize(size);await rest(n);await page.waitForTimeout(400);}}
    await check();
   }
   await page.waitForFunction(()=>document.querySelector('.screen-board [role=status]').textContent.match(/passt|geschafft/));
   if(q.sit){await page.waitForFunction(()=>FK.friendsBoards.board.seated===1,null,{polling:30});}
  }
  await page.waitForFunction(()=>window.finished.length===1);assert.equal(await page.evaluate(()=>finished[0]),'badger');await page.waitForFunction(()=>FK.current()==='friends'&&!FK.friendsBoards.on);assert.equal(await page.evaluate(()=>document.querySelector('.bd-page canvas')),null,'the forest has its canvas back');
  assert.deepEqual(errors,[]);console.log('PASS',game,size.width+'×'+size.height);await context.close();
 };
 try{await Promise.all([run({width:390,height:720}),run({width:1024,height:768})]);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
