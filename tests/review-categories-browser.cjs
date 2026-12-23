/* Rätsel-Prüfung by Lernpfad (22 Dec 2026): categories, steps from easy to hard side by side, no Stufe numbers. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',shots=process.env.FARBTUPF_SHOTS||'/tmp/review-categories';fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:1080,height:810},deviceScaleFactor:2,reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
  await context.route(u=>!u.toString().startsWith(base),r=>r.abort());
  await page.goto(base+'/?software=1&dev=1');await page.waitForFunction(()=>!!window.FK?.friends&&FK.current()==='friends');
  await page.evaluate(()=>{const V=FK.puzzleReview;for(const id of ['count','picnic','friends-bird'])for(const it of FK.puzzleCatalogue.iterations(id)){V.seen(id,it.id);V.decide(id,it.id,'approved');}FK.go('puzzle-review');});
  await page.locator('.gate-task').waitFor();const [a,b]=(await page.locator('.gate-task').textContent()).match(/\d+/g).map(Number);await page.locator('.gate-input').fill(String(a*b));await page.locator('.gate-submit').click();
  const root=page.locator('.screen:not([hidden])');await root.locator('.review-puzzle').first().waitFor();await page.evaluate(()=>document.fonts.ready);
  const plain=async where=>assert.doesNotMatch(await root.innerText(),/(Stufe|Merkstufe|Rating) \d|\b[12]\.[1-4]\b/,where+' shows no Stufe number');
  const fits=async where=>assert.deepEqual(await root.evaluate(e=>[...e.querySelectorAll('.review-body *')].filter(n=>n.getClientRects().length&&(n.getBoundingClientRect().right>innerWidth+1||n.matches('button')&&n.scrollWidth>n.clientWidth+2)).map(n=>n.className)),[],where+' fits');
  const shot=async name=>{await page.waitForTimeout(150);await page.screenshot({path:shots+'/'+name+'.png'});};
  const top=sel=>root.locator(sel).evaluate(e=>e.scrollIntoView({block:'start'}));
  assert.equal(await root.locator('.review-puzzle').count(),19);assert.deepEqual(await root.locator('.review-category').evaluateAll(n=>n.map(e=>e.dataset.category)),['zahlen','formen','lesen','merken']);await plain('overview');
  const seen=await root.locator('.review-puzzle').evaluateAll(n=>n.map(e=>e.dataset.puzzle));assert.equal(new Set(seen).size,19,'every Rätsel stands in exactly one category');
  assert.deepEqual(await root.locator('.review-category[data-category=lesen] .review-puzzle').evaluateAll(n=>n.map(e=>e.dataset.puzzle)),['friends-bird','syllable','vowels','read-puzzle','friends-badger'],'from sounds to sentences');
  for(const [device,width,height]of [['tablet',1080,810],['phone',390,844],['phone320',320,640]]){
   await page.setViewportSize({width,height});await fits(device+' overview');await top('.review-categories');await shot('overview-'+device);
   for(const name of ['Zahlen','Merken']){await root.locator('.review-categories').getByRole('button',{name,exact:true}).click();assert.equal(await root.locator('.review-category').count(),1);assert.notEqual(await root.locator('.review-categories [aria-pressed=true]').evaluate(e=>getComputedStyle(e).backgroundColor),await root.locator('.review-categories [aria-pressed=false]').first().evaluate(e=>getComputedStyle(e).backgroundColor),'the chosen category is visible');await plain(name);await fits(device+' '+name);if(name[0]==='Z'){await top('.review-categories');await shot('zahlen-'+device);}}
   await root.locator('.review-categories').getByRole('button',{name:'Zahlen',exact:true}).click();
   await root.getByRole('button',{name:'Mengen addieren: Plus bis 20 mit Zehnerübergang',exact:true}).click();
   assert.equal(await root.locator('.review-iterations li').count(),36,'only the Aufgaben of the chosen step');await plain('Rätsel');await fits(device+' Rätsel');await shot('step-'+device);
   await root.locator('.review-level').scrollIntoViewIfNeeded();await shot('raetsel-'+device);
   await root.locator('.review-step-filter').getByRole('button',{name:'Alle Schritte',exact:true}).click();assert.equal(await root.locator('.review-iterations li').count(),126);
   await root.locator('.btn-back').click();assert.equal(await root.locator('.review-category').count(),1,'back keeps the category');
   await root.locator('.review-categories').getByRole('button',{name:'Alle',exact:true}).click();
  }
  assert.deepEqual(errors,[]);console.log('PASS Rätsel-Prüfung: four categories, steps side by side, step filter, no Stufe numbers, tablet and phones.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
