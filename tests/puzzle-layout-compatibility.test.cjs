/* Preserve decisions only across the exact requested UI migration, never changed tasks/art. */
const test=require('node:test'),assert=require('node:assert/strict');
const proof=require('../tools/puzzle-layout-compatibility.json'),baselines=require('../tools/puzzle-review-baselines.json');
const {sameReviewPresentation}=require('../tools/puzzle-layout-compatibility.cjs'),{setup:setupCatalogue}=require('../tools/puzzle-catalogue.cjs');
// These checks are about the releases up to 9.4.47. Rätsel added later (Mengen abziehen, 5 Dec 2026) had no decisions then
// and are left out; they start unreviewed.
// Rätsel added on 21 Dec 2026 (Entwicklung 10.2.2) are left out the same way.
const R31=require('./review-changes-2026-12-21.cjs');
// Waage and Walduhr (28 Dec 2026, version 14) too, and Mengen addieren: with Mengen abziehen it became the pool of the Fisch
// (28 Dec 2026), played in another way, so all of its Aufgaben reopen (the last test below).
// The two of the Igel (29 Dec 2026) likewise: chestnuts in tens and the list packed from memory (the very last test).
const ADDED_LATER=new Set(['friends-badger','vowels','add','balance','clock','count','treasure',...R31.added]);
function setup(...args){const env=setupCatalogue(...args),L=env.FK.friendsLibrary;L.historic=()=>L.catalogue().filter(g=>!ADDED_LATER.has(g.id));return env;}
const {environment}=require('../tools/puzzle-environment.cjs'),{snapshotReader}=require('../tools/puzzle-review-build.cjs');
// Aufgaben changed or added on 23 November (9.4.33) reopen on purpose; all others keep every earlier decision.
// Aufgaben whose question changed with the unified layout (9.4.41) reopen too.
const R25=require('./review-changes-2026-11-24-reading.cjs'),R26=require('./review-changes-2026-11-25.cjs'),R27=require('./review-changes-2026-11-25-second.cjs'),R28=require('./review-changes-2026-11-25-third.cjs'),R29=require('./review-changes-2026-11-25-fourth.cjs'),R30=require('./review-changes-2026-11-25-fifth.cjs');
const R24=require('./review-changes-2026-11-24.cjs'),release40=baselines.releases.find(r=>r.commit===R24.commit);
// 9.4.42: one success look, neighbour card shape and narrow-phone grids (presentation only, every Aufgabe kept).
const release42=baselines.releases.find(r=>r.commit===R25.commit);
// 9.4.44: the release-review presentation fixes keep every Aufgabe of 9.4.43 whose content is unchanged.
const release43=baselines.releases.find(r=>r.commit===R26.commit);
// 9.4.45: rows of five for the fish keep every unchanged Aufgabe of 9.4.44.
const release44=baselines.releases.find(r=>r.commit===R27.commit);
// 9.4.46: three rhyme cards change; every other 9.4.45 Aufgabe is identical.
const release45=baselines.releases.find(r=>r.commit===R28.commit);
// 9.4.47: the round selection avoids repeated reading pictures; Mengen zählen is retired, Dachs and Zahlennachbarn reopen.
const release46=baselines.releases.find(r=>r.commit===R29.commit);
// 9.4.48: Zahlennachbarn clear earlier retry rings once a field is filled; only its Aufgaben change.
const release47=baselines.releases.find(r=>r.commit===R30.commit);
const release41=baselines.releases.find(r=>r.commit==='a05b3a838ae654f1a3b8b18cce37397bb3eb8988');
const R23=require('./review-changes-2026-11-23.cjs'),release32=baselines.releases.find(r=>r.commit==='9efa9ddd0b5ce64a0c625433ba483b3e5442248c'),release35=baselines.releases.find(r=>r.commit==='e4f4e7e566435cad7c26619466a712087a40e664'),release36=baselines.releases.find(r=>r.commit==='d369e95fb46421103b77ca71a96c3ccce378b757'),release37=baselines.releases.find(r=>r.commit==='18684545406bb5eb7932c0bce134bc99af069dbc'),release38=baselines.releases.find(r=>r.commit==='9a4009f94b7be863517fefb8e13510ad4332c078'),release39=baselines.releases.find(r=>r.commit==='01791c164c1f86ecc64599350577bc6467a57cc3');
// The bridges since Entwicklung 10.2.17 name releases after 9.4.48 (tools/puzzle-bridge.cjs); those revisions are exact
// successors and are not part of the checks about the older releases.
const lateStart=baselines.releases.indexOf(release47)+1,early=new Set(baselines.releases.slice(0,lateStart).flatMap(r=>[...Object.values(r.puzzles),...Object.values(r.iterations)].map(v=>v.revision)));
const LATE=new Set(baselines.releases.slice(lateStart).flatMap(r=>[...Object.values(r.puzzles),...Object.values(r.iterations)].map(v=>v.revision)).filter(r=>!early.has(r))),older=revisions=>[...revisions].filter(r=>!LATE.has(r));
// Compare against the last shared-clearing release and exercise every bridge
// against the current production catalogue.
const previous=environment({read:snapshotReader('61ef04562d6ac863a6816f494e3844539cb60758').read,review:false});
previous.execute('js/friends/puzzle-implementation.js');
const historicalCatalogue=previous.FK.puzzleCatalogue;
const reassigned=new Set(['count','add','compare','robot','rocket','picnic','sequence','treasure','neighbours','read-puzzle']);
const revised=new Set(['rocket','robot','sequence','treasure','neighbours','compare','friends-hedgehog','shape-match']);
// Capitalised first-letter gaps now offer capital distractors (9.4.24); only these three tasks and the vowels puzzle token reopen.
const capitalVowels=new Set(['vowels/word-2-0','vowels/word-8-0','vowels/word-21-0']);
test('terminology retains old decisions only for unchanged tasks',()=>{
 const baseline=baselines.releases.find(r=>r.commit===proof.migrations[0].baselineCommit),C=setup().FK.puzzleCatalogue;
 const affected=(id,it)=>(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id)))||R23.changed(it.id)||reassigned.has(id)||revised.has(id)||['robot','treasure','neighbours','read-puzzle','friends-ibex'].includes(id)||id==='picnic'&&it.question.friends===4||capitalVowels.has(it.id);
 for(const [id,p]of Object.entries(baseline.puzzles)){
  if(!C.puzzle(R25.owner(id)))continue;
  for(const it of R25.items(C,id)){
   const old=baseline.iterations[it.id];if(!old)continue;
   assert.equal(C.acceptsRevision(R25.owner(id),it.id,old.revision),!affected(id,it),it.id);
  }
 }
});
test('restoring picture proportions preserves reviews for every unchanged task',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit==='02b7c53f329805709adc2440e4f4b7abd23e00a7');
 assert.ok(migration,'exact picture-proportion correction is recorded');
 const baseline=baselines.releases.find(r=>r.commit===migration.baselineCommit),C=setup().FK.puzzleCatalogue;
 for(const [id,p]of Object.entries(baseline.puzzles)){
  assert.equal(C.acceptsRevision(id,null,p.revision),!reassigned.has(id)&&!revised.has(id)&&id!=='friends-ibex'&&id!=='vowels'&&!R23.puzzles.has(id)&&!R24.has(id)&&!(R25.puzzleChanged(id)||R26.puzzleChanged(id)||R27.puzzleChanged(id)||R28.puzzleChanged(id)||(R29.puzzleChanged(id)||R31.puzzleChanged(id))),id);
  for(const it of R25.items(C,id))if(baseline.iterations[it.id])assert.equal(C.acceptsRevision(R25.owner(id),it.id,baseline.iterations[it.id].revision),!reassigned.has(id)&&!revised.has(id)&&!capitalVowels.has(it.id)&&!R23.changed(it.id)&&!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);
 }
});
test('balanced iPad layout preserves all existing task decisions',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit==='301e506b5061af35eeba8825992795827d5802ed');
 assert.ok(migration,'exact iPad balance correction is recorded');
 const baseline=baselines.releases.find(r=>r.commit===migration.baselineCommit),C=setup().FK.puzzleCatalogue;
 for(const [id,p]of Object.entries(baseline.puzzles)){
  assert.equal(C.acceptsRevision(id,null,p.revision),!revised.has(id)&&id!=='friends-ibex'&&id!=='vowels'&&!R23.puzzles.has(id)&&!R24.has(id)&&!(R25.puzzleChanged(id)||R26.puzzleChanged(id)||R27.puzzleChanged(id)||R28.puzzleChanged(id)||(R29.puzzleChanged(id)||R31.puzzleChanged(id))),id);
  for(const it of R25.items(C,id))if(baseline.iterations[it.id])assert.equal(C.acceptsRevision(R25.owner(id),it.id,baseline.iterations[it.id].revision),!revised.has(id)&&!capitalVowels.has(it.id)&&!R23.changed(it.id)&&!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);
 }
});
test('every layout bridge rejects subsequent changes and unrelated keys',()=>{
 for(const migration of [proof,...proof.migrations])for(const kind of ['puzzles','iterations'])for(const [key,p]of Object.entries(migration[kind])){
  const before={definition:p.fromDefinition||p.definition,reviewPresentation:p.before},after={definition:p.definition,reviewPresentation:p.after};
  assert.ok(sameReviewPresentation(kind,key,before,after));
  assert.equal(sameReviewPresentation(kind,key,before,{...after,definition:'changed task'}),false);
  assert.equal(sameReviewPresentation(kind,key,before,{...after,reviewPresentation:'changed picture/rule/layout'}),false);
  assert.equal(sameReviewPresentation(kind,key,{...before,reviewPresentation:'unrelated old version'},after),false);
 }
});
test('removing success check marks preserves existing task decisions',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit==='1e48d04bdc65836e95ce9d9b7c3cc28b9b177a3a');
 assert.ok(migration,'exact feedback-only correction is recorded');
 const baseline=baselines.releases.find(r=>r.commit===migration.baselineCommit),C=setup().FK.puzzleCatalogue;
 for(const [id,p]of Object.entries(baseline.puzzles)){
  assert.equal(C.acceptsRevision(id,null,p.revision),!revised.has(id)&&id!=='friends-ibex'&&id!=='vowels'&&!R23.puzzles.has(id)&&!R24.has(id)&&!(R25.puzzleChanged(id)||R26.puzzleChanged(id)||R27.puzzleChanged(id)||R28.puzzleChanged(id)||(R29.puzzleChanged(id)||R31.puzzleChanged(id))),id);
  for(const it of R25.items(C,id))if(baseline.iterations[it.id])assert.equal(C.acceptsRevision(R25.owner(id),it.id,baseline.iterations[it.id].revision),!revised.has(id)&&!capitalVowels.has(it.id)&&!R23.changed(it.id)&&!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);
 }
});
test('the comparison blueprint retains reviews for unchanged tasks after the November 20 revisions',()=>{
 const previous=baselines.releases.find(release=>release.commit==='ddc66a42827d648e1936aa8962f91284b3398584');
 const catalogue=setup().FK.puzzleCatalogue;
 for(const [id,puzzle] of Object.entries(previous.puzzles)){
  assert.equal(catalogue.acceptsRevision(id,null,puzzle.revision),!revised.has(id)&&id!=='friends-ibex'&&id!=='vowels'&&!R23.puzzles.has(id)&&!R24.has(id)&&!(R25.puzzleChanged(id)||R26.puzzleChanged(id)||R27.puzzleChanged(id)||R28.puzzleChanged(id)||(R29.puzzleChanged(id)||R31.puzzleChanged(id))),id);
  for(const task of catalogue.iterations(id)){
   if(previous.iterations[task.id])assert.equal(catalogue.acceptsRevision(id,task.id,previous.iterations[task.id].revision),!revised.has(id)&&!capitalVowels.has(task.id)&&!R23.changed(task.id)&&!R24.changed(task.id)&&!(R25.changed(task.id)||R26.changed(task.id)||R27.changed(task.id)||R28.changed(task.id)||(R29.changed(task.id)||R31.changed(task.id))),task.id);
  }
 }
});
// The 22 November review (9.4.27) changed these puzzles and tasks on purpose.
const reviewed22=new Set(['friends-hedgehog','treasure','neighbours']);
const changedTasks22=new Set(['riddle-3','riddle-12','nature-question-11','nature-question-15','nature-question-16','nature-question-17','nature-question-19','nature-question-21','nature-question-22'].map(k=>'friends-hedgehog/'+k));
test('background-only habitat changes preserve every existing puzzle and task review',()=>{
 const catalogue=setup().FK.puzzleCatalogue;
 for(const game of setup().FK.friendsLibrary.historic()){
  if(R24.has(game.id)||(R25.puzzleChanged(game.id)||R26.puzzleChanged(game.id)||R27.puzzleChanged(game.id)||R28.puzzleChanged(game.id)||(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id)))){assert.equal(catalogue.acceptsRevision(game.id,null,historicalCatalogue.puzzleRevision(game.id)),false,game.id+' reopens after the 24 November change');}
  else if(!reviewed22.has(game.id)&&!R23.puzzles.has(game.id)){
   assert.equal(catalogue.acceptsRevision(game.id,null,historicalCatalogue.puzzleRevision(game.id)),true,game.id);
   // The 9.4.33 bridge adds exactly the 9.4.32 release to the previously compatible ones.
   assert.deepEqual(new Set(older(catalogue.formerPuzzleRevisions(game.id))),new Set([...historicalCatalogue.puzzleRevisions(game.id),release32.puzzles[game.id].revision,release35.puzzles[game.id].revision,release36.puzzles[game.id].revision,release37.puzzles[game.id].revision,release38.puzzles[game.id].revision,release39.puzzles[game.id].revision,release40.puzzles[game.id].revision,release41.puzzles[game.id].revision,release42.puzzles[game.id].revision,release43.puzzles[game.id].revision,release44.puzzles[game.id].revision,release45.puzzles[game.id].revision,release46.puzzles[game.id].revision,release47.puzzles[game.id].revision]),game.id+' retains exactly the previously compatible releases');
  }else if(!reviewed22.has(game.id))assert.equal(catalogue.acceptsRevision(game.id,null,historicalCatalogue.puzzleRevision(game.id)),false,game.id+' reopens after the 23 November change');
  for(const it of R31.iterations(catalogue,game.id).filter(it=>!R27.added.has(it.id))){
   const home=R25.home(it.id),before=historicalCatalogue.iterations(home).find(old=>old.id===it.id);
   if(!before){assert.ok(R23.added(it.id),it.id+' is a recorded addition');continue;}
   if(changedTasks22.has(it.id)||game.id==='treasure'||game.id==='neighbours'||R23.changed(it.id)||R24.changed(it.id)||(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id)))){
    assert.equal(catalogue.acceptsRevision(game.id,it.id,historicalCatalogue.iterationRevision(home,before)),false,it.id+' reopens after the 22 November change');continue;
   }
   assert.deepEqual(JSON.parse(JSON.stringify(it.question)),JSON.parse(JSON.stringify(before.question)),'backgrounds preserve the task '+it.id);
   assert.equal(catalogue.acceptsRevision(game.id,it.id,historicalCatalogue.iterationRevision(home,before)),true,it.id);
   assert.deepEqual(new Set(older(catalogue.formerIterationRevisions(game.id,it))),new Set([...historicalCatalogue.iterationRevisions(home,before),release32.iterations[it.id].revision,release35.iterations[it.id].revision,release36.iterations[it.id].revision,release37.iterations[it.id].revision,release38.iterations[it.id].revision,release39.iterations[it.id].revision,release40.iterations[it.id].revision,release41.iterations[it.id].revision,release42.iterations[it.id].revision,release43.iterations[it.id].revision,release44.iterations[it.id].revision,release45.iterations[it.id].revision,release46.iterations[it.id].revision,release47.iterations[it.id].revision]),it.id+' does not revive incompatible task decisions');
  }
 }
});

test('the 23 November habitat paintings and layout corrections keep exactly the unchanged Aufgaben approved',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit===release32.commit),catalogue=setup().FK.puzzleCatalogue;
 assert.ok(migration&&/Owner request 2026-11-23/.test(migration.reason),'the owner-requested bridge is recorded');
 let kept=0,reopened=0;
 for(const game of setup().FK.friendsLibrary.historic())for(const it of R31.iterations(catalogue,game.id).filter(it=>!R27.added.has(it.id))){
  const before=release32.iterations[it.id];
  if(!before){assert.ok(R23.added(it.id),it.id+' is new');assert.deepEqual(older(catalogue.formerIterationRevisions(game.id,it)).filter(r=>r!==release35.iterations[it.id].revision&&r!==release36.iterations[it.id].revision&&r!==release37.iterations[it.id].revision&&r!==release38.iterations[it.id].revision&&r!==release39.iterations[it.id].revision&&r!==release40.iterations[it.id].revision&&r!==release41.iterations[it.id].revision&&r!==release42.iterations[it.id].revision&&r!==release43.iterations[it.id].revision&&r!==release44.iterations[it.id].revision&&r!==release45.iterations[it.id].revision&&r!==release46.iterations[it.id].revision&&r!==release47.iterations[it.id].revision),[],it.id+' inherits nothing from before its addition');continue;}
  const accepted=catalogue.acceptsRevision(game.id,it.id,before.revision);
  assert.equal(accepted,!R23.changed(it.id)&&!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);accepted?kept++:reopened++;
  if(R23.changedFirst(it.id))assert.equal(Boolean(migration.iterations[it.id]),false,it.id+' has no bridge edge');
 }
 // 568 kept after the first round; the second (balanced number windows) and third (local animals) rounds reopened 155 of them,
 // the changed questions of the unified layout (9.4.41) reopen 62 more, and the harmonised reading prompts (9.4.43) 65 more.
 // 9.4.44 retires 110 reading Aufgaben, changes 74 and reopens Zahlennachbarn; 9.4.45 retires the single words and 12 comparisons and changes the 25 rhymes (25 Nov).
 // 9.4.47 retires Mengen zählen and reopens «Lesen und verstehen» and Zahlennachbarn.
 assert.equal(kept,31);assert.equal(reopened,255); /* 10.2.2: Reh planen reopens */
});
test('the «Juhuii, geschafft!» celebration text keeps every 9.4.36 decision',()=>{
 const release36=baselines.releases.find(r=>r.commit==='d369e95fb46421103b77ca71a96c3ccce378b757'),{FK}=setup(),C=FK.puzzleCatalogue;
 for(const game of FK.friendsLibrary.historic()){
  assert.equal(C.acceptsRevision(game.id,null,release36.puzzles[game.id].revision),!R24.has(game.id)&&!(R25.puzzleChanged(game.id)||R26.puzzleChanged(game.id)||R27.puzzleChanged(game.id)||R28.puzzleChanged(game.id)||(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id))),game.id);
  for(const it of R31.iterations(C,game.id).filter(it=>!R27.added.has(it.id)))assert.equal(C.acceptsRevision(game.id,it.id,release36.iterations[it.id].revision),!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);
 }
});
test('leaves, flowers and acorns as correct-answer confetti keep every 9.4.37 decision',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue;
 for(const game of FK.friendsLibrary.historic()){
  assert.equal(C.acceptsRevision(game.id,null,release37.puzzles[game.id].revision),!R24.has(game.id)&&!(R25.puzzleChanged(game.id)||R26.puzzleChanged(game.id)||R27.puzzleChanged(game.id)||R28.puzzleChanged(game.id)||(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id))),game.id);
  for(const it of R31.iterations(C,game.id).filter(it=>!R27.added.has(it.id)))assert.equal(C.acceptsRevision(game.id,it.id,release37.iterations[it.id].revision),!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);
 }
});
test('the adult review ending like child play keeps every 9.4.38 decision',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue;
 for(const game of FK.friendsLibrary.historic()){
  assert.equal(C.acceptsRevision(game.id,null,release38.puzzles[game.id].revision),!R24.has(game.id)&&!(R25.puzzleChanged(game.id)||R26.puzzleChanged(game.id)||R27.puzzleChanged(game.id)||R28.puzzleChanged(game.id)||(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id))),game.id);
  for(const it of R31.iterations(C,game.id).filter(it=>!R27.added.has(it.id)))assert.equal(C.acceptsRevision(game.id,it.id,release38.iterations[it.id].revision),!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);
 }
});
test('removing read-aloud and the 23 November Rätsel corrections keep every 9.4.39 decision',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue;
 for(const game of FK.friendsLibrary.historic()){
  assert.equal(C.acceptsRevision(game.id,null,release39.puzzles[game.id].revision),!R24.has(game.id)&&!(R25.puzzleChanged(game.id)||R26.puzzleChanged(game.id)||R27.puzzleChanged(game.id)||R28.puzzleChanged(game.id)||(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id))),game.id);
  for(const it of R31.iterations(C,game.id).filter(it=>!R27.added.has(it.id)))assert.equal(C.acceptsRevision(game.id,it.id,release39.iterations[it.id].revision),!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);
 }
});
test('the unified Rätsel layout keeps every 9.4.40 decision except the four changed questions',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit===R24.commit),{FK}=setup(),C=FK.puzzleCatalogue;
 assert.ok(migration&&/Owner request 2026-11-24/.test(migration.reason),'the owner-requested layout bridge is recorded');
 let kept=0,reopened=0;
 for(const game of FK.friendsLibrary.historic()){
  assert.equal(C.acceptsRevision(game.id,null,release40.puzzles[game.id].revision),!R24.has(game.id)&&!(R25.puzzleChanged(game.id)||R26.puzzleChanged(game.id)||R27.puzzleChanged(game.id)||R28.puzzleChanged(game.id)||(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id))),game.id);
  if(R24.has(game.id))assert.equal(Boolean(migration.puzzles[game.id]),false,game.id+' has no bridge edge');
  for(const it of R31.iterations(C,game.id).filter(it=>!R27.added.has(it.id))){
   const accepted=C.acceptsRevision(game.id,it.id,release40.iterations[it.id].revision);
   assert.equal(accepted,!R24.changed(it.id)&&!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);accepted?kept++:reopened++;
   if(R24.changed(it.id))assert.equal(Boolean(migration.iterations[it.id]),false,it.id+' has no bridge edge');
  }
 }
 // 9.4.43 harmonises the prompts of Tiermerkmale (44) and Farbwörter (30): those 74 reopen too.
 // 9.4.44/9.4.45 (25 Nov): retired reading words and comparisons, changed rhymes, distractors and syllables, Zahlennachbarn reopened.
 // 9.4.47 retires Mengen zählen and reopens «Lesen und verstehen» and Zahlennachbarn.
 assert.equal(kept,61);assert.equal(reopened,233); /* 10.2.17: the 30 Reh steps are back */
});
test('one success look, the neighbour card shape and narrow-phone grids keep every 9.4.41 decision',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit===release41.commit),{FK}=setup(),C=FK.puzzleCatalogue;
 assert.ok(migration&&/second sign-off/.test(migration.reason),'the owner-approved presentation bridge is recorded');
 for(const game of FK.friendsLibrary.historic()){
  assert.equal(C.acceptsRevision(game.id,null,release41.puzzles[game.id].revision),!(R25.puzzleChanged(game.id)||R26.puzzleChanged(game.id)||R27.puzzleChanged(game.id)||R28.puzzleChanged(game.id)||(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id))),game.id);
  for(const it of R31.iterations(C,game.id).filter(it=>!R27.added.has(it.id)))assert.equal(C.acceptsRevision(game.id,it.id,release41.iterations[it.id].revision),!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);
 }
});
test('the six reading Rätsel are one Rätsel of Dachs and keep every review whose Aufgabe is unchanged',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit===R25.commit),{FK}=setup(),C=FK.puzzleCatalogue;
 assert.ok(migration&&/third sign-off/.test(migration.reason),'the owner-approved merge is recorded');
 const games=FK.friendsLibrary.historic();assert.equal(games.length,8); // Wörter aus Buchstaben legen and Lesen und verstehen have new Aufgaben since version 15; Mengen zählen retired in 9.4.47; Reihen ergänzen part of Muster fortsetzen since version 14
 for(const id of R25.moved)assert.equal(games.some(g=>g.id===id),false,id+' is no longer a separate Rätsel');
 let kept=0,reopened=0,moved=0;
 for(const game of games){
  assert.equal(C.acceptsRevision(game.id,null,release42.puzzles[game.id].revision),!(R25.puzzleChanged(game.id)||R26.puzzleChanged(game.id)||R27.puzzleChanged(game.id)||R28.puzzleChanged(game.id)||(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id))),game.id);
  for(const it of R31.iterations(C,game.id).filter(it=>!R27.added.has(it.id))){
   const accepted=C.acceptsRevision(game.id,it.id,release42.iterations[it.id].revision);
   assert.equal(accepted,!(R25.changed(it.id)||R26.changed(it.id)||R27.changed(it.id)||R28.changed(it.id)||(R29.changed(it.id)||R31.changed(it.id))),it.id);accepted?kept++:reopened++;
   if(R25.changed(it.id))assert.equal(Boolean(migration.iterations[it.id]),false,it.id+' has no bridge edge');
   if(accepted&&R25.moved.has(R25.home(it.id))){moved++;assert.ok(migration.iterations[it.id].fromDefinition,it.id+' moves on a merge edge');}
  }
 }
 // 124 Aufgaben move with their reviews; Tiermerkmale (44) and Farbwörter (30) reopen for their new prompts.
 // 9.4.44/9.4.45 retire most single words and change 74 + 25 more; 18 moved Aufgaben remain unchanged.
 // 9.4.47: the rule of «Lesen und verstehen» changes, so none of its Aufgaben keeps a merged review; Mengen zählen is retired.
 assert.equal(moved,0);assert.equal(kept,133);assert.equal(reopened,161); /* 10.2.17: the 30 Reh steps are back */
});

test('the 25 November content changes reopen exactly the changed Aufgaben; the presentation fixes keep all others',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit===R26.commit),{FK}=setup(),C=FK.puzzleCatalogue;
 assert.ok(migration&&/Owner request 2026-11-25/.test(migration.reason),'the owner-requested bridge is recorded');
 const games=FK.friendsLibrary.historic();assert.equal(games.length,8); // Wörter aus Buchstaben legen and Lesen und verstehen have new Aufgaben since version 15; Mengen zählen retired in 9.4.47; Reihen ergänzen part of Muster fortsetzen since version 14
 assert.equal(C.iterations('read-puzzle').length,28);
 for(const key of R26.retired)assert.equal(games.some(g=>C.iterations(g.id).some(it=>it.id===key)),false,key+' is retired');
 let kept=0,reopened=0;
 for(const game of games){
  assert.equal(C.acceptsRevision(game.id,null,release43.puzzles[game.id].revision),!R26.puzzles.has(game.id)&&!R27.puzzles.has(game.id)&&!(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id)),game.id);
  for(const it of R31.iterations(C,game.id).filter(it=>!R27.added.has(it.id))){
   const accepted=C.acceptsRevision(game.id,it.id,release43.iterations[it.id].revision);
   assert.equal(accepted,!R26.changed(it.id)&&!R27.changed(it.id)&&!(R29.changed(it.id)||R31.changed(it.id)),it.id);accepted?kept++:reopened++;
   if(R26.changed(it.id))assert.equal(Boolean(migration.iterations[it.id]),false,it.id+' has no bridge edge');
  }
 }
 // 47 Aufgaben of «Lesen und verstehen» get plausible wrong pictures, 27 of Silben zu Wörtern verbinden a new syllable,
 // and the 36 of Zahlennachbarn are tapped instead of dragged.
 assert.equal(R26.changedItems.size,74);assert.equal(R26.retired.size,110);assert.equal(kept,133);assert.equal(reopened,161); /* 10.2.17: the 30 Reh steps are back */ // 9.4.45 adds the 25 rhymes; 9.4.47 retires Mengen zählen and reopens Dachs (78) and Zahlennachbarn
});

test('rows of five for the fish keep every unchanged 9.4.44 Aufgabe; changed rhymes and comparisons reopen',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit===R27.commit),{FK}=setup(),C=FK.puzzleCatalogue;
 assert.ok(migration&&/second request, 9.4.45/.test(migration.reason),'the owner-requested bridge is recorded');
 const games=FK.friendsLibrary.historic();let kept=0,reopened=0,added=0;
 for(const key of R27.retired)assert.equal(games.some(g=>C.iterations(g.id).some(it=>it.id===key)),false,key+' is retired');
 for(const game of games){
  assert.equal(C.acceptsRevision(game.id,null,release44.puzzles[game.id].revision),!R27.puzzles.has(game.id)&&!(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id)),game.id);
  for(const it of R31.iterations(C,game.id)){
   if(R27.added.has(it.id)){added++;assert.equal(release44.iterations[it.id],undefined);continue;}
   const accepted=C.acceptsRevision(game.id,it.id,release44.iterations[it.id].revision);
   assert.equal(accepted,!R27.changed(it.id)&&!(R29.changed(it.id)||R31.changed(it.id)),it.id);accepted?kept++:reopened++;
  }
 }
 assert.ok(Object.keys(migration.iterations).every(key=>key.startsWith('add/')||key.startsWith('compare/')),'the bridge covers only the fish layout');
 // 25 rhymes get a third card; 12 comparisons are new; 16 comparisons keep their reviews.
 assert.equal(R27.retired.size,47);assert.equal(R27.changedItems.size,25);assert.equal(added,0);assert.equal(kept,160);assert.equal(reopened,134); /* 10.2.17: the 30 Reh steps are back */ // 9.4.47: Mengen zählen retired, Dachs and Zahlennachbarn reopen
});

test('the three rhyme cards of 25 November reopen only their Aufgaben; every other 9.4.45 review stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue;let kept=0,reopened=0;
 for(const game of FK.friendsLibrary.historic()){
  assert.equal(C.acceptsRevision(game.id,null,release45.puzzles[game.id].revision),!R28.puzzles.has(game.id)&&!(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id)),game.id);
  for(const it of R31.iterations(C,game.id)){const accepted=C.acceptsRevision(game.id,it.id,release45.iterations[it.id].revision);assert.equal(accepted,!R28.changed(it.id)&&!(R29.changed(it.id)||R31.changed(it.id)),it.id);accepted?kept++:reopened++;}
 }
 assert.equal(kept,182);assert.equal(reopened,112); /* 10.2.17: the 30 Reh steps are back */ // 9.4.47: + 78 Dachs and 36 Zahlennachbarn
});

test('9.4.47: no repeated reading pictures keeps every unchanged 9.4.46 review; Mengen zählen retired, Dachs and Zahlennachbarn reopen',()=>{
 const migration=proof.migrations.find(m=>m.baselineCommit===R29.commit),{FK}=setup(),C=FK.puzzleCatalogue,games=FK.friendsLibrary.historic();
 assert.ok(migration&&/9\.4\.47/.test(migration.reason),'the owner-requested selection bridge is recorded');
 assert.equal(games.some(g=>g.id==='friends-squirrel'),false,'Mengen zählen is retired');assert.equal(C.iterations('friends-squirrel').length,0);
 assert.deepEqual(JSON.parse(JSON.stringify(games.filter(g=>g.host==='squirrel').map(g=>g.id))),[],'Gegenstände merken moved to the Igel in version 14');
 assert.equal(Object.keys(migration.iterations).some(key=>R29.changed(key)),false,'the bridge never covers a changed Aufgabe');
 let kept=0,reopened=0;
 for(const game of games){
  assert.equal(C.acceptsRevision(game.id,null,release46.puzzles[game.id].revision),!(R29.puzzleChanged(game.id)||R31.puzzleChanged(game.id)),game.id);
  for(const it of R31.iterations(C,game.id)){const accepted=C.acceptsRevision(game.id,it.id,release46.iterations[it.id].revision);assert.equal(accepted,!(R29.changed(it.id)||R31.changed(it.id)),it.id);accepted?kept++:reopened++;}
 }
 assert.equal(kept,185);assert.equal(reopened,109); /* 10.2.17: the 30 Reh steps are back */
});

test('9.4.48: cleared retry rings in Zahlennachbarn reopen only its Aufgaben; every other 9.4.47 review stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue;let kept=0,reopened=0;
 for(const game of FK.friendsLibrary.historic()){
  assert.equal(C.acceptsRevision(game.id,null,release47.puzzles[game.id].revision),!(R30.puzzleChanged(game.id)||R31.puzzleChanged(game.id)),game.id);
  for(const it of R31.iterations(C,game.id)){const accepted=C.acceptsRevision(game.id,it.id,release47.iterations[it.id].revision);assert.equal(accepted,!(R30.changed(it.id)||R31.changed(it.id)),it.id);accepted?kept++:reopened++;}
 }
 assert.equal(kept,185);assert.equal(reopened,109); /* 10.2.17: the 30 Reh steps are back */
});

// The two of the Igel reopened after these releases (the last test).
const notIgel=g=>!['count','treasure'].includes(g.id);
const N29=require('./review-changes-2026-12-29.cjs');
// Lesen und verstehen is played at the Dachs's since version 15 (owner, 30 Dec 2026): 63 new Aufgaben, none of the 78 earlier ones.
// The Maus likewise (owner, 31 Dec 2026): 64 whole words instead of the 81 missing vowels.
// Zahlen zerlegen shows the number of logs as places since 1 Jan 2027, so its 32 Aufgaben reopened (the last test).
const was=FK=>FK.friendsLibrary.catalogue().filter(g=>!['friends-badger','vowels','bridge'].includes(g.id));
test('version 14: plus and minus reopen for the pool of the Fisch, the syllables for the drum; every other review of 13.1.1 stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit==='e579a214'||r.commit.startsWith('e579a214'));assert.ok(before,'the release before is recorded');let kept=0,reopened=0;
 for(const game of was(FK).filter(notIgel))for(const it of N29.earlier(C,game.id)){const old=before.iterations[it.id],stays=!['add','syllable','balance','clock'].includes(game.id);assert.ok(old,it.id);assert.equal(C.acceptsRevision(game.id,it.id,old.revision),stays,it.id);stays?kept++:reopened++;}
 assert.equal(reopened,404);assert.equal(kept,429);
 // The step of the drum alone: the pool shares its page and keeps the reviews of 13.1.2 (Waage and Walduhr reopened later, see below).
 const pool=baselines.releases.find(r=>r.commit.startsWith('4fde58e1'));
 for(const game of was(FK).filter(notIgel))for(const it of N29.earlier(C,game.id))assert.equal(C.acceptsRevision(game.id,it.id,pool.iterations[it.id].revision),!['syllable','balance','clock'].includes(game.id),it.id);
});

// The drum was drawn anew after these releases (the very last test).
const notDrum=g=>g.id!=='syllable';
test('version 14: the rows of Reihen ergänzen move into Muster fortsetzen; every review of 13.1.3 stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('bea02a4')),migration=proof.migrations.find(m=>m.baselineCommit===before.commit);let moved=0;
 for(const game of was(FK).filter(g=>!['balance','clock'].includes(g.id)&&notIgel(g)&&notDrum(g))){assert.equal(C.acceptsRevision(game.id,null,before.puzzles[game.id].revision),!N29.puzzles.has(game.id),game.id+': an unfinished round goes on');
  for(const it of N29.earlier(C,game.id)){assert.equal(C.acceptsRevision(game.id,it.id,before.iterations[it.id].revision),true,it.id);if(!it.id.startsWith(game.id+'/')&&it.id.startsWith('friends-beaver/')){moved++;assert.ok(migration.iterations[it.id].fromDefinition,it.id+' moves on a merge edge');}}}
 assert.equal(moved,43);assert.equal(Object.keys(before.iterations).length,1161);
});

test('version 14: the Waage moves to the Frosch and takes in Mengen ergänzen and Mengen vergleichen; only its Aufgaben reopen',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('f29ece6b'));assert.ok(before,'the release before is recorded');let kept=0,reopened=0;
 for(const game of was(FK).filter(notIgel).filter(notDrum)){const stays=!['balance','clock'].includes(game.id);assert.equal(C.acceptsRevision(game.id,null,before.puzzles[game.id].revision),stays&&!N29.puzzles.has(game.id),game.id);
  for(const it of N29.earlier(C,game.id)){assert.equal(C.acceptsRevision(game.id,it.id,before.iterations[it.id].revision),stays,it.id);stays?kept++:reopened++;}}
 assert.equal(kept,681);assert.equal(reopened,105);
});

test('version 14: frogs that come back and the long hand alone reopen the 44 Aufgaben with frogs and the Walduhr, nothing else',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('8081ee33'));assert.ok(before,'the release before is recorded');let reopened=0;
 for(const game of was(FK).filter(notIgel).filter(notDrum)){assert.equal(C.acceptsRevision(game.id,null,before.puzzles[game.id].revision),game.id!=='clock'&&!N29.puzzles.has(game.id),game.id);
  for(const it of N29.earlier(C,game.id)){const stays=!['frogs','clock'].includes(it.question.kind);assert.equal(C.acceptsRevision(game.id,it.id,before.iterations[it.id].revision),stays,it.id);if(!stays)reopened++;}}
 assert.equal(reopened,77);
});

// The Walduhr changed again after these releases (the very last test).
const notClock=g=>g.id!=='clock',GOES_ON=/^(clock|syllable|treasure)\/|^count\/lege-/;
test('version 14: chestnuts in tens and the list of the Igel reopen; every other review of 13.2.2 stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('fa7d1ca3'));assert.ok(before.iterations['count/12-4'],'the release before is recorded');let kept=0,reopened=0;
 for(const game of was(FK).filter(notDrum).filter(notClock)){const stays=notIgel(game);assert.equal(C.acceptsRevision(game.id,null,before.puzzles[game.id].revision),stays&&!N29.puzzles.has(game.id),game.id);
  for(const it of N29.earlier(C,game.id)){const old=before.iterations[it.id];assert.equal(!!old&&C.acceptsRevision(game.id,it.id,old.revision),stays,it.id);stays?kept++:reopened++;}}
 assert.equal(kept,753);assert.equal(reopened,64);
});

test('version 14: harder Aufgaben for Muster spiegeln and Zahlennachbarn start open; every review before it stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('0534b7d4'));assert.ok(before,'the release before is recorded');let kept=0,added=0;
 for(const game of was(FK).filter(notDrum).filter(notClock))for(const it of C.iterations(game.id)){const old=before.iterations[it.id];
  if(GOES_ON.test(it.id))continue;if(N29.added(it.id)){assert.equal(old,undefined,it.id);added++;}else{assert.equal(C.acceptsRevision(game.id,it.id,old.revision),true,it.id);kept++;}}
 assert.equal(added,42);assert.equal(kept,777);
});

test('version 14: the new graphics of the drum reopen the 47 Aufgaben of Silben trommeln; every other review of 13.2.4 stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('ab40fcac'));assert.ok(before,'the release before is recorded');let kept=0,reopened=0;
 for(const game of was(FK).filter(notClock)){assert.equal(C.acceptsRevision(game.id,null,before.puzzles[game.id].revision),game.id!=='treasure',game.id+': an unfinished round goes on');
  for(const it of C.iterations(game.id)){const stays=notDrum(game);if(stays&&GOES_ON.test(it.id))continue;assert.equal(C.acceptsRevision(game.id,it.id,before.iterations[it.id].revision),stays,it.id);stays?kept++:reopened++;}}
 assert.equal(kept,819);assert.equal(reopened,47);
});

test('version 14: Fuchs beside the Walduhr, and going on after three wrong tries where nothing narrows the choice, reopen 120 Aufgaben; every other review of 13.2.5 stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('ecf0c181'));assert.ok(before,'the release before is recorded');let kept=0,reopened=0;
 for(const game of was(FK)){assert.equal(C.acceptsRevision(game.id,null,before.puzzles[game.id].revision),game.id!=='treasure',game.id+': an unfinished round goes on');
  for(const it of C.iterations(game.id)){const stays=!GOES_ON.test(it.id);assert.equal(C.acceptsRevision(game.id,it.id,before.iterations[it.id].revision),stays,it.id);stays?kept++:reopened++;}}
 assert.equal(kept,819);assert.equal(reopened,120);
});

test('version 15: the Aufgaben of the Dachs and the Maus start anew; every other review of 14.2 stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('dacf6246'));assert.ok(before,'the release before is recorded');let kept=0;const fresh={'friends-badger':0,vowels:0};
 for(const game of FK.friendsLibrary.catalogue()){if(['treasure','bridge'].includes(game.id))continue;const stays=!(game.id in fresh);assert.equal(C.acceptsRevision(game.id,null,before.puzzles[game.id].revision),stays,game.id);
  for(const it of C.iterations(game.id)){const old=before.iterations[it.id];if(stays){assert.equal(C.acceptsRevision(game.id,it.id,old.revision),true,it.id);kept++;}else{assert.equal(old,undefined,it.id);fresh[game.id]++;}}}
 assert.equal(kept,907);assert.deepEqual(fresh,{'friends-badger':63,vowels:64});
});

test('1 January 2027: things nobody mixes up, at the Dachs and on the Igel\'s list, reopen 86 Aufgaben; nine of the Dachs and every other review of 14.2.2 stay',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('eb59f66'));assert.ok(before,'the release before is recorded');
 const SAME=['gelb-korb','klein-auf','rot-braun','haus-blume','stein-blatt','grosse-steine','alle-blaetter','oben-unten','vogel'].map(k=>'friends-badger/leg-'+k);let kept=0,reopened=0;
 for(const game of FK.friendsLibrary.catalogue().filter(g=>g.id!=='bridge'))for(const it of C.iterations(game.id)){const old=before.iterations[it.id],stays=game.id==='friends-badger'?SAME.includes(it.id):game.id!=='treasure';assert.equal(!!old&&C.acceptsRevision(game.id,it.id,old.revision),stays,it.id);stays?kept++:reopened++;}
 assert.equal(reopened,86);assert.equal(kept,980);
});

test('1 January 2027: the places for the logs reopen the 32 Aufgaben of Zahlen zerlegen; every other review of 15.0 stays',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,before=baselines.releases.find(r=>r.commit.startsWith('2507feb8'));assert.ok(before,'the release before is recorded');let kept=0,reopened=0;
 for(const game of FK.friendsLibrary.catalogue()){const stays=game.id!=='bridge';assert.equal(C.acceptsRevision(game.id,null,before.puzzles[game.id].revision),stays,game.id);
  for(const it of C.iterations(game.id)){assert.equal(C.acceptsRevision(game.id,it.id,before.iterations[it.id].revision),stays,it.id);stays?kept++:reopened++;}}
 assert.equal(reopened,32);assert.equal(kept,1066);
});
