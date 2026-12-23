/* «Für Eltern»: the keypad in front of the parents' area (owner, 23 Dec 2026; js/core/adult.js keeps the code).
   - With a code: four digits, checked after the last one.
   - Without one (first time on this device): a small calculation, then the parents choose the code.
   - «Code vergessen?»: a harder calculation, then a new code.
   After five wrong entries it pauses for a minute. A keyboard works too. */
(function(){
'use strict';
const FK=window.FK,h=FK.h,A=FK.adult;
const between=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
/* mode: 'code' asks for the code, 'set' chooses a new one; done runs after a correct code or a new one. */
function open(mode,done){
  let typed='',task=null,timer=0;
  const calculate=hard=>{const x=hard?between(12,19):between(3,9),y=hard?between(6,9):between(3,9);task={text:x+' × '+y+' = ?',answer:x*y};mode='sum';};
  if(mode==='code'&&!A.hasCode())calculate(false);
  const title=h('h2',{class:'modal-title gate-title'}),show=h('div',{class:'gate-show'}),message=h('p',{class:'gate-feedback',role:'status','aria-live':'polite'});
  const key=(label,name,fn,cls='')=>h('button',{type:'button',class:'gate-key '+cls,'aria-label':name,onclick:fn},label);
  const pad=h('div',{class:'gate-pad',role:'group','aria-label':'Ziffern'},...[1,2,3,4,5,6,7,8,9].map(n=>key(String(n),'Ziffer '+n,()=>digit(n))),
    h('span'),key('0','Ziffer 0',()=>digit(0)),key('Löschen','Letzte Ziffer löschen',()=>{typed=typed.slice(0,-1);draw();},'is-word'));
  const link=h('button',{type:'button',class:'gate-forgot',text:'Code vergessen?',onclick:()=>{calculate(true);typed='';say('');draw();}});
  const body=h('div',{class:'gate-body','data-mode':mode},title,show,message,pad,link);
  const say=text=>{message.textContent=text;};
  function draw(){
    body.dataset.mode=mode;
    title.textContent=mode==='set'?'Neuer Code':'Für Eltern';
    show.replaceChildren(...(mode==='sum'?[h('p',{class:'gate-task',text:task.text}),h('p',{class:'gate-typed',text:typed||'\u00a0'})]
      // The parents see the digits of a new code while they choose it, and only dots when they enter it.
      :[h('div',{class:'gate-dots',role:'img','aria-label':typed.length+' von 4 Ziffern'},...[0,1,2,3].map(i=>h('i',{class:i<typed.length?'is-on':'',text:mode==='set'?typed[i]||'':''})))]));
    link.hidden=mode!=='code';
    const wait=mode==='set'?0:A.paused();
    pad.querySelectorAll('.gate-key:not(.is-word)').forEach(b=>{b.disabled=wait>0;});link.disabled=wait>0;
    clearTimeout(timer);
    if(wait>0){say('Zu oft falsch. Bitte eine Minute warten.');timer=setTimeout(()=>{if(!modal.closed){say('');draw();}},wait+50);}
  }
  function no(text){typed='';FK.sound.nope();say(text);}
  function finish(){A.pass();A.unlock();box.close();done();}
  function digit(n){
    if(modal.closed||mode!=='set'&&A.paused())return;
    say('');typed+=n;
    if(mode==='sum'){
      const length=String(task.answer).length;
      if(typed.length>=length){if(Number(typed)===task.answer){A.pass();mode='set';typed='';say('Wähle vier Ziffern, die nur ihr kennt.');}else{A.miss();no('Das stimmt noch nicht.');}}
    }else if(typed.length===4){
      if(mode==='set'){A.setCode(typed);finish();return;}
      if(A.enter(typed)){finish();return;}
      no('Falscher Code.');
    }
    draw();
  }
  const keyboard=event=>{
    if(modal.closed){document.removeEventListener('keydown',keyboard);return;}
    if(/^\d$/.test(event.key))digit(Number(event.key));
    else if(event.key==='Backspace'){typed=typed.slice(0,-1);draw();}
    else return;
    event.preventDefault();
  };
  const modal={closed:false};
  const box=FK.ui.modal({cls:'gate',body,label:'Für Eltern',onClose:()=>{modal.closed=true;clearTimeout(timer);}});
  document.addEventListener('keydown',keyboard);
  if(mode==='set')say('Wähle vier Ziffern, die nur ihr kennt.');draw();
}
// Every way from the game to something for adults passes here.
FK.ui.parentGate=fn=>{if(A.unlocked()){A.unlock();fn();return;}open('code',fn);};
FK.ui.newCode=fn=>open('set',fn);
})();
