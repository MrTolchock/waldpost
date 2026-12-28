/* Lernweg (owner, 21 Dec 2026, option C): instead of «Stufe 1.3», adults see what the child can do. Every Waldpost-Stufe
   of a Rätsel has a short Kann-Satz; the Rätsel's Lehrplan 21 reference (puzzle catalogue) and the usual school time
   (the Stufe's label) stay as small notes. The Stufen remain the starting values of the rating system inside the game.
   Shown in the parents' area («Lernstand») only; the child never sees levels. */
(function () {
  'use strict';
  const FK=window.FK;
  const STEPS={
    compare:{'1.1':'Mengen bis 10 vergleichen','1.2':'Mengen bis 20 vergleichen'},
    count:{'1.1':'Bis 10 zählen','1.2':'Bis 15 zählen'},
    add:{'1.1':'Plus bis 5','1.2':'Plus bis 10','1.3':'Plus bis 20 ohne Zehnerübergang','1.4':'Plus bis 20 mit Zehnerübergang'},
    subtract:{'1.2':'Minus bis 5','1.3':'Minus bis 10','1.4':'Minus bis 20 ohne Zehnerübergang','2.1':'Minus bis 20 mit Zehnerübergang'},
    neighbours:{'1.1':'Zahlennachbarn bis 10','1.2':'Zahlennachbarn bis 20','2.1':'Zahlennachbarn bis 100'},
    rocket:{'1.2':'Ergänzen bis 7','1.3':'Ergänzen bis 10','1.4':'Ergänzen bis 20'},
    picnic:{'1.2':'Bis 10 gerecht verteilen','1.3':'Bis 20 gerecht verteilen','1.4':'«Mehr als» lesen und verteilen','2.1':'«Doppelt so viele» lesen und verteilen','2.2':'Für drei Freunde lesen und verteilen'},
    bridge:{'1.2':'Zahlen bis 10 zerlegen','1.3':'Zahlen bis 15 zerlegen','1.4':'In drei Teile zerlegen'},
    balance:{'1.2':'Plus bis 10 ausgleichen','1.3':'Bis 10 ergänzen, bis 20 ohne Zehnerübergang','1.4':'Bis 20 mit Zehnerübergang ausgleichen','2.1':'Zwei Rechnungen bis 20 ausgleichen'},
    clock:{'1.2':'Volle Stunden einstellen','1.4':'Halbe Stunden einstellen','2.1':'Viertelstunden einstellen','2.3':'Die Uhr auf fünf Minuten einstellen'},
    'friends-ibex':{'1.1':'Muster mit drei Dingen fortsetzen','1.2':'Muster mit vier Dingen fortsetzen','1.3':'Lange Muster weiterbauen','1.4':'Sehr lange Muster weiterbauen'},
    'friends-beaver':{'1.1':'Reihen mit zwei Dingen ergänzen','1.2':'Reihen mit drei Dingen ergänzen'},
    mirror:{'1.2':'Drei Blätter spiegeln','1.3':'Vier oder fünf Blätter spiegeln'},
    robot:{'1.1':'Das Reh Schritt für Schritt führen','1.2':'Einen Weg bis 5 Schritte planen','1.3':'Einen Weg bis 7 Schritte planen','1.4':'Lange Wege mit Umweg planen'},
    'friends-bird':{'1.1':'Reime hören'},
    syllable:{'1.1':'Silben bei kurzen Wörtern klatschen','1.2':'Drei Silben klatschen','1.3':'Vier oder fünf Silben klatschen'},
    vowels:{'1.2':'Vokale in kurzen Wörtern','1.3':'Vokale in Wörtern bis 6 Buchstaben','1.4':'Vokale in langen Wörtern'},
    'read-puzzle':{'1.2':'Wörter aus zwei Silben lesen','1.3':'Wörter aus drei Silben lesen'},
    'friends-badger':{'1.2':'Farbsätze lesen','1.3':'Kurze Sätze und Fragen lesen','1.4':'Längere Fragen lesen'},
    treasure:{M1:'Vier Dinge merken'},
    hide:{M1:'Drei Verstecke merken',M2:'Vier Verstecke merken',M3:'Fünf Verstecke merken'}
  };
  const K=()=>FK.player?.young?.()&&FK.kindergarten||null;
  /* What she can do in one Rätsel: the highest step she solves three times in four, the next step, and whether the
     Rätsel has nothing harder left. rating: her rating there (js/friends/puzzle-rating.js). played: the Stufen of which
     she has answered at least one Aufgabe; a step she has never met is «next», however high her rating.
     L: the Stufen of one child (FK.kindergarten or FK.puzzleLevels); by default of whoever plays. */
  function where(id,rating,played=null,L=K()||FK.puzzleLevels){
    const steps={...STEPS[id],...L?.STEPS?.[id]};if(!STEPS[id]||!L?.has(id))return null;
    const levels=L.distribution(id).map(([l])=>l).filter(l=>steps[l]),at=rating-Math.log(3);
    let k=-1;levels.forEach((l,i)=>{if(L.step(l).rank<=at+0.25&&(!played||played.has(l)))k=i;});
    const step=l=>l?{level:l,text:steps[l],time:l.startsWith('M')?'':L.step(l).label}:null;
    return {can:step(levels[k]),next:step(levels[k+1]),reference:FK.puzzleCatalogue?.puzzle(id)?.reference||''};
  }
  FK.lernweg={STEPS,where,step:(id,level)=>STEPS[id]?.[level]||null};
})();
