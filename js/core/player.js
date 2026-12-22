/* Who is playing: the child, the kindergarten child (each shown with the name entered on this device), Gast or Entwicklung.

   Chosen on the «Wer spielt?» screen (js/friends/players.js) at every fresh app start of the children's version.
   - child: the children's version with the existing save and play log; its storage keys are unchanged.
   - child2: the younger child in kindergarten (owner, 22 Dec 2026): her own save, ratings and play log
     (farbtupf.friends.child2.v1 …) and only Rätsel for her age (js/friends/kindergarten.js).
   - guest: the children's version with its own save (farbtupf.friends.guest.v1, farbtupf.puzzles.guest.v1) and no
     play log, so a guest never changes the child's journey or log.
   - dev:   the published development copy (…/dev/) with the Rätsel-Prüfung, its own save and no play log.
   The choice lasts for this app session only. The children's names stay on this device (localStorage) and never
   appear in the code or on the site. On a local test server the screen is shown only with ?players=1. */
(function () {
  'use strict';
  const FK = (window.FK = window.FK || {});
  const CHOICE = 'waldpost.player', NAMES = { child: 'waldpost.child-name', child2: 'waldpost.child2-name' }, FROM_SCREEN = 'players:';
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const params = new URLSearchParams(location.search);
  const session = {
    get() { try { return sessionStorage.getItem(CHOICE); } catch { return null; } },
    set(value) { try { if (value) sessionStorage.setItem(CHOICE, value); else sessionStorage.removeItem(CHOICE); } catch { /* the choice is asked again */ } },
  };
  const PLAYERS = ['child', 'child2', 'guest'], DEV_YOUNG = 'dev-child2';
  // The development copy sends the child or a guest back to the children's version with ?player=….
  if (!FK.DEV_SITE && PLAYERS.includes(params.get('player'))) session.set(params.get('player'));
  const id = () => FK.DEV_SITE ? 'dev' : ['guest', 'child2'].includes(session.get()) ? session.get() : 'child';
  // The kindergarten child plays, or an adult tries her game in the development copy.
  const young = () => FK.DEV_SITE ? session.get() === DEV_YOUNG : id() === 'child2';
  const development = () => FK.DEV_SITE === true || params.get('dev') === '1';
  const root = () => new URL(FK.DEV_SITE ? '../' : './', location.href);
  function devMark() { try { return sessionStorage.getItem(FK.devSite?.MARK || 'waldpost.dev-entered') || ''; } catch { return ''; } }
  function needsChoice() {
    // Opened from the «Wer spielt?» screen: no second question. Opened from an older children's version's Settings:
    // show the screen, so the new start can be tried before it is released.
    if (FK.DEV_SITE) return !devMark().startsWith(FROM_SCREEN) && !['dev', DEV_YOUNG].includes(session.get());
    if (PLAYERS.includes(session.get())) return false;
    return local ? params.get('players') === '1' : true;
  }
  const guestKeys = ['farbtupf.friends.guest.v1', 'farbtupf.friends.guest.v1.backup', 'farbtupf.friends.guest.v1.log', 'farbtupf.puzzles.guest.v1', 'farbtupf.ratings.guest.v1'];
  FK.player = {
    FROM_SCREEN, guestKeys,
    id, needsChoice, root, young,
    guest: () => id() === 'guest',
    // Save namespaces: the child keeps the original keys.
    namespace: () => young() ? (development() ? 'development.' : '') + 'child2' : id() === 'guest' ? 'guest' : '',
    records: () => ['child', 'child2'].includes(id()),
    name(who = 'child') { try { return (localStorage.getItem(NAMES[who]) || '').trim(); } catch { return ''; } },
    label(who = 'child') { return FK.player.name(who) || (who === 'child2' ? 'Kind 2' : 'Kind'); },
    setName(value, who = 'child') { const v = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 24); try { if (v) localStorage.setItem(NAMES[who], v); else localStorage.removeItem(NAMES[who]); return true; } catch { return false; } },
    choose(value) { session.set(value); },
    // Development copy only: play as the kindergarten child, with a separate development save, or back.
    tryYoung(on) { if (!FK.DEV_SITE) return; session.set(on ? DEV_YOUNG : 'dev'); location.reload(); },
    // Back to «Wer spielt?»: the choice is forgotten and the app starts again.
    change() {
      session.set(null);
      if (FK.DEV_SITE) { FK.devSite.home(); return; }
      const url = new URL(location.href); url.searchParams.delete('player'); url.searchParams.delete('dev'); location.replace(url.href);
    },
    resetGuest() { try { guestKeys.forEach(k => localStorage.removeItem(k)); return true; } catch { return false; } },
  };
})();
