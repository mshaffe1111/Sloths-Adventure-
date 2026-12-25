"""8-6's SHE WHO TURNS OVER is the DOZER, our big sleepy moth (ART-W6, 12-25; the lead's yes 12-24), out of her own painted poses (enemies/dozer-poses.webp), $0: asleep under her own wing as a blanket; rolled up in both
wings, on her way over; and the golden puff she breathes out.   python3 dozer.py <repo> <out> -> dozer.webp, dozer.json {name: [x, y, w, h in the picture, and where its foot stands: x, y]}, look.jpg"""
import sys, json, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; A = Image.open(root + '/src/assets/enemies/dozer-poses.webp').convert('RGBA'); U = 4; HI = 2.  # (she is cut at 4 times her picture; HI: picture px for one of the world's)
def up(box): i = A.crop(box); a = np.asarray(i).astype(np.float32); a = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]); a = cv2.resize(a, None, fx=U, fy=U, interpolation=cv2.INTER_CUBIC); a[..., 3] = np.clip(a[..., 3], 0, 255); a[..., :3] = np.clip(a[..., :3] / np.maximum(a[..., 3:] / 255, 1e-2), 0, 255); return a
def poly(a, pts, soft=1.6): m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(pts)], 255); b = a.copy(); b[..., 3] *= nd.gaussian_filter(m / 255., soft); return b
P = up((960, 0, 1220, 194)); H, W = P.shape[:2]
# (the dark of the eyes on her wing was cut out of her with the ground: her own purple goes back in)
al = P[..., 3] > 128; holes = nd.binary_fill_holes(al) & ~al; l, n = nd.label(holes); keep = np.zeros_like(holes)
for i in range(1, n + 1):
    if (l == i).sum() < 6000: keep |= l == i
hm = nd.gaussian_filter(nd.binary_dilation(keep, iterations=4).astype(np.float32), 1.5)[..., None]; P[..., :3] = P[..., :3] * (1 - hm) + np.array((52, 30, 78)) * hm; P[..., 3] = np.maximum(P[..., 3], 255 * hm[..., 0])
# (the lead: the big dark spot on her wing read as an open eye at phone size: it is lilac like the small ones)
Y_, X_ = np.mgrid[0:H, 0:W].astype(np.float32); PW_ = P.copy(); d = np.hypot((X_ - 360) / 1.0, (Y_ - 258) / .96); lil = np.array((206, 160, 200)); m = nd.gaussian_filter((d < 59).astype(np.float32), 1.5)[..., None]; PW_[..., :3] = PW_[..., :3] * (1 - m) + (lil + (P[..., :3].mean(-1, keepdims=True) - 110) * .05) * m; ed = np.clip(1 - np.abs(d - 58) / 3, 0, 1)[..., None] * .35; PW_[..., :3] = PW_[..., :3] * (1 - ed) + np.array((150, 104, 150)) * ed
wing = poly(PW_, [(600, 418), (548, 320), (484, 232), (404, 156), (300, 80), (200, 22), (110, -6), (30, 0), (28, 90), (52, 180), (100, 268), (142, 346), (205, 408), (318, 450), (440, 470), (540, 468), (575, 450)])
def fur(a, b, n, deep):  # (a cut edge from a to b in tufts, as her own fur ends)
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / n; v = np.array((d[1], -d[0])) / np.hypot(*d); return [tuple(a + d * i + v * deep * (1 if i % 2 else .1) + d * (.35 if i % 2 else 0)) for i in range(n + 1)]
top_ = [(640, 300), (600, 180), (720, 160), (830, 300), (900, 220), (1040, 220), (1000, 330), (935, 420), (960, 560), (960, 640)]
head = poly(P, [(500, 655), (478, 600), (480, 560), *fur((500, 520), (612, 372), 7, -14), (622, 352), (668, 318), (668, 270), *top_[1:], (900, 652), (700, 660), (655, 676), (560, 676)])
def line(a, w=9):  # (her outline, where she was cut)
    m = a[..., 3] > 128; d = nd.distance_transform_edt(m); k = nd.gaussian_filter((m & (d < w)).astype(np.float32), 1.)[..., None]; b = a.copy(); b[..., :3] = b[..., :3] * (1 - k) + np.array((24, 14, 34)) * k; return b
body = poly(P, [(80, 520), (180, 420), (260, 440), (420, 470), (600, 420), (660, 640), (560, 640), (300, 618), (120, 612)])
# (no ground under her, no gold on it: they are the level's)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r, g, b = (P[..., i] for i in range(3)); gold = (r - b > 60) & (yy > 560); floor = nd.binary_dilation(gold, iterations=3)
for L in (head, body): L[..., 3] *= 1 - nd.gaussian_filter(floor.astype(np.float32), 1.2)
body[..., 3] *= 1 - ((yy > 622 + 0 * xx) & (xx < 480)); lum = P[..., :3].mean(-1)
def turn(a, about, deg, k=1., to=None, size=(1400, 1100), flip=False, ky=None):
    """a turned about a point of its own, that point then lying at `to`"""
    f = -1 if flip else 1; c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); ky = ky or k; M = np.array([[c, -s], [s, c]]) @ np.diag([k * f, ky]); t = np.array(to) - M @ np.array(about, float); m = np.hstack([M, t[:, None]]).astype(np.float32); p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]); return np.clip(cv2.warpAffine(p, m, size, flags=cv2.INTER_AREA if k < .8 else cv2.INTER_CUBIC), 0, 255)
def over(*L):
    o = np.zeros_like(L[0])
    for a in L: o = o * (1 - a[..., 3:] / 255) + a
    return o
def shade(under, a, dy=16, soft=12, k=.45):  # (each lies on the one under it, and its shadow says so)
    m = nd.shift(nd.gaussian_filter(a[..., 3] / 255, soft), (dy, 0), order=0); u = under.copy(); u[..., :3] *= (1 - k * m)[..., None]; return u
OX, OY = 220, 260; at = lambda x, y: (x + OX, y + OY)
fat = 1.10
lb = turn(body, (500, 650), 0, 1., at(500, 650), ky=fat); lh = turn(head, (700, 655), 0, 1., at(700, 655), ky=1.04); lw = turn(wing, (575, 440), -46, .80, at(655, 436), ky=.98)
asleep = over(shade(shade(lb, lw), lh), shade(lw, lh, 4, 16, .4), lh)
# rolled up: both wings round her, crossed, her head out on top
CX, CY = 700, 470
w1 = turn(wing, (575, 440), -108, .60, (CX + 70, CY - 2), ky=.86); w2 = turn(wing, (575, 440), 108, .60, (CX - 70, CY - 2), flip=True, ky=.86)
t_ = np.linspace(0, 2 * np.pi, 69)[:-1]; ring = [(752 + (192 + (7 if i % 2 else -5) + 4 * np.sin(i * 2.7)) * np.cos(q), 482 + (168 + (7 if i % 2 else -5) + 4 * np.sin(i * 1.9)) * np.sin(q)) for i, q in enumerate(t_)]; low = [q for q in ring if q[1] > 430]; low.sort(key=lambda q: -math.atan2(q[1] - 430, q[0] - 752)); hd = poly(P, [(592, 420), (606, 372), (650, 330), (668, 270), *top_[1:-2], (944, 470), *low[::-1]]); m_ = (hd[..., 3] > 128); d_ = nd.distance_transform_edt(np.pad(m_, 2))[2:-2, 2:-2]; own = nd.binary_dilation(P[..., 3] < 60, iterations=14); k_ = nd.gaussian_filter((m_ & (d_ < 6) & ~own).astype(np.float32), 1.)[..., None]; hd[..., :3] = hd[..., :3] * (1 - k_) + np.array((24, 14, 34)) * k_
hh = turn(hd, (752, 640), 0, .92, (CX, CY + 44)); body2 = np.zeros((1100, 1400), np.uint8); cv2.ellipse(body2, (CX, CY + 100), (128, 140), 0, 0, 360, 255, -1); body2 = nd.gaussian_filter(body2 / 255., 1.5); bb = np.dstack([np.ones((1100, 1400, 3)) * np.array((92, 58, 120)) * body2[..., None], body2 * 255]).astype(np.float32)
rolled = over(bb, shade(w1, w2, 4, 14, .4), w2); rolled = over(shade(rolled, hh, 14, 12, .5), hh)
# the puff: the cloud she lies on in her fourth pose, whole again where she lay
C = up((1225, 0, 1436, 194)); PH, PW = 800, 1000; yy, xx = np.mgrid[0:PH, 0:PW].astype(np.float32)
BALLS = [(500, 400, 235), (250, 330, 120), (400, 230, 140), (580, 220, 150), (740, 310, 130), (840, 430, 105), (170, 450, 105), (300, 540, 110), (470, 570, 110), (640, 560, 112), (770, 520, 105), (400, 400, 130), (620, 390, 135)]
P_ = np.zeros((PH, PW, 3), np.float32); pa = np.zeros((PH, PW), np.float32)
for x, y, r in BALLS:  # (soft lobes, one into the other: light on their tops, gold under them)
    d = np.hypot(xx - x, yy - y) / r; e = np.clip((1 - d) * r / 26, 0, 1); e = e * e * (3 - 2 * e); up_ = np.clip(.5 - (yy - y) / r * .55, 0, 1)[..., None]; c = np.array((244, 200, 108)) * (1 - up_) + np.array((255, 246, 208)) * up_; hard = np.clip((1 - d) * r / 2, 0, 1); a_ = np.maximum(e, hard * (pa < .02)); P_ = P_ * (1 - a_[..., None]) + c * a_[..., None]; pa = np.maximum(pa, hard)
d = nd.distance_transform_edt(pa > .5); ln = np.clip(1 - np.abs(d - 5) / 5, 0, 1)[..., None] * .55; P_ = P_ * (1 - ln) + np.array((196, 138, 58)) * ln
def real(x0, y0, x1, y1, tx, ty, flip):  # (and on them the painted cloud itself, where nothing lies on it: its gold grains and its curls)
    c = C[y0:y1, x0:x1]; c = c[:, ::-1] if flip else c; m = (c[..., 0] - c[..., 2] > 40) & (c[..., 3] > 220); m = nd.binary_erosion(m, iterations=10); h, w = m.shape; q = np.zeros_like(m); q[14:-14, 14:-14] = True; f = nd.gaussian_filter((m & q).astype(np.float32), 9)[..., None]; P_[ty:ty + h, tx:tx + w] = P_[ty:ty + h, tx:tx + w] * (1 - f) + c[..., :3] * f
real(150, 470, 700, 690, 210, 440, False); real(640, 240, 850, 540, 690, 270, False); real(640, 240, 850, 540, 140, 290, True)
puff = np.dstack([P_ * pa[..., None], pa * 255])
# the night on her: a little less light, a little bluer, and the moon along her upper edge; warm she stays (the lead: the moon moth is the cold one)
def night(p):
    a = p[..., 3] / 255; c = p[..., :3] / np.maximum(a, 1e-3)[..., None]; c = c * np.array((.80, .78, .88)); d = nd.distance_transform_edt(a > .5); gy = nd.gaussian_filter(np.gradient(nd.gaussian_filter(a, 6), axis=0), 2); rim = np.clip(gy * 26, 0, 1) * np.clip(1 - np.abs(d - 9) / 9, 0, 1); c = c + (np.array((226, 232, 255)) - c) * (.42 * rim)[..., None]; h = a.shape[0]; ys = np.where((a > .5).any(1))[0]; low = np.clip((np.mgrid[0:h, 0:a.shape[1]][0] - ys[0]) / (ys[-1] - ys[0]), 0, 1); c = c * (1.05 - .30 * low ** 1.6)[..., None]; return np.dstack([np.clip(c, 0, 255) * a[..., None], a * 255])
SCALE = 172 / 850. * HI  # (world px for one of these: from tail to nose she is so wide)
parts = {'asleep': (night(asleep), at(520, 652)), 'rolled': (night(rolled), (CX, CY + 150)), 'puff': (puff, (500, 400))}; res = {}; X = Y = hh_ = 0; ims = []
for n, (p, (fx, fy)) in parts.items():
    ys, xs = np.where(p[..., 3] > 20); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; k = SCALE * (.8 if n == 'puff' else 1); q = cv2.resize(p[y0:y1, x0:x1], None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a = q[..., 3:] / 255; q[..., :3] /= np.maximum(a, 1e-3); q = np.clip(q, 0, 255).round().astype(np.uint8)
    if X + q.shape[1] > 640: X, Y, hh_ = 0, Y + hh_ + 4, 0
    res[n] = [X, Y, q.shape[1], q.shape[0], round((fx - x0) * k, 1), round((fy - y0) * k, 1)]; ims.append((q, X, Y)); X += q.shape[1] + 4; hh_ = max(hh_, q.shape[0]); print(n, q.shape[1] / HI, q.shape[0] / HI, 'world px')
I = Image.new('RGBA', (max(x + q.shape[1] for q, x, y in ims), max(y + q.shape[0] for q, x, y in ims))); [I.paste(Image.fromarray(q), (x, y)) for q, x, y in ims]; I.save(out + '/dozer.webp', quality=92, method=6, alpha_quality=95); json.dump({'hi': HI, **res}, open(out + '/dozer.json', 'w'), separators=(',', ':'))
L = Image.new('RGB', (I.width * 2, I.height * 2), (30, 66, 110)); J = I.resize(L.size, Image.LANCZOS); L.paste(J, (0, 0), J); L.save(out + '/look.jpg', quality=92); print(I.size)
