/* Sicherung: one file, everything or nothing, never the GitHub sign-in. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),B=require('../js/core/backup.js');
const store=(entries,{failOn}={})=>{const m=new Map(Object.entries(entries));let failed=false;return {m,getItem:k=>m.has(k)?m.get(k):null,removeItem:k=>m.delete(k),setItem(k,v){if(k===failOn&&!failed){failed=true;throw Error('quota');}m.set(k,v);}};};
const child={'farbtupf.friends.v1':'{"schema":1}','farbtupf.friends.v1.log':'{"events":[]}','farbtupf.puzzles.v1':'{"version":1}','farbtupf.ratings.v1':'{"version":1,"child":{"add":{"r":2,"n":5}}}','farbklecks.settings.v2':'{"sound":true}','waldpost.child-name':'Test',
 'farbtupf.github-review-session.v1':'"secret-token"','farbtupf.puzzle-review.v1':'{}','farbtupf.friends.guest.v1':'{}'};
test('a backup holds the whole progress but no sign-in, review or guest data and returns it exactly',()=>{
 const text=JSON.stringify(B.collect(store(child),'child',{now:0}));
 assert.doesNotMatch(text,/secret-token|github|puzzle-review|guest/);
 const {file}=B.read(text,'child'),other=store({'farbtupf.ratings.v1':'{"old":1}','farbtupf.github-review-session.v1':'"kept"'});
 assert.equal(B.apply(other,'child',file),true);
 for(const key of Object.values(B.keysOf('child')))assert.equal(other.getItem(key),child[key],key);
 assert.equal(other.getItem('farbtupf.github-review-session.v1'),'"kept"');
});
test('a part missing in the file does not survive beside the older journey',()=>{
 const {file}=B.read(JSON.stringify(B.collect(store({'farbtupf.friends.v1':'{}'}),'child')),'child'),s=store(child);
 B.apply(s,'child',file);assert.equal(s.getItem('farbtupf.ratings.v1'),null);assert.equal(s.getItem('waldpost.child-name'),'Test','the name stays when the file has none');
});
test('a failed write leaves the present progress exactly as it was',()=>{
 for(const failOn of Object.values(B.keysOf('child'))){const s=store(child,{failOn}),{file}=B.read(JSON.stringify(B.collect(store(child),'child')),'child');
  assert.equal(B.apply(s,'child',file),false,failOn);assert.deepEqual(Object.fromEntries(s.m),child,failOn);}
});
test('the development copy can open the child backup without touching the child; never the other way round',()=>{
 const {file}=B.read(JSON.stringify(B.collect(store(child),'child')),'development'),s=store(child);
 assert.equal(B.apply(s,'development',file),true);assert.equal(s.getItem('farbtupf.ratings.development.v1'),child['farbtupf.ratings.v1']);
 for(const [k,v]of Object.entries(child))assert.equal(s.getItem(k),v,k);
 assert.match(B.read(JSON.stringify(B.collect(s,'development')),'child').error,/Entwicklung/);
});
test('foreign, damaged and newer files are refused',()=>{
 const good=B.collect(store(child),'child');
 for(const bad of ['','{','null','[]','{"events":[]}',JSON.stringify({...good,version:2}),JSON.stringify({...good,savedAt:'x'}),JSON.stringify({...good,data:{...good.data,ratings:'{'}}),JSON.stringify({...good,data:{...good.data,ratings:5}}),JSON.stringify({...good,data:{}})])assert.ok(B.read(bad,'child').error,bad.slice(0,40));
 assert.ok(B.read(JSON.stringify(good),'child',()=>false).error);
});
