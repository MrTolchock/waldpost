"""Draws the new loops through the once empty corners of the forest onto the approved map painting (from 25 December 2026).

A small local retouch in the painting's own colours; every other pixel stays as it was. The ways come from TRAILS in
js/friends/world/big/layout.js, laid onto the painting by the map's calibration (js/friends/map-layout.js). Reads the
painting as it was before, writes sources/world-map.png:
    python3 tools/map/new-paths.py
"""
from pathlib import Path
import json
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
HERE = ROOT / 'design/artwork/sources'
# ids of the new loops, in the order they were made, with the pixel where the painted old way lets them off if that is
# not where the calibration puts it (the Igel stands beside the old way in the world, but east of it in the painting)
TRAILS = {'hill': [984, 700]}
S = 6                                                          # drawn larger, then made smaller for soft edges
OCHRE, BANK = (253, 205, 131), (168, 112, 44)

node = f"""const L=await import('{ROOT}/js/friends/world/big/layout.js'),M=await import('{ROOT}/js/friends/map-layout.js');
console.log(JSON.stringify({json.dumps(list(TRAILS))}.map(id=>L.TRAILS.find(t=>t.id===id).pts.map(([x,z])=>M.mapPoint(x,z)))))"""
ways = json.loads(subprocess.run(['node', '--input-type=module', '-e', node], capture_output=True, text=True, check=True).stdout)

src = Image.open(HERE / 'preparation/world-map-before-new-paths.png').convert('RGB')
W, H = src.size


def smooth(pts, n=14):
    out, P = [], [pts[0], *pts, pts[-1]]
    for i in range(1, len(P) - 2):
        for k in range(n):
            t = k / n; a, b, c, e = P[i - 1:i + 3]
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3) for j in (0, 1)))
    return out + [pts[-1]]


for start, way in zip(TRAILS.values(), ways):
    line = smooth(([start] if start else []) + [(u * W, v * H) for u, v in way])
    x0, y0 = int(min(p[0] for p in line)) - 24, int(min(p[1] for p in line)) - 24
    x1, y1 = int(max(p[0] for p in line)) + 24, int(max(p[1] for p in line)) + 24
    big = Image.new('RGBA', ((x1 - x0) * S, (y1 - y0) * S), (0, 0, 0, 0)); d = ImageDraw.Draw(big)

    def stroke(pts, width, colour):
        at = [((x - x0) * S, (y - y0) * S) for x, y in pts]; r = width / 2 * S
        for cx, cy in at:
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=colour)
        d.line(at, fill=colour, width=int(width * S))

    stroke(line[6:-6], 15.5, BANK + (255,))                    # open at both ends, where it joins the old paths
    stroke(line, 12.6, OCHRE + (255,))
    big = big.convert('RGBa').filter(ImageFilter.GaussianBlur(S * .55)).resize((x1 - x0, y1 - y0), Image.LANCZOS)
    # the paper's grain, taken from a quiet piece of the painting
    quiet = src.crop((545, 738, 620, 766)).convert('L')
    grain = np.clip(np.asarray(quiet, np.float32) / np.asarray(quiet.filter(ImageFilter.GaussianBlur(6)), np.float32), .9, 1.1)
    grain = np.block([[grain, grain[:, ::-1]], [grain[::-1], grain[::-1, ::-1]]])
    grain = np.tile(grain, ((y1 - y0) // grain.shape[0] + 1, (x1 - x0) // grain.shape[1] + 1))[:y1 - y0, :x1 - x0]
    over = np.asarray(big, np.float32); alpha = over[..., 3:] / 255
    base = np.asarray(src.crop((x0, y0, x1, y1)), np.float32)
    out = base * (1 - alpha) + over[..., :3] * grain[..., None]
    src.paste(Image.fromarray(out.round().clip(0, 255).astype(np.uint8)), (x0, y0))
src.save(HERE / 'world-map.png')
