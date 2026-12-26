#!/usr/bin/env python3
"""6-9's backdrop (w6roof): the far trunks ran out at the painting's top and its sky was the same picture turned over, so upright, with the roof of leaves lifted at noon, the trunks
met themselves in a diamond. The forest's top is closed there with crowns: cut from w6honey, which has them whole against a clear sky, in the far trees' own green. The bright
opening in the middle stays as it was painted. Reads the two old files, writes the two new ones:
    python3 tools/art/w6/rooftop.py <old far> <old sky> <honey far> <honey sky> <out dir>
(ENG-LIGHT, 12-23)"""
import sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter

far_p, sky_p, hfar_p, hsky_p, out = sys.argv[1:6]
OVER = 0.05  # scenery.ts SKY_OVERLAP


def whole(fp, sp):
    f, k = Image.open(fp).convert('RGBA'), Image.open(sp).convert('RGBA')
    at = k.height - int(f.height * OVER)
    o = Image.new('RGBA', (f.width, at + f.height))
    o.paste(f, (0, at))
    o.alpha_composite(k)
    return o.convert('RGB'), f, k, at


pic, far, sky, at = whole(far_p, sky_p)
honey = whole(hfar_p, hsky_p)[0]
W = pic.width


def crown(im, x0, x1, y0, y1, split, open_, trunk=None, twin=0):
    """one crown's leaves out of a painting: darker than what is behind it (`split`), its branches, moss and trunk opened away (px), the one piece, no hole in it. `trunk`: x0, x1, y of the box its own trunk stands in;
    `twin`: only half of it stands clear: its other half is itself turned round, this much smaller"""
    lum = np.asarray(im.convert('L').crop((x0, y0, x1, y1))).astype(float)
    disc = lambda r: np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r
    m = lum < split
    if trunk:
        m[trunk[2]:, trunk[0]:trunk[1]] = False
    if twin:
        h, w = m.shape
        t = np.asarray(Image.fromarray(m[:, ::-1]).resize((int(w * twin), int(h * twin)), Image.NEAREST))
        j = np.zeros((h, w + t.shape[1] - 30), bool)
        j[:, :w] = m
        j[h - t.shape[0]:, w - 30:] |= t
        m = j
    m = ndimage.binary_opening(ndimage.binary_closing(np.pad(m, 60), disc(12)), disc(open_))
    n, _ = ndimage.label(m)
    m = ndimage.binary_fill_holes(n == np.bincount(n.ravel())[1:].argmax() + 1)
    ys, xs = np.where(m)
    m = m[ys.min() - 4:ys.max() + 5, xs.min() - 4:xs.max() + 5]
    return np.clip(ndimage.gaussian_filter(m.astype(float), 1.1) * 1.6 - 0.3, 0, 1)


OWN = crown(pic, 510, 888, 90, 350, 36, 13, trunk=(200, 378, 228), twin=0.8)
HALF = crown(honey, 1836, 2130, 60, 338, 140, 13, twin=0.86)

base = np.asarray(pic).astype(float)
# how bright the painting is up there, by row: the crowns go dark toward the top as it does
row = np.asarray(pic.convert('L').resize((1, pic.height))).astype(float)[:, 0]
row = np.convolve(np.pad(row, 60, 'edge'), np.ones(121) / 121, 'valid')
o = base.copy()


rnd = np.random.default_rng(6)


def put(solid, cx, cy, k, flip, tone):
    """one crown, its middle at cx, cy; k its size; tone: 0 far and pale .. 1 near and dark. Rounded as the painting's are: lit from over its left shoulder, dark at its foot"""
    h, w = int(solid.shape[0] * k), int(solid.shape[1] * k)
    s = np.asarray(Image.fromarray((solid * 255).astype('uint8')).resize((w, h), Image.LANCZOS)).astype(float) / 255
    if flip:
        s = s[:, ::-1]
    m = np.pad(s, 30)
    inside = ndimage.distance_transform_edt(m > 0.5)
    line = np.clip(1 - np.abs(inside - 1.6) / 1.7, 0, 1)
    # (its lobes: where the silhouette, moved down and in, no longer covers itself, the leaves over it catch the light)
    lit = np.zeros_like(m)
    for d, a in ((14, 0.36), (30, 0.22), (56, 0.12)):
        lit += a * np.clip(m - np.roll(np.roll(m, d, 0), int(d * 0.35), 1), 0, 1)
    lit = ndimage.gaussian_filter(lit, 2.2) * m
    foot = np.clip((np.arange(m.shape[0]) - 30) / h, 0, 1)[:, None]
    fill = np.array([30, 92, 64.0]) * (1.2 - 0.42 * tone)
    col = fill * (1.06 - 0.22 * foot[..., None]) + np.array([26, 50, 28.0]) * lit[..., None] * (1.15 - 0.5 * tone)
    col = col * (1 - 0.62 * line[..., None]) + np.array([10, 44, 32.0]) * 0.62 * line[..., None]
    y0, x0 = int(cy - h / 2) - 30, int(cx - w / 2) - 30
    for y in range(max(0, -y0), min(m.shape[0], o.shape[0] - y0)):
        shade = 0.66 + 0.34 * min(1, row[y0 + y] / row[at])
        xs = (np.arange(m.shape[1]) + x0) % W
        o[y0 + y, xs] = o[y0 + y, xs] * (1 - m[y][:, None]) + col[y] * shade * m[y][:, None]


# from the back to the front; x past the side comes in at the other (the picture repeats)
S = W
ROWS = [  # how high a row of crowns stands, how far apart, how big, how near; the lower the row the nearer
    (20, 300, 0.95, 0.05), (130, 330, 0.9, 0.2), (245, 310, 0.8, 0.36), (350, 290, 0.72, 0.52), (445, 270, 0.62, 0.7),
]
for n, (y, step, k, t) in enumerate(ROWS):
    # (the closed part: from the light's right side, past the picture's side, to the dark trees at its left; the lower a row the nearer its ends draw in)
    a, b = 1990 + n * 30, S + 640 - n * 25
    for i, x in enumerate(np.arange(a, b, step)):
        c = OWN if (i + n) % 3 else HALF
        put(c, x + rnd.uniform(-45, 45), y + rnd.uniform(-22, 22), k * rnd.uniform(0.88, 1.12) * (0.95 if c is HALF else 1), (i * 2 + n) % 3 == 0, t + rnd.uniform(-0.06, 0.06))

# the dark trees in front are the painting's own: they stand before the new crowns as they did before the old wood
L = np.asarray(pic.convert('L')).astype(float)
front = np.clip((46 - L) / 12, 0, 1)
front[:, :500] = front[:, 2300:] = 0
# (whole trees only: the thin dark lines of the old wood behind are no trees)
n, _ = ndimage.label(front > 0.25)
big = np.bincount(n.ravel()) > 6000
big[0] = False
front = (ndimage.grey_dilation(front, size=(3, 3)) * ndimage.binary_dilation(big[n], iterations=2))[..., None]
o = o * (1 - front) + base * front

new = Image.fromarray(np.clip(o + 0.5, 0, 255).astype('uint8'))
nsky = new.crop((0, 0, W, sky.height)).convert('RGBA')
nsky.putalpha(sky.getchannel('A'))
nfar = new.crop((0, at, W, at + far.height)).convert('RGBA')
if far.getextrema()[3][0] == 255:
    nfar = nfar.convert('RGB')
nsky.save(f'{out}/w6roof-sky.webp', quality=82, method=6)
nfar.save(f'{out}/w6roof-far.webp', quality=82, method=6)
new.save(f'{out}/whole.png')
