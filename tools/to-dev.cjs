#!/usr/bin/env node
/* Brings the current branch up to date for `dev` in one step, and says in a few lines what happened.

   node tools/to-dev.cjs                    commit first. Fetches dev and merges it, settles the conflicts that only concern
                                            generated files and version numbers, gives the next build number, writes everything
                                            that is generated, runs `tools/check.cjs`, commits and pushes the branch
   node tools/to-dev.cjs --no-push          the same without the push
   node tools/to-dev.cjs live [minutes=9]   waits until the published development version shows this build number
                                            (`live main` for the children's version)

   It never pushes to dev or main: that stays the merge of the pull request. A conflict in anything written by hand stops it
   with the list of files; solve them, commit the merge and start it again. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),SITE='https://mrtolchock.github.io/waldpost/';
const GENERATED=/^(js\/friends\/puzzle-implementation\.js|docs\/puzzles\/.*\.md|docs\/PUZZLE-CATALOGUE\.md)$/;
const NUMBERS=/^(const CACHE = '[^']*'.*|\s*'\.\/[^']*':'[0-9a-f]{16}',|\s*FK\.(DEV_)?VERSION = '[^']*';.*)$/;
/** A file with conflict marks, dev's side taken wherever both sides hold only version numbers or hashes; null if there is more. */
function settle(text){
 let more=false;const out=text.replace(/^<{7} .*\n([\s\S]*?)(?:^\|{7}.*\n[\s\S]*?)?^={7}\n([\s\S]*?)^>{7} .*\n/gm,(all,ours,theirs)=>{
  if((ours+theirs).split('\n').filter(Boolean).every(l=>NUMBERS.test(l)))return theirs;more=true;return all;});
 return more||/^(<{7}|>{7}) /m.test(out)?null:out;
}
const versionIn=s=>s.match(/FK\.DEV_VERSION = '([^']+)'/)?.[1],newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false;};
const util='js/core/util.js',read=f=>fs.readFileSync(path.join(root,f),'utf8');
const git=(...a)=>spawnSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:1<<28}),must=(...a)=>{const r=git(...a);if(r.status!==0)stop(`git ${a[0]} failed: ${(r.stderr||r.stdout).trim().split('\n').slice(-3).join(' ')}`);return r.stdout.trim();};
function stop(message){console.error(message);process.exit(1);}
async function live(){
 const main=process.argv.includes('main'),minutes=+(process.argv.slice(3).find(a=>/^\d+$/.test(a))||9),pattern=main?/FK\.VERSION = '([^']+)'/:/FK\.DEV_VERSION = '([^']+)'/;
 const want=read(util).match(pattern)[1],url=SITE+(main?'':'dev/')+util,end=Date.now()+minutes*60e3;let seen='nothing';
 for(;;){try{const r=await fetch(`${url}?at=${Date.now()}`,{cache:'no-store'});seen=r.ok?(await r.text()).match(pattern)?.[1]||'no number':`HTTP ${r.status}`;}catch(e){seen=e.cause?.code||e.message;}
  if(seen===want){console.log(`${want} is online.`);return;}if(Date.now()+15e3>end)break;await new Promise(r=>setTimeout(r,15e3));}
 stop(`After ${minutes} minutes the site shows ${seen}, not ${want}.`);
}
function bring(){
 const branch=must('branch','--show-current');if(!branch||['dev','main'].includes(branch))stop('Work on a branch of its own.');
 if(must('status','--porcelain'))stop('Commit first: there are changes that are not in a commit.');
 if(must('rev-parse','--is-shallow-repository')==='true')must('fetch','-q','--unshallow');
 must('fetch','-q','origin','dev');
 const behind=+must('rev-list','--count','HEAD..origin/dev');
 if(behind&&git('merge','--no-edit','-q','origin/dev').status!==0){
  const files=must('diff','--name-only','--diff-filter=U').split('\n').filter(Boolean),left=[];if(!files.length)stop('The merge with dev did not begin.');
  for(const f of files){
   if(GENERATED.test(f)){if(git('checkout','--theirs','--',f).status!==0){left.push(f);continue;}}
   else{const s=['sw.js',util].includes(f)?settle(read(f)):null;if(s===null){left.push(f);continue;}fs.writeFileSync(path.join(root,f),s);}
   must('add','--',f);}
  if(left.length)stop(`Solve by hand, commit the merge and start again:\n  ${left.join('\n  ')}`);
  must('commit','-q','--no-edit');
 }
 const node=(...a)=>spawnSync(process.execPath,a,{cwd:root,encoding:'utf8'}),devs=versionIn(must('show',`origin/dev:${util}`));
 // a children's version already on this branch (a release) keeps its number
 if(!newer(versionIn(read(util)),devs)){const r=node('tools/dev-version.cjs','patch');if(r.status!==0)stop(r.stderr);}
 const checks=node('tools/check.cjs','--regen');console.log((checks.stdout+checks.stderr).trim());
 const now=versionIn(read(util));
 if(checks.status!==0)stop(`Merged ${behind} commits of dev, Entwicklung ${now}. Not committed and not pushed: repair, commit, start again.`);
 if(must('status','--porcelain')){must('add','-A');must('commit','-q','-m',`Entwicklung ${now}`);}
 const push=!process.argv.includes('--no-push');if(push)must('push','-q','-u','origin',branch);
 console.log(`Entwicklung ${now}: ${behind} commits of dev merged, ${push?'pushed to '+branch:'not pushed'}. Differs from dev in ${must('diff','--shortstat','origin/dev').trim()||'nothing'}.`);
}
module.exports={settle,newer,GENERATED};
if(require.main===module){if(process.argv[2]==='live')live();else bring();}
