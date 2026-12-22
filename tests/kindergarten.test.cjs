/* The kindergarten player (js/core/player.js, js/friends/kindergarten.js; design/LEVELS.md «Kindergarten»). */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {setup}=require('../tools/puzzle-catalogue.cjs');
const root=path.join(__dirname,'..'),READING=['friends-badger','read-do','read-puzzle','vowels'];

test('her Rätsel need no reading, and every Stufe has enough Aufgaben and a Kann-Satz',()=>{
 const {FK}=setup(),K=FK.kindergarten;
 for(const id of READING)assert.equal(K.has(id),false,id);
 const hers=FK.friendsLibrary.catalogue().filter(g=>K.has(g.id));assert.equal(hers.length,11);
 assert.ok(new Set(hers.map(g=>g.host)).size>=6,'enough friends for letters');
 for(const g of hers){
  assert.ok(K.items(g.id).length>=10,g.id+' can fill two rounds without repeating');assert.ok(K.rule(g.id));
  for(const [l] of K.distribution(g.id)){assert.ok(K.step(l),l);assert.ok(K.STEPS[g.id]?.[l]||FK.lernweg.step(g.id,l),g.id+' '+l+' has a Kann-Satz');}
 }
 assert.ok(K.items('count').every(it=>it.question.count<=10));assert.ok(K.items('compare').every(it=>Math.max(it.question.a,it.question.b)<=10));
});

function young(){
 const {FK}=setup(),ns='child2';FK.player={young:()=>true,namespace:()=>ns,guest:()=>false};
 return FK;
}
test('her first rounds are easy, distinct and only hers',()=>{
 const FK=young(),K=FK.kindergarten,easiest=id=>K.distribution(id)[0][0];
 for(const g of FK.friendsLibrary.forPlayer()){
  const ids=new Set(K.items(g.id).map(it=>it.id)),s=FK.puzzleRounds.start(g.id);
  assert.equal(new Set(s.iterationIds).size,5);assert.ok(s.iterationIds.every(id=>ids.has(id)),g.id);
  assert.equal(K.level(g.id,K.items(g.id).find(it=>it.id===s.iterationIds[0])),easiest(g.id),g.id+' starts with her easiest Stufe');
  assert.ok(FK.puzzleCatalogue.matchesSession(s),'an open round is found again');
 }
});

test('the older child keeps every Rätsel and the written Stufen',()=>{
 const {FK}=setup();
 assert.deepEqual(FK.friendsLibrary.forPlayer().map(g=>g.id),FK.friendsLibrary.catalogue().map(g=>g.id));
 assert.ok(FK.puzzleRating.has('vowels'));assert.equal(FK.puzzleRating.summary('count').stufe,'1.1');
});

function player({choice,search='',site=false}={}){
 const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
 const sessionStorage=mem(),localStorage=mem();if(choice)sessionStorage.setItem('waldpost.player',choice);
 const location={hostname:'example.org',search,href:'https://example.org/'+search,reload(){}},window={FK:{DEV_SITE:site}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'js/core/player.js'),'utf8'),{window,sessionStorage,localStorage,location,URLSearchParams,URL});
 return window.FK.player;
}
test('each player has an own save; both children have a name and a play log',()=>{
 assert.equal(player({choice:'child'}).namespace(),'','the older child keeps the original keys');
 const P=player({choice:'child2'});assert.equal(P.namespace(),'child2');assert.ok(P.records());assert.ok(P.young());assert.equal(P.needsChoice(),false);
 assert.equal(P.label('child2'),'Kind 2');P.setName('  Test  Name ','child2');assert.equal(P.label('child2'),'Test Name');assert.equal(P.label(),'Kind');
 assert.equal(player({choice:'guest'}).records(),false);assert.equal(player({choice:'guest'}).young(),false);
 assert.equal(player({search:'?player=child2'}).id(),'child2');
});
test('the development copy can try her game with a development save and without a play log',()=>{
 const P=player({site:true,choice:'dev-child2'});assert.equal(P.id(),'dev');assert.ok(P.young());assert.equal(P.namespace(),'development.child2');assert.equal(P.records(),false);
 assert.equal(player({site:true,choice:'dev'}).young(),false);
});
