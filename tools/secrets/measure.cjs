/* What motion.cjs measures. Runs inside the page, with `stage` as stage.cjs sets it up; tests/scene-motion.test.cjs runs it
   in Node on a small scene with faults put in on purpose. It must stand on its own: nothing from outside this function. */
/** opt.light, opt.fly: names of what the air may carry; opt.grow: what may change its size. Returns {found: [{kind, thing, from, to, much, text}], over, moving …}. */
module.exports = async function measure({opt}) {
  if (!stage.start()) return null; const {THREE, F, fox, level} = stage, DT = 1 / 60, EVERY = 3, TOUCH = .03, CELL = .06, names = key => new Set((opt[key] || '').split(',').filter(Boolean)), light = names('light'), fly = names('fly'), grow = names('grow');
  const seen = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }, v = new THREE.Vector3(), m4 = new THREE.Matrix4(), cam = new THREE.Vector3();

  // ---- the things, and the corners by which each is followed
  const things = [], known = new Set(), family = m => { let o = m; while (o.parent && o.parent !== stage.group && o.parent !== F.scene) o = o.parent; let name = '', skin = false; o.traverse(p => { if (p.isMesh && !skin && (!name || p.isSkinnedMesh)) { name = p.name; skin = p.isSkinnedMesh; } }); return {key: o, name: (o.name && o !== m ? o.name : name).trim()}; }, pick = (n, want) => { const step = Math.max(1, n / want), l = []; for (let k = 0; k < n; k += step) l.push(Math.floor(k)); return l; };
  const add = (m, inst = -1) => {
    const P = m.geometry.attributes.position, I = m.geometry.index, tri = (I ? I.count : P.count) / 3, corner = k => I ? I.getX(k) : k, mine = (() => { for (let p = m; p; p = p.parent) if (p === fox) return true; return false; })();
    const edges = []; for (const t of pick(tri, 240)) for (const [a, b] of [[0, 1], [1, 2]]) { const i = corner(t * 3 + a), j = corner(t * 3 + b); if (i !== j) edges.push([i, j]); }
    const of = mine ? {key: fox, name: 'Fuchs'} : family(m); things.push({m, inst, mine, family: inst < 0 ? of.key : m, name: of.name || m.name || 'nameless', points: pick(P.count, 140), all: pick(P.count, m.isSkinnedMesh ? 5000 : 2500), edges, from: P.version, track: []});
  };
  const gather = () => { const look = m => { if (!m.isMesh || known.has(m) || !m.geometry?.attributes.position?.count || /^(pelt|coat)$|shade|soft/.test(m.name) || m.material.isShaderMaterial && m.material.transparent) return; known.add(m); if (!m.isInstancedMesh) add(m); else if (m.count <= 40) for (let i = 0; i < m.count; i++) add(m, i); }; stage.group.traverse(look); fox.traverse(look); };
  const place = (T, i, out) => { T.m.getVertexPosition(i, out); if (T.inst >= 0) out.applyMatrix4(T.im); return out.applyMatrix4(T.m.matrixWorld); }, ready = T => { if (T.inst >= 0) T.m.getMatrixAt(T.inst, T.im ||= new THREE.Matrix4()); };

  // ---- playing it
  const frames = []; F.scene.updateMatrixWorld(true); gather();
  const snap = () => {
    F.scene.updateMatrixWorld(true); if (frames.length % 30 === 0) gather(); const f = frames.length, full = f % EVERY === 0, frustum = new THREE.Frustum().setFromProjectionMatrix(m4.multiplyMatrices(F.camera.projectionMatrix, F.camera.matrixWorldInverse)); frames.push({t: stage.t, over: stage.over !== null});
    for (const T of things) {
      if (!seen(T.m)) continue; ready(T); if (T.inst >= 0 && Math.abs(T.im.determinant()) < 1e-12) continue; const p = new Float32Array(T.points.length * 3), mid = [0, 0, 0]; T.points.forEach((i, k) => { place(T, i, v); v.toArray(p, k * 3); mid[0] += v.x; mid[1] += v.y; mid[2] += v.z; }); const n = T.points.length, s = {p, mid: mid.map(a => a / n)}; if (s.mid[1] < level(s.mid[0], s.mid[2]) - 1.2 || Math.hypot(s.mid[0] - fox.position.x, s.mid[2] - fox.position.z) > 40) continue;   // put away where nobody looks
     
      s.shown = frustum.containsPoint(cam.set(...s.mid)); if (full) { const a = new THREE.Vector3(); if (T.m.isSkinnedMesh) { const e = T.m.skeleton.bones[0].matrixWorld.elements; s.yaw = Math.atan2(e[8], e[10]); } s.long = T.edges.map(([i, j]) => { place(T, i, a); return a.distanceTo(place(T, j, v)); }); const sum = s.long.reduce((a, b) => a + b, 0); if (sum < 1e-5) continue; s.sum = sum;
        s.cloud = new Float32Array(T.all.length * 3); T.all.forEach((i, k) => place(T, i, v).toArray(s.cloud, k * 3)); }
      T.track[f] = s;
    }
  };
  snap(); while (stage.step(DT)) snap(); const N = frames.length, found = [], at = f => +frames[f].t.toFixed(2), say = (kind, T, from, to, much, text, limb = '') => {   // one line for one animal or thing, with its worst part
    const old = found.find(o => o.kind === kind && o.of === T.family && o.from <= at(to) + .05 && o.to >= at(from) - .05), now = {kind, of: T.family, thing: T.name + (limb && ' ' + limb), from: at(from), to: at(to), much, text, long: T.long || 0}; if (!old) found.push(now); else if (much > old.much) Object.assign(old, now); };
  const live = things.filter(T => T.track.some(Boolean)), step = (T, f) => { const a = T.track[f - 1]?.p, b = T.track[f]?.p; if (!a || !b) return null; let d = 0; for (let k = 0; k < a.length; k += 3) d = Math.max(d, Math.hypot(b[k] - a[k], b[k + 1] - a[k + 1], b[k + 2] - a[k + 2])); return d; };
  for (const T of live) { T.steps = []; for (let f = 1; f < N; f++) T.steps[f] = step(T, f); const first = T.track.findIndex(Boolean), p0 = T.track[first].p; T.long = Math.max(...T.track.map(s => s ? Math.max(...[0, 1, 2].map(k => { let l = Infinity, h = -Infinity; for (let i = k; i < s.p.length; i += 3) { l = Math.min(l, s.p[i]); h = Math.max(h, s.p[i]); } return h - l; })) : 0)); T.still = !T.mine && !T.track.some(s => { if (s) for (let k = 0; k < p0.length; k++) if (Math.abs(s.p[k] - p0[k]) > .004) return true; return false; }); }

  { const long = new Map(); for (const T of live) long.set(T.family, Math.max(long.get(T.family) || 0, T.long)); for (const T of live) T.long = long.get(T.family); }   // a hoof counts as the animal

  // ---- size, and coming out of nothing
  for (const T of live) {
    const full = []; for (let f = 0; f < N; f += EVERY) if (T.track[f]?.sum) full.push(f); if (!full.length || T.still && full.length > N / EVERY - 2) continue; const sorted = full.map(f => T.track[f].sum).sort((a, b) => a - b), usual = sorted[Math.floor(sorted.length / 2)], ratio = full.map(f => T.track[f].sum / usual), lo = Math.min(...ratio), hi = Math.max(...ratio);
    if (!grow.has(T.name) && T.points.length > 3 && hi / lo > (T.m.isSkinnedMesh || T.mine ? 1.14 : 1.05)) { const off = full.filter((f, k) => Math.abs(ratio[k] - 1) > .03); say('size', T, off[0] ?? full[0], off.at(-1) ?? full.at(-1), hi / lo - 1, `is ${Math.round(lo * 100)} to ${Math.round(hi * 100)} % of its usual size`); }
    if (!T.mine) for (let f = 1; f < N; f++) { const a = T.track[f - 1], b = T.track[f]; if (!a === !b || !(a || b).shown) continue; const s = a || b, box = [0, 1, 2].map(k => { let l = Infinity, h = -Infinity; for (let i = k; i < s.p.length; i += 3) { l = Math.min(l, s.p[i]); h = Math.max(h, s.p[i]); } return h - l; }), long = Math.max(...box); if (long > .05) say('pop', T, f, f, long, `${b ? 'appears' : 'vanishes'} from one picture to the next, ${cm(long)} long`); }
  }
  function cm(d) { return d >= 1 ? d.toFixed(1) + ' m' : (d * 100).toFixed(d < .1 ? 1 : 0) + ' cm'; }

  /** Which limb of an animal moved the most in picture f. */
  const limb = (T, f) => { if (!T.m.isSkinnedMesh) return ''; const a = T.track[f - 1].p, b = T.track[f].p, S = T.m.geometry.attributes; let far = -1, i = 0; T.points.forEach((q, k) => { const d = Math.hypot(...[0, 1, 2].map(e => b[k * 3 + e] - a[k * 3 + e])); if (d > far) { far = d; i = q; } }); let best = 0; for (let k = 1; k < 4; k++) if (S.skinWeight.getComponent(i, k) > S.skinWeight.getComponent(i, best)) best = k; return T.m.skeleton.bones[S.skinIndex.getComponent(i, best)].name; };
  // ---- jumps: one step far longer than those before and after it. A small flick of an ear may be that quick
  for (const T of live) if (!T.still) for (let f = 2; f < N - 1; f++) { const d = T.steps[f], a = T.steps[f - 1], b = T.steps[f + 1]; if (d > .035 && a !== null && b !== null && d > 3.5 * Math.max(a, b)) { const part = limb(T, f); if ((d > .12 || !/ear/i.test(part)) && (d > 1 && !grow.has(T.name) || !fly.has(T.name))) say('jump', T, f, f, d, `jumps ${cm(d)} in one picture`, part); } }

  // ---- what carries what: corners within 3 cm of each other, or of the ground, or of water
  const key = (x, y, z) => (Math.floor(x / CELL) * 73856093 ^ Math.floor(y / CELL) * 19349663 ^ Math.floor(z / CELL) * 83492791) | 0;
  /** The surface of a thing that does not bend, in its own space: every triangle, in each cell that it comes near. */
  const solid = T => { if (T.solid) return T.solid; const P = T.m.geometry.attributes.position, I = T.m.geometry.index, n = (I ? I.count : P.count) / 3, s = new THREE.Vector3(); ready(T); m4.copy(T.m.matrixWorld); if (T.inst >= 0) m4.multiply(T.im); const k = 1 / Math.max(1e-6, m4.getMaxScaleOnAxis()), C = CELL * k, R = TOUCH * k, cells = new Map(), box = new THREE.Box3(), list = []; const c = q => Math.floor(q / C);
    for (let t = 0; t < n; t++) { const tr = new THREE.Triangle(...[0, 1, 2].map(e => new THREE.Vector3().fromBufferAttribute(P, I ? I.getX(t * 3 + e) : t * 3 + e))); box.setFromPoints([tr.a, tr.b, tr.c]).expandByScalar(R); box.getSize(s); if (s.x * s.y * s.z / C ** 3 > 4000) { list.push(tr); continue; } for (let x = c(box.min.x); x <= c(box.max.x); x++) for (let y = c(box.min.y); y <= c(box.max.y); y++) for (let z = c(box.min.z); z <= c(box.max.z); z++) { const q = x + ',' + y + ',' + z; let l = cells.get(q); if (!l) cells.set(q, l = []); l.push(tr); } }
    const near = new THREE.Vector3(); return T.solid = {touches(p) { for (const l of [cells.get(c(p.x) + ',' + c(p.y) + ',' + c(p.z)), list]) if (l) for (const t of l) { t.closestPointToPoint(p, near); if (near.distanceToSquared(p) < R * R) return true; } return false; }}; };
  const bends = T => T.m.isSkinnedMesh || T.m.geometry.attributes.position.version > T.from, inverse = new Map();
  const touching = (A, B, f) => { const a = A.track[f], b = B.track[f]; for (const s of [a, b]) if (!s.lo) bounds(s); for (let k = 0; k < 3; k++) if (a.lo[k] - TOUCH > b.hi[k] || b.lo[k] - TOUCH > a.hi[k]) return false;
    if (!bends(B) && B.still) { const inv = inverse.get(B) || (() => { ready(B); const w = B.m.matrixWorld.clone(); if (B.inst >= 0) w.multiply(B.im); w.invert(); inverse.set(B, w); return w; })(), S = solid(B); for (let k = 0; k < a.cloud.length; k += 3) if (S.touches(v.fromArray(a.cloud, k).applyMatrix4(inv))) return true; return false; }
    if (!bends(A) && A.still) return touching(B, A, f); const [few, many] = a.cloud.length < b.cloud.length ? [a, b] : [b, a]; many.grid ||= (() => { const g = new Map(); for (let k = 0; k < many.cloud.length; k += 3) { const q = key(many.cloud[k], many.cloud[k + 1], many.cloud[k + 2]); let l = g.get(q); if (!l) g.set(q, l = []); l.push(k); } return g; })();
    const M = many.cloud, R = .042; for (let k = 0; k < few.cloud.length; k += 3) { const x = few.cloud[k], y = few.cloud[k + 1], z = few.cloud[k + 2]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const g = many.grid.get(key(x + i * CELL, y + j * CELL, z + l * CELL)); if (g) for (const q of g) if (Math.hypot(M[q] - x, M[q + 1] - y, M[q + 2] - z) < R) return true; } } return false; };
  const bounds = s => { s.lo = [Infinity, Infinity, Infinity]; s.hi = [-Infinity, -Infinity, -Infinity]; for (let k = 0; k < s.cloud.length; k++) { const a = k % 3; s.lo[a] = Math.min(s.lo[a], s.cloud[k]); s.hi[a] = Math.max(s.hi[a], s.cloud[k]); } }, grounded = s => { for (let k = 0; k < s.cloud.length; k += 3) if (s.cloud[k + 1] < level(s.cloud[k], s.cloud[k + 2]) + .05) return true; return false; };
  const moving = live.filter(T => !T.still), still = live.filter(T => T.still), up = new Map(moving.map(T => [T, []]));
  /** Does something of the forest itself, which does not belong to the scene, carry it in picture f? */
  let forest = null; const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), carried = (T, f) => { const c = T.track[f]?.cloud; if (!c) return false; if (!forest) { forest = []; F.scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || /detail|grass|backdrop|shade/.test(m.name) || known.has(m) || !seen(m) || !m.geometry.attributes.position) return; for (let p = m; p; p = p.parent) if (p === stage.group || p === fox) return; if (new THREE.Box3().setFromObject(m).distanceToPoint(fox.position) < 6) forest.push(m); }); }
    const low = []; for (let k = 0; k < c.length; k += 3) low.push(k); low.sort((a, b) => c[a + 1] - c[b + 1]); ray.far = .175; return low.slice(0, 40).filter((_, i) => i % 5 === 0).some(k => { ray.set(v.set(c[k], c[k + 1] + .14, c[k + 2]), down); return ray.intersectObjects(forest, false).length > 0; }); };
  for (let f = 0; f < N; f += EVERY) {
    const here = moving.filter(T => T.track[f]?.cloud && (T.mine || T.inst < 0 || T.long > .045)), root = new Map(here.map(T => [T, T])), top = T => { while (root.get(T) !== T) T = root.get(T); return T; }, held = new Set(), first = here.find(T => T.mine); for (const T of here) if (T.mine) root.set(top(T), top(first));
    for (const T of here) if (grounded(T.track[f]) || still.some(S => S.track[f]?.cloud && touching(T, S, f))) held.add(T);
    here.forEach((A, i) => { for (const B of here.slice(i + 1)) if (top(A) !== top(B) && touching(A, B, f)) root.set(top(A), top(B)); }); const ok = new Set([...held].map(top)); for (const T of here) if (!ok.has(top(T)) && T.long > .06 && !fly.has(T.name) && !light.has(T.name) && carried(T, f)) ok.add(top(T)); for (const T of here) if (!ok.has(top(T))) up.get(T)[f / EVERY] = true;
    if (f % 60 === 0) await new Promise(r => setTimeout(r));
  }
  // what never moves at all: does it stand on something? A tree of the forest may hold it, which this cannot see
  { const here = still.filter(T => T.track[0]?.cloud), ok = new Set(here.filter(T => grounded(T.track[0]))); for (let more = true; more;) { more = false; for (const T of here) if (!ok.has(T) && [...ok, ...moving.filter(S => S.mine && S.track[0]?.cloud)].some(S => touching(T, S, 0))) { ok.add(T); more = true; } } for (const T of here) if (!ok.has(T) && !carried(T, 0)) say('stands', T, 0, N - 1, 0, 'stands still in the air; does a tree of the forest hold it?'); }
  // ---- in the air: does it fall as things do? Height over time gives the pull; 9.8 is ours, the game uses 9.4
  const pull = (T, a, b) => { let n = 0, S = [0, 0, 0, 0, 0], Y = [0, 0, 0]; const m = (a + b) / 2; for (let f = a; f <= b; f++) { const y = T.track[f]?.mid[1]; if (y === undefined) continue; const t = (f - m) * DT; let q = 1; for (let k = 0; k < 5; k++) { S[k] += q; if (k < 3) Y[k] += q * y; q *= t; } n++; } const D = S[0] * (S[2] * S[4] - S[3] ** 2) - S[1] * (S[1] * S[4] - S[2] * S[3]) + S[2] * (S[1] * S[3] - S[2] ** 2); return n < 5 ? null : -2 * (S[0] * (S[2] * Y[2] - Y[1] * S[3]) - S[1] * (S[1] * Y[2] - Y[1] * S[2]) + Y[0] * (S[1] * S[3] - S[2] ** 2)) / D; };
  const told = new Set(); for (const [T, list] of up) {
    if (fly.has(T.name) || T.mine && told.has('Fuchs')) continue; if (T.mine) told.add('Fuchs');
    for (let i = 0; i * EVERY < N; i++) { if (!list[i]) continue; const i0 = i; while (list[i + 1]) i++; const a = i0 * EVERY, b = Math.min(N - 1, i * EVERY), long = (b - a) * DT; if (long < .14) continue; const g = pull(T, a, b), p = T.track, ya = p[a].mid, yb = p[b].mid; let path = 0, hi = -Infinity, lo = Infinity; for (let f = a; f <= b; f++) { if (!p[f]) continue; hi = Math.max(hi, p[f].mid[1]); lo = Math.min(lo, p[f].mid[1]); if (p[f - 1] && f > a) path += Math.hypot(...p[f].mid.map((q, k) => q - p[f - 1].mid[k])); }
      let under = Infinity; for (let f = a; f <= b; f += EVERY) { const c = p[f]?.cloud; if (c) for (let k = 0; k < c.length; k += 3) under = Math.min(under, c[k + 1] - level(c[k], c[k + 2])); } const where = `for ${long.toFixed(1)} s, at least ${cm(Math.max(0, under))} above the ground`; if (light.has(T.name)) continue;
      if (g === null) continue; if (hi - lo < .03 && path < .05 || long > .4 && g < 1) say('hangs', T, a, b, long, `${path < .05 ? 'hangs' : 'moves about'} in the air, held by nothing, ${where}`);
      else if (g < 6) say('slow', T, a, b, (9.4 - g) * long, `is in the air ${where}, but nothing pulls it down as it should (${g.toFixed(1)} instead of 9.4 m/s²)`);
      else if (g > 14) say('fast', T, a, b, (g - 9.4) * long, `drops too hard ${where} (${g.toFixed(1)} instead of 9.4 m/s²)`); }
  }

  // ---- feet: while one stands, it stays where it is. Turning on the spot is told apart from sliding along
  for (const T of moving) if (T.m.isSkinnedMesh) {
    const S = T.m.geometry.attributes, feet = []; T.m.skeleton.bones.forEach((b, n) => { if (!/leg|foot|hoof|paw|toe/i.test(b.name)) return; const own = []; T.all.forEach((i, k) => { for (let e = 0; e < 4; e++) if (S.skinIndex.getComponent(i, e) === n && S.skinWeight.getComponent(i, e) > .6) own.push([S.position.getY(i), k]); }); if (own.length > 5) feet.push({name: b.name, sole: own.sort((a, b) => a[0] - b[0]).slice(0, Math.max(3, own.length >> 3)).map(o => o[1])}); });
    for (const foot of feet) { let run = null, worst = null, turned = 0; const done = () => { if (run && run.slide > (worst?.slide || .04)) worst = run; run = null; };
      for (let f = 0; f < N; f += EVERY) { const s = T.track[f]; if (!s?.cloud || frames[f].over) { done(); continue; } const p = [0, 1, 2].map(k => foot.sole.reduce((a, i) => a + s.cloud[i * 3 + k], 0) / foot.sole.length); if (Math.min(...foot.sole.map(i => s.cloud[i * 3 + 1])) > level(p[0], p[2]) + .02) { done(); continue; }
        if (run) { const c = Math.cos(s.yaw - run.yaw), q = Math.sin(s.yaw - run.yaw), x = run.p[0] - run.mid[0], z = run.p[2] - run.mid[2], gx = s.mid[0] + x * c + z * q, gz = s.mid[2] - x * q + z * c, all = Math.hypot(p[0] - run.p[0], p[2] - run.p[2]), bend = Math.abs(s.yaw - run.yaw) > .02 && Math.hypot(p[0] - gx, p[2] - gz) < all; if (bend) turned += all; else if (all > .0015) run.slide += all; run.to = f; } else run = {slide: 0, from: f, to: f}; run.p = p; run.mid = s.mid; run.yaw = s.yaw; } done();
      if (worst) say('slide', T, worst.from, worst.to, worst.slide, `slides ${cm(worst.slide)} over the ground while it stands on it`, foot.name); if (turned > .15) say('turn', T, 0, N - 1, turned, `is dragged ${cm(turned)} round while the body turns on the spot, without being lifted`, foot.name); }
  }

  // ---- how the time is spent
  let quiet = 0, best = [0, 0]; for (let f = 1; f < N && !frames[f].over; f++) { const d = Math.max(0, ...moving.map(T => T.track[f]?.shown ? T.steps[f] || 0 : 0)); quiet = d / DT < .08 ? quiet + 1 : 0; if (quiet > best[0]) best = [quiet, f]; } if (best[0] * DT > 1) say('quiet', {name: 'everything', family: 0}, best[1] - best[0], best[1], best[0] * DT, `stands still for ${(best[0] * DT).toFixed(1)} s`);
  return {found: found.map(({of, ...f}) => f), walked: stage.walked, over: stage.over, still: still.length, moving: [...new Set(moving.map(T => T.name))]};
};
