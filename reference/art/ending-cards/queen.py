"""THE ENDING'S CARD OF THE QUEEN (ART-W6, 12-30; $0): the hostess of 5-10, her lace on her head, her true smile and her cup in her hand, and without the General's collar, for this is weeks after. Before, it showed another spider.
python3 reference/art/ending-cards/queen.py   (from src/tarantula-queen-before.webp; src/queen-free.png is her own parts put together by 5-10's drawing (teaArt.ts drawQueen, face `true`), her throat bare: w5-queen/coat.py neck() before its band)
The old spider is cut out exactly: between her legs table, trunk and moss are the painting's own. Behind her legs each goes on for itself: the mist and its bushes, the trunk down to its foot, the moss with its line. All numbers are px of the card."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
from scipy.interpolate import make_interp_spline
D = Path(__file__).parent; C = D.parents[2] / 'src/assets/story/cards/tarantula-queen.webp'; rng = np.random.default_rng(5); GY = 866 # (her ground)
old = np.asarray(Image.open(D / 'src/tarantula-queen-before.webp').convert('RGB')).astype(float); H, W = old.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(float)
def area(p, soft=0, Z=3):
    m = Image.new('L', (W * Z, H * Z), 0); ImageDraw.Draw(m).polygon([(x * Z, y * Z) for x, y in p], fill=255); m = np.asarray(m.resize((W, H), Image.BOX)).astype(float) / 255; return N.gaussian_filter(m, soft) if soft else m
def line(a, p, w, col=(38, 34, 28), rough=.7, seed=1, fade=(.12, .12), Z=3):
    """one line of ink as the painting has them: a little uneven, thinner at its ends"""
    p = np.array(p, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; f = make_interp_spline(t, p, min(3, len(p) - 1)); u = np.linspace(0, 1, int(t[-1] * 3)); q = f(u * t[-1]); r = np.random.default_rng(seed); n = N.gaussian_filter1d(r.normal(size=(len(u), 2)), 9, axis=0) * rough * 5; k = np.minimum(1, np.minimum(u / max(fade[0], 1e-3), (1 - u) / max(fade[1], 1e-3))); ww = w * (.35 + .65 * k) * (1 + .3 * N.gaussian_filter1d(r.normal(size=len(u)), 14) * 3)
    l = Image.new('L', (W * Z, H * Z)); d = ImageDraw.Draw(l)
    for (x, y), v in zip(q + n, ww): d.ellipse([(x - v / 2) * Z, (y - v / 2) * Z, (x + v / 2) * Z, (y + v / 2) * Z], fill=255)
    m = (np.asarray(l.resize((W, H), Image.BOX)) / 255.)[..., None] * .92; return a * (1 - m) + np.array(col) * m
# THE OLD ONE, exactly: what is dark, thick, and what is shut in by it
box = area([(945, 892), (948, 850), (985, 745), (1005, 640), (1050, 565), (1140, 525), (1262, 535), (1290, 575), (1360, 580), (1450, 610), (1530, 680), (1575, 770), (1606, 905), (1220, 918), (1020, 916)]) > .5; table = area([(900, 750), (1018, 750), (1019, 762), (1046, 778), (1046, 792), (1008, 812), (900, 815)]) > .5
dark = (old.max(-1) < 118) & box & ~table; crown = area([(1278, 590), (1330, 598), (1400, 600), (1402, 670), (1350, 684), (1290, 650)]) > .5; dark = N.binary_opening(dark, iterations=2) | (crown & box); gone = N.binary_fill_holes(dark) & ~table; lab, n = N.label(gone); sz = N.sum(gone, lab, range(1, n + 1)); gone = np.isin(lab, 1 + np.nonzero(sz > 300)[0]); gone = N.binary_dilation(gone, iterations=6)
gone |= area([(1040, 795), (1062, 795), (1066, 850), (1030, 880), (1022, 850)]) > .5; gone &= ~(area([(1280, 505), (1360, 500), (1400, 560), (1390, 598), (1330, 590), (1312, 575), (1272, 568)]) > .5); keep_table = table & ~(area([(1019, 745), (1060, 745), (1060, 772), (1046, 778), (1030, 766)]) > .5); gone &= ~keep_table; gone |= area([(960, 738), (1062, 738), (1062, 822), (960, 822)]) > .5
gone |= (area([(1356, 792), (1416, 792), (1416, 880), (1356, 880)]) > .5) | (area([(945, 832), (1000, 832), (1000, 884), (945, 884)]) > .5) & ~N.binary_dilation(table, iterations=2); gone |= (area([(985, 836), (1046, 836), (1046, 884), (985, 884)]) > .5) | N.binary_dilation((old.max(-1) < 165) & (np.abs(yy - GY) < 17) & (xx > 938) & (xx < 1606) & ~((xx > 1590) & (yy > 872)), iterations=3)
g = np.maximum(N.gaussian_filter(gone.astype(float), 1.1), gone)[..., None]; new = np.zeros((H, W, 3)); full = np.zeros((H, W))
moved = lambda dx, dy=0: np.roll(old, (dy, dx), (0, 1)); usable = ~N.binary_dilation(gone | table, iterations=4); clean = lambda dx, dy=0, more=None: np.roll(usable if more is None else usable & more, (dy, dx), (0, 1))
def put(m, src): global new; new = new * (1 - m[..., None]) + src * m[..., None]
def cloth(where, ways, col, take=None, soft=2.2):
    """`where` filled from the picture's own paint, moved each of `ways` until it is full, its light brought to the place's own along the seam; what no way reaches gets `col`"""
    out = np.ones((H, W, 3)) * np.array(col, float); full = np.zeros((H, W))
    for dx, dy in ways:
        ok = clean(dx, dy, take) & (where > 0); ring = ok & N.binary_dilation(gone, iterations=12) & ~N.binary_dilation(gone, iterations=2) & (full < .1); s = moved(dx, dy); off = np.median((old - s)[ring], 0) if ring.sum() > 150 else 0; off = np.clip(off, -26, 26)
        m = N.gaussian_filter(N.binary_erosion(ok, iterations=2).astype(float), soft) * (1 - full); m = np.where(ok, m, 0); out = out * (1 - m[..., None]) + (s + off) * m[..., None]; full = np.maximum(full, np.minimum(1, full + m))
    return out
# 1. THE AIR: hills, mist and its bushes
air = (yy < GY + 12).astype(float); put(np.ones((H, W)), cloth(air, [(-640, 0), (-190, 0), (-300, 0), (-560, -8), (-420, 4), (-240, 10)], (226, 200, 176), take=(xx < 1262) & (xx > 1030) & (yy < 560) | (xx > 1620) & (yy < 856)))
# (low down it is plain mist and plain moss: the gaps close from both their sides, along the ground, not up and down)
def across(a, m, y0, y1):
    out = a.copy()
    for y in range(y0, y1):
        x = np.nonzero(~m[y, 900:1660])[0] + 900
        for ch in range(3): out[y, 900:1660, ch] = np.interp(np.arange(900, 1660), x, N.median_filter(a[y, x, ch], 9))
    return out
closed = N.binary_dilation(gone, iterations=2) | N.binary_dilation(table, iterations=6) | (area([(880, 826), (958, 826), (958, 896), (880, 896)]) > .5); # (not from the napkin and the leaf by the table)
lowm = across(old, closed, 740, 930); air2 = across(old, closed | (yy > 862) | (xx > 1262) & (xx < 1470) & (yy > 790), 740, 862); air2[862:890] = air2[861]
blur = lambda a, v, h: N.gaussian_filter(a, (v, h, 0)); air2 = blur(air2, 5, 7); put(np.clip((yy - 766) / 40, 0, 1) * (yy < GY + 12), air2)
# 2. THE TRUNK behind her goes down to its foot
L = [(1306, 500), (1306, 600), (1302, 700), (1293, 780), (1280, 838), (1268, GY + 4)]; Rr = [(1458, 500), (1457, 600), (1456, 700), (1455, 780), (1460, 836), (1470, GY - 4)]; trunk = area(L + Rr[::-1]); left, right = np.interp(yy, *zip(*[(y, x) for x, y in L])), np.interp(yy, *zip(*[(y, x) for x, y in Rr])); u = np.clip((xx - left) / (right - left), 0, 1)
bark = np.median(old[575:600, 1428:1450].reshape(-1, 3), 0); mossy = np.median(old[818:856, 1374:1398].reshape(-1, 3), 0); down = N.gaussian_filter(np.clip((yy - 730 + 26 * np.sin(xx / 19) + 14 * np.sin(xx / 7.3)) / 74, 0, 1), 3)[..., None]; t = bark * (1 - down) + mossy * down
t = t * (.80 + .30 * np.sin(np.pi * np.clip(u * .9 + .12, 0, 1)))[..., None] + N.gaussian_filter(rng.normal(size=(H, W, 1)), (16, 2.2, 0)) * 60 + N.gaussian_filter(rng.normal(size=(H, W, 1)), (5, 5, 0)) * 40; put(trunk, t)
new = line(new, L, 3, (58, 44, 28), .7, 3, (.01, .05)); new = line(new, Rr, 3, (58, 44, 28), .7, 4, (.01, .05))
for i, (x, y0, y1) in enumerate(((1328, 640, 760), (1352, 690, 838), (1300, 800, 856), (1388, 780, 852), (1440, 690, 800))): new = line(new, [(x, y0), (x - 3, (y0 * 2 + y1) / 3), (x + 2, (y0 + 2 * y1) / 3), (x - 4, y1)], 1.8, (84, 68, 40), .6, 20 + i, (.2, .5))
vine = [(1414, 578), (1421, 625), (1414, 690), (1404, 750), (1411, 806), (1402, 862)]; new = line(new, vine, 15, (70, 72, 34), .25, 31, (0, .1)); new = line(new, vine, 11, (128, 134, 72), .25, 31, (0, .1)); new = line(new, [(x - 2, y) for x, y in vine], 3, (156, 160, 92), .25, 31, (0, .3))
# 3. THE MOSS, and its line where it was hidden
floor = np.array([(940, 881), (960, 873), (984, 858), (1008, 852), (1032, 860), (1046, 870), (1062, 871), (1100, 868), (1135, 866), (1230, 867), (1300, 866), (1440, 866), (1458, 857), (1482, 855), (1500, 868), (1540, 877), (1610, 880)], float); fy = np.interp(xx[0], floor[:, 0], floor[:, 1]); moss = np.clip((yy - fy[None]) + .5, 0, 1)
put(moss, blur(lowm[np.maximum(np.arange(H), 878)], 1.5, 9) + N.gaussian_filter(rng.normal(size=(H, W, 1)), (1.6, 11, 0)) * 34)
new = line(new, [tuple(v) for v in floor], 2.6, (104, 70, 30), .5, 9, (.01, .01))
bg = old * (1 - g) + new * g
# (her table's right end stood under a leg: it is its left end, turned round)
ax = 901; e = area([(755, 785), (766, 774), (785, 767), (786, 757), (829, 757), (830, 760), (902, 759), (902, 809), (830, 808), (790, 801), (764, 793)], .7); xs = np.arange(ax - 160, ax + 1); em = np.zeros((H, W)); fl = np.zeros_like(old); em[:, 2 * ax - xs] = e[:, xs]; fl[:, 2 * ax - xs] = old[:, xs]; em *= np.clip((np.arange(W) - 932) / 12, 0, 1)[None]; bg = bg * (1 - em[..., None]) + fl * em[..., None]; bg = line(bg, [(976, 757), (996, 756), (1016, 757)], 2.6, (24, 16, 12), .2, 7, (.02, .02)); bg = line(bg, [(934, 840), (942, 844), (946, 853), (945, 862), (940, 870)], 2.6, (96, 74, 30), .2, 8, (.1, .1)) # (and the leaf by her table has an end)
if __name__ == '__main__':
    q = Image.open(D / 'src/queen-free.png').convert('RGBA'); a = np.asarray(q).astype(float).copy(); al = a[..., 3]; a[(al < 215) & (a[..., :3].max(-1) < 80)] = 0; q = Image.fromarray(a.astype('uint8'), 'RGBA'); k = 1.86 / 4; FX, FY = 200 * 1.86, 180 * 1.86; q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS)
    X, Y = 1336, 704; o = Image.fromarray(bg.round().clip(0, 255).astype('uint8')).convert('RGBA'); sh = Image.new('L', (W, H)); d = ImageDraw.Draw(sh)
    for x in (-92, 100): d.ellipse((X + x - 46, 897, X + x + 46, 915), fill=150)
    c = Image.new('RGBA', (W, H), (52, 44, 20, 0)); c.putalpha(sh.filter(ImageFilter.GaussianBlur(5))); o.alpha_composite(c); b = np.asarray(q).astype(float); b[..., :3] = np.clip(b[..., :3] * np.array((1.08, 1.0, .92)), 0, 255); o.alpha_composite(Image.fromarray(b.astype('uint8'), 'RGBA'), (round(X - FX), round(Y - FY))); o.convert('RGB').save(C, quality=90, method=6); print(C.stat().st_size)
