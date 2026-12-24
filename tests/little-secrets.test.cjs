const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const load=file=>import(pathToFileURL(path.join(__dirname,'..',file)).href);
async function forest(){const W=(await load('js/friends/world/big/index.js')).createBigWorld(),S=await load('js/friends/world/secrets/index.js');return {W,S,c:{scene:{add(){}},world:W,groundY:W.groundY||W.ground,gear:{},cue(){},spray:{},drop(){},puff(){}}};}
test('every little secret lies where Fuchs can get to it, away from friends and landmarks',async()=>{
 const {W,S,c}=await forest(),all=S.createSecrets(c,S.SECRETS),keep=[...Object.values({...W.friends,...W.neighbours}).map(f=>f.at),...Object.values(W.places).map(p=>[p.x,p.z])];
 assert.equal(all.things.length,18);
 for(const t of all.things){
  const at=t.stand||t,[,,reach,size]=all.tapped[t.kind];assert.ok(reach>.3&&size>=.4,t.kind+' is big enough for a finger');
  let free=0;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;if(t.stand?W.walkable(at.x,at.z):W.walkable(t.x+Math.sin(a)*reach,t.z+Math.cos(a)*reach))free++;}assert.ok(free>8,t.kind+' can be reached');
  assert.ok(Math.min(...keep.map(([x,z])=>Math.hypot(x-t.x,z-t.z)))>1.2,t.kind+' keeps clear of the friends');
 }
 const T=W.terrain;for(const p of all.of.puddle.places){assert.ok(T.pathAt(p.x,p.z).d<.4,'a puddle lies on a path');assert.ok(T.slope(p.x,p.z)<.12);}
 assert.ok(T.snow(...all.of.snowball.at)>.9);assert.ok(all.of.pebbles.stand.wet>5,'room for the pebble to skip');
});
test('only what the owner picked is in the game',async()=>{
 const {S,c}=await forest(),game=S.createSecrets(c);assert.deepEqual(Object.keys(game.of),S.PICKED);assert.ok(S.PICKED.every(k=>S.SECRETS.includes(k)));assert.equal(game.clearing({x:0,z:0}),null);
});
