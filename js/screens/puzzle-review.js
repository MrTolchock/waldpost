/* Parent workbench. Review uses the production viewport and an isolated open-item queue. */
(function(){
  'use strict';
  const FK=window.FK,h=FK.h,C=FK.puzzleCatalogue,V=FK.puzzleReview;
  let body,backButton,selected=null,filter='all',notice='',displayedNotes='',displayedRelease='',category='alle',step=null;
  const drafts=new Map();
  // Describe the bounded practice in this puzzle; these are explanations, not curriculum quotations.
  const competences={
    'shape-match':'Das Kind erkennt Kreis, Dreieck, Quadrat und Rechteck in unterschiedlichen Lagen wieder.',
    'friends-bird':'Das Kind liest vertraute Wörter und erkennt an ihrem Klang, welche Wörter sich reimen.',
    'friends-kingfisher':'Das Kind zählt unterschiedliche Gegenstände am Bach und bestimmt ihre Anzahl bis 20.',
    'friends-frog':'Das Kind liest Tiernamen und erkennt, welches Tierbild zum gelesenen Wort gehört.',
    'friends-ibex':'Zuerst vergleicht das Kind drei Reihen mit zwei oder drei verschiedenen Waldgegenständen und ergänzt die dritte, sodass sie dieselben Dinge enthält wie die erste. Danach erkennt es wiederkehrende Gruppen aus Stein, Tanne und Blume und ergänzt ein fehlendes Bild innerhalb oder am Ende des Musters oder baut das Muster weiter.',
    'friends-badger':'Das Kind liest ein bis drei kurze Sätze und tut, was darin steht: Es legt Dinge aus dem Wald in den Korb, auf den Baumstumpf, auf die Bank, darunter oder daneben. Bei schwierigeren Aufgaben muss es selbst herausfinden, welches Ding gemeint ist oder ob eine Bedingung zutrifft.',
    count:'Das Kind legt Kastanien in Brettchen mit zehn Mulden, lässt die Eicheln liegen und liest die Menge aus vollen Zehnern und einzelnen ab. Bei den schwierigsten Aufgaben legt es eine geschriebene Zahl selbst hin.',
    balance:'Das Kind sieht, welche Seite der Waage schwerer ist, und bestimmt, wie viele Frösche dort mehr sitzen; so viele springen dann ins Wasser. Bei den schwierigeren Aufgaben hängen Zahlen an der Waage, und es legt die fehlende dazu. Die Waage zeigt immer, ob es stimmt.',
    add:'Das Kind öffnet die Baumstämme vor dem Teich: Fische schwimmen dazu oder hinaus. Es bestimmt, wie viele es danach sind. In jeder Hälfte des Teichs haben zehn Fische Platz, so sieht es die Zehn und was darüber ist.',
    pattern:'Das Kind erkennt die wiederkehrende Einheit eines Musters und setzt die Folge nach derselben Regel fort.',
    nature:'Das Kind liest einen kurzen Hinweis und findet das passende Tierbild.',
    picnic:'Das Kind verteilt Beeren einzeln auf zwei bis vier Freunde, bis alle gleich viele erhalten haben. Auf höheren Stufen liest es, wer wie viele bekommt, und verteilt danach.',
    syllable:'Das Kind liest oder hört ein vertrautes Wort, spricht es und trommelt für jede seiner ein bis fünf Silben einmal.',
    robot:'Das Kind führt das Reh Schritt für Schritt oder plant eine Folge benachbarter Schritte auf einem Raster und umgeht dabei Felsen, die den direkten Weg zum sichtbaren Ziel versperren.',
    treasure:'Das Kind merkt sich die Liste des Igels, als Dinge oder als geschriebene Wörter, und legt danach alles aus dem Kopf in den Korb. Dies ist eine ergänzende Gedächtnisübung ohne Lehrplancode.',
    neighbours:'Das Kind orientiert sich in der Zahlenfolge und bestimmt die Zahl unmittelbar vor oder nach einer gegebenen Zahl bis 100.',
    mirror:'Das Kind erkennt die Lage von Blättern zur senkrechten Spiegelachse und überträgt das Muster spiegelbildlich auf die andere Seite.',
    vowels:'Das Kind sieht ein Ding und legt sein Wort aus Buchstaben. Zuerst fehlen nur zwei Buchstaben, später legt es das ganze Wort. Bei schwierigeren Aufgaben liegen Buchstaben dabei, die nicht dazugehören, oder die Länge des Wortes ist nicht vorgegeben.',
    'read-puzzle':'Das Kind liest einzelne Silben und setzt sie in der richtigen Reihenfolge zu einem passenden Bildwort zusammen.',
    'read-word':'Das Kind liest vertraute Waldwörter und verbindet das gelesene Wort mit seiner bildlichen Bedeutung.',
    'read-leaves':'Das Kind erkennt Buchstabenfolgen in kurzen Silben und unterscheidet ähnlich aussehende Silben beim Lesen.',
    'read-colours':'Das Kind liest Farbsätze genau und verbindet Farbwörter und gegebenenfalls links/rechts mit dem passenden Bild.',
    trace:'Das Kind folgt den vorgegebenen Strichen grosser und kleiner Buchstaben und übt deren Form und Bewegungsrichtung. Freies Schreiben wird dabei nicht beurteilt.',
    'trace-numbers':'Das Kind folgt den vorgegebenen Strichen der Ziffern 0 bis 9 und verbindet die Ziffer mit einer gezeichneten Menge. Freies Schreiben wird dabei nicht beurteilt.'
  };
  const names={pending:'Offen',approved:'Freigegeben',improve:'Verbessern'};
  const btn=(label,fn)=>FK.ui.btn({label,onClick:fn});
  const statusText=s=>(s.stale?'Geändert · ':'')+names[s.status];
  // Opening the page, a puzzle or the overview always starts at the top.
  function toTop(){const reset=()=>{if(body)body.parentElement.scrollTop=0;window.scrollTo?.(0,0);};reset();requestAnimationFrame(reset);}
  async function approveAll(id){
    const p=C.puzzle(id);
    if(!await FK.ui.confirm('Alle '+V.progress(id).total+" Aufgaben von «"+p.title+'» freigeben?','Alle bestätigen','Abbrechen'))return;
    notice=V.approveAll(id)?"Alle Aufgaben von «"+p.title+'» bestätigt. '+(FK.reviewRepository?'Bitte den GitHub-Speicherstatus unten beachten.':''):(V.error||'Bestätigen fehlgeschlagen.');draw();
  }
  function message(){return h('p',{class:'review-notice',role:'status','aria-live':'polite',text:V.error||notice,hidden:!(V.error||notice)});}
  const releasedPuzzles=()=>FK.friendsLibrary.catalogue().filter(g=>V.ready(g.id)).map(g=>g.id);
  /* Lernweg (owner, 21 and 22 Dec 2026): adults read what a Rätsel practises («Plus bis 10»), never a Stufe number.
     The Rätsel are grouped by skill, so similar ones are judged side by side. The numbers stay internal starting
     values of the rating system (design/LEVELS.md); earlier «stufe:» decisions stay in the ledger. */
  const L=FK.puzzleLevels,W=FK.lernweg,OTHER='weitere';
  const subjectOf=id=>L?.subject(id)||OTHER;
  const subjects=()=>({...L?.SUBJECTS,[OTHER]:'Weitere Rätsel'});
  const stepText=(id,level)=>W?.step(id,level)||'';
  const stepsOf=id=>L?.has(id)?L.distribution(id).map(([level,count])=>({id,level,count,text:stepText(id,level)})):[];
  const plural=n=>n+(n===1?' Aufgabe':' Aufgaben');
  const easiestFirst=(a,b)=>(L?.order(a.id,b.id)||0)||a.title.localeCompare(b.title,'de-CH');
  function stepLine(id){const d=stepsOf(id);if(!d.length)return null;return h('small',{class:'review-step-line',text:d.length===1?d[0].text:'Von «'+d[0].text+'» bis «'+d.at(-1).text+'»'});}
  const openOf=(id,level)=>C.iterations(id).filter(it=>L.level(id,it)===level&&V.status(id,it.id).status!=='approved').length;
  // All steps of one skill from easy to hard; steps of equal starting difficulty stand side by side.
  function comparison(games){
    const rows=new Map();for(const g of games)for(const s of stepsOf(g.id)){if(!rows.has(s.level))rows.set(s.level,[]);rows.get(s.level).push({...s,title:g.title});}
    if(!rows.size)return null;
    const list=h('ol',{class:'review-compare-rows'});
    for(const [level,steps]of [...rows].sort((a,b)=>L.step(a[0]).rank-L.step(b[0]).rank))
      list.append(h('li',{},h('span',{class:'review-compare-time',text:level.startsWith('M')?L.step(level).label.replace(/^Merkstufe \d: /,''):'typisch '+L.step(level).label}),
        h('div',{class:'review-compare-steps'},...steps.map(s=>{const open=openOf(s.id,level);
          const b=btn(s.title+': '+s.text,()=>{selected=s.id;filter='all';step=level;draw();requestAnimationFrame(()=>body.querySelector('.review-actions')?.scrollIntoView({block:'start'}));});b.classList.add('review-compare-step');
          b.replaceChildren(h('small',{text:s.title}),h('b',{text:s.text}),h('small',{text:plural(s.count)+(open?' · '+open+' offen':' · alle freigegeben')}));return b;}))));
    return h('section',{class:'review-compare'},h('h3',{text:'Von leicht zu schwer'}),h('p',{class:'review-flow-help',text:'Was nebeneinander steht, gilt als gleich schwer. Antippen zeigt die Aufgaben dazu.'}),list);
  }
  // The rating system on this device (development play has its own ratings, the child's stay on her device).
  function ratingLine(id){
    const r=FK.puzzleRating?.summary(id);if(!r)return null;
    const can=r.played?W?.where(id,r.rating,FK.puzzleRating.played(id))?.can:null;
    return h('p',{class:'review-rating-line',text:!r.played?'Auf diesem Gerät noch nicht gespielt.':'Auf diesem Gerät '+plural(r.played)+' gespielt'+(can?' · kann: '+can.text:'')+(r.exhausted?' · alles gekonnt, braucht schwerere Aufgaben':'')+'.'});
  }
  function stepSection(id){
    const steps=stepsOf(id);if(!steps.length)return null;
    return h('section',{class:'review-level'},h('h3',{text:'Lernweg'}),h('p',{text:'Kategorie: '+subjects()[subjectOf(id)]}),
      h('ol',{class:'review-steps'},...steps.map(s=>h('li',{},h('b',{text:s.text}),h('small',{text:plural(s.count)})))),
      ratingLine(id),
      h('p',{class:'review-flow-help',text:'Von leicht zu schwer. Die Reihenfolge braucht keine eigene Bestätigung: Beim Spielen passt sich die Schwierigkeit an die Antworten des Kindes an.'}));
  }
  function draw(){
    const games=FK.friendsLibrary.catalogue().sort(easiestFirst);
    const total=games.reduce((a,g)=>a+C.iterations(g.id).length,0),ready=new Set(releasedPuzzles());
    displayedRelease=[...ready].join();
    backButton.setAttribute('aria-label',selected?"Zur Rätsel-Übersicht":"Zurück zum Elternbereich");
    body.replaceChildren();
    if(!selected){
      displayedNotes='';
      body.append(h('p',{class:'review-intro',text:ready.size+' / '+games.length+" Rätsel freigegeben · "+total+" einzelne Aufgaben. Nur auf GitHub gespeicherte Freigaben sind spielbar. Vorschauen verändern keinen Spielstand."}),FK.reviewConnection.panel(),message());
      const groups=Object.entries(subjects()).map(([id,title])=>({id,title,games:games.filter(g=>subjectOf(g.id)===id)})).filter(g=>g.games.length);
      const tabs=h('nav',{class:'review-actions review-categories','aria-label':'Kategorien'});
      const short={zahlen:'Zahlen',formen:'Formen',lesen:'Lesen',merken:'Merken',[OTHER]:'Weitere'};
      for(const g of [{id:'alle',title:'Alle'},...groups]){const b=btn(short[g.id]||g.title,()=>{category=g.id;draw();body.querySelector('.review-categories [aria-pressed=true]')?.focus();});b.setAttribute('aria-pressed',String(category===g.id));tabs.append(b);}
      body.append(tabs);
      for(const group of groups){if(category!=='alle'&&category!==group.id)continue;
      const grid=h('div',{class:'review-grid'}),free=group.games.filter(g=>ready.has(g.id)).length;
      body.append(h('section',{class:'review-category','data-category':group.id},h('h2',{text:group.title}),h('p',{class:'review-flow-help',text:free+' / '+group.games.length+' Rätsel freigegeben'}),category===group.id?comparison(group.games):null,grid));
      for(const g of group.games){const progress=V.progress(g.id);
        const card=btn(g.title,()=>{selected=g.id;filter='all';step=null;draw();toTop();});card.classList.add('review-puzzle');card.dataset.puzzle=g.id;
        const state=V.status(g.id),released=ready.has(g.id);
        const label=released?'Freigegeben':state.status==='approved'?'Freigabe wartet auf GitHub':'Offen';
        card.replaceChildren(FK.friendsLibrary.portrait(g.host),h('b',{text:g.title}),h('span',{class:'review-status '+(released?'approved':'pending'),text:label}),h('small',{text:progress.approved+' / '+progress.total+" Aufgaben · "+progress.improve+' verbessern'}),stepLine(g.id));grid.append(card);
      }}return;
    }
    const p=C.puzzle(selected),progress=V.progress(selected);
    body.append(message(),h('h2',{text:p.title}),h('section',{class:'review-competence'},h('h3',{text:'Geübte Kompetenz'}),h('p',{text:competences[selected]}),h('p',{text:'Lehrplanbezug: '+p.reference})),h('p',{text:'Schwierigkeit: '+p.displayDifficulty}),h('p',{text:progress.approved+' / '+progress.total+' freigegeben · '+progress.improve+' verbessern · '+progress.pending+' offen'}),...(V.status(selected).status==='improve'?[h('p',{class:'review-status pending',text:"Rätsel offen · allgemeiner Hinweis"})]:[]),h('section',{class:'review-instruction'},h('h3',{text:'Spielerklärung'}),h('p',{text:p.instruction})),stepSection(selected));
    const id=selected,note=h('textarea',{'aria-label':"Allgemeiner Kommentar zum Rätsel",maxlength:4000,rows:4,placeholder:"Was möchtest du zum gesamten Rätsel festhalten?",text:drafts.get(id)??''});
    const saved=h('p',{class:'review-notice',role:'status','aria-live':'polite'});
    note.addEventListener('input',()=>{drafts.set(id,note.value);saved.textContent='Noch nicht gespeichert.';});
    body.append(h('section',{class:'review-comment'},h('h3',{text:"Allgemeiner Kommentar zum Rätsel"}),h('label',{},'Kommentar (optional)',note),btn('Kommentar speichern',()=>{
      if(V.comment(id,note.value)){drafts.delete(id);notice="Kommentar gespeichert. Das Rätsel ist wieder offen.";draw();}else saved.textContent=V.error;
    }),saved));
    const notes=V.feedback(id);
    displayedNotes=C.canonical(notes);
    if(notes.length){
      const items=C.iterations(id),list=h('ul',{class:'review-feedback-list'});
      for(const entry of notes){
        const iteration=items.find(it=>it.id===entry.key),date=new Date(entry.at).toLocaleDateString('de-CH');
        const label=entry.key==='puzzle:'+id?"Zum gesamten Rätsel":iteration?.label||entry.key;
        const remove=FK.ui.btn({icon:'close',label:'Kommentar löschen: '+label,onClick:()=>{
          if(V.deleteFeedback(id,entry)){notice='Kommentar gelöscht. '+(FK.reviewRepository?'Bitte den GitHub-Speicherstatus unten beachten.':'');draw();body.querySelector('.review-delete-comment,.review-comment .btn')?.focus();}
          else {notice=V.error;draw();}
        }});remove.classList.add('review-delete-comment');
        list.append(h('li',{'data-feedback-key':entry.key},h('div',{class:'review-feedback-heading'},h('b',{text:label}),remove),h('small',{text:date+(entry.stale?' · Frühere Version':'')}),h('p',{text:entry.note}),iteration?btn('Aktuelle Aufgabe ansehen',()=>V.preview(id,iteration.id)):null));
      }
      body.append(h('section',{class:'review-feedback'},h('h3',{text:'Bisherige Hinweise'}),h('p',{text:"Frühere Notizen bleiben auch nach Änderungen am Rätsel sichtbar."}),list));
    }
    const tabs=h('nav',{class:'review-actions','aria-label':'Aufgaben filtern'});
    for(const [value,label]of Object.entries({all:"Alle Aufgaben",pending:'Offen',improve:'Verbessern',approved:'Freigegeben',stale:'Geändert'})){const b=btn(label,()=>{filter=value;draw();});b.setAttribute('aria-pressed',String(value===filter));tabs.append(b);}
    const all=btn('Alle bestätigen',()=>approveAll(selected));all.classList.add('review-approve-all');all.disabled=V.ready(selected)||(progress.approved===progress.total&&V.status(selected).status==='approved');
    const open=progress.total-progress.approved;
    body.append(h('div',{class:'review-start'},open?btn("Offene Aufgaben prüfen ("+open+')',()=>V.start(selected)):null,all),h('p',{class:'review-flow-help',text:"Richtig lösen gibt die Aufgabe frei und führt automatisch weiter. Mit × lehnst du die Aufgabe ab. Ein allgemeiner Kommentar öffnet das Rätsel wieder. «Alle bestätigen» gibt alle Aufgaben dieses Rätsels auf einmal frei."}),tabs);
    // One step of the Lernweg at a time, for example only «Plus bis 20 mit Zehnerübergang».
    const steps=stepsOf(selected);if(!steps.some(s=>s.level===step))step=null;
    if(steps.length>1){const nav=h('nav',{class:'review-actions review-step-filter','aria-label':'Schritt wählen'});
      for(const s of [{level:null,text:'Alle Schritte'},...steps]){const b=btn(s.text,()=>{step=s.level;draw();requestAnimationFrame(()=>{const n=body.querySelector('.review-step-filter [aria-pressed=true]');n?.focus({preventScroll:true});n?.scrollIntoView({block:'center'});});});b.setAttribute('aria-pressed',String(s.level===step));nav.append(b);}body.append(nav);}
    const list=h('ol',{class:'review-iterations'});
    for(const it of C.iterations(selected)){
      const s=V.status(selected,it.id);if(filter!=='all'&&(filter==='stale'?!s.stale:s.status!==filter))continue;if(step&&L.level(selected,it)!==step)continue;
      const b=btn('Prüfen: '+it.label,()=>V.preview(selected,it.id));b.dataset.iteration=it.id;
      list.append(h('li',{},h('div',{},h('b',{text:it.label}),h('code',{text:it.id}),L?.has(selected)?h('small',{class:'review-level-tag',text:stepText(selected,L.level(selected,it))}):null,h('span',{class:'review-status '+s.status,text:statusText(s)}),s.decision?.note?h('small',{text:s.decision.note==='Alle Iterationen zusammen bestätigt'?'Alle Aufgaben zusammen bestätigt':s.decision.note}):null),b));
    }
    if(!list.children.length)list.append(h('li',{text:'Keine Aufgaben in dieser Auswahl.'}));
    body.append(list,FK.reviewConnection.statusLine());
    const history=V.exportData().history.filter(d=>FK.friendsLibrary.now(d.key.replace(/^puzzle:/,'').split('/')[0])===selected);
    if(history.length)body.append(h('details',{},h('summary',{text:'Bisherige Entscheidungen ('+history.length+')'}),history.slice().reverse().map(d=>h('p',{text:d.key+' · '+names[d.status]+' · '+d.at}))));
  }
  function returnToGallery(id){FK.go('puzzle-review',{reviewPuzzle:id});}
  function saveFailure(retry){
    FK.ui.modal({title:'Prüfung nicht gespeichert',body:h('p',{text:V.error||'Bitte erneut versuchen.'}),actions:[
      {label:'Erneut versuchen',onClick:retry},{label:"Zur Rätsel-Prüfung",onClick:()=>returnToGallery(document.querySelector('.screen:not([hidden])')?.dataset.game)}]});
  }
  function attachPreview(root,session,onReject,onPause=()=>{}){
    root.querySelector('.review-reject')?.remove();
    const iteration=session.iterationIds[session.round];root.dataset.reviewIteration=iteration||'';
    if(!iteration)return;
    const reject=h('button',{type:'button',class:'puzzle-button puzzle-listen review-reject','aria-label':"Aufgabe ablehnen",onclick:()=>{
      if(session.solved)return;
      onPause();
      const note=h('textarea',{'aria-label':'Kommentar (optional)',maxlength:4000,rows:4,placeholder:'Was soll verbessert werden?',text:V.status(session.id,iteration).decision?.note||''});
      const feedback=h('p',{role:'status',class:'review-notice'});
      const modal=FK.ui.modal({title:"Aufgabe verbessern",cls:'review-rejection',body:h('div',{},h('p',{text:C.iterations(session.id).find(it=>it.id===iteration).label}),h('label',{},'Kommentar (optional)',note),FK.reviewConnection.statusLine(),feedback),actions:[
        {label:'Ablehnen und weiter',keepOpen:true,onClick:()=>{
          if(!V.sessionDecision(session,'improve',note.value)){feedback.textContent=V.error;return;}
          FK.ui.closeModal();onReject();
        }},{label:'Weiter prüfen',onClick:()=>reject.focus()}
      ],onClose:()=>reject.focus()});
      requestAnimationFrame(()=>{if(modal.el.isConnected)note.focus();});
    }},FK.icons.element('close'));
    root.querySelector('.puzzle-context').append(reject);
    const markSeen=()=>{if(!V.visit(session))saveFailure(markSeen);};markSeen();
  }
  function finishPreview(session){
    const all=V.progress(session.id);
    if(session.questions.length&&!session.reviewResults.includes('improve')&&all.approved===all.total&&!V.finishSession(session)){saveFailure(()=>finishPreview(session));return;}
    notice=all.approved===all.total?(V.status(session.id).status==='improve'?"Das Rätsel ist wegen eines allgemeinen Hinweises offen.":"Alle Aufgaben geprüft. "+(FK.reviewRepository?'Bitte den GitHub-Speicherstatus unten beachten.':"Das Rätsel ist freigegeben.")):(all.total-all.approved)+" Aufgaben bleiben zur Verbesserung oder Prüfung offen.";
    returnToGallery(session.id);
  }
  V.attachPreview=attachPreview;V.saveFailure=saveFailure;V.finishPreview=finishPreview;
  let queuedRefresh=false;
  FK.on('puzzle-review-change',event=>{
    if(event?.source!=='github'||FK.current()!=='puzzle-review'||queuedRefresh)return;
    if(!event.changed&&(selected?C.canonical(V.feedback(selected)):'')===displayedNotes&&releasedPuzzles().join()===displayedRelease)return;
    queuedRefresh=true;requestAnimationFrame(()=>{
      queuedRefresh=false;
      // A remote update must not erase an optional note that is still being typed.
      if(document.activeElement?.matches('input,textarea'))return;
      if(FK.current()==='puzzle-review'&&V.authorized)draw();
    });
  });
  FK.screen('puzzle-review',{
    build(root){root.classList.add('ff-settings-screen');body=h('div',{class:'ff-settings-body review-body'});
      const bar=FK.ui.topbar({title:"Rätsel-Prüfung",stars:false,onBack:()=>{
        if(selected){selected=null;filter='all';step=null;notice='';draw();toTop();}else FK.go('settings',{},{isBack:true});
      }});backButton=bar.querySelector('.btn-back');root.append(bar,h('div',{class:'scroll'},body));
    },
    enter(params){if(!V.authorized){V.open();return;}selected=C.puzzle(params.reviewPuzzle)?params.reviewPuzzle:null;filter='all';if(!selected)step=null;draw();toTop();},
    leave(){notice='';}
  });
})();
