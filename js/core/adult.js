/* The lock between the children's game and everything for adults: a small calculation, and how long one correct answer
   counts (owner, 24 Dec 2026: "simple calc as before, but not all the time"). The keypad is js/ui/parent-gate.js.
   The Gast on «Wer spielt?» asks it every time (js/friends/players.js).

   Kept in localStorage, so the children's version and the development copy share it (same web address) and it
   survives a reload:
   - the time until which nothing is asked again. It ends one minute after an adult menu was last opened or the
     parents' area was left, at once when a parent starts a round for a child, and when a child starts a Rätsel from a
     letter (js/friends/game.js). A guest and the development copy never end it.
   - wrong answers in a row: after five the keypad pauses for a minute, also after a reload.
   Without storage the calculation is asked every time. */
(function () {
  'use strict';
  const FK = (window.FK = window.FK || {});
  const KEY = 'waldpost.adult-until', WRONG = 'waldpost.adult-wrong';
  const DURATION = 60 * 1000, PAUSE = 60 * 1000, TRIES = 5;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* it is asked again */ } };
  const forget = key => { try { localStorage.removeItem(key); } catch { /* nothing was stored */ } };
  // A time further ahead than one full period can only come from a changed clock: it does not count.
  const left = (until, period) => { const ms = Number(until) - Date.now(); return ms > 0 && ms <= period ? ms : 0; };
  function wrong() { try { const w = JSON.parse(read(WRONG)); return { count: Number(w.count) || 0, until: Number(w.until) || 0 }; } catch { return { count: 0, until: 0 }; } }
  // The four-digit code of Entwicklung 12.0.8 to 12.0.13 is no longer used.
  forget('waldpost.adult-code');
  FK.adult = {
    KEY, WRONG, DURATION, PAUSE, TRIES,
    unlocked: () => left(read(KEY), DURATION) > 0,
    unlock() { write(KEY, String(Date.now() + DURATION)); },
    lock() { forget(KEY); },
    // Milliseconds until the keypad works again.
    paused: () => left(wrong().until, PAUSE),
    miss() { const count = wrong().count + 1; write(WRONG, JSON.stringify(count >= TRIES ? { count: 0, until: Date.now() + PAUSE } : { count, until: 0 })); },
    pass() { forget(WRONG); },
  };
})();
