/* One file with both children's progress and play logs (js/core/backup.js): complete, everything or nothing, never a name or
   sign-in; our tools read it and the older play log exports. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),B=require('../js/core/backup.js'),P=require('../js/friends/play-log.js'),{logs}=require('../tools/play-log-file.cjs');
const store=(entries,{failOn}={})=>{const m=new Map(Object.entries(entries));let failed=false;return {m,getItem:k=>m.has(k)?m.get(k):null,removeItem:k=>m.delete(k),setItem(k,v){if(k===failOn&&!failed){failed=true;throw Error('quota');}m.set(k,v);}};};
const now=Date.parse('2026-12-30T20:00:00Z'),log=(id,at)=>P.encode([{event:'session_start',timestamp:at-9000,sequence:1,sessionId:'s'},{event:'puzzle_attempt',puzzleId:id,runId:'r',taskKey:id+'/1@x',iterationId:id+'/1',correct:true,selected:4,timestamp:at,sequence:2,sessionId:'s'}],{[id+'/1@x']:{puzzleId:id,iterationId:id+'/1',puzzleRevision:'x',question:{kind:'count',answer:4}}},{dropped:3});
const older={'farbtupf.friends.v1':'{"schema":1,"mail":{"completed":43}}','farbtupf.friends.v1.log':log('count',now-1000),'farbtupf.puzzles.v1':'{"version":1,"seen":{}}','farbtupf.ratings.v1':'{"version":1,"child":{"add":{"r":2.31,"n":5}}}','farbtupf.raetsel.v1':'{"version":1,"on":{"mirror":false}}'};
const younger={'farbtupf.friends.child2.v1':'{"schema":1,"mail":{"completed":7}}','farbtupf.friends.child2.v1.log':log('hide',now-5000),'farbtupf.puzzles.child2.v1':'{"version":1}','farbtupf.ratings.child2.v1':'{"version":1,"child":{}}','farbtupf.kindergarten.child2.v1':'{"version":1,"on":{"balance":true}}'};
const shared={'farbklecks.settings.v2':'{"sound":true}','waldpost.stone-towers':'[3,2,0]'};
const saves={...older,...younger,...shared},secret={'waldpost.child-name':'Testname','waldpost.child2-name':'Zweitname','farbtupf.github-review-session.v1':'"secret-token"','farbtupf.puzzle-review.v1':'{"review":1}','farbtupf.friends.guest.v1':'{"guest":1}','farbtupf.friends.development.v1':'{"test":1}','farbtupf.friends.v1.backup':'{"schema":1}'};
const text=(entries=saves)=>JSON.stringify(B.collect(store({...entries,...secret}),{now,version:'14.1.0'}).file);
const load=(s,file,children,dev=false)=>B.write(s,B.entries(s,file,children,dev));
const read=t=>B.read(t,{decodeLog:P.decode});

test('the file holds both children completely and no name, sign-in, review, guest or test game',()=>{
 assert.doesNotMatch(text(),/Testname|Zweitname|secret-token|"review"|guest|"test"/);
 const {file}=read(text()),empty=store({});assert.equal(load(empty,file,['child','child2']),true);
 assert.deepEqual(Object.fromEntries(empty.m),saves,'an empty device holds exactly the same afterwards');
 assert.equal(file.children.child.ratings.child.add.r,2.31,'the real ratings are readable in the file');
});
test('one child is loaded without touching the other, the names or the device\'s own settings',()=>{
 const {file}=read(text()),here={...older,'farbtupf.friends.child2.v1':'{"mail":{"completed":9}}','farbtupf.ratings.child2.v1':'{"version":1,"newer":1}','farbklecks.settings.v2':'{"sound":false}',...secret},s=store(here);
 load(s,file,['child2']);
 for(const [k,v]of Object.entries({...older,...younger,...secret,'farbklecks.settings.v2':'{"sound":false}'}))assert.equal(s.getItem(k),v,k);
});
test('a part missing in the file does not stay beside the older journey, nor the copy of the newer one',()=>{
 const {file}=read(text({'farbtupf.friends.v1':older['farbtupf.friends.v1']})),s=store({...saves,...secret});load(s,file,['child']);
 for(const k of [...Object.keys(older).slice(1),'farbtupf.friends.v1.backup'])assert.equal(s.getItem(k),null,k);
 for(const [k,v]of Object.entries(younger))assert.equal(s.getItem(k),v,k);
});
test('a write that fails leaves everything as it was',()=>{
 const {file}=read(text()),before={...saves,...secret,'farbtupf.ratings.v1':'{"version":1,"now":1}'};
 for(const failOn of [...Object.keys(older),...Object.keys(younger)]){const s=store(before,{failOn});assert.equal(load(s,file,['child','child2']),false,failOn);assert.deepEqual(Object.fromEntries(s.m),before,failOn);}
});
test('the development copy fills only its test games',()=>{
 const {file}=read(text()),before={...saves,...secret},s=store(before);load(s,file,['child','child2'],true);
 for(const [k,v]of Object.entries(before))if(!k.includes('development'))assert.equal(s.getItem(k),v,k);
 assert.equal(s.getItem('farbtupf.friends.development.v1.log'),null,'the test games need no log');assert.equal(s.getItem('farbtupf.ratings.development.v1'),older['farbtupf.ratings.v1']);assert.equal(s.getItem('farbtupf.kindergarten.development.child2.v1'),younger['farbtupf.kindergarten.child2.v1']);
});
test('foreign, cut off, damaged and newer files are refused',()=>{
 const good=JSON.parse(text()),change=f=>{const c=JSON.parse(text());f(c);return JSON.stringify(c);};
 for(const bad of ['','{','null','[]','{}',text().slice(0,-40),change(f=>{f.schema=2;}),change(f=>{f.savedAt='x';}),change(f=>{f.children={};}),change(f=>{f.children.child=[];}),change(f=>{delete f.children.child2.journey;}),change(f=>{f.children.child.ratings=5;}),change(f=>{f.children.child.rounds={version:9};}),change(f=>{f.children.child.log.keys=null;}),change(f=>{f.children.child.log.events=[5];})])assert.ok(read(bad).error,bad.slice(0,60));
 assert.match(read('{"format":"farbtupf-play-log","schema":2,"events":[]}').error,/altes Spielprotokoll/);
 assert.ok(B.read(JSON.stringify(good),{checkJourney:()=>false}).error);assert.ok(read(JSON.stringify(good)).file);
});
test('an unreadable journey is replaced by the copy the game kept; other unreadable parts are named',()=>{
 const {file,unreadable}=B.collect(store({...saves,'farbtupf.friends.v1':'{"cut','farbtupf.friends.v1.backup':'{"schema":1,"mail":{"completed":42}}','farbtupf.ratings.child2.v1':'{"cut'}),{now});
 assert.equal(file.children.child.journey.mail.completed,42);assert.deepEqual(unreadable,['child2.ratings']);
});
test('letters and last play tell which game is newer',()=>{
 const {file}=read(text()),there=B.about(file.children.child.journey,file.children.child.log);
 assert.deepEqual(there,{letters:43,last:now-1000});assert.equal(B.newer(null,there),false);assert.equal(B.newer(there,there),false);
 assert.equal(B.newer({letters:44,last:now-1000},there),true);assert.equal(B.newer({letters:43,last:now+864e5},there),true);
});
test('our tools read the new file and the older exports alike',()=>{
 const [a,b]=logs(text());assert.deepEqual([a.child,b.child],['child','child2']);assert.equal(a.log.format,'farbtupf-play-log');assert.equal(a.log.appVersion,'14.1.0');assert.equal(a.log.retention.droppedEvents,3);
 assert.equal(a.log.events[1].puzzleId,'count');assert.equal(a.log.definitions['count/1@x'].question.answer,4);assert.equal(a.log.summary.puzzles.length,1);assert.equal(b.log.events[1].puzzleId,'hide');
 const old=logs(JSON.stringify(a.log));assert.equal(old.length,1);assert.equal(old[0].child,null);assert.deepEqual(old[0].log.events,JSON.parse(JSON.stringify(a.log.events)));
 assert.throws(()=>logs('{"x":1}'));
});
