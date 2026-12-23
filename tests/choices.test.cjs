'use strict';
// The parents' switches for each child (js/friends/choices.js).
const {test}=require('node:test'),assert=require('node:assert/strict');
const {environment}=require('../tools/puzzle-environment.cjs');
const player=who=>({who:()=>who,young:()=>who==='child2',guest:()=>who==='guest',namespace:()=>who==='child'?'':who,space:c=>c==='child'?'':c,key:(base,c)=>'farbtupf.'+base+'.'+(c==='child'?'':c+'.')+'v1',letters:()=>null});
test('the older child starts with every Rätsel; one switched off leaves the letters and nothing else',()=>{
 const {FK,memory}=environment({review:false,fields:{player:player('child')}}),mine=FK.choices.of('child');
 assert.equal(FK.friendsLibrary.forPlayer().length,19);assert.ok(mine.pick('compare',false));assert.equal(mine.picked('compare'),false);
 assert.deepEqual([...FK.friendsLibrary.catalogue().filter(g=>!FK.friendsLibrary.forPlayer().some(p=>p.id===g.id)).map(g=>g.id)],['compare']);assert.equal(FK.friendsLibrary.forPlayer(true).length,19,'its friend stays known');
 assert.deepEqual([...memory.keys()],['farbtupf.raetsel.v1']);assert.equal(mine.recommend(),null,'recommendations are for the kindergarten child');
 const again=environment({review:false,saved:[...memory],fields:{player:player('child')}}).FK;assert.equal(again.choices.of('child').picked('compare'),false,'kept on this device');
});
test('at least three friends keep a Rätsel',()=>{
 const {FK}=environment({review:false,fields:{player:player('child')}}),mine=FK.choices.of('child');let refused=0;
 for(const g of FK.friendsLibrary.catalogue())if(!mine.pick(g.id,false))refused++;
 assert.ok(refused>=3);assert.equal(new Set(FK.friendsLibrary.forPlayer().map(g=>g.host)).size,3);
});
test('a parent changes the other child\'s Rätsel without changing who plays; a guest gets all',()=>{
 const {FK,memory}=environment({review:false,fields:{player:player('child')}});FK.choices.of('child2').pick('add',true);
 assert.equal(FK.friendsLibrary.forPlayer().length,19);assert.ok(memory.has('farbtupf.kindergarten.child2.v1'));
 const hers=environment({review:false,saved:[...memory],fields:{player:player('child2')}}).FK;assert.ok(hers.friendsLibrary.forPlayer().some(g=>g.id==='add'));assert.equal(hers.friendsLibrary.forPlayer().length,11);
 FK.choices.of('child').pick('add',false);const guest=environment({review:false,saved:[...memory],fields:{player:player('guest')}}).FK;assert.equal(guest.friendsLibrary.forPlayer().length,19);
});
