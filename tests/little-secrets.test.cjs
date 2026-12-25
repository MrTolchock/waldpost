const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const load=file=>import(pathToFileURL(path.join(__dirname,'..',file)).href);
async function forest(){const W=(await load('js/friends/world/big/index.js')).createBigWorld(),S=await load('js/friends/world/secrets/index.js');return {W,S,c:{scene:{add(){}},world:W,groundY:W.groundY||W.ground,gear:{},cue(){},spray:{},drop(){},puff(){}}};}
test('every little secret lies where Fuchs can get to it, away from friends and landmarks',async()=>{
 const {W,S,c}=await forest(),all=S.createSecrets(c,S.SECRETS),keep=[...Object.values({...W.friends,...W.neighbours}).map(f=>f.at),...Object.values(W.places).map(p=>[p.x,p.z])];
 assert.equal(new Set(S.SECRETS).size,28);for(const k of S.SECRETS)assert.ok(all.things.some(t=>t.kind===k),k+' has a place');
 for(const a of all.things)for(const b of all.things)if(a!==b&&a.kind!==b.kind)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1.5,a.kind+' and '+b.kind+' lie apart');
 for(const t of all.things){
  const at=t.stand||t,[,,reach,size]=all.tapped[t.kind];assert.ok(reach>.3&&size>=.4,t.kind+' is big enough for a finger');
  let free=0;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;if(t.stand?W.walkable(at.x,at.z):W.walkable(t.x+Math.sin(a)*reach,t.z+Math.cos(a)*reach))free++;}assert.ok(free>8,t.kind+' can be reached');
  assert.ok(Math.min(...keep.map(([x,z])=>Math.hypot(x-t.x,z-t.z)))>1.2,t.kind+' keeps clear of the friends');
 }
 const T=W.terrain;for(const p of all.of.puddle.places){assert.ok(T.pathAt(p.x,p.z).d<.4,'a puddle lies on a path');assert.ok(T.slope(p.x,p.z)<.12);}
 assert.ok(T.snow(...all.of.snowball.at)>.9);assert.ok(all.of.pebbles.stand.wet>5,'room for the pebble to skip');
});
test('only what the owner picked is in the game',async()=>{
 const {S,c}=await forest(),game=S.createSecrets(c);assert.deepEqual(Object.keys(game.of),S.PICKED);assert.ok(S.PICKED.every(k=>S.SECRETS.includes(k)));assert.equal(S.createSecrets(c,[]).clearing({x:0,z:0}),null);
});
test('a bark boat floats down the brook to the reeds without getting stuck, turning and rocking on the way',async()=>{
 const {W}=await forest(),D=await load('js/friends/world/secrets/drift.js'),T=W.terrain,at=T.streamAt(15,2.5),stream=at.stream,first=at.i,last=T.streamAt(1.4,56.3).i,stones=D.stonesOf(T,stream,first-8,last+8),drift=D.createDrift({stream,stones,last});assert.ok(stones.length>5,'there are stones on the way');
 for(let k=0;k<6;k++){const w=drift.at(first,{}),b=drift.launch({k},first,w.x+.45-k*.18,w.z,Math.atan2(w.dx,w.dz),w.dx*1.5,w.dz*1.5);let t=0,yaw=[9,-9],roll=0,bumps=0;
  while(b.i<last-4&&t<120){if(drift.move(b,1/30))bumps++;t+=1/30;const h=drift.at(b.i),off=Math.abs((b.x-h.x)*-h.dz+(b.z-h.z)*h.dx);assert.ok(off<h.half+.12,'it stays on the water at '+b.i);yaw=[Math.min(yaw[0],b.yaw),Math.max(yaw[1],b.yaw)];roll=Math.max(roll,Math.abs(b.roll));}
  assert.ok(t<75,'boat '+k+' arrives, '+t);assert.ok(yaw[1]-yaw[0]>1.2&&roll>.12&&roll<=.43,'it turns and rocks');assert.ok(bumps<14);}
});
test('from anywhere in the hall of the cave Fuchs walks straight to the door of the crystal chamber',async()=>{
 const {W}=await forest(),C=W.layout.CAVE,[u,v,yaw]=C.crack,x=C.x+u+Math.sin(yaw)*1.35,z=C.z-v+Math.cos(yaw)*1.35;assert.ok(W.walkable(x,z),'one can stand in front of it');
 for(const [a,b] of [[7.2,18.2],[13,21],[20.2,21],[12,25.5]]){const way=W.plan(C.x+a,C.z-b,x,z);assert.ok(way,'a way from '+a+', '+b);let px=C.x+a,pz=C.z-b;
  for(const [qx,qz] of way){for(let k=0;k<=8;k++)assert.ok(W.terrain.cave(px+(qx-px)*k/8,pz+(qz-pz)*k/8).roof>0,'it stays in the cave');px=qx;pz=qz;}}
});
test('every stone of the circle can be walked up to from every side',async()=>{
 const {W,S,c}=await forest(),all=S.createSecrets(c);
 for(const p of all.of.circle.places)for(const from of [[-66,22],[-70,27],[-74.5,20]]){
  const way=W.plan(...from,p.stand.x,p.stand.z);assert.ok(way,'a way to stone '+p.k);assert.ok(Math.hypot(way.at(-1)[0]-p.stand.x,way.at(-1)[1]-p.stand.z)<.3);
 }
});
