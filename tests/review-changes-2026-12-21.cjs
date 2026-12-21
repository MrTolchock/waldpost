/* Entwicklung 10.2.2 (21 Dec 2026, owner): Rätsel that make learning more hands-on.
   Reh plans the whole path first and then walks it with «Los!» (some boards add an acorn to pick up on the way).
   The interaction changes, so every Aufgabe of robot reopens; every other Aufgabe is identical. (The proposed
   syllable hopping was declined by the owner; Wörter in Silben zerlegen is unchanged.)
   Three Rätsel are new (hide, read-do, bridge) and start unreviewed; Muster fortsetzen gains 32 building
   Aufgaben at higher Stufen, and its 30 earlier Aufgaben keep their decisions. */
'use strict';
const home=key=>key.split('/')[0],puzzles=new Set(['robot']);
// Muster fortsetzen as a whole reopens for its new Aufgaben; its earlier Aufgaben keep their decisions.
module.exports={changed:key=>puzzles.has(home(key)),puzzles,puzzleChanged:id=>puzzles.has(id)||id==='friends-ibex',
 added:new Set(['hide','read-do','bridge']),
 // Reh's new short and acorn boards and the building Aufgaben of Muster fortsetzen had no decisions before; earlier releases are compared without them.
 newItem:key=>/^robot\/(kurz|eichel)-|^friends-ibex\/bauen-/.test(key)};
module.exports.iterations=(C,id)=>C.iterations(id).filter(it=>!module.exports.newItem(it.id));
