/* Entwicklung 10.2.2 (21 Dec 2026, owner): Rätsel that make learning more hands-on.
   Blaumeise «Silben hüpfen» now hops one leaf per syllable instead of picking a number, and Reh plans the whole
   path first and then walks it with «Los!» (some boards add an acorn to pick up on the way). Both interactions
   change, so every Aufgabe of syllable and robot reopens; every other Aufgabe is identical.
   Four Rätsel are new (hide, read-do, bridge, dam) and start unreviewed. */
'use strict';
const home=key=>key.split('/')[0],puzzles=new Set(['syllable','robot']);
module.exports={changed:key=>puzzles.has(home(key)),puzzles,puzzleChanged:id=>puzzles.has(id),
 added:new Set(['hide','read-do','bridge','dam']),
 // Reh's new short and acorn boards had no decisions before; earlier releases are compared without them.
 newItem:key=>/^robot\/(kurz|eichel)-/.test(key)};
module.exports.iterations=(C,id)=>C.iterations(id).filter(it=>!module.exports.newItem(it.id));
