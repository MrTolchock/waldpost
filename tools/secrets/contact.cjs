#!/usr/bin/env node
/* Does Fuchs, or an animal, pass through anything during one of the little secrets? Plays it in the forest of
   tests/forest-preview.html, frame by frame, and measures how deep the skin of the one who moves lies inside the things
   round it. Fur is left out: it gives way.
     python3 -m http.server 8765            (in the repository, in another terminal)
     node tools/secrets/contact.cjs <kind> <place> <seconds> [who=fox] [against=name,name] [from=x,z] [again=seconds between further taps] [bring=what the well's bucket brings]
   Prints for each part of the body and each thing: the deepest point (cm), when, and where. */
const {chromium} = require('playwright');
const [kind, place = '0', seconds = '8', ...rest] = process.argv.slice(2), opt = Object.fromEntries(rest.map(r => r.split('=')));
(async () => {
  const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), page = await browser.newPage({viewport: {width: 320, height: 240}});
  page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await page.goto('http://localhost:8765/tests/forest-preview.html?still=1&t=.4#' + (opt.from || '58,91')); await page.waitForFunction('window.ready', null, {timeout: 120000});
  const found = await page.evaluate(({kind, place, seconds, opt}) => {
    const {forest: F, THREE, keys, stick} = preview, p = F.secrets.of[kind].places[place], s = p.stand || p, [x, z] = opt.from ? opt.from.split(',').map(Number) : [s.x + 1.6, s.z + 1.6], out = {}, v = new THREE.Vector3(), q = new THREE.Vector3(), near = new THREE.Vector3(), tri = new THREE.Triangle(), DT = 1 / 40;
    F.teleport(x, z); let time = preview.time || 100; const tick = () => { time += DT; F.update(DT, time, {keys, stick}); }; for (let i = 0; i < 20; i++) tick();
    const group = F.scene.getObjectByName(F.secrets.of[kind].group.name) || F.secrets.of[kind].group, whole = o => { let n = o; while (n.parent && n.parent !== group) n = n.parent; return n; };
    const skins = o => { const l = []; o.traverse(m => { if (m.isMesh && !/^(pelt|coat)$|shade/.test(m.name)) l.push(m); }); return l; };
    const who = opt.who && opt.who !== 'fox' ? skins(group.getObjectByName(opt.who)) : skins(F.scene.getObjectByName('fox')), mine = new Set(who);
    // the things: their triangles, sorted into columns of 10 cm so that a point asks only those above and below it
    const things = skins(group).filter(m => !mine.has(m) && !m.isInstancedMesh && (!opt.against || opt.against.split(',').includes(m.name)) && (opt.against || !(opt.who ? 0 : m.geometry.attributes.hair))).map(m => { const P = m.geometry.attributes.position, I = m.geometry.index, n = (I ? I.count : P.count) / 3, cols = new Map(), C = .1, box = new THREE.Box3().setFromBufferAttribute(P); for (let t = 0; t < n; t++) { const w = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(P, I ? I.getX(t * 3 + k) : t * 3 + k)), x0 = Math.floor(Math.min(...w.map(a => a.x)) / C), x1 = Math.floor(Math.max(...w.map(a => a.x)) / C), z0 = Math.floor(Math.min(...w.map(a => a.z)) / C), z1 = Math.floor(Math.max(...w.map(a => a.z)) / C); for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const key = i + ',' + j; if (!cols.has(key)) cols.set(key, []); cols.get(key).push(w); } } return {m, box, at: (x, z) => cols.get(Math.floor(x / C) + ',' + Math.floor(z / C)) || []}; });
    /** How deep the point (in the thing's own space) lies in it, 0 outside: how often the way up goes out more than in, and the way down too, for twigs are open at their ends. Which way round the triangles run does not matter. */
    const depth = (T, a) => { if (!T.box.containsPoint(a)) return 0; let wind = 0, below = 0; const list = T.at(a.x, a.z); for (const [A, B, C] of list) { const d = (B.x - A.x) * (C.z - A.z) - (C.x - A.x) * (B.z - A.z); if (Math.abs(d) < 1e-12) continue; const u = ((a.x - A.x) * (C.z - A.z) - (C.x - A.x) * (a.z - A.z)) / d, w = ((B.x - A.x) * (a.z - A.z) - (a.x - A.x) * (B.z - A.z)) / d; if (u < 0 || w < 0 || u + w > 1) continue; if (A.y + (B.y - A.y) * u + (C.y - A.y) * w > a.y) wind += d < 0 ? 1 : -1; else below += d < 0 ? -1 : 1; } if (!wind || !below || wind * below < 0) return 0; let best = 9; for (const t of list) { tri.set(...t); tri.closestPointToPoint(a, near); best = Math.min(best, near.distanceTo(a)); } return best; };
    const inv = new THREE.Matrix4(), M = new THREE.Matrix4(); F.secrets.of[kind].bring?.(opt.bring || 'nothing'); F.tapSecret(kind, place); let next = +opt.again || 0, began = null;
    for (let t = 0; t < seconds; t += DT) {
      tick(); if (!F.fox.doing && !began) { continue; } began ??= t; if (opt.again && t - began > next) { F.secrets.again(kind); next += +opt.again; }
      if (Math.round(t / DT) % 2) continue; F.scene.updateMatrixWorld(true);
      for (const m of who) { let on = true; for (let o = m; o; o = o.parent) on &&= o.visible; if (!on) continue; const P = m.geometry.attributes.position; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
        for (const T of things) { M.multiplyMatrices(inv.copy(T.m.matrixWorld).invert(), m.matrixWorld); if (!m.isSkinnedMesh) { q.copy(m.geometry.boundingSphere.center).applyMatrix4(M); if (T.box.distanceToPoint(q) > m.geometry.boundingSphere.radius * M.getMaxScaleOnAxis()) continue; }
          for (let i = 0; i < P.count; i++) { m.getVertexPosition(i, v).applyMatrix4(M); const d = depth(T, v); if (d > .004) { const key = (m.name || m.parent.name) + ' in ' + T.m.name, o = out[key] ||= {cm: 0, frames: new Set()}; o.frames.add(Math.round((t - began) * 10) / 10); if (d * 100 > o.cm) { v.applyMatrix4(T.m.matrixWorld); o.cm = d * 100; o.t = t - began; o.at = [v.x, v.y - F.secrets.of[kind].group.position.y, v.z]; } } } } }
    }
    return Object.entries(out).map(([k, o]) => ({key: k, cm: +o.cm.toFixed(1), at: o.at.map(n => +n.toFixed(2)), t: +o.t.toFixed(1), from: Math.min(...o.frames), to: Math.max(...o.frames), n: o.frames.size}));
  }, {kind, place: +place, seconds: +seconds, opt});
  for (const f of found.sort((a, b) => b.cm - a.cm)) console.log(String(f.cm).padStart(5) + ' cm', f.key.padEnd(44), `deepest at ${f.t} s, ${f.at.join(' ')}; between ${f.from} and ${f.to} s, ${f.n}×`);
  if (!found.length) console.log('nothing passes through anything'); await browser.close();
})();
