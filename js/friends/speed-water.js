/* Development only: the ways «Wasser-Messung» (speed-test.js) draws the water and its mirror (world/big/mirror.js), to find
   out on the device which part of it takes the time. Pictures per second, standing still, each way beside the usual one. */
import {THREE} from '../scene/materials.js';
import {partOf} from './speed-parts.js';
import {shadowReach} from './world/textures.js';

/** [name, {on, off}] for each way; `off` may be called at any time and more than once. */
export function waterWays({scene, mirror}) {
  if (!mirror) return [];
  const trial = way => ({on() { mirror.trial = way; }, off() { mirror.trial = null; }});
  /** The mirror without some kinds of things. */
  const without = drop => trial({around(paint, layer) {
    const gone = []; scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite) && o.layers.isEnabled(layer) && drop(partOf(o))) { o.layers.disable(layer); gone.push(o); } });
    try { paint(); } finally { for (const o of gone) o.layers.enable(layer); }
  }});
  const flat = new THREE.MeshBasicMaterial({color: '#5c7a4a'});
  const hide = pick => { const gone = []; return {on() { scene.traverse(o => { if (o.isMesh && pick(partOf(o)) && o.visible) { o.visible = false; gone.push(o); } }); }, off() { for (const o of gone.splice(0)) o.visible = true; }}; };
  return [
    ['wie im Spiel', trial(null)],
    ['Spiegel steht still', trial({every: 0})],
    ['Spiegel in jedem 6. Bild', trial({every: 6})],
    ['Spiegel halb so breit', trial({wide: 320})],
    ['Spiegel leer', without(() => true)],
    ['Spiegel ohne ferne Bäume', without(k => k === 'far')],
    ['Spiegel ohne Blätter', without(k => k === 'leaf cards')],
    ['Spiegel ohne Boden', without(k => k === 'terrain')],
    ['Spiegel nur Formen', trial({around(paint) { scene.overrideMaterial = flat; try { paint(); } finally { scene.overrideMaterial = null; } }})],
    ['Spiegel ohne Schatten', trial({around(paint) { const {x, y} = shadowReach.value; shadowReach.value.set(.001, .002); try { paint(); } finally { shadowReach.value.set(x, y); } }})],
    ['ohne Wasser', hide(k => k === 'water')],
  ];
}
