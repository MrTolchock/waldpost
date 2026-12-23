/* The latest editorial requests, using the real puzzle DOM and native pointer input. */
const {gate:passGate}=require('./parents-support.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const {installRemote}=require('./review-repository-support.cjs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',out=process.env.FARBTUPF_SHOTS||'/tmp/puzzle-feedback';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const context=await browser.newContext({viewport:{width:1080,height:810},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage(),errors=[];
 await installRemote(context);await context.route('**/js/friends/game.js',r=>r.fulfill({contentType:'application/javascript',body:'// Isolated review fixture.'}));page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
 await page.goto(base+'/?screen=puzzle-review');await passGate(page);await page.waitForFunction(()=>FK.current()==='puzzle-review');
 const active=()=>page.locator('.screen:not([hidden])'),preview=async(id,it)=>{await page.evaluate(({id,it})=>FK.puzzleReview.preview(id,it),{id,it});await active().locator('.puzzle-scene').waitFor();};
 const touch=await context.newCDPSession(page);
 async function drag(source,target,mode='mouse',cancel=false){
  await source.scrollIntoViewIfNeeded();await target.scrollIntoViewIfNeeded();const s=await source.boundingBox(),t=await target.boundingBox();assert.ok(s&&t);const start={x:s.x+s.width/2,y:s.y+s.height/2},end={x:t.x+t.width/2,y:t.y+t.height/2};
  if(mode==='mouse'){await page.mouse.move(start.x,start.y);await page.mouse.down();for(let i=1;i<=8;i++)await page.mouse.move(start.x+(end.x-start.x)*i/8,start.y+(end.y-start.y)*i/8);await page.mouse.up();}
  else {await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...start,id:1}]});for(let i=1;i<=8;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+(end.x-start.x)*i/8,y:start.y+(end.y-start.y)*i/8,id:1}]});await touch.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});}
  assert.equal(await page.locator('.puzzle-drag-ghost').count(),0,'drag leaves no overlay');
 }
 const counts=()=>active().locator('.puzzle-picnic-place').evaluateAll(nodes=>nodes.map(n=>n.querySelectorAll('.puzzle-picnic-berries .puzzle-picnic-berry').length));
 for(const width of [1080,390]){
  await page.setViewportSize({width,height:width===390?844:810});const mode=width===390?'touch':'mouse';
  await preview('add','add/1-2');assert.equal(await active().locator('.puzzle-addition .forest-portrait').count(),0);assert.equal(await active().locator('.puzzle-addition [data-subject="fish-swim"]').count(),3);await page.screenshot({path:out+'/add-'+width+'.png'});
  await preview('rocket','rocket/5-3');assert.equal(await active().locator('.puzzle-goal').count(),0);assert.equal(await active().locator('.puzzle-firefly-slot [data-subject="rhyme-fly"]').count(),3);assert.equal(await active().locator('.puzzle-firefly-slot.is-empty').count(),2);await page.screenshot({path:out+'/rocket-'+width+'.png'});
  await preview('syllable','syllable/word-38');assert.equal(await active().locator('.puzzle-drum,.puzzle-claps,.puzzle-clap-controls').count(),0);assert.equal(await active().locator('.puzzle-prompt').textContent(),'Wie viele Silben hat das Wort?');assert.equal(await active().locator('.puzzle-answer').count(),3);
  assert.deepEqual(await active().locator('.puzzle-read-text,.puzzle-answer').evaluateAll(nodes=>[...new Set(nodes.map(n=>getComputedStyle(n).fontSize))]),[width===390?'29px':'34px']);await page.screenshot({path:out+'/syllable-'+width+'.png'});
  // robot/2-3 starts at field 15 with two free fields to its left (rocks at 6 and 11, 23 Nov routes).
  await preview('robot','robot/2-3');assert.equal(await active().getByRole('button',{name:'Weg zurücksetzen',exact:true}).count(),0);const arrows=await active().locator('.puzzle-arrow').evaluateAll(nodes=>nodes.map(n=>({width:n.getBoundingClientRect().width,path:n.querySelector('path').getAttribute('d'),stroke:n.querySelector('path').getAttribute('stroke-width')})));assert.equal(arrows.length,4);assert.ok(arrows.every(n=>n.width>=64&&n.path===arrows[0].path&&n.stroke===arrows[0].stroke));
  const left=active().getByRole('button',{name:'Nach links',exact:true}),post=active().locator('.puzzle-route-cell.post');
  assert.equal(await post.getAttribute('data-cell'),'15');assert.equal(await post.locator('[data-character="deer"]').count(),1);
  await active().locator('[data-cell="14"]').click();assert.equal(await post.getAttribute('data-cell'),'15');
  if(mode==='touch')await left.tap();else await left.click();
  await left.dispatchEvent('click',{detail:1});assert.equal(await post.getAttribute('data-cell'),'14','a compatibility click must not move the postman twice');
  await left.focus();await page.keyboard.press('Enter');assert.equal(await post.getAttribute('data-cell'),'13');await page.screenshot({path:out+'/robot-'+width+'.png'});
  // Number cards share the one cell radius of the unified Rätsel layout (14 px, design/RAETSEL-LAYOUT.md).
  await preview('neighbours','neighbours/1-left');assert.equal(await active().locator('.puzzle-neighbours small').count(),0);assert.equal(await active().locator('.puzzle-number-card').count(),3);assert.ok(await active().locator('.puzzle-number-card').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).borderTopLeftRadius==='14px')));
  await preview('neighbours','neighbours/2-both');const number=n=>active().locator('[data-answer="'+n+'"]'),target=n=>active().locator('[data-neighbour-slot="'+n+'"]');// 25 Nov: numbers are tapped, not dragged; a wrong number stays in the choices with the retry ring
  await number(4).click();assert.equal((await target(0).innerText()).trim(),'?');assert.equal((await target(1).innerText()).trim(),'?');assert.equal(await number(4).evaluate(el=>el.classList.contains('is-retry')),true);// 9.4.47: the fields fill in order, so the number after (3) cannot come first
  await number(3).click();assert.equal((await target(0).innerText()).trim(),'?');assert.equal((await target(1).innerText()).trim(),'?');assert.equal(await number(3).evaluate(el=>el.classList.contains('is-retry')),true,'«danach» before «davor» is a retry');
  await number(1).click();assert.equal((await target(0).innerText()).trim(),'1');
  assert.equal(await number(3).evaluate(el=>el.classList.contains('is-retry')),false,'filling «davor» clears the ring: 3 can be the number after');assert.equal(await number(4).evaluate(el=>el.classList.contains('is-retry')),false);
  await number(3).click();assert.equal((await target(1).innerText()).trim(),'3');assert.equal(await page.evaluate(()=>FK.puzzleReview.status('neighbours','neighbours/2-both').status),'approved');
  await preview('compare','compare/1-1');assert.equal(await active().locator('.puzzle-compare small').count(),0);
  await preview('treasure','treasure/0-1');
  await active().getByRole('button',{name:'Ich habe sie mir gemerkt',exact:true}).click();assert.equal(await active().locator('.puzzle-look-again').count(),0);
  const sizes=await active().evaluate(root=>[root.querySelector('.puzzle-treasures .puzzle-picture'),root.querySelector('.puzzle-answer .puzzle-picture')].map(n=>{const r=n.getBoundingClientRect();return [r.width,r.height];}));assert.deepEqual(sizes[0],sizes[1]);
  assert.equal(await active().evaluate(root=>{const shown=new Set([...root.querySelectorAll('.puzzle-treasures [data-subject]')].map(n=>n.dataset.subject));return [...root.querySelectorAll('.puzzle-answer [data-subject]')].every(n=>!shown.has(n.dataset.subject));}),true);
  await page.screenshot({path:out+'/treasure-'+width+'.png'});
  await preview('mirror','mirror/grid-146');await active().locator('button[data-cell="0"]').click();const leaves=await active().evaluate(root=>[root.querySelector('.puzzle-mirror-grid:first-child .filled .wa-illustration'),root.querySelector('.puzzle-mirror-grid:last-child .filled .wa-illustration')].map(n=>{const r=n.getBoundingClientRect();return {width:r.width,height:r.height,image:getComputedStyle(n).backgroundImage,position:n.style.backgroundPosition};}));await page.screenshot({path:out+'/mirror-'+width+'.png'});assert.ok(leaves.every(n=>n.width>30&&n.height>30),JSON.stringify(leaves));assert.equal(leaves[0].image,leaves[1].image);assert.equal(leaves[0].position,leaves[1].position);await page.screenshot({path:out+'/mirror-'+width+'.png'});
  await preview('friends-badger','friends-hedgehog/riddle-23');assert.equal(await active().locator('.puzzle-answer').count(),3);assert.equal(await active().locator('[data-subject="forest-marten"]').count(),1);await page.screenshot({path:out+'/hedgehog-'+width+'.png'});
  await preview('picnic','picnic/2-2');const bank=()=>active().locator('.puzzle-picnic-bank .puzzle-picnic-berry').first(),place=i=>active().locator('.puzzle-picnic-place').nth(i),berry=i=>place(i).locator('.puzzle-picnic-berry').first();
  await drag(bank(),place(0),mode);assert.deepEqual(await counts(),[1,0]);await drag(berry(0),place(1),mode);assert.deepEqual(await counts(),[0,1]);await drag(berry(1),active().locator('.puzzle-picnic-bank'),mode);assert.deepEqual(await counts(),[0,0]);
  await drag(bank(),place(0),'touch',true);assert.deepEqual(await counts(),[0,0],'cancel never moves a berry');await drag(bank(),active().locator('.puzzle-prompt'),mode);assert.deepEqual(await counts(),[0,0],'dropping outside a destination changes nothing');
  await active().getByRole('button',{name:'Prüfen',exact:true}).click();assert.equal(await active().locator('.puzzle-picnic-place.is-retry').count(),2,'an early check marks the friends');for(const i of [0,0,1,1])await drag(bank(),place(i),mode);assert.equal(await active().locator('.is-retry').count(),0,'the marks go with the next berry');assert.deepEqual(await counts(),[2,2],'one berry per gesture');assert.equal(await active().locator('.puzzle-picnic-friends.is-correct').count(),0,'sharing waits for the check button');await active().getByRole('button',{name:'Prüfen',exact:true}).click();assert.equal(await page.evaluate(()=>FK.puzzleReview.status('picnic','picnic/2-2').status),'approved');assert.equal(await active().locator('.puzzle-picnic-friends.is-correct').count(),1,'the shared green success mark');assert.equal(await active().locator('.puzzle-group-result').isVisible(),false,'no «Das passt!» text (unified success, 9.4.41)');await page.screenshot({path:out+'/picnic-'+width+'.png'});
  // 22 Nov: the row never moves; 25 Nov: numbers are tapped and jump to their place.
  await preview('neighbours','neighbours/5-both');const nRow=()=>active().locator('.puzzle-neighbours').boundingBox(),nTile=v=>active().locator('.puzzle-neighbour-tile[data-answer="'+v+'"]'),nSlot=i=>active().locator('[data-neighbour-slot="'+i+'"]');
  const row0=await nRow();await nTile(3).click();assert.equal(await nTile(3).evaluate(el=>el.classList.contains('is-retry')),true,'a wrong number gets the usual retry ring');assert.equal(await nSlot(0).textContent(),'?');assert.equal(await nSlot(1).textContent(),'?');
  await nTile(4).click();assert.equal(await nSlot(0).textContent(),'4','a tapped number jumps to its place');assert.equal(await nTile(4).isVisible(),false,'a placed number leaves the choices');assert.equal(await nTile(3).isVisible(),true);await nTile(6).click();assert.equal(await page.evaluate(()=>FK.puzzleReview.status('neighbours','neighbours/5-both').status),'approved');assert.deepEqual(await nRow(),row0,'the number row stays in place');
  await page.screenshot({path:out+'/neighbours-'+width+'.png'});
  await preview('treasure','treasure/0-0');const tBoxes=async()=>[await active().locator('.puzzle-treasures').boundingBox(),await active().locator('.puzzle-answers').boundingBox()];
  const memo=await tBoxes();await active().locator('.puzzle-memory-ready').click();assert.equal(await active().locator('.puzzle-answer').count(),3);assert.deepEqual(await tBoxes(),memo,'the remembered row and the answer row keep their size and place');
 }
 // Keyboard alternatives use the same placement operations.
 await preview('picnic','picnic/2-1');for(const i of [0,1]){await active().locator('.puzzle-picnic-bank .puzzle-picnic-berry').first().focus();await page.keyboard.press('Enter');await active().locator('.puzzle-picnic-friend').nth(i).focus();await page.keyboard.press('Enter');}await active().getByRole('button',{name:'Prüfen',exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>FK.puzzleReview.status('picnic','picnic/2-1').status),'approved');
 // A child's partial placements use the existing save fields and survive a fresh page.
 await page.evaluate(()=>{
  const id='picnic',C=FK.puzzleCatalogue,pool=C.iterations(id),first=pool.find(it=>it.id==='picnic/2-2'),items=C.prepare([first,...pool.filter(it=>it.id!==first.id).slice(0,4)],1);
  FK.puzzleRounds.save({id,seed:1,round:0,solved:false,work:{},catalogueRevision:C.puzzleRevision(id),iterationIds:items.map(it=>it.id),questions:items.map(it=>it.question)});
  window.savedChildEvents=[];FK.friends={record:(event,data)=>savedChildEvents.push({event,...data}),mail:()=>({host:'owl'}),flushLog(){}};
  FK.friendsLibrary.canPlay=()=>true;FK.puzzleReview.ready=()=>true;FK.go('puzzle',{game:id});
 });
 await drag(active().locator('.puzzle-picnic-bank .puzzle-picnic-berry').first(),active().locator('.puzzle-picnic-place').first(),'touch');assert.deepEqual(await counts(),[1,0]);
 const moves=await page.evaluate(()=>savedChildEvents.filter(e=>e.event==='puzzle_action'&&e.action==='place'));assert.equal(moves.length,1);assert.equal(moves[0].subject,'berry');assert.equal(moves[0].from,'bank');assert.equal(moves[0].to,0);assert.deepEqual(moves[0].counts,[1,0]);assert.equal(moves[0].inputMethod,'touch');
 await page.reload();await page.waitForFunction(()=>!!window.FK?.puzzleRounds);assert.deepEqual(await page.evaluate(()=>FK.puzzleRounds.start('picnic').work.plates),[1,0]);
 assert.equal(await page.evaluate(()=>FK.friendsLibrary.catalogue().some(g=>['double','shapes','survey'].includes(g.id))),false);assert.deepEqual(errors,[]);await context.close();console.log('PASS latest feedback at phone/tablet sizes: native mouse/touch drag/drop, rejected drops, cancellation, keyboard, saved partial work, quantities, controls, matching pictures and retired puzzles.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
