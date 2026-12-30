"""World 9's night, w9night-far.webp: what was left of a cut painting is painted out (the lead, 12-29 and 12-30; ART-W6), $0: a wing with a black leg in the sky, and at the left a black shard with a little triangle, where two
mountains had been joined with a knife. Sky and haze from beside them; the two slopes run on to where they meet, and below that one goes over into the other in the haze. Nothing else is touched.
python3 remnants.py <old.webp> <new.webp>"""
import sys, io, numpy as np, cv2; from PIL import Image; from scipy.sparse import csr_matrix; from scipy.sparse.linalg import spsolve
I = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); O = I.copy(); H, W = I.shape[:2]; X0, Y0 = -200, 340; rng = np.random.default_rng(4)
def poly(shape, pts, grow=0): m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.round(np.array(pts, np.float32) * 16).astype(np.int32)], 1, cv2.LINE_8, 4); return cv2.dilate(m, np.ones((2 * grow + 1,) * 2, np.uint8)) > 0 if grow else m > 0
def fill(a, m, wall=None):
    """`m` filled smoothly from what is round it; nothing comes over from `wall`"""
    h, w = m.shape; idx = -np.ones((h, w), int); idx[m] = np.arange(m.sum()); ys, xs = np.nonzero(m); n = len(ys); r, c, v = [], [], []; b = np.zeros((n, 3)); d = np.zeros(n); wall = np.zeros_like(m) if wall is None else wall & ~m
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        y, x = ys + dy, xs + dx; ok = (y >= 0) & (y < h) & (x >= 0) & (x < w); y, x = np.clip(y, 0, h - 1), np.clip(x, 0, w - 1); ok &= ~wall[y, x]; d += ok; q = ok & m[y, x]; k = np.arange(n); r.append(k[q]); c.append(idx[y[q], x[q]]); v.append(-np.ones(q.sum())); e = ok & ~m[y, x]; b[e] += a[y[e], x[e]]
    r.append(np.arange(n)); c.append(np.arange(n)); v.append(np.maximum(d, 1e-6)); M = csr_matrix((np.concatenate(v), (np.concatenate(r), np.concatenate(c))), (n, n)); out = a.copy()
    for k in range(3): out[ys, xs, k] = spsolve(M, b[:, k])
    out[ys, xs] += rng.normal(0, .5, (n, 1)); return out
# the wing and its leg (as they lie in the picture)
wing = poly((420, 560), [(176, 0), (188, 14), (204, 32), (232, 52), (222, 86), (203, 130), (174, 155), (156, 165), (158, 200), (154, 342), (168, 347), (182, 290), (192, 190), (232, 108), (255, 62), (270, 82), (300, 108), (345, 118), (400, 165), (445, 206), (470, 204), (470, 160), (442, 70), (438, 40), (406, 0)], 5)
O[:420, :560] = fill(O[:420, :560], wing)
# where the two mountains meet: 500 by 460 across the seam (three times as large in the numbers below)
A = np.concatenate([O[Y0:Y0 + 460, X0:], O[Y0:Y0 + 460, :300]], 1); sh = A.shape[:2]; P = lambda q: [(x / 3, y / 3) for x, y in q]
L = [(778, 384), (806, 436), (838, 502), (868, 574), (890, 650), (906, 736)]; R_ = [(1010, 676), (960, 705), (906, 736)]
sky = poly(sh, P(L + R_[::-1] + [(1010, 640), (985, 560), (960, 300), (965, 60), (850, 60), (840, 170), (792, 330)]))
left = poly(sh, P(L + [(906, 800), (690, 800), (690, 470), (730, 400), (770, 384)])); band = poly(sh, P([(690, 740), (906, 736), (1010, 676), (1090, 760), (1110, 900), (1100, 1020), (1000, 1062), (930, 1066), (880, 1090), (800, 1070), (720, 960)]))
free = np.ones(sh, bool); m_left = poly(sh, P(L + [(906, 1500), (0, 1500), (0, 640), (300, 240), (400, 300), (500, 300), (600, 214), (700, 280)]), 2); m_right = poly(sh, P(R_[::-1] + [(1500, 372), (1500, 1500), (906, 1500)]), 2)
A = fill(A, sky, m_left | m_right); A = fill(A, left & ~band, ~m_left | band); A = fill(A, band, sky)
def ink(pts, w0, w1, a0, a1):
    """the slope's line runs on, thinner and thinner"""
    global A; q = np.array(P(pts)); t = np.linspace(0, 1, 90); s = np.linspace(0, 1, len(q)); xy = np.stack([np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1])], 1); xy = cv2.GaussianBlur(xy.astype(np.float32), (1, 0 or 15), 0, None, 4, cv2.BORDER_REPLICATE); yy, xx = np.mgrid[0:sh[0], 0:sh[1]].astype(np.float32); c = np.zeros(sh, np.float32)
    for (x, y), u in zip(xy, t): w = w0 + (w1 - w0) * u; c = np.maximum(c, np.clip(w / 2 + .6 - np.hypot(xx - x, yy - y), 0, 1) * (a0 + (a1 - a0) * u))
    A = A * (1 - c[..., None]) + np.array((24, 8, 14.)) * c[..., None]
ink([(760, 356)] + L, 1.8, .7, .9, 0.); ink(R_, 1., .6, .6, 0.)
O[Y0:Y0 + 460, X0:] = A[:, :200]; O[Y0:Y0 + 460, :300] = A[:, 200:]
new = Image.fromarray(np.clip(O, 0, 255).round().astype(np.uint8)); want = len(open(sys.argv[1], 'rb').read()); best = None
for q in range(60, 97): b = io.BytesIO(); new.save(b, 'WEBP', quality=q, method=6); n = len(b.getvalue()); best = min(best or (9e9,), (abs(n - want), q, b.getvalue()))
open(sys.argv[2], 'wb').write(best[2]); print('quality', best[1], len(best[2]), 'was', want)
