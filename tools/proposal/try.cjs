#!/usr/bin/env node
/* Opens a page made by build.cjs as Andreas will and puts one picture together: every place in Vorschlag and Heute, on the
   iPhone 13 and the iPad. Says what went wrong in a few lines.

   node tools/proposal/try.cjs <page folder> [out=/tmp/proposal.jpg] [seconds=2]     how long the forest runs before each picture */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const [folder,...rest]=process.argv.slice(2),opt=Object.fromEntries(rest.map(a=>a.split('=')));if(!folder){console.error('node tools/proposal/try.cjs <page folder>');process.exit(2);}
const root=path.resolve(folder),types={html:'text/html',js:'text/javascript',webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp3:'audio/mpeg',glb:'model/gltf-binary'};
(async()=>{
 const missing=new Set(),errors=new Set(),server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){if(!f.endsWith('favicon.ico'))missing.add(path.relative(root,f));r.writeHead(404).end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f).slice(1)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(d=>server.listen(0,'127.0.0.1',d));
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),shots=[];
 for(const [device,width,height] of [['iPhone',390,664],['iPad',1180,820]]){
  const page=await browser.newPage({viewport:{width,height}});page.on('pageerror',e=>errors.add(e.message));page.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource/.test(m.text()))errors.add(m.text());});
  await page.route(/googleapis|gstatic/,r=>r.abort());await page.goto(`http://127.0.0.1:${server.address().port}/index.html#test`);
  const loaded=()=>page.waitForFunction('document.getElementById("wait").hidden||/could not start/.test(document.getElementById("msg").textContent)',null,{timeout:180e3}),wide=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(wide)errors.add(`${device}: the page is wider than the screen`);
  if(await page.$('#begin')){await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`/tmp/proposal-films-${device}.png`,fullPage:true});await page.click('#begin');}
  await loaded();const states=await page.evaluate(()=>[...document.querySelectorAll('#which button')].map(b=>b.dataset.v).reverse()),places=await page.evaluate(()=>[...document.querySelectorAll('#spot button')].map(b=>b.textContent));
  for(const state of states.length?states:['new']){
   if(state==='today'){await page.click('#which button[data-v=today]');await loaded();}
   for(let i=0;i<places.length;i++){await page.click(`#spot button[data-v="${i}"]`);if(!await page.evaluate('!!world')){errors.add(`${device}, ${state}: the forest did not start`);break;}
    const jpg=await page.evaluate(s=>{world.step(s,30);world.draw();world.draw();return document.querySelector('#stage canvas').toDataURL('image/jpeg',.85);},+(opt.seconds||2));shots.push({jpg,text:`${device} · ${state==='new'?'Vorschlag':'Heute'} · ${places[i]}`});}}
  await page.close();}
 const sheet=await browser.newPage();const out=opt.out||'/tmp/proposal.jpg';
 const data=await sheet.evaluate(async shots=>{const H=300,W=1500,images=await Promise.all(shots.map(async s=>{const i=new Image();i.src=s.jpg;await i.decode();return {i,w:i.width*H/i.height,text:s.text};}));let x=0,y=0;for(const s of images){if(x&&x+s.w>W){x=0;y+=H+6;}s.x=x;s.y=y;x+=s.w+6;}
  const c=document.createElement('canvas');c.width=W;c.height=y+H;const d=c.getContext('2d');d.font='14px sans-serif';for(const s of images){d.drawImage(s.i,s.x,s.y,s.w,H);d.fillStyle='#000b';d.fillRect(s.x,s.y,Math.min(s.w,d.measureText(s.text).width+10),20);d.fillStyle='#fff';d.fillText(s.text,s.x+5,s.y+15,s.w-8);}return c.toDataURL('image/jpeg',.82).split(',')[1];},shots);
 fs.writeFileSync(out,Buffer.from(data,'base64'));await browser.close();server.closeAllConnections();server.close();
 for(const f of missing)errors.add('missing file: '+f);
 console.log(`${out}: ${shots.length} pictures; `+(errors.size?`${errors.size} faults\n  ${[...errors].slice(0,8).map(e=>e.slice(0,240)).join('\n  ')}`:'no errors'));if(errors.size)process.exitCode=1;
})();
