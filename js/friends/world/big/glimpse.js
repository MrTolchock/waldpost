/* What of the cave's inside can be seen from outside, through its mouth: the first metres of the passage. As long as
   Fuchs is in the open, only that is drawn; the hall, its columns, moss and terraces (some 150,000 triangles) used to be
   sent to the graphics chip wherever the hill was in the picture, hidden behind the rock.
   Worked out once: from every cubic metre of the hollow, is there a free way up and out through the mouth? The triangles
   that lie there, or right beside such a place, come first in each mesh, and only so many are drawn. */
const NEAR = 13, STEEP = .12;   // the camera is always well above the mouth and looks down into it
const OUTSIDE = new Set(['cave roof', 'cave mouth', 'cave portal', 'ivy', 'cave blocks', 'cave rocks', 'cave roof plants', 'cave sky', 'cave well']);

export function* glimpse(group, world, {rock, sky}) {
  const T = world.terrain, C = world.layout.CAVE, z0 = C.z - C.open, y0 = T.ground(C.x, C.z), eyes = [], seen = new Map();
  for (let u = -2.4; u <= 2.4; u += .8) for (const h of [.2, 1, 1.9, 2.8]) eyes.push([C.x + u, y0 + h, z0]);
  const key = (i, j, k) => (i + 200) * 1e6 + (j + 200) * 1e3 + (k + 500);
  function open(i, j, k) {
    const id = key(i, j, k); let v = seen.get(id); if (v !== undefined) return v; const x = i + .5, y = j + .5, z = k + .5; v = z > z0 - 2;
    for (const [ex, ey, ez] of eyes) { if (v) break; const d = Math.hypot(ex - x, ey - y, ez - z); if (ey - y < STEEP * d) continue; const n = Math.ceil(d / .35); let free = true; for (let s = 0; s < n && free; s++) { const t = s / n; free = rock(x + (ex - x) * t, y + (ey - y) * t, z + (ez - z) * t) < .05; } v = free; }
    seen.set(id, v); return v;
  }
  const near = (x, y, z) => { if (Math.hypot(x - sky.x, z - sky.z) < 3.6 && y > y0 + 4) return true;   // the rim of the hole the daylight falls through
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) if (open(i + a, j + b, k + c)) return true; return false; };
  const list = [];
  for (const o of group.children) {
    if (!o.geometry || OUTSIDE.has(o.name)) continue; const g = o.geometry, p = g.attributes.position, was = g.index;
    if (!was) { let any = false; for (let i = 0; i < p.count && !any; i++) any = near(p.getX(i), p.getY(i), p.getZ(i)); if (!any) list.push([o, 0]); yield; continue; }
    const mark = new Int8Array(p.count).fill(-1), first = [], front = [], back = [], at = i => mark[i] < 0 ? mark[i] = near(p.getX(i), p.getY(i), p.getZ(i)) ? 1 : 0 : mark[i];
    for (let i = 0; i < was.count; i += 3) { if (i % 6000 === 5997) yield; const a = was.getX(i), b = was.getX(i + 1), c = was.getX(i + 2); (at(a) || at(b) || at(c) ? p.getZ(a) > C.z - NEAR ? first : front : back).push(a, b, c); }
    if (!back.length || o.material.transparent) { if (!first.length && !front.length) list.push([o, 0]); continue; }   // (what is clear keeps its order)
    was.array.set(first); was.array.set(front, first.length); was.array.set(back, first.length + front.length); was.needsUpdate = true; list.push([o, first.length + front.length, first.length]); yield;
  }
  const inside = group.children.filter(o => o.geometry && !OUTSIDE.has(o.name)); let drawn = 2;
  /** `much`: 2 everything; 1 what the mouth shows; 0 from far away, only its first metres: the rest is a few dark pixels there;
      -1 from so far that the mouth itself is only a few pixels in the haze: nothing of the inside. */
  return much => { if (much === drawn) return; drawn = much; for (const o of inside) o.visible = much >= 0;
    for (const [o, some, few] of list) { if (some) { o.geometry.setDrawRange(0, much === 2 ? Infinity : much > 0 ? some : few); if (!few) o.visible = much > 0; } else o.visible = much === 2; } };
}
