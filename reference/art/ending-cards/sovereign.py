"""THE ENDING'S CARD OF THE SKY SOVEREIGN (ART-W6, 12-30; $0): the eagle of 4-10 over her two young, slate wings, her crest, glad, and without the General's collar, for this is weeks after. Before, it showed a brown checkered one.
python3 reference/art/ending-cards/sovereign.py   (from src/sky-sovereign-before.webp; src/sovereign-parts.png is 4-10's own puppet, gliding: tools/art/w4-410/puppet.py without its band, drawn by whosHigherHer.ts; where the iron was she gets feathers here)
The old eagle is cut out exactly, and what stood behind it is painted on, each thing for itself and with its own line: the sky, the tree's crown, the hill, the cliff. All numbers are px of the card."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
from scipy.interpolate import make_interp_spline
D = Path(__file__).parent; C = D.parents[2] / 'src/assets/story/cards/sky-sovereign.webp'; INK = (14, 16, 24, 255); rng = np.random.default_rng(7)
old = np.asarray(Image.open(D / 'src/sky-sovereign-before.webp').convert('RGB')).astype(float); H, W = old.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(float)
def area(p, soft=0, Z=3):
    m = Image.new('L', (W * Z, H * Z), 0); ImageDraw.Draw(m).polygon([(x * Z, y * Z) for x, y in p], fill=255); m = np.asarray(m.resize((W, H), Image.BOX)).astype(float) / 255; return N.gaussian_filter(m, soft) if soft else m
def line(a, p, w, col=(38, 34, 28), rough=.7, seed=1, fade=(.12, .12), Z=3):
    """one line of ink as the painting has them: a little uneven, thinner at its ends"""
    p = np.array(p, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; f = make_interp_spline(t, p, min(3, len(p) - 1)); u = np.linspace(0, 1, int(t[-1] * 3)); q = f(u * t[-1]); r = np.random.default_rng(seed); n = N.gaussian_filter1d(r.normal(size=(len(u), 2)), 9, axis=0) * rough * 5; k = np.minimum(1, np.minimum(u / max(fade[0], 1e-3), (1 - u) / max(fade[1], 1e-3))); ww = w * (.35 + .65 * k) * (1 + .3 * N.gaussian_filter1d(r.normal(size=len(u)), 14) * 3)
    l = Image.new('L', (W * Z, H * Z)); d = ImageDraw.Draw(l)
    for (x, y), v in zip(q + n, ww): d.ellipse([(x - v / 2) * Z, (y - v / 2) * Z, (x + v / 2) * Z, (y + v / 2) * Z], fill=255)
    m = (np.asarray(l.resize((W, H), Image.BOX)) / 255.)[..., None] * .92; return a * (1 - m) + np.array(col) * m
# THE OLD ONE, exactly
P = [[(443, 208), (520, 232), (580, 241), (655, 241), (700, 234), (765, 229), (795, 244), (830, 278), (870, 310), (915, 314), (925, 292), (930, 274), (955, 262), (985, 258), (1012, 268), (1028, 284), (1040, 293), (1049, 310), (1046, 324), (1060, 316), (1110, 283), (1150, 256), (1190, 246), (1260, 253), (1298, 257), (1300, 266), (1360, 273), (1440, 274), (1530, 266), (1528, 272), (1500, 293), (1445, 298), (1380, 298), (1420, 304), (1499, 305), (1482, 320), (1410, 321), (1454, 330), (1448, 341), (1398, 342), (1408, 350), (1402, 356), (1374, 354), (1366, 365), (1334, 372), (1302, 380), (1264, 384), (1222, 392), (1192, 401), (1156, 409), (1142, 411), (1106, 418), (1078, 419), (1040, 423), (1000, 422), (978, 428), (978, 445), (966, 474), (966, 494), (978, 508), (1006, 514), (1018, 532), (1016, 552), (996, 570), (992, 560), (998, 540), (978, 534), (970, 548), (968, 568), (950, 564), (944, 542), (952, 516), (934, 514), (932, 536), (908, 540), (934, 566), (936, 586), (926, 596), (916, 596), (912, 610), (896, 606), (882, 598), (877, 580), (878, 560), (846, 566), (828, 562), (798, 562), (788, 554), (772, 546), (812, 502), (770, 506), (768, 494), (756, 488), (758, 476), (748, 470), (750, 458), (800, 440), (846, 426), (852, 418), (822, 424), (780, 424), (765, 418), (715, 412), (660, 402), (590, 397), (582, 392), (560, 398), (542, 394), (546, 388), (560, 376), (520, 385), (490, 380), (494, 374), (556, 342), (520, 353), (470, 362), (451, 354), (454, 347), (600, 292), (520, 299), (470, 294), (434, 263), (436, 259), (520, 268), (566, 268), (480, 252), (455, 234)]]
P += [[(960, 488), (1010, 506), (1023, 530), (1021, 556), (1000, 575), (966, 573), (942, 567), (936, 540), (952, 515)], [(882, 520), (936, 530), (941, 590), (916, 613), (880, 608), (872, 570)], [(800, 440), (980, 420), (975, 500), (940, 540), (790, 552), (770, 545), (812, 500), (760, 496), (748, 470)]]
gone = N.binary_dilation(np.max([area(p) for p in P], 0) > .5, iterations=5); g = N.gaussian_filter(gone.astype(float), 1.1); g = np.maximum(g, gone)[..., None]
# 1. THE SKY behind everything, from the sky that is seen
lum = old.mean(-1); free = (~N.binary_dilation(gone, iterations=6)) & (lum > 206) & (yy < 520); free = N.binary_erosion(free, iterations=2); k = 8; small = cv2.resize((old * free[..., None]).astype(np.float32), (W // k, H // k), interpolation=cv2.INTER_AREA); wt = cv2.resize(free.astype(np.float32), (W // k, H // k), interpolation=cv2.INTER_AREA); num, den = np.zeros_like(small), np.zeros_like(wt)
for s, f in ((2.5, 1.), (6, .06), (16, .003), (40, .0001)): num += N.gaussian_filter(small, (s, s, 0)) * f; den += N.gaussian_filter(wt, s) * f
sky = cv2.resize(num / den[..., None], (W, H), interpolation=cv2.INTER_CUBIC).astype(float) + N.gaussian_filter(rng.normal(size=(H, W, 1)), (1.2, 1.2, 0)) * 2.4; new = sky.copy()
def put(m, src): global new; new = new * (1 - m[..., None]) + src * m[..., None]
moved = lambda dx, dy=0: np.roll(old, (dy, dx), (0, 1)); clean = lambda dx, dy=0: ~N.binary_dilation(np.roll(gone, (dy, dx), (0, 1)), iterations=3)
def cloth(where, ways, col, take=None):
    """`where` filled from the picture's own paint, moved each of `ways` until it is full; what no way reaches gets `col`"""
    out = np.ones((H, W, 3)) * np.array(col, float); full = np.zeros((H, W))
    for dx, dy in ways: ok = clean(dx, dy) & (where > 0); ok &= True if take is None else np.roll(take, (dy, dx), (0, 1)); m = N.gaussian_filter(N.binary_erosion(ok, iterations=2).astype(float), 1.6) * (1 - full); m = np.where(ok, m, 0); out = out * (1 - m[..., None]) + moved(dx, dy) * m[..., None]; full = np.maximum(full, np.minimum(1, full + m))
    return out
# (low down, by her feet, it is haze: the colors round it run into it)
low_ = cv2.inpaint(cv2.resize(old.astype('uint8'), (W // 2, H // 2), interpolation=cv2.INTER_AREA), cv2.resize((gone * 255).astype('uint8'), (W // 2, H // 2), interpolation=cv2.INTER_NEAREST), 7, cv2.INPAINT_TELEA); low_ = N.gaussian_filter(cv2.resize(low_, (W, H), interpolation=cv2.INTER_CUBIC).astype(float), (5, 5, 0)); put(np.clip((yy - np.interp(xx, [700, 820, 870, 945], [484, 500, 540, 560])) / 40, 0, 1) * (xx > 700) * np.clip((884 - xx) / 40, 0, 1), low_)
slope = [(860, 598), (874, 587), (890, 575), (905, 567), (918, 571), (930, 582), (946, 600)]; put(area(slope + [(946, 660), (860, 660)], 1), np.ones((H, W, 3)) * old[612:624, 880:902].reshape(-1, 3).mean(0) + ((612 - yy) / 44).clip(0, 1)[..., None] * np.array((13, 12, 9.))); new = line(new, slope[:-1], 2.2, (58, 62, 54), .8, 6, (.02, .25))
# 2. THE HILL right of her feet
hill = [(1112, 428), (1055, 431), (1030, 440), (1010, 455), (985, 467), (970, 476), (964, 490), (959, 512), (952, 540), (943, 566), (936, 592), (932, 640), (1112, 640)]
put(area(hill), cloth(area(hill), [(-44, 0), (-84, 4), (-60, 30), (-24, -30), (-76, -40), (-104, -20)], (104, 134, 132), take=(xx > 1024) & (xx < 1066) & (yy > 450))); rim = [(985, 468), (970, 477), (964, 490), (959, 512), (952, 540), (943, 566), (936, 592)]
m = np.minimum(1, sum(N.gaussian_filter(area([(x, y) for x, y in rim] + [(x + w, y + 4) for x, y in rim[::-1]]), 2.4) * .42 for w in (26, 14))); put(m, np.ones((H, W, 3)) * np.array((203, 207, 188.))); new = line(new, rim, 2.4, (70, 66, 54), .8, 5, (.05, .4))
# 3. THE CLIFF: its face goes on up as it stands below, its edge and its top in ink
top = np.interp(xx[0], [1090, 1112, 1138, 1165, 1200, 1250, 1312, 1345, 1440, 1466, 1474, 1490], [303, 288, 268, 261, 263, 266, 268, 264, 266, 277, 318, 332]); low = np.full(W, 0.)
for x in range(1080, 1492): c = np.nonzero(gone[:, x])[0]; low[x] = (c.max() if len(c) else 340) + 5
cliff = area([(1106, 424), (1110, 384), (1106, 350), (1098, 322), (1090, 303)] + [(x, top[x]) for x in range(1092, 1476, 6)] + [(1476, 322), (1484, 336), (1484, 424)]); face = old.copy()
for x in range(1086, 1486): v = x + 104 if 1146 < x < 1268 else x; b, c = int(low[x]), int(low[min(v, 1490)]); y = np.arange(int(top[x]) - 4, b); q = c + 72 - np.abs(72 - (b - y) % 144); lift = (b - y) / 130.; face[y, x] = old[q, v] * (1 + .10 * lift[:, None]) + np.array((10, 10, 6)) * lift[:, None] # (not the plant on it: that part from beside it)
edge = np.clip((xx - np.interp(yy, [303, 322, 350, 384, 424], [1090, 1098, 1106, 1110, 1106])) / 30, 0, 1); stone = (1 - edge) * (xx < 1150); face = face * (1 - stone[..., None] * .8) + np.array((158, 146, 138.)) * stone[..., None] * .8; put(cliff, face)
moss = np.clip(1 - (yy - np.interp(xx, np.arange(W), top)) / 13, 0, 1) * cliff; put(N.gaussian_filter(moss, 1.2) * .75 * (.75 + .25 * np.sin(xx / 5) * np.sin(xx / 13)), np.ones((H, W, 3)) * np.array((112, 124, 104.)))
new = line(new, [(1106, 422), (1110, 384), (1106, 350), (1098, 322), (1089, 303)], 3.4, (26, 26, 28), seed=2, fade=(.02, .1)); new = line(new, [(1088, 304), (1112, 289), (1138, 269), (1165, 262), (1200, 264), (1250, 267), (1312, 269), (1345, 265)], 3, (30, 32, 30), 1.1, 3); new = line(new, [(1466, 279), (1472, 298), (1474, 318), (1486, 336)], 3.2, (26, 30, 32), seed=4, fade=(.05, .02))
for i, (x0, y1, dx) in enumerate([(1152, 414, 6), (1206, 398, -5), (1262, 386, 7), (1330, 376, -4), (1392, 356, 5)]): t = top[x0] + 18 + 6 * (i % 2); new = line(new, [(x0, y1), (x0 + dx, (y1 + t) / 2), (x0 + dx * .4, t)], 1.9, (40, 52, 56), .8, 10 + i, (.02, .4))
# 4. THE TREE'S CROWN at the left: its leaves go on, and its edge
crown = [(424, 250), (441, 254), (450, 256), (462, 268), (456, 272), (474, 274), (488, 286), (482, 289), (504, 291), (522, 300), (530, 308), (516, 320), (488, 328), (500, 338), (522, 344), (518, 350), (540, 356), (554, 368), (546, 373), (556, 382), (546, 397), (522, 408), (480, 406), (430, 396), (414, 320)]
leaf = (old[..., 1] > old[..., 0] + 6) & (lum < 150) & (xx > 290) & (xx < 545) & (yy > 255) & (yy < 412); leaf = N.binary_opening(leaf, iterations=2)
put(area(crown), cloth(area(crown), [(70, -6), (84, 12), (110, 4), (58, 26), (96, -22), (40, -30), (124, 30)], (78, 106, 100), take=leaf))
for i, p in enumerate([[(441, 254), (450, 256), (462, 268), (456, 272)], [(456, 272), (474, 274), (488, 286), (482, 289)], [(482, 289), (504, 291), (522, 300), (531, 308), (516, 320), (488, 328)], [(486, 328), (500, 337), (522, 344), (518, 350)], [(517, 350), (540, 356), (555, 368), (546, 373)], [(546, 373), (557, 383), (546, 397), (524, 408)]]):
    new = line(new, p, 2.3, (62, 46, 32), .5, 30 + i, (.06, .2)); q = np.array(p, float); new = line(new, [tuple(v) for v in q + np.array((-4.5, 3.5))], 3.2, (142, 128, 100), .5, 50 + i, (.3, .3))
for i, p in enumerate([[(430, 276), (452, 282), (470, 296)], [(440, 300), (462, 304), (486, 316)], [(436, 344), (462, 346), (492, 352)], [(470, 366), (500, 366), (528, 372)], [(462, 388), (492, 392), (522, 392)]]): new = line(new, p, 1.7, (44, 62, 60), .6, 70 + i, (.3, .4))
# 5. THE WIND under her: its lines run out
for i, p in enumerate([[(774, 511), (794, 497), (812, 480)], [(766, 549), (792, 534), (822, 512), (842, 492)], [(806, 566), (840, 548), (872, 524)]]): new = line(new, p, 2.2, (92, 80, 60), .4, 90 + i, (.02, .75))
bg = old * (1 - g) + new * g
# HER RUFF: rows of feathers from her cheek back over the place of the iron
her = Image.open(D / 'src/sovereign-parts.png').convert('RGBA')
# (GLAD: her cheek lifts her eye from below, and the corner of her beak goes up. Px of the parts' picture: her eye's middle is at 1377, 567)
Z = 3; l = Image.new('RGBA', (400 * Z, 300 * Z), (190, 195, 206, 0)); d = ImageDraw.Draw(l); at = lambda q: [((x - 1200) * Z, (y - 430) * Z) for x, y in q]; e = np.linspace(0, 1, 40); arc = [(1324 + 106 * t, 606 - 19 * np.sin(np.pi * t)) for t in e]
eye = Image.new('L', l.size, 0); ImageDraw.Draw(eye).ellipse((*at([(1318, 505)])[0], *at([(1437, 634)])[0]), fill=255); fill = Image.new('L', l.size, 0); ImageDraw.Draw(fill).polygon(at(arc + [(1446, 650), (1310, 650)]), fill=255); both = Image.fromarray(np.minimum(np.asarray(eye), np.asarray(fill))); cheek = Image.new('RGBA', l.size, (190, 195, 206, 255)); cheek.putalpha(both.filter(ImageFilter.GaussianBlur(2.2 * Z)).point(lambda v: min(255, int(v * 1.25)))); l.alpha_composite(cheek)
for (x, y), v in zip(at(arc), np.sin(np.pi * np.linspace(.12, .88, 40))): d.ellipse((x - 2.9 * Z * v, y - 2.9 * Z * v, x + 2.9 * Z * v, y + 2.9 * Z * v), fill=INK)
sm = make_interp_spline([0, 1, 2, 3], [(1388, 638), (1370, 637), (1356, 628), (1349, 614)], 3)(np.linspace(0, 3, 120))
for (x, y), v in zip(at(sm), np.linspace(2.9, 1.3, 120)): d.ellipse((x - v * Z, y - v * Z, x + v * Z, y + v * Z), fill=INK)
her.alpha_composite(l.resize((400, 300), Image.LANCZOS), (1200, 430)); her = her.crop(her.getbbox()); u = her.width / 1400
def feather(im, x, y, a, long, wide, col):
    Z = 3; l = Image.new('RGBA', (int(long * 2.6 * Z), int(long * 2.6 * Z)), col + (0,)); d = ImageDraw.Draw(l); o = long * 1.3; up = [(o + long * t, o - wide * np.sin(np.pi * min(1, t * .9 + .1)) * (1 - .25 * t)) for t in np.linspace(0, 1, 16)]; lo = [(o + long * t, o + wide * np.sin(np.pi * min(1, t * .9 + .1)) * (1 - .25 * t)) for t in np.linspace(0, 1, 16)]
    P = [(p * Z, q * Z) for p, q in up + [(o + long * 1.12, o)] + lo[::-1]]; d.polygon(P, fill=col + (255,)); d.line([(p * Z, q * Z) for p, q in up[5:] + [(o + long * 1.12, o)] + lo[:4:-1]], fill=INK, width=int(3.1 * Z), joint='curve'); d.line([((o + long * .3) * Z, o * Z), ((o + long * .85) * Z, o * Z)], fill=tuple(int(v * .72) for v in col) + (255,), width=int(1.6 * Z)); l = l.rotate(-np.degrees(a), resample=Image.BICUBIC).resize((l.width // Z, l.height // Z), Image.LANCZOS); im.alpha_composite(l, (max(0, round(x - o)), max(0, round(y - o))))
ruff = Image.new('RGBA', her.size, (0, 0, 0, 0)); T, B = ((744, 238), (752, 384))
for row, (dx, long, col) in enumerate([(-14, 62, (128, 134, 148)), (8, 58, (160, 165, 176)), (30, 54, (190, 194, 203))]):
    n = 7
    for i in range(n): t = (i + (.5 if row % 2 else 0)) / (n - .5); x = T[0] + (B[0] - T[0]) * t + dx + 10 * np.sin(np.pi * t); y = T[1] + (B[1] - T[1]) * t; feather(ruff, x * u, y * u, np.pi + .42 - .84 * t + .1 * (i % 2), long * u, 13 * u, col)
l = Image.new('RGBA', (her.width * 2, her.height * 2), INK[:3] + (0,)); d = ImageDraw.Draw(l); d.polygon([(x * u * 2, y * u * 2) for x, y in ((812, 366), (792, 378), (768, 396), (740, 411), (736, 372), (790, 340))], fill=(168, 173, 184, 255)); d.line([(x * u * 2, y * u * 2) for x, y in ((816, 367), (803, 371), (789, 380), (768, 397), (738, 411))], fill=INK, width=int(5 * u * 2), joint='curve'); her.alpha_composite(l.resize(her.size, Image.LANCZOS))
# (only on her: under her head, and nothing of it hangs in the air)
a = np.asarray(her).astype(float); r = np.asarray(ruff).astype(float); ey, ex = np.mgrid[0:her.height, 0:her.width] / u; head = N.gaussian_filter((((ex - 838) / 98) ** 2 + ((ey - 284) / 78) ** 2 < 1).astype(float), 2); r[..., 3] *= (1 - head) * (N.gaussian_filter(N.binary_dilation(a[..., 3] > 128, iterations=3).astype(float), 1)); her.alpha_composite(Image.fromarray(r.round().clip(0, 255).astype('uint8'), 'RGBA'))
s = 1100 / her.width; q = her.resize((1100, round(her.height * s)), Image.LANCZOS); c = np.asarray(q).astype(float); c[..., :3] = c[..., :3] * np.array((1.0, .99, .95)) + np.array((6, 6, 4)); o = Image.fromarray(bg.round().clip(0, 255).astype('uint8')).convert('RGBA'); o.alpha_composite(Image.fromarray(c.round().clip(0, 255).astype('uint8'), 'RGBA'), (424, 166)); o.convert('RGB').save(C, quality=90, method=6); print(C.stat().st_size, q.size)
