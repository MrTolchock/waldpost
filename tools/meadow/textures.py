"""The painted surfaces of the two places behind the meadow (js/friends/world/secrets/letter-tree.js and cricket.js)
and the old birch in the south-west (birch.js):
bark with moss and lichen round the hollow tree, and the trodden earth, turf and moss of the field cricket's burrow.
Computed, no image generator. Usage: python3 tools/meadow/textures.py   (needs numpy and Pillow)"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parents[2] / 'assets/meadow'


def noise(h, w, fy, fx, seed, wrap=True):
    """Soft value noise with fy × fx cells; the right edge goes on at the left one."""
    r = np.random.default_rng(seed).random((fy + 2, fx + 1)); r[:, fx] = r[:, 0] if wrap else r[:, fx]
    y = np.linspace(0, fy, h, endpoint=False); x = np.linspace(0, fx, w, endpoint=False)
    yi, xi = y.astype(int), x.astype(int); ty, tx = y - yi, x - xi; ty, tx = (ty * ty * (3 - 2 * ty))[:, None], (tx * tx * (3 - 2 * tx))[None]
    a = r[yi][:, xi] * (1 - tx) + r[yi][:, xi + 1] * tx; b = r[yi + 1][:, xi] * (1 - tx) + r[yi + 1][:, xi + 1] * tx
    return a * (1 - ty) + b * ty


def fbm(h, w, fy, fx, seed, n=5, gain=.5):
    out, amp, tot = 0, 1, 0
    for k in range(n):
        if fy << k > h // 2 or fx << k > w // 2: break
        out = out + amp * noise(h, w, fy << k, fx << k, seed + k); tot += amp; amp *= gain
    return out / tot


def sample(img, y, x):
    """img at warped places, round in x."""
    h, w = img.shape; return img[np.clip(y, 0, h - 1).astype(int), np.mod(x, w).astype(int)]


step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
blend = lambda a, b, k: a + (b - a) * k[..., None]


def cells(h, w, ny, nx, seed, warp=None, stretch=1.):
    """Plates: for every pixel the distance to the edge between the nearest two points, a number of its plate, and how far its middle is."""
    R = np.random.default_rng(seed); py = (np.arange(ny)[:, None] + .5 + (R.random((ny, nx)) - .5) * .85); px = (np.arange(nx)[None] + .5 + (R.random((ny, nx)) - .5) * .85); tone = R.random((ny, nx))
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32); Y = Y / h * ny; X = X / w * nx
    if warp is not None: X = X + warp[0]; Y = Y + warp[1]
    iy, ix = np.floor(Y).astype(int), np.floor(X).astype(int); d1 = np.full((h, w), 9., np.float32); d2 = d1.copy(); t = np.zeros((h, w), np.float32)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            j, i = np.clip(iy + a, 0, ny - 1), ix + b; m = np.mod(i, nx); d = np.hypot((X - (px[j, m] + np.floor(i / nx) * nx)), (Y - py[j, m]) * stretch).astype(np.float32); closer = d < d1
            d2 = np.where(closer, d1, np.minimum(d2, d)); t = np.where(closer, tone[j, m], t); d1 = np.where(closer, d, d1)
    return d2 - d1, t, d1


def moss(h, w, seed):
    """Cushions of small stars: colour and height."""
    big = fbm(h, w, 9, 14, seed, 3); wob = ((fbm(h, w, 60, 90, seed + 1, 3) - .5) * 2.2, (fbm(h, w, 60, 90, seed + 2, 3) - .5) * 2.2); _, t, d = cells(h, w, h // 26, w // 26, seed + 5, wob); _, t2, d2 = cells(h, w, h // 7, w // 7, seed + 7, (wob[0] * 2, wob[1] * 2))
    puff = np.sqrt(np.clip(1 - (d / .85) ** 2, 0, 1)); star = np.clip(1 - d2 / .8, 0, 1); high = .34 * big + .4 * puff * (.7 + .3 * t) + .26 * star
    c = blend(np.broadcast_to(rgb('#2f4a1b'), (h, w, 3)), rgb('#5c7d2c'), step(.22, .52, high)); c = blend(c, rgb('#8ba544'), step(.5, .78, high)); c = blend(c, rgb('#c3d56c'), step(.72, .92, high) * .7)
    return blend(c, c * rgb('#ffe9a0'), step(.55, .8, fbm(h, w, 4, 6, seed + 20, 3)) * .6), high


def save(img, name, q=82):
    Image.fromarray((np.clip(img, 0, 1) * 255).round().astype(np.uint8)).save(OUT / name, quality=q, method=6)


def bark(h=1024, w=1536, more=192):
    """Once round the trunk from left to right, the ground at the lower edge."""
    h += 2 * more; v = 1 - np.linspace(-more / 1024, 1 + more / 1024, h)[:, None] * np.ones((1, w)); wx, wy = fbm(h, w, 5, 9, 1, 4) - .5, fbm(h, w, 6, 10, 9, 4) - .5
    e, tone, _ = cells(h, w, 13, 40, 3, (wx * 4.2 + (fbm(h, w, 40, 60, 77, 3) - .5) * .6, wy * 1.6), .5); e2, tone2, _ = cells(h, w, 34, 88, 21, (wx * 6, wy * 3), .55)
    fibre = fbm(h, w, 7, 190, 31, 3); lump = fbm(h, w, 12, 40, 41, 4); plate = step(.0, .3, e); high = .58 * plate + .14 * step(.0, .3, e2) * plate + .16 * fibre + .2 * (lump - .5)
    c = blend(np.broadcast_to(rgb('#2b1a11'), (h, w, 3)), rgb('#6a4a33'), step(.12, .5, high)); c = blend(c, rgb('#94714f'), step(.48, .82, high)); c = blend(c, rgb('#bb9a72'), step(.78, .98, high + .12 * (fibre - .5)) * .7)
    c = c * (1 + .28 * (tone - .5) + .16 * (tone2 - .5))[..., None]; c = blend(c, rgb('#7d6d5e'), step(.45, .75, fbm(h, w, 4, 6, 51, 3)) * .35 * plate)
    # light falls from above left on every plate
    gy, gx = np.gradient(np.asarray(Image.fromarray((np.clip(high, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), float) / 255); c = c * np.clip(1 + (gy * 3.2 + gx * 2.2), .62, 1.4)[..., None]
    # lichen: pale rosettes on the plates
    el, tl, _ = cells(h, w, 22, 34, 61, ((fbm(h, w, 40, 60, 62, 3) - .5) * 1.4, (fbm(h, w, 40, 60, 66, 3) - .5) * 1.4)); rose = step(.32, .5, el) * (tl > .8) * step(.4, .6, fbm(h, w, 3, 5, 71, 2)) * plate
    c = blend(c, rgb('#b9c2a0') * 1., rose * (.35 + .5 * fbm(h, w, 90, 130, 72, 2)))
    # moss: from the ground up, higher on the weather side (left and right edge: the back), first in the furrows
    side = .5 + .5 * np.cos(np.linspace(0, 2 * np.pi, w, endpoint=False) * 1. + .5)[None]; up = fbm(h, w, 4, 7, 81, 5); grow = 1.15 - v * (3.5 - 2.0 * side) + (up - .5) * 1.5 + (.4 - plate) * .16 + (fbm(h, w, 60, 90, 83, 3) - .5) * .5; k = step(.38, .56, grow)
    mc, mh = moss(h, w, 90); shade = step(.2, .42, grow) * (1 - k); c = blend(c, c * .62, shade); c = blend(c, mc, k); high = high * (1 - k) + (.45 + .55 * mh) * k
    c, high = c[more:-more], high[more:-more]; save(c, 'bark.webp', 80); Image.fromarray((np.clip(high, 0, 1) * 255).astype(np.uint8)).resize((768, 512), Image.LANCZOS).convert('RGB').save(OUT / 'bark-relief.webp', quality=72, method=6)


def burrow(n=1024, size=2.):
    """The field cricket's place from above, `size` metres wide, its door towards the lower edge: earth trodden smooth, crumbs, cropped turf; it ends in nothing, so that the meadow goes on under it."""
    y, x = (np.mgrid[0:n, 0:n] + .5) / n * size - size / 2; f = lambda a, seed, o=4: fbm(n, n, a, a, seed, o) - .5; wob = f(7, 1) * .3 + f(40, 5, 3) * .1
    # bare earth: from the door out in a fan, a little up its sides
    along = np.clip((y - .27) / .3, 0, 1); d = np.hypot(x / (1 + .25 * along), y - (.27 + along * .27)) / (.17 + .15 * along) + wob * 1.6; earth = step(1.12, .86, d)
    crumb, tc, dc = cells(n, n, 74, 74, 11, (f(30, 12, 3) * 3, f(30, 13, 3) * 3)); fine, tf, df = cells(n, n, 210, 210, 15); high = .4 * (f(12, 17) + .5) + .3 * np.sqrt(np.clip(1 - (dc / .7) ** 2, 0, 1)) * (tc > .62) * (.35 + .65 * step(.55, 1.05, d)) + .16 * np.clip(1 - df, 0, 1) * tf + .2 * (f(160, 19, 2) + .5)
    c = blend(np.broadcast_to(rgb('#5d4029'), (n, n, 3)), rgb('#96714b'), step(.2, .5, high)); c = blend(c, rgb('#c39d70'), step(.45, .85, high) * .8); c = blend(c, c * rgb('#ffdfb8') * 1.12, step(.75, .2, d) * .6); c = blend(c, c * .45, step(.17, .0, np.hypot(x / 1.1, y - .3)) * .8)
    gy, gx = np.gradient(high); c = c * np.clip(1 + (gy + gx) * 3.4, .6, 1.4)[..., None]
    pic = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((n * 2, n * 2), Image.BICUBIC); turf = Image.new('RGB', (n * 2, n * 2), '#54782a'); from PIL import ImageDraw; T, R = ImageDraw.Draw(turf), np.random.default_rng(4); greens = ['#5f842c', '#6d9433', '#7ea63b', '#8fb445', '#a2c253', '#b7cc66', '#93a544']
    for k in range(46000):   # blade by blade, the light ones last
        a, b = R.random(2) * n * 2; w = R.normal(-1.45, .55); l = R.uniform(14, 34); q = min(6, int(k / 46000 * 5 + R.random() * 2.2)); e = (a + np.cos(w) * l, b + np.sin(w) * l); s = 2.2; T.polygon([(a - s * np.sin(w), b + s * np.cos(w)), (a + s * np.sin(w), b - s * np.cos(w)), e], fill=greens[q])
    shade = step(1.45, 1.1, d); m = Image.fromarray(((1 - earth) * 255).astype(np.uint8)).resize(pic.size, Image.BICUBIC)
    # the turf ends in single blades over the earth, not in a line
    edge = np.asarray(m, float) / 255; lum = np.asarray(turf.convert('L'), float) / 255; k = step(.42, .58, edge + (lum - .45) * .9); out = blend(np.asarray(pic, float) / 255, np.asarray(turf, float) / 255 * (1 - .28 * np.asarray(Image.fromarray((shade * 255).astype(np.uint8)).resize(pic.size), float) / 255)[..., None], k)
    out = np.asarray(Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((n, n), Image.LANCZOS)); r = np.hypot(x, (y - .16) * .92) + wob * .5 + f(70, 33, 2) * .16; alpha = (step(.95, .5, r) * step(1., .9, np.maximum(abs(x), abs(y))) * 255).astype(np.uint8)
    Image.fromarray(np.dstack([out, alpha])).save(OUT / 'burrow.webp', quality=70, method=6)


def birch(h=1024, w=1024):
    """The old birch, once round from left to right, 2.4 m high, the ground at the lower edge: white bark that peels in thin rolls, dark cross-lines, and thick black furrows near the ground."""
    v = 1 - np.linspace(0, 1, h, endpoint=False)[:, None] * np.ones((1, w)); y, x = np.mgrid[0:h, 0:w].astype(np.float32); wob = (fbm(h, w, 8, 6, 201, 4) - .5)
    fine = fbm(h, w, 200, 5, 203, 3); cloud = fbm(h, w, 5, 4, 205, 5); high = .62 + .2 * (fine - .5) + .16 * (cloud - .5)
    c = blend(np.broadcast_to(rgb('#e9e4d8'), (h, w, 3)), rgb('#fbf8f0'), step(.4, .65, cloud)); c = blend(c, rgb('#dccbb4'), step(.55, .8, fbm(h, w, 14, 5, 207, 4)) * .65); c = blend(c, rgb('#b9b3a6'), step(.56, .74, fine) * .35)
    from PIL import ImageDraw; R = np.random.default_rng(12); lines, peel, under = (Image.new('L', (w, h), 0) for _ in range(3)); D, P, U = ImageDraw.Draw(lines), ImageDraw.Draw(peel), ImageDraw.Draw(under)
    for k in range(520):   # the pores: short dark lines that lie across
        a, b = R.random() * w, R.random() * h; l = R.gamma(2.2, 13); t = R.uniform(1, 3.6)
        for o in (-w, 0, w): D.ellipse((a + o - l, b - t, a + o + l, b + t), fill=int(R.uniform(120, 255)))
    for k in range(34):    # where the bark has peeled: a curled edge, below it the fresh salmon bark
        a, b = R.random() * w, R.random() * h * .9; l, t = R.uniform(40, 170), R.uniform(8, 34); n = 14; top = [(a + (i / n * 2 - 1) * l, b + R.normal(0, 2.5)) for i in range(n + 1)]; low = [(q[0], q[1] + t * (1 - (i / n * 2 - 1) ** 2) ** .6 + R.normal(0, 2)) for i, q in enumerate(top)]
        for o in (-w, 0, w): U.polygon([(q[0] + o, q[1]) for q in top + low[::-1]], fill=255); P.line([(q[0] + o, q[1]) for q in top], fill=255, width=5)
    f = lambda im, r: np.asarray(im.filter(ImageFilter.GaussianBlur(r)), float) / 255; u, p, l = f(under, 1.5), f(peel, 1.3), f(lines, .9)
    c = blend(c, rgb('#e2b48c') * (.88 + .3 * fine)[..., None], u * .85); c = blend(c, rgb('#3a2f28'), np.clip(np.roll(p, 5, 0) - p, 0, 1) * .75); c = blend(c, rgb('#fffdf6'), p * .9); c = blend(c, rgb('#2f2925'), l * .86); high = high - .28 * l - .16 * u + .3 * p
    # the foot: cork that has burst into black plates, thinning out upwards in single dark lozenges
    e, tone, _ = cells(h, w, 15, 15, 211, (wob * 2.6 + (fbm(h, w, 40, 40, 213, 3) - .5) * .5, wob * 1.4), .62); grow = 1.02 - v * 3.1 + (fbm(h, w, 5, 9, 215, 4) - .5) * 1.5; k = step(.36, .56, grow); spot = step(.62, .72, fbm(h, w, 9, 10, 217, 3) + .1 * (1 - v)) * step(.0, .25, e); k = np.maximum(k, spot * step(1., .3, v) * .9)
    plate = step(.03, .3, e); cork = blend(np.broadcast_to(rgb('#1f1a17'), (h, w, 3)), rgb('#6d6259'), plate * (.45 + .55 * tone)); cork = blend(cork, rgb('#a99f92'), step(.7, .95, plate * fbm(h, w, 50, 40, 219, 3) * 1.6) * .6); c = blend(c, cork, k); high = high * (1 - k) + (.25 + .62 * plate + .2 * (fbm(h, w, 60, 40, 221, 3) - .5)) * k
    gy, gx = np.gradient(np.asarray(Image.fromarray((np.clip(high, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)), float) / 255); c = c * np.clip(1 + gy * 2.6 + gx * 1.8, .6, 1.3)[..., None]
    c = blend(c, c * rgb('#a9bd77') * 1.05, step(.45, .75, fbm(h, w, 4, 3, 223, 4) + .3 * (1 - v) - .1) * .5); up = step(.5, .68, 1.0 - v * 5.2 + (fbm(h, w, 9, 14, 225, 4) - .5) * 1.7); mc, mh = moss(h, w, 230); c = blend(c, mc, up); high = high * (1 - up) + (.45 + .5 * mh) * up
    save(c, 'birch.webp', 80); Image.fromarray((np.clip(high, 0, 1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).convert('RGB').save(OUT / 'birch-relief.webp', quality=72, method=6)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); bark(); burrow(); birch()
