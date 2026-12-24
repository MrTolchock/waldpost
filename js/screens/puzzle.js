/* The active woodland catalogue uses one picture / task / answer flow.
   Historical Heart Tree screens remain available with their original save records. */
(function () {
  'use strict';
  const FK=window.FK,h=FK.h,R=FK.puzzleRounds;
  let root,backButton,body,session,game,host,origin,question,locked=false,timer=0,alive=false,status,scene,answerArea,playing=null;
  const aliases={house:'vocab-house',table:'vocab-table',shoe:'vocab-shoe',leg:'vocab-leg',stone:'vocab-stone',cloth:'vocab-cloth',tower:'vocab-tower',worm:'vocab-worm',pot:'vocab-pot',head:'vocab-head',hand:'vocab-hand',sand:'vocab-sand',scarf:'vocab-scarf',rope:'vocab-rope',arrow:'vocab-arrow',cup:'vocab-cup',till:'vocab-till',bench:'vocab-bench',wardrobe:'vocab-wardrobe',seeds:'vocab-seed',hare:'hare-sit',mouse:'mouse-sit',bird:'bird-sit',fish:'fish-swim',tin:'tin',nut:'forest-nut',feathers:'forest-feather'};
  const labels={...Object.fromEntries(Object.entries(R.wordArt).map(([word,pic])=>[pic,word])),...Object.fromEntries(R.words.map(([word,pic])=>[pic,word.replaceAll('-','')])),
    'mouse-sit':'Maus sitzt','mouse-run':'Maus rennt','mouse-sleep':'Maus schläft','bird-fly':'Vogel fliegt','bird-sit':'Vogel sitzt','fish-swim':'Fisch schwimmt','hare-run':'Hase rennt','hare-sit':'Hase sitzt','fox-sleep':'Fuchs schläft','fox-run':'Fuchs rennt','cat-sleep':'Katze schläft','cat-sit':'Katze sitzt','dog-run':'Hund rennt','dog-sleep':'Hund schläft','duck-swim':'Ente schwimmt','duck-fly':'Ente fliegt','forest-stone':'Stein','forest-apple':'Apfel','forest-feather':'Feder','forest-flower':'Blume','forest-nut':'Eichel','forest-leaf':'Blatt','forest-berry':'Beere'};
  Object.assign(labels,{'squirrel-sit':'Eichhörnchen sitzt','squirrel-run':'Eichhörnchen rennt','hedgehog-walk':'Igel läuft','hedgehog-sleep':'Igel schläft','badger-walk':'Dachs läuft','badger-sleep':'Dachs schläft','roe-stand':'Reh steht','roe-run':'Reh rennt','frog-sit':'Frosch sitzt','frog-jump':'Frosch springt','forest-fox':'Fuchs','forest-woodpecker':'Buntspecht','forest-bat':'Fledermaus','forest-owl':'Waldkauz','forest-robin':'Rotkehlchen','forest-lynx':'Luchs','forest-marten':'Baummarder','alpine-ibex':'Steinbock','alpine-marmot':'Murmeltier','wild-boar':'Wildschwein','heron':'Reiher','otter':'Fischotter','dragonfly':'Libelle','stork':'Storch','mole':'Maulwurf'});
  Object.assign(labels,{'empty-basket':'Leerer Korb','habitat-pond':'Teich','squirrel-nut':'Eichhörnchen mit Eichel',firefly:'Glühwürmchen','watering-can':'Giesskanne'});
  // Pictures of the Rätsel added on 21 Dec 2026 (Muster weiterbauen, Verstecke wiederfinden).
  Object.assign(labels,{'pine-cone':'Tannenzapfen',bowl:'Schüssel',bucket:'Eimer','moss-cushion':'Moos','forest-branch':'Ast','fallen-log':'Stamm'});
  // Pictures above the sentences that the Dachs misreads (version 13).
  Object.assign(labels,{blackbird:'Vogel','bee-on-flower':'Biene auf einer Blume','caterpillar-eat-leaf':'Raupe frisst ein Blatt','beaver-gnaw':'Biber nagt an einem Ast','milk-jug':'Milchkrug'});
  // German names for every picture a Rätsel shows; screen readers announce them and the picture library lists them (23 Nov review).
  Object.assign(labels,{frog:'Frosch',sheep:'Schaf',cat:'Katze',pig:'Schwein',spider:'Spinne',bear:'Bär',ladybird:'Marienkäfer',tortoise:'Schildkröte',badger:'Dachs',tomato:'Tomate',fork:'Gabel',banana:'Banane',bell:'Glocke',carrot:'Karotte',camera:'Kamera',cloud:'Wolke',cake:'Kuchen',rain:'Regen',needle:'Nadel',spade:'Schaufel',rabbit:'Kaninchen',squirrel:'Eichhörnchen',egg:'Ei',apple:'Apfel',flower:'Blume',moon:'Mond',leaf:'Blatt',cheese:'Käse',seedling:'Keimling',chick:'Küken',snowman:'Schneemann',water:'Wasser',honey:'Honig',cocoon:'Schmetterlingspuppe',bucket:'Eimer',sunset:'Sonnenuntergang',sunflower:'Sonnenblume',fir:'Tanne',strawberry:'Erdbeere',pear:'Birne','beaver-lodge':'Biberburg','ant-hill':'Ameisenhaufen','badger-sett':'Dachsbau','fox-den-entrance':'Fuchsbau','hollow-tree':'Höhlenbaum','red-clover':'Rotklee','dandelion-flower':'Löwenzahn','rowan-sprig':'Vogelbeeren',icicle:'Eiszapfen','butterfly-eggs':'Schmetterlingseier',snowflake:'Schneeflocke',snowdrop:'Schneeglöckchen',chocolate:'Schokolade','steam-train':'Lokomotive',watermelon:'Wassermelone','fire-engine':'Feuerwehrauto','rainbow-arch':'Regenbogen',daisy:'Gänseblümchen',cherry:'Kirsche',lemon:'Zitrone'});
  const pictureName=id=>id.startsWith('scene:')?id.slice(6).split('+').map(pictureName).join(' und '):id.startsWith('puzzle-flower-')?(['rosa','lila'].includes(id.slice(14))?id.slice(14):id.slice(14)+'e')+' Blume':labels[id]||labels[aliases[id]]||id;
  function picture(id,label='') {
    if(id?.startsWith('scene:'))return h('span',{class:'puzzle-picture puzzle-picture-composite',role:'img','aria-label':label||'Bild mit zwei Motiven'},id.slice(6).split('+').map(pic=>picture(pic)));
    const value=aliases[id]||id;
    if(!FK.visual.has(value)&&FK.visual.supports(value))return h('span',{class:'puzzle-picture',text:value,role:label?'img':null,'aria-label':label||null});
    return h('span',{class:'puzzle-picture'},FK.visual.art(value,'',label));
  }
  function button(label,fn,cls='',children=null) {return h('button',{type:'button',class:'puzzle-button '+cls,'aria-label':label,onclick:event=>{const node=event.currentTarget;FK.sound.tick();FK.playLog?.button(label,node);if(playing&&!locked&&playing.node!==node)still();fn();}},children===null?label:children);}
  function shape(id,rotation=0,outline=false,fitted=false) {
    const paths={circle:'<circle cx="50" cy="50" r="34"/>',square:'<rect x="16" y="16" width="68" height="68" rx="2"/>',rectangle:'<rect x="26" y="9" width="48" height="82" rx="2"/>',triangle:'<path d="M50 10 90 85H10Z"/>'};
    const pieces={circle:'<circle cx="50" cy="50" r="48"/>',square:'<rect x="2" y="2" width="96" height="96" rx="2"/>',rectangle:'<rect x="2" y="2" width="96" height="96" rx="2"/>',triangle:'<path d="M50 2 98 98H2Z"/>'};
    return h('span',{class:'puzzle-shape',role:'img','aria-label':R.shapeNames[id]+(rotation?' gedreht':''),html:'<svg viewBox="0 0 100 100"'+(fitted?' preserveAspectRatio="none"':'')+'><g transform="rotate('+rotation+' 50 50)" fill="'+(outline?'none':'#d8b987')+'" stroke="#8d6b45" stroke-width="3" '+(outline?'stroke-dasharray="5 4"':'')+'>'+(fitted?pieces[id]:paths[id])+'</g></svg>'});
  }
  function progress(round,total=5) {const leaves=total?Math.floor(5*round/total):5;return h('div',{class:'puzzle-progress','aria-label':round+' von '+total+' Aufgaben geschafft'},Array.from({length:5},(_,i)=>h('span',{class:i<leaves?'done':i===leaves?'current':'','aria-hidden':'true'},FK.visual.art('forest-leaf'))));}
  function context(owner,round,{total=5,back=null,showTaskNumber=false,taskNumber=round+1,taskTotal=total}={}) {return h('div',{class:'puzzle-context'},back,FK.friendsLibrary.portrait(owner),h('span',{text:window.FriendsContent.hosts[owner].name+' spielt mit dir'}),showTaskNumber?h('b',{class:'puzzle-round',text:taskNumber+' / '+taskTotal,'aria-label':'Aufgabe '+taskNumber+' von '+taskTotal}):null);}
  function later(fn,delay=900) {
    clearTimeout(timer);
    timer=setTimeout(()=>{if(!alive)return;if(document.hidden||document.querySelector('.modal')){later(fn,250);return;}fn();},delay);
  }
  function announcement(text) {status.textContent=text;}
  function persist() {if(!session.review&&!session.gallery)R.save(session);}
  function work() {return session.work;}
  /* Version 13: the answer plays out in the picture before the common feedback (js/screens/puzzle-scenes.js). It counts and
     is saved at the tap. A wrong one ends at once when the child taps something else. */
  function still() {playing?.stop();playing?.node?.classList.remove('is-chosen');playing=null;}
  function happens(node,value,right,then,{stays=right,name}={}) {
    still();FK.puzzleTouch?.answered(right);const act=FK.puzzleScenes?.play({question,value,right,node,scene,paper:body,stays,name});if(!act){then(false);return;}
    playing=act;act.holds=!!name;if(node?.matches('.puzzle-answer,.puzzle-berry-plate'))node.classList.add('is-chosen');
    act.done.then(()=>{if(playing!==act||!alive)return;playing=null;node?.classList.remove('is-chosen');then(true);});
  }
  // others: further places that are wrong too; they get the ring together with the first one.
  function fail(node,text='Schau noch einmal. Du kannst es ändern.',selected,others=[]) {
    if(locked||playing&&playing.node===node)return;
    if(!session.review)FK.playLog?.answer(selected===undefined?{control:node?.getAttribute('aria-label'),answer:node?.dataset.answer,shape:node?.dataset.shape,rotation:node?.dataset.rotation,cell:node?.dataset.cell,part:node?.dataset.part,work:session.work}:selected,false,text);
    happens(node,selected,false,played=>{[node,...others].forEach(n=>n?.classList.add('is-retry'));announcement(text);if(!played)FK.sound.undo();});
  }
  // parts: the pieces of the answer that turn green with it.
  function solved(node,value=question.answer,parts=[]) {
    if(locked)return;
    if(session.review&&!FK.puzzleReview.sessionDecision(session,'approved')){FK.puzzleReview.saveFailure(()=>solved(node,value,parts));return;}
    locked=true;session.solved=true;persist();
    root.querySelector('.review-reject')?.setAttribute('disabled','');
    body.querySelectorAll('.is-retry').forEach(el=>el.classList.remove('is-retry'));
    body.querySelectorAll('button:not(.puzzle-listen):not(.btn-back)').forEach(b=>b.disabled=true);
    if(!session.review)FK.playLog?.answer(value===undefined?{work:session.work}:value,true);
    happens(node,value,true,()=>{
      [node||scene,...parts].forEach(n=>n.classList.add('is-correct'));
      FK.sound.right();announcement('Das passt!');
      FK.waldbuch?.celebrate(node||scene);
      later(advance);
    });
  }
  function choose(value,node) {
    if(locked)return;
    if(value===question.answer)solved(node,value);else fail(node,undefined,value);
  }
  // A solved row or pattern shows itself complete: the right picture takes the place of its «?» (release review B-6).
  function fillsGap(node,value,gap,look=null) {
    node.addEventListener('click',()=>{if(!locked||value!==question.answer||!gap?.isConnected)return;gap.setAttribute('aria-label',look||pictureName(value));
      if(playing)return;   // the picture or the word itself goes into the gap
      gap.classList.remove('gap');gap.classList.add('puzzle-filled-gap','is-correct');if(look)gap.lastChild.textContent=look;else gap.replaceChildren(picture(value));});
    return node;
  }
  function option(value,visual,label) {
    let node;node=button(label??String(value),()=>choose(value,node),'puzzle-answer',visual??String(value));
    node.dataset.answer=String(value);answerArea.append(node);return node;
  }
  function numeric(q=question) {q.choices.forEach(n=>option(n,null,String(n)));}
  // Groups stand in rows of five (25 Nov, release review C-6); fewer than five stand in one centred row.
  function objects(id,n,cls='') {return h('div',{class:'puzzle-objects '+cls,'aria-label':n+' Objekte',style:{'--pv-cols':String(Math.max(1,Math.min(5,n)))}},Array.from({length:n},()=>picture(id)));}
  function renderCount(q) {
    // Acorns keep one cell size whatever the number of columns (rows of four or five, 23 Nov review).
    const field=h('div',{class:q.kind==='nuts'?'puzzle-nuts':'puzzle-meadow',style:q.kind==='nuts'?{'--nut-columns':String(q.columns||5)}:q.columns?{gridTemplateColumns:'repeat('+q.columns+', minmax(0,1fr))'}:{}});
    const items=q.kind==='nuts'?Array(q.count).fill(q.item||'forest-nut'):q.bugs;
    for(const id of items)field.append(h('span',{class:'puzzle-counter'},picture(id,id==='ladybird'?'Marienkäfer':id==='bee'?'Biene':id==='snail'?'Schnecke':pictureName(id))));
    if(!items.length){field.classList.add('puzzle-empty');field.append(h('span',{class:'puzzle-empty-basket'},picture('empty-basket','Leerer Korb')));}
    scene.append(field);numeric();
  }
  function renderReading(q) {
    scene.classList.add('puzzle-reading');scene.append(h('p',{class:'puzzle-read-text',text:FK.text.word(q.text)}));
    if(q.kind==='rhyme')scene.append(picture(q.picture));
    q.choices.forEach(value=>{
      const visual=picture(q.kind==='rhyme'?R.wordArt[value]:value,q.kind==='rhyme'?'':null);
      option(value,q.kind==='rhyme'?h('span',{class:'puzzle-word-answer'},visual,h('b',{text:FK.text.word(value)})):visual,q.kind==='rhyme'?value:'Bild: '+pictureName(value));
    });
  }
  function renderAdd(q) {
    scene.append(h('div',{class:'puzzle-addition'},
      h('section',{},objects(q.item||'forest-apple',q.a),h('b',{text:q.a})),
      h('b',{class:'puzzle-sign',text:'+'}),
      h('section',{},objects(q.item||'forest-apple',q.b),h('b',{text:q.b}))),
      h('div',{class:'puzzle-equation',text:q.a+' + '+q.b+' = ?'}));numeric();
  }
  // Mengen abziehen: one group of fish; those that swim away are crossed out (owner sign-off, variant B, 5 Dec 2026).
  function renderSubtract(q) {
    const group=objects(q.item||'fish-swim',q.a);[...group.children].slice(q.a-q.b).forEach(n=>n.classList.add('is-leaving'));
    group.setAttribute('aria-label',q.a+' Fische, '+q.b+' schwimmen weg');
    scene.append(h('div',{class:'puzzle-addition puzzle-subtraction'},h('section',{},group)),h('div',{class:'puzzle-equation',text:q.a+' − '+q.b+' = ?'}));
    numeric({choices:q.choices.slice().sort((x,y)=>x-y)});
  }
  function renderPattern(q) {
    const line=h('div',{class:'puzzle-pattern'});
    q.sequence.forEach((id,i)=>line.append(h('span',{class:'puzzle-pattern-cell'+(i===q.gap?' gap':''),role:'img','aria-label':i===q.gap?'Lücke':pictureName(id)},i===q.gap?'?':picture(id))));
    scene.append(line);q.choices.forEach(v=>fillsGap(option(v,picture(v),'Dieses Bild einsetzen: '+pictureName(v)),v,line.querySelector('.gap')));
  }
  function renderFireflies(q) {
    const slots=h('div',{class:'puzzle-firefly-slots'});for(let i=0;i<q.total;i++)slots.append(h('span',{class:'puzzle-firefly-slot'+(i<q.filled?' filled':' is-empty'),'aria-label':i<q.filled?'Eine Fliege':'Ein freier Platz'},i<q.filled?picture('rhyme-fly','Fliege'):'?'));
    scene.append(slots);numeric();
  }
  // Pointer dragging works with touch, pen and mouse. Ordinary taps/keyboard activation keep their button behavior.
  function draggable(node,selector,drop) {
    let press,ghost,target,frame;
    const clean=()=>{cancelAnimationFrame(frame);ghost?.remove();ghost=null;target?.classList.remove('is-drop-target');target=null;node.classList.remove('is-dragging');press=null;};
    const follow=()=>{
      if(!press?.moved)return;if(!node.isConnected||locked||!alive){clean();return;}
      const bounds=body.getBoundingClientRect();
      if(press.py<bounds.top+40)body.scrollTop-=12;else if(press.py>bounds.bottom-40)body.scrollTop+=12;
      const next=document.elementFromPoint(press.px,press.py)?.closest(selector);
      target?.classList.remove('is-drop-target');target=next&&scene.contains(next)?next:null;target?.classList.add('is-drop-target');frame=requestAnimationFrame(follow);
    };
    node.classList.add('puzzle-draggable');
    node.addEventListener('pointerdown',event=>{
      if(locked||!event.isPrimary||event.button!==0)return;
      clean();press={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};node.setPointerCapture(event.pointerId);
    });
    node.addEventListener('pointermove',event=>{
      if(!press||event.pointerId!==press.id)return;
      if(!press.moved&&Math.hypot(event.clientX-press.x,event.clientY-press.y)<8)return;
      event.preventDefault();const starting=!press.moved;press.moved=true;press.px=event.clientX;press.py=event.clientY;FK.play.consumeGesture(event);
      if(!ghost){const bounds=node.getBoundingClientRect();ghost=node.cloneNode(true);ghost.removeAttribute('id');ghost.classList.add('puzzle-drag-ghost');ghost.setAttribute('aria-hidden','true');ghost.style.width=bounds.width+'px';ghost.style.height=bounds.height+'px';ghost.style.font=getComputedStyle(node).font;document.body.append(ghost);node.classList.add('is-dragging');}
      ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';
      if(starting)follow();
    });
    node.addEventListener('pointerup',event=>{
      if(!press||event.pointerId!==press.id)return;
      const moved=press.moved,hit=document.elementFromPoint(event.clientX,event.clientY)?.closest(selector),destination=hit&&scene.contains(hit)?hit:null;
      if(moved){event.fkPlayHandled=true;FK.play.consumeGesture(event);event.preventDefault();}
      clean();if(moved&&destination&&!locked){FK.sound.tick();FK.playLog?.button('Bild verschieben',node);drop(destination);}
    });
    node.addEventListener('pointercancel',clean);node.addEventListener('lostpointercapture',clean);
    return node;
  }
  function groupResult(){
    return h('p',{class:'puzzle-group-result','aria-hidden':'true',text:'Das passt!'});
  }
  function renderPicnic(q) {
    let counts=Array.isArray(work().plates)&&work().plates.length===q.friends?work().plates.slice():(q.plates||Array(q.friends).fill(0)).slice();
    counts=counts.map(n=>Number.isInteger(n)&&n>=0&&n<=q.total?n:0);if(counts.reduce((a,b)=>a+b,0)>q.total)counts.fill(0);
    let selected='bank';
    const basket=h('div',{class:'puzzle-picnic-bank','data-picnic-target':'bank','aria-label':'Beeren zum Verteilen'}),places=h('div',{class:'puzzle-picnic-friends is-rows',style:{'--friends':q.friends}});
    const move=(from,to)=>{
      if(locked||from===to)return;
      if(from==='bank'&&counts.reduce((a,b)=>a+b,0)>=q.total||from!=='bank'&&!counts[from])return;
      if(from!=='bank')counts[from]--;if(to!=='bank')counts[to]++;
      FK.playLog?.place?.('berry',{from,to,counts:counts.slice()});
      selected='bank';update();
    };
    const guests=q.guests||['fox','mouse','bird','deer'],guestName=i=>({fox:'Fuchs',mouse:'Maus',bird:'Blaumeise',deer:'Reh'})[guests[i]];
    const berry=from=>draggable(button(from==='bank'?'Beere auswählen':'Beere von '+guestName(from)+' zurücknehmen',()=>{if(from==='bank'){selected='bank';announcement('Wähle einen Freund.');}else move(from,'bank');},'puzzle-picnic-berry',picture('forest-berry')),'[data-picnic-target]',target=>move(from,target.dataset.picnicTarget==='bank'?'bank':Number(target.dataset.picnicTarget)));
    const redraw=()=>{
      basket.replaceChildren(...Array.from({length:q.total-counts.reduce((a,b)=>a+b,0)},()=>berry('bank')));
      places.replaceChildren();
      for(let i=0;i<q.friends;i++){
        const friend=button('Beere zu '+guestName(i)+' legen',()=>move(selected,i),'puzzle-picnic-friend',FK.friendsLibrary.portrait(guests[i]));
        places.append(h('section',{'data-picnic-target':i,class:'puzzle-picnic-place','aria-label':guestName(i)+': '+counts[i]+(counts[i]===1?' Beere':' Beeren')},friend,h('div',{class:'puzzle-picnic-berries'},Array.from({length:counts[i]},()=>berry(i)))));
      }
    };
    const update=()=>{work().plates=counts;persist();body.querySelectorAll('.is-retry').forEach(n=>n.classList.remove('is-retry'));redraw();};
    // Only the check button answers, in every Aufgabe of this Rätsel (owner, 23 Dec 2026): sharing never ends by itself.
    const goal=q.goal||Array(q.friends).fill(q.each);
    function check(){
      if(locked)return;const wrong=counts.map((n,i)=>n===goal[i]?-1:i).filter(i=>i>=0);
      if(!wrong.length){solved(places,counts.slice());return;}
      fail(places.children[wrong[0]],q.goal?'Lies noch einmal.':undefined,{plates:counts.slice()},wrong.slice(1).map(i=>places.children[i]));
    }
    if(q.goal){scene.classList.add('puzzle-reading');scene.append(h('p',{class:'puzzle-read-text',text:FK.text.word(q.text)}));}
    answerArea.append(button('Prüfen',check,'puzzle-memory-button',FK.icons.element('check')));
    scene.append(basket,places,groupResult());redraw();
  }
  function renderMatrix(q) {
    const matrix=h('div',{class:'puzzle-matrix',role:'table','aria-label':'Drei Reihen mit je drei Waldgegenständen'});
    for(let row=0;row<3;row++){
      const line=h('div',{class:'puzzle-matrix-row',role:'row','aria-label':'Reihe '+(row+1)});
      for(let col=0;col<3;col++){
        const i=row*3+col;
        line.append(h('span',{class:i===q.gap?'gap':'',role:'cell','aria-label':i===q.gap?'Fehlender Gegenstand':pictureName(q.matrix[i])},i===q.gap?'?':picture(q.matrix[i])));
      }
      matrix.append(line);
    }
    scene.append(matrix);q.choices.forEach(id=>fillsGap(option(id,picture(id),pictureName(id)),id,matrix.querySelector('.gap')));
  }
  const arrowIcon=turn=>h('span',{'aria-hidden':'true',style:{transform:'rotate('+turn+'deg)'},html:'<svg viewBox="0 0 48 48"><path d="M8 24h30M25 11l13 13-13 13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'});
  // The easy Reh Aufgaben (owner, 22 Dec 2026): every arrow is one step at once; a rock only gives the retry sign.
  function renderRobotSteps(q) {
    let route=FK.routes.restore(q,work().route)||FK.routes.initial(q);
    const board=h('div',{class:'puzzle-route',style:{'--size':q.size}}),arrows=h('div',{class:'puzzle-arrows'});
    function move(dx,dy){if(locked)return;const next=FK.routes.move(q,route,dx,dy);if(!next){fail(board,'Hier ist kein freier Weg.');return;}route=next;work().route=route;persist();redraw();if(route.answered)solved(board);}
    function redraw(){board.classList.remove('is-retry');board.replaceChildren();for(let i=0;i<q.size*q.size;i++){
      const blocked=q.obstacles.includes(i),current=route.position===i,goal=q.goal===i;
      const label=blocked?'Felsen':current?'Hier ist das Reh':goal?'Wald':'Freies Feld';
      const cell=h('span',{class:'puzzle-route-cell'+(current?' post':'')+(goal?' goal':'')+(blocked?' hedge':''),role:'img','aria-label':label},blocked?picture('forest-stone'):current?FK.friendsLibrary.portrait('deer'):goal?h('span',{class:'puzzle-woods'},picture('forest-fir'),picture('oak-tree'),picture('forest-fir')):route.history.includes(i)?'·':'');
      cell.dataset.cell=i;board.append(cell);
    }}
    for(const [dx,dy,turn,label]of [[0,-1,-90,'Nach oben'],[-1,0,180,'Nach links'],[1,0,0,'Nach rechts'],[0,1,90,'Nach unten']])arrows.append(button(label,()=>move(dx,dy),'puzzle-arrow',arrowIcon(turn)));
    scene.append(board);answerArea.append(arrows);redraw();
  }
  // 21 Dec 2026 (owner): plan first, then Los! The child lays out the whole route as arrow cards; only then the Reh walks it.
  // A walk that bumps into a rock stops there: that card gets the retry outline and the plan stays editable.
  function renderRobot(q) {
    if(!q.plan){renderRobotSteps(q);return;}
    const SLOTS=10,names={u:'nach oben',l:'nach links',r:'nach rechts',d:'nach unten'},turns={u:-90,l:180,r:0,d:90};
    const plan=FK.routes.validPlan(work().plan)?work().plan.slice(0,SLOTS):[];
    let walking=false,steps=[],view={position:q.start,collected:q.collect===undefined,trail:[]};
    const board=h('div',{class:'puzzle-route',style:{'--size':q.size}}),strip=h('div',{class:'puzzle-plan','aria-label':'Dein Plan'});
    const arrows=h('div',{class:'puzzle-arrows'});
    const icon=d=>arrowIcon(turns[d]);
    function drawBoard(){board.replaceChildren();for(let i=0;i<q.size*q.size;i++){
      const blocked=q.obstacles.includes(i),current=view.position===i,goal=q.goal===i,acorn=i===q.collect&&!view.collected;
      const label=blocked?'Felsen':current?'Hier ist das Reh':goal?'Wald':acorn?'Eichel':'Freies Feld';
      const cell=h('span',{class:'puzzle-route-cell'+(current?' post':'')+(goal?' goal':'')+(blocked?' hedge':''),role:'img','aria-label':label},blocked?picture('forest-stone'):current?FK.friendsLibrary.portrait('deer'):goal?h('span',{class:'puzzle-woods'},picture('forest-fir'),picture('oak-tree'),picture('forest-fir')):acorn?picture('forest-nut'):view.trail.includes(i)?'·':'');
      cell.dataset.cell=i;board.append(cell);
    }FK.puzzleTouch?.tracks(board);}
    function drawPlan(active=-1){strip.replaceChildren(...Array.from({length:SLOTS},(_,i)=>{
      if(!plan[i])return h('span',{class:'puzzle-plan-slot','aria-hidden':'true'});
      const card=button('Pfeil '+(i+1)+' '+names[plan[i]]+' wegnehmen',()=>{if(locked||walking)return;plan.splice(i,1);edit();},'puzzle-plan-card'+(i===active?' active':''),icon(plan[i]));
      card.dataset.answer=plan[i];return card;
    }));}
    function edit(){body.querySelectorAll('.is-retry').forEach(n=>n.classList.remove('is-retry'));work().plan=plan.slice();persist();drawPlan();}
    function home(){view={position:q.start,collected:q.collect===undefined,trail:[]};drawBoard();}
    const pause=ms=>new Promise(resolve=>{const t=setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(ms,120):ms);steps.push(t);});
    async function go(){
      if(locked||walking||!plan.length)return;
      walking=true;answerArea.classList.add('walking');const result=FK.routes.run(q,plan),walked=plan.slice();
      FK.playLog?.place?.('plan',{plan:walked,blocked:result.blocked,solved:result.solved});
      home();await pause(200);
      for(let k=1;k<result.path.length;k++){
        if(!alive||!board.isConnected)return;
        view.trail.push(view.position);view.position=result.path[k];if(view.position===q.collect)view.collected=true;
        drawBoard();drawPlan(k-1);await pause(450);
      }
      if(!alive||!board.isConnected)return;
      if(result.solved){walking=false;answerArea.classList.remove('walking');drawPlan();solved(board,walked);return;}
      const bad=result.blocked>=0?result.blocked:walked.length-1;
      drawPlan(bad);board.querySelector('.post')?.classList.add('bump');
      fail(strip.children[bad],result.blocked>=0?'Hier ist kein freier Weg.':q.collect!==undefined&&!result.collected?'Das Reh hat die Eichel noch nicht.':'Das Reh ist noch nicht im Wald.',{plan:walked,blocked:result.blocked});
      await pause(900);if(!alive||!board.isConnected)return;
      home();walking=false;answerArea.classList.remove('walking');
    }
    for(const d of ['u','l','r','d'])arrows.append(button(names[d][0].toUpperCase()+names[d].slice(1),()=>{if(locked||walking||plan.length>=SLOTS)return;plan.push(d);edit();},'puzzle-arrow',icon(d)));
    const start=button('Los!',go,'puzzle-plan-go','Los!');
    scene.append(board,strip);answerArea.append(h('div',{class:'puzzle-plan-actions'},arrows,start));drawBoard();drawPlan();
  }
  function renderSyllable(q) {
    scene.append(picture(q.picture),h('p',{class:'puzzle-read-text',text:FK.text.word(q.word)}));numeric();
  }
  // Verstecke wiederfinden: the child looks, covers the hiding places with leaves (check button) and taps where they are.
  // Pictures of the hiding places (owner, 21 Dec 2026: the first ones did not look good).
  const hideArt={spot:null,nut:'acorn',cover:'oak-leaf'};
  function renderHide(q) {
    const layers=(...ids)=>ids.filter(Boolean).map((id,k)=>{const n=picture(id);n.classList.add('puzzle-hole-layer',k?'top':'base');return n;});
    const covered=!!work().covered,found=new Set((work().found||[]).filter(i=>q.acorns.includes(i))),opened=new Set((work().opened||[]).filter(i=>!q.acorns.includes(i)));
    const grid=h('div',{class:'puzzle-holes',style:{'--columns':q.columns}});
    const hole=(i,cls,label,...content)=>{const n=h('span',{class:'puzzle-hole'+cls,role:'img','aria-label':label},...content);n.dataset.cell=i;return n;};
    // draw() renders the whole Aufgabe again; afterwards the new grid is in the new scene.
    const cell=i=>scene.querySelector('.puzzle-holes [data-cell="'+i+'"]');
    for(let i=0;i<q.holes;i++){
      const acorn=q.acorns.includes(i);
      if(!covered){grid.append(acorn?hole(i,' filled','Versteck mit Eichel',...layers(hideArt.spot,hideArt.nut)):hole(i,'','Leeres Versteck',...layers(hideArt.spot)));continue;}
      if(found.has(i)){grid.append(hole(i,' filled found','Gefundene Eichel',...layers(hideArt.spot,hideArt.nut)));continue;}
      if(opened.has(i)){grid.append(hole(i,' opened','Leeres Versteck',...layers(hideArt.spot)));continue;}
      const node=button('Versteck '+(i+1)+' aufdecken',()=>{
        if(locked)return;
        if(acorn){found.add(i);work().found=[...found];persist();FK.playLog?.place?.('acorn',{hole:i,found:found.size});draw();
          if(found.size===q.acorns.length){scene.querySelectorAll('.puzzle-hole.found').forEach(n=>n.classList.add('is-correct'));solved(scene.querySelector('.puzzle-holes'),[...found].sort((a,b)=>a-b));}return;}
        opened.add(i);work().opened=[...opened];persist();draw();fail(cell(i),'Hier ist keine Eichel.',{hole:i});
      },'puzzle-hole covered',layers(hideArt.spot,hideArt.cover));node.dataset.cell=i;grid.append(node);
    }
    scene.append(grid);
    if(!covered)answerArea.append(button('Ich habe sie mir gemerkt',()=>{if(locked)return;work().covered=true;persist();draw();},'puzzle-memory-ready puzzle-memory-button',FK.icons.element('check')));
    else body.querySelector('.puzzle-prompt').textContent='Wo liegen die Eicheln?';
  }
  // Zahlen zerlegen: logs close the gap. A log that is too long goes back; the gap must be filled with exactly the
  // number of logs the question names. Logs keep one field size in the pile and in the gap, so lengths can be compared.
  function renderBridge(q) {
    let placed=Array.isArray(work().placed)?work().placed.filter((v,i,a)=>Number.isInteger(v)&&v>=0&&v<q.logs.length&&a.indexOf(v)===i):[];
    const sum=()=>placed.reduce((n,i)=>n+q.logs[i],0);if(sum()>q.gap)placed=[];
    const words={2:'zwei',3:'drei'},track=h('div',{class:'puzzle-bridge-track',style:{'--gap':q.gap},'aria-label':'Lücke mit '+q.gap+' Feldern'});
    // The total stands over the whole gap as a number, like the number on every log.
    const span=h('span',{class:'puzzle-bridge-span'},h('span',{class:'puzzle-bridge-total','aria-hidden':'true'},h('b',{text:q.gap})),track);
    const bridge=h('div',{class:'puzzle-bridge',style:{'--gap':q.gap}},h('span',{class:'puzzle-bridge-bank'},FK.friendsLibrary.portrait('ibex')),span,h('span',{class:'puzzle-bridge-bank'},picture('forest-fir')));
    const pile=h('div',{class:'puzzle-bridge-pile',style:{'--gap':q.gap}});
    const log=(length,label,fn,cls)=>{const node=button(label,fn,'puzzle-log '+cls,[h('span',{class:'puzzle-log-wood','aria-hidden':'true'},...Array.from({length},()=>h('i'))),h('b',{text:length})]);node.style.setProperty('--length',length);node.dataset.answer=length;return node;};
    function redraw(){
      track.replaceChildren(...placed.map(i=>log(q.logs[i],'Stamm '+q.logs[i]+' zurücknehmen',()=>{if(locked)return;placed=placed.filter(x=>x!==i);update();},'placed')),...Array.from({length:q.gap-sum()},()=>h('span',{class:'puzzle-bridge-water','aria-hidden':'true'})));
      pile.replaceChildren(...q.logs.map((length,i)=>placed.includes(i)?h('span',{class:'puzzle-log-space',style:{'--length':length},'aria-hidden':'true'}):log(length,'Stamm '+length+' legen',()=>{
        if(locked)return;if(length>q.gap-sum()){fail(pile.children[i],'Dieser Stamm ist zu lang.',{log:length,free:q.gap-sum()});return;}
        placed.push(i);update();},'')));
    }
    function update(){body.querySelectorAll('.is-retry').forEach(n=>n.classList.remove('is-retry'));work().placed=placed.slice();persist();redraw();
      FK.playLog?.place?.('log',{placed:placed.map(i=>q.logs[i])});
      if(sum()!==q.gap)return;
      if(placed.length===q.count){track.querySelectorAll('.puzzle-log').forEach(n=>n.classList.add('is-correct'));solved(track,placed.map(i=>q.logs[i]));}
      else fail(track,'Nimm genau '+words[q.count]+' Stämme.',placed.map(i=>q.logs[i]));
    }
    scene.append(bridge,pile);redraw();
  }
  // Muster weiterbauen: the dam repeats its unit; the child builds the empty fields one after another.
  function renderDam(q) {
    const total=q.row.length-q.shown,built=Array.from({length:total},(_,i)=>q.choices.includes(work().built?.[i])?work().built[i]:null);
    const line=h('div',{class:'puzzle-pattern puzzle-dam'});
    function redraw(){
      line.replaceChildren(...q.row.map((id,i)=>{
        if(i<q.shown)return h('span',{class:'puzzle-pattern-cell',role:'img','aria-label':pictureName(id)},picture(id));
        const k=i-q.shown,value=built[k];
        if(!value)return h('span',{class:'puzzle-pattern-cell gap',role:'img','aria-label':'Leeres Feld'},'?');
        const node=button('Feld '+(k+1)+' leeren: '+pictureName(value),()=>{if(locked)return;built[k]=null;update(false);},'puzzle-pattern-cell built',picture(value));node.dataset.cell=k;return node;
      }));
    }
    function update(check){body.querySelectorAll('.is-retry').forEach(n=>n.classList.remove('is-retry'));work().built=built.slice();persist();redraw();
      if(!check||built.includes(null))return;
      const wrong=built.map((v,k)=>v===q.answer[k]?-1:k).filter(k=>k>=0),cells=line.querySelectorAll('.built');
      if(!wrong.length){solved(line,built.slice(),[...cells]);return;}
      fail(cells[wrong[0]],undefined,built.slice(),wrong.slice(1).map(k=>cells[k]));
    }
    scene.append(line);
    q.choices.forEach(v=>{const node=button('Bauen: '+pictureName(v),()=>{if(locked)return;const k=built.indexOf(null);if(k<0)return;built[k]=v;FK.playLog?.place?.('dam',{field:k,value:v});update(true);},'puzzle-answer',picture(v));node.dataset.answer=v;answerArea.append(node);});
    redraw();
  }
  function returnTile(tile,target,value) {
    // A rejected card flies back looking exactly as before: no retry ring.
    fail(tile,'Das passt hier noch nicht.',value);tile?.classList.remove('is-retry');
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const start=target.getBoundingClientRect(),end=tile.getBoundingClientRect();
    const x=start.left+start.width/2-end.left-end.width/2,y=start.top+start.height/2-end.top-end.height/2;
    tile.animate([0,-6,6,-3,0].map((shake,i)=>({
      transform:'translate('+ (x+shake)+'px,'+y+'px)',offset:i*.12
    })).concat({transform:'translate(0,0)',offset:1}),{duration:420,easing:'ease-out'});
  }
  function renderOrder(q) {
    const saved=Array.isArray(work().order)?work().order:[];
    let order=Array.from({length:3},(_,i)=>saved[i]===i?saved[i]:null),selected=null;
    const slots=h('div',{class:'puzzle-story-slots'}),cards=h('div',{class:'puzzle-story-cards'});
    const tile=value=>h('span',{},picture(q.items[value][0]),h('small',{text:q.items[value][1]}));
    const select=value=>{selected=selected===value?null:value;scene.querySelectorAll('[data-story-value]').forEach(node=>{const active=Number(node.dataset.storyValue)===selected;node.classList.toggle('active',active);node.setAttribute('aria-pressed',String(active));});};
    function place(value,index){
      if(locked)return;
      if(value!==index){select(null);returnTile(scene.querySelector('[data-story-value="'+value+'"]'),slots.children[index],value);return;}
      const from=order.indexOf(value),displaced=order[index];if(from!==-1)order[from]=displaced;order[index]=value;FK.playLog?.place?.('story',{item:value,from,to:index,order:order.slice()});selected=null;update();
    }
    function update(){
      slots.classList.remove('is-retry');work().order=order;persist();redraw();
      if(order.every((value,i)=>value===i))solved(slots);
    }
    function redraw(){
      slots.replaceChildren(...order.map((value,i)=>{
        const node=button('Platz '+(i+1)+(value===null?'':': '+q.items[value][1]),()=>{if(locked)return;if(selected!==null)place(selected,i);else if(value!==null)select(value);},'puzzle-story-slot'+(value===null?'':' puzzle-story-card'),value===null?[h('b',{text:i+1}),h('span',{text:'?'})]:tile(value));
        node.dataset.storySlot=i;
        if(value!==null){node.dataset.storyValue=value;node.setAttribute('aria-pressed','false');}
        return value===null?node:draggable(node,'[data-story-slot]',target=>place(value,Number(target.dataset.storySlot)));
      }));
      cards.replaceChildren();q.order.filter(value=>!order.includes(value)).forEach(value=>{
        const text=q.items[value][1],node=button(text,()=>{if(!locked)select(value);},'puzzle-story-card',tile(value));
        node.dataset.order=value;node.dataset.storyValue=value;node.setAttribute('aria-pressed','false');cards.append(draggable(node,'[data-story-slot]',target=>place(value,Number(target.dataset.storySlot))));
      });
    }
    scene.append(slots,cards);redraw();
  }
  function renderTreasure(q) {
    const reveal=!!work().hidden,items=h('div',{class:'puzzle-treasures'},q.objects.map((id,i)=>h('span',{class:reveal&&i===q.missing?'gap':'',role:'img','aria-label':reveal&&i===q.missing?'Lücke':pictureName(id)},reveal&&i===q.missing?'?':picture(id))));
    scene.append(items);
    if(!reveal)answerArea.append(button('Ich habe sie mir gemerkt',()=>{if(locked)return;work().hidden=true;persist();draw();},'puzzle-memory-ready puzzle-memory-button',FK.icons.element('check')));
    else {body.querySelector('.puzzle-prompt').textContent='Welcher Gegenstand fehlt?';q.choices.forEach(v=>fillsGap(option(v,picture(v),'Diesen Gegenstand wählen: '+pictureName(v)),v,items.querySelector('.gap')));}
  }
  function renderNeighbours(q) {
    const saved=work().neighbours;
    const values=[0,1].map(i=>saved?.[i]===q.answer[i]?saved[i]:null);
    if(q.given==='left')values[0]=q.n-1;
    const row=h('div',{class:'puzzle-neighbours'}),slots=[];
    for(let i=0;i<3;i++){
      if(i===1){row.append(h('div',{class:'puzzle-number-card middle'},h('b',{text:q.n})));continue;}
      const pos=i===0?0:1, fixed=pos===0 && q.given==='left';
      const slot=h('div',{class:'puzzle-number-card'+(values[pos]!==null?' filled':''),'aria-label':pos===0?'Zahl davor':'Zahl danach'},h('b',{text:values[pos]??'?'}));
      if(!fixed)slot.dataset.neighbourSlot=pos;
      row.append(slot);slots[pos]=slot;
    }
    // 25 Nov (owner): tap instead of drag and drop. The fields fill in order: the first tap answers the first open
    // field (davor), the next one the second (danach), so the child decides which number comes before and which after.
    // A wrong number gets the usual retry ring and stays where it is. Once a field is filled, the next field is a new
    // question: the rings of earlier wrong taps disappear, because such a number can be right there (? 2 ?: 3 first is
    // wrong, after 1 it is the number after).
    function tap(value,tile){
      if(locked)return;
      const pos=values.findIndex(v=>v===null);
      if(pos<0)return;
      if(q.answer[pos]!==value){fail(tile,undefined,value);return;}
      answerArea.querySelectorAll('.puzzle-neighbour-tile.is-retry').forEach(t=>t.classList.remove('is-retry'));place(value,pos);
    }
    function place(value,pos){
      values[pos]=value;work().neighbours=values;persist();slots[pos].firstChild.textContent=value;slots[pos].classList.add('filled');
      used(answerArea.querySelector('[data-answer="'+value+'"]'));
      FK.playLog?.place?.('neighbour',{value,pos});
      // Like every other Rätsel, only the cards the child chose turn green (23 Nov review).
      if(values.every((v,i)=>v===q.answer[i])){slots.forEach(slot=>{if(slot?.dataset.neighbourSlot!==undefined)slot.classList.add('is-correct');});solved(slots[pos]);}
    }
    // A correctly placed card leaves the choices; its empty place keeps the others where they were.
    function used(tile){if(!tile)return;tile.classList.add('is-used');tile.setAttribute('aria-hidden','true');tile.disabled=true;}
    scene.append(row);
    for(const value of q.choices){
      let tile;tile=button('Zahl '+value,()=>tap(value,tile),'puzzle-answer puzzle-neighbour-tile',String(value));tile.dataset.answer=value;
      answerArea.append(tile);
      if(values.some((v,i)=>v===value&&!(i===0&&q.given==='left')))used(tile);
    }
  }
  function renderCompare(q) {
    const pair=h('div',{class:'puzzle-compare'});
    for(const [id,n]of [['left',q.a],['right',q.b]]){let node;node=button((id==='left'?'Erste Gruppe hat mehr Fische':'Zweite Gruppe hat mehr Fische')+' ('+n+(n===1?' Fisch':' Fische')+')',()=>choose(id,node),'puzzle-berry-plate',h('span',{},objects(q.item||'forest-berry',n)));node.dataset.answer=id;pair.append(node);}
    scene.append(pair);option('equal','=','Gleich viele');
  }
  function renderMirror(q) {
    const selected=new Set(Array.isArray(work().mirror)?work().mirror:[]),pair=h('div',{class:'puzzle-mirror'}),left=h('div',{class:'puzzle-mirror-grid',role:'img','aria-label':'Vorlage links: Blätter in '+q.left.map(i=>'Reihe '+(Math.floor(i/3)+1)+' Spalte '+(i%3+1)).join(', ')}),right=h('div',{class:'puzzle-mirror-grid'});
    for(let i=0;i<9;i++){
      left.append(h('span',{class:'puzzle-mirror-cell'+(q.left.includes(i)?' filled':'')},q.left.includes(i)?picture('forest-leaf'):''));
      let node;node=button('Spiegelfeld Reihe '+(Math.floor(i/3)+1)+' Spalte '+(i%3+1),()=>{
        if(locked)return;if(selected.has(i))selected.delete(i);else selected.add(i);node.classList.toggle('filled',selected.has(i));node.replaceChildren(selected.has(i)?picture('forest-leaf'):'');node.setAttribute('aria-pressed',String(selected.has(i)));work().mirror=[...selected];persist();
        if(selected.size===q.answer.length&&q.answer.every(v=>selected.has(v)))solved(right);
      },'puzzle-mirror-cell'+(selected.has(i)?' filled':''),selected.has(i)?picture('forest-leaf'):'');node.setAttribute('aria-pressed',String(selected.has(i)));node.dataset.cell=i;right.append(node);
    }
    pair.append(left,h('div',{class:'puzzle-mirror-line','aria-label':'Spiegellinie'}),right);scene.append(pair);
  }
  function renderVowels(q) {
    scene.append(picture(q.picture),h('p',{class:'puzzle-read-text'},Array.from(q.word).map((c,i)=>h('span',{class:i===q.index?'puzzle-letter-gap':'',text:i===q.index?'_':FK.text.word(c)}))));q.choices.forEach(v=>option(v,FK.text.word(v),v));
  }
  function renderSyllables(q) {
    let picked=Array.isArray(work().syllables)?work().syllables:[];
    const slots=h('div',{class:'puzzle-syllable-slots'}),chips=h('div',{class:'puzzle-syllable-chips'});
    const redraw=()=>{slots.replaceChildren(...q.parts.map((part,i)=>h('span',{class:'puzzle-syllable-slot'+(i<picked.length?' filled':'')},i<picked.length?FK.text.syllable(part).toLocaleUpperCase('de-CH'):'?')));chips.replaceChildren();q.order.forEach(i=>{
      let node;node=button(q.chips[i].toLocaleUpperCase('de-CH'),()=>{if(locked)return;const expected=q.parts[picked.length];if(q.chips[i]!==expected){fail(node);return;}picked.push(i);work().syllables=picked;persist();redraw();if(picked.length===q.parts.length)solved(slots);},'puzzle-syllable-chip',FK.text.syllable(q.chips[i]).toLocaleUpperCase('de-CH'));node.disabled=picked.includes(i);node.dataset.part=q.chips[i];chips.append(node);
    });};
    scene.append(picture(q.picture,'Bild: '+pictureName(q.picture)),slots);answerArea.append(chips);redraw();
  }
  function renderColours(q) {scene.append(h('p',{class:'puzzle-read-text',text:FK.text.word(q.text)}));q.choices.forEach(([name])=>option(name,picture('puzzle-flower-'+name),(['rosa','lila'].includes(name)?name:name+'e')+' Blume'));}
  /* «Now she asks» (version 13, owner's pick of 23 Dec 2026): a friend does the task, sometimes he errs, and the child checks
     him. What he says stands beside his portrait; answer buttons keep their row from the start, so nothing moves. */
  function says(text) {const line=body.querySelector('.puzzle-context>span:not(.forest-portrait)');line.classList.add('puzzle-says');line.textContent=FK.text.word(text);}
  function ask(text) {body.querySelector('.puzzle-prompt').textContent=text;}
  // The Igel's numbers, a list for each ladybird in the order in which he counts. His slip never hits the first one.
  function igelCounts(n,{slip,at}) {
    const odd=slip==='none'?-1:1+Math.floor(at*(n-1));let k=0;
    const tags=Array.from({length:n},(_,i)=>i!==odd?[++k]:slip==='skip'?[]:slip==='twice'?[++k,++k]:[k+=2]);
    return {tags,odd,said:k};
  }
  function renderJudge(q) {
    const bugs=new Set((Array.isArray(work().bugs)?work().bugs:q.preset).filter(i=>Number.isInteger(i)&&i>=0&&i<q.places));
    let step=bugs.size>=q.min&&['ask','find'].includes(work().step)?work().step:'set',count,go;
    const places=h('div',{class:'puzzle-places'});scene.append(places);answerArea.classList.add('puzzle-check-row');
    const bug=()=>picture(q.bugs[0]),list=()=>[...bugs].sort((a,b)=>a-b);
    function put(i,node){
      if(locked)return;const on=!bugs.has(i);if(on)bugs.add(i);else bugs.delete(i);work().bugs=list();persist();FK.playLog?.place?.('ladybird',{place:i,count:bugs.size});
      node.classList.toggle('is-free',!on);node.replaceChildren(on?bug():'');node.setAttribute('aria-label',on?'Marienkäfer wegnehmen':'Marienkäfer setzen');go.disabled=bugs.size<q.min;
    }
    // He has counted: his numbers stay on the ladybirds, and the empty places step back.
    function counted(){
      const order=list();count=igelCounts(order.length,q);
      places.replaceChildren(...Array.from({length:q.places},(_,i)=>{
        const k=order.indexOf(i);if(k<0)return h('span',{class:'is-away','aria-hidden':'true'});
        const tags=count.tags[k].map(n=>h('b',{class:'puzzle-tag',text:n})),label='Marienkäfer '+(k+1)+(tags.length?', Zahl '+count.tags[k].join(' und '):', ohne Zahl');
        if(step!=='find')return h('span',{class:'has-bug',role:'img','aria-label':label},bug(),...tags);
        const node=button(label,()=>point(k,node),'has-bug',[bug(),...tags]);node.dataset.cell=k;return node;
      }));
    }
    function verdict(){
      ask('Hat der Igel richtig gezählt?');says('Es sind '+count.said+'.');
      const card=(value,icon,text)=>{let node;node=button(text,()=>judge(value,node),'puzzle-answer puzzle-verdict',[FK.icons.element(icon),h('b',{text:FK.text.word(text)})]);node.dataset.answer=value;return node;};
      answerArea.replaceChildren(card('yes','check','Stimmt'),card('no','close','Stimmt nicht'));
    }
    function judge(value,node){
      if(locked)return;
      if(value!==q.answer){fail(node,'Der Igel zählt noch einmal. Schau genau zu.',value);return;}
      if(value==='yes'){solved(node,value);return;}
      still();FK.playLog?.place?.('igel',{said:count.said,ladybirds:bugs.size});step=work().step='find';persist();find();
    }
    function find(){
      ask('Welchen Käfer hat er falsch gezählt?');says('Oh! Zeig es mir.');counted();
      answerArea.querySelectorAll('button').forEach(b=>{b.disabled=true;b.classList.remove('is-retry');b.classList.toggle('is-chosen',b.dataset.answer==='no');});
    }
    function point(k,node){if(locked)return;if(k===count.odd)solved(node,k);else fail(node,'Diesen hat er richtig gezählt.',k);}
    if(step!=='set'){counted();verdict();if(step==='find')find();return;}
    says('Ich zähle sie dann!');
    for(let i=0;i<q.places;i++){let node;node=button(bugs.has(i)?'Marienkäfer wegnehmen':'Marienkäfer setzen',()=>put(i,node),bugs.has(i)?'':'is-free',bugs.has(i)?bug():'');node.dataset.cell=i;places.append(node);}
    go=button('Igel, zähl!',()=>{
      if(locked||bugs.size<q.min)return;step=work().step='ask';persist();counted();
      ask('Schau genau zu.');says('Eins, zwei …');answerArea.replaceChildren();happens(null,'count',true,verdict,{stays:false,name:'walk'});
    },'puzzle-plan-go puzzle-friend-go',[FK.friendsLibrary.portrait('hedgehog'),h('span',{text:FK.text.word('Zähl!')})]);
    go.disabled=bugs.size<q.min;answerArea.append(go);
  }
  // The Dachs reads a sentence and gets one word wrong. She taps that word and then gives him the right one.
  function renderCorrect(q) {
    const words=q.text.replace(/\.$/,'').split(' '),line=h('p',{class:'puzzle-read-text puzzle-words'});answerArea.classList.add('puzzle-check-row','is-words');
    scene.append(h('span',{class:'puzzle-true'},q.pictures.map(id=>picture(id,pictureName(id)))),line);
    const write=word=>line.replaceChildren(...words.map((w,i)=>i<words.length-1?word(w):h('span',{class:'puzzle-word-end'},word(w),'.')));
    function choices(){
      ask('Welches Wort passt?');says(q.wrong[0].toUpperCase()+q.wrong.slice(1)+'? Oh nein!');
      // The gap has room for the longest card, so the sentence stays as it is when a word goes in.
      const gap=h('span',{class:'puzzle-word gap',role:'img','aria-label':'Lücke'},q.choices.map(v=>h('i',{'aria-hidden':'true',text:FK.text.word(v)})),h('b',{text:'?'}));
      write(w=>w===q.wrong?gap:h('span',{class:'puzzle-word',text:FK.text.word(w)}));
      q.choices.forEach(v=>fillsGap(option(v,FK.text.word(v),v),v,gap,FK.text.word(v)));
    }
    if(work().step==='choose'){choices();return;}
    says('Ich lese dir vor.');
    write(w=>{let node;node=button(w,()=>{
      if(locked)return;
      if(w!==q.wrong){says('«'+w+'» stimmt.');fail(node,'«'+w+'» stimmt.',w);return;}
      FK.playLog?.place?.('word',{word:w});work().step='choose';persist();line.querySelectorAll('.is-retry').forEach(n=>n.classList.remove('is-retry'));
      locked=true;happens(node,w,true,()=>{locked=false;choices();},{stays:false,name:'mistake'});
    },'puzzle-word',FK.text.word(w));node.dataset.word=w;return node;});
  }
  function renderShapeMatch(q) {
    const sample=shape(q.form,q.rotation);
    sample.classList.add('puzzle-form-sample');
    // Rotated corners need the same space as upright shapes.
    sample.querySelector('svg').setAttribute('viewBox','-12 -12 124 124');
    scene.append(sample);
    q.choices.forEach(form=>option(form,shape(form),R.shapeNames[form]+' wählen'));
  }
  function renderLeaves(q) {
    scene.append(h('p',{class:'puzzle-read-text',text:FK.text.syllable(q.text)}));q.choices.forEach(v=>option(v,h('span',{class:'puzzle-syllable-leaf'},picture('forest-leaf'),h('b',{text:FK.text.syllable(v)})),v));
  }
  function draw() {
    clearTimeout(timer);still();locked=false;
    if(!session.review&&!session.gallery&&!FK.friendsLibrary.canPlay(game)){FK.go('friends');return;}
    if(!session.review&&!FK.puzzleReview.ready(game)){blocked();return;}
    if(session.round===session.questions.length){finish();return;}question=R.current(session);FK.puzzleScenes?.prepare(question);
    root.dataset.game=game;root.dataset.host=host;
    if(!session.review)FK.playLog?.show(question);
    body.replaceChildren(context(host,session.round,{total:session.questions.length,back:backButton,showTaskNumber:!!session.review,...(session.review?{taskNumber:FK.puzzleCatalogue.iterations(game).findIndex(it=>it.id===session.iterationIds[session.round])+1,taskTotal:FK.puzzleCatalogue.iterations(game).length}:{})}),progress(session.round,session.questions.length),h('h2',{class:'puzzle-prompt',text:question.prompt}));
    scene=h('div',{class:'puzzle-scene'});answerArea=h('div',{class:'puzzle-answers'});status=h('p',{class:'puzzle-status sr-only',role:'status','aria-live':'polite'});body.append(scene,answerArea,status);
    const renderers={nuts:renderCount,count:renderCount,reading:renderReading,rhyme:renderReading,add:renderAdd,subtract:renderSubtract,pattern:renderPattern,fireflies:renderFireflies,picnic:renderPicnic,matrix:renderMatrix,syllable:renderSyllable,robot:renderRobot,order:renderOrder,treasure:renderTreasure,neighbours:renderNeighbours,compare:renderCompare,mirror:renderMirror,vowels:renderVowels,syllables:renderSyllables,colours:renderColours,'shape-match':renderShapeMatch,leaves:renderLeaves,hide:renderHide,bridge:renderBridge,dam:renderDam,judge:renderJudge,correct:renderCorrect};
    FK.puzzleTouch?.show(question,scene);renderers[question.kind](question);body.scrollTop=0;
    if(session.review)FK.puzzleReview.attachPreview(root,session,advance);
    // Restore a pending correct transition without accepting the same answer twice.
    if(session.solved){locked=true;scene.classList.add('is-correct');body.querySelectorAll('button:not(.puzzle-listen):not(.btn-back)').forEach(b=>b.disabled=true);later(advance);}
    const heading=body.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
  function advance() {
    session.round++;session.solved=false;session.work={};persist();draw();
  }
  function finish() {
    // Keep return navigation available throughout the celebration.
    const complete=(...args)=>{FK.puzzleUI.completion(body,...args);body.prepend(backButton);};
    if(session.review){delete root.dataset.reviewIteration;complete(host,()=>FK.puzzleReview.finishPreview(session));return;}
    if(session.gallery){complete(host,()=>FK.go('puzzle-gallery'));return;}   // a gallery round leaves no trace
    if(origin==='friends'&&FK.friends?.mail().host===host&&FK.friends.mail().phase==='to-friend'&&!FK.friends.completeMail(host)){
      announcement(FK.friends.error||'Bitte nochmals versuchen.');return;
    }
    FK.playLog?.finish();
    R.complete(game);
    FK.puzzleDreams?.keep(host,session.questions);
    FK.progress.finish('puzzle',game+':1',0);
    FK.friendsLibrary.complete(host,game);
    complete(host,()=>{
      FK.playLog?.celebration();
      if(origin==='forest-book')FK.go('forest-book');else FK.friendsPuzzleCompleted(host);
    });
  }
  function blocked(){FK.playLog?.stop('review_required');body.replaceChildren(backButton,h('section',{class:'puzzle-review-blocked'},FK.friendsLibrary.portrait(host),h('h2',{text:"Dieses Rätsel wartet auf Freigabe."}),h('p',{text:'Eine erwachsene Person prüft zuerst alle Aufgaben.'})));}
  // Child play, gallery rounds and adult reviews end with the identical five-leaf celebration.
  function completion(container,owner,done) {
    const card=h('section',{class:'puzzle-completion',role:'status'},
      h('div',{class:'puzzle-completion-wreath'},Array.from({length:8},(_,i)=>h('span',{style:{'--i':i}},FK.visual.art(i%3?'forest-leaf':'forest-flower'))),FK.friendsLibrary.portrait(owner)),
      progress(5,5),h('h2',{text:'Juhuii, geschafft!'}),h('p',{text:'Dein Waldfreund freut sich mit dir.'}));
    container.replaceChildren(card);FK.sound.rainbow();
    let cancelled=false,timeout;
    const finishWhenVisible=()=>{if(cancelled)return;if(document.hidden||document.querySelector('.modal')){timeout=setTimeout(finishWhenVisible,250);return;}done();};
    timeout=setTimeout(finishWhenVisible,2200);
    // Navigation cancels completion, so a stale celebration never pulls a child out of another game.
    const unsubscribe=FK.on('screen',()=>{if(!card.isConnected||container.closest('.screen')?.hidden){cancelled=true;clearTimeout(timeout);unsubscribe();}});
    return ()=>{cancelled=true;clearTimeout(timeout);unsubscribe();};
  }
  let cancelCompletion=()=>{};
  FK.puzzleUI={pictureName,picture,shape,progress,context,completion:(...args)=>{cancelCompletion();cancelCompletion=completion(...args);return cancelCompletion;}};
  FK.screen('puzzle',{
    build(el){
      root=el;backButton=FK.ui.topbar({stars:false,onBack:()=>FK.go(origin,session?.review?{reviewPuzzle:game}:{},{isBack:true})}).querySelector('.btn-back');body=h('div',{class:'puzzle-paper scroll'});root.append(body);FK.play.bindTouch(root);
      // A touch ends a wrong scene like the next tap does, but not one that the Aufgabe waits for.
      FK.puzzleTouch?.bind(body,()=>{if(!alive||locked||playing?.holds)return false;still();return true;});FK.on('puzzle-review-change',()=>{if(alive&&session&&!session.review&&!FK.puzzleReview.ready(game)){clearTimeout(timer);locked=true;blocked();}});
    },
    enter(params){
      alive=true;root.scrollTop=0;game=params.game;const entry=FK.friendsLibrary.catalogue().find(g=>g.id===game);
      // A removed or unknown Rätsel (old link, saved state) returns the child to the forest, never to an adult page.
      if(!entry||entry.screen!=='puzzle'){FK.go(['puzzle-review','puzzle-gallery'].includes(params.returnTo)?params.returnTo:'friends');return;}
      origin=['forest-book','puzzle-review','puzzle-gallery'].includes(params.returnTo)?params.returnTo:'friends';host=entry.host;root.dataset.host=host;root.setAttribute('aria-label',entry.title);
      session=null;root.querySelector('.review-reject')?.remove();delete root.dataset.reviewIteration;
      if(params.reviewIteration||params.reviewQueue||params.reviewRound)session=FK.puzzleReview.previewSession(game,params.reviewIteration);
      else if(params.gallery){session=FK.puzzleReview.gallerySession(game);if(!session){FK.go('puzzle-gallery');return;}}
      if(!session){if(!FK.friendsLibrary.canPlay(game)){FK.go('friends');return;}if(!FK.puzzleReview.ready(game)){blocked();return;}session=R.start(game);}
      FK.playLog?.begin(session);draw();
      root.querySelector('.btn-back').setAttribute('aria-label',session.review?"Zur Rätsel-Prüfung":session.gallery?"Zur Rätsel-Galerie":origin==='forest-book'?'Zurück zu Waldspiele':'Zurück zum Wald');
    },
    leave(){FK.playLog?.stop();alive=false;clearTimeout(timer);still();cancelCompletion();locked=true;}
  });
})();
