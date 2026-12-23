/* The lock between the children's game and everything for adults (owner, 23 Dec 2026): a code of four digits that the
   parents choose once, and how long one correct entry counts. The keypad is js/ui/code-gate.js.

   Kept in localStorage, so the children's version and the development copy share it (same web address) and it
   survives a reload:
   - the code. It keeps children out of the menus; it protects no data.
   - the time until which no code is asked again. It ends one minute after an adult menu was last opened or the
     parents' area was left, at once when a parent starts a round for a child, and when a child starts a Rätsel from a
     letter (js/friends/game.js). A guest and the development copy never end it.
   - wrong entries in a row: after five the keypad pauses for a minute, also after a reload.
   Without storage there is no code; a calculation is asked every time. */
(function () {
  'use strict';
  const FK = (window.FK = window.FK || {});
  const KEY = 'waldpost.adult-until', CODE = 'waldpost.adult-code', WRONG = 'waldpost.adult-wrong';
  const DURATION = 60 * 1000, PAUSE = 60 * 1000, TRIES = 5;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  const forget = key => { try { localStorage.removeItem(key); } catch { /* nothing was stored */ } };
  const isCode = value => /^\d{4}$/.test(String(value));
  // A time further ahead than one full period can only come from a changed clock: it does not count.
  const left = (until, period) => { const ms = Number(until) - Date.now(); return ms > 0 && ms <= period ? ms : 0; };
  function wrong() { try { const w = JSON.parse(read(WRONG)); return { count: Number(w.count) || 0, until: Number(w.until) || 0 }; } catch { return { count: 0, until: 0 }; } }
  FK.adult = {
    KEY, CODE, WRONG, DURATION, PAUSE, TRIES,
    unlocked: () => left(read(KEY), DURATION) > 0,
    unlock() { write(KEY, String(Date.now() + DURATION)); },
    lock() { forget(KEY); },
    hasCode: () => isCode(read(CODE)),
    setCode(value) { return isCode(value) && write(CODE, String(value)); },
    // Milliseconds until the keypad works again.
    paused: () => left(wrong().until, PAUSE),
    miss() { const count = wrong().count + 1; write(WRONG, JSON.stringify(count >= TRIES ? { count: 0, until: Date.now() + PAUSE } : { count, until: 0 })); },
    pass() { forget(WRONG); },
    // One entry on the keypad: true, false, or null while it pauses.
    enter(value) {
      if (FK.adult.paused()) return null;
      const right = isCode(read(CODE)) && String(value) === read(CODE);
      if (right) FK.adult.pass(); else FK.adult.miss();
      return right;
    },
  };
})();
