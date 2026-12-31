#!/usr/bin/env node
/* A release to the children (main), step by step. How and when: .claude/skills/waldpost-release/SKILL.md.

   node tools/release.cjs prepare           everything on dev becomes the next version (14.0 -> 14.1)
   node tools/release.cjs prepare major     … the next main version (14.1 -> 15.0)
   node tools/release.cjs prepare fixes     only the commits on this branch, which began at main, become the next version
   node tools/release.cjs publish --go "<the owner's words>"   brings the prepared release online and waits until it is
   node tools/release.cjs into-dev          after a release of fixes: brings main's number to dev

   `prepare` and `into-dev` push only the current branch. `publish` alone pushes main (and dev), never by force, and only
   when GitHub's checks passed on exactly this commit. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const {versions,write}=require('./dev-version.cjs'),{browser}=require('./check.cjs');
const root=path.resolve(__dirname,'..'),REPO='mrtolchock/waldpost';
const stop=message=>{console.error(message);process.exit(1);};
const run=(c,a,env)=>spawnSync(c,a,{cwd:root,encoding:'utf8',maxBuffer:1<<28,env:{...process.env,...env}});
const git=(...a)=>run('git',a),must=(...a)=>{const r=git(...a);if(r.status!==0)stop(`git ${a[0]} failed: ${(r.stderr||r.stdout).trim().split('\n').slice(-3).join(' ')}`);return r.stdout.trim();};
const inside=(a,b)=>git('merge-base','--is-ancestor',a,b).status===0;
const node=(args,env)=>{const r=run(process.execPath,args,env),text=(r.stdout+r.stderr).trim();if(r.status!==0)stop(`${args.join(' ')} failed:\n${text.split('\n').slice(-25).join('\n')}\nNothing is committed or pushed.`);return text;};
/** Which kind of release this commit is, or why it cannot be published. */
function kindOf({dev,mainInside,devInside}){
 if(dev[2]!==0)return {error:`Entwicklung ${dev.join('.')} is not a prepared release (its build number must be 0).`};
 if(!mainInside)return {error:'main has moved on: it is not part of this branch.'};
 return {branches:devInside?['main','dev']:['main']};
}
const passed=runs=>['validate','remember'].every(name=>{const all=runs.filter(r=>r.name===name);return all.length&&all.every(r=>r.conclusion==='success');})
 ||runs.some(r=>r.name==='known'&&r.conclusion==='success')&&runs.some(r=>r.name==='validate'&&r.conclusion==='skipped')&&!runs.some(r=>r.conclusion==='failure'||r.status!=='completed');
function begin(){
 const branch=must('branch','--show-current');if(!branch||['dev','main'].includes(branch))stop('Work on a branch of its own.');
 if(must('status','--porcelain'))stop('Commit first: there are changes that are not in a commit.');
 if(must('rev-parse','--is-shallow-repository')==='true')must('fetch','-q','--unshallow');
 must('fetch','-q','origin','main','dev','puzzle-review-data');return branch;
}
function prepare(kind){
 if(![undefined,'major','fixes'].includes(kind))stop('prepare, prepare major or prepare fixes');
 const branch=begin(),head=must('rev-parse','HEAD'),fixes=kind==='fixes',before=versions();
 if(!inside('origin/main','HEAD'))stop(fixes?'Begin the branch at origin/main.':'main is not part of dev: run `into-dev` for the last release of fixes first.');
 if(fixes&&head===must('rev-parse','origin/main'))stop('There is no fix on this branch.');
 if(!fixes&&head!==must('rev-parse','origin/dev'))stop('Start exactly at dev: git checkout -B <branch> origin/dev');
 node(['tools/dev-version.cjs','release',...(kind==='major'?['major']:[])]);
 if(fixes)node(['tools/puzzle-catalogue.cjs']);
 console.log(node(['tools/release-manifest.cjs'],browser()).split('\n').slice(-1)[0]);
 console.log(node(['tools/check.cjs','--regen']));
 const app=versions().app,name=fixes?`Release ${app} = ${before.app} with fixes`:`Release ${app} = Entwicklung ${before.dev.join('.')}`;
 must('add','-A');must('commit','-q','-m',name);must('push','-q','-u','origin',branch);
 console.log(`${name}: committed and pushed to ${branch}. Not online. Next: pull request to main, every browser suite, the owner's go.`);
}
function publish(){
 const at=process.argv.indexOf('--go'),go=at>0&&process.argv[at+1];if(!go)stop('Only with the owner\'s go: --go "<his words>"');
 begin();const head=must('rev-parse','HEAD'),{app,dev}=versions(),kind=kindOf({dev,mainInside:inside('origin/main','HEAD'),devInside:inside('origin/dev','HEAD')});
 if(kind.error)stop(kind.error);
 if(head===must('rev-parse','origin/main'))console.log(`${app} is on main already.`);
 else{
  const answer=run('gh',['api',`repos/${REPO}/commits/${head}/check-runs?per_page=100`]);if(answer.status!==0)stop('GitHub does not tell the checks: '+answer.stderr.trim());
  if(!passed(JSON.parse(answer.stdout).check_runs))stop('GitHub\'s checks have not passed on this commit yet.');
  must('push','--atomic','origin',...kind.branches.map(b=>`HEAD:refs/heads/${b}`));console.log(`${app} is on ${kind.branches.join(' and ')}. Go: ${go}`);
 }
 console.log(node(['tools/to-dev.cjs','live','main']));if(kind.branches.includes('dev'))console.log(node(['tools/to-dev.cjs','live']));
 else console.log('Next: git checkout -B <branch> origin/dev, then node tools/release.cjs into-dev');
}
function intoDev(){
 const branch=begin();if(must('rev-parse','HEAD')!==must('rev-parse','origin/dev'))stop('Start exactly at dev: git checkout -B <branch> origin/dev');
 if(inside('origin/main','HEAD'))stop('main is part of dev already.');
 const app=must('show','origin/main:js/core/util.js').match(/FK\.VERSION = '([^']+)'/)[1];
 // dev holds every fix already (they are made there first), so its files stay and only the number follows
 must('merge','-q','--no-commit','--no-ff','-s','ours','origin/main');write(app,app+'.1');
 console.log(node(['tools/check.cjs','--regen']));
 must('add','-A');must('commit','-q','-m',`Merge main (${app}) into dev: only the version numbers change`);must('push','-q','-u','origin',branch);
 console.log(`Entwicklung ${app}.1 pushed to ${branch}. Next: pull request to dev.`);
}
module.exports={kindOf,passed};
if(require.main===module){const [step,kind]=process.argv.slice(2);
 if(step==='prepare')prepare(kind);else if(step==='publish')publish();else if(step==='into-dev')intoDev();else stop('prepare [major|fixes], publish --go "…" or into-dev');}
