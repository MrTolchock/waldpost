/* 29 Dec 2026 (owner, version 14): Muster spiegeln gains 24 Aufgaben on 4 × 4 fields and Zahlennachbarn 18 between 20 and
   100, because the older child had nothing harder there. Both Rätsel reopen as a whole; every earlier Aufgabe is identical. */
'use strict';
const numbers=new Set(['24-left','27-both','36-left','38-both','49-left','50-both','57-left','59-both','62-both','65-left','69-left','70-both','74-both','79-both','83-left','89-left','90-both','99-both'].map(k=>'neighbours/'+k));
const added=key=>key.startsWith('mirror/grid4-')||numbers.has(key);
module.exports={added,puzzles:new Set(['mirror','neighbours']),earlier:(C,id)=>C.iterations(id).filter(it=>!added(it.id))};
