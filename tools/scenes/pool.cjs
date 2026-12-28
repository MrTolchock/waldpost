#!/usr/bin/env node
/* Every plus and minus Aufgabe of the pool of the Fisch, swum without drawing it: how fast the trout swim and turn, whether
   two of them touch, how many are in the pool afterwards, how long it takes. About a minute.
   node tools/scenes/pool.cjs [http://127.0.0.1:8000]    needs a server for the repository and Playwright (waldpost-scenes) */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),base=process.argv[2]||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await(await browser.newContext({viewport:{width:1180,height:820},serviceWorkers:'block'})).newPage();
 page.on('pageerror',e=>console.log('error',e.message));await page.goto(base+'/?software=1');await page.waitForFunction(()=>window.FK?.friendsForest&&FK.current()==='friends',null,{timeout:90000});
 const out=await page.evaluate(async()=>{
  const {createPool,GATE}=await import('/js/friends/boards/pool.js'),began=performance.now(),forest=FK.friendsForest,B=createPool({forest,renderer:window.__r,free:()=>({x:0,y:0,w:1180,h:560})}),made=Math.round(performance.now()-began),bad=[],top={speed:0,turn:0,long:0};
  B.size(1180,820);const pts=q=>[-.13,0,.11].map(k=>[q.x+Math.cos(q.yaw)*k,q.z-Math.sin(q.yaw)*k]);
  for(const it of FK.puzzleCatalogue.iterations('add')){
   const q=it.question;B.start(q);let t=0,prev=null,touch=0;const who=new Set();const step=()=>{B.step(1/60,t);t+=1/60;};for(let i=0;i<20;i++)step();B.go();const from=t;
   const waiting=B.school.filter(f=>f.on).length;let end=0;
   while(t<from+14){step();if(!end&&B.swum)end=t-from;const f=B.school.map(s=>s.on&&s.x<4.4?{s,x:s.x,z:s.z,yaw:s.yaw}:null);
    if(prev)f.forEach((a,i)=>{const b=prev[i];if(!a||!b)return;top.speed=Math.max(top.speed,Math.hypot(a.x-b.x,a.z-b.z)*60);top.turn=Math.max(top.turn,Math.abs((a.yaw-b.yaw+9.42478)%6.28319-3.14159)*60);});
    const on=f.filter(Boolean),P=on.map(pts);for(let i=0;i<on.length;i++)for(let j=0;j<i;j++){if(Math.abs(on[i].x-on[j].x)>.4||Math.abs(on[i].z-on[j].z)>.4)continue;for(const a of P[i])for(const c of P[j])if(Math.hypot(a[0]-c[0],(a[1]-c[1]))<.062){touch++;who.add(on[i].s.spot+'/'+on[j].s.spot+' at '+(t-from).toFixed(1));}}
    prev=f;if(end&&t-from>end+2)break;}
   top.long=Math.max(top.long,end);const left=B.school.filter(f=>f.on&&f.z<GATE).length,want=q.kind==='add'?q.a+q.b:q.a;
   if(touch||left!==q.answer||waiting!==want||!end)bad.push(it.id+' touch '+touch+' ('+[...who].slice(0,4).join(', ')+') in the pool '+left+' instead of '+q.answer+' end '+end.toFixed(1));
  }
  B.leave();return {made,count:FK.puzzleCatalogue.iterations('add').length,top,bad};
 });
 console.log('Aufgaben '+out.count+', made in '+out.made+' ms, fastest '+out.top.speed.toFixed(2)+' m/s, turn '+out.top.turn.toFixed(1)+' rad/s, longest '+out.top.long.toFixed(1)+' s');
 console.log(out.bad.length?out.bad.length+' with a fault:\n'+out.bad.slice(0,60).join('\n'):'no trout touches another, every pool holds the right number');await browser.close();process.exit(out.bad.length?1:0);
})().catch(e=>{console.error(e.message);process.exit(1);});
