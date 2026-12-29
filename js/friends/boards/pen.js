/* Writing on things in the forest (the cards of the Waage, the list of the Igel). The forest is drawn with fewer pixels than the
   screen has, so numbers and words painted on a thing look softer than the text of the page below. Here they are written on a
   page of their own over the forest, with every pixel of the screen, and follow their thing in every picture.
   A scene names them in `notes`: {o: the sheet, w and h in metres, px: how wide it is for `ink(g)`, text, bend: how far its lower
   edge comes forward}. */
import {THREE} from '../../scene/materials.js';

export function createPen() {
  const page = document.createElement('canvas'), g = page.getContext('2d'), v = new THREE.Vector3(); page.className = 'bd-pen'; page.setAttribute('aria-hidden', 'true'); let last = '';
  const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  function clear() { if (last) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, page.width, page.height); } last = ''; }
  return {
    page, clear,
    write(B, W, H) {
      const notes = (B.notes || []).filter(n => n.text && seen(n.o)); if (!notes.length) { clear(); return; }
      const at = (n, x, y, z) => (B.spot || B.toScreen)(n.o, v.set(x * n.w / 2, y * n.h / 2, z)), box = page.getBoundingClientRect(), k = Math.min(4, (devicePixelRatio || 1) * (box.width / W || 1)), w = Math.round(W * k), h = Math.round(H * k);
      const places = notes.map(n => { const a = at(n, -1, 1, 0), ax = a.x, ay = a.y, b = at(n, 1, 1, 0), bx = b.x, by = b.y, c = at(n, -1, -1, n.bend || 0), t = n.px * n.h / n.w; return [(bx - ax) / n.px * k, (by - ay) / n.px * k, (c.x - ax) / t * k, (c.y - ay) / t * k, ax * k, ay * k]; });
      const key = w + 'x' + h + places.map((p, i) => notes[i].text + p.map((x, j) => x.toFixed(j > 3 ? 1 : 4))).join('|'); if (key === last) return; clear(); last = key;
      if (page.width !== w || page.height !== h) { page.width = w; page.height = h; }
      places.forEach((p, i) => { g.setTransform(...p); notes[i].ink(g); });
    },
  };
}
