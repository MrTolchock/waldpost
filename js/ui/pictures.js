/* A screen appears complete, never piece by piece (owner, 23 Dec 2026).

   Pictures are CSS backgrounds: the browser draws the words, the colours and the pictures it already knows at once, and
   each other picture whenever it has been read and unpacked. So a Rätsel stood on an empty page for a moment, and on
   the letter the animal showed before its paper. Two things prevent that:
   - what comes next is unpacked in advance (`preload`): the letter, the portraits, the map, the painted buttons, and
     the background of the friend on the letter;
   - what appears in the child's screens is held back, invisible, until its pictures can be drawn, at most HOLD ms: a
     missing picture never keeps the game waiting. Taps, focus and layout work as if it were already there. */
(function () {
  'use strict';
  const FK = window.FK, HOLD = 1200, KEEP = 10, CHILD = '.screen-friends,.screen-puzzle,.screen-trace,.pl-screen';
  const pinned = new Map(), recent = new Map(), held = new Set();   // address -> {img, ready, done}
  const address = url => new URL(url, document.baseURI).href;

  function picture(url, pin = false) {
    const key = address(url); let p = pinned.get(key) || recent.get(key);
    if (!p) {
      const img = new Image(); p = { img, ready: false }; img.src = key;
      p.done = (img.decode ? img.decode() : new Promise((ok, no) => { img.onload = ok; img.onerror = no; })).then(() => true, () => false).then(ok => { p.ready = true; return ok; });
    }
    recent.delete(key); (pin || pinned.has(key) ? pinned : recent).set(key, p);
    // the picture kept in memory is what stays unpacked: only the last few besides the pinned ones (6 MB each)
    if (recent.size > KEEP) recent.delete(recent.keys().next().value);
    return p;
  }
  /** Read and unpack pictures before they are needed; resolves when that is done. */
  const preload = (urls, { pin = false } = {}) => Promise.all([].concat(urls).filter(Boolean).map(u => picture(u, pin).done));

  function used(root) {
    const urls = new Set();
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.tagName === 'IMG' && el.currentSrc) urls.add(el.currentSrc);
      const b = getComputedStyle(el).backgroundImage;
      if (b !== 'none') for (const m of b.matchAll(/url\("([^"]+)"\)/g)) if (!m[1].startsWith('data:')) urls.add(m[1]);
    }
    return [...urls];
  }
  /** Keep `el` invisible until `waiting` is done, at most `limit` ms. Almost invisible, so that the browser already paints it. */
  function hold(el, waiting, limit = HOLD) {
    if (held.has(el)) return; held.add(el);
    const { opacity, animation } = el.style; el.style.opacity = '.01'; el.style.animation = 'none';
    let shown = false; const show = () => { if (shown) return; shown = true; clearTimeout(timer); held.delete(el); el.style.opacity = opacity; el.style.animation = animation; };   // its entrance starts now
    const timer = setTimeout(show, limit); waiting.then(() => requestAnimationFrame(() => requestAnimationFrame(show)), show);
  }
  const covered = el => { for (const h of held) if (h.contains(el)) return true; return false; };
  function appeared(el) {
    if (!el.isConnected || el.closest('[hidden]') || !el.closest(CHILD) || covered(el)) return;
    const waiting = used(el).map(u => picture(u)).filter(p => !p.ready);
    if (waiting.length) hold(el, Promise.all(waiting.map(p => p.done)));
  }
  // Called before the browser paints what has changed.
  new MutationObserver(list => {
    const fresh = new Set();
    for (const m of list) {
      if (m.type === 'attributes') { if (!m.target.hidden && m.target.matches('.screen,.ff-overlay,.pl-screen')) fresh.add(m.target); }
      else for (const n of m.addedNodes) if (n.nodeType === 1) fresh.add(n);
    }
    // an open letter, map or screen appears as a whole, not its parts one by one
    for (const el of [...fresh]) for (let up = el.parentElement; up; up = up.parentElement) if (fresh.has(up)) { fresh.delete(el); break; }
    fresh.forEach(appeared);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

  /** The painted background of a friend's Rätsel, as css/puzzle-rounds.css names it. */
  function background(host) {
    const probe = FK.h('section', { class: 'screen screen-puzzle', 'data-host': host, hidden: true });
    document.getElementById('screens').append(probe);
    const url = getComputedStyle(probe).backgroundImage.match(/url\("([^"]+)"\)/)?.[1]; probe.remove(); return url;
  }
  FK.pictures = { preload, hold, background, HOLD };
})();
