/* Fuchs in the hollow log (big/wonders.js, `log`). A tap on it sends him to its nearer end; there he ducks, goes through on
   all fours, stops at the opening in the bark to look out at the child, and comes out at the other end, where he shakes
   the bits of bark out of his fur. His place on the ground goes with him, so the camera does too. Half-way there is no
   turning back: a tap or the stick has to wait until he is out (forest3d.js, `through`). */
import {THREE} from '../../scene/materials.js';

const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const PACE = 1.35, DUCK = .55, PEEK = 2.3, OUT = 1.7;   // m/s on all fours; seconds to duck, to look out, and at the other end

export function createLogWalk({site, walkable, cue = () => {}, puff = () => {}}) {
  const along = t => ({x: site.x + Math.cos(site.yaw) * t, z: site.z - Math.sin(site.yaw) * t});
  // where he stands in front of either end: the first free ground out from the log's mouth
  const ends = [-1, 1].map(side => { let t = 2.75; while (t < 4 && !walkable(along(side * t).x, along(side * t).z)) t += .1; return {...along(side * t), t: side * t}; });
  const side = Math.atan2(Math.sin(site.yaw), Math.cos(site.yaw)), at = {x: 0, z: 0}; let run = null;   // side: out of the opening, which faces the child
  return {
    along,
    /** The end nearer to (x, z). */
    end(x, z) { return Math.hypot(ends[0].x - x, ends[0].z - z) < Math.hypot(ends[1].x - x, ends[1].z - z) ? ends[0] : ends[1]; },
    /** He is in it, and nothing else may move him. */
    get inside() { return !!run && !run.out; },
    start(x, z) { const from = this.end(x, z), to = ends[from === ends[0] ? 1 : 0]; run = {from, to, x, z, s: 0, t: 0, held: 0, out: 0, dir: Math.sign(to.t)}; },
    stop() { run = null; },
    /** The next `dt` seconds: {state, yaw, pos: his place on the ground}; null when he is done. */
    update(dt, reduced) {
      if (!run) return null; run.t += dt; const {from, to, dir} = run, yaw = side + dir * Math.PI / 2, len = Math.abs(to.t - from.t), gap = Math.abs(site.opening - from.t), trick = (name, u) => ({action: 'trick', trick: name, u});
      if (run.out) { run.out += dt; const u = (run.out - dt) / OUT; if (u >= 1 || reduced) { run = null; return null; } at.x = to.x; at.z = to.z; return {state: trick('logout', u), yaw: yaw + (side - yaw) * ease(u * 2.2) * .8, pos: at}; }
      const peeks = !reduced && run.s >= gap && run.held < PEEK;
      if (peeks) { if (!run.held) cue('sniff'); run.held += dt; }
      else if (run.t > DUCK) { run.s = Math.min(len, run.s + dt * PACE * Math.min(1, .25 + (len - run.s) * 2)); const paw = Math.floor(run.t * 9 / Math.PI), wood = Math.abs(run.s - Math.abs(from.t)) < 1.75; if (paw !== run.paw && run.s < len - .1) { run.paw = paw; cue(wood ? 'hollowstep' : 'pat', wood ? 1 : .3); } }
      const t = from.t + dir * run.s, q = along(t), k = ease(run.t / DUCK); at.x = run.x + (q.x - run.x) * k; at.z = run.z + (q.z - run.z) * k;
      const mouth = 1.75; for (const [name, when] of [['in', run.s > Math.abs(from.t) - mouth], ['gone', run.s > Math.abs(from.t) + mouth]]) if (when && !run[name]) { run[name] = true; const m = along(dir * (name === 'in' ? -mouth : mouth)); if (!reduced) puff(m.x, m.z); cue('rustle', .6); }
      if (run.s >= len - .02) { run.out = .0001; return {state: trick('logout', 0), yaw, pos: at}; }
      const look = run.held / PEEK; return {state: peeks ? trick('logpeek', look) : trick('logwalk', k), yaw: peeks ? yaw + (side - yaw) * .8 * ease(look * 6) * (1 - ease((look - .84) / .16)) : yaw, pos: at};
    }
  };
}
