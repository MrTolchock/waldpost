/* The two Rätsel at the Igel's: chestnuts in boards of ten, and his list for the winter nest. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{setup}=require('../tools/puzzle-catalogue.cjs');
const {FK}=setup(),C=FK.puzzleCatalogue,read=f=>fs.readFileSync(path.join(__dirname,'../js/friends/boards',f),'utf8'),n=(code,name)=>Number(code.match(new RegExp(name+' = (\\d+)'))[1]);
test('both belong to the Igel, are played in the forest and have 32 Aufgaben',()=>{for(const id of ['count','treasure']){const p=C.puzzle(id);assert.equal(p.host,'hedgehog');assert.equal(p.screen,'board');assert.equal(C.iterations(id).length,32);}});
test('every number of chestnuts comes once and finds room on the stump and in five boards',()=>{
 const items=C.iterations('count'),room=n(read('chestnuts.js'),'LOOSE');assert.equal(new Set(items.map(it=>it.question.count)).size,items.length);
 for(const {id,question:q} of items){assert.equal(q.count,q.answer,id);assert.ok(q.count<=50,id);if(q.lay){assert.equal(q.choices,undefined);assert.ok(q.count%10<=9&&q.count>=20,id);}else{const loose=q.count-10*q.full;assert.ok(loose>0&&loose+q.others<=room,id);assert.ok(q.full<=3,id);}}
});
test('everything on the list and in its place lies on the moss, with something else beside it',()=>{
 const code=read('finds.js'),made=new Set([...code.matchAll(/^ {4}(\p{Lu}\p{L}+)(?:\(\)|:)/gmu)].map(m=>m[1]).concat([...code.match(/FROM = \{(.*)\};/)[1].matchAll(/(\p{Lu}\p{L}+): (?:\[|null)/gu)].map(m=>m[1]))),basket=8;
 for(const {id,question:q} of C.iterations('treasure')){
  const bank=q.bank.flat(),many=(l,w)=>l.filter(x=>x===w).length;assert.equal(q.bank.length,2);assert.ok(q.bank.every(r=>r.length<=7),id);for(const w of new Set(bank))assert.ok(made.has(w),id+' '+w);
  for(const w of new Set([...q.list,...q.answer]))assert.ok(many(bank,w)>=Math.max(many(q.list,w),many(q.answer,w)),id+' '+w);
  assert.ok(new Set(bank).size>new Set(q.answer).size,id+' has something that does not belong');assert.ok(q.answer.length>=3&&q.answer.length<=6&&q.answer.length<basket,id);
  if(q.change){assert.ok(q.list.includes(q.change[0])&&!q.list.includes(q.change[1]),id);assert.deepEqual([...q.answer],[...q.list].map(w=>w===q.change[0]?q.change[1]:w));}else assert.deepEqual([...q.answer],[...q.list]);
  if(q.lines&&q.lines.length<q.list.length)assert.equal(q.lines.reduce((s,l)=>s+parseInt(l,10),0),q.list.length,id+' amounts');
 }
});
test('nothing there is easily taken for something else (owner, 1 Jan 2027)',()=>{
 const gone=/Nuss|Nüsse|Eichel|Kastanie|Hagebutte|Heidelbeere|Himbeere/;for(const {id,question:q} of C.iterations('treasure')){assert.doesNotMatch(JSON.stringify(q),gone,id);const on=new Set(q.bank.flat());assert.ok(!(on.has('Apfel')&&on.has('Erdbeere')),id+' two red fruits');
  // the sentence says «Statt der … lieber die …»
  if(q.change)for(const w of q.change)assert.ok(['Feder','Banane','Karotte','Erdbeere','Glocke','Tasse'].includes(w),id+' '+w);}
});
