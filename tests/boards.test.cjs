/* Waage and Walduhr: the Aufgaben add up, the cards hold one right answer, and the hands never start on the right time. */
const test=require('node:test'),assert=require('node:assert/strict'),{setup}=require('../tools/puzzle-catalogue.cjs');
const {FK}=setup(),C=FK.puzzleCatalogue,sum=a=>a.reduce((x,y)=>x+y,0),questions=id=>C.iterations(id).map(it=>it.question);
test('Waage: exactly one card makes both sides equally heavy',()=>{
 const slots=[0,0,0];assert.equal(questions('balance').length,28);
 for(const q of questions('balance')){
  const right=q.choices.filter(v=>sum(q.right)+v===sum(q.left));assert.deepEqual([...right],[q.answer]);
  assert.ok(sum(q.left)<=20&&q.left.length+q.right.length<=3&&q.left.length<=2&&q.right.length===1,'no plain sums');
  assert.deepEqual([...q.choices],[0,1,2].map(i=>q.choices[0]+i));assert.ok(q.choices[0]>=1);slots[q.choices.indexOf(q.answer)]++;
 }
 assert.ok(Math.max(...slots)<=12,'the place of the right card gives nothing away: '+slots);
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
test('both belong to the Waldkauz, have their Stufen and Kann-Sätze, and wait for the owner’s review',()=>{
 for(const id of ['balance','clock']){
  const p=C.puzzle(id);assert.equal(p.host,'owl');assert.equal(p.screen,'board');assert.ok(p.instruction);assert.equal(FK.puzzleReview.ready(id),false);
  for(const {level}of FK.puzzleLevels.levels(id))assert.ok(FK.lernweg.step(id,level),id+' '+level);
  for(let seed=0;seed<20;seed++){const s=C.select(id,seed);assert.equal(new Set(s.map(it=>it.id)).size,5);}
 }
});
