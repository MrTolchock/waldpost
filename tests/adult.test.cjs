'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/core/adult.js'),'utf8');
function load(store,clock){const window={};vm.runInNewContext(source,{window,localStorage:store,Date:{now:()=>clock.now},Number,String});return window.FK.adult;}
function storage(){const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};}
test('one solved question counts for one minute, also on another page of the same address',()=>{
  const store=storage(),clock={now:1e12},a=load(store,clock);
  assert.equal(a.unlocked(),false);assert.equal(a.DURATION,60*1000);a.unlock();assert.equal(a.unlocked(),true);
  const other=load(store,clock);clock.now+=a.DURATION-1;assert.equal(other.unlocked(),true);
  clock.now+=1;assert.equal(other.unlocked(),false);assert.equal(a.unlocked(),false);
});
test('locking, a changed clock and damaged or blocked storage ask again',()=>{
  const store=storage(),clock={now:1e12},a=load(store,clock);
  a.unlock();a.lock();assert.equal(a.unlocked(),false);
  a.unlock();clock.now-=1000;assert.equal(a.unlocked(),false);
  store.setItem(a.KEY,'x');assert.equal(a.unlocked(),false);
  const fail=()=>{throw new Error('blocked');},blocked=load({getItem:fail,setItem:fail,removeItem:fail},clock);
  blocked.unlock();blocked.lock();assert.equal(blocked.unlocked(),false);
});
