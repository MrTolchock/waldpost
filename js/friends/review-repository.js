/* Durable editorial records. GitHub is authoritative; the device keeps an offline cache and an outbox. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.FK.ReviewRepository=api;
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const CONFIG={owner:'MrTolchock',repo:'waldpost',branch:'puzzle-review-data',path:'reviews.json'};
  const clone=value=>JSON.parse(JSON.stringify(value));
  const canonical=value=>Array.isArray(value)?'['+value.map(canonical).join(',')+']':value&&typeof value==='object'?'{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}':JSON.stringify(value);
  const same=(a,b)=>canonical(a??null)===canonical(b??null);
  const equivalent=(a,b)=>!!a&&!!b&&['key','revision','status','note','seen','legacyStatus'].every(key=>same(a[key],b[key]));
  const address=entry=>entry.key+'@'+entry.revision;
  const empty=()=>({format:'farbtupf-review-ledger',version:1,entries:{},history:[]});
  const isObject=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
  const validDeletedNote=v=>isObject(v)&&typeof v.key==='string'&&v.key.length<=250&&typeof v.note==='string'&&v.note.length<=4000&&typeof v.at==='string'&&Number.isFinite(Date.parse(v.at));
  function mergeDeletedNotes(...lists){
    const notes=new Map();for(const note of lists.flat()){
      if(!validDeletedNote(note))throw Error('Ungültige gelöschte Kommentare. Die lokale Sicherung bleibt erhalten.');
      const id=canonical([note.key,note.note]),old=notes.get(id);if(!old||Date.parse(note.at)>Date.parse(old.at))notes.set(id,clone(note));
    }return [...notes.values()].sort((a,b)=>canonical([a.key,a.note]).localeCompare(canonical([b.key,b.note])));
  }
  function validEntry(entry){
    return isObject(entry)&&typeof entry.key==='string'&&entry.key.length<=250&&typeof entry.revision==='string'&&entry.revision.length<=100&&
      ['pending','approved','improve'].includes(entry.status)&&typeof entry.note==='string'&&entry.note.length<=4000&&
      typeof entry.at==='string'&&Number.isFinite(Date.parse(entry.at))&&typeof entry.seen==='boolean'&&
      (entry.operation===undefined||typeof entry.operation==='string'&&entry.operation.length<=150)&&
      (entry.legacyStatus===undefined||entry.legacyStatus==='approved'&&entry.status==='pending'&&!entry.seen)&&
      (entry.status!=='approved'||entry.key.startsWith('puzzle:')||entry.seen);
  }
  function validate(ledger){
    if(!isObject(ledger)||ledger.format!=='farbtupf-review-ledger'||ledger.version!==1||!isObject(ledger.entries)||!Array.isArray(ledger.history)||
      !Object.entries(ledger.entries).every(([key,value])=>validEntry(value)&&address(value)===key)||!ledger.history.every(validEntry)||
      ledger.deletedNotes!==undefined&&(!Array.isArray(ledger.deletedNotes)||!ledger.deletedNotes.every(validDeletedNote)))throw Error('Ungültige GitHub-Prüfdaten. Die lokale Sicherung bleibt erhalten.');
    return ledger;
  }
  function merge(ledger,pending,deletedNotes=[]){
    const next=clone(validate(ledger)),conflicts={},accepted=[];
    const deleted=mergeDeletedNotes(ledger.deletedNotes||[],deletedNotes);if(deleted.length)next.deletedNotes=deleted;
    for(const [key,change]of Object.entries(pending)){
      if(!isObject(change)||!validEntry(change.entry)||address(change.entry)!==key||change.base!==null&&!validEntry(change.base))throw Error('Die lokale Warteschlange ist ungültig. Bitte die Prüfung exportieren.');
      const remote=next.entries[key]||null;
      if(equivalent(remote,change.entry)||remote?.operation&&remote.operation===change.entry.operation){accepted.push(key);continue;}
      if(!same(remote,change.base)){conflicts[key]={remote,local:change.entry};continue;}
      if(remote)next.history.push(remote);
      next.entries[key]=clone(change.entry);accepted.push(key);
    }
    return {ledger:next,conflicts,accepted};
  }
  function create({vault,catalogue,fetch:request,tokenStorage,config=CONFIG,onChange=()=>{},now=()=>new Date().toISOString(),newId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),debounce=1000,minWriteGap=10000}){
    const tokenKey='farbtupf.github-review-session.v1',baseURL='https://api.github.com/repos/'+config.owner+'/'+config.repo;
    const fileURL=baseURL+'/contents/'+config.path,rawURL='https://raw.githubusercontent.com/'+config.owner+'/'+config.repo+'/'+config.branch+'/'+config.path;
    let token='',busy=null,timer=null,stopped=false,lastPull=0,lastWrite=0,observed=null;
    let state={phase:'idle',message:'Prüfung wird von GitHub geladen.',pending:0,conflicts:{},connected:false,lastSyncedAt:null};
    try{token=tokenStorage?.getItem(tokenKey)||'';}catch{/* Reading and offline play do not need a token. */}
    const read=()=>vault.read();
    const meta=data=>isObject(data.repository)&&isObject(data.repository.base)&&isObject(data.repository.pending)?data.repository:{base:{},pending:{},checked:false,lastSyncedAt:null};
    function pendingCount(data=read()){
      const m=meta(data);return Object.keys(m.pending).length+(data.deletedNotes||[]).filter(note=>!(m.deletedNotes||[]).some(old=>old.key===note.key&&old.note===note.note&&Date.parse(old.at)>=Date.parse(note.at))).length;
    }
    function publish(phase,message,extra={}){
      const m=meta(read());state={...state,...extra,phase,message,pending:pendingCount(),connected:!!token,lastSyncedAt:m.lastSyncedAt};onChange(clone(state));return state;
    }
    function entryFor(decision,data){
      const entry={key:decision.key,revision:decision.revision,status:decision.status,note:decision.note,at:decision.at,seen:decision.key.startsWith('puzzle:')||data.seen[decision.key]===decision.revision,operation:newId()};
      if(entry.status==='approved'&&!entry.seen){entry.status='pending';entry.legacyStatus='approved';}
      return entry;
    }
    function stage(next,previous){
      next=clone(next);next.repository=clone(meta(previous));
      for(const [key,decision]of Object.entries(next.decisions))if(!same(decision,previous.decisions[key])){
        const entry=entryFor(decision,next),id=address(entry),old=next.repository.pending[id];
        // Older approvals without matching inspection evidence retain their original status as metadata.
        if(validEntry(entry))next.repository.pending[id]={base:old?old.base:next.repository.base[id]||null,entry,ancestors:old?[...(old.ancestors||[]),old.entry.operation].filter(Boolean).slice(-1000):[]};
      }
      return next;
    }
    function initialise(){
      const data=read();if(isObject(data.repository)&&isObject(data.repository.base)&&isObject(data.repository.pending))return;
      // Preserve decisions made before shared storage existed; they remain in the outbox until saved.
      const next=stage(data,{...data,decisions:{}});if(!vault.write(next))throw Error('Die lokale Prüfung konnte nicht gesichert werden.');
    }
    function currentIds(){
      const ids=new Set();for(const game of catalogue.games()){
        for(const revision of revisions(game.id))ids.add('puzzle:'+game.id+'@'+revision);
        for(const item of catalogue.iterations(game.id))for(const revision of revisions(game.id,item))ids.add(item.id+'@'+revision);
        const level=catalogue.levelRevision?.(game.id);if(level)ids.add('stufe:'+game.id+'@'+level);   // Waldpost-Stufe decision
      }return ids;
    }
    const revisions=(id,item)=>catalogue.revisions?catalogue.revisions(id,item):[item?catalogue.iterationRevision(id,item):catalogue.puzzleRevision(id)];
    // Equivalent historical revisions share a decision stream. A later rejection must beat an older approval.
    const later=(entry,old)=>Date.parse(entry.at)>Date.parse(old.at)||Date.parse(entry.at)===Date.parse(old.at)&&({approved:0,pending:1,improve:2}[entry.status]>{approved:0,pending:1,improve:2}[old.status]);
    // Previous clients could upload an explicit approval as pending when its seen mark belonged to a compatible revision.
    // A later signed-off compatible puzzle proves that the approved iteration was inspected.
    function recoverApproval(entry,entries){
      if(entry?.legacyStatus!=='approved')return entry;
      const id=entry.key.split('/')[0],signoff=revisions(id).some(revision=>{
        const proof=entries['puzzle:'+id+'@'+revision];
        return proof?.status==='approved'&&proof.seen&&Date.parse(proof.at)>=Date.parse(entry.at);
      });
      return signoff?{...entry,status:'approved',seen:true}:entry;
    }
    function apply(ledger){
      validate(ledger);observed=ledger;const data=read(),m=clone(meta(data)),next=clone(data),wanted=currentIds();
      const deleted=mergeDeletedNotes(data.deletedNotes||[],ledger.deletedNotes||[]);if(deleted.length)next.deletedNotes=deleted;
      const pending=m.pending;
      for(const [id,change]of Object.entries(pending))if(equivalent(ledger.entries[id],change.entry)||ledger.entries[id]?.operation===change.entry.operation)delete pending[id];
      for(const [id,change]of Object.entries(pending))if(ledger.entries[id]?.operation&&Array.isArray(change.ancestors)&&change.ancestors.includes(ledger.entries[id].operation))change.base=clone(ledger.entries[id]);
      const selected={};
      const entries=Object.values(ledger.entries).map(entry=>wanted.has(address(entry))?recoverApproval(entry,ledger.entries):entry);
      for(const entry of entries){
        const old=selected[entry.key],preferred=wanted.has(address(entry));
        if(!old||preferred&&!wanted.has(address(old))||preferred===wanted.has(address(old))&&later(entry,old))selected[entry.key]=entry;
      }
      // An older compatible approval must never hide a later flag or explicit withdrawal on this stable task.
      for(const entry of entries)if(entry.status!=='approved'&&later(entry,selected[entry.key]))selected[entry.key]=entry;
      for(const [key,decision]of Object.entries(data.decisions))if(m.base[key+'@'+decision.revision]&&!selected[key]&&!Object.values(pending).some(change=>change.entry.key===key))delete next.decisions[key];
      // GitHub's current record wins unless this device has an explicit unsaved edit for that revision.
      for(const [key,entry]of Object.entries(selected))next.decisions[key]={key,revision:entry.revision,status:entry.status,note:entry.note,at:entry.at};
      for(const change of Object.values(pending)){
        const entry=change.entry,key=entry.key;
        if(wanted.has(address(entry))||!selected[key]||entry.status!=='approved'&&later(entry,selected[key]))next.decisions[key]={key,revision:entry.revision,status:entry.status,note:entry.note,at:entry.at};
      }
      // Restore notes from every revision on a fresh device, even when a newer decision has no note.
      // History is read-only context; only the selected exact-revision records control release.
      const remembered=new Set(next.history.map(canonical));
      const remember=decision=>{const signature=canonical(decision);if(!remembered.has(signature)){next.history.push(clone(decision));remembered.add(signature);}};
      for(const [key,decision]of Object.entries(data.decisions))if(!same(decision,next.decisions[key]))remember(decision);
      for(const entry of [...entries,...ledger.history]){
        const decision={key:entry.key,revision:entry.revision,status:entry.status,note:entry.note,at:entry.at};
        if(entry.note.trim()&&!same(decision,next.decisions[entry.key]))remember(decision);
      }
      for(const entry of [...Object.values(selected),...Object.values(pending).map(change=>change.entry)])if(entry.seen&&next.decisions[entry.key]?.revision===entry.revision)next.seen[entry.key]=entry.revision;
      const keep=new Set([...wanted,...Object.keys(pending),...Object.values(selected).map(address)]);
      next.repository={base:Object.fromEntries(Object.entries(ledger.entries).filter(([id])=>keep.has(id))),pending,deletedNotes:clone(ledger.deletedNotes||[]),checked:true,lastSyncedAt:now()};
      if(!vault.write(next))throw Error('GitHub wurde gelesen, aber die lokale Sicherung konnte nicht gespeichert werden.');
      state.conflicts=merge(ledger,pending).conflicts;
    }
    function headers(auth=false){return {Accept:'application/vnd.github+json',...(auth?{Authorization:'Bearer '+token}:{}),'X-GitHub-Api-Version':'2022-11-28'};}
    function forgetToken(){token='';try{tokenStorage?.removeItem(tokenKey);}catch{}}
    // A single 401/403 is not proof that the token is gone: GitHub also refuses single requests (secondary limits,
    // a short outage of its token service, a branch rule). Only its own account check answering 401 ends the connection.
    async function tokenRejected(){
      try{const response=await request('https://api.github.com/user',{headers:headers(true),cache:'no-store',credentials:'omit'});return response.status===401;}
      catch{return false;}
    }
    async function json(response){
      if(!response.ok){
        const detail=await response.json().catch(()=>({}));
        if(response.status===429||response.status===403&&(/rate limit/i.test(detail.message||'')||response.headers?.get('x-ratelimit-remaining')==='0'))throw Error('GitHub benötigt eine Pause. Änderungen bleiben lokal gesichert und werden später übertragen.');
        if(response.status===401||response.status===403){const error=Error('GitHub-Verbindung prüfen: Zugriff fehlt oder ist abgelaufen. Änderungen bleiben lokal gesichert.');error.status=response.status;throw error;}
        if(response.status===404)throw Error('Die GitHub-Prüfdatei wurde nicht gefunden. Änderungen bleiben lokal gesichert.');
        throw Error('GitHub ist gerade nicht erreichbar ('+response.status+'). Änderungen bleiben lokal gesichert.');
      }return response.json();
    }
    // The data branch holds only reviews.json. When it does not exist yet, the first connected sync creates it
    // as its own history (no game code), with an empty ledger: Contents read/write is enough for this.
    async function createDataFile(){
      const post=(path,body)=>request(baseURL+path,{method:'POST',headers:{...headers(true),'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify(body)});
      const tree=await json(await post('/git/trees',{tree:[{path:config.path,mode:'100644',type:'blob',content:JSON.stringify(empty(),null,2)+'\n'}]}));
      const commit=await json(await post('/git/commits',{message:'Start the shared puzzle review file',tree:tree.sha,parents:[]}));
      const ref=await post('/git/refs',{ref:'refs/heads/'+config.branch,sha:commit.sha});
      if(ref.status===422){   // the branch exists without the file: add the file to it
        const put=await request(fileURL,{method:'PUT',headers:{...headers(true),'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify({message:'Start the shared puzzle review file',branch:config.branch,content:encode(empty())})});
        if(put.status!==422)await json(put);
      }else await json(ref);
    }
    async function load(auth=false){
      // Without a connection a missing file only means that nothing has been reviewed and shared yet.
      if(!auth){const response=await request(rawURL+'?check='+Date.now(),{cache:'no-store',credentials:'omit'});if(response.status===404)return {ledger:empty()};return {ledger:validate(await json(response))};}
      let found=await request(fileURL+'?ref='+encodeURIComponent(config.branch),{headers:headers(true),cache:'no-store',credentials:'omit'});
      if(found.status===404){await createDataFile();found=await request(fileURL+'?ref='+encodeURIComponent(config.branch),{headers:headers(true),cache:'no-store',credentials:'omit'});}
      const file=await json(found);
      // Larger files omit inline content. Read their immutable blob, never a moving branch with an older SHA.
      const blob=file.content?file:await json(await request(baseURL+'/git/blobs/'+file.sha,{headers:headers(true),cache:'no-store',credentials:'omit'}));
      const binary=globalThis.atob?globalThis.atob(blob.content.replace(/\s/g,'')):Buffer.from(blob.content,'base64').toString('binary');
      const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0)),ledger=JSON.parse(new TextDecoder().decode(bytes));
      return {ledger:validate(ledger),sha:file.sha};
    }
    function encode(value){const bytes=new TextEncoder().encode(JSON.stringify(value,null,2)+'\n');let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);return globalThis.btoa?globalThis.btoa(binary):Buffer.from(bytes).toString('base64');}
    async function run(write=false){
      if(stopped)return false;
      if(busy){await busy;if(write&&token&&pendingCount())return run(true);return true;}
      busy=(async()=>{
        let lostConnection=false,held=false;
        try{
          initialise();publish('loading',write?'Änderungen werden auf GitHub gespeichert.':'Prüfung wird von GitHub geladen.');
          for(let attempt=0;attempt<3;attempt++){
            let remote;
            try{remote=await load(!!token);}catch(error){
              if(token&&(error.status===401||error.status===403)){if(await tokenRejected()){forgetToken();lostConnection=true;}else held=true;remote=await load(false);}else throw error;
            }
            apply(remote.ledger);lastPull=Date.now();
            const pending=clone(meta(read()).pending),result=merge(remote.ledger,pending,read().deletedNotes||[]);
            if(!write||!token||held||!pendingCount())break;
            if(same(result.ledger,remote.ledger))break;
            lastWrite=Date.now();
            const response=await request(fileURL,{method:'PUT',headers:{...headers(true),'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify({message:'Update puzzle review decisions',branch:config.branch,sha:remote.sha,content:encode(result.ledger)})});
            if(response.status===409||response.status===422){if(attempt===2)throw Error('GitHub wurde gleichzeitig geändert. Bitte nochmals synchronisieren.');continue;}
            await json(response);apply(result.ledger);
            break; // Any edit made during this request already has its own durable, throttled schedule.
          }
          const count=pendingCount(),conflicts=state.conflicts;
          if(held)publish('error','GitHub hat die Anfrage gerade abgelehnt. Die Verbindung bleibt bestehen; Änderungen werden beim nächsten Synchronisieren übertragen.');
          else if(Object.keys(conflicts).length)publish('conflict','Änderungen auf einem anderen Gerät gefunden. Bitte die Entscheidung auswählen.',{conflicts});
          else if(count)publish('pending',token?'Weitere Änderungen warten auf GitHub.':'Nur lokal gesichert. Zum Speichern auf GitHub verbinden.');
          else publish('saved',lostConnection?'Prüfung geladen. GitHub zum Bearbeiten erneut verbinden.':'Auf GitHub gespeichert. Auf anderen Geräten wieder verfügbar.',{conflicts:{}});
          return true;
        }catch(error){
          if(token&&(error.status===401||error.status===403)){
            if(await tokenRejected()){forgetToken();publish('error','GitHub kennt diesen Zugriffstoken nicht mehr. Bitte einen neuen Token verbinden. Änderungen bleiben lokal gesichert.');}
            else publish('error','GitHub hat die Anfrage gerade abgelehnt. Die Verbindung bleibt bestehen; Änderungen werden beim nächsten Synchronisieren übertragen.');
            return false;
          }
          publish('error',error instanceof TypeError?'GitHub ist nicht erreichbar. Änderungen bleiben lokal gesichert und werden später übertragen.':error.message||'GitHub ist nicht erreichbar. Die lokale Sicherung bleibt erhalten.');return false;}
      })();
      try{return await busy;}finally{busy=null;}
    }
    function schedule(){
      if(stopped)return;clearTimeout(timer);
      const count=pendingCount();
      if(!count)return;
      publish('pending',token?'Lokal gesichert. Speichern auf GitHub folgt.':'Nur lokal gesichert. Zum Speichern auf GitHub verbinden.');
      if(token)timer=setTimeout(()=>run(true),Math.max(debounce,minWriteGap-(Date.now()-lastWrite)));
    }
    async function connect(value){
      const candidate=String(value).trim();if(!candidate||candidate.length>500){publish('error','Bitte einen gültigen GitHub-Zugriffstoken eingeben.');return false;}
      const old=token;token=candidate;
      try{
        const user=await json(await request('https://api.github.com/user',{headers:headers(true),credentials:'omit'}));
        if(user.login.toLowerCase()!==config.owner.toLowerCase())throw Error('Diese Prüfung gehört zum GitHub-Konto '+config.owner+'.');
        await json(await request(baseURL,{headers:headers(true),credentials:'omit'}));
        try{tokenStorage?.setItem(tokenKey,token);}catch{/* A temporary in-memory connection still works. */}
        await run(true);return !!token&&state.phase!=='error';
      }catch(error){token=old;publish('error',error.message);return false;}
    }
    function disconnect(){clearTimeout(timer);forgetToken();publish('idle','GitHub getrennt. Lesen und lokale Sicherung bleiben verfügbar.');}
    async function resolve(id,choice){
      const data=read(),m=clone(meta(data)),change=m.pending[id];if(!change)return false;
      if(choice==='remote'){delete m.pending[id];}
      else if(choice==='local'){change.base=observed?.entries[id]||null;change.entry={...change.entry,at:now(),operation:newId()};m.pending[id]=change;}
      else return false;
      const next=clone(data);next.repository=m;if(!vault.write(next))return false;
      if(observed)apply(observed);return run(true);
    }
    function confirmed(id){
      const m=meta(read()),base=observed?.entries||m.base;
      if(!m.checked&&!observed)return false;
      // One pass over the ledger, then each Aufgabe looks only at its own entries.
      const byKey=new Map();for(const entry of Object.values(base)){const list=byKey.get(entry.key);if(list)list.push(entry);else byKey.set(entry.key,[entry]);}
      const okay=(key,accepted)=>{
        let latest;for(const revision of accepted){const entry=recoverApproval(base[key+'@'+revision],base);if(entry&&(!latest||later(entry,latest)))latest=entry;}
        return latest?.status==='approved'&&latest.seen&&!(byKey.get(key)||[]).some(entry=>later(entry,latest)&&(accepted.includes(entry.revision)?recoverApproval(entry,base):entry).status!=='approved');
      };
      return read().decisions['puzzle:'+id]?.status!=='improve'&&catalogue.iterations(id).every(item=>okay(item.id,revisions(id,item)));
    }
    function refresh(){return run(!!token);}
    function resume(){if(Date.now()-lastPull>60000||pendingCount())return refresh();return Promise.resolve(true);}
    function stop(){stopped=true;clearTimeout(timer);}
    return {stage,schedule,connect,disconnect,refresh,resume,resolve,confirmed,stop,start:refresh,get state(){return clone(state);},url:'https://github.com/'+config.owner+'/'+config.repo+'/blob/'+config.branch+'/'+config.path,config:clone(config)};
  }
  return {CONFIG,create,empty,validate,merge,address};
});
