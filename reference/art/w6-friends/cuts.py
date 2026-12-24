"""6-9's turtle and heron out of Matt's own paint (ART-W6, 12-23): his snapper (turtle-atlas.webp) and his heron (w2-props.webp w2HeronLook), cut, bent and made kind. $0, no painter.
python3 cuts.py <out dir>   -> turtle0 (eyes open), turtle1 (shut), turtlePull, heron, heronPull .png at 2 to 1, sizes as ROOF_FRAMES in roofLeafArt.ts"""
import sys, os, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..'); U = 3  # (worked at three times the source)
INK = (24, 20, 18)
def load(f, b, flip=False):
    a = np.asarray(Image.open(f'{ROOT}/src/assets/{f}').convert('RGBA').crop((b[0], b[1], b[0] + b[2], b[1] + b[3]))).astype(np.float32)
    if flip: a = a[:, ::-1]
    p = a.copy(); p[..., :3] *= a[..., 3:] / 255; p = cv2.resize(p, None, fx=U, fy=U, interpolation=cv2.INTER_CUBIC); al = np.clip(p[..., 3:], 0, 255); return np.dstack([np.clip(p[..., :3] / np.maximum(al / 255, .02), 0, 255), al])
def poly(shape, pts): m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.round(np.array(pts) * U * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return m.astype(np.float32) / 255
def ell(shape, x, y, rx, ry, a=0.): m = np.zeros(shape[:2], np.uint8); cv2.ellipse(m, (round(x * U), round(y * U)), (round(rx * U), round(ry * U)), math.degrees(a), 0, 360, 255, -1, cv2.LINE_AA); return m
def curve(a, pts, w, col=INK, k=1.):
    """a painted line, thick in the middle"""
    p = np.array(pts, float); t = np.linspace(0, 1, 60); n = len(p) - 1; q = sum(np.outer(math.comb(n, i) * t ** i * (1 - t) ** (n - i), p[i]) for i in range(n + 1)); m = np.zeros(a.shape[:2], np.uint8)
    for i in range(59): cv2.line(m, tuple(int(v) for v in q[i] * U * 16), tuple(int(v) for v in q[i + 1] * U * 16), 255, max(1, round(w * U * (.45 + .55 * math.sin(math.pi * (i + .5) / 59)))), cv2.LINE_AA, 4)
    m = m[..., None] / 255. * k; a[..., :3] = a[..., :3] * (1 - m) + np.array(col, np.float32) * m
def heal(a, m, r=9):
    """paint out what is under `m` with the skin round it: its own colours, never its lines"""
    lum = a[..., :3].max(2); w = ((lum > 84) & (a[..., 3] > 200) & (m < 40) & (a[..., 0] < a[..., 1] + 26)).astype(np.float32); sig = r * U * .8; den = cv2.GaussianBlur(w, (0, 0), sig) + 1e-5; rgb = np.dstack([cv2.GaussianBlur(a[..., c] * w, (0, 0), sig) / den for c in range(3)])
    n = cv2.GaussianBlur(np.random.default_rng(3).standard_normal(lum.shape).astype(np.float32), (0, 0), 3 * U) * 3 * U * 3; soft = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7 * U)[..., None] / 255; a[..., :3] = a[..., :3] * (1 - soft) + (rgb + n[..., None]) * soft
class Page:
    def __init__(s, w, h): s.w, s.h, s.c = w, h, np.zeros((h * 6, w * 6, 4), np.float32)  # (six to one, premultiplied)
    def lay(s, a, M):
        """a source picture (px of the source) put down by M (source px -> frame px, 2x3)"""
        p = a.copy(); p[..., :3] *= p[..., 3:] / 255; T = np.array(M, float); T = np.c_[T[:, :2] / U, T[:, 2]] * 6; q = np.clip(cv2.warpAffine(p, T, (s.w * 6, s.h * 6), flags=cv2.INTER_AREA if False else cv2.INTER_LINEAR), 0, 255); s.c = q + s.c * (1 - q[..., 3:] / 255)
    def save(s, name): q = cv2.resize(s.c, (s.w * 2, s.h * 2), interpolation=cv2.INTER_AREA); al = q[..., 3:]; Image.fromarray(np.dstack([np.clip(q[..., :3] / np.maximum(al / 255, .004), 0, 255), al]).round().astype(np.uint8), 'RGBA').save(f'{OUT}/{name}.png')
def place(k, src, at, turn=0.): c, s = math.cos(turn) * k, math.sin(turn) * k; return [[c, -s, at[0] - c * src[0] + s * src[1]], [s, c, at[1] - s * src[0] - c * src[1]]]
# ---------------- the turtle
def kind(a, open_, eyes):
    sh = a.shape; heal(a, np.maximum.reduce([ell(sh, 174, 88, 17, 11, .15), ell(sh, 195, 84, 15, 5.5, .1), ell(sh, 187, 113, 19, 8, -.05)]), 12); ex, ey = 173, 91
    if open_:  # (his own round eye, from the picture where he looks up)
        x, y = 212, 63; r = 13; k = .86; src = eyes[(y - r - 1) * U:(y + r + 2) * U, (x - r - 1) * U:(x + r + 2) * U]; q = cv2.resize(src, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); h, w = q.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; m = np.clip((w * .455 - np.hypot(xx - w / 2, yy - h / 2)) / 2.5, 0, 1)[..., None]; X, Y = ex * U - w // 2, ey * U - h // 2; a[Y:Y + h, X:X + w, :3] = a[Y:Y + h, X:X + w, :3] * (1 - m) + q[..., :3] * m
        curve(a, [(ex - 15, ey - 11), (ex, ey - 21), (ex + 14, ey - 12)], 2.2)
    else: curve(a, [(ex - 11, ey - 1), (ex, ey + 10), (ex + 11, ey - 1)], 3.); curve(a, [(ex - 13, ey - 10), (ex, ey - 17), (ex + 12, ey - 10)], 1.8)
    curve(a, [(170, 111), (187, 123), (207, 108)], 2.8); curve(a, [(167, 108), (169, 111), (171, 112)], 2.); m = cv2.GaussianBlur(ell(a.shape, 163, 108, 6.5, 4.5).astype(np.float32), (0, 0), 2.2 * U)[..., None] / 255 * .5; a[..., :3] = a[..., :3] * (1 - m) + np.array((206, 128, 108), np.float32) * m
up = load('enemies/turtle-atlas.webp', (0, 0, 285, 185))
for i in (0, 1): a = load('enemies/turtle-atlas.webp', (288, 412, 234, 161)); kind(a, i == 0, up); p = Page(96, 60); p.lay(a, place(.37, (117, 160), (48, 59.6))); p.save(f'turtle{i}')
a = load('enemies/turtle-atlas.webp', (0, 412, 285, 185)); r, g, b = a[..., 0], a[..., 1], a[..., 2]; pink = ((r > g + 34) & (r > 140) & (np.mgrid[0:a.shape[0], 0:a.shape[1]][1] > 236 * U)); pink = nd.binary_dilation(pink, iterations=3 * U + 2)
face = poly(a.shape, [(200, 40), (281, 40), (281, 66), (274, 82), (264, 90), (226, 100), (200, 90)]) > .5; heal(a, ((pink & face) * 255).astype(np.uint8), 14); a[..., 3] *= 1 - cv2.GaussianBlur((pink & ~face).astype(np.float32), (0, 0), 1.); lab, n = nd.label(a[..., 3] > 60); big = np.argmax(np.bincount(lab.ravel())[1:]) + 1; a[..., 3] *= nd.binary_dilation(lab == big, iterations=2)
curve(a, [(281, 52), (282, 70), (272, 84), (258, 92)], 3.2); curve(a, [(229, 80), (240, 72), (254, 77), (270, 74)], 3.); heal(a, ell(a.shape, 231, 52, 15, 4.5, .02), 8); curve(a, [(216, 46), (232, 55), (246, 54)], 3.2); curve(a, [(218, 60), (232, 53), (246, 55)], 2.6)
p = Page(104, 66); p.lay(a, place(.355, (140, 184), (51, 65.4))); p.save('turtlePull')
# ---------------- the heron, looking right
H = lambda: load('props/w2-props.webp', (1099, 2170, 242, 422), True); X = lambda pts: [(242 - x, y) for x, y in pts]
def cut(pts, soft=.6): a = H(); a[..., 3] *= cv2.GaussianBlur(poly(a.shape, X(pts)), (0, 0), soft * U / 2); return a
BIRD = [(-4, 10), (60, -4), (124, -4), (124, 60), (122, 135), (240, 200), (240, 300), (190, 300), (164, 262), (150, 268), (130, 250), (90, 215), (78, 200), (78, 60), (60, 38), (-4, 34)]
def leg(shin=True, foot=True):
    """his own leg, off the post it stands on; the foot is drawn again"""
    a = H()
    a[...] = 0; t = [[(97, 346), (108, 352), (128, 357)], [(97, 346), (106, 359), (117, 370)], [(97, 346), (90, 353), (76, 358)], [(87, 250), (79, 293), (97, 347)]]; t = (t[:3] if foot else []) + (t[3:] if shin else [])
    for col, w in ((INK, 8.), ((204, 176, 108), 4.4)):
        for q in t:
            m = np.zeros(a.shape[:2], np.uint8); p = np.array(q) * U; cv2.polylines(m, [np.round(p * 16).astype(np.int32)], False, 255, round(w * U), cv2.LINE_AA, 4); m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.)[..., None] / 255; a[..., :3] = a[..., :3] * (1 - m) + np.array(col, np.float32) * m; a[..., 3:] = np.maximum(a[..., 3:], m * 255)
    if shin:
        k = cv2.GaussianBlur(ell(a.shape, 79.5, 293, 3.8, 6.5).astype(np.float32), (0, 0), 1.)[..., None] / 255; o = cv2.GaussianBlur(ell(a.shape, 79.5, 293, 5.6, 8.3).astype(np.float32), (0, 0), 1.)[..., None] / 255; a[..., :3] = a[..., :3] * (1 - o) + np.array(INK, np.float32) * o; a[..., :3] = a[..., :3] * (1 - k) + np.array((214, 186, 118), np.float32) * k; a[..., 3:] = np.maximum(a[..., 3:], o * 255)
        shine = np.zeros(a.shape[:2], np.uint8); cv2.polylines(shine, [np.round(np.array([(86.5, 252), (78.5, 293), (96, 344)]) * U * 16).astype(np.int32)], False, 255, U, cv2.LINE_AA, 4); a[..., :3] += shine[..., None] / 255. * 22
    for q in t[:3] if foot else []: x, y0 = q[-1]; d = np.array(q[-1]) - np.array(q[-2]); d = d / np.hypot(*d); m = poly(a.shape, [(x + d[1] * 3.6, y0 - d[0] * 3.6), (x + d[0] * 9, y0 + d[1] * 9), (x - d[1] * 3.6, y0 + d[0] * 3.6)])[..., None]; a[..., :3] = a[..., :3] * (1 - m) + np.array(INK, np.float32) * m; a[..., 3:] = np.maximum(a[..., 3:], m * 255)
    return a
L = leg(); p = Page(92, 150); K = .362; off = (242 - 150, 370); at = (36, 146.5); p.lay(L, place(K, off, at)); p.lay(cut(BIRD), place(K, off, at)); p.save('heron')
# hauling: the body leans back on two stiff legs, the neck is bent straight, the eye screwed shut
p = Page(150, 104); K = .39; body = cut([(86, 160), (124, 143), (146, 140), (240, 200), (240, 300), (190, 300), (164, 262), (150, 268), (130, 250), (90, 215), (78, 200), (80, 165)], 6); S0, T0, turn = (138, 153), (68, 42), .55
def on(q): c, s = math.cos(turn) * K, math.sin(turn) * K; dx, dy = q[0] - S0[0], q[1] - S0[1]; return (T0[0] + c * dx - s * dy, T0[1] + s * dx + c * dy)
hip = on((84, 248))
for d, foot, k in ((5, (69, 100.5), .82), (-2, (55, 102.5), 1.)):
    h = (hip[0] + d, hip[1] - 1); v = (foot[0] - h[0], foot[1] - 8.4 - h[1]); s0, s1 = (83, 258), (97, 356); u = (s1[0] - s0[0], s1[1] - s0[1]); t = math.atan2(v[1], v[0]) - math.atan2(u[1], u[0]); kk = math.hypot(*v) / math.hypot(*u); Lg = leg(foot=False); Lg[..., :3] *= k; Ft = leg(shin=False); Ft[..., :3] *= k; p.lay(Ft, place(K * .92, (97, 346), (foot[0], foot[1] - 9.4))); p.lay(Lg, place(kk, s0, h, t))
neck = H(); src = np.array(X([(100, 22), (104, 44), (105, 64), (100, 88), (95, 112), (97, 134), (104, 156)]), float); dst = np.array([(108, 63), (102, 57), (95, 50), (87, 44), (79, 41), (71, 41), (63, 45)], float)
def dense(q, n=240): t = np.linspace(0, len(q) - 1, n); from_ = np.arange(len(q)); from scipy.interpolate import CubicSpline; c = CubicSpline(from_, q); return c(t), c(t, 1)
sp, sd = dense(src); dp, dd = dense(dst); gy, gx = np.mgrid[0:104 * 6, 0:150 * 6] / 6.; _, i = cKDTree(dp).query(np.c_[gx.ravel(), gy.ravel()]); n = lambda d: np.c_[-d[:, 1], d[:, 0]] / np.hypot(d[:, 0], d[:, 1])[:, None]; o = ((np.c_[gx.ravel(), gy.ravel()] - dp[i]) * n(dd)[i]).sum(1); along = np.abs(((np.c_[gx.ravel(), gy.ravel()] - dp[i]) * (dd[i] / np.hypot(*dd[i].T)[:, None])).sum(1)); q = (sp[i] + n(sd)[i] * (o / K)[:, None]) * U
pre = neck.copy(); pre[..., :3] *= pre[..., 3:] / 255; w = cv2.remap(pre, q[:, 0].reshape(gx.shape).astype(np.float32), q[:, 1].reshape(gx.shape).astype(np.float32), cv2.INTER_LINEAR); w *= (np.clip(1.5 - along, 0, 1) * np.clip((9.5 - np.abs(o)) * 2, 0, 1)).reshape(gx.shape)[..., None]
thr = (i.reshape(gx.shape) < 34) & (w[..., :3].min(2) > 200 * w[..., 3] / 255); w[thr] = np.array((158, 178, 196, 255)) * (w[thr][:, 3:] / 255); w *= np.clip((i.reshape(gx.shape) - 8) / 6., 0, 1)[..., None]; w = np.clip(w, 0, 255); p.c = w + p.c * (1 - w[..., 3:] / 255); p.lay(body, place(K, S0, T0, turn))
head = cut([(-4, 10), (60, -4), (100, -4), (122, 16), (120, 38), (110, 28), (101, 27), (92, 33), (60, 38), (-4, 34)]); m = ell(head.shape, 242 - 71, 17, 9.5, 9); rgb = head[..., :3]; soft = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.)[..., None] / 255; head[..., :3] = rgb * (1 - soft) + np.array((226, 230, 232), np.float32) * soft; ex = 242 - 71
curve(head, [(ex - 7, 11), (ex + 1, 15), (ex + 7, 18)], 2.6); curve(head, [(ex - 7, 24), (ex + 1, 21), (ex + 7, 18)], 2.6); curve(head, [(ex - 9, 6), (ex, 6), (ex + 9, 13)], 3.4, (38, 58, 78)); p.lay(head, place(K, (150, 24), (107, 62.5), .16)); p.c = np.roll(p.c, 5 * 6, axis=1); p.save('heronPull')
# ---------------- 6-3: his neck as a straight strip, the base at the left, the head at the right, his front below: neighboursArt.ts lays it along its bend in slices (304 x 72, 2 to 1)
sn = np.array(X([(109, 152), (99, 134), (95, 112), (100, 88), (105, 64), (104, 44), (101, 27)]), float); sp, sd = dense(sn, 608); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(sp, axis=0).T))]; t = np.linspace(0, seg[-1], 304); P0 = np.c_[np.interp(t, seg, sp[:, 0]), np.interp(t, seg, sp[:, 1])]; D0 = np.c_[np.interp(t, seg, sd[:, 0]), np.interp(t, seg, sd[:, 1])]; D0 /= np.hypot(*D0.T)[:, None]; N0 = np.c_[-D0[:, 1], D0[:, 0]]
v = (np.arange(72) - 35.5) / 72 * 56; q = (P0[None] + N0[None] * v[:, None, None]) * U; w = cv2.remap(pre, q[..., 0].astype(np.float32), q[..., 1].astype(np.float32), cv2.INTER_LINEAR); w = np.clip(w, 0, 255) * np.clip((np.arange(304) - 1) / 8., 0, 1)[None, :, None]
half = np.interp(t / seg[-1], [0, .15, .4, 1], [25, 22, 17, 14.5]); w *= np.clip((half[None] - np.abs(v)[:, None]) * 1.2, 0, 1)[..., None]; al = w[..., 3:]; Image.fromarray(np.dstack([np.clip(w[..., :3] / np.maximum(al / 255, .004), 0, 255), al]).round().astype(np.uint8), 'RGBA').save(f'{OUT}/heron-neck.png')
