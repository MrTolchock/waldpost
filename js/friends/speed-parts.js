/* Development only: «Genaue Messung» beside the Tempo-Test (speed-test.js): what one picture costs the graphics chip, and
   how much of that each kind of thing takes. A picture is drawn and one pixel of it read back, so the browser has to wait
   until the chip has finished: that measures the drawing itself, however fast the screen is. Each thing is then left out
   in turn, always beside a full picture drawn just before, and the difference is its share. */
import {THREE} from '../scene/materials.js';

/** The kind of thing an object of the forest belongs to. */
export function partOf(o) {
  const n = o.name || '', m = Array.isArray(o.material) ? o.material[0] : o.material;
  if (/^(foliage|near grass|near flowers|leaf cards|home canopy|trunks|terrain|far|rocks|landmark rocks|coat|sky|backdrop hills|horizon|pollen|light shafts|cast shadow|christmas tree|mountain|snowfield|panorama|pines and posts|front rock|front blocks|cave portal|ivy|ledge plants)$/.test(n)) return n;
  if (n === 'water' || n === 'waterfall') return n;
  if (/mist/.test(n)) return 'mist';
  for (let p = o; p; p = p.parent) if (/^secret |^boat (wash|on the water)$/.test(p.name)) return 'little secrets';
  if (o.parent?.isCamera && m.depthTest === false) return 'vignette';
  if (o.isSkinnedMesh || o.isInstancedMesh && /^mesh_/.test(n) || /Standard|Physical/.test(m.type)) return 'friends';
  if (/decal/.test(n)) return 'decals';
  if (o.isPoints) return 'points';
  if (o.isSprite) return 'sprites';
  return m.transparent ? 'other clear things' : 'other solid things';
}
/** What a thing is called itself, or else what it belongs to. */
const nameOf = o => { for (let p = o; p?.parent; p = p.parent) if (p.name) return p.name; return 'unnamed ' + (o.material.type || o.type); };
const median = list => [...list].sort((a, b) => a - b)[list.length >> 1];

/** Measures the picture as it stands now. `rest()` lets the page breathe between two parts; `stopped()` ends it early. */
export async function measureParts({renderer, scene, camera, mirror, rest, stopped}) {
  const gl = renderer.getContext(), pixel = new Uint8Array(4), size = renderer.getSize(new THREE.Vector2()), ratio = renderer.getPixelRatio();
  const draw = (target = null) => { const t = performance.now(); renderer.setRenderTarget(target); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); renderer.setRenderTarget(null); return performance.now() - t; };
  const mean = (n, target) => { let sum = 0; for (let i = 0; i < n; i++) sum += draw(target); return sum / n; };
  // The clock of a phone counts whole milliseconds, so several pictures in a row are timed together, three times over.
  async function share(change) {
    // (one picture is drawn first and not counted: it waits for what the page itself was still drawing)
    const with_ = [], without = [];
    for (let i = 0; i < 3 && !stopped(); i++) { draw(); with_.push(mean(2)); const undo = change(); draw(); without.push(mean(2)); undo(); draw(); await rest(); }
    return with_.length ? median(with_.map((v, i) => v - without[i])) : 0;
  }
  const parts = new Map(), meshes = [], view = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const outside = o => o.frustumCulled && !(o.isSprite ? view.intersectsSprite(o) : view.intersectsObject(o));   // three.js leaves these out by itself: nothing to measure
  scene.traverseVisible(o => { if (!(o.isMesh || o.isPoints || o.isSprite) || outside(o)) return; const k = partOf(o); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(o); if (o.isMesh) meshes.push(o); });
  await rest(); draw(); draw(); const full = median([mean(4), mean(4), mean(4)]), out = {full, parts: [], ways: []};
  const without = list => share(() => { const was = list.map(o => o.layers.mask); for (const o of list) o.layers.mask = 0; return () => list.forEach((o, i) => { o.layers.mask = was[i]; }); });
  for (const [name, list] of parts) {
    if (stopped()) break; const cost = await without(list); out.parts.push([name, cost]);
    // a mixed lot that takes more than a twentieth of the picture is taken apart once more, by name
    if (!/^(other|friends|points|sprites|little)/.test(name) || cost < full * .05) continue;
    const each = new Map(); for (const o of list) { const k = nameOf(o); if (!each.has(k)) each.set(k, []); each.get(k).push(o); }
    if (each.size > 1) for (const [k, some] of each) { if (stopped()) break; out.parts.push([`(${name}) ${k}`, await without(some)]); }
  }
  // other ways to draw the same picture
  const way = async (name, change) => { if (!stopped()) out.ways.push([name, full - await share(change)]); };
  draw(); if (mirror?.again?.()) { const t = []; for (let i = 0; i < 6; i++) { const t0 = performance.now(); mirror.again(); draw(); t.push(performance.now() - t0); } out.parts.push(['the mirrored wood (every second picture)', t.reduce((a, b) => a + b, 0) / t.length - full]); }
  await way('without sun shadows', () => { const l = meshes.filter(o => o.receiveShadow); for (const o of l) o.receiveShadow = false; return () => { for (const o of l) o.receiveShadow = true; }; });
  const plain = new Map(), basic = m => { if (!plain.has(m)) plain.set(m, new THREE.MeshBasicMaterial({map: m.map, alphaTest: m.alphaTest, side: m.side, vertexColors: m.vertexColors, transparent: m.transparent, depthWrite: m.depthWrite})); return plain.get(m); };
  await way('without any lighting', () => { const l = meshes.filter(o => o.material.isMeshLambertMaterial && o.name !== 'coat').map(o => [o, o.material]); for (const [o, m] of l) o.material = basic(m); return () => { for (const [o, m] of l) o.material = m; }; });
  for (const m of plain.values()) m.dispose();
  // plants without their cut-out edges: what it costs that the chip cannot know beforehand which pixels a leaf covers
  await way('plants as whole cards', () => { const l = [...new Set(meshes.map(o => o.material).filter(m => m.isMeshLambertMaterial && m.alphaTest))].map(m => [m, m.alphaTest]); for (const [m] of l) { m.alphaTest = 0; m.needsUpdate = true; } return () => { for (const [m, v] of l) { m.alphaTest = v; m.needsUpdate = true; } }; });
  await way('textures looked up more simply', () => {   // set on the chip itself: changing the texture would send every picture there again
    const ext = renderer.extensions.get('EXT_texture_filter_anisotropic'), l = ext ? [...new Set(meshes.map(o => o.material.map).filter(t => t && t.anisotropy > 1))].map(t => [renderer.properties.get(t).__webglTexture, t.anisotropy]).filter(([t]) => t) : [];
    const set = fine => { for (const [t, v] of l) { renderer.state.bindTexture(gl.TEXTURE_2D, t); gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, fine ? Math.min(v, renderer.capabilities.getMaxAnisotropy()) : 1); } };
    set(false); return () => set(true);
  });
  await way('nothing in the picture', () => { const l = meshes.concat([...parts.values()].flat().filter(o => !o.isMesh)).map(o => [o, o.layers.mask]); for (const [o] of l) o.layers.mask = 0; return () => { for (const [o, m] of l) o.layers.mask = m; }; });
  const sharp = k => () => { renderer.setPixelRatio(k); return () => renderer.setPixelRatio(ratio); };
  for (const k of [1.25, 1, .1]) await way(k === .1 ? 'almost no pixels (shapes only)' : 'sharpness ' + k, sharp(k));
  // the same picture into a texture, with and without smooth edges
  for (const samples of [4, 0]) { if (stopped()) break; const t = new THREE.WebGLRenderTarget(Math.floor(size.x * ratio), Math.floor(size.y * ratio), {samples, generateMipmaps: false}); draw(); t.isXRRenderTarget = true; t.texture.colorSpace = THREE.SRGBColorSpace; mean(2, t); out.ways.push([samples ? 'smooth edges on (texture)' : 'smooth edges off (texture)', median([mean(4, t), mean(4, t), mean(4, t)])]); t.dispose(); await rest(); }
  out.triangles = renderer.info.render.triangles; out.calls = renderer.info.render.calls; return out;
}
export function partsText(name, r) {
  const f = v => v.toFixed(1).padStart(5);
  return [`== ${name}: ${r.full.toFixed(1)} ms pro Bild, ${Math.round((r.triangles || 0) / 1000)}k Dreiecke`, ...[...r.parts].sort((a, b) => b[1] - a[1]).map(([n, v]) => `${f(v)}  ${n}`), '   Varianten (ms pro Bild):', ...r.ways.map(([n, v]) => `${f(v)}  ${n}`)].join('\n');
}
