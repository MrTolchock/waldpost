/* Finite editorial content. No question is invented at play time.
   Stable IDs name content; choice shuffling is presentation, not an iteration. */
(function () {
  'use strict';
  const FK=window.FK,R=FK.puzzleRounds,C=window.FriendsContent;
  const meta={
    'friends-bird':['D.2.A.1.b; D.1.A.1.b','Reime erkennen','25 verschiedene Reimpaare ohne vertauschte Doppelungen; eingeführte Buchstaben'],
    'friends-badger':['D.2.A.1.b; D.2.B.1.b','Lesen und verstehen','Ein bis drei kurze Sätze lesen und danach handeln: drei bis fünf Dinge aus dem Wald, sechs Plätze'], // played in the forest since version 15
    'friends-ibex':['MA.2.A.1.a; MA.2.A.2.a','Reihen ergänzen, Wiederholungsmuster fortsetzen und ergänzen','Drei Reihen mit den gleichen Waldgegenständen; AAB, ABB, ABC, ABAC, AABC mit Stein, Tanne und Blume; Lücke am Ende oder in der zweiten Gruppe','Zuerst drei Reihen mit den gleichen Dingen ergänzen; dann Muster aus drei bis fünf Dingen: ein Bild ergänzen oder das Muster weiterbauen'],
    count:['MA.1.A.2.a','Mengen gezielt zählen','6–50 Kastanien in Brettchen mit zehn Mulden; Eicheln bleiben liegen; ab 27 sind volle Brettchen schon da; auch eine Anzahl selbst hinlegen'],
    add:['MA.1.A.3.a','Sichtbar dazutun und wegnehmen','Fische schwimmen in den Teich oder hinaus; bis 20, ohne und mit Zehnerübergang; nie mehr als 20 Fische'],
    picnic:['MA.1.A.4.a (Übung)','Eins zu eins gerecht verteilen','2–4 Freunde; 1–10 Beeren je Freund; insgesamt höchstens 20','2–4 Freunde, höchstens 20 Beeren. Leicht: gerecht verteilen. Danach: lesen, wer wie viele bekommt («2 mehr als», «doppelt so viele», drei Freunde), und alle Beeren so verteilen; erst das Häkchen prüft'],
    syllable:['D.1.A.1.b','Wörter in Silben zerlegen','1–5 Silben; vertraute Bildwörter'],
    robot:['MA.2.A.1.c (Unterstützung)','Einen Weg im Raum vorausplanen','4 × 4; der ganze Weg wird zuerst mit Pfeilen geplant, dann läuft das Reh; Felsen erzwingen einen Umweg; bei Eichel-Aufgaben zuerst die Eichel holen','4 × 4; Felsen erzwingen einen Umweg. Leicht: jeder Pfeil ist sofort ein Schritt. Danach: den ganzen Weg zuerst planen, dann läuft das Reh; bei Eichel-Aufgaben zuerst die Eichel holen'],
    treasure:['Optionale Gedächtnisübung','Gegenstände wiedererkennen','3–6 Dinge auf der Liste des Igels, als Bilder oder Wörter, auch mit Anzahl oder einer Änderung; aus 6–14 Dingen auf dem Moos; kein Zeitlimit'],
    neighbours:['MA.1.A.2.a/b','Zahlennachbarn bestimmen','Mitte 1–18; Mengenrahmen bis 20; ein Nachbar kann vorgegeben sein','Zahlen bis 100; ein Nachbar kann vorgegeben sein'],
    mirror:['MA.2.A.2.c','Ein Muster spiegeln','3 × 3; drei bis fünf Blätter; senkrechte Spiegelachse','3 × 3 mit drei bis fünf Blättern oder 4 × 4 mit fünf bis acht; senkrechte Spiegelachse'],
    vowels:['D.4.A.1.c','Wörter aus Buchstaben legen','29 Bildwörter mit vier bis acht Buchstaben; zuerst fehlen zwei Buchstaben, dann das ganze Wort, dann mit überzähligen Buchstaben und ohne vorgegebene Länge'], // whole words since version 15
    'read-puzzle':['D.2.A.1.b','Silben zu Wörtern verbinden','28 Bildwörter; zwei bis drei Silben; ein Ablenker'],
    // 21 Dec 2026 (owner's picks from the ideas board): four Rätsel where the child does something and the forest answers.
    hide:['Optionale Gedächtnisübung','Verstecke wiederfinden','Drei bis fünf Eicheln in 9 oder 12 Löchern; das Kind deckt sie selbst zu; kein Zeitlimit'],
    bridge:['MA.1.A.3.a; MA.1.A.4.a','Zahlen zerlegen','Lücke 6–15 Felder; zwei oder drei Stämme von 1 bis 9 Feldern; oft mehrere richtige Lösungen'],
    // Version 14 (owner, 28 Dec 2026): played in the forest itself (js/screens/board.js).
    balance:['MA.1.A.1.a; MA.1.A.4.b; MA.1.A.3 (Übung)','Zwei Mengen vergleichen und den Unterschied bestimmen; eine fehlende Zahl finden, bis beide Seiten gleich schwer sind','Leicht: bis 10 Frösche je Seite, auf einer sind mehr. Danach: Zahlen bis 20 auf beiden Seiten; eine Zahl fehlt; höchstens zwei Karten je Seite'],
    clock:['MA.3.A.2 (Unterstützung)','Uhrzeiten einstellen','Zeigeruhr; volle, halbe und Viertelstunden, einzelne auf fünf Minuten genau'],
  };
  const pools={},clone=v=>JSON.parse(JSON.stringify(v));
  function add(id,key,label,q){(pools[id]||=[]).push({id:id+'/'+key,label,question:clone(q)});}
  const numeric=(n,max=20)=>[n,Math.max(0,n-1),Math.min(max,n+1)].filter((v,i,a)=>a.indexOf(v)===i).concat(n===0?[2]:n===max?[max-2]:[]);
  // 25 Nov (owner, 9.4.47): Mengen zählen with the acorns is retired; Eichhörnchen keeps Gegenstände merken.
  // Steinbock: mountain patterns of stone, fir and flower (content.js mountainPatterns), 30 tasks.
  for(const p of C.mountainPatterns())add('friends-ibex','pattern-'+p.key,p.label,{kind:'pattern',prompt:'Welches Bild fehlt im Muster?',sequence:p.sequence,gap:p.gap,answer:p.answer,choices:p.choices});
  // «Nuss» shows the drawn Baumnuss; the acorn is called «Eichel» (23 Nov review).
  const wordArt={...R.wordArt,Bus:'bus',Hose:'trousers',Stern:'star',Topf:'vocab-pot',Nuss:'walnut'};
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
  // Grouping in tens (owner, 29 Dec 2026): n chestnuts among b acorns, id n-b; from 27 on full boards are already there; «lege-n»: she lays them herself.
  const swapped=n=>n>20?[[n,n+1,n+10],[n-1,n,n+10],[n-10,n-1,n]]:[[n,n+1,n+2],[n-1,n,n+1],[n-2,n-1,n]];
  [[6,2],[7,3],[8,4],[9,2],[10,3],[11,2],[12,4],[13,3],[14,2],[15,4],[16,3],[17,2],[18,4],[19,3],[20,2],[21,0],[24,0],[26,0],[29,0,1],[33,0,2],[37,0,2],[42,0,3],[46,0,3],[50,0,3]].forEach(([n,others,full=0],i)=>
    add('count',n+'-'+others,n+' Kastanien'+(others?', '+others+' Eicheln':'')+(full?', '+full*10+' schon im Brettchen':''),{kind:'count',prompt:'Wie viele Kastanien sind es?',count:n,others,full,answer:n,choices:swapped(n)[i%3]}));
  for(const n of [23,25,28,31,34,40,43,45])add('count','lege-'+n,n+' Kastanien hinlegen',{kind:'count',prompt:'Lege so viele hin.',count:n,lay:true,answer:n});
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
  for(let friends=2;friends<=4;friends++)for(let each=1;each<=Math.floor(20/friends);each++){
    add('picnic',friends+'-'+each,friends+' Freunde, '+(friends*each)+' Beeren',{kind:'picnic',prompt:'Teile alle Beeren gerecht auf.',friends,each,total:friends*each,answer:each});
  }
  // Read and share (owner, 22 Dec 2026; replaces «Lesen und tun»): the sentence says who gets how many, all berries are
  // shared out and only the check button answers. goal follows guests; every total allows exactly one sharing.
  const guest={fox:'der Fuchs',mouse:'die Maus',bird:'die Blaumeise',deer:'das Reh'},first=t=>t[0].toUpperCase()+t.slice(1),berries=n=>n+(n===1?' Beere':' Beeren');
  const share=(id,text,guests,goal)=>add('picnic',id,goal.reduce((a,b)=>a+b,0)+' Beeren: '+text,{kind:'picnic',prompt:'Lies und verteile alle Beeren.',text,guests,goal,friends:goal.length,total:goal.reduce((a,b)=>a+b,0),answer:goal});
  [['fox','mouse',3,1],['deer','bird',3,2],['mouse','fox',4,2],['fox','deer',5,3],['bird','mouse',4,3],['deer','fox',5,2]].forEach(([x,y,a,b],n)=>share('mehr-'+n,first(guest[x])+' bekommt '+berries(a-b)+' mehr als '+guest[y]+'.',[x,y],[a,b]));
  [['fox','mouse',4,2],['deer','bird',6,4],['mouse','deer',6,3],['bird','fox',6,2]].forEach(([x,y,a,b],n)=>share('weniger-'+n,first(guest[y])+' bekommt '+berries(a-b)+' weniger als '+guest[x]+'.',[x,y],[a,b]));
  [['fox','mouse',2],['deer','fox',3],['mouse','bird',4],['bird','deer',1],['deer','mouse',4]].forEach(([x,y,b],n)=>share('doppelt-'+n,first(guest[x])+' bekommt doppelt so viele Beeren wie '+guest[y]+'.',[x,y],[2*b,b]));
  [['deer','bird',2],['fox','deer',3],['mouse','fox',1],['bird','mouse',3],['fox','bird',4]].forEach(([x,y,b],n)=>share('halb-'+n,first(guest[y])+' bekommt halb so viele Beeren wie '+guest[x]+'.',[x,y],[2*b,b]));
  [['fox','mouse','bird',4,3],['deer','fox','mouse',2,3],['mouse','bird','deer',5,2],['bird','fox','deer',1,3],['fox','mouse','deer',3,4],['deer','mouse','bird',6,2],['mouse','fox','deer',2,4],['bird','mouse','fox',5,3],['fox','bird','deer',1,4],['deer','fox','bird',4,2]]
    .forEach(([x,y,z,a,b],n)=>share('rest-'+n,first(guest[x])+' bekommt '+berries(a)+'. '+first(guest[y])+' und '+guest[z]+' bekommen gleich viele.',[x,y,z],[a,b,b]));
  // Twenty-one different distributions plus four partially filled, editable plates.
  for(const [friends,each,plates]of [[2,3,[1,0]],[2,4,[0,2]],[3,2,[1,0,0]],[4,2,[0,1,0,1]]])add('picnic','started-'+friends+'-'+each,'Begonnenes Picknick: '+friends+' × '+each,{kind:'picnic',prompt:'Teile alle Beeren gerecht auf.',friends,each,total:friends*each,plates,answer:each});
  const words=R.words.concat([['Ba-na-ne','banana'],['To-ma-te','tomato'],['Ka-me-ra','camera'],['Na-del','needle'],['Ga-bel','fork'],['Glo-cke','bell'],['Ka-rot-te','carrot'],['Wol-ke','cloud'],['Schau-fel','spade'],['Ku-chen','cake'],['Re-gen','rain'],['Vo-gel','bird-sit'],['Schne-cke','snail']]);
  // «Lokomotive» names the drawn engine (23 Nov review); later words widen the three- to five-syllable range.
  const syllableWords=words.concat([['Scho-ko-la-de','chocolate'],['Lo-ko-mo-ti-ve','steam-train'],['Was-ser-me-lo-ne','watermelon'],['Feu-er-wehr-au-to','fire-engine'],
    ['Son-nen-blu-me','sunflower'],['Ma-ri-en-kä-fer','ladybird'],['Eich-hörn-chen','squirrel-sit'],['Mur-mel-tier','alpine-marmot'],['Schild-krö-te','tortoise'],['Erd-bee-re','strawberry'],['Re-gen-bo-gen','rainbow-arch'],['Gän-se-blüm-chen','daisy']]);
  syllableWords.forEach(([w,picture],i)=>{
    const word=w.replaceAll('-',''),parts=w.split('-');
    add('syllable','word-'+i,word,{kind:'syllable',prompt:'Sprich das Wort und trommle seine Silben.',word,picture,parts,answer:parts.length});
  });
  // 25 Nov (owner, release review C-4): every word gets its own near-miss syllable instead of the same «ma».
  // It differs from a real syllable of the word by one sound, so the child has to read it. Tomate keeps «lo».
  const nearSyllable={Hase:'ho',Biber:'bo',Igel:'gal',Feder:'fa',Rose:'ra',Lupe:'li',Blume:'bla',Tanne:'ton',Apfel:'op',Raupe:'rei',Beere:'bie',Biene:'ba',Sonne:'sen',Schmetterling:'lang',Ameise:'mau',Banane:'no',Kamera:'mo',Nadel:'dal',Gabel:'bal',Glocke:'gla',Karotte:'rat',Wolke:'wal',Schaufel:'schei',Kuchen:'ko',Regen:'ro',Vogel:'va',Schnecke:'schna'};
  words.forEach(([w,picture],i)=>{
    const word=w.replaceAll('-',''),parts=w.split('-');
    if(parts.length>1){const distractor=nearSyllable[word]||['ma','lo','su','ta','fe'].find(s=>!parts.some(p=>p.toLowerCase()===s)),chips=parts.concat(distractor);add('read-puzzle','word-'+i,word,{kind:'syllables',prompt:'Setze das Wort aus Silben zusammen.',word,picture,parts,chips,order:chips.map((_,n)=>n),answer:word});}
  });
  // Whole words with the Maus (owner, 31 Dec 2026): she lays the name of a thing from wooden letters. It replaces the single missing vowel.
  // [word in syllables, what it is called at the end]; every thing is one of js/friends/boards/things.js.
  const spelling=Object.fromEntries([['Ha-se','ein Hase'],['Ro-se','eine Rose'],['Lu-pe','eine Lupe'],['Nest','ein Nest'],['Nuss','eine Nuss'],['Pilz','ein Pilz'],['Baum','ein Baum'],['Blatt','ein Blatt'],['Blu-me','eine Blume'],['Fe-der','eine Feder'],['Ap-fel','ein Apfel'],['Bie-ne','eine Biene'],['Bee-re','eine Beere'],['Rau-pe','eine Raupe'],['Tan-ne','eine Tanne'],['Son-ne','die Sonne'],['Wol-ke','eine Wolke'],['Na-del','eine Nadel'],['Ga-bel','eine Gabel'],['A-mei-se','eine Ameise'],['Ba-na-ne','eine Banane'],['To-ma-te','eine Tomate'],['Glo-cke','eine Glocke'],['Ka-me-ra','eine Kamera'],['Ku-chen','ein Kuchen'],['Ka-rot-te','eine Karotte'],['Schne-cke','eine Schnecke'],['Schau-fel','eine Schaufel'],['Erd-bee-re','eine Erdbeere']].map(([w,name])=>[w.replaceAll('-',''),{parts:w.split('-'),name}]));
  /** The letters in the grass lie in a fixed, mixed order, never so that they already read as the word. */
  const mixed=(letters,word)=>{for(let seed=1;;seed++){const l=[...letters],r=R.rng(seed*7919+word.length);for(let i=l.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[l[i],l[k]]=[l[k],l[i]];}const s=l.join('');if(![...s].some((c,i)=>i&&word.includes(s[i-1]+c)))return s;if(seed>400)return s;}};
  // `gaps`: the word with _ where a letter is missing; `more`: letters that do not belong to it, mostly those one mixes up by ear;
  // `open`: one long hollow without places, so that she finds out the length herself (owner's note on the Tanne).
  const spell=(step,word,{gaps='',more='',open=false}={})=>{const {parts,name}=spelling[word],given=[...gaps].flatMap((c,i)=>c==='_'?[]:[i]),lay=[...word].filter((_,i)=>!given.includes(i));add('vowels',step+'-'+word.toLowerCase(),word,{kind:'letters',prompt:'Wie heisst das? Lege das Wort.',word,parts,name,...given.length?{given}:{},loose:mixed(lay.join('')+more,word),...open?{open}:{},answer:word});};
  for(const [word,gaps,more]of [['Rose','R_s_','u'],['Hase','H_s_','i'],['Lupe','L_p_','o'],['Nest','N__t','a'],['Pilz','P_l_','e'],['Baum','B__m','i'],['Blume','Bl_m_','a'],['Feder','F_de_','n'],['Nadel','N_de_','o'],['Gabel','G_be_','i'],['Apfel','A__el','t'],['Wolke','W__ke','a']])spell('luecke',word,{gaps,more});
  for(const [word,gaps,more]of [['Tanne','T__ne','m'],['Blume','Bl___','n'],['Wolke','Wo___','i'],['Raupe','R___e','o'],['Banane','Ba___e','m'],['Tomate','To___e','n']])spell('luecken',word,{gaps:word==='Tanne'?'T___e':gaps,more});
  for(const word of ['Nuss','Hase','Rose','Lupe','Nest','Pilz','Baum'])spell('ganz',word);
  for(const word of ['Apfel','Biene','Blatt','Blume','Beere','Feder','Gabel','Nadel','Raupe','Sonne','Wolke','Ameise','Kuchen','Kamera'])spell('ganz',word);
  for(const [word,more]of [['Pilz','Bs'],['Wolke','gu'],['Raupe','ob'],['Baum','Po'],['Gabel','Kp'],['Feder','Vt'],['Nadel','tM'],['Apfel','bv'],['Banane','Pm'],['Tomate','Dd'],['Ameise','ay'],['Kuchen','Gg'],['Kamera','Gn'],['Blume','Po']])spell('mehr',word,{more});
  for(const [word,more]of [['Tanne','D'],['Sonne','Z'],['Nuss','z'],['Blatt','dP'],['Beere','hP'],['Biene','hP'],['Glocke','gK']])spell('laenge',word,{more,open:true});
  for(const [word,more]of [['Karotte','Gd'],['Schnecke','g'],['Schaufel','v'],['Erdbeere','h']])spell('lang',word,{more});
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
  // Pick something up on the way: first the acorn, then the forest. Every acorn lies off the shortest way (two or more extra steps),
  // and no way to it gets shorter by walking through the forest (owner review, 23 Dec 2026: eichel-3 and eichel-4 moved).
  [[14,1,[4,6,15],3],[3,0,[1,8,10],11],[4,14,[0,9,15],3],[14,4,[2,5,12],7],[8,2,[5,6,10],14],[2,11,[3,4,6],15],[4,11,[7,9],13],[1,15,[6,8,10],0],
   [14,2,[7,9,15],4],[8,15,[2,4,12],7],[1,12,[3,13,15],6],[0,3,[4,11,13],9],[8,7,[0,10],14],[8,1,[0,6,13],14],[7,8,[1,9,12],2],[2,12,[0,7,14],3]]
    .forEach(([start,goal,obstacles,collect],n)=>add('robot','eichel-'+n,'Eichel-Weg '+(n+1),{kind:'robot',mode:'route',plan:true,prompt:'Hol die Eichel. Dann geh zum Wald.',size:4,start,goal,obstacles,collect}));
  // ── 21 Dec 2026 (owner's picks from the ideas board): Rätsel where the child acts and the forest answers. ──
  // Verstecke wiederfinden (Eichhörnchen): acorns lie in 9 (3 × 3) or 12 (4 × 3) holes; the child covers them with moss,
  // then finds them again. [holes, acorn holes]
  [[9,[3,7,8]],[9,[1,3,8]],[9,[5,7,8]],[9,[1,2,3]],[9,[0,2,4]],[9,[0,4,8]],[9,[5,6,7]],[9,[0,2,6]],[9,[0,1,8]],[9,[0,1,3]],[9,[0,2,3,7]],[9,[2,3,5,8]],[9,[0,5,7,8]],[9,[3,4,7,8]],[9,[1,2,4,8]],[9,[0,4,6,8]],[9,[0,1,2,6]],[9,[0,1,5,6]],[9,[0,1,3,8]],[9,[3,5,6,7]],[12,[1,3,4,6,9]],[12,[0,1,4,5,11]],[12,[1,2,3,6,10]],[12,[0,2,7,9,11]],[12,[3,7,8,9,10]],[12,[1,2,6,9,11]],[12,[0,3,4,6,11]],[12,[0,2,3,4,9]],[12,[0,1,6,9,10]],[12,[0,2,3,4,7]]].forEach(([holes,acorns],n)=>add('hide','nest-'+n,acorns.length+' Eicheln in '+holes+' Löchern',{kind:'hide',prompt:'Merke dir, wo die Eicheln liegen.',holes,columns:holes===9?3:4,acorns,answer:acorns}));
  // Zahlen zerlegen (Steinbock): close the gap with exactly two (or three) logs; often more than one pair is right.
  // [gap in fields, logs to use, lengths of the logs in the pile]
  [[9,2,[4,2,7,1,2]],[10,2,[1,4,4,6,2]],[9,2,[2,2,6,8,7]],[8,2,[6,3,5,4,5]],[9,2,[4,3,5,6,2]],[8,2,[1,6,1,3,5]],[8,2,[6,2,3,4,3]],[10,2,[8,9,2,1,4]],[10,2,[4,3,3,5,7]],[7,2,[6,6,4,4,3]],[8,2,[2,4,3,4,5]],[10,2,[8,3,6,7,4]],[12,2,[5,4,3,7,6]],[14,2,[1,2,9,3,5]],[13,2,[9,4,6,2,3]],[14,2,[7,5,8,3,7]],[12,2,[4,3,8,8,7]],[11,2,[5,2,6,7,2]],[13,2,[9,9,6,9,7]],[15,2,[8,6,7,5,9]],[11,2,[6,2,6,9,1]],[11,2,[6,9,4,5,2]],[12,2,[7,2,5,9,5]],[11,2,[8,2,9,9,7]],[14,3,[9,3,5,6,9,7]],[15,3,[8,2,5,1,7,8]],[14,3,[9,4,6,8,5,2]],[14,3,[9,9,5,4,2,1]],[9,3,[5,1,7,1,6,6]],[13,3,[9,4,7,1,2,8]],[10,3,[4,2,3,9,2,6]],[9,3,[5,2,7,7,6,1]]].forEach(([gap,count,logs],n)=>add('bridge','luecke-'+n,'Lücke '+gap+' aus '+count+' Stämmen: '+logs.join(', '),{kind:'bridge',prompt:'Baue die Brücke aus '+(count===2?'zwei':'drei')+' Stämmen.',gap,count,logs,answer:gap}));
  // Muster fortsetzen, harder Stufen (owner, 21 Dec 2026: the pattern dam is a higher level of Muster fortsetzen, not a Rätsel
  // of its own): the row repeats a unit of stone, fir, flower and leaf; the child builds the next fields one after another.
  // The unit always stands twice in full before the child goes on, so only one continuation makes sense (12.4, 27 Dec 2026).
  // [unit, fields already built, fields to build]
  [
    [["forest-stone","forest-fir","forest-fir"],7,3],
    [["forest-fir","forest-leaf","forest-leaf"],8,3],
    [["forest-stone","forest-fir","forest-leaf"],6,3],
    [["forest-fir","forest-flower","forest-flower"],7,3],
    [["forest-stone","forest-flower","forest-fir"],8,3],
    [["forest-stone","forest-stone","forest-fir"],6,3],
    [["forest-flower","forest-flower","forest-fir"],7,3],
    [["forest-fir","forest-fir","forest-stone"],8,3],
    [["forest-stone","forest-stone","forest-leaf"],6,3],
    [["forest-stone","forest-stone","forest-flower"],7,3],
    [["forest-stone","forest-flower","forest-flower"],8,3],
    [["forest-leaf","forest-stone","forest-stone"],6,3],
    [["forest-leaf","forest-stone","forest-flower","forest-stone"],8,4],
    [["forest-fir","forest-fir","forest-flower","forest-leaf"],9,3],
    [["forest-stone","forest-stone","forest-flower","forest-leaf"],8,4],
    [["forest-fir","forest-stone","forest-stone","forest-leaf"],9,3],
    [["forest-flower","forest-fir","forest-leaf","forest-fir"],8,4],
    [["forest-fir","forest-fir","forest-leaf","forest-leaf"],9,3],
    [["forest-stone","forest-leaf","forest-leaf","forest-flower"],8,4],
    [["forest-stone","forest-fir","forest-stone","forest-flower"],9,3],
    [["forest-flower","forest-leaf","forest-stone","forest-leaf"],8,4],
    [["forest-flower","forest-flower","forest-leaf","forest-leaf"],9,3],
    [["forest-leaf","forest-fir","forest-fir","forest-flower"],8,4],
    [["forest-fir","forest-flower","forest-leaf","forest-flower"],9,3],
    [["forest-fir","forest-fir","forest-leaf","forest-leaf","forest-stone"],10,3],
    [["forest-fir","forest-stone","forest-flower","forest-flower","forest-stone"],11,2],
    [["forest-fir","forest-leaf","forest-flower","forest-stone","forest-leaf"],10,3],
    [["forest-flower","forest-leaf","forest-fir","forest-stone","forest-leaf"],11,2],
    [["forest-stone","forest-fir","forest-flower","forest-flower","forest-fir"],10,3],
    [["forest-leaf","forest-fir","forest-stone","forest-flower","forest-fir"],11,2],
    [["forest-fir","forest-flower","forest-fir","forest-stone","forest-leaf"],10,3],
    [["forest-flower","forest-fir","forest-flower","forest-leaf","forest-stone"],11,2]
  ].forEach(([unit,shown,build],n)=>{const row=Array.from({length:shown+build},(_,i)=>unit[i%unit.length]);add('friends-ibex','bauen-'+n,'Muster bauen '+(n+1)+': Einheit '+unit.length+', '+build+' Felder',{kind:'dam',prompt:'Baue das Muster weiter.',row,shown,choices:['forest-stone','forest-fir','forest-flower','forest-leaf'],answer:row.slice(shown)});});
  // «Zeitliche Abfolgen ordnen» (sequence) was retired after the 22 November review.
  /* The Igel's list (owner, 29 Dec 2026): [list, what is special]. `written`: words instead of the things; `lines`: with amounts; `change`: after the list is gone
     he wants something else. What else lies on the moss comes from the same fixed store, always the same for an Aufgabe. */
  // Things nobody mixes up (owner, 1 Jan 2027): no nut beside acorn and chestnut, no two kinds of berries. The two red fruits never lie there together.
  const FINDS=['Pilz','Zapfen','Schneckenhaus','Stein','Ast','Blatt','Feder','Gänseblümchen','Apfel','Banane','Karotte','Erdbeere','Glocke','Tasse','Ball','Schlüssel'],ALIKE=['Apfel','Erdbeere'],ANZAHL={3:'drei',4:'vier',5:'fünf',6:'sechs'};
  const lists=[
    [['Pilz','Feder','Schlüssel']],[['Zapfen','Apfel','Ball']],[['Schneckenhaus','Blatt','Glocke']],[['Tasse','Banane','Ast']],
    [['Karotte','Gänseblümchen','Pilz','Stein']],[['Feder','Zapfen','Erdbeere','Schneckenhaus']],[['Ast','Schlüssel','Tasse','Blatt']],[['Ball','Stein','Glocke','Pilz']],
    [['Feder','Stein','Tasse','Ast'],{written:true}],[['Pilz','Karotte','Blatt','Zapfen'],{written:true}],[['Apfel','Ast','Ball','Stein'],{written:true}],[['Glocke','Feder','Pilz','Blatt'],{written:true}],
    [['Zapfen','Tasse','Blatt','Schneckenhaus','Banane']],[['Pilz','Apfel','Feder','Stein','Schlüssel']],[['Karotte','Glocke','Ast','Gänseblümchen','Zapfen']],[['Schneckenhaus','Ball','Pilz','Erdbeere','Feder']],
    [['Stein','Blatt','Banane','Feder','Ast'],{written:true}],[['Tasse','Pilz','Zapfen','Schlüssel','Apfel'],{written:true}],[['Feder','Schneckenhaus','Stein','Ball','Karotte'],{written:true}],[['Ast','Glocke','Blatt','Erdbeere','Zapfen'],{written:true}],
    [['Blatt','Ast','Karotte','Pilz'],{change:['Karotte','Banane']}],[['Erdbeere','Stein','Zapfen','Schneckenhaus'],{change:['Erdbeere','Glocke']}],[['Pilz','Feder','Gänseblümchen','Schlüssel'],{change:['Feder','Karotte']}],[['Tasse','Zapfen','Ball','Stein'],{change:['Tasse','Glocke']}],
    [['Zapfen','Zapfen','Apfel','Apfel','Apfel','Pilz'],{lines:['2 Zapfen','3 Äpfel','1 Pilz']}],[['Stein','Karotte','Karotte','Feder','Feder','Feder'],{lines:['1 Stein','2 Karotten','3 Federn']}],[['Ball','Ball','Ball','Blatt','Ast','Ast'],{lines:['3 Bälle','1 Blatt','2 Äste']}],[['Pilz','Pilz','Banane','Stein','Stein','Stein'],{lines:['2 Pilze','1 Banane','3 Steine']}],
    [['Feder','Pilz','Tasse','Banane','Schneckenhaus','Ast']],[['Schlüssel','Stein','Zapfen','Gänseblümchen','Ball','Blatt']],
    [['Apfel','Stein','Blatt','Feder','Zapfen'],{written:true,change:['Feder','Tasse']}],[['Pilz','Ast','Glocke','Schneckenhaus','Karotte'],{written:true,change:['Glocke','Banane']}]
  ];
  lists.forEach(([list,{written,lines,change}={}],i)=>{
    const id=Math.floor(i/4)+'-'+i%4,r=R.rng(i*7919+11),kinds=[...new Set([...list,...(change?[change[1]]:[])])],red=ALIKE.find(w=>kinds.includes(w))||ALIKE[i%2],rest=R.mix(FINDS.filter(w=>!kinds.includes(w)&&(!ALIKE.includes(w)||w===red)),r);
    // With amounts one more of everything on the list lies there, and two of something else; otherwise twice as many things as she needs, at most ten.
    const all=lines?[...kinds.flatMap(w=>Array(list.filter(v=>v===w).length+1).fill(w)),rest[0],rest[1],rest[1]]:[...kinds,...rest].slice(0,Math.min(10,Math.max(6,2*list.length))),mixed=R.mix(all,r),half=Math.ceil(mixed.length/2);
    add('treasure',id,(lines||list).join(', ')+(change?' (statt '+change[0]+': '+change[1]+')':''),{kind:'treasure',prompt:written||lines?'Lies die Liste und merke sie dir.':'Merke dir die '+ANZAHL[list.length]+' Dinge.',list,...(written?{lines:list}:lines?{lines}:{}),...(change?{change}:{}),bank:[mixed.slice(0,half),mixed.slice(half)],answer:list.map(w=>w===change?.[0]?change[1]:w)});
  });
  // A given left neighbour is already on the card row, so it is never offered again (22 Nov review); three choices remain.
  const neighbourChoices=(n,given)=>{const c=Array.from(new Set([Math.max(0,n-2),n-1,n+1,n+2])).filter(v=>!(given==='left'&&v===n-1));if(c.length<3)c.push(n+3);return c;};
  // Harder maths (owner, 21 Dec 2026, M4): neighbours to 100, a third of them across a ten (29 · 30 · 31).
  [23,29,30,31,34,39,40,41,45,47,49,50,51,52,56,59,60,61,64,68,69,70,71,73,77,79,80,81,85,88,89,90,91,94,96,99].forEach((n,i)=>{const given=i%2?'left':null;
    add('neighbours',n+'-'+(given||'both'),'Mitte '+n+(given?' / Vorgänger gegeben':''),{kind:'neighbours',prompt:given==='left'?'Welche Zahl kommt danach?':'Welche Zahlen kommen davor und danach?',n,given,answer:[n-1,n+1],choices:neighbourChoices(n,given)});});
  // More between 20 and 100 (owner, 29 Dec 2026), so that every step there has enough: [Mitte, only the number after].
  [[24,1],[27],[36,1],[38],[49,1],[50],[57,1],[59],[62],[65,1],[69,1],[70],[74],[79],[83,1],[89,1],[90],[99]].forEach(([n,after])=>{const given=after?'left':null;
    add('neighbours',n+'-'+(given||'both'),'Mitte '+n+(given?' / Vorgänger gegeben':''),{kind:'neighbours',prompt:given==='left'?'Welche Zahl kommt danach?':'Welche Zahlen kommen davor und danach?',n,given,answer:[n-1,n+1],choices:neighbourChoices(n,given)});});
  for(let n=1;n<=18;n++)for(const given of [null,'left'])add('neighbours',n+'-'+(given||'both'),'Mitte '+n+(given?' / Vorgänger gegeben':''),{kind:'neighbours',prompt:given==='left'?'Welche Zahl kommt danach?':'Welche Zahlen kommen davor und danach?',n,given,answer:[n-1,n+1],choices:neighbourChoices(n,given)});
  // Waage with little frogs (owner, 29 Dec 2026): one question for all of them, how many more the heavy side has. Every pair of
  // amounts up to 10 stands there once. The first come from Mengen vergleichen, the others from Mengen ergänzen; both keep their IDs.
  const frogs=(pool,key,left,right)=>{const more=Math.abs(left-right);add(pool,key,left+' und '+right+' Frösche, '+more+' mehr',{kind:'frogs',prompt:'Wie viele Frösche mehr hat die schwere Seite?',left,right,answer:more,choices:numeric(more,10)});};
  const comparePairs=[[2,1],[1,3],[2,4],[3,2],[3,4],[4,7],[5,3],[5,6],[6,3],[7,6],[8,5],[8,6],[8,9],[9,7],[9,10],[10,7]];
  for(const [a,b]of comparePairs)frogs('compare',a+'-'+b,a,b);
  for(let many=5;many<=10;many++)for(let few=1;few<many;few++)if(!comparePairs.some(p=>Math.max(...p)===many&&Math.min(...p)===few)){const turned=(many*3+few*5+Math.floor(few/2))%2;frogs('rocket',many+'-'+few,turned?many:few,turned?few:many);}
  const mirrorMasks=[7,56,448,73,146,292,273,84,15,30,60,120,240,480,31,62,124,248,496,91,182,364,341,170,85,340,325,387,457,199];
  mirrorMasks.forEach((mask,n)=>{const left=Array.from({length:9},(_,i)=>i).filter(i=>mask&(1<<i));add('mirror','grid-'+mask,'Blattmuster '+(n+1),{kind:'mirror',prompt:'Ergänze rechts das Spiegelbild.',width:3,rows:3,left,answer:left.map(i=>Math.floor(i/3)*3+2-i%3).sort((a,b)=>a-b)});});
  // Harder mirror pictures (owner, 29 Dec 2026): 4 × 4 fields with five or six, then seven or eight leaves; no row is empty or full.
  const mirrorWide=[42004,35416,4486,46145,24856,13443,4652,34435,33377,53780,10321,40002,
    29836,23384,24100,10933,5929,47212,5278,19308,5601,50357,59448,31528];
  mirrorWide.forEach((mask,n)=>{const left=Array.from({length:16},(_,i)=>i).filter(i=>mask&(1<<i));add('mirror','grid4-'+mask,'Grosses Blattmuster '+(n+1)+': '+left.length+' Blätter',{kind:'mirror',prompt:'Ergänze rechts das Spiegelbild.',width:4,rows:4,left,answer:left.map(i=>Math.floor(i/4)*4+3-i%4).sort((a,b)=>a-b)});});
  // 23 November review: number cards stand in ascending order, so each Aufgabe gets its own window of numbers.
  // Across every pool the answer stands left, in the middle and right about equally often; its position never gives it away.
  const spread=key=>{let a=2166136261;for(let i=0;i<key.length;i++)a=Math.imul(a^key.charCodeAt(i),16777619);return a>>>0;};
  // Each Aufgabe's slot depends only on its own stable ID and a fixed per-pool salt, so adding or editing another Aufgabe never moves it
  // (and never reopens its review). The salts were chosen once so that every pool spreads its answers evenly.
  // Waage: the left side is given, on the right one card is missing. Both sides are the same calculation, so the scale stands level.
  const scales=[
    // [left, right]: what is missing, up to 10 and up to 20, then a sum on both sides. Plain sums belong to the fish (owner, 28 Dec 2026).
    [[8],[5]],[[9],[6]],[[7],[3]],[[10],[6]],[[6],[2]],[[10],[3]],
    [[12],[8]],[[15],[9]],[[13],[10]],[[17],[12]],[[18],[15]],[[14],[6]],[[16],[9]],[[13],[9]],[[11],[7]],
    [[3,4],[5]],[[6,2],[4]],[[5,5],[3]],[[1,6],[4]],[[4,5],[7]],[[2,7],[6]],
    [[8,4],[6]],[[7,7],[10]],[[9,6],[8]],[[12,3],[9]],[[6,5],[9]],[[9,4],[7]],[[8,8],[9]]
  ];
  // Three following numbers; the right one stands left, in the middle and right equally often.
  scales.forEach(([left,right],i)=>{const sum=a=>a.reduce((x,y)=>x+y,0),answer=sum(left)-sum(right),start=answer-Math.min(answer-1,(i*2+Math.floor(i/3))%3);
    add('balance',left.join('+')+'='+right[0],left.join(' + ')+' = '+right[0]+' + ?',{kind:'balance',prompt:'Mach beide Seiten gleich schwer.',left,right,answer,choices:[start,start+1,start+2]});});
  // Walduhr: [minutes of the day, sentence, minutes at which the hands stand first]. The light in the forest follows the hands.
  const times=[
    [540,'Um 9 Uhr gibt es Znüni.',420],[480,'Um 8 Uhr beginnt die Schule.'],[720,'Um 12 Uhr gibt es Zmittag.'],[420,'Um 7 Uhr steht der Fuchs auf.'],[600,'Um 10 Uhr sucht das Eichhörnchen Nüsse.'],
    [900,'Um 3 Uhr baut der Biber am Damm.'],[960,'Um 4 Uhr ist die Schule aus.'],[1080,'Um 6 Uhr am Abend kocht der Fuchs Suppe.'],[1200,'Um 8 Uhr am Abend geht das Eichhörnchen schlafen.'],[1260,'Um 9 Uhr am Abend wacht der Waldkauz auf.',1080],
    [630,'Um halb 11 badet der Frosch.',540],[990,'Um halb 5 gibt es Zvieri.',900],[450,'Um halb 8 gibt es Zmorge.'],[570,'Um halb 10 scheint die Sonne auf den Teich.'],[690,'Um halb 12 klettert der Steinbock auf den Berg.'],
    [750,'Um halb 1 ruht sich das Reh aus.'],[870,'Um halb 3 sammelt die Maus Beeren.'],[930,'Um halb 4 spielen die Freunde Verstecken.'],[1110,'Um halb 7 am Abend gibt es Znacht.'],[1230,'Um halb 9 am Abend fliegen die Fledermäuse.'],
    [465,'Um Viertel vor 8 kommt die Post.',390],[555,'Um Viertel nach 9 fliegt der Eisvogel los.'],[615,'Um Viertel nach 10 singt die Blaumeise.'],[705,'Um Viertel vor 12 deckt der Fuchs den Tisch.'],
    [915,'Um Viertel nach 3 badet der Vogel.'],[1005,'Um Viertel vor 5 holt der Dachs Holz.'],[1155,'Um Viertel nach 7 am Abend erzählt der Waldkauz eine Geschichte.'],[1245,'Um Viertel vor 9 am Abend geht der Mond auf.'],
    [490,'Um 10 nach 8 läutet die Glocke.'],[595,'Um 5 vor 10 packt der Fuchs den Rucksack.'],[860,'Um 20 nach 2 kommt der Bus.'],[950,'Um 10 vor 4 findet die Maus einen Apfel.'],[1060,'Um 20 vor 6 am Abend kommt der Dachs aus dem Bau.']
  ];
  times.forEach(([answer,text,start],i)=>add('clock','time-'+answer,text,{kind:'clock',prompt:'Stelle die Uhr.',text,answer,start:start??Math.floor(answer/30)*30-[60,90,120][i%3]}));
  const slotSalts={add:'24:',subtract:'949:',rocket:'7:',compare:'50:','neighbours-both':'25:','neighbours-left':'13:','neighbours-hundred-both':'10:','neighbours-hundred-left':'47:'};
  function balanceSlots(pool,items,slots,apply){for(const it of items){const allowed=slots(it);apply(it,allowed[spread(slotSalts[pool]+it.id)%allowed.length]);}}
  const numberWindows={add:[0,20],subtract:[0,10],rocket:[1,10],compare:[1,10]};   // no frog at all is no answer: something must leap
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
  // Read, then do it (owner, 30 Dec 2026): the Dachs writes where he would like to have his things, and she puts them there. It replaces the
  // sentences and questions with pictures. [key, things with their first place (none: on the ground), {thing: place in the end}, text in
  // parts with the things each part speaks of, further marks]. All other things stay where they are. `clues`: what she has to find out
  // herself, because the text names it by a property, a place or a condition; `sit`: at the end the Dachs hops onto the bench and dozes off.
  const stumpTop='Baumstumpf',onBench='auf der Bank',underBench='unter der Bank',inBasket='Korb',byStump='neben dem Baumstumpf',byBasket='neben dem Korb';
  const tidying=[
    // one thing, one place
    ['gelb-korb',[['Feder'],['Blatt rot'],['Pilz'],['Blatt gelb']],{3:inBasket},[['Leg das gelbe Blatt in den Korb.',[3]]]],
    ['karotte-stumpf',[['Tasse'],['Glocke'],['Karotte'],['Zapfen']],{2:stumpTop},[['Leg die Karotte auf den Baumstumpf.',[2]]]],
    ['ball-unter',[['Ball'],['Apfel'],['Schlüssel'],['Feder']],{0:underBench},[['Leg den Ball unter die Bank.',[0]]]],
    ['klein-auf',[['Stein gross'],['Pilz'],['Ast'],['Stein klein']],{3:onBench},[['Leg den kleinen Stein auf die Bank.',[3]]]],
    ['haus-neben',[['Schneckenhaus'],['Blatt braun'],['Tasse'],['Feder']],{0:byBasket},[['Leg das Schneckenhaus neben den Korb.',[0]]]],
    ['ast-neben',[['Zapfen'],['Ast'],['Banane'],['Stein']],{1:byStump},[['Der Ast kommt neben den Baumstumpf.',[1]]]],
    ['aepfel-korb',[['Apfel'],['Ball'],['Glocke'],['Apfel']],{0:inBasket,3:inBasket},[['Leg die beiden Äpfel in den Korb.',[0,3]]]],
    ['blume-auf',[['Feder'],['Schlüssel'],['Gänseblümchen'],['Blatt rot']],{2:onBench},[['Das Gänseblümchen kommt auf die Bank.',[2]]]],
    // two things, each named with its place
    ['feder-pilz',[['Pilz'],['Apfel'],['Feder'],['Schneckenhaus']],{2:underBench,0:onBench},[['Leg die Feder unter die Bank',[2]],['und den Pilz auf die Bank.',[0]]]],
    ['steine',[['Stein gross'],['Zapfen'],['Stein klein'],['Banane']],{2:byStump,0:inBasket},[['Der kleine Stein kommt neben den Baumstumpf,',[2]],['der grosse Stein kommt in den Korb.',[0]]]],
    ['glocke-zapfen',[['Zapfen'],['Ast'],['Glocke'],['Erdbeere']],{2:inBasket,0:stumpTop},[['Leg die Glocke in den Korb',[2]],['und den Zapfen auf den Baumstumpf.',[0]]]],
    ['rot-braun',[['Blatt gelb'],['Blatt braun'],['Feder'],['Blatt rot']],{3:onBench,1:underBench},[['Das rote Blatt kommt auf die Bank,',[3]],['das braune Blatt kommt unter die Bank.',[1]]]],
    ['karotte-ast',[['Ast'],['Tasse'],['Pilz'],['Karotte']],{3:byBasket,0:underBench},[['Die Karotte kommt neben den Korb.',[3]],['Der Ast kommt unter die Bank.',[0]]]],
    ['ball-tasse',[['Tasse'],['Apfel'],['Ball'],['Schlüssel']],{2:inBasket,0:stumpTop},[['Leg den Ball in den Korb',[2]],['und die Tasse auf den Baumstumpf.',[0]]]],
    ['haus-blume',[['Gänseblümchen'],['Stein'],['Schneckenhaus'],['Feder']],{2:onBench,0:byStump},[['Das Schneckenhaus kommt auf die Bank',[2]],['und das Gänseblümchen neben den Baumstumpf.',[0]]]],
    ['zwei-karotten',[['Karotte'],['Schlüssel'],['Karotte'],['Tasse'],['Karotte']],{0:inBasket,2:inBasket,1:underBench},[['Leg zwei Karotten in den Korb',[0,2]],['und den Schlüssel unter die Bank.',[1]]]],
    ['unter-glocke',[['Feder'],['Glocke'],['Banane'],['Ast']],{1:underBench,0:onBench},[['Unter die Bank kommt die Glocke.',[1]],['Auf die Bank kommt die Feder.',[0]]]],
    ['korb-pilz',[['Schlüssel'],['Erdbeere'],['Pilz'],['Zapfen']],{2:inBasket,0:stumpTop},[['In den Korb kommt der Pilz,',[2]],['auf den Baumstumpf kommt der Schlüssel.',[0]]]],
    ['beide-unter',[['Ball'],['Zapfen'],['Schneckenhaus'],['Tasse']],{1:underBench,3:underBench},[['Der Zapfen und die Tasse',[1,3]],['kommen beide unter die Bank.',[]]]],
    ['stein-blatt',[['Pilz'],['Blatt braun'],['Feder'],['Stein']],{3:byBasket,1:inBasket},[['Leg den Stein neben den Korb',[3]],['und das Blatt in den Korb.',[1]]]],
    ['ast-banane',[['Banane'],['Ball'],['Ast'],['Glocke']],{2:onBench,0:byStump},[['Leg den Ast auf die Bank',[2]],['und die Banane neben den Baumstumpf.',[0]]]],
    ['blume-haus',[['Schneckenhaus'],['Stein'],['Apfel'],['Gänseblümchen']],{3:stumpTop,0:byStump},[['Auf den Baumstumpf kommt das Gänseblümchen,',[3]],['neben den Baumstumpf kommt das Schneckenhaus.',[0]]]],
    ['grosse-steine',[['Stein gross'],['Stein klein'],['Zapfen'],['Stein gross']],{0:underBench,3:underBench,1:onBench},[['Die grossen Steine kommen unter die Bank,',[0,3]],['der kleine Stein kommt auf die Bank.',[1]]]],
    // three things, or things that already lie somewhere
    ['aus-dem-korb',[['Tasse',inBasket],['Schlüssel',inBasket],['Zapfen',onBench],['Tasse']],{0:byBasket,2:underBench},[['Nimm die Tasse aus dem Korb und leg sie neben den Korb.',[0]],['Der Zapfen kommt unter die Bank.',[2]]]],
    ['alle-blaetter',[['Blatt gelb'],['Feder'],['Blatt rot'],['Blatt braun']],{0:inBasket,3:inBasket,2:stumpTop},[['Alle Blätter kommen in den Korb, nur das rote nicht.',[0,3]],['Es kommt auf den Baumstumpf.',[2]]]],
    ['tauschen-zapfen',[['Zapfen',stumpTop],['Pilz',underBench],['Ball',onBench],['Stein']],{0:underBench,1:stumpTop},[['Der Zapfen und der Pilz',[0,1]],['tauschen ihre Plätze.',[]]]],
    ['tauschen-feder',[['Glocke',inBasket],['Feder',underBench],['Karotte',onBench],['Ast']],{0:underBench,1:inBasket},[['Die Glocke und die Feder',[0,1]],['tauschen ihre Plätze.',[]]]],
    ['muede',[['Apfel',onBench],['Pilz',onBench],['Feder',onBench]],{0:inBasket,1:underBench,2:underBench},[['Der Dachs ist müde und will auf die Bank.',[]],['Leg den Apfel in den Korb',[0]],['und alles andere unter die Bank.',[1,2]]],{sit:true}],
    ['feder-vom-stumpf',[['Feder',stumpTop],['Banane'],['Stein'],['Erdbeere']],{0:inBasket,2:stumpTop},[['Nimm die Feder vom Baumstumpf und leg sie in den Korb.',[0]],['Leg den Stein auf den Baumstumpf.',[2]]]],
    ['nur-aepfel',[['Apfel',inBasket],['Zapfen',inBasket],['Apfel',inBasket],['Feder',inBasket]],{1:onBench,3:onBench},[['Im Korb bleiben nur die Äpfel.',[0,2]],['Alles andere kommt auf die Bank.',[1,3]]]],
    ['drei-in-korb',[['Banane'],['Schlüssel'],['Feder'],['Karotte'],['Ast']],{1:inBasket,0:inBasket,3:inBasket,2:onBench},[['Leg den Schlüssel, die Banane und die Karotte in den Korb.',[1,0,3]],['Die Feder kommt auf die Bank.',[2]]]],
    ['stumpf-und-bank',[['Pilz',stumpTop],['Tasse',onBench],['Ball',onBench],['Stein']],{0:inBasket,1:inBasket,2:inBasket},[['Räum den Baumstumpf und die Bank leer.',[]],['Alles, was dort liegt, kommt in den Korb.',[0,1,2]]]],
    ['oben-unten',[['Ast',underBench],['Feder',onBench],['Schneckenhaus',underBench],['Pilz']],{0:onBench,2:onBench,1:underBench},[['Was unter der Bank liegt, kommt auf die Bank.',[0,2]],['Was auf der Bank liegt, kommt unter die Bank.',[1]]]],
    ['baelle-verteilen',[['Ball',inBasket],['Ball',inBasket],['Ball',inBasket],['Glocke',inBasket]],{0:stumpTop,1:underBench},[['Nimm zwei Bälle aus dem Korb.',[0,1]],['Leg einen auf den Baumstumpf und einen unter die Bank.',[]]]],
    ['nur-die-blume',[['Tasse'],['Gänseblümchen'],['Karotte'],['Blatt gelb']],{0:onBench,2:onBench,3:onBench},[['Das Gänseblümchen bleibt liegen.',[1]],['Alles andere kommt auf die Bank.',[0,2,3]]]],
    ['pilz-zapfen',[['Pilz',onBench],['Zapfen',stumpTop],['Glocke'],['Feder']],{0:inBasket,1:onBench},[['Der Pilz kommt von der Bank in den Korb.',[0]],['Der Zapfen kommt vom Baumstumpf auf die Bank.',[1]]]],
    ['gehoert',[['Schneckenhaus',stumpTop],['Schlüssel'],['Blatt braun'],['Apfel']],{0:inBasket,1:stumpTop},[['Das Schneckenhaus gehört in den Korb.',[0]],['Auf dem Baumstumpf soll der Schlüssel liegen.',[1]]]],
    // one thing to find out
    ['vogel',[['Schneckenhaus',onBench],['Feder',onBench],['Ast',onBench],['Pilz']],{1:inBasket},[['Auf der Bank liegt etwas, das ein Vogel verloren hat.',[1]],['Leg es in den Korb.',[]]],{clues:1}],
    ['pilz-auf-stumpf',[['Schneckenhaus',stumpTop],['Ast'],['Pilz',onBench],['Ball']],{1:inBasket},[['Liegt ein Pilz auf dem Baumstumpf? Dann leg den Ast unter die Bank.',[0]],['Wenn nicht, leg den Ast in den Korb.',[1]]],{clues:1}],
    ['schnecke',[['Stein'],['Glocke'],['Schneckenhaus'],['Banane']],{2:byStump},[['Hier wohnte einmal ein kleines Tier.',[2]],['Leg sein Haus neben den Baumstumpf.',[]]],{clues:1}],
    ['fruechte',[['Stein'],['Apfel'],['Feder'],['Banane'],['Zapfen']],{1:onBench,3:onBench},[['Der Dachs hat Hunger.',[]],['Leg ihm alle Früchte auf die Bank.',[1,3]]],{clues:1}],
    ['korb-leer',[['Glocke',inBasket],['Feder'],['Zapfen'],['Stein']],{2:onBench},[['Ist der Korb leer? Dann leg den Zapfen hinein.',[0]],['Wenn nicht, leg den Zapfen auf die Bank.',[2]]],{clues:1}],
    ['etwas-unter',[['Stein',underBench],['Blatt gelb'],['Schlüssel'],['Tasse',onBench]],{1:inBasket},[['Liegt etwas unter der Bank? Dann leg das Blatt in den Korb.',[0,1]],['Wenn nicht, leg es auf den Baumstumpf.',[]]],{clues:1}],
    ['mehr-aepfel',[['Apfel',onBench],['Apfel',inBasket],['Pilz'],['Apfel',inBasket],['Apfel',inBasket]],{2:inBasket},[['Schau auf die Bank und in den Korb.',[0,1,3,4]],['Leg den Pilz dorthin, wo mehr Äpfel liegen.',[2]]],{clues:1}],
    ['herbst',[['Stein'],['Ball'],['Blatt gelb'],['Schneckenhaus']],{2:byBasket},[['Es ist flach und fällt im Herbst vom Baum.',[2]],['Leg es neben den Korb.',[]]],{clues:1}],
    ['schwer',[['Feder'],['Erdbeere'],['Stein gross'],['Blatt braun']],{2:underBench},[['Das schwerste Ding kommt unter die Bank.',[2]]],{clues:1}],
    ['blume-falsch',[['Gänseblümchen',underBench],['Ast',underBench],['Feder'],['Karotte']],{0:stumpTop},[['Unter der Bank liegt eine Blume.',[0]],['Leg sie auf den Baumstumpf.',[]]],{clues:1}],
    ['blau',[['Erdbeere',onBench],['Tasse',onBench],['Banane',onBench],['Ast']],{1:inBasket},[['Etwas auf der Bank ist blau.',[1]],['Leg es in den Korb.',[]]],{clues:1}],
    ['wo-die-feder',[['Zapfen'],['Feder',underBench],['Karotte',inBasket],['Stein',onBench]],{0:underBench},[['Leg den Zapfen dorthin,',[0]],['wo schon eine Feder liegt.',[1]]],{clues:1}],
    ['alles-rote',[['Blatt gelb'],['Apfel'],['Zapfen'],['Erdbeere'],['Blatt rot']],{1:inBasket,3:inBasket,4:inBasket},[['Alles, was rot ist, kommt in den Korb.',[1,3,4]]],{clues:1}],
    ['zur-feder',[['Zapfen'],['Schneckenhaus',stumpTop],['Feder',onBench],['Glocke']],{1:onBench,0:stumpTop},[['Das Schneckenhaus kommt zur Feder auf die Bank.',[1]],['Der Zapfen kommt dorthin, wo das Schneckenhaus war.',[0]]],{clues:1}],
    ['zu-den-anderen',[['Zapfen',inBasket],['Schlüssel'],['Zapfen',inBasket],['Zapfen'],['Feder']],{3:inBasket},[['Ein Zapfen ist nicht bei den anderen.',[3]],['Leg ihn zu ihnen.',[0,2]]],{clues:1}],
    // two things to find out
    ['tuer',[['Banane'],['Schlüssel'],['Blatt rot'],['Erdbeere'],['Stein']],{1:underBench,3:stumpTop},[['Unter die Bank kommt, was eine Tür öffnet.',[1]],['Auf den Baumstumpf kommt, was man essen kann und rot ist.',[3]]],{clues:2}],
    ['etwas-rotes',[['Pilz',onBench],['Erdbeere',onBench],['Ast'],['Feder']],{1:inBasket},[['Liegt etwas Rotes auf der Bank? Dann leg es in den Korb.',[1]],['Wenn nicht, leg den Ast auf die Bank.',[]]],{clues:2}],
    ['zu-viel',[['Glocke',onBench],['Feder',onBench],['Ast',onBench]],{0:inBasket,2:inBasket},[['Auf der Bank bleibt nur, was ein Vogel verloren hat.',[1]],['Alles andere kommt in den Korb.',[0,2]]],{clues:2}],
    ['fruechte-blaetter',[['Apfel'],['Blatt rot'],['Stein'],['Banane'],['Blatt braun']],{0:inBasket,3:inBasket,1:underBench,4:underBench},[['Die Früchte kommen in den Korb,',[0,3]],['die Blätter kommen unter die Bank.',[1,4]],['Der Rest bleibt liegen.',[2]]],{clues:2}],
    ['schlafen',[['Erdbeere',onBench],['Zapfen',onBench],['Blatt rot',onBench]],{0:inBasket,2:inBasket,1:underBench},[['Der Dachs will auf der Bank schlafen.',[]],['Alles Rote kommt in den Korb,',[0,2]],['der Rest kommt unter die Bank.',[1]]],{clues:2,sit:true}],
    ['zwei-gleiche',[['Ball',inBasket],['Karotte',inBasket],['Ball',inBasket],['Pilz']],{0:stumpTop,2:underBench},[['Im Korb sind zwei gleiche Dinge.',[0,2]],['Leg eines davon auf den Baumstumpf und das andere unter die Bank.',[]]],{clues:2}],
    ['blueht',[['Tasse'],['Stein'],['Gänseblümchen'],['Feder'],['Blatt braun']],{2:onBench,0:inBasket},[['Auf die Bank kommt, was blüht.',[2]],['In den Korb kommt, woraus man trinkt.',[0]]],{clues:2}],
    ['aepfel-zaehlen',[['Apfel',inBasket],['Pilz'],['Apfel',inBasket],['Ast']],{1:underBench},[['Sind im Korb mehr als zwei Äpfel?',[0,2]],['Dann leg den Pilz auf den Baumstumpf. Wenn nicht, leg ihn unter die Bank.',[1]]],{clues:2}],
    ['nur-blaetter',[['Blatt gelb',onBench],['Tasse',onBench],['Blatt rot',onBench],['Stein']],{1:stumpTop},[['Auf der Bank dürfen nur Blätter liegen.',[0,2]],['Was nicht dorthin gehört, kommt auf den Baumstumpf.',[1]]],{clues:2}],
    ['jetzt',[['Blatt gelb',stumpTop],['Ball',underBench],['Ast',onBench],['Feder']],{0:inBasket,1:stumpTop},[['Was auf dem Baumstumpf liegt, kommt in den Korb.',[0]],['Was unter der Bank liegt, kommt auf den Baumstumpf.',[1]]],{clues:2}],
    ['leicht-schwer',[['Zapfen'],['Stein gross'],['Apfel'],['Feder']],{3:stumpTop,1:underBench},[['Das leichteste Ding kommt auf den Baumstumpf,',[3]],['das schwerste kommt unter die Bank.',[1]]],{clues:2}],
  ];
  for(const [key,things,goal,parts,more]of tidying){const text=parts.map(p=>p[0]).join(' ');add('friends-badger','leg-'+key,text,{kind:'tidy',prompt:'Lies und leg alles an seinen Platz.',text,parts,things,answer:goal,...more});}
  // Version 14 (owner, 28 Dec 2026): plus and minus are one Rätsel, the pool of the Fisch. Every Aufgabe keeps its ID.
  pools.add.push(...pools.subtract);delete pools.subtract;
  // Version 14 (owner, 28 Dec 2026: the rows are easier than the patterns): Reihen ergänzen is the beginning of Muster fortsetzen.
  pools['friends-ibex'].unshift(...pools['friends-beaver']);delete pools['friends-beaver'];
  // The Waage at the pond of the Frosch also holds what was Mengen ergänzen and Mengen vergleichen (owner, 29 Dec 2026).
  pools.balance=[...pools.rocket,...pools.compare,...pools.balance];delete pools.rocket;delete pools.compare;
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
  const numberKinds=new Set(['nuts','count','add','syllable']);
  function arrange(items,r){return clone(items).map(item=>{const q=item.question;if(q.choices&&q.kind!=='neighbours'){q.choices=R.mix(q.choices,r);if(numberKinds.has(q.kind))q.choices.sort((a,b)=>a-b);}if(q.kind==='syllables')q.order=R.mix(q.order,r);if(q.kind==='order')q.order=R.mix(q.order,r);return item;});}
  const prepare=(items,seed)=>arrange(items,R.rng(seed));
  function matchesSession(s){
    if(!Array.isArray(s.questions)||s.questions.length!==5||!Array.isArray(s.iterationIds)||s.iterationIds.length!==5||new Set(s.iterationIds).size!==5)return false;
    const normalize=q=>{const v=clone(q);if(v.choices)v.choices.sort((a,b)=>canonical(a).localeCompare(canonical(b)));if(v.order)v.order.sort();return canonical(v);};
    return s.iterationIds.every((id,i)=>{const it=iterations(s.id).find(it=>it.id===id);return it&&normalize(it.question)===normalize(s.questions[i]);});
  }
  FK.puzzleCatalogue={matchesSession,meta,puzzle,iterations,canonical,hash,iterationRevision,puzzleRevision,iterationRevisions,puzzleRevisions,acceptsRevision,formerIterationRevisions,formerPuzzleRevisions,select,prepare};
})();
