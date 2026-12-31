/* Every finite task must fit iPad play without scrolling or stretching artwork. Disposable storage and review API only. */
const {gate:passGate}=require('./parents-support.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {installRemote}=require('./review-repository-support.cjs');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const context=await browser.newContext({viewport:{width:1024,height:650},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});await installRemote(context);
 await context.route('**/js/friends/game.js',r=>r.fulfill({contentType:'application/javascript',body:'// Isolated layout fixture.'}));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000')+'/?screen=puzzle-review');await passGate(page);await page.waitForFunction(()=>FK.current()==='puzzle-review');await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(()=>{FK.friendsLibrary.canPlay=()=>true;FK.puzzleReview.ready=()=>true;});
 let total=0;
 for(const [width,height]of [[1024,650],[1024,700],[1080,695],[1080,790],[1080,810],[1280,820],[768,980],[810,1060],[390,844],[390,664],[844,390],[740,340],[667,375]]){
  await page.setViewportSize({width,height});
  const result=await page.evaluate(()=>{
   let count=0;const failures=[],distorted=[];
   for(const g of FK.friendsLibrary.catalogue().filter(g=>g.screen!=='board'))for(const it of FK.puzzleCatalogue.iterations(g.id)){
    const states=it.question.kind==='picnic'?[{}, {plates:Array(it.question.friends).fill(it.question.each)}]:it.question.kind==='order'?[{}, {order:[0,null,1]}, {order:[0,1,2]}]:it.question.kind==='mirror'?[{}, {mirror:it.question.answer}]:it.question.kind==='robot'?[{}, {plan:Array(10).fill('r')}]:it.question.kind==='hide'?[{}, {covered:true}, {covered:true,found:it.question.acorns.slice(0,-1),opened:Array.from({length:it.question.holes},(_,i)=>i).filter(i=>!it.question.acorns.includes(i))}]:it.question.kind==='act'?[{}, {placed:Object.fromEntries(it.question.containers.map((c,k)=>[c,k?[]:Object.entries(it.question.supply).flatMap(([item,n])=>Array(n).fill(item))]))}]:it.question.kind==='bridge'?[{}, {placed:it.question.logs.map((_,i)=>i).slice(0,it.question.count)}]:it.question.kind==='dam'?[{}, {built:it.question.answer}]:[{}];
    for(const work of states){
     FK.puzzleRounds.start=()=>({id:g.id,seed:1,round:0,solved:false,work,questions:Array(5).fill(it.question),iterationIds:Array(5).fill(it.id),gallery:true});FK.go('puzzle',{game:g.id});
     const root=document.querySelector('.screen-puzzle'),paper=root.querySelector('.puzzle-paper'),back=root.querySelector('.puzzle-context>.btn-back'),portrait=root.querySelector('.puzzle-context>.forest-portrait');
     const over=paper.scrollHeight-paper.clientHeight;
     if((innerWidth>600&&over>1)||root.scrollWidth>root.clientWidth+1||!back||back.nextElementSibling!==portrait||root.querySelector('.topbar')||root.querySelector('.puzzle-round'))failures.push({id:it.id,work,over});
     // An upright phone: a tall task scrolls, so nothing lies above the screen or beyond reach (review comment of 27 Dec 2026).
     if(innerWidth<=600){
      root.scrollTop=0;const top=paper.getBoundingClientRect().top,bottom=paper.getBoundingClientRect().bottom;
      if(top<-1||bottom>innerHeight+1&&!(getComputedStyle(root).overflowY==='auto'&&bottom<=root.scrollHeight+1))failures.push({id:it.id,work,outOfReach:[top,bottom]});
     }
     if(innerWidth>600){
      const bounds=paper.getBoundingClientRect();
      for(const control of paper.querySelectorAll('button,[data-neighbour-slot]')){
       const r=control.getBoundingClientRect();
       if(r.width&&r.height&&(r.left<bounds.left-1||r.right>bounds.right+1||r.top<bounds.top-1||r.bottom>bounds.bottom+1))failures.push({id:it.id,work,clippedControl:control.getAttribute('aria-label')});
      }
     }
     // A phone held sideways: question, frame and answers stand side by side, and nothing leaves the frame or the screen.
     if(innerHeight<=500){
      const frame=paper.querySelector('.puzzle-scene').getBoundingClientRect(),prompt=paper.querySelector('.puzzle-prompt').getBoundingClientRect(),answers=paper.querySelector('.puzzle-answers').getBoundingClientRect(),out=(r,b)=>r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1,view={left:0,top:0,right:innerWidth,bottom:innerHeight};
      if(answers.height&&answers.top<prompt.bottom)failures.push({id:it.id,work,answersOverQuestion:true});
      for(const el of paper.querySelectorAll('button,.btn-back,.puzzle-prompt,.puzzle-scene *')){const r=el.getBoundingClientRect();if(r.width&&r.height&&(out(r,view)||el.closest('.puzzle-scene')&&!el.closest('svg')&&out(r,frame)))failures.push({id:it.id,work,sideways:el.className});}
     }
     // Atlas cells and painted portraits are square; a non-square CSS box stretches their original pixels.
     for(const art of root.querySelectorAll('.wa-illustration,.forest-portrait')){
      const style=getComputedStyle(art),w=parseFloat(style.width),h=parseFloat(style.height);
      if(w<=0||h<=0||Math.abs(w-h)>.1)distorted.push({id:it.id,subject:art.dataset.subject||art.className,w,h});
     }
     for(const pair of root.querySelectorAll('.puzzle-picture-composite')){
      const bounds=pair.getBoundingClientRect();
      for(const item of pair.children){const r=item.getBoundingClientRect();if(r.left<bounds.left-1||r.top<bounds.top-1||r.right>bounds.right+1||r.bottom>bounds.bottom+1)failures.push({id:it.id,work,pairedPictureOverflow:true});}
     }
     count++;
    }
   }
   const g=FK.friendsLibrary.catalogue().filter(g=>g.screen!=='board')[0];
   FK.puzzleRounds.start=()=>({id:g.id,round:5,questions:Array(5),gallery:true});FK.go('puzzle',{game:g.id});
   const paper=document.querySelector('.screen-puzzle .puzzle-paper');
   if(innerWidth>600&&paper.scrollHeight>paper.clientHeight+1)failures.push({id:'celebration',over:paper.scrollHeight-paper.clientHeight});
   return {count,failures,distorted};
  });
  assert.deepEqual(result.failures,[],width+' × '+height+' task overflow/navigation');
  assert.deepEqual(result.distorted,[],width+' × '+height+' original artwork proportions');total+=result.count;
  // A short task must use the page's height as well as fitting inside it.
  if(width>600&&height>500){
   const balance=await page.evaluate(()=>{
    const show=id=>{const it=FK.puzzleCatalogue.iterations(id)[0];
    FK.puzzleRounds.start=()=>({id,seed:1,round:0,solved:false,work:{},questions:Array(5).fill(it.question),iterationIds:Array(5).fill(it.id),gallery:true});FK.go('puzzle',{game:id});return document.querySelector('.screen-puzzle .puzzle-paper');};
    // a word above its answers: the rhymes; the page itself is measured with the neighbours, whose answers are one row of numbers
    const rhyme=show('friends-bird'),size=s=>getComputedStyle(rhyme.querySelector(s)).fontSize,wordSize=size('.puzzle-read-text'),answerSize=size('.puzzle-answer');
    const paper=show('neighbours'),bounds=paper.getBoundingClientRect(),scene=paper.querySelector('.puzzle-scene').getBoundingClientRect(),answers=paper.querySelector('.puzzle-answers').getBoundingClientRect();
    const style=selector=>{const s=getComputedStyle(paper.querySelector(selector));return {width:s.width,height:s.height,border:s.border,borderRadius:s.borderRadius,backgroundColor:s.backgroundColor,boxShadow:s.boxShadow};};
    const text=[...paper.querySelectorAll('.puzzle-context>span:not(.forest-portrait),.puzzle-prompt,.puzzle-read-text,.puzzle-answer')].map(el=>{const s=getComputedStyle(el);return {font:s.fontFamily,size:s.fontSize};});
    return {height:bounds.height,scene:scene.height,answerBottom:answers.bottom-bounds.top,answerGap:answers.top-scene.bottom,back:style('.btn-back'),text,wordSize,answerSize};
   });
   assert.ok(balance.scene>=balance.height*.4,'task uses the middle of the page '+width+' × '+height);
   assert.ok(balance.answerBottom>=balance.height*.85&&balance.answerBottom<=balance.height-12,'answers use the lower page with breathing room');
   assert.ok(balance.answerGap>=12&&balance.answerGap<=24,'task and answers stay together');
   assert.equal(await page.locator('.screen:not([hidden]) .puzzle-paper .puzzle-listen:not(.review-reject)').count(),0,'no read-aloud control');
   assert.ok(parseFloat(balance.back.width)>=48,'complete touch targets');
   assert.ok(balance.text.every(t=>t.font.includes('Andika')),'one puzzle font');
   assert.equal(new Set(balance.text.map(t=>t.size)).size,3,'three consistent text roles');
   assert.equal(balance.wordSize,balance.answerSize,'word and offered letters use the same size');
   if(process.env.FARBTUPF_SHOTS){fs.mkdirSync(process.env.FARBTUPF_SHOTS,{recursive:true});await page.screenshot({path:process.env.FARBTUPF_SHOTS+'/neighbours-'+width+'x'+height+'.png'});}
  }
 }
 // Narrow phones (release review 2026-11-24, B-1): cell grids shrink with the paper, so no button,
 // cell or picture leaves the frame or the screen at 360 or 320 px, in every Aufgabe of the grid Rätsel.
 for(const [width,height] of [[360,780],[320,640]]){
  await page.setViewportSize({width,height});
  for(const id of ['mirror','robot'])for(const it of await page.evaluate(id=>FK.puzzleCatalogue.iterations(id).map(i=>i.id),id)){
   await page.evaluate(({id,it})=>FK.puzzleReview.preview(id,it),{id,it});await page.locator('.screen:not([hidden]) .puzzle-scene').waitFor();
   const clip=await page.evaluate(()=>{const paper=document.querySelector('.screen:not([hidden]) .puzzle-paper'),scene=paper.querySelector('.puzzle-scene'),sr=scene.getBoundingClientRect();let worst=0;
    for(const e of paper.querySelectorAll('button,.puzzle-picture,.puzzle-number-card,.puzzle-mirror-cell,.puzzle-route-cell,.puzzle-counter,.puzzle-treasures>span')){if(!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;const r=e.getBoundingClientRect();if(!r.width)continue;
     if(scene.contains(e))worst=Math.max(worst,r.right-sr.right,sr.left-r.left);worst=Math.max(worst,r.right-innerWidth,-r.left);}
    return Math.round(worst);});
   assert.ok(clip<=1,it+' stays inside its frame and the screen at '+width+' px ('+clip+' px outside)');total++;
  }
 }
 // The shortened header also fits a narrow phone, with ordinary vertical scroll available.
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>FK.puzzleReview.preview('friends-bird','friends-bird/rhyme-2'));
 assert.equal(await page.locator('.screen-puzzle').evaluate(n=>n.scrollWidth>n.clientWidth+1),false);
 await page.locator('.screen-puzzle .btn-back').focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>FK.current()==='puzzle-review');
 await page.getByRole('button',{name:"Zur Rätsel-Übersicht",exact:true}).click();
 assert.equal(await page.locator('[data-puzzle="count"] b').textContent(),'Mengen gezielt zählen');
 assert.equal(await page.locator('[data-puzzle="count"]>span:not(.review-status):not(.forest-portrait)').count(),0,'no duplicate subtitle');
 if(process.env.FARBTUPF_SHOTS){fs.mkdirSync(process.env.FARBTUPF_SHOTS,{recursive:true});await page.setViewportSize({width:1280,height:854});await page.evaluate(()=>FK.puzzleReview.preview('friends-bird','friends-bird/rhyme-2'));await page.screenshot({path:process.env.FARBTUPF_SHOTS+'/ipad-rhyme.png'});}
 assert.deepEqual(errors,[]);console.log('PASS '+total+' iPad/phone task/state layouts: original artwork proportions, no iPad scrolling, inline return arrow, memory phases, distributed berries and keyboard return.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
