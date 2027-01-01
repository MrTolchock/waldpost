/* Read, then do it: every Aufgabe of the Dachs can be laid, asks for a change, and has one end only. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{setup}=require('../tools/puzzle-catalogue.cjs');
const {FK}=setup(),C=FK.puzzleCatalogue,L=FK.puzzleLevels,items=C.iterations('friends-badger'),read=f=>fs.readFileSync(path.join(__dirname,'../js/friends/boards',f),'utf8');
const ROOM={Baumstumpf:1,'auf der Bank':3,'unter der Bank':3,Korb:4,'neben dem Baumstumpf':1,'neben dem Korb':1,Boden:5},GROUND='Boden';
test('it belongs to the Dachs, is played in the forest and replaces the pictures',()=>{const p=C.puzzle('friends-badger');assert.equal(p.host,'badger');assert.equal(p.screen,'board');assert.equal(items.length,63);assert.ok(items.every(it=>it.question.kind==='tidy'));assert.equal(new Set(items.map(it=>it.question.text)).size,63);});
test('the places are those of the scene',()=>{const code=read('tidy.js');for(const at of Object.keys(ROOM))assert.ok(code.includes("'"+at+"'"),at);});
test('every thing is made, finds room at the start and at the end, and something moves',()=>{
 const code=read('finds.js'),made=new Set([...code.matchAll(/^ {4}(\p{Lu}\p{L}+)(?:\(\)|:)/gmu)].map(m=>m[1]).concat([...code.match(/FROM = \{(.*)\};/)[1].matchAll(/(\p{Lu}\p{L}+): (?:\[|null)/gu)].map(m=>m[1])));
 for(const {id,question:q} of items){
  const first=q.things.map(t=>t[1]||GROUND),end=first.map((at,i)=>q.answer[i]||at),many=(l,at)=>l.filter(x=>x===at).length;
  for(const [w] of q.things){const [name,how]=w.split(' ');assert.ok(made.has(name),id+' '+w);if(how)assert.ok((name==='Blatt'?['rot','gelb','braun']:name==='Stein'?['gross','klein']:[]).includes(how),id+' '+w);}
  for(const l of [first,end])for(const at of l)assert.ok(at in ROOM&&many(l,at)<=ROOM[at],id+' '+at);
  for(const [i,at] of Object.entries(q.answer)){assert.ok(q.things[i],id);assert.notEqual(at,first[i],id);assert.notEqual(at,GROUND,id);}
  assert.ok(q.things.length>=3&&q.things.length<=5,id);if(q.sit)assert.ok(!end.includes('auf der Bank'),id+' the bench is free');
 }
});
test('the text fits its place and names, part by part, everything that moves',()=>{
 for(const {id,question:q} of items){assert.equal(q.parts.map(p=>p[0]).join(' '),q.text,id);assert.ok(q.text.length<=112,id+' '+q.text.length);assert.ok(!q.text.includes('ß'),id);const told=new Set(q.parts.flatMap(p=>p[1]));for(const i of Object.keys(q.answer))assert.ok(told.has(Number(i)),id+' '+i);for(const i of told)assert.ok(q.things[i],id);
  // «alles andere» would also mean what lies on the ground
  if(/alles andere/i.test(q.text)&&!/bleibt liegen/.test(q.text))assert.ok(q.things.every(t=>t[1]),id);}
});
test('the Stufen follow the written rule and each has enough for a round',()=>{const n={};for(const it of items){const l=L.level('friends-badger',it).id||L.level('friends-badger',it);n[l]=(n[l]||0)+1;}assert.deepEqual(n,{'1.2':8,'1.3':15,'1.4':14,'2.1':15,'2.2':11});});
test('nothing there is easily taken for something else (owner, 1 Jan 2027)',()=>{
 const gone=/Nuss|Nüsse|Eichel|Kastanie|Hagebutte|Heidelbeere|Himbeere/;for(const {id,question:q} of items){assert.doesNotMatch(JSON.stringify(q),gone,id);}
});
