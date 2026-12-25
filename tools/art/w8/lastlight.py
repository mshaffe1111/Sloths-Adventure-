#!/usr/bin/env python3
"""THE LAST LIGHT WITH NO STAR IN IT (8-1; ENG-W5T, 12-24): World 8's sunset, mended with its own paint, nothing bought.
   python3 tools/art/w8/lastlight.py <out dir>      reads src/assets/backdrops/w8sunset-*.webp as git has them at REV, writes the three it changes
   far, sky   every star and shooting star is painted over with the sky round it (8-1 ends on the FIRST star)
   mid        its left end was a bough of leaves cut straight through, a square block in the open where the strip meets itself: it ends in leaves now
"""
import io, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
REV, D = '0a618114f42d169182098571384d718444343589', 'src/assets/backdrops/'
out = sys.argv[1]
def was(name): return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{REV}:{D}{name}'], capture_output=True, check=True).stdout))
def grow(m, n): return np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(n))) > 127
def starless(rgb, tall, thr, keep):
    """what is brighter than the sky round it, small or thin, goes; the sky round it is the middle value of a wide window"""
    im = Image.fromarray(rgb).crop((0, 0, rgb.shape[1], tall)); w, h = im.size
    small = im.resize((w // 6, h // 6), Image.BOX).filter(ImageFilter.MedianFilter(27)).filter(ImageFilter.GaussianBlur(3)).resize((w, h), Image.BICUBIC)
    a, b = np.array(im).astype(float), np.array(small).astype(float)
    la, lb = a.min(axis=2), b.min(axis=2)      # (a star is white: its LOWEST channel stands out; a pink cloud's green does not)
    m = grow((la - lb) > thr, 3) & keep(a, b)
    # (by a tree or a rock its own edge stands out of the blur too: nothing there is a star, and none of it is painted over)
    dark = a.max(axis=2) < 118; tree = grow(dark, 45) & ((la - lb) < 90); m = grow(m & ~tree, 21) & ~grow(dark, 7)
    soft = np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float)[..., None] / 255
    # (what stands beside a star is the best paint for it: spread the unmasked sky into the holes, coarse to fine)
    fill, wgt = a * ~m[..., None], (~m).astype(float)
    acc = np.zeros_like(a); got = np.zeros((h, w))
    for r in (5, 11, 23, 45):
        f = np.stack([np.array(Image.fromarray(fill[..., c].astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float) for c in range(3)], 2)
        g = np.array(Image.fromarray((wgt * 255).astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float) / 255
        ok = (got == 0) & (g > 0.25); acc[ok] = f[ok] / g[ok][:, None]; got[ok] = 1
    acc[got == 0] = b[got == 0]
    acc = np.stack([np.array(Image.fromarray(np.clip(np.where(m, acc[..., c], a[..., c]), 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(4))).astype(float) for c in range(3)], 2)
    res = rgb.copy(); res[:h] = np.clip(a * (1 - soft) + acc * soft, 0, 255).astype('uint8'); return res, m
# far: down to where the first peaks' trees stand among the stars; a tree or a rock is never lighter than its sky
far = np.array(was('w8sunset-far.webp').convert('RGB'))
f2, m = starless(far, 560, 26, lambda a, b: ((b[..., 2] > b[..., 1] + 45) & (a.min(axis=2) > 118)) | (a.min(axis=2) > 195))
Image.fromarray(f2).save(f'{out}/w8sunset-far.webp', quality=90, method=6); print('far: painted over', round(100 * m.mean(), 2), '% of the sky')
sky = np.array(was('w8sunset-sky.webp').convert('RGBA')); s2, m = starless(sky[..., :3], 340, 9, lambda a, b: b[..., 2] > b[..., 1] + 45)
# (and at its foot, over the sun, stood a piece of some other picture, a shore with a white bar over it: the sky to its left and right runs on through there)
h, w = s2.shape[:2]; yy, xx = np.mgrid[:h, :w]; x0, x1 = 1230, 2440; col = lambda a, b: np.stack([np.convolve(np.pad(s2[:, a:b, c].astype(float).mean(1), 20, 'edge'), np.ones(41) / 41, 'valid') for c in range(3)], 1)
t = np.clip((xx - x0) / (x1 - x0), 0, 1)[..., None]; run = col(x0 - 60, x0)[:, None] * (1 - t) + col(x1, x1 + 60)[:, None] * t
k = np.clip((xx - x0) / 110, 0, 1) * np.clip((x1 - xx) / 110, 0, 1) * np.clip((yy - 250) / 60, 0, 1); s2 = np.clip(s2 * (1 - k[..., None]) + run * k[..., None], 0, 255).astype('uint8')
Image.fromarray(np.dstack([s2, sky[..., 3]])).save(f'{out}/w8sunset-sky.webp', quality=86, method=6); print('sky:', round(100 * m.mean(), 2), '%')
# mid: the bough cut off by the strip's left end becomes a clump of leaves at the end of its branch, its vine hung from the branch; the tree at the right end, whose top was a haze with a scrap over it, gets its
# top back. Every new edge has the dark line the painting gives its foliage
from PIL import ImageDraw
mid = np.array(was('w8sunset-mid.webp').convert('RGBA')).astype(float); K, INK = 4, np.array([24, 22, 40.])
def shaped(x0, y0, w, h, rounds, poly):
    """alpha of the drawn shape, and of what is inside its line"""
    sh = Image.new('L', (w * K, h * K), 0); d = ImageDraw.Draw(sh); d.polygon([((x - x0) * K, (y - y0) * K) for x, y in poly], fill=255)
    for x, y, r in rounds: d.ellipse([(x - x0 - r) * K, (y - y0 - r) * K, (x - x0 + r) * K, (y - y0 + r) * K], fill=255)
    f = lambda m: np.array(m.resize((w, h), Image.LANCZOS)).astype(float) / 255
    return f(sh), f(sh.filter(ImageFilter.MinFilter(4 * K + 1)))
# the clump (all under it down to the ground's grass goes, but the vine)
x0, y0, w, h = 0, 770, 130, 300; p = mid[y0:y0 + h, x0:x0 + w]; was_a = p[..., 3].copy()
m, n = shaped(x0, y0, w, h, [(92, 806, 15), (66, 812, 19), (40, 822, 20), (24, 842, 19), (18, 866, 18), (30, 888, 17), (52, 898, 17), (76, 894, 13), (96, 884, 12)], [(130, 770), (100, 790), (60, 800), (24, 840), (20, 868), (50, 900), (90, 892), (130, 890), (130, 770)])
yy, xx = np.mgrid[y0:y0 + h, x0:x0 + w]; branch = (xx > 84) & (yy > 884) & (yy < 935); vine = (xx > 118) & (yy > 984) & (yy < 1069)
line = (m - n).clip(0, 1) * (xx < 100) * (was_a > 128); p[..., :3] = p[..., :3] * (1 - line[..., None]) + INK * line[..., None]
p[..., 3] = np.where(branch | vine, was_a, was_a * m)
# the tree's top
x0, y0, w, h = 1740, 690, 260, 110; p = mid[y0:y0 + h, x0:x0 + w]; a = p[..., 3:] / 255; yy, xx = np.mgrid[y0:y0 + h, x0:x0 + w]
base = np.array(Image.fromarray(np.repeat(p[88:92, :, :3].mean(0, keepdims=True), h, 0).astype('uint8')).filter(ImageFilter.GaussianBlur(14))).astype(float) * 1.05
solid = p[..., :3] * a + base * (1 - a); T = [(1750, 772, 17), (1776, 762, 19), (1802, 756, 21), (1830, 750, 22), (1860, 748, 21), (1888, 750, 22), (1916, 752, 20), (1938, 762, 18)]
m, n = shaped(x0, y0, w, h, T, [(1740, 768)] + [(x, y) for x, y, r in T] + [(1948, 776), (1948, 800), (1740, 800)]); q = (yy < 782)
line = (m - n).clip(0, 1) * (yy < 778) * (xx > 1741); solid = solid * (1 - line[..., None]) + INK * line[..., None]
fade = np.clip((xx - 1740) / 5, 0, 1); al = np.where(q, np.maximum(m * 255, np.where(yy > 762, p[..., 3], 0)), np.maximum(p[..., 3], m * 255)); p[..., :3] = p[..., :3] * (1 - fade[..., None]) + solid * fade[..., None]; p[..., 3] = p[..., 3] * (1 - fade) + al * fade
im = Image.fromarray(np.clip(mid, 0, 255).astype('uint8'))
v = Image.new('RGBA', (130 * K, 130 * K)); d = ImageDraw.Draw(v); t = np.linspace(0, 1, 40); d.line([(((1 - k) ** 2 * 86 + 2 * k * (1 - k) * 80 + k * k * 119) * K, ((1 - k) ** 2 * 6 + 2 * k * (1 - k) * 74 + k * k * 99) * K) for k in t], fill=(28, 26, 42, 255), width=4 * K, joint='curve')
im.alpha_composite(v.resize((130, 130), Image.LANCZOS), (0, 900))
im.save(f'{out}/w8sunset-mid.webp', quality=88, method=6)
