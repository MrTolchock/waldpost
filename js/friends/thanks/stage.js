/* A friend's thank-you in the game: right after its Rätsel, in the same forest and on the same canvas. This module holds what
   lies over the picture (the small warm light on what she may touch, the ring under her finger, the fade, the dream cloud, the
   round arrow that leaves the scene) and starts and ends it. The scenes themselves (scenes.js and one file per friend) are
   loaded when she opens the Rätsel. Nothing here is counted or saved. */
import {THANKS} from './friends.js';
import {LOOKS} from './looks.js';

/* The scenes were tuned at this level beside the sounds of the forest. */
const LOUD = 1.5;

export function createThanksStage({canvas, forest, weather, paint, size, onEnd}) {
  const {h, icons} = window.FK, el = (tag, cls) => h(tag, {class: 'ff-thanks-' + cls, 'aria-hidden': 'true'});
  const haze = el('i', 'haze'), cloud = el('canvas', 'dream'), glow = el('i', 'glow'), ring = el('i', 'ring'), fade = el('i', 'fade');
  const arrow = h('button', {type: 'button', class: 'ff-button ff-thanks-leave', 'aria-label': 'Weiter in den Wald', title: 'Weiter in den Wald', onclick: () => leaveEarly()}, icons.element('next'));
  const root = h('div', {class: 'ff-thanks', hidden: true}, haze, cloud, glow, ring, fade, arrow); glow.append(document.createElement('b')); cloud.hidden = glow.hidden = true; canvas.after(root);
  let module = null, scenes = null, on = null, covered = 0, cue = null, done = null, holding = false, from = null, shows = '', turn = 0;
  /** The wood is built where the cameras of friend `id`'s scene will look, too (the game's own only looks north), or no longer (null). */
  const looks = id => forest.looks(id && LOOKS[THANKS[id]]?.map(([x, z, yaw]) => ({x, z, yaw})) || null);
  const load = () => module ||= import('./scenes.js').catch(error => { module = null; throw error; });

  /** One sound of a scene: a take of a recording, or `call:` and a bird. */
  function sound(name, level = 1) {
    const one = (type, l = level, o = {}) => cue?.({type, take: true, level: l * LOUD, ...o});
    if (name.startsWith('call:')) cue?.({type: 'call', kind: name.slice(5), level, far: .25}); else if (name === 'hollow') { one('land', 1); one('hollow', level * .7, {low: .8, high: .9}); } else one(name);
  }
  /** The touch has arrived: a ring where her finger is. */
  function touched(x, y) { const [w, high] = size(); ring.style.translate = `${(x + 1) / 2 * w}px ${(1 - y) / 2 * high}px`; ring.animate([{opacity: .7, scale: .4}, {opacity: 0, scale: 1.1}], {duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)'}); }
  /** Whose turn it is: a small warm light breathes on the thing itself; where something is to be drawn along, it drifts that way. */
  function light() {
    const s = covered ? null : scenes.sign; if (!s) { if (shows) { glow.hidden = true; shows = ''; } return; }
    const [w, high] = size(); glow.style.translate = `${(s.x + 1) / 2 * w}px ${(1 - s.y) / 2 * high}px`; if (s.tx !== undefined) { glow.style.setProperty('--dx', (s.tx - s.x) / 2 * w + 'px'); glow.style.setProperty('--dy', (s.y - s.ty) / 2 * high + 'px'); }
    if (shows !== s.kind) { shows = glow.dataset.kind = s.kind; glow.hidden = false; }
  }
  const dream = dreamCloud({canvas, cloud, haze, paint, size}), veil = v => { fade.style.opacity = v; };
  const ui = {height: () => size()[1], touched, dream, fade: veil,
    // the forest shows again as the game wants it, still behind the fade; then the fade goes
    end() { arrow.hidden = true; const then = done; done = null; weather.force(false); onEnd(); then?.(); },
    gone() { api.leave(); }};
  const leaveEarly = () => { arrow.hidden = true; scenes?.skip(); };

  const api = {
    has: id => id in THANKS,
    /** The scenes are fetched, and the wood behind them built, while she plays the Rätsel. */
    prepare(id) { if (this.has(id)) { load().catch(() => {}); looks(id); } },
    /** The Rätsel is closed: nothing more to prepare. (`start` asks for it again.) */
    rest() { if (!on) looks(null); },
    get on() { return !!on; }, /** The place still grows behind the fade: the scene has not begun. */ get covered() { return covered > 0; }, get scenes() { return scenes; },
    /** Plays the thank-you of friend `id`; `cue` makes its sounds, `done` is called once, when the forest is hers again. */
    async start(id, {cue: c, done: d}) {
      this.leave(); looks(id); const me = ++turn; veil(1); root.hidden = false; arrow.hidden = true; let made;
      try { made = await load(); } catch (error) { console.warn('The thank-you could not be loaded.', error); }
      if (me !== turn) return false; if (!made) { this.leave(); d?.(); return false; }
      cue = c; done = d; scenes ||= made.createThanks({forest, weather, ui, sound}); weather.force(false, true, true); on = id; covered = 1; scenes.start(THANKS[id]); scenes.resize(); veil(1); return true;
    },
    /** At once, without a word: Fuchs goes home, or something else begins. */
    leave() { turn++; if (on) { on = null; scenes.leave(); weather.force(false); } done = null; covered = 0; holding = false; shows = ''; looks(null); glow.hidden = true; veil(0); dream.end(); root.hidden = true; },
    step(dt) {
      if (!on) return;
      if (covered) { const more = forest.build(12); covered++; if ((more && covered < 150) || covered < 16) return; covered = 0; arrow.hidden = false; fade.animate([{opacity: 1}, {opacity: 0}], {duration: 450, easing: 'ease-out'}); veil(0); }
      scenes.step(dt); if (on) light();
    },
    resize() { if (on) scenes.resize(); },
    // a finger, from -1 to 1: on the thing itself it is taken at once, elsewhere a short touch counts when it is lifted
    down(x, y) { if (covered) return; from = {x, y, t: performance.now()}; holding = scenes.press(x, y); },
    move(x, y) { if (holding) scenes.drag(x, y); },
    up(x, y) { const [w, high] = size(); if (holding) { holding = false; scenes.release(x, y); } else if (from && Math.hypot((x - from.x) * w, (y - from.y) * high) < 24 && performance.now() - from.t < 700) scenes.tap(x, y); from = null; },
  };
  return api;
}

/** The dream cloud: round it the still picture of the sleeping Fuchs, in it what he dreams. */
function dreamCloud({canvas, cloud: c, haze, paint, size}) {
  const g = c.getContext('2d'), still = document.createElement('canvas'), soft = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u; let from = [0, 0], w = 1, h = 1, d = 1;
  const LOBES = Array.from({length: 11}, (_, i) => { const a = i / 11 * Math.PI * 2; return [Math.cos(a) * .74, Math.sin(a) * .70, .40 + .07 * Math.sin(i * 2.4)]; });
  const blob = (x, y, rx, ry, more) => { g.beginPath(); for (const [a, b, r] of [[0, 0, .8], ...LOBES]) { g.moveTo(x + a * rx + r * rx + more, y + b * ry); g.ellipse(x + a * rx, y + b * ry, Math.max(0, r * rx + more), Math.max(0, r * ry + more), 0, 0, Math.PI * 2); } g.fill(); };
  /** A white cloud with a soft edge, and the hole in it through which the dream is seen. */
  const cloud = (x, y, rx, ry, rim) => { g.save(); g.shadowColor = 'rgba(232,240,255,.95)'; g.shadowBlur = rim * 3 * d; g.fillStyle = 'rgba(244,247,255,.93)'; blob(x, y, rx, ry, rim * .55); g.restore(); };
  const hole = (x, y, rx, ry, rim) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.shadowColor = '#000'; g.shadowBlur = rim * 1.6 * d; g.fillStyle = '#000'; blob(x, y, rx, ry, -rim * .5); g.restore(); };
  return {
    /** Takes the picture; x, y: where his head is, from -1 to 1. */
    start(x, y) { paint(); [w, h] = size(); d = Math.min(2, canvas.width / w); for (const e of [still, c]) { e.width = w * d; e.height = h * d; } still.getContext('2d').drawImage(canvas, 0, 0, still.width, still.height); g.setTransform(d, 0, 0, d, 0, 0); from = [(x + 1) / 2 * w, (1 - y) / 2 * h]; c.hidden = false; this.set(0); },
    /** 0 to 1: puffs rise from his head; to 2: the cloud opens; to 3: it grows until everything is dream. */
    set(k) {
      if (c.hidden) return; const tall = h > w, open = soft(k - 1), fill = soft((k - 2) * 2.2), grow = soft((k - 2.25) / .75), small = tall ? .82 : .60, shrunk = mix(small, 1, fill), X = mix(w * (tall ? .5 : .52), w / 2, fill), Y = mix(h * (tall ? .31 : .33), h / 2, fill), rx = mix(w * small * .40, w * 1.05, grow) * open, ry = mix(h * small * (tall ? .24 : .37), h * 1.05, grow) * open, rim = mix(9, 26, grow);
      canvas.style.transform = k > 1 && k < 3 ? `translate(${X - w / 2}px,${Y - h / 2}px) scale(${shrunk})` : ''; haze.style.opacity = grow; g.clearRect(0, 0, w, h); if (k >= 3) return; g.drawImage(still, 0, 0, w, h);
      const edge = Y + ry * 1.05 / (open || 1) + (open ? 0 : h * small * (tall ? .24 : .37) * 1.05); for (let i = 0; i < 3; i++) { const u = soft(k * 2 - i * .5), r = (1 - grow) * (5 + i * 5) * Math.min(1.5, Math.max(0, from[1] - edge) / 72) * u; if (u) cloud(mix(from[0], X, [.06, .22, .40][i]) + (i % 2 ? 7 : 0), mix(from[1], edge, [.18, .48, .80][i]), r * 1.15, r, 2); }
      if (open > .02) { cloud(X, Y, rx, ry, rim * open); hole(X, Y, rx, ry, rim * open); }
    },
    end() { c.hidden = true; haze.style.opacity = 0; canvas.style.transform = ''; },
  };
}
