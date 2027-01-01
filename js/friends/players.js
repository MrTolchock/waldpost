/* «Wer spielt?»: the start of the app and the way from one child to the other (owner, 6 and 23 Dec 2026). Only what
   children need: a large card for each child with a painted forest find (Ahornblatt, Birkenblatt from version 12) and
   whether a letter waits, a small one for a guest (Tannenzapfen,
   behind the parents' calculation), and the lock to the parents' area
   (js/friends/settings.js). No animal: the fox is the game's character. Who plays is kept in js/core/player.js.
   In the development copy the cards open the children's test games; its small button leads back to the children's version. */
(function(){
'use strict';
const FK=window.FK,h=FK.h,P=FK.player,PICTURES={child:'maple-leaf',child2:'birch-leaf',guest:'pine-cone',dev:'acorn'};
let sheet;
FK.playerPicture=who=>{const node=FK.visual.art(PICTURES[who],'pl-symbol');node.classList.add('pl-symbol');return node;};
/* A guest's game is another game beside the children's rounds, so an adult starts it: the calculation is asked every time
   (owner, 31 Dec 2026: after their letters the children started another game as Gast). The device then goes to a child, so
   the parents' area is locked again; only a finished guest round keeps the minute, for «Neue Runde» on the next screen. */
const guest=()=>FK.ui.parentGate(()=>{const m=P.letters('guest');if(!m||m.completed<m.limit)FK.adult.lock();P.play('guest');},{always:true});
function waiting(child){
  const m=P.letters(child);
  return !m||!['return-home','sleeping','finished'].includes(m.phase)?'Ein Brief wartet':m.phase==='return-home'?'Fuchs geht nach Hause':'Der Fuchs schläft';
}
const child=id=>h('button',{type:'button',class:'pl-card is-child','data-player':id,onclick:()=>P.play(id)},FK.playerPicture(id),h('b',{class:'pl-name',text:P.label(id)}),h('small',{class:'pl-state',text:waiting(id)}));
const small=(id,label,onClick)=>h('button',{type:'button',class:'pl-small','data-player':id,onclick:onClick},FK.playerPicture(id),h('span',{class:'pl-name',text:label}));
FK.screen('players',{
  build(root){
    root.classList.add('pl-screen');sheet=h('div',{class:'pl-paper'});
    root.append(sheet,h('button',{type:'button',class:'pl-lock','aria-label':'Für Eltern',onclick:()=>FK.ui.parentGate(()=>FK.go('settings',{tab:'runde'}))},FK.icons.element('lock'),h('span',{text:'Eltern'})));
  },
  enter(){
    P.leave();
    sheet.replaceChildren(h('h1',{class:'pl-title',text:'Wer spielt?'}),
      h('div',{class:'pl-cards'},child('child'),P.kindergarten?child('child2'):null),
      FK.DEV_SITE?small('dev','Zur Kinderversion',()=>FK.playLog.setDevelopment(false)):small('guest','Gast',guest));
  }
});
// Shows the screen and resolves once the player this page was loaded for is chosen (any other one loads a fresh page).
P.ask=()=>new Promise(resolve=>{P.chosen=resolve;FK.go('players');});
})();
