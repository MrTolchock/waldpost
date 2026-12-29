/* Waage at the pond, Walduhr and the pool of the Fisch: the Aufgaben add up, the cards hold one right answer, and the hands never start on the right time. */
const test=require('node:test'),assert=require('node:assert/strict'),{setup}=require('../tools/puzzle-catalogue.cjs');
const {FK}=setup(),C=FK.puzzleCatalogue,sum=a=>a.reduce((x,y)=>x+y,0),questions=id=>C.iterations(id).map(it=>it.question);
test('Waage: exactly one card makes both sides equally heavy',()=>{
 const slots=[0,0,0],all=questions('balance').filter(q=>q.kind==='balance');assert.equal(all.length,28);
 for(const q of all){
  const right=q.choices.filter(v=>sum(q.right)+v===sum(q.left));assert.deepEqual([...right],[q.answer]);
  assert.ok(sum(q.left)<=20&&q.left.length+q.right.length<=3&&q.left.length<=2&&q.right.length===1,'no plain sums');
  assert.deepEqual([...q.choices],[0,1,2].map(i=>q.choices[0]+i));assert.ok(q.choices[0]>=1);slots[q.choices.indexOf(q.answer)]++;
 }
 assert.ok(Math.max(...slots)<=12,'the place of the right card gives nothing away: '+slots);
});
test('Waage with frogs: the missing ones make it level, or the answer says how many more there are; never more than ten on a side',()=>{
 const items=C.iterations('balance').filter(it=>it.question.kind==='frogs');assert.equal(items.length,61);
 const {items:before}=(()=>{const {FK:F}=setup();return {items:new Set(F.puzzleCatalogue.iterations('balance').map(it=>it.id))};})();assert.equal(before.size,89);
 for(const {id,question:q}of items){
  const [a,b]=id.split('/')[1].split('-').map(Number),d=Math.abs(q.left-q.right);assert.equal(q.answer,d,id);assert.ok(d>0&&Math.max(q.left,q.right)<=10&&Math.min(q.left,q.right)>0,id);
  if(q.more){assert.ok(id.startsWith('compare/'));assert.deepEqual([q.left,q.right],[a,b],id);}else{assert.ok(id.startsWith('rocket/'));assert.deepEqual([Math.max(q.left,q.right),Math.min(q.left,q.right)],[a,b],id);}
  assert.deepEqual([...q.choices],[0,1,2].map(i=>q.choices[0]+i),id);assert.ok(q.choices[0]>=1&&q.choices.includes(q.answer),id);
 }
 // the heavier side stands left as often as right, so the side gives nothing away
 for(const more of [true,false]){const l=items.filter(it=>!!it.question.more===more),left=l.filter(it=>it.question.left>it.question.right).length;assert.ok(left>l.length*.35&&left<l.length*.65,left+' of '+l.length);}
});
test('Walduhr: every sentence names the time of its Aufgabe, in steps the hands can reach',()=>{
 const named=t=>{ // the time as the sentence says it, in minutes on a dial of twelve hours
  const n='(\\d+)',m=(re,f)=>{const r=t.match(new RegExp('^Um '+re));return r&&f(...r.slice(1).map(Number));};
  const at=m(n+' Uhr',h=>h*60)??m('halb '+n,h=>h*60-30)??m('Viertel vor '+n,h=>h*60-15)??m('Viertel nach '+n,h=>h*60+15)??m(n+' vor '+n,(a,h)=>h*60-a)??m(n+' nach '+n,(a,h)=>h*60+a);return at%720;};
 const all=questions('clock');assert.equal(all.length,33);assert.equal(new Set(all.map(q=>q.text)).size,33);
 for(const q of all){
  assert.equal(named(q.text),q.answer%720,q.text);assert.equal(/am Abend/.test(q.text),q.answer>=1060,q.text);
  assert.ok(q.answer%5===0&&q.start%30===0&&q.start>=0);assert.notEqual(q.start%720,q.answer%720,q.text);
 }
});
test('the Waage belongs to the Frosch, the Walduhr to the Waldkauz; both have their Stufen and Kann-Sätze, and wait for the owner’s review',()=>{
 for(const id of ['balance','clock']){
  const p=C.puzzle(id);assert.equal(p.host,id==='clock'?'owl':'frog');assert.equal(p.screen,'board');assert.ok(p.instruction);assert.equal(FK.puzzleReview.ready(id),false);
  for(const {level}of FK.puzzleLevels.levels(id))assert.ok(FK.lernweg.step(id,level),id+' '+level);
  for(let seed=0;seed<20;seed++){const s=C.select(id,seed);assert.equal(new Set(s.map(it=>it.id)).size,5);}
 }
});
test('the pool of the Fisch holds every plus and minus Aufgabe under its old ID, and waits for the owner’s review',()=>{
 const items=C.iterations('add'),p=C.puzzle('add');assert.equal(items.length,252);assert.equal(items.filter(it=>it.id.startsWith('subtract/')).length,126);
 assert.equal(p.host,'fish');assert.equal(p.screen,'board');assert.equal(C.puzzle('subtract'),null);assert.equal(FK.friendsLibrary.now('subtract'),'add');assert.equal(FK.puzzleReview.ready('add'),false);
 for(const {id,question:q}of items){
  assert.equal(id,q.kind+'/'+q.a+'-'+q.b);assert.equal(q.answer,q.kind==='add'?q.a+q.b:q.a-q.b);
  // ten places at the back, ten in front; for plus ten may wait in the lake
  assert.ok(Math.max(q.a,q.answer)<=20&&q.answer>0&&q.b<=10,id);
 }
 for(const {level}of FK.puzzleLevels.levels('add'))assert.ok(FK.lernweg.step('add',level),level);
});
test('what a child reached in Mengen addieren and Mengen abziehen counts in the one Rätsel they became',()=>{
 const {environment}=require('../tools/puzzle-environment.cjs'),rating={version:1,child:{add:{r:3,n:30},subtract:{r:1.5,n:10}},subject:{zahlen:{r:2,n:40}},items:{'subtract/12-4':{r:3.1,n:2}},misses:{subtract:2,add:0},seeded:true};
 const rounds={version:1,sessions:{subtract:{id:'subtract',seed:1,round:2,solved:false,work:{}}},previous:{add:['add/1-1'],subtract:['subtract/5-2']},missed:{subtract:['subtract/12-4']}};
 const player={young:()=>false,guest:()=>false,namespace:()=>'',who:()=>'child',key:(area,child)=>'farbtupf.'+area+'.v1',letters:()=>({total:0})};
 const {FK:own}=environment({review:false,saved:[['farbtupf.ratings.v1',JSON.stringify(rating)],['farbtupf.puzzles.v1',JSON.stringify(rounds)],['farbtupf.raetsel.v1',JSON.stringify({on:{add:false,subtract:true}})]],fields:{player}});
 const s=own.puzzleRating.summary('add');assert.equal(s.rating,2.63,'her two ratings, each with the weight of its answers');assert.equal(s.played,40);assert.equal(own.puzzleRating.item('subtract/12-4').r,3.1,'an Aufgabe keeps its own rating');
 assert.equal(own.choices.of('child').picked('add'),true,'one of the two was switched on');
 const round=own.puzzleRounds.start('add');assert.ok(round.iterationIds.slice(0,2).includes('subtract/12-4'),'a guessed Aufgabe comes back early (first when the draw already put it there)');
 const S=require('../js/friends/child-stats.js'),play=['add','subtract'].map((puzzleId,i)=>['iteration_presented','puzzle_attempt'].map(event=>({event,puzzleId,runId:'r'+i,taskKey:puzzleId+'/5-2@x',timestamp:i,correct:true,activeMs:900}))).flat();
 assert.deepEqual(S.aufgaben(play,own.friendsLibrary.now).map(t=>t.puzzleId),['add','add']);
});
test('what a child reached in Mengen ergänzen and Mengen vergleichen counts in the Waage',()=>{
 const {environment}=require('../tools/puzzle-environment.cjs'),rating={version:1,child:{rocket:{r:2,n:20},compare:{r:1,n:20}},subject:{},items:{'rocket/9-4':{r:1.7,n:2}},misses:{rocket:1},seeded:true};
 const rounds={version:1,sessions:{rocket:{id:'rocket',seed:1,round:2,solved:false,work:{}}},previous:{compare:['compare/9-7']},missed:{rocket:['rocket/9-4','rocket/12-4']}};
 const player={young:()=>false,guest:()=>false,namespace:()=>'',who:()=>'child',key:(area,child)=>'farbtupf.'+area+'.v1',letters:()=>({total:0})};
 const {FK:own}=environment({review:false,saved:[['farbtupf.ratings.v1',JSON.stringify(rating)],['farbtupf.puzzles.v1',JSON.stringify(rounds)]],fields:{player}}),s=own.puzzleRating.summary('balance');
 assert.equal(s.played,40);assert.equal(s.rating,1.5);assert.equal(own.puzzleRating.item('rocket/9-4').r,1.7,'an Aufgabe keeps its own rating');
 const round=own.puzzleRounds.start('balance');assert.equal(round.iterationIds.length,5);assert.ok(round.iterationIds.includes('rocket/9-4'),'a guessed Aufgabe comes back');assert.ok(!round.iterationIds.includes('rocket/12-4'),'one that is gone does not');
 assert.equal(own.friendsLibrary.now('rocket'),'balance');assert.equal(own.friendsLibrary.now('compare'),'balance');
});
test('what a child reached in Reihen ergänzen counts in Muster fortsetzen, for both children',()=>{
 const {environment}=require('../tools/puzzle-environment.cjs'),{setup}=require('../tools/puzzle-catalogue.cjs');
 for(const young of [false,true]){
  const ns=young?'child2':'',at=area=>'farbtupf.'+area+'.'+(young?'child2.':'')+'v1',old=setup().FK.puzzleRounds.start('friends-ibex');Object.assign(old,{round:2});
  const rating={version:1,child:{'friends-ibex':{r:2,n:20},'friends-beaver':{r:1,n:20}},subject:{},items:{'friends-beaver/matrix-3':{r:.7,n:2}},misses:{'friends-beaver':1},seeded:true};
  const rounds={version:1,sessions:{'friends-ibex':old,'friends-beaver':{id:'friends-beaver',seed:1,round:2,solved:false,work:{}}},previous:{'friends-beaver':['friends-beaver/matrix-1']},missed:{'friends-beaver':['friends-beaver/matrix-3']}};
  const player={young:()=>young,guest:()=>false,namespace:()=>ns,who:()=>young?'child2':'child',key:(area,child)=>'farbtupf.'+area+(child==='child2'?'.child2':'')+'.v1',letters:()=>({total:0})};
  const {FK}=environment({review:false,saved:[[at('ratings'),JSON.stringify(rating)],[at('puzzles'),JSON.stringify(rounds)]],fields:{player}}),s=FK.puzzleRating.summary('friends-ibex');
  assert.equal(s.rating,1.5);assert.equal(s.played,40);assert.equal(FK.puzzleRating.item('friends-beaver/matrix-3').r,.7,'an Aufgabe keeps its own rating');
  assert.equal(FK.friendsLibrary.now('friends-beaver'),'friends-ibex');assert.equal(FK.friendsLibrary.forPlayer().filter(g=>/ergänzen|fortsetzen/.test(g.title)&&g.picture.startsWith('forest')).length,1);
 }
});
test('an unfinished round of Muster fortsetzen from before the rows goes on where it was',()=>{
 const {setup}=require('../tools/puzzle-catalogue.cjs'),before=require('../tools/puzzle-review-baselines.json').releases.find(r=>r.commit.startsWith('bea02a4')),{FK}=setup(),C=FK.puzzleCatalogue;
 const items=C.prepare(C.iterations('friends-ibex').filter(it=>it.question.kind!=='matrix').slice(0,5),7),round={id:'friends-ibex',seed:7,round:3,solved:false,work:{},questions:items.map(i=>i.question),iterationIds:items.map(i=>i.id),catalogueRevision:before.puzzles['friends-ibex'].revision};
 const again=setup([['farbtupf.puzzles.v1',JSON.stringify({version:1,sessions:{'friends-ibex':round}})]]).FK.puzzleRounds.start('friends-ibex');assert.equal(again.round,3);assert.equal(again.iterationIds.join(),round.iterationIds.join());
});
