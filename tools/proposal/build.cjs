#!/usr/bin/env node
/* Packs the game's own forest into a page for Andreas to try: Heute and Vorschlag, a button for each place, the game's sound.
   Only a small description is written for each proposal; everything else is always the same.

   node tools/proposal/build.cjs <proposal.json> <page folder> [--today=origin/dev]

   {"title": "The brook on the snowy hill",
    "about": ["What is different, a paragraph each."],
    "places": [{"name": "Where it begins", "at": [89.6, -79.5]},
               {"name": "The stone, close", "at": [90, -80.5], "eye": [88.2, 18.7, -79.4], "look": [88.65, 17, -84]}],
    a place may also have "say": what to do there, shown under the buttons, and "bring": "frog" or "apple" in the well's bucket
    "time": 0.4,                      time of day, 0 to 1
    "rain": 0.8,                      optional, keeps it raining
    "today": true,                    false when there is nothing to compare with
    "secrets": ["birch"],             optional: only these little secrets, as in tests/forest-preview.html
    "intro": ["What to answer."], "films": [{"file": "tree.mp4", "title": "Tap a tree", "text": "Leaves fall."}],
                                      optional: numbered short films above the forest, each with a tree.jpg beside it as its first picture;
                                      the forest then starts only at a button
    "pictures": [{"file": "/tmp/new.jpg", "text": "Vorschlag"}]}     optional, below the forest

   Vorschlag is the working tree, Heute a commit (origin/dev). Publish every file of the page folder. `index.html#test` leaves the
   stepping to a script: world.step(seconds), world.draw(); window.preview is there for the tools in tools/secrets (page=, url=). */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process'),repo=path.resolve(__dirname,'../..');
const ENTRY=`export {THREE} from './js/scene/materials.js';export {castReady} from './js/friends/characters3d.js';export {createForest} from './js/friends/forest3d.js';export {createWeather} from './js/friends/weather.js';export {createAudio} from './js/friends/audio.js';`;
const escape=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/** The page's text from its description. */
function page(plan,html){
 const pictures=(plan.pictures||[]).map((p,i)=>`<figure><img src="./img/${i}${path.extname(p.file)}" alt="${escape(p.text)}"><figcaption>${escape(p.text)}</figcaption></figure>`).join('');
 const films=(plan.films||[]).length?`<main class="films"><section>${(plan.intro||[]).map(p=>`<p>${escape(p)}</p>`).join('')}<ol>${plan.films.map((f,i)=>`<li><video src="./film/${path.basename(f.file)}" poster="./film/${path.basename(f.file,'.mp4')}.jpg" muted loop playsinline preload="metadata" aria-label="${escape(f.title)}"></video><h3>${i+1}. ${escape(f.title)}</h3><p>${escape(f.text)}</p></li>`).join('')}</ol></section></main>`:'';
 const fill={TITLE:escape(plan.title),ABOUT:(plan.about||[]).map(p=>`<p>${escape(p)}</p>`).join(''),PICTURES:pictures?`<section class="pair">${pictures}</section>`:'',FILMS:films,PLAN:JSON.stringify({films:!!films,places:plan.places,time:plan.time??.4,rain:plan.rain,today:plan.today!==false,secrets:plan.secrets}).replace(/</g,'\\u003c')};
 return html.replace(/\{\{(\w+)\}\}/g,(all,k)=>k in fill?fill[k]:all);
}
/** Bundles one state; its files go to <out>/<name>/, because Heute and Vorschlag may differ in a file of the same name. */
async function pack(name,from,out,esbuild){
 const r=await esbuild.build({stdin:{contents:ENTRY,resolveDir:from,sourcefile:'entry.js'},bundle:true,format:'esm',minify:true,write:false,target:'safari16',logLevel:'error'});
 const folders=new Set(),js=r.outputFiles[0].text.replace(/(["'`])[./]*assets\/([\w-]+)\//g,(all,q,folder)=>{folders.add(folder);return `${q}./${name}/${folder}/`;}).replace(/([\w}-])\.bin(["'`?])/g,'$1.glb$2');   // .bin is not served on the page
 fs.writeFileSync(path.join(out,name+'.js'),js);
 // the drawings of the Rätsel and the menus are never seen in the forest
 for(const f of folders)if(!['waldatelier','interface'].includes(f)&&fs.existsSync(path.join(from,'assets',f)))fs.cpSync(path.join(from,'assets',f),path.join(out,name,f),{recursive:true,filter:s=>!/\.(html|md|json|txt)$/.test(s)});
 const rename=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())rename(f);else if(f.endsWith('.bin'))fs.renameSync(f,f.replace(/bin$/,'glb'));}};if(fs.existsSync(path.join(out,name)))rename(path.join(out,name));
}
async function main(){
 const [file,folder]=process.argv.slice(2).filter(a=>!a.startsWith('--')),ref=process.argv.find(a=>a.startsWith('--today='))?.slice(8)||'origin/dev';
 if(!folder){console.error('node tools/proposal/build.cjs <proposal.json> <page folder> [--today=origin/dev]');process.exit(2);}
 const plan=JSON.parse(fs.readFileSync(file,'utf8')),out=path.resolve(folder),esbuild=require('../node_modules/esbuild');
 if(!plan.title||!plan.places?.length)throw Error('The description needs a title and at least one place.');
 // only what an earlier build put there is replaced
 fs.mkdirSync(path.join(out,'img'),{recursive:true});for(const d of ['new','today'])fs.rmSync(path.join(out,d),{recursive:true,force:true});fs.rmSync(path.join(out,'today.js'),{force:true});
 await pack('new',repo,out,esbuild);
 if(plan.today!==false){
  const old=fs.mkdtempSync(path.join(os.tmpdir(),'waldpost-today-')),tar=path.join(old,'today.tar'),run=(c,a)=>{const r=spawnSync(c,a,{cwd:repo,encoding:'utf8'});if(r.status!==0)throw Error(r.stderr.trim());};
  try{run('git',['archive','-o',tar,ref,'js','vendor','assets/characters','assets/audio','assets/meadow','assets/factory','assets/forest-friends']);run('tar',['-xf',tar,'-C',old]);await pack('today',old,out,esbuild);}finally{fs.rmSync(old,{recursive:true,force:true});}
 }
 (plan.pictures||[]).forEach((p,i)=>fs.copyFileSync(path.resolve(path.dirname(file),p.file),path.join(out,'img',i+path.extname(p.file))));
 if(plan.films){fs.mkdirSync(path.join(out,'film'),{recursive:true});for(const f of plan.films)for(const g of [f.file,f.file.replace(/mp4$/,'jpg')])fs.copyFileSync(path.resolve(path.dirname(file),g),path.join(out,'film',path.basename(g)));}
 fs.copyFileSync(path.join(__dirname,'play.js'),path.join(out,'play.js'));fs.writeFileSync(path.join(out,'index.html'),page(plan,fs.readFileSync(path.join(__dirname,'page.html'),'utf8')));
 const files=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.join(e.parentPath,e.name));
 // the list for publishing, so that nobody has to write it
 fs.writeFileSync(path.join(os.tmpdir(),'proposal-files.json'),JSON.stringify(files.map(f=>({as:path.relative(out,f),path:f}))));
 console.log(`${out}: ${files.length} files, ${(files.reduce((n,f)=>n+fs.statSync(f).size,0)/1e6).toFixed(1)} MB. Try it with tools/proposal/try.cjs; the list for publishing is ${path.join(os.tmpdir(),'proposal-files.json')}`);
}
module.exports={page};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exit(1);});
