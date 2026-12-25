/* The spring on the snowy mountain (layout STREAMS `spring`): it comes out of a cleft in a stone, drops into a small
   basin and runs down as a thread of water that grows into the brook of the waterfall. The water itself is drawn with
   the tiles (tiles.js, water.js) and its fold in the hill is part of the ground (terrain.js). Here: the stone round the
   cleft, the wet gravel the water runs over, the pebbles it has washed free, and what flowers beside it below the snow. */
import {THREE} from '../../../scene/materials.js';
import {TAU, fbm, lerp, rng, sstep} from '../noise.js';
import {Buffer, templates} from '../tiles.js';
import {reach} from '../textures.js';
import {ATLAS} from './atlas.js';
import {blockGeometry, rockPile} from './front-rock.js';
import {stony} from './tiles.js';

export function springSteps(look, world, group) {
  const T = world.terrain, s = T.streams.find(q => q.def.grow), M = look.M, R = rng(7741);
  /** A place beside the water: sample `k`, `off` metres from its middle (left of the current is positive). */
  const beside = (k, off) => { const p = s.samples[k], q = s.samples[Math.min(s.N, k + 1)], o = s.samples[Math.max(0, k - 1)], dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz) || 1; return [p.x + dz / l * off, p.z - dx / l * off]; };
  /** Just over the drawn ground, also between two points of the bed. */
  const over = (x, z) => { const e = .1, y = T.surface(x, z); return Math.max(y, (T.surface(x + e, z) + T.surface(x - e, z)) / 2, (T.surface(x, z + e) + T.surface(x, z - e)) / 2) + .025; };
  const onWay = (x, z) => { const pa = T.pathAt(x, z); return pa.d < pa.w / 2 + .1 || T.onCrossing(x, z); };
  return [function* () {
    // the stone: two blocks beside the cleft, one across them, broken pieces at their feet
    const pile = rockPile(T), y = s.level[0], turn = Math.atan2(s.samples[3].x - s.samples[0].x, s.samples[3].z - s.samples[0].z), c = Math.cos(turn), n = Math.sin(turn);
    const put = (across, out, up, sx, sy, sz, ry, tilt, wet) => { const x = s.samples[0].x + across * c + out * n, z = s.samples[0].z - across * n + out * c; pile.add(blockGeometry(R, sx, sy, sz), x, up ? y + up : T.surface(x, z) - sy * .42, z, turn + ry, tilt, wet, -.05); };
    put(-.68, -.25, 0, .8, 1.45, 1.2, .3, .08, .6); put(.7, -.3, 0, .85, 1.35, 1.25, -.35, -.1, .6); put(.03, -.55, .62, 1.85, .7, 1.3, .1, -.06, .4);
    put(-1.35, -.2, 0, .85, .75, .95, .9, .14, .2); put(1.4, -.2, 0, .8, .85, .9, -.7, -.16, .2); put(-.52, .8, 0, .42, .4, .45, .5, .1, .9); put(.5, 1.05, 0, .34, .34, .36, 1.1, 0, .9);
    group.add(pile.mesh(look, 'spring stone'));
    // the dark of the cleft
    const dark = new THREE.Mesh(new THREE.CircleGeometry(.6, 18).rotateY(turn).translate(s.samples[0].x - n * .1, y + .35, s.samples[0].z - c * .1), new THREE.MeshBasicMaterial({color: '#0b1216'})); dark.name = 'spring cleft'; group.add(dark);
    yield;
    // the bed: wet gravel that thins out into the snow or the grass
    const P = [], C = [], I = [], W = 11, HALF = 5;
    for (let k = 0; k <= s.N; k++) {
      const m = k * .2, hw = s.width(k) / 2, wide = lerp(.6, .42, s.young(k)) + .5 * sstep(6, 3, k), snowy = T.snow(s.samples[k].x, s.samples[k].z);
      for (let q = 0; q < W; q++) {
        const side = q < HALF ? 1 : -1, ring = Math.abs(q - HALF), out = Math.max(0, ring - 1) / 4, rag = .35 + fbm(m * 1.7 + side * 9, 3.1) * 1.3, off = side * (ring ? hw + wide * rag * out : 0), [x, z] = beside(k, off), g = fbm(x * 5, z * 5), v = lerp(.2, .42, g) * (ring < 2 ? .85 : 1), cool = snowy * out * .12;
        P.push(x, over(x, z), z); C.push(v * 1.04, v * .98 + cool * .5, v * .88 + cool, (ring < 2 ? 1 : sstep(1, .1, out) * (1 - .3 * snowy)) * (T.onCrossing(x, z) ? 0 : 1));
        if (k && q) { const a = (k - 1) * W + q - 1; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
      }
      if (k % 40 === 39) yield;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
    M.springBed ||= reach(new THREE.MeshLambertMaterial({vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12}));
    const bed = new THREE.Mesh(g, M.springBed); bed.name = 'spring bed'; bed.receiveShadow = M.shadows; bed.renderOrder = 1.5; group.add(bed);
  }, function* () {
    const stones = new Buffer(), green = new Buffer(), t = templates(), tone = new THREE.Color();
    for (let k = 5; k <= s.N; k++) {
      const hw = s.width(k) / 2, young = s.young(k);
      for (let q = 0; q < 4; q++) { // pebbles: most at the water's edge, a few in it; now and then a bigger one
        const side = q % 2 ? 1 : -1, big = R() < .05, off = side * (big ? hw + .12 + R() * .15 : q > 2 && R() < .5 ? R() * hw : hw + (R() * R() - .12) * lerp(.5, .32, young)), [x, z] = beside(k, off), sc = big ? lerp(.17, .09, young) + R() * .08 : .035 + R() * R() * .09, v = .6 + R() * .5, warm = R() * .16 - .12;
        if (onWay(x, z)) continue; stones.add(big ? t.stone : t.pebble, {x, y: T.surface(x, z) + sc * .22, z, ry: R() * TAU, sx: sc * (1 + R() * .5), sy: sc * .75, sz: sc, c: tone.setRGB(v + warm * .5, v, v - warm)});
      }
      if (T.snow(s.samples[k].x, s.samples[k].z) < .02) for (const side of [-1, 1]) { // below the snow: grass that leans over the water, marsh marigolds in clumps
        if (R() < .35) continue; const [x, z] = beside(k, side * (hw + .22 + R() * .4)); if (onWay(x, z) || T.snow(x, z) > .02) continue;
        const y = T.surface(x, z) - .02, c = .82 + R() * .25;
        if (fbm(k * .13 + side * 5, 8) > .52) { for (let q = 0; q < 3; q++) { const sc = .7 + R() * .4; green.add(t.flower, {x: x + (R() - .5) * .4, y: y - .06, z: z + (R() - .5) * .4, ry: R() * TAU, sx: sc, sy: sc * .75, sz: sc, cell: ATLAS.buttercup, up: true}); } }
        else { const sc = .55 + R() * .45; green.add(t.grass, {x, y, z, ry: R() * TAU, sx: sc, sy: sc, sz: sc, cell: ATLAS.grass, up: true, c: tone.setRGB(c, c, c * .82)}); }
      }
      if (k % 30 === 29) yield;
    }
    const m = stony(new THREE.Mesh(stones.geometry(), M.rock)); m.name = 'spring pebbles'; m.receiveShadow = M.shadows; group.add(m);
    const q = green.geometry(); if (q) { const f = new THREE.Mesh(q, M.plants); f.name = 'spring plants'; f.receiveShadow = M.shadows; group.add(f); }
  }];
}
