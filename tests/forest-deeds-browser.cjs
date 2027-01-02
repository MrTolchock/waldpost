/* What Fuchs does in the forest when something is tapped (tests/forest-preview.html, stepped at 30 fps): he picks a
   mushroom into his backpack, eats berries, sits at the fire and at both picnic tables until he is sent on, shakes and climbs the apple tree, goes through the hollow log, refuses the toadstool, puts on hat
   and mittens on the snow and takes them off below it, and visits the badger's den and comes out again (a letter's
   route leads him out at once), Biber's lodge with a dive, looks at the dwarfs in the toadstool house, jumps through the waterfall, swims in the pond, wears his raincoat while it rains, the hollow of the Eule's tree and the Hochsitz, from which he watches the Reh; he gives
   the hedgehog his mushroom. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:480}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(180000);
  await page.goto(base+'/tests/forest-preview.html?still=1');await page.waitForFunction(()=>window.ready);
  const s=await page.evaluate(async()=>{
   const {THREE,forest:F,keys,stick}=preview,W=F.world,wonder=k=>W.layout.WONDERS.find(w=>w.kind===k),out={};let t=1;await (await import('../js/friends/world/big/factory/works.js')).loadWorks();
   const step=(s,until)=>{for(let i=0;i<s*30;i++){F.update(1/30,t+=1/30,{keys,stick});if(until?.())return true;}return false;};
   const tap=(x,z,up)=>{const v=new THREE.Vector3(x,W.groundY(x,z)+up,z).project(F.camera);F.pick(v.x,v.y);},at=(x,z)=>{F.teleport(x,z);step(.3);};
   const m=F.finds.find(p=>Math.hypot(p.x-8.4,p.z+4.7)<1);at(m.x+3,m.z+2.4);tap(m.x,m.z,.15);out.picks=step(6,()=>F.fox.doing==='pick');out.stored=step(4,()=>F.fox.mushrooms===1);out.gone=F.finds.find(p=>p.x===m.x&&p.z===m.z).gone;
   const b=wonder('berries');at(b.x+3.5,b.z+2.5);tap(b.x,b.z,.7);out.eats=step(6,()=>F.fox.doing==='munch');out.done=step(7,()=>!F.fox.doing);
   const [fx,fz]=wonder('picnic').fire;at(fx+4,fz+3);tap(fx,fz,.3);out.warms=step(7,()=>F.fox.doing==='warm');step(12);out.stays=F.fox.doing==='warm';F.walkTo(fx+5,fz+4);step(1);out.leaves=F.fox.doing!=='warm';
   const w=wonder('picnic');at(w.x-2,w.z+4.5);tap(w.x,w.z,.75);out.sitsAtTheTable=step(12,()=>F.fox.doing==='table');step(4.4);out.drinks=!F.scene.getObjectByName('picnic cup').visible;step(20);out.staysAtTheTable=F.fox.doing==='table'&&W.walkable(F.position.x,F.position.z);F.walkTo(w.x-2,w.z+4.5);step(1);out.getsUp=F.fox.doing!=='table'&&F.scene.getObjectByName('picnic cup').visible;
   const st=wonder('table');at(st.x-2,st.z+4.5);tap(st.x,st.z,.7);out.eatsHoney=step(12,()=>F.fox.doing==='honey');step(20);out.sitsOnTheStool=F.fox.doing==='honey'&&F.fox.high>.2;F.walkTo(st.x-2,st.z+4.5);step(1.2);out.hopsDown=F.fox.doing!=='honey'&&F.fox.high<.1;
   const ap=wonder('apple'),crown=F.scene.getObjectByName('landmarks '+ap.id).children.find(o=>o.name==='apple leaves');at(ap.x+1.8,ap.z+1.6);let swayed=0;out.goesToTheTree=step(8,()=>F.fox.doing==='apple');out.eatsTheApple=step(12,()=>{swayed=Math.max(swayed,Math.abs(crown.quaternion.w-1));return !F.fox.doing;});out.shakes=swayed>1e-5&&crown.quaternion.w===1;step(3);out.once=!F.fox.doing;
   let high=0;tap(ap.x,ap.z,1.1);out.goesAgain=step(8,()=>F.fox.doing==='apple');step(12,()=>{high=Math.max(high,F.fox.high);return !F.fox.doing;});step(.6);out.climbs=high>.8&&F.fox.high<.1&&W.walkable(F.position.x,F.position.z);
   const lg=wonder('log'),axis=()=>(F.position.x-lg.x)*Math.cos(lg.yaw)-(F.position.z-lg.z)*Math.sin(lg.yaw);at(lg.x-3.4,lg.z+3.2);tap(lg.x,lg.z,.8);out.goesIntoTheLog=step(8,()=>F.fox.doing==='through')&&axis()<-2;step(2.6);out.isInTheLog=Math.abs(axis())<1;
   F.walkTo(lg.x-4,lg.z+4);keys.add('ArrowLeft');step(.5);keys.clear();out.noTurningBack=F.fox.doing==='through'&&Math.abs(axis())<1;out.outAtTheOtherEnd=step(8,()=>axis()>2.7)&&W.walkable(F.position.x,F.position.z);out.thenGoesWhereTapped=step(12,()=>Math.hypot(F.position.x-lg.x+4,F.position.z-lg.z-4)<.6)&&!F.fox.doing;
   FK.reduced=true;at(lg.x+4,lg.z);tap(lg.x,lg.z,.8);out.alsoWithoutMotion=step(8,()=>F.fox.doing==='through')&&step(8,()=>!F.fox.doing)&&axis()<-2.4;FK.reduced=false;
   const r=wonder('ring');at(r.x,r.z+4);tap(r.x+Math.cos(1)*1.35,r.z+Math.sin(1)*1.35,.15);out.refuses=step(6,()=>F.fox.doing==='no');out.stillOne=F.fox.mushrooms===1;
   at(62,-84);out.bare=!F.fox.hat;F.walkTo(79,-93);out.dresses=step(8,()=>F.fox.doing==='dress');step(4);out.hat=F.fox.hat;F.walkTo(62,-84);out.undressed=step(20,()=>!F.fox.hat);
   const [sx,sz,yaw]=W.layout.SETT,hx=sx+Math.sin(yaw)*2.5,hz=sz+Math.cos(yaw)*2.5,enter=()=>{at(-50.5,-50.5);tap(hx,hz,.3);return step(8,()=>F.fox.inside);};
   out.enters=enter();step(3);keys.add('ArrowRight');step(1.5);keys.clear();const p=F.fox.place;out.walksInside=Math.hypot(p.x-sx,p.z-sz)<3.4;out.placeOutside=Math.hypot(F.position.x-hx,F.position.z-hz)<2.5&&W.walkable(F.position.x,F.position.z);
   const door=F.scene.getObjectByName('sett room').position,v=new THREE.Vector3(door.x+Math.cos(2.3)*3.1,door.y+.6,door.z-Math.sin(2.3)*2.35).project(F.camera);F.pick(v.x,v.y);out.comesOut=step(8,()=>!F.fox.inside);
   out.entersAgain=enter();F.route('beaver');out.letterLeadsOut=!F.fox.inside&&!!F.destination;
   const exit=()=>{const d=F.secret.doorAt.clone().project(F.camera);F.pick(d.x,d.y);};
   {const hits=(x,z,r,up)=>{const n=[];for(let i=0;i<9;i++)for(const k of [0,.5,1]){const a=i/9*Math.PI*2,v=new THREE.Vector3(x+Math.cos(a)*r*k,up,z+Math.sin(a)*r*k).project(F.camera);n.push(F.under(v.x,v.y));}return n;};
    {const D=W.layout.DEN;at(4,2);out.denDoorTaps=hits(D.x,D.z+3,.9,1).every(k=>k==='home');}
    at(38,-9);out.lodgeEasyToTap=hits(37.5,-18.6,2.4,1.2).every(k=>k==='lodge')&&hits(37.4,-15.9,1,.9).every(k=>k==='lodge');}
   at(36,-7.5);tap(36.98,-16.5,.5);out.dives=step(14,()=>F.fox.inside&&F.fox.where==='lodge');step(.3);const wet=F.fox.place;out.upThroughTheHole=!!F.secret.pool&&Math.hypot(wet.x-F.secret.pool.x,wet.z-F.secret.pool.z)<1.3;step(5);exit();out.divesOut=step(10,()=>!F.fox.inside);out.shakesAshore=F.fox.where==='lodge'&&step(5,()=>!F.fox.where)&&F.position.z>-11&&W.walkable(F.position.x,F.position.z);
   const pond=W.terrain.pools.find(q=>q.id==='pond').level,water=(x,z)=>{const v=new THREE.Vector3(x,pond,z).project(F.camera);F.pick(v.x,v.y);},wetNow=()=>F.fox.swims&&W.terrain.stillDepth(F.position.x,F.position.z)>.6;
   at(38,-8);water(34,-13.5);out.swims=step(8,()=>F.fox.swims)&&step(8,()=>Math.hypot(F.position.x-34,F.position.z+13.5)<.6)&&wetNow();step(3);out.treadsWater=wetNow();
   F.walkTo(42,-6);out.comesAshore=step(14,()=>!F.fox.swims)&&W.walkable(F.position.x,F.position.z);out.goesOn=step(8,()=>Math.hypot(F.position.x-42,F.position.z+6)<.6);
   at(38,-8);water(35,-12);step(8,()=>wetNow());tap(37.5,-18.6,2.4);out.divesFromTheWater=step(12,()=>F.fox.inside&&F.fox.where==='lodge');F.route('home');out.letterLeadsOutOfTheLodge=!F.fox.inside;
   at(38,-8);water(35,-12);step(8,()=>wetNow());keys.add('ArrowDown');out.swimsOutByStick=step(10,()=>!F.fox.swims)&&W.walkable(F.position.x,F.position.z);keys.clear();step(.5);keys.add('ArrowUp');out.swimsInByStick=step(6,()=>wetNow());keys.clear();F.teleport(12,-1);out.jumpEndsTheSwim=!F.fox.swims;
   const th=wonder('fairyhouse');at(th.x-.6,th.z+4);tap(th.x,th.z,1.6);out.looksIntoTheToadstool=step(9,()=>F.fox.inside&&F.fox.where==='toadstool');step(5);out.dwarfsNotice=F.secret.ready&&F.secret.dwarfs.length===19&&F.secret.dwarfs.filter(d=>d.notice>.5).length>=3;const [ux,uz]=[F.fox.place.x,F.fox.place.z];step(3);out.staysAtTheWindow=F.fox.place.x===ux&&F.fox.place.z===uz;
   step(9);{const d=F.secret.dwarfs[8],v=d.root.getWorldPosition(new THREE.Vector3()).add(F.secret.group.position);v.y+=.4;v.project(F.camera);F.pick(v.x,v.y);step(.6);out.dwarfWavesBack=F.fox.inside&&d.notice>.5;}F.pick(-.97,-.95);out.leavesTheWindow=step(4,()=>!F.fox.where)&&W.walkable(F.position.x,F.position.z);
   const fall=W.terrain.falls,onFall=()=>tap(fall.lip[0]+fall.dir[0]*4,fall.lip[1]+fall.dir[1]*4,0);at(57,-42.6);onFall();out.entersTheWaterfall=step(20,()=>F.fox.inside&&F.fox.where==='falls');out.dryBehindTheFall=step(6,()=>F.secret.feel>.9);{let hidden=false;F.scene.traverse(o=>{if(o.name==='ivy'&&!o.visible)hidden=true;});out.freeViewFromTheFall=hidden;}keys.add('ArrowRight');step(.4);keys.clear();out.stickAsSeen=(F.fox.place.x-F.secret.mouth.x)*-fall.dir[1]+(F.fox.place.z-F.secret.mouth.z)*fall.dir[0]>.25;
   F.pick(0,.25);out.jumpsOutAgain=step(6,()=>F.fox.swims);F.walkTo(55,-42);out.fromTheFallAshore=step(16,()=>!F.fox.swims&&Math.hypot(F.position.x-55,F.position.z+42)<.8);at(57,-42.6);onFall();step(20,()=>F.fox.where==='falls');F.route('home');out.letterLeadsFromTheFall=!F.fox.where&&W.walkable(F.position.x,F.position.z);
   {const top=()=>at(69,-54.2),lands=()=>{let high=0;const jumps=step(14,()=>{high=Math.max(high,F.fox.high);return F.fox.swims;});return jumps&&W.terrain.stillDepth(F.position.x,F.position.z)>.6&&!F.fox.doing;};
    top();F.tapSecret('plunge');out.jumpsFromTheWaterfall=lands();F.walkTo(55,-42);out.ashoreAfterTheJump=step(16,()=>!F.fox.swims&&Math.hypot(F.position.x-55,F.position.z+42)<.8);
    top();onFall();out.fallFromAboveMeansTheJump=step(9,()=>F.secrets.of.plunge.held);F.walkTo(55,-42);keys.add('ArrowUp');step(.6);keys.clear();out.noWayBackInTheAir=F.secrets.of.plunge.held;out.thenGoesAshore=step(22,()=>!F.fox.swims&&!F.secrets.of.plunge.held&&Math.hypot(F.position.x-55,F.position.z+42)<.8);
    FK.reduced=true;top();F.tapSecret('plunge');out.jumpsWithoutMotion=lands();FK.reduced=false;top();F.tapSecret('plunge');step(9,()=>F.secrets.of.plunge.held);step(1);F.teleport(55,-44);out.brokenOffJump=!F.secrets.of.plunge.held&&!F.fox.swims&&W.walkable(F.position.x,F.position.z);}
   const sky=preview.weather,wait=(s,until)=>{for(let i=0;i<s;i++){sky.step(1);if(step(1,until))return true;}return false;};at(12,-1);out.dryNoCoat=!F.fox.raincoat;sky.force(true);out.coatOn=wait(8,()=>F.fox.raincoat);step(4);out.coatFits=!!F.scene.getObjectByName('rain hat')?.visible;sky.force(false);out.coatOff=wait(30,()=>!F.fox.raincoat)&&step(4,()=>!F.scene.getObjectByName('rain hat').visible);
   at(87.5,-3.6);tap(88.3,-6.05,2.6);out.upTheTree=step(14,()=>F.fox.inside&&F.fox.where==='hollow');step(2.5);out.highUp=F.fox.place.y>12&&F.scene.fog.far>150;exit();out.downAgain=step(8,()=>!F.fox.where);
   const hs=wonder('highseat');at(hs.x+hs.box[0],hs.z+5.5);tap(hs.x+hs.box[0],hs.z+2,2.6);out.climbsTheHochsitz=step(14,()=>F.fox.inside&&F.fox.where==='highseat')&&F.fox.place.y>4;step(2);const stand=F.scene.getObjectByName('landmarks '+hs.id),fov=F.camera.fov,gl=F.secret.glassAt.clone().project(F.camera);out.roomInPlaceOfTheBox=!stand.visible;F.pick(gl.x,gl.y);out.looksThroughTheGlasses=step(6,()=>F.fox.spying);step(4);out.rehIsClose=F.camera.fov<fov/2;F.pick(0,0);step(.5);out.putsThemDown=!F.fox.spying&&F.camera.fov===fov;exit();out.climbsDown=step(8,()=>!F.fox.where)&&stand.visible&&W.walkable(F.position.x,F.position.z);
   at(51.2,45.6);step(3);out.before=F.fox.mushrooms===1;{const now=F.friend('hedgehog');tap(now.x,now.z,.4);}out.gives=step(8,()=>F.fox.doing==='give');out.given=step(4,()=>!F.fox.doing)&&F.fox.mushrooms===0;{const now=F.friend('hedgehog');tap(now.x,now.z,.4);};step(2);out.nothingLeft=F.fox.doing!=='give';
   {at(-35,14);const m=F.friend('mouse'),v=new THREE.Vector3(m.x,W.groundY(m.x,m.z)+1.2,m.z).project(F.camera);out.friendTaps=F.under(v.x,v.y)==='mouse';}
   {const there=(x,z)=>step(10,()=>Math.hypot(F.position.x-x,F.position.z-z)<.8);at(80,-91);step(3);tap(83,-88.5,0);out.walksOnTheSnow=there(83,-88.5);at(78,-80);step(3);tap(79,-77,0);out.slidesDown=there(79,-77);tap(78,-84,0);out.climbsTheMountain=there(78,-84);}
   /* Every place he can stand in leads home: between the old stones too, and a saved place that has since been closed in is left. */
   {const c=wonder('stones');at(c.x+4,c.z+4);F.walkTo(c.x,c.z);out.walksBetweenTheStones=step(6,()=>Math.hypot(F.position.x-c.x,F.position.z-c.z)<.6);F.route('home');out.leavesTheStones=!!F.destination&&step(8,()=>Math.hypot(F.position.x-c.x,F.position.z-c.z)>5);
    F.enter({x:c.x,z:c.z});F.route('home');out.wayHomeFromTheStones=!!F.destination;F.stop();F.enter({x:100,z:-99});F.route('deer');out.neverWakesClosedIn=!!F.destination;F.stop();}
   /* Dachs beside his sett: on him and up to his round picture a tap means him, in the hole it means the sett, and he never strolls in front of it. */
   {const [bx,bz,by]=W.layout.SETT,hole={x:bx+Math.sin(by)*2.5,z:bz+Math.cos(by)*2.5};out.badgerTaps=out.settTaps=true;
    for(const [x,z] of [[-49,-50],[-50,-52.6],[-50.5,-50.5],[-53,-53]]){at(x,z);const b=F.friend('badger'),pin=F.pins().find(p=>p.id==='badger'),v=new THREE.Vector3(b.x,W.groundY(b.x,b.z)+.55,b.z).project(F.camera),py=1-pin.y/innerHeight*2,px=pin.x/innerWidth*2-1;
     for(let k=0;k<=1;k+=.1)if(F.under(v.x+(px-v.x)*k,v.y+(py-v.y)*k)!=='badger')out.badgerTaps=false;
     const h=new THREE.Vector3(hole.x,W.groundY(hole.x,hole.z)+.3,hole.z).project(F.camera);if(F.under(h.x,h.y)!=='sett')out.settTaps=false;}
    at(-50,-44);out.leavesTheHoleFree=true;for(let i=0;i<400;i++){step(.5);const b=F.friend('badger');if(b.x-hole.x<1.15)out.leavesTheHoleFree=false;}}
   const n=F.finds.find(q=>!q.gone);at(n.x+1.6,n.z+1.6);tap(n.x,n.z,.15);out.packed=step(8,()=>F.fox.mushrooms===1);
   F.enter({x:2,z:-2});out.emptied=F.fox.mushrooms===0;out.regrown=!F.finds.some(q=>q.gone);
   // broken off in the middle, no scene leaves him where he cannot walk (Andreas, 28 Dec 2026: stuck under the fallen spruce)
   {const free=()=>W.walkable(F.position.x,F.position.z),begin=(kind,x,z)=>{at(x,z);F.tapSecret(kind);return step(12,()=>F.fox.doing==='secret');},goes=(x,z)=>{const p=F.position;F.walkTo(x,z);step(6);return free()&&Math.hypot(F.position.x-p.x,F.position.z-p.z)>1.5;};
    out.underTheSpruce=begin('windfall',-13,-72.5)&&step(6,()=>!free());keys.add('ArrowLeft');out.crawlsOn=step(1,()=>F.fox.doing!=='secret')!==true;out.leavesTheSpruceByStick=step(6,()=>free()&&F.fox.doing!=='secret');step(.6);out.leavesTheSpruceByStick&&=free();keys.clear();
    out.leavesTheSpruceByTap=begin('windfall',-13,-72.5)&&step(6,()=>!free())&&(F.walkTo(-12,-70),step(12,()=>free()&&Math.hypot(F.position.x+12,F.position.z+70)<.3));
    out.leavesTheHare=begin('hare',79.5,-76.9)&&step(12,()=>!free())&&goes(76,-74);
    F.stage={fox:{x:-12.12,y:W.groundY(-12.12,-76.84),z:-76.84,yaw:0,state:{}},friends:{},view(){}};step(.1);F.stage=null;out.leavesAnyTrunk=!free()&&goes(-12,-70);}
   return out;});
  console.log(JSON.stringify(s));for(const [k,v]of Object.entries(s))assert.equal(v,true,k);assert.deepEqual(errors,[]);
  console.log('PASS mushrooms, berries, fire, the picnic table, honey at the stump, the apple tree, the hollow log, toadstool, hat and mittens, the badger\'s den, the dive into the lodge, swimming, the dwarfs, the cave behind the waterfall, the raincoat, the hollow tree, the Hochsitz with its field glasses, taps on the mountain a mushroom for a friend, and out of every scene that is broken off');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
