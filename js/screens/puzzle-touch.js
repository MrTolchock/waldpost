/* «Everything can be touched» (version 13, owner's pick of 23 Dec 2026: quiet, and a touch has to lead to something).
   Nothing moves by itself. What the child touches becomes a tool for this Aufgabe: a counted thing keeps a ring, a word
   shows its syllables, equal pictures light up together, a word can be clapped, the way of the Reh gets tracks. A touch
   never answers and never tells whether something is right. With the next answer all of it is gone. */
(function () {
  'use strict';
  const FK=window.FK,h=FK.h,TAP=14,TWICE=450,BEAT=190,PAUSE=1800;
  const note=i=>FK.sound.note(Math.max(0,Math.min(17,i)),0,.6),beat=()=>FK.sound.click();
  // What is counted, or looked at one after the other. A fish that leaves and a fly that is there are not counted.
  const things={count:'.puzzle-counter',add:'.puzzle-objects>.puzzle-picture',subtract:'.puzzle-objects>.puzzle-picture:not(.is-leaving)',fireflies:'.puzzle-firefly-slot.is-empty',
    judge:'.puzzle-places>span.has-bug',treasure:'.puzzle-treasures:not(:has(>.gap))>span',hide:'.puzzle-hole.filled:not(.found)'};
  let q=null,scene=null,word=null,timers=[],laid=new Set(),claps=null,last=null;

  // Her own mark. Every further one sounds a little higher, like counting.
  function mark(node) {
    const all=[...scene.querySelectorAll(things[q.kind])],before=all.filter(n=>n.classList.contains('is-touched')).length,on=node.classList.toggle('is-touched');
    note((all.length>14?0:3)+before-(on?0:1));
  }
  // The same picture again: every place where it stands lights up, with the note it has in the tune.
  function same(node) {
    const cells=[...scene.querySelectorAll('.puzzle-pattern-cell,.puzzle-matrix-row>span')],look=c=>c.querySelector('[data-subject]')?.dataset.subject,subject=look(node);
    cells.forEach(c=>c.classList.toggle('is-touched',look(c)===subject));note(FK.puzzleScenes.pitch((q.sequence||q.row||q.matrix)[cells.indexOf(node)]));
  }
  // The mirror: the row that belongs to it, on both sides.
  function row(node) {
    const r=Math.floor([...node.parentElement.children].indexOf(node)/3);
    scene.querySelectorAll('.puzzle-mirror-grid').forEach(grid=>[...grid.children].forEach((c,i)=>c.classList.toggle('is-touched',Math.floor(i/3)===r)));note(8-r*2);
  }
  // Tracks of the Reh on free fields, to look for the way before the arrows are laid.
  const track=cell=>cell.append(h('span',{class:'puzzle-track'},FK.puzzleUI.picture('sign-deer-hoof')));
  function step(cell) {
    const i=Number(cell.dataset.cell),print=cell.querySelector('.puzzle-track');
    if(print){print.remove();laid.delete(i);}else{track(cell);laid.add(i);}note(3+laid.size);
  }
  // Every tap is a clap and leaves an arc. After a pause the arcs go, and she can begin again.
  function clap() {
    if(!claps?.isConnected){claps=h('span',{class:'puzzle-beats','aria-hidden':'true'});scene.append(claps);}
    if(claps.children.length<8)claps.append(h('i'));beat();timers.forEach(clearTimeout);timers=[setTimeout(()=>claps.remove(),PAUSE)];
  }

  /* ---- words ---- */
  const TEXT='.puzzle-prompt,.puzzle-says,.puzzle-read-text:not(.puzzle-words)';
  // The words of a text become touchable only now; the text itself stays as it is. One span holds them all, so that a text
  // in the middle of its box keeps its spaces.
  function split(text) {
    if(!text.querySelector('.puzzle-touch-word'))text.replaceChildren(h('span',{class:'puzzle-touch-text'},text.textContent.split(/(\p{L}+)/u).map(part=>/\p{L}/u.test(part)?h('span',{class:'puzzle-touch-word',text:part}):part)));
    return [...text.querySelectorAll('.puzzle-touch-word')];
  }
  function nearest(list,x,y) {
    const far=n=>Math.min(...[...n.getClientRects()].map(r=>Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom))));
    const [best]=list.map(n=>({n,d:far(n)})).sort((a,b)=>a.d-b.d);return best&&best.d<TAP*2?best.n:null;
  }
  function close() {
    timers.forEach(clearTimeout);timers=[];if(!word)return;
    const {node,was}=word;word=null;if(node.isConnected)node.replaceChildren(...was);
  }
  // Arcs under the syllables, one after the other, with a soft beat for each.
  function open(node,parts) {
    if(!parts)return;close();const was=[...node.childNodes];word={node,was};
    const letters=was.length>1&&was;   // the word with a gap keeps its letters
    let at=0;node.replaceChildren(...parts.map((part,i)=>h('span',{class:'puzzle-beat',style:{'--i':i}},letters?letters.slice(at,at+=part.length):part)));
    parts.forEach((_,i)=>timers.push(setTimeout(beat,i*BEAT)));
  }
  function say(text,x,y) {
    if(q.kind==='vowels'&&scene.contains(text)){open(text,FK.syllablesOf(q.word));return;}
    const node=nearest(split(text),x,y);if(node)open(node,FK.syllablesOf(node.textContent));
  }

  // What a touch here leads to; null where nothing answers.
  function reaction(target,x,y) {
    if(target.closest('button'))return null;
    const text=target.closest(TEXT),inside=scene.contains(target),on=selector=>inside&&target.closest(selector);
    if(q.kind==='syllable'&&inside)return {run:clap};
    if(text)return {run:()=>say(text,x,y)};
    const thing=things[q.kind]&&on(things[q.kind]);if(thing)return {run:()=>mark(thing),node:thing};
    const cell=['pattern','dam','matrix'].includes(q.kind)&&on('.puzzle-pattern-cell:not(.gap),.puzzle-matrix-row>span:not(.gap)');if(cell)return {run:()=>same(cell)};
    const half=q.kind==='mirror'&&on('span.puzzle-mirror-cell');if(half)return {run:()=>row(half)};
    const field=q.plan&&on('.puzzle-route-cell:is(:empty,:has(>.puzzle-track))');return field&&!scene.parentElement.querySelector('.puzzle-answers.walking')?{run:()=>step(field),node:field}:null;
  }
  // may: whether a touch may do something now (js/screens/puzzle.js); it also ends a scene that is still playing.
  function bind(paper,may) {
    let down=null;
    paper.addEventListener('pointerdown',event=>{down=event.isPrimary&&event.button===0?{id:event.pointerId,x:event.clientX,y:event.clientY}:null;});
    paper.addEventListener('pointercancel',()=>{down=null;});
    paper.addEventListener('pointerup',event=>{
      const from=down;down=null;if(!api.on||!q||!scene?.isConnected||from?.id!==event.pointerId||Math.hypot(event.clientX-from.x,event.clientY-from.y)>TAP)return;
      const act=reaction(event.target,event.clientX,event.clientY);if(!act)return;
      // Small fingers often tap twice: the second tap does not take the mark away again.
      const now=performance.now();if(act.node&&act.node===last?.node&&now-last.at<TWICE)return;last={node:act.node,at:now};
      if(may())act.run();
    });
  }
  function clear() {
    close();claps?.remove();claps=null;laid.clear();if(!scene)return;
    scene.querySelectorAll('.is-touched').forEach(n=>n.classList.remove('is-touched'));scene.querySelectorAll('.puzzle-track').forEach(n=>n.remove());
  }
  const api=FK.puzzleTouch={on:true,bind,
    // A plan that did not work stays to be changed, and so do its tracks.
    answered(right){if(right||!q?.plan)clear();},
    show(question,where){clear();q=question;scene=where;last=null;},
    // The board of the Reh is drawn anew for every step.
    tracks(board){laid.forEach(i=>{const cell=board.children[i];if(cell?.matches(':empty'))track(cell);});}};
})();
