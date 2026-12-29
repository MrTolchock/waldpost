#!/usr/bin/env node
/* Carry reviews across a presentation-only change. Appends the given releases to puzzle-review-baselines.json and writes
   one migration to puzzle-layout-compatibility.json. An edge is written only where the definition (question, answers, rule,
   difficulty) of a Rätsel or Aufgabe is identical in the last given release and now; everything else reopens.
   node tools/puzzle-bridge.cjs "<reason>" <release commit> [--restore <release commit> <Rätsel-ID>] [--reopen <pattern>]
   --reopen: Aufgaben whose interaction changed although the definition did not; those keys (regular expression) get no edge.
   --restore: the owner brings Aufgaben of an earlier release back. Aufgaben of that Rätsel whose ID and question are identical
   to that release keep its reviews although the written rule of the Rätsel has changed since («fromDefinition»). The same
   carries Aufgaben into a Rätsel that took in another one (version 14: Reihen ergänzen into Muster fortsetzen). If every
   Aufgabe the Rätsel had is still there, an unfinished round of it goes on as well. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {environment}=require('./puzzle-environment.cjs'),{build,snapshotReader,generatorFingerprint}=require('./puzzle-review-build.cjs');
const args=process.argv.slice(2),at=args.indexOf('--reopen'),reopen=at<0?null:new RegExp(args.splice(at,2)[1]||'(?!)');
const [reason,base,flag,restoreRef,restoreId]=args;
if(!reason||!base||flag&&(flag!=='--restore'||!restoreRef||!restoreId))throw Error('Usage: node tools/puzzle-bridge.cjs "<reason>" <release commit> [--restore <release commit> <Rätsel-ID>] [--reopen <pattern>]');
const file=name=>path.join(__dirname,name),load=name=>JSON.parse(fs.readFileSync(file(name)));
const baselines=load('puzzle-review-baselines.json'),proof=load('puzzle-layout-compatibility.json');
if(baselines.generatorSha256!==generatorFingerprint())throw Error('Regenerate the baselines after changing the fingerprint builder.');
const questions=C=>new Map(C.catalogue.flatMap(g=>C.iterations(g.id).map(it=>[it.id,{id:g.id,item:it}])));
function release(commit){
 const reader=snapshotReader(commit),env=environment({read:reader.read,review:false});env.execute('js/friends/puzzle-implementation.js');
 const built=build(reader),C=env.FK.puzzleCatalogue,items=questions({iterations:C.iterations,catalogue:env.FK.friendsLibrary.catalogue()});
 const value={commit,puzzles:Object.fromEntries(Object.entries(built.puzzles).map(([id,v])=>[id,{...v,revision:C.puzzleRevision(id)}])),
  iterations:Object.fromEntries(Object.entries(built.iterations).map(([key,v])=>{const {id,item}=items.get(key);return [key,{...v,revision:C.iterationRevision(id,item)}];}))};
 baselines.releases=baselines.releases.filter(r=>r.commit!==commit).concat(value);return {value,items};
}
const restore=restoreRef&&release(restoreRef),before=release(base).value,now=build(),migration={reason,baselineCommit:base,puzzles:{},iterations:{}},reopened=[];
for(const kind of ['puzzles','iterations'])for(const [key,after]of Object.entries(now[kind])){
 const old=before[kind][key];
 if(old?.definition===after.definition&&!reopen?.test(key)){if(old.reviewPresentation!==after.reviewPresentation)migration[kind][key]={definition:after.definition,before:old.reviewPresentation,after:after.reviewPresentation};}
 else reopened.push(key);
}
if(restore){
 const {FK}=environment({review:false}),current=questions({iterations:FK.puzzleCatalogue.iterations,catalogue:FK.friendsLibrary.catalogue().filter(g=>g.id===restoreId)});
 for(const [key,{item}]of current){
  const old=restore.items.get(key),was=restore.value.iterations[key];
  if(!old||JSON.stringify(old.item.question)!==JSON.stringify(item.question))continue;
  const after=now.iterations[key];migration.iterations[key]={fromDefinition:was.definition,definition:after.definition,before:was.reviewPresentation,after:after.reviewPresentation};
  const i=reopened.indexOf(key);if(i>=0)reopened.splice(i,1);
 }
 const was=restore.value.puzzles[restoreId],after=now.puzzles[restoreId],had=[...restore.items].filter(([,v])=>v.id===restoreId);
 if(!migration.puzzles[restoreId]&&was&&had.every(([key])=>migration.iterations[key]?.fromDefinition)){
  migration.puzzles[restoreId]={fromDefinition:was.definition,definition:after.definition,before:was.reviewPresentation,after:after.reviewPresentation};
  const i=reopened.indexOf(restoreId);if(i>=0)reopened.splice(i,1);
 }
}
proof.migrations=proof.migrations.filter(m=>m.baselineCommit!==base).concat(migration);
fs.writeFileSync(file('puzzle-review-baselines.json'),JSON.stringify(baselines,null,2)+'\n');
fs.writeFileSync(file('puzzle-layout-compatibility.json'),JSON.stringify(proof,null,2)+'\n');
console.log('Kept: '+Object.keys(migration.puzzles).length+' Rätsel, '+Object.keys(migration.iterations).length+' Aufgaben. Reopened or new: '+(reopened.join(', ')||'none'));
