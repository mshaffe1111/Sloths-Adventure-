"""8-2's TAPIR, tried from paint we own before we buy (ART-W6, 12-25), $0: World 2's own capybara (props/w2-props.webp: he swims there already, and sits), turned dark blue-gray, a wide white saddle round his middle,
the muzzle's box a short soft trunk, white tips on his round ears.   python3 tapir.py <repo> <out> -> swims.png (the sleeper and the rest: poses.py) (4 px for one of the world's), _look.jpg"""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; W2 = Image.open(root + '/src/assets/props/w2-props.webp').convert('RGBA'); U = 4; LUM = np.array((.3, .55, .15), np.float32); INK = np.array((24, 22, 38.))
def up(x, y, w, h, pad=0): a = np.asarray(W2.crop((x, y, x + w, y + h))).astype(np.float32); a = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]); a = np.clip(cv2.resize(a, None, fx=U, fy=U, interpolation=cv2.INTER_CUBIC), 0, 255); a[..., :3] = np.clip(a[..., :3] / np.maximum(a[..., 3:] / 255, 1e-2), 0, 255); return np.pad(a, ((pad, pad), (pad, pad), (0, 0)))
def curve(pts, n=16, shut=True):
    q = np.array(pts, float); o = []; N = len(q)
    for i in range(N if shut else N - 1):
        a, b, c, d = (q[(i - 1) % N], q[i], q[(i + 1) % N], q[(i + 2) % N]) if shut else (q[max(0, i - 1)], q[i], q[i + 1], q[min(N - 1, i + 2)])
        for j in range(n): t = j / n; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o if shut else o + [q[-1]])
def area(sh, pts, soft=1., smooth=True): m = np.zeros(sh, np.uint8); cv2.fillPoly(m, [np.int32(np.round((curve(pts) if smooth else np.array(pts, float)) * 16))], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
def stroke(sh, pts, wide, soft=.8, taper=True):
    m = np.zeros(sh, np.uint8); c = curve(pts, 24, False); n = len(c)
    for i in range(n - 1): w = wide * ((.35 + .65 * math.sin(math.pi * (i + .5) / (n - 1))) if taper else 1); cv2.line(m, tuple(np.int32(c[i] * 16)), tuple(np.int32(c[i + 1] * 16)), 255, max(1, round(w)), cv2.LINE_AA, 4)
    return nd.gaussian_filter(m / 255., soft)
lay = lambda c, col, m: c * (1 - m[..., None]) + np.asarray(col, float) * m[..., None]
X_ = [0, 30, 62, 95, 125, 150, 190, 255]; GRAY = np.array([(22, 20, 34), (34, 34, 52), (50, 54, 76), (74, 80, 106), (96, 104, 132), (116, 126, 154), (150, 160, 186), (214, 220, 236.)]); PALE = np.array([(30, 28, 46), (46, 44, 64), (104, 104, 128), (200, 202, 216), (226, 227, 236), (240, 240, 246), (250, 250, 253), (255, 255, 255.)])
def tint(a, R): l = a[..., :3] @ LUM; return np.stack([np.interp(l, X_, R[:, i]) for i in range(3)], -1)
def over(a, b): k = b[..., 3:] / 255; al = b[..., 3:] + a[..., 3:] * (1 - k); return np.dstack([(b[..., :3] * b[..., 3:] + a[..., :3] * a[..., 3:] * (1 - k)) / np.maximum(al, 1e-3), al])
def place(a, size, about, to, deg=0., kx=1., ky=None, flip=False):
    ky = ky or kx; c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); M = np.array([[c, -s], [s, c]]) @ np.diag([kx * (-1 if flip else 1), ky]); t = np.array(to, float) - M @ np.array(about, float); p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]).astype(np.float32); p = np.clip(cv2.warpAffine(p, np.hstack([M, t[:, None]]).astype(np.float32), size, flags=cv2.INTER_CUBIC), 0, 255); p[..., :3] = np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255, 1e-2), 0, 255); return p
PAD = 200; P = up(1644, 2170, 267, 152, PAD); H, W = P.shape[:2]; Q = lambda pts: [(x + PAD, y + PAD) for x, y in pts]; SH = (H, W); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); al = P[..., 3] / 255
def head_paint(c, a, state):
    """c: his colours, a: how solid; the muzzle becomes a trunk, the ears get white tips"""
    # the box of the muzzle, the tooth: gone; his jaw ends round, under the trunk
    fur = np.array((92, 100, 128.)) * np.clip(1.10 - (yy - PAD - 60) / 900, .7, 1.1)[..., None]
    box = area(SH, Q([(902, 104), (960, 90), (1040, 100), (1080, 170), (1080, 300), (1040, 370), (985, 372), (925, 352), (900, 318), (893, 220)]), 16); c = c * (1 - box[..., None]) + fur * box[..., None]
    jaw = Q([(866, 376), (912, 370), (950, 354), (980, 320), (992, 272)]); gone = area(SH, Q([(1000, 60), (1090, 60), (1090, 386), (985, 386), (930, 376)]) + [tuple(q) for q in curve(jaw[1:], 10, False)] + Q([(985, 200), (975, 120)]), 1., False); a = a * (1 - gone); js = stroke(SH, jaw, 9, .9, False); a = np.maximum(a, js)
    c = lay(c, INK, js); c = lay(c, INK, stroke(SH, Q([(836, 240), (858, 276), (900, 306), (944, 312)]), 8))
    if state == 'shut':
        e = area(SH, Q([(734, 100), (790, 80), (846, 100), (852, 170), (840, 206), (770, 212), (732, 186)]), 6); c = c * (1 - e[..., None]) + fur * 1.06 * e[..., None]; c = lay(c, INK, stroke(SH, Q([(742, 134), (760, 158), (790, 168), (820, 156), (836, 130)]), 10)); c = lay(c, INK, np.maximum(stroke(SH, Q([(748, 146), (738, 156), (727, 158)]), 6), stroke(SH, Q([(762, 160), (754, 172), (744, 176)]), 6)))
    else: r = area(SH, Q([(746, 104), (786, 90), (828, 108), (832, 160), (812, 186), (770, 188), (746, 160)]), 1.5); l = P[..., :3] @ LUM; c = c * (1 - r[..., None]) + np.stack([np.interp(l, (0, 60, 130, 255), v) for v in ((16, 40, 112, 255), (14, 34, 122, 255), (30, 60, 150, 255))], -1) * r[..., None]
    for t in ([(616, 66), (634, 34), (668, 24), (700, 40), (694, 62), (662, 50), (638, 88)], [(768, 0), (816, 4), (824, 26), (796, 18), (770, 26)]): m = area(SH, Q([(x, y) for x, y in t]), 3) * (a > .5); l = P[..., :3] @ LUM; c = c * (1 - .85 * (m * (l > 50))[..., None]) + np.array((236, 238, 246)) * .85 * (m * (l > 50))[..., None]
    return c, a
def trunk(c, a, pts, creases, tip):
    m = area(SH, pts, 1.); d = nd.distance_transform_edt(m > .5); cx = np.array(pts); g = np.clip((xx - cx[:, 0].min()) / (cx[:, 0].max() - cx[:, 0].min()), 0, 1); f = np.array((92, 100, 128.)) * (1.0 + .10 * g[..., None]) * np.clip(1.10 - (yy - PAD - 60) / 900, .7, 1.1)[..., None]
    for q in creases: s = stroke(SH, q, 6, 2.2); f = f * (1 - .32 * s[..., None])
    for q in tip: f = lay(f, INK, stroke(SH, q, 8, 1.2))
    open_ = nd.gaussian_filter((nd.binary_erosion(a > .5, iterations=6)).astype(np.float32), 2); ink = np.clip((8.5 - d) / 2, 0, 1) * (m > .02) * (1 - open_); f = lay(f, INK, ink); f = f * (1 - np.clip(1 - d / 60, 0, 1)[..., None] * open_[..., None]) + c * np.clip(1 - d / 60, 0, 1)[..., None] * open_[..., None]; c = c * (1 - m[..., None]) + f * m[..., None]; return c, np.maximum(a, m)
TRUNK = [(880, 78), (946, 82), (1008, 104), (1054, 152), (1076, 220), (1086, 290), (1078, 334), (1040, 346), (1012, 324), (1004, 286), (978, 270), (930, 270), (880, 220)]; FOLDS = ([Q([(1006, 160), (1036, 172), (1064, 164)]), Q([(1012, 212), (1044, 224), (1076, 216)]), Q([(1016, 262), (1050, 274), (1084, 266)])], [Q([(1040, 318), (1052, 326), (1064, 320)])])
SADDLE = Q([(262, 200), (430, 190), (640, 176), (668, 260), (640, 380), (600, 470), (560, 640), (250, 640), (226, 500), (222, 330)])
def swims(fur=None):
    c, a = head_paint(tint(P, GRAY), al.copy(), 'open'); s = np.maximum(area(SH, SADDLE, 5 if fur is None else 2), 0 if fur is None else fur); c = c * (1 - s[..., None]) + tint(P, PALE) * s[..., None]
    c, a = trunk(c, a, Q(TRUNK), *FOLDS)
    return np.dstack([np.clip(c, 0, 255), np.clip(a, 0, 1) * 255])
def save(a, n): ys, xs = np.where(a[..., 3] > 12); Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).save(f'{out}/{n}.png')
if __name__ == '__main__':
    B = Image.new('RGB', (1260, 640), (110, 96, 176)); y = 0
    for n, a in (('swims', swims()),): save(a, n); i = Image.open(f'{out}/{n}.png'); B.paste(i, (10, y), i); y += i.height + 20
    B.save(out + '/_look.jpg', quality=90)
