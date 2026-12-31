/* Lernstand (owner, 23 Dec 2026; docs/LERNSTAND.md): what a child finds hard, what is new this week and what takes
   long, from the play log and the ratings on this device. Only read, for adults, and for either child whoever plays.
   - First try: the first answer of an Aufgabe that was seen from its start. Hands-on Rätsel count their first check.
   - Hard: fewer than six in ten of the last ten Aufgaben at the first try, from eight Aufgaben on. The rating system
     aims at three in four, so 75 % is normal.
   - Takes long: her usual time there (the median) is more than 1.8 times that of her Rätsel altogether, per Aufgabe and
     also per step. A planned way of eight arrows needs more time than one tap, without being hard for her.
   - Can: a Kann-Satz needs ten Aufgaben of the Rätsel on two different days; a few lucky taps are not enough.
   - New: a Kann-Satz she reached in the last seven days. The play log is replayed through the rating system for it. */
(function(root){
  'use strict';
  const LAST=10,ENOUGH=8,HARD=0.6,TIMES=20,TIMED=5,LONG=1.8,LONG_RAETSEL=3,DAYS=7,DAY=86400000,SETTLED=10,SETTLED_DAYS=2;
  const median=list=>{if(!list.length)return null;const a=list.slice().sort((x,y)=>x-y),m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;};
  // One entry per Aufgabe of a round, oldest first: {puzzleId, taskKey, at, first, solved, ms, answers}.
  // now(id): the Rätsel that an earlier one is part of today.
  function aufgaben(events,now=id=>id){
    const groups=new Map();
    for(const e of events){
      if(e.development||!e.runId||!e.taskKey||!e.puzzleId)continue;
      const key=e.runId+'|'+e.taskKey;let g=groups.get(key);if(!g)groups.set(key,g={puzzleId:now(e.puzzleId),taskKey:e.taskKey,at:e.timestamp,fromStart:false,first:null,solved:false,ms:0,answers:[],answeredMs:null});
      if(e.event==='iteration_presented'&&!e.resumed)g.fromStart=true;
      if(e.event==='iteration_interrupted')g.ms+=Number(e.activeMs)||0;
      if(e.event!=='puzzle_attempt'||g.solved)continue;
      if(g.first===null){g.first=!!e.correct;g.at=e.timestamp;g.answeredMs=Number(e.activeMs);}
      if(e.correct){g.solved=true;g.ms+=Number(e.activeMs)||0;}else g.answers.push(e.selected);
    }
    return [...groups.values()].filter(g=>g.fromStart&&g.first!==null).sort((a,b)=>a.at-b.at);
  }
  const midnight=time=>{const d=new Date(time);d.setHours(0,0,0,0);return d.getTime();};
  // Today and the six days before: played minutes per day, and what was finished.
  function week(events,now){
    const days=Array.from({length:DAYS},(_,i)=>{const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-(DAYS-1-i));return {start:d.getTime(),ms:0};});
    const recent=events.filter(e=>!e.development&&e.timestamp>=days[0].start&&e.timestamp<=now);
    for(const e of recent)if(e.event==='puzzle_visit_ended'){const day=days.find(d=>d.start===midnight(e.timestamp));if(day)day.ms+=Number(e.visitActiveMs)||0;}
    const count=name=>recent.filter(e=>e.event===name).length;
    return {days:days.map(d=>({start:d.start,minutes:Math.round(d.ms/60000)})),minutes:Math.round(days.reduce((sum,d)=>sum+d.ms,0)/60000),rounds:count('letter_session_finished'),letters:count('mail_puzzle_completed')};
  }
  /* The log keeps the Aufgaben as they were played. Those of the forms before version 14 (one thing missing in the basket, red
     ladybirds, fish to compare, flies without a place, syllables as number cards) keep their own count of taps and their own words. */
  // How many taps an Aufgabe needs at least. route(q): the steps of the shortest way (js/learn/routes.js).
  function steps(q,route=()=>1){
    switch(q?.kind){
      case 'robot':return Math.max(1,route(q)+(q.plan?1:0));
      case 'picnic':return q.total-(q.plates||[]).reduce((a,b)=>a+b,0)+1;
      case 'mirror':case 'dam':return q.answer.length;
      case 'hide':return q.acorns.length+1;
      case 'bridge':return q.count;
      case 'syllables':return q.parts.length;
      case 'syllable':return q.choices?1:q.answer+1;
      case 'neighbours':return q.given?1:2;
      case 'treasure':return q.list?q.list.length+2:2;
      case 'count':return q.bugs?1:q.lay?4:Math.ceil(q.count/10)+1;
      case 'letters':return q.word.length-(q.given?.length||0)+1;
      case 'tidy':return Object.keys(q.answer).length+1;
      case 'clock':return 2;
      default:return 1;
    }
  }
  // Enough played to say what she can: not one round, and not one good day.
  const settled=list=>list.length>=SETTLED&&new Set(list.map(t=>midnight(t.at))).size>=SETTLED_DAYS;
  // The numbers of every played Rätsel: {id: {last:[true,false …], right, hard, ms, long, missed, count, settled}}.
  // stepsOf(task): the taps its Aufgabe needs.
  function measure(tasks,stepsOf=()=>1){
    const out={};
    for(const t of tasks)(out[t.puzzleId]||=[]).push(t);
    for(const [id,list]of Object.entries(out)){
      const last=list.slice(-LAST),right=last.filter(t=>t.first).length,timed=list.filter(t=>t.solved).slice(-TIMES),enough=timed.length>=TIMED;
      out[id]={count:list.length,last:last.map(t=>t.first),right,hard:last.length>=ENOUGH&&right/last.length<HARD,ms:enough?median(timed.map(t=>t.ms)):null,pace:enough?median(timed.map(t=>t.ms/stepsOf(t))):null,long:false,settled:settled(list),missed:last.filter(t=>!t.first).reverse()};
    }
    const timed=Object.values(out).filter(p=>p.ms!==null),usual=median(timed.map(p=>p.ms)),pace=median(timed.map(p=>p.pace));
    if(timed.length>=LONG_RAETSEL)for(const p of timed)p.long=p.ms>LONG*usual&&p.pace>LONG*pace;
    return out;
  }
  /* The Kann-Sätze reached since `from`, one per Rätsel (the highest): [{id, step}].
     engine: an empty rating engine. item(id,taskKey), level(item), where(id,rating,played): that child's Aufgaben and steps. */
  function reached(tasks,from,{engine,item,items,level,rank,where}){
    const best=new Map(),fresh=new Map(),seen=new Map(),lists=new Map();
    for(const t of tasks){
      const it=item(t.puzzleId,t.taskKey);if(!it)continue;
      engine.record(t.puzzleId,it,{correct:t.first,ms:t.answeredMs},items(t.puzzleId));
      const levels=seen.get(t.puzzleId)||new Set();levels.add(level(t.puzzleId,it));seen.set(t.puzzleId,levels);
      const list=lists.get(t.puzzleId)||[];list.push(t);lists.set(t.puzzleId,list);
      if(!t.first||!settled(list))continue;
      const can=where(t.puzzleId,engine.state.child[t.puzzleId].r,levels)?.can;
      if(!can||rank(can.level)<=(best.get(t.puzzleId)??-Infinity))continue;
      best.set(t.puzzleId,rank(can.level));if(t.at>=from)fresh.set(t.puzzleId,can);
    }
    return [...fresh].map(([id,step])=>({id,step}));
  }
  // «8 + 7», «Wer schläft im Bau?» …: one Aufgabe in a few words, and what the child answered first.
  function describe(q,name=String){
    const many=(n,one,more)=>n+' '+(n===1?one:more);
    switch(q?.kind){
      case 'add':return q.a+' + '+q.b;
      case 'subtract':return q.a+' − '+q.b;
      case 'count':return q.bugs?q.count+' Marienkäfer zählen':q.count+' Kastanien '+(q.lay?'hinlegen':'zählen');
      case 'compare':return many(q.a,'Fisch','Fische')+' und '+many(q.b,'Fisch','Fische')+' vergleichen';
      case 'fireflies':return 'Von '+q.filled+' auf '+q.total+' ergänzen';
      case 'frogs':return q.left+' und '+q.right+' Frösche: wie viele mehr?';
      case 'neighbours':return q.given==='left'?'Die Zahl nach '+q.n:'Die Nachbarn von '+q.n;
      case 'picnic':return q.text?'«'+q.text+'»':q.total+' Beeren auf '+q.friends+' Freunde verteilen';
      case 'reading':case 'colours':case 'tidy':return '«'+q.text+'»';
      case 'rhyme':return 'Was reimt sich auf «'+q.text+'»?';
      case 'syllable':return 'Silben von «'+q.word+'»';
      case 'syllables':return '«'+q.word+'» aus Silben bauen';
      case 'letters':return '«'+q.word+'» aus Buchstaben legen';
      case 'vowels':return '«'+q.word.slice(0,q.index)+'_'+q.word.slice(q.index+1)+'»';
      case 'pattern':return 'Muster: '+q.sequence.map((id,i)=>i===q.gap?'?':name(id)).join(', ');
      case 'matrix':return 'Reihe, in der '+name(q.answer)+' fehlt';
      case 'dam':return 'Muster weiterbauen: '+q.row.slice(0,q.shown).map(name).join(', ');
      case 'treasure':return !q.list?'Was fehlt im Korb? ('+name(q.answer)+')':'Liste merken: '+(q.lines||q.list).join(', ');
      case 'hide':return q.acorns.length+' Verstecke merken';
      case 'mirror':return q.left.length+' Blätter spiegeln';
      case 'robot':return q.collect!==undefined?'Weg mit Eichel planen':q.plan?'Weg planen':'Weg Schritt für Schritt';
      case 'balance':return q.left.join(' + ')+' = '+q.right.join(' + ')+' + ?';
      case 'clock':return '«'+q.text+'»';
      case 'bridge':return 'Lücke '+q.gap+' mit '+q.count+' Stämmen füllen';
      default:return q?.prompt||'';
    }
  }
  function chosen(q,answers,name=String){
    const said=answers.filter(a=>['string','number'].includes(typeof a)).map(a=>q?.kind==='compare'?{left:'links',right:'rechts',equal:'gleich viele'}[a]||a:typeof a==='number'||['rhyme','vowels','colours','tidy','letters'].includes(q?.kind)?a:name(a));
    return said.length?'zuerst '+[...new Set(said)].slice(0,3).join(', dann '):'';
  }
  const api={aufgaben,week,measure,steps,reached,describe,chosen,LAST,ENOUGH};
  if(typeof module!=='undefined'){module.exports=api;return;}
  const FK=root.FK;
  /* Everything the Lernstand shows for one child, or null when the browser blocks the storage.
     In the development copy these are the child's real results from the children's version (read only). */
  function of(child,now=Date.now()){
    if(FK.player.who()===child)FK.friends?.flushLog?.();
    let log={events:[],definitions:{}};
    try{const raw=localStorage.getItem(FK.player.key('friends',child,true)+'.log');if(raw)log=root.PlayLog.decode(JSON.parse(raw));}catch{/* nothing readable yet */}
    const L=child==='child2'?FK.kindergarten:FK.puzzleLevels,name=id=>{const n=FK.puzzleUI?.pictureName;return n?n(String(id)):String(id);};
    const memo=fn=>{const known=new Map();return (id,it)=>{const k=it?.id||id;if(!known.has(k))known.set(k,fn(id,it));return known.get(k);};};
    const levels={...L,level:memo(L.level),distribution:memo(L.distribution)},rank=l=>L.step(l).rank;
    const items=id=>L.has(id)?child==='child2'?L.items(id):FK.puzzleCatalogue.iterations(id):[];
    const R=FK.puzzleRating.of(child,{real:true,events:()=>log.events});R.seed();
    const tasks=aufgaben(log.events,FK.friendsLibrary.now),question=t=>log.definitions[t.taskKey]?.question,numbers=measure(tasks,t=>steps(question(t),FK.routes.shortest));
    const raetsel=FK.friendsLibrary.catalogue().filter(g=>R.has(g.id)&&(R.summary(g.id).played||numbers[g.id])).map(g=>{
      const s=R.summary(g.id),n=numbers[g.id]||{count:0,last:[],right:0,missed:[],ms:null};
      // The log keeps about six weeks. Two rounds or more that are older than it also say enough.
      const sure=n.settled||s.played-n.count>=SETTLED,step=FK.lernweg.where(g.id,s.rating,R.played(g.id),levels)||{},w=sure?step:{can:null,next:step.can||step.next};
      const done=!!w.can&&(s.exhausted||s.above&&!w.next);
      return {...g,...n,subject:L.subject(g.id),can:w.can||null,next:done?null:w.next||null,done,played:Math.max(s.played,n.count),
        missed:n.missed.map(t=>{const q=question(t);return {id:t.taskKey.split('@')[0],text:describe(q,name),chosen:chosen(q,t.answers,name)};}).filter(m=>m.text)};
    });
    const engine=FK.puzzleRating.create(null,{rank:(id,it)=>rank(levels.level(id,it)),subject:L.path,gentle:()=>child==='child2'});
    const start=week(log.events,now),fresh=reached(tasks,start.days[0].start,{engine,items,level:levels.level,rank,
      item:(id,key)=>items(id).find(it=>it.id===key.split('@')[0]),where:(id,rating,played)=>FK.lernweg.where(id,rating,played,levels)})
      // Only what she still can now.
      .filter(f=>{const can=raetsel.find(r=>r.id===f.id)?.can;return can&&rank(can.level)>=rank(f.step.level);});
    raetsel.sort((a,b)=>FK.puzzleLevels.order(a.id,b.id));
    return {week:start,raetsel,hard:raetsel.filter(r=>r.hard),long:raetsel.filter(r=>r.long&&!r.hard),fresh:fresh.map(f=>({id:f.id,text:f.step.text})),subjects:L.SUBJECTS};
  }
  // Five Aufgaben to look at together: the ones she missed first, then others of the step she is on.
  function together(child,r){
    const L=child==='child2'?FK.kindergarten:FK.puzzleLevels,all=child==='child2'?L.items(r.id):FK.puzzleCatalogue.iterations(r.id),known=new Set(all.map(it=>it.id));
    const at=level=>level?FK.shuffle(all.filter(it=>L.level(r.id,it)===level.level).map(it=>it.id)):[];
    return [...new Set([...r.missed.map(m=>m.id).filter(id=>known.has(id)),...at(r.next),...at(r.can),...all.map(it=>it.id)])].slice(0,5);
  }
  FK.childStats={...api,of,together};
})(typeof window!=='undefined'?window:globalThis);
