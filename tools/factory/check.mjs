#!/usr/bin/env node
/* Does anything in the dwarfs' works pass through anything else? Runs the works as in the game, without a picture, and
   notes wherever the surface of a moving thing meets the hall or another moving thing (to 2 cm).
     node tools/factory/check.mjs [seconds] [who]     who: only what this word names; also shows when and where
   What is allowed to touch stands in KNOWN with the reason; anything else with more than LIMIT points at one moment is a
   fault, and the check ends with an error. */
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../..'), seconds = +process.argv[2] || 120, who = process.argv[3] || '';
/* just enough of a browser */
const ctx = new Proxy({}, {get: (t, k) => /Gradient/.test(String(k)) ? () => ({addColorStop() {}}) : /ImageData/.test(String(k)) ? (a, b, w, h) => ({data: new Uint8ClampedArray(4 * (w || a) * (h || b))}) : () => {}, set: () => true});
Object.assign(globalThis, {window: globalThis, document: {createElement: () => ({getContext: () => ctx, style: {}}), createElementNS: () => ({addEventListener() {}, style: {}})}, Image: class { naturalWidth = 4; decode() { return Promise.resolve(); } }});
const {THREE, Shape} = await import('./kit.mjs');
/* the hall, each piece named after the function that built it and its place in hall.mjs */
const add = Shape.prototype.add, spans = []; Shape.prototype.add = function (g, o) { add.call(this, g, o); if (!this.spy) return this; const lines = new Error().stack.split('\n').filter(l => /hall\.mjs/.test(l)), at = /mjs:(\d+:\d+)/.exec(lines[0] || ''), by = lines.map(l => /at (furnace|wheel|drive|casting|smithy|glass|bench|homes|odds|buildHall) /.exec(l)?.[1]).find(Boolean); spans.push([`${by || '?'}:${at ? at[1] : '?'}`, this.last]); return this; };
const random = Math.random; let seed = 7; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
Shape.prototype.spy = true; const {buildHall} = await import('./hall.mjs'), hall = buildHall().shape; Shape.prototype.spy = false; const things = (await import('./things.mjs')).buildThings();
const L = await import('../../js/friends/world/big/factory/plan.js'), {filesFrom} = await import('../../js/friends/world/big/factory/works.js'), {createDwarfFactory} = await import('../../js/friends/world/big/dwarf-factory.js');
const CELL = .02, LO = [-6, L.F - .3, -13.2], N = [600, 380, 600], cell = (x, y, z) => { const a = Math.floor((x - LO[0]) / CELL), b = Math.floor((y - LO[1]) / CELL), c = Math.floor((z - LO[2]) / CELL); return a < 0 || b < 0 || c < 0 || a >= N[0] || b >= N[1] || c >= N[2] ? -1 : (a * N[1] + b) * N[2] + c; };
/** Points all over the triangles, no further apart than a cell. */
function points(s, f) { const p = s.pos, I = s.idx; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], d = (u, v) => Math.hypot(p[u] - p[v], p[u + 1] - p[v + 1], p[u + 2] - p[v + 2]), n = Math.max(1, Math.ceil(Math.max(d(a, b), d(a, c), d(b, c)) / CELL * 1.05)); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; f(p[a] * w + p[b] * u + p[c] * v, p[a + 1] * w + p[b + 1] * u + p[c + 1] * v, p[a + 2] * w + p[b + 2] * u + p[c + 2] * v, I[t]); } } }
const still = new Uint16Array(N[0] * N[1] * N[2]), names = spans.map(s => s[0]); { const own = new Uint16Array(hall.pos.length / 3); spans.forEach(([, at], k) => own.fill(k + 1, at, spans[k + 1]?.[1])); points(hall, (x, y, z, i) => { const c = cell(x, y, z); if (c >= 0) still[c] = own[i]; }); }
const cloud = {}; for (const n in things) { const seen = new Map(); points(things[n], (x, y, z) => seen.set(Math.round(x / CELL * 1.4) + ',' + Math.round(y / CELL * 1.4) + ',' + Math.round(z / CELL * 1.4), [x, y, z])); cloud[n] = new Float32Array([...seen.values()].flat()); }
/* the works, running */
const CREW = ['stoker', 'jumper', 'tipper', 'caster', 'smith', 'cooler', 'blower', 'carrier', 'fitter', 'lighter', 'sweeper', 'foreman', 'oiler', 'pusher', 'rider', 'bearer 1', 'bearer 2', 'sleeper', 'resting'], LIMIT = 70;
filesFrom({bin: async () => { const b = readFileSync(path.join(repo, 'assets/factory/works.bin')); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }, picture: () => ''});
const room = createDwarfFactory({x: 0, z: 0}); room.group.position.y = 0; room.group.visible = true; while (!room.ready) await new Promise(r => setTimeout(r, 10));
const root = room.works.root, parts = []; root.traverse(o => { if (o.piece) parts.push(o); });
const nameOf = o => { for (let q = o; q; q = q.parent) { const d = room.dwarfs.find(d => d.root === q); if (d) return CREW[room.dwarfs.indexOf(d)]; } let q = o; while (q.parent && q.parent !== root && (q.parent.piece || q.parent.parent !== root)) q = q.parent; return q.piece || o.piece; };
const groups = [], groupOf = parts.map(o => { let q = o; while (q.parent !== root && !room.dwarfs.some(d => d.root === q)) q = q.parent; let g = groups.find(g => g.top === q); if (!g) groups.push(g = {top: q, name: nameOf(o), dwarf: room.dwarfs.find(d => d.root === q)}); return g; });
const now = new Uint16Array(still.length), found = new Map(), note = (key, t, x, y, z) => { let f = found.get(key); if (!f) found.set(key, f = {n: 0, times: new Map(), lo: [9, 9, 9], hi: [-99, -99, -99]}); f.n++; f.times.set(t, (f.times.get(t) || 0) + 1); [x, y, z].forEach((v, i) => { f.lo[i] = Math.min(f.lo[i], v); f.hi[i] = Math.max(f.hi[i], v); }); };
const MACHINE = '(waterwheel|gearB|gearG|upright|shaft|cams|belts|liftwheel|liftfoot|bucket|hammer|handwheel|ladle|table|bellows|bellowstop)', KNOWN = [
  [`^${MACHINE}(\\[\\w+\\])? \\| ${MACHINE}$`, 'wheels mesh, belts lie on wheels, the cams press the hammers'],
  ['^(waterwheel\\S* \\| hall wheel|(gearB|gearG|shaft|cams)\\S* \\| hall drive|(liftwheel|liftfoot)\\S* \\| hall odds|(ladle|handwheel|table)\\S* \\| hall casting|hammer\\S* \\| hall smithy)', 'axles in their bearings'],
  ['^bellows\\S* \\| hall (furnace|buildHall)', 'the pipe for the wind; the wrinkled bark behind'],
  ['^blower\\[(blob|melt)\\] \\| hall glass', 'the glass in the mouth of the kiln'], ['^coals', 'coals fly into the fire'],
  ['^(hook|lanternframe|pane)\\S* \\| hall (odds|buildHall)', 'the chain hangs on its rail and leaves through the hatches'], ['(lanternframe|cage|roof|pane|casting)\\S* \\| (hall (bench|casting)|cage|pane|roof|table)', 'stands on the bench, lies in its mould or on the stand; one part in the other'],
  ['^fitter.*\\| (roof|cage|pane)|^(cage|pane) \\| fitter|^caster \\| table|^(bellowstop|hammer) \\| (jumper|smith|cooler|plate)|^bellowstop \\| |^(cart|chassis) \\| (pusher|rider)|^handwheel \\| tipper|^bearer \\d \\| pipe|^hammock \\| sleeper', 'hands, feet and tools on what they work with'],
  ['^(resting|rider|sleeper)\\S* \\| hall (odds|homes)|^hammock', 'sits on his barrel; the ropes of the hammock'], ['^(bearer \\d|pusher)\\[leg\\] \\| hall odds', 'steps over the rails'], ['^cart\\[cartwheel\\] \\| hall odds', 'rolls on them'], ['^fitter\\[(armR|armL|bodyapron)\\] \\| hall bench|^(smith|cooler)\\[(tongs|plate)\\] \\| hall smithy', 'arms on the bench; the iron on the anvil and in the tub'],
].map(([r, why]) => [new RegExp(r), why]);
/** Inside the two gates, where whoever leaves disappears into the dark. */
const away = (x, y) => Math.abs(x) > 4.86 && y < L.F + 1.3;
const DT = .05, EVERY = 5; let t = 0; for (let k = 0; k < 200; k++) room.update(DT, t += DT, null, false, 0);
for (let k = 0; k < seconds / DT; k++) {
  room.update(DT, t += DT, null, false, 0); if (k % EVERY) continue; const touched = []; root.updateMatrixWorld(true);
  parts.forEach((o, i) => { for (let q = o; q; q = q.parent) if (!q.visible) return; const g = groupOf[i], id = groups.indexOf(g) + 1, P = cloud[o.piece], e = o.matrixWorld.elements, foot = g.dwarf ? g.dwarf.root.matrixWorld.elements[13] + .05 : -99; if (o.piece === 'stream' || o.piece === 'flame') return;
    for (let a = 0; a < P.length; a += 3) { const x = e[0] * P[a] + e[4] * P[a + 1] + e[8] * P[a + 2] + e[12], y = e[1] * P[a] + e[5] * P[a + 1] + e[9] * P[a + 2] + e[13], z = e[2] * P[a] + e[6] * P[a + 1] + e[10] * P[a + 2] + e[14], c = cell(x, y, z); if (c < 0) continue; if (still[c] && y > foot && !away(x, y)) note(`${g.name}[${o.piece.replace(/^far/, '')}] | hall ${names[still[c] - 1]}`, t, x, y, z); const b = now[c]; if (!b) { now[c] = id; touched.push(c); } else if (b !== id && !away(x, y)) note([g.name, groups[b - 1].name].sort().join(' | '), t, x, y, z); } });
  for (const c of touched) now[c] = 0;
}
const f2 = v => v.toFixed(2); let faults = 0; for (const [key, f] of [...found].map(([k, f]) => [k, f, Math.max(...f.times.values())]).sort((a, b) => b[2] - a[2])) { const most = Math.max(...f.times.values()), why = KNOWN.find(([r]) => r.test(key))?.[1]; if (who ? !key.includes(who) : why || most <= LIMIT) continue; if (!why && most > LIMIT) faults++; console.log(String(most).padStart(5), String(f.times.size).padStart(4) + '×', key.padEnd(50), f.lo.map(f2).join(' ') + ' … ' + f.hi.map(f2).join(' '), why ? `(${why})` : ''); if (who) console.log('       at', [...f.times].slice(0, 12).map(([t, n]) => t.toFixed(1) + ':' + n).join(' ')); }
console.log(faults ? `${faults} things pass through others` : `nothing passes through anything else in ${seconds} seconds (${room.dwarfs.length} dwarfs, ${parts.length} moving parts)`); process.exitCode = faults ? 1 : 0;
