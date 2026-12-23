/* The forest's water: still water moves (and stands with reduced motion), the wood is mirrored in it, the mirror rests
   where there is no water, needs no shaders of its own and leaves the sun's shadows to the real picture. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict');
const base=process.env.FARBTUPF_BASE_URL||'http://127.0.0.1:8000';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await (await browser.newContext({viewport:{width:480,height:360},serviceWorkers:'block'})).newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/^Failed to load resource/.test(m.text()))errors.push(m.text().slice(0,400));});page.on('response',a=>{if(a.status()>=400&&!a.url().endsWith('/favicon.ico'))errors.push(a.status()+' '+a.url());});page.setDefaultTimeout(180000);
  await page.goto(base+'/tests/forest-preview.html?still=1&t=.45#38,-9');await page.waitForFunction(()=>window.ready);
  const s=await page.evaluate(async()=>{
   const {forest:F,renderer:r,draw,keys,stick,THREE}=preview,{mirrorAt}=await import('../js/friends/world/big/water.js'),gl=r.getContext(),out={};let t=1;
   const run=(n,every=1)=>{for(let k=0;k<n;k++){F.update(1/30,t+=1/30,{keys,stick});if(k%every===0)draw();}},step=n=>{for(let k=0;k<n;k++)F.update(1/30,t+=1/30,{keys,stick});draw();};
   // the pond's middle on the screen
   const patch=()=>{const v=new THREE.Vector3(33,.9,-16).project(F.camera),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,px=new Uint8Array(40*20*4);gl.readPixels(Math.round((v.x*.5+.5)*w)-20,Math.round((v.y*.5+.5)*h)-10,40,20,gl.RGBA,gl.UNSIGNED_BYTE,px);return px;};
   const differ=(a,b)=>{let d=0;for(let i=0;i<a.length;i++)if(i%4<3)d+=Math.abs(a[i]-b[i]);return d/(a.length*.75);};
   step(20);const before=r.info.programs.length;run(50,2);out.level=F.mirror.stats.level;out.draws=F.mirror.stats.draws;out.share=mirrorAt.on.value.x;out.calls=F.mirror.stats.calls;out.triangles=F.mirror.stats.triangles;out.programs=r.info.programs.length-before;
   const a=patch();step(15);out.moves=differ(a,patch());
   // the mirror holds a picture: not one plain colour
   {const m=mirrorAt.map.value,q=new Uint8Array(64*64*4),rt=F.mirror.target;r.readRenderTargetPixels(rt,Math.round(rt.width/2)-32,Math.round(rt.height/2)-32,64,64,q);let lo=255,hi=0;for(let i=1;i<q.length;i+=4){lo=Math.min(lo,q[i]);hi=Math.max(hi,q[i]);}out.contrast=hi-lo;void m;}
   // a shadow redraw that is due stays due
   r.shadowMap.needsUpdate=true;const n=F.mirror.stats.draws;let guard=0;while(F.mirror.stats.draws===n&&guard++<8)F.update(1/30,t+=1/30,{keys,stick});out.shadowsKept=r.shadowMap.needsUpdate;draw();
   // reduced motion: the water stands
   FK.reduced=true;run(6);const c=look();function look(){let u=null;F.scene.traverse(o=>{if(o.name==='water')u=o.material.uniforms.uTime.value;});return u;}run(6);out.stands=look()===c;FK.reduced=false;
   // far from all water the mirror rests
   F.teleport(-70,-30);run(30,3);const m=F.mirror.stats.draws;run(12,3);out.rests=F.mirror.stats.draws===m;out.gone=mirrorAt.on.value.x;
   return out;});
  console.log(JSON.stringify(s));assert.deepEqual(errors,[]);
  assert.equal(s.level,.9,'the pond is mirrored at its own height');assert.ok(s.draws>10&&s.share>.95,'the mirror shows');assert.ok(s.contrast>40,'the wood is in it');
  assert.ok(s.calls<130&&s.triangles<220000,'the mirror stays small');assert.equal(s.programs,0,'no shaders of its own');
  assert.ok(s.moves>4,'still water moves');assert.ok(s.stands,'reduced motion');assert.ok(s.shadowsKept,'shadows');assert.ok(s.rests&&s.gone===0,'no water, no mirror');
  console.log('PASS moving, mirroring water that rests out of sight');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
