/* Sicherung (owner, 21 Dec 2026; docs/BACKUP.md): one JSON file with everything the game knows about the child on this
   device, saved and restored in the parent settings. Everything lives in this browser's storage, which is lost with
   deleted website data, another device or another web address.
   - Contents are named independently of who is playing, so the child's file can also be opened in the development copy
     (its own save; the child's stays untouched). A development file is never restored into the children's version.
   - Never included: the GitHub sign-in, the Rätsel-Prüfung (it has its own ledger) and the guest's game.
   - A restore is staged in sessionStorage and written at the next start, before any other script reads the storage, so
     the closing page cannot write its old state over it. It replaces everything or, when a write fails, nothing. */
(function (root) {
  'use strict';
  const APP='waldpost', KIND='sicherung', VERSION=1, STAGED='waldpost.restore', LAST='waldpost.last-backup', MAX=20e6;
  // name in the file → storage key; {s} is '' for the child and 'development.' for the development copy.
  const SAVES={journey:'farbtupf.friends.{s}v1',log:'farbtupf.friends.{s}v1.log',rounds:'farbtupf.puzzles.{s}v1',ratings:'farbtupf.ratings.{s}v1'};
  // One copy per web address, shared by both versions: only the children's version reads or replaces these.
  const SHARED={settings:'farbklecks.settings.v2',name:'waldpost.child-name'};
  const keysOf=scope=>({...Object.fromEntries(Object.entries(SAVES).map(([n,k])=>[n,k.replace('{s}',scope==='development'?'development.':'')])),...(scope==='child'?SHARED:{})});
  const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  function collect(storage,scope,{now=Date.now(),version='',address=''}={}){
    const data={};
    for(const [name,key]of Object.entries(keysOf(scope))){const raw=storage.getItem(key);if(raw!==null)data[name]=raw;}
    return {app:APP,kind:KIND,version:VERSION,scope,savedAt:new Date(now).toISOString(),game:version,address,data};
  }
  // Returns {file} or {error} (German, shown to the adult). checkJourney(raw) → true when this game version can read the journey.
  function read(text,scope,checkJourney=()=>true){
    if(typeof text!=='string'||text.length>MAX)return {error:'Diese Datei ist zu gross für eine Sicherung.'};
    let file;try{file=JSON.parse(text);}catch{return {error:'Diese Datei ist keine Waldpost-Sicherung.'};}
    if(!object(file)||file.app!==APP||file.kind!==KIND||!object(file.data))return {error:'Diese Datei ist keine Waldpost-Sicherung.'};
    if(!(file.version<=VERSION))return {error:'Diese Sicherung stammt aus einer neueren Version. Bitte zuerst das Spiel aktualisieren.'};
    if(!['child','development'].includes(file.scope)||Number.isNaN(Date.parse(file.savedAt)))return {error:'Diese Sicherung ist beschädigt.'};
    if(file.scope==='development'&&scope==='child')return {error:'Diese Sicherung stammt aus der Entwicklung und passt nicht zum Spielstand des Kindes.'};
    const known={...SAVES,...SHARED};
    for(const [name,raw]of Object.entries(file.data)){
      if(!Object.hasOwn(known,name))continue;
      if(typeof raw!=='string')return {error:'Diese Sicherung ist beschädigt.'};
      if(name!=='name')try{if(!object(JSON.parse(raw)))throw 0;}catch{return {error:'Diese Sicherung ist beschädigt.'};}
    }
    if(!file.data.journey)return {error:'Diese Sicherung enthält keinen Spielstand.'};
    if(!checkJourney(file.data.journey))return {error:'Der Spielstand in dieser Sicherung kann nicht gelesen werden.'};
    return {file};
  }
  // All or nothing. A part missing in the file is removed, so no newer rating or round mixes with the older journey.
  function apply(storage,scope,file){
    const keys=keysOf(scope),before=Object.values(keys).map(k=>[k,storage.getItem(k)]);
    const write=(k,v)=>v===null||v===undefined?storage.removeItem(k):storage.setItem(k,v);
    try{
      for(const [name,key]of Object.entries(keys))if(!(name in SHARED)||file.data[name]!==undefined)storage.removeItem(key);
      for(const [name,key]of Object.entries(keys))if(file.data[name]!==undefined)write(key,file.data[name]);
      return true;
    }catch{for(const [k]of before)storage.removeItem(k);for(const [k,v]of before)if(v!==null)storage.setItem(k,v);return false;}
  }
  const api={collect,read,apply,keysOf,VERSION};
  if(typeof module!=='undefined'){module.exports=api;return;}
  const FK=root.FK=root.FK||{};
  const scope=()=>FK.DEV_SITE===true||new URLSearchParams(location.search).get('dev')==='1'?'development':'child';
  let result=null;
  try{
    const staged=sessionStorage.getItem(STAGED);
    if(staged){sessionStorage.removeItem(STAGED);const {scope:to,file}=JSON.parse(staged);if(to===scope()){result=apply(localStorage,to,file)?'done':'failed';if(result==='done')localStorage.setItem(LAST,file.savedAt);}}
  }catch{result='failed';}
  FK.backup={
    // 'done' or 'failed' once after a restore; shown in the settings.
    result:()=>result,
    available:()=>!FK.player?.guest?.(),
    last(){try{return localStorage.getItem(LAST);}catch{return null;}},
    // Resolves to 'saved', 'cancelled' or an error text.
    async save(){
      let file;try{FK.friends?.flushLog?.();file=collect(localStorage,scope(),{version:FK.VERSION||'',address:location.origin+location.pathname});}catch{return 'Der Speicher kann nicht gelesen werden.';}
      if(!file.data.journey)return 'Es gibt noch keinen Spielstand zum Sichern.';
      const name='waldpost-sicherung-'+file.savedAt.slice(0,10)+(file.scope==='development'?'-entwicklung':'')+'.json',blob=new Blob([JSON.stringify(file)],{type:'application/json'});
      // On a tablet or phone the share sheet offers «In Dateien sichern» (iCloud); elsewhere the file is downloaded.
      const shared=new File([blob],name,{type:blob.type});
      if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[shared]})){
        try{await navigator.share({files:[shared]});}catch(e){if(e.name==='AbortError')return 'cancelled';return 'Die Sicherung konnte nicht geteilt werden.';}
      }else{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
      try{localStorage.setItem(LAST,file.savedAt);}catch{/* the file itself is saved */}
      return 'saved';
    },
    check(text){return read(text,scope(),raw=>{
      const memory=new Map([['farbtupf.friends.v1',raw]]);
      try{const s=root.FriendsState.create({storage:{getItem:k=>memory.get(k)??null,setItem(){},removeItem(){}},content:root.FriendsContent,loggingEnabled:()=>false});return !s.blocked;}catch{return false;}
    });},
    restore(file){try{sessionStorage.setItem(STAGED,JSON.stringify({scope:scope(),file}));}catch{return false;}location.reload();return true;}
  };
})(typeof window!=='undefined'?window:globalThis);
