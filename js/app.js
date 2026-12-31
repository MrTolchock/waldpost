/* Farbtupf – Start der App. */
(function () {
  'use strict';
  const FK = window.FK;

  FK.fx.init();

  // iOS only starts audio from touchend/click, and only shows :active styles when a touchstart listener exists.
  document.addEventListener('touchstart', () => {}, { passive: true });
  document.addEventListener('touchend', () => FK.sound.unlock(), { passive: true });
  document.addEventListener('click', () => FK.sound.unlock(), true);
  document.addEventListener('keydown', () => FK.sound.unlock(), true);

  // Keep iOS from zooming, scrolling the page or showing callouts while children play.
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  // Touch scrolling is only allowed inside an element that really can scroll (lists, tab bars, tool rails).
  function canScroll(el) {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
        const st = getComputedStyle(el);
        if (/(auto|scroll)/.test(st.overflowY + st.overflowX)) return true;
      }
    }
    return false;
  }
  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
    // A little finger movement must not cancel native form controls or links.
    // Drawing surfaces keep their own touch-action and pointer handling.
    else if (e.target.closest?.('button,a,input,label,select,textarea,summary')) return;
    else if (!canScroll(e.target)) e.preventDefault();
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (['friends', 'players'].includes(FK.current())) return;
      if (document.querySelector('.modal')) { FK.ui.closeModal(); return; }
      if (FK.current() === 'settings') FK.go(FK.friends ? 'friends' : 'players'); else FK.back();
    }
  });

  FK.store.persist();
  FK.reviewRepository?.start();
  setInterval(()=>{if(!document.hidden)FK.reviewRepository?.resume();},60000);
  const entry = new URLSearchParams(location.search).get('screen');
  // «Wer spielt?» first (js/friends/players.js): the forest opens with the chosen player's save.
  const choice = FK.player?.needsChoice() ? FK.player.ask() : Promise.resolve();
  const shown = FK.player?.needsChoice() ? Promise.resolve() : null;
  // While the child chooses, the forest's code and figures are already fetched (nothing of the save is read yet).
  if (shown) requestAnimationFrame(() => setTimeout(() => import('./friends/world.js').catch(() => { /* asked for again below */ }), 200));
  let started = Promise.resolve();
  started = choice.then(() => import('./friends/game.js')).catch(error => {
    console.error(error);
    document.getElementById('screens').textContent = 'Der Wald konnte nicht geöffnet werden. Bitte lade die Seite neu.';
  });

  FK.backup.announce();
  if(entry==='audio-credits')started.then(()=>FK.go('audio-credits'));
  if(entry==='puzzle-review'||entry==='hub')started.then(()=>FK.puzzleReview.open());

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    FK.updates.start(shown || started);
  }
})();
