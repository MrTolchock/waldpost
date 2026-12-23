/* «Wer spielt?» (owner request 6 Dec 2026): the start of the children's version. Cards with just a name and a
   picture, one set of painted forest finds (owner choice 6 Dec 2026): the child (Ahornblatt, named on this device), the
   kindergarten child (Birkenblatt, 22 Dec 2026, also named on this device; from version 12),
   Gast (Tannenzapfen) and Entwicklung (Eichel; asks the parent question first). No animal: the fox is the game's character. Below them the installed and published versions of both copies, and one update button.
   Who is playing is kept in js/core/player.js. */
(function(){
'use strict';
const FK=window.FK,h=FK.h,P=FK.player;
let screenRoot,paper,versionBox,chosen=null,asked=false;
const versionPattern=/FK\.VERSION = '([^']+)'[\s\S]*?FK\.DEV_VERSION = '([^']+)'/;
const state={main:{installed:null,online:null},dev:{installed:null,online:null},offline:false,checking:false,message:''};
function picture(id){const node=FK.visual.art(id,'pl-symbol');node.classList.add('pl-symbol');return node;}
function card(id,name,art,onClick,cls=''){
  const b=h('button',{type:'button',class:'pl-card '+cls,'data-player':id,onclick:onClick},art,h('b',{class:'pl-name',text:name}));
  return b;
}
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
  state.checking=true;state.message='';drawVersions();await installed();
  try{
    const [main,dev]=await Promise.all([published('js/core/util.js'),published('dev/js/core/util.js').catch(()=>null)]);
    state.main.online=main.app;state.dev.online=dev?.dev||null;state.offline=false;
  }catch{state.offline=true;}
  state.checking=false;drawVersions();
}
const newer=v=>!!(v.online&&v.installed&&v.online!==v.installed);
// Updates both copies: this copy through its own update path, the other copy's service worker directly.
async function update(){
  asked=true;
  if(state.offline||(!newer(state.main)&&!newer(state.dev))){check();return;}
  state.message='Die neue Version wird geladen …';drawVersions();
  const here=FK.DEV_SITE?state.dev:state.main,other=FK.DEV_SITE?'':'dev/';
  try{
    if(!FK.DEV_SITE&&newer(state.dev)||FK.DEV_SITE&&newer(state.main)){const reg=await navigator.serviceWorker?.getRegistration(new URL(other,P.root()).href);await reg?.update();await loaded(reg?.installing);}
  }catch{/* the other copy updates when it is opened */}
  if(newer(here))FK.updates?.check();else check();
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
  return h('div',{class:'pl-version'+(newer(v)?' is-new':'')},h('span',{class:'pl-version-label',text:label}),h('b',{text:v.installed||'–'}),h('span',{class:'pl-version-state',text}));
}
function drawVersions(){
  if(!versionBox)return;
  const busy=state.checking||['checking','downloading','reloading'].includes(FK.updates?.get().status);
  const label=state.offline?'Nochmals prüfen':newer(state.main)||newer(state.dev)?'Jetzt aktualisieren':'Nach Updates suchen';
  const button=FK.ui.btn({label,onClick:update});button.disabled=busy;
  // The app's own update messages appear here only after the button was used.
  const status=state.message||(asked&&['downloading','reloading','error','offline','current'].includes(FK.updates?.get().status)?FK.updates.get().message:'');
  versionBox.replaceChildren(versionRow('Kinderversion',state.main),versionRow('Entwicklung',state.dev),button,h('p',{class:'pl-version-message',role:'status','aria-live':'polite',text:status}));
}
function pick(id){
  if(id==='dev'){
    const open=async()=>{
      if(FK.DEV_SITE){P.choose('dev');done();return;}
      const message=await FK.playLog.setDevelopment(true);if(message){state.message=message;drawVersions();}
    };
    if(FK.DEV_SITE)open();else FK.ui.parentGate(open);
    return;
  }
  // In the development copy the children and the guest play the children's version.
  if(FK.DEV_SITE){try{sessionStorage.removeItem(FK.devSite.MARK);}catch{}location.replace(new URL('?player='+id,P.root()).href);return;}
  P.choose(id);
  // The page was loaded with the first child's Rätsel memory and ratings (their storage keys are fixed at load), so any
  // other player starts on a fresh page. The choice is kept for the app session, so the question is not asked twice.
  if(id!=='child'){location.reload();return;}
  done();
}
function done(){const resolve=chosen;chosen=null;resolve?.();}
FK.screen('players',{
  build(root){
    screenRoot=root;root.classList.add('pl-screen');
    paper=h('div',{class:'pl-paper'+(P.kindergarten?' is-four':'')});versionBox=h('section',{class:'pl-versions','aria-label':'Versionen'});
    root.append(paper);FK.on('updates',drawVersions);
  },
  enter(){
    paper.replaceChildren(h('h1',{class:'pl-title',text:'Wer spielt?'}),
      h('div',{class:'pl-cards'},
        card('child',P.label(),picture('maple-leaf'),()=>pick('child'),'is-child'),
        ...(P.kindergarten?[card('child2',P.label('child2'),picture('birch-leaf'),()=>pick('child2'),'is-child')]:[]),
        card('guest','Gast',picture('pine-cone'),()=>pick('guest')),
        card('dev','Entwicklung',picture('acorn'),()=>pick('dev'))),
      versionBox);
    drawVersions();check();
  },
  leave(){}
});
// Shows the screen and resolves once the child or a guest was chosen (Entwicklung leaves this page).
P.ask=()=>new Promise(resolve=>{chosen=resolve;FK.go('players');});
})();
