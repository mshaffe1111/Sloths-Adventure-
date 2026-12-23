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


def paint(part, petals=True, deep=VIOLET, petal=PETAL):
    im = np.asarray(Image.open(D / f'w5twi2-{part}.webp').convert('RGBA')).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3:]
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
for part, petal in (('mid', PETAL * 0.74), ('near', PETAL * 0.86)):
    rgb, a, _ = paint(part, petal=petal)
    save(part, rgb, a)
# the far country: its pale trees are leaves, not petals; only the flowers close by are pink, and the last light stands low over the hills
rgb, a, _ = paint('far', petals=False, deep=np.array([0.52, 0.40, 0.78]))
H, W = rgb.shape[:2]
src = np.asarray(Image.open(D / 'w5twi2-far.webp').convert('RGB')).astype(np.float32)
pinks = cv2.GaussianBlur((step(src[..., 0] - src[..., 1], 45, 85) * step(src[..., 1], 40, 90)).astype(np.float32), (0, 0), 1)[..., None]
Y = np.linspace(0, 1, H)[:, None]
low = step(Y, 0.56, 0.66)[..., None]
near = np.clip(cv2.GaussianBlur(step(src.min(axis=2), 165, 205), (0, 0), 1), 0, 1)[..., None]
rgb = rgb * (1 - low * np.maximum(near, pinks)) + src * PETAL * low * np.maximum(near, pinks)
# DAWN, low on the hills (the lead, 12-23: it comes after 5-8's moon, and the Queen's garden is lilac and rose): thin gold on the ridge, rose over it, gone into the violet
# (the sky there is the picture's only rose: its trees and hills are all bluer)
warm = step(src[..., 0] - src[..., 2], -34, 14) * step(src.mean(axis=2), 150, 185) * (1 - step(Y, 0.41, 0.46))
warm = cv2.GaussianBlur(warm.astype(np.float32), (0, 0), 2.5)[..., None]
gold = step(Y, 0.30, 0.40)[..., None]
dawn = (np.array([204, 128, 184.0]) * (1 - gold) + np.array([246, 200, 176.0]) * gold) * (src.mean(axis=2, keepdims=True) / 208)
k = warm * (0.62 + 0.24 * gold)
rgb = rgb * (1 - k) + dawn * k
save('far', rgb, a)
rgb, a, _ = paint('sky', petals=False, deep=np.array([0.52, 0.40, 0.78]))
save('sky', rgb, a)
