/* In a close shot the far background goes a little soft, as through a camera lens. Done by the browser over the picture
   (a strip across its upper part, softly masked), so the forest itself is drawn only once; it is gone entirely
   whenever the camera stands at its usual distance. */
export function createFarBlur(canvas) {
  const strips = [[.8, '#000 0%,#000 26%,transparent 44%'], [1.8, '#000 0%,#000 12%,transparent 27%']].map(([px, mask]) => {
    const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.className = 'ff-far-blur'; const m = 'linear-gradient(to bottom,' + mask + ')';
    Object.assign(d.style, {position: 'absolute', inset: '0', pointerEvents: 'none', display: 'none', maskImage: m, webkitMaskImage: m}); d.dataset.px = px; canvas.after(d); return d; });
  let was = -1;
  return {
    /** k: 0 none … 1 the full close shot. */
    set(k) { k = Math.round(Math.max(0, Math.min(1, (k - .25) / .6)) * 12) / 12; if (k === was) return; was = k; for (const d of strips) { d.style.display = k ? 'block' : 'none'; const f = 'blur(' + (d.dataset.px * k).toFixed(2) + 'px)'; d.style.backdropFilter = d.style.webkitBackdropFilter = f; } },
    dispose() { strips.forEach(d => d.remove()); },
  };
}
