#!/usr/bin/env node
/* All checks with a short answer: one line for everything that passed, the reason for everything that did not.
   The complete output of every check lies in the folder named at the end. Takes two to three minutes: allow for that.

   node tools/check.cjs                     static checks and model tests, side by side (what CI runs in `validate`)
   node tools/check.cjs browser             the browser suites that belong to the files changed since origin/dev
   node tools/check.cjs browser water map   the suites whose names contain one of these words
   node tools/check.cjs browser all         every suite (before a release): ten minutes, so it can be split into two calls:
   node tools/check.cjs browser all --part=1/2   the first half, then --part=2/2 (five to six minutes each)
   node tools/check.cjs … --regen           first writes everything that is generated (prompts, library, handoff, catalogue, hashes)
   node tools/check.cjs … --jobs=3          how many browser suites run at once (3, fewer on a small machine)

   A browser suite that fails runs once more by itself, because several at once can be too slow for its waits; both results are said. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os'),{spawn,spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),args=process.argv.slice(2),words=args.filter(a=>!a.startsWith('--')),flag=n=>args.find(a=>a===`--${n}`||a.startsWith(`--${n}=`));
const STATIC=[['prompts','tools/illustrations/style.cjs','--check'],['map','tools/map/layout.cjs','--check'],['design','tools/check-design.cjs'],['catalogue','tools/puzzle-catalogue.cjs','--check'],['library','tools/illustrations/library.cjs','--check'],['handoff','tools/illustrations/handoff.cjs','--check'],['versions','tools/dev-version.cjs','--check']];
const WRITTEN=['prompts','library','handoff','catalogue','versions'];   // just written by --regen: nothing left to compare
const REGEN=['tools/illustrations/style.cjs','tools/illustrations/library.cjs','tools/illustrations/handoff.cjs','tools/puzzle-catalogue.cjs','tools/dev-version.cjs hashes'];
// which suites look at which files; a file that fits no line belongs to every suite
const FOREST=['forest-deeds','friend-faces','swamp-navigation','water','world-streaming','drawn-map','audio','thanks'];
const AREAS=[
 [/^(docs|design|legacy|tools|tests|\.claude|\.github)\/|\.md$|^sw\.js$|^js\/core\/util\.js$|puzzle-implementation\.js$|\.gitignore$/,[]],
 [/^js\/friends\/(world\/|forest3d|characters3d|joints|gestures|faces|fur|fox-gear|surround|weather|visits)|^js\/scene\/|^assets\/(characters|meadow|factory)\//,FOREST],
 [/^js\/friends\/thanks\//,['thanks']],
 [/^js\/(friends\/boards\/|screens\/board\.js)|^css\/boards\.css/,['boards','drum','igel','dachs','maus']],
 [/^js\/friends\/(audio|soundscape|recordings)|^js\/core\/sound|^assets\/audio\//,['audio','puzzle-sound','forest-deeds','friend-faces']],
 [/world-map/,['drawn-map','navigation']],
 [/^js\/friends\/(settings|child-stats|players)|^js\/ui\/parent-gate|^js\/core\/(adult|player)/,['parents','adult-menus','letter-sessions','kindergarten','release-channel']],
 [/^js\/friends\/(puzzle-review|review-)/,['review','adult-menus','release-channel','puzzle-gallery']],
 [/^js\/friends\/(play-log|state)/,['play-log','letter-sessions','backup']],
 [/^js\/(core\/(backup|small-text|store|player)|friends\/(settings|choices|puzzle-rating|puzzle-rounds))/,['backup']]];
const logs=fs.mkdtempSync(path.join(os.tmpdir(),'waldpost-checks-')),started=Date.now();
const run=(name,command,limit=15*60e3,env={})=>new Promise(done=>{
 const log=path.join(logs,name+'.txt'),file=fs.openSync(log,'w'),child=spawn(process.execPath,command,{cwd:root,stdio:['ignore',file,file],env:{...process.env,...env},detached:true}),begin=Date.now();
 const timer=setTimeout(()=>{fs.writeSync(file,`\nstopped after ${limit/60e3} minutes\n`);try{process.kill(-child.pid,'SIGKILL');}catch{}},limit);
 child.on('close',code=>{clearTimeout(timer);fs.closeSync(file);done({name,ok:code===0,seconds:Math.round((Date.now()-begin)/1000),text:fs.readFileSync(log,'utf8')});});
});
/** The lines that say why: at most `most`, each cut to a readable length. */
function why(text,most=8){
 const lines=text.split('\n').map(l=>l.replace(/^#\s?/,'').replace(/\x1b\[[\d;]*m/g,'').trim()).filter(Boolean);
 const said=lines.filter(l=>/^not ok|Error\b|error:|Regenerate|out of date|stale|expected|actual|stopped after|✗|✖|FAIL/i.test(l)&&!/'test failed'|ERR_TEST_FAILURE|testCodeFailure|^at |subtestsFailed|failureType/.test(l));
 return [...new Set(said.length?said:lines.slice(-most))].slice(0,most).map(l=>'    '+l.slice(0,240)).join('\n');
}
async function pool(jobs,size){const out=[];let next=0;await Promise.all(Array.from({length:size},async()=>{while(next<jobs.length){const i=next++;out[i]=await jobs[i]();}}));return out;}
function changed(){
 const git=(...a)=>spawnSync('git',a,{cwd:root,encoding:'utf8'}),base=git('merge-base','HEAD','origin/dev').stdout.trim();if(!base)return null;
 return [...new Set((git('diff','--name-only',base).stdout+git('ls-files','--others','--exclude-standard').stdout).split('\n').filter(Boolean))];
}
/** The browser suites for these files, null for all of them. */
function suitesFor(files){const set=new Set();for(const f of files){const area=AREAS.filter(([r])=>r.test(f));if(!area.length)return null;for(const [,s] of area)s.forEach(x=>set.add(x));}return [...set];}
/** «1/2»: every second suite, so that both halves take about as long. */
function partOf(list,part){const [n,of]=part.split('/').map(Number);if(!(n>=1&&n<=of))throw Error('--part=1/2 or --part=2/2');return list.filter((_,i)=>i%of===n-1);}
const suites=()=>fs.readdirSync(path.join(root,'tests')).filter(f=>f.endsWith('-browser.cjs')).map(f=>f.replace('-browser.cjs',''));
function serve(){
 const types={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',webmanifest:'application/manifest+json',png:'image/png',webp:'image/webp',jpg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',glb:'model/gltf-binary',wasm:'application/wasm'};
 const server=http.createServer((q,r)=>{let f;try{f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));}catch{r.writeHead(400).end();return;}
  if(f!==root&&!f.startsWith(root+path.sep)){r.writeHead(403).end();return;}if(f.endsWith(path.sep)||f===root)f=path.join(f,'index.html');
  fs.stat(f,(e,s)=>{if(e||!s.isFile()){r.writeHead(404).end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f).slice(1)]||'application/octet-stream','Content-Length':s.size,'Last-Modified':s.mtime.toUTCString()});if(q.method==='HEAD')r.end();else fs.createReadStream(f).on('error',()=>r.destroy()).pipe(r);});});
 return new Promise(done=>server.listen(0,'127.0.0.1',()=>done(server)));
}
/** Where Playwright and its browser are, unless the installation says so itself (PLAYWRIGHT_MODULE, CHROMIUM_PATH). */
function browser(){
 const env={};let found=process.env.PLAYWRIGHT_MODULE;
 if(!found)try{found=env.PLAYWRIGHT_MODULE=require.resolve('playwright');}catch{return env;}
 if(!process.env.CHROMIUM_PATH)try{const file=require(found).chromium.executablePath();if(fs.existsSync(file))env.CHROMIUM_PATH=file;}catch{}
 return env;
}
function prepare(){
 const sh=(c,a)=>{const r=spawnSync(c,a,{cwd:root,encoding:'utf8'});if(r.status!==0){console.error(`${c} ${a.join(' ')} failed:\n${why(r.stderr+r.stdout)}`);process.exit(1);}};
 if(!fs.existsSync(path.join(root,'tools/node_modules/acorn')))sh('npm',['ci','--prefix','tools','--silent']);
 // some model tests read earlier releases from the history
 if(spawnSync('git',['rev-parse','--is-shallow-repository'],{cwd:root,encoding:'utf8'}).stdout.trim()==='true')sh('git',['fetch','-q','--unshallow']);
 if(flag('regen'))for(const line of REGEN)sh(process.execPath,line.split(' '));
}
async function main(){
 prepare();let results;
 if(words[0]==='browser'){
  const all=suites(),asked=words.slice(1);let chosen;
  if(asked.includes('all'))chosen=all;
  else{let names=asked;if(!asked.length){const files=changed();names=files&&suitesFor(files);if(names&&!names.length){console.log('No browser suite belongs to the changed files. Name one, or say `all`.');return;}}
   chosen=names?all.filter(s=>names.some(n=>asked.length?s.includes(n):s===n||n==='review'&&s.startsWith('review'))):all;}
  const part=flag('part')?.split('=')[1];if(part)chosen=partOf(chosen,part);
  if(!chosen.length){console.error('No such suite. There are: '+all.join(', '));process.exit(2);}
  const server=await serve(),env={...browser(),FARBTUPF_BASE_URL:`http://127.0.0.1:${server.address().port}`},size=Math.max(1,+(flag('jobs')?.split('=')[1]||Math.min(3,os.cpus().length-1))),one=s=>run(s,[`tests/${s}-browser.cjs`],15*60e3,env);
  results=await pool(chosen.map(s=>()=>one(s)),size);
  for(let i=0;i<results.length;i++)if(!results[i].ok){const first=results[i],again=await run(first.name+'-again',[`tests/${first.name}-browser.cjs`],15*60e3,env);results[i]=again.ok?{...again,name:first.name,note:'failed once, passed alone: '+why(first.text,1).trim()}:{...again,name:first.name};}
  server.closeAllConnections();server.close();
 }else{
  const tests=fs.readdirSync(path.join(root,'tests')).filter(f=>f.endsWith('.test.cjs')).map(f=>'tests/'+f);
  results=await pool([()=>run('model-tests',['--test','--test-reporter=tap',...tests]),...STATIC.filter(([n])=>!flag('regen')||!WRITTEN.includes(n)).map(([n,...c])=>()=>run(n,c))],3);
 }
 const bad=results.filter(r=>!r.ok),good=results.filter(r=>r.ok),count=results.find(r=>r.name==='model-tests')?.text.match(/^# pass (\d+)/m)?.[1];
 if(good.length)console.log('ok: '+good.map(r=>r.name+(r.name==='model-tests'&&count?` (${count})`:'')).join(', '));
 for(const r of good)if(r.note)console.log(`  ${r.name}: ${r.note}`);
 for(const r of bad)console.log(`FAILED ${r.name}\n${why(r.text)}`);
 console.log(`${bad.length?bad.length+' failed':'all passed'} in ${Math.round((Date.now()-started)/1000)} s, full output: ${logs}`);
 if(bad.length)process.exitCode=1;
}
module.exports={suitesFor,suites,partOf,why,browser,AREAS};
if(require.main===module)main();
