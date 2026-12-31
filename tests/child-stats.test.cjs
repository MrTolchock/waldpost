'use strict';
// The numbers of the Lernstand (js/friends/child-stats.js), from invented play logs.
const {test}=require('node:test'),assert=require('node:assert/strict');
const S=require('../js/friends/child-stats.js'),{environment}=require('../tools/puzzle-environment.cjs');
const DAY=864e5,NOW=new Date(2026,11,23,18).getTime();
// results: '1' solved at the first try, '0' after one wrong answer.
function rounds(id,results,{seconds=10,at=NOW-DAY,run=id+at,keys=i=>id+'/t'+i+'@r'}={}){
 const out=[];[...results].forEach((ok,i)=>{const e={puzzleId:id,runId:run+'-'+Math.floor(i/5),taskKey:keys(i),timestamp:at+i*60000};
  out.push({...e,event:'iteration_presented'});if(ok==='0')out.push({...e,event:'puzzle_attempt',correct:false,selected:7,activeMs:3000});
  out.push({...e,event:'puzzle_attempt',correct:true,selected:8,activeMs:seconds*1000,timestamp:e.timestamp+1});});return out;
}
const numbers=events=>S.measure(S.aufgaben(events));
test('hard means fewer than six in ten at the first try, from eight Aufgaben on, over the last ten',()=>{
 assert.equal(numbers(rounds('a','0101010101')).a.hard,true);assert.equal(numbers(rounds('a','0101010111')).a.hard,false,'six in ten is not hard');
 assert.equal(numbers(rounds('a','0000000')).a.hard,false,'seven Aufgaben say too little');assert.equal(numbers(rounds('a','00000000')).a.hard,true);
 const better=numbers([...rounds('a','0000000000',{at:NOW-5*DAY}),...rounds('a','1111111111')]).a;assert.equal(better.hard,false,'only the last ten count');assert.equal(better.count,20);assert.deepEqual(better.last,Array(10).fill(true));
});
test('long means more than 1.8 times her usual time, once three Rätsel have a time',()=>{
 const all=[...rounds('a','11111',{seconds:10}),...rounds('b','11111',{seconds:12}),...rounds('c','11111',{seconds:40})],n=numbers(all);
 assert.deepEqual([n.a.long,n.b.long,n.c.long],[false,false,true]);assert.equal(n.c.ms,40000);
 assert.equal(numbers(all.filter(e=>e.puzzleId!=='b')).c.long,false);assert.equal(numbers(rounds('a','1111')).a.ms,null,'four Aufgaben give no time');
});
test('a Rätsel with many steps is not long because of its steps, only when each step takes long too',()=>{
 const others=[...rounds('a','11111',{seconds:3}),...rounds('b','11111',{seconds:3}),...rounds('c','11111',{seconds:4})],of=n=>t=>t.puzzleId==='reh'?n:1;
 const reh=seconds=>S.measure(S.aufgaben([...others,...rounds('reh','11111',{seconds})]),of(8)).reh;
 assert.equal(reh(6).long,false,'six seconds for eight arrows are quick');assert.equal(reh(6).ms,6000);assert.equal(reh(40).long,false);assert.equal(reh(80).long,true,'ten seconds per arrow are long');
 assert.equal(S.measure(S.aufgaben([...others,...rounds('d','11111',{seconds:5})]),t=>t.puzzleId==='d'?1:6).d.long,false,'a single tap is not long because other Rätsel have many quick steps');
});
test('the steps of an Aufgabe are the taps its solution needs, for every Aufgabe',()=>{
 const {FK}=environment({review:false}),all=FK.friendsLibrary.catalogue().flatMap(g=>FK.puzzleCatalogue.iterations(g.id));
 for(const it of all){const n=S.steps(it.question,FK.routes.shortest);assert.ok(Number.isInteger(n)&&n>=1&&n<=21,it.id+': '+n);}
 const of=id=>S.steps(all.find(it=>it.id===id).question,FK.routes.shortest);
 assert.equal(of('robot/plan-0'),of('robot/0-0')+1,'a plan also needs «Los!»');assert.equal(of('picnic/2-3'),7);assert.equal(of('add/2-3'),1);assert.equal(of('neighbours/5-both'),2);assert.equal(S.steps(undefined),1);
});
test('a Kann-Satz needs ten Aufgaben on two different days',()=>{
 assert.equal(numbers(rounds('a','11111')).a.settled,false,'one round');assert.equal(numbers(rounds('a','1'.repeat(20))).a.settled,false,'one day');
 assert.equal(numbers([...rounds('a','1111',{at:NOW-2*DAY}),...rounds('a','11111')]).a.settled,false,'nine Aufgaben');
 assert.equal(numbers([...rounds('a','11111',{at:NOW-2*DAY}),...rounds('a','11111')]).a.settled,true);
});
test('only what was seen from the start and played by a child counts; an interruption adds its time',()=>{
 const base={puzzleId:'a',runId:'r',taskKey:'a/1@r',timestamp:NOW};
 assert.deepEqual(S.aufgaben([{...base,event:'iteration_presented',resumed:true},{...base,event:'puzzle_attempt',correct:true,activeMs:1}]),[]);
 assert.deepEqual(S.aufgaben(rounds('a','1').map(e=>({...e,development:true}))),[]);
 const [t]=S.aufgaben([{...base,event:'iteration_presented'},{...base,event:'puzzle_attempt',correct:false,selected:3,activeMs:900},{...base,event:'iteration_interrupted',activeMs:2000},{...base,event:'iteration_presented',resumed:true},{...base,event:'puzzle_attempt',correct:true,activeMs:5000},{...base,event:'puzzle_attempt',correct:false,selected:9,activeMs:1}]);
 assert.equal(t.first,false);assert.deepEqual(t.answers,[3]);assert.equal(t.ms,7000);
});
test('the week has seven days up to today, with minutes, letters and finished rounds',()=>{
 const w=S.week([{event:'puzzle_visit_ended',visitActiveMs:180000,timestamp:NOW-1000},{event:'puzzle_visit_ended',visitActiveMs:600000,timestamp:NOW-6*DAY},{event:'puzzle_visit_ended',visitActiveMs:600000,timestamp:NOW-8*DAY},{event:'mail_puzzle_completed',timestamp:NOW-DAY},{event:'letter_session_finished',timestamp:NOW-DAY},{event:'letter_session_finished',timestamp:NOW,development:true}],NOW);
 assert.deepEqual(w.days.map(d=>d.minutes),[10,0,0,0,0,0,3]);assert.deepEqual([w.minutes,w.letters,w.rounds],[13,1,1]);assert.equal(new Date(w.days[6].start).getDate(),23);
});
test('a new Kann-Satz is the highest step reached this week, after a first round, and not one reached before',()=>{
 const {FK}=environment({review:false}),L=FK.puzzleLevels,C=FK.puzzleCatalogue,items=C.iterations('add'),of=level=>items.filter(it=>L.level('add',it)===level);
 const reached=events=>{const engine=FK.puzzleRating.create(null,{rank:(id,it)=>L.step(L.level(id,it)).rank,subject:L.path});
  return S.reached(S.aufgaben(events),NOW-6*DAY,{engine,items:id=>C.iterations(id),item:(id,key)=>items.find(it=>it.id===key.split('@')[0]),level:L.level,rank:l=>L.step(l).rank,where:(id,r,played)=>FK.lernweg.where(id,r,played,L)}).map(f=>f.step.text);};
 const easy=rounds('add','1'.repeat(10),{at:NOW-20*DAY,keys:i=>of('1.1')[i%of('1.1').length].id+'@r'}),next=rounds('add','1'.repeat(20),{at:NOW-DAY,keys:i=>of('1.2')[i].id+'@r'});
 assert.deepEqual(reached(easy),[],'reached long ago');assert.deepEqual(reached([...easy,...next]),['Plus bis 10, minus bis 5']);
 const week=at=>rounds('add','11111',{at,keys:i=>of('1.1')[i].id+'@r'});
 assert.deepEqual(reached(week(NOW-DAY)),[],'one round is no step yet');assert.deepEqual(reached([...week(NOW-DAY),...week(NOW-DAY+36e5)]),[],'nor are two rounds on one day');
 assert.deepEqual(reached([...week(NOW-2*DAY),...week(NOW-DAY)]),['Plus bis 5']);
});
test('every kind of Aufgabe is described in words, without ids or undefined',()=>{
 const {FK}=environment({review:false}),seen=new Set();
 for(const g of FK.friendsLibrary.catalogue())for(const it of FK.puzzleCatalogue.iterations(g.id)){const text=S.describe(it.question,()=>'Bild');seen.add(it.question.kind);assert.ok(text&&!/undefined|null|NaN|\[object/.test(text)&&text!==it.question.prompt,it.id+': '+text);}
 assert.ok(seen.size>=18,[...seen].join());
 assert.equal(S.describe({kind:'subtract',a:14,b:3}),'14 − 3');assert.equal(S.chosen({kind:'subtract'},[12,10,12]),'zuerst 12, dann 10');assert.equal(S.chosen({kind:'compare'},['left']),'zuerst links');assert.equal(S.chosen({kind:'picnic'},[{plates:[1,2]}]),'');
});
test('Aufgaben played before version 14 are still read: older questions in the log keep their words and taps',()=>{
 // Questions as version 13.2 logged them; the forms have changed since, and the Lernstand must open with either child's log.
 const old=[[{kind:'treasure',objects:['forest-leaf','forest-feather','forest-mushroom','forest-stone'],missing:0,answer:'forest-leaf',choices:['forest-leaf','forest-berry','forest-nut']},2,'Was fehlt im Korb? (Bild)'],
  [{kind:'count',count:6,answer:6,choices:[5,6,7],bugs:['ladybird','bee']},1,'6 Marienkäfer zählen'],
  [{kind:'compare',a:1,b:5,answer:'right'},1,'1 Fisch und 5 Fische vergleichen'],
  [{kind:'fireflies',total:12,filled:4,answer:8,choices:[7,8,9]},1,'Von 4 auf 12 ergänzen'],
  [{kind:'reading',prompt:'Welches Bild passt zur Frage?',text:'Wer hat Fühler?',answer:'ant',choices:['ant','spider','hare-sit']},1,'«Wer hat Fühler?»'],
  [{kind:'colours',text:'Die Blume ist rot.',answer:'rot',choices:[['rot','#bf5143'],['gelb','#deb845'],['blau','#5d91b4']]},1,'«Die Blume ist rot.»'],
  [{kind:'vowels',word:'Hase',index:1,answer:'a',choices:['a','e','i'],picture:'hare-sit'},1,'«H_se»'],
  [{kind:'syllable',word:'Hase',parts:['Ha','se'],answer:2,choices:[2,3,4]},1,'Silben von «Hase»']];
 for(const [q,taps,text]of old){assert.equal(S.steps(q),taps,q.kind);assert.equal(S.describe(q,()=>'Bild'),text);}
 // and every Aufgabe of today has a number of taps
 const {FK}=environment({review:false});for(const g of FK.friendsLibrary.catalogue())for(const it of FK.puzzleCatalogue.iterations(g.id)){const n=S.steps(it.question,()=>5);assert.ok(Number.isFinite(n)&&n>=1,it.id+': '+n);}
});
