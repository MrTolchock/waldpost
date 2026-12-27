#!/usr/bin/env node
/* Does everything move as it would in a real wood? Plays one of the little secrets 60 steps a second, follows every thing in
   it and Fuchs, and says what a careful eye would mark: what hangs in the air, falls too slowly, jumps from one place to
   another, comes out of nothing, changes its size, which foot slides, and how long nothing happens. What passes through
   what is measured by contact.cjs.
     python3 -m http.server 8765            (in the repository, in another terminal)
     node tools/secrets/motion.cjs <kind> [place=0] [seconds=30] [light=name,name] [fly=name,name] [grow=name] [json=1]
   `light`: leaves, seeds, feathers, which the air carries; `fly`: what has wings. Both may stay up.
   `grow`: what is meant to change its size, or creeps out of a hole. KNOWN below keeps them for the scenes there are. More options: stage.cjs.
   It sees what is a mesh, or one of at most 40 instances; not what only a shader moves, nor crumbs among many, nor whether it looks alive: for that, film.cjs. */
const {read, open} = require('./stage.cjs'), measure = require('./measure.cjs'), scene = read(process.argv.slice(2)), {opt} = scene;
const KNOWN = {butterfly: {fly: 'peacock wing'}, catchfly: {fly: 'moth'}, stag: {fly: 'stag beetle', grow: 'stag beetle'}, woodpecker: {fly: 'woodpecker', grow: 'ant hole'}, ants: {fly: 'needles they carry', grow: 'needles they carry'}, stone: {grow: 'worm,louse,beetle'}, snowball: {grow: 'snowball,lump of snow'}, mole: {grow: 'molehill,ridge of the mole'}, clock: {light: 'seeds'}};
for (const [k, v] of Object.entries(KNOWN[scene.kind?.replace(/2$/, '')] || {})) opt[k] = [opt[k], v].filter(Boolean).join();
if (!scene.kind) { console.error('node tools/secrets/motion.cjs <kind> [place] [seconds] …'); process.exit(2); }

(async () => {
  const {page, browser} = await open(scene, '900x626'), r = await page.evaluate(measure, scene); await browser.close();
  if (!r) { console.error('Fuchs never began: is something in the way, or is there nothing to do there now?'); process.exit(1); }
  if (opt.json) { console.log(JSON.stringify(r)); return; }
  console.log(`${scene.kind} ${scene.place}: ` + (r.over ? `lasts ${r.over.toFixed(1)} s` : 'was not over yet') + `; what moves: ${r.moving.join(', ') || 'nothing'}`);
  const show = f => console.log(`${f.from.toFixed(1).padStart(6)}${f.to > f.from ? '–' + f.to.toFixed(1) : ''} s`.padEnd(15) + f.kind.padEnd(7) + f.thing + ' ' + f.text), list = r.found.sort((a, b) => a.from - b.from), look = f => ['turn', 'pop', 'quiet', 'stands', 'fast'].includes(f.kind) || f.kind === 'slide' && f.much < .08 || f.kind === 'jump' && f.much < .06 || f.long && f.long < .06;   // a hop that ends quickly, or a crumb, disturbs nobody
  const wrong = list.filter(f => !look(f)), maybe = list.filter(look); console.log(wrong.length ? 'Wrong:' : 'Nothing wrong found.'); wrong.forEach(show); if (maybe.length) console.log('Worth a look with film.cjs:'); maybe.forEach(show);
})();
