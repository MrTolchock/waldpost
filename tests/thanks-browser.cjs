/* A friend's thank-you after its Rätsel (js/friends/thanks/): it begins by itself, has the picture to itself, ends by itself or
   with the round arrow, leaves nothing behind, and the letters go on exactly as without it. The page's clock is stepped by
   hand, so that a slow machine sees the same as a fast one. */
'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await (await browser.newContext({viewport:{width:300,height:460},serviceWorkers:'block'})).newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/?software=1&thanks=1&dev=1');await page.waitForFunction(()=>window.FK?.friendsView&&FK.current()==='friends'&&FK.friendsThanks,null,{timeout:90000});
 await page.evaluate(async()=>{
  const wait=ms=>new Promise(r=>setTimeout(r,ms));let t=performance.now();const queue=[];window.go=ms=>{t+=ms;for(const f of queue.splice(0))f(t);};performance.now=()=>t;window.requestAnimationFrame=f=>queue.push(f);await wait(200);
  if(FK.puzzleReview)FK.puzzleReview.ready=()=>true;FK.friends.retarget();FK.friendsStartSession(2);
  window.begun=async()=>{for(let i=0;i<300&&!FK.friendsThanks.on;i++)await wait(100);while(FK.friendsThanks.covered)go(33);};
  /** Steps until the thank-you is over; `leave`: the round arrow after that many seconds. */
  window.over=async leave=>{let s=0,n=0;while(FK.friendsThanks.on&&s<120){go(66);s+=.066;if(++n%30===0)await wait(0);const arrow=document.querySelector('.ff-thanks-leave');if(leave&&s>leave&&!arrow.hidden)arrow.click();}return s;};
  window.seen=()=>({phase:FK.friends.mail().phase,on:!!FK.friendsThanks.on,stage:!!FK.friendsForest.stage,target:FK.friendsView().mailTarget,menu:getComputedStyle(document.querySelector('.ff-nav')).visibility,shown:!document.querySelector('.ff-thanks').hidden,spots:document.querySelectorAll('.ff-hotspot').length});
 });
 // As she plays: she stands before the friend of her letter, taps him, solves the last Aufgabe of the round, and the celebration
 // leads back (`back`: her arrow does, before the celebration is over). FK.friendsPuzzleCompleted alone would not show whether a
 // thank-you comes: the Rätsel itself has noted the letter as done by then (12.4.5 thanked nobody).
 const play=(leave,back)=>page.evaluate(async([leave,back])=>{
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async(what,f)=>{for(let i=0;i<200;i++){if(f())return;await wait(50);}throw Error('waited in vain: '+what);};
  FK.friends.openLetter();if(FK.friendsView().area!=='forest')FK.friendsPuzzleCompleted('nobody');const id=FK.friends.mail().host,{places}=await import('./js/friends/world.js'),R=FK.puzzleRounds,start=R.start;
  R.start=game=>{const s=start(game);if(s.round<s.questions.length-1){s.round=s.questions.length-1;s.solved=true;R.save(s);}return s;};
  FK.friendsForest.teleport(places[id].x,places[id].z);FK.friendsStartRound(id);await until(id+' opens a Rätsel',()=>FK.current()!=='friends');await until('celebration',()=>document.querySelector('.screen:not([hidden]) .puzzle-completion'));R.start=start;
  if(back)document.querySelector('.screen:not([hidden]) .btn-back').click();
  await begun();const during=seen(),before=JSON.stringify(FK.friends.get().world),seconds=await over(leave),after=seen();return {id,during,seconds,after,before};},[leave,back]);
 // the first letter: she leaves with the arrow; the letter was done before, and the postman comes with the next one
 const first=await play(2);assert.deepEqual({...first.during,target:null},{phase:'to-mailman',on:true,stage:true,target:null,menu:'hidden',shown:true,spots:0});assert.equal(first.during.target,null,'no arrow leads away from the scene');
 assert.ok(first.seconds<5,'the arrow leaves at once');assert.equal(first.after.phase,'to-mailman');assert.equal(first.after.target,'mailman');assert.equal(first.after.menu,'visible');assert.ok(!first.after.stage&&!first.after.shown&&first.after.spots>0);
 // the last letter: she taps the way back during the celebration and is thanked all the same; nobody touches anything, and it ends by itself; then the way home
 const last=await play(0,true);assert.equal(last.after.phase,'return-home');assert.equal(last.after.target,'home');assert.ok(last.seconds>15&&last.seconds<100,last.id+' ended after '+last.seconds);assert.ok(!last.after.stage);
 // every friend's scene begins and can be left, and Fuchs stands where a way leads on
 for(const [id] of await page.evaluate(async()=>Object.entries((await import('./js/friends/thanks/friends.js')).THANKS))){
  const r=await page.evaluate(async id=>{const forest=FK.friendsForest,count=forest.scene.children.length;await FK.friendsThanks.start(id,{cue(){},done(){window.ended=id;}});await begun();for(let i=0;i<45;i++)go(33);const on=FK.friendsForest.stage!=null&&FK.friendsThanks.on;await over(.1);const from={...forest.position};forest.route('home');for(let i=0;i<60;i++)go(33);
   return {on,ended:window.ended,hold:!!forest.stage,walked:Math.hypot(forest.position.x-from.x,forest.position.z-from.z),more:forest.scene.children.length-count};},id);
  assert.equal(r.on,true,id+' plays');assert.equal(r.ended,id);assert.ok(!r.hold);assert.ok(r.walked>1,id+': Fuchs can walk on afterwards ('+r.walked.toFixed(1)+' m)');
 }
 // Fuchs flows from standing into walking and back: his head never jumps from one picture to the next (13 review: 18 cm of his own height; now 8)
 const jerk=await page.evaluate(async()=>{const T=FK.friendsThanks,F=FK.friendsForest,at=()=>{const {group,parts:{head:h}}=F.foxRig;h.updateWorldMatrix(true,false);return group.worldToLocal(h.getWorldPosition(h.position.clone())).toArray();};await T.start('beaver',{cue(){},done(){}});await begun();
  let most=0,walked=0,was=null,kept=null;for(let i=0;i<900&&T.on&&walked<40;i++){go(33);if(i%60===0)await new Promise(r=>setTimeout(r));const s=T.scenes.sign;if(s)T.scenes.press(s.x,s.y);const now=at(),fox=F.stage.fox,on=!!fox.state.moving;if(on)walked++;if(kept!==null&&(on||kept))most=Math.max(most,Math.hypot(...now.map((v,k)=>v-was[k])));was=now;kept=on;}
  T.leave();return {most,walked};});
 assert.ok(jerk.walked>=40,'Fuchs walks to the bridge');assert.ok(jerk.most<.13,'his head jumps '+(jerk.most*100).toFixed(0)+' cm');
 // going home in the middle of it ends it without a word
 const home=await page.evaluate(async()=>{await FK.friendsThanks.start('mouse',{cue(){},done(){window.ended='never';}});await begun();FK.friendsStartSession(1);go(33);return {on:FK.friendsThanks.on,area:FK.friendsView().area,ended:window.ended,stage:!!FK.friendsForest.stage};});
 assert.deepEqual(home,{on:false,area:'den',ended:'bird',stage:false});
 assert.deepEqual(errors,[]);await browser.close();console.log('Thank-yous: played, left early, ended by themselves, and the letters went on.');
})().catch(error=>{console.error(error);process.exit(1);});
