"""8-9's own pieces in slate gray (ART-W6, 12-25), $0, to ENG-W89's sizes: the burrow block, the moth's cap, the cubs' door, the bed, the dip, the quiet place. The wood of all of them is World 8's own ground
bark (ground-w8slate.webp), so they stand in it as grown there; sprigs from its kit; the stump of the door is World 1's.   python3 pieces.py <repo> <slate dir> <out dir>      2 dots for one px of the world"""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, sys.path[0]); argv = sys.argv; root, sl, out = argv[1:4]; K = 2; rng = np.random.default_rng(11)
INK = np.array((14, 16, 29.)); MOSS = np.array((84, 94, 122.)); PALE = np.array((150, 160, 184.)); BARK = np.asarray(Image.open(sl + '/ground-w8slate.webp').convert('RGB').crop((0, 0, 622, 622))).astype(np.float32); BARK = np.tile(BARK, (3, 3, 1)); KIT = Image.open(sl + '/kits-w8slate.webp').convert('RGBA')
class Pic:
    """a picture of w x h px of the world; x0, top: where its corner lies (x from the piece's left, top above the road)"""
    def __init__(s, w, h, x0, top): s.W, s.H, s.x0, s.top = w * K, h * K, x0, top; s.y, s.x = np.mgrid[0:s.H, 0:s.W].astype(np.float32); s.x = s.x / K + x0; s.y = top - s.y / K; s.o = np.zeros((s.H, s.W, 4))
    def pt(s, q): return np.int32(np.round(np.array([((x - s.x0) * K, (s.top - y) * K) for x, y in q]) * 16))
    def area(s, q, soft=.5, smooth=True): m = np.zeros((s.H, s.W), np.uint8); cv2.fillPoly(m, [s.pt(curve(q) if smooth else q)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
    def line(s, q, wide, soft=.5, taper=True):
        m = np.zeros((s.H, s.W), np.uint8); c = curve(q, 24, False); p = s.pt(c); n = len(c)
        for i in range(n - 1): w = wide * K * ((.3 + .7 * math.sin(math.pi * (i + .5) / (n - 1))) if taper else 1); cv2.line(m, tuple(map(int, p[i])), tuple(map(int, p[i + 1])), 255, max(1, round(w)), cv2.LINE_AA, 4)
        return nd.gaussian_filter(m / 255., soft)
    def tufts(s, at, long, wide, down=True, lean=.35):
        m = np.zeros((s.H, s.W), np.uint8)
        for x, y in at: l = long * (.3 + .8 * rng.random() ** 1.6); t = rng.normal(0, lean); d = np.array((math.sin(t), -math.cos(t) if down else math.cos(t))); b = np.array((d[1], -d[0])) * wide / 2; p = np.array((x, y)); q = p + d * l; e = np.array((rng.normal(0, .12) * l, 0)); cv2.fillPoly(m, [s.pt([p - b, (p + q) / 2 - b * .8 + e, q + e * 2, (p + q) / 2 + b * .8 + e, p + b])], 255, cv2.LINE_AA, 4)
        return m / 255.
    def put(s, c, a): k = np.clip(a, 0, 1)[..., None]; A = s.o[..., 3:] * (1 - k) + k; s.o[..., :3] = np.where(A > 1e-4, (s.o[..., :3] * s.o[..., 3:] * (1 - k) + np.asarray(c, float) * k) / np.maximum(A, 1e-4), 0); s.o[..., 3:] = A
    def on(s, c, a): k = np.clip(a, 0, 1)[..., None]; s.o[..., :3] = s.o[..., :3] * (1 - k) + np.asarray(c, float) * k
    def bark(s, big=1.5, dx=0, dy=0, lying=False, light=1.): u, v = (s.y, s.x) if lying else (s.x, s.y); m = lambda q, n: ((q * big) % n).astype(np.float32); T = BARK; return cv2.remap(T, m(u + dx, 622) + 1, m(-v + dy, 622) + 1, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP).astype(float) * light
    def paste(s, im, x, y, wide, turn=0, flip=False, front=True):
        i = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im; i = i.resize((max(1, round(wide * K)), max(1, round(wide * K * im.height / im.width))), Image.LANCZOS); i = i.rotate(turn, Image.BICUBIC, expand=True) if turn else i
        q = Image.new('RGBA', (s.W, s.H)); q.paste(i, (round((x - s.x0) * K - i.width / 2), round((s.top - y) * K - i.height / 2)), i); a = np.asarray(q).astype(float); s.put(a[..., :3], a[..., 3] / 255) if front else None
    def moss(s, at, long=9, wide=5):
        """a cushion of it along `at`: small blades every way, the dark ones under, the light ones on top"""
        at = np.array(at, float); q = lambda n, dx, dy: [tuple(v) for v in at[rng.integers(0, len(at), n)] + np.c_[rng.normal(0, dx, n), rng.normal(dy, 1.6, n)]]; n = max(20, len(at)); sh = s.tufts(q(n * 2, 2.6, -2), long * .9, wide * .8, True, .9); s.on(INK, nd.shift(nd.gaussian_filter(sh, 2.4), (5, 2), order=0) * .45)
        for col, k, dy, l, lean in (((38, 43, 62), 2.2, -1.5, 1., .8), ((60, 67, 92), 2.4, .5, .8, 1.1), ((88, 97, 124), 2., 2., .62, 1.4), ((124, 134, 158), 1.1, 3.2, .46, 1.7)): m = s.tufts(q(int(n * k), 2.4, dy), long * l, wide * .62, True, lean); s.put(np.array(col, float), m)
    def save(s, n): a = np.dstack([s.o[..., :3], s.o[..., 3] * 255]); Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(f'{out}/{n}.webp', quality=90, method=6); print(n, s.W // K, 'x', s.H // K, 'left', s.x0, 'top', s.top)
def curve(pts, n=14, shut=True):
    q = np.array(pts, float); o = []; N = len(q)
    for i in range(N if shut else N - 1):
        a, b, c, d = (q[(i - 1) % N], q[i], q[(i + 1) % N], q[(i + 2) % N]) if shut else (q[max(0, i - 1)], q[i], q[i + 1], q[min(N - 1, i + 2)])
        for j in range(n): t = j / n; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o if shut else o + [q[-1]])
def wob(a, k=1.): return lambda t: k * (math.sin(t * .11 + a) * 1.6 + math.sin(t * .27 + a * 2) * 1.0)
def edges(p, m, wide=2.2, lit=(-1, .35)):
    """the ink round a shape, the moon on its left, the dark on its right"""
    d = nd.distance_transform_edt(m > .5) / K; g = nd.gaussian_filter(m, 7 * K / 2); gy, gx = np.gradient(g); s = np.clip((gx * -lit[0] + -gy * -lit[1] * 1.0) * 26, -1, 1); p.on(PALE, np.clip(s, 0, 1) * np.exp(-d / 9) * .55 * (m > .5)); p.on(INK, np.clip(-s, 0, 1) * np.exp(-d / 13) * .55 * (m > .5)); p.on(INK, np.clip(wide - d, 0, 1) * (m > .02))
def hole(p, m, deep=(17, 20, 34), near=(58, 65, 90), light=None, rings=(), bed=()):
    """the soft dark inside of a hollow: light only where it opens, its worn wall in a few faint bends, old leaves on its floor (`bed`: where they lie, x and how high)"""
    n = nd.gaussian_filter(rng.standard_normal((p.H, p.W)), (9, 5)) * 14; k = np.clip((light if light is not None else 0) + n * .045, 0, 1)[..., None]; k = k * k * (3 - 2 * k); p.put(np.array(deep, float) + (np.array(near, float) - np.array(deep)) * k, m)
    for q, w in rings: p.on(np.array(near) * 1.1, p.line(q, w, 3.2) * m * .30); p.on(np.array(deep) * .5, p.line([(x + 1, y - w * .8) for x, y in q], w * .7, 2.6) * m * .55)
    for col, up, l, a in (((40, 46, 66), 0, 13, 1), ((66, 74, 100), -2, 10, 1), ((100, 110, 138), -4, 6, .8)):
        if bed: t = p.tufts([(x + rng.normal(0, 2), h * rng.random() ** .7 + up) for x, h in bed for _ in range(2)], l, 5.5, False, 1.25); p.put(np.array(col, float), t * m * a)
def leaves(n):
    """a sprig of the kit's thin bough, without the bough"""
    x, y, w, h = {'a': (1179, 616, 72, 50), 'b': (1311, 616, 90, 52), 'c': (903, 762, 92, 52), 'd': (1255, 756, 60, 42)}[n]; i = KIT.crop((x, y, x + w, y + h)); a = np.asarray(i).astype(np.float32); f = np.linspace(0, 1, h)[:, None]; a[..., 3] *= np.clip((1 - f) * 9, 0, 1) if n in 'ab' else np.clip(f * 9, 0, 1); return Image.fromarray(a.round().astype(np.uint8))
def burrow():
    p = Pic(224, 210, -16, 200); L0, R0 = wob(1., 1.9), wob(4., 1.9); up = lambda y: 1 - min(1, max(0, (y - 118) / 60)) ** 1.5; L, R_ = (lambda y: (L0(y) - 7 * math.exp(-((y - 120) / 30) ** 2)) * up(y)), (lambda y: (R0(y) + 8 * math.exp(-((y - 104) / 28) ** 2)) * up(y)); arch = lambda x: 62 + 14 * math.sin(math.pi * min(1, max(0, x / 192))) ** .7
    full = p.area([(L(y) if y < 184 else 0, y) for y in range(-4, 191, 8)] + [(0, 190), (192, 190)] + [(192 + R_(y) if y < 184 else 192, y) for y in range(188, -5, -8)] + [(192, -4)], .4, False); low = p.area([(-14, -2), (-14, arch(0)), *[(x, arch(x)) for x in range(0, 193, 8)], (206, arch(192)), (206, -2)], .4, False)
    ends = np.clip(1 - np.minimum(p.x, 192 - p.x) / 46, 0, 1); hole(p, full * low, light=ends * .85 + .10 * np.clip(1 - p.y / 30, 0, 1), bed=[(x, 3 + 6 * math.sin(math.pi * x / 192)) for x in np.arange(-6, 199, 2.4)])
    for q, w in (([(40, -6), (47, 30), (70, 58), (104, 84)], 9), ([(128, 90), (146, 56), (156, 22), (170, -6)], 10), ([(86, 90), (96, 60), (92, 34), (78, 12), (72, -6)], 6)): t = p.line(q, w, .6, False) * full * low; p.on(np.array((40, 45, 66)), t); p.on(np.array((74, 82, 108)), p.line([(x - w * .28, y) for x, y in q], w * .3, 1.2, False) * t * .7)
    wood = full * (1 - low); c = p.bark(1.55, 30, 40); c = c * np.clip(1.06 - .34 * np.clip((110 - p.y) / 60, 0, 1), 0, 2)[..., None]; p.put(c, wood); edges(p, wood)
    # the flat top he stands on: the cut wood, a pale line; its edge is the edge
    top = np.clip((p.y - 184.5) * K, 0, 1) * wood; p.on(np.array((112, 121, 146)) * (1 + .05 * nd.gaussian_filter(rng.standard_normal((p.H, p.W)), (.5, 7)) * 5)[..., None], top * .9); p.on(INK, np.clip(1.4 - np.abs(p.y - 189.4), 0, 1) * wood)
    p.on(INK, nd.gaussian_filter(np.clip(1 - np.abs(p.y - 180) / 7, 0, 1), 3) * wood * .4); p.moss([(x, 187 - 5 * abs(math.sin(x / 17.)) * abs(math.sin(x / 41. + 1))) for x in np.arange(3, 190, 1.8)], 12, 5)
    p.on(INK, nd.gaussian_filter(np.clip(1 - np.abs(p.y - (62 + 14 * np.clip(np.sin(np.pi * np.clip(p.x / 192, 0, 1)), 0, 1) ** .7) - 5) / 9, 0, 1), 3) * wood * .5); p.moss([(x, arch(x) + 4) for x in np.arange(-2, 195, 1.7)], 12, 5)
    for x, l in ((14, 20), (22, 13), (171, 15), (181, 24)): p.put(INK * 1.3, p.line([(x, arch(x) + 2), (x + 2, arch(x) - l * .5), (x - 1, arch(x) - l)], 1.8))
    for x in (5, 188): p.moss([(x + rng.normal(0, 5), 3) for _ in range(12)], 9, 3)
    # an old stump, not a box: a knot, a cut branch, sprigs and shelves of fungus on its sides
    for x, y, rx, ry in ((60, 134, 9, 15),):
        for q, c in ((1., (46, 52, 74)), (.72, (92, 101, 128)), (.44, (40, 46, 66))): p.on(c, p.area([(x + rx * q * math.cos(t) + .3 * math.sin(2 * t), y + ry * q * math.sin(t)) for t in np.linspace(0, 6.28, 16, endpoint=False)], .8) * wood * .85)
    for x, y, w, sd in ((190, 104, 26, 1), (194, 91, 18, 1), (-3, 142, 22, -1)): f = p.area([(x - w * .5, y), (x, y + 6), (x + w * .5, y + 1), (x + w * .42, y - 4), (x, y - 5), (x - w * .42, y - 4)], .4); p.put(np.array((104, 114, 140)) * (1 + .5 * np.clip((p.y - y) / 6, -1, 1))[..., None], f); edges(p, f, 1.6)
    p.paste(leaves('d'), -4, 116, 26, -60); p.paste(leaves('c'), 199, 128, 34, 62); p.o[..., 3:] *= np.clip((p.y + 3) / 3, 0, 1)[..., None]; p.save('burrow')
def door():
    p = Pic(240, 190, -92, 180); s = Image.open(root + '/src/assets/w1to4art/w1-cut.webp').convert('RGBA').crop((416, 0, 731, 288)); sys.argv = ['x', root, out]
    a = np.asarray(s).astype(np.float32); l = a[..., :3] @ np.array((.34, .48, .18)); X = (0, 14, 34, 62, 96, 134, 176, 216, 255); R = np.array([(12, 14, 25), (19, 22, 38), (34, 39, 60), (54, 61, 86), (82, 91, 119), (118, 128, 154), (162, 171, 190), (204, 210, 218), (240, 241, 238.)]); s = Image.fromarray(np.dstack([np.stack([np.interp(l * .98, X, R[:, i]) for i in range(3)], -1), a[..., 3]]).clip(0, 255).astype(np.uint8)); wide = 214; hi = wide * 288 / 315; p.paste(s, 28, hi / 2 - 33, wide)
    arch = lambda g: [(28 - 28 - g, -3), (28 - 28 - g, 40), *[(28 + (28 + g) * math.cos(t), 46 + (28 + g) * math.sin(t)) for t in np.linspace(math.pi, 0, 17)], (56 + g, 40), (56 + g, -3)]
    ring = p.area(arch(10), .4, False); p.put(p.bark(1.8, 77, 12) * 1.10, ring); edges(p, ring, 2.); m = p.area(arch(0), .4, False)
    for t in np.linspace(.25, math.pi - .25, 7): p.on(INK, p.line([(28 + 29 * math.cos(t), 46 + 29 * math.sin(t)), (28 + 38 * math.cos(t + .03), 46 + 38 * math.sin(t + .03))], 1.1) * .7)
    d = np.hypot(p.x - 28, (p.y - 30) * .8); g = np.stack([np.interp(d, (0, 26, 46), v) for v in ((255, 250, 226), (240, 208, 156), (190, 142, 84))], -1); p.put(g, m); e = nd.distance_transform_edt(m > .5) / K; p.on((120, 74, 44), np.exp(-e / 4) * m * .6); p.on(INK, np.clip(1.8 - e, 0, 1) * (m > .02)); p.on((178, 122, 70), np.clip(6 - p.y, 0, 1) * m * .7)
    p.moss([(28 + 39 * math.cos(t), 46 + 39 * math.sin(t)) for t in np.linspace(.35, 2.7, 60)], 9, 4.2); p.moss([(x, 5) for x in list(rng.uniform(-22, -8, 14)) + list(rng.uniform(64, 80, 14))], 8, 3); p.o[..., 3:] *= np.clip((p.y + 6) / 5, 0, 1)[..., None]; p.save('door')
    q = Pic(220, 170, -82, 130); r = np.hypot((q.x - 28) / 1.15, q.y - 34); q.put((255, 206, 128), np.clip(1 - r / 92, 0, 1) ** 2.2 * .55); q.save('door-glow')
def trunk(p, L, R, top, foot=True):
    """an old trunk, its bark meeting itself every 200 px up"""
    w_ = lambda a: (lambda y: 1.8 * math.sin(y * 2 * math.pi / 200 + a) + 1.1 * math.sin(y * 6 * math.pi / 200 + a * 2)); a, b = w_(1.), w_(3.); fl = lambda y: 8 * max(0, 1 - y / 70) ** 2 if foot else 0; ys = np.arange(-4, top + 1, 4); m = p.area([(L + a(y) - fl(y), y) for y in ys] + [(R + b(y) + fl(y), y) for y in ys[::-1]], .4, False)
    u = p.y % 200; k = np.clip(u / 40, 0, 1)[..., None]; big = 1.55; f = lambda q, dy: cv2.remap(BARK, ((p.x * big + q) % 622).astype(np.float32) + 1, ((-u * big + dy) % 622).astype(np.float32) + 1, cv2.INTER_LINEAR).astype(float); c = f(210, 500) * k + f(210, 500 - 200 * big) * (1 - k); s = np.clip((p.x - L) / (R - L), 0, 1); c = c * (1.16 - .52 * s ** 1.4)[..., None]; p.put(c, m); p.on(PALE, np.exp(-np.maximum(p.x - L, 0) / 9) * .42 * m); d = nd.distance_transform_edt(np.pad(m > .5, ((40, 40), (0, 0)), mode='edge'))[40:-40] / K; p.on(INK, np.clip(2.2 - d, 0, 1) * (m > .02)); return m
def bed():
    # (px 0: the trunk's left edge; its hollow opens to the right)
    p = Pic(200, 400, -24, 400); m = trunk(p, 8, 138, 400); h = p.area([(172, 30), (166, 84), (146, 104), (120, 114), (92, 114), (66, 104), (50, 84), (44, 56), (48, 26), (62, 2), (96, -8), (150, -8)], .5, True) * (p.x < 147) * m * (1 - p.area([(118, -8), (123, 14), (126, 32), (130, 43), (137, 47), (145, 45), (152, 40), (152, -8)], .5, True))
    keep = h * (p.x < 146); hole(p, keep, (19, 22, 37), (74, 82, 108), np.clip((p.x - 74) / 84, 0, 1) * .9 * np.clip((p.y + 10) / 60, 0, 1), [([(128, 100), (92, 104), (62, 84), (55, 52), (62, 22)], 5), ([(124, 84), (94, 88), (74, 70), (69, 46), (76, 24)], 4)], [(x, 15 - .006 * (x - 92) ** 2) for x in np.arange(50, 134, 1.6)]); rim = np.clip(1 - np.abs(nd.distance_transform_edt(keep < .5) / K - 3.2) / 3.2, 0, 1) * (1 - keep) * m * (p.x < 141); p.on(PALE * .74, rim * .5); d = nd.distance_transform_edt(keep > .5) / K; p.on(INK, np.clip(2 - d, 0, 1) * (keep > .02) * (p.x < 136)); p.moss([(x, 114 - .012 * (x - 96) ** 2 + 3) for x in np.arange(56, 136, 1.7)], 9, 4)
    lip = p.area([(124, -4), (126, 32), (130, 43), (137, 47), (145, 45), (147, 30), (147, -4)], .5, True) * m; p.on(np.array((96, 105, 132)), lip * .55 * np.clip(p.y / 40, .25, 1)); p.on(np.array((168, 176, 196)), p.line([(126, 30), (130, 42), (137, 46), (144, 44)], 2.4, .8) * m * .8)
    lie = p.tufts([(x, 0) for x in np.arange(58, 122, .8)], 11, 5, False, .8); p.put(np.array((92, 100, 126)) * (1 + .5 * nd.gaussian_filter(rng.standard_normal((p.H, p.W)), 2.2) * 3)[..., None], lie * (p.x < 146)); p.o[..., 3:] *= np.clip((p.y + 5) / 5, 0, 1)[..., None]; p.save('bed')
    q = Pic(150, 200, -2, 200); trunk(q, 8, 138, 200, False); q.save('bed-up')
def dip():
    D = 22; p = Pic(152, 34, -12, 4); dep = lambda x: D * math.sin(math.pi * min(1, max(0, x / 128))) ** .75 * (1 + .05 * math.sin(x / 6.)); side = [(x, -dep(x)) for x in np.linspace(0, 128, 50)]; m = p.area([(0, 1)] + side + [(128, 1)], .5, False); u = np.clip(-p.y / D, 0, 1)
    p.put(np.array((11, 13, 24.)) + (np.array((40, 46, 68.)) - np.array((11, 13, 24.))) * (np.clip((u - .45) / .55, 0, 1) ** 1.6 * .9)[..., None], m); e = nd.distance_transform_edt(np.pad(m > .5, ((40, 0), (0, 0)), mode='edge'))[40:] / K; out_ = nd.distance_transform_edt(m < .5) / K
    p.put(np.array((112, 122, 150.)), np.clip(1.7 - np.abs(out_ - 1.2), 0, 1) * np.clip(-p.y / 7, 0, 1) * (m < .5) * (.5 + .35 * np.sin(p.x / 9.) ** 2)); p.on(INK, np.clip(2 - e, 0, 1) * (p.y < 0) * m); p.on(PALE, np.clip(1 - np.abs(p.y + D - 4) / 2.4, 0, 1) * np.clip(1 - np.abs(p.x - 64) / 40, 0, 1) * .28 * m); p.save('dip')
    g = Pic(152, 60, -12, 34)
    for n, col, lo in ((84, (30, 35, 54), 25), (70, (62, 70, 97), 23), (46, (108, 118, 146), 18)):
        x = rng.uniform(3, 125, n); t = g.tufts([(a, -dep(a) - 1) for a in x[:0]], lo, 4.4, False, .20); t = np.maximum.reduce([g.tufts([(a, -dep(a) - 1)], lo + dep(a) * .9, 4.4, False, .20) for a in x]); t = t * np.clip((g.y + D + 5) / 3, 0, 1); g.put(INK, np.clip(nd.gaussian_filter(t, 1.0) * 1.5, 0, 1) * .75); g.put(np.array(col) * (.30 + 1.55 * np.clip((g.y + 10) / 30, 0, 1))[..., None], t)
    g.save('dip-grass')
def quiet():
    p = Pic(520, 380, -35, 366); W, H = 450, 330; f = lambda g, y0=-4: [(W / 2 - (W / 2 - g) * math.copysign(abs(math.cos(t)) ** .72, math.cos(t)), max(y0, (H - g) * abs(math.sin(t)) ** .80)) for t in np.linspace(0, math.pi, 90)]; o_ = [(x + 3 * math.sin(i * .7), y + (3 * math.sin(i * .9) if 3 < i < 86 else 0)) for i, (x, y) in enumerate(f(0))]; full = p.area([(o_[0][0] - 12, -5)] + o_ + [(o_[-1][0] + 12, -5)], .5, False); inn = p.area([(f(27)[0][0], -5)] + [(x + 2 * math.sin(i * .8), y) for i, (x, y) in enumerate(f(27))] + [(f(27)[-1][0], -5)], .5, False)
    wx, wy = W / 2 + 34, 205; r = np.hypot((p.x - wx) / 1.05, p.y - wy); c = p.bark(1.15, 300, 470); lo = nd.gaussian_filter(c, (9, 9, 0)); c = lo * .75 + c * .35 + np.array((44, 47, 56)); beam = np.clip(1 - np.abs((p.x - wx) + (wy - p.y) * .42) / (34 + (wy - p.y) * .16), 0, 1) * np.clip((wy - p.y) / 40, 0, 1) * .34; c = c * np.clip(1.22 - r / 520, .7, 1.3)[..., None]; c = c + (np.array((206, 206, 196)) - c) * (beam + .30 * np.exp(-r / 70))[..., None]; p.put(c, inn)
    e = nd.distance_transform_edt(inn > .5) / K; p.on(INK, np.exp(-e / 15) * .62 * inn); rim = full * (1 - inn); p.put(p.bark(1.6, 10, 330) * .84, rim); edges(p, rim, 2.4)
    win = lambda g: [(wx + (32 + g) * math.cos(t), wy + (42 + g) * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 40, endpoint=False)]; ring = p.area(win(9), .4, False); p.put(p.bark(1.9, 90, 210) * 1.05, ring); edges(p, ring, 1.9); m = p.area(win(0), .4, False); p.put(np.stack([np.interp(p.y, (160, 200, 246), v) for v in ((236, 214, 170), (233, 218, 186), (212, 214, 198))], -1), m); e = nd.distance_transform_edt(m > .5) / K; p.on(INK, np.clip(2 - e, 0, 1) * (m > .02)); p.moss([(wx + 40 * math.cos(t), wy + 50 * math.sin(t)) for t in np.linspace(.5, 2.6, 60)], 11, 4.4)
    # moss and leaves over its brow, roots at its feet
    for x, y in o_[14:76:1]: p.moss([(x + rng.normal(0, 4), y + 3) for _ in range(3)], 14, 5.4)
    for (i, n, wd, fl) in ((20, 'b', 46, False), (37, 'a', 34, False), (58, 'b', 50, True), (70, 'a', 36, True)): x, y = o_[i]; p.paste(leaves(n), x, y + 13, wd, (45 - i) * .9, fl)
    for x, s in ((-6, -1), (W + 6, 1)): q = p.area([(x - s * 22, 60), (x - s * 4, 34), (x + s * 14, 12), (x + s * 28, -5), (x - s * 24, -5)], .4, True); p.put(p.bark(1.6, 60, 90) * .84, q); edges(p, q)
    p.o[..., 3:] *= np.clip((p.y + 5) / 5, 0, 1)[..., None]; p.save('quiet')
GATE = lambda a: (lambda m: nd.gaussian_filter(m, 1.2))((lambda y, x: ((x > 647) & (x < 820) & (y > 137) & (y < 566)).astype(np.float32))(*np.mgrid[0:a.shape[0], 0:a.shape[1]]))
def gate():
    """World 8's own big door in the same slate; only the light in it keeps its colour, a little warmer"""
    a = np.asarray(Image.open(root + '/src/assets/props/gates/w8.webp').convert('RGBA')).astype(np.float32); c = a[..., :3]; X = (0, 14, 34, 62, 96, 134, 176, 216, 255); R = np.array([(12, 14, 25), (19, 22, 38), (34, 39, 60), (54, 61, 86), (82, 91, 119), (118, 128, 154), (162, 171, 190), (204, 210, 218), (240, 241, 238.)]); l = np.clip(c @ np.array((.36, .46, .18), np.float32), 0, 255); g = np.stack([np.interp(l, X, R[:, i]) for i in range(3)], -1); k = GATE(a)[..., None]; warm = np.clip(255 * (c / 255) ** .86 * np.array((1.05, 1.0, .87)), 0, 255); o = np.dstack([g * (1 - k) + warm * k, a[..., 3]]); Image.fromarray(o.round().clip(0, 255).astype(np.uint8)).save(out + '/gate.webp', quality=90, method=6); print('gate', a.shape)
if __name__ == '__main__': burrow(); door(); bed(); dip(); quiet(); gate()
