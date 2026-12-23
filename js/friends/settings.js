/* All settings entry points share this screen, including parent-controlled letter sessions. */
(function(){
  'use strict';
  const FK=window.FK,h=FK.h;
  let body,fallback,updateStatus,updateButton;
  function showUpdate(){
    if(!updateStatus)return;
    const s=FK.updates?.get()||{status:'idle',message:''};
    updateStatus.textContent=s.message;
    updateButton.disabled=['checking','downloading','reloading'].includes(s.status);
  }
  function state(){
    if(FK.friends)return FK.friends;if(fallback)return fallback;
    let storage;try{storage=window.localStorage;}catch{storage={getItem(){throw new Error('storage blocked');},setItem(){throw new Error('storage blocked');},removeItem(){}};}
    return fallback=window.FriendsState.create({storage,content:window.FriendsContent});
  }
  function download(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));h('a',{href:url,download:name}).click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function toggle(label,checked,onChange){const input=h('input',{type:'checkbox','aria-label':label});input.checked=checked;input.addEventListener('change',()=>onChange(input));return h('label',{class:'ff-setting-toggle'},h('span',{text:label}),input);}
  const heading=(title,description)=>h('div',{class:'setting-head'},h('h2',{text:title}),description?h('p',{text:description}):null);
  FK.screen('audio-credits',{
    build(root){
      root.classList.add('ff-settings-screen');
      const cards=h('div',{class:'ff-settings-body'},document.getElementById('audio-credits-content').content.cloneNode(true));
      root.append(FK.ui.topbar({title:'Tonaufnahmen und Lizenzen',stars:false}),h('div',{class:'scroll'},cards));
    }
  });
  // Lernstand: per skill and Rätsel what she can do (Lernweg, js/friends/lernweg.js), from the rating system.
  function ratingCard(){
    const R=FK.puzzleRating,L=FK.puzzleLevels,W=FK.lernweg,lib=FK.friendsLibrary;if(!R||!L||!W||!lib)return null;R.seed();
    const card=h('section',{class:'setting-card ff-rating-settings'},heading('Lernstand',"Was sie kann. Das Rating-System wählt jede Aufgabe so, dass etwa drei von vier gelingen. «Kann» heisst: gelingt drei von vier Mal."));
    const games=lib.catalogue().filter(g=>R.has(g.id));
    for(const [subject,title]of Object.entries(L.SUBJECTS)){
      const rows=games.filter(g=>L.subject(g.id)===subject).sort((a,b)=>FK.puzzleLevels.order(a.id,b.id)).map(g=>({g,r:R.summary(g.id)})).filter(x=>x.r.played>0).map(x=>({...x,w:W.where(x.g.id,x.r.rating,R.played(x.g.id))})).filter(x=>x.w);
      if(!rows.length)continue;
      card.append(h('h3',{class:'ff-rating-subject',text:title}),h('ul',{class:'ff-rating-list'},...rows.map(({g,r,w})=>{
        const used=r.exhausted||r.above&&!w.next,first=W.where(g.id,-99).next||W.where(g.id,-99).can;
        const note=used?'Alles gekonnt: braucht schwerere Aufgaben':w.next?'Als Nächstes: '+w.next.text:'';
        return h('li',{class:used?'is-exhausted':''},h('span',{class:'ff-rating-name',text:g.title}),
          h('b',{text:w.can?'kann: '+w.can.text:'übt: '+first.text}),
          note?h('small',{class:'ff-rating-next',text:note}):null,
          h('small',{text:r.played+(r.played===1?' Aufgabe gespielt':' Aufgaben gespielt')+(w.can&&w.can.time?' · typisch '+w.can.time:'')+(w.reference&&!/Gedächtnis/.test(w.reference)?' · Lehrplan 21: '+w.reference:'')}));})));
    }
    if(card.children.length===1)card.append(h('p',{class:'ff-setting-note',text:'Noch keine Rätsel gespielt.'}));
    return card;
  }
  // The kindergarten child's Rätsel (owner, 23 Dec 2026): a recommendation when she seems ready, and a switch for each.
  function kindergartenCards(){
    const K=FK.player?.young?.()&&FK.kindergarten,lib=FK.friendsLibrary;if(!K||!lib)return [];
    const box=h('section',{class:'setting-card ff-recommend-settings'}),list=h('section',{class:'setting-card ff-choice-settings'}),games=lib.catalogue().filter(g=>K.has(g.id)&&(!FK.puzzleReview||FK.puzzleReview.ready(g.id)));
    const status=h('p',{class:'ff-setting-note',role:'status','aria-live':'polite'}),failed='Die Auswahl konnte nicht gespeichert werden.';
    function showBox(){
      const r=K.recommend(),g=r&&games.find(g=>g.id===r.id);box.hidden=!g;box.replaceChildren();if(!g)return;
      const answer=(done,text)=>{status.textContent=done?text:failed;showBox();showList();list.scrollIntoView({block:'nearest'});};
      box.append(heading('Neues Rätsel empfohlen','Es kommt erst in die Briefe, wenn du es aufnimmst.'),h('div',{class:'ff-recommend'},lib.portrait(g.host),
        h('div',{},h('b',{text:g.title}),h('p',{text:'Das gelingt schon meistens: '+r.because.map(t=>'«'+t+'»').join(' und ')+'.'}),h('p',{text:'Das neue Rätsel beginnt mit «'+r.starts+'».'})),
        h('div',{class:'setting-buttons'},FK.ui.btn({label:'In die Briefe aufnehmen',onClick:()=>answer(K.pick(g.id,true),'«'+g.title+'» kommt jetzt in die Briefe.')}),
          FK.ui.btn({label:'Später wieder fragen',onClick:()=>answer(K.later(g.id),'Die Empfehlung kommt frühestens nach zehn Briefen wieder.')}))));
    }
    function showList(){
      list.replaceChildren(heading('Rätsel in den Briefen','Jedes Rätsel beginnt mit den leichtesten Aufgaben. Der Lernstand bleibt, auch wenn ein Rätsel ausgeschaltet ist.'),
        ...games.map(g=>{const row=toggle(g.title,K.picked(g.id),input=>{
          const on=input.checked;
          status.textContent=K.pick(g.id,on)?'«'+g.title+'» ist '+(on?'eingeschaltet.':'ausgeschaltet.'):on?failed:'Es braucht Rätsel bei mindestens drei Freunden.';
          input.checked=K.picked(g.id);showBox();
        });row.dataset.puzzle=g.id;if(['friends-bird','syllable'].includes(g.id))row.firstChild.append(h('small',{text:'Jemand liest die Wörter vor.'}));return row;}),status);
    }
    showBox();showList();return [box,list];
  }
  FK.screen('settings',{
    build(root){root.classList.add('ff-settings-screen');body=h('div',{class:'ff-settings-body'});root.append(FK.ui.topbar({title:'Einstellungen',stars:false}),h('div',{class:'scroll'},body));FK.on('updates',showUpdate);},
    enter(){
      const s=state();body.replaceChildren();
      const sounds=h('section',{class:'setting-card'},heading('Klänge im Wald','Vögel, Blätter und Bach begleiten das Spiel.'));
      for(const [name,label]of [['ambience','Waldgeräusche']])sounds.append(toggle(label,s.get().settings[name],input=>{if(!s.setting(name,input.checked))input.checked=s.get().settings[name];FK.emit('friends-audio');}));
      sounds.append(toggle('Spielklänge',FK.settings.get('sound')!==false,input=>FK.settings.set('sound',input.checked)));
      sounds.append(FK.ui.btn({label:'Tonaufnahmen und Lizenzen',onClick:()=>FK.go('audio-credits')}));
      // Letters per journey: a slider from 1 to 10 (a journey saved with more keeps its own limit until changed).
      const count=h('input',{type:'range',min:1,max:10,step:1,value:Math.min(10,s.get().settings.letterLimit),'aria-label':'Anzahl Briefe',class:'ff-letter-slider'}),countValue=h('output',{class:'ff-letter-count','aria-hidden':'true',text:String(count.value)});
      const sessionStatus=h('p',{class:'ff-letter-session-status',role:'status','aria-live':'polite'});
      const showSession=()=>{const m=s.mail();sessionStatus.textContent=s.error||('Diese Reise: '+m.session.completed+' von '+m.session.limit+' Briefen'+(m.phase==='finished'?' · beendet.':'.'));};
      // The painted fill follows the knob centre, whatever the browser draws natively.
      const fill=()=>count.style.setProperty('--fill',String((Number(count.value)-1)/9));fill();
      count.addEventListener('input',()=>{fill();countValue.textContent=count.value;count.setAttribute('aria-valuetext',count.value+(count.value==='1'?' Brief':' Briefe'));});
      count.addEventListener('change',()=>{fill();const value=Number(count.value);countValue.textContent=count.value;if(!s.setLetterLimit(value))sessionStatus.textContent=s.error||'Bitte 1 bis 10 Briefe wählen.';else showSession();});
      const begin=FK.ui.btn({label:'Neue Briefreise starten',onClick:async()=>{const value=Number(count.value);if(!Number.isInteger(value)||value<1||value>10)return;if(!FK.friendsStartSession)await import('./game.js');if(!FK.friendsStartSession(value))showSession();}});
      const letters=h('section',{class:'setting-card ff-letter-settings'},heading('Briefe pro Spielrunde'),h('label',{class:'ff-letter-range'},h('span',{text:'Anzahl Briefe (1–10)'}),h('span',{class:'ff-letter-slider-row'},h('small',{text:'1'}),count,h('small',{text:'10'}),countValue)),begin,sessionStatus,h('p',{class:'ff-setting-note',text:'Ein Brief ist ein Rätsel mit fünf Aufgaben. Danach geht der Fuchs in seinen Bau schlafen. Die Auswahl gilt für die nächste Briefreise. Eine begonnene Reise behält ihr Limit. Eine neue Reise beginnt immer im Bau; nach dem Schlafen können nur Erwachsene neu starten.'}));showSession();
      const logStatus=h('p',{class:'ff-log-status',role:'status','aria-live':'polite'});
      const P=FK.player,who=P?P.id():'child';
      const showLog=()=>{const log=s.logStatus;logStatus.textContent=(log.enabled?'':who==='guest'?'Gast: es wird kein Spielprotokoll geführt. ':'Entwicklung: Spielprotokoll pausiert. ')+(log.error||(log.events+' Ereignisse auf diesem Gerät.'+(log.droppedPuzzleEvents?' Ältere Rätseldaten wurden gekürzt.':log.droppedWorldEvents||log.summarizedMovementEvents?' Ältere Wege im Wald wurden zusammengefasst.':log.truncated?' Einträge älter als 45 Tage wurden entfernt.':'')));};
      const records=h('section',{class:'setting-card ff-data-settings'},heading('Spielprotokoll'),h('p',{text:'Aufgaben, Antworten, Versuche, aktive Bearbeitungszeiten und Wege helfen, Ablauf und Schwierigkeit zu verbessern. Das Protokoll bleibt auf diesem Gerät. Keine Namen, Bilder, Tonaufnahmen oder automatischen Uploads.'}),
        logStatus,h('p',{class:'ff-setting-note',text:'Der JSON-Export enthält Aufgabenbeschreibungen und Zusammenfassungen für eine KI-Auswertung. Aufbewahrung: bis zu 45 Tage. Wird der Speicher knapp, werden zuerst ältere Wege im Wald zusammengefasst und gekürzt; Rätseldaten werden zuletzt gekürzt.'}),h('div',{class:'setting-buttons'},
        FK.ui.btn({label:'Protokoll für KI exportieren',onClick:()=>{download('waldpost-spielprotokoll-'+(who==='child2'?'kindergarten-':'')+new Date().toISOString().slice(0,10)+'.json',s.exportLog());showLog();}}),
        FK.ui.btn({label:'Protokoll löschen',onClick:async()=>{if(await FK.ui.confirm('Lokales Spielprotokoll löschen?','Protokoll löschen','Behalten',{danger:true})){s.clearLog();showLog();}}})),
        h('p',{class:'ff-setting-note',text:"Das Löschen betrifft nur das Protokoll. Briefreise, Aufgaben, Einstellungen und Rätsel-Freigaben bleiben erhalten."}));showLog();
      // Who is playing (js/core/player.js): the child's name for the start screen, a fresh guest game, back to «Wer spielt?».
      const players=h('section',{class:'setting-card ff-player-settings'},heading('Spieler',who==='guest'?'Gerade spielt ein Gast: eigener Spielstand, kein Spielprotokoll.':who==='dev'?'Gerade ist die Entwicklung offen: Rätsel-Prüfung, eigener Spielstand, kein Spielprotokoll.':who==='child2'?'Gerade spielt '+(P.name('child2')||'das Kindergartenkind')+': eigener Spielstand, eigenes Spielprotokoll und Rätsel ohne Lesen.':'Gerade spielt '+(P?.name()||'das Kind')+'.'));
      let playerNames=null;
      if(P&&!FK.DEV_SITE){
        const nameStatus=h('p',{class:'ff-setting-note',role:'status','aria-live':'polite'});
        const nameField=(id,label,placeholder)=>{
          const name=h('input',{type:'text',class:'ff-player-name','data-player-name':id,maxlength:24,autocomplete:'off',autocapitalize:'words',spellcheck:'false',value:P.name(id),placeholder});
          name.addEventListener('change',()=>{nameStatus.textContent=P.setName(name.value,id)?'Gespeichert: «'+P.label(id)+'» auf dem Startbildschirm.':'Der Name konnte nicht gespeichert werden.';name.value=P.name(id);});
          return h('label',{class:'ff-letter-range ff-player-name-field'},h('span',{text:label}),name);
        };
        // Names are typed once: folded away as soon as every child has one, open while one is missing.
        const names=h('details',{class:'ff-player-names'},h('summary',{text:'Namen der Kinder'}),nameField('child','Name des Kindes auf dem Startbildschirm','Kind'),...(P.kindergarten?[nameField('child2','Name des Kindergartenkindes auf dem Startbildschirm','Kind 2'),h('p',{class:'ff-setting-note',text:'Die Namen bleiben nur auf diesem Gerät. Das Kindergartenkind bekommt nur Rätsel, die ohne Lesen gehen. Jedes fängt mit den leichtesten Aufgaben an. Es hat einen eigenen Spielstand.'})]:[h('p',{class:'ff-setting-note',text:'Der Name bleibt nur auf diesem Gerät.'})]),nameStatus);
        names.open=!P.name('child')||P.kindergarten&&!P.name('child2');playerNames=names;
      }
      const playerButtons=h('div',{class:'setting-buttons'});
      if(who==='guest')playerButtons.append(FK.ui.btn({label:'Gast neu starten',onClick:async()=>{if(await FK.ui.confirm('Das Spiel des Gastes neu beginnen?','Neu starten','Behalten',{danger:true})){FK.friends?.flushLog?.();P.resetGuest();location.reload();}}}));
      // The development copy has no player cards: an adult tries the kindergarten game here, with its own development save.
      if(P&&FK.DEV_SITE)playerButtons.append(FK.ui.btn({label:P.young()?'Zurück zu allen Rätseln':'Als Kindergartenkind ausprobieren',onClick:()=>{FK.friends?.flushLog?.();P.tryYoung(!P.young());}}));
      if(P&&FK.DEV_SITE&&P.young())playerButtons.append(FK.ui.btn({label:'Kindergarten-Test neu starten',onClick:async()=>{if(await FK.ui.confirm('Das Testspiel des Kindergartenkindes neu beginnen?','Neu starten','Behalten',{danger:true})){FK.friends?.flushLog?.();P.resetYoungTest();location.reload();}}}));
      // Until her own card comes with version 12, the children's version opens her game in the development copy.
      let tryNote=null;
      if(P&&FK.CHANNEL==='main'&&!P.kindergarten){
        tryNote=h('p',{class:'ff-setting-note ff-try-young',role:'status','aria-live':'polite',text:'Das Kindergartenkind kommt mit Version 12. Sein Spiel lässt sich schon in der Entwicklung ausprobieren, mit eigenem Spielstand und ohne Spielprotokoll.'});
        playerButtons.append(FK.ui.btn({label:'Als Kindergartenkind ausprobieren',onClick:async()=>{const message=await FK.playLog.setDevelopment(true,{young:true});if(message)tryNote.textContent=message;}}));
      }
      if(P)playerButtons.append(FK.ui.btn({label:'Spieler wechseln',onClick:()=>P.change()}));
      if(tryNote)players.append(tryNote);
      players.append(playerButtons);if(playerNames)players.append(playerNames);
      updateButton=FK.ui.btn({label:'Nach Updates suchen',onClick:()=>FK.updates.check()});
      updateStatus=h('p',{class:'ff-update-status',role:'status','aria-live':'polite'});
      const updates=h('section',{class:'setting-card ff-update-settings'},heading('App-Version'),h('p',{class:'ff-settings-version',text:FK.APP_NAME+' '+FK.VERSION+(FK.CHANNEL==='main'?'':' · Entwicklung '+FK.DEV_VERSION)}),updateButton,updateStatus);
      // The children's version has no review function: it shows the Rätsel released with it (Rätsel-Galerie only).
      const reviewing=FK.CHANNEL!=='main';
      const review=h('section',{class:'setting-card ff-puzzle-review-settings'},heading(reviewing?"Rätsel-Galerie und Rätsel-Prüfung":"Rätsel-Galerie"),h('p',{text:reviewing?"Galerie: freigegebene Rätsel nach Freund ansehen und eine Runde mit fünf Aufgaben spielen. Prüfung: jede Aufgabe vor dem Spielen prüfen und freigeben. Kinder rätseln nur beim Freund auf ihrem Brief.":"Freigegebene Rätsel nach Freund ansehen und eine Runde mit fünf Aufgaben spielen. Kinder rätseln nur beim Freund auf ihrem Brief. Geprüft und freigegeben wird in der Entwicklerversion."}),h('div',{class:'setting-buttons'},FK.ui.btn({label:"Rätsel-Galerie",onClick:()=>FK.puzzleReview.openGallery()}),...(reviewing?[FK.ui.btn({label:"Rätsel-Prüfung",onClick:()=>FK.puzzleReview.open()})]:[])));
      // Release review R-1: without any released Rätsel (usually the review data could not be loaded) the den has no letter.
      if(FK.puzzleReview&&!FK.friendsLibrary?.catalogue().some(g=>FK.puzzleReview.ready(g.id)))review.append(h('p',{class:'ff-setting-note ff-review-missing',role:'status',text:reviewing?"Noch ist kein Rätsel freigegeben, deshalb liegt kein Brief im Fuchsbau. Meist fehlen die Prüfdaten: Bitte das Gerät mit dem Internet verbinden. Sobald die Freigaben geladen sind, kommt der Brief.":"Diese Version enthält kein freigegebenes Rätsel, deshalb liegt kein Brief im Fuchsbau."}));
      // The rating system (js/friends/puzzle-rating.js): what she solves three times in four, per Lernpfad and Rätsel.
      const rating=ratingCard();
      // Most used first (owner, 23 Dec 2026): the number of letters and the restart.
      body.append(letters,players,sounds,review,...kindergartenCards(),...(rating?[rating]:[]),records,updates);showUpdate();
    },
    leave(){FK.adult?.unlock();}
  });
  // The minute without a new calculation starts when the adult leaves Settings, also when a button there reloads the page
  // or opens the other copy (js/core/adult.js).
  window.addEventListener('pagehide',()=>{if(FK.current?.()==='settings')FK.adult?.unlock();});
})();
