"""8-2's MOUNTAIN IS HIMSELF, ASLEEP (ART-W6, 12-25), $0. Painted new at full size over the outline of our own curled-up Pokey (story/hd/pokey-3.webp, 295 dots wide: too small to blow up): every part a round mass, lit from
above left, and the fur laid on it strand by strand, each layer over the one under it. His places to stand are folds of that same fur. python3 mountain.py <repo> <out dir> [quick]
All points below are in the dots of that old drawing; one of them is 4.4 px of the world (DIRECT-65), and the picture has D dots a px."""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; QUICK = len(sys.argv) > 3; D = 1.0 if QUICK else 1.5; Z = 4.4 * D; W, H = round(1298 * D), round(1210 * D); rng = np.random.default_rng(21)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); PX, PY = X / Z, Y / Z; a3 = lambda v: np.array(v, np.float32)
def curve(pts, n=12, shut=True):
    q = np.array(pts, float); o = []; N = len(q)
    for i in range(N if shut else N - 1):
        a, b, c, d = (q[(i - 1) % N], q[i], q[(i + 1) % N], q[(i + 2) % N]) if shut else (q[max(0, i - 1)], q[i], q[i + 1], q[min(N - 1, i + 2)])
        for j in range(n): t = j / n; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o if shut else o + [q[-1]])
def area(pts, soft=1., smooth=True): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(np.round((curve(pts) if smooth else np.array(pts, float)) * Z * 16))], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m.astype(np.float32) / 255, soft * D) if soft else m.astype(np.float32) / 255
OUT = [(130, 48), (100, 57), (75, 66), (55, 80), (38, 98), (24, 118), (14, 142), (10, 165), (11, 190), (17, 212), (30, 232), (50, 250), (75, 262), (100, 266), (125, 264), (150, 259), (175, 255), (200, 248), (230, 238), (255, 228), (272, 215), (281, 198), (281, 180), (276, 165), (268, 150), (270, 140), (280, 120), (286.5, 95), (286, 70), (280, 55), (270, 40), (262, 28), (250, 22), (236, 19), (222, 14), (200, 8), (180, 9), (160, 15), (145, 27), (135, 42)]
HOOD = [(130, 48), (127, 62), (126.5, 80), (130, 102), (137, 122), (146, 137), (160, 149), (178, 158), (198, 167), (220, 171), (242, 170), (260, 160), (270, 142), (280, 120), (286.5, 95), (286, 70), (280, 55), (270, 40), (262, 28), (250, 22), (236, 19), (222, 14), (200, 8), (180, 9), (160, 15), (145, 27), (135, 42)]
FACE = [(163, 79), (170, 68), (182, 59), (196, 55), (212, 55), (228, 59), (240, 68), (248, 80), (253, 90), (263, 92), (272, 99), (278, 112), (276, 126), (269, 144), (256, 158), (240, 163), (222, 165), (204, 162), (186, 153), (172, 140), (163, 127), (157, 114), (154, 100), (157, 88)]
PATCH = [(154, 90), (162, 80), (178, 75), (196, 75), (210, 80), (219, 88), (223, 98), (222, 110), (215, 121), (203, 126), (190, 124), (178, 116), (168, 111), (160, 112), (155, 112), (152, 101)]; PATCH2 = [(240, 128), (248, 120), (258, 118), (267, 124), (271, 136), (268, 150), (262, 163), (250, 165), (245, 158), (244, 148), (240, 138)]
ARM = [(120, 88), (106, 112), (97, 142), (93, 172), (98, 187), (116, 197), (138, 205), (158, 209), (174, 208), (186, 201), (193, 188), (194, 176), (188, 165), (176, 156), (158, 146), (142, 132), (130, 112)]
WRAP = [(139, 140), (125, 150), (115, 163), (109, 178), (108, 190), (118, 196.5), (135, 203), (151, 206), (153, 186), (160, 169), (168, 154), (152, 146)]
LEG = [(66, 128), (70, 150), (79, 170), (95, 187), (118, 199), (145, 208), (170, 211), (186, 206), (196, 215), (200, 235), (200, 249), (175, 256), (150, 260), (125, 265), (100, 267), (75, 263), (50, 251), (32, 233), (24, 214), (28, 190), (40, 165), (54, 142)]
PAW = [(240, 177), (258, 170), (273, 175), (281, 188), (282, 200), (273, 216), (256, 229), (238, 230), (229, 216), (229, 195)]; CHEST = [(186, 160), (262, 158), (276, 170), (268, 226), (205, 250), (186, 246), (180, 205)]
# ---- how the fur lies: (where, which way), one list a part
FLOW = {'body': [((120, 55), (-1, .35)), ((90, 62), (-1, .5)), ((60, 80), (-.8, .75)), ((38, 105), (-.5, 1)), ((20, 140), (-.12, 1)), ((13, 175), (.1, 1)), ((20, 210), (.5, 1)), ((40, 238), (.9, .7)), ((80, 255), (1, .3)), ((100, 85), (-.55, 1)), ((75, 110), (-.35, 1)), ((55, 140), (-.1, 1)), ((50, 180), (.15, 1)), ((110, 110), (-.1, 1))],
        'leg': [((66, 135), (.1, 1)), ((60, 175), (.35, 1)), ((85, 190), (.8, .7)), ((50, 215), (.5, 1)), ((80, 235), (.9, .6)), ((115, 215), (1, .4)), ((150, 225), (1, .25)), ((120, 250), (1, .15)), ((185, 235), (1, .1))],
        'arm': [((120, 95), (-.1, 1)), ((108, 125), (-.05, 1)), ((102, 160), (.15, 1)), ((128, 130), (.4, 1)), ((110, 185), (.7, .8)), ((150, 170), (.9, .6)), ((175, 175), (1, .35)), ((175, 195), (1, .1))],
        'hood': [((200, 12), (-1, .12)), ((165, 20), (-.9, .55)), ((140, 42), (-.6, 1)), ((131, 75), (0, 1)), ((136, 110), (.35, 1)), ((152, 138), (.8, .75)), ((185, 157), (1, .45)), ((225, 168), (1, 0)), ((230, 22), (.6, .5)), ((262, 34), (.7, .8)), ((280, 62), (.35, 1)), ((284, 95), (-.05, 1)), ((275, 130), (-.3, 1)), ((190, 40), (-.9, .5)), ((160, 60), (-.6, 1)), ((225, 42), (.2, .9)), ((250, 62), (.7, .9)), ((150, 90), (-.1, 1))]}
def flow(part):
    q = FLOW[part]; n = 90; gx, gy = np.meshgrid(np.linspace(0, 295, n), np.linspace(0, 275, n)); u = np.zeros((n, n)); v = np.zeros((n, n)); t = np.zeros((n, n))
    for (x, y), (a, b) in q: w = 1 / (((gx - x) ** 2 + (gy - y) ** 2) / 220 + 1) ** 2.2; l = math.hypot(a, b); u += w * a / l; v += w * b / l; t += w
    A = np.arctan2(v, u); return lambda x, y: A[np.clip((y / 275 * (n - 1)).astype(int), 0, n - 1), np.clip((x / 295 * (n - 1)).astype(int), 0, n - 1)]
def noise(s, seed): r = np.random.default_rng(seed); g = nd.gaussian_filter(r.standard_normal((276, 296)), s); g /= g.std(); return lambda x, y: g[np.clip(y.astype(int), 0, 275), np.clip(x.astype(int), 0, 295)]
def relief(m, R): d = np.clip(nd.distance_transform_edt(m > .5) / (R * Z), 0, 1); return R * Z * np.sqrt(1 - (1 - d) ** 2)
def light(z, soft): z = nd.gaussian_filter(z, soft * Z); gy, gx = np.gradient(z); n = np.dstack([-gx, -gy, np.full(z.shape, .9, np.float32)]); n /= np.linalg.norm(n, axis=2, keepdims=True); L = np.array((-.36, -.80, .48)); L /= np.linalg.norm(L); return np.clip(n @ L, 0, 1).astype(np.float32)
RAMP = [(.0, (52, 29, 24)), (.22, (94, 54, 38)), (.42, (140, 86, 51)), (.62, (179, 116, 66)), (.82, (208, 144, 84)), (1., (236, 184, 120))]
def fur_colour(l, warm=1.): return np.stack([np.interp(l, [r[0] for r in RAMP], [r[1][i] for r in RAMP]) for i in range(3)], -1) * warm
img = np.zeros((H, W, 3), np.uint8); alp = np.zeros((H, W), np.uint8)
def strands(m, shade, ang, passes, ramp=fur_colour, only=None, over=0, lock=4.5, seed=1, order=True):
    """`m`: where they grow; `shade`: how light it is there; each pass: how many a hundred dots², how long, how wide (px of the world), how much lighter, how unruly"""
    n1, n2, n3 = noise(lock, seed), noise(lock * 2.6, seed + 50), noise(1.6, seed + 90); ys, xs = np.where((m if only is None else m * only) > .5); N = len(ys)
    for dens, long, wide, up, wild in passes:
        k = int(N / 100 * dens / (D * D)); i = rng.integers(0, N, k); x, y = xs[i] / Z, ys[i] / Z; A = ang(x, y) + .34 * n1(x, y) * wild + .16 * n2(x, y) + rng.normal(0, .10 * wild, k)
        if order: s = -(x * np.cos(A) + y * np.sin(A)) + rng.normal(0, 5, k); j = np.argsort(s); x, y, A, i = x[j], y[j], A[j], i[j]   # (what grows further along the coat lies under what comes before it)
        L = long * (.55 + .8 * rng.random(k)) * D; wd = wide * (.7 + .6 * rng.random(k)) * D; b = shade[ys[i], xs[i]] + up + .055 * n1(x, y) + .035 * n3(x, y) + rng.normal(0, .035, k); C = np.clip(ramp(np.clip(b, 0, 1)), 0, 255); bend = .35 * n1(x + 9, y) * wild + rng.normal(0, .12, k)
        x *= Z; y *= Z; ca, sa = np.cos(A), np.sin(A); mx = x + ca * L * .5 - sa * L * bend * .25; my = y + sa * L * .5 + ca * L * bend * .25; tx = x + np.cos(A + bend) * L; ty = y + np.sin(A + bend) * L; P = np.stack([np.stack([x - sa * wd * .35, y + ca * wd * .35], -1), np.stack([mx - sa * wd * .5, my + ca * wd * .5], -1), np.stack([tx, ty], -1), np.stack([mx + sa * wd * .5, my - ca * wd * .5], -1), np.stack([x + sa * wd * .35, y - ca * wd * .35], -1)], 1); P = np.int32(np.round(P * 16))
        for p, c in zip(P, C.tolist()): cv2.fillConvexPoly(img, p, c, cv2.LINE_AA, 4); cv2.fillConvexPoly(alp, p, 255, cv2.LINE_AA, 4)
def ground(m, c): k = m[..., None]; img[:] = (img * (1 - k) + c * k).astype(np.uint8); alp[:] = np.maximum(alp, (m * 255).astype(np.uint8))
def cast(m, dx, dy, soft, by): return nd.shift(nd.gaussian_filter(m, soft * Z), (dy * Z, dx * Z), order=0) * by
def ramp_of(R): return lambda l, warm=1.: np.stack([np.interp(l, [r[0] for r in R], [r[1][i] for r in R]) for i in range(3)], -1) * warm
CREAM = ramp_of([(0, (120, 84, 64)), (.3, (186, 146, 110)), (.55, (226, 196, 158)), (.8, (246, 226, 194)), (1, (254, 243, 220))]); DARK = ramp_of([(0, (34, 21, 18)), (.35, (62, 40, 30)), (.65, (96, 64, 46)), (1, (138, 98, 70))])
COAT = [(2.2, 46, 9, -.10, .8), (2.6, 40, 7, -.03, 1.), (3.2, 32, 4.6, .03, 1.1), (2.2, 26, 2.6, .12, 1.2)]; SHORT = [(3., 22, 6, -.06, .7), (4., 18, 4.4, 0., .8), (3., 14, 2.4, .08, .9)]
SH = np.full((H, W), .5, np.float32)
def coat(m, ang, l, seed, passes=COAT, ramp=fur_colour, only=None): SH[m > .5] = np.clip(l, 0, 1)[m > .5]; ground(m if only is None else m * nd.gaussian_filter(only.astype(np.float32), 2), ramp(np.clip(l - .12, 0, 1))); strands(m, l, ang, passes, ramp, only, seed=seed)
def paint(m, c): k = np.clip(m, 0, 1)[..., None]; img[:] = np.clip(img * (1 - k) + np.asarray(c, float) * k, 0, 255).astype(np.uint8); alp[:] = np.maximum(alp, (k[..., 0] * 255).astype(np.uint8))
def line(q, wide, soft=.6, taper=True):
    m = np.zeros((H, W), np.uint8); c = curve(q, 24, False) * Z; n = len(c)
    for i in range(n - 1): w = wide * D * ((.25 + .75 * math.sin(math.pi * (i + .5) / (n - 1))) if taper else 1); cv2.line(m, tuple(np.int32(c[i] * 16)), tuple(np.int32(c[i + 1] * 16)), 255, max(1, round(w)), cv2.LINE_AA, 4)
    return nd.gaussian_filter(m.astype(np.float32) / 255, soft * D)
away = lambda cx, cy, tx=0., ty=0.: (lambda x, y: np.arctan2(y - cy + ty, x - cx + tx))
def cloth(m, strips, seed):
    """his bandage: strip over strip, each with its own light and a shadow under its edge, the weave to be seen"""
    r = light(relief(m, 22), 2.4); wv = nd.gaussian_filter(np.random.default_rng(seed).standard_normal((H, W)), (.5 * D, 5 * D)) + nd.gaussian_filter(np.random.default_rng(seed + 1).standard_normal((H, W)), (5 * D, .5 * D)); paint(m, CREAM(np.clip(.34 + .50 * r + .035 * wv, 0, 1)))
    for q in strips: a = line(q, 5, .8); b = nd.shift(line(q, 13, 3.), (3 * D, 2.5 * D), order=0); img[:] = (img * (1 - .34 * (b * m)[..., None]) + np.array((96, 62, 48)) * .34 * (b * m)[..., None]).astype(np.uint8); paint(nd.shift(line(q, 3.4, .7), (-3 * D, -2 * D), order=0) * m * .55, (255, 246, 226)); paint(a * m * .62, (112, 76, 58))
    d = nd.distance_transform_edt(m > .5) / D; paint(np.clip(1 - d / 9, 0, 1) * (m > .5) * .42, (104, 70, 54))
def claw(q, seed): m = area(q, .6); r = light(relief(m, 7), 1.2); paint(m, CREAM(np.clip(.30 + .66 * r, 0, 1)) * np.array((1., .965, .95))); d = nd.distance_transform_edt(m > .5) / D; paint(np.clip(1 - d / 5, 0, 1) * (m > .5) * .5, (94, 58, 48))
def fold(x, y, w, deep=50, seed=5, l0=.90, locks=None, ramp=fur_colour, lean=0., run=36, keep=None, hang=(0, 0)):
    """A PLACE TO STAND, in px of the world: his own fur thrown into a fold there, level on top and lit; at both ends it sinks back into the coat, and its locks fall into it below"""
    k = 1 / 4.4; n = locks or max(3, round(w / 58)); r = np.random.default_rng(seed); e0, e1 = run * r.uniform(.8, 1.2) + hang[0] * .7, run * r.uniform(.8, 1.2) + hang[1] * .7; q = [(x - e0, y + 30 + hang[0]), (x - e0 * .5, y + 13 + hang[0] * .32), (x - 4, y + 1), (x + 8, y)] + [(x + t * w, y) for t in (.25, .5, .75)] + [(x + w - 8, y), (x + w + 4, y + 1), (x + w + e1 * .5, y + 13 + hang[1] * .32), (x + w + e1, y + 30 + hang[1])]; low = []
    for i in range(n): u = 1 - (i + .5) / n; c = x - e0 * .4 + (w + (e0 + e1) * .4) * u; half = (w + 30) / n * .55; d = deep * (.62 + .62 * r.random()) * (.55 + .60 * math.sin(math.pi * u)); g = hang[1] * np.clip(u * 2 - 1, 0, 1) ** 1.3 + hang[0] * np.clip(1 - u * 2, 0, 1) ** 1.3; low += [(c + half * .7, y + d * .55 + 12 + g), (c + half * (r.uniform(-.25, .25) + lean), y + d + 12 + g), (c - half * .7, y + d * .62 + 12 + g)]
    m = area([(px * k, py * k) for px, py in curve(q, 8, False)] + [(px * k, py * k) for px, py in low], .5, False); m *= Y / D >= y - 1.5
    # the dark under it: soft, deepest in the middle, nothing at its ends
    mid = np.clip(1 - np.abs((X / D - x - w / 2) / (w / 2 + run * .8)), 0, 1) ** .55; s = nd.shift(nd.gaussian_filter(m, 9 * D), (20 * D, 2 * D), order=0); dk = np.clip(s * .62 * mid, 0, .8) * (alp > 0) * (Y / D > y + 8); img[:] = (img * (1 - dk[..., None]) + np.array((44, 24, 24)) * dk[..., None]).astype(np.uint8)
    t = np.clip((Y / D - y) / (deep * .95), 0, 1); end = np.clip(np.minimum(X / D - x + e0, x + w + e1 - X / D) / run, 0, 1); base = np.maximum(nd.gaussian_filter(SH, 8 * D), .26); l = ((l0 - .10 * np.clip((X / D - x) / w, 0, 1)) * (1 - t ** .75) * (.35 + .65 * end) + base * (1 - (1 - t ** .75) * (.35 + .65 * end)) - .10 * np.sin(np.pi * t)).astype(np.float32); u = 1 / 4.4; thin = np.random.default_rng(seed + 7).random((H, W)) < np.clip(end * 1.7, 0, 1)
    fl = lambda a, b: math.pi / 2 - .80 * np.clip((a / u - x) / w * 2 - 1, -1.2, 1.2) ** 3 + .20 * np.sin(a / u * .05 + seed) + .10 * np.sin(a / u * .13 + seed * 2); keep = np.ones((H, W), bool) if keep is None else keep; sag = np.clip((X / D - x - w * .5) / (w * .5 + e1), 0, 1) ** 1.5 * hang[1] + np.clip((x + w * .5 - X / D) / (w * .5 + e0), 0, 1) ** 1.5 * hang[0]; root_ = (Y / D < y + deep * .70 + sag) & (Y / D > y + 2) & thin & keep; strands(m, l, fl, [(3.4, 40, 8, -.09, .8), (4.2, 33, 5.4, -.01, .9), (4., 25, 3.2, .08, 1.)], ramp, root_, seed=seed)
    # its top: strands laid flat along it, the lightest there are
    b = (Y / D >= y + .5) & (Y / D < y + 9) & (X / D > x - 6) & (X / D < x + w + 6) & keep; strands(np.ones((H, W), np.float32), np.full((H, W), min(1., l0 + .07), np.float32) - np.clip((Y / D - y) / 50, 0, 1).astype(np.float32), lambda a, b_: .10 + .08 * np.sin(a * 1.7), [(13., 19, 3.4, 0., .14), (8., 15, 2., .07, .16)], ramp, b, seed=seed + 3, order=False)
def fresh():
    img[:] = 0; alp[:] = 0
def far_off():
    """he is a hill, a little way off in the air of the dream: so the small one on him, as brown as he, stands out"""
    k = .11; img[:] = np.clip(img * np.array((.91, .88, .87)) * (1 - k) + np.array((126, 170, 158)) * k, 0, 255).astype(np.uint8)
def take(box, n, trim=None):
    """a piece of its own out of the picture: box in px of the world"""
    x, y, w, h = box; o = np.dstack([img, alp if trim is None else np.minimum(alp, trim)])[round(y * D):round((y + h) * D), round(x * D):round((x + w) * D)]; Image.fromarray(o.copy()).save(f'{out}/{n}.png'); return [x, y, w, h]
w_ = lambda pts: [(x / 4.4, y / 4.4) for x, y in pts]
BROWN = ramp_of([(0, (44, 28, 22)), (.35, (84, 56, 41)), (.65, (132, 92, 66)), (.85, (176, 130, 92)), (1, (214, 168, 122))])
def lid(up=False):
    """his eyelid: a soft heavy fold of the dark round his eye, level on top, its lashes along its foot"""
    x, y, w = LID; m = area(w_([(x - 26, y + 26), (x - 12, y + 7), (x + 4, y), (x + w * .33, y), (x + w * .66, y), (x + w - 4, y), (x + w + 12, y + 7), (x + w + 28, y + 24), (x + w + 4, y + (32 if up else 37)), (x + w * .72, y + (27 if up else 47)), (x + w * .5, y + (24 if up else 50)), (x + w * .28, y + (27 if up else 47)), (x - 4, y + (32 if up else 38))]), .5); m *= Y / D >= y - 1.
    foot = [(x - 26, y + 27), (x + 6, y + 41), (x + w * .28, y + 48), (x + w * .5, y + 51), (x + w * .72, y + 48), (x + w - 4, y + 40), (x + w + 27, y + 25)] if not up else [(x - 28, y + 40), (x + 2, y + 31), (x + w * .28, y + 26), (x + w * .5, y + 24), (x + w * .72, y + 26), (x + w - 2, y + 31), (x + w + 29, y + 38)]
    if up:                                                # open, they stand up and out along its edge, never across his eye
        for t in (.02, .08, .15, .85, .92, .98): c = curve(foot, 24, False); q = c[int(t * (len(c) - 1))]; f = -1 if t < .5 else 1; l = 26 - 34 * min(t, 1 - t); paint(line(w_([(q[0], q[1]), (q[0] + f * l * .6, q[1] - 1), (q[0] + f * l, q[1] - l * .52)]), 6.2, .5), (28, 16, 15))
    for t in [] if up else np.linspace(.07, .93, 11): c = curve(foot, 24, False); p = c[int(t * (len(c) - 1))]; f = (t - .5) * 2; l = 25 - 7 * abs(f); paint(line(w_([(p[0], p[1] - 3), (p[0] + f * 9, p[1] + l * .62), (p[0] + f * 22, p[1] + l * .92)]), 6.4, .5), (28, 16, 15))
    t = np.clip((Y / D - y) / 50, 0, 1); l = (.86 - .62 * t ** .9 - .08 * np.abs((X / D - x) / w - .5)).astype(np.float32); ground(m, BROWN(np.clip(l - .12, 0, 1))); strands(m, l, lambda a, b: math.pi / 2 - .9 * np.clip((a * 4.4 - x) / w * 2 - 1, -1.2, 1.2), [(4., 17, 5, -.07, .5), (5., 14, 3.4, 0., .6), (4., 11, 2.2, .09, .7)], BROWN, (Y / D < y + (18 if up else 40)) & (Y / D > y + 1), seed=51)
    b = (Y / D >= y + .5) & (Y / D < y + 8) & (X / D > x - 2) & (X / D < x + w + 2); strands(np.ones((H, W), np.float32), np.full((H, W), .97, np.float32), lambda a, b_: .06 * np.sin(a * 2.), [(14., 15, 3.2, 0., .10), (8., 12, 2., .04, .12)], BROWN, b, seed=54, order=False); paint(line(w_(foot), 6.5, .7), (30, 17, 16))
def eye(o):
    """his own eye, big and gentle; o: how far it is open. (The black in it is not here: it grows, and is drawn)"""
    cx, cy = 867, 460; up = 60 * o - 4; ap = area(w_([(cx - 104, cy + 14), (cx - 74, cy - up * .55), (cx - 30, cy - up * .95), (cx + 22, cy - up), (cx + 70, cy - up * .62), (cx + 102, cy + 10), (cx + 78, cy + 38), (cx + 30, cy + 55), (cx - 26, cy + 56), (cx - 76, cy + 40)]), .5)
    r = np.hypot(X / D - cx, Y / D - cy - 2); th = np.arctan2(Y / D - cy, X / D - cx); ray = nd.map_coordinates(nd.gaussian_filter1d(np.random.default_rng(3).standard_normal(900), 2.2, mode='wrap') * 2, [(th + math.pi) / (2 * math.pi) * 899], order=1, mode='wrap'); R = 57.
    paint(np.clip(nd.gaussian_filter(ap, 5 * D) * 1.5, 0, 1) * .8, (30, 18, 16)); c = np.stack([np.interp(np.hypot((X / D - cx) / 104, (Y / D - cy) / 58), (.45, .85, 1.05), v) for v in ((252, 240, 206), (244, 224, 176), (230, 198, 146))], -1); low = np.clip((Y / D - cy) / R, -1, 1); u = r / R; g = np.stack([np.interp(u, (.36, .62, .86, 1.), v) for v in ((92, 146, 118, 54), (52, 90, 66, 28), (26, 46, 32, 18))], -1) * (1 + .13 * ray * np.clip((u - .35) * 3, 0, 1) + .46 * np.clip(low, 0, 1) ** 1.4 - .22 * np.clip(-low, 0, 1))[..., None]; k = np.clip((R - r) * D / 1.6 + .5, 0, 1)[..., None]; c = c * (1 - k) + g * k; pu = np.clip((30 - r) * D / 1.8 + .5, 0, 1)[..., None]; c = c * (1 - pu) + np.array((23, 18, 15)) * pu
    sh = np.clip(1 - (Y / D - (cy - up)) / 40, 0, 1) * .55; c = c * (1 - sh[..., None]) + np.array((40, 22, 18)) * sh[..., None]
    for dx, dy, q, al in ((-21, -9 + (1 - o) * 16, 12.5, .97), (18, 26, 6., .62), (28, 16, 3., .5)): h = np.clip((q - np.hypot(X / D - cx - dx, (Y / D - cy - dy) * 1.08)) * D / 1.6 + .5, 0, 1)[..., None] * al; c = c * (1 - h) + np.array((255, 252, 242)) * h
    paint(ap, np.clip(c, 0, 255)); lo = [(cx - 104, cy + 13), (cx - 76, cy + 40), (cx - 26, cy + 56), (cx + 30, cy + 55), (cx + 78, cy + 38), (cx + 102, cy + 9)]; paint(line(w_([(a, b - 5) for a, b in lo]), 5, 1.4) * .5, (255, 226, 200)); paint(line(w_(lo), 7, .7), (30, 17, 16))
    for t in (.2, .34, .5, .66, .8): cc = curve(lo, 24, False); p = cc[int(t * (len(cc) - 1))]; f = (t - .5) * 2; paint(line(w_([(p[0], p[1]), (p[0] + f * 5, p[1] + 7), (p[0] + f * 11, p[1] + 11)]), 4, .5), (34, 20, 18))
def cloud():
    """the cloud he lies in, before his feet: soft heaps of it, and two of them flat enough to stand on"""
    r_ = np.random.default_rng(8); WHITE = ramp_of([(0, (132, 176, 156)), (.35, (178, 212, 184)), (.62, (222, 236, 206)), (.85, (247, 249, 228)), (1, (255, 255, 244))]); wob = nd.gaussian_filter(r_.standard_normal((H, W)), 13 * D); wob /= wob.std()
    def heap(cx, cy, rx, ry, tone=0., flat=None):
        q = np.hypot((X / D - cx + 5 * wob) / rx, (Y / D - cy + 4 * np.roll(wob, 40, 1)) / ry); m = np.clip((1 - q) * min(rx, ry) * D / 5, 0, 1)
        if flat is not None: q = np.maximum(q, 0); e_ = np.clip(1 - np.clip((np.abs(X / D - cx) - rx + 2.1 * ry) / (2.1 * ry), 0, 1) ** 2, 0, 1) ** .5; m = np.clip((e_ * 2 * ry - (Y / D - flat)) * D / 1.6, 0, 1) * np.clip((Y / D - flat - (1 - e_) * ry * .9) * D / 1.4 + .5, 0, 1) * (np.abs(X / D - cx) < rx)
        z = np.sqrt(np.clip(1 - q ** 2, 0, 1)); l = .30 + .62 * np.clip(((X / D - cx) / rx * -.34 + (Y / D - cy) / ry * -.82 + z * .55), 0, 1) + tone + .02 * wob; b = np.clip((Y / D - cy) / ry, 0, 1); a = m * (1 - .55 * b ** 2); paint(a, WHITE(np.clip(l, 0, 1)))
        if flat is not None: paint(np.clip(1 - np.abs(Y / D - flat - 4.5) / 4.5, 0, 1) * np.clip((rx - 12 - np.abs(X / D - cx)) / 14, 0, 1) * .9, (255, 255, 246))
    for cx, cy, rx, ry, t in ((620, 1090, 110, 74, -.10), (760, 1050, 130, 86, -.08), (930, 1010, 150, 104, -.09), (1086, 1016, 150, 106, -.12), (1190, 1066, 100, 82, -.13), (560, 1130, 90, 50, -.02), (690, 1112, 120, 66, 0), (850, 1100, 120, 70, 0), (1030, 1086, 130, 80, -.03), (1172, 1106, 112, 66, -.05)): heap(cx, cy, rx, ry, t)
    heap(686 + 115, 1001 + 27, 148, 27, .06, 1001)
    for cx, cy, rx, ry in ((722, 1040, 52, 30), (800, 1050, 60, 34), (880, 1040, 50, 28)): heap(cx, cy, rx, ry, -.02)
    for cx, cy, rx, ry, t in ((980, 1130, 120, 50, .02), (1140, 1140, 120, 46, 0), (1222, 1146, 66, 34, .02), (640, 1146, 100, 40, .04), (770, 1150, 90, 36, .03)): heap(cx, cy, rx, ry, t)
    heap(807 + 95, 1077 + 25, 126, 25, .08, 1077)
    for cx, cy, rx, ry in ((836, 1116, 46, 28), (906, 1124, 54, 30), (972, 1114, 46, 26), (540, 1156, 70, 26), (1060, 1158, 110, 30), (1190, 1162, 96, 26), (880, 1164, 90, 26), (700, 1166, 90, 24)): heap(cx, cy, rx, ry, .02)
    e = np.clip((X / D - 452) / 12, 0, 1) * np.clip((1200 - Y / D) / 44, 0, 1); alp[:] = (alp * e).astype(np.uint8)
def moss(q, seed, big=1., much=.0):
    """green on him, as on every old sloth and every old hill: broken cushions, thin at their edge, the coat between them"""
    m = nd.gaussian_filter(area(q, 0), 3.4 * Z); g1, g2 = noise(2.1, seed), noise(.9, seed + 1); f = m * 1.25 + .30 * g1(PX, PY) + .13 * g2(PX, PY) - .62 + much; f = np.where((alp > 0) & (m > .10), f, -1) - np.clip(.30 - m, 0, 1) * 1.6; core = nd.gaussian_filter((f > .05).astype(np.float32), 1.2 * D); l = .22 + .56 * light(relief(core, 5), .9) + .25 * (SH - .5); G = ramp_of([(0, (42, 46, 30)), (.35, (76, 86, 44)), (.65, (116, 128, 62)), (1, (168, 176, 98))]); s = nd.shift(nd.gaussian_filter(core, 3 * D), (5 * D, 2 * D), order=0) * .4; img[:] = (img * (1 - s[..., None]) + np.array((44, 28, 24)) * s[..., None]).astype(np.uint8)
    p = np.random.default_rng(seed).random((H, W)); strands((f > -.10).astype(np.float32), l.astype(np.float32), lambda a, b: math.pi * .5 + .9 * np.sin(a * 1.3 + b * .9 + seed), [(5., 10 * big, 4.6, -.08, 1.2), (6., 8 * big, 3.2, .04, 1.4), (4., 6 * big, 2., .18, 1.6)], G, only=p < np.clip(f * 6 + .5, 0, 1), seed=seed)
def fern(x, y, size, turn, seed, tone=1.):
    """a little fern, its foot at (x, y) px of the world"""
    r = np.random.default_rng(seed); u = 1 / 4.4
    for f in np.linspace(-1, 1, 5): 
        a = -math.pi / 2 + turn + f * .85; L = size * (1 - .28 * abs(f)); pts = [(x + L * t * math.cos(a + f * .5 * t), y + L * t * math.sin(a + f * .5 * t) + L * .30 * t * t * abs(f)) for t in np.linspace(0, 1, 10)]; c = np.array(pts); g = np.array((88, 110, 58)) * tone * (.86 + .3 * r.random())
        for i in range(1, 10):
            d = c[i] - c[i - 1]; d = d / np.hypot(*d); nrm = np.array((-d[1], d[0])); l = size * .23 * math.sin(math.pi * min(1, .18 + i / 11)); 
            for s_ in (-1, 1): p0, p1 = c[i], c[i] + (nrm * s_ * .9 + d * .55) * l; w_ = nrm * 0 + d * l * .20; col = tuple(float(v) for v in np.clip(g * (1.18 if s_ < 0 else .84), 0, 255)); cv2.fillConvexPoly(img, np.int32(np.array([p0 - w_ * .5, (p0 + p1) / 2 - w_, p1, (p0 + p1) / 2 + w_, p0 + w_ * .5]) * D * 16), col, cv2.LINE_AA, 4); cv2.fillConvexPoly(alp, np.int32(np.array([p0 - w_ * .5, (p0 + p1) / 2 - w_, p1, (p0 + p1) / 2 + w_, p0 + w_ * .5]) * D * 16), 255, cv2.LINE_AA, 4)
        cv2.polylines(img, [np.int32(c * D * 16)], False, tuple(float(v) for v in g * .7), max(1, round(1.8 * D)), cv2.LINE_AA, 4)
STEPS = [(530, 925, 260), (373, 849, 240), (242, 772, 220), (76, 696, 236), (353, 620, 210), (72, 858, 190)]; RUFF, HAND, TUFT, LID = (581, 691, 458), (1064, 695, 190), (576, 543, 176), (782, 462, 170)
def him(tuft=True):
    body, hood, arm, leg, face, patch, patch2, wrap, paw, chest = (area(q) for q in (OUT, HOOD, ARM, LEG, FACE, PATCH, PATCH2, WRAP, PAW, CHEST)); arm, leg, hood = arm * body, leg * body, np.maximum(hood, 0)
    lit = .17 + .73 * light(relief(body, 80), 5); under = lit - cast(arm, -1, 5, 3.4, .42) - .05; upper = body * (1 - area([(66, 128), (70, 150), (79, 170), (95, 187), (118, 199), (145, 208), (170, 211), (186, 206), (300, 206), (300, 290), (-10, 290), (-10, 205), (40, 175), (55, 150)], 1.)); thin = np.random.default_rng(5).random((H, W)); left = np.clip((PX - 66) / 6, 0, 1) + np.clip((205 - PY) / 75, 0, 1) ** 1.5; fold_ = cast(upper * (PX > 60), 0, 5, 3., .40)
    coat(body, flow('leg'), under - fold_, 2, only=None); coat(chest * body, away(230, 120), np.clip(lit * .55, 0, 1) - cast(hood, 0, 5, 5, .22), 6, SHORT, DARK)
    # his back and side over it; where they are one with the leg the strands only grow thinner
    strands(body * (PY < 206) * (1 - area(LEG[:9] + [(186, 206), (190, 160), (140, 120), (90, 118)], 0, False) * (PX > 66)), np.clip(lit - cast(hood, -3, 5, 4.5, .40) + .02, 0, 1), flow('body'), COAT, only=(thin < left) & ((PX < 66) | (leg < .5)), seed=1)
    la = .14 + .74 * light(relief(arm, 34), 3) - cast(hood, -1, 6, 4.5, .46); coat(arm, flow('arm'), la, 3)
    for x, y, w in STEPS[:1]: fold(x, y, w, 54, 31)
    cloth(wrap, [[(128, 148), (112, 170), (117, 196)], [(150, 146), (128, 166), (119, 197)], [(162, 152), (140, 166), (134, 184), (135, 203)], [(166, 156), (146, 172), (140, 190), (141, 205)]], 7)
    for q in ([(192, 171), (200, 174), (209, 182), (212, 187), (205, 187), (195, 180)], [(193, 182), (201, 185), (210, 190), (207, 195), (198, 193), (191, 190)], [(189, 193), (198, 195), (208, 196), (202, 201), (192, 202), (186, 200)]): claw(q, 1)
    coat(area([(167, 155), (180, 158), (189, 168), (194, 178), (192, 191), (184, 201), (172, 207), (151, 205), (154, 185), (160, 168)]), flow('arm'), np.clip(la * .86, 0, 1), 13, SHORT)
    for q in ([(247, 176), (251, 163), (257, 158), (260, 166), (258, 174)], [(262, 174), (263, 160), (268, 156), (272, 165), (270, 176)]): claw(q, 2)
    coat(paw * body, lambda x, y: math.pi / 2 + .02 * (x - 256), .10 + .62 * light(relief(paw * body, 26), 3), 14, SHORT, DARK)
    # his hood, and his face in it
    lh = .13 + .80 * light(relief(hood, 58), 4); coat(hood, flow('hood'), lh, 4); lf = .46 + .50 * light(relief(face, 46), 5) - .34 * (1 - np.clip(nd.distance_transform_edt(face > .5) / (7 * Z), 0, 1)) ** 2; back = img.copy(); coat(face, away(222, 128), lf, 8, SHORT, CREAM); k_ = area(FACE, .5)[..., None]; img[:] = (img * k_ + back * (1 - k_)).astype(np.uint8); lp = .20 + .62 * light(relief(patch, 18), 3); coat(patch * face, away(190, 98, -30), lp, 9, [(3.6, 17, 5, -.06, .8), (5., 13, 3.4, .01, .9), (4., 11, 2.2, .08, 1.)], DARK); coat(patch2 * np.maximum(face, body), away(258, 126, 0, 8), .16 + .56 * light(relief(patch2, 14), 3), 10, SHORT, DARK)
    ring = area(HOOD, 0) * (1 - area(FACE, 0)) * (nd.gaussian_filter(face, 3.2 * Z) > .12); c0 = flow('hood'); strands(ring, np.clip(lh - .02, 0, 1), c0, [(3.2, 26, 6, -.04, 1.), (3., 20, 3.4, .06, 1.1)], seed=12)
    n = area([(221.5 + 12.6 * math.cos(t) - 1.2 * math.sin(t), 134.5 + 11.6 * math.sin(t) + 2.2 * math.cos(t) - 1.2 * math.cos(2 * t)) for t in np.linspace(0, 6.28, 20, endpoint=False)], .7); s = nd.shift(nd.gaussian_filter(n, 2.2 * Z), (1.6 * Z, 0), order=0) * .42 * (1 - n); paint(s, (120, 80, 60)); ln = light(relief(n, 11), 1.4); paint(n, ramp_of([(0, (28, 17, 16)), (.5, (62, 42, 36)), (1, (122, 90, 78))])(ln)); paint(area([(214, 128), (219, 125.5), (224, 126.5), (222, 129.5), (216, 131)], 5) * .62, (226, 204, 190)); [paint(area([(x + 2.3 * math.cos(t), 139 + 1.5 * math.sin(t)) for t in np.linspace(0, 6.28, 10, endpoint=False)], 1.4) * .8, (18, 10, 10)) for x in (216.5, 226.5)]
    sm = [(196, 137), (199.5, 143.5), (205.5, 148), (213, 149.5), (219.5, 147)]; paint(nd.shift(line(sm, 13, 2.6), (3 * D, 0), order=0) * .30, (150, 100, 74)); paint(line(sm, 6.5, .8), (74, 40, 32)); paint(line([(193, 138.5), (196, 136.6), (199, 137)], 5, .8), (74, 40, 32)); paint(line([(219.5, 147), (221, 142), (221.3, 146)], 3.4, .8) * .7, (90, 54, 42))
    for q in ([(211, 66), (218, 63.5), (226, 65), (231, 70.5), (226, 70), (218, 67.5)], [(261.5, 104.5), (266, 104), (271, 109), (272.5, 116), (269, 115), (265.5, 109)]): b = area(q, .8); strands(b, np.full((H, W), .35, np.float32), lambda x, y: np.full(x.shape, .25), [(16., 17, 5, 0, .5), (12., 13, 3, .10, .6)], DARK, seed=17)
    paint(area([(168, 128), (180, 125), (186, 133), (182, 143), (173, 139)], 26) * .30, (226, 118, 92))        # a warm cheek
    moss([(16, 146), (30, 116), (46, 100), (46, 122), (30, 150), (16, 166)], 61); moss([(70, 72), (98, 58), (124, 51), (122, 64), (96, 74), (74, 84)], 62); moss([(160, 18), (182, 8), (206, 7), (226, 14), (216, 26), (190, 22), (166, 27)], 63); moss([(14, 214), (28, 214), (50, 236), (72, 250), (60, 262), (34, 244)], 65, much=.05); moss([(60, 214), (84, 222), (112, 236), (96, 246), (66, 234)], 66, much=-.04); moss([(272, 34), (284, 58), (284, 80), (276, 66)], 67)
    fern(92, 600, 54, -.35, 71, 1.0); fern(120, 628, 38, .1, 72, .84); fern(402, 268, 50, -.25, 73, 1.05); fern(744, 62, 44, -.35, 74, 1.05); fern(784, 52, 32, .25, 75, .92); fern(196, 1010, 48, -.4, 76, .78); fern(232, 1034, 34, .2, 77, .7)
    kp = nd.distance_transform_edt(body < .5) < 9 * D
    for (x, y, w), sd, dp, hg in list(zip(STEPS[1:], (32, 33, 34, 35, 36), (52, 74, 46, 64, 78), ((62, 8), (0, 74), (54, 26), (30, 0), (0, 60))))[::-1]: fold(x, y, w, dp, sd, keep=kp, hang=hg)   # (each its own depth, one end lower than the other: even, they were a stair)
    fold(*RUFF, 66, 41, .90, 9, keep=kp); fold(*HAND, 46, 42, .66, 4, keep=kp)
    if tuft: fold(*TUFT, 50, 43, .95, 4, keep=kp)
if __name__ == '__main__':
    import json; at = {}; kp = None
    him(False); haze = np.clip((Y / D - 1030) / 150, 0, 1)[..., None] * .5; img[:] = (img * (1 - haze) + np.array((172, 206, 170)) * haze).astype(np.uint8); far_off(); at['him'] = take((0, 0, 1298, 1210), 'him')
    bx = (TUFT[0] - 72, TUFT[1] - 8, TUFT[2] + 144, 110)
    fresh(); SH[:] = .5; alp[:] = 0; img[:] = 0; fold(*TUFT, 50, 43, .95, 4); far_off(); at['tuft'] = take(bx, 'tuft')
    fresh(); lid(); far_off(); at['lid'] = take((LID[0] - 60, LID[1] - 8, LID[2] + 120, 100), 'lid'); fresh(); lid(True); far_off(); at['lidUp'] = take((LID[0] - 60, LID[1] - 8, LID[2] + 120, 100), 'lidUp')
    for n, o in (('eyeHalf', .45), ('eye', 1.)): fresh(); eye(o); img[:] = (img * .97).astype(np.uint8); at[n] = take((732, 376, 270, 166), n)
    fresh(); cloud(); at['cloud'] = take((450, 850, 848, 360), 'cloud')
    json.dump({'D': D, 'at': at}, open(out + '/parts.json', 'w'))
    def put(B, n, dy=0): i = Image.open(f'{out}/{n}.png'); B.alpha_composite(i, (round(at[n][0] * D), round((at[n][1] + dy) * D)))
    def look(o): B = Image.new('RGBA', (W, H), (140, 186, 160, 255)); put(B, 'him'); put(B, 'tuft'); [put(B, n) for n in ([] if o == 0 else ['eyeHalf'] if o < 1 else ['eye'])]; put(B, 'lidUp' if o > .7 else 'lid', -74 * o); put(B, 'cloud'); return B.convert('RGB')
    A = look(0); A.save(out + '/_him.jpg', quality=90); bx = tuple(round(v * D) for v in (640, 330, 1100, 640)); S_ = Image.new('RGB', (3 * 700, 472))
    for k, o in enumerate((0, .5, 1)): S_.paste(look(o).crop(bx).resize((690, 465), Image.LANCZOS), (k * 700, 0))
    S_.save(out + '/_eye.jpg', quality=90)
