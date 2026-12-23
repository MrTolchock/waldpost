/* The versions of the app for the parents' area: the children's version and the development copy, installed and
   published, with one button that updates both. */
(function(){
'use strict';
const FK=window.FK,h=FK.h,P=FK.player;
let box,asked=false;
const versionPattern=/FK\.VERSION = '([^']+)'[\s\S]*?FK\.DEV_VERSION = '([^']+)'/;
const state={main:{installed:null,online:null},dev:{installed:null,online:null},offline:false,checking:false,message:''};
// Installed versions: this copy's own numbers, the other copy's from its offline cache (same origin, own cache name).
async function installed(){
  // Only the cache its worker marked as active counts: an empty leftover or a download under way is not installed.
  const active=[];
  try{for(const name of await caches.keys())if(name.startsWith('farbtupf-')&&(await (await caches.open(name)).keys()).some(r=>r.url.endsWith('/.farbtupf-active-cache')))active.push(name);}catch{/* no cache access: unknown */}
  const mainCache=active.map(n=>n.match(/^farbtupf-v([\d.]+)-d[\d.]+-waldpost$/)).find(Boolean),devCache=active.map(n=>n.match(/^farbtupf-v[\d.]+-d([\d.]+)-waldpost-dev$/)).find(Boolean);
  state.main.installed=FK.DEV_SITE?(mainCache?.[1]||null):FK.VERSION;
  state.dev.installed=FK.DEV_SITE?FK.DEV_VERSION:(devCache?.[1]||null);
}
async function published(path){
  const res=await fetch(new URL(path,P.root()),{cache:'no-store'});if(!res.ok)throw new Error(res.status);
  const m=(await res.text()).match(versionPattern);if(!m)throw new Error('no version');return {app:m[1],dev:m[2]};
}
async function check(){
  state.checking=true;state.message='';draw();await installed();
  try{
    const [main,dev]=await Promise.all([published('js/core/util.js'),published('dev/js/core/util.js').catch(()=>null)]);
    state.main.online=main.app;state.dev.online=dev?.dev||null;state.offline=false;
  }catch{state.offline=true;}
  state.checking=false;draw();
}
const newer=v=>!!(v.online&&v.installed&&v.online!==v.installed);
// Updates both copies: this copy through its own update path, the other copy's service worker directly.
async function update(){
  asked=true;await check();
  if(!state.offline&&newer(FK.DEV_SITE?state.main:state.dev)){
    state.message='Die neue Version wird geladen …';draw();
    try{const reg=await navigator.serviceWorker?.getRegistration(new URL(FK.DEV_SITE?'':'dev/',P.root()).href);await reg?.update();await loaded(reg?.installing);}
    catch{/* the other copy updates when it is opened */}
    await check();
  }
  await FK.updates?.check();
}
// Until the other copy's download has ended, so that the version row then tells the truth.
function loaded(worker){
  return new Promise(resolve=>{
    if(!worker){resolve();return;}
    const inspect=()=>{if(['activated','redundant'].includes(worker.state)){worker.removeEventListener('statechange',inspect);resolve();}};
    worker.addEventListener('statechange',inspect);inspect();
  });
}
function versionRow(label,v){
  const text=state.offline?'offline – nicht geprüft':state.checking&&!v.online?'wird geprüft …':!v.installed?(v.online?'online: '+v.online:'–'):newer(v)?'neu: '+v.online:'aktuell';
  return h('div',{class:'pa-version'+(newer(v)?' is-new':'')},h('span',{class:'pa-version-label',text:label}),h('b',{text:v.installed||'–'}),h('span',{class:'pa-version-state',text}));
}
function draw(){
  if(!box)return;
  const busy=state.checking||['checking','downloading','reloading'].includes(FK.updates?.get().status);
  const label=state.offline?'Nochmals prüfen':newer(state.main)||newer(state.dev)?'Jetzt aktualisieren':'Nach Updates suchen';
  const button=FK.ui.btn({label,onClick:update});button.disabled=busy;
  // The app's own update messages appear here only after the button was used.
  const status=state.message||(asked&&['downloading','reloading','error','offline','current'].includes(FK.updates?.get().status)?FK.updates.get().message:'');
  box.replaceChildren(versionRow('Kinderversion',state.main),versionRow('Entwicklung',state.dev),button,h('p',{class:'pa-version-message',role:'status','aria-live':'polite',text:status}));
}
FK.on('updates',draw);
FK.versions={show(){box=h('section',{class:'pa-versions','aria-label':'Versionen'});draw();check();return box;}};
})();
