const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const load=file=>import(pathToFileURL(path.join(__dirname,'..',file)).href);
async function forest(){const W=(await load('js/friends/world/big/index.js')).createBigWorld(),S=await load('js/friends/world/secrets/index.js');return {W,S,c:{scene:{add(){}},world:W,groundY:W.groundY||W.ground,gear:{},cue(){},spray:{},drop(){},puff(){}}};}
test('every little secret lies where Fuchs can get to it, away from friends and landmarks',async()=>{
 const {W,S,c}=await forest(),all=S.createSecrets(c,S.SECRETS),keep=[...Object.values({...W.friends,...W.neighbours}).map(f=>f.at),...Object.values(W.places).map(p=>[p.x,p.z])];
 assert.equal(new Set(S.SECRETS).size,45);for(const k of S.SECRETS)assert.ok(all.things.some(t=>t.kind===k),k+' has a place');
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
test('there is one kind of puddle: many, all to hop into, made one by one and only once it rains',async()=>{
 const {W,S,c}=await forest(),made=[],{THREE}=await load('js/scene/materials.js');c.scene.fog={color:new THREE.Color('#889988')};const P=S.createSecrets(c,['puddle']).of.puddle,T=W.terrain;P.build({add(m){made.push(m);}});
 assert.ok(P.places.length>60);
 for(const p of P.places){assert.ok(!T.onCrossing(p.x,p.z)&&T.snow(p.x,p.z)<.1);assert.ok(p.finger>.35&&p.finger<=.75);for(const q of P.places)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>2.4,'puddles do not run into each other');for(const w of W.layout.WONDERS)assert.ok(Math.hypot(p.x-w.x,p.z-w.z)>1.8,'clear of the '+w.kind);}
 const at={x:0,z:8},env={moving:false,reduced:false,rain:0,wet:0};let t=0;const go=(n,e)=>{for(let k=0;k<n;k++){const before=made.length;P.idle(.1,t+=.1,at,{...env,...e});assert.ok(made.length-before<=1,'at most one in a picture');}};
 go(20);assert.equal(made.length,0,'none in dry weather');assert.ok(P.places.every(p=>p.off));
 go(80,{rain:1,wet:1});assert.ok(made.length>10&&made.length<P.places.length,'only those near him');assert.ok(made.reduce((n,m)=>n+m.geometry.index.count/3,0)<14000);assert.ok(P.places.some(p=>!p.off));
 go(400);assert.ok(P.places.every(p=>p.off)&&made.every(m=>!m.visible),'dry again');
});
test('no two of Fuchs’ tricks share a name, for the later one would silently take the place of the first',()=>{
 const fs=require('node:fs'),names=[];
 for(const [file,from,to] of [['js/friends/characters3d.js','const TRICKS=','Object.assign(TRICKS'],['js/friends/fox-gear.js','FOX_TRICKS =','\n};'],['js/friends/world/secrets/tricks.js','SECRET_TRICKS =','\n};']]){
  const s=fs.readFileSync(path.join(__dirname,'..',file),'utf8'),a=s.indexOf(from),own=[...s.slice(a,s.indexOf(to,a+from.length)).matchAll(/^\s*(\w+)\(p\b[^)]*\)\s*\{/gm)].map(m=>m[1]);assert.ok(a>=0&&own.length>10,file+' was read');names.push(...own);}
 assert.deepEqual(names.filter((n,i)=>names.indexOf(n)!==i),[]);
});

test('every gesture that a little secret asks for exists', () => {
  const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '../js/friends'), gestures = fs.readFileSync(path.join(root, 'gestures.js'), 'utf8'), dir = path.join(root, 'world/secrets');
  for (const file of fs.readdirSync(dir)) for (const [, name] of fs.readFileSync(path.join(dir, file), 'utf8').matchAll(/gesture: '(\w+)'/g)) assert.match(gestures, new RegExp('\\n  ' + name + ': \\['), `${file}: ${name}`);
});
test('the well brings a frog or an apple one time in six, by chance and not after a fixed number of pulls',async()=>{
 const {brings}=await load('js/friends/world/secrets/well-guest.js'),{rng}=await load('js/friends/world/noise.js'),N=24000,dice=rng(7),got=[],gaps=new Set();let gap=0;
 for(let i=0;i<N;i++){const g=brings(dice);got.push(g);if(g){gaps.add(gap);gap=0;}else gap++;}
 const share=(list,what)=>list.filter(g=>what?g===what:g).length/list.length;
 assert.ok(Math.abs(share(got)-1/6)<.012,'one in six');assert.ok(Math.abs(share(got,'frog')-1/12)<.01&&Math.abs(share(got,'apple')-1/12)<.01,'each as often');
 assert.ok(gaps.has(0)&&gaps.has(5)&&gaps.has(12),'at once, or after a long while');
 // the first pull after the game starts is no different (each start has a seed of its own)
 const first=Array.from({length:6000},(_,i)=>brings(rng(i*163+11)));assert.ok(Math.abs(share(first)-1/6)<.025,'the first pull too: '+share(first));
});
