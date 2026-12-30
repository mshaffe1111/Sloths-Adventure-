"""THE ENDING'S CARD OF THE SKY SOVEREIGN (ART-W6, 12-30; $0): the eagle of 4-10 over her two young, slate wings, her crest, and without the General's collar, for this is weeks after. Before, it showed a brown checkered one.
python3 reference/art/ending-cards/sovereign.py   (from src/sky-sovereign-before.webp; src/sovereign-parts.png is 4-10's own puppet, gliding: tools/art/w4-410/puppet.py without its band, drawn by whosHigherHer.ts; where the iron was she gets feathers here)"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
D = Path(__file__).parent; C = D.parents[2] / 'src/assets/story/cards/sky-sovereign.webp'; OX, OY = 420, 160; INK = (14, 16, 24, 255)
old = np.asarray(Image.open(D / 'src/sky-sovereign-before.webp').convert('RGB')).astype(float); H, W = old.shape[:2]
def area(p, soft=0): m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(x + OX, y + OY) for x, y in p], fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)) if soft else m) / 255.
# THE OLD ONE'S PLACE
gone = area([(18, 40), (120, 62), (240, 62), (330, 62), (400, 96), (470, 146), (500, 140), (505, 100), (545, 92), (600, 104), (640, 140), (640, 156), (690, 116), (760, 80), (885, 84), (885, 100), (1000, 112), (1118, 98), (1112, 122), (1086, 160), (1044, 176), (990, 196), (900, 216), (800, 236), (700, 262), (580, 272), (556, 300), (556, 334), (606, 372), (600, 400), (580, 420), (540, 414), (524, 392), (520, 420), (494, 452), (456, 440), (452, 402), (348, 402), (346, 372), (326, 330), (326, 286), (420, 270), (330, 262), (180, 246), (120, 240), (66, 222), (28, 196), (28, 176), (56, 160), (10, 116), (12, 96), (60, 100), (18, 66)]) > .5
young = area([(672, 292), (1010, 292), (1012, 580), (672, 580)]) > .5; bg = old.copy()
def lay(where, dx, dy=0, soft=8, k=.8):
    global bg
    s = np.roll(old, (dy, dx), (0, 1)); bad = np.roll(gone | young, (dy, dx), (0, 1)); m = area(where, soft) * (1 - np.asarray(Image.fromarray((N.binary_dilation(bad, iterations=4) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(4))) / 255.); ring = (m > .5) & ~gone; off = np.median((old - s)[ring], 0) * k if ring.sum() > 200 else 0; bg = bg * (1 - m[..., None]) + np.clip(s + off, 0, 255) * m[..., None]; done[m > .6] = True
done = ~gone
# (the cliff's face goes on up under her right wing; the rest is sky and mist)
for dx, dy in ((0, -100), (40, -120), (-60, -130), (150, -125)): lay([(1000, 160), (1130, 120), (1130, 290), (1000, 290)], 0, dy) if dx == 0 else lay([(686, 172), (1010, 172), (1010, 292), (640, 292)], dx, dy)
lay([(4, 84), (138, 70), (138, 250), (4, 250)], 128); lay([(4, 84), (138, 70), (138, 250), (4, 250)], 60, 100)
sky = gone & ~done; small = cv2.resize(cv2.inpaint(cv2.resize(bg.round().clip(0, 255).astype('uint8'), (W // 4, H // 4), interpolation=cv2.INTER_AREA), cv2.dilate(cv2.resize((sky * 255).astype('uint8'), (W // 4, H // 4), interpolation=cv2.INTER_AREA), np.ones((3, 3))), 9, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC).astype(float); small = N.gaussian_filter(small, (5, 5, 0)); w = N.gaussian_filter(N.binary_dilation(sky, iterations=3).astype(float), 2.5)[..., None]; bg = bg * (1 - w) + (small + np.random.default_rng(3).normal(size=(H, W, 1)) * 1.4) * w
# (the tree at her wing's tip ended in a cut: one of its own sprays hangs over it, twice)
for dx, dy in ((-52, -262), (-66, -212), (-40, -170)): t = np.roll(old, (dy, dx), (0, 1)); m = np.roll(area([(34, 392), (70, 384), (172, 420), (172, 478), (70, 480), (30, 462)], 7), (dy, dx), (0, 1))[..., None]; bg = bg * (1 - m) + np.minimum(bg, t) * m
# HER RUFF: rows of feathers from her cheek back over the place of the iron
her = Image.open(D / 'src/sovereign-parts.png').convert('RGBA'); her = her.crop(her.getbbox()); u = her.width / 1400
def feather(im, x, y, a, long, wide, col):
    Z = 3; l = Image.new('RGBA', (int(long * 2.6 * Z), int(long * 2.6 * Z)), col + (0,)); d = ImageDraw.Draw(l); o = long * 1.3; up = [(o + long * t, o - wide * np.sin(np.pi * min(1, t * .9 + .1)) * (1 - .25 * t)) for t in np.linspace(0, 1, 16)]; lo = [(o + long * t, o + wide * np.sin(np.pi * min(1, t * .9 + .1)) * (1 - .25 * t)) for t in np.linspace(0, 1, 16)]
    P = [(p * Z, q * Z) for p, q in up + [(o + long * 1.12, o)] + lo[::-1]]; d.polygon(P, fill=col + (255,)); d.line([(p * Z, q * Z) for p, q in up[5:] + [(o + long * 1.12, o)] + lo[:4:-1]], fill=INK, width=int(3.1 * Z), joint='curve'); d.line([((o + long * .3) * Z, o * Z), ((o + long * .85) * Z, o * Z)], fill=tuple(int(v * .72) for v in col) + (255,), width=int(1.6 * Z)); l = l.rotate(-np.degrees(a), resample=Image.BICUBIC).resize((l.width // Z, l.height // Z), Image.LANCZOS); im.alpha_composite(l, (max(0, round(x - o)), max(0, round(y - o))))
ruff = Image.new('RGBA', her.size, (0, 0, 0, 0)); T, B = RUFF = ((744, 238), (752, 384))
for row, (dx, long, col) in enumerate([(-14, 62, (128, 134, 148)), (8, 58, (160, 165, 176)), (30, 54, (190, 194, 203))]):
    n = 7
    for i in range(n): t = (i + (.5 if row % 2 else 0)) / (n - .5); x = T[0] + (B[0] - T[0]) * t + dx + 10 * np.sin(np.pi * t); y = T[1] + (B[1] - T[1]) * t; feather(ruff, x * u, y * u, np.pi + .42 - .84 * t + .1 * (i % 2), long * u, 13 * u, col)
# (only on her: under her head, and nothing of it hangs in the air)
l = Image.new('RGBA', (her.width * 2, her.height * 2), INK[:3] + (0,)); d = ImageDraw.Draw(l); d.polygon([(x * u * 2, y * u * 2) for x, y in ((812, 366), (792, 378), (768, 396), (740, 411), (736, 372), (790, 340))], fill=(168, 173, 184, 255)); d.line([(x * u * 2, y * u * 2) for x, y in ((816, 367), (803, 371), (789, 380), (768, 397), (738, 411))], fill=INK, width=int(5 * u * 2), joint='curve'); her.alpha_composite(l.resize(her.size, Image.LANCZOS))
a = np.asarray(her).astype(float); r = np.asarray(ruff).astype(float); yy, xx = np.mgrid[0:her.height, 0:her.width] / u; head = N.gaussian_filter((((xx - 838) / 98) ** 2 + ((yy - 284) / 78) ** 2 < 1).astype(float), 2); r[..., 3] *= (1 - head) * (N.gaussian_filter(N.binary_dilation(a[..., 3] > 128, iterations=3).astype(float), 1)); her.alpha_composite(Image.fromarray(r.round().clip(0, 255).astype('uint8'), 'RGBA'))
s = 1100 / her.width; q = her.resize((1100, round(her.height * s)), Image.LANCZOS); c = np.asarray(q).astype(float); c[..., :3] = c[..., :3] * np.array((1.0, .99, .95)) + np.array((6, 6, 4)); o = Image.fromarray(bg.round().clip(0, 255).astype('uint8')).convert('RGBA'); o.alpha_composite(Image.fromarray(c.round().clip(0, 255).astype('uint8'), 'RGBA'), (OX + 4, OY + 6)); o.convert('RGB').save(C, quality=90, method=6); print(C.stat().st_size, q.size)
