#!/usr/bin/env node
/* Level suggestions from an exported play log (Waldpost-Stufen, design/LEVELS.md).

   node tools/level-report.cjs <file> [--child child|child2] [--from YYYY-MM-DD] [--json]

   Reads the parent's file (Eltern → App → Sicherung, waldpost-spielstand-….json, both children) or an older export of one
   play log (waldpost-spielprotokoll-….json), and assigns every observed Aufgabe its
   current Waldpost-Stufe. It reports, per Rätsel and per Stufe, how often the child solved it at the first try
   (choice Aufgaben) or without a wrong check (construction Aufgaben), how fast and on how many days.
   The verdicts are suggestions for the adult. Nothing in the game or in the reviews is changed. */
'use strict';
const fs=require('node:fs'),path=require('node:path');

// Mastery needs enough Aufgaben on more than one day: a good evening is not yet a learned skill.
const RULES={minAufgaben:10,minDays:2,easySuccess:0.9,hardSuccess:0.6,hardInterrupted:0.3};
// «Fast» per subject: the median active time per Aufgabe below which a sure success counts as fluent (seconds).
const FLUENT={zahlen:8,formen:12,laute:8,lesen:25,merken:15};
const CONSTRUCTION=new Set(['picnic','build','robot','order','mirror','neighbours','syllables','trace']);
const median=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2;};
const day=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date(t));

function catalogue(){
 const {setup}=require('./puzzle-catalogue.cjs'),{FK}=setup();return FK.puzzleLevels;
}

/* One observation = one Aufgabe in one run (partial visits of the same run are combined). */
function observations(log,{from}={}){
 const now=id=>({subtract:'add','friends-beaver':'friends-ibex',rocket:'balance',compare:'balance'})[id]||id;   // parts of «Addieren und abziehen», «Muster fortsetzen» and the Waage since version 14
 const groups=new Map();
 for(const e of log.events||[]){
  if(e.development||!e.runId||!e.taskKey||!e.puzzleId)continue;
  if(from&&day(e.timestamp)<from)continue;
  const key=e.runId+'|'+e.taskKey,g=groups.get(key)||{puzzleId:now(e.puzzleId),taskKey:e.taskKey,iterationId:e.iterationId,fromStart:false,attempts:0,wrong:0,blocked:0,solved:false,activeMs:0,interrupted:false,days:new Set()};
  groups.set(key,g);g.days.add(day(e.timestamp));
  if(e.event==='iteration_presented'&&!e.resumed)g.fromStart=true;
  if(e.event==='puzzle_action'&&e.action==='blocked_step')g.blocked++;
  // Logs before Entwicklung 1.0.5 recorded a step into a rock as a wrong answer; it is a blocked step.
  if(e.event==='puzzle_attempt'&&e.correct===false&&e.feedback==='Hier ist kein freier Weg.'&&!Array.isArray(e.selected?.plan)){g.blocked++;continue;}
  if(e.event==='puzzle_attempt'){g.attempts++;if(e.correct===false)g.wrong++;if(e.correct){g.solved=true;g.activeMs+=Number(e.activeMs)||0;}}
  if(e.event==='iteration_interrupted'){g.interrupted=true;g.activeMs+=Number(e.activeMs)||0;}
 }
 return [...groups.values()];
}

function verdict(row,subject){
 const success=row.known?row.success/row.known:null,seconds=row.medianMs==null?null:row.medianMs/1000;
 if(row.aufgaben<RULES.minAufgaben||row.days<RULES.minDays)return {code:'data',text:'zu wenig Daten ('+row.aufgaben+' Aufgabe'+(row.aufgaben===1?'':'n')+' an '+row.days+' Tag'+(row.days===1?'':'en')+'; nötig: '+RULES.minAufgaben+' an '+RULES.minDays+')'};
 if(success!=null&&success<RULES.hardSuccess||row.interruptedRate>=RULES.hardInterrupted)return {code:'hard',text:'zu schwer? Eine Stufe tiefer üben oder Aufgaben klären'};
 if(success!=null&&success>=RULES.easySuccess&&seconds!=null&&seconds<=FLUENT[subject])return {code:'easy',text:'zu leicht? Ruhen lassen und nächste Stufe anbieten'};
 return {code:'fit',text:'passend: weiter üben'};
}

function report(log,options={}){
 const L=options.levels||catalogue(),defs=log.definitions||{},rows=new Map(),inactive=new Map();
 for(const g of observations(log,options)){
  const def=defs[g.taskKey];
  if(!def||!L.has(g.puzzleId)){inactive.set(g.puzzleId,(inactive.get(g.puzzleId)||0)+1);continue;}
  let level;try{level=L.level(g.puzzleId,{id:g.iterationId,question:def.question});}catch{inactive.set(g.puzzleId,(inactive.get(g.puzzleId)||0)+1);continue;}
  for(const key of [g.puzzleId+'|*',g.puzzleId+'|'+level]){
   const r=rows.get(key)||{puzzleId:g.puzzleId,level:key.endsWith('|*')?null:level,subject:L.path(g.puzzleId),aufgaben:0,known:0,success:0,wrong:0,blocked:0,interrupted:0,times:[],days:new Set()};rows.set(key,r);
   r.aufgaben++;r.wrong+=g.wrong;r.blocked+=g.blocked;if(g.interrupted&&!g.solved)r.interrupted++;g.days.forEach(d=>r.days.add(d));
   if(g.solved)r.times.push(g.activeMs);
   // Choice: right at the first try. Construction: solved without a wrong check (blocked route steps are not checks).
   if(g.fromStart&&g.solved){r.known++;if(CONSTRUCTION.has(def.question.kind)?g.wrong===0:g.attempts===1)r.success++;}
  }
 }
 const out=[...rows.values()].map(r=>{const row={...r,days:r.days.size,medianMs:median(r.times),interruptedRate:r.aufgaben?r.interrupted/r.aufgaben:0,successRate:r.known?r.success/r.known:null,times:undefined};row.verdict=verdict(row,r.subject);return row;});
 out.sort((a,b)=>a.subject.localeCompare(b.subject)||a.puzzleId.localeCompare(b.puzzleId)||(a.level===null?-1:b.level===null?1:L.step(a.level).rank-L.step(b.level).rank));
 // Per subject: the highest Stufe that is already «zu leicht», and the lowest that still fits or is hard.
 const subjects={};
 for(const r of out.filter(r=>r.level&&!r.level.startsWith('M'))){
  const s=subjects[r.subject]||={mastered:null,practising:null};
  if(r.verdict.code==='easy'&&(!s.mastered||L.step(r.level).rank>L.step(s.mastered).rank))s.mastered=r.level;
  if(['fit','hard'].includes(r.verdict.code)&&(!s.practising||L.step(r.level).rank<L.step(s.practising).rank))s.practising=r.level;
 }
 return {source:{exportedAt:log.exportedAt||null,appVersion:log.appVersion||null,from:options.from||null},rules:{...RULES,fluentSeconds:FLUENT},rows:out,subjects,inactive:Object.fromEntries(inactive)};
}

function markdown(r,L){
 const pct=v=>v==null?'–':Math.round(v*100)+' %',sec=v=>v==null?'–':(Math.round(v/100)/10)+' s';
 const lines=['# Waldpost-Stufen: Vorschläge aus dem Spielprotokoll','',
  'Export: '+(r.source.exportedAt||'unbekannt')+' · App '+(r.source.appVersion||'?')+(r.source.from?' · ab '+r.source.from:''),'',
  'Erfolg = beim ersten Versuch richtig (Auswahl) bzw. ohne falsche Prüfung gelöst (Bauen, Wege). «Zu leicht?» braucht mindestens '+r.rules.minAufgaben+' Aufgaben an '+r.rules.minDays+' Tagen, ≥ '+pct(r.rules.easySuccess)+' Erfolg und schnelle Lösungen. «Zu schwer?» heisst unter '+pct(r.rules.hardSuccess)+' Erfolg oder viele abgebrochene Aufgaben. Das sind Vorschläge für Erwachsene; das Spiel ändert sich dadurch nicht.','',
  '| Lernpfad | Rätsel | Stufe | Aufgaben | Tage | Erfolg | Median | Fehler | Vorschlag |','| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |'];
 for(const row of r.rows)lines.push('| '+L.PATHS[row.subject]+' | '+row.puzzleId+' | '+(row.level?row.level:'**alle**')+' | '+row.aufgaben+' | '+row.days+' | '+pct(row.successRate)+' | '+sec(row.medianMs)+' | '+row.wrong+(row.blocked?' (+'+row.blocked+' Wegstösse)':'')+' | '+row.verdict.text+' |');
 lines.push('','## Lernstand je Lernpfad (Vorschlag)','');
 for(const [subject,s]of Object.entries(r.subjects))lines.push('- '+L.PATHS[subject]+': '+(s.mastered?'sicher bis Stufe '+s.mastered:'noch keine Stufe sicher')+(s.practising?'; übt Stufe '+s.practising:''));
 if(Object.keys(r.inactive).length)lines.push('','Nicht mehr aktive Rätsel im Protokoll (ohne Stufe): '+Object.entries(r.inactive).map(([k,n])=>k+' ('+n+')').join(', '));
 return lines.join('\n')+'\n';
}

/* The ratings the game itself holds for this child (only in the new file): the Stufe she solves three times in four. */
function ratings(state,FK,child){
 if(!state)return [];
 const L=FK.puzzleLevels,K=FK.kindergarten,scale=child==='child2'?K.SCALE:L.SCALE;
 return Object.entries(state.child||{}).map(([puzzleId,{r,n}])=>{
  const steps=L.has(puzzleId)&&L.distribution(puzzleId)[0][0].startsWith('M')?L.MEMORY:scale,at=r-Math.log(3);let best=steps[0];
  for(const s of steps)if(s.rank<=at+0.25)best=s;
  return {puzzleId,rating:r,answers:n,stufe:best.id};
 }).sort((a,b)=>a.puzzleId.localeCompare(b.puzzleId));
}

if(require.main===module){
 const args=process.argv.slice(2),value=name=>args.includes(name)?args[args.indexOf(name)+1]:null,from=value('--from'),only=value('--child');
 const file=args.find((a,i)=>!a.startsWith('--')&&!['--from','--child'].includes(args[i-1]));
 if(!file){console.error('Usage: node tools/level-report.cjs <file> [--child child|child2] [--from YYYY-MM-DD] [--json]');process.exit(2);}
 let logs;try{logs=require('./play-log-file.cjs').logs(fs.readFileSync(path.resolve(file),'utf8'));}catch(e){console.error(e.message);process.exit(2);}
 const {FK}=require('./puzzle-catalogue.cjs').setup(),L=FK.puzzleLevels,out=[];
 for(const {child,log,ratings:state}of logs.filter(l=>!only||l.child===only))out.push({child,...report(log,{from,levels:L}),ratings:ratings(state,FK,child)});
 if(args.includes('--json'))process.stdout.write(JSON.stringify(out.length===1?out[0]:out,null,1)+'\n');
 else for(const r of out){
  process.stdout.write((out.length>1?'# '+(r.child==='child2'?'Kindergartenkind':'Schulkind')+'\n\n':'')+markdown(r,L)+(r.ratings.length?'\n## Wertungen des Spiels\n\n| Rätsel | Wertung | löst drei von vier auf Stufe | Antworten |\n| --- | ---: | --- | ---: |\n'+r.ratings.map(x=>'| '+x.puzzleId+' | '+x.rating+' | '+x.stufe+' | '+x.answers+' |').join('\n')+'\n':'')+'\n');
 }
}
module.exports={report,ratings,markdown,observations,verdict,RULES,FLUENT};
