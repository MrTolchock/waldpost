/* Five-task woodland sessions. Seeds keep questions and partial work stable across visits.
   The five original friends retain their versioned FriendsState task snapshots. */
(function () {
  'use strict';
  const FK=window.FK;
  const base={squirrel:'Nüsse zählen',bird:'Reimpaare lesen',owl:'Lies und zeig',beaver:'Was fehlt im Wald?',mouse:'Wörter und Bilder',hedgehog:'Tierrätsel',fish:'Fische zählen',deer:'Wer wohnt wo?',kingfisher:'Am Bach zählen',frog:'Tierwörter lesen',badger:'Naturrätsel',ibex:'Bergmuster'};
  const instructions={
    'friends-badger':'Lies, was der Dachs möchte, und leg die Dinge an ihren Platz: in den Korb, auf den Baumstumpf, auf die Bank, unter die Bank oder daneben. Ziehe ein Ding mit dem Finger, oder tippe es an und dann seinen Platz. Tippe zum Schluss auf das Häkchen.',
    'friends-ibex':'Liegen drei Reihen da, dann hat jede Reihe die gleichen Dinge wie die erste. Welches fehlt? Bei einem Muster suche die Bildgruppe, die sich wiederholt. Welches Bild gehört in die Lücke?',
    'friends-bird':'Lies das Wort und die Wörter bei den Bildern. Wähle das Wort, das sich reimt.',
    count:'Streiche über die Kastanien, dann hüpfen sie in die Brettchen. In ein volles Brettchen passen zehn. Eicheln bleiben liegen. Wie viele Kastanien sind es? Manchmal legst du selbst so viele hin, wie der Igel möchte: Volle Brettchen kannst du antippen, einzelne Kastanien auch. Ein Tippen auf ein gelegtes Brettchen nimmt wieder weg.',
    add:'Lies die Rechnung. Tippe auf die Baumstämme, dann schwimmen die Fische in den Teich oder hinaus. Wähle die Zahl, die stimmt. Du kannst auch zuerst rechnen und danach zuschauen.',
    picnic:'Ziehe die Beeren zu den Freunden, bis alle gleich viele haben. Du kannst Beeren zurück oder zu einem anderen Freund ziehen. Steht ein Satz da, dann lies zuerst, wer wie viele bekommt. Verteile alle Beeren und tippe auf das Häkchen.',
    syllable:'Sprich das Wort langsam und trommle bei jeder Silbe einmal. Für jeden Schlag fliegt eine Eichel in den Baumstamm. Ein Tippen auf den Baumstamm bringt sie zurück. Tippe dann auf das Häkchen.',
    robot:'Bring das Reh zum Wald. Um die Felsen musst du herumgehen. Manchmal geht das Reh bei jedem Pfeil sofort einen Schritt. Siehst du «Los!», dann plane zuerst den ganzen Weg: Tippe die Pfeile der Reihe nach und dann auf «Los!». Liegt eine Eichel da, holt das Reh zuerst die Eichel. Ein Pfeil im Plan lässt sich antippen und wegnehmen.',
    treasure:'Merke dir, was auf der Liste des Igels steht. Tippe dann auf das Häkchen: Die Liste verschwindet, und der Wind bläst das Laub weg. Lege alles, was auf der Liste war, in den Korb. Ein Ding im Korb lässt sich antippen und zurücklegen. Tippe dann wieder auf das Häkchen.',
    neighbours:'Tippe zuerst auf die Zahl davor, dann auf die Zahl danach.',
    mirror:'Ergänze rechts das Spiegelbild. Felder in derselben Reihe liegen gleich weit von der Spiegellinie entfernt. Ein zweites Tippen leert ein Feld wieder.',
    vowels:'Schau, was auf dem Baumstumpf der Maus ist, und lege das Wort aus Buchstaben. Tippe einen Buchstaben an, oder ziehe ihn an seinen Platz. Ein Tippen auf einen gelegten Buchstaben nimmt ihn zurück. Tippe zum Schluss auf das Häkchen.',
    'read-puzzle':'Das Bild zeigt ein Wort. Tippe seine Silben in der richtigen Reihenfolge an.',
    hide:'Merke dir, in welchen Löchern die Eicheln liegen. Tippe auf das Häkchen, dann deckt das Moos sie zu. Tippe auf die Löcher mit den Eicheln.',
    bridge:'Lege Stämme in die Lücke, bis die Brücke genau passt. Nimm so viele Stämme, wie über der Lücke Plätze frei sind. Ein gelegter Stamm lässt sich antippen und zurücknehmen.',
    balance:'Sitzen Frösche auf der Waage, dann finde heraus, wie viele Frösche mehr auf der schweren Seite sitzen. Tippe auf die Zahl: So viele springen von dort ins Wasser. Hängen Zahlen daran, dann rechne aus, welche Zahl rechts fehlt, und lege die Karte auf die Waage. Sind beide Seiten gleich schwer, steht die Waage gerade. Tippst du die gelegte Karte an, geht sie zurück zu den anderen.',
    clock:'Lies den Satz. Drehe den langen Zeiger der Walduhr, bis die Uhr diese Zeit zeigt. Tippe dann auf das Häkchen.',
  };
  const title=id=>FK.friendsLibrary?.catalogue().find(g=>g.id===id)?.title||(id.startsWith('friends-')?base[id.slice(8)]:id==='trace-numbers'?'Zahlenspuren':FK.puzzles.names[id]);
  const wordArt={...window.FriendsContent.words,Haus:'vocab-house',Tisch:'vocab-table',Schuh:'vocab-shoe',Bein:'vocab-leg',Stein:'vocab-stone',Tuch:'vocab-cloth',Turm:'vocab-tower',Wurm:'vocab-worm',Topf:'vocab-pot',Kopf:'vocab-head',Hand:'vocab-hand',Sand:'vocab-sand',Schal:'vocab-scarf',Seil:'vocab-rope',Pfeil:'vocab-arrow',Tasse:'vocab-cup',Kasse:'vocab-till',Bank:'vocab-bench',Schrank:'vocab-wardrobe',Kern:'vocab-seed',Ast:'forest-branch',
    Bus:'bus',Biene:'bee',Schnecke:'snail',Sonne:'sun',Tanne:'forest-fir',Hund:'dog',
    Brot:'rhyme-bread',Schiene:'rhyme-rail',Decke:'rhyme-blanket',Tonne:'rhyme-bin',Kanne:'rhyme-jug',Mund:'rhyme-mouth',Dach:'rhyme-roof',Bach:'rhyme-brook',Ziege:'rhyme-goat',Fliege:'rhyme-fly'};
  const words=[['Ha-se','hare-sit'],['Bi-ber','beaver'],['I-gel','hedgehog'],['Fe-der','forest-feather'],['Ro-se','forest-rose'],['Lu-pe','magnifier'],['Blu-me','forest-flower'],['Tan-ne','forest-fir'],['Ap-fel','forest-apple'],['Rau-pe','caterpillar'],['Bee-re','forest-berry'],['Bie-ne','bee'],['Maus','mouse-sit'],['Baum','tree'],['Pilz','forest-mushroom'],['Nuss','walnut'],['Fisch','fish-swim'],['Nest','nest'],['Blatt','forest-leaf'],['Son-ne','sun'],['Schmet-ter-ling','butterfly'],['A-mei-se','ant']];
  const shapes=['circle','triangle','square','rectangle'];
  const shapeNames={circle:'Kreis',triangle:'Dreieck',square:'Quadrat',rectangle:'Rechteck'};
  function rng(seed){let a=seed>>>0;return ()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
  function mix(a,random){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
  const int=(r,a,b)=>a+Math.floor(r()*(b-a+1));
  const numbers=(n,max,r)=>mix([n,...mix(Array.from({length:max+1},(_,i)=>i).filter(i=>i!==n&&Math.abs(i-n)<=2),r).slice(0,2)],r);
  function question(id,round,seed){
    if(id==='colour-words')return {...FK.puzzleCatalogue.select(id,seed)[round].question};
    const r=rng(seed),order=mix(Array.from({length:words.length},(_,i)=>i),r),entry=words[order[round]],word=entry[0].replaceAll('-','');
    // Round-local random stream; choosing another task never changes earlier questions.
    const random=rng((seed+Math.imul(round+1,2654435761))>>>0),q={id,round};
    if(id==='add'){
      const [a,b]=mix([[2,3],[4,2],[3,4],[5,3],[6,4]],r)[round];
      return {...q,kind:'add',item:'fish-swim',prompt:'Wie viele Fische sind es zusammen?',a,b,answer:a+b,choices:numbers(a+b,12,random)};
    }
    if(id==='pattern'){
      const tokens=mix(['forest-leaf','forest-nut','forest-feather'],random),unit=[[0,0,1],[0,1,1],[0,1,2],[0,1,0,2],[0,0,1,2]][round].map(i=>tokens[i]);
      const sequence=Array.from({length:unit.length*2+1},(_,i)=>unit[i%unit.length]),gap=sequence.length-1-(round%2);
      return {...q,kind:'pattern',prompt:'Welches Bild fehlt im Waldmuster?',sequence,gap,answer:sequence[gap],choices:tokens};
    }
    if(id==='nature'){
      const row=mix([
        ['Ich trage Stacheln. Im Laub schlafe ich.','hedgehog',['hedgehog','mouse-sit','snail']],
        ['Ich habe Federn. Mein Nest ist im Baum.','bird-sit',['bird-sit','bee','fish-swim']],
        ['Ich lebe im Wasser. Ich habe Flossen.','fish-swim',['fish-swim','snail','hare-sit']],
        ['Mein Haus ist auf meinem Rücken. Ich krieche langsam.','snail',['snail','hedgehog','bee']],
        ['Ich habe sechs Beine. Ich fliege von Blüte zu Blüte.','bee',['bee','bird-sit','mouse-sit']]
      ],r)[round];
      return {...q,kind:'reading',prompt:'Welches Tier bin ich?',text:row[0],answer:row[1],choices:mix(row[2],random)};
    }
    if(id==='picnic'){
      const [friends,each]=mix([[2,3],[3,2],[2,4],[3,3],[4,2]],r)[round];
      return {...q,kind:'picnic',prompt:'Teile alle Beeren gerecht auf.',friends,each,total:friends*each,answer:each};
    }
    if(id==='double'){
      const n=mix([2,3,4,5,6],r)[round];return {...q,kind:'double',prompt:'Noch einmal gleich viele. Wie viele zusammen?',n,answer:n*2,choices:numbers(n*2,15,random)};
    }
    if(id==='shapes'){
      // Each construction has two holes. Correct orientation matters for a triangle and rectangle.
      const layouts=[
        {name:'Haus',parts:[['triangle',50,23,65,36,0],['square',50,65,48,48,0],['rectangle',50,76,15,27,0],['circle',35,58,14,14,0]]},
        {name:'Segelboot',parts:[['triangle',39,36,42,52,90],['triangle',70,43,30,38,90],['rectangle',50,76,74,18,90],['circle',33,76,10,10,0]]},
        {name:'Tanne',parts:[['triangle',50,28,36,30,0],['triangle',50,47,52,34,0],['triangle',50,66,72,38,0],['rectangle',50,89,14,18,0]]},
        {name:'Waldwagen',parts:[['rectangle',50,50,68,32,90],['circle',28,76,22,22,0],['circle',73,76,22,22,0],['square',48,27,24,24,0]]},
        {name:'Eule',parts:[['rectangle',50,60,46,58,0],['triangle',28,20,20,22,0],['triangle',72,20,20,22,0],['circle',36,46,18,18,0],['circle',64,46,18,18,0],['triangle',50,62,14,16,180]]}
      ];
      const layout=layouts[round],holes=mix(layout.parts.map((_,i)=>i),random).slice(0,2);
      return {...q,kind:'build',prompt:'Baue das Bild fertig.',...layout,holes,choices:shapes};
    }
    if(id==='syllable')return {...q,kind:'syllable',prompt:'Wie viele Silben hat das Wort?',word,picture:entry[1],parts:entry[0].split('-'),answer:entry[0].split('-').length,choices:[1,2,3]};
    if(id==='robot'){
      const size=4,start=[0,12,3,15,0][round],goal=[15,3,12,0,15][round],obstacles=[[5,6],[5,9],[6,10],[9,10],[2,5,9]][round];
      return {...q,kind:'robot',mode:'route',prompt:'Führe das Reh zum Wald.',size,start,goal,obstacles};
    }
    if(id==='neighbours'){
      const n=mix([3,5,7,9,12],r)[round];return {...q,kind:'neighbours',prompt:'Welche Zahlen kommen davor und danach?',n,answer:[n-1,n+1],choices:mix([n-2,n-1,n+1,n+2],random)};
    }
    if(id==='mirror'){
      const width=3,rows=3,left=mix(Array.from({length:9},(_,i)=>i),random).slice(0,3+round%3).sort((a,b)=>a-b),answer=left.map(i=>Math.floor(i/width)*width+width-1-i%width).sort((a,b)=>a-b);
      return {...q,kind:'mirror',prompt:'Ergänze rechts das Spiegelbild.',width,rows,left,answer};
    }
    if(id==='vowels'){
      const vowelWords=words.filter(([w])=>!/(au|ei|ie|eu|äu)/i.test(w.replaceAll('-',''))),entry=mix(vowelWords,r)[round],word=entry[0].replaceAll('-','');
      const index=Array.from(word).findIndex(c=>/[aeiou]/i.test(c)),answer=word[index];
      return {...q,kind:'vowels',prompt:'Welcher Buchstabe fehlt?',word,picture:entry[1],index,answer,choices:mix([answer,...mix(['a','e','i','o','u'].filter(c=>c.toLowerCase()!==answer.toLowerCase()),random).slice(0,2)],random)};
    }
    if(id==='survey'){
      const counts=mix([2,4,5],random),fruit=['forest-apple','pear','forest-berry'],most=counts.indexOf(5),target=round%3,task=round%2?'most':'count';
      return {...q,kind:'survey',prompt:task==='most'?'Welches Obst mögen die meisten Freunde?':'Wie viele Freunde wählen '+['den Apfel','die Birne','die Beere'][target]+'?',counts,fruit,target,task,answer:task==='most'?fruit[most]:counts[target],choices:task==='most'?mix(fruit,random):numbers(counts[target],6,random)};
    }
    if(id==='read-puzzle'){
      const entry=mix(words.filter(([w])=>w.includes('-')),r)[round],word=entry[0].replaceAll('-',''),parts=entry[0].split('-');
      const distractor=mix(['ma','lo','su','ta','fe'].filter(s=>!parts.some(p=>p.toLowerCase()===s)),random)[0],chips=parts.concat(distractor);
      return {...q,kind:'syllables',prompt:'Setze das Wort aus Silben zusammen.',word,picture:entry[1],parts,chips,order:mix(chips.map((_,i)=>i),random),answer:word};
    }
    if(id==='read-word')return {...q,kind:'reading',prompt:'Welches Bild passt zum Wort?',text:word,answer:entry[1],choices:mix([entry[1],...order.slice(5,7).map(i=>words[i][1])],random)};
    if(id==='read-leaves'){
      const syllables=['ma','mi','mo','mu','la','li','lo','lu','sa','si','so','su','na','ni','no','nu'],order=mix(syllables,r),answer=order[round];
      return {...q,kind:'leaves',prompt:'Finde dieselbe Silbe auf einem Blatt.',text:answer,answer,choices:mix([answer,...mix(syllables.filter(s=>s!==answer),random).slice(0,3)],random)};
    }
    if(id==='read-colours'){
      const colours=[['rot','#bf5143'],['gelb','#deb845'],['blau','#5d91b4'],['rosa','#ce8a9b'],['weiss','#f8f4df']],colour=mix(colours,r)[round];
      return {...q,kind:'colours',prompt:'Welche Blume passt?',text:'Die Blume ist '+colour[0]+'.',answer:colour[0],choices:mix([colour,...mix(colours.filter(c=>c!==colour),random).slice(0,2)],random)};
    }
    if(id==='trace'||id==='trace-numbers'){
      const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ';
      const pool=id==='trace-numbers'?Array.from('0123456789'):Array.from(seed%2?alphabet:alphabet.toLocaleLowerCase('de-CH')),glyph=mix(pool,r)[round];
      return {...q,kind:'trace',glyph};
    }
    throw new Error('Unknown woodland puzzle: '+id);
  }
  // Separate from historical save keys and the transactional FriendsState records.
  const key='farbtupf.puzzles.'+(FK.player?.young?.()?FK.player.namespace()+'.':FK.DEV_SITE===true||new URLSearchParams(location.search).get('dev')==='1'?'development.':FK.player?.guest()?'guest.':'')+'v1';
  let sessions={},previous={},legacy={},growth={},missed={},seen={};try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&saved.version===1){sessions=saved.sessions||{};previous=saved.previous||{};legacy=saved.legacy||{};growth=saved.growth||{};missed=saved.missed||{};seen=saved.seen||{};join();}}catch{}
  // What was guessed or played lately in a Rätsel that is now part of another one counts there; its unfinished round is kept, but never continued.
  function join(){for(const [was,id]of Object.entries(FK.friendsLibrary?.JOINED||{})){for(const book of [previous,missed,seen])if(Array.isArray(book[was])){book[id]=[...(book[id]||[]),...book[was]];delete book[was];}if(sessions[was]){legacy[was]=sessions[was];delete sessions[was];}}}
  const store=()=>localStorage.setItem(key,JSON.stringify({version:1,sessions,previous,legacy,growth,missed,seen}));
  const valid=(s,id)=>s&&s.id===id&&Number.isInteger(s.seed)&&s.seed>=0&&s.seed<=0xffffffff&&Number.isInteger(s.round)&&s.round>=0&&s.round<=5&&typeof s.solved==='boolean'&&s.work&&typeof s.work==='object'&&!Array.isArray(s.work);
  function save(session){if(session.review||session.gallery||!valid(session,session.id)||!instructions[session.id])return false;grow(session);sessions[session.id]=JSON.parse(JSON.stringify(session));try{store();}catch{FK.friends?.record('storage_error',{scope:'puzzle_round',puzzleId:session.id});return false;}return true;}
  // The kindergarten child's rounds use only her Aufgaben (js/friends/kindergarten.js).
  const young=()=>FK.player?.young?.()&&FK.kindergarten||null;
  function start(id){
    const old=sessions[id],catalogue=FK.puzzleCatalogue;
    if(valid(old,id)&&(!catalogue||old.questions&&catalogue.acceptsRevision(id,null,old.catalogueRevision)&&catalogue.matchesSession(old)))return JSON.parse(JSON.stringify(old));
    // Keep earlier snapshots verbatim; changed content starts a separately reviewed round.
    if(old)legacy[id]=JSON.parse(JSON.stringify(old));
    const session={id,seed:Math.floor(Math.random()*0x100000000),round:0,solved:false,work:{}};
    if(catalogue){const items=(young()||catalogue).select(id,session.seed,previous[id]||[]);session.questions=items.map(i=>i.question);session.iterationIds=items.map(i=>i.id);session.catalogueRevision=catalogue.puzzleRevision(id);try{begin(session);}catch{}}
    save(session);return session;
  }
  function current(session){return session.questions?JSON.parse(JSON.stringify(session.questions[session.round])):question(session.id,session.round,session.seed);}
  function complete(id){const s=sessions[id];if(s?.iterationIds){previous[id]=s.iterationIds.slice();if(young())seen[id]=[previous[id],...(seen[id]||[])].slice(0,4);}clear(id);}
  /* Aufgaben to avoid for now. The kindergarten child's pools are small and she stays at her level for long, so for her
     the last four rounds count, the older ones less (owner's version 12; review of version 11). */
  function recently(id){
    if(!young())return new Set(previous[id]||[]);
    const out=new Map();(seen[id]||[previous[id]||[]]).forEach((round,k)=>round.forEach(it=>{if(!out.has(it))out.set(it,[1,0.6,0.4,0.2][k]);}));return out;
  }

  function clear(id){delete sessions[id];try{store();}catch{}}
  /* Rounds chosen by the rating system (owner, 21 Dec 2026; js/friends/puzzle-rating.js, design/LEVELS.md).
     After every Aufgabe her first answer updates her rating and the Aufgabe's rating; the next Aufgabe is the one not
     yet shown whose chance comes closest to the round's target (warm-up, three at the edge, one stretch; a sure success
     after two misses). Once chosen, an Aufgabe stays (reload and return keep it). Child play only: galleries and
     reviews are untouched. No timer: speed only marks a very fast wrong answer as a guess. */
  let missedNow=false,first=null,watching=null;
  FK.on?.('puzzle-answer',({correct,ms}={})=>{if(!correct)missedNow=true;if(!first)first={correct:!!correct,ms};});
  const rated=id=>!!FK.puzzleRating?.has(id)&&!!FK.puzzleCatalogue;
  /* What an Aufgabe is made of. Two Aufgaben of one round share none of it (owner, 29 Dec 2026): the same word with
     another gap, the same four things with another one missing or the same way of the Reh is a repetition. A new kind
     whose Aufgaben can differ only in what is asked needs a line here; every other kind repeats nothing by itself. */
  const sorted=(...xs)=>xs.map(Number).sort((a,b)=>a-b).join('-');
  const MATERIAL={
    treasure:q=>[[...new Set(q.list)].sort().join()],
    matrix:q=>[q.matrix.join()],
    robot:q=>[[q.size,q.start,q.goal,q.collect??'',q.obstacles].join()],
    // 3 + 7, 7 + 3, 10 − 3 and 10 − 7 are the same three numbers.
    add:q=>[sorted(q.a,q.b,q.answer)],subtract:q=>[sorted(q.a,q.b,q.answer)],
    frogs:q=>[sorted(q.left,q.right,q.answer)],balance:q=>[sorted(...q.left,...q.right,q.answer)],
    neighbours:q=>[String(q.n)],count:q=>[String(q.count)],
    picnic:q=>[q.guests?q.guests.map((g,i)=>g+q.goal[i]).sort().join():q.friends+'x'+q.each],
    rhyme:q=>[q.text,q.answer],
    // Not the same thing to move twice, nor twice the same kind of sentence.
    tidy:q=>[...new Set(Object.keys(q.answer).map(i=>q.things[i][0].split(' ')[0]).concat(q.sit?'sit':[],/tauschen/.test(q.text)?'tauschen':[],/^(Liegt|Ist|Sind) .*\?/.test(q.text)?'wenn':[]))],
    // No picture twice, so an answer is never offered again as a wrong picture.
    reading:q=>q.choices.map(c=>Array.isArray(c)?c[0]:c)
  };
  const material=q=>[...(q.word?[q.word]:[]),...(MATERIAL[q.kind]?.(q)||[])];
  // The Aufgaben that repeat least of what the other places of the round show: nothing, as long as the pool allows.
  function unlike(items,questions){
    const shown=new Set(questions.flatMap(material)),n=items.map(it=>material(it.question).filter(m=>shown.has(m)).length),least=Math.min(...n);
    return items.filter((_,k)=>n[k]===least);
  }
  // `fresh`: a round that is only being put together. The places after this one are drawn by lot until their turn comes, so
  // they take no Aufgabe away from it; a pool with few easy ones could otherwise begin a Stufe too high.
  function pickAt(session,index,fresh=false){
    const C=FK.puzzleCatalogue,R=FK.puzzleRating,id=session.id;
    if((session.kept||[]).includes(index))return;   // a guessed Aufgabe that came back stays where it was put
    const counts=(_,k)=>k!==index&&(!fresh||k<index||(session.kept||[]).includes(k)),used=new Set(session.iterationIds.filter(counts)),recent=recently(id);
    const open=(young()?.items(id)||C.iterations(id)).filter(it=>!used.has(it.id)),others=session.questions.filter(counts);
    const chosenItem=R.choose(id,open,R.target(id,index),rng((session.seed+Math.imul(index+7,2654435761))>>>0),recent,pool=>unlike(pool,others));
    if(!chosenItem)return;
    const [chosen]=C.prepare([chosenItem],(session.seed^(index*40503))>>>0);
    session.iterationIds[index]=chosen.id;session.questions[index]=chosen.question;
  }
  function grow(session){
    const id=session.id;
    if(!session.iterationIds||!rated(id)){watching=null;return;}
    if(!watching||watching.id!==id||watching.seed!==session.seed){watching={id,seed:session.seed,round:session.round};missedNow=false;first=null;return;}
    if(session.round===watching.round+1){
      const done=session.iterationIds[session.round-1];
      if(first)FK.puzzleRating.record(id,done,first);
      if(missedNow&&returnGuesses())(missed[id]||=[]).push(done);
      if(session.round<session.questions.length)pickAt(session,session.round);
    }
    if(session.round!==watching.round){missedNow=false;first=null;}
    watching.round=session.round;
  }
  // A guessed Aufgabe comes back early in the next round with this friend (owner, 21 Dec 2026: on; the setting
  // 'puzzles.returnGuesses' set to false turns it off).
  const returnGuesses=()=>FK.settings?.get('puzzles.returnGuesses')!==false;
  function begin(session){
    const id=session.id;
    if(rated(id)){FK.puzzleRating.seed();pickAt(session,0,true);}
    const pool=young()?.items(id)||FK.puzzleCatalogue.iterations(id),find=it=>pool.find(x=>x.id===it);
    // For the kindergarten child only while she is ready for it.
    // One that repeats something of this round waits for the next round.
    const early=new Set(material(session.questions[0])),waiting=[],back=[],there=rated(id)?session.iterationIds.slice(0,1):session.iterationIds;
    for(const it of new Set(missed[id]||[])){
      if(there.includes(it)||!find(it)||rated(id)&&!FK.puzzleRating.ready(id,find(it)))continue;
      const own=material(find(it).question);if(own.some(m=>early.has(m)))waiting.push(it);else if(back.length<2){back.push(it);own.forEach(m=>early.add(m));}
    }
    back.forEach((iteration,k)=>{const item=find(iteration),[chosen]=FK.puzzleCatalogue.prepare([item],(session.seed^(k*7919))>>>0);session.iterationIds[k+1]=chosen.id;session.questions[k+1]=chosen.question;(session.kept||=[]).push(k+1);});
    if(rated(id))for(let index=1;index<session.questions.length;index++)pickAt(session,index,true);
    delete missed[id];if(waiting.length)missed[id]=waiting;watching={id,seed:session.seed,round:0};missedNow=false;first=null;
  }
  function pending(id){return !!valid(sessions[id],id);}
  FK.puzzleRounds={base,instructions,title,wordArt,words,shapes,shapeNames,rng,mix,question,current,start,save,clear,complete,pending,material,rating:id=>FK.puzzleRating?.summary(id)||null};
})();
