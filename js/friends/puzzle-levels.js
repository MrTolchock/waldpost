/* Waldpost-Stufen (design/LEVELS.md): every Aufgabe has a fixed level on one scale from 1.1 (1st grade, Aug–Oct)
   to 3.4 (3rd grade, May–Jul), derived by a written rule per Rätsel from the Aufgabe's own features.
   Levels are first estimates until the owner confirms them in the Rätsel-Prüfung: one level decision per Rätsel
   (key «stufe:<id>»), separate from the Aufgaben approvals. Any change of a rule or of a single level gives the
   Rätsel a new level revision and needs that confirmation again. Levels do not change play yet. */
(function () {
  'use strict';
  const FK=window.FK,C=FK.puzzleCatalogue;
  const VERSION=1,months=['August–Oktober','November–Januar','Februar–April','Mai–Juli'];
  const SCALE=[1,2,3].flatMap(grade=>months.map((span,i)=>({id:grade+'.'+(i+1),grade,quarter:i+1,rank:(grade-1)*4+i,label:grade+'. Klasse, '+span})));
  // Memory has no school grade; it climbs by the number of things to remember.
  const MEMORY=[4,5,6].map((n,i)=>({id:'M'+(i+1),rank:i,label:'Merkstufe '+(i+1)+': '+n+' Dinge'}));
  // The Lernpfad decides at which level an unplayed Rätsel starts. Hearing sounds and reading stay two: a child who hears
  // rhymes cannot read yet.
  const PATHS={zahlen:'Zahlen und Rechnen',formen:'Formen, Muster und Raum',laute:'Laute und Silben',lesen:'Lesen und Verstehen',merken:'Denken und Merken'};
  // The skill is what adults see and what the letters shuffle: sounds and reading are one (owner, 23 Dec 2026).
  const SUBJECTS={zahlen:PATHS.zahlen,formen:PATHS.formen,lesen:'Lesen und Laute',merken:PATHS.merken},skillOf={laute:'lesen'};
  const words=t=>String(t||'').trim().split(/\s+/).filter(Boolean).length;
  // [Lernpfad, rule shown to the reviewer, level of one Aufgabe]
  const RULES={
    count:['zahlen','Bis 10 Kastanien: 1.1; 11–20: 1.2; 21–50 in Zehnern zählen: 1.3; eine Anzahl selbst aus Zehnern und Einern legen: 1.4',q=>q.lay?'1.4':q.count<=10?'1.1':q.count<=20?'1.2':'1.3'],
    add:['zahlen','Plus: Summe bis 5: 1.1; 6–10: 1.2; bis 20 ohne Zehnerübergang: 1.3; mit Zehnerübergang: 1.4. Minus: von bis zu 5 Fischen: 1.2; von 6–10: 1.3; von 11–19 ohne Zehnerübergang: 1.4; mit Zehnerübergang: 2.1',q=>q.kind==='subtract'?(q.a<=5?'1.2':q.a<=10?'1.3':q.a-q.b>=10?'1.4':'2.1'):q.answer<=5?'1.1':q.answer<=10?'1.2':q.a%10+q.b<10?'1.3':'1.4'],
    neighbours:['zahlen','Nachbarn bis 10: 1.1; bis 20: 1.2; bis 100 nur «danach»: 1.3; beide Nachbarn oder «danach» über den Zehner: 1.4; beide Nachbarn über den Zehner: 2.1',q=>{if(q.n<20)return q.n<10?'1.1':'1.2';const after=q.given==='left',ten=after?q.n%10===9:q.n%10===9||q.n%10===0;return after?(ten?'1.4':'1.3'):ten?'2.1':'1.4';}],
    picnic:['zahlen','Bis 10 Beeren gerecht verteilen: 1.2; 11–20: 1.3; lesen und verteilen mit «mehr/weniger als»: 1.4, mit «doppelt/halb so viele»: 2.1, mit drei Freunden: 2.2',q=>q.goal?(q.friends===3?'2.2':/(doppelt|halb) so viele/.test(q.text)?'2.1':'1.4'):q.total<=10?'1.2':'1.3'],
    'friends-ibex':['formen','Reihen ergänzen: 1.1; Muster mit Dreiereinheit (AAB, ABB, ABC): 1.1; Vierereinheit (ABAC, AABC): 1.2; Muster weiterbauen mit Einheit aus drei Dingen: 1.2, vier: 1.3, fünf: 1.4',q=>{if(q.kind==='matrix')return '1.1';if(q.kind==='dam'){const n=[2,3,4,5].find(n=>q.row.every((v,i)=>v===q.row[i%n]));return n<=3?'1.2':n===4?'1.3':'1.4';}return q.sequence.length<=7?'1.1':'1.2';}], // 7 pictures: unit of three; 9: unit of four (content.js)
    mirror:['formen','Drei Blätter spiegeln: 1.2; vier oder fünf: 1.3; auf 4 × 4 Feldern fünf oder sechs: 1.4, sieben oder acht: 2.1',q=>q.width===4?(q.left.length<=6?'1.4':'2.1'):q.left.length<=3?'1.2':'1.3'],
    // Since 21 Dec 2026 the whole route is planned before the Reh walks, so the length of the plan sets the level.
    robot:['formen','Schritt für Schritt führen: 1.1; Plan bis 5 Schritte: 1.2; 6–7 Schritte: 1.3; 8 und mehr Schritte oder zuerst eine Eichel holen: 1.4',q=>{if(!q.plan)return '1.1';const n=FK.routes.shortest(q);return q.collect!==undefined||n>=8?'1.4':n<=5?'1.2':'1.3';}],
    bridge:['zahlen','Zwei Stämme, Lücke bis 10: 1.2; zwei Stämme, Lücke 11–15 (über den Zehner): 1.3; drei Stämme: 1.4',q=>q.count===3?'1.4':q.gap<=10?'1.2':'1.3'],
    balance:['zahlen','Wie viele Frösche mehr: bis 7 je Seite 1.2, bis 10 1.3. Zahlen: fehlende Zahl bis 10: 1.3; bis 20 ohne Zehnerübergang: 1.3; mit Zehnerübergang: 1.4; Rechnung auf beiden Seiten bis 10: 1.4; bis 20: 2.1',q=>{if(q.kind==='frogs')return Math.max(q.left,q.right)<=7?'1.2':'1.3';const sum=q.left.reduce((a,b)=>a+b,0);if(q.left.length===2)return sum<=10?'1.4':'2.1';return sum<=10||q.right[0]>=10?'1.3':'1.4';}],
    clock:['zahlen','Volle Stunden: 1.2; halbe Stunden: 1.4; Viertelstunden: 2.1; auf fünf Minuten genau: 2.3',q=>({0:'1.2',30:'1.4',15:'2.1',45:'2.1'})[q.answer%60]||'2.3'],
    hide:['merken','Drei Eicheln in 9 Löchern: Merkstufe 1; vier in 9: Merkstufe 2; fünf in 12: Merkstufe 3',q=>'M'+(q.acorns.length-2)],
    'friends-bird':['laute','Reime hören: 1.1',()=>'1.1'],
    syllable:['laute','Ein oder zwei Silben: 1.1; drei: 1.2; vier oder fünf: 1.3',q=>q.answer<=2?'1.1':q.answer===3?'1.2':'1.3'],
    vowels:['laute','Zwei fehlende Buchstaben: 1.2; drei oder vier: 1.3; ein ganzes Wort aus fünf oder sechs Buchstaben: 1.4; mit Buchstaben, die nicht dazugehören: 2.1; auch die Länge selbst herausfinden, oder ab sieben Buchstaben: 2.2',q=>{const lay=q.word.length-(q.given?.length||0);return q.open||q.word.length>6?'2.2':lay===2?'1.2':q.given||lay<=4&&q.loose.length===lay?'1.3':q.loose.length===lay?'1.4':'2.1';}],
    'read-puzzle':['lesen','Zwei Silben: 1.2; drei Silben: 1.3',q=>q.parts.length<=2?'1.2':'1.3'],
    'friends-badger':['lesen','Lesen und danach handeln: ein Ding an einen Platz: 1.2; zwei Dinge: 1.3; drei Dinge, oder Dinge, die schon irgendwo liegen: 1.4; eines selbst herausfinden (umschrieben oder mit Bedingung): 2.1; zwei: 2.2',q=>{if(q.clues)return q.clues>1?'2.2':'2.1';const moved=Object.keys(q.answer).map(i=>q.things[i]),kinds=new Set(moved.map(t=>t[0])).size;return moved.some(t=>t[1])||kinds>2?'1.4':kinds>1?'1.3':'1.2';}],
    treasure:['merken','Drei oder vier Dinge oder Wörter: Merkstufe 1; fünf, oder vier mit einer Änderung: Merkstufe 2; sechs, fünf mit einer Änderung, oder drei Sorten mit Anzahl: Merkstufe 3',q=>'M'+Math.min(3,Math.max(1,q.list.length+(q.change?1:0)-3))]
  };
  const step=id=>SCALE.find(s=>s.id===id)||MEMORY.find(s=>s.id===id)||null;
  const has=id=>!!RULES[id];
  function level(id,item){const r=RULES[id];if(!r)return null;const l=r[2](item.question);if(!step(l))throw Error('Unknown level '+l+' for '+item.id);return l;}
  const levels=id=>has(id)?C.iterations(id).map(it=>({id:it.id,level:level(id,it)})):[];
  function distribution(id){const n=new Map();for(const {level:l}of levels(id))n.set(l,(n.get(l)||0)+1);return [...n].sort((a,b)=>step(a[0]).rank-step(b[0]).rank);}
  function range(id){const d=distribution(id);if(!d.length)return null;const from=d[0][0],to=d.at(-1)[0];return {from,to,text:(from.startsWith('M')?'':'Stufe ')+(from===to?from:from+'–'+to).replace(/^M(\d)$/,'Merkstufe $1').replace(/^M(\d)–M(\d)$/,'Merkstufe $1–$2')};}
  // The level revision covers the scale, the subject, the written rule and every Aufgabe's level.
  const revision=id=>has(id)?C.hash({levels:VERSION,subject:RULES[id][0],rule:RULES[id][1],items:levels(id).map(l=>[l.id,l.level])}):null;
  const path=id=>RULES[id]?.[0]||null,subject=id=>skillOf[path(id)]||path(id);
  // The order of the Rätsel for adults: the Lernpfade follow each other (from sounds to sentences), then the easiest first,
  // by the average level of its Aufgaben.
  const weight=id=>{const d=distribution(id),n=d.reduce((a,[,k])=>a+k,0);return n?d.reduce((a,[l,k])=>a+step(l).rank*k,0)/n:99;};
  const order=(a,b)=>Object.keys(PATHS).indexOf(path(a))-Object.keys(PATHS).indexOf(path(b))||weight(a)-weight(b);
  FK.puzzleLevels={VERSION,SCALE,MEMORY,PATHS,SUBJECTS,path,order,has,step,level,levels,distribution,range,revision,subject,rule:id=>RULES[id]?.[1]||null};
})();
