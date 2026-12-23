'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/core/adult.js'),'utf8');
function load(store,clock){const window={};vm.runInNewContext(source,{window,localStorage:store,Date:{now:()=>clock.now},Number,String,JSON});return window.FK.adult;}
function storage(){const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};}
test('one correct entry counts for one minute, also on another page of the same address',()=>{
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
  blocked.unlock();blocked.lock();blocked.miss();assert.equal(blocked.unlocked(),false);assert.equal(blocked.hasCode(),false);assert.equal(blocked.setCode('1234'),false);assert.equal(blocked.paused(),0);
});
test('the parents choose a code of four digits; both copies of the app know it',()=>{
  const store=storage(),clock={now:1e12},a=load(store,clock);
  assert.equal(a.hasCode(),false);assert.equal(a.enter(''),false,'no code yet: nothing opens');
  for(const bad of ['123','12345','12a4',''])assert.equal(a.setCode(bad),false,bad);
  assert.equal(a.setCode('0258'),true);const other=load(store,clock);assert.equal(other.hasCode(),true);assert.equal(other.enter('0258'),true);assert.equal(other.enter('258'),false);
});
test('five wrong codes in a row pause the keypad for a minute, also after a reload',()=>{
  const store=storage(),clock={now:1e12},a=load(store,clock);a.setCode('1111');
  for(let i=0;i<4;i++)assert.equal(a.enter('2222'),false);
  assert.equal(a.enter('1111'),true,'a correct code forgets the wrong ones');
  for(let i=0;i<5;i++)assert.equal(a.enter('2222'),false);
  const again=load(store,clock);assert.equal(again.paused(),again.PAUSE);assert.equal(again.enter('1111'),null,'not even the correct code while it pauses');
  clock.now+=again.PAUSE;assert.equal(again.paused(),0);assert.equal(again.enter('1111'),true);
});
