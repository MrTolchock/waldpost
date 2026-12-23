/* How long one solved parent question (FK.ui.parentGate) counts on this device.

   An adult who switches between the children's version, the development copy, a guest and Settings solves one
   calculation, not one per menu (owner, 23 Dec 2026). The time is kept in localStorage, so it survives a reload, and
   both copies share it because they are on the same web address. It ends
   - one minute after an adult menu was last opened or Settings was left (owner, 23 Dec 2026), or
   - as soon as one of the children starts a Rätsel from a letter (js/friends/game.js); a guest and the development
     copy never end it.
   Only a time is stored. Without storage the question is simply asked every time. */
(function () {
  'use strict';
  const FK = (window.FK = window.FK || {});
  const KEY = 'waldpost.adult-until', DURATION = 60 * 1000;
  FK.adult = {
    KEY, DURATION,
    // A time further ahead than one full period can only come from a changed clock: ask again.
    unlocked() { try { const left = Number(localStorage.getItem(KEY)) - Date.now(); return left > 0 && left <= DURATION; } catch { return false; } },
    unlock() { try { localStorage.setItem(KEY, String(Date.now() + DURATION)); } catch { /* asked again next time */ } },
    lock() { try { localStorage.removeItem(KEY); } catch { /* nothing was stored */ } },
  };
})();
