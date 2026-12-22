'use strict';
/* The offline copy (sw.js): an update downloads only changed files and continues after an interruption. */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scope='https://example.test/waldpost/dev/',root=path.join(__dirname,'..');
const file=url=>fs.readFileSync(path.join(root,url.slice(scope.length)||'index.html'));
function device(){
  const stores=new Map(),key=r=>new URL(r.url||r,scope).href;
  const caches={keys:async()=>[...stores.keys()],has:async n=>stores.has(n),delete:async n=>stores.delete(n),
    open:async n=>{if(!stores.has(n))stores.set(n,new Map());const m=stores.get(n);return {match:async r=>m.get(key(r))?.clone(),put:async(r,v)=>{m.set(key(r),v);},delete:async r=>m.delete(key(r)),keys:async()=>[...m.keys()].map(url=>({url}))};}};
  const install=async fetch=>{const on={},ctx={self:{registration:{scope,active:{}},location:new URL(scope),clients:{matchAll:async()=>[],claim(){}},skipWaiting:async()=>{},addEventListener:(t,f)=>{on[t]=f;}},caches,fetch,crypto,URL,Request,Response,AbortController,clearTimeout,setTimeout:(f,ms)=>setTimeout(f,ms===60000?ms:0)};
    vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8')+';this.CACHE=CACHE;this.ASSETS=ASSETS;',ctx);
    let done;on.install({waitUntil:p=>{done=p;}});const error=await done.then(()=>null,e=>e);return {error,name:ctx.CACHE,assets:ctx.ASSETS};};
  return {stores,caches,install};
}
test('an update takes unchanged files from the installed copy, keeps what it has and leaves the old copy until it is complete',async()=>{
  const d=device(),{assets}=await d.install(async()=>{throw new TypeError('offline');});
  d.stores.clear();const before=await d.caches.open('farbtupf-old-dev');
  for(const a of assets){const url=new URL(a,scope).href;await before.put(url,new Response(a.endsWith('.js')?'old code':file(url)));}
  await before.put(new URL('.farbtupf-active-cache',scope).href,new Response('old'));
  const scripts=assets.filter(a=>a.endsWith('.js')).length;let asked=[],refuse=false;
  const net=async r=>{if(refuse)return new Response('',{status:503});asked.push(r.url);if(asked.length===10)refuse=true;return new Response(file(r.url));};
  const first=await d.install(net);
  assert.ok(first.error,'an incomplete update does not activate');assert.equal(d.stores.get('farbtupf-old-dev').size,assets.length+1,'the working copy is untouched');
  const kept=d.stores.get(first.name);assert.ok(!kept.has(scope+'index.html'),'an interrupted download never looks complete');
  refuse=false;const already=asked.length;asked=[];const get=async r=>{asked.push(r.url);return new Response(file(r.url));},second=await d.install(get);
  assert.equal(second.error,null);assert.equal(d.stores.get(first.name).size,assets.length);
  assert.ok(asked.every(u=>u.endsWith('.js')),'only changed files are downloaded');assert.equal(asked.length,scripts-already,'and none of them twice');
  assert.equal(await (await (await d.caches.open(first.name)).match(scope+'js/app.js')).text(),file(scope+'js/app.js').toString());
});
