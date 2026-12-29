/* Entwicklung 10.2.2 (21 Dec 2026, owner): Rätsel that make learning more hands-on.
   Reh plans the whole path first and then walks it with «Los!» (some boards add an acorn to pick up on the way).
   The interaction changes, so every Aufgabe of robot reopens; every other Aufgabe is identical. (The proposed
   syllable hopping was declined by the owner; Wörter in Silben zerlegen was unchanged then.)
   Three Rätsel are new (hide, read-do, bridge) and start unreviewed; Muster fortsetzen gains 32 building
   Aufgaben at higher Stufen, and its 30 earlier Aufgaben keep their decisions.
   Entwicklung 10.2.3 (owner picks M1–M6): harder maths Aufgaben are added to Mengen addieren, abziehen, ergänzen,
   vergleichen and Zahlennachbarn (numbers to 20 and to 100). Their earlier Aufgaben keep their decisions.
   Entwicklung 10.2.17 (owner, 22 Dec 2026): the 30 step-by-step Reh Aufgaben return under their own IDs, exactly as in 10.2,
   and keep the decisions of that release; planning the same boards is robot/plan-0 … plan-29.
   Entwicklung 10.2.19 (owner, 22 Dec 2026): «Lesen und tun» is retired; Mengen verteilen gains 30 Aufgaben to read and share.
   Its rule names them, so the Rätsel as a whole reopens; its 25 earlier Aufgaben are identical and keep their decisions.
   Entwicklung 10.2.26 (owner, 23 Dec 2026): these 25 earlier Aufgaben also wait for the check button and reopen.
   Entwicklung 10.2.27 (owner review, 23 Dec 2026): the acorns of robot/eichel-3 and eichel-4 lie away from the forest.
   Entwicklung 12.3.1 (owner, 27 Dec 2026, version 12.4): friends-ibex/pattern-AAB-6 moves its gap, because it could be read
   in two ways, and 30 building Aufgaben show their unit twice in full.
   Entwicklung 13.1.3 (owner, 28 Dec 2026): Wörter in Silben zerlegen is drummed in the forest, so all its Aufgaben reopen.
   29 Dec 2026 (owner, version 14): Muster spiegeln gains 24 Aufgaben on 4 × 4 fields and Zahlennachbarn 18 between 20 and 100;
   their earlier Aufgaben keep their decisions. */
'use strict';
const home=key=>key.split('/')[0],puzzles=new Set(['robot','syllable']),maths=new Set(['add','subtract','rocket','compare','neighbours']);
// 10.2.3: numbers above ten in these Rätsel are the harder maths Aufgaben.
const harder=key=>{const [id,rest]=key.split('/'),n=(rest||'').split('-').map(Number);
 if(id==='add')return n[0]+n[1]>10;if(id==='subtract'||id==='compare')return Math.max(n[0],n[1])>10;if(id==='rocket')return n[0]>10;if(id==='neighbours')return n[0]>18;return false;};
// Muster fortsetzen as a whole reopens for its new Aufgaben; its earlier Aufgaben keep their decisions.
module.exports={changed:key=>puzzles.has(home(key))&&!/^robot\/\d-\d$/.test(key)||/^picnic\/(\d|started-)/.test(key)||key==='friends-ibex/pattern-AAB-6',puzzles,puzzleChanged:id=>puzzles.has(id)||id==='friends-ibex'||id==='picnic'||id==='mirror'||maths.has(id),
 added:new Set(['hide','read-do','bridge']),
 // Reh's new short and acorn boards and the building Aufgaben of Muster fortsetzen had no decisions before; earlier releases are compared without them.
 newItem:key=>/^mirror\/grid4-|^robot\/(kurz|eichel|plan)-|^friends-ibex\/bauen-|^picnic\/(mehr|weniger|doppelt|halb|rest)-/.test(key)||harder(key)};
module.exports.iterations=(C,id)=>C.iterations(id).filter(it=>!module.exports.newItem(it.id));
