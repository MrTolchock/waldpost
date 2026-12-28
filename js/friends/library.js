/* Active letter-assigned puzzle inventory. */
(function(){
'use strict';
const FK=window.FK;
const games=[
  {
    "id": "friends-bird",
    "host": "bird",
    "title": "Reime erkennen",
    "picture": "words",
    "screen": "puzzle"
  },
  {
    "id": "friends-beaver",
    "host": "beaver",
    "title": "Reihen ergänzen",
    "picture": "forest-leaf",
    "screen": "puzzle"
  },
  {
    "id": "friends-badger",
    "host": "badger",
    "title": "Lesen und verstehen",
    "picture": "book",
    "screen": "puzzle"
  },
  {
    "id": "friends-ibex",
    "host": "ibex",
    "title": "Muster fortsetzen",
    "picture": "forest-fir",
    "screen": "puzzle"
  },
  {
    "id": "count",
    "host": "hedgehog",
    "title": "Mengen gezielt zählen",
    "picture": "ladybird",
    "screen": "puzzle"
  },
  {
    "id": "add",
    "host": "fish",
    "title": "Addieren und abziehen",
    "picture": "fish-swim",
    "screen": "board"
  },
  {
    "id": "rocket",
    "host": "frog",
    "title": "Mengen ergänzen",
    "picture": "rhyme-fly",
    "screen": "puzzle"
  },
  {
    "id": "picnic",
    "host": "frog",
    "title": "Mengen verteilen",
    "picture": "forest-basket",
    "screen": "puzzle"
  },
  {
    "id": "syllable",
    "host": "bird",
    "title": "Wörter in Silben zerlegen",
    "picture": "forest-branch",
    "screen": "puzzle"
  },
  {
    "id": "robot",
    "host": "deer",
    "title": "Schritte im Raum planen",
    "picture": "roe-stand",
    "screen": "puzzle"
  },
  {
    "id": "treasure",
    "host": "squirrel",
    "title": "Gegenstände merken",
    "picture": "forest-basket",
    "screen": "puzzle"
  },
  {
    "id": "neighbours",
    "host": "kingfisher",
    "title": "Zahlennachbarn bestimmen",
    "picture": "neighbours",
    "screen": "puzzle"
  },
  {
    "id": "compare",
    "host": "fish",
    "title": "Mengen vergleichen",
    "picture": "fish-swim",
    "screen": "puzzle"
  },
  {
    "id": "mirror",
    "host": "beaver",
    "title": "Muster spiegeln",
    "picture": "mirror",
    "screen": "puzzle"
  },
  {
    "id": "vowels",
    "host": "mouse",
    "title": "Einen Vokal ergänzen",
    "picture": "words",
    "screen": "puzzle"
  },
  {
    "id": "read-puzzle",
    "host": "owl",
    "title": "Silben zu Wörtern verbinden",
    "picture": "words",
    "screen": "puzzle"
  },
  {
    "id": "hide",
    "host": "squirrel",
    "title": "Verstecke wiederfinden",
    "picture": "forest-nut",
    "screen": "puzzle"
  },
  {
    "id": "bridge",
    "host": "ibex",
    "title": "Zahlen zerlegen",
    "picture": "fallen-log",
    "screen": "puzzle"
  },
  {
    "id": "balance",
    "host": "owl",
    "title": "Rechnungen ausgleichen",
    "picture": "forest-branch",
    "screen": "board"
  },
  {
    "id": "clock",
    "host": "owl",
    "title": "Uhrzeiten einstellen",
    "picture": "forest-owl",
    "screen": "board"
  },
];
const hosts=Object.fromEntries(games.map(g=>[g.id,g.host]));
// Rätsel that became part of another one: their saved results, play log and switches count there (version 14).
const JOINED={subtract:'add'},now=id=>Object.hasOwn(JOINED,id)?JOINED[id]:id;
function catalogue(){return games.map(g=>({...g}));}
// The Rätsel for whoever plays now, as the parents switched them on (js/friends/choices.js).
const kindergarten=()=>FK.player?.young?.()?FK.kindergarten:null;
// all: also those the parent has not switched on, so that every friend she may meet later is known from the start.
function forPlayer(all=false){const own=FK.player?.guest?.()?null:FK.choices?.of(kindergarten()?'child2':'child');return catalogue().filter(g=>!own||(all?own.possible(g.id):own.picked(g.id)));}
function portrait(id){const pic=FK.friendsArt.portrait(id);pic.classList.add('forest-portrait');return pic;}
  let permit=null;
  // Which Rätsel comes next is remembered per player; the child keeps the original keys.
  const own=key=>{const name=FK.player?.namespace?.();return 'friends.'+(name?name+'.':'')+key;};
  function canPlay(id){const m=FK.friends?.mail();return !!(permit&&permit.game===id&&m?.session?.id===permit.session&&m.index===permit.index&&FK.friends.canPuzzle(permit.host));}
  function visit(g){if(!g||!FK.friends?.canPuzzle(g.host))return false;const m=FK.friends.mail();permit={game:g.id,host:g.host,index:m.index,session:m.session.id};return launch(g,'friends');}
  function launch(g,returnTo=FK.current()==='forest-book'?'forest-book':'friends'){
    if(!g||!canPlay(g.id)){if(FK.screenExists?.('friends'))FK.go('friends');return false;}
    returnTo='friends';
    if(returnTo==='friends'){
      const queue=FK.settings.get(own('queue.'+g.host));
      if(Array.isArray(queue))FK.settings.set(own('queue.'+g.host),queue.filter(id=>id!==g.id));
      FK.settings.set(own('rotation.'+g.host),g.id);
      FK.settings.set(own('active.'+g.host),g.id);
      FK.settings.set(own('lastPuzzle'),g.id);
    }
    FK.go(g.screen,{game:g.id,stage:1,lvl:1,level:1,returnTo});return true;
  }
  function pick(host){
    const pool=forPlayer().filter(g=>g.host===host&&(!FK.puzzleReview||FK.puzzleReview.ready(g.id))),active=FK.settings.get(own('active.'+host));
    const unfinished=pool.find(g=>g.id===active&&FK.puzzleRounds.pending(g.id));
    if(unfinished)return unfinished;
    if(!pool.length)return null;
    const saved=FK.settings.get(own('queue.'+host)),ids=new Set(pool.map(g=>g.id));
    let queue=Array.isArray(saved)?[...new Set(saved.filter(id=>ids.has(id)))]:[];
    if(!queue.length)queue=FK.shuffle(pool.map(g=>g.id));
    const last=FK.settings.get(own('rotation.'+host)),kind=id=>FK.puzzleCatalogue?.iterations(id)[0]?.question.kind||FK.puzzleRounds.question(id,0,0).kind;
    const previous=FK.settings.get(own('lastPuzzle')),previousKind=previous&&games.some(g=>g.id===previous)?kind(previous):null;
    // Prefer another interaction when this friend's remaining bag offers one.
    let next=queue.findIndex(id=>id!==last&&(!previousKind||kind(id)!==previousKind));
    if(next<0)next=queue.findIndex(id=>id!==last);if(next>0)queue.unshift(...queue.splice(next,1));
    if(JSON.stringify(queue)!==JSON.stringify(saved))FK.settings.set(own('queue.'+host),queue);
    return pool.find(g=>g.id===queue[0]);
  }
  // The skill (Zahlen, Formen, Lesen und Laute, Merken) that a letter to this friend trains: that of the Rätsel waiting there.
  function skill(host){const g=pick(host)||forPlayer().find(g=>g.host===host);return g&&FK.puzzleLevels?.subject(g.id)||null;}
  function complete(host,game){if(!game||FK.settings.get(own('active.'+host))===game)FK.settings.set(own('active.'+host),null);}
FK.friendsLibrary={active:false,JOINED,now,hosts,portrait,catalogue,launch,visit,canPlay,pick,skill,complete,forPlayer};
})();
