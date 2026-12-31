/* Lernweg (owner, 21 Dec 2026, option C): instead of «Stufe 1.3», adults see what the child can do. Every Waldpost-Stufe
   of a Rätsel has a short Kann-Satz; the Rätsel's Lehrplan 21 reference (puzzle catalogue) and the usual school time
   (the Stufe's label) stay as small notes. The Stufen remain the starting values of the rating system inside the game.
   Shown in the parents' area («Lernstand») only; the child never sees levels. */
(function () {
  'use strict';
  const FK=window.FK;
  const STEPS={
    count:{'1.1':'Bis 10 zählen','1.2':'Bis 20 in Zehnern und Einern zählen','1.3':'Bis 50 in Zehnern und Einern zählen','1.4':'Zahlen bis 50 aus Zehnern und Einern legen'},
    add:{'1.1':'Plus bis 5','1.2':'Plus bis 10, minus bis 5','1.3':'Plus bis 20 ohne Zehnerübergang, minus bis 10','1.4':'Plus bis 20 mit Zehnerübergang, minus ohne','2.1':'Minus bis 20 mit Zehnerübergang'},
    neighbours:{'1.1':'Zahlennachbarn bis 10','1.2':'Zahlennachbarn bis 20','1.3':'Die Zahl danach (bis 100)','1.4':'Beide Zahlennachbarn bis 100','2.1':'Zahlennachbarn bis 100 über den Zehner'},
    picnic:{'1.2':'Bis 10 gerecht verteilen','1.3':'Bis 20 gerecht verteilen','1.4':'«Mehr als» lesen und verteilen','2.1':'«Doppelt so viele» lesen und verteilen','2.2':'Für drei Freunde lesen und verteilen'},
    bridge:{'1.2':'Zahlen bis 10 zerlegen','1.3':'Zahlen bis 15 zerlegen','1.4':'In drei Teile zerlegen'},
    balance:{'1.2':'Sehen, wie viele mehr es sind (bis 7)','1.3':'Unterschiede bis 10, ergänzen bis 20 ohne Zehnerübergang','1.4':'Bis 20 mit Zehnerübergang ausgleichen','2.1':'Zwei Rechnungen bis 20 ausgleichen'},
    clock:{'1.2':'Volle Stunden einstellen','1.4':'Halbe Stunden einstellen','2.1':'Viertelstunden einstellen','2.3':'Die Uhr auf fünf Minuten einstellen'},
    'friends-ibex':{'1.1':'Reihen ergänzen, Muster mit drei Dingen fortsetzen','1.2':'Muster mit vier Dingen fortsetzen','1.3':'Lange Muster weiterbauen','1.4':'Sehr lange Muster weiterbauen'},
    mirror:{'1.2':'Drei Blätter spiegeln','1.3':'Vier oder fünf Blätter spiegeln','1.4':'Auf dem grossen Feld fünf oder sechs Blätter spiegeln','2.1':'Auf dem grossen Feld sieben oder acht Blätter spiegeln'},
    robot:{'1.1':'Das Reh Schritt für Schritt führen','1.2':'Einen Weg bis 5 Schritte planen','1.3':'Einen Weg bis 7 Schritte planen','1.4':'Lange Wege mit Umweg planen'},
    'friends-bird':{'1.1':'Reime hören'},
    syllable:{'1.1':'Silben bei kurzen Wörtern trommeln','1.2':'Drei Silben trommeln','1.3':'Vier oder fünf Silben trommeln'},
    vowels:{'1.2':'Zwei fehlende Buchstaben in ein Wort legen','1.3':'Kurze Wörter aus Buchstaben legen','1.4':'Wörter aus fünf oder sechs Buchstaben legen','2.1':'Die richtigen Buchstaben für ein Wort auswählen','2.2':'Lange Wörter und Wörter mit doppelten Buchstaben schreiben'},
    'read-puzzle':{'1.2':'Wörter aus zwei Silben lesen','1.3':'Wörter aus drei Silben lesen'},
    'friends-badger':{'1.2':'Einen kurzen Satz lesen und danach handeln','1.3':'Zwei Anweisungen lesen und ausführen','1.4':'Mehrere Anweisungen genau lesen und ausführen','2.1':'Beim Lesen selbst herausfinden, was gemeint ist','2.2':'Bedingungen und Umschreibungen lesen und verstehen'},
    treasure:{M1:'Drei oder vier Dinge einer Liste merken',M2:'Fünf Dinge einer Liste merken',M3:'Sechs Dinge einer Liste merken'},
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
