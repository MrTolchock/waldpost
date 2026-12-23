const {empty,validate}=require('../js/friends/review-repository.js');
const clone=v=>JSON.parse(JSON.stringify(v));
function remoteServer(initial=empty()){
 let ledger=clone(initial),revision=1;const blobs=new Map([['sha-1',clone(initial)]]);
 const server={writes:[],requests:[],offline:false,failWrite:false,beforePut:null,loseResponse:false,omitContent:false,user:'MrTolchock',get ledger(){return clone(ledger);},set ledger(value){ledger=clone(value);revision++;blobs.set('sha-'+revision,clone(ledger));}};
 server.fetch=async(url,options={})=>{
  server.requests.push({url,method:options.method||'GET',headers:options.headers||{},body:options.body});
  if(server.offline)throw new TypeError('offline');
  const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'}});
  if(url.startsWith('https://raw.githubusercontent.com/MrTolchock/waldpost/puzzle-review-data/reviews.json'))return server.missing?response({message:'Not Found'},404):response(ledger);
  if(server.denyAuth||options.headers?.Authorization!=='Bearer test-review-token')return response({message:'Bad credentials'},401);
  if(url==='https://api.github.com/user')return response({login:server.user});
  // a repository without the data branch yet: the app may create it as its own history holding only reviews.json
  if(url.endsWith('/git/trees')&&options.method==='POST'){const body=JSON.parse(options.body);if(body.tree.length!==1||body.tree[0].path!=='reviews.json'||body.base_tree)throw Error('The data branch must hold only reviews.json');server.created={tree:JSON.parse(body.tree[0].content)};return response({sha:'tree-1'},201);}
  if(url.endsWith('/git/commits')&&options.method==='POST'){const body=JSON.parse(options.body);if(body.parents.length)throw Error('The data branch must not share history with the game');return response({sha:'commit-1'},201);}
  if(url.endsWith('/git/refs')&&options.method==='POST'){const body=JSON.parse(options.body);if(body.ref!=='refs/heads/puzzle-review-data')throw Error('Attempted to create another branch');ledger=validate(server.created.tree);revision++;blobs.set('sha-'+revision,clone(ledger));server.missing=false;return response({ref:body.ref},201);}
  if(url==='https://api.github.com/repos/MrTolchock/waldpost')return response({permissions:{push:true}});
  if(url.startsWith('https://api.github.com/repos/MrTolchock/waldpost/git/blobs/'))return response({content:Buffer.from(JSON.stringify(blobs.get(url.split('/').at(-1)))).toString('base64')});
  if(url.startsWith('https://api.github.com/repos/MrTolchock/waldpost/contents/reviews.json')){
   if(options.method!=='PUT'&&server.missing)return response({message:'Not Found'},404);
   if(options.method!=='PUT')return response({sha:'sha-'+revision,content:server.omitContent?'':Buffer.from(JSON.stringify(ledger)).toString('base64')});
   if(server.beforePut){const callback=server.beforePut;server.beforePut=null;await callback(server);}
   if(server.rateLimit)return response({message:'You have exceeded a secondary rate limit'},403);
   if(server.refuseWrite){server.refuseWrite--;return response({message:'Resource not accessible by personal access token'},403);}
   if(server.failWrite)return response({message:'Unavailable'},503);
   const payload=JSON.parse(options.body);if(payload.branch!=='puzzle-review-data')throw Error('Attempted to write game code');
   if(payload.sha!=='sha-'+revision)return response({message:'Conflict'},409);
   ledger=validate(JSON.parse(Buffer.from(payload.content,'base64').toString('utf8')));revision++;blobs.set('sha-'+revision,clone(ledger));server.writes.push(clone(payload));
   if(server.loseResponse){server.loseResponse=false;throw Error('response lost');}
   return response({content:{sha:'sha-'+revision}});
  }
  throw Error('Unexpected remote URL: '+url);
 };
 return server;
}
async function installRemote(context,server=remoteServer()){
 let offline=false;const setOffline=context.setOffline.bind(context);context.setOffline=async value=>{offline=value;await setOffline(value);};
 const handle=async route=>{
  const request=route.request(),headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization,Content-Type,X-GitHub-Api-Version,Accept','Access-Control-Allow-Methods':'GET,PUT,POST,OPTIONS'};
  if(offline||server.offline){await route.abort('internetdisconnected');return;}
  if(request.method()==='OPTIONS'){await route.fulfill({status:204,headers});return;}
  const response=await server.fetch(request.url(),{method:request.method(),body:request.postData(),headers:Object.fromEntries(Object.entries(request.headers()).map(([k,v])=>[k==='authorization'?'Authorization':k,v]))});
  await route.fulfill({status:response.status,contentType:'application/json',body:await response.text(),headers});
 };
 await context.route('https://raw.githubusercontent.com/MrTolchock/waldpost/puzzle-review-data/**',handle);
 await context.route('https://api.github.com/**',handle);return server;
}
async function seedFromPage(page,server,ids){
 // Built in one go: thousands of single decisions would each save the whole review again and take minutes.
 const approved=await page.evaluate(ids=>{
  const C=FK.puzzleCatalogue,at=new Date().toISOString(),entry=(key,revision)=>({key,revision,status:'approved',note:'',at,seen:true});
  return ids.flatMap(id=>[...C.iterations(id).map(it=>entry(it.id,C.iterationRevision(id,it))),entry('puzzle:'+id,C.puzzleRevision(id))]);
 },ids);
 const ledger=server.ledger;for(const entry of approved)ledger.entries[entry.key+'@'+entry.revision]=entry;
 server.ledger=ledger;await page.evaluate(()=>FK.reviewRepository.refresh());
}
// Since 9.4.47 the den holds its letter back while no Rätsel is released (release review R-1). World suites that start
// with the letter release every current Rätsel in their disposable fixture first, as a reviewed installation would have.
async function releaseAll(page,server=null){
 const ids=await page.evaluate(()=>FK.friendsLibrary.catalogue().map(g=>g.id));
 // Development saves (?dev=1) keep their reviews on the device; there is no repository to seed.
 if(server&&await page.evaluate(()=>!!FK.reviewRepository))await seedFromPage(page,server,ids);
 else await page.evaluate(ids=>{for(const id of ids){for(const it of FK.puzzleCatalogue.iterations(id)){FK.puzzleReview.seen(id,it.id);FK.puzzleReview.decide(id,it.id,'approved');}FK.puzzleReview.decide(id,null,'approved');}},ids);
 await page.waitForFunction(()=>!FK.friends.waiting());
}
module.exports={remoteServer,installRemote,seedFromPage,releaseAll};
