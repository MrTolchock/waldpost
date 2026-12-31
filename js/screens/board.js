/* The screen of the Rätsel that are played in the forest itself (the Waage at the pond, Walduhr, the pool of the Fisch, the drum, the chestnuts and the list of the Igel, the bench of the Dachs, the letters of the Maus): no paper and no frame, the 3D forest
   fills it, and only the question, the answer cards and the way back lie on it. Everything seen in 3D belongs to
   js/friends/boards/; rounds, records, reviews and the letters work exactly as on the painted page (js/screens/puzzle.js).
   A page of its own, so that a change here never reopens a review of the painted Rätsel. */
(function () {
  'use strict';
  const FK=window.FK,h=FK.h,R=FK.puzzleRounds,AFTER=1900,PLACE={add:'lake',syllable:'birch',balance:'pond',count:'stump',treasure:'bank','friends-badger':'sett',vowels:'meadow'};
  let root,backButton,page,touch,gate,cover,context,ask,answers,low,status,session,game,host,origin,question,phase='',stroke=null,carries=false,locked=false,alive=false,entered=false,timer=0,run=0,laid=null;
  const S=()=>FK.friendsBoards,calm=()=>!!FK.reduced;
  const say=text=>{status.textContent=text;};
  const persist=()=>{if(!session.review&&!session.gallery)R.save(session);};
  const spoken=m=>{const t=((Math.round(m)%720)+720)%720;return (Math.floor(t/60)||12)+' Uhr'+(t%60?' '+t%60:'');};
  function later(fn,delay){clearTimeout(timer);timer=setTimeout(()=>{if(!alive)return;if(document.hidden||document.querySelector('.modal')){later(fn,250);return;}fn();},delay);}
  function button(label,fn,cls,content=label){return h('button',{type:'button',class:'bd-tile '+cls,'aria-label':label,onclick:event=>{FK.sound.tick();FK.playLog?.button(label,event.currentTarget);fn();}},content);}
  function wrong(value,text){say(text);if(!session.review)FK.playLog?.answer(value,false,text);}
  /** `shown`: the scene first shows why the answer is right, then calls back. */
  function solved(node,value,shown=done=>done(),after=AFTER){
    if(locked)return;
    if(session.review&&!FK.puzzleReview.sessionDecision(session,'approved')){FK.puzzleReview.saveFailure(()=>solved(node,value));return;}
    locked=true;session.solved=true;persist();root.querySelector('.review-reject')?.setAttribute('disabled','');
    node?.classList.add('is-right');for(const b of answers.children)b.disabled=true;
    if(!session.review)FK.playLog?.answer(value,true);const mine=run;
    shown(()=>{if(mine!==run||!alive)return;FK.sound.right();say('Das passt!');S().solved(slices(session.round+1));later(advance,after);});
  }
  // A review can hold more than five Aufgaben: the five slices then stand for the whole queue, as the leaves do.
  const slices=n=>{const total=session.questions.length;return total?Math.floor(5*n/total):5;};
  const scale=node=>node.getBoundingClientRect().width/(node.offsetWidth||1)||1;
  /** Where something on the page lies in the canvas's own pixels. */
  const spot=(x,y)=>{const r=page.getBoundingClientRect(),k=page.offsetWidth/(r.width||1);return [(x-r.left)*k,(y-r.top)*k];};

  /** A tap always counts: it ends the way in, or waits the moment until the scene stands still. The last tap wins. */
  let waiting=0;
  function when(fn){clearInterval(waiting);if(locked)return;if(!S().busy||S().skip()){fn();return;}const mine=run;waiting=setInterval(()=>{if(!alive||mine!==run||locked)clearInterval(waiting);else if(!S().busy){clearInterval(waiting);fn();}},50);}

  // ── Waage: a card is tapped or drawn onto the scale; the scale itself shows whether it fits. ──
  function renderBalance(q){
    ask.textContent=q.prompt;
    for(const value of q.choices.slice().sort((a,b)=>a-b)){let node;node=button(String(value),()=>when(()=>lay(value,node)),'bd-number');node.dataset.answer=value;drag(node,(x,y)=>when(()=>lay(value,node,x,y)));answers.append(node);}
    laid=[...answers.children].find(n=>Number(n.dataset.answer)===session.work.laid)||null;laid?.classList.add('is-away');
  }
  /** The card flies from its place in the row onto the scale (`on`), or from there back to its place. */
  async function fly(node,on,x=0,y=0){
    const from=node.getBoundingClientRect(),[left,top]=spot(from.left+x,from.top+y),[right]=spot(from.right+x,0),to=S().slot(),width=right-left,height=width*node.offsetHeight/node.offsetWidth,k=width/node.offsetWidth;
    const card=node.cloneNode(true);card.classList.remove('is-away');card.classList.add('bd-fly');card.setAttribute('aria-hidden','true');card.tabIndex=-1;Object.assign(card.style,{left:left+'px',top:top+'px',width:node.offsetWidth+'px',height:node.offsetHeight+'px',transformOrigin:'0 0',transform:'scale('+k+')'});page.append(card);
    const way=[{transform:'scale('+k+')'},{transform:'translate('+(to.x-left-to.w/2)+'px,'+(to.y-top-height*to.w/width/2)+'px) scale('+to.w/width*k+')'}];
    await card.animate(on?way:way.reverse(),{duration:calm()?1:380,easing:'cubic-bezier(.4,.1,.3,1)',fill:'forwards'}).finished.catch(()=>{});return card;
  }
  async function lay(value,node,x=0,y=0){
    const mine=run;S().hold(true);laid?.classList.remove('is-away');laid=node;if(S().board.thing.mine.v!==null)S().board.thing.put(null);
    const flown=fly(node,true,x,y);node.classList.add('is-away');const card=await flown;
    if(mine!==run||!alive){card.remove();return;}
    S().put(value);session.work.laid=value;persist();FK.playLog?.place?.('card',{value});requestAnimationFrame(()=>requestAnimationFrame(()=>card.remove()));
    const diff=S().diff;if(diff)wrong(value,diff>0?'Die rechte Seite ist zu schwer.':'Die rechte Seite ist zu leicht.');
    later(()=>{if(mine!==run)return;S().hold(false);if(!diff)solved(node,value);},calm()?150:450);
  }
  /** A tap on the card in the scale: it goes back to its place among the others. */
  async function takeBack(){
    const node=laid,mine=run;if(!node)return;laid=null;delete session.work.laid;persist();S().hold(true);const flown=fly(node,false);S().take();const card=await flown;card.remove();
    if(mine!==run||!alive)return;node.classList.remove('is-away');S().hold(false);
  }
  // ── Waage with the little frogs: as many as she says leap off the heavier side; the scale shows whether it is right. After a wrong number they leap back on. ──
  const sentence=(q,n)=>{return Math.max(q.left,q.right)+' − '+n+' = '+Math.min(q.left,q.right);};
  function renderFrogs(q){
    ask.textContent=q.prompt;
    for(const value of q.choices.slice().sort((a,b)=>a-b)){let node;node=button(String(value),()=>when(()=>{
      const mine=run;for(const b of answers.children)b.classList.remove('is-chosen');
      if(value===q.answer){solved(node,value,done=>S().hop(value,()=>{if(mine!==run||!alive)return;words(sentence(q,value),value===1?'1 Frosch mehr.':value+' Frösche mehr.');ask.classList.add('is-good');done();}),2100);return;}
      node.classList.add('is-chosen');S().hop(value,()=>{
        if(mine!==run||!alive)return;node.classList.remove('is-chosen');node.classList.add('is-wrong');node.disabled=true;FK.sound.undo();S().shrug();
        wrong(value,value>q.answer?'Jetzt sind es zu wenige.':'Es sind noch zu viele.');
        // She sees that the scale is crooked; then they all come back, so that she can count both sides again.
        S().hold(true);later(()=>{if(mine===run)S().refill(()=>{if(mine===run&&alive)S().hold(false);});},900);});
    }),'bd-number');node.dataset.answer=value;answers.append(node);}
  }
  function drag(node,drop){
    let press=null;const end=event=>{if(!press||event.pointerId!==press.id)return;const {moved,x,y}=press,over=moved&&event.type==='pointerup'&&y<-node.offsetHeight*.6;press=null;node.style.translate='';node.classList.remove('is-drawn');if(moved){event.fkPlayHandled=true;FK.play?.consumeGesture(event);event.preventDefault();}if(over){FK.sound.tick();FK.playLog?.button('Karte auf die Waage ziehen',node);drop(x,y);}};
    node.addEventListener('pointerdown',event=>{if(locked||!event.isPrimary||event.button!==0)return;press={id:event.pointerId,from:[event.clientX,event.clientY],moved:false};node.setPointerCapture(event.pointerId);});
    node.addEventListener('pointermove',event=>{if(!press||event.pointerId!==press.id)return;const x=event.clientX-press.from[0],y=event.clientY-press.from[1];if(!press.moved&&Math.hypot(x,y)<8)return;press.moved=true;press.x=x;press.y=y;const k=scale(node);node.style.translate=x/k+'px '+y/k+'px';node.classList.add('is-drawn');FK.play?.consumeGesture(event);event.preventDefault();});
    node.addEventListener('pointerup',end);node.addEventListener('pointercancel',end);
  }

  // ── Walduhr: she turns the long hand on the clock itself and the short one follows; only the check mark answers. ──
  // Where nothing narrows the choice (clock, drum, basket, laying chestnuts) she is never stuck: after three wrong tries the
  // right answer is shown and the Rätsel goes on. The same try twice in a row, or the same time again, counts once.
  const TRIES=3;
  /** One more wrong try; true when it was the last one. */
  function tried(value,known=list=>list.at(-1)===value){const list=session.work.tried||[];if(known(list))return false;session.work.tried=[...list,value];persist();return list.length+1>=TRIES;}
  /** `show(done)` lets her see what is right, then the next Aufgabe comes. No praise and no approval in the review. */
  function reveal(show,rest){
    locked=true;session.solved=true;persist();for(const b of answers.children)b.disabled=true;const mine=run,on=fn=>()=>{if(mine===run&&alive)fn();};FK.playLog?.place?.('shown',{});
    later(on(()=>show(on(()=>later(on(()=>{S().over(slices(session.round+1)>4);later(advance,900);}),rest)))),900);
  }
  function shown(q){reveal(done=>{S().lead(q.answer);const text='Schau, so steht die Uhr richtig.';ask.textContent=text;say(text);done();},calm()?1700:3300);}
  function renderClock(q){
    ask.replaceChildren(h('span',{text:q.text}),' ',h('span',{text:q.prompt}));let node;
    node=button('Fertig',()=>when(()=>{
      const time=Math.round(S().time);
      // Both hands stand right: the light goes to the hour of the day that was asked for.
      if(((time-q.answer)%720+720)%720===0){S().set(q.answer);solved(node,time);return;}
      node.classList.remove('is-wrong');void node.offsetWidth;node.classList.add('is-wrong');S().shrug();FK.sound.undo();wrong(time,'Versuche es noch einmal.');
      const at=((time%720)+720)%720;if(tried(at,list=>list.includes(at)))shown(q);
    }),'bd-check',FK.icons.element('check'));answers.append(node);
  }
  function turned(time,rest){for(const b of answers.children)b.classList.remove('is-wrong');touch.setAttribute('aria-valuetext',spoken(time));touch.setAttribute('aria-valuenow',((Math.round(time)%720)+720)%720);if(rest){session.work.time=time;persist();FK.playLog?.place?.('hands',{time});}}

  // ── Pool of the Fisch: she opens the logs and the trout swim in or out. She may answer before or after. ──
  const sum=(q,n)=>q.a+(q.kind==='add'?' + ':' − ')+q.b+' = '+n;
  const words=(line,text)=>ask.replaceChildren(h('span',{class:'bd-sum',text:line}),' ',h('span',{text}));
  function renderPool(q){
    words(sum(q,'?'),q.prompt);
    for(const value of q.choices.slice().sort((a,b)=>a-b)){let node;node=button(String(value),()=>when(()=>{
      if(value!==q.answer){node.classList.add('is-wrong');node.disabled=true;FK.sound.undo();S().shrug();wrong(value,'Schau nochmals.');S().swim();return;}
      solved(node,value,done=>S().swim(()=>{ask.classList.add('is-good');words(sum(q,value),q.kind!=='add'?'Es bleiben '+value+(value===1?' Fisch.':' Fische.'):value>10?'10 und '+(value-10):'Es sind '+value+' Fische.');done();}),2100);
    }),'bd-number');node.dataset.answer=value;answers.append(node);}
  }
  /** The closed logs as something to tap, where the scene says they are. */
  function logs(at){gate.hidden=!at;if(at)Object.assign(gate.style,{left:at.x+'px',top:at.y+'px',width:at.w+'px',height:at.h+'px'});}

  // ── Drum: she says the word and drums it. A tap on the log gives the acorns back; only the check mark answers. ──
  function renderDrum(q){
    const word=FK.text.word(q.word),again='Sprich es nochmals und trommle neu.';words(word,q.prompt);let node;
    node=button('Fertig',()=>when(()=>{
      const n=S().beats;if(!n)return;
      if(n!==q.answer){words(word,again);node.classList.remove('is-wrong');void node.offsetWidth;node.classList.add('is-wrong');node.disabled=true;S().shrug();S().back();FK.sound.undo();wrong(n,again);delete session.work.beats;persist();if(tried(n,()=>false))reveal(done=>apart(q.answer,()=>{say(q.answer===1?'1 Silbe':q.answer+' Silben');done();},true),1500);return;}
      solved(node,n,done=>apart(n,done),2200);
    }),'bd-check',FK.icons.element('check'));node.disabled=!session.work.beats;answers.append(node);
    /** The word comes apart into its syllables, drummed once more; `throws`: the acorns are thrown for her. */
    function apart(n,done,throws=false){
        const parts=q.parts.map(p=>h('span',{class:'bd-syl',text:FK.text.word(p)}));ask.replaceChildren(h('span',{class:'bd-sum','aria-label':q.word},parts),' ',h('span',{class:'bd-count',text:n===1?'1 Silbe':n+' Silben'}));ask.classList.add('is-spoken');if(!throws)ask.classList.add('is-good');
        S().speak(n,k=>parts[k].classList.add('is-on'),()=>{ask.classList.remove('is-spoken');done();},throws);
    }
  }
  function drummed(what){
    if(!what)return;const n=S().beats,node=answers.firstElementChild;if(node){node.disabled=!n;node.classList.remove('is-wrong');}
    if(n)session.work.beats=n;else delete session.work.beats;persist();FK.playLog?.place?.('drum',{beats:n});say(String(n));
  }

  // ── At the Igel's: what is right is counted once more, board by board or thing by thing. ──
  function counted(parts,what,sign,text,done,good=true){
    const spans=parts.map(p=>h('span',{class:'bd-part',text:String(p)}));ask.replaceChildren(h('span',{class:'bd-sum'+(sign===' + '?'':' is-long')},spans.flatMap((s,i)=>i?[sign,s]:[s])),' ',h('span',{class:'bd-count',text}));ask.classList.add('is-spoken');if(good)ask.classList.add('is-good');
    S().tell(what,k=>spans[k].classList.add('is-on'),()=>{ask.classList.remove('is-spoken');done();});
  }
  const again=node=>{node.classList.remove('is-wrong');void node.offsetWidth;node.classList.add('is-wrong');FK.sound.undo();S().shrug();};
  // Chestnuts: she strokes them into boards of ten, then says how many they are; or she lays down as many as are asked for.
  function renderNuts(q){
    const tens=Math.floor(q.answer/10),parts=[...Array(tens).fill(10),...(q.answer%10?[q.answer%10]:[])],told=(done,good)=>counted(q.answer<10&&q.answer>5?[5,q.answer-5]:parts,q.answer<10&&q.answer>5?[0,0]:parts.map((_,k)=>k),' + ',q.answer+' Kastanien',done,good),right=(node)=>solved(node,q.answer,done=>told(done),2100);
    if(q.lay){phase='lay';words(q.answer+' Kastanien',q.prompt);let node;node=button('Fertig',()=>when(()=>{const n=S().board.total;if(n===q.answer){right(node);return;}const text=n>q.answer?'Das sind zu viele.':'Das sind zu wenige.';again(node);words(q.answer+' Kastanien',text);wrong(n,text);if(tried(n))reveal(done=>{words(q.answer+' Kastanien','Schau, so viele sind es.');S().mend(q.answer,()=>told(done,false));},1500);}),'bd-check',FK.icons.element('check'));node.disabled=true;answers.append(node);return;}
    phase='count';ask.textContent=q.others?'Lege nur die Kastanien in die Brettchen.':'Lege die Kastanien in die Brettchen.';
    for(const value of q.choices.slice().sort((a,b)=>a-b)){let node;node=button(String(value),()=>when(()=>{
      if(value===q.answer){right(node);return;}node.classList.add('is-wrong');FK.sound.undo();S().shrug();wrong(value,'Schau nochmals.');
    }),'bd-number');node.dataset.answer=value;node.disabled=true;answers.append(node);}
  }
  // The Igel's list: she keeps it in her head, sends it up and packs the basket. When it does not fit, the list comes down again.
  function renderList(q){
    phase='list';ask.textContent=q.prompt;let node;
    node=button('Fertig',()=>when(()=>{
      if(phase==='list'){phase='pack';node.disabled=true;ask.textContent=q.change?'Halt! Statt der '+FK.text.word(q.change[0])+' lieber die '+FK.text.word(q.change[1])+'.':'Lege alles in den Korb.';S().packs();return;}
      const kinds=[...new Set(q.answer)],names=q.lines&&!q.change&&q.lines.length<q.list.length?q.lines:kinds,told=(text,done,good)=>counted(names.map(w=>FK.text.word(w)),kinds,', ',text,done,good);
      const have=S().board.packed;if(have.slice().sort().join()!==q.answer.slice().sort().join()){const text='Das stimmt noch nicht. Schau die Liste nochmals an.';again(node);wrong(have.join(', '),text);if(tried(have.join(', '),()=>false)){reveal(done=>{ask.textContent='Schau, das gehört in den Korb.';S().mend(q.answer,()=>told('Das war die Liste.',done,false));},1500);return;}phase='list';ask.textContent=text;S().listAgain(q);return;}
      solved(node,have.join(', '),done=>told('Alles im Korb!',done),2100);
    }),'bd-check',FK.icons.element('check'));node.disabled=true;answers.append(node);
  }
  // ── At the Dachs's: she reads and puts the things where he wants them; only the check mark answers. ──
  function renderTidy(q){
    const parts=q.parts.map(([t])=>h('span',{class:'bd-part is-on',text:FK.text.word(t)})),rule=h('span',{class:'bd-count',text:q.prompt}),put=text=>{rule.textContent=text;};
    ask.replaceChildren(h('span',{class:'bd-text'},parts.flatMap((s,i)=>i?[' ',s]:[s])),' ',rule);let node;
    /** The text once more, part by part, and the things it speaks of jump. */
    const told=(text,done,good)=>{for(const s of parts)s.classList.remove('is-on');ask.classList.add('is-spoken');if(good)ask.classList.add('is-good');S().tell(q.parts.map(p=>p[1]),k=>parts[k].classList.add('is-on'),()=>{ask.classList.remove('is-spoken');put(text);if(q.sit)S().doze();done();});};
    node=button('Fertig',()=>when(()=>{
      const B=S().board,now=B.items.filter(i=>i.slot!==i.home).map(i=>i.w+' '+i.slot.at).join(', ');if(B.right){solved(node,now,done=>told('Das passt!',done,true),q.sit?4200:2100);return;}
      const text='Das stimmt noch nicht. Lies nochmals.',mine=run;again(node);wrong(now,text);
      if(tried(now,()=>false)){reveal(done=>{const text='Schau, so ist es richtig.';put(text);say(text);S().mend(q.answer,()=>told(text,done,false));},q.sit?3800:1700);return;}
      // She sees for a moment what she did; then everything lies as at the start, so that it fits the text again.
      put(text);S().hold(true);later(()=>{if(mine!==run)return;S().hold(false);S().untidy();},calm()?400:850);
    }),'bd-check',FK.icons.element('check'));node.disabled=true;answers.append(node);
  }
  // ── At the Maus's: she lays the name of the thing from wooden letters; only the check mark answers. ──
  function renderLetters(q){
    ask.textContent=q.prompt;let node;const parts=q.parts.map((p,i)=>[q.parts.slice(0,i).join('').length,p.length]);
    /** The word once more, syllable by syllable; then the text calls the thing by its name. */
    const told=(done,good)=>{if(good)ask.classList.add('is-good');S().tell(parts,()=>{},()=>{const text='Das ist '+q.name+'.';ask.textContent=text;say(text);done();});};
    node=button('Fertig',()=>when(()=>{
      const B=S().board,now=B.said;if(B.right){solved(node,now,done=>told(done,true),2100);return;}
      const text='Das stimmt noch nicht. Versuche es nochmals.',mine=run;again(node);wrong(now,text);
      if(tried(now,()=>false)){reveal(done=>{const text='Schau, so ist es richtig.';ask.textContent=text;say(text);S().mend(q.word,()=>told(done,false));},1700);return;}
      // She sees for a moment what she laid; then every letter goes back to its place.
      ask.textContent=text;S().hold(true);later(()=>{if(mine!==run)return;S().hold(false);S().untidy();},calm()?400:850);
    }),'bd-check',FK.icons.element('check'));node.disabled=true;answers.append(node);
  }
  /** `did`: what her finger just did to a thing. */
  function moved(did){
    if(!did)return;for(const b of answers.children)b.classList.remove('is-wrong');if(question.kind==='letters'){if(did==='take')ask.textContent=question.prompt;if(did==='put')FK.playLog?.place?.('letters',{laid:S().board.said});return;}if(did==='take'){const r=ask.querySelector('.bd-count');if(r)r.textContent=question.prompt;}
    if(did==='put')FK.playLog?.place?.('things',{lies:S().board.items.map(i=>i.w+' '+i.slot.at).join(', ')});
  }
  /** Every picture: what she may tap now. */
  function state(){
    const q=question,B=S().board;if(!q||!B||!['count','treasure','tidy','letters'].includes(q.kind)||locked)return;const free=!S().busy&&B.resting;let can;
    if(q.kind==='treasure')can=free&&(phase==='list'?B.shows==='list':B.packed.length>0);
    else if(q.kind==='tidy')can=free&&B.moved;
    else if(q.kind==='letters')can=free&&B.ready;
    else if(q.lay)can=free&&B.total>0;
    else{can=free&&B.went>0&&!B.loose;if(can&&phase==='count'){phase='answer';ask.textContent=q.prompt;say(q.prompt);}}
    for(const b of answers.children){const off=!can||!q.lay&&q.kind==='count'&&b.classList.contains('is-wrong');if(b.disabled!==off)b.disabled=off;}
  }
  /** Her finger at a point of the canvas: a tap takes one, a stroke takes every chestnut it passes. */
  function finger(x,y,first){
    if(locked||phase==='answer'||phase==='list')return;const did=S().finger(x,y,first);if(!did||did==='other')return;for(const b of answers.children)if(b.classList.contains('bd-check'))b.classList.remove('is-wrong');
    if(question.lay)words(question.answer+' Kastanien',question.prompt);const B=S().board;if(first)FK.playLog?.place?.(question.kind==='count'?'chestnuts':'basket',question.kind==='count'?{total:B.total}:{things:B.packed.join(', ')});
  }

  const renderers={balance:renderBalance,frogs:renderFrogs,clock:renderClock,add:renderPool,subtract:renderPool,syllable:renderDrum,count:renderNuts,treasure:renderList,tidy:renderTidy,letters:renderLetters};
  function draw(opening=false){
    clearTimeout(timer);run++;locked=false;laid=stroke=null;carries=false;phase='';page.querySelectorAll('.bd-fly').forEach(n=>n.remove());
    if(!session.review&&!session.gallery&&!FK.friendsLibrary.canPlay(game)){FK.go('friends');return;}
    if(!session.review&&!FK.puzzleReview.ready(game)){blocked();return;}
    if(session.round===session.questions.length){finish();return;}
    question=R.current(session);root.dataset.game=game;root.dataset.kind=question.kind;ask.classList.remove('is-cheer','is-good','is-spoken');answers.replaceChildren();answers.hidden=false;say('');
    if(!session.review)FK.playLog?.show(question);
    const total=session.questions.length,all=session.review&&FK.puzzleCatalogue.iterations(game);
    context.replaceChildren(session.review?h('b',{class:'bd-number-of',text:(all.findIndex(it=>it.id===session.iterationIds[session.round])+1)+' / '+all.length}):h('span',{class:'sr-only',text:session.round+' von '+total+' Aufgaben geschafft'}));
    renderers[question.kind](question);
    if(question.kind==='clock'){for(const [k,v]of Object.entries({role:'slider',tabindex:'0','aria-label':'Uhr','aria-valuemin':'0','aria-valuemax':'719'}))touch.setAttribute(k,v);}
    else{for(const k of ['role','tabindex','aria-label','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext'])touch.removeAttribute(k);}
    if(question.kind==='count'||question.kind==='treasure'){touch.setAttribute('role','img');touch.setAttribute('aria-label',question.kind==='count'?'Kastanien auf einem Baumstumpf und Brettchen mit zehn Mulden':'Die Liste des Igels, ein Laubhaufen und ein Korb');}
    if(question.kind==='tidy'){touch.setAttribute('role','img');touch.setAttribute('aria-label','Vor dem Bau des Dachses: ein Baumstumpf, eine Bank, ein Korb und Dinge aus dem Wald');}
    if(question.kind==='letters'){touch.setAttribute('role','img');touch.setAttribute('aria-label','Bei der Maus: ein Baumstumpf, ein gespaltener Baumstamm mit Mulden und Buchstaben aus Holz');}
    if(question.kind==='syllable'){touch.setAttribute('role','button');touch.setAttribute('tabindex','0');touch.setAttribute('aria-label','Trommel');}
    if(session.review)FK.puzzleReview.attachPreview(root,session,advance);
    const kept=session.work,start=Number.isFinite(kept.time)?kept.time:question.start,card=question.choices?.includes(kept.laid)?kept.laid:null;
    S().show(question.kind,question.kind==='clock'?{...question,start}:{...question,laid:card,beats:kept.beats},slices(session.round),opening);if(question.kind==='clock')turned(start,false);
    // Restore a pending correct transition without accepting the same answer twice.
    if(session.solved){locked=true;for(const b of answers.children)b.disabled=true;later(advance,900);}
    ask.tabIndex=-1;ask.focus({preventScroll:true});
  }
  function advance(){session.round++;session.solved=false;session.work={};persist();draw();}
  /** The ending: the whole place once more, the last slice turned, Fuchs dances. */
  function celebrate(done){
    const mine=run,cheer=()=>{if(mine!==run||!alive)return;ask.textContent='Juhuii, geschafft!';ask.classList.add('is-cheer');say('Juhuii, geschafft!');answers.hidden=true;low.classList.remove('is-hidden');FK.sound.rainbow();};
    const go=()=>{if(mine!==run||!alive)return;if(document.hidden||document.querySelector('.modal')){later(go,250);return;}done();};
    context.replaceChildren();if(!S().board||S().busy){page.append(h('div',{class:'bd-ending'}));FK.puzzleUI.completion(page.querySelector('.bd-ending'),host,go);return;}   // nothing hangs there: the round was already solved when she came back
    S().finale(cheer,go);
  }
  function finish(){
    if(session.review){delete root.dataset.reviewIteration;celebrate(()=>FK.puzzleReview.finishPreview(session));return;}
    if(session.gallery){celebrate(()=>FK.go('puzzle-gallery'));return;}   // a gallery round leaves no trace
    if(FK.friends?.mail().host===host&&FK.friends.mail().phase==='to-friend'&&!FK.friends.completeMail(host)){say(FK.friends.error||'Bitte nochmals versuchen.');return;}
    FK.playLog?.finish();R.complete(game);FK.progress.finish('puzzle',game+':1',0);FK.friendsLibrary.complete(host,game);
    celebrate(()=>{FK.playLog?.celebration();FK.friendsPuzzleCompleted(host);});
  }
  function blocked(){FK.playLog?.stop('review_required');S().close();low.classList.add('is-hidden');page.append(h('section',{class:'puzzle-review-blocked bd-ending'},FK.friendsLibrary.portrait(host),h('h2',{text:"Dieses Rätsel wartet auf Freigabe."}),h('p',{text:'Eine erwachsene Person prüft zuerst alle Aufgaben.'})));cover.classList.add('is-on');}
  const away=()=>FK.go(origin,session?.review?{reviewPuzzle:game}:{},{isBack:true});
  // The Waldkauz pulls the thing up (the Fisch swims off), then she stands in the forest again. A second tap does not wait for him.
  function leave(){if(entered==='leaving'||!S()?.on||locked&&!answers.hidden&&session.round===session.questions.length){away();return;}entered='leaving';run++;clearTimeout(timer);locked=true;const mine=run;S().leave(()=>{if(alive&&mine===run)away();});}

  FK.screen('board',{
    build(el){
      root=el;backButton=FK.ui.topbar({stars:false,onBack:leave}).querySelector('.btn-back');
      touch=h('div',{class:'bd-touch'});gate=h('button',{type:'button',class:'bd-gate',hidden:true,'aria-label':'Baumstämme öffnen',onclick:event=>{if(locked)return;FK.sound.tick();FK.playLog?.button('Baumstämme öffnen',event.currentTarget);S().swim();}});cover=h('div',{class:'bd-cover is-on','aria-hidden':'true'});context=h('div',{class:'puzzle-context bd-context'});ask=h('h2',{class:'bd-ask'});answers=h('div',{class:'bd-answers'});low=h('div',{class:'bd-low is-hidden'},ask,answers);status=h('p',{class:'sr-only',role:'status','aria-live':'polite'});
      page=h('div',{class:'bd-page'},touch,gate,low,cover,h('div',{class:'puzzle-context bd-back'},backButton),context,status);root.append(page);FK.play.bindTouch(root);
      page.addEventListener('pointerdown',event=>{if(!event.target.closest('button')&&S()?.skip()){event.stopPropagation();event.preventDefault();}},true);
      touch.addEventListener('pointerdown',event=>{if(locked||!event.isPrimary||!S()?.on)return;const at=spot(event.clientX,event.clientY);
        if(question?.kind==='balance'){if(S().laid(...at))when(takeBack);return;}
        if(question?.kind==='count'||question?.kind==='treasure'){event.preventDefault();if(question.kind==='count'){touch.setPointerCapture(event.pointerId);stroke=at;}finger(...at,true);return;}
        if(question?.kind==='tidy'||question?.kind==='letters'){event.preventDefault();const did=S().grab(...at);if(did){touch.setPointerCapture(event.pointerId);carries=true;moved(did);}return;}
        if(question?.kind==='syllable'){event.preventDefault();drummed(S().strike(...at));return;}
        if(S().grip(...at)){touch.setPointerCapture(event.pointerId);touch.classList.add('is-held');event.preventDefault();}});
      touch.addEventListener('pointermove',event=>{if(carries&&event.isPrimary){S().carry(...spot(event.clientX,event.clientY));FK.play?.consumeGesture(event);return;}if(stroke&&event.isPrimary){const [x,y]=stroke,at=spot(event.clientX,event.clientY),d=Math.hypot(at[0]-x,at[1]-y);if(d<9)return;const n=Math.ceil(d/12);for(let i=1;i<=n;i++)finger(x+(at[0]-x)*i/n,y+(at[1]-y)*i/n,false);stroke=at;FK.play?.consumeGesture(event);return;}if(event.isPrimary&&touch.classList.contains('is-held'))S().pull(...spot(event.clientX,event.clientY));});
      for(const type of ['pointerup','pointercancel'])touch.addEventListener(type,event=>{if(carries&&event.isPrimary){carries=false;moved(S().letGo(type==='pointerup'));return;}if(event.isPrimary)stroke=null;if(event.isPrimary&&touch.classList.contains('is-held')){touch.classList.remove('is-held');S().release();}});
      touch.addEventListener('keydown',event=>{
        if(question?.kind==='syllable'&&!locked&&!event.repeat){if(event.key===' '||event.key==='Enter'){event.preventDefault();drummed(S().strike());}else if(event.key==='Backspace'){event.preventDefault();if(S().back())drummed('back');}return;}
        const step={ArrowRight:5,ArrowUp:30,ArrowLeft:-5,ArrowDown:-30}[event.key];if(!step||question?.kind!=='clock'||locked||S().busy)return;event.preventDefault();S().set(S().time+step);turned(S().time,true);});
      FK.on('puzzle-review-change',()=>{if(alive&&session&&!session.review&&!FK.puzzleReview.ready(game)){run++;clearTimeout(timer);locked=true;blocked();}});
    },
    enter(params){
      alive=true;entered=true;game=params.game;const entry=FK.friendsLibrary.catalogue().find(g=>g.id===game);
      if(!entry||entry.screen!=='board'||!S()){FK.go(['puzzle-review','puzzle-gallery'].includes(params.returnTo)?params.returnTo:'friends');return;}
      origin=['puzzle-review','puzzle-gallery'].includes(params.returnTo)?params.returnTo:'friends';host=entry.host;root.dataset.host=host;root.setAttribute('aria-label',entry.title);
      session=null;root.querySelector('.review-reject')?.remove();delete root.dataset.reviewIteration;page.querySelectorAll('.bd-ending').forEach(n=>n.remove());cover.classList.add('is-on');low.classList.add('is-hidden');gate.hidden=true;
      if(params.reviewIteration||params.reviewQueue||params.reviewRound)session=FK.puzzleReview.previewSession(game,params.reviewIteration);
      else if(params.gallery){session=FK.puzzleReview.gallerySession(game);if(!session){FK.go('puzzle-gallery');return;}}
      if(!session){if(!FK.friendsLibrary.canPlay(game)){FK.go('friends');return;}if(!FK.puzzleReview.ready(game)){blocked();return;}session=R.start(game);}
      root.classList.toggle('is-review',!!session.review);backButton.setAttribute('aria-label',session.review?"Zur Rätsel-Prüfung":session.gallery?"Zur Rätsel-Galerie":'Zurück zum Wald');
      if(session.round<session.questions.length)S().open(page,{place:PLACE[game]||'tree',gate:logs,state,
        text:yes=>low.classList.toggle('is-hidden',!yes),cover:yes=>cover.classList.toggle('is-on',yes),time:turned,failed:()=>{FK.ui.toast('Der Wald konnte nicht geladen werden.');away();},
        /** The room above the text, in the canvas's own pixels. */
        free(){const W=page.offsetWidth,H=page.offsetHeight,m=W<620?6:12,[,top]=spot(0,low.getBoundingClientRect().top);return {x:m,y:m,w:W-2*m,h:Math.max(H*.3,top-m*1.5)};}
      });
      FK.playLog?.begin(session);draw(true);
    },
    leave(){FK.playLog?.stop();alive=false;run++;clearTimeout(timer);locked=true;entered=false;S()?.close();}
  });
})();
