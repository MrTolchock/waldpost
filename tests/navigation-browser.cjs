/* Back buttons always lead out again: den → settings → puzzle review → a puzzle and back, several times,
   must end in the game, never in a loop between settings and the review. */
const {gate:passGate}=require('./parents-support.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),{installRemote,releaseAll}=require('./review-repository-support.cjs');
const BASE=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});const remote=await installRemote(context);const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
  await page.goto(BASE+'/?software=1&dev=1');await page.waitForFunction(()=>window.FK?.friendsView&&FK.current()==='friends',null,{timeout:120000});await releaseAll(page,remote);
  const current=()=>page.evaluate(()=>FK.current()),gameCount=await page.evaluate(()=>FK.friendsLibrary.catalogue().length);
  const appearance=button=>button.evaluate(n=>{const s=getComputedStyle(n),icon=n.querySelector('[data-hud="back"]'),i=icon&&getComputedStyle(icon);return {width:s.width,height:s.height,background:s.background,border:s.border,borderRadius:s.borderRadius,boxShadow:s.boxShadow,icon:i&&{width:i.width,height:i.height,image:i.backgroundImage,position:i.backgroundPosition,filter:i.filter}};});
  // The den has no toolbar letter and no door at the start: the letter through the flap is the way out.
  assert.equal(await page.getByRole('button',{name:'Einladungsbrief öffnen',exact:true}).count(),0);assert.equal(await page.getByRole('button',{name:'Nach draussen',exact:true}).count(),0);
  const toolbarFrame=await appearance(page.locator('.ff-nav').getByRole('button',{name:'Für Eltern',exact:true}));
  await page.getByRole('button',{name:'Brief öffnen',exact:true}).click();
  await page.getByRole('button',{name:'Zum Freund gehen',exact:true}).click();
  await page.getByRole('button',{name:'Bildkarte',exact:true}).click();await page.locator('.ff-map-storybook').waitFor();assert.equal(await page.locator('.ff-map-card .ff-card-top').count(),0);assert.equal(await page.locator('.ff-map [data-place]').evaluateAll(nodes=>nodes.every(n=>!n.textContent.trim()&&!n.hasAttribute('title')&&n.getAttribute('aria-label'))),true,'map has picture-only pins with accessible names');await page.keyboard.press('Escape');await page.waitForFunction(()=>document.querySelector('.ff-overlay').hidden);let reference;
  const checked=[];
  const back=async()=>{const button=page.locator('.screen:not([hidden]) .btn-back').first();assert.deepEqual(await appearance(button),reference,'same drawn arrow and frame in '+await current());checked.push(await current());await button.click();await page.waitForTimeout(250);};
  const gate=async()=>{await passGate(page);};
  let solved=false;   // one calculation opens the parents' area for a while, renewed here because the suite is slow (js/core/adult.js)
  const tab=id=>page.locator('.pa-rail [data-tab='+id+']').click();
  // «Fertig» leads to «Wer spielt?»; the same player goes straight back to the forest.
  const finish=async()=>{await page.getByRole('button',{name:'Fertig',exact:true}).click();await page.waitForFunction(()=>FK.current()==='players');await page.locator('[data-player=child]').click();await page.waitForFunction(()=>FK.current()==='friends');};
  const settings=async()=>{if(solved)await page.evaluate(()=>FK.adult.unlock());await page.getByRole('button',{name:'Für Eltern',exact:true}).first().click();if(!solved){await gate();solved=true;}await page.waitForFunction(()=>FK.current()==='settings');assert.equal(await page.locator('.pa-rail [aria-current=page]').getAttribute('aria-label'),'Neue Runde','the lock always opens the new round');if(!reference){await tab('app');await page.getByRole('button',{name:'Ansehen',exact:true}).click();await page.waitForFunction(()=>FK.current()==='audio-credits');reference=await appearance(page.locator('.screen:not([hidden]) .btn-back'));for(const property of ['background','border','borderRadius','boxShadow'])assert.equal(toolbarFrame[property],reference[property],property+' matches between game and menu');assert.ok(parseFloat(reference.width)>=48);assert.match(reference.icon.image,/assets\/interface\/navigation-back.webp/);assert.equal(reference.icon.filter,'none');await page.locator('.screen:not([hidden]) .btn-back').click();await page.waitForFunction(()=>FK.current()==='settings');}};
  for(let round=0;round<2;round++){
   await settings();assert.equal(await page.getByLabel('Stimme zum Vorlesen',{exact:true}).count(),0);assert.equal(await page.locator('.screen:not([hidden]) .review-connection').count(),0);
   await tab('app');await page.getByRole('button',{name:'Ansehen',exact:true}).click();await page.waitForFunction(()=>FK.current()==='audio-credits');await page.getByRole('heading',{name:'Feldaufnahmen',exact:true}).waitFor();await back();assert.equal(await current(),'settings');
   // into the review and back, twice, then into a puzzle preview from the review and back
   await tab('raetsel');for(let k=0;k<2;k++){await page.getByRole('button',{name:"Rätsel-Prüfung",exact:true}).click();await page.waitForFunction(()=>FK.current()==='puzzle-review');await back();assert.equal(await current(),'settings','review back → settings');}
   await page.getByRole('button',{name:"Rätsel-Prüfung",exact:true}).click();await page.waitForFunction(()=>FK.current()==='puzzle-review');
   assert.equal(await page.locator('.review-puzzle').count(),gameCount);assert.equal(await page.getByRole('button',{name:"Alle Rätsel",exact:true}).count(),0);
   const id=round===0?'friends-bird':'syllable',it=await page.evaluate(id=>FK.puzzleCatalogue.iterations(id)[0].id,id);
   await page.locator('button[data-puzzle="'+id+'"]').click();assert.equal(await page.locator('.screen:not([hidden]) .review-connection').count(),0);assert.ok((await page.locator('.review-competence').innerText()).includes('Das Kind'));
   assert.ok(await page.evaluate(([id,it])=>FK.puzzleReview.preview(id,it),[id,it]),'preview opens');await page.waitForTimeout(400);assert.notEqual(await current(),'puzzle-review');
   await back();assert.equal(await current(),'puzzle-review','puzzle back → review');
   await back();assert.equal(await current(),'puzzle-review','selected puzzle back → all puzzles');assert.equal(await page.locator('.review-puzzle').count(),gameCount);
   await back();assert.equal(await current(),'settings','review back → settings');
   await finish();
  }
  await settings();await tab('raetsel');await page.getByRole('button',{name:"Rätsel-Galerie",exact:true}).click();await page.waitForFunction(()=>FK.current()==='puzzle-gallery');await back();assert.equal(await current(),'settings');await finish();
  // the plain way: settings and straight back
  await settings();await finish();
  await page.setViewportSize({width:390,height:844});await settings();await tab('app');await page.getByRole('button',{name:'Ansehen',exact:true}).click();const mobile=page.locator('.screen:not([hidden]) .btn-back');assert.deepEqual(await appearance(mobile),reference);await mobile.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>FK.current()==='settings');await finish();
  if(process.env.FARBTUPF_SHOTS){fs.mkdirSync(process.env.FARBTUPF_SHOTS,{recursive:true});fs.writeFileSync(process.env.FARBTUPF_SHOTS+'/navigation-report.json',JSON.stringify({reference,checkedScreens:[...new Set(checked)],phone:true,keyboard:true},null,2)+'\n');}
  assert.deepEqual(errors,[]);console.log('PASS: map closes with Escape; Settings, gallery, review, puzzle and audio credit backs share the same arrow/frame without loops; phone and keyboard navigation work.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
