/* The Tannenbaum beside the den comes and goes with the calendar, and never stands in Fuchs' way. */
const test=require('node:test'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),path=require('node:path');
const root=path.join(__dirname,'..');
test('it stands every year from 1 December to 10 January',async()=>{
 const {christmasTime}=await import('../js/friends/world/big/season.js');
 for(const y of [2026,2027,2031]){
  for(const [m,d] of [[11,1],[11,24],[11,31],[0,1],[0,10]])assert.ok(christmasTime(new Date(y,m,d,12)),`${d}.${m+1}.${y}`);
  assert.ok(christmasTime(new Date(y,11,1,0,0,1))&&christmasTime(new Date(y,0,10,23,59,59)));
  for(const [m,d] of [[10,30],[0,11],[1,1],[5,15],[9,31]])assert.ok(!christmasTime(new Date(y,m,d,12)),`${d}.${m+1}.${y}`);
 }
});
// the world reads the date once, when it is built, so each season gets its own process
const world=(iso,code)=>JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',`
 const Real=Date,at=${JSON.stringify(iso)};globalThis.Date=class extends Real{constructor(...a){super(...(a.length?a:[at]));}};
 const {createBigWorld}=await import('./js/friends/world/big/index.js'),{CHRISTMAS_TREE:C}=await import('./js/friends/world/big/season.js'),W=createBigWorld();${code}`],{cwd:root,encoding:'utf8'}));
test('Fuchs walks round it at Christmas and over the free grass in summer',()=>{
 const look=`const T=W.terrain,pa=T.pathAt(C.x,C.z),around=Object.entries(W.places).map(([id,p])=>[id,!!W.nav.plan(W.places.home.x,W.places.home.z,p.x,p.z)]).filter(([,ok])=>!ok);
  console.log(JSON.stringify({free:W.walkable(C.x,C.z),path:pa.d-pa.w/2-C.r,wet:T.wet(C.x,C.z),slope:T.slope(C.x,C.z),lost:around,trees:W.allTrees().length}));`;
 const winter=world('2026-12-24T18:00:00',look),summer=world('2027-06-15T12:00:00',look);
 assert.equal(winter.free,false);assert.equal(summer.free,true);
 assert.ok(winter.path>.3,'clear of the trail: '+winter.path);assert.ok(!winter.wet&&winter.slope<.3);
 assert.deepEqual(winter.lost,summer.lost);assert.equal(winter.trees,summer.trees);
});
