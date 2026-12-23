/* Life on the water's surface, for the water's shader (big/water.js): rings that run out where Fuchs
   steps in or a friend swims, and the stones near him that the water foams against. Only a few numbers per frame. */
import {ringsAt, stonesAt} from './textures.js';
import {waterNow} from './big/water.js';

const LIFE = 2.2;

export function createWaterLife({world}) {
  const T = world.terrain, L = world.layout, wet = (x, z) => { const s = T.site(x, z), st = T.streamAt(x, z); return (s.still === s.still && s.still > s.h) || (!!st.stream && st.d < st.w / 2 + .3); }, stones = [];
  for (const [x, z, size] of L.ROCKS) if ([0, 1, 2, 3, 4, 5, 6, 7].some(k => wet(x + Math.cos(k * .785) * size, z + Math.sin(k * .785) * size))) stones.push([x, z, size * .95]);
  for (const c of T.crossings) if (c.kind === 'stones') for (let k = 0; k <= 4; k++) { const x = c.a[0] + (c.b[0] - c.a[0]) * k / 4, z = c.a[1] + (c.b[1] - c.a[1]) * k / 4; if (wet(x, z)) stones.push([x, z, .5]); }
  let next = 0, lastStep = 0, lastSwim = 0, lookAt = -1, riseAt = 2, again = null;
  /** A ring from (x, z): `s` 1 a step, .5 something small. */
  function drop(x, z, s = 1) { ringsAt.value[next].set(x, z, 0, s); next = (next + 1) % ringsAt.value.length; }
  return {
    drop,
    update(dt, time, pos, {wading = false, moving = false, swimmers = [], reduced = false}) {
      for (const r of ringsAt.value) if (r.w > 0) { r.z += dt; if (r.z > LIFE || reduced) r.w = 0; }
      if (time - lookAt > .5 || time < lookAt) { lookAt = time; const near = stones.map(s => [Math.hypot(s[0] - pos.x, s[1] - pos.z), s]).filter(q => q[0] < 34).sort((a, b) => a[0] - b[0]); stonesAt.value.forEach((v, i) => { const s = near[i]; if (s) v.set(s[1][0], s[1][1], s[1][2], 1); else v.set(1e4, 1e4, 0, 0); }); }
      { let n = 0, m = 0; ringsAt.value.forEach((r, i) => { if (r.w > 0) n = i + 1; }); stonesAt.value.forEach((v, i) => { if (v.w > 0) m = i + 1; }); waterNow.value.x = n; waterNow.value.y = m; }
      if (reduced) return;
      if (wading && time - lastStep > (moving ? .34 : 1.9)) { lastStep = time; drop(pos.x, pos.z, moving ? 1 : .5); }
      // now and then a fish rises somewhere in a pool nearby: a ring, and a smaller one right after it
      if (again && time > again.at) { drop(again.x, again.z, .35); again = null; }
      if (time > riseAt) { riseAt = time + 1.2; for (let k = 0; k < 6; k++) { const x = pos.x + (Math.random() - .5) * 26, z = pos.z - 5 + (Math.random() - .5) * 24; if (T.stillDepth(x, z) > .35) { drop(x, z, .55); again = {x: x + .1, z, at: time + .45}; riseAt = time + 3 + Math.random() * 5; break; } } }
      if (swimmers.length && time - lastSwim > 1.1) { lastSwim = time; const s = swimmers[Math.floor(time / 1.1) % swimmers.length]; drop(s.x, s.z, .6); }
    },
  };
}
