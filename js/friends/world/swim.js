/* Fuchs swims in the still, deep water: Biber's pond and the pool under the waterfall. A tap on the water sends him to
   the nearest good place on the bank and in; from there he paddles to where the finger was and treads water. A tap on
   the land, on Biber's lodge or on anything else brings him there by way of the bank (the lodge: with a dive). On the
   bank he is on his feet again, and shakes himself dry (forest3d.js, `moods`). The rest of the forest knows only the
   ground one can walk on (`walkable`); the ways through the water are found here, on a small grid per pool. */
const STEP = .5, PACE = 2.1, FLOAT = .86, NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];   // FLOAT: how deep his feet hang below the surface

export function createSwim({world, spray, cue = () => {}, drop = () => {}}) {
  const T = world.terrain, falls = [T.falls.lip[0] + T.falls.dir[0] * 5.4, T.falls.lip[1] + T.falls.dir[1] * 5.4], pools = T.pools.filter(p => !p.small).map(p => ({p, grid: null})), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const depth = (p, x, z) => { const s = T.site(x, z); return s.still === p.level ? s.still - s.h : -1; };
  const free = (p, x, z) => depth(p, x, z) > .07 && !world.blocked(x, z, .3) && !T.onCrossing(x, z) && Math.hypot(x - falls[0], z - falls[1]) > 1.3;
  const poolAt = (x, z) => pools.find(({p}) => Math.hypot(x - p.x, z - p.z) < p.rx * 1.4 && free(p, x, z)) || null;
  /** The pool as a grid of free water, and the places on the bank next to it: made the first time he goes in. */
  function survey(q) {
    if (q.grid) return q; const {p} = q, n = Math.ceil(p.rx * 1.35 / STEP), w = 2 * n + 1, grid = new Uint8Array(w * w), at = k => [p.x + (k % w - n) * STEP, p.z + (Math.floor(k / w) - n) * STEP], bank = [];
    for (let k = 0; k < w * w; k++) { const [x, z] = at(k); if (free(p, x, z)) grid[k] = 1; else if (world.walkable(x, z)) grid[k] = 2; }
    for (let k = 0; k < w * w; k++) if (grid[k] === 2) for (const [i, j] of NEAR) if (grid[k + i + j * w] === 1 && k % w + i >= 0 && k % w + i < w) { bank.push([k, k + i + j * w]); break; }
    // the bank in pieces that hang together on foot (the ledge beside the waterfall is one one cannot walk to): the largest is `main`
    const part = new Int32Array(w * w), sizes = [0]; for (let s = 0; s < w * w; s++) if (grid[s] === 2 && !part[s]) { const id = sizes.length, heap = [s]; part[s] = id; for (let head = 0; head < heap.length; head++) for (const [i, j] of NEAR) { const k = heap[head], x = k % w + i, m = k + i + j * w; if (x < 0 || x >= w || m < 0 || m >= w * w || grid[m] !== 2 || part[m]) continue; part[m] = id; heap.push(m); } sizes.push(heap.length); }
    return Object.assign(q, {part, main: sizes.indexOf(Math.max(...sizes)), grid, at, bank, w, cell: (x, z) => { const i = clamp(Math.round((x - p.x) / STEP) + n, 0, w - 1), j = clamp(Math.round((z - p.z) / STEP) + n, 0, w - 1); if (grid[i + j * w] === 1) return i + j * w; let best = -1, bd = Infinity; for (let k = 0; k < w * w; k++) if (grid[k] === 1) { const [u, v] = at(k), d = Math.hypot(u - x, v - z); if (d < bd) { bd = d; best = k; } } return best; }});
  }
  /** How far it is through the water from cell `to` to every other cell, and which way. */
  function spread(q, to) {
    const {grid, w} = q, far = new Float32Array(w * w).fill(Infinity), next = new Int32Array(w * w).fill(-1), heap = [to]; far[to] = 0;
    for (let head = 0; head < heap.length; head++) { const k = heap[head]; for (const [i, j] of NEAR) { const x = k % w + i, m = k + i + j * w; if (x < 0 || x >= w || m < 0 || m >= w * w || grid[m] !== 1) continue; if (i && j && (grid[k + i] !== 1 || grid[k + j * w] !== 1)) continue; const d = far[k] + Math.hypot(i, j); if (d < far[m] - 1e-4) { far[m] = d; next[m] = k; heap.push(m); } } }
    return {far, next};
  }
  const straight = (p, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .25); for (let i = 1; i < n; i++) if (!free(p, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  /** From cell `k` to where `field` was spread from, with the corners cut where the water is open. */
  function way(q, field, k, from, end) { const all = [from]; for (let m = k; m >= 0; m = field.next[m]) all.push(q.at(m)); if (end) all.push(end); const out = []; let i = 0; while (i < all.length - 1) { let j = all.length - 1; while (j > i + 1 && !straight(q.p, all[i], all[j])) j--; out.push(all[j]); i = j; } return out; }
  /** The best place on the bank between (x, z) on land and `field` in the water. */
  function shore(q, field, x, z) { const [ox, oz] = q.at(0), i = Math.round((x - ox) / STEP), j = Math.round((z - oz) / STEP), side = i >= 0 && j >= 0 && i < q.w && j < q.w && q.part[i + j * q.w] || q.main; let best = null, bd = Infinity; for (const [b, k] of q.bank) { if (q.part[b] !== side) continue; const [u, v] = q.at(b), d = field.far[k] * STEP * 1.4 + Math.hypot(u - x, v - z); if (d < bd) { bd = d; best = {cell: k, x: u, z: v}; } } return best; }

  let pool = null, route = [], after = null, vx = 0, vz = 0, t = 0, flat = 0, wet = false, lastRing = 0, lastStroke = 0, strokes = 0; const at = {x: 0, z: 0, y: 0, yaw: 0};
  const api = {
    get on() { return !!pool; }, at, poolAt, pools: pools.map(q => q.p),
    /** Where a ray from the camera meets the water of a pool: {x, z}, or null. */
    under(ray) { for (const {p} of pools) { const k = (p.level - ray.origin.y) / ray.direction.y; if (k > 0) { const x = ray.origin.x + ray.direction.x * k, z = ray.origin.z + ray.direction.z * k; if (poolAt(x, z)?.p === p) return {x, z}; } } return null; },
    /** Where on the bank he goes in, coming from (x, z), to swim to `to`. */
    entry(x, z, to) { const q = survey(poolAt(to.x, to.z)); return shore(q, spread(q, q.cell(to.x, to.z)), x, z); },
    /** Into the water at (x, z): to swim to `to`, or as the stick pushes him (`push`, m/s); `inside`: he is in it already, without a splash. */
    start(x, z, yaw, to = null, push = null, inside = false) { const q = to ? poolAt(to.x, to.z) : poolAt(x + push.x * .2, z + push.y * .2); if (!q) return; pool = survey(q); Object.assign(at, {x, z, yaw}); t = flat = vx = vz = 0; wet = inside; route = []; after = null; if (to) api.to(to.x, to.z); },
    /** Swim to (x, z); `then` is called when he is there. */
    to(x, z, then = null) { const field = spread(pool, pool.cell(x, z)), here = pool.cell(at.x, at.z); if (field.far[here] === Infinity) return; route = way(pool, field, here, [at.x, at.z], free(pool.p, x, z) ? [x, z] : null); after = then; },
    /** Out of the water where it is best for going on to (x, z) on land. */
    ashore(x, z, then = null) { const field = spread(pool, pool.cell(at.x, at.z)), s = shore(pool, field, x, z); if (!s) return; const back = []; for (let k = s.cell; k >= 0; k = field.next[k]) back.unshift(k); const all = [[at.x, at.z], ...back.map(pool.at)], out = []; let i = 0; while (i < all.length - 1) { let j = all.length - 1; while (j > i + 1 && !straight(pool.p, all[i], all[j])) j--; out.push(all[j]); i = j; } route = [...out, [s.x, s.z]]; after = then; },
    stop() { pool = null; route = []; after = null; },
    /** The next `dt` seconds; {x, y, z, yaw, vx, vz, state, landed: he is on the bank, `then`: what he goes on to do}. */
    update(dt, dx, dz, reduced) {
      if (!pool) return null; t += dt; const {p} = pool, push = Math.hypot(dx, dz); let gx = 0, gz = 0, done = null;
      if (push > 0) { route = []; after = null; gx = dx / Math.max(1, push) * PACE; gz = dz / Math.max(1, push) * PACE; }
      else if (route.length) { let [x, z] = route[0], d = Math.hypot(x - at.x, z - at.z); while (route.length > 1 && d < .3) { route.shift(); [x, z] = route[0]; d = Math.hypot(x - at.x, z - at.z); } if (d < .1) { route = []; done = after; after = null; } else { const s = PACE * (route.length > 1 ? 1 : Math.min(1, .3 + d / .9)); gx = (x - at.x) / d * s; gz = (z - at.z) / d * s; } }
      const k = 1 - Math.exp(-dt * 3.2); vx += (gx - vx) * k; vz += (gz - vz) * k; const ok = (x, z) => free(p, x, z) || world.walkable(x, z), nx = at.x + vx * dt, nz = at.z + vz * dt;
      if (ok(nx, nz)) { at.x = nx; at.z = nz; } else if (ok(nx, at.z)) { at.x = nx; vz *= .5; } else if (ok(at.x, nz)) { at.z = nz; vx *= .5; } else if (route.length) { const [x, z] = route[0], d = Math.hypot(x - at.x, z - at.z) || 1; at.x += (x - at.x) / d * dt * PACE * .6; at.z += (z - at.z) / d * dt * PACE * .6; } else vx = vz = 0;
      const speed = Math.hypot(vx, vz), bed = world.groundY(at.x, at.z), deep = clamp((p.level - bed) / FLOAT, 0, 1), floats = deep >= .98;
      if (speed > .25) { const to = Math.atan2(vx, vz), d = Math.atan2(Math.sin(to - at.yaw), Math.cos(to - at.yaw)); at.yaw += d * Math.min(1, dt * 6); }
      flat += ((floats ? .35 + .65 * Math.min(1, speed / 1.4) : deep * .3) - flat) * Math.min(1, dt * 4);
      at.y = Math.max(bed, p.level - FLOAT + (reduced ? 0 : Math.sin(t * 2.1) * .025 * deep)) + flat * .3;
      if (!reduced) {
        if (!wet && deep > .6) { wet = true; cue('splash'); spray.burst(at.x, p.level, at.z, 26, {out: 1.5, up: 2.5, wide: .35, floor: p.level - .05, drop: .11}); spray.ring(at.x, p.level + .03, at.z, 1.5, 1.4); }
        if (deep < .3) wet = false;
        if (t - lastRing > (speed > .5 ? .42 : 1.3) || t < lastRing) { lastRing = t; drop(at.x + Math.sin(at.yaw) * .3, at.z + Math.cos(at.yaw) * .3, speed > .5 ? .85 : .5); }
        if (floats && speed > .5 && t - lastStroke > .36 || t < lastStroke) { lastStroke = t; if (++strokes % 2) cue('stroke', .8); const s = Math.floor(t / .36) % 2 ? 1 : -1, c = Math.cos(at.yaw), n = Math.sin(at.yaw); spray.burst(at.x + n * .5 + c * s * .34, p.level, at.z + c * .5 - n * s * .34, 4, {out: .5, up: 1.1, wide: .1, floor: p.level - .04, drop: .055}); }
      }
      const out = {x: at.x, y: at.y, z: at.z, yaw: at.yaw, vx, vz, speed, deep, moving: speed > .15, state: deep > .3 ? {action: 'trick', trick: 'swim', u: flat} : null, landed: false, then: null};
      if (done || (t > .6 && world.walkable(at.x, at.z) && (push > 0 || !route.length))) { out.landed = world.walkable(at.x, at.z); out.then = done; if (out.landed) pool = null; }
      return out;
    },
  };
  return api;
}
