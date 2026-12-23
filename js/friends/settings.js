/* The parents' area behind the code (owner, 23 Dec 2026): Neue Runde, Lernstand, Rätsel and App, for either child
   without changing who plays. Children never get here, so this is the only place to start a round, to switch Rätsel on
   or off and to open the development copy. The screen keeps its old id «settings».
   In the development copy the rounds and the switches belong to the children's test games; only the Lernstand and the
   play log show the real ones, read only. */
(function(){
  'use strict';
  const FK=window.FK,h=FK.h,P=FK.player;
  const TABS={runde:['Neue Runde','Runde'],stand:['Lernstand','Stand'],raetsel:['Rätsel','Rätsel'],app:['App','App']};
  let root,bar,rail,main,tab='runde',child='child',count=3,opened=null,handedOver=false;
  const btn=(label,onClick,cls='')=>FK.ui.btn({label,onClick,cls});
  const note=text=>h('p',{class:'pa-note',text});
  const said=()=>h('p',{class:'pa-status',role:'status','aria-live':'polite'});
  const briefe=(n,after='Briefe')=>n+' '+(n===1?'Brief':after);
  function toggle(label,checked,onChange){const input=h('input',{type:'checkbox','aria-label':label});input.checked=checked;input.addEventListener('change',()=>onChange(input));return h('label',{class:'ff-setting-toggle'},h('span',{},h('b',{text:label})),input);}
  const row=(label,...controls)=>h('div',{class:'pa-row'},h('span',{text:label}),...controls);
  const children=()=>['child',...(P.kindergarten?['child2']:[]),...(P.who()==='guest'?['guest']:[])];
  function download(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));h('a',{href:url,download:name}).click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

  /* ---------- Neue Runde ---------- */
  function begin(status){
    // The device goes to the child now, so the next way in asks for the code again. An adult testing in the development copy keeps the minute.
    handedOver=!FK.playLog?.development?.();if(handedOver)FK.adult?.lock();
    if(P.play(child,{letters:count})===false){handedOver=false;status.textContent=FK.friends?.error||'Die Runde konnte nicht gestartet werden.';}
  }
  function runde(){
    const m=P.letters(child),running=!!m&&m.completed<m.limit&&(m.completed>0||m.phase!=='den-letter'),who=child==='guest'?'den Gast':P.label(child),status=said();
    const start=btn('Runde starten',()=>begin(status),'btn-go pa-start');
    const numbers=h('div',{class:'pa-numbers',role:'group','aria-label':'Anzahl Briefe'},...Array.from({length:10},(_,i)=>h('button',{type:'button',class:'pa-number','data-letters':i+1,text:String(i+1),onclick:()=>{count=i+1;show();}})));
    function show(){
      numbers.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.letters)===count)));
      const label=(running?'Neu beginnen':'Runde starten')+' mit '+briefe(count,'Briefen');start.querySelector('.lbl').textContent=label;start.setAttribute('aria-label',label);
    }
    show();
    const guest=child!=='guest'?null:btn('Spielstand des Gastes löschen',async()=>{if(!await FK.ui.confirm('Das Spiel des Gastes ganz neu beginnen?','Löschen','Behalten',{danger:true}))return;FK.friends?.flushLog?.();P.resetGuest();P.choose('guest');location.reload();});
    return [h('h2',{text:'Neue Runde für '+who}),
      h('p',{class:'pa-round',text:!m?'Noch keine Runde gespielt.':m.completed>=m.limit?'Die letzte Runde ist fertig: '+briefe(m.limit)+' geschafft.':running?'Die Runde läuft noch: '+m.completed+' von '+briefe(m.limit,'Briefen')+' geschafft.':'Eine Runde mit '+briefe(m.limit,'Briefen')+' wartet schon.'}),
      h('h3',{text:'Wie viele Briefe?'}),numbers,start,status,
      note((running?'Die laufende Runde endet dann. Der Lernstand bleibt. ':'')+'Ein Brief ist ein Rätsel mit fünf Aufgaben. Mit dem Start ist der Elternbereich wieder gesperrt.'),guest];
  }

  /* ---------- Lernstand ---------- */
  const portrait=g=>FK.friendsLibrary.portrait(g.host);
  const seconds=r=>r.ms===null?'':'etwa '+Math.max(1,Math.round(r.ms/1000))+' Sekunden pro Aufgabe';
  const missed=r=>r.missed.slice(0,3).map(m=>h('span',{text:m.text+(m.chosen?': '+m.chosen:'')}));
  const dots=r=>h('span',{class:'pa-dots'+(r.hard?' is-hard':''),role:'img','aria-label':r.right+' von '+r.last.length+' auf Anhieb'},...r.last.map(ok=>h('i',{class:ok?'is-right':''})));
  function stand(){
    if(child==='guest')return [h('h2',{text:'Lernstand'}),h('p',{text:'Für den Gast wird nichts aufgezeichnet.'})];
    const S=FK.childStats.of(child),W=S.week,most=Math.max(1,...W.days.map(d=>d.minutes)),names=['So','Mo','Di','Mi','Do','Fr','Sa'];
    const look=r=>btn('Zusammen ansehen',()=>FK.puzzleReview.together(r.id,FK.childStats.together(child,r)));
    const out=[h('h2',{text:'Lernstand von '+P.label(child)}),FK.DEV_SITE?note('Das sind die echten Ergebnisse aus der Kinderversion. Hier werden sie nur gelesen.'):null,
      h('p',{class:'pa-week-text',text:W.minutes||W.rounds||W.letters?(W.rounds===1?'1 Runde':W.rounds+' Runden')+' fertig, '+briefe(W.letters)+' und '+(W.minutes===1?'1 Minute':W.minutes+' Minuten')+' Rätsel in den letzten sieben Tagen.':'In den letzten sieben Tagen wurde nicht gespielt.'}),
      h('div',{class:'pa-week',role:'img','aria-label':'Minuten pro Tag: '+W.days.map(d=>names[new Date(d.start).getDay()]+' '+d.minutes).join(', ')},...W.days.map(d=>h('div',{},h('span',{text:d.minutes?String(d.minutes):'–'}),h('i',{style:{height:Math.round(d.minutes/most*78)+'px'}}),h('span',{text:names[new Date(d.start).getDay()]}))))];
    if(!S.raetsel.length)return [...out,h('p',{text:'Noch keine Rätsel gespielt.'})];
    out.push(h('h3',{text:'Gerade schwer'}),...(S.hard.length?S.hard.map(r=>h('section',{class:'pa-hard','data-puzzle':r.id},portrait(r),h('div',{},h('b',{text:r.title}),
      h('span',{text:r.right+' von '+r.last.length+' auf Anhieb'+(r.ms===null?'':', '+seconds(r))+'.'}),...missed(r),FK.puzzleReview.ready(r.id)?look(r):null))):[h('p',{text:'Im Moment nichts. Mindestens sechs von zehn Aufgaben gelingen überall auf Anhieb.'})]));
    out.push(h('h3',{text:'Neu diese Woche'}),S.fresh.length?h('ul',{class:'pa-fresh'},...S.fresh.map(f=>h('li',{text:f.text}))):h('p',{text:'Noch kein neuer Schritt in den letzten sieben Tagen.'}));
    if(S.long.length)out.push(h('h3',{text:'Braucht viel Zeit'}),...S.long.map(r=>h('p',{class:'pa-long'},h('b',{text:r.title}),': '+seconds(r)+', aber meistens richtig.')));
    out.push(h('h3',{text:'Alle Rätsel'}),note('Punkte: die letzten Aufgaben, gefüllt heisst auf Anhieb gelöst. Etwa drei von vier ist normal, so wählt das Spiel die Aufgaben aus.'));
    for(const [subject,title]of Object.entries(S.subjects)){
      const list=S.raetsel.filter(r=>r.subject===subject);if(!list.length)continue;
      out.push(h('h4',{text:title}),...list.map(r=>{
        const id='pa-more-'+r.id,more=h('div',{class:'pa-more',id,hidden:opened!==r.id},
          r.done?h('p',{text:'Alles gekonnt: Hier braucht es schwerere Aufgaben.'}):r.can&&r.next?h('p',{},h('b',{text:'Als Nächstes:'}),r.next.text):null,
          h('p',{},...(r.missed.length?[h('b',{text:'Nicht auf Anhieb:'}),...missed(r)]:[r.last.length?'Von den letzten Aufgaben gelang jede auf Anhieb.':'Die Antworten sind nicht mehr im Spielprotokoll.'])));
        const line=h('button',{type:'button',class:'pa-raetsel','data-puzzle':r.id,'aria-expanded':String(opened===r.id),'aria-controls':id,onclick:()=>{const open=more.hidden;main.querySelectorAll('.pa-more').forEach(m=>{m.hidden=true;});main.querySelectorAll('.pa-raetsel').forEach(b=>b.setAttribute('aria-expanded','false'));more.hidden=!open;line.setAttribute('aria-expanded',String(open));opened=open?r.id:null;}},
          portrait(r),h('span',{class:'pa-raetsel-name'},h('b',{text:r.title}),r.hard?h('em',{class:'is-hard',text:'schwer'}):r.long?h('em',{text:'braucht Zeit'}):null),dots(r),
          h('span',{class:'pa-can',text:r.can?'Kann: '+r.can.text:r.next?'Übt: '+r.next.text:''}),h('span',{class:'pa-time',text:r.last.length<FK.childStats.ENOUGH?'erst '+(r.last.length===1?'1 Aufgabe':r.last.length+' Aufgaben'):r.ms===null?'':'etwa '+Math.max(1,Math.round(r.ms/1000))+' s'}));
        return h('div',{},line,more);
      }));
    }
    return out;
  }

  /* ---------- Rätsel ---------- */
  function raetsel(){
    const V=FK.puzzleReview,lib=FK.friendsLibrary,reviewing=FK.CHANNEL!=='main',status=said(),failed='Die Auswahl konnte nicht gespeichert werden.';
    const tools=h('div',{class:'setting-buttons'},btn('Rätsel-Galerie',()=>V.openGallery()),reviewing?btn('Rätsel-Prüfung',()=>V.open()):null);
    // Release review R-1: without any released Rätsel (usually the review data could not be loaded) the den has no letter.
    const missing=lib.catalogue().some(g=>V.ready(g.id))?null:h('p',{class:'pa-note ff-review-missing',role:'status',text:reviewing?'Noch ist kein Rätsel freigegeben, deshalb liegt kein Brief im Fuchsbau. Meist fehlen die Prüfdaten: Bitte das Gerät mit dem Internet verbinden. Sobald die Freigaben geladen sind, kommt der Brief.':'Diese Version enthält kein freigegebenes Rätsel, deshalb liegt kein Brief im Fuchsbau.'});
    const about=note('In der Galerie lässt sich jedes freigegebene Rätsel ausprobieren, ohne Spuren im Spiel.'+(reviewing?' In der Prüfung wird jede Aufgabe angesehen und freigegeben.':''));
    if(child==='guest')return [h('h2',{text:'Rätsel'}),missing,h('p',{text:'Der Gast bekommt alle Rätsel.'}),tools,about];
    const choices=FK.choices.of(child),games=lib.catalogue().filter(g=>choices.possible(g.id)&&V.ready(g.id)).sort((a,b)=>FK.puzzleLevels.order(a.id,b.id));
    const box=h('section',{class:'pa-recommend'}),list=h('section',{class:'pa-choices'});
    function showBox(){
      const r=choices.recommend(),g=r&&games.find(g=>g.id===r.id);box.hidden=!g;box.replaceChildren();if(!g)return;
      const answer=(done,text)=>{showBox();showList();status.textContent=done?text:failed;};
      box.append(lib.portrait(g.host),h('div',{},h('b',{text:'Neu empfohlen: '+g.title}),h('p',{text:'Das gelingt schon meistens: '+r.because.map(t=>'«'+t+'»').join(' und ')+'. Das neue Rätsel beginnt mit «'+r.starts+'».'}),
        h('div',{class:'setting-buttons'},btn('In die Briefe aufnehmen',()=>answer(choices.pick(g.id,true),'«'+g.title+'» kommt jetzt in die Briefe.')),btn('Später wieder fragen',()=>answer(choices.later(g.id),'Die Empfehlung kommt frühestens nach zehn Briefen wieder.')))));
    }
    function showList(){
      list.replaceChildren(...games.map(g=>{const line=toggle(g.title,choices.picked(g.id),input=>{
        const on=input.checked;
        status.textContent=choices.pick(g.id,on)?'«'+g.title+'» ist '+(on?'eingeschaltet.':'ausgeschaltet.'):on?failed:'Es braucht Rätsel bei mindestens drei Freunden.';
        input.checked=choices.picked(g.id);showBox();
      });line.dataset.puzzle=g.id;if(child==='child2'&&['friends-bird','syllable'].includes(g.id))line.firstChild.append(h('small',{text:'Jemand liest die Wörter vor.'}));return line;}));
    }
    showBox();showList();
    return [h('h2',{text:'Rätsel für '+P.label(child)}),missing,h('p',{text:'Was du ausschaltest, kommt in keinem Brief mehr vor. Der Lernstand bleibt.'}),box,h('h3',{text:'In den Briefen'}),list,status,
      child==='child2'?note('Nur Rätsel, die ohne Lesen gehen. Jedes beginnt mit den leichtesten Aufgaben.'):null,h('h3',{text:'Ausprobieren'}),tools,about];
  }

  /* ---------- App ---------- */
  // The log of the chosen child. In the development copy it is the real one: it can be exported, never cleared.
  function protocol(){
    const status=said(),own=P.who()===child&&!FK.DEV_SITE&&FK.friends;
    const recorder=()=>own?{exportData:()=>FK.friends.exportLog(),clear:()=>FK.friends.clearLog()}:
      window.PlayLog.createRecorder({storage:localStorage,key:P.key('friends',child,true)+'.log',enabled:()=>false});
    if(child==='guest')return [h('p',{text:'Für den Gast wird kein Spielprotokoll geführt.'})];
    return [row('Spielprotokoll von '+P.label(child),btn('Exportieren',()=>{try{const data=recorder().exportData();download('waldpost-spielprotokoll-'+(child==='child2'?'kindergarten-':'')+new Date().toISOString().slice(0,10)+'.json',data);status.textContent='Exportiert: '+data.events.length+' Ereignisse.';}catch{status.textContent='Das Spielprotokoll kann nicht gelesen werden.';}}),
      FK.DEV_SITE?null:btn('Löschen',async()=>{if(await FK.ui.confirm('Das Spielprotokoll von '+P.label(child)+' löschen? Der Lernstand verliert damit die letzten Aufgaben.','Protokoll löschen','Behalten',{danger:true})){recorder().clear();status.textContent='Das Spielprotokoll ist gelöscht. Spielstand und Freigaben bleiben.';}})),status,
      note('Aufgaben, Antworten und Zeiten der letzten 45 Tage, nur auf diesem Gerät. Keine Namen, nichts wird hochgeladen.')];
  }
  function app(){
    const names=said(),code=said(),dev=said();
    const name=(id,label)=>{const input=h('input',{type:'text',class:'ff-player-name','data-player-name':id,maxlength:24,autocomplete:'off',autocapitalize:'words',spellcheck:'false',value:P.name(id),placeholder:label,'aria-label':'Name von '+label});
      input.addEventListener('change',()=>{names.textContent=P.setName(input.value,id)?'Gespeichert: «'+P.label(id)+'».':'Der Name konnte nicht gespeichert werden.';input.value=P.name(id);drawBar();});return row(id==='child2'?'Name des Kindergartenkindes':'Name des Schulkindes',input);};
    const forest=FK.settings.get('ambience')??FK.friends?.audioSettings().ambience??true;
    return [h('h2',{text:'App'}),h('h3',{text:'Klänge'}),toggle('Waldgeräusche',forest,input=>{FK.settings.set('ambience',input.checked);FK.emit('friends-audio');}),toggle('Spielklänge',FK.settings.get('sound')!==false,input=>FK.settings.set('sound',input.checked)),
      h('h3',{text:'Kinder und Code'}),name('child','Kind 1'),P.kindergarten?name('child2','Kind 2'):null,names,note('Die Namen bleiben nur auf diesem Gerät.'),
      row('Code für Eltern',btn('Ändern',()=>FK.ui.newCode(()=>{code.textContent='Der neue Code gilt ab jetzt.';}))),code,
      h('h3',{text:'Version'}),FK.versions.show(),
      row(FK.DEV_SITE?'Hier läuft die Entwicklung':'Entwicklung mit Testspiel und Rätsel-Prüfung',btn(FK.DEV_SITE?'Zur Kinderversion':'Entwicklung öffnen',async()=>{dev.textContent=await FK.playLog.setDevelopment(!FK.DEV_SITE)||'';})),dev,
      FK.DEV_SITE&&P.young()?row('Testspiel des Kindergartenkindes',btn('Neu starten',async()=>{if(await FK.ui.confirm('Das Testspiel des Kindergartenkindes neu beginnen?','Neu starten','Behalten',{danger:true})){FK.friends?.flushLog?.();P.resetYoungTest();location.reload();}})):null,
      h('h3',{text:'Weiteres'}),...protocol(),row('Tonaufnahmen und Lizenzen',btn('Ansehen',()=>FK.go('audio-credits')))];
  }

  /* ---------- frame ---------- */
  const views={runde,stand,raetsel,app};
  function choose(who){child=who;count=Math.min(10,Math.max(1,P.letters(who)?.limit||3));opened=null;}
  function drawBar(){
    bar.replaceChildren(h('div',{class:'pa-children',role:'group','aria-label':'Kind'},...children().map(id=>h('button',{type:'button','data-child':id,'aria-pressed':String(id===child),onclick:()=>{choose(id);draw();}},FK.playerPicture(id),h('span',{text:P.label(id)})))),
      btn('Fertig',()=>FK.go('players'),'pa-done'));
  }
  function draw(keep=false){
    const at=keep?main.scrollTop:0;drawBar();
    rail.replaceChildren(...Object.entries(TABS).map(([id,[label,short]])=>h('button',{type:'button','data-tab':id,'aria-label':label,'aria-current':id===tab?'page':null,onclick:()=>{tab=id;opened=null;draw();}},h('span',{class:'pa-long-label',text:label}),h('span',{class:'pa-short-label',text:short}))),
      h('button',{type:'button',class:'pa-dev',onclick:async()=>{const message=await FK.playLog.setDevelopment(!FK.DEV_SITE);if(message)FK.ui.toast(message);}},h('span',{text:FK.DEV_SITE?'Kinderversion':'Entwicklung'})));
    root.dataset.tab=tab;main.replaceChildren(...views[tab]().filter(Boolean));main.scrollTop=at;
  }
  FK.screen('audio-credits',{
    build(root){
      root.classList.add('ff-settings-screen');
      const cards=h('div',{class:'ff-settings-body'},document.getElementById('audio-credits-content').content.cloneNode(true));
      root.append(FK.ui.topbar({title:'Tonaufnahmen und Lizenzen',stars:false}),h('div',{class:'scroll'},cards));
    }
  });
  FK.screen('settings',{
    build(el){
      root=el;root.classList.add('pa-screen');bar=h('header',{class:'pa-bar'});rail=h('nav',{class:'pa-rail','aria-label':'Elternbereich'});main=h('div',{class:'pa-main scroll'});
      root.append(bar,rail,main);
    },
    // {tab, child}: opened from the game. Without them it returns to where it was (from the Galerie or a round looked at together).
    enter(params={}){
      handedOver=false;
      if(params.tab){tab=params.tab;choose(children().includes(params.child)?params.child:P.who());}
      if(!children().includes(child))choose('child');
      draw(true);
    },
    leave(){if(!handedOver)FK.adult?.unlock();}
  });
  // The minute without the code starts when the adult leaves this area, also when a button here reloads the page or opens
  // the other copy (js/core/adult.js).
  window.addEventListener('pagehide',()=>{if(FK.current?.()==='settings'&&!handedOver)FK.adult?.unlock();});
})();
