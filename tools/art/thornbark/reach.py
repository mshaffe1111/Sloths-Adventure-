"""THORNBARK'S FAR ARM for S-1's end, with a shoulder, an elbow, a wrist and an open hand (ART-W6, 12-30; $0): his own near arm (thornbark-free.webp, cut and made straight by parts.py: out/arm.png),
bent along a line, a little darker, for it is the far one. python3 tools/art/thornbark/parts.py; python3 tools/art/thornbark/reach.py
-> out/reach-0..13.png (0 tucked at his chest, 5 down on the floor, 13 lifted), all of one size, his SHOULDER at the same px in each, his PALM where reach.json says;
   (sheet.py runs it and packs them)
   out/claws-0..4.png (open to shut round Pokey), drawn before Pokey, their own palm in reach.json. PX px for one unit"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
O = 'tools/art/thornbark/out'; PX = 1.75; Z = 3; INK = (18, 15, 17); W, H = 400, 330; SH = (330, 70) # (where his shoulder is in every picture)
A = np.asarray(Image.open(f'{O}/arm.png').convert('RGBA')).astype(float); al = A[..., 3] > 128
X0, X1 = 14, 322; TOP = np.array([np.argmax(al[:, x]) for x in range(A.shape[1])], float); BOT = np.array([A.shape[0] - 1 - np.argmax(al[::-1, x]) for x in range(A.shape[1])], float)
TOP = nd.gaussian_filter1d(TOP, 5); BOT = nd.gaussian_filter1d(BOT, 5)
def curve(p, n=160):
    """a round line through a few points, points evenly along it"""
    p = np.array(p, float); from scipy.interpolate import make_interp_spline
    t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T) ** 0.6)]; c = make_interp_spline(t, p, 3 if len(p) > 3 else 2)(np.linspace(0, t[-1], 900)); s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; u = np.linspace(0, s[-1], n); return np.stack([np.interp(u, s, c[:, 0]), np.interp(u, s, c[:, 1])], 1)
def fur(line, half, u0=0., u1=1., dark=.86, tufts=(), seed=1):
    """his fur along a line: every spot takes its color from the same place along and across the straight arm; ink round it, tufts on it"""
    line = np.array(line) * Z; half = np.array(half) * Z; w, h = W * Z, H * Z; yy, xx = np.mgrid[0:h, 0:w]; best = np.full((h, w), 1e9); at = np.zeros((h, w)); side = np.zeros((h, w)); n = len(line); d = np.gradient(line, axis=0); d /= np.hypot(*d.T)[:, None]
    for i in range(n):
        r = int(half[i] + 8); x0, x1, y0, y1 = max(0, int(line[i, 0] - r)), min(w, int(line[i, 0] + r)), max(0, int(line[i, 1] - r)), min(h, int(line[i, 1] + r))
        if x1 <= x0 or y1 <= y0: continue
        gx, gy = xx[y0:y1, x0:x1] - line[i, 0], yy[y0:y1, x0:x1] - line[i, 1]; q = np.hypot(gx, gy) / half[i]; m = q < best[y0:y1, x0:x1]; best[y0:y1, x0:x1][m] = q[m]; at[y0:y1, x0:x1][m] = i / (n - 1); side[y0:y1, x0:x1][m] = ((-gx * d[i, 1] + gy * d[i, 0]) / half[i])[m]
    at = nd.gaussian_filter(at, 3); sx = X0 + (u0 + at * (u1 - u0)) * (X1 - X0); t, b = np.interp(sx, np.arange(len(TOP)), TOP), np.interp(sx, np.arange(len(BOT)), BOT); sy = (t + b) / 2 - side * (b - t) / 2 * .86
    c = np.stack([nd.map_coordinates(A[..., k], [sy, sx], order=1, mode='nearest') for k in range(3)], -1) * dark
    # (round: a little darker toward its under side)
    c *= (1 - .20 * np.clip(-side, 0, 1) ** 2)[..., None]
    m = Image.fromarray(((best < 1) * 255).astype('uint8')); D = ImageDraw.Draw(m); rng = np.random.default_rng(seed)
    for a, s, long in tufts:
        i = int(a * (n - 1)); nx, ny = d[i, 1] * s, -d[i, 0] * s; f = half[i]; p = line[i] + np.array([nx, ny]) * f * .92; q = 8 * Z; t0 = np.array([nx, ny]); e = p + t0 * long * .62 * Z + d[i] * long * 1.9 * Z
        # (a lock of fur, not a thorn: broad, lying along him, bent; and a smaller one before it)
        D.polygon([tuple(p - d[i] * q - t0 * Z), tuple(p + t0 * long * .34 * Z + d[i] * long * .5 * Z), tuple(e), tuple(p + d[i] * (long * 1.1 * Z + q * .4) - t0 * Z)], fill=255); g = p - d[i] * long * 1.3 * Z; D.polygon([tuple(g - d[i] * q * .7 - t0 * Z), tuple(g + t0 * long * .36 * Z + d[i] * long * 1.15 * Z), tuple(g + d[i] * q * .9 - t0 * Z)], fill=255)
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(1.4))) > 127; inner = nd.binary_erosion(m, iterations=int(3.4 * Z / 2) + 1); out = np.zeros((h, w, 4)); out[..., :3] = np.where(inner[..., None], c, INK); out[..., 3] = m * 255.; return out
def lay(*ls):
    o = Image.fromarray(ls[0].round().clip(0, 255).astype('uint8'), 'RGBA')
    for l in ls[1:]: o.alpha_composite(Image.fromarray(l.round().clip(0, 255).astype('uint8'), 'RGBA') if isinstance(l, np.ndarray) else l)
    return o
def spun(o, p, a): c, s = math.cos(a), math.sin(a); return [(o[0] + x * c - y * s, o[1] + x * s + y * c) for x, y in p]
def poly(layer, pts, fill, line=None, w=0):
    d = ImageDraw.Draw(layer); q = [(x * Z, y * Z) for x, y in pts]; d.polygon(q, fill=fill)
    if line: d.line(q + q[:2], fill=line, width=int(w * Z), joint='curve')
def shape(p, n=10):
    """a closed round line through p"""
    q = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for k in range(n): t = k / n; q.append(tuple(.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    return q
def soft(size, parts, blur):
    l = Image.new('RGBA', size, (0, 0, 0, 0))
    for pts, fill in parts: poly(l, pts, fill)
    return l.filter(ImageFilter.GaussianBlur(blur * Z))
def palm(at, a):
    """the inside of his hand, seen a little from above: dark soft skin, a pad at its heel and one under each finger; the fur of its back stands up along the near edge"""
    size = (W * Z, H * Z); l = Image.new('RGBA', size, (0, 0, 0, 0)); g = lambda p: spun(at, p, a); rim = shape([(54, -7), (24, -11), (-14, -10), (-46, -16), (-62, -14), (-60, -3), (-34, 7), (4, 11), (38, 7)]); poly(l, g(rim), (74, 56, 55, 255), INK + (255,), 3)
    m = l.getchannel('A'); s = soft(size, [(g(shape([(44, -6), (18, -8), (-16, -7), (-46, -12), (-40, -2), (0, 5), (32, 3)])), (108, 83, 78, 255))], 2.2); l.alpha_composite(s)
    s = soft(size, [(g(shape([(38, -4), (20, -6), (8, -2), (14, 3), (32, 2)])), (142, 111, 101, 255))] + [(g(shape([(x + 8, y), (x, y - 3), (x - 8, y), (x, y + 4)])), (142, 111, 101, 255)) for x, y in ((-24, 2), (-36, -5), (-46, -10))], .9); l.alpha_composite(s); l.putalpha(Image.fromarray(np.minimum(np.asarray(l.getchannel('A')), np.asarray(m)))); return l
def claw(l, root, a, long, bend, thick):
    """one long claw: from `root` out along `a`, bent up by `bend`; bone, darker at its foot and underneath"""
    n = 26; c = []; x, y, r = root[0], root[1], a
    for i in range(n + 1): c.append((x, y, r)); x += math.cos(r) * long / n; y += math.sin(r) * long / n; r += bend / n
    up = [(x + math.sin(r) * thick * (1 - (i / n) ** 1.7) * .5, y - math.cos(r) * thick * (1 - (i / n) ** 1.7) * .5) for i, (x, y, r) in enumerate(c)]; lo = [(x - math.sin(r) * thick * (1 - (i / n) ** 1.7) * .5, y + math.cos(r) * thick * (1 - (i / n) ** 1.7) * .5) for i, (x, y, r) in enumerate(c)]
    one = Image.new('RGBA', l.size, (0, 0, 0, 0)); poly(one, up + lo[::-1], (226, 208, 176, 255)); m = one.getchannel('A'); mid = [(x, y) for x, y, _ in c]
    one.alpha_composite(soft(l.size, [(lo + mid[::-1], (164, 134, 104, 255))], 1.2)); one.alpha_composite(soft(l.size, [(up[:7] + lo[:7][::-1], (134, 102, 82, 235))], 2.4)); hi = [((u[0] * .72 + v[0] * .28), (u[1] * .72 + v[1] * .28)) for u, v in zip(up, lo)][4:20]; ImageDraw.Draw(one).line([(x * Z, y * Z) for x, y in hi], fill=(252, 243, 222, 255), width=int(1.7 * Z), joint='curve'); one.putalpha(m)
    ImageDraw.Draw(l).line([(x * Z, y * Z) for x, y in up + lo[::-1] + up[:2]], fill=INK + (255,), width=int(3.4 * Z), joint='curve'); l.alpha_composite(one); ImageDraw.Draw(l).line([(x * Z, y * Z) for x, y in up + lo[::-1] + up[:2]], fill=INK + (255,), width=int(1.5 * Z), joint='curve')
def digits(size, at, a, shut):
    """three fingers, short and furry, each with its claw. The far one first"""
    l = Image.new('RGBA', size, (0, 0, 0, 0)); q = shut * shut * (3 - 2 * shut)
    for i, (x, y, long) in enumerate([(-54, -7, 60), (-51, -3, 66), (-42, 6, 64)]):
        x += q * (1 + 5.5 * i); turn = math.pi - .02 - .07 * i + a + q * (.98 + .04 * i); r = spun(at, [(x, y)], a)[0]; tip = (r[0] + math.cos(turn) * 13, r[1] + math.sin(turn) * 13); claw(l, tip, turn + .05, long, .62 + .55 * q, 14)
        k = [(r[0] - math.cos(turn) * 9, r[1] - math.sin(turn) * 9), (r[0] + math.cos(turn) * 6, r[1] + math.sin(turn) * 6), (r[0] + math.cos(turn) * 15, r[1] + math.sin(turn) * 15)]; f = fur(curve(k, 40), np.interp(np.linspace(0, 1, 40), [0, .7, 1], [10.5, 10, 7.5]), .80, .99, .74, [(.86, 1, 5), (.90, -1, 4)], i); yy, xx = np.mgrid[0:size[1], 0:size[0]]; along = ((xx / Z - r[0]) * math.cos(turn) + (yy / Z - r[1]) * math.sin(turn)); f[..., 3] *= np.clip((along + 9) / 9, 0, 1) # (it grows out of his palm: no end to it there)
        l.alpha_composite(lay(f))
    return l
# WHERE HE HOLDS IT, in units from his seat's middle and the floor: elbow, wrist, the middle of his palm, how his hand is turned
SHOULDER = (-56, -142); POSES = [((-88, -84), (-104, -118), (-120, -140), .75), ((-92, -72), (-120, -92), (-142, -104), .45), ((-94, -66), (-130, -54), (-158, -60), .12), ((-92, -70), (-131, -28), (-162, -26), 0), ((-92, -62), (-126, -40), (-156, -44), .05), ((-91, -56), (-120, -54), (-149, -63), .09), ((-90, -51), (-114, -68), (-142, -82), .12), ((-89, -48), (-109, -83), (-136, -100), .14)]
# (and one halfway between each two, but for the first: twice as many steps, W8-PITCH-2)
halfway = lambda a, b: tuple(tuple((u + v) / 2 for u, v in zip(p, q)) if isinstance(p, tuple) else (p + q) / 2 for p, q in zip(a, b)); POSES = [r for i, p in enumerate(POSES) for r in ([p, halfway(p, POSES[i + 1])] if 0 < i < len(POSES) - 1 else [p])]
px = lambda p: ((p[0] - SHOULDER[0]) * PX + SH[0], (p[1] - SHOULDER[1]) * PX + SH[1]); out = {'px': PX, 'shoulder': SH, 'reach': [], 'claws': []}
for i, (e, w, p, a) in enumerate(POSES):
    s, e, w, p = map(px, (SHOULDER, e, w, p)); h = spun(p, [(44, 15), (6, 19), (-30, 11), (-50, 0)], a)
    line = curve([s, ((s[0] * .45 + e[0] * .55) + 3, s[1] * .45 + e[1] * .55), e, ((e[0] + w[0]) / 2, (e[1] + w[1]) / 2 + 2), h[0], h[1], h[2], h[3]], 260); L = np.r_[0, np.cumsum(np.hypot(*np.diff(line, axis=0).T))]; L /= L[-1]; near = lambda q: L[np.argmin(np.hypot(line[:, 0] - q[0], line[:, 1] - q[1]))]; ue, uw = near(e), near(h[0])
    half = np.interp(L, [0, ue * .6, ue, (ue + uw) / 2, uw, (uw + 1) / 2, .97, 1], [44, 40, 36, 33, 24, 23, 15, 12]); T = [(ue * .5, 1, 9), (ue * .7, 1, 10), (ue * .9, 1, 9), (ue * 1.08, 1, 8), (ue + (uw - ue) * .4, 1, 7), (ue + (uw - ue) * .7, 1, 6), (ue * .55, -1, 9), (ue * .8, -1, 8), (ue + (uw - ue) * .35, -1, 9), (ue + (uw - ue) * .6, -1, 9), (ue + (uw - ue) * .85, -1, 8), ((uw + 1) / 2, -1, 6), ((uw + 1) / 2 + .06, -1, 6)]
    o = lay(fur(line, half, 0, 1, .86, [(u, -k, l) for u, k, l in T])); o.alpha_composite(palm(p, a)); o.resize((W, H), Image.LANCZOS).save(f'{O}/reach-{i}.png'); out['reach'].append({'palm': [round(p[0], 1), round(p[1], 1)], 'turn': a})
CW, CH, CP = 200, 190, (140, 140); W, H = CW, CH
for i, q in enumerate((0, .25, .5, .75, 1)): digits((CW * Z, CH * Z), CP, 0, q).resize((CW, CH), Image.LANCZOS).save(f'{O}/claws-{i}.png'); out['claws'].append({'palm': CP, 'shut': q})
json.dump(out, open(f'{O}/reach.json', 'w'), indent=1); print(json.dumps(out))
