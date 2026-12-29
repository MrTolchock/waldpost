/* Waldpost-Stufen (design/LEVELS.md): every Aufgabe has a level on the 1.1–3.4 scale (memory: Merkstufen), and each
   Rätsel's levels are confirmed once in the Rätsel-Prüfung, separately from the Aufgaben approvals. */
const {test}=require('node:test'),assert=require('node:assert/strict');
const {setup}=require('../tools/puzzle-catalogue.cjs');
function owner(FK){FK.current=()=>'settings';FK.go=()=>{};FK.puzzleReview.open();return FK.puzzleReview;}

test('the scale runs from 1.1 to 3.4 in school quarters, plus three Merkstufen',()=>{
 const {FK}=setup(),L=FK.puzzleLevels;
 assert.deepEqual([...L.SCALE.map(s=>s.id)],['1.1','1.2','1.3','1.4','2.1','2.2','2.3','2.4','3.1','3.2','3.3','3.4']);
 assert.equal(L.step('1.2').label,'1. Klasse, November–Januar');assert.equal(L.step('3.4').label,'3. Klasse, Mai–Juli');
 assert.deepEqual([...L.MEMORY.map(s=>s.id)],['M1','M2','M3']);assert.equal(L.step('4.1'),null);
});

test('every Aufgabe of every Rätsel has a level, a subject and a written rule',()=>{
 const {FK}=setup(),L=FK.puzzleLevels,C=FK.puzzleCatalogue;
 for(const g of FK.friendsLibrary.catalogue()){
  assert.ok(L.has(g.id),g.id+' has a level rule');assert.ok(L.SUBJECTS[L.subject(g.id)],g.id+' has a subject');assert.ok(L.rule(g.id).length>5);
  const levels=L.levels(g.id);assert.equal(levels.length,C.iterations(g.id).length);
  for(const l of levels)assert.ok(L.step(l.level),l.id+' has a known level');
  assert.equal(L.distribution(g.id).reduce((n,[,k])=>n+k,0),levels.length);
  assert.match(L.revision(g.id),/^[0-9a-f]{16}$/);assert.equal(L.revision(g.id),setup().FK.puzzleLevels.revision(g.id),'deterministic');
 }
 // Spot checks of the rules against the Aufgaben themselves.
 const of=(id,key)=>L.level(id,C.iterations(id).find(it=>it.id===key));
 assert.equal(of('count','count/6-2'),'1.1');assert.equal(of('count','count/15-4'),'1.2');assert.equal(of('count','count/42-0'),'1.3');assert.equal(of('count','count/lege-34'),'1.4');assert.equal(of('treasure','treasure/5-0'),'M2');
 assert.equal(of('balance','rocket/7-3'),'1.2');assert.equal(of('balance','compare/10-7'),'1.3');assert.equal(L.range('balance').text,'Stufe 1.2–2.1');assert.equal(L.range('treasure').text,'Merkstufe 1–3');
 // No gap between the steps (owner, 29 Dec 2026): Zahlennachbarn climb from 20 to 100, Muster spiegeln goes on to 4 × 4 fields.
 for(const [key,level]of [['18-both','1.2'],['31-left','1.3'],['29-left','1.4'],['34-both','1.4'],['30-both','2.1'],['49-both','2.1']])assert.equal(of('neighbours','neighbours/'+key),level,key);
 for(const id of ['neighbours','mirror']){const d=L.distribution(id),ranks=d.map(([l])=>L.step(l).rank);ranks.forEach((r,i)=>assert.ok(!i||r===ranks[i-1]+1,id+' has a gap'));for(const [l,n]of d)assert.ok(n>=8,id+' '+l+' has '+n);}
});

test('the level decision is separate: Aufgaben approvals, release and play stay as they are',()=>{
 const {FK}=setup(),V=FK.puzzleReview,C=FK.puzzleCatalogue,L=FK.puzzleLevels;
 assert.equal(V.decideLevel('count','approved'),false,'only in the opened Rätsel-Prüfung');
 owner(FK);
 for(const it of C.iterations('count')){V.seen('count',it.id);V.decide('count',it.id,'approved');}V.decide('count',null,'approved');
 const before=V.ready('count'),progress=V.progress('count');
 assert.equal(V.levelStatus('count').status,'pending');
 assert.equal(V.decideLevel('count','improve',''),false,'a change request names the better level');
 assert.ok(V.decideLevel('count','approved'));assert.equal(V.levelStatus('count').status,'approved');
 assert.equal(V.ready('count'),before);assert.deepEqual(V.progress('count'),progress);
 const exported=V.exportData();assert.equal(exported.decisions['stufe:count'].revision,L.revision('count'));assert.equal(exported.seen['stufe:count'],L.revision('count'));
 // A changed level rule reopens only the level decision.
 const revision=L.revision;L.revision=id=>id==='count'?'0000000000000000':revision(id);
 assert.equal(V.levelStatus('count').status,'pending');assert.equal(V.levelStatus('count').stale,true);assert.deepEqual(V.progress('count'),progress);
 L.revision=revision;
 assert.ok(V.decideLevel('add','improve','Eher 1.2 bis 1.3'));assert.equal(V.levelStatus('add').status,'improve');
 assert.ok(V.feedback('add').some(n=>n.key==='stufe:add'&&n.note==='Eher 1.2 bis 1.3'),'level notes appear with the Rätsel notes');
 // A backup with level decisions imports on a fresh device.
 const {FK:fresh}=setup();assert.ok(fresh.puzzleReview.importData(exported),fresh.puzzleReview.error);assert.equal(fresh.puzzleReview.levelStatus('count').status,'approved');
});

test('sounds and reading are one skill for adults and the letters, with two levels in the rating system',()=>{
 const {FK}=setup(),L=FK.puzzleLevels,reading=['friends-bird','syllable','vowels','read-puzzle','friends-badger'];
 assert.deepEqual([...Object.keys(L.SUBJECTS)],['zahlen','formen','lesen','merken']);assert.equal(L.SUBJECTS.lesen,'Lesen und Laute');
 assert.deepEqual([...FK.friendsLibrary.catalogue().map(g=>g.id).filter(id=>L.subject(id)==='lesen')].sort(),[...reading].sort());
 assert.deepEqual(reading.map(L.path),['laute','laute','laute','lesen','lesen']);assert.equal(FK.kindergarten.path('friends-bird'),'laute');
 // Ten good rounds of sounds leave the start of a reading Rätsel at its easiest Aufgaben; ratings saved earlier keep their keys.
 const E=require('../js/friends/puzzle-rating.js'),C=FK.puzzleCatalogue,rank=(id,it)=>L.step(L.level(id,it)).rank,e=E.create(null,{rank,subject:L.path}),items=C.iterations('friends-badger'),before=e.start('friends-badger',items);
 for(let i=0;i<50;i++){const id=reading[i%3],its=C.iterations(id);e.record(id,its[i%its.length],{correct:true,ms:6000},its);}
 assert.equal(e.start('friends-badger',items),before);assert.deepEqual(Object.keys(e.state.subject),['laute']);
});
