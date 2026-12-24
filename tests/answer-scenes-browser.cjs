/* Version 13 with its real movement (the other suites use reduced motion): answers play out in the picture, the child checks
   a friend, touches help and leave nothing behind, and Fuchs dreams of the round at bedtime. */
const {gate}=require('./parents-support.cjs'),{installRemote}=require('./review-repository-support.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright'),assert=require('node:assert/strict');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
// Most scenes last one to three seconds. After a wrong verdict the Igel counts his ladybirds again, slowly; she may cut in at any time.
const longest=name=>name.startsWith('count/check')?12000:6000,times={};
const GAMES=[['count','rocket','treasure'],['add','subtract','compare'],['friends-ibex','friends-beaver','vowels'],['friends-badger']];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[];
 // The real Rätsel in the review, without the forest.
 async function review(size={width:1080,height:810}) {
  const context=await browser.newContext({viewport:size,hasTouch:true}),page=await context.newPage();page.setDefaultTimeout(30000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/scene|stage|TypeError|ReferenceError/i.test(m.text()))errors.push(m.text());});
  await installRemote(context);await context.route('**/js/friends/game.js',r=>r.fulfill({contentType:'application/javascript',body:'// The Rätsel alone.'}));
  await page.goto(base+'/?screen=puzzle-review&software=1');await page.waitForFunction(()=>!!window.FK?.puzzleReview&&!!document.querySelector('.gate-task'));await gate(page);await page.waitForFunction(()=>FK.current()==='puzzle-review');
  await page.evaluate(()=>FK.settings.set('sound',false));
  const active=page.locator('.screen:not([hidden])'),paper=active.locator('.puzzle-paper');
  const t={page,active,paper,
   answer:value=>paper.locator('[data-answer='+JSON.stringify(String(value))+']'),
   async show(game,id){await page.evaluate(({game,id})=>FK.puzzleReview.preview(game,id),{game,id});await paper.locator('.puzzle-scene').waitFor();await page.evaluate(()=>FK.puzzleScenes.ready);await page.waitForTimeout(120);},
   // The whole page as it stands, apart from the mark of the wrong answer, what the friend says and what the screen reader hears.
   look:()=>paper.evaluate(node=>{const c=node.cloneNode(true);c.querySelectorAll('[role=status],[aria-live],.puzzle-says').forEach(n=>{n.textContent='';});for(const n of c.querySelectorAll('*')){n.classList.remove('is-retry');for(const a of ['class','style'])if(!n.getAttribute(a))n.removeAttribute(a);}return c.innerHTML;}),
   // Plays one answer: it has a scene, ends in the common feedback and does not take long.
   async plays(node,mark,name){const t0=Date.now();await node.click();assert.equal(await page.locator('.puzzle-stage').count(),1,name+' plays out in the picture');await paper.locator(mark).first().waitFor();const ms=Date.now()-t0;assert.ok(ms<longest(name),name+' takes '+ms+' ms');times[name]=ms;},
   gone:name=>page.waitForFunction(()=>!document.querySelector('.puzzle-stage'),null,{timeout:2000}).catch(()=>assert.fail(name+' leaves its stage behind'))};
  return t;
 }
 async function games(list) {
  const t=await review(),{page,paper}=t;let played=0;
  for(const game of list){
   const pool=await page.evaluate(id=>{const kinds={};for(const it of FK.puzzleCatalogue.iterations(id))(kinds[it.question.kind]??=[]).push(it);return Object.values(kinds).flatMap(all=>[all[0],all.at(-1)]);},game);
   for(const {id,question:q} of pool){
    await t.show(game,id);
    if(q.kind==='treasure')await paper.getByRole('button',{name:'Ich habe sie mir gemerkt',exact:true}).click();
    if(q.kind==='judge'){
     // She sets out ladybirds, the Igel counts them; then she says whether he was right.
     for(let n=q.preset.length;n<q.min;n++)await paper.locator('.puzzle-places .is-free').first().click();
     await paper.getByRole('button',{name:'Igel, zähl!',exact:true}).click();await t.answer(q.answer).waitFor();await t.gone(id);
    }
    if(q.kind==='correct'){
     const other=q.text.match(/\p{L}+/gu).find(w=>w!==q.wrong),before=await t.look();
     await t.plays(paper.locator('.puzzle-word[data-word="'+other+'"]').first(),'.is-retry',id+' a word that is right');await t.gone(id);assert.equal(await t.look(),before,id+' stands as before');
     await paper.locator('.puzzle-word[data-word="'+q.wrong+'"]').click();await t.answer(q.answer).waitFor();await t.gone(id);
    }
    if(q.kind==='dam'){
     for(const v of q.answer.slice(0,-1))await t.answer(v).click();
     await t.plays(t.answer(q.answer.at(-1)),'.is-correct',id);
    }else{
     const wrong=q.kind==='judge'?(q.answer==='yes'?'no':'yes'):q.choices.map(c=>[c].flat()[0]).find(v=>v!==q.answer);   // a colour is [name, value]
     if(!(q.kind==='judge'&&q.answer==='yes')){   // a wrong «Stimmt nicht» asks for the ladybird instead
      const before=await t.look();await t.plays(t.answer(wrong),'.is-retry',id+' wrong');await t.gone(id+' wrong');assert.equal(await t.look(),before,id+' stands as before');
     }
     if(q.kind==='judge'&&q.answer==='no'){
      await t.answer('no').click();const cell=await paper.locator('.puzzle-places [data-cell]').evaluateAll(bugs=>{let said=0;for(const b of bugs){const tags=[...b.querySelectorAll('.puzzle-tag')].map(n=>Number(n.textContent));if(tags.length!==1||tags[0]!==said+1)return b.dataset.cell;said=tags[0];}});
      await t.plays(paper.locator('.puzzle-places [data-cell="'+cell+'"]'),'.is-correct',id);
     }else await t.plays(t.answer(q.answer),'.is-correct',id);
    }
    assert.equal(await page.evaluate(({game,id})=>FK.puzzleReview.status(game,id).status,{game,id}),'approved',id+' counts');played++;
   }
  }
  await page.context().close();return played;
 }
 // Nothing holds the child up: a second tap, a turned screen and leaving end a scene at once.
 async function interrupted() {
  const t=await review(),{page,paper,active}=t,wrong=q=>q.choices.filter(v=>v!==q.answer),find=id=>page.evaluate(id=>FK.puzzleCatalogue.iteration?.(id.split('/')[0],id)?.question||FK.puzzleCatalogue.iterations(id.split('/')[0]).find(it=>it.id===id).question,id);
  await t.show('add','add/12-2');const q=await find('add/12-2'),[one,two]=wrong(q),before=await t.look();
  await t.answer(one).click();await page.waitForTimeout(250);await t.answer(two).click();
  assert.equal(await page.locator('.puzzle-stage').count(),1,'only the last answer plays');assert.equal(await paper.locator('.is-chosen').getAttribute('data-answer'),String(two));
  await paper.locator('.is-retry').waitFor();assert.equal(await paper.locator('.is-retry').count(),1,'only the answer that has played gets its mark');await t.gone('second tap');assert.equal(await t.look(),before);
  await t.answer(one).click();await page.waitForTimeout(200);const t0=Date.now();await page.setViewportSize({width:810,height:1080});await paper.locator('[data-answer="'+one+'"].is-retry').waitFor();assert.ok(Date.now()-t0<900,'a turned screen ends in the common feedback');await t.gone('turned screen');assert.equal(await t.look(),before);
  await t.answer(two).click();await page.waitForTimeout(200);await active.locator('.btn-back').click();await page.waitForTimeout(300);assert.equal(await page.locator('.puzzle-stage').count(),0,'leaving takes the scene along');
  await t.show('add','add/12-2');assert.equal(await t.look(),before,'coming back finds the Aufgabe as it was');

  // Touches: a ring for each fish, gone with the next answer; syllables of a word; claps; tracks of the Reh. None is an answer.
  const fish=paper.locator('.puzzle-objects>.puzzle-picture'),touched=paper.locator('.is-touched');
  await fish.nth(0).tap();await fish.nth(3).tap();assert.equal(await touched.count(),2);await page.waitForTimeout(500);await fish.nth(0).tap();assert.equal(await touched.count(),1,'touched again, the ring goes');
  await t.answer(one).tap();assert.equal(await touched.count(),0,'an answer clears the marks');await paper.locator('.is-retry').waitFor();await t.gone('after touching');
  await t.show('friends-badger','friends-owl/sentence-2');await paper.locator('.puzzle-read-text').tap();await paper.locator('.puzzle-beat').first().waitFor();
  const beats=await paper.locator('.puzzle-beat').allTextContents();assert.deepEqual(beats,await page.evaluate(word=>FK.syllablesOf(word),beats.join('')),'the arcs are its syllables');
  await t.show('syllable',await page.evaluate(()=>FK.puzzleCatalogue.iterations('syllable')[0].id));for(let n=0;n<3;n++)await paper.locator('.puzzle-scene .puzzle-picture').first().tap();assert.equal(await paper.locator('.puzzle-beats>i').count(),3,'three claps');
  const plan=await page.evaluate(()=>FK.puzzleCatalogue.iterations('robot').find(it=>it.question.plan).id);await t.show('robot',plan);await paper.locator('.puzzle-route-cell:empty').first().tap();assert.equal(await paper.locator('.puzzle-track').count(),1);
  for(const [game,id] of [['add','add/12-2'],['friends-badger','friends-owl/sentence-2'],['robot',plan]])assert.equal(await page.evaluate(({game,id})=>FK.puzzleReview.status(game,id).status,{game,id}),'pending',id+' is not answered by a touch');
  await page.context().close();
 }
 // Bedtime in the real game: the round is over and saved while he dreams; the card comes in the dark or at once when skipped.
 async function bedtime(skip) {
  const context=await browser.newContext({viewport:{width:1080,height:810}}),page=await context.newPage();page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));await installRemote(context);
  const ready=()=>page.waitForFunction(()=>!!window.FK?.friends&&!!FK.friendsForest&&FK.current()==='friends');await page.goto(base+'/?software=1');await ready();
  await page.evaluate(()=>{
   const s=FK.friends.get();s.mail.phase='sleeping';s.mail.session.limit=s.mail.session.completed=2;localStorage.setItem(FK.friends.key,JSON.stringify(s));FK.settings.set('sound',false);
   FK.settings.set(FK.friendsLibrary.own('dream'),{letters:s.mail.session.id,list:[['fish','add'],['hedgehog','count']].map(([host,game])=>({host,q:FK.puzzleCatalogue.iterations(game)[0].question}))});
  });
  await page.reload();await ready();await page.locator('.puzzle-night.is-on').waitFor({state:'attached'});await page.waitForFunction(()=>FK.friends.mail().phase==='finished');assert.equal(await page.locator('.ff-session-end').count(),0,'he still dreams');
  if(skip)await page.getByRole('button',{name:'Animation überspringen',exact:true}).click();else await page.locator('.puzzle-dream .puzzle-actor').first().waitFor({state:'attached'});
  await page.locator('.ff-session-end').waitFor();assert.equal(await page.locator('.puzzle-dream').count(),0,'the dream is over');await context.close();
 }
 try{
  const [,...played]=await Promise.all([interrupted(),...GAMES.map(games)]);await Promise.all([bedtime(true),bedtime(false)]);
  assert.deepEqual(errors,[]);console.log('PASS '+played.reduce((a,b)=>a+b)+' Aufgaben of ten Rätsel play out right and wrong and leave the page as it was; second tap, turned screen and leaving end a scene; touches help and never answer; Fuchs dreams of the round, also skipped.');
  if(process.env.FARBTUPF_TIMES)console.log(Object.entries(times).sort((a,b)=>b[1]-a[1]).map(([name,ms])=>ms+' '+name).join('\n'));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
