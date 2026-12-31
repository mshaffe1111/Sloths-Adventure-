"""THE REAVER WITHOUT THE WHITE SPECKS (ART-W6, 12-30; $0): cut out by color, his spear had come to pieces (white scraps round the blade and at its foot), and white scraps of paper and grass lay round him where he lies.
python3 reference/art/guardian-heads/reaver.py   (after solid.py, on what it wrote). The spear is painted anew on the line of the old one: shaft, lashing, blade; the ground he lay on is taken away and his underside gets its ink line; no size or place changes."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N
R = Path(__file__).resolve().parents[3]; Z = 6; INK = (17, 13, 13, 255)
def smooth(p, n=12):
    p = np.array(p, float); q = np.vstack([p[:1], p, p[-1:]]); o = []
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = q[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [p[-1]])
class Pic: # (six times as big, laid over at the end)
    def __init__(s, w, h): s.im = Image.new('RGBA', (w * Z, h * Z)); s.d = ImageDraw.Draw(s.im); s.size = (w, h)
    def poly(s, p, c): s.d.polygon([(x * Z, y * Z) for x, y in p], fill=c)
    def line(s, p, w0, w1, c):
        p = smooth(p); g = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; n = max(2, int(g[-1] * 4)); p = np.stack([np.interp(np.linspace(0, g[-1], n), g, p[:, k]) for k in (0, 1)], -1)
        for i, (x, y) in enumerate(p): r = Z * (w0 + (w1 - w0) * i / len(p)) / 2; s.d.ellipse((x * Z - r, y * Z - r, x * Z + r, y * Z + r), fill=c)
    def over(s, b, soft=.45):
        p = np.asarray(s.im).astype(float); al = p[..., 3:] / 255; k = lambda q: q.reshape(s.size[1], Z, s.size[0], Z, -1).mean((1, 3)); m = N.gaussian_filter(k(al), (soft, soft, 0)); c = N.gaussian_filter(k(p[..., :3] * al), (soft, soft, 0)) / np.maximum(m, 1e-4); o = b[..., 3:] / 255; t = m + o * (1 - m)
        b[..., :3] = (c * m + b[..., :3] * o * (1 - m)) / np.maximum(t, 1e-4); b[..., 3:] = t * 255
def inside(shape, p): m = Image.new('L', shape[1::-1]); ImageDraw.Draw(m).polygon([tuple(q) for q in p], fill=1); return np.asarray(m).astype(bool)
def off(b, p): b[..., 3][inside(b.shape, p)] = 0
def alone(b, least): # (scraps that hang on nothing)
    l, n = N.label(b[..., 3] > 40); s = N.sum(np.ones(l.shape), l, range(1, n + 1)); b[..., 3][np.isin(l, [i + 1 for i in range(n) if s[i] < least])] = 0
def spear(b):
    ax = lambda x: np.array((x, 323 - .584 * (x - 230))); u = np.array((1, -.584)); u /= np.hypot(*u); v = np.array((-u[1], u[0])) # (v: down and to the right of the shaft)
    if v[1] < 0: v = -v
    off(b, [(466, 172), (471, 186), (474, 206), (520, 190), (716, 130), (716, 0), (560, 0), (468, 150)]); off(b, [(424, 40), (560, 40), (560, 150), (440, 172), (424, 120)]); off(b, [(110, 330), (196, 318), (206, 334), (178, 356), (160, 374), (146, 386), (124, 400), (104, 404)]); alone(b, 900); lum = b[..., :3].mean(-1); yy, xx = np.mgrid[0:b.shape[0], 0:b.shape[1]]; b[..., :3][N.binary_dilation((lum > 105) & (yy > 372) & (yy < 432) & (xx > 95) & (xx < 214) & (N.distance_transform_edt(np.pad(b[..., 3] > 128, 1))[1:-1, 1:-1] < 7), iterations=1)] = INK[:3]; b[..., 3][(xx > 100) & (xx < 150) & (yy < 388) & (yy > 300)] = 0
    w = (lum > 175) & (xx > 408) & (xx < 432) & (yy > 70) & (yy < 100); b[..., :3][N.binary_dilation(w, iterations=1)] = (148, 132, 120); b[..., 3][(xx > 426) & (yy < 125)] = 0
    P = Pic(b.shape[1], b.shape[0]); W = [(168, 146, 122), (146, 124, 102), (120, 100, 82), (92, 75, 63)]
    for x0, x1 in ((148, 224), (470, 588)):
        a, e = ax(x0), ax(x1); P.line([a, e - u * 7 if x0 < 300 else e], 14, 14, INK)
        for i, c in enumerate(W): P.line([a + v * (-3.3 + 2.2 * i) + u * (2 if x0 < 300 else -4), e + v * (-3.3 + 2.2 * i)], 3, 3, c + (255,))
        for i in range(int((x1 - x0) / 17)): q = a + (e - a) * (i + .4) / ((x1 - x0) / 17); P.line([q + v * (i % 3 - 1), q + v * (i % 3 - 1) + u * 9], .9, .3, (84, 68, 56, 190)) # (the grain)
    T, B = ax(692), ax(578); half = 19.; m = B + u * 24
    out = np.vstack([smooth([B - v * 7, B + u * 8 - v * 15, m - v * half, m + u * 34 - v * 13.5, T]), smooth([T, m + u * 34 + v * 13.5, m + v * half, B + u * 8 + v * 15, B + v * 7])]); P.line([*out[::6], out[0]], 5.2, 5.2, INK); P.poly(out, (92, 95, 100, 255))
    up = np.vstack([smooth([B - v * 7, B + u * 8 - v * 15, m - v * half, m + u * 34 - v * 13.5, T]), [B]]); P.poly(up, (158, 160, 160, 255))
    P.line([B + u * 14 - v * 13.5, m - v * (half - 3.5), m + u * 34 - v * 10.5, T - u * 12 - v * 1.6], 2.6, .8, (216, 217, 212, 255)); P.line([B + u * 14 + v * 13.5, m + v * (half - 3), m + u * 34 + v * 10], 2.4, 1, (66, 68, 74, 255)); P.line([B + u * 2, T - u * 10], 2.2, .8, (40, 38, 42, 255)); P.line([B + u * 6 - v * 1.8, T - u * 26 - v * .9], 1.3, .5, (226, 226, 220, 255))
    for i, c in ((0, 0), (1, 1), (2, 0), (3, 1), (4, 0)): # (the lashing)
        q = B - u * (3 + 6.2 * i); P.line([q - v * 9.6 + u * 1.6, q + v * 9.6 - u * 1.6], 7, 7, INK); P.line([q - v * 8.2 + u * 1.4, q, q + v * 8 - u * 1.4], 4.4, 4, ((128, 112, 96, 255), (108, 93, 80, 255))[c]); P.line([q - v * 7.4 + u * 2, q - v * 1.5 + u * 1], 1.5, .9, (168, 150, 130, 230))
    P.over(b); tail(b)
def tail(b): # (the end of it was a darker piece, set on with a straight edge)
    s = 107; k = b[..., 3] > 200; rows = np.arange(405, 456)
    for y in rows:
        l, r = k[y, s - 12:s - 1], k[y, s + 3:s + 14]
        if l.sum() < 5 or r.sum() < 5: continue
        d = b[y, s + 3:s + 14, :3][r].mean(0) - b[y, s - 12:s - 1, :3][l].mean(0); x = np.arange(s - 70, s + 1); f = np.clip((x - (s - 70)) / 70, 0, 1)[:, None] ** 1.5; b[y, x, :3] = np.clip(b[y, x, :3] + d * f, 0, 255)
    z = b[405:456, s - 5:s + 7, :3]; z[:] = N.gaussian_filter1d(z, 2.2, axis=1)
def lies(b):
    low = [(126, 268), (142, 285), (170, 288), (230, 286), (290, 285), (345, 284), (374, 288), (384, 299), (396, 301), (407, 297), (414, 291), (450, 292), (500, 297), (560, 299), (598, 303), (606, 317), (622, 327), (645, 328), (666, 324), (675, 306), (692, 297), (730, 299), (762, 299), (780, 292)]
    off(b, [(110, 268), *[tuple(p) for p in smooth(low)], (806, 287), (900, 286), (900, 376), (110, 376)]); off(b, [(296, 124), (339, 127), (332, 146), (317, 166), (296, 180)]); alone(b, 900)
    h, w = b.shape[:2]; lum = b[..., :3].mean(-1); al = b[..., 3]; depth = N.distance_transform_edt(np.pad(al > 128, 1))[1:-1, 1:-1]; yy, xx = np.mgrid[0:h, 0:w]
    pale = (al > 20) & (lum > 118) & (depth < 16) & (((yy < 128) & (xx > 380)) | (yy > 280) & (xx < 690)); pale = N.binary_dilation(pale, iterations=2) & (al > 20); fur = ~pale & (al > 245) & (lum > 55) & (lum < 118); i = N.distance_transform_edt(~fur, return_distances=False, return_indices=True); to = N.gaussian_filter(b[..., :3][i[0], i[1]], (2, 2, 0)); b[..., :3][pale] = to[pale]
    eye = np.zeros((h, w), bool)
    for cx, cy, rx, ry in ((742, 238, 20, 14), (802, 250, 13, 15)): eye |= ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 < 1
    skin = ~eye & N.binary_dilation(eye, iterations=9) & (lum > 62) & (lum < 112); i = N.distance_transform_edt(~skin, return_distances=False, return_indices=True); to = N.gaussian_filter(b[..., :3][i[0], i[1]], (4, 4, 0)); m = N.gaussian_filter(eye.astype(float), 1.5)[..., None]; b[..., :3] = b[..., :3] * (1 - m) + to * m
    b[..., 3] = np.where((yy < 128) & (al < 90), 0, al); P = Pic(w, h); P.line([(343, 129), (333, 146), (318, 166), (302, 180)], 3, 4, INK); P.line(low[1:], 4.4, 4.2, INK)
    # (white eyes with nothing in them looked dead: they are shut, he is out of breath)
    for cx, cy, r, a in ((743, 238, 13, .22), (801, 250, 9, -.5)): t = np.linspace(.12, np.pi - .12, 9); P.line([(cx + r * np.cos(q) * np.cos(a) - r * .62 * np.sin(q) * np.sin(a), cy - 2 + r * np.cos(q) * np.sin(a) + r * .62 * np.sin(q) * np.cos(a)) for q in t], 3.2, 3.2, INK)
    P.over(b)
for p, frames in {1: {(858, 0, 716, 484): spear}, 2: {(0, 0, 1032, 376): lies}}.items():
    q = R / f'src/assets/story/hd/guard-{p}.webp'; a = np.asarray(Image.open(q).convert('RGBA')).astype(float).copy()
    for (x, y, w, h), f in frames.items(): f(a[y:y + h, x:x + w])
    Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA').save(q, quality=95, method=6, exact=True); print(p, q.stat().st_size)
