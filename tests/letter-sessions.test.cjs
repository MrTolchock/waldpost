const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const content=require('../js/friends/content.js'),{create}=require('../js/friends/state.js');
function fixture(saved,options={}){const map=new Map(saved||[]),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};return{map,storage,state:create({storage,content,puzzleHosts:()=>Object.keys(content.hosts).filter(id=>id!=='fish'),...options})};}
test('each parent-chosen limit counts whole puzzles and ends with home, sleep and a durable game over',()=>{
 for(const limit of [1,2,3,11,50]){
  const {state:s,storage}=fixture();assert.ok(s.startLetterSession(limit));assert.equal(s.mail().phase,'den-letter');assert.equal(s.mail().session.completed,0);
  for(let n=0;n<limit;n++){
   assert.ok(s.openLetter());const host=s.mail().host;assert.ok(s.canPuzzle(host));assert.equal(s.canPuzzle(host==='bird'?'mouse':'bird'),false);
   assert.equal(s.completeMail('mailman'),false);assert.ok(s.completeMail(host));assert.equal(s.completeMail(host),false);assert.equal(s.mail().session.completed,n+1);
   assert.equal(s.mail().phase,n+1===limit?'return-home':'to-mailman');assert.deepEqual(create({storage,content}).mail(),s.mail());
  }
  assert.equal(s.openLetter(),false);assert.equal(s.canPuzzle(s.mail().host),false);assert.equal(s.finishLetterSession(),false);assert.ok(s.beginSleep());assert.equal(s.beginSleep(),false);assert.ok(s.finishLetterSession());assert.equal(s.finishLetterSession(),false);
  const restored=create({storage,content});assert.equal(restored.mail().phase,'finished');assert.equal(restored.openLetter(),false);assert.equal(restored.canPuzzle(restored.mail().host),false);
  const host=restored.mail().host;assert.ok(restored.startLetterSession(2));assert.equal(restored.mail().phase,'den-letter');assert.notEqual(restored.mail().host,host);assert.equal(restored.mail().session.completed,0);
 }
});
test('limit changes apply before the first letter or to the next journey, without resetting an active allowance',()=>{
 const {state:s,storage}=fixture();assert.ok(s.setLetterLimit(5));assert.equal(s.mail().session.limit,5);s.openLetter();s.completeMail(s.mail().host);assert.ok(s.setLetterLimit(1));assert.equal(s.get().settings.letterLimit,1);assert.equal(s.mail().session.limit,5);assert.equal(s.mail().session.completed,1);
 for(const n of [0,-1,1.5,51,'3',NaN])assert.equal(s.setLetterLimit(n),false);
 const r=create({storage,content});assert.equal(r.mail().session.completed,1);assert.equal(r.mail().session.limit,5);assert.ok(r.startLetterSession());assert.equal(r.mail().session.limit,1);assert.equal(r.mail().phase,'den-letter');
});
test('failed completion does not spend a letter; failed sleep and restart preserve their durable phases',()=>{
 const {state:s,storage}=fixture();s.startLetterSession(1);s.openLetter();const set=storage.setItem;storage.setItem=(key,v)=>{if(key===s.key)throw Error('quota');set(key,v);};assert.equal(s.completeMail(s.mail().host),false);assert.equal(s.mail().session.completed,0);assert.equal(s.mail().phase,'to-friend');
 storage.setItem=set;assert.ok(s.completeMail(s.mail().host));storage.setItem=(key,v)=>{if(key===s.key)throw Error('quota');set(key,v);};assert.equal(s.beginSleep(),false);assert.equal(s.mail().phase,'return-home');assert.equal(s.startLetterSession(3),false);assert.equal(s.mail().session.limit,1);
});
test('old mail and dormant timer preferences survive without granting an unlimited session',()=>{
 const {state:s,storage,map}=fixture(),old=s.get();delete old.mail.session;delete old.settings.letterLimit;old.mail.phase='to-mailman';old.mail.completed=17;old.legacyField={keep:true};storage.setItem(s.key,JSON.stringify(old));storage.setItem('farbtupf.timer.v1','{"version":1,"mode":"countdown","running":true}');
 const r=create({storage,content});assert.equal(r.blocked,false);assert.equal(r.mail().session.limit,3);assert.equal(r.mail().session.completed,1);assert.equal(r.get().mail.completed,17);assert.deepEqual(r.get().legacyField,{keep:true});assert.equal(map.get('farbtupf.timer.v1'),'{"version":1,"mode":"countdown","running":true}');assert.ok(r.openLetter());
});
test('inconsistent session budgets are rejected instead of silently removing the limit',()=>{
 for(const change of [s=>s.mail.session.limit=0,s=>s.mail.session.completed=4,s=>s.mail.phase='finished',s=>delete s.mail.session&& (s.mail.phase='return-home')]){
  const {state:s,storage}=fixture(),bad=s.get();change(bad);storage.setItem(s.key,JSON.stringify(bad));storage.removeItem(s.key+'.backup');const r=create({storage,content});assert.equal(r.blocked,true);assert.equal(r.openLetter(),false);
 }
});
test('no timer runtime, stylesheet or initialization remains in the active app',()=>{
 for(const p of ['index.html','sw.js','js/app.js','js/friends/settings.js'])assert.doesNotMatch(fs.readFileSync(p,'utf8'),/timerUI|playTimer|css\/timer|js\/(core|ui)\/timer/);
});

test('unassigned Fisch is excluded from invitations without hiding the character',()=>{
 const {storage}=fixture(),s=create({storage,content,puzzleHosts:()=>Object.keys(content.hosts).filter(id=>id!=='fish'),eligible:()=>true});assert.ok(s.startLetterSession(30));
 for(let n=0;n<30;n++){assert.notEqual(s.mail().host,'fish');assert.equal(s.mail().remaining.includes('fish'),false);assert.ok(s.openLetter());assert.ok(s.completeMail(s.mail().host));}
 assert.equal(s.mail().phase,'return-home');
});
test('saved invitations to an unassigned character are retargeted without losing letter progress or the saved world',()=>{
 for(const phase of ['den-letter','to-friend','to-mailman','return-home','sleeping','finished']){
  const {map,state:s}=fixture(),raw=s.get();raw.mail.host='fish';raw.mail.phase=phase;raw.mail.index=7;raw.mail.completed=2;raw.mail.remaining=['fish','deer','squirrel'];raw.mail.session.completed=['return-home','sleeping','finished'].includes(phase)?raw.mail.session.limit:phase==='den-letter'?0:1;raw.world={x:11,z:24};map.set(s.key,JSON.stringify(raw));
  const loaded=fixture(map),m=loaded.state.mail();assert.equal(loaded.state.blocked,false);assert.equal(m.phase,phase);assert.equal(m.index,7);assert.equal(m.completed,2);assert.deepEqual(m.session,raw.mail.session);assert.deepEqual(loaded.state.get().world,raw.world);assert.equal(m.remaining.includes('fish'),false);
  if(['den-letter','to-friend'].includes(phase))assert.notEqual(m.host,'fish');else assert.equal(m.host,'fish','completed/historical invitations keep their identity');
  assert.ok(loaded.state.setting('ambience',false));assert.equal(fixture(loaded.map).state.mail().host,m.host,'replacement is saved durably with the next normal transaction');
 }
});
test('Fisch can receive invitations automatically as soon as a puzzle is assigned',()=>{
 const {state:s}=fixture(undefined,{puzzleHosts:()=>Object.keys(content.hosts),eligible:host=>host==='fish'});
 assert.equal(s.mail().host,'fish');assert.ok(s.openLetter());assert.ok(s.canPuzzle('fish'));
});
// Owner, 23 Dec 2026: letters in a row train different skills, and every friend still gets one turn per bag.
const FIRST={fish:['zahlen'],frog:['zahlen'],hedgehog:['zahlen'],kingfisher:['zahlen'],ibex:['formen','zahlen'],beaver:['formen'],deer:['formen'],bird:['laute'],mouse:['laute'],badger:['lesen'],owl:['lesen'],squirrel:['merken']};
const YOUNG={fish:['zahlen'],frog:['zahlen'],hedgehog:['zahlen'],ibex:['formen'],beaver:['formen'],squirrel:['merken']};
function journey(friends,letters,saved){
 const visits={},skill=host=>friends[host][(visits[host]||0)%friends[host].length],{state:s,storage}=fixture(saved,{puzzleHosts:()=>Object.keys(friends),skill}),seen=[];
 while(seen.length<letters){
  if(s.mail().phase==='return-home'){s.beginSleep();s.finishLetterSession();s.startLetterSession(3);}
  assert.ok(s.openLetter());const host=s.mail().host;seen.push([host,skill(host)]);assert.equal(s.mail().skills.at(-1),skill(host));visits[host]=(visits[host]||0)+1;assert.ok(s.completeMail(host));
 }
 return {seen,s,storage};
}
test('letters in a row train different skills for both children and every friend has one turn per bag',()=>{
 for(const friends of [FIRST,YOUNG])for(let run=0;run<15;run++){
  const size=Object.keys(friends).length,{seen}=journey(friends,size*5);
  for(let i=1;i<seen.length;i++){assert.notEqual(seen[i][1],seen[i-1][1],seen.map(x=>x[1]).join(' '));assert.notEqual(seen[i][0],seen[i-1][0]);}
  for(let i=0;i<seen.length;i+=size)assert.equal(new Set(seen.slice(i,i+size).map(x=>x[0])).size,size);
 }
});
// Andreas, 29 Dec 2026: the Eisvogel came twice with the same Rätsel in one game of seven letters.
test('no friend comes twice in one game while others have not had a letter',()=>{
 for(const [friends,limits] of [[FIRST,[3,5,7,10,12]],[YOUNG,[3,5,6]]])for(const limit of limits)for(let run=0;run<12;run++){
  const {state:s}=fixture(undefined,{puzzleHosts:()=>Object.keys(friends),skill:host=>friends[host][0]});let last=null;
  for(let game=0;game<6;game++){
   assert.ok(s.startLetterSession(limit));const seen=[];
   for(let n=0;n<limit;n++){assert.ok(s.openLetter());const host=s.mail().host,now=friends[host][0];assert.notEqual(now,last,'different skills in a row');last=now;seen.push(host);assert.ok(s.completeMail(host));}
   assert.equal(new Set(seen).size,limit,seen.join(' '));assert.ok(s.beginSleep());assert.ok(s.finishLetterSession());
  }
 }
});
test('a game in progress saved before the friends were remembered goes on',()=>{
 const {state:s,storage}=fixture();s.startLetterSession(5);s.openLetter();const old=s.get();delete old.mail.session.hosts;storage.setItem(s.key,JSON.stringify(old));
 const r=create({storage,content}),host=r.mail().host;assert.equal(r.blocked,false);assert.ok(r.completeMail(host));assert.deepEqual(r.mail().session.hosts,[host]);assert.ok(r.openLetter());
});
// Without Reihen ergänzen (version 14) Biber has no Rätsel for the younger child: four of her seven friends count. So two number
// letters can follow each other, but at most once per bag.
test('with four number friends of seven, two number letters follow each other at most once per bag',()=>{
 const seven={fish:['zahlen'],frog:['zahlen'],hedgehog:['zahlen'],kingfisher:['zahlen'],ibex:['formen'],deer:['formen'],squirrel:['merken']};
 for(let run=0;run<15;run++){const {seen}=journey(seven,35);const twice=seen.filter((x,i)=>i&&x[1]===seen[i-1][1]).length;assert.ok(twice<=5,seen.map(x=>x[1]).join(' '));}
});
test('a journey saved before the skill rotation keeps its open letter, its bag and its progress',()=>{
 for(const phase of ['den-letter','to-friend','to-mailman']){
  const {state:s,storage}=fixture(),old=s.get();delete old.mail.skills;Object.assign(old.mail,{phase,host:'owl',remaining:['badger','fish','bird'],index:7,completed:7});old.mail.session.completed=phase==='den-letter'?0:1;storage.setItem(s.key,JSON.stringify(old));
  const r=create({storage,content,puzzleHosts:()=>Object.keys(FIRST),skill:host=>FIRST[host][0]});
  assert.equal(r.blocked,false);assert.equal(r.mail().host,'owl');assert.equal(r.mail().phase,phase);assert.equal(r.mail().session.completed,old.mail.session.completed);assert.deepEqual(r.mail().remaining,['badger','fish','bird']);
  if(phase!=='to-mailman'){if(phase==='den-letter')assert.ok(r.openLetter());assert.equal(r.mail().host,'owl');assert.ok(r.completeMail('owl'));}
  if(r.mail().phase==='to-mailman'){assert.ok(r.openLetter());assert.ok(['fish','bird'].includes(r.mail().host),'the other reading friend waits');assert.equal(r.mail().index,8);}
 }
});
test('a letter that was never played does not count as training',()=>{
 let ready=['owl','fish'];const {state:s}=fixture(undefined,{puzzleHosts:()=>Object.keys(FIRST),eligible:id=>ready.includes(id),skill:host=>FIRST[host][0]});
 s.openLetter();const first=s.mail().host;ready=['bird','deer'];assert.ok(s.retarget());assert.ok(['bird','deer'].includes(s.mail().host));assert.deepEqual(s.mail().skills,[FIRST[s.mail().host][0]],first);
});
