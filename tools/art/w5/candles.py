#!/usr/bin/env python3
"""
5-9's own evening, "candles" (ENG-LIGHT, 12-23; the lead: 5-6 and 5-9 were one grey-violet picture, their flowers washed out). A wash laid over the twilight set greyed
all of it alike. Here its own pictures (w5twi2) are painted over by what each thing is: the wood and the hills down into deep violet, the orchids pink, and a
pale dawn low on the hills.

  tools/art/w5/candles.py       writes src/assets/backdrops/w5candles-far, -sky, -mid, -near .webp      (needs numpy, pillow, opencv); then tools/art/w5/seams.py
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parents[3] / 'src/assets/backdrops'
step = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
VIOLET, MOSS, PETAL = np.array([0.60, 0.44, 0.84]), np.array([0.50, 0.58, 0.80]), np.array([0.90, 0.55, 0.76])


def paint(part, petals=True, deep=VIOLET, petal=PETAL, over=None):
    im = np.asarray(Image.open(D / f'w5twi2-{part}.webp').convert('RGBA')).astype(np.float32)
    rgb, a = im[..., :3] if over is None else over, im[..., 3:]
    hi, lo = rgb.max(axis=2), rgb.min(axis=2)
    # a petal: pale and hardly coloured, or pink already; the lines on it go with it
    pale = step(lo, 150, 205)
    pink = step(rgb[..., 0] - rgb[..., 1], 38, 80) * step(rgb[..., 2] - rgb[..., 1], 10, 40) * step(hi, 130, 180)
    m = cv2.GaussianBlur(np.maximum(pale, pink) if petals else np.zeros_like(hi), (0, 0), 1.2)[..., None]
    # (deeper into the shade a little more, so the wood keeps its form under the violet)
    l = rgb.mean(axis=2, keepdims=True) / 255
    green = step(rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2]), 2, 26)[..., None]  # (moss, vines and ferns keep a cold green)
    body = 255 * (rgb / 255) ** (1.12 - 0.12 * l) * (deep * (1 - green) + MOSS * green)
    flower = rgb * petal
    return body * (1 - m) + flower * m, a, m


def save(part, rgb, a):
    q = np.clip(rgb, 0, 255) if part == 'far' else np.dstack([np.clip(rgb, 0, 255), a])
    Image.fromarray(q.round().astype('uint8'), 'RGB' if part == 'far' else 'RGBA').save(D / f'w5candles-{part}.webp', quality=84, alpha_quality=92, method=6)
    print(part, q.shape)


# (the flowers on the trees a shade under those close by: what he picks and what bites stands out from them)
# he climbs four thousand px here, and the far country's one great tree, its crown at the top of the picture, went up beside him: it is painted out, sky and hills in its place
def treeless(part):
    im = np.asarray(Image.open(D / f'w5twi2-{part}.webp').convert('RGBA')).astype(np.float32)
    q, h, w = im[..., :3], im.shape[0], im.shape[1]
    lum = q.mean(axis=2)
    if part == 'far':  # (its crown, its trunk and its vines: never the pale trees on the hills, whose twigs are as dark)
        own = np.zeros((h, w), np.uint8)
        for pts in ([(0, 0), (w, 0), (w, 272), (0, 272)], [(0, 200), (432, 200), (420, 300), (322, 392), (250, 590), (150, 590), (50, 450), (0, 450)],
                    [(430, 200), (770, 200), (770, 400), (560, 400), (560, 300), (430, 300)], [(2470, 200), (w, 200), (w, 370), (2520, 370)]):
            own |= cv2.fillPoly(np.zeros((h, w), np.uint8), [np.array(pts, np.int32)], 1)
        dark = (own > 0) & (lum < 112)
    else:
        dark = lum < 150
    bad = cv2.dilate(dark.astype(np.uint8), np.ones((15, 15) if part == 'far' else (41, 41))).astype(bool)
    g = cv2.dilate(bad.astype(np.float32), np.ones((5, 5)))
    # (worked out on a small copy: what comes in is only soft sky and mist)
    sm = lambda v: cv2.resize(v, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    roll = lambda v: np.concatenate([v, v, v], axis=1)
    keep = sm(1 - g)
    seen = roll(sm(q * (1 - g)[..., None]))
    f, got = np.zeros((h // 8, w // 8, 3), np.float32), np.zeros((h // 8, w // 8, 1), np.float32)
    for k in (1, 2.5, 7):
        num, den = cv2.GaussianBlur(seen, (0, 0), sigmaX=7.5 * k, sigmaY=1.1 * k), cv2.GaussianBlur(roll(keep), (0, 0), sigmaX=7.5 * k, sigmaY=1.1 * k)
        cut = slice(w // 8, 2 * (w // 8))
        v, d = (num / np.maximum(den, 1e-6)[..., None])[:, cut], np.clip(den[:, cut, None] * 6, 0, 1)
        f, got = f + v * d * (1 - got), got + d * (1 - got)
    f = cv2.resize(f / np.maximum(got, 1e-4), (w, h), interpolation=cv2.INTER_CUBIC)
    m = cv2.GaussianBlur(g, (0, 0), 4)[..., None]
    m = np.maximum(m, g[..., None])
    return q * (1 - m) + f * m


for part, petal in (('mid', PETAL * 0.74), ('near', PETAL * 0.86)):
    rgb, a, _ = paint(part, petal=petal)
    save(part, rgb, a)
# the far country: its pale trees are leaves, not petals; only the flowers close by are pink, and the last light stands low over the hills
src = treeless('far')
rgb, a, _ = paint('far', petals=False, deep=np.array([0.52, 0.40, 0.78]), over=src)
H, W = rgb.shape[:2]
pinks = cv2.GaussianBlur((step(src[..., 0] - src[..., 1], 45, 85) * step(src[..., 1], 40, 90)).astype(np.float32), (0, 0), 1)[..., None]
Y = np.linspace(0, 1, H)[:, None]
low = step(Y, 0.56, 0.66)[..., None]
near = np.clip(cv2.GaussianBlur(step(src.min(axis=2), 165, 205), (0, 0), 1), 0, 1)[..., None]
rgb = rgb * (1 - low * np.maximum(near, pinks)) + src * PETAL * 0.78 * low * np.maximum(near, pinks)
# DAWN, low on the hills (the lead, 12-23: it comes after 5-8's moon, and the Queen's garden is lilac and rose): thin gold on the ridge, rose over it, gone into the violet
# (the sky there is the picture's only rose: its trees and hills are all bluer)
warm = step(src[..., 0] - src[..., 2], -34, 14) * step(src.mean(axis=2), 150, 185) * (1 - step(Y, 0.41, 0.46))
warm = cv2.GaussianBlur(warm.astype(np.float32), (0, 0), 2.5)[..., None]
gold = step(Y, 0.30, 0.40)[..., None]
dawn = (np.array([204, 128, 184.0]) * (1 - gold) + np.array([246, 200, 176.0]) * gold) * (src.mean(axis=2, keepdims=True) / 208)
k = warm * (0.62 + 0.24 * gold)
rgb = rgb * (1 - k) + dawn * k
save('far', rgb, a)
rgb, a, _ = paint('sky', petals=False, deep=np.array([0.52, 0.40, 0.78]), over=treeless('sky'))
save('sky', rgb, a)
