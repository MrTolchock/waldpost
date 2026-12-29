#!/usr/bin/env node
/* Every Aufgabe with frogs on the Waage at the pond, leapt without drawing it: whether the right number sits on each side and the
   scale stands level, whether two frogs touch in the air, whether one goes through a shelf, how long it takes. About a minute.
   node tools/scenes/scales.cjs [http://127.0.0.1:8000]    needs a server for the repository and Playwright (waldpost-scenes) */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),base=process.argv[2]||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let faults=0;
 for(const [w,h] of [[1180,820],[390,664]]){
 const page=await(await browser.newContext({viewport:{width:w,height:h},serviceWorkers:'block'})).newPage();
 page.on('pageerror',e=>console.log('error',e.message));await page.goto(base+'/?software=1');await page.waitForFunction(()=>window.FK?.friendsForest&&FK.current()==='friends',null,{timeout:90000});
 const out=await page.evaluate(async([w,h])=>{
  const {createScales}=await import('/js/friends/boards/scales.js'),began=performance.now(),B=createScales({forest:FK.friendsForest,renderer:window.__r,free:()=>({x:0,y:0,w,h:h*.7})}),made=Math.round(performance.now()-began),bad=[],top={come:0,hop:0,speed:0,near:9};let t=0,prev=[];
  B.size(w,h);const near=new Map(),air=f=>f.trip&&f.trip.t>=0,V=new B.herd[0].p.constructor(),K=()=>B.holders[0].parent.parent.parent.parent.scale.x;
  const run=(name,done)=>{const from=t,through=new Set(),touch=new Set();while(!done()&&t<from+9){B.step(1/60,t);t+=1/60;const k=K();
    B.herd.forEach((f,i)=>{if(!f.g.visible){prev[i]=null;return;}if(prev[i])top.speed=Math.max(top.speed,f.p.distanceTo(prev[i])*60);prev[i]=f.p.clone();if(!air(f))return;
     // its body is 13 cm high and reaches 6 cm behind and 8 cm before its feet; a shelf is 3 cm thick
     B.holders.forEach(H=>{V.copy(f.p).applyMatrix4(B.root).applyMatrix4(H.matrixWorld.clone().invert());for(const y of [-.36,-.665])if(Math.abs(V.x)<.62&&Math.abs(V.z)<.13&&V.y<y-.012&&V.y+.13>y-.034)through.add(f.k+(f.trip.dir==='on'?' on':' off')+' '+(y===-.36?'upper':'lower'));});
     for(const o of B.herd)if(o!==f&&o.g.visible&&(!air(o)||o.i<f.i)){const d=f.p.distanceTo(o.p)/k;top.near=Math.min(top.near,d);if(d<.13)touch.add(f.k+(f.trip.dir==='on'?' on':' off')+'/'+o.k);}});}
   if(through.size)bad.push(name+' through a shelf: '+[...through].slice(0,4));if(touch.size)bad.push(name+' touches: '+[...touch].slice(0,4));return t-from;};
  const all=FK.puzzleCatalogue.iterations('balance').filter(it=>it.question.kind==='frogs');
  for(const it of all){const q=it.question;let done=false;B.start(q,{wait:true});prev=[];B.begin();top.come=Math.max(top.come,run(it.id+' come',()=>!B.moving));if(B.landed.join()!==[q.left,q.right].join())bad.push(it.id+' starts with '+B.landed);
   for(const v of [...q.choices.filter(v=>v!==q.answer),q.answer]){done=false;B.hop(v,()=>{done=true;});top.hop=Math.max(top.hop,run(it.id+' '+v,()=>done));if(!done)bad.push(it.id+' '+v+' never ends');if((B.thing.diff===0)!==(v===q.answer)||B.thing.level!==(v===q.answer))bad.push(it.id+' '+v+' leaves '+B.landed);
    if(v!==q.answer){done=false;B.hop(0,()=>{done=true;});top.hop=Math.max(top.hop,run(it.id+' back after '+v,()=>done));if(!done||B.landed.join()!==[q.left,q.right].join())bad.push(it.id+' back after '+v+' leaves '+B.landed);}}}
  B.leave();return {made,count:all.length,top,bad};
 },[w,h]);
 console.log(w+'×'+h+': '+out.count+' Aufgaben, made in '+out.made+' ms, fastest '+out.top.speed.toFixed(1)+' m/s, longest way in '+out.top.come.toFixed(1)+' s, longest answer '+out.top.hop.toFixed(1)+' s, nearest '+(out.top.near*100).toFixed(0)+' cm');
 console.log(out.bad.length?out.bad.length+' with a fault:\n'+out.bad.slice(0,40).join('\n'):'every side holds the right number, no frog touches another or goes through a shelf');faults+=out.bad.length;}
 await browser.close();process.exit(faults?1:0);
})().catch(e=>{console.error(e.message);process.exit(1);});
