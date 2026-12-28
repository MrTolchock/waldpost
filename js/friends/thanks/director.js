/* Scenes as little scripts: a generator yields seconds to wait (or null for one frame). Everything runs on the clock it is
   given, so a scene can be stepped picture by picture in a test and hurried by a tap. */
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
export const ease = {io: u => u * u * (3 - 2 * u), out: u => 1 - (1 - u) ** 3, in: u => u * u * u, back: u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, bounce: u => { const a = 7.5625, d = 2.75; return u < 1 / d ? a * u * u : u < 2 / d ? a * (u -= 1.5 / d) * u + .75 : u < 2.5 / d ? a * (u -= 2.25 / d) * u + .9375 : a * (u -= 2.625 / d) * u + .984; }};

export function createDirector() {
  const acts = new Set(); let dt = 0, hurry = 1, now = 0, tempo = 1;
  const run = (act, d) => { act.wait -= d; while (act.wait <= 1e-6) { const r = act.gen.next(); if (r.done) { acts.delete(act); act.done?.(r.value); return; } if (r.value === null || r.value === undefined) { act.wait = 0; return; } act.wait += r.value; } };
  return {
    /** Starts a scene; the promise is kept when it has ended. */
    play(gen) { let keep; const p = new Promise(r => { keep = r; }), act = {gen, wait: 0, done: v => { p.over = true; keep(v); }}; p.over = false; acts.add(act); run(act, 0); return p; },
    step(d) { dt = d * hurry;  now += dt; for (const a of [...acts]) run(a, dt); },
    /** A tap hurries what is running, until nothing is running any more. */
    hurry() { if (acts.size) hurry = 4; }, calm() { hurry = 1; },
    get dt() { return dt; }, /** How fast the scene runs (scenes.js sets it). */ get tempo() { return tempo; }, set tempo(v) { tempo = v; }, get now() { return now; }, get busy() { return acts.size > 0; },
    stop() { acts.clear(); },
    /** `f(u)` from 0 to 1 over `s` seconds. */
    *over(s, f, e = ease.io) { let t = 0; while (t < s) { f(e(clamp(t / s))); yield null; t += dt; } f(e(1)); },
    /** Waits for a scene that `play` has started. */
    *until(p) { while (!p.over) yield null; },
    /** Several scenes at once, until the last has ended. */
    *all(...gens) { const list = gens.map(gen => ({gen, wait: 0, on: true})); for (;;) { for (const g of list) if (g.on) { g.wait -= g.first ? dt : 0; g.first = true; while (g.on && g.wait <= 1e-6) { const r = g.gen.next(); if (r.done) { g.on = false; break; } if (r.value === null || r.value === undefined) { g.wait = 0; break; } g.wait += r.value; } } if (!list.some(g => g.on)) return; yield null; } },
  };
}
