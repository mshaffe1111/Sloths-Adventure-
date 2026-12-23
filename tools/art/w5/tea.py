#!/usr/bin/env python3
"""
5-6's own far country, the tea hour (ENG-LIGHT, 12-23): the amber dusk (w5dusk2) with its sky in honey and apricot, and its near-black stalks, leaves and trees paled
into the hills' plum. Black, they stood right behind the crates and steps he reads (the lead); and the hot tea is pure amber, so the sky behind it is not (DIRECT-56).

w5dusk2's own near-blacks (5-2's end, 5-5's) are paled the same, its sky as it was.

  tools/art/w5/tea.py ORIG  writes src/assets/backdrops/w5dusk2-far.webp from ORIG, the picture as it was at 2aefee463, and
                            writes src/assets/backdrops/w5tea-far, -sky .webp      (needs numpy, pillow, opencv); the trees before it are w5dusk2's (paintedBackdrops.ts TREES_OF)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parents[3] / 'src/assets/backdrops'
step = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
PLUM, HONEY, PEACH = np.array([98, 56, 122.0]), np.array([250, 206, 150.0]), np.array([238, 172, 160.0])


def sky(rgb):
    """the orange to honey, the hot pink to peach; its clouds keep their shape"""
    warm = step(rgb[..., 0], 170, 215) * step(rgb[..., 0] - rgb[..., 2], -10, 40)
    amber = step(rgb[..., 0] - rgb[..., 2], 60, 150)[..., None]
    l = rgb.mean(axis=2, keepdims=True) / 178
    to = (HONEY * amber + PEACH * (1 - amber)) * np.clip(l, 0.8, 1.06)
    k = 0.58 * cv2.GaussianBlur(warm.astype(np.float32), (0, 0), 1)[..., None]
    return rgb * (1 - k) + to * k


def pale(rgb):
    dark = cv2.GaussianBlur((1 - step(rgb.mean(axis=2), 30, 88)).astype(np.float32), (0, 0), 0.8)[..., None]
    return rgb * (1 - 0.66 * dark) + PLUM * 0.66 * dark


orig = Path(sys.argv[1])
q = pale(np.asarray(Image.open(orig).convert('RGB')).astype(np.float32))
Image.fromarray(np.clip(q, 0, 255).round().astype('uint8'), 'RGB').save(D / 'w5dusk2-far.webp', quality=88, method=6)
for part in ('far', 'sky'):
    im = np.asarray(Image.open(orig if part == 'far' else D / f'w5dusk2-{part}.webp').convert('RGBA')).astype(np.float32)
    rgb = sky(im[..., :3])
    if part == 'far':
        rgb = pale(rgb)
    q = np.clip(rgb, 0, 255) if part == 'far' else np.dstack([np.clip(rgb, 0, 255), im[..., 3]])
    Image.fromarray(q.round().astype('uint8'), 'RGB' if part == 'far' else 'RGBA').save(D / f'w5tea-{part}.webp', quality=86, alpha_quality=92, method=6)
    print(part, q.shape)
