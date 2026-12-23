/* Who is playing: the child, the kindergarten child (each shown with the name entered on this device), Gast or Entwicklung.

   Chosen on the «Wer spielt?» screen (js/friends/players.js) at every fresh app start of the children's version, and
   again whenever somebody opens that screen from the forest. An adult can also start a round for either child in the
   parents' area (js/friends/settings.js), which hands the device to that child.
   - child: the children's version with the existing save and play log; its storage keys are unchanged.
   - child2: the younger child in kindergarten (owner, 22 Dec 2026): her own save, ratings and play log
     (farbtupf.friends.child2.v1 …) and only Rätsel for her age (js/friends/kindergarten.js). She joins with
     version 12 (owner, 23 Dec 2026): earlier children's versions show neither her card nor her name field, and an
     adult tries her game in the development copy, also straight from the children's version's Settings.
   - guest: the children's version with its own save (farbtupf.friends.guest.v1, farbtupf.puzzles.guest.v1) and no
     play log, so a guest never changes the child's journey or log.
   - dev:   the published development copy (…/dev/) with the Rätsel-Prüfung and no play log. Both children appear there
     too, each with a test save of its own (farbtupf.friends.development…): their real saves are never written there.
   The choice lasts for this app session only. The children's names stay on this device (localStorage) and never
   appear in the code or on the site. On a local test server the screen is shown only with ?players=1, and
   ?kindergarten=1 shows the kindergarten child before version 12. */
(function () {
  'use strict';
  const FK = (window.FK = window.FK || {});
  const CHOICE = 'waldpost.player', NAMES = { child: 'waldpost.child-name', child2: 'waldpost.child2-name' }, FROM_SCREEN = 'players:', TRY_YOUNG = 'kindergarten:';
  const KINDERGARTEN_FROM = 12;   // the first children's version with the kindergarten child
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const params = new URLSearchParams(location.search);
  const session = {
    get() { try { return sessionStorage.getItem(CHOICE); } catch { return null; } },
    set(value) { try { if (value) sessionStorage.setItem(CHOICE, value); else sessionStorage.removeItem(CHOICE); } catch { /* the choice is asked again */ } },
  };
  const kindergarten = parseInt(FK.VERSION, 10) >= KINDERGARTEN_FROM || local && params.get('kindergarten') === '1';
  const PLAYERS = kindergarten ? ['child', 'child2', 'guest'] : ['child', 'guest'], DEV_YOUNG = 'dev-child2';
  // The development copy sends the child or a guest back to the children's version with ?player=….
  if (!FK.DEV_SITE && PLAYERS.includes(params.get('player'))) session.set(params.get('player'));
  // «Als Kindergartenkind ausprobieren» in the children's version's Settings opens the development copy in her game.
  if (FK.DEV_SITE && devMark().startsWith(TRY_YOUNG)) {
    session.set(DEV_YOUNG);
    try { sessionStorage.setItem(FK.devSite.MARK, devMark().replace(TRY_YOUNG, FROM_SCREEN)); } catch { /* read above, so storage works */ }
  }
  // While «Wer spielt?» is open nobody is chosen, but the game in this page (and its log) still belongs to whoever played.
  let leaving = null;
  const active = () => leaving ?? session.get();
  const id = () => FK.DEV_SITE ? 'dev' : PLAYERS.includes(active()) ? active() : 'child';
  // The kindergarten child plays, or an adult tries her game in the development copy.
  const young = () => FK.DEV_SITE ? active() === DEV_YOUNG : id() === 'child2';
  // Whose game it is, also in the development copy: child, child2 or guest.
  const who = () => young() ? 'child2' : id() === 'guest' ? 'guest' : 'child';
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
  /* The part of the storage keys that belongs to one player: farbtupf.friends.<space.>v1, farbtupf.ratings.<space.>v1 …
     real: the child's own data also in the development copy, where it is only read (Lernstand, Spielprotokoll). */
  const space = (child, real = false) => (development() && !real ? child === 'child2' ? 'development.child2' : 'development' : { child: '', child2: 'child2', guest: 'guest' }[child]);
  const spaced = (base, name) => 'farbtupf.' + base + '.' + (name ? name + '.' : '') + 'v1';
  const START = 'waldpost.start-round';
  const guestKeys = ['farbtupf.friends.guest.v1', 'farbtupf.friends.guest.v1.backup', 'farbtupf.friends.guest.v1.log', 'farbtupf.puzzles.guest.v1', 'farbtupf.ratings.guest.v1'];
  const youngTestKeys = [...guestKeys.map(k => k.replace('.guest.', '.development.child2.')), 'farbtupf.kindergarten.development.child2.v1'];
  const forget = keys => { try { keys.forEach(k => localStorage.removeItem(k)); return true; } catch { return false; } };
  FK.player = {
    FROM_SCREEN, TRY_YOUNG, guestKeys, youngTestKeys, kindergarten,
    id, who, needsChoice, root, young, space,
    key: (base, child, real) => spaced(base, space(child, real)),
    guest: () => id() === 'guest',
    // Save namespaces: the child keeps the original keys.
    namespace: () => young() ? (development() ? 'development.' : '') + 'child2' : id() === 'guest' ? 'guest' : '',
    records: () => ['child', 'child2'].includes(id()),
    name(who = 'child') { try { return (localStorage.getItem(NAMES[who]) || '').trim(); } catch { return ''; } },
    label(who = 'child') { return FK.player.name(who) || { child: kindergarten ? 'Kind 1' : 'Kind', child2: 'Kind 2', guest: 'Gast' }[who]; },
    setName(value, who = 'child') { const v = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 24); try { if (v) localStorage.setItem(NAMES[who], v); else localStorage.removeItem(NAMES[who]); return true; } catch { return false; } },
    choose(value) { session.set(value); },
    // The letters of a player's saved game without loading it: {phase, completed, limit, total} or null before the first round.
    letters(child) {
      try {
        const saved = JSON.parse(localStorage.getItem(spaced('friends', space(child)))), m = saved?.mail;
        return m?.session ? { phase: m.phase, completed: m.session.completed, limit: m.session.limit, total: m.completed } : null;
      } catch { return null; }
    },
    // «Wer spielt?» opens: the choice is forgotten, so a restarted app asks again.
    leave() { if (leaving === null) leaving = session.get() || ''; session.set(null); },
    change() { FK.go('players'); },
    /* This player plays now; letters starts a new round with so many letters. The storage keys of the Rätsel memory and
       the ratings are fixed when the page loads, so a different player than the page's own starts on a fresh page. */
    play(child, { letters = 0 } = {}) {
      const mine = who() === child, value = !FK.DEV_SITE ? child : child === 'child2' ? DEV_YOUNG : 'dev';
      session.set(value);
      if (mine) leaving = null;
      if (letters) try { sessionStorage.setItem(START, JSON.stringify({ child, letters })); } catch { /* the saved round continues */ }
      if (mine && FK.friends) { if (letters) return FK.friendsStartSession(FK.player.takeStart()); FK.go('friends'); return true; }
      if (mine && FK.player.chosen) { const go = FK.player.chosen; FK.player.chosen = null; go(); return true; }
      const url = new URL(location.href); url.searchParams.delete('player'); url.searchParams.delete('screen'); location.replace(url.href); return true;
    },
    chosen: null,   // continues the start of the app after the first choice (js/friends/players.js)
    // The round an adult has just started for this player: its number of letters, once, or 0.
    takeStart() {
      try {
        const start = JSON.parse(sessionStorage.getItem(START)); sessionStorage.removeItem(START);
        return start?.child === who() && Number.isInteger(start.letters) ? start.letters : 0;
      } catch { return 0; }
    },
    resetGuest: () => forget(guestKeys),
    // Development copy only: her test game starts again as on her first day. Her real save has other keys.
    resetYoungTest: () => FK.DEV_SITE === true && forget(youngTestKeys),
  };
})();
