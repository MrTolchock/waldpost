/* The kindergarten player (owner, 22 Dec 2026; design/LEVELS.md «Kindergarten»).
   The younger child cannot read yet. She gets only Rätsel whose pictures carry the task, and of these only the easy
   Aufgaben. Every Aufgabe keeps its written Waldpost-Stufe; for her it has a kindergarten Stufe 0.1–0.4 instead where a
   school Stufe would be too coarse. The rating system then works as for the older child, on the same scale.
   Nothing here changes an Aufgabe, a review or the older child's play. Active only while she plays (FK.player.young). */
(function () {
  'use strict';
  const FK=window.FK,C=FK.puzzleCatalogue,L=FK.puzzleLevels;
  const step0=(q,label)=>({id:'0.'+q,grade:0,quarter:q,rank:q-5,label});
  const SCALE=[step0(1,'1. Kindergartenjahr, Anfang'),step0(2,'1. Kindergartenjahr'),step0(3,'2. Kindergartenjahr, Anfang'),step0(4,'2. Kindergartenjahr'),...L.SCALE];
  // [rule for adults, her Stufe for one Aufgabe (null: not for her yet; undefined: its written Waldpost-Stufe)]
  const RULES={
    compare:['Bis 5 Fische: 0.1, auch gleich viele: 0.2; bis 10: 0.3',q=>Math.max(q.a,q.b)>10?null:Math.max(q.a,q.b)>5?'0.3':q.a===q.b?'0.2':'0.1'],
    count:['6–7 Marienkäfer: 0.3; 8–10: 0.4',q=>q.count<=7?'0.3':q.count<=10?'0.4':null],
    picnic:['Bis 6 Beeren: 0.2; bis 10: 0.4; danach die Waldpost-Stufe',q=>q.total<=6?'0.2':q.total<=10?'0.4':undefined],
    'friends-ibex':['Muster mit drei Dingen: 0.3; danach die Waldpost-Stufe bis 1.2',(q,written)=>written==='1.1'?'0.3':written==='1.2'?undefined:null],
    'friends-beaver':['Zwei verschiedene Dinge: 0.3; danach die Waldpost-Stufe',(q,written)=>written==='1.1'?'0.3':undefined],
    mirror:['Drei Blätter: 0.3; danach die Waldpost-Stufe',q=>q.left.length<=3?'0.3':undefined],
    robot:['Plan bis 5 Schritte: 0.3; 6–7 Schritte: die Waldpost-Stufe',(q,written)=>written==='1.2'?'0.3':written==='1.3'?undefined:null],
    'friends-bird':['Reime hören: 0.4',()=>'0.4'],
    syllable:['Ein oder zwei Silben: 0.3; drei: 0.4',q=>q.answer<=2?'0.3':q.answer===3?'0.4':null],
    treasure:['Vier Dinge merken: Merkstufe 1',()=>undefined],
    hide:['Drei oder vier Eicheln: Merkstufe 1–2',(q,written)=>written==='M3'?null:undefined]
  };
  // Kann-Sätze of the kindergarten Stufen (js/friends/lernweg.js holds those of the school Stufen).
  const STEPS={
    compare:{'0.1':'Sehen, wo mehr ist (bis 5)','0.2':'Gleich viele erkennen (bis 5)','0.3':'Mengen bis 10 vergleichen'},
    count:{'0.3':'Bis 7 zählen','0.4':'Bis 10 zählen'},
    picnic:{'0.2':'Bis 6 gerecht verteilen','0.4':'Bis 10 gerecht verteilen'},
    'friends-ibex':{'0.3':'Muster mit drei Dingen fortsetzen'},
    'friends-beaver':{'0.3':'Reihen mit zwei Dingen ergänzen'},
    mirror:{'0.3':'Drei Blätter spiegeln'},
    robot:{'0.3':'Einen Weg bis 5 Schritte planen'},
    'friends-bird':{'0.4':'Reime hören'},
    syllable:{'0.3':'Silben bei kurzen Wörtern klatschen','0.4':'Drei Silben klatschen'}
  };
  const step=id=>SCALE.find(s=>s.id===id)||L.step(id),has=id=>Object.hasOwn(RULES,id);
  function level(id,item){if(!has(id))return null;const written=L.level(id,item),own=RULES[id][1](item.question,written);return own===undefined?written:own;}
  const cache={};   // the pools are fixed
  const items=id=>has(id)?(cache[id]||=C.iterations(id).filter(it=>level(id,it))):[];
  const levels=id=>items(id).map(it=>({id:it.id,level:level(id,it)}));
  function distribution(id){const n=new Map();for(const {level:l}of levels(id))n.set(l,(n.get(l)||0)+1);return [...n].sort((a,b)=>step(a[0]).rank-step(b[0]).rank);}
  // Five different Aufgaben of hers for a new round; those of the last round come last.
  function select(id,seed,previous=[]){const R=FK.puzzleRounds,pool=R.mix(items(id),R.rng(seed));pool.sort((a,b)=>Number(previous.includes(a.id))-Number(previous.includes(b.id)));return C.prepare(pool.slice(0,5),seed);}
  FK.kindergarten={SCALE,MEMORY:L.MEMORY,SUBJECTS:L.SUBJECTS,STEPS,has,step,level,levels,items,distribution,select,subject:L.subject,rule:id=>RULES[id]?.[0]||null};
})();
