#!/usr/bin/env node
/* Opens what the parent sends: the one file with both children (waldpost-spielstand-….json, docs/BACKUP.md) or an older
   export of one play log (waldpost-spielprotokoll-….json).

   node tools/play-log-file.cjs <file>                                 what is in it
   node tools/play-log-file.cjs <file> --child child|child2 --out <log.json>   one child's readable play log, as the older exports

   logs(text) → [{child, log, ratings, journey, choices}], log in the readable form with events, definitions and summary.
   In an older export child is null and only log is set. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),PlayLog=require('../js/friends/play-log.js'),Backup=require('../js/core/backup.js');
function readable(stored,{savedAt,appVersion}){
 // An hour after midnight or a month later, the log shows what it held when the file was saved.
 const raw=JSON.stringify(stored),storage={getItem:()=>raw,setItem(){},removeItem(){}},recorder=PlayLog.createRecorder({storage,key:'log',now:()=>Date.parse(savedAt)});
 return {...recorder.exportData(),appVersion};
}
function logs(text){
 let data;try{data=JSON.parse(text);}catch{throw Error('Not a complete JSON file.');}
 if(data?.format==='farbtupf-play-log')return [{child:null,log:data}];
 const {file,error}=Backup.read(text,{decodeLog:PlayLog.decode});if(error)throw Error(error);
 return Backup.CHILDREN.filter(c=>file.children[c]).map(child=>{const {log,...rest}=file.children[child];return {child,...rest,log:readable(log||{version:3,keys:[],events:[],definitions:{}},file)};});
}
if(require.main===module){
 const args=process.argv.slice(2),value=name=>args.includes(name)?args[args.indexOf(name)+1]:null,out=value('--out'),only=value('--child');
 const file=args.find((a,i)=>!a.startsWith('--')&&!['--out','--child'].includes(args[i-1]));
 if(!file){console.error('Usage: node tools/play-log-file.cjs <file> [--child child|child2 --out <log.json>]');process.exit(2);}
 let all;try{all=logs(fs.readFileSync(path.resolve(file),'utf8'));}catch(e){console.error(e.message);process.exit(2);}
 all=all.filter(l=>!only||l.child===only);
 if(out){if(all.length!==1){console.error('Choose one child with --child child or --child child2.');process.exit(2);}fs.writeFileSync(path.resolve(out),JSON.stringify(all[0].log,null,2));}
 const day=t=>t?new Date(t).toISOString().slice(0,10):'–';
 for(const {child,log,ratings,journey}of all)console.log((child||'one play log')+': '+log.events.length+' events, '+day(log.retainedFrom)+' to '+day(log.retainedTo)+(journey?', '+(journey.mail?.completed??0)+' letters':'')+(ratings?', ratings for '+Object.keys(ratings.child||{}).length+' Rätsel':'')+', version '+(log.appVersion||'?'));
}
module.exports={logs};
