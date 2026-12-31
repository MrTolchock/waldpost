/* One file for everything (owner, 30 Dec 2026: backup and play log "such that only one file"; docs/BACKUP.md).
   Saved and loaded in the parents' area under App. It holds, for each child, the letter journey, the ratings, the Rätsel
   memory, the switched-on Rätsel and the play log, and once the settings and the stone towers. Never in it: the names, the
   GitHub sign-in, the Rätsel-Prüfung, the guest's game and the development copy's test games.
   - Saving always reads the children's real saves, also in the development copy (there it is read only).
   - Loading replaces the chosen children completely or, when a write fails, changes nothing. In the development copy it
     fills the test games, without the play log, so a file can be tried without touching the real ones.
   - What was there before is kept in IndexedDB, so one loading can be taken back.
   - The play log stays in its compact stored form (15 MB as a readable export, 1 MB like this);
     tools/play-log-file.cjs turns it into the readable one. */
(function (root) {
  'use strict';
  const FORMAT='waldpost-spielstand',SCHEMA=1,MAX=30e6,CHILDREN=['child','child2'],LAST='waldpost.last-backup',LOADED='waldpost.loaded';
  const PARTS=['journey','ratings','rounds','choices','log'];
  // One copy for the whole device. A device that already has its own keeps it.
  const SHARED={settings:'farbklecks.settings.v2',towers:'waldpost.stone-towers'};
  function keys(child,development){
    const young=child==='child2',space=(development?'development.':'')+(young?'child2.':'');
    return {journey:'farbtupf.friends.'+space+'v1',log:'farbtupf.friends.'+space+'v1.log',rounds:'farbtupf.puzzles.'+space+'v1',ratings:'farbtupf.ratings.'+space+'v1',choices:'farbtupf.'+(young?'kindergarten.':'raetsel.')+space+'v1'};
  }
  const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v),parse=raw=>{try{return JSON.parse(raw);}catch{return undefined;}};
  const quantity=n=>Number.isSafeInteger(n)&&n>=0;
  // decodeLog: PlayLog.decode, so a log that the game could not read is noticed before anything is replaced.
  const fits={
    journey:v=>object(v),ratings:v=>object(v)&&v.version===1,rounds:v=>object(v)&&v.version===1,choices:v=>object(v),
    log:(v,decodeLog)=>{if(!object(v)||!Array.isArray(v.events))return false;if(v.version!==3)return true;if(!Array.isArray(v.keys))return false;try{decodeLog?.(v);return true;}catch{return false;}}
  };
  function collect(storage,{now=Date.now(),version=''}={}){
    const file={format:FORMAT,schema:SCHEMA,appName:'Waldpost',appVersion:version,savedAt:new Date(now).toISOString(),
      about:'Backup and play log of both children in one file. child = school child, child2 = kindergarten child. Load it in the game under Eltern > App > Sicherung. log is stored compactly; tools/play-log-file.cjs in the Waldpost repository makes it readable. ratings are the real ones of the game: child = her rating per puzzle (r) with the number of answers (n), items = per task, subject = per skill.',
      children:{},shared:{}},unreadable=[];
    for(const child of CHILDREN){
      const at=keys(child,false),saved={};
      for(const part of PARTS){
        const raw=storage.getItem(at[part]);if(raw===null)continue;
        let value=parse(raw);
        // The game itself falls back to the copy it kept of the journey before the last change.
        if(part==='journey'&&!fits.journey(value))value=parse(storage.getItem(at.journey+'.backup'));
        if(fits[part](value))saved[part]=value;else unreadable.push(child+'.'+part);
      }
      if(Object.keys(saved).length)file.children[child]=saved;
    }
    for(const [name,key]of Object.entries(SHARED)){const value=parse(storage.getItem(key));if(value&&typeof value==='object')file.shared[name]=value;}
    return {file,unreadable};
  }
  // {file} or {error} (German, shown to the adult). checkJourney(raw): can this version of the game continue it?
  function read(text,{checkJourney=()=>true,decodeLog}={}){
    if(typeof text!=='string'||text.length>MAX)return {error:'Diese Datei ist zu gross für eine Sicherung.'};
    const file=parse(text);
    if(object(file)&&file.format==='farbtupf-play-log')return {error:'Das ist ein altes Spielprotokoll ohne Spielstand. Es kann nicht geladen werden.'};
    if(!object(file)||file.format!==FORMAT)return {error:'Diese Datei ist keine Waldpost-Sicherung oder nicht vollständig.'};
    if(!(file.schema<=SCHEMA))return {error:'Diese Sicherung stammt aus einer neueren Version. Bitte zuerst das Spiel aktualisieren.'};
    const broken={error:'Diese Sicherung ist beschädigt. Es wurde nichts verändert.'};
    if(!object(file.children)||Number.isNaN(Date.parse(file.savedAt)))return broken;
    const found=CHILDREN.filter(c=>file.children[c]!==undefined);
    if(!found.length)return {error:'Diese Sicherung enthält keinen Spielstand.'};
    for(const child of found){
      const saved=file.children[child];if(!object(saved)||!object(saved.journey))return broken;
      for(const part of PARTS)if(saved[part]!==undefined&&!fits[part](saved[part],decodeLog))return broken;
      if(!checkJourney(JSON.stringify(saved.journey)))return broken;
    }
    return {file};
  }
  // The storage entries that loading writes: {key: text, or null for a part to remove}. A part missing in the file is
  // removed, so no newer rating or round mixes with the older journey.
  function entries(storage,file,children,development,small=text=>text){
    const out={};
    for(const child of children){
      const at=keys(child,development),saved=file.children[child];
      // The test games never read or write a log, and a second copy of it does not fit into Safari's 5 MB.
      for(const part of PARTS)out[at[part]]=saved[part]===undefined||development&&part==='log'?null:small(JSON.stringify(saved[part]));
      out[at.journey+'.backup']=null;
    }
    if(!development)for(const [name,key]of Object.entries(SHARED))if(storage.getItem(key)===null&&object(file.shared)&&file.shared[name]&&typeof file.shared[name]==='object')out[key]=JSON.stringify(file.shared[name]);
    return out;
  }
  const present=(storage,names)=>Object.fromEntries(names.map(k=>[k,storage.getItem(k)]));
  // All or nothing.
  function write(storage,next){
    const before=present(storage,Object.keys(next));
    const put=map=>{for(const k of Object.keys(map))storage.removeItem(k);for(const [k,v]of Object.entries(map))if(v!==null)storage.setItem(k,v);};
    try{put(next);return true;}catch{try{put(before);}catch{/* what was there fitted before */}return false;}
  }
  // For the adult's choice: letters delivered so far and when she last played, or null without a saved game.
  function about(journey,log){
    if(!object(journey))return null;
    let last=null;
    if(Array.isArray(log?.events)&&log.events.length)last=log.version===3?log.events.reduce((t,row)=>t+(Number(row?.[0])||0),0):log.events.at(-1)?.timestamp;
    return {letters:quantity(journey.mail?.completed)?journey.mail.completed:0,last:Number.isFinite(last)?last:null};
  }
  const newer=(here,there)=>!!here&&(here.letters>there.letters||(here.last||0)>(there.last||0)+60000);
  const api={FORMAT,CHILDREN,PARTS,keys,collect,read,entries,present,write,about,newer};
  if(typeof module!=='undefined'){module.exports=api;return;}

  const FK=root.FK=root.FK||{},development=()=>FK.DEV_SITE===true||new URLSearchParams(location.search).get('dev')==='1';
  const undoKey=()=>'before-loading'+(development()?'.development':'');
  const day=now=>{const d=new Date(now),two=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate());};
  const checkJourney=raw=>{
    const memory=new Map([['farbtupf.friends.v1',raw]]);
    try{return !root.FriendsState.create({storage:{getItem:k=>memory.get(k)??null,setItem(){},removeItem(){}},content:root.FriendsContent,loggingEnabled:()=>false}).blocked;}catch{return false;}
  };
  // Keeps what is there now, replaces it and starts the page anew. Resolves only when that failed, with an error text.
  async function replace(next){
    FK.friends?.flushLog?.();
    const kept={at:Date.now(),entries:present(localStorage,Object.keys(next))};
    if(Object.values(kept.entries).some(v=>v!==null))
      try{await FK.store.put(undoKey(),kept);}catch{return 'Der jetzige Spielstand kann nicht aufbewahrt werden. Es wurde nichts verändert.';}
    if(!write(localStorage,next))return 'Der Browser gibt der App dafür nicht genug Platz. Am Speicher des Geräts liegt es nicht. Es wurde nichts verändert.';
    // The page still holds the old game; from now on it must not save it over the new one.
    FK.friends?.close?.();
    try{sessionStorage.setItem(LOADED,'1');}catch{/* only the message is missing */}
    if(!development())FK.player?.choose?.(null);
    const url=new URL(location.href);url.searchParams.delete('player');url.searchParams.delete('screen');
    if(url.href===location.href)location.reload();else location.replace(url.href);
    return new Promise(()=>{});
  }
  FK.backup={
    CHILDREN,about,newer,
    last(){try{return localStorage.getItem(LAST);}catch{return null;}},
    // Resolves to {state:'saved'|'cancelled'|'failed', text}.
    async save(){
      let made;try{FK.friends?.flushLog?.();made=collect(localStorage,{version:(FK.DEV_SITE?FK.DEV_VERSION:FK.VERSION)||''});}catch{return {state:'failed',text:'Der Speicher kann nicht gelesen werden.'};}
      const {file,unreadable}=made;
      if(!Object.keys(file.children).length)return {state:'failed',text:'Es gibt noch keinen Spielstand zum Sichern.'};
      const name='waldpost-spielstand-'+day(file.savedAt)+'.json',blob=new Blob([JSON.stringify(file)],{type:'application/json'});
      const download=()=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
      // On a tablet or phone the share sheet offers «In Dateien sichern» and sending it; elsewhere the file is downloaded.
      let sheet=null;try{const f=new File([blob],name,{type:blob.type});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))sheet=f;}catch{/* download */}
      if(sheet)try{await navigator.share({files:[sheet]});}catch(e){if(e?.name==='AbortError')return {state:'cancelled',text:''};download();}
      else download();
      try{localStorage.setItem(LAST,file.savedAt);}catch{/* the file itself is saved */}
      return {state:'saved',text:unreadable.length?'Die Datei ist erstellt, aber ein Teil des Spielstands war nicht lesbar und fehlt darin.':'Die Datei ist erstellt.'};
    },
    check:text=>read(text,{checkJourney,decodeLog:root.PlayLog.decode}),
    // What this version of the game holds now for a child; loading would replace it.
    here(child){const at=keys(child,development());try{return about(parse(localStorage.getItem(at.journey)),parse(localStorage.getItem(at.log)));}catch{return null;}},
    load:(file,children)=>replace(entries(localStorage,file,children,development(),FK.smallText)),
    // The time of the last loading that can be taken back, or null.
    async undoable(){try{return (await FK.store.get(undoKey()))?.at||null;}catch{return null;}},
    async undo(){const kept=await FK.store.get(undoKey()).catch(()=>null);return kept?replace(kept.entries):'Der frühere Spielstand ist nicht mehr da.';},
    // Once after a loading (js/app.js).
    announce(){try{if(sessionStorage.getItem(LOADED)){sessionStorage.removeItem(LOADED);FK.ui.toast('Der Spielstand ist geladen.',6000);}}catch{/* no message */}}
  };
})(typeof window!=='undefined'?window:globalThis);
