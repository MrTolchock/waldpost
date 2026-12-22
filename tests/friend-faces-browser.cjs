/* Faces and gestures of the plush friends (tests/forest-preview.html, stepped at 30 fps): every friend has a living face
   whose lids, brows and mouth follow the mood; every gesture plays on every friend without breaking his pose and leaves
   him as he was; two who meet do something together once, a step ends it, and with reduced motion nobody performs. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:480,height:360}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(120000);
  await page.goto(base+'/tests/forest-preview.html?still=1');await page.waitForFunction(()=>window.ready);
  const s=await page.evaluate(async()=>{
   const {characters,castReady}=await import('/js/friends/characters3d.js'),{GESTURES,NATURE}=await import('/js/friends/gestures.js'),{MOODS}=await import('/js/friends/faces.js');await castReady;
   const {THREE,forest:F,keys,stick}=preview,W=F.world,out={},bad=[];
   // faces
   for(const id in characters){const rig=characters[id](1),holder=new THREE.Group();holder.add(rig.group);await rig.ready;const run=(st,s)=>{for(let i=0;i<s*30;i++)rig.update(1/30,st);},face=()=>rig.face.uniforms;
    if(!rig.face){bad.push(id+' has no face');continue;}
    // the coat: every friend but the frog and the fish has one near by, thinner further off, none on the far model
    {let coat=null;rig.group.traverse(o=>{if(o.name==='coat'&&o.geometry.isInstancedBufferGeometry)coat=o;});if(!coat!==['frog','fish'].includes(id))bad.push(id+(coat?' has hair':' has no hair'));
     if(coat){rig.lod(0,1);const full=coat.geometry.instanceCount;rig.lod(0,.5);if(!coat.visible||!(coat.geometry.instanceCount<full))bad.push(id+' keeps all layers');rig.lod(1,1);if(coat.visible)bad.push(id+' has hair far away');rig.lod(0,1);}}
    run({mood:'surprised'},1);const wide=face().fcLidL.value.x,big=rig.parts.eyes[0].scale.x,mouth=face().fcSay.value.x;run({mood:'laugh'},1);const u=face();
    if(!(wide<.05&&big>1.05))bad.push(id+' does not open the eyes');if(!(u.fcLidL.value.x>.9&&u.fcLidR.value.w>.8))bad.push(id+' does not laugh with the eyes');if(u.fcLine.value.w<2.5&&!(mouth>.6&&u.fcSay.value.x>.8))bad.push(id+' keeps the mouth shut');
    run({action:'sleep'},1);if(!(face().fcLidL.value.x>.95))bad.push(id+' sleeps with open eyes');
    for(const g of [NATURE[id].hello,...NATURE[id].idle,...(NATURE[id].duets||[]).flat()])if(!GESTURES[g])bad.push(id+' does not know '+g);
    if((NATURE[id].duets||[]).some(d=>d.length!==4))bad.push(id+' has an unfinished scene');
    // gestures: finite, and back to where he stood
    for(const g in GESTURES){for(let i=0;i<=20;i++)rig.update(1/30,{action:'gesture',gesture:g,u:i/20});run({},.1);
     let ok=true;rig.group.traverse(o=>{if(o.isBone||o===rig.parts.root)for(const v of [...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()])if(!Number.isFinite(v)||Math.abs(v)>20)ok=false;});if(!ok||Math.abs(rig.parts.root.position.x)+Math.abs(rig.parts.root.position.z)>1e-6){bad.push(id+' breaks in '+g);break;}
     const m=GESTURES[g][1];if(!m)bad.push(g);}
    run({mood:'calm'},1.5);if(Math.abs(rig.parts.root.rotation.y)>1e-6)bad.push(id+' stays turned');}
   out.bad=bad;out.moods=Object.keys(MOODS).length;
   // together
   const place=id=>{const f=W.layout.FRIENDS[id];return f.at?{x:f.at[0],z:f.at[1]}:f;};let t=1;const step=(s,until)=>{for(let i=0;i<s*30;i++){F.update(1/30,t+=1/30,{keys,stick});if(until?.())return true;}return false;},at=(x,z)=>F.teleport(x,z),q=place('squirrel'),go=()=>{at(q.x+1.6,q.z+1.2);};
   go();out.greets=step(3,()=>F.fox.doing==='hello');out.begins=step(6,()=>F.fox.duet?.with==='squirrel');out.answers=step(6,()=>F.fox.duet?.step===1);out.both=step(6,()=>F.fox.duet?.step===2);out.ends=step(8,()=>!F.fox.duet);out.once=!step(8,()=>F.fox.duet);
   const h=place('mouse');at(h.x+1.6,h.z+1.2);out.again=step(9,()=>F.fox.duet?.with==='mouse');keys.add('ArrowRight');step(.4);keys.clear();out.aStepEndsIt=!F.fox.duet;
   FK.reduced=true;const b=place('beaver');at(b.x+1.6,b.z+1.2);out.calm=!step(9,()=>F.fox.duet);FK.reduced=false;
   return out;});
  console.log(JSON.stringify(s));assert.deepEqual(s.bad,[]);assert.ok(s.moods>=20);for(const [k,v]of Object.entries(s))if(k!=='bad'&&k!=='moods')assert.equal(v,true,k);assert.deepEqual(errors,[]);
  console.log('PASS faces, gestures and what two friends do together');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
