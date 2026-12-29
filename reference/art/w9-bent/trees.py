"""9-7's THREE TREES (ART-W6, 12-29), $0, painted here in World 9's bark and leaf: each trunk is one lying strip (its foot at the left, its tip at the right) that bentPaint.ts lays along the bend, and its leaves are single
ones that stream with the breath. Told apart without color: slim with rings; OLD, twice as thick, plates of bark, roots, broad fans; CROOKED, knots.
   python3 trees.py <out>   -> tr-*.png (three dots a px), at.json, _trees.png"""
import sys, math, json, os
import numpy as np, cv2
from scipy import ndimage as nd
from PIL import Image
from scipy.interpolate import CubicSpline
out = sys.argv[1]; os.makedirs(out, exist_ok=True); K = 3; AT = {}; INK = np.array((34, 26, 30.)); ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1))
class P:
    """a picture w by h px of the world, its own 0, 0 at ox, oy"""
    def __init__(s, w, h, ox, oy): s.w, s.h, s.ox, s.oy = w, h, ox, oy; yy, xx = np.mgrid[0:h * K, 0:w * K].astype(np.float32); s.x, s.y = (xx + .5) / K - ox, (yy + .5) / K - oy; s.c = np.zeros((h * K, w * K, 4), np.float32)
    def lay(s, c, a, on=False): a = np.clip(a, 0, 1); a = a * (s.c[..., 3] if on else 1); a = a[..., None]; c = np.broadcast_to(np.asarray(c, np.float32), s.c.shape[:2] + (3,)); s.c[..., :3] = c * a + s.c[..., :3] * (1 - a); s.c[..., 3:] = a + s.c[..., 3:] * (1 - a)
    def line(s, pts, w0, w1=None):
        """a stroke through points, w0 to w1 half as wide: px in from its edge"""
        p = np.array(pts, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; n = max(14, int(t[-1] / .45)); q = CubicSpline(t, p)(np.linspace(0, t[-1], n)) if len(p) > 2 else np.linspace(p[0], p[1], n); w = np.linspace(w0, w0 if w1 is None else w1, n); return np.max(np.stack([r - np.hypot(s.x - a, s.y - b) for (a, b), r in zip(q, w)]), 0)
    def noise(s, q, seed, sx=None): n = nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, s.x.shape), (q * K, (sx or q) * K)); return (n / n.std()).astype(np.float32)
    def save(s, n): a = s.c.copy(); a[..., :3] /= np.maximum(a[..., 3:], 1e-3); im = Image.fromarray(np.dstack([a[..., :3] if False else np.clip(s.c[..., :3] / np.maximum(s.c[..., 3:], 1e-3), 0, 255), s.c[..., 3] * 255]).round().astype(np.uint8), 'RGBA'); im.save(f'{out}/tr-{n}.png'); AT[n] = [s.ox, s.oy, s.w, s.h]; return im
def lay_(s, c, a): # premultiplied
    a = np.clip(a, 0, 1)[..., None]; s.c[..., :3] = np.asarray(c, np.float32) * a + s.c[..., :3] * (1 - a); s.c[..., 3:] = a + s.c[..., 3:] * (1 - a)
P.lay = lambda s, c, a, on=False: lay_(s, np.broadcast_to(np.asarray(c, np.float32), s.c.shape[:2] + (3,)), np.clip(a, 0, 1) * (s.c[..., 3] if on else 1))
def trunk(n, long, r0, r1, bark, seed, rings=0, knots=(), plates=False):
    """`r0`, `r1`: how thick at its foot and its tip (half); it goes 5 px past both ends, so that no end is seen"""
    s = P(long + 10, 64, 5, 32); u = np.clip(s.x / long, 0, 1); r = r0 + (r1 - r0) * u ** .8
    if rings: ph = s.x / rings; f = ph - np.floor(ph); r = r + .9 * np.exp(-((f - .06) / .10) ** 2) - .35 * np.sin(f * math.pi)
    for kx, kr, side in knots: r = r + kr * np.exp(-((s.x - kx) / 7) ** 2) * (np.sign(s.y) == side)
    if plates: r = r + .9 * s.noise(3.2, seed, 7)[32 * K][None] * (1 - .3 * u)
    d = (r - np.abs(s.y)).astype(np.float32); s.lay(INK, d * K * .8 + 2.2 * K * .8 + .5); v = np.clip(s.y / r, -1, 1); b, lite, deep = (np.array(q, float) for q in bark)
    c = b + (lite - b) * ss(-v * 1.1 - .05)[..., None] * .9 + (deep - b) * ss(v * 1.15 + .02)[..., None]; g = s.noise(.5, seed + 1, 5); c = c * (1 + .06 * g)[..., None]; s.lay(c, d * K * .8 + .5)
    if rings:
        # (each ring a dark line that bows, and a lit edge behind it)
        f = (s.x - 1.6 * (1 - v ** 2)) / rings; f = (f - np.floor(f)) * rings; s.lay(deep * .62, np.clip(1.5 - np.abs(f - .6) * 1.7, 0, 1) * .85 * (d > .2), True); s.lay(lite * 1.06, np.clip(1.2 - np.abs(f - 2.6) * 1.2, 0, 1) * .5 * (v < .3), True)
    if plates:
        rng = np.random.default_rng(seed); x = 0.
        for row, y0 in enumerate(np.arange(-r0 + 3, r0 - 1, 6.4)):
            x = rng.uniform(-14, 0)
            while x < long + 5:
                l = rng.uniform(16, 34); w = rng.uniform(-1.4, 1.4); q = y0 * (1 - .16 * x / long); s.lay(INK * 1.25, s.line([(x, q), (x + l * .4, q + w), (x + l - 5, q + w * .3)], .95, .35) * K * .7 + .5, True); s.lay(lite * 1.03, (s.line([(x + 1, q + 1.7), (x + l * .4, q + w + 1.7), (x + l - 6, q + w * .3 + 1.6)], .7, .3) * K * .7 + .4) * .55, True)
                if rng.random() < .6: s.lay(INK * 1.25, s.line([(x + l - 5, q + w * .3), (x + l - 2, q + 3), (x + l - 5, q + 6)], .8, .4) * K * .7 + .5, True)
                x += l
        for _ in range(9): x, y, q = rng.uniform(8, long - 8), rng.uniform(-r1 + 3, r1 - 4), rng.uniform(1.6, 3.4); e = q - np.hypot(s.x - x, (s.y - y) * 1.3) + .5 * s.noise(1, seed + 9); s.lay((156, 172, 138), (e * K * .7 + .5) * .75, True)
    for kx, kr, side in knots:
        y = side * (r0 + r1) / 2 * .30; e = np.hypot((s.x - kx) / 5.4, (s.y - y) / 4.2); s.lay(deep * .8, np.clip(1 - np.abs(e - 1.5) * 4, 0, 1) * .7, True); s.lay(INK * 1.1, np.clip((.86 - np.hypot((s.x - kx) / 5.6, (s.y - y - .4 * np.sin(s.x)) / 2.5)) * 4, 0, 1), True); s.lay(lite, np.clip(1 - np.abs(e - 1.12) * 6, 0, 1) * (s.y > y) * .55, True)   # (a hole where a branch was: long and dark, no eye)
    # (light along its upper side: it stands out of a dark sky)
    s.lay((250, 226, 190), np.clip(1 - np.abs(d - 1.6) / 1.3, 0, 1) * (s.y < 0) * .50, True); return s.save(n)
def leaf(n, long, wide, col, ribs, seed, fan=False):
    """from its stalk at 0, 0 to the right; it bends a little"""
    s = P(long + 14, wide + 16, 5, (wide + 16) // 2); u = np.clip(s.x / long, 0, 1); bow = lambda q: -3.4 * np.sin(q * math.pi) * (1 if not fan else .5); y = s.y - bow(u); half = wide / 2 * (np.sin(np.clip(u, 0, 1) ** (.62 if not fan else .8) * math.pi).clip(0) ** (.82 if not fan else .7)) + .8 * (u < .1)
    rng = np.random.default_rng(seed)
    if fan: half = half * (1 - .30 * np.abs(np.sin(u * math.pi * ribs * .5)) ** 3 * ss((u - .18) / .14))
    else:
        for q in (.42, .66, .82): half = half - 4.6 * np.exp(-((u - q) / .018) ** 2) * (np.sign(y) == (1 if rng.random() < .5 else -1))
    d = (half - np.abs(y)); d = np.where((s.x < -3) | (s.x > long), -9, d).astype(np.float32); d = np.minimum(d, 2.4 * (long - s.x) / 6 + .2); stalk = s.line([(-4, 0), (long * .16, bow(.16))], 2.2, 1.8); d = np.maximum(d, stalk); s.lay(INK, d * K * .8 + 1.9 * K * .8 + .5); b, lite, deep = (np.array(q, float) for q in col); v = y / np.maximum(half, 1)
    c = b + (lite - b) * ss(-v * 1.2 + .1)[..., None] * .85 + (deep - b) * ss(v * 1.2 - .05)[..., None] * .85; c = c * (1 + .05 * s.noise(1.4, seed, 4))[..., None]; s.lay(c, d * K * .8 + .5)
    for i in range(ribs): q = .16 + .74 * i / ribs; x0 = q * long; [s.lay(deep * .8, (s.line([(x0, bow(q)), (x0 + long * .10, bow(q + .1) + sd * wide * .40)], .5, .25) * K * .8 + .5) * .7, True) for sd in (-1, 1)]
    s.lay(lite * 1.12, (s.line([(-2, 0)] + [(long * q, bow(q)) for q in np.linspace(.1, .95, 9)], 1.0, .35) * K * .8 + .5), True); return s.save(n)
def roots():
    """an old one's foot, 0, 0 on the ground's line under its middle"""
    s = P(136, 62, 68, 46); b, lite, deep = (np.array(q, float) for q in OLD); D = np.full(s.x.shape, -99., np.float32)
    for p, w0, w1 in (([(-8, -36), (-13, -16), (-30, -5), (-56, 0)], 12, 2.6), ([(8, -36), (13, -16), (30, -5), (56, 1)], 12, 2.6), ([(-4, -30), (-8, -8), (-14, 4), (-22, 8)], 10, 3), ([(5, -30), (9, -8), (15, 4), (26, 8)], 10, 3), ([(0, -36), (0, -6), (1, 5)], 16, 8)): D = np.maximum(D, s.line(p, w0, w1))
    D = np.minimum(D, 10 - s.y); fade = np.clip((s.y + 44) / 12, 0, 1); s.lay(INK, (D * K * .8 + 2.2 * K * .8 + .5) * fade); g = np.gradient(cv2.GaussianBlur(D, (0, 0), 3)); l = np.clip((g[0] + g[1] * .4) * K * .9, -1, 1); c = b + (lite - b) * np.clip(l, 0, 1)[..., None] * .8 + (deep - b) * np.clip(-l + .1, 0, 1)[..., None]; s.lay(c * (1 + .07 * s.noise(3, 5, .8))[..., None], (D * K * .8 + .5) * fade)
    for p in ([(-10, -28), (-18, -10), (-36, -2)], [(10, -28), (18, -11), (36, -1)], [(-2, -26), (-5, -6), (-11, 5)], [(4, -26), (7, -6), (13, 5)]): s.lay(INK * 1.2, s.line(p, .9, .4) * K * .7 + .5, True)
    return s.save('roots')
SLIM = ((158, 122, 92), (218, 180, 138), (96, 68, 62)); OLD = ((112, 92, 88), (166, 142, 126), (62, 48, 54)); CROOK = ((134, 104, 96), (194, 160, 136), (78, 56, 62)); G1 = ((112, 150, 82), (176, 204, 118), (58, 92, 66)); G2 = ((74, 112, 88), (128, 164, 118), (38, 62, 64)); G3 = ((150, 142, 76), (208, 196, 116), (92, 82, 58))
if __name__ == '__main__':
    I = {'slim': trunk('slim', 176, 8.6, 6.6, SLIM, 3, rings=14), 'crook': trunk('crook', 190, 8.8, 6.6, CROOK, 8, rings=26, knots=((38, 5.5, -1), (70, 5.2, 1), (128, 3.6, -1))), 'old': trunk('old', 176, 21, 16.5, OLD, 5, plates=True), 'roots': roots()}
    for n, a in (('leaf', (60, 21, G1, 8, 1)), ('leaf-b', (56, 19, G1, 7, 2)), ('fan', (88, 32, G2, 11, 4, True)), ('fan-b', (84, 30, G2, 10, 6, True)), ('dry', (56, 19, G3, 7, 5))): I[n] = leaf(n, *a)
    json.dump(AT, open(out + '/at.json', 'w')); L = Image.new('RGB', (1500, 1180), (120, 96, 124)); y = 10
    for k, n in enumerate(I): x = 10 + (k % 2) * 760; L.paste(I[n], (x, y), I[n]); y += (I[n].height + 14) if k % 2 else 0
    L.save(out + '/_trees.png')
