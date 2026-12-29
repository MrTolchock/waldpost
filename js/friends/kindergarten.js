/* The kindergarten player (owner, 22 Dec 2026; design/LEVELS.md «Kindergarten»).
   The younger child cannot read yet. The owner picks whole Rätsel for her, never
   levels (23 Dec 2026). Every Aufgabe keeps its written Waldpost-Stufe; for her it has a
   Stufe of her own that begins at 0.1, on the same scale (memory: its Merkstufe). The rating system starts every Rätsel at its easiest
   Aufgaben and has no upper limit for her. Only Aufgaben that need reading stay out.
   Her Settings recommend a further Rätsel once she manages what it builds on, and the parent switches each Rätsel on or
   off there (owner, 23 Dec 2026). She never sees either.
   Nothing here changes an Aufgabe, a review or the older child's play. Active only while she plays (FK.player.young). */
(function () {
  'use strict';
  const FK=window.FK,C=FK.puzzleCatalogue,L=FK.puzzleLevels;
  const step0=(q,label)=>({id:'0.'+q,grade:0,quarter:q,rank:q-5,label});
  const SCALE=[step0(1,'1. Kindergartenjahr, Anfang'),step0(2,'1. Kindergartenjahr'),step0(3,'2. Kindergartenjahr, Anfang'),step0(4,'2. Kindergartenjahr'),...L.SCALE];
  // The owner's Rätsel for her (22 and 23 Dec 2026); the parent can switch others on in her Settings.
  // Mengen gezielt zählen and Gegenstände merken left with their new forms (owner, 28 Dec 2026: rather wait a bit when a Rätsel is too difficult); her Settings recommend them.
  const PICKS=['picnic','friends-ibex','hide','robot','neighbours'];
  const written=id=>[L.rule(id),(q,stufe)=>stufe];
  // Every Rätsel that works without reading. [rule for adults, her Stufe for one Aufgabe (null: not for her, it needs reading)]
  const RULES={
    // Neighbouring steps are close together, so she climbs gently; the easiest step holds enough Aufgaben for two rounds where the pool allows.
    picnic:['Bis 8 Beeren: 0.2; bis 12: 0.3; bis 16: 0.4; bis 20: 1.1; ohne die Aufgaben zum Lesen',q=>q.goal?null:q.total<=8?'0.2':q.total<=12?'0.3':q.total<=16?'0.4':'1.1'],
    'friends-ibex':['Reihen mit zwei verschiedenen Dingen: 0.2; mit drei: 0.3; Dreiermuster aus zwei Dingen: 0.3; aus drei Dingen: 0.4; Vierermuster: 1.1; Muster weiterbauen wie geschrieben',(q,written)=>q.kind==='matrix'?(new Set(q.matrix).size<=2?'0.2':'0.3'):q.kind==='dam'?written:written==='1.2'?'1.1':new Set(q.sequence).size===2?'0.3':'0.4'],
    count:['6–8 Kastanien: 0.3; 9–10: 0.4; 11–15: 1.1; 16–20: 1.2; bis 50: 1.3; ohne die Aufgaben, bei denen sie eine Anzahl liest und hinlegt',q=>q.lay?null:q.count<=8?'0.3':q.count<=10?'0.4':q.count<=15?'1.1':q.count<=20?'1.2':'1.3'],
    balance:['Frösche: bis 5 je Seite 0.2; bis 10 mit höchstens 3 Unterschied 0.3, sonst 0.4; Zahlen wie geschrieben',(q,written)=>{if(q.kind!=='frogs')return written;return Math.max(q.left,q.right)<=5?'0.2':q.answer<=3?'0.3':'0.4';}],
    neighbours:['Bis 10 nur «danach»: 0.3, beide Nachbarn: 0.4; bis 20: 1.1 und 1.2; bis 100: 1.4 und 2.1',q=>{const after=q.given==='left';return q.n<10?(after?'0.3':'0.4'):q.n<20?(after?'1.1':'1.2'):after?'1.4':'2.1';}],
    robot:['Schritt für Schritt bis 7 Schritte: 0.3, länger: 0.4; Plan bis 5 Schritte: 1.1; 6–7: 1.2; länger oder mit Eichel: 1.3',(q,written)=>written==='1.1'?(FK.routes.shortest(q)<=7?'0.3':'0.4'):{'1.2':'1.1','1.3':'1.2','1.4':'1.3'}[written]],
    add:['Plus bis 5: 0.4; bis 10: 1.1; minus von bis zu 5 Fischen: 1.1; bis 10: 1.2; dann wie geschrieben',(q,stufe)=>q.kind==='subtract'?(q.a<=5?'1.1':q.a<=10?'1.2':stufe):q.answer<=5?'0.4':q.answer<=10?'1.1':stufe],
    mirror:written('mirror'),bridge:written('bridge'),'friends-bird':written('friends-bird'),syllable:written('syllable'),
    treasure:['Drei oder vier Dinge: Merkstufe 1; fünf: 2; sechs: 3; ohne die Listen und Änderungen zum Lesen',(q,written)=>q.lines||q.change?null:written],
    hide:['Drei Eicheln in 9 Löchern: Merkstufe 1; vier: 2; fünf in 12: 3',(q,written)=>written]
  };
  // Kann-Sätze of the kindergarten Stufen (js/friends/lernweg.js holds those of the Merkstufen).
  const STEPS={
    picnic:{'0.2':'Bis 8 gerecht verteilen','0.3':'Bis 12 gerecht verteilen','0.4':'Bis 16 gerecht verteilen','1.1':'Bis 20 gerecht verteilen'},
    'friends-ibex':{'0.2':'Reihen mit zwei Dingen ergänzen','0.3':'Reihen mit drei Dingen ergänzen, Muster aus zwei Dingen fortsetzen','0.4':'Muster aus drei Dingen fortsetzen','1.1':'Muster mit vier Dingen fortsetzen','1.2':'Muster mit drei Dingen weiterbauen'},
    count:{'0.3':'Bis 8 zählen','0.4':'Bis 10 zählen','1.1':'Bis 15 in Zehnern und Einern zählen','1.2':'Bis 20 in Zehnern und Einern zählen','1.3':'Bis 50 in Zehnern und Einern zählen'},
    balance:{'0.2':'Sehen, wie viele mehr es sind (bis 5)','0.3':'Bis 10 kleine Unterschiede bestimmen','0.4':'Bis 10 grosse Unterschiede bestimmen'},
    neighbours:{'0.3':'Die Zahl danach (bis 10)','0.4':'Beide Zahlennachbarn bis 10','1.1':'Die Zahl danach (bis 20)','1.2':'Beide Zahlennachbarn bis 20','1.4':'Die Zahl danach (bis 100)','2.1':'Beide Zahlennachbarn bis 100'},
    add:{'0.4':'Plus bis 5','1.1':'Plus bis 10, minus bis 5','1.2':'Minus bis 10','1.3':'Plus bis 20 ohne Zehnerübergang'},
    robot:{'0.3':'Das Reh Schritt für Schritt führen','0.4':'Das Reh einen langen Weg führen','1.1':'Einen Weg bis 5 Schritte planen','1.2':'Einen Weg bis 7 Schritte planen','1.3':'Lange Wege mit Umweg planen'}
  };
  const step=id=>SCALE.find(s=>s.id===id)||L.step(id),has=id=>Object.hasOwn(RULES,id);
  function level(id,item){if(!has(id))return null;return RULES[id][1](item.question,L.level(id,item));}
  const cache={};   // the pools are fixed
  const items=id=>has(id)?(cache[id]||=C.iterations(id).filter(it=>level(id,it))):[];
  const levels=id=>items(id).map(it=>({id:it.id,level:level(id,it)}));
  function distribution(id){const n=new Map();for(const {level:l}of levels(id))n.set(l,(n.get(l)||0)+1);return [...n].sort((a,b)=>step(a[0]).rank-step(b[0]).rank);}
  // Five different Aufgaben of hers for a new round; those of the last round come last.
  function select(id,seed,previous=[]){const R=FK.puzzleRounds,pool=R.mix(items(id),R.rng(seed));pool.sort((a,b)=>Number(previous.includes(a.id))-Number(previous.includes(b.id)));return C.prepare(pool.slice(0,5),seed);}
  /* What a further Rätsel builds on: she manages each of these steps three times in four, over at least ten Aufgaben of
     that Rätsel. Reime and Silben are never recommended: nothing she plays shows it, and an adult has to read the words. */
  const NEEDS={
    count:[['picnic','0.3'],['neighbours','0.3']],
    treasure:[['hide','M1']],
    balance:[['picnic','0.3'],['neighbours','0.3']],
    add:[['count','0.4'],['balance','0.3']],
    mirror:[['friends-ibex','0.4'],['robot','0.4']],
    bridge:[['count','1.1'],['balance','0.4'],['neighbours','0.4']]
  };
  const says=(id,stufe)=>STEPS[id]?.[stufe]||FK.lernweg.step(id,stufe);
  // What the parents chose for her on this device (js/friends/choices.js).
  const mine=()=>FK.choices.of('child2'),picked=id=>mine().picked(id),pick=(id,on)=>mine().pick(id,on),later=id=>mine().later(id),recommend=()=>mine().recommend();
  FK.kindergarten={PICKS,NEEDS,says,picked,pick,later,recommend,SCALE,MEMORY:L.MEMORY,SUBJECTS:L.SUBJECTS,STEPS,has,step,level,levels,items,distribution,select,subject:L.subject,path:L.path,rule:id=>RULES[id]?.[0]||null};
})();
