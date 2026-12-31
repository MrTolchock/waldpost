/* The kindergarten player (js/core/player.js, js/friends/kindergarten.js; design/LEVELS.md «Kindergarten»). */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {setup}=require('../tools/puzzle-catalogue.cjs'),{environment}=require('../tools/puzzle-environment.cjs');
const root=path.join(__dirname,'..'),PICKS={picnic:25,'friends-ibex':105,hide:30,robot:84,neighbours:90,balance:72,count:24,treasure:14};

test('she gets exactly the Rätsel the owner picked, at every level but without reading, each step with a Kann-Satz',()=>{
 const {FK}=setup(),K=FK.kindergarten;
 const hers=FK.friendsLibrary.catalogue().filter(g=>K.picked(g.id));
 assert.deepEqual(Object.fromEntries(hers.map(g=>[g.id,K.items(g.id).length]).sort()),Object.fromEntries(Object.entries(PICKS).sort()));
 assert.ok(new Set(hers.map(g=>g.host)).size>=5,'enough friends for letters');
 for(const g of hers){
  assert.ok(K.rule(g.id));
  for(const [l] of K.distribution(g.id)){assert.ok(K.step(l),l);assert.ok(K.STEPS[g.id]?.[l]||FK.lernweg.step(g.id,l),g.id+' '+l+' has a Kann-Satz');}
 }
 assert.ok(K.items('picnic').every(it=>!it.question.goal),'no sentence to read');
 for(const id of Object.keys(PICKS))assert.ok(K.distribution(id)[0][1]>=({count:3,treasure:8}[id]||9),id+' starts with enough easy Aufgaben');
});

function young(){
 const {FK}=setup(),ns='child2';FK.player={young:()=>true,namespace:()=>ns,guest:()=>false};
 return FK;
}
test('her first rounds are easy, distinct and only hers',()=>{
 const FK=young(),K=FK.kindergarten;for(const g of FK.friendsLibrary.catalogue())if(K.has(g.id))K.pick(g.id,true);assert.equal(FK.friendsLibrary.forPlayer().length,13);const easiest=id=>K.distribution(id)[0][0];
 for(const g of FK.friendsLibrary.forPlayer()){
  const ids=new Set(K.items(g.id).map(it=>it.id)),s=FK.puzzleRounds.start(g.id);
  assert.equal(new Set(s.iterationIds).size,5);assert.ok(s.iterationIds.every(id=>ids.has(id)),g.id);
  assert.equal(K.level(g.id,K.items(g.id).find(it=>it.id===s.iterationIds[0])),easiest(g.id),g.id+' starts with her easiest Stufe');
  assert.ok(FK.puzzleCatalogue.matchesSession(s),'an open round is found again');
 }
});

test('a new round begins at her easiest Stufe also when the lot first puts its few Aufgaben on later places',()=>{
 const FK=young(),K=FK.kindergarten,C=FK.puzzleCatalogue,items=K.items('count'),low=K.distribution('count')[0][0],easy=items.filter(it=>K.level('count',it)===low),hard=items.filter(it=>K.level('count',it)!==low);assert.equal(easy.length,3);
 K.select=()=>C.prepare([hard[0],hard[1],...easy],1);
 for(let n=0;n<20;n++){FK.puzzleRounds.clear('count');const s=FK.puzzleRounds.start('count');assert.equal(new Set(s.iterationIds).size,5);
  assert.deepEqual(s.iterationIds.slice(0,3).sort(),easy.map(it=>it.id).sort());}
});

// Plays whole rounds as she would; answer(level index of the Aufgabe within its Rätsel) → right on the first try?
function play(id,rounds,answer,prime){
 const on={},{FK}=environment({review:false,fields:{on:(e,f)=>on[e]=f,player:{young:()=>true,namespace:()=>'child2',guest:()=>false}}}),K=FK.kindergarten,R=FK.puzzleRounds,out=[];
 prime?.(FK);
 for(let k=0;k<rounds;k++){const s=R.start(id),steps=K.distribution(id).map(([l])=>l),round=[];
  for(let i=0;i<5;i++){const item=s.iterationIds[i],at=steps.indexOf(K.level(id,K.items(id).find(x=>x.id===item)));round.push({item,at});on['puzzle-answer']({correct:answer(at),ms:5000});s.round=i+1;R.save(s);}
  out.push(round);R.complete(id);}
 return out;
}
test('a beginner stays with the easiest Aufgaben until she manages them',()=>{
 for(const id of Object.keys(PICKS))for(const round of play(id,8,()=>false))assert.ok(round.every(x=>x.at<=(id==='count'?1:0)),id);
});
// Only three numbers of the chestnuts stand on her easiest step, and one round never repeats an Aufgabe.
test('doing well elsewhere does not skip the easiest Aufgaben, and nobody jumps a step',()=>{
 const prime=FK=>{for(const id of ['picnic','robot'])for(const it of FK.kindergarten.items(id))FK.puzzleRating.record(id,it.id,{correct:true,ms:5000});};
 for(const id of ['count','friends-ibex','hide','balance','neighbours']){
  const rounds=play(id,25,()=>true,prime);assert.ok(id==='count'?rounds[0].filter(x=>x.at===0).length===3:rounds[0].slice(0,4).every(x=>x.at===0),id+' starts at its easiest');
  let top=0;for(const {at} of rounds.flat()){assert.ok(at<=top+1,id+' climbs step by step');top=Math.max(top,at);}
  assert.ok(top>=2,id+' gets harder when all goes well');
 }
});
test('her Aufgaben do not come back in the next round while others are left',()=>{
 for(const id of ['picnic','friends-ibex','hide','robot','balance']){const rounds=play(id,8,()=>true);
  for(let k=1;k<rounds.length;k++){const before=new Set(rounds[k-1].map(x=>x.item));assert.ok(rounds[k].filter(x=>before.has(x.item)).length<=1,id+' round '+k);}}
});

// The rating of her first n Aufgaben of a Rätsel, all right on the first try.
const learn=(FK,id,n)=>FK.kindergarten.items(id).slice().sort((a,b)=>FK.kindergarten.step(FK.kindergarten.level(id,a)).rank-FK.kindergarten.step(FK.kindergarten.level(id,b)).rank).slice(0,n).forEach(it=>FK.puzzleRating.record(id,it.id,{correct:true,ms:5000}));
test('a further Rätsel is recommended only when she manages what it builds on',()=>{
 const {FK}=environment({review:false,fields:{player:{young:()=>true,namespace:()=>'child2',guest:()=>false}}}),K=FK.kindergarten;let letters=0;FK.friends={mail:()=>({completed:letters})};
 assert.equal(K.recommend(),null);
 for(const id of ['picnic','friends-ibex'])learn(FK,id,30);
 assert.equal(K.recommend(),null,'other skills do not count');
 learn(FK,'hide',30);learn(FK,'count',22);assert.equal(K.recommend(),null,'one of two is not enough');
 learn(FK,'balance',45);const r=K.recommend();assert.equal(r.id,'add');assert.equal(r.starts,'Plus bis 5');assert.ok(r.because.every(Boolean));
 K.later('add');assert.notEqual(K.recommend()?.id,'add');letters=9;assert.notEqual(K.recommend()?.id,'add');letters=10;assert.equal(K.recommend().id,'add','asked again after ten letters');
 assert.ok(K.pick('add',true));assert.ok(FK.friendsLibrary.forPlayer().some(g=>g.id==='add'));assert.notEqual(K.recommend()?.id,'add');
 K.pick('add',false);assert.notEqual(K.recommend()?.id,'add','switched off by hand: not suggested again');
 for(const [id,needs] of Object.entries(K.NEEDS)){assert.ok(!K.PICKS.includes(id));for(const [n,l] of needs)assert.ok(K.distribution(n).some(([x])=>x===l),id+' builds on a real step');}
 for(const id of ['friends-bird','syllable','friends-badger','vowels','read-puzzle'])assert.ok(!(id in K.NEEDS),id+' is never recommended');
});
test('the parent switches Rätsel on and off; three friends always keep one, reading stays out, and it is saved',()=>{
 const player={young:()=>true,namespace:()=>'child2',guest:()=>false},{FK,memory}=environment({review:false,fields:{player}}),K=FK.kindergarten;
 for(const id of K.PICKS)K.pick(id,false);
 assert.equal(new Set(FK.friendsLibrary.forPlayer().map(g=>g.host)).size,3);assert.equal(K.pick('friends-badger',true),false);assert.ok(K.pick('friends-bird',true));
 const again=environment({review:false,saved:memory,fields:{player}}).FK;assert.equal(again.friendsLibrary.forPlayer().map(g=>g.id).join(),FK.friendsLibrary.forPlayer().map(g=>g.id).join());
 const broken=environment({review:false,saved:[['farbtupf.kindergarten.child2.v1','{"on":[],"later":5}']],fields:{player}}).FK;assert.equal(broken.friendsLibrary.forPlayer().length,8,'a damaged choice falls back to the picks');
});
test('the Rätsel added on 31 Dec 2026 are on for every device, also where they were switched off before; switched off afterwards they stay off',()=>{
 const player={young:()=>true,namespace:()=>'child2',guest:()=>false},key='farbtupf.kindergarten.child2.v1',load=saved=>environment({review:false,saved,fields:{player}});
 const old=load([[key,JSON.stringify({version:1,on:{balance:false,count:false,treasure:false,robot:false,add:true},later:{count:3}})]]),K=old.FK.kindergarten;
 for(const id of K.ADDED)assert.ok(K.picked(id),id);assert.equal(K.picked('robot'),false,'other switches stay');assert.ok(K.picked('add'));
 assert.ok(K.pick('count',false));const again=load([...old.memory]).FK.kindergarten;assert.equal(again.picked('count'),false);assert.ok(again.picked('balance'));assert.equal(again.picked('robot'),false);
});

test('the older child keeps every Rätsel and the written Stufen',()=>{
 const {FK}=setup();
 assert.deepEqual(FK.friendsLibrary.forPlayer().map(g=>g.id),FK.friendsLibrary.catalogue().map(g=>g.id));
 assert.ok(FK.puzzleRating.has('vowels'));assert.equal(FK.puzzleRating.summary('count').stufe,'1.1');
});

function player({choice,search='',site=false,version='12.0',mark=''}={}){
 const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
 const sessionStorage=mem(),localStorage=mem();if(choice)sessionStorage.setItem('waldpost.player',choice);if(mark)sessionStorage.setItem('waldpost.dev-entered',mark);
 const location={hostname:'example.org',search,href:'https://example.org/'+search,reload(){}},window={FK:{DEV_SITE:site,VERSION:version,devSite:{MARK:'waldpost.dev-entered'}}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'js/core/player.js'),'utf8'),{window,sessionStorage,localStorage,location,URLSearchParams,URL});
 return Object.assign(window.FK.player,{mark:()=>sessionStorage.getItem('waldpost.dev-entered'),localStorage});
}
test('each player has an own save; both children have a name and a play log',()=>{
 assert.equal(player({choice:'child'}).namespace(),'','the older child keeps the original keys');
 const P=player({choice:'child2'});assert.equal(P.namespace(),'child2');assert.ok(P.records());assert.ok(P.young());assert.equal(P.needsChoice(),false);
 assert.equal(P.label('child2'),'Kind 2');P.setName('  Test  Name ','child2');assert.equal(P.label('child2'),'Test Name');assert.equal(P.label(),'Kind 1');
 assert.equal(player({choice:'guest'}).records(),false);assert.equal(player({choice:'guest'}).young(),false);
 assert.equal(player({search:'?player=child2'}).id(),'child2');
});
test('the development copy can try her game with a development save and without a play log',()=>{
 const P=player({site:true,choice:'dev-child2'});assert.equal(P.id(),'dev');assert.ok(P.young());assert.equal(P.namespace(),'development.child2');assert.equal(P.records(),false);
 assert.equal(player({site:true,choice:'dev'}).young(),false);
});
test('she joins the children\'s version with version 12; version 11 never opens her game',()=>{
 for(const version of ['10.2','11.0','11.4']){
  assert.equal(player({version}).kindergarten,false,version);
  for(const P of [player({version,choice:'child2'}),player({version,search:'?player=child2'})]){assert.equal(P.young(),false);assert.equal(P.id(),'child');assert.equal(P.namespace(),'');assert.ok(P.needsChoice(),'the question is asked again');}
 }
 assert.equal(player({version:'12.0'}).kindergarten,true);assert.equal(player({version:'11.0',search:'?kindergarten=1'}).kindergarten,false,'no URL switch on the real site');
});
test('the children\'s version opens her test game in the development copy, and it can start again',()=>{
 const P=player({version:'11.0',site:true,mark:'kindergarten:123'});assert.ok(P.young());assert.equal(P.needsChoice(),false);assert.equal(P.records(),false);assert.equal(P.mark(),'players:123','«Zurück zu allen Rätseln» is not overruled by the next reload');
 P.localStorage.setItem('farbtupf.ratings.development.child2.v1','x');P.localStorage.setItem('farbtupf.ratings.child2.v1','x');assert.ok(P.resetYoungTest());
 assert.equal(P.localStorage.getItem('farbtupf.ratings.development.child2.v1'),null);assert.equal(P.localStorage.getItem('farbtupf.ratings.child2.v1'),'x','her real ratings stay');
 assert.equal(player().resetYoungTest(),false,'only in the development copy');
});
