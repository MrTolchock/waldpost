/* Sicherung in the parent settings: a real download, a real file restore after the storage was cleared, refused files. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000',shots=process.env.FARBTUPF_SHOTS||'/tmp/backup';fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce',acceptDownloads:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
  await context.route(u=>!u.toString().startsWith(base),r=>r.abort());
  const ready=()=>page.waitForFunction(()=>!!window.FK?.friends&&FK.current()==='friends'),card=page.locator('.ff-backup-settings');
  const settings=async()=>{await page.evaluate(()=>FK.go('settings'));await card.waitFor();await card.scrollIntoViewIfNeeded();};
  const saves=()=>page.evaluate(()=>['farbtupf.friends.v1','farbtupf.puzzles.v1','farbtupf.ratings.v1'].map(k=>localStorage.getItem(k)));
  await page.goto(base+'/?software=1');await ready();
  await page.evaluate(()=>{localStorage.setItem('farbtupf.github-review-session.v1','"secret-token"');FK.puzzleRating.seed();const it=FK.puzzleCatalogue.iterations('add')[20];for(let i=0;i<6;i++)FK.puzzleRating.record('add',it.id,{correct:true,ms:5000});FK.puzzleRounds.start('add');});
  await settings();assert.match(await card.locator('.ff-backup-last').textContent(),/Noch keine Sicherung/);await page.evaluate(()=>document.fonts.ready);await card.screenshot({path:shots+'/card.png'});
  const before=await saves();assert.ok(before.every(Boolean));
  const [download]=await Promise.all([page.waitForEvent('download'),card.getByRole('button',{name:'Sicherung speichern',exact:true}).click()]);
  assert.match(download.suggestedFilename(),/^waldpost-sicherung-\d{4}-\d\d-\d\d\.json$/);const path=shots+'/sicherung.json';await download.saveAs(path);
  assert.doesNotMatch(fs.readFileSync(path,'utf8'),/secret-token/);await page.waitForFunction(()=>/Letzte Sicherung/.test(document.querySelector('.ff-backup-last').textContent));await card.screenshot({path:shots+'/saved.png'});
  // The website data is deleted: a fresh game without ratings.
  await page.goto('about:blank');await page.goto(base+'/404-none').catch(()=>{});await page.evaluate(()=>localStorage.clear());await page.goto(base+'/?software=1');await ready();
  assert.equal(await page.evaluate(()=>FK.puzzleRating.summary('add').played),0);await settings();
  const file=page.getByLabel('Sicherungsdatei wählen',{exact:true}),status=card.locator('[role=status]');
  await file.setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"events":[]}')});await page.waitForFunction(()=>/keine Waldpost-Sicherung/.test(document.querySelector('.ff-backup-settings [role=status]').textContent));
  const dialog=page.locator('.modal');
  const present=await saves();await file.setInputFiles(path);await dialog.waitFor();await dialog.getByRole('button',{name:'Abbrechen',exact:true}).click();await dialog.waitFor({state:'detached'});assert.deepEqual(await saves(),present,'cancel changes nothing');
  await file.setInputFiles(path);await dialog.waitFor();await page.waitForTimeout(500);await page.screenshot({path:shots+'/confirm.png'});
  await Promise.all([page.waitForEvent('load'),dialog.getByRole('button',{name:'Laden',exact:true}).click()]);await ready();
  const after=await saves();assert.equal(after[1],before[1]);assert.equal(after[2],before[2]);assert.deepEqual(JSON.parse(after[0]).mail,JSON.parse(before[0]).mail);
  assert.equal(await page.evaluate(()=>FK.puzzleRating.summary('add').played),6);await settings();assert.equal(await status.textContent(),'Die Sicherung ist geladen.');assert.match(await card.locator('.ff-backup-last').textContent(),/Letzte Sicherung/);await card.screenshot({path:shots+'/restored.png'});
  assert.equal(await page.evaluate(()=>document.querySelector('.screen:not([hidden]) .scroll').scrollWidth>document.querySelector('.screen:not([hidden]) .scroll').clientWidth+2),false);
  assert.deepEqual(errors,[]);console.log('PASS Sicherung: download without sign-in, refused foreign file, cancel, restore after cleared website data, exact progress.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
