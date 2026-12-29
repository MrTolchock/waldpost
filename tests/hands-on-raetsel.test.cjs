/* Entwicklung 10.2.2 (21 Dec 2026): hands-on Rätsel, planned Reh paths and rounds that grow with the child;
   10.2.3: rounds chosen by the rating system. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {environment}=require('../tools/puzzle-environment.cjs');
function setup(fields={}){
 const handlers={},bus={...fields,on:(e,f)=>(handlers[e]||=[]).push(f),emit:(e,d)=>(handlers[e]||[]).forEach(f=>f(d))};
 const env=environment({fields:bus});env.execute('js/friends/puzzle-implementation.js');return env;
}
// Breadth-first plan of direction letters from one cell to another.
function plan(R,q,from,to){
 const seen=new Map([[from,'']]),queue=[from];
 for(let i=0;i<queue.length;i++){const p=queue[i];if(p===to)return seen.get(p);
  for(const [d,[dx,dy]]of Object.entries(R.DIRECTIONS)){const x=p%q.size+dx,y=Math.floor(p/q.size)+dy,n=y*q.size+x;
   if(x<0||x>=q.size||y<0||y>=q.size||q.obstacles.includes(n)||seen.has(n))continue;seen.set(n,seen.get(p)+d);queue.push(n);}}
 return null;
}
test('a planned Reh path runs step by step, bumps into stones and must pick up the acorn',()=>{
 const {FK}=setup(),R=FK.routes,C=FK.puzzleCatalogue;let acorns=0;
 for(const {id,question:q}of C.iterations('robot')){
  assert.ok(R.validQuestion(q),id);
  const path=q.collect===undefined?plan(R,q,q.start,q.goal):plan(R,q,q.start,q.collect)+plan(R,q,q.collect,q.goal);
  assert.equal(path.length,R.shortest(q),id);assert.ok(path.length<=10,id+' fits the ten plan slots');
  assert.equal(R.run(q,[...path]).solved,true,id+' solved by the shortest plan');
  if(q.collect!==undefined){acorns++;assert.match(q.prompt,/Eichel/);
   const direct=R.run(q,[...plan(R,q,q.start,q.goal)]);if(!direct.collected)assert.equal(direct.solved,false,id+' needs the acorn');
   const around=plan(R,{...q,obstacles:[...q.obstacles,q.goal]},q.start,q.collect);assert.equal(around?.length,plan(R,q,q.start,q.collect).length,id+' reaches the acorn without the forest');}
 }
 assert.equal(acorns,16);
 const q=C.iterations('robot')[0].question;assert.equal(R.run(q,[]).solved,false,'an empty plan never arrives');
});
test('the Reh starts step by step and plans later; the 30 step Aufgaben keep their reviews of 10.2',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,L=FK.puzzleLevels,items=C.iterations('robot'),steps=items.filter(it=>!it.question.plan);
 assert.equal(steps.length,30);assert.equal(items.length,84);
 for(const it of steps){assert.equal(L.level('robot',it),'1.1',it.id);assert.equal(it.question.prompt,'Führe das Reh zum Wald.');}
 for(const it of items.filter(it=>it.question.plan))assert.notEqual(L.level('robot',it),'1.1',it.id);
 const release=require('../tools/puzzle-review-baselines.json').releases.find(r=>r.commit.startsWith('cbb951d'));
 for(const it of steps)assert.equal(C.acceptsRevision('robot',it.id,release.iterations[it.id].revision),true,it.id);
});
test('read and share: the sentence and the number of berries allow exactly one sharing',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,L=FK.puzzleLevels,items=C.iterations('picnic').filter(it=>it.question.goal);
 const names={fox:'Der Fuchs',mouse:'Die Maus',bird:'Die Blaumeise',deer:'Das Reh'},low=id=>names[id][0].toLowerCase()+names[id].slice(1);
 assert.equal(items.length,30);assert.equal(FK.friendsLibrary.catalogue().some(g=>g.id==='read-do'),false);
 for(const {id,question:q}of items){
  assert.equal(new Set(q.guests).size,q.friends,id);assert.ok(q.goal.every(n=>n>0)&&q.total<=14,id);
  const n=k=>k+(k===1?' Beere':' Beeren'),told=(g,x,y,z)=>{   // every reading of the sentence, for one sharing
   if(g.length===3)return q.text===names[x]+' bekommt '+n(g[0])+'. '+names[y]+' und '+low(z)+' bekommen gleich viele.'&&g[1]===g[2];
   return [[g[0]-g[1]>0,names[x]+' bekommt '+n(g[0]-g[1])+' mehr als '+low(y)+'.'],[g[0]-g[1]>0,names[y]+' bekommt '+n(g[0]-g[1])+' weniger als '+low(x)+'.'],
    [g[0]===2*g[1],names[x]+' bekommt doppelt so viele Beeren wie '+low(y)+'.'],[g[0]===2*g[1],names[y]+' bekommt halb so viele Beeren wie '+low(x)+'.']].some(([ok,text])=>ok&&q.text===text);};
  const fits=[];for(let a=0;a<=q.total;a++)for(let b=0;a+b<=q.total;b++){const g=q.friends===3?[a,b,q.total-a-b]:a+b===q.total?[a,b]:null;if(g&&told(g,...q.guests))fits.push(g);}
  assert.deepEqual(fits,[[...q.goal]],id+': '+q.text);
 }
 assert.deepEqual(L.distribution('picnic').map(([l,k])=>l+':'+(k.length??k)).join(' '),'1.2:14 1.3:11 1.4:10 2.1:10 2.2:10');
});
test('the new Rätsel and building Stufen have 30 or more distinct, solvable Aufgaben with written Waldpost-Stufen',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,L=FK.puzzleLevels;
 for(const [id,kind]of [['hide','hide'],['bridge','bridge'],['friends-ibex','dam']]){
  const items=C.iterations(id).filter(it=>it.question.kind===kind);assert.ok(items.length>=30,id);
  assert.equal(new Set(items.map(it=>JSON.stringify(it.question))).size,items.length,id+' distinct');
  for(const it of items){assert.equal(it.question.kind,kind,it.id);assert.ok(L.level(id,it),it.id+' has a Stufe');}
  assert.ok(L.distribution(id).length>=2,id+' spans several Stufen');
 }
 for(const {question:q}of C.iterations('bridge')){assert.equal(q.answer,q.gap);const ok=(from,left,need)=>need===0?left===0:q.logs.slice(from).some((v,i)=>ok(from+i+1,left-v,need-1));assert.ok(ok(0,q.gap,q.count),'logs can build gap '+q.gap);}
 // Muster fortsetzen builds its harder patterns (owner, 21 Dec 2026).
 for(const {question:q}of C.iterations('friends-ibex').filter(it=>it.question.kind==='dam'))assert.deepEqual([...q.answer],[...q.row.slice(q.shown)]);
});
test('every pattern has one sensible continuation (12.4)',()=>{
 const {FK}=setup();
 for(const it of FK.puzzleCatalogue.iterations('friends-ibex').filter(it=>it.question.kind!=='matrix')){
  const q=it.question,dam=q.kind==='dam',row=dam?q.row.slice(0,q.shown):q.sequence.map((x,i)=>i===q.gap?null:x),at=dam?q.shown:q.gap,answer=dam?q.answer[0]:q.answer;
  if(dam){const unit=[2,3,4,5].find(n=>q.row.every((x,i)=>x===q.row[i%n]));assert.ok(q.shown>=2*unit,it.id+' shows its unit twice in full');}
  // Any repeating group that fits all visible pictures leads to the same picture.
  for(let n=2;n<=5;n++){const group=Array(n).fill(null);if(row.every((x,i)=>!x||(group[i%n]??=x)===x)&&group[at%n])assert.equal(group[at%n],answer,it.id+' read in groups of '+n);}
  // Nor does the row turn back like a mirror image into another picture.
  if(dam)for(let m=row.length/2;m<=row.length-2;m+=.5){const back=i=>row[2*m-i],from=Math.floor(m)+1;if(row.length-from>=2&&row.slice(from).every((x,k)=>x===back(from+k))&&back(row.length))assert.equal(back(row.length),answer,it.id+' read as a mirror');}
 }
});
function play(FK,id,answers,ms=4000){
 const R=FK.puzzleRounds,s=R.start(id),chances=[];
 for(const correct of answers){chances.push(FK.puzzleRating.expect(id,{id:s.iterationIds[s.round],question:s.questions[s.round]}));FK.emit('puzzle-answer',{correct,ms});if(!correct)FK.emit('puzzle-answer',{correct:true,ms});s.round++;R.save(s);}
 return {s,chances};
}
test('first answers move her rating per Rätsel and the Aufgabe rating; the last Aufgabe counts too',()=>{
 const {FK}=setup(),before=FK.puzzleRating.summary('robot').rating;
 play(FK,'robot',[true,true,true,true,true]);
 const after=FK.puzzleRating.summary('robot');assert.ok(after.rating>before,'five clean answers raise her rating');assert.equal(after.played,5,'all five first answers count');
 FK.puzzleRounds.complete('robot');
 const down=play(FK,'robot',[false,false,false]);
 assert.ok(FK.puzzleRating.summary('robot').rating<after.rating,'misses lower it');
 assert.equal(new Set(down.s.iterationIds).size,down.s.iterationIds.length,'no Aufgabe repeats within a round');
});
test('a very fast wrong answer is a guess: the Aufgabe keeps its rating and hers moves less',()=>{
 const slow=setup().FK,fast=setup().FK;
 const a=play(slow,'add',[false],5000).s.iterationIds[0],b=play(fast,'add',[false],900).s.iterationIds[0];
 assert.ok(slow.puzzleRating.item(a),'a considered wrong answer rates the Aufgabe');assert.equal(fast.puzzleRating.item(b),null,'a guess leaves the Aufgabe alone');
 assert.ok(fast.puzzleRating.summary('add').rating>slow.puzzleRating.summary('add').rating,'a guess costs her less');
});
test('the rating engine aims rounds at warm-up, edge and stretch and spots an exhausted Rätsel',()=>{
 const E=require('../js/friends/puzzle-rating.js');
 const items=[0,1,2,3].map(r=>({id:'x/'+r,r})),e=E.create(null,{rank:(_,it)=>it.r,subject:()=>'zahlen'});
 assert.deepEqual([0,1,2,3,4].map(i=>e.target('x',i)),[0.9,0.75,0.75,0.75,0.6]);
 assert.ok(Math.abs(e.expect('x',items[0],items)-0.75)<0.01,'a new Rätsel starts at three in four on its easiest Aufgabe');
 e.record('x',items[1],{correct:false,ms:4000},items);e.record('x',items[1],{correct:false,ms:4000},items);assert.equal(e.target('x',3),E.SURE,'two misses: a sure success next');
 assert.equal(e.choose('x',items.slice(1),E.SURE,()=>0,new Set(),items).id,'x/1','and the easiest open Aufgabe is chosen');
 for(let n=0;n<80;n++)e.record('x',items[2+n%2],{correct:true,ms:4000},items);
 assert.ok(e.itemRating('x',items[3])>=2,'one child moves an Aufgabe at most one Stufe');
 assert.ok(e.exhausted('x',items),'she solves even the hardest Aufgabe nine times in ten');
 const seeded=E.create(null,{rank:(_,it)=>it.r,subject:()=>'zahlen'});
 const used=seeded.replay([{event:'puzzle_attempt',puzzleId:'x',taskKey:'x/1@a',runId:'r',correct:true,activeMs:3000,timestamp:'1'},{event:'puzzle_attempt',puzzleId:'x',taskKey:'x/1@a',runId:'r',correct:false,timestamp:'2'},{event:'puzzle_attempt',development:true,puzzleId:'x',taskKey:'x/2@a',runId:'r',correct:true,timestamp:'3'}],(_,id)=>items.find(it=>it.id===id));
 assert.equal(used,1,'only the first answer of child play seeds the ratings');assert.ok(seeded.state.seeded);
});
test('the older child climbs a step in two or three flawless rounds, the kindergarten child more slowly',()=>{
 const E=require('../js/friends/puzzle-rating.js'),items=Array.from({length:9},(_,r)=>({id:'x/'+r,r:r/2})),climb=gentle=>{
  const e=E.create(null,{rank:(_,it)=>it.r,subject:()=>'zahlen',gentle:()=>gentle});for(let n=0;n<30;n++)e.record('x',items[n%2],{correct:n%5>0,ms:4000},items);
  const from=e.childRating('x',items);for(let n=0;n<15;n++)e.record('x',e.choose('x',items,e.target('x',n%5),()=>0,new Set(),items),{correct:true,ms:4000},items);return e.childRating('x',items)-from;};
 const older=climb(false),younger=climb(true);assert.ok(older>=1,'three flawless rounds: '+older);assert.ok(younger<older*.75,'younger: '+younger);
});
test('a guessed Aufgabe comes back early in the next round unless the setting turns it off',()=>{
 for(const on of [false,true]){
  const {FK}=setup();if(!on)FK.settings.set('puzzles.returnGuesses',false);
  const first=play(FK,'hide',[false,true,true,true,true]),guessed=first.s.iterationIds[0];
  FK.puzzleRounds.complete('hide');
  const next=FK.puzzleRounds.start('hide');
  assert.equal(next.iterationIds.slice(0,3).includes(guessed),on,on?'it returns early':'it stays away');
 }
});
test('no Aufgabe of a round repeats the material of another one, in any Rätsel and for both children',()=>{
 // Owner, 29 Dec 2026: the same word with another gap and the same four things with another one missing came in one round.
 const {FK}=setup(),M=FK.puzzleRounds.material,same=(a,b)=>{const x=item(a),y=item(b);return M(x).some(m=>M(y).includes(m));};
 const all=FK.friendsLibrary.catalogue().flatMap(g=>FK.puzzleCatalogue.iterations(g.id)),item=id=>all.find(it=>it.id===id).question;
 for(const [a,b]of [['vowels/word-0-1','vowels/word-0-3'],['treasure/0-0','treasure/0-3'],['friends-beaver/matrix-three-0-6','friends-beaver/matrix-three-0-8'],['robot/0-0','robot/plan-0'],['rocket/9-4','rocket/9-5'],['compare/10-7','balance/10=3'],['neighbours/4-both','neighbours/4-left'],['count/8-2','count/8-4'],['picnic/2-3','picnic/started-2-3'],['picnic/doppelt-0','picnic/weniger-0'],['friends-bird/rhyme-4','friends-bird/rhyme-6']])assert.ok(same(a,b),a+' and '+b);
 for(const [a,b]of [['treasure/0-0','treasure/1-0'],['vowels/word-0-1','vowels/word-1-1'],['robot/0-0','robot/0-1']])assert.ok(!same(a,b),a+' and '+b);
 for(const young of [false,true])for(let child=0;child<4;child++){
  const {FK}=setup(young?{player:{young:()=>true,namespace:()=>'child2',guest:()=>false}}:{});
  for(const {id}of FK.friendsLibrary.catalogue()){
   // The younger child's easiest step of count has only three numbers; staying easy comes first there.
   if(young&&(!FK.kindergarten.has(id)||id==='count'))continue;
   for(let round=0;round<5;round++){
    const {s}=play(FK,id,[0,1,2,3,4].map(i=>(child*7+round*3+i*5)%4!==0)),all=s.questions.flatMap(q=>[...new Set(FK.puzzleRounds.material(q))]);
    assert.equal(new Set(s.iterationIds).size,5,id);assert.equal(new Set(all).size,all.length,`${id}: ${s.iterationIds.join(', ')}`);FK.puzzleRounds.complete(id);
   }
  }
 }
});
test('the Lernweg names a Kann-Satz for every Stufe of every Rätsel and follows her rating',()=>{
 const {FK}=setup(),L=FK.puzzleLevels,W=FK.lernweg;
 for(const g of FK.friendsLibrary.catalogue())if(L.has(g.id))for(const [level]of L.distribution(g.id))assert.ok(W.step(g.id,level),g.id+' '+level+' has a Kann-Satz');
 assert.equal(W.where('add',-5).can,null,'a beginner can nothing yet');assert.equal(W.where('add',-5).next.text,'Plus bis 5');
 assert.equal(W.where('add',1+Math.log(3)).can.text,'Plus bis 10, minus bis 5');assert.equal(W.where('add',1+Math.log(3)).next.text,'Plus bis 20 ohne Zehnerübergang, minus bis 10');
 const met=W.where('count',9,new Set(['1.1']));assert.equal(met.can.text,W.step('count','1.1').text??W.step('count','1.1'),'a Stufe she never met is not claimed');assert.ok(met.next);
 assert.equal(W.where('add',9).next,null,'nothing harder after the last step');
});
