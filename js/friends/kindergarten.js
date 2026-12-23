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
  const PICKS=['compare','picnic','count','friends-ibex','friends-beaver','hide','treasure','robot','rocket','neighbours'];
  const written=id=>[L.rule(id),(q,stufe)=>stufe];
  // Every Rätsel that works without reading. [rule for adults, her Stufe for one Aufgabe (null: not for her, it needs reading)]
  const RULES={
    // Neighbouring steps are close together, so she climbs gently; the easiest step holds enough Aufgaben for two rounds where the pool allows.
    compare:['Bis 5 Fische: 0.1; bis 10 mit 2 oder mehr Unterschied: 0.2, sonst 0.3; 11–20 Fische: 0.4',q=>{const most=Math.max(q.a,q.b);return most<=5?'0.1':most>10?'0.4':Math.abs(q.a-q.b)>1?'0.2':'0.3';}],
    picnic:['Bis 8 Beeren: 0.2; bis 12: 0.3; bis 16: 0.4; bis 20: 1.1; ohne die Aufgaben zum Lesen',q=>q.goal?null:q.total<=8?'0.2':q.total<=12?'0.3':q.total<=16?'0.4':'1.1'],
    'friends-ibex':['Dreiermuster aus zwei Dingen: 0.3; aus drei Dingen: 0.4; Vierermuster: 1.1; Muster weiterbauen wie geschrieben',(q,written)=>q.kind==='dam'?written:written==='1.2'?'1.1':new Set(q.sequence).size===2?'0.3':'0.4'],
    'friends-beaver':['Zwei verschiedene Dinge: 0.3; drei: 0.4',(q,written)=>written==='1.1'?'0.3':'0.4'],
    count:['6–8 Marienkäfer: 0.3; 9–10: 0.4; 11–12: 1.1; 13–15: 1.2',q=>q.count<=8?'0.3':q.count<=10?'0.4':q.count<=12?'1.1':'1.2'],
    rocket:['Bis 7 Plätze, höchstens 4 leer: 0.2; bis 10 Plätze, höchstens 5 leer: 0.3, sonst 0.4; 11–20 Plätze, höchstens 4 leer: 1.1, sonst 1.2',q=>q.total<=7&&q.answer<=4?'0.2':q.total<=10?(q.answer<=5?'0.3':'0.4'):q.answer<=4?'1.1':'1.2'],
    neighbours:['Bis 10 nur «danach»: 0.3, beide Nachbarn: 0.4; bis 20: 1.1 und 1.2; bis 100: 1.4 und 2.1',q=>{const after=q.given==='left';return q.n<10?(after?'0.3':'0.4'):q.n<20?(after?'1.1':'1.2'):after?'1.4':'2.1';}],
    robot:['Schritt für Schritt bis 7 Schritte: 0.3, länger: 0.4; Plan bis 5 Schritte: 1.1; 6–7: 1.2; länger oder mit Eichel: 1.3',(q,written)=>written==='1.1'?(FK.routes.shortest(q)<=7?'0.3':'0.4'):{'1.2':'1.1','1.3':'1.2','1.4':'1.3'}[written]],
    add:['Summe bis 5: 0.4; bis 10: 1.1; dann wie geschrieben',(q,stufe)=>q.answer<=5?'0.4':q.answer<=10?'1.1':stufe],
    subtract:['Von bis zu 5 Fischen: 1.1; bis 10: 1.2; dann wie geschrieben',(q,stufe)=>q.a<=5?'1.1':q.a<=10?'1.2':stufe],
    mirror:written('mirror'),bridge:written('bridge'),'friends-bird':written('friends-bird'),syllable:written('syllable'),
    treasure:['Vier Dinge merken: Merkstufe 1',(q,written)=>written],
    hide:['Drei Eicheln in 9 Löchern: Merkstufe 1; vier: 2; fünf in 12: 3',(q,written)=>written]
  };
  // Kann-Sätze of the kindergarten Stufen (js/friends/lernweg.js holds those of the Merkstufen).
  const STEPS={
    compare:{'0.1':'Sehen, wo mehr ist (bis 5)','0.2':'Sehen, wo mehr ist (bis 10)','0.3':'Bis 10 genau vergleichen','0.4':'Mengen bis 20 vergleichen'},
    picnic:{'0.2':'Bis 8 gerecht verteilen','0.3':'Bis 12 gerecht verteilen','0.4':'Bis 16 gerecht verteilen','1.1':'Bis 20 gerecht verteilen'},
    'friends-ibex':{'0.3':'Muster aus zwei Dingen fortsetzen','0.4':'Muster aus drei Dingen fortsetzen','1.1':'Muster mit vier Dingen fortsetzen','1.2':'Muster mit drei Dingen weiterbauen'},
    'friends-beaver':{'0.3':'Reihen mit zwei Dingen ergänzen','0.4':'Reihen mit drei Dingen ergänzen'},
    count:{'0.3':'Bis 8 zählen','0.4':'Bis 10 zählen','1.1':'Bis 12 zählen','1.2':'Bis 15 zählen'},
    rocket:{'0.2':'Bis 4 leere Plätze zählen','0.3':'Bis 5 leere Plätze zählen','0.4':'Ergänzen bis 10','1.1':'Kleine Lücken bis 20 ergänzen','1.2':'Ergänzen bis 20'},
    neighbours:{'0.3':'Die Zahl danach (bis 10)','0.4':'Beide Zahlennachbarn bis 10','1.1':'Die Zahl danach (bis 20)','1.2':'Beide Zahlennachbarn bis 20','1.4':'Die Zahl danach (bis 100)','2.1':'Beide Zahlennachbarn bis 100'},
    add:{'0.4':'Plus bis 5','1.1':'Plus bis 10'},
    subtract:{'1.1':'Minus bis 5','1.2':'Minus bis 10'},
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
    add:[['count','0.4'],['rocket','0.3']],
    mirror:[['friends-ibex','0.4'],['robot','0.4']],
    subtract:[['count','0.4'],['rocket','0.4']],
    bridge:[['count','1.1'],['rocket','0.4'],['neighbours','0.4']]
  };
  const MIN_PLAYED=10,ASK_AGAIN=10,MIN_FRIENDS=3;
  // The parent's choices on this device, per save like her ratings: on {id:true|false}, later {id:letters when asked}.
  const key=()=>'farbtupf.kindergarten.'+(FK.player?.namespace?.()||'child2')+'.v1';
  let choices=null;
  function chosen(){
    if(choices)return choices;let saved=null;try{saved=JSON.parse(localStorage.getItem(key()));}catch{}
    const map=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
    return choices={version:1,on:map(saved?.on),later:map(saved?.later)};
  }
  function keep(next){try{localStorage.setItem(key(),JSON.stringify(next));}catch{return false;}choices=next;FK.emit?.('kindergarten-change');return true;}
  const picked=id=>has(id)&&(typeof chosen().on[id]==='boolean'?chosen().on[id]:PICKS.includes(id));
  // Letters go to a different friend each time, so a few friends always keep a Rätsel.
  function pick(id,on){
    if(!has(id))return false;
    const friends=new Set(FK.friendsLibrary.catalogue().filter(g=>g.id===id?on:picked(g.id)).map(g=>g.host));
    if(!on&&friends.size<MIN_FRIENDS)return false;
    return keep({...chosen(),on:{...chosen().on,[id]:!!on}});
  }
  const letters=()=>FK.friends?.mail?.().completed||0;
  const later=id=>keep({...chosen(),later:{...chosen().later,[id]:letters()}});
  function manages(id,stufe){
    const s=FK.puzzleRating?.summary(id);if(!s||s.played<MIN_PLAYED)return false;
    const can=FK.lernweg.where(id,s.rating,FK.puzzleRating.played(id))?.can;
    return !!can&&step(can.level).rank>=step(stufe).rank;
  }
  const says=(id,stufe)=>STEPS[id]?.[stufe]||FK.lernweg.step(id,stufe);
  // The next Rätsel to try, or null: {id, because: what she manages, starts: its easiest step}.
  function recommend(){
    for(const [id,needs]of Object.entries(NEEDS)){
      // One the parent switched off is not suggested again.
      if(picked(id)||chosen().on[id]===false||FK.puzzleReview&&!FK.puzzleReview.ready(id))continue;
      const asked=chosen().later[id];if(Number.isFinite(asked)&&letters()>=asked&&letters()-asked<ASK_AGAIN)continue;
      if(needs.every(n=>manages(...n)))return {id,because:needs.map(n=>says(...n)),starts:says(id,distribution(id)[0][0])};
    }
    return null;
  }
  FK.kindergarten={PICKS,NEEDS,picked,pick,later,recommend,SCALE,MEMORY:L.MEMORY,SUBJECTS:L.SUBJECTS,STEPS,has,step,level,levels,items,distribution,select,subject:L.subject,path:L.path,rule:id=>RULES[id]?.[0]||null};
})();
