"""HE SITS ON A CHAIR, CONTENT (ART-W6, 12-26, for 9-7's smoke table), $0, all his own pictures: the body he slumps with (hero-story `slump`), its legs turned down over the seat's edge, and the head he stands with (hero-standard `idle`): his eyes
open, and shut.   python3 sits.py <repo> <out>   -> src/assets/hero/hero-sits.webp: two pictures side by side, 170 x 210 each, the middle of his seat at 78, 160; sits-look.png"""
import sys, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
import importlib.util, os
repo, out = sys.argv[1:3]; H = repo + '/src/assets/hero/'; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../hero-no/no.py')).read(); exec(src[src.index('def parts('):src.index('A, B = dress')], G := {'np': np, 'nd': nd, 'I': np.asarray(Image.open(H + 'hero-standard.webp').convert('RGBA')).astype(np.float32)[478:687, 674:801]}); dress, I = G['dress'], G['I']
Z = 4; W, HH, OX, OY = 170, 210, 26, 22; A = dress(np.asarray(Image.open(H + 'hero-story.webp').convert('RGBA')).astype(np.float32)[1218:1389, 523:674])
def up(a): p = a.copy(); p[..., :3] *= p[..., 3:] / 255; q = cv2.resize(p, None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC); q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:] / 255, .04), 0, 255); q[..., 3] = np.clip(q[..., 3], 0, 255); return q
def put(a, x, y): o = np.zeros((HH * Z, W * Z, 4), np.float32); h, w = a.shape[:2]; x, y = round(x * Z), round(y * Z); o[y:y + h, x:x + w] = a[:HH * Z - y, :W * Z - x]; return o
def over(o, a, m=None): k = a[..., 3:] / 255 * (1 if m is None else m[..., None]); al = o[..., 3:] / 255; n = k + al * (1 - k); o[..., :3] = np.where(n > 1e-3, (a[..., :3] * k + o[..., :3] * al * (1 - k)) / np.maximum(n, 1e-3), 0); o[..., 3:] = n * 255
def poly(p, soft=2.): m = np.zeros((HH * Z, W * Z), np.uint8); cv2.fillPoly(m, [np.int32(np.array(p, float) * Z * 16)], 255, cv2.LINE_AA, 4); return nd.gaussian_filter(m / 255., soft)
V = lambda *q: [(x / 4 - 3 + OX, y / 4 - 13 + OY) for x, y in q]   # (from a view of him four times as large)
def turn(a, m, at, deg, to, k=1.):
    p = a.copy(); p[..., 3] *= m; p[..., :3] *= p[..., 3:] / 255; M = cv2.getRotationMatrix2D((float(at[0] * Z), float(at[1] * Z)), -deg, k); M[:, 2] += (np.array(to, float) - np.array(at, float)) * Z; q = cv2.warpAffine(p, M, (W * Z, HH * Z), flags=cv2.INTER_CUBIC); q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:] / 255, .04), 0, 255); q[..., 3] = np.clip(q[..., 3], 0, 255); return q
def shade(a, f): b = a.copy(); b[..., :3] *= np.array(f); return b
B = put(up(A), OX, OY); y, x = np.mgrid[0:HH * Z, 0:W * Z] / Z
LEG = poly(V((352, 596), (372, 540), (398, 508), (470, 528), (522, 552), (560, 505), (615, 505), (612, 570), (590, 600), (530, 672), (400, 650), (352, 640))); hip = V((384, 582))[0]
ARM = poly(V((112, 330), (150, 280), (196, 330), (214, 420), (246, 492), (268, 560), (318, 592), (336, 640), (326, 694), (252, 694), (232, 650), (196, 600), (168, 540), (150, 470), (112, 440)), 1.2)
HAND = poly(V((206, 590), (296, 580), (322, 596), (336, 640), (326, 694), (252, 694), (232, 650)), 1.2)
GONE = poly(V((388, 560), (396, 516), (440, 508), (520, 530), (560, 490), (630, 490), (630, 700), (330, 700), (338, 640), (372, 600)), 1.2)
NEAR = poly(V((40, 545), (120, 512), (176, 540), (206, 610), (222, 660), (214, 740), (120, 740), (40, 700)), 1.2)
def head(shut):
    h = I.copy()
    if shut:
        yy, xx = np.mgrid[0:h.shape[0], 0:h.shape[1]].astype(np.float32); k = np.clip((1 - np.hypot((xx - 82.6) / 10.6, (yy - 44.6) / 10.4)) * 7 + .3, 0, 1)[..., None]; lid = np.array((96, 60, 41.)) * (1.10 - .22 * np.clip((yy - 36) / 18, 0, 1))[..., None]; h[..., :3] = h[..., :3] * (1 - k) + lid * k; m = np.zeros((h.shape[0] * 4, h.shape[1] * 4), np.uint8); cv2.polylines(m, [np.int32(np.array([(82.8 + u, 45.6 + 4. * (1 - (u / 8.2) ** 2)) for u in np.linspace(-8.2, 8.2, 20)]) * 4 * 16)], False, 255, 8, cv2.LINE_AA, 4); m = cv2.resize(nd.gaussian_filter(m / 255., 1.), (h.shape[1], h.shape[0]), interpolation=cv2.INTER_AREA)[..., None]; h[..., :3] = h[..., :3] * (1 - m) + np.array((34, 20, 16)) * m
    q = up(h); yy, xx = np.mgrid[0:q.shape[0], 0:q.shape[1]] / Z; m = np.where(yy < 44, 1., np.clip((1 - np.hypot((xx - 68) / 47, (yy - 42) / 40.5)) * 80 + .5, 0, 1)); q[..., 3] *= m; o = np.zeros((HH * Z, W * Z, 4), np.float32); o[:q.shape[0], :q.shape[1]] = q[:HH * Z, :W * Z]; return o
f = []
for shut in (False, True):
    o = np.zeros((HH * Z, W * Z, 4), np.float32); leg = B
    # (what he sits on: his own round behind, in his fur, flat where the seat is)
    q = V((84, 500), (64, 560), (54, 612), (62, 664), (98, 698), (170, 709), (300, 711), (392, 700), (430, 650), (420, 590), (300, 560), (160, 500)); from scipy.interpolate import splprep, splev
    t = splprep(np.array(q + q[:1]).T, s=0, per=True)[0]; q = np.array(splev(np.linspace(0, 1, 160), t)).T; m = poly(q, 1.6); d = nd.distance_transform_edt(m > .5) / Z; lit = np.clip(1.06 - .30 * np.clip((y - OY - 122) / 46, 0, 1) - .12 * np.clip((OX + 14 - x) / 14, 0, 1), .5, 1.1); g = nd.gaussian_filter(np.random.default_rng(4).normal(0, 1, m.shape), (10, 5)); g /= g.std(); e = np.exp(-(d / .8) ** 2)[..., None]; hue = np.array((180, 112, 64.)) * (1 - np.clip((y - OY - 112) / 50, 0, 1))[..., None] + np.array((126, 76, 50.)) * np.clip((y - OY - 112) / 50, 0, 1)[..., None]; back = np.dstack([(hue * (lit * (1 + .035 * g))[..., None]) * (1 - e) + np.array((88, 48, 32.)) * e, m * 255]).astype(np.float32); over(o, back)
    body = B.copy(); body[..., 3] *= (1 - NEAR) * (1 - GONE) * np.clip((y - (OY + 60) - .6 * np.maximum(0, OX + 36 - x)) * 2, 0, 1); over(o, body)
    over(o, shade(turn(leg, LEG, hip, 50, (hip[0] + 6, hip[1] - 1), 1.02), (.84, .80, .80)), np.clip((x - np.interp(y, (OY + 110, OY + 132, OY + 150), (OX + 98, OX + 92, OX + 78))) * 2, 0, 1))   # (the far one, out from behind his belly)
    over(o, shade(turn(B, HAND, V((300, 600))[0], -28, V((480, 503))[0], .82), (.9, .87, .87)))   # (his far paw on that knee)
    over(o, turn(leg, LEG, hip, 48, (hip[0] - 19, hip[1] + 7), 1.08)); over(o, B, ARM * np.clip((y - (OY + 60) - .6 * np.maximum(0, OX + 36 - x)) * 2, 0, 1))
    h = head(shut); c = (68, 78); over(o, turn(h, np.ones(h.shape[:2]), np.array(c), 5, (OX + 68, OY + 74)))
    p = o.copy(); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, (W, HH), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); f.append(Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBA'))
s = Image.new('RGBA', (W * 2 + 2, HH)); s.paste(f[0], (0, 0)); s.paste(f[1], (W + 2, 0)); s.save(out + '/hero-sits.webp', quality=92, method=6)
L = Image.new('RGB', (1560, 880), (150, 156, 176)); [L.paste(q.resize((W * 4, HH * 4), 1), (i * 700, 20), q.resize((W * 4, HH * 4), 1)) for i, q in enumerate(f)]; L.save(out + '/sits-look.png')
