"""Brings the approved map painting up to date with the forest (from 25 December 2026): the new loops through its once
empty corners, and the brook on the snowy hill as it has run since 12.2. Only ways, water and land: what there is to find
on the loops is a secret and stays off the map (the owner, 26 December 2026).

Small local retouches in the painting's own colours, pieces of itself or its own pencil line; every other pixel stays as
it was. The ways come from TRAILS in
js/friends/world/big/layout.js, laid onto the painting by the map's calibration (js/friends/map-layout.js). Reads the
painting as it was before, writes sources/world-map.png:
    python3 tools/map/retouch.py
"""
from pathlib import Path
import json
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
HERE = ROOT / 'design/artwork/sources'
# ids of the new loops, in the order they were made, with the pixels where the painted old ways let them off and take them up again
# if that is not where the calibration puts it (the Igel stands beside the old way in the world, but east of it in the painting)
TRAILS = {'hill': ([984, 700], None), 'owl-wood': ([1147, 500], [962, 556]), 'spruce-wood': ([619, 226], [945, 155]),
          'boulders': ([460, 243], [250, 411]),
          'meadow-round': ([250, 411], [410, 694]), 'south-west': (None, None)}
INSTEAD = {'spruce-wood': (1, 1), 'boulders': (3, 1), 'meadow-round': (1, 5), 'south-west': (0, 5)}           # here those pixels take the place of so many of the way's own first and last points
ROUND = {'meadow-round': [[260, 648], [300, 686], [352, 700]],     # painted things in the way: the last stretch passes below the stone circle
         'south-west': [[438, 884], [445, 848], [444, 816], [437, 792]]}      # the painted swamp reaches further west than the real one
S = 6                                                          # drawn larger, then made smaller for soft edges
OCHRE, BANK = (253, 205, 131), (168, 112, 44)

node = f"""const L=await import('{ROOT}/js/friends/world/big/layout.js'),M=await import('{ROOT}/js/friends/map-layout.js');
console.log(JSON.stringify({json.dumps(list(TRAILS))}.map(id=>L.TRAILS.find(t=>t.id===id).pts.map(([x,z])=>M.mapPoint(x,z)))))"""
ways = json.loads(subprocess.run(['node', '--input-type=module', '-e', node], capture_output=True, text=True, check=True).stdout)

src = Image.open(HERE / 'preparation/world-map-before-retouch.png').convert('RGB')
W, H = src.size
before = src.copy()


def smooth(pts, n=14):
    out, P = [], [pts[0], *pts, pts[-1]]
    for i in range(1, len(P) - 2):
        for k in range(n):
            t = k / n; a, b, c, e = P[i - 1:i + 3]
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3) for j in (0, 1)))
    return out + [pts[-1]]


def clone(centre, radius, to, scale, soft=.8):
    """A round piece of the painting (a tree, a bush) once more in another place."""
    r = radius + 6; piece = before.crop((centre[0] - r, centre[1] - r, centre[0] + r, centre[1] + r)); size = int(2 * r * scale)
    piece = piece.resize((size, size), Image.LANCZOS); mask = Image.new('L', (size * 4, size * 4), 0); q = (r - radius) * scale * 4
    ImageDraw.Draw(mask).ellipse((q, q, size * 4 - q, size * 4 - q), fill=255); mask = mask.resize((size, size), Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft))
    src.paste(piece, (int(to[0] - size / 2), int(to[1] - size / 2)), mask)


# the oak of the stag beetle, east of the old way: the new loop runs where it was painted, so it moves up a little
clone((1284, 700), 42, (1193, 653), 1, soft=5)
# the tree in the north-west likewise: wood where it stood, the tree a little further up
clone((180, 200), 42, (287, 194), 1, soft=5)
clone((287, 194), 37, (258, 166), 1)
# and the tree in the south-west, a little further out
clone((392, 850), 42, (296, 874), 1, soft=5)
clone((296, 874), 37, (258, 896), .95)


for (name, (start, end)), way in zip(TRAILS.items(), ways):
    way = [(u * W, v * H) for u, v in way]
    if name in INSTEAD:
        way = way[INSTEAD[name][0]:-INSTEAD[name][1]]
    line = smooth(([start] if start else []) + way + ROUND.get(name, []) + ([end] if end else []))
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
    # the paper's grain, from a quiet piece of the painting
    quiet = src.crop((545, 738, 620, 766)).convert('L')
    grain = np.clip(np.asarray(quiet, np.float32) / np.asarray(quiet.filter(ImageFilter.GaussianBlur(6)), np.float32), .9, 1.1)
    grain = np.block([[grain, grain[:, ::-1]], [grain[::-1], grain[::-1, ::-1]]])
    grain = np.tile(grain, ((y1 - y0) // grain.shape[0] + 1, (x1 - x0) // grain.shape[1] + 1))[:y1 - y0, :x1 - x0]
    over = np.asarray(big, np.float32); alpha = over[..., 3:] / 255
    base = np.asarray(src.crop((x0, y0, x1, y1)), np.float32)
    out = base * (1 - alpha) + over[..., :3] * grain[..., None]
    src.paste(Image.fromarray(out.round().clip(0, 255).astype(np.uint8)), (x0, y0))


def put(layer, box):
    """Lays a layer drawn S times as large onto the painting, soft-edged and with the paper's grain."""
    x0, y0, x1, y1 = box
    small = layer.convert('RGBa').filter(ImageFilter.GaussianBlur(S * .5)).resize((x1 - x0, y1 - y0), Image.LANCZOS)
    over = np.asarray(small, np.float32); a = over[..., 3:] / 255
    quiet = src.crop((545, 738, 620, 766)).convert('L')
    g = np.clip(np.asarray(quiet, np.float32) / np.asarray(quiet.filter(ImageFilter.GaussianBlur(6)), np.float32), .9, 1.1)
    g = np.block([[g, g[:, ::-1]], [g[::-1], g[::-1, ::-1]]]); g = np.tile(g, ((y1 - y0) // g.shape[0] + 1, (x1 - x0) // g.shape[1] + 1))[:y1 - y0, :x1 - x0]
    base = np.asarray(src.crop(box), np.float32)
    src.paste(Image.fromarray((base * (1 - a) + over[..., :3] * g[..., None]).round().clip(0, 255).astype(np.uint8)), (x0, y0))


def draw(box, shapes):
    """shapes: (points, width at the start, at the end, colour), a line whose width changes evenly; one point is a dot."""
    x0, y0, x1, y1 = box; layer = Image.new('RGBA', ((x1 - x0) * S, (y1 - y0) * S), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    for pts, w0, w1, colour in shapes:
        line = []
        for a, b in zip(pts, pts[1:] or pts):
            n = max(1, int(np.hypot(b[0] - a[0], b[1] - a[1]) * S / 2)); line += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(n + 1)]
        for k, (x, y) in enumerate(line):
            r = (w0 + (w1 - w0) * k / max(1, len(line) - 1)) / 2 * S; x, y = (x - x0) * S, (y - y0) * S; d.ellipse((x - r, y - r, x + r, y + r), fill=colour + (255,))
    put(layer, box)


# snow on the upper hill, which was bare rock when it was painted: inside the second line, strongest at the top
cap = Image.new('L', src.size, 0); ImageDraw.Draw(cap).polygon([(1066, 74), (1074, 62), (1122, 46), (1140, 30), (1180, 23), (1216, 30), (1232, 40), (1258, 50), (1271, 70), (1270, 88), (1256, 108), (1240, 120), (1222, 124), (1200, 122), (1160, 132), (1146, 126), (1112, 126), (1096, 112), (1088, 96), (1068, 86)], fill=170)
ImageDraw.Draw(cap).ellipse((1134, 48, 1218, 102), fill=235); k = np.asarray(cap.filter(ImageFilter.GaussianBlur(5)), np.float32)[..., None] / 255
a = np.asarray(src, np.float32); src = Image.fromarray((a * (1 - k + k * np.array([1.105, 1.155, 1.23]))).round().clip(0, 255).astype(np.uint8))

# the brook on the snowy hill: it used to begin further east and broad; since 12.2 it comes out of a stone as a thread
WATER, SHORE, STONE, EDGE = (122, 211, 243), (128, 116, 74), (178, 171, 164), (110, 98, 88)
old = [(1258, 98), (1257, 104), (1254, 124), (1240, 141), (1222, 150), (1202, 158), (1184, 168), (1170, 181)]
box = (1140, 80, 1290, 220); x0, y0, x1, y1 = box
mask = Image.new('L', (x1 - x0, y1 - y0), 0); d = ImageDraw.Draw(mask); at = [(x - x0, y - y0) for x, y in old]
d.line(at, fill=255, width=32); d.line([(1232 - x0, 104 - y0), (1233 - x0, 138 - y0)], fill=255, width=16); d.line([(1160 - x0, 174 - y0), (1144 - x0, 199 - y0)], fill=255, width=14)
for x, y in at: d.ellipse((x - 16, y - 16, x + 16, y + 16), fill=255)
hole = np.asarray(mask) > 0; img = np.asarray(src.crop(box), np.float32).copy(); fill = img.copy()
fill[hole] = img[~hole].mean(0)
for _ in range(900):                                           # the tone runs in from the rock around it
    mean = (np.roll(fill, 1, 0) + np.roll(fill, -1, 0) + np.roll(fill, 1, 1) + np.roll(fill, -1, 1)) / 4; fill[hole] = mean[hole]
rock = src.crop((1366, 108, 1398, 140)); grain = np.asarray(rock, np.float32) / np.asarray(rock.filter(ImageFilter.GaussianBlur(7)), np.float32)
grain = np.concatenate([np.concatenate([grain, grain[:, ::-1]], 1), np.concatenate([grain[::-1], grain[::-1, ::-1]], 1)], 0)
grain = np.tile(grain, (4, 4, 1))[:y1 - y0, :x1 - x0]
soft = np.asarray(mask.filter(ImageFilter.GaussianBlur(1.6)), np.float32)[..., None] / 255
src.paste(Image.fromarray((img * (1 - soft) + fill * grain * soft).round().clip(0, 255).astype(np.uint8)), (x0, y0))
new = smooth([(1213, 134), (1212, 143), (1207, 153), (1199, 163), (1188, 170), (1178, 179), (1168, 189), (1158, 199), (1151, 208)])
draw(box, [(new[:-9], 6, 17, SHORE), (new, 3.4, 13.8, WATER)])
draw((1190, 105, 1240, 150), [([(1207, 129), (1220, 128)], 17, 19, EDGE), ([(1207, 129), (1220, 128)], 14, 16, STONE), ([(1206, 126), (1214, 124)], 5, 4, (203, 197, 190)), ([(1212, 134), (1214, 134)], 6, 6, (74, 62, 54))])

# the newts' small pool in the south-west
draw((420, 900, 470, 945), [([(434, 925), (443, 923)], 13, 21, SHORE), ([(443, 923), (454, 924)], 21, 13, SHORE), ([(434, 925), (443, 923)], 9.4, 17.4, WATER), ([(443, 923), (454, 924)], 17.4, 9.4, WATER)])

clone((1193, 653), 37, (1204, 632), .86)

src.save(HERE / 'world-map.png')
