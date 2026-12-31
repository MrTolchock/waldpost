#!/usr/bin/env node
/* Version numbers (docs/CHANNELS.md).
   FK.VERSION is the children's version on main: major.minor, e.g. 10.1.
   FK.DEV_VERSION is the development build on dev: the children's version plus a build number, 10.1.0, 10.1.1, …
   Every change pushed to dev bumps the build number, so the ENTWICKLUNG marker tells which build is open and
   installed development copies pick up the new offline cache. A release to main makes main 10.2 and dev 10.2.0.

   node tools/dev-version.cjs            prints FK.VERSION and FK.DEV_VERSION
   node tools/dev-version.cjs patch      10.1.3 → 10.1.4 (every change on dev)
   node tools/dev-version.cjs release    main 10.1 → 10.2, dev 10.1.4 → 10.2.0 (a release to main)
   node tools/dev-version.cjs release major   main 10.2 → 11.0, dev 10.2.24 → 11.0.0 (a new main version, on the owner's word)
   node tools/dev-version.cjs hashes     refreshes the file hashes in sw.js after a later change (patch and release do
                                         it too); installed copies download only files whose hash changed
   node tools/dev-version.cjs --check    fails when the two numbers do not belong together or sw.js's cache name
                                         or file hashes do not match them */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.join(__dirname,'..'),utilFile=path.join(root,'js/core/util.js'),swFile=path.join(root,'sw.js');
const read=f=>fs.readFileSync(f,'utf8');
function versions(){
  const util=read(utilFile);
  const app=util.match(/FK\.VERSION = '(\d+\.\d+)';/),dev=util.match(/FK\.DEV_VERSION = '(\d+)\.(\d+)\.(\d+)';/);
  if(!app||!dev)throw new Error('js/core/util.js: FK.VERSION (major.minor) or FK.DEV_VERSION (major.minor.build) not found');
  return {app:app[1],dev:dev.slice(1).map(Number)};
}
const cacheName=(app,dev)=>`farbtupf-v${app}-d${dev}-waldpost`;
const nextRelease=(app,step)=>{const [major,minor]=app.split('.').map(Number);return step==='major'?`${major+1}.0`:`${major}.${minor+1}`;};
const hashBlock=/const HASHES = \{\n[\s\S]*?\};/;
function hashes(sw=read(swFile)){
  const files=[...sw.split('const ASSETS = [')[1].split('];')[0].matchAll(/'(\.\/[^']*)'/g)].map(m=>m[1]);
  const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f==='./'?'index.html':f))).digest('hex').slice(0,16);
  return `const HASHES = {\n${files.map(f=>`  '${f}':'${hash(f)}',\n`).join('')}};`;
}
function check(){
  const {app,dev}=versions(),expected=cacheName(app,dev.join('.')),sw=read(swFile);
  if(dev.slice(0,2).join('.')!==app){console.error(`FK.DEV_VERSION ${dev.join('.')} does not continue FK.VERSION ${app} (expected ${app}.x).`);return false;}
  const actual=sw.match(/const CACHE = '([^']+)'/);
  if(!actual||actual[1]!==expected){
    console.error(`sw.js cache is ${actual?actual[1]:'missing'}, expected ${expected}. Run node tools/dev-version.cjs patch.`);
    return false;
  }
  if(sw.match(hashBlock)?.[0]!==hashes(sw)){console.error('sw.js file hashes are out of date. Run node tools/dev-version.cjs hashes.');return false;}
  return true;
}
function writeHashes(){fs.writeFileSync(swFile,read(swFile).replace(hashBlock,()=>hashes()));}
function write(app,dev){
  fs.writeFileSync(utilFile,read(utilFile).replace(/FK\.VERSION = '[^']+';/,`FK.VERSION = '${app}';`).replace(/FK\.DEV_VERSION = '[^']+';/,`FK.DEV_VERSION = '${dev}';`));
  fs.writeFileSync(swFile,read(swFile).replace(/const CACHE = 'farbtupf-v[^']+'/,`const CACHE = '${cacheName(app,dev)}'`));
  writeHashes();
}
module.exports={versions,write,nextRelease,cacheName,hashes,check};
if(require.main===module){
  const arg=process.argv[2];
  if(arg==='--check'){if(!check())process.exit(1);console.log('Versions consistent.');return;}
  const {app,dev}=versions();
  if(!arg){console.log(`Waldpost ${app} · Entwicklung ${dev.join('.')}`);return;}
  if(arg==='hashes'){writeHashes();console.log('File hashes in sw.js refreshed.');return;}
  if(arg==='patch'){const next=[dev[0],dev[1],dev[2]+1].join('.');write(app,next);console.log(`Entwicklung ${dev.join('.')} → ${next}`);return;}
  if(arg==='release'&&[undefined,'major'].includes(process.argv[3])){const next=nextRelease(app,process.argv[3]);write(next,next+'.0');console.log(`Waldpost ${app} → ${next} · Entwicklung ${dev.join('.')} → ${next}.0`);return;}
  console.error('Usage: node tools/dev-version.cjs [patch|release [major]|hashes|--check]');process.exit(2);
}
