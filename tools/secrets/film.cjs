#!/usr/bin/env node
/* A film strip of one of the little secrets, to look at before anybody else does: above each moment as the child sees it,
   below the same moment from close by and from the side, where a paw that holds nothing or a leg that bends wrongly shows.
     python3 -m http.server 8765            (in the repository, in another terminal)
     node tools/secrets/film.cjs <kind> [place=0] [seconds=30] [out=/tmp/<kind>.jpg] [every=.6] [begin=0] [end=30] [on=name,name] [side=35]
   `every`: seconds between two pictures; for a jump or a grip take every=.05 with begin and end. `on`: the close picture looks at
   these things only (`fox` is Fuchs). `side`: how many degrees round from the child's view it stands. More options: stage.cjs. */
const fs = require('node:fs'), {read, open} = require('./stage.cjs'), scene = read(process.argv.slice(2)), {opt} = scene;
if (!scene.kind) { console.error('node tools/secrets/film.cjs <kind> [place] [seconds] [every=.6] …'); process.exit(2); }
(async () => {
  const {page, browser} = await open(scene, '900x626'), film = await page.evaluate(async ({opt, seconds}) => {
    if (!stage.start()) return null; for (let n = -1, now = 0; n < now;) { n = now; await new Promise(r => setTimeout(r, 500)); now = performance.getEntriesByType('resource').length; }   // until its pictures have come
    const {THREE, F, fox} = stage, {renderer} = preview, every = +(opt.every || .6), begin = +(opt.begin || 0), end = Math.min(seconds, +(opt.end || seconds)), DT = 1 / 60, shots = [], W = 440, H = Math.round(W * innerHeight / innerWidth), near = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, .02, 200), box = new THREE.Box3(), one = new THREE.Box3(), mid = new THREE.Vector3(), size = new THREE.Vector3(), way = new THREE.Vector3(), only = opt.on?.split(',');
    // what has moved since the scene began is what the close picture looks at, with Fuchs
    const first = new Map(), seen = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }, moves = () => { const list = only?.includes('fox') || !only ? [fox] : []; stage.group.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !seen(m)) return; if (only) { if (only.includes(m.name.trim())) list.push(m); return; } const key = m.matrixWorld.elements.map(v => v.toFixed(3)).join(); if (!first.has(m)) first.set(m, key); else if (first.get(m) !== key || m.isSkinnedMesh) list.push(m); }); return list; };
    const take = camera => { renderer.render(F.scene, camera); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0, W, H); return c; };
    F.scene.updateMatrixWorld(true); moves(); let next = begin, on = true;
    while (on && stage.t <= end) {
      if (stage.t >= next - 1e-6) { next += every; renderer.shadowMap.needsUpdate = true; F.scene.updateMatrixWorld(true); const far = take(F.camera); box.makeEmpty();
        for (const o of moves()) { if (o === fox) { mid.setFromMatrixPosition(fox.matrixWorld); box.expandByPoint(mid.clone().add(new THREE.Vector3(-.3, 0, -.3))).expandByPoint(mid.add(new THREE.Vector3(.3, 1, .3))); } else { const has = o.isSkinnedMesh ? o : o.geometry; has.computeBoundingBox(); one.copy(has.boundingBox).applyMatrix4(o.matrixWorld); if (only || one.distanceToPoint(fox.position) < 1.5 && one.getSize(size).length() < 3) box.union(one); } }
        box.getCenter(mid); const r = Math.max(.18, box.getSize(size).length() / 2); way.subVectors(F.camera.position, mid); way.y = 0; way.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), +(opt.side || 35) * Math.PI / 180); near.position.copy(mid).addScaledVector(way, r / Math.sin(near.fov * Math.PI / 360) * 1.05); near.position.y += r * .45; near.lookAt(mid); near.near = near.position.distanceTo(mid) - r * 1.05; near.updateProjectionMatrix();   // what stands in front of it is cut away
        near.updateMatrixWorld(); shots.push({t: stage.t, far, near: take(near)}); await new Promise(r => setTimeout(r)); }
      on = stage.step(DT);
    }
    const cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(shots.length * 1.4)))), rows = Math.ceil(shots.length / cols), sheet = document.createElement('canvas'), gap = 6; sheet.width = cols * (W + gap) + gap; sheet.height = rows * (2 * H + 3 * gap) + gap; const d = sheet.getContext('2d'); d.fillStyle = '#26190f'; d.fillRect(0, 0, sheet.width, sheet.height); d.font = 'bold 20px sans-serif';
    shots.forEach((s, i) => { const x = gap + i % cols * (W + gap), y = gap + Math.floor(i / cols) * (2 * H + 3 * gap); d.drawImage(s.far, x, y); d.drawImage(s.near, x, y + H + 2); d.fillStyle = '#000a'; d.fillRect(x, y, 78, 28); d.fillStyle = '#fff'; d.fillText(s.t.toFixed(2) + ' s', x + 7, y + 21); });
    return {jpg: sheet.toDataURL('image/jpeg', .86).split(',')[1], shots: shots.length, over: stage.over, walked: stage.walked};
  }, {opt, seconds: scene.seconds});
  await browser.close(); if (!film) { console.error('Fuchs never began: is something in the way, or is there nothing to do there now?'); process.exit(1); }
  const out = opt.out || `/tmp/${scene.kind}.jpg`; fs.writeFileSync(out, Buffer.from(film.jpg, 'base64')); console.log(`${out}: ${film.shots} moments; ` + (film.over ? `the scene lasts ${film.over.toFixed(1)} s` : 'the scene was not over yet'));
})();
