/* Finite editorial content. No question is invented at play time.
   Stable IDs name content; choice shuffling is presentation, not an iteration. */
(function () {
  'use strict';
  const FK=window.FK,R=FK.puzzleRounds,C=window.FriendsContent;
  const meta={
    'friends-bird':['D.2.A.1.b; D.1.A.1.b','Reime erkennen','25 verschiedene Reimpaare ohne vertauschte Doppelungen; eingeführte Buchstaben'],
    'friends-beaver':['MA.2.A.1.a','Reihen mit Waldgegenständen ergänzen','Zwei gleiche und ein anderer Gegenstand je Reihe; das Muster der ersten zwei Reihen ergänzen','Zwei oder drei verschiedene Waldgegenstände je Reihe; jede Reihe enthält dieselben Dinge wie die erste'],
    'friends-badger':['D.2.A.1.b; D.2.B.1.b; NMG.2.1.a; NMG.2.3.a; NMG.2.4.a','Lesen und verstehen','Kurze Sätze und Naturfragen lesen; zwei oder drei Bildantworten'], // no single words since 9.4.45; rule and difficulty say so since 9.4.47
    'friends-ibex':['MA.2.A.2.a','Wiederholungsmuster fortsetzen und ergänzen','AAB, ABB, ABC, ABAC, AABC mit Stein, Tanne und Blume; Lücke am Ende oder in der zweiten Gruppe','Muster aus drei bis fünf Dingen; ein Bild ergänzen oder das Muster weiterbauen'],
    count:['MA.1.A.2.a','Mengen gezielt zählen','6–15 Marienkäfer zwischen Bienen und Schnecken'],
    add:['MA.1.A.3.a','Sichtbare Gruppen addieren','Zwei positive Summanden; Summe höchstens 10','Zwei Gruppen Fische; Summe bis 20, ohne und mit Zehnerübergang'],
    subtract:['MA.1.A.3.a','Sichtbar wegnehmen und den Rest bestimmen','2–10 Fische; 1 bis alle ausser einem schwimmen weg; Rest 1–9','2–19 Fische; ohne und mit Zehnerübergang'],
    rocket:['MA.1.A.4.b','Mengen ergänzen','Gesamtmenge 5–10; besetzte und freie Plätze','Gesamtmenge 5–20; höchstens 9 fehlen'],
    picnic:['MA.1.A.4.a (Übung)','Eins zu eins gerecht verteilen','2–4 Freunde; 1–10 Beeren je Freund; insgesamt höchstens 20'],
    syllable:['D.1.A.1.b','Wörter in Silben zerlegen','1–5 Silben; vertraute Bildwörter'],
    robot:['MA.2.A.1.c (Unterstützung)','Einen Weg im Raum vorausplanen','4 × 4; der ganze Weg wird zuerst mit Pfeilen geplant, dann läuft das Reh; Felsen erzwingen einen Umweg; bei Eichel-Aufgaben zuerst die Eichel holen','4 × 4; Felsen erzwingen einen Umweg. Leicht: jeder Pfeil ist sofort ein Schritt. Danach: den ganzen Weg zuerst planen, dann läuft das Reh; bei Eichel-Aufgaben zuerst die Eichel holen'],
    treasure:['Optionale Gedächtnisübung','Gegenstände wiedererkennen','Vier Dinge, eines fehlt; kein Zeitlimit'],
    neighbours:['MA.1.A.2.a/b','Zahlennachbarn bestimmen','Mitte 1–18; Mengenrahmen bis 20; ein Nachbar kann vorgegeben sein','Zahlen bis 100; ein Nachbar kann vorgegeben sein'],
    compare:['MA.1.A.1.a (Übung)','Mengen vergleichen','1–10 Fische; mehr oder gleich viele','1–20 Fische; mehr oder gleich viele'],
    mirror:['MA.2.A.2.c','Ein Muster spiegeln','3 × 3; drei bis fünf Blätter; senkrechte Spiegelachse'],
    vowels:['D.4.A.1.c (Unterstützung)','Einen Vokal ergänzen','Bildwörter; keine Lücke innerhalb von au/ei/ie/eu/äu'],
    'read-puzzle':['D.2.A.1.b','Silben zu Wörtern verbinden','28 Bildwörter; zwei bis drei Silben; ein Ablenker'],
    // 21 Dec 2026 (owner's picks from the ideas board): four Rätsel where the child does something and the forest answers.
    hide:['Optionale Gedächtnisübung','Verstecke wiederfinden','Drei bis fünf Eicheln in 9 oder 12 Löchern; das Kind deckt sie selbst zu; kein Zeitlimit'],
    'read-do':['D.2.B.1.b; D.2.A.1.b','Einen Auftrag lesen und ausführen','Ein oder zwei Aufträge mit Zahlwort, Ding und Behälter; erst das Häkchen prüft'],
    bridge:['MA.1.A.3.a; MA.1.A.4.a','Zahlen zerlegen','Lücke 6–15 Felder; zwei oder drei Stämme von 1 bis 9 Feldern; oft mehrere richtige Lösungen'],
  };
  const pools={},clone=v=>JSON.parse(JSON.stringify(v));
  function add(id,key,label,q){(pools[id]||=[]).push({id:id+'/'+key,label,question:clone(q)});}
  const numeric=(n,max=20)=>[n,Math.max(0,n-1),Math.min(max,n+1)].filter((v,i,a)=>a.indexOf(v)===i).concat(n===0?[2]:n===max?[max-2]:[]);
  // 25 Nov (owner, 9.4.47): Mengen zählen with the acorns is retired; Eichhörnchen keeps Gegenstände merken.
  // Steinbock: mountain patterns of stone, fir and flower (content.js mountainPatterns), 30 tasks.
  for(const p of C.mountainPatterns())add('friends-ibex','pattern-'+p.key,p.label,{kind:'pattern',prompt:'Welches Bild fehlt im Muster?',sequence:p.sequence,gap:p.gap,answer:p.answer,choices:p.choices});
  // «Nuss» shows the drawn Baumnuss; the acorn is called «Eichel» (23 Nov review).
  const wordArt={...R.wordArt,Bus:'bus',Hose:'trousers',Stern:'star',Topf:'vocab-pot',Nuss:'walnut'};
  const reading=['Maus','Haus','Hut','Rose','Nase','Fisch','Tisch','Ball','Baum','Boot','Kuh','Schuh','Bein','Stein','Buch','Hase','Dose','Nuss','Hose','Bus','Stern','Turm','Wurm','Tuch','Topf'];
  reading.forEach((text,i)=>add('friends-mouse','word-'+i,text,{kind:'reading',prompt:'Welches Bild passt zum Wort?',text,answer:wordArt[text],choices:[wordArt[text],wordArt[reading[(i+3)%reading.length]],wordArt[reading[(i+7)%reading.length]]]}));
  // A rhyme pair is unordered: Tisch/Fisch and Fisch/Tisch are the same task.
  // Keep the original distinct pairs and replace the nine reversed duplicates with new pictured words.
  const rhymes=C.pools.bird.map(t=>[t.target,t.answer,t.choices.find(c=>c!==t.answer)]).concat([
    ['Maus','Haus','Hut'],['Nuss','Bus','Baum'],['Boot','Brot','Maus'],['Biene','Schiene','Rose'],
    ['Schnecke','Decke','Ball'],['Sonne','Tonne','Kuh'],['Kanne','Tanne','Hut'],
    ['Mund','Hund','Stern'],['Dach','Bach','Schuh'],['Ziege','Fliege','Nase']
  ]);
  // 25 Nov (owner, release review C-5): a third card sounds close but does not rhyme (same beginning or vowel),
  // so the child has to listen to the ending; guessing is right only one time in three. Review 25 Nov: Hase/Hose and
  // Hand/Hund count as rhymes for children, so those cards share only the first sound (Hase: Hund, Hose: Hand, Hand: Haus).
  const nearRhyme={Tisch:'Tasse',Bein:'Ball',Kuh:'Kopf',Hase:'Hund',Rose:'Nase',Buch:'Bus',Hose:'Hand',Turm:'Tuch',Topf:'Tonne',Hand:'Haus',Schal:'Schuh',Seil:'Stein',Tasse:'Tanne',Bank:'Ball',Stern:'Stein',Maus:'Mund',Nuss:'Nase',Boot:'Bach',Biene:'Bein',Schnecke:'Schrank',Sonne:'Sand',Kanne:'Kasse',Mund:'Maus',Dach:'Dose',Ziege:'Biene'};
  rhymes.forEach(([text,answer,wrong],i)=>add('friends-bird','rhyme-'+i,text+' – '+answer,{kind:'rhyme',prompt:'Welches Wort reimt sich?',text,picture:wordArt[text],answer,choices:[answer,wrong,nearRhyme[text]]}));
  C.pools.owl.forEach((t,i)=>{
    // Like the other short sentences, compare actions of the same animal.
    // The fish has no alternative action drawing; use the sleeping mouse instead.
    const q=i===4?{target:'Die Maus schläft.',answer:'mouse-sleep',choices:['mouse-sleep','mouse-run']}:t;
    add('friends-owl','sentence-'+i,q.target,{kind:'reading',prompt:'Welches Bild passt zum Satz?',text:q.target,answer:q.answer,choices:q.choices});
  });
  // Retain the saved IDs while replacing the two-sentence tasks with newly drawn action pairs.
  // Every task has the same one-sentence / two-picture format and compares actions of one animal.
  const animalActions=[
    ['Das Eichhörnchen sitzt.','squirrel-sit','squirrel-run'],
    ['Das Eichhörnchen rennt.','squirrel-run','squirrel-sit'],
    ['Der Igel läuft.','hedgehog-walk','hedgehog-sleep'],
    ['Der Igel schläft.','hedgehog-sleep','hedgehog-walk'],
    ['Der Dachs läuft.','badger-walk','badger-sleep'],
    ['Der Dachs schläft.','badger-sleep','badger-walk'],
    ['Das Reh steht.','roe-stand','roe-run'],
    ['Das Reh rennt.','roe-run','roe-stand'],
    ['Der Frosch sitzt.','frog-sit','frog-jump'],
    ['Der Frosch springt.','frog-jump','frog-sit']
  ];
  animalActions.forEach(([text,answer,wrong],i)=>add('friends-owl','pair-'+i,text,{kind:'reading',prompt:'Welches Bild passt zum Satz?',text,answer,choices:[answer,wrong]}));
  // The first two rows establish a repeated quantity pattern (two of A, one of B).
  // The incomplete last row alone cannot tell whether A or B needs repeating.
  const shapes=['forest-leaf','forest-nut','forest-feather'],shapeOrders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  for(let n=0;n<25;n++){
    const order=shapeOrders[n%6],line=[shapes[order[0]],shapes[order[0]],shapes[order[1]]],shift=1+Math.floor(n/6)%2,phase=Math.floor(n/12),hole=6+Math.floor(n/6)%3;
    const matrix=Array.from({length:9},(_,i)=>line[(i%3+Math.floor(i/3)*shift+phase)%3]);
    add('friends-beaver','matrix-'+n,'Waldreihe '+(n+1),{kind:'matrix',prompt:'Welcher Gegenstand fehlt?',matrix,gap:hole,answer:matrix[hole],choices:shapes});
  }
  // Additional rows with all three kinds, keeping the original 25 tasks verbatim.
  shapeOrders.forEach((order,n)=>[6,7,8].forEach(hole=>{
    const matrix=Array.from({length:9},(_,i)=>shapes[order[(i%3+Math.floor(i/3))%3]]);
    add('friends-beaver','matrix-three-'+n+'-'+hole,'Drei Gegenstände / Reihe '+(n+1)+' / Lücke '+(hole-5),{kind:'matrix',prompt:'Welcher Gegenstand fehlt?',matrix,gap:hole,answer:matrix[hole],choices:shapes});
  }));
  const extra={
    deer:[['Wo sammelt der Schmetterling Nektar?','flower','water','egg'],['Was knabbert der Biber ab?','tree','fish','egg'],['Was pickt der Vogel aus der Erde?','vocab-worm','boat','moon'],['Was frisst die Schnecke?','leaf','fish','egg'],['Wo sucht der Igel kleine Tiere?','leaf','cloud','moon'],['Was stellt die Biene aus Nektar her?','honey','cheese','egg'],['Wo kann der Frosch schwimmen?','water','cloud','tree'],['Was knabbert der Hase auf der Wiese?','leaf','moon','nest'],['Was hängt an einer Weinrebe?','grapes','egg','fish']],
    badger:[['Was braucht eine Pflanze zum Wachsen?','sun','moon','cheese'],['Was wird aus einer Apfelblüte?','apple','egg','snowman'],['Was wächst aus einem Samen in der Erde?','plant','fish','moon'],['Was sammelt das Eichhörnchen im Herbst?','forest-nut','egg','snowman'],['Was sehen wir bei klarem Himmel in der Nacht?','moon','sun','sunflower'],['Was wächst auf der Erdbeerpflanze?','strawberry','carrot','egg'],['Womit giessen wir die Pflanzen?','watering-can','fork','hat'],['Was wächst aus einer Eichel?','tree','cloud','snowman'],['Was ernten wir vom Birnbaum?','pear','fish','egg']]
  };
  // 23 November review: replace questions repeated in another Rätsel, off-topic questions and weak answer pictures.
  // Stable IDs keep their positions; only these Aufgaben change.
  const revised={
    deer:{
      11:['Wo wohnt der Biber?','beaver-lodge','ant-hill','nest'],
      13:['Wo wohnt der Dachs?','badger-sett','habitat-pond','nest'],
      14:['Wo wohnen viele Ameisen?','ant-hill','nest','habitat-pond'],
      16:['Wo wohnt der Fuchs?','fox-den-entrance','nest','habitat-pond'],
      20:['Wo wohnt der Waldkauz?','hollow-tree','habitat-pond','ant-hill'],
      21:['Was frisst das Reh gern?','red-clover','fish','cheese'],
      23:['Was knabbert der Hase auf der Wiese?','dandelion-flower','moon','nest'],
      24:['Was fressen die Vögel im Herbst?','rowan-sprig','cheese','fish']
    },
    badger:{
      1:['Was wird aus einer Kaulquappe?','frog-sit','fish-swim','bird'],
      7:['Was hängt im Winter vom Dach?','icicle','apple','flower'],
      9:['Was legt der Schmetterling auf ein Blatt?','butterfly-eggs','snowman','fish'],
      10:['Was siehst du, wenn am Abend die Sonne untergeht?','sunset','chick','bucket'],
      11:['Was fällt im Winter vom Himmel?','snowflake','sunflower','butterfly'],
      15:['Was wächst an der Eiche?','forest-nut','banana','fish'],
      18:['Welche Blume blüht im Frühling zuerst?','snowdrop','sunflower','forest-rose']
    }
  };
  const forestRiddles=[
    ["Wer hat Stacheln?","hedgehog","mouse-sit","fish-swim"],
    ["Wer hat einen blauen Kopf?","bird-sit","forest-robin","hare-sit"],
    ["Wer hat Flossen?","fish-swim","snail","hedgehog"],
    ["Wer ist gelb und schwarz?","bee","mouse-sit","frog-sit"],
    ["Wer trägt ein Haus?","snail","caterpillar","forest-owl"],
    ["Wer hat acht Beine?","spider","bird-sit","mouse-sit"],
    ["Wer hat bunte Flügel?","butterfly","vocab-worm","badger-walk"],
    ["Wer hat viele Beine?","caterpillar","snail","fish-swim"],
    ["Wer hat schwarze Punkte?","ladybird","bee","snail"],
    ["Wer hat lange Ohren?","hare-sit","hedgehog","bee"],
    ["Wer hält eine Eichel?","squirrel-nut","frog-sit","fish-swim"],
    ["Wer hat Streifen im Gesicht?","badger-walk","forest-fox","snail"],
    ["Wer hat einen breiten Schwanz?","beaver","hare-sit","snail"],
    ["Wer ist grün?","frog-sit","mouse-sit","badger-walk"],
    ["Wer hat Fühler?","ant","spider","hare-sit"],
    ["Wer hat einen dünnen Schwanz?","mouse-sit","squirrel-sit","forest-owl"],
    ["Wer hat eine weisse Schwanzspitze?","forest-fox","mouse-sit","snail"],
    ["Wer hat ein Geweih?","roe-stand","hare-sit","fish-swim"],
    ["Wessen Kopf ist oben rot?","forest-woodpecker","frog-sit","mouse-sit"],
    ["Wer hängt am Ast?","forest-bat","squirrel-sit","frog-sit"],
    ["Wer hat grosse Augen?","forest-owl","vocab-worm","ant"],
    ["Wer hat eine rote Brust?","forest-robin","bird-sit","snail"],
    ["Wer hat Flecken im Fell?","forest-lynx","forest-fox","bird-sit"],
    ["Wer hat einen hellen Hals?","forest-marten","vocab-worm","fish-swim"],
    ["Wer hat keine Beine?","vocab-worm","ant","hare-sit"]
  ];
  forestRiddles.forEach(([text,answer,wrong,other],i)=>add('friends-hedgehog','riddle-'+i,text,{kind:'reading',prompt:'Welches Tier passt?',text,answer,choices:[answer,wrong,other]}));
  for(const host of ['deer','badger']){
    const list=C.pools[host].map(t=>[t.target,t.answer,...t.choices.filter(c=>c!==t.answer)]).concat(extra[host]);
    for(const [index,question]of Object.entries(revised[host]))list[index]=question;
    list.forEach(([text,answer,...wrong],i)=>add('friends-'+host,'riddle-'+i,text,{kind:'reading',prompt:'Welches Bild passt zur Frage?',text,answer,choices:[answer,...wrong]}));
  }
  // Habitat questions need a visible place to swim, rather than a water droplet.
  for(const it of pools['friends-deer']){it.question.choices=it.question.choices.map(pic=>pic==='water'?'habitat-pond':pic);if(it.question.answer==='water')it.question.answer='habitat-pond';}
  const mouseWords=new Set(pools['friends-mouse'].map(it=>it.question.text));
  function addMouseWord(key,text,answer,choices){
    if(mouseWords.has(text))return;
    mouseWords.add(text);
    add('friends-mouse',key,text,{kind:'reading',prompt:'Welches Bild passt zum Wort?',text,answer,choices});
  }
  const animals=C.pools.frog.map(t=>t.answer==='nest'?['Ente','duck-swim']:t.answer==='egg'?['Fuchs','forest-fox']:['mushroom','forest-mushroom'].includes(t.answer)?['Eichhörnchen','squirrel-sit']:[t.target,t.answer]).concat([['Steinbock','alpine-ibex'],['Murmeltier','alpine-marmot'],['Storch','stork'],['Reiher','heron'],['Wildschwein','wild-boar'],['Maulwurf','mole'],['Libelle','dragonfly'],['Dachs','badger']]); // local animals instead of zoo animals (23 Nov)
  animals.forEach(([text,answer],i)=>addMouseWord('friends-frog-animal-'+i,text,answer,[answer,animals[(i+4)%animals.length][1],animals[(i+9)%animals.length][1]]));
  for(let n=6;n<=15;n++)for(let b=2;b<=4;b++)add('count',n+'-'+b,n+' Käfer, '+b+' Bienen',{kind:'count',prompt:'Wie viele Marienkäfer sind hier?',count:n,answer:n,choices:numeric(n),bugs:[...Array(n).fill('ladybird'),...Array(b).fill('bee'),...Array(2).fill('snail')]});
  // Sums 2–10; the ten-partners (sum 10) were added on 23 Nov.
  for(let a=1;a<=9;a++)for(let b=1;b<=10-a;b++)add('add',a+'-'+b,a+' + '+b,{kind:'add',item:'fish-swim',prompt:'Wie viele Fische sind es zusammen?',a,b,answer:a+b,choices:numeric(a+b)});
  // Harder maths (owner, 21 Dec 2026, M1/M2): sums to 20 without crossing ten (12 + 5), then crossing ten (8 + 5).
  for(let a=10;a<=18;a++)for(let b=1;b<=9-a%10;b++)add('add',a+'-'+b,a+' + '+b,{kind:'add',item:'fish-swim',prompt:'Wie viele Fische sind es zusammen?',a,b,answer:a+b,choices:numeric(a+b)});
  for(let a=2;a<=9;a++)for(let b=11-a;b<=9;b++)add('add',a+'-'+b,a+' + '+b,{kind:'add',item:'fish-swim',prompt:'Wie viele Fische sind es zusammen?',a,b,answer:a+b,choices:numeric(a+b)});
  // Mengen abziehen (5 Dec 2026, owner sign-off of variant B): fish that swim away are crossed out; at least one stays.
  for(let a=2;a<=10;a++)for(let b=1;b<a;b++)add('subtract',a+'-'+b,a+' − '+b,{kind:'subtract',item:'fish-swim',prompt:'Wie viele Fische bleiben?',a,b,answer:a-b,choices:numeric(a-b)});
  // Harder maths (owner, 21 Dec 2026, M3): from 11–19 fish without crossing ten (17 − 4), then crossing ten (13 − 5).
  for(let a=11;a<=19;a++)for(let b=1;b<=a-10;b++)add('subtract',a+'-'+b,a+' − '+b,{kind:'subtract',item:'fish-swim',prompt:'Wie viele Fische bleiben?',a,b,answer:a-b,choices:numeric(a-b)});
  for(let a=11;a<=18;a++)for(let b=a-9;b<=9;b++)add('subtract',a+'-'+b,a+' − '+b,{kind:'subtract',item:'fish-swim',prompt:'Wie viele Fische bleiben?',a,b,answer:a-b,choices:numeric(a-b)});
  const animalQuestions=[
    // Retired after the 22 November review; null keeps later stable IDs.
    null,
    null,
    ["Wer quakt am Teich?","frog","cat","dog"],
    ["Wer macht Honig aus Nektar?","bee","cow","fish"],
    ["Wer bellt?","dog-run","frog","snail"],
    ["Wer miaut?","cat","fish","pig"],
    ["Wer gibt uns Milch?","cow","bee","ant"],
    ["Wer baut ein Netz?","spider","bird","cow"],
    null,
    ["Wen schützt ein Panzer?","tortoise","rabbit","bee"],
    null,
    ["Wer entsteht aus einer Raupe?","butterfly","pig","fish"],
    ["Wer baut ein Nest im Baum?","bird","cow","pig"],
    null,
    ["Wer hat weiche Wolle?","sheep","fish","bee"],
    ["Wer hat einen buschigen Schwanz?","squirrel","spider","cow"],
    // 23 November: local animals of the Alps, woods and waters replace the savannah, zoo and polar animals.
    ["Wer klettert auf steile Felsen?","alpine-ibex","snail","fish"],
    ["Wer pfeift in den Bergen?","alpine-marmot","sheep","fish"],
    ["Wer wühlt mit der Schnauze im Waldboden?","wild-boar","bird","fish"],
    ["Welcher Vogel steht lange still im Wasser?","heron","forest-robin","forest-owl"],
    ["Wer schwimmt im Bach und fängt Fische?","otter","cow","sheep"],
    ["Wer hat durchsichtige Flügel?","dragonfly","snail","frog-sit"],
    ["Welcher Vogel hat lange rote Beine?","stork","forest-robin","forest-owl"],
    null,
    ["Wer baut einen Damm aus Ästen?","beaver","cat","bee"]
  ];
  animalQuestions.forEach((q,i)=>{if(!q)return;const [text,answer,wrong,other]=q;add('friends-hedgehog','nature-question-'+i,text,{kind:'reading',prompt:'Welches Tier passt?',text,answer,choices:[answer,wrong,other]});});
  // Harder maths (owner, 21 Dec 2026, M5): up to 20 places; at most 8 still missing.
  for(const total of [12,15,18,20])for(let filled=total-8;filled<total;filled++)add('rocket',total+'-'+filled,total+' insgesamt, '+filled+' besetzt',{kind:'fireflies',prompt:'Wie viele Fliegen fehlen noch?',total,filled,answer:total-filled,choices:numeric(total-filled,10)});
  for(let total=5;total<=10;total++)for(let filled=1;filled<total;filled++)add('rocket',total+'-'+filled,total+' insgesamt, '+filled+' besetzt',{kind:'fireflies',prompt:'Wie viele Fliegen fehlen noch?',total,filled,answer:total-filled,choices:numeric(total-filled,10)});
  for(let friends=2;friends<=4;friends++)for(let each=1;each<=Math.floor(20/friends);each++){
    add('picnic',friends+'-'+each,friends+' Freunde, '+(friends*each)+' Beeren',{kind:'picnic',prompt:'Teile alle Beeren gerecht auf.',friends,each,total:friends*each,answer:each});
  }
  // Twenty-one different distributions plus four partially filled, editable plates.
  for(const [friends,each,plates]of [[2,3,[1,0]],[2,4,[0,2]],[3,2,[1,0,0]],[4,2,[0,1,0,1]]])add('picnic','started-'+friends+'-'+each,'Begonnenes Picknick: '+friends+' × '+each,{kind:'picnic',prompt:'Teile alle Beeren gerecht auf.',friends,each,total:friends*each,plates,answer:each});
  const words=R.words.concat([['Ba-na-ne','banana'],['To-ma-te','tomato'],['Ka-me-ra','camera'],['Na-del','needle'],['Ga-bel','fork'],['Glo-cke','bell'],['Ka-rot-te','carrot'],['Wol-ke','cloud'],['Schau-fel','spade'],['Ku-chen','cake'],['Re-gen','rain'],['Vo-gel','bird-sit'],['Schne-cke','snail']]);
  // «Lokomotive» names the drawn engine (23 Nov review); later words widen the three- to five-syllable range.
  const syllableWords=words.concat([['Scho-ko-la-de','chocolate'],['Lo-ko-mo-ti-ve','steam-train'],['Was-ser-me-lo-ne','watermelon'],['Feu-er-wehr-au-to','fire-engine'],
    ['Son-nen-blu-me','sunflower'],['Ma-ri-en-kä-fer','ladybird'],['Eich-hörn-chen','squirrel-sit'],['Mur-mel-tier','alpine-marmot'],['Schild-krö-te','tortoise'],['Erd-bee-re','strawberry'],['Re-gen-bo-gen','rainbow-arch'],['Gän-se-blüm-chen','daisy']]);
  syllableWords.forEach(([w,picture],i)=>{
    const word=w.replaceAll('-',''),parts=w.split('-');
    add('syllable','word-'+i,word,{kind:'syllable',prompt:'Wie viele Silben hat das Wort?',word,picture,parts,answer:parts.length,choices:[0,1,2].map(i=>Math.max(1,Math.min(3,parts.length-1))+i)});
  });
  // Every eligible vowel position is a different spelling task. Distractors share the answer's case, so a capital never gives it away.
  // The wrong vowels rotate, so no vowel is offered only when it is the answer (23 Nov review).
  const vowelSet=['a','e','i','o','u'];let vowelTurn=0;
  // «e» is the most frequent gap, so it is also offered as a wrong choice for every other vowel.
  const vowelChoices=answer=>{const lower=answer.toLowerCase(),others=vowelSet.filter(v=>v!==lower&&v!=='e'),k=vowelTurn++%others.length,wrong=lower==='e'?[others[k],others[(k+1)%others.length]]:['e',others[k]];return [answer,...wrong.map(v=>answer===lower?v:v.toUpperCase())];};
  function vowelTasks(key,word,picture,keep=()=>true){
    Array.from(word).forEach((answer,index)=>{if(!/[aeiou]/i.test(answer)||/(au|ei|ie|eu|äu)/i.test(word.slice(Math.max(0,index-1),index+2))||!keep(answer))return;add('vowels',key+'-'+index,word+' / Lücke '+(index+1),{kind:'vowels',prompt:'Welcher Buchstabe fehlt?',word,picture,index,answer,choices:vowelChoices(answer)});});
  }
  // 25 Nov (owner, release review C-4): every word gets its own near-miss syllable instead of the same «ma».
  // It differs from a real syllable of the word by one sound, so the child has to read it. Tomate keeps «lo».
  const nearSyllable={Hase:'ho',Biber:'bo',Igel:'gal',Feder:'fa',Rose:'ra',Lupe:'li',Blume:'bla',Tanne:'ton',Apfel:'op',Raupe:'rei',Beere:'bie',Biene:'ba',Sonne:'sen',Schmetterling:'lang',Ameise:'mau',Banane:'no',Kamera:'mo',Nadel:'dal',Gabel:'bal',Glocke:'gla',Karotte:'rat',Wolke:'wal',Schaufel:'schei',Kuchen:'ko',Regen:'ro',Vogel:'va',Schnecke:'schna'};
  words.forEach(([w,picture],i)=>{
    const word=w.replaceAll('-',''),parts=w.split('-'),choices=[picture,words[(i+4)%words.length][1],words[(i+9)%words.length][1]];
    addMouseWord('read-word-word-'+i,word,picture,choices);
    if(parts.length>1){const distractor=nearSyllable[word]||['ma','lo','su','ta','fe'].find(s=>!parts.some(p=>p.toLowerCase()===s)),chips=parts.concat(distractor);add('read-puzzle','word-'+i,word,{kind:'syllables',prompt:'Setze das Wort aus Silben zusammen.',word,picture,parts,chips,order:chips.map((_,n)=>n),answer:word});}
    vowelTasks('word-'+i,word,picture);
  });
  // More pictured words whose gap is a, i, o or u, so «e» is no longer the answer of most vowel tasks.
  for(const [word,picture]of [['Hut','hat'],['Wurm','vocab-worm'],['Turm','vocab-tower'],['Hund','dog-run'],['Mund','rhyme-mouth'],['Buch','book'],['Topf','vocab-pot'],['Hose','trousers'],['Dose','tin'],['Kopf','vocab-head'],['Ball','ball'],['Nase','nose'],['Tisch','vocab-table'],['Birne','pear'],['Kirsche','cherry'],['Zitrone','lemon']])
    vowelTasks('bild-'+word.toLowerCase(),word,picture,answer=>answer.toLowerCase()!=='e');
  // Fully authored routes (23 Nov review): in every Aufgabe the rocks block the straight way, so the Reh needs a detour of
  // at least two steps. Every free field stays reachable. The former opposite-corner routes never needed a detour.
  const routes=[
    [0,3,[1,6]],[0,3,[2,5]],[0,3,[1,5]],[0,3,[1,5,10]],[0,3,[2,6,10]],
    [15,12,[9,14]],[15,12,[10,13]],[15,12,[9,13]],[15,12,[5,9,14]],[15,12,[6,10,14]],
    [0,12,[4,9]],[0,12,[5,8]],[0,12,[4,5]],[0,12,[4,5,10]],[0,12,[8,9,10]],
    [15,3,[6,11]],[15,3,[7,10]],[15,3,[6,7]],[15,3,[5,6,11]],[15,3,[9,10,11]],
    [4,7,[0,5,10]],[4,7,[1,6,10]],[4,7,[0,5,9]],[4,7,[1,6,9]],
    [14,2,[5,6,11]],[14,2,[9,10,11]],[14,2,[3,5,6]],[14,2,[6,7,9]],
    [4,11,[5,10]],[13,2,[1,6]]
  ];
  // Keep the stable IDs «set-pair»; the five × six grid of IDs now names 30 individually authored routes.
  // 22 Dec 2026 (owner): these 30 lead the Reh one step per arrow, as before 21 Dec. They are the easy way in; the
  // Aufgaben with plan:true (21 Dec, owner) lay out the whole route first and then walk it.
  routes.forEach(([start,goal,obstacles],n)=>{const i=Math.floor(n/6),j=n%6;add('robot',i+'-'+j,'Weg '+(i+1)+' / '+(j+1),{kind:'robot',mode:'route',prompt:'Führe das Reh zum Wald.',size:4,start,goal,obstacles});});
  routes.forEach(([start,goal,obstacles],n)=>add('robot','plan-'+n,'Weg planen '+(n+1),{kind:'robot',mode:'route',plan:true,prompt:'Plane den Weg zum Wald.',size:4,start,goal,obstacles}));
  // Short first plans: one or two rocks, four or five steps.
  [[5,7,[6,15]],[13,1,[9]],[3,15,[9,11]],[6,14,[5,10]],[4,6,[5,8]],[6,13,[5,10]],[12,14,[13]],[0,2,[1]]]
    .forEach(([start,goal,obstacles],n)=>add('robot','kurz-'+n,'Kurzer Weg '+(n+1),{kind:'robot',mode:'route',plan:true,prompt:'Plane den Weg zum Wald.',size:4,start,goal,obstacles}));
  // Pick something up on the way: first the acorn, then the forest. Every acorn lies off the shortest way (two or more extra steps).
  [[14,1,[4,6,15],3],[3,0,[1,8,10],11],[4,14,[0,9,15],3],[14,4,[2,5,12],0],[8,2,[5,6,10],3],[2,11,[3,4,6],15],[4,11,[7,9],13],[1,15,[6,8,10],0],
   [14,2,[7,9,15],4],[8,15,[2,4,12],7],[1,12,[3,13,15],6],[0,3,[4,11,13],9],[8,7,[0,10],14],[8,1,[0,6,13],14],[7,8,[1,9,12],2],[2,12,[0,7,14],3]]
    .forEach(([start,goal,obstacles,collect],n)=>add('robot','eichel-'+n,'Eichel-Weg '+(n+1),{kind:'robot',mode:'route',plan:true,prompt:'Hol die Eichel. Dann geh zum Wald.',size:4,start,goal,obstacles,collect}));
  // ── 21 Dec 2026 (owner's picks from the ideas board): Rätsel where the child acts and the forest answers. ──
  // Verstecke wiederfinden (Eichhörnchen): acorns lie in 9 (3 × 3) or 12 (4 × 3) holes; the child covers them with moss,
  // then finds them again. [holes, acorn holes]
  [[9,[3,7,8]],[9,[1,3,8]],[9,[5,7,8]],[9,[1,2,3]],[9,[0,2,4]],[9,[0,4,8]],[9,[5,6,7]],[9,[0,2,6]],[9,[0,1,8]],[9,[0,1,3]],[9,[0,2,3,7]],[9,[2,3,5,8]],[9,[0,5,7,8]],[9,[3,4,7,8]],[9,[1,2,4,8]],[9,[0,4,6,8]],[9,[0,1,2,6]],[9,[0,1,5,6]],[9,[0,1,3,8]],[9,[3,5,6,7]],[12,[1,3,4,6,9]],[12,[0,1,4,5,11]],[12,[1,2,3,6,10]],[12,[0,2,7,9,11]],[12,[3,7,8,9,10]],[12,[1,2,6,9,11]],[12,[0,3,4,6,11]],[12,[0,2,3,4,9]],[12,[0,1,6,9,10]],[12,[0,2,3,4,7]]].forEach(([holes,acorns],n)=>add('hide','nest-'+n,acorns.length+' Eicheln in '+holes+' Löchern',{kind:'hide',prompt:'Merke dir, wo die Eicheln liegen.',holes,columns:holes===9?3:4,acorns,answer:acorns}));
  // Lesen und tun (Dachs): the sentence says what goes into which container; the check button answers, so guessing cannot.
  // [sentence, containers in their order, things to take from and how many, expected content of every container]
  [
    ["Lege einen Tannenzapfen in den Eimer.",["bucket","empty-basket"],{"pine-cone":3,"forest-nut":3},{"bucket":{"pine-cone":1},"empty-basket":{}}],
    ["Lege eine Beere in den Eimer.",["empty-basket","bucket"],{"forest-berry":3,"forest-apple":3},{"empty-basket":{},"bucket":{"forest-berry":1}}],
    ["Lege eine Feder in die Schüssel.",["bowl","empty-basket"],{"forest-feather":3,"forest-leaf":3},{"bowl":{"forest-feather":1},"empty-basket":{}}],
    ["Lege einen Pilz in den Eimer.",["empty-basket","bucket"],{"forest-mushroom":3,"forest-nut":3},{"empty-basket":{},"bucket":{"forest-mushroom":1}}],
    ["Lege einen Stein in die Schüssel.",["bucket","bowl"],{"forest-stone":3,"forest-mushroom":3},{"bucket":{},"bowl":{"forest-stone":1}}],
    ["Lege einen Pilz in den Korb.",["bucket","empty-basket"],{"forest-mushroom":3,"forest-feather":3},{"bucket":{},"empty-basket":{"forest-mushroom":1}}],
    ["Lege eine Eichel in den Korb.",["bowl","empty-basket"],{"forest-nut":3,"forest-leaf":3},{"bowl":{},"empty-basket":{"forest-nut":1}}],
    ["Lege eine Beere in den Korb.",["empty-basket","bowl"],{"forest-berry":3,"forest-leaf":3},{"empty-basket":{"forest-berry":1},"bowl":{}}],
    ["Lege drei Federn in den Eimer.",["empty-basket","bucket"],{"forest-feather":5,"forest-stone":3},{"empty-basket":{},"bucket":{"forest-feather":3}}],
    ["Lege fünf Beeren in die Schüssel.",["bowl","bucket"],{"forest-berry":6,"forest-apple":3},{"bowl":{"forest-berry":5},"bucket":{}}],
    ["Lege drei Eicheln in die Schüssel.",["bowl","bucket"],{"forest-nut":5,"forest-apple":3},{"bowl":{"forest-nut":3},"bucket":{}}],
    ["Lege vier Äpfel in den Korb.",["empty-basket","bucket"],{"forest-apple":6,"forest-berry":3},{"empty-basket":{"forest-apple":4},"bucket":{}}],
    ["Lege vier Blätter in den Korb.",["bucket","empty-basket"],{"forest-leaf":6,"forest-berry":3},{"bucket":{},"empty-basket":{"forest-leaf":4}}],
    ["Lege fünf Federn in den Korb.",["empty-basket","bucket"],{"forest-feather":6,"pine-cone":3},{"empty-basket":{"forest-feather":5},"bucket":{}}],
    ["Lege zwei Steine in die Schüssel.",["empty-basket","bowl"],{"forest-stone":4,"forest-apple":3},{"empty-basket":{},"bowl":{"forest-stone":2}}],
    ["Lege drei Pilze in die Schüssel.",["bowl","bucket"],{"forest-mushroom":5,"forest-berry":3},{"bowl":{"forest-mushroom":3},"bucket":{}}],
    ["Lege zwei Blätter in den Eimer.",["bucket","bowl"],{"forest-leaf":4,"forest-feather":3},{"bucket":{"forest-leaf":2},"bowl":{}}],
    ["Lege fünf Äpfel in den Korb.",["empty-basket","bucket"],{"forest-apple":6,"forest-nut":3},{"empty-basket":{"forest-apple":5},"bucket":{}}],
    ["Lege vier Eicheln in die Schüssel.",["bowl","empty-basket"],{"forest-nut":6,"forest-stone":3},{"bowl":{"forest-nut":4},"empty-basket":{}}],
    ["Lege vier Federn in den Korb.",["bowl","empty-basket"],{"forest-feather":6,"forest-leaf":3},{"bowl":{},"empty-basket":{"forest-feather":4}}],
    ["Lege einen Tannenzapfen in den Korb und drei Beeren in den Eimer.",["bucket","bowl","empty-basket"],{"pine-cone":3,"forest-berry":5,"forest-stone":3},{"bucket":{"forest-berry":3},"bowl":{},"empty-basket":{"pine-cone":1}}],
    ["Lege vier Federn in die Schüssel und einen Stein in den Eimer.",["bowl","empty-basket","bucket"],{"forest-feather":6,"forest-stone":3,"forest-apple":3},{"bowl":{"forest-feather":4},"empty-basket":{},"bucket":{"forest-stone":1}}],
    ["Lege vier Beeren in den Eimer und einen Pilz in den Korb.",["bowl","bucket","empty-basket"],{"forest-berry":6,"forest-mushroom":3,"forest-nut":3},{"bowl":{},"bucket":{"forest-berry":4},"empty-basket":{"forest-mushroom":1}}],
    ["Lege zwei Äpfel in die Schüssel und zwei Steine in den Eimer.",["bowl","bucket","empty-basket"],{"forest-apple":4,"forest-stone":4,"forest-feather":3},{"bowl":{"forest-apple":2},"bucket":{"forest-stone":2},"empty-basket":{}}],
    ["Lege vier Blätter in den Eimer und zwei Federn in die Schüssel.",["empty-basket","bucket","bowl"],{"forest-leaf":6,"forest-feather":4,"forest-nut":3},{"empty-basket":{},"bucket":{"forest-leaf":4},"bowl":{"forest-feather":2}}],
    ["Lege vier Pilze in den Eimer und zwei Beeren in den Korb.",["bucket","bowl","empty-basket"],{"forest-mushroom":6,"forest-berry":4,"forest-nut":3},{"bucket":{"forest-mushroom":4},"bowl":{},"empty-basket":{"forest-berry":2}}],
    ["Lege drei Federn in die Schüssel und zwei Äpfel in den Korb.",["bowl","bucket","empty-basket"],{"forest-feather":5,"forest-apple":4,"forest-stone":3},{"bowl":{"forest-feather":3},"bucket":{},"empty-basket":{"forest-apple":2}}],
    ["Lege einen Tannenzapfen in den Eimer und zwei Eicheln in den Korb.",["bucket","bowl","empty-basket"],{"pine-cone":3,"forest-nut":4,"forest-stone":3},{"bucket":{"pine-cone":1},"bowl":{},"empty-basket":{"forest-nut":2}}],
    ["Lege drei Blätter in den Eimer und zwei Eicheln in die Schüssel.",["bucket","bowl","empty-basket"],{"forest-leaf":5,"forest-nut":4,"forest-stone":3},{"bucket":{"forest-leaf":3},"bowl":{"forest-nut":2},"empty-basket":{}}],
    ["Lege drei Federn in den Korb und zwei Steine in die Schüssel.",["bowl","empty-basket","bucket"],{"forest-feather":5,"forest-stone":4,"pine-cone":3},{"bowl":{"forest-stone":2},"empty-basket":{"forest-feather":3},"bucket":{}}],
    ["Lege drei Beeren in die Schüssel und drei Steine in den Eimer.",["empty-basket","bucket","bowl"],{"forest-berry":5,"forest-stone":5,"forest-apple":3},{"empty-basket":{},"bucket":{"forest-stone":3},"bowl":{"forest-berry":3}}],
    ["Lege einen Tannenzapfen in den Eimer und ein Blatt in die Schüssel.",["bowl","bucket","empty-basket"],{"pine-cone":3,"forest-leaf":3,"forest-mushroom":3},{"bowl":{"forest-leaf":1},"bucket":{"pine-cone":1},"empty-basket":{}}]
  ].forEach(([text,containers,supply,goal],n)=>add('read-do','auftrag-'+n,text,{kind:'act',prompt:'Lies und tu es.',text,containers,supply,goal,answer:goal}));
  // Zahlen zerlegen (Steinbock): close the gap with exactly two (or three) logs; often more than one pair is right.
  // [gap in fields, logs to use, lengths of the logs in the pile]
  [[9,2,[4,2,7,1,2]],[10,2,[1,4,4,6,2]],[9,2,[2,2,6,8,7]],[8,2,[6,3,5,4,5]],[9,2,[4,3,5,6,2]],[8,2,[1,6,1,3,5]],[8,2,[6,2,3,4,3]],[10,2,[8,9,2,1,4]],[10,2,[4,3,3,5,7]],[7,2,[6,6,4,4,3]],[8,2,[2,4,3,4,5]],[10,2,[8,3,6,7,4]],[12,2,[5,4,3,7,6]],[14,2,[1,2,9,3,5]],[13,2,[9,4,6,2,3]],[14,2,[7,5,8,3,7]],[12,2,[4,3,8,8,7]],[11,2,[5,2,6,7,2]],[13,2,[9,9,6,9,7]],[15,2,[8,6,7,5,9]],[11,2,[6,2,6,9,1]],[11,2,[6,9,4,5,2]],[12,2,[7,2,5,9,5]],[11,2,[8,2,9,9,7]],[14,3,[9,3,5,6,9,7]],[15,3,[8,2,5,1,7,8]],[14,3,[9,4,6,8,5,2]],[14,3,[9,9,5,4,2,1]],[9,3,[5,1,7,1,6,6]],[13,3,[9,4,7,1,2,8]],[10,3,[4,2,3,9,2,6]],[9,3,[5,2,7,7,6,1]]].forEach(([gap,count,logs],n)=>add('bridge','luecke-'+n,'Lücke '+gap+' aus '+count+' Stämmen: '+logs.join(', '),{kind:'bridge',prompt:'Baue die Brücke aus '+(count===2?'zwei':'drei')+' Stämmen.',gap,count,logs,answer:gap}));
  // Muster fortsetzen, harder Stufen (owner, 21 Dec 2026: the pattern dam is a higher level of Muster fortsetzen, not a Rätsel
  // of its own): the row repeats a unit of stone, fir, flower and leaf; the child builds the next fields one after another.
  // [unit, fields already built, fields to build]
  [
    [["forest-stone","forest-fir","forest-fir"],5,3],
    [["forest-fir","forest-leaf","forest-leaf"],5,3],
    [["forest-stone","forest-fir","forest-leaf"],5,3],
    [["forest-fir","forest-flower","forest-flower"],4,3],
    [["forest-stone","forest-flower","forest-fir"],5,3],
    [["forest-stone","forest-stone","forest-fir"],6,3],
    [["forest-flower","forest-flower","forest-fir"],5,3],
    [["forest-fir","forest-fir","forest-stone"],4,3],
    [["forest-stone","forest-stone","forest-leaf"],5,3],
    [["forest-stone","forest-stone","forest-flower"],4,3],
    [["forest-stone","forest-flower","forest-flower"],4,3],
    [["forest-leaf","forest-stone","forest-stone"],6,3],
    [["forest-leaf","forest-stone","forest-flower","forest-stone"],7,4],
    [["forest-fir","forest-fir","forest-flower","forest-leaf"],6,4],
    [["forest-stone","forest-stone","forest-flower","forest-leaf"],6,4],
    [["forest-fir","forest-stone","forest-stone","forest-leaf"],7,4],
    [["forest-flower","forest-fir","forest-leaf","forest-fir"],6,4],
    [["forest-fir","forest-fir","forest-leaf","forest-leaf"],7,4],
    [["forest-stone","forest-leaf","forest-leaf","forest-flower"],6,4],
    [["forest-stone","forest-fir","forest-stone","forest-flower"],6,4],
    [["forest-flower","forest-leaf","forest-stone","forest-leaf"],6,4],
    [["forest-flower","forest-flower","forest-leaf","forest-leaf"],6,4],
    [["forest-leaf","forest-fir","forest-fir","forest-flower"],6,4],
    [["forest-fir","forest-flower","forest-leaf","forest-flower"],5,4],
    [["forest-fir","forest-fir","forest-leaf","forest-leaf","forest-stone"],6,5],
    [["forest-fir","forest-stone","forest-flower","forest-flower","forest-stone"],6,5],
    [["forest-fir","forest-leaf","forest-flower","forest-stone","forest-leaf"],6,5],
    [["forest-flower","forest-leaf","forest-fir","forest-stone","forest-leaf"],6,5],
    [["forest-stone","forest-fir","forest-flower","forest-flower","forest-fir"],6,5],
    [["forest-leaf","forest-fir","forest-stone","forest-flower","forest-fir"],6,5],
    [["forest-fir","forest-flower","forest-fir","forest-stone","forest-leaf"],6,5],
    [["forest-flower","forest-fir","forest-flower","forest-leaf","forest-stone"],6,5]
  ].forEach(([unit,shown,build],n)=>{const row=Array.from({length:shown+build},(_,i)=>unit[i%unit.length]);add('friends-ibex','bauen-'+n,'Muster bauen '+(n+1)+': Einheit '+unit.length+', '+build+' Felder',{kind:'dam',prompt:'Baue das Muster weiter.',row,shown,choices:['forest-stone','forest-fir','forest-flower','forest-leaf'],answer:row.slice(shown)});});
  // «Zeitliche Abfolgen ordnen» (sequence) was retired after the 22 November review.
  const treasures=['forest-leaf','forest-feather','forest-mushroom','forest-stone','forest-berry','forest-nut','forest-apple','forest-flower'];
  for(let i=0;i<treasures.length;i++){
    const objects=Array.from({length:4},(_,n)=>treasures[(i+n)%treasures.length]),decoys=treasures.filter(id=>!objects.includes(id));
    for(let missing=0;missing<objects.length;missing++){
      const answer=objects[missing],choices=[answer,decoys[missing],decoys[(missing+1)%decoys.length]];
      add('treasure',i+'-'+missing,'Korb '+(i+1)+', fehlt: '+answer,{kind:'treasure',prompt:'Merke dir die vier Gegenstände.',objects,missing,answer,choices});
    }
  }
  // A given left neighbour is already on the card row, so it is never offered again (22 Nov review); three choices remain.
  const neighbourChoices=(n,given)=>{const c=Array.from(new Set([Math.max(0,n-2),n-1,n+1,n+2])).filter(v=>!(given==='left'&&v===n-1));if(c.length<3)c.push(n+3);return c;};
  // Harder maths (owner, 21 Dec 2026, M4): neighbours to 100, a third of them across a ten (29 · 30 · 31).
  [23,29,30,31,34,39,40,41,45,47,49,50,51,52,56,59,60,61,64,68,69,70,71,73,77,79,80,81,85,88,89,90,91,94,96,99].forEach((n,i)=>{const given=i%2?'left':null;
    add('neighbours',n+'-'+(given||'both'),'Mitte '+n+(given?' / Vorgänger gegeben':''),{kind:'neighbours',prompt:given==='left'?'Welche Zahl kommt danach?':'Welche Zahlen kommen davor und danach?',n,given,answer:[n-1,n+1],choices:neighbourChoices(n,given)});});
  for(let n=1;n<=18;n++)for(const given of [null,'left'])add('neighbours',n+'-'+(given||'both'),'Mitte '+n+(given?' / Vorgänger gegeben':''),{kind:'neighbours',prompt:given==='left'?'Welche Zahl kommt danach?':'Welche Zahlen kommen davor und danach?',n,given,answer:[n-1,n+1],choices:neighbourChoices(n,given)});
  // 25 Nov (owner, release review C-6): either group can be bigger by 1, 2 or 3 fish (left 11, right 11, equal 6),
  // so no fixed difference gives the answer away. Kept pairs keep their IDs.
  const comparePairs=[[1,1],[2,1],[1,3],[2,4],[3,2],[3,3],[3,4],[4,3],[4,7],[5,3],[5,5],[5,6],[5,8],[6,3],[6,6],[6,8],[7,6],[7,9],[7,10],[8,5],[8,6],[8,8],[8,9],[9,7],[9,10],[10,7],[10,9],[10,10]];
  // Harder maths (owner, 21 Dec 2026, M6): 11–20 fish, bigger by 1, 2 or 3 or equal.
  comparePairs.push([12,11],[11,13],[14,12],[13,13],[15,12],[12,15],[16,16],[17,15],[14,17],[18,17],[16,19],[19,19],[20,18],[17,20],[11,11],[13,12],[15,16],[18,20],[17,19],[19,16]);
  for(const [a,b]of comparePairs)add('compare',a+'-'+b,a+' und '+b,{kind:'compare',item:'fish-swim',prompt:'Wo sind mehr Fische?',a,b,answer:a===b?'equal':a>b?'left':'right',choices:['left','equal','right']});
  const mirrorMasks=[7,56,448,73,146,292,273,84,15,30,60,120,240,480,31,62,124,248,496,91,182,364,341,170,85,340,325,387,457,199];
  mirrorMasks.forEach((mask,n)=>{const left=Array.from({length:9},(_,i)=>i).filter(i=>mask&(1<<i));add('mirror','grid-'+mask,'Blattmuster '+(n+1),{kind:'mirror',prompt:'Ergänze rechts das Spiegelbild.',width:3,rows:3,left,answer:left.map(i=>Math.floor(i/3)*3+2-i%3).sort((a,b)=>a-b)});});
  // 23 November review: number cards stand in ascending order, so each Aufgabe gets its own window of numbers.
  // Across every pool the answer stands left, in the middle and right about equally often; its position never gives it away.
  const spread=key=>{let a=2166136261;for(let i=0;i<key.length;i++)a=Math.imul(a^key.charCodeAt(i),16777619);return a>>>0;};
  // Each Aufgabe's slot depends only on its own stable ID and a fixed per-pool salt, so adding or editing another Aufgabe never moves it
  // (and never reopens its review). The salts were chosen once so that every pool spreads its answers evenly (syllable words with one
  // or five syllables can only stand left or right).
  const slotSalts={count:'39:',add:'24:',subtract:'949:',rocket:'39:',syllable:'2207:','neighbours-both':'25:','neighbours-left':'13:','neighbours-hundred-both':'10:','neighbours-hundred-left':'47:'};
  function balanceSlots(pool,items,slots,apply){for(const it of items){const allowed=slots(it);apply(it,allowed[spread(slotSalts[pool]+it.id)%allowed.length]);}}
  const numberWindows={count:[0,20],add:[0,20],subtract:[0,10],rocket:[0,10],syllable:[1,5]};
  // Subtraction from more than 10 fish (21 Dec 2026) may show cards up to 20; the window of every older Aufgabe stays as it was.
  const windowMax=(id,max,q)=>id==='subtract'&&q.a>10?20:max;
  for(const [id,[min,max]]of Object.entries(numberWindows))balanceSlots(id,pools[id],it=>[0,1,2].filter(slot=>it.question.answer-slot>=min&&it.question.answer-slot+2<=windowMax(id,max,it.question)),(it,slot)=>{const start=it.question.answer-slot;it.question.choices=[start,start+1,start+2];});
  // Zahlennachbarn: the right neighbours appear at the start, in the middle or at the end of the card row; the shown numbers never repeat.
  const neighbourRows={null:[n=>[n-1,n+1,n+2,n+3],n=>[n-2,n-1,n+1,n+2],n=>[n-3,n-2,n-1,n+1]],left:[n=>[n+1,n+2,n+3],n=>[n-2,n+1,n+2],n=>[n-3,n-2,n+1]]};
  for(const given of [null,'left']){
   const rows=neighbourRows[given],items=pools.neighbours.filter(it=>it.question.given===given);
   // Neighbours to 100 (10.2.3) spread with their own salt, so the earlier Aufgaben keep their card rows.
   const fit=max=>it=>[0,1,2].filter(slot=>rows[slot](it.question.n).every(v=>v>=0&&v<=max)),put=(it,slot)=>{it.question.choices=rows[slot](it.question.n);};
   balanceSlots('neighbours-'+(given||'both'),items.filter(it=>it.question.n<=20),fit(20),put);
   balanceSlots('neighbours-hundred-'+(given||'both'),items.filter(it=>it.question.n>20),fit(100),put);
  }
  // Strip legacy generator bookkeeping: question identity belongs to the editorial item.
  for(const pool of Object.values(pools))for(const item of pool){delete item.question.id;delete item.question.round;}
  // The colour of the target stays the same within each set; the competing colours change.
  const flowerColours=[['rot','#bf5143'],['gelb','#deb845'],['blau','#5d91b4'],['rosa','#ce8a9b'],['weiss','#f8f4df'],['lila','#9874b1']];
  for(const colour of flowerColours){
    const others=flowerColours.filter(other=>other[0]!==colour[0]);
    for(let i=0;i<others.length;i++){
      const choices=[colour,others[i],others[(i+1)%others.length]];
      add('colour-words',choices.map(choice=>choice[0]).join('-'),'Farbe '+colour[0]+' zwischen '+choices.slice(1).map(choice=>choice[0]).join(' und '),{kind:'colours',prompt:'Welche Blume passt zum Satz?',text:'Die Blume ist '+colour[0]+'.',answer:colour[0],choices});
    }
  }
  // 24 Nov (owner): the six reading Rätsel are one Rätsel of Dachs. Every Aufgabe keeps its ID, so its
  // review follows it (tools/puzzle-layout-compatibility.cjs «merge» edges). Prompts are harmonised by text
  // type: word, sentence or question. Choice counts stay as authored (two-picture minimal pairs stay two).
  const readingParts=['friends-badger','friends-deer','friends-hedgehog','friends-owl','friends-mouse','colour-words'];
  const harmonised={'Welches Tier passt?':'Welches Bild passt zur Frage?','Welche Blume passt zum Satz?':'Welches Bild passt zum Satz?'};
  pools['friends-badger']=readingParts.flatMap(id=>pools[id]||[]).map(it=>{if(harmonised[it.question.prompt])it.question.prompt=harmonised[it.question.prompt];return it;});
  for(const id of readingParts.slice(1))delete pools[id];
  // 25 Nov (owner and review notes): «Lesen und verstehen» keeps one Aufgabe per answer subject, so a word, a
  // sentence and a question never show the same animal or thing (where an animal has short sentences, one sentence
  // stays). Each colour sentence appears once, and «Wer hat Flecken im Fell?» is gone. Kept Aufgaben keep their IDs.
  const retiredReading={
    'colour-words':['blau-gelb-rosa','blau-lila-rot','blau-rosa-weiss','blau-weiss-lila','gelb-blau-rosa','gelb-lila-rot','gelb-rosa-weiss','gelb-weiss-lila','lila-blau-rosa','lila-gelb-blau','lila-rosa-weiss','lila-weiss-rot','rosa-blau-weiss','rosa-gelb-blau','rosa-lila-rot','rosa-weiss-lila','rot-blau-rosa','rot-lila-gelb','rot-rosa-weiss','rot-weiss-lila','weiss-blau-rosa','weiss-gelb-blau','weiss-lila-rot','weiss-rosa-lila'],
    'friends-badger':['riddle-1','riddle-19'],
    'friends-deer':['riddle-15','riddle-17','riddle-18','riddle-19','riddle-22','riddle-4','riddle-5','riddle-7','riddle-8','riddle-9'],
    'friends-hedgehog':['nature-question-12','nature-question-15','nature-question-2','nature-question-4','nature-question-5','riddle-0','riddle-1','riddle-10','riddle-11','riddle-12','riddle-13','riddle-14','riddle-15','riddle-16','riddle-17','riddle-22','riddle-24','riddle-3','riddle-5','riddle-6','riddle-7','riddle-9'],
    'friends-mouse':['friends-frog-animal-0','friends-frog-animal-1','friends-frog-animal-11','friends-frog-animal-12','friends-frog-animal-14','friends-frog-animal-15','friends-frog-animal-16','friends-frog-animal-17','friends-frog-animal-18','friends-frog-animal-19','friends-frog-animal-2','friends-frog-animal-20','friends-frog-animal-21','friends-frog-animal-23','friends-frog-animal-24','friends-frog-animal-3','friends-frog-animal-4','friends-frog-animal-5','friends-frog-animal-6','friends-frog-animal-7','friends-frog-animal-9','read-word-word-1','read-word-word-14','read-word-word-17','read-word-word-18','read-word-word-19','read-word-word-20','read-word-word-28','read-word-word-32','read-word-word-33','read-word-word-6','read-word-word-7','read-word-word-8','word-0','word-10','word-15','word-22','word-5','word-8'],
    'friends-owl':['pair-0','pair-3','pair-4','pair-7','pair-8','sentence-0','sentence-1','sentence-10','sentence-12','sentence-14','sentence-3','sentence-5','sentence-7']
  };
  // Wrong pictures come from the same field as the answer (animal, plant, weather, place, food), so a fish or an egg
  // never gives the answer away. None of them is also right.
  const plausibleReading={
    'friends-badger/riddle-2':['forest-mushroom','strawberry'],
    'friends-badger/riddle-4':['hare-sit','mouse-sit'],
    'friends-badger/riddle-5':['snowflake','rain'],
    'friends-badger/riddle-6':['honey','chocolate'],
    'friends-badger/riddle-7':['snowman','snowflake'],
    'friends-badger/riddle-8':['nest','flower'],
    'friends-badger/riddle-9':['forest-berry','forest-feather'],
    'friends-badger/riddle-10':['rain','snowflake'],
    'friends-badger/riddle-11':['leaf','sun'],
    'friends-badger/riddle-12':['snail','caterpillar'],
    'friends-badger/riddle-15':['apple','pear'],
    'friends-badger/riddle-16':['moon','vocab-stone'],
    'friends-badger/riddle-17':['pear','strawberry'],
    'friends-badger/riddle-20':['sun','cloud'],
    'friends-badger/riddle-21':['carrot','banana'],
    'friends-badger/riddle-22':['spade','fork'],
    'friends-badger/riddle-23':['sunflower','forest-mushroom'],
    'friends-badger/riddle-24':['apple','banana'],
    'friends-deer/riddle-1':['habitat-pond','ant-hill'],
    'friends-deer/riddle-2':['forest-nut','vocab-worm'],
    'friends-deer/riddle-3':['forest-nut','vocab-stone'],
    'friends-deer/riddle-6':['forest-mushroom','leaf'],
    'friends-deer/riddle-10':['spider','forest-owl'],
    'friends-deer/riddle-12':['apple','pear'],
    'friends-deer/riddle-21':['vocab-worm','honey'],
    'friends-deer/riddle-23':['vocab-stone','forest-feather'],
    'friends-deer/riddle-24':['leaf','forest-mushroom'],
    'friends-hedgehog/riddle-2':['duck-swim','frog-sit'],
    'friends-hedgehog/riddle-4':['caterpillar','ladybird'],
    'friends-hedgehog/riddle-8':['bee','ant'],
    'friends-hedgehog/riddle-18':['forest-robin','bird-sit'],
    'friends-hedgehog/riddle-19':['forest-owl','squirrel-sit'],
    'friends-hedgehog/riddle-20':['forest-robin','forest-woodpecker'],
    'friends-hedgehog/riddle-21':['bird-sit','forest-owl'],
    'friends-hedgehog/riddle-23':['badger-walk','mole'],
    'friends-hedgehog/nature-question-3':['butterfly','ladybird'],
    'friends-hedgehog/nature-question-6':['pig','dog'],
    'friends-hedgehog/nature-question-7':['ant','ladybird'],
    'friends-hedgehog/nature-question-9':['hedgehog','frog-sit'],
    'friends-hedgehog/nature-question-11':['bee','dragonfly'],
    'friends-hedgehog/nature-question-14':['cow','pig'],
    'friends-hedgehog/nature-question-16':['cow','wild-boar'],
    'friends-hedgehog/nature-question-17':['alpine-ibex','cow'],
    'friends-hedgehog/nature-question-18':['roe-stand','hare-sit'],
    'friends-hedgehog/nature-question-20':['beaver','frog-sit'],
    'friends-hedgehog/nature-question-21':['butterfly','ladybird'],
    'friends-hedgehog/nature-question-24':['otter','alpine-marmot']
  };
  // 25 Nov (owner, second request): only sentences and questions are read; the single-word Aufgaben are retired.
  pools['friends-badger']=pools['friends-badger'].filter(it=>{const [home,key]=it.id.split('/');return home!=='friends-mouse'&&!retiredReading[home]?.includes(key);}).map(it=>{const wrong=plausibleReading[it.id];if(wrong)it.question.choices=[it.question.answer,...wrong];return it;});
  const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
  function hash(v){const s=canonical(v);let a=2166136261,b=5381;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b,33)^s.charCodeAt(i);}return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');}
  function puzzle(id){const g=FK.friendsLibrary.catalogue().find(g=>g.id===id),m=meta[id];return g&&m?{...g,hostName:C.hosts[g.host].name,reference:m[0],competence:m[1],difficulty:m[2],displayDifficulty:m[3]||m[2],instruction:R.instructions[id]}:null;}
  const iterations=id=>clone(pools[id]||[]);
  const implementation=id=>(FK.puzzleImplementation||'unbuilt')+(FK.puzzleImplementations?':'+(FK.puzzleImplementations[id]||'unbuilt'):'');
  const reviewContract=id=>{const p=puzzle(id);return p?{id:p.id,host:p.host,screen:p.screen,instruction:p.instruction,difficulty:p.difficulty}:null;};
  const iterationRevision=(id,item)=>FK.puzzleIterationImplementations?hash({blueprint:2,implementation:(FK.puzzleImplementation||'unbuilt')+':'+(FK.puzzleIterationImplementations[item.id]||'unbuilt'),puzzle:reviewContract(id),item:{id:item.id,question:item.question}}):hash({blueprint:1,implementation:implementation(id),puzzle:puzzle(id),item});
  const puzzleRevision=id=>FK.puzzleIterationImplementations?hash({blueprint:2,puzzle:reviewContract(id),items:iterations(id).map(item=>[item.id,iterationRevision(id,item)])}):hash({blueprint:1,implementation:implementation(id),puzzle:puzzle(id),items:iterations(id)});
  // Build-time verification proves these older releases have identical puzzle definitions and presentation.
  const former=id=>FK.puzzleLegacyImplementations?.[id]||[];
  const formerIterationRevisions=(id,item)=>{if(FK.puzzleReviewCompatibility){const proof=FK.puzzleReviewCompatibility.iterations[item.id];return proof?.current===iterationRevision(id,item)?proof.former:[];}return former(id).map(impl=>hash({blueprint:1,implementation:impl,puzzle:puzzle(id),item}));};
  const formerPuzzleRevisions=id=>{if(FK.puzzleReviewCompatibility){const proof=FK.puzzleReviewCompatibility.puzzles[id];return proof?.current===puzzleRevision(id)?proof.former:[];}const p=puzzle(id),items=iterations(id);return former(id).map(impl=>hash({blueprint:1,implementation:impl,puzzle:p,items}));};
  const iterationRevisions=(id,item)=>[iterationRevision(id,item),...formerIterationRevisions(id,item)];
  const puzzleRevisions=id=>[puzzleRevision(id),...formerPuzzleRevisions(id)];
  function acceptsRevision(id,iteration,revision){const it=iteration?pools[id]?.find(it=>it.id===iteration):null;return !!revision&&(!iteration||!!it)&&(it?iterationRevisions(id,it):puzzleRevisions(id)).includes(revision);}
  function select(id,seed,previous=[]){const r=R.rng(seed);let pool=R.mix(iterations(id),r);
    if(id==='trace')pool=pool.filter(i=>seed%2?i.question.glyph===i.question.glyph.toLocaleUpperCase('de-CH'):i.question.glyph===i.question.glyph.toLocaleLowerCase('de-CH'));
    pool.sort((a,b)=>Number(previous.includes(a.id))-Number(previous.includes(b.id)));
    // «Lesen und verstehen» (25 Nov, release review 9.4.46 C-1): no picture appears twice in a round, so an answer is
    // never offered again as a wrong picture and no Aufgabe can be solved by recall. If too few remain, the round still has five.
    const pictures=q=>['reading','colours'].includes(q.kind)?q.choices.map(c=>Array.isArray(c)?'puzzle-flower-'+c[0]:c):[];
    const shown=new Set(),fresh=it=>pictures(it.question).every(p=>!shown.has(p));
    const chosen=[];for(const strict of [true,false])for(const it of pool){if(chosen.length===5)break;if(chosen.includes(it)||strict&&!fresh(it))continue;if(it.question.glyph&&chosen.some(c=>c.question.glyph===it.question.glyph))continue;chosen.push(it);pictures(it.question).forEach(p=>shown.add(p));}return arrange(chosen,r);}
  // Number cards always read in ascending order, like the neighbours row; other choices are shuffled (23 Nov review).
  const numberKinds=new Set(['nuts','count','add','fireflies','syllable']);
  function arrange(items,r){return clone(items).map(item=>{const q=item.question;if(q.choices&&q.kind!=='neighbours'){q.choices=R.mix(q.choices,r);if(numberKinds.has(q.kind))q.choices.sort((a,b)=>a-b);}if(q.kind==='count')q.bugs=R.mix(q.bugs,r);if(q.kind==='syllables')q.order=R.mix(q.order,r);if(q.kind==='order')q.order=R.mix(q.order,r);return item;});}
  const prepare=(items,seed)=>arrange(items,R.rng(seed));
  function matchesSession(s){
    if(!Array.isArray(s.questions)||s.questions.length!==5||!Array.isArray(s.iterationIds)||s.iterationIds.length!==5||new Set(s.iterationIds).size!==5)return false;
    const normalize=q=>{const v=clone(q);if(v.choices)v.choices.sort((a,b)=>canonical(a).localeCompare(canonical(b)));if(v.bugs)v.bugs.sort();if(v.order)v.order.sort();return canonical(v);};
    return s.iterationIds.every((id,i)=>{const it=iterations(s.id).find(it=>it.id===id);return it&&normalize(it.question)===normalize(s.questions[i]);});
  }
  FK.puzzleCatalogue={matchesSession,meta,puzzle,iterations,canonical,hash,iterationRevision,puzzleRevision,iterationRevisions,puzzleRevisions,acceptsRevision,formerIterationRevisions,formerPuzzleRevisions,select,prepare};
})();
