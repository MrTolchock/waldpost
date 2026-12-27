/* One tap is one action (review comments of 22 Dec 2026: one tap filled two fields / set two arrows).
   iOS delivers the native click of a touch late when the page is busy; it can then arrive after the next tap has begun. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/cua_node/lib/node_modules/playwright'),assert=require('node:assert/strict');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await (await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();
  await page.goto(base+'/');await page.waitForFunction(()=>window.FK?.play);
  const result=await page.evaluate(()=>{
   const host=document.createElement('div');host.style.cssText='position:fixed;inset:0;z-index:99999;background:white';document.body.append(host);
   let count=0,id=10;
   const make=(x,y)=>{const b=document.createElement('button');b.type='button';b.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:80px;height:80px`;b.onclick=()=>count++;host.append(b);return b;};
   const a=make(20,20),b=make(200,20),box=document.createElement('input');box.type='checkbox';box.style.cssText='position:absolute;left:40px;top:300px;width:40px;height:40px';host.append(box);
   const at=n=>{const r=n.getBoundingClientRect();return{clientX:r.left+r.width/2,clientY:r.top+r.height/2};};
   const fire=(n,type,pointerId,pointerType='touch',more={})=>n.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,isPrimary:true,button:0,pointerId,pointerType,detail:type==='click'?1:0,...at(n),...more}));
   const down=n=>{fire(n,'pointerdown',++id);return id;},up=(n,p)=>fire(n,'pointerup',p);
   const run=fn=>{count=0;fn();return count;},out={};
   out.single=run(()=>{const p=down(a);up(a,p);fire(a,'click',p);});
   out.lateClick=run(()=>{const p=down(a);up(a,p);const q=down(a);fire(a,'click',p);up(a,q);fire(a,'click',q);});
   out.lateOther=run(()=>{const p=down(a);up(a,p);const q=down(b);fire(a,'click',p);up(b,q);fire(b,'click',q);});
   out.bothLate=run(()=>{const p=down(a);up(a,p);const q=down(a);up(a,q);fire(a,'click',p);fire(a,'click',q);});
   out.anonymous=run(()=>{const p=down(a);up(a,p);const q=down(a);fire(a,'click',0,'');up(a,q);fire(a,'click',0,'');});
   out.shifted=run(()=>{const p=down(a);up(a,p);fire(a,'click',p+500,'mouse',{clientX:90,clientY:90});});
   out.fast=run(()=>{for(let i=0;i<8;i++){const p=down(a);up(a,p);fire(a,'click',p);}});
   out.mouse=run(()=>{for(let i=0;i<2;i++){fire(b,'pointerdown',1,'mouse');fire(b,'pointerup',1,'mouse');fire(b,'click',1,'mouse');}});
   out.repeated=run(()=>{const p=down(a);up(a,p);fire(a,'click',p);fire(a,'click',1,'mouse');});
   out.mouseRepeated=run(()=>{fire(b,'pointerdown',1,'mouse');fire(b,'pointerup',1,'mouse');fire(b,'click',1,'mouse');fire(b,'click',1,'mouse');});
   out.keyboard=run(()=>{a.click();a.click();});
   const p=down(box);up(box,p);fire(box,'click',p);out.checkbox=box.checked;
   // Small cards in a Rätsel frame also take a touch just beside them (review comment of 27 Dec 2026).
   const frame=document.createElement('div');frame.className='puzzle-scene';frame.style.cssText='position:absolute;left:0;top:400px;width:390px;height:200px';host.append(frame);
   const small=x=>{const n=make(x,90);n.style.width=n.style.height='22px';n.onclick=()=>{out.hit=x;count++;};frame.append(n);return n;};
   const left=small(100),right=small(124),touch=(dx,dy,endDx=dx,endDy=dy)=>{count=0;out.hit=0;const r=right.getBoundingClientRect(),o=(x,y)=>({clientX:r.left+11+x,clientY:r.top+11+y}),n=document.elementFromPoint(r.left+11+dx,r.top+11+dy),i=++id;
    n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:i,pointerType:'touch',...o(dx,dy)}));n.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,isPrimary:true,pointerId:i,pointerType:'touch',...o(endDx,endDy)}));
    n.dispatchEvent(new PointerEvent('click',{bubbles:true,cancelable:true,detail:1,pointerId:i,pointerType:'touch',...o(endDx,endDy)}));return count?out.hit:0;};
   out.near=[touch(0,19),touch(0,-19),touch(-20,0),touch(0,9,0,14),touch(0,40),touch(60,0)];delete out.hit;
   host.remove();return out;
  });
  assert.deepEqual(result,{single:1,lateClick:2,lateOther:2,bothLate:2,anonymous:2,shifted:1,fast:8,mouse:2,repeated:1,mouseRepeated:1,keyboard:2,checkbox:true,near:[124,124,100,124,0,0]});
  console.log('PASS one tap is one action, also when the native click arrives late, twice, elsewhere or without a pointer type; mouse, keyboard and form controls unchanged.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exit(1);});
