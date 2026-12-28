"""9-2's OCELOT AS AN ANIMAL (ART-W6, 12-27; the lead: body, paws and tail, fat, stuck in the hole by his belly; not a head), $0, nothing generated. All of him is the painted ocelot (enemies/ocelot-atlas.webp):
his front leans on the rim (head, neck and forearms of the lying picture), his hind legs and tail hang below (the flying one, turned), and between them his own flank is drawn round a belly as wide as the shaft allows.
   python3 stuck.py <repo> <ocelot-atlas.webp> <out>   -> stuck.png (three dots a px; the middle of the hole's top at AT, px), _stuck.png (in a floor)"""
import sys, os, math; import numpy as np, cv2; from scipy import ndimage as nd; from PIL import Image
AT = (124, 134); W, H = 248, 290; K = 3; T = 30; INK = np.array((40, 25, 21.), np.float32)
OC = None
def load(p):
    global OC; OC = np.asarray(Image.open(p).convert('RGBA')).astype(np.float32).copy()
    for x0, y0, x1, y1 in ((64, 68, 74, 78), (78, 33, 86, 42), (236, 83, 246, 90), (196, 80, 204, 92)): q = OC[112 + y0:112 + y1, 498 + x0:498 + x1]; q[..., 3] = np.where(q[..., :3].min(-1) > 150, 0, q[..., 3])   # (white crumbs of the old sheet)
A_, B_ = (498, 112, 272, 100), (640, 224, 250, 101); U = 8
def big(fr):
    """a frame eight times as large, its lines drawn sharp again (premultiplied)"""
    x, y, w, h = fr; a = OC[y:y + h, x:x + w].copy(); a[..., 3] = np.where(a[..., 3] < 40, 0, a[..., 3]); a[..., :3] *= a[..., 3:] / 255; b = cv2.resize(a, None, fx=U, fy=U, interpolation=cv2.INTER_CUBIC); b = cv2.GaussianBlur(b, (0, 0), 2.2); b = b + 1.5 * (b - cv2.GaussianBlur(b, (0, 0), 6.)); b[..., 3] = np.clip((b[..., 3] - 128) * 2.2 + 128, 0, 255); b[..., :3] = np.clip(b[..., :3], 0, b[..., 3:]); return b
yy, xx = np.mgrid[0:H * K, 0:W * K].astype(np.float32); X, Y = (xx + .5) / K - AT[0], (yy + .5) / K - AT[1]
def spline(p, n=40):
    """a smooth line through points"""
    p = np.array(p, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T) ** .5)]; from scipy.interpolate import PchipInterpolator, CubicSpline; return CubicSpline(t, p)(np.linspace(0, t[-1], n * len(p)))
def shape(p, soft=0): m = np.zeros((H * K, W * K), np.uint8); cv2.fillPoly(m, [np.int32((np.array(p) + AT) * K * 16)], 255, cv2.LINE_AA, 4); m = m / 255.; return cv2.GaussianBlur(m, (0, 0), soft * K).astype(np.float32) if soft else m.astype(np.float32)
def dist(m): return ((nd.distance_transform_edt(m > .5) - nd.distance_transform_edt(m <= .5)) / K).astype(np.float32)
def over(C, rgb, a): a = np.clip(a, 0, 1)[..., None]; C[..., :3] = rgb * a + C[..., :3] * (1 - a); C[..., 3:] = 255 * a + C[..., 3:] * (1 - a)
def put(C, b, at, to, k, turn, cut, soft=.0, fade=None):
    """a piece of a frame: its point `at` goes to `to`, k times as large, turned; inside `cut` (frame px); `fade` = (point, direction, length): it comes out of nothing there"""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn)); u, v = (X - to[0]) / k, (Y - to[1]) / k; sx, sy = u * c + v * s + at[0], -u * s + v * c + at[1]; m = np.zeros(b.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(np.array(cut, float) * U * 16)], 255, cv2.LINE_AA, 4); m = m.astype(np.float32) / 255
    if soft: m = cv2.GaussianBlur(m, (0, 0), soft * U)
    sx, sy = np.float32(sx), np.float32(sy); q = cv2.remap(b, sx * U - .5, sy * U - .5, cv2.INTER_LINEAR, borderValue=0); m = cv2.remap(m, sx * U - .5, sy * U - .5, cv2.INTER_LINEAR, borderValue=0)
    if fade: (fx, fy), (dx, dy), l = fade; n = math.hypot(dx, dy); t = np.clip(((sx - fx) * dx + (sy - fy) * dy) / n / l, 0, 1); m = m * t * t * (3 - 2 * t)
    q = q * m[..., None]; C[:] = q + C * (1 - q[..., 3:] / 255)
def rosettes(a):
    """his own spots, one by one, off the flying picture's flank: (cut-out, its middle); large ones and small ones"""
    x0, y0, x1, y1 = 98, 17, 190, 58; q = a[y0 * U:y1 * U, x0 * U:x1 * U]; rgb = q[..., :3]; l = cv2.GaussianBlur(rgb.mean(-1), (0, 0), 1.5); lb, n = nd.label(l < 104); out_ = []
    for i, sl in enumerate(nd.find_objects(lb)):
        h, w = (sl[0].stop - sl[0].start) / U, (sl[1].stop - sl[1].start) / U; m = nd.binary_fill_holes(lb[sl] == i + 1); edge = sl[0].start == 0 or sl[1].start == 0 or sl[0].stop == lb.shape[0] or sl[1].stop == lb.shape[1]
        if edge or m.sum() < 5 * U * U or w > 24 or h > 14 or m.sum() < .5 * m.size: continue
        pad = 8; y, x = max(0, sl[0].start - pad), max(0, sl[1].start - pad); c = rgb[y:sl[0].stop + pad, x:sl[1].stop + pad]; M = np.zeros(c.shape[:2], np.float32); M[sl[0].start - y:sl[0].start - y + m.shape[0], sl[1].start - x:sl[1].start - x + m.shape[1]] = m; M = np.clip(cv2.GaussianBlur(M, (0, 0), 3) * 2.4 - .5, 0, 1); out_.append((m.sum() / U / U, np.dstack([c, M])))
    out_.sort(key=lambda t: -t[0]); return out_
TAN, CREAM = np.array((187, 138, 90), np.float32), np.array((238, 229, 212), np.float32)
def torso(P):
    """his skin round his belly: spine to the left, white belly to the right; the spots are his own, set one by one, thinner toward the edge where he turns away"""
    a = big(A_); left, right = P; L, R = spline(left), spline(right); m = shape(np.r_[L, R[::-1]]); d = dist(m); y = Y[:, 0]; xl, xr = np.interp(y, L[:, 1], L[:, 0]), np.interp(y, R[:, 1], R[:, 0]); w = np.clip((X - xl[:, None]) / np.maximum(xr - xl, 1)[:, None], 0, 1) * 2 - 1
    e = (w - .60 + .03 * np.sin(Y / 9.5) + .02 * np.sin(Y / 4.1 + 1)) * 60; cream = np.clip(e / .8 + .5, 0, 1)[..., None]; rgb = np.zeros(X.shape + (3,), np.float32) + TAN * (1 - cream) + CREAM * cream; S_ = rosettes(a); big_, small = [s for t, s in S_ if t > 34], [s for t, s in S_ if 5 < t <= 26]; rng = np.random.default_rng(5); put_ = []
    def stamp(s, x, yy_, k, turn, sq):
        h, w_ = s.shape[:2]; c, n = math.cos(turn), math.sin(turn); u, v = (X - x) / sq / k, (Y - yy_) / k; sx, sy = np.float32((u * c + v * n) * U + w_ / 2), np.float32((-u * n + v * c) * U + h / 2); q = cv2.remap(s, sx, sy, cv2.INTER_LINEAR, borderValue=0); al = q[..., 3:]; rgb[:] = q[..., :3] * al + rgb * (1 - al)
    at = lambda y_, w_: (lambda l, r: l + (w_ + 1) / 2 * (r - l))(np.interp(y_, y, xl), np.interp(y_, y, xr)); i = 0
    for row, y_ in enumerate(range(-76, 88, 20)):
        for j, t in enumerate(np.arange(-1.32 + (.24 if row % 2 else 0), 1.1, .45)):
            w_ = math.sin(t + rng.uniform(-.05, .05)); sq = max(.34, math.sqrt(max(0, 1 - w_ * w_))); yy_ = y_ + rng.uniform(-2, 2)
            if w_ > .50: continue
            stamp(big_[i % len(big_)], at(yy_, w_), yy_, rng.uniform(1.42, 1.66), -math.pi / 2 + .30 * w_ + rng.uniform(-.25, .25), sq); i += 1
            if rng.random() < .75: stamp(small[i % len(small)], at(yy_ + 9.5, math.sin(t + .23)), yy_ + 9.5, 1.15, -1.3, max(.4, math.cos(t + .23)))
    for y_ in range(-50, 80, 17): stamp(small[(i := i + 1) % len(small)], at(y_, .74), y_, 1.5, -1.45, .8); stamp(small[(i + 3) % len(small)], at(y_ + 8, .90), y_ + 8, 1.2, -1.5, .6)
    return m, d, rgb, w
def cat():
    C = np.zeros((H * K, W * K, 4), np.float32); a, b = big(A_), big(B_)
    # one skin from his neck to his haunch: it spills over the rim, the hole squeezes it, it spills out again below
    left = [(14, -90), (-4, -84), (-26, -70), (-50, -50), (-67, -27), (-68, -8), (-59.5, 3), (-58.5, 15), (-59.5, 27), (-68, 38), (-66, 56), (-50, 74), (-28, 86), (0, 90)]; right = [(14, -90), (30, -78), (46, -56), (61, -33), (68, -12), (59.5, 3), (58.5, 15), (59.5, 27), (69, 38), (68, 55), (52, 74), (28, 86), (0, 90)]
    turn = -72
    put(C, a, (84, 34), (-30, 70), 1.05, -38, [(0, 30), (60, 30), (84, 34), (84, 44), (66, 56), (0, 62)])                 # tail
    put(C, a, (108, 42), (3, 50), 1.12, turn - 2, [(63, 94), (63.5, 81), (71, 73.5), (88, 72), (100, 71), (118, 67), (128, 58), (126, 72), (98, 76), (86, 80), (80, 94)])   # the far hind leg
    put(C, b, (170, 97), (16, 1.5), 1.14, 0, [(204, 66), (214, 68), (222, 76), (250, 80), (250, 95), (216, 95.5), (216, 88), (204, 80)])   # the far forearm
    m, d, rgb, w = torso((left, right)); over(C, INK, np.clip((d + 2.2) * 2 + .5, 0, 1)); shade = 1.05 - .05 * w - .20 * np.clip((w - .62) / .25, 0, 1) * 0; over(C, rgb * shade[..., None], np.clip(d * 2 + .5, 0, 1)); inside = np.clip(d * 2, 0, 1)
    # the shade: under his arms and head, where the rim squeezes him, and at the underside of the roll below; the light on the top of each roll
    dark = lambda f, k: over_mul(C, 1 - k * np.clip(f, 0, 1) * inside)
    dark(1 - np.abs(Y - 15) / 17, .22); dark((w - .45) * 2.2, .16); dark((Y - 62 + 10 * w * w) / 10, .20); light = np.exp(-(((X + 34) / 22) ** 2 + ((Y + 36 + .5 * (X + 34) * -1) / 9) ** 2)) * .16 + np.exp(-(((X + 30) / 24) ** 2 + ((Y - 44) / 6) ** 2)) * .14; over(C, np.array((255, 226, 170), np.float32), light * inside)
    put(C, a, (108, 42), (-4, 54), 1.16, turn, [(38, 100), (38, 82), (62, 56), (78, 40), (98, 26), (118, 40), (118, 54), (106, 65), (96, 70.5), (72, 71.5), (62, 80), (58.5, 92), (50, 95)], .8, ((110, 40), (-1, .55), 16))   # his near hind leg, out of the haunch
    put(C, b, (170, 97), (14, 1.5), 1.2, 0, [(168, 101), (222, 101), (222, 84), (206, 78), (190, 74), (184, 52), (166, 50), (164, 80)], .8, ((172, 56), (.1, 1), 14))   # the near forearm on the rim
    put(C, b, (196, 50), (16, -72), 1.24, 0, [(184, 0), (250, 0), (250, 60), (214, 60), (206, 66), (190, 74), (176, 56), (178, 44), (188, 32)], 1.0, ((186, 62), (.55, -1), 13)); return np.clip(C, 0, 255)
def over_mul(C, k): C[..., :3] *= k[..., None]
def out(C): C = C.copy(); C[..., :3] /= np.maximum(C[..., 3:] / 255, 1e-3); return Image.fromarray(np.clip(C, 0, 255).round().astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    repo, atlas, o = sys.argv[1:4]; load(atlas); i = out(cat()); i.save(o + '/stuck.png'); L = Image.new('RGB', (W * K, H * K), (120, 112, 132)); [L.paste((60, 56, 66), q) for q in ((0, AT[1] * K, (AT[0] - 60) * K, (AT[1] + T) * K), ((AT[0] + 60) * K, AT[1] * K, W * K, (AT[1] + T) * K))]; L.paste(i, (0, 0), i); L.save(o + '/_stuck.png')
