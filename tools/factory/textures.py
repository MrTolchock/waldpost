#!/usr/bin/env python3
"""The surfaces of the dwarfs' works: eight tiling pictures of 512 px, one below the other, as a factor on the painted
colour (128 = as it is, 255 = twice as bright). Each is a relief first; light from above and dirt in its hollows are painted in.
    python3 tools/factory/textures.py  ->  assets/factory/surfaces.webp"""
import numpy as np, sys, pathlib
from PIL import Image
N = 512; ys, xs = np.mgrid[0:N, 0:N] / N
rs = np.random.RandomState(7)
def noise(fx, fy, oct=4, seed=0, gain=.5):
    out = np.zeros((N, N)); amp = 1; tot = 0
    for o in range(oct):
        a, b = int(fx * 2 ** o), int(fy * 2 ** o)
        if max(a, b) > N // 2: break
        g = np.random.RandomState(seed * 97 + o).rand(b, a); x = xs * a; y = ys * b
        i, j = x.astype(int), y.astype(int); u, v = x - i, y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
        i1, j1 = (i + 1) % a, (j + 1) % b
        out += amp * ((g[j, i] * (1 - u) + g[j, i1] * u) * (1 - v) + (g[j1, i] * (1 - u) + g[j1, i1] * u) * v); tot += amp; amp *= gain
    return out / tot
def blur(h, r):
    f = np.fft.rfft2(h); ky = np.fft.fftfreq(N)[:, None]; kx = np.fft.rfftfreq(N)[None]; return np.fft.irfft2(f * np.exp(-2 * (np.pi * r) ** 2 * (kx ** 2 + ky ** 2)), (N, N))
def lit(h, bump=1., cavity=1., r=5):
    """relief -> brightness: light from above, hollows darker"""
    dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * N / 60; return np.clip(1 - dy * bump * .5 + (h - blur(h, r)) * cavity * 1.6, .25, 1.8)
def voronoi(n, seed, jitter=.8, sx=1., sy=1.):
    r = np.random.RandomState(seed); d1 = np.full((N, N), 9.); d2 = d1.copy(); idx = np.zeros((N, N), int); k = 0
    for a in range(n):
        for b in range(n):
            px = (a + .5 + (r.rand() - .5) * jitter) / n; py = (b + .5 + (r.rand() - .5) * jitter) / n
            dx = np.abs(xs - px); dx = np.minimum(dx, 1 - dx) * sx; dy = np.abs(ys - py); dy = np.minimum(dy, 1 - dy) * sy; d = np.hypot(dx, dy) * n
            m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); idx = np.where(m, k, idx); d1 = np.minimum(d1, d); k += 1
    return d1, d2, idx
rgb = lambda m, tint=(1, 1, 1): np.stack([m * t for t in tint], -1)
def felt():
    h = noise(128, 128, 2, 1) * .6 + noise(40, 60, 3, 2) * .4; fib = noise(200, 24, 2, 3) * .5 + noise(24, 200, 2, 4) * .5
    return rgb(.8 + .22 * h + .2 * fib)
def timber():
    w = noise(3, 2, 3, 5) * .5; grain = noise(64, 3, 3, 6); u = (xs * 9 + w * 2.2) % 1; ring = np.abs(u - .5) * 2
    pores = noise(220, 10, 2, 8); cracks = np.clip(noise(40, 2, 2, 9) - .74, 0, 1) * 9
    h = .5 * grain + .3 * ring + .25 * pores; m = lit(h * .5, .5, 1.1, 4) * (.78 + .34 * ring ** .6 * grain + .18 * pores) * (1 - .55 * np.clip(cracks, 0, 1))
    k = np.clip(.62 - m, 0, 1); return np.stack([m, m * (1 - .10 * k), m * (1 - .28 * k)], -1)
def brick():
    rows, cols = 8, 4; y = ys * rows; r = y.astype(int); x = xs * cols + (r % 2) * .5; c = x.astype(int) % cols; u, v = x % 1, y % 1
    wob = (noise(20, 20, 3, 11) - .5) * .06; e = np.minimum(np.minimum(u, 1 - u) * 2, np.minimum(v, 1 - v)) + wob; b = np.clip((e - .045) / .07, 0, 1); b = b * b * (3 - 2 * b)
    t = np.random.RandomState(12).rand(rows, cols, 3); q = t[r, c]; rough = noise(60, 60, 4, 13)
    h = b * (.55 + .12 * q[..., 0]) + rough * .16 * b + (1 - b) * noise(90, 90, 2, 14) * .12; m = lit(h * .6, .8, .9, 6)
    tone = .72 + .5 * q[..., 0]; col = np.stack([m * tone, m * tone * (.97 + .05 * q[..., 1]), m * tone * (.95 + .08 * q[..., 2])], -1)
    soot = np.clip(1.25 - .7 * noise(5, 5, 3, 15), .5, 1.05)[..., None]; mort = rgb(.62 + .25 * noise(90, 90, 2, 14)); return (col * b[..., None] + mort * (1 - b[..., None])) * soot
def stone():
    d1, d2, k = voronoi(6, 21, .75); e = d2 - d1 + (noise(30, 30, 3, 22) - .5) * .12; b = np.clip((e - .06) / .22, 0, 1); b = np.sqrt(b * (2 - b)); t = np.random.RandomState(23).rand(36, 3)[k]
    rough = noise(24, 24, 5, 24); h = b * (.5 + .25 * t[..., 0]) + rough * .28; m = lit(h * .7, .7, .9, 7) * (.72 + .45 * t[..., 0]); m = m * (.5 + .5 * b)
    moss = np.clip(noise(7, 7, 4, 25) - .56, 0, 1)[..., None] * 1.6 * (1 - b[..., None] * .5); c = np.stack([m, m * (.985 + .03 * t[..., 1]), m * (.96 + .06 * t[..., 2])], -1); return c * (1 - moss * np.array([.45, .12, .7]))
def metal():
    d1, _, _ = voronoi(13, 31, .9); e1, _, _ = voronoi(21, 35, 1.); dents = np.clip(1 - d1 * 1.25, 0, 1) ** 2 + .5 * np.clip(1 - e1 * 1.4, 0, 1) ** 2; stain = noise(5, 5, 5, 34, .6); fine = noise(120, 120, 2, 32)
    h = -dents * .3 + fine * .04; m = lit(h, .7, .8, 6) * (.86 + .16 * fine) * (.62 + .76 * stain); return np.stack([m, m * (1.0 - .06 * (1 - stain)), m * (1. - .12 * (1 - stain))], -1)
def bark():
    w = noise(4, 3, 3, 41); u = xs * 7 + w * 2.4; f = np.abs((u % 1) - .5) * 2; ridge = noise(40, 5, 4, 42); fine = noise(170, 14, 2, 43)
    h = f ** .7 * .5 + ridge * .5 + fine * .2; m = lit(h * .8, .55, 1.25, 7) * (.66 + .5 * ridge + .12 * fine); g = np.clip(noise(6, 4, 4, 44) - .58, 0, 1)[..., None] * 1.5
    return rgb(m) * (1 - g * np.array([.35, .06, .55]))
def earth():
    n = noise(10, 10, 5, 51, .6); d1, d2, k = voronoi(20, 52, 1.); s = np.random.RandomState(53).rand(400)[k]; peb = np.where(s > .72, np.clip(1 - d1 * 2.3, 0, 1) ** .6, 0)
    h = n * .5 + peb * .35 + noise(90, 90, 2, 54) * .1; m = lit(h * .8, .8, 1., 6) * (.74 + .46 * n) + peb * .14; dust = np.clip(noise(4, 4, 4, 55) - .52, 0, 1)[..., None]
    straw = np.zeros((N, N)); r = np.random.RandomState(56)
    for _ in range(90):
        x, y, a, l = r.rand() * N, r.rand() * N, r.rand() * 6.3, 8 + r.rand() * 26; t = np.arange(0, l, .5); i, j = ((x + np.cos(a) * t) % N).astype(int), ((y + np.sin(a) * t) % N).astype(int); straw[j, i] = 1
    straw = blur(straw, .7) * 1.6; return rgb(m) * (1 - dust * 1.1) + rgb(np.clip(straw, 0, 1) * .5, (1.1, .95, .6))
def hair():
    w = noise(3, 3, 2, 61) * .8; f = noise(90, 4, 3, 62); u = ((xs + w * .06) * 26) % 1; clump = np.sin(u * np.pi) ** .6; fine = noise(250, 8, 1, 63)
    return rgb(.55 + .42 * clump * (.6 + .6 * f) + .28 * fine)
out = np.concatenate([np.clip(f(), 0, 2) for f in (felt, timber, brick, stone, metal, bark, earth, hair)])
to = pathlib.Path(__file__).resolve().parents[2] / 'assets/factory'; to.mkdir(exist_ok=True)
for k in range(8):   # each averages to "as it is"
    s = out[k * N:(k + 1) * N]; s *= 1 / s.mean()
im = Image.fromarray((np.clip(out / 2, 0, 1) * 255 + .5).astype('uint8')); im.save(to / 'surfaces.webp', quality=86, method=6)
if len(sys.argv) > 1: t = np.asarray(im).reshape(2, 4, N, N, 3).transpose(0, 2, 1, 3, 4).reshape(2 * N, 4 * N, 3); Image.fromarray(t).resize((1600, 800)).save(sys.argv[1])
