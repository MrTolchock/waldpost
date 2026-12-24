"""Adds the Steg's western half and the path on to Blaumeise to the approved map painting (24 December 2026).

A small local retouch in the painting's own colours; every other pixel stays as it was. Coordinates come from the map's
calibration (design/artwork/world-map-layout.json). Reads the painting as it was before, writes sources/world-map.png:
    python3 tools/map/swamp-path.py
"""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parents[2] / 'design/artwork/sources'
S = 6                                                          # drawn larger, then made smaller for soft edges
PLANKS = [(586, 893), (559, 899), (560, 868), (549, 836), (538, 815)]
PATH = [(538, 815), (532, 804), (524, 793), (513, 777), (503, 760), (497, 741)]
BROWN, PALE, EDGE = (205, 131, 62), (221, 151, 72), (108, 62, 28)
OCHRE, BANK = (253, 205, 131), (168, 112, 44)

src = Image.open(HERE / 'preparation/world-map-before-swamp-path.png').convert('RGB')
W, H = src.size
x0, y0, x1, y1 = 470, 715, 620, 925
big = Image.new('RGBA', ((x1 - x0) * S, (y1 - y0) * S), (0, 0, 0, 0))
d = ImageDraw.Draw(big)
at = lambda p: ((p[0] - x0) * S, (p[1] - y0) * S)

def smooth(pts, n=14):
    out, P = [], [pts[0], *pts, pts[-1]]
    for i in range(1, len(P) - 2):
        for k in range(n):
            t = k / n; a, b, c, e = P[i - 1:i + 3]
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3) for j in (0, 1)))
    return out + [pts[-1]]

def stroke(pts, width, colour):
    for x, y in pts:
        cx, cy = at((x, y)); r = width / 2 * S; d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=colour)
    d.line([at(p) for p in pts], fill=colour, width=int(width * S))

line = smooth(PATH)
stroke(line[:-12], 15.5, BANK + (255,))
stroke(line, 12.6, OCHRE + (255,))
for a, b in zip(PLANKS, PLANKS[1:]):                            # each length of the Steg: one board with a dark outline
    l = math.dist(a, b); ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; e = 5
    quad = lambda half, over: [at((p[0] + ux * o - uy * s * half, p[1] + uy * o + ux * s * half)) for p, o, s in ((a, -over, -1), (b, over, -1), (b, over, 1), (a, -over, 1))]
    d.polygon(quad(7.6, e + 1.2), fill=EDGE + (255,)); d.polygon(quad(6.2, e), fill=BROWN + (255,)); d.polygon(quad(2.6, e), fill=PALE + (255,))
big = big.convert('RGBa').filter(ImageFilter.GaussianBlur(S * .55)).resize((x1 - x0, y1 - y0), Image.LANCZOS)

# the paper's grain, taken from a quiet piece of the painting
grain = np.asarray(src.crop((545, 738, 620, 766)).convert('L'), np.float32); soft = np.asarray(src.crop((545, 738, 620, 766)).convert('L').filter(ImageFilter.GaussianBlur(6)), np.float32); grain = np.clip(grain / soft, .9, 1.1)
grain = np.tile(np.block([[grain, grain[:, ::-1]], [grain[::-1], grain[::-1, ::-1]]]), (5, 2))[:y1 - y0, :x1 - x0]
over = np.asarray(big, np.float32); alpha = over[..., 3:] / 255
base = np.asarray(src.crop((x0, y0, x1, y1)), np.float32)
out = base * (1 - alpha) + over[..., :3] * grain[..., None]
src.paste(Image.fromarray(out.round().clip(0, 255).astype(np.uint8)), (x0, y0))
src.save(HERE / 'world-map.png')
