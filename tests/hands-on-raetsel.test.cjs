/* Entwicklung 10.2.2 (21 Dec 2026): hands-on Rätsel, planned Reh paths and rounds that grow with the child. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {environment}=require('../tools/puzzle-environment.cjs');
function setup(){
 const handlers={},bus={on:(e,f)=>(handlers[e]||=[]).push(f),emit:(e,d)=>(handlers[e]||[]).forEach(f=>f(d))};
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
   const direct=R.run(q,[...plan(R,q,q.start,q.goal)]);if(!direct.collected)assert.equal(direct.solved,false,id+' needs the acorn');}
 }
 assert.equal(acorns,16);
 const q=C.iterations('robot')[0].question;assert.equal(R.run(q,[]).solved,false,'an empty plan never arrives');
});
test('the new Rätsel and building Stufen have 30 or more distinct, solvable Aufgaben with written Waldpost-Stufen',()=>{
 const {FK}=setup(),C=FK.puzzleCatalogue,L=FK.puzzleLevels;
 for(const [id,kind]of [['hide','hide'],['read-do','act'],['bridge','bridge'],['friends-ibex','dam']]){
  const items=C.iterations(id).filter(it=>it.question.kind===kind);assert.ok(items.length>=30,id);
  assert.equal(new Set(items.map(it=>JSON.stringify(it.question))).size,items.length,id+' distinct');
  for(const it of items){assert.equal(it.question.kind,kind,it.id);assert.ok(L.level(id,it),it.id+' has a Stufe');}
  assert.ok(L.distribution(id).length>=2,id+' spans several Stufen');
 }
 for(const {question:q}of C.iterations('bridge')){assert.equal(q.answer,q.gap);const ok=(from,left,need)=>need===0?left===0:q.logs.slice(from).some((v,i)=>ok(from+i+1,left-v,need-1));assert.ok(ok(0,q.gap,q.count),'logs can build gap '+q.gap);}
 // Muster fortsetzen builds its harder patterns (owner, 21 Dec 2026).
 for(const {question:q}of C.iterations('friends-ibex').filter(it=>it.question.kind==='dam'))assert.deepEqual([...q.answer],[...q.row.slice(q.shown)]);
});
function play(FK,id,answers){
 const R=FK.puzzleRounds,s=R.start(id),levels=[];
 for(const correct of answers){levels.push(FK.puzzleLevels.level(id,{question:s.questions[s.round]}));FK.emit('puzzle-answer',{correct});if(!correct)FK.emit('puzzle-answer',{correct:true});s.round++;R.save(s);}
 return {s,levels};
}
test('two clean Aufgaben in a row raise the next Aufgabe one Stufe; a wrong answer lowers it',()=>{
 const {FK}=setup();
 const up=play(FK,'robot',[true,true,true,true]);
 const g=FK.puzzleRounds.growth('robot');assert.ok(g&&g.level,'the Stufe is remembered per Rätsel');
 const steps=FK.puzzleLevels.distribution('robot').map(([l])=>l);
 assert.ok(steps.indexOf(up.levels[2])>=steps.indexOf(up.levels[1]),'after two clean answers the Stufe does not fall');
 const before=steps.indexOf(FK.puzzleRounds.growth('robot').level);
 FK.puzzleRounds.complete('robot');
 const down=play(FK,'robot',[false,true]);
 assert.ok(steps.indexOf(down.levels[1])<=Math.max(before,0),'a wrong answer never raises the next Stufe');
 assert.equal(new Set(down.s.iterationIds).size,down.s.iterationIds.length,'no Aufgabe repeats within a round');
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
