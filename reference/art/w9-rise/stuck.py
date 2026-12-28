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
def torso(P, white=.60, rows=(-76, 88), k_=1.):
    """his skin round his belly: spine to the left, white belly to the right; the spots are his own, set one by one, thinner toward the edge where he turns away"""
    a = big(A_); left, right = P; L, R = spline(left), spline(right); m = shape(np.r_[L, R[::-1]]); d = dist(m); y = Y[:, 0]; xl, xr = np.interp(y, L[:, 1], L[:, 0]), np.interp(y, R[:, 1], R[:, 0]); w = np.clip((X - xl[:, None]) / np.maximum(xr - xl, 1)[:, None], 0, 1) * 2 - 1
    e = (w - white + .03 * np.sin(Y / 9.5) + .02 * np.sin(Y / 4.1 + 1)) * 60; cream = np.clip(e / .8 + .5, 0, 1)[..., None]; rgb = np.zeros(X.shape + (3,), np.float32) + TAN * (1 - cream) + CREAM * cream; S_ = rosettes(a); big_, small = [s for t, s in S_ if t > 34], [s for t, s in S_ if 5 < t <= 26]; rng = np.random.default_rng(5); put_ = []
    def stamp(s, x, yy_, k, turn, sq):
        h, w_ = s.shape[:2]; c, n = math.cos(turn), math.sin(turn); u, v = (X - x) / sq / k, (Y - yy_) / k; sx, sy = np.float32((u * c + v * n) * U + w_ / 2), np.float32((-u * n + v * c) * U + h / 2); q = cv2.remap(s, sx, sy, cv2.INTER_LINEAR, borderValue=0); al = q[..., 3:]; rgb[:] = q[..., :3] * al + rgb * (1 - al)
    at = lambda y_, w_: (lambda l, r: l + (w_ + 1) / 2 * (r - l))(np.interp(y_, y, xl), np.interp(y_, y, xr)); i = 0
    for row, y_ in enumerate(range(*rows, 20)):
        for j, t in enumerate(np.arange(-1.32 + (.24 if row % 2 else 0), 1.1, .45)):
            w_ = math.sin(t + rng.uniform(-.05, .05)); sq = max(.34, math.sqrt(max(0, 1 - w_ * w_))); yy_ = y_ + rng.uniform(-2, 2)
            if w_ > white - .10: continue
            stamp(big_[i % len(big_)], at(yy_, w_), yy_, rng.uniform(1.42, 1.66), -math.pi / 2 + .30 * w_ + rng.uniform(-.25, .25), sq); i += 1
            if rng.random() < .75: stamp(small[i % len(small)], at(yy_ + 9.5, math.sin(t + .23)), yy_ + 9.5, 1.15, -1.3, max(.4, math.cos(t + .23)))
    for y_ in range(rows[0] + 26, rows[1] - 8, 17): stamp(small[(i := i + 1) % len(small)], at(y_, (1 + white) / 2 - .06), y_, 1.5, -1.45, .8); stamp(small[(i + 3) % len(small)], at(y_ + 8, .90), y_ + 8, 1.2, -1.5, .6)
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
    return np.clip(C, 0, 255)
LEG = [(159, 40), (180, 40), (181, 60), (179, 88), (186, 101), (185, 112), (161, 112), (160, 90), (157, 64)]
def leg(C, w_, to, k, turn, far=False, fade=16):
    """a foreleg of the walking picture, its shoulder at `to`; turn 0: straight down"""
    n = len(C); q = np.zeros_like(C); put(q, w_, (170, 48), to, k, turn, LEG, .6, ((170, 42), (0, 1), fade)); q[..., :3] *= .82 if far else 1; C[:] = q + C * (1 - q[..., 3:] / 255)
def skin(C, m, d, rgb, w, dark=()):
    over(C, INK, np.clip((d + 2.2) * 2 + .5, 0, 1)); over(C, rgb * (1.05 - .05 * w)[..., None], np.clip(d * 2 + .5, 0, 1)); inside = np.clip(d * 2, 0, 1); over_mul(C, 1 - .16 * np.clip((w - .45) * 2.2, 0, 1) * inside); [over_mul(C, 1 - k * np.clip(f, 0, 1) * inside) for f, k in dark]; return inside
def ink(C, p, w0, w1): q = spline(p); n = len(q); D = np.max(np.stack([w0 + (w1 - w0) * i / n - np.hypot(X - a, Y - b) for i, (a, b) in enumerate(q)]), 0); over(C, INK, np.clip(D * 2 + .5, 0, 1))
def foot(C, x, y, rx, ry, far=False):
    """a hind foot, flat on the floor, its toes to the right"""
    d = (1 - np.hypot((X - x) / rx, (Y - y) / ry)) * ry; d = np.minimum(d, .4 - Y); over(C, INK, np.clip((d + 2.1) * 2 + .5, 0, 1) * (Y < 2)); over(C, np.array((196, 146, 98), np.float32) * (.80 if far else 1) * (1.05 - .16 * np.clip((Y - y) / ry, 0, 1))[..., None], np.clip(d * 2 + .5, 0, 1)); [ink(C, [(x + rx * a, y - ry * .10), (x + rx * (a + .07), y + ry * .3), (x + rx * (a + .06), y + ry * .72)], .9, .6) for a in (.42, .66)]
def tail(C, at, k, turn): t = big((0, 224, 210, 140)); put(C, t, (58, 62), at, k, turn, [(0, 0), (46, 0), (50, 22), (64, 44), (74, 62), (58, 74), (40, 52), (24, 34), (0, 26)])
def sits():
    """he sits: a pear on the floor, y 0; short forelegs before his belly"""
    C = np.zeros((H * K, W * K, 4), np.float32); w_ = big((0, 0, 260, 112)); tail(C, (-50, -16), 1.05, -6); foot(C, 46, -7, 19, 8.6, True); leg(C, w_, (38, -44), .84, -4, True)
    m, d, rgb, w = torso(([(8, -86), (-12, -80), (-36, -62), (-57, -38), (-67, -16), (-62, -2), (-30, 1), (0, 1.4)], [(8, -86), (28, -76), (44, -58), (57, -36), (62, -16), (55, -2), (30, 1), (0, 1.4)]), .30, (-76, 8)); inside = skin(C, m, d, rgb, w, (((Y + 12) / 12, .22),)); over(C, np.array((255, 226, 170), np.float32), np.exp(-(((X + 36) / 20) ** 2 + ((Y + 44) / 10) ** 2)) * .16 * inside)
    ink(C, [(-30, -45), (-13, -40), (-3, -26), (-3, -11)], .5, 1.3); foot(C, 4, -7.5, 22, 9.4); leg(C, w_, (24, -45), .90, 3); return np.clip(C, 0, 255)
def flies():
    """he flies, round as a ball, and holds on to nothing: the middle of him at 0, 0"""
    C = np.zeros((H * K, W * K, 4), np.float32); w_ = big((0, 0, 260, 112)); tail(C, (-40, 30), 1.05, -40)
    for x, y, t, f in ((44, -30, -118, True), (-44, -32, 122, True), (38, 36, -34, False), (-30, 42, 30, False)): leg(C, w_, (x, y), .92, t, f, 6)
    n = [(math.cos(a) * 62, math.sin(a) * 56) for a in np.linspace(-math.pi / 2, math.pi / 2, 9)]; m, d, rgb, w = torso(([(-x, y) for x, y in n], n), .30, (-52, 62)); skin(C, m, d, rgb, w, (((Y - 26 + 8 * w * w) / 22, .20),)); return np.clip(C, 0, 255)
def arm(): C = np.zeros((H * K, W * K, 4), np.float32); leg(C, big((0, 0, 260, 112)), (0, 0), .92, 180, False, 10); return np.clip(C, 0, 255)
def with_(C, f, x, y, turn=0.):
    """a face (face.py's picture, its middle at 58, 66) on him"""
    a = np.asarray(f).astype(np.float32).copy(); a[..., :3] *= a[..., 3:] / 255; M = cv2.getRotationMatrix2D((58 * 3, 66 * 3), -turn, 1.); M[:, 2] += ((x + AT[0] - 58) * 3, (y + AT[1] - 66) * 3); b = cv2.warpAffine(a, M, (W * K, H * K), flags=cv2.INTER_LINEAR); return b + C * (1 - b[..., 3:] / 255)
def over_mul(C, k): C[..., :3] *= k[..., None]
def out(C): C = C.copy(); C[..., :3] /= np.maximum(C[..., 3:] / 255, 1e-3); return Image.fromarray(np.clip(C, 0, 255).round().astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    repo, atlas, o = sys.argv[1:4]; load(atlas); B = {'stuck': cat(), 'sits': sits(), 'flies': flies(), 'arm': arm()}; [out(q).save(f'{o}/cat-{n}.png') for n, q in B.items()]; face = lambda m: Image.open(f'{o}/face-{m}.png')
    S_ = [with_(B['stuck'], face('shy'), 14, -80, 3), with_(B['stuck'], face('cross'), 14, -80), with_(B['stuck'], face('glad'), 14, -80), with_(B['flies'], face('wow'), 4, -14), with_(B['sits'], face('glad'), 12, -80), with_(B['sits'], face('down'), 34, -62, 14)]; a = B['arm'].copy(); M = cv2.getRotationMatrix2D((AT[0] * 3., AT[1] * 3.), -24, 1.); M[:, 2] += (40 * 3, -52 * 3); a = cv2.warpAffine(a, M, (W * K, H * K)); q = with_(B['sits'], face('wave'), 6, -80, -6); S_.append(a + q * (1 - a[..., 3:] / 255)); out(S_[0]).save(o + '/stuck.png')
    L = Image.new('RGB', (W * K * 4 // 2, H * K), (120, 112, 132))
    for k, q in enumerate(S_):
        i = out(q); t = Image.new('RGBA', i.size); 
        if k < 3: [t.paste((60, 56, 66, 255), r_) for r_ in ((0, AT[1] * K, (AT[0] - 60) * K, (AT[1] + T) * K), ((AT[0] + 60) * K, AT[1] * K, W * K, (AT[1] + T) * K))]
        elif k > 3: t.paste((60, 56, 66, 255), (0, AT[1] * K, W * K, (AT[1] + T) * K))
        t.alpha_composite(i); t = t.resize((W * K // 2, H * K // 2), 1); L.paste(t, (k % 4 * W * K // 2, k // 4 * H * K // 2), t)
    L.save(o + '/_stuck.png')
