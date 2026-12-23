#!/usr/bin/env python3
"""
The far country a World 5 level sees as it climbs (ENG-LIGHT, 12-22; 5-7): the evening's own hills (w5twi1-far and its sky), with what no height can have in it
painted out: the smear and the twig left in the sky at the picture's join, the tree top that hung in the air over it, the cut edge of the big crown, the white
flowers close by. Then the same hills by moonlight, under an open sky with the night painting's own moon (w5night-far) and stars: hill on hill as the one turns
into the other. The night painting itself stands in a clearing, its trees as tall as the picture: up at the top of the great tree they stood beside him still.

  tools/art/w5/highfar.py       writes src/assets/backdrops/w5high1-far, -sky (dusk and evening) and w5high2-far, -sky (moon) .webp    (numpy, pillow, opencv)
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parents[3] / 'src/assets/backdrops'
load = lambda n, m='RGB': np.asarray(Image.open(D / f'{n}.webp').convert(m)).astype(np.float32)
smooth = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


def save(n, rgb, a=None):
    q = np.clip(rgb, 0, 255) if a is None else np.dstack([np.clip(rgb, 0, 255), a])
    Image.fromarray(q.round().astype('uint8'), 'RGB' if a is None else 'RGBA').save(D / f'{n}.webp', quality=86, alpha_quality=92, method=6)
    print(n, q.shape)


def fill(im, bad, sx, sy):
    """`bad` painted over from what is round it (the picture joins its own other side), its edge soft"""
    w = im.shape[1]
    good = 1 - cv2.dilate(bad.astype(np.float32), np.ones((9, 9)))
    roll = lambda q: np.concatenate([q, q, q], axis=1)
    g = roll(good)
    num, den = cv2.GaussianBlur(roll(im * good[..., None]), (0, 0), sigmaX=sx, sigmaY=sy), cv2.GaussianBlur(g, (0, 0), sigmaX=sx, sigmaY=sy)
    # (deep inside a wide place nothing near is left to go by: what is far off counts there, very little)
    fn, fd = cv2.GaussianBlur(roll(im * good[..., None]), (0, 0), sigmaX=sx * 2, sigmaY=sy * 8), cv2.GaussianBlur(g, (0, 0), sigmaX=sx * 2, sigmaY=sy * 8)
    f = ((num + fn * 1e-3) / np.maximum(den + fd * 1e-3, 1e-9)[..., None])[:, w:2 * w]
    soft = cv2.GaussianBlur(roll(cv2.dilate(bad.astype(np.float32), np.ones((9, 9)))), (0, 0), 5)[:, w:2 * w]
    m = np.maximum(soft, 1 - good)[..., None]
    return im * (1 - m) + f * m


far, sky4 = load('w5twi1-far'), load('w5twi1-sky', 'RGBA')
sky, alpha = sky4[..., :3], sky4[..., 3]
H, W = far.shape[:2]
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
poly = lambda pts, h=H: cv2.fillPoly(np.zeros((h, W), np.uint8), [np.array(pts, np.int32)], 1).astype(bool)

# the hills: everything under the first dark or deep violet px of a column (the ridge, its trees)
lum = far.mean(axis=2)
# ---- the sky over them: its smear, its twig, its blot
bad = poly([(0, 0), (260, 0), (120, 130), (60, 150), (0, 150)]) | poly([(200, 110), (232, 112), (205, 215), (184, 330), (172, 344), (140, 340), (160, 300), (172, 220), (178, 170)]) | poly([(290, 85), (400, 85), (400, 155), (290, 155)])
bad |= poly([(W - 60, 0), (W, 0), (W, 150), (W - 60, 110)])
ground = (lum < 128) & ~bad
far = np.where(bad[..., None], fill(far, bad | ground, 90, 7), far)
edge = cv2.GaussianBlur(bad.astype(np.float32), (0, 0), 6) * (~ground)
far = far * (1 - edge[..., None]) + cv2.GaussianBlur(far, (0, 0), sigmaX=14, sigmaY=3) * edge[..., None]
# ---- the big crown: its cut corner taken off, a round lobe in its place
corner = poly([(130, 405), (262, 425), (304, 492), (232, 505), (176, 560), (160, 640), (130, 640)])
far = np.where(corner[..., None], fill(far, corner | (far.mean(axis=2) < 44), 34, 12), far)
ink = cv2.GaussianBlur(cv2.line(np.zeros((H, W), np.float32), (122, 561), (190, 545), 1, 6, cv2.LINE_AA), (0, 0), 0.8)[..., None]  # (the near hill's edge runs on to it)
far = far * (1 - ink) + np.array([20, 14, 44.0]) * ink
lobe = np.zeros((H, W), np.float32)
for c, r in (((262, 556), (92, 78)), ((206, 590), (54, 48))):
    cv2.ellipse(lobe, c, r, 0, 0, 360, 1, -1, cv2.LINE_AA)
lobe = cv2.GaussianBlur(lobe, (0, 0), 1)[..., None]
far = far * (1 - lobe) + np.median(far[470:560, 340:420].reshape(-1, 3), axis=0) * lobe
# ---- the flowers and their buds: the hill, then the dark leaves, in their place
bright = (far.min(axis=2) > 95) & (Y > 735) & (X < 720)
green = (far[..., 1] > far[..., 2] + 6) & (Y > 800) & (X < 720) & (far[..., 1] > 40)
flower = cv2.dilate((bright | green).astype(np.uint8), np.ones((25, 25))).astype(bool)
flower = cv2.morphologyEx(flower.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((61, 61))).astype(bool)
far = np.where(flower[..., None], fill(far, flower | (far.mean(axis=2) < 34), 40, 14), far)
bush = np.zeros((H, W), np.float32)
for c, r in (((250, 960), (120, 92)), ((356, 938), (104, 84)), ((470, 930), (110, 82)), ((585, 965), (90, 74)), ((400, 1190), (330, 260))):
    cv2.ellipse(bush, c, r, 0, 0, 360, 1, -1, cv2.LINE_AA)
bush = cv2.GaussianBlur(bush, (0, 0), 1)[..., None]
far = far * (1 - bush) + np.array([7, 6, 20.0]) * bush
plain = far.copy()  # (what the night is made from)
# ---- the trees and the leaves on the hills: near black, they stood forward of the boughs he stands on (the lead, 12-23). Far things pale into the air: the nearer the
# picture's foot the less, and nothing as dark as his way
AIR = np.array([92, 62, 142.0])
dark = 1 - smooth(far.mean(axis=2), 34, 84)
dark = cv2.GaussianBlur(dark, (0, 0), 0.8)[..., None]
far = far * (1 - 0.62 * dark) + AIR * 0.62 * dark
save('w5high1-far', far)
# ---- the sky's own strip: the tree top that hung in it, the smears under it
tree = cv2.dilate((sky.mean(axis=2) < 120).astype(np.uint8), np.ones((31, 31))).astype(bool)
bs = tree | poly([(0, 0), (430, 0), (420, 190), (700, 260), (690, 440), (300, 420), (240, 513), (0, 513)], sky.shape[0])
bs |= poly([(W - 90, 0), (W, 0), (W, 513), (W - 90, 513)], sky.shape[0])
s1 = fill(sky, bs | (X[:513] > W - 620), 170, 16)
back = smooth(X[:513], W - 620, W - 120)[..., None]  # (a cloud that ran into the join thins out)
s1 = np.where(X[:513, :, None] > W - 660, sky * (1 - back) + s1 * back, s1)
save('w5high1-sky', s1, alpha)

# ---- by moonlight. The hills: the same shapes, from the night painting's own darks to its pale distance
night = load('w5night-far')
l = plain.mean(axis=2)
mask = np.zeros((H, W), bool)
top = np.array([int(np.argmax(l[:, x] < 122)) for x in range(W)])
solid = (l < 122) & (Y >= top[None, :])
solid |= Y >= np.maximum.reduce([top + 0, np.full(W, 470)])[None, :]
pale = cv2.medianBlur(((~solid) & (plain[..., 0] < plain[..., 2] + 4) & (Y > 345)).astype(np.uint8), 21).astype(bool)  # (the palest hills, at the back)
stops = np.array([0, 20, 45, 62, 105, 150, 200.0])
ramp = np.array([[19, 35, 68], [20, 38, 73], [18, 36, 70], [18, 36, 70], [38, 70, 112], [56, 96, 138], [70, 112, 152.0]])
hill = np.dstack([np.interp(l, stops, ramp[:, i]) for i in range(3)])
# the sky: the night painting's, read down its open middle, on up into the strip over it
col = np.median(night[:, 1080:1360], axis=1)[:520]
col = np.vstack([col, np.repeat(col[-1:], H - 520, axis=0)])
OVER = sky.shape[0]
up = load('w5night-sky')[:, 1000:1400]
upc = np.median(up, axis=1)
lap = round(0.05 * H)  # (scenery.ts SKY_OVERLAP)
allc = np.vstack([upc[: OVER - lap], col])
allc = cv2.GaussianBlur(allc[:, None, :].astype(np.float32), (0, 0), sigmaX=0.1, sigmaY=26)[:, 0]
open_ = np.repeat(allc[:, None, :], W, axis=1)
# the moon, its own light round it, and the stars: small ones, a few larger
MX, MY, R = 1560, OVER - lap + 322, 132
YY, XX = np.mgrid[0:open_.shape[0], 0:W].astype(np.float32)
d = np.hypot((XX - MX + W / 2) % W - W / 2, YY - MY)
for reach, k in ((760, 0.34), (330, 0.42)):
    g = np.clip(1 - d / reach, 0, 1)[..., None] ** 2 * k
    open_ = open_ * (1 - g) + np.array([112, 170, 196.0]) * g
rng = np.random.default_rng(57)
stars = np.zeros(open_.shape[:2], np.float32)
for _ in range(210):
    x, y = rng.uniform(12, W - 12), rng.uniform(16, OVER + 360)
    if np.hypot(x - MX, y - MY) < 330:
        continue
    r = rng.choice([1.3, 1.7, 2.4], p=[0.6, 0.3, 0.1])
    s = np.zeros_like(stars[int(max(0, y - 8)):int(y + 9), int(x - 8):int(x + 9)])
    yy, xx = np.mgrid[0:s.shape[0], 0:s.shape[1]]
    s = np.exp(-(((xx - 8) ** 2 + (yy - min(8, y)) ** 2) / (2 * (r * 0.62) ** 2))) * rng.uniform(0.35, 0.95)
    stars[int(max(0, y - 8)):int(y + 9), int(x - 8):int(x + 9)] = np.maximum(stars[int(max(0, y - 8)):int(y + 9), int(x - 8):int(x + 9)], s)
open_ = open_ * (1 - stars[..., None]) + np.array([206, 226, 240.0]) * stars[..., None]
disc = cv2.GaussianBlur((d < R).astype(np.float32), (0, 0), 1.1)[..., None]
shade = np.array([206, 232, 236.0]) * (1 - 0.10 * np.clip((YY - MY + R) / (2 * R), 0, 1))[..., None]
open_ = open_ * (1 - disc) + shade * disc
nf = open_[OVER - lap:OVER - lap + H].copy()
m = cv2.GaussianBlur((solid | pale).astype(np.float32), (0, 0), 1.0)[..., None]
nf = nf * (1 - m) + hill * m
save('w5high2-far', nf)
save('w5high2-sky', open_[:OVER], alpha)
