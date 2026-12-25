#!/usr/bin/env python3
"""THE NIGHT BEFORE ITS FIRST STAR (8-1's end; ENG-W5T, 12-24): World 8's own night, its stars painted over with the sky round them, so the star that comes out there is the only one. Nothing bought.
   python3 tools/art/w8/firststar.py <out dir>      reads src/assets/backdrops/w8night-far.webp and -sky.webp, writes w8first-far.webp and -sky.webp; its trees and near strip are w8night's (paintedBackdrops.ts TREES_OF)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
D, out = 'src/assets/backdrops/', sys.argv[1]
def pil(m): return Image.fromarray((m * 255).astype('uint8'))
def grow(m, n): return np.array(pil(m).filter(ImageFilter.MaxFilter(n))) > 127
def small(m, most):
    """only what stands by itself and is no bigger than a star"""
    h, w = m.shape; seen = np.zeros_like(m); keep = np.zeros_like(m)
    for y0, x0 in zip(*np.nonzero(m)):
        if seen[y0, x0]: continue
        seen[y0, x0] = True; stack, blob = [(y0, x0)], []
        while stack:
            y, x = stack.pop(); blob.append((y, x))
            for v, u in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1), (y - 1, x - 1), (y + 1, x + 1), (y - 1, x + 1), (y + 1, x - 1)):
                if 0 <= v < h and 0 <= u < w and m[v, u] and not seen[v, u]: seen[v, u] = True; stack.append((v, u))
        q = np.array(blob)
        if np.ptp(q[:, 0]) <= most and np.ptp(q[:, 1]) <= most: keep[q[:, 0], q[:, 1]] = True
    return keep
def blank(rgb, thr, alone):
    im = Image.fromarray(rgb); w, h = im.size; a = np.array(im).astype(float)
    b = np.array(im.resize((w // 5, h // 5), Image.BOX).filter(ImageFilter.MedianFilter(21)).filter(ImageFilter.GaussianBlur(2)).resize((w, h), Image.BICUBIC)).astype(float)
    # (a star and its glow are warm: they stand out in red far more than in blue; a cloud's edge and a leaf's do so in both)
    m = ((a[..., 0] - b[..., 0]) > thr) & ((a[..., 0] - b[..., 0]) > 0.9 * (a[..., 2] - b[..., 2]))
    # (among trees, clouds and a moon: small things by themselves, on open sky)
    if alone: m = small(m & (b[..., 2] > b[..., 0] + 62) & (b[..., 0] < 56) & (b[..., 2] > 96) & (a[..., 0] > 62), 62)
    # (round a star only sky is painted, never the leaf, the vine or the cloud beside it)
    sky = (a[..., 2] > a[..., 0] + 58) & (a[..., 0] < 66) & (a[..., 2] > 84); near = grow(~sky & ~grow(m, 7), 3)
    m = grow(m, 29) & ~near if alone else grow(m, 19)
    if alone: # (two that stand in the leaves, by hand)
        yy, xx = np.mgrid[:h, :w]
        for x, y in ((2165, 70), (560, 192)): m |= (xx - x) ** 2 + (yy - y) ** 2 < 100
    fill, wgt, acc, got = a * ~m[..., None], (~m).astype(float), np.zeros_like(a), np.zeros((h, w))
    for r in (4, 9, 19, 39):
        f = np.stack([np.array(Image.fromarray(fill[..., c].astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float) for c in range(3)], 2); g = np.array(pil(wgt).filter(ImageFilter.BoxBlur(r))).astype(float) / 255
        ok = (got == 0) & (g > 0.25); acc[ok] = f[ok] / g[ok][:, None]; got[ok] = 1
    acc[got == 0] = b[got == 0]; mix = np.where(m[..., None], acc, a); mix = np.stack([np.array(Image.fromarray(np.clip(mix[..., c], 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float) for c in range(3)], 2)
    soft = np.array(pil(m).filter(ImageFilter.GaussianBlur(2))).astype(float)[..., None] / 255; return np.clip(a * (1 - soft) + mix * soft, 0, 255).astype('uint8'), m
for part, q in (('far', 88), ('sky', 86)):
    im = Image.open(f'{D}w8night-{part}.webp'); a = np.array(im.convert('RGBA')); r, m = blank(a[..., :3], 14, part == 'far')
    o = Image.fromarray(np.dstack([r, a[..., 3]]) if im.mode == 'RGBA' else r); o.save(f'{out}/w8first-{part}.webp', quality=q, method=6); print(part, im.size, im.mode, round(100 * m.mean(), 2), '% painted over')
