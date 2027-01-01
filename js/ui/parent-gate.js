/* «Für Eltern»: a small calculation in front of everything for adults (js/core/adult.js keeps how long it counts).
   The answer is checked after its last digit. After five wrong ones the keypad pauses for a minute. A keyboard works too. */
(function(){
'use strict';
const FK=window.FK,h=FK.h,A=FK.adult;
const factor=()=>3+Math.floor(Math.random()*7);
function open(done){
  const x=factor(),y=factor(),answer=x*y;
  let typed='',closed=false,timer=0;
  const shown=h('p',{class:'gate-typed'}),message=h('p',{class:'gate-feedback',role:'status','aria-live':'polite'});
  const key=(label,name,fn,cls='')=>h('button',{type:'button',class:'gate-key '+cls,'aria-label':name,onclick:fn},label);
  const remove=()=>{typed=typed.slice(0,-1);draw();};
  const pad=h('div',{class:'gate-pad',role:'group','aria-label':'Ziffern'},...[1,2,3,4,5,6,7,8,9].map(n=>key(String(n),'Ziffer '+n,()=>digit(n))),
    h('span'),key('0','Ziffer 0',()=>digit(0)),key('Löschen','Letzte Ziffer löschen',remove,'is-word'));
  const body=h('div',{class:'gate-body'},h('h2',{class:'modal-title gate-title',text:'Für Eltern'}),h('div',{class:'gate-show'},h('p',{class:'gate-task',text:x+' × '+y+' = ?'}),shown),message,pad);
  function draw(){
    const wait=A.paused();
    shown.textContent=typed||'\u00a0';
    pad.querySelectorAll('.gate-key:not(.is-word)').forEach(b=>{b.disabled=wait>0;});
    clearTimeout(timer);
    if(wait>0){message.textContent='Zu oft falsch. Bitte eine Minute warten.';timer=setTimeout(()=>{if(!closed){message.textContent='';draw();}},wait+50);}
  }
  function digit(n){
    if(closed||A.paused())return;
    message.textContent='';typed+=n;
    if(typed.length>=String(answer).length){
      if(Number(typed)===answer){A.pass();A.unlock();box.close();done();return;}
      A.miss();typed='';FK.sound.nope();message.textContent='Das stimmt noch nicht.';
    }
    draw();
  }
  const keyboard=event=>{
    if(/^\d$/.test(event.key))digit(Number(event.key));
    else if(event.key==='Backspace')remove();
    else return;
    event.preventDefault();
  };
  const box=FK.ui.modal({cls:'gate',body,label:'Für Eltern',onClose:()=>{closed=true;clearTimeout(timer);document.removeEventListener('keydown',keyboard);}});
  document.addEventListener('keydown',keyboard);draw();
}
// Every way from the game to something for adults passes here.
// always: ask also within the minute in which an adult is not asked again (the Gast, js/friends/players.js).
FK.ui.parentGate=(fn,{always=false}={})=>{if(!always&&A.unlocked()){A.unlock();fn();return;}open(fn);};
})();
