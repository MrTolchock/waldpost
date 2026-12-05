/* tools/level-report.cjs turns an exported play log into level suggestions (design/LEVELS.md). */
const {test}=require('node:test'),assert=require('node:assert/strict');
const {report}=require('../tools/level-report.cjs');
const {setup}=require('../tools/puzzle-catalogue.cjs');

function log(items){
 const events=[],definitions={};let t=Date.parse('2026-12-01T16:00:00Z'),run=0;
 for(const {id,iteration,day,ms,wrong=0,blocked=0,interrupted=false}of items){
  const {FK}=setup(),it=FK.puzzleCatalogue.iterations(id).find(i=>i.id===iteration),taskKey=iteration+'@r1',runId='run'+(++run);
  definitions[taskKey]={puzzleId:id,iterationId:iteration,revision:'r1',question:it.question};
  const at=Date.parse(day+'T16:00:00Z')+(t+=1000)%100000,base={puzzleId:id,runId,taskKey,iterationId:iteration};
  events.push({...base,event:'iteration_presented',resumed:false,timestamp:at});
  for(let i=0;i<wrong;i++)events.push({...base,event:'puzzle_attempt',correct:false,timestamp:at+1});
  for(let i=0;i<blocked;i++)events.push({...base,event:'puzzle_attempt',correct:false,feedback:'Hier ist kein freier Weg.',timestamp:at+1});
  if(interrupted)events.push({...base,event:'iteration_interrupted',activeMs:ms,timestamp:at+2});
  else events.push({...base,event:'puzzle_attempt',correct:true,activeMs:ms,timestamp:at+2});
 }
 return {format:'farbtupf-play-log',events,definitions};
}
const rows=(r,id,level=null)=>r.rows.find(x=>x.puzzleId===id&&x.level===level);

test('fast and sure on two days is «zu leicht?»; one day is not enough',()=>{
 const {FK}=setup(),ids=FK.puzzleCatalogue.iterations('count').map(i=>i.id),pick=ids.filter(i=>FK.puzzleLevels.level('count',FK.puzzleCatalogue.iterations('count').find(x=>x.id===i))==='1.1').slice(0,10);
 const twoDays=report(log(pick.map((iteration,i)=>({id:'count',iteration,day:i<5?'2026-12-01':'2026-12-03',ms:5000}))));
 assert.equal(rows(twoDays,'count','1.1').verdict.code,'easy');assert.equal(twoDays.subjects.zahlen.mastered,'1.1');
 const oneDay=report(log(pick.map(iteration=>({id:'count',iteration,day:'2026-12-01',ms:5000}))));
 assert.equal(rows(oneDay,'count','1.1').verdict.code,'data');
 const slow=report(log(pick.map((iteration,i)=>({id:'count',iteration,day:i<5?'2026-12-01':'2026-12-03',ms:30000}))));
 assert.equal(rows(slow,'count','1.1').verdict.code,'fit','sure but slow is still practice');
});

test('many wrong first tries or interruptions are «zu schwer?»; blocked route steps are not wrong',()=>{
 const {FK}=setup(),treasure=FK.puzzleCatalogue.iterations('treasure').slice(0,10).map(i=>i.id);
 const hard=report(log(treasure.map((iteration,i)=>({id:'treasure',iteration,day:i<5?'2026-12-01':'2026-12-02',ms:9000,wrong:i<5?1:0}))));
 assert.equal(rows(hard,'treasure').verdict.code,'hard');assert.equal(rows(hard,'treasure').successRate,0.5);
 const robot=FK.puzzleCatalogue.iterations('robot').slice(0,10).map(i=>i.id);
 const r=report(log(robot.map((iteration,i)=>({id:'robot',iteration,day:i<5?'2026-12-01':'2026-12-02',ms:20000,blocked:1}))));
 assert.equal(rows(r,'robot').wrong,0);assert.equal(rows(r,'robot').blocked,10);assert.equal(rows(r,'robot').successRate,1);
});

test('retired Rätsel in old logs are listed apart, never given a level',()=>{
 const l=log([{id:'count',iteration:'count/6-2',day:'2026-12-01',ms:4000}]);
 l.events.push({puzzleId:'colour-words',runId:'old',taskKey:'colour-words/x@r0',iterationId:'colour-words/x',event:'puzzle_attempt',correct:true,timestamp:Date.parse('2026-11-22T16:00:00Z')});
 const r=report(l);assert.deepEqual(r.inactive,{'colour-words':1});
 assert.equal(report(l,{from:'2026-12-02'}).rows.length,0,'--from leaves out earlier days');
});
