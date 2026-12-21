/* Who is playing: the child (shown with the name entered on this device, «Kind» until then), Gast or Entwicklung.

   Chosen on the «Wer spielt?» screen (js/friends/players.js) at every fresh app start of the children's version.
   - child: the children's version with the existing save and play log; its storage keys are unchanged.
   - guest: the children's version with its own save (farbtupf.friends.guest.v1, farbtupf.puzzles.guest.v1) and no
     play log, so a guest never changes the child's journey or log.
   - dev:   the published development copy (…/dev/) with the Rätsel-Prüfung, its own save and no play log.
   The choice lasts for this app session only. The child's name stays on this device (localStorage) and never
   appears in the code or on the site. On a local test server the screen is shown only with ?players=1. */
(function () {
  'use strict';
  const FK = (window.FK = window.FK || {});
  const CHOICE = 'waldpost.player', NAME = 'waldpost.child-name', FROM_SCREEN = 'players:';
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const params = new URLSearchParams(location.search);
  const session = {
    get() { try { return sessionStorage.getItem(CHOICE); } catch { return null; } },
    set(value) { try { if (value) sessionStorage.setItem(CHOICE, value); else sessionStorage.removeItem(CHOICE); } catch { /* the choice is asked again */ } },
  };
  // The development copy sends the child or a guest back to the children's version with ?player=….
  if (!FK.DEV_SITE && ['child', 'guest'].includes(params.get('player'))) session.set(params.get('player'));
  const id = () => FK.DEV_SITE ? 'dev' : session.get() === 'guest' ? 'guest' : 'child';
  const root = () => new URL(FK.DEV_SITE ? '../' : './', location.href);
  function devMark() { try { return sessionStorage.getItem(FK.devSite?.MARK || 'waldpost.dev-entered') || ''; } catch { return ''; } }
  function needsChoice() {
    // Opened from the «Wer spielt?» screen: no second question. Opened from an older children's version's Settings:
    // show the screen, so the new start can be tried before it is released.
    if (FK.DEV_SITE) return !devMark().startsWith(FROM_SCREEN) && session.get() !== 'dev';
    if (['child', 'guest'].includes(session.get())) return false;
    return local ? params.get('players') === '1' : true;
  }
  const guestKeys = ['farbtupf.friends.guest.v1', 'farbtupf.friends.guest.v1.backup', 'farbtupf.friends.guest.v1.log', 'farbtupf.puzzles.guest.v1', 'farbtupf.ratings.guest.v1'];
  FK.player = {
    FROM_SCREEN, guestKeys,
    id, needsChoice, root,
    guest: () => id() === 'guest',
    // Save namespaces: the child keeps the original keys.
    namespace: () => id() === 'guest' ? 'guest' : '',
    records: () => id() === 'child',
    name() { try { return (localStorage.getItem(NAME) || '').trim(); } catch { return ''; } },
    label() { return FK.player.name() || 'Kind'; },
    setName(value) { const v = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 24); try { if (v) localStorage.setItem(NAME, v); else localStorage.removeItem(NAME); return true; } catch { return false; } },
    choose(value) { session.set(value); },
    // Back to «Wer spielt?»: the choice is forgotten and the app starts again.
    change() {
      session.set(null);
      if (FK.DEV_SITE) { FK.devSite.home(); return; }
      const url = new URL(location.href); url.searchParams.delete('player'); url.searchParams.delete('dev'); location.replace(url.href);
    },
    resetGuest() { try { guestKeys.forEach(k => localStorage.removeItem(k)); return true; } catch { return false; } },
  };
})();
