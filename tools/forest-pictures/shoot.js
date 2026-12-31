/* Runs inside the page, in either version of the forest: the list of places and one picture of each. compare.cjs loads it. */
const near = (a, b, r) => Math.hypot(a.x - b.x, a.z - b.z) < r;

/** Every place worth a picture in this version: {id, x, z (where Fuchs stands), main (one of the few for a quick look)}. The first of two places close together stays. */
export async function places() {
  const L = await import('/js/friends/world/big/layout.js'), F = preview.forest, list = [], add = (id, x, z, r, main = false) => { const p = {id, x: +x.toFixed(1), z: +z.toFixed(1), main}; if (!list.some(q => near(p, q, r))) list.push(p); };
  add('den', 1.5, -1, 0, true);
  for (const [id, f] of Object.entries({...L.FRIENDS, ...L.NEIGHBOURS, ...L.EXTRAS})) add(id, f.at[0] + 1.5, f.at[1] + 5.5, 2, true);   // not so near that the camera comes in close
  for (const p of L.POOLS) add('water-' + p.id, p.x, p.z + p.rz + 1.5, 3, true);
  for (const p of ['falls', 'cave', 'swamp', 'meadow']) { const s = L.SITES.find(q => q.id === p); if (s) add(p, s.x, s.z, 3, true); }
  for (const w of L.WONDERS) add(`${w.kind}-${w.id.replace(/\D+/, '')}`, w.x + 1, w.z + 2.6, 4);
  for (const [kind, s] of Object.entries(F.secrets?.of || {})) if (kind !== 'puddle') { const p = s.places[0], at = p.stand || p; add('secret-' + kind, at.x + 1.2, at.z + 1.6, 4); }
  // the wood in between: a net of points, wherever nothing else is near
  for (let z = -96; z <= 96; z += 24) for (let x = -108; x <= 108; x += 24) add(`wood ${x},${z}`, x, z, 15);
  return list;
}

/** Fuchs stands at p, the forest runs for a moment, a picture. The same version gives the same picture every time. */
export async function shoot(p, {t, rain, quality = .92}) {
  const F = preview.forest; F.weather(!!rain, true, true); F.timeOfDay(t, true);
  F.teleport(p.x, p.z);
  for (let i = 0; i < 10; i++) tick(.1);
  // pictures and models that are asked for only here
  for (let n = -1, now = loads(); n !== now;) { n = now; await rest(40); now = loads(); }
  tick(.05); F.redrawShadows?.(); tick(.05); preview.draw();
  const {calls, triangles} = preview.renderer.info.render, jpg = preview.renderer.domElement.toDataURL('image/jpeg', quality);
  return {jpg, calls, triangles, at: F.position};
}
const loads = () => performance.getEntriesByType('resource').length, rest = ms => new Promise(r => setTimeout(r, ms));
/** One step without drawing. */
function tick(dt) { const {forest, weather, keys, stick} = preview; clock.now += dt * 1000; weather.step(dt); clock.time += dt; forest.update(dt, clock.time, {keys, stick}); }
