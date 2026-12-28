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
def torso(P, white=.60, rows=(-76, 88), clear=()):
    """his skin round his belly: spine to the left, white belly to the right; the spots are his own, set one by one, thinner toward the edge where he turns away"""
    a = big(A_); left, right = P; L, R = spline(left), spline(right); m = shape(np.r_[L, R[::-1]]); d = dist(m); y = Y[:, 0]; xl, xr = np.interp(y, L[:, 1], L[:, 0]), np.interp(y, R[:, 1], R[:, 0]); w = np.clip((X - xl[:, None]) / np.maximum(xr - xl, 1)[:, None], 0, 1) * 2 - 1
    e = (w - white + .03 * np.sin(Y / 9.5) + .02 * np.sin(Y / 4.1 + 1)) * 60; cream = np.clip(e / .8 + .5, 0, 1)[..., None]; rgb = np.zeros(X.shape + (3,), np.float32) + TAN * (1 - cream) + CREAM * cream; S_ = rosettes(a); big_, small = [s for t, s in S_ if t > 34], [s for t, s in S_ if 5 < t <= 26]; rng = np.random.default_rng(5); put_ = []
    def stamp(s, x, yy_, k, turn, sq):
        if any(math.hypot(x - a, yy_ - b_) < q for a, b_, q in clear): return   # (plain fur where a leg grows out of him)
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
def over_mul(C, k): C[..., :3] *= k[..., None]
def limb(C, pts, S_, far=False, root=.34, spots=(), toes=0., pads=False):
    """a leg of his own fur, as thick as it is short: through points (x, y, how thick), shoulder first, the last one the paw. Its two lines come out of nothing on his body, as a pen would do it, so there is no joint to see. `toes`: which way they point (radians); `pads`: we see it from below"""
    q = spline(pts, 30); n = len(q); D = np.stack([r - np.hypot(X - a, Y - b) for a, b, r in q[::3]]); d = D.max(0).astype(np.float32); at = cv2.GaussianBlur((D.argmax(0) * 3 / (n - 1)).astype(np.float32), (0, 0), 5); d = cv2.GaussianBlur(d, (0, 0), .8); ink_ = np.ones_like(d) if far else np.clip((at - root * .35) / (root * .65), 0, 1); wide_ = 2.2 * ink_
    band = np.clip((d + wide_) * 2 + .5, 0, 1) * (1 - np.clip(d * 2 + .5, 0, 1)) * (ink_ > .02); a = np.clip(d * 2 + .5, 0, 1) * (1 if far else np.clip(at / (root * .5), 0, 1)); tone = .80 if far else 1.; k = np.gradient(cv2.GaussianBlur(d, (0, 0), 4))[0]; rgb = TAN * tone * (1.04 - .10 * np.clip(-k * 3, 0, 1))[..., None]
    for t, off, m, r_ in spots:
        x, y, w_ = q[int(t * (n - 1))]; x2, y2, _ = q[min(n - 1, int(t * (n - 1)) + 6)]; g = math.atan2(y2 - y, x2 - x); s_ = S_[m % len(S_)]; h, w = s_.shape[:2]; cx, cy = x - math.sin(g) * off * w_, y + math.cos(g) * off * w_; c, e = math.cos(g + .25), math.sin(g + .25); u, v = (X - cx) / r_, (Y - cy) / r_; qv = cv2.remap(s_, np.float32((u * c + v * e) * U + w / 2), np.float32((-u * e + v * c) * U + h / 2), cv2.INTER_LINEAR, borderValue=0); al = qv[..., 3:] * np.clip((d - 1.2) / 1.5, 0, 1)[..., None]; rgb = qv[..., :3] * tone * al + rgb * (1 - al)
    over(C, INK, band); over(C, rgb, a); x, y, r = q[-1]; c, e = math.cos(toes), math.sin(toes)
    if pads:
        PINK = np.array((222, 132, 126), np.float32); ell = lambda a_, b_, rx, ry: np.clip((1 - np.hypot((X - a_) / rx, (Y - b_) / ry)) * min(rx, ry) * 2 + .5, 0, 1); over(C, PINK * tone, ell(x - c * 1.2, y - e * 1.2, r * .50, r * .42)); [over(C, PINK * tone, ell(x + r * .66 * math.cos(toes + g), y + r * .66 * math.sin(toes + g), r * .20, r * .24)) for g in (-.85, -.28, .28, .85)]
    else: [ink(C, [(x + c * r * .30 - e * r * g, y + e * r * .30 + c * r * g), (x + c * r * .72 - e * r * g * .98, y + e * r * .72 + c * r * g * .98), (x + c * r * (1.02 - abs(g) * .22) - e * r * g * .9, y + e * r * (1.02 - abs(g) * .22) + c * r * g * .9)], .55, .85) for g in (-.30, .30)]
def spots_(): S_ = rosettes(big(A_)); return [s for t, s in S_ if t > 34], [s for t, s in S_ if 5 < t <= 26]
def cat(waves=False):
    """stuck by the belly (`waves`: the far arm is up, arm): his forearms rest on the floor's top, y 0; under the floor his legs hang and find nothing"""
    C = np.zeros((H * K, W * K, 4), np.float32); B_, s_ = spots_()
    left = [(14, -90), (-4, -84), (-26, -70), (-50, -50), (-67, -27), (-68, -8), (-59.5, 3), (-58.5, 15), (-59.5, 27), (-68, 38), (-66, 56), (-50, 74), (-28, 86), (0, 90)]; right = [(14, -90), (30, -78), (46, -56), (61, -33), (68, -12), (59.5, 3), (58.5, 15), (59.5, 27), (69, 38), (68, 55), (52, 74), (28, 86), (0, 90)]
    put(C, big(A_), (84, 34), (-30, 70), 1.05, -38, [(0, 30), (60, 30), (84, 34), (84, 44), (66, 56), (0, 62)])
    limb(C, [(36, 66, 15), (44, 84, 12), (43, 102, 9.6), (51, 112, 9.4)], s_, True, spots=((.5, 0, 1, 1.2),), toes=.7); waves or limb(C, [(48, -32, 12), (62, -18, 10), (74, -9.6, 8.4), (84, -8.6, 8.4)], s_, True, spots=((.45, -.2, 2, 1.2),), toes=0.)
    m, d, rgb, w = torso((left, right), clear=((-6, 54, 17), (6, 66, 13))); inside = skin(C, m, d, rgb, w, ((1 - np.abs(Y - 15) / 17, .22), ((Y - 62 + 10 * w * w) / 10, .20)))
    light = np.exp(-(((X + 34) / 22) ** 2 + ((Y + 36 + .5 * (X + 34) * -1) / 9) ** 2)) * .16 + np.exp(-(((X + 30) / 24) ** 2 + ((Y - 44) / 6) ** 2)) * .14; over(C, np.array((255, 226, 170), np.float32), light * inside)
    limb(C, [(-6, 52, 17), (8, 70, 16), (15, 90, 11.5), (12, 106, 10), (22, 118, 10)], s_, spots=((.34, .1, 0, 1.5), (.46, -.45, 3, 1.4), (.52, .4, 2, 1.4), (.64, 0, 1, 1.4), (.76, .3, 4, 1.2)), toes=.75)
    limb(C, [(8, -58, 13), (18, -32, 12.6), (36, -14, 10), (50, -9.6, 9), (62, -9, 9)], s_, spots=((.32, .3, 2, 1.4), (.38, -.45, 0, 1.3), (.46, .3, 1, 1.4), (.6, -.1, 3, 1.3), (.72, .3, 4, 1.1)), toes=0.); return np.clip(C, 0, 255)
def skin(C, m, d, rgb, w, dark=()):
    over(C, INK, np.clip((d + 2.2) * 2 + .5, 0, 1)); over(C, rgb * (1.05 - .05 * w)[..., None], np.clip(d * 2 + .5, 0, 1)); inside = np.clip(d * 2, 0, 1); over_mul(C, 1 - .16 * np.clip((w - .45) * 2.2, 0, 1) * inside); [over_mul(C, 1 - k * np.clip(f, 0, 1) * inside) for f, k in dark]; return inside
def ink(C, p, w0, w1): q = spline(p); n = len(q); D = np.max(np.stack([w0 + (w1 - w0) * i / n - np.hypot(X - a, Y - b) for i, (a, b) in enumerate(q)]), 0); over(C, INK, np.clip(D * 2 + .5, 0, 1))
def foot(C, x, y, rx, ry, far=False):
    """a hind foot, flat on the floor, its toes to the right"""
    d = (1 - np.hypot((X - x) / rx, (Y - y) / ry)) * ry; d = np.minimum(d, .4 - Y); over(C, INK, np.clip((d + 2.1) * 2 + .5, 0, 1) * (Y < 2)); over(C, TAN * (.80 if far else 1) * (1.05 - .16 * np.clip((Y - y) / ry, 0, 1))[..., None], np.clip(d * 2 + .5, 0, 1)); [ink(C, [(x + rx * a, y - ry * .10), (x + rx * (a + .07), y + ry * .3), (x + rx * (a + .06), y + ry * .72)], .9, .6) for a in (.42, .66)]
def tail(C, at, k, turn): t = big((0, 224, 210, 140)); put(C, t, (58, 62), at, k, turn, [(0, 0), (46, 0), (50, 22), (64, 44), (74, 62), (58, 74), (40, 52), (24, 34), (0, 26)])
def sits(waves=False):
    """he sits: a pear on the floor, y 0; short forelegs before his belly. `waves`: the far one is up (arm)"""
    C = np.zeros((H * K, W * K, 4), np.float32); B_, s_ = spots_(); tail(C, (-50, -16), 1.05, -6); foot(C, 46, -7, 19, 8.6, True)
    m, d, rgb, w = torso(([(8, -86), (-12, -80), (-36, -62), (-57, -38), (-67, -16), (-62, -2), (-30, 1), (0, 1.4)], [(8, -86), (28, -76), (44, -58), (57, -36), (62, -16), (55, -2), (30, 1), (0, 1.4)]), .30, (-76, 8)); inside = skin(C, m, d, rgb, w, (((Y + 12) / 12, .22),)); over(C, np.array((255, 226, 170), np.float32), np.exp(-(((X + 36) / 20) ** 2 + ((Y + 44) / 10) ** 2)) * .16 * inside)
    ink(C, [(-30, -45), (-13, -40), (-3, -26), (-3, -11)], .5, 1.3); foot(C, 0, -7.5, 21, 9.4)
    if not waves: limb(C, [(41, -62, 11), (44, -30, 9.8), (45, -15, 8.8), (50, -8.6, 8.4)], s_, spots=((.50, .1, 2, 1.2), (.66, -.3, 1, 1.2)), toes=.1)
    limb(C, [(19, -66, 13), (22, -32, 11.4), (23, -15, 9.6), (29, -9, 9)], s_, spots=((.40, -.2, 0, 1.4), (.50, .35, 3, 1.3), (.6, -.2, 1, 1.3), (.74, .3, 4, 1.1)), toes=.1); return np.clip(C, 0, 255)
def loaf():
    """he lies like a loaf, for the next floor is only 135 over this one: 92 high with his ears (his head at 30, -46)"""
    C = np.zeros((H * K, W * K, 4), np.float32); B_, s_ = spots_(); tail(C, (-58, -14), .95, 6); limb(C, [(40, -22, 11), (62, -11, 9.4), (78, -8.6, 8.4)], s_, True, toes=0.)
    m, d, rgb, w = torso(([(6, -62), (-22, -60), (-50, -47), (-69, -24), (-66, -3), (-34, 1), (0, 1.4)], [(6, -62), (36, -55), (58, -36), (66, -15), (58, -2), (30, 1), (0, 1.4)]), .42, (-52, 8), clear=((4, -8, 16),)); inside = skin(C, m, d, rgb, w, (((Y + 12) / 12, .22),)); over(C, np.array((255, 226, 170), np.float32), np.exp(-(((X + 30) / 26) ** 2 + ((Y + 46) / 8) ** 2)) * .16 * inside)
    ink(C, [(-46, -34), (-26, -32), (-13, -20), (-12, -9)], .5, 1.3); foot(C, -12, -7, 20, 8.8); limb(C, [(24, -26, 12), (42, -12, 9.8), (60, -9, 9)], s_, spots=((.55, .1, 3, 1.2),), toes=0.); return np.clip(C, 0, 255)
def flies():
    """he flies, round as a ball, and holds on to nothing: the middle of him at 0, 0"""
    C = np.zeros((H * K, W * K, 4), np.float32); B_, s_ = spots_(); tail(C, (-46, 26), 1.05, -34)
    for x, y, t, f, m_ in ((40, -30, -.62, False, 0), (-40, -32, math.pi + .66, False, 2), (34, 36, .92, False, 1), (-28, 40, math.pi - 1.0, False, 3)): c, e = math.cos(t), math.sin(t); limb(C, [(x, y, 14), (x + c * 18, y + e * 18, 13), (x + c * 36, y + e * 36, 11.4), (x + c * 48, y + e * 48, 11.6)], s_, True if f else False, root=.02, spots=((.42, .3, m_, 1.4), (.55, -.35, m_ + 1, 1.3), (.70, .2, m_ + 2, 1.2)), toes=t, pads=True)
    n = [(math.cos(a) * 62, math.sin(a) * 56) for a in np.linspace(-math.pi / 2, math.pi / 2, 9)]; m, d, rgb, w = torso(([(-x, y) for x, y in n], n), .30, (-52, 62)); skin(C, m, d, rgb, w, (((Y - 26 + 8 * w * w) / 22, .20),)); return np.clip(C, 0, 255)
def arm(): C = np.zeros((H * K, W * K, 4), np.float32); limb(C, [(0, 0, 12), (8, -18, 11.4), (13, -38, 10.4), (15, -54, 12)], spots_()[1], root=.02, spots=((.40, .2, 2, 1.3), (.56, -.3, 0, 1.3), (.70, .2, 1, 1.1)), toes=-1.35, pads=True); return np.clip(C, 0, 255)
def with_(C, f, x, y, turn=0.):
    """a face (face.py's picture, its middle at 58, 66) on him"""
    a = np.asarray(f).astype(np.float32).copy(); a[..., :3] *= a[..., 3:] / 255; M = cv2.getRotationMatrix2D((58 * 3, 66 * 3), -turn, 1.); M[:, 2] += ((x + AT[0] - 58) * 3, (y + AT[1] - 66) * 3); b = cv2.warpAffine(a, M, (W * K, H * K), flags=cv2.INTER_LINEAR); return b + C * (1 - b[..., 3:] / 255)
def out(C): C = C.copy(); C[..., :3] /= np.maximum(C[..., 3:] / 255, 1e-3); return Image.fromarray(np.clip(C, 0, 255).round().astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    repo, atlas, o = sys.argv[1:4]; load(atlas); B = {'stuck': cat(), 'sits': sits(), 'waves': sits(True), 'loaf': loaf(), 'plug': cat(True), 'flies': flies(), 'arm': arm()}; [out(q).save(f'{o}/cat-{n}.png') for n, q in B.items()]; face = lambda m: Image.open(f'{o}/face-{m}.png')
    S_ = [with_(B['stuck'], face('shy'), 14, -80, 3), with_(B['stuck'], face('cross'), 14, -80), with_(B['stuck'], face('glad'), 14, -80), with_(B['flies'], face('wow'), 4, -14), with_(B['sits'], face('glad'), 12, -80), with_(B['sits'], face('down'), 34, -62, 14)]; a = B['arm'].copy(); M = cv2.getRotationMatrix2D((AT[0] * 3., AT[1] * 3.), -16, 1.); M[:, 2] += (46 * 3, -46 * 3); a = cv2.warpAffine(a, M, (W * K, H * K)); S_.append(with_(B['waves'] + a * (1 - B['waves'][..., 3:] / 255), face('wave'), 6, -80, -6)); S_.append(with_(B['loaf'], face('glad'), 30, -46)); a = B['arm'].copy(); M = cv2.getRotationMatrix2D((AT[0] * 3., AT[1] * 3.), 6, 1.); M[:, 2] += (50 * 3, -40 * 3); a = cv2.warpAffine(a, M, (W * K, H * K)); S_ += [with_(B['plug'] + a * (1 - B['plug'][..., 3:] / 255), face('wave'), 14, -80), with_(B['loaf'], face('wow'), 30, -46)]; out(S_[0]).save(o + '/stuck.png')
    L = Image.new('RGB', (W * K * 4 // 2, H * K * 3 // 2), (120, 112, 132))
    for k, q in enumerate(S_):
        i = out(q); t = Image.new('RGBA', i.size); 
        if k < 3 or k == 8: [t.paste((60, 56, 66, 255), r_) for r_ in ((0, AT[1] * K, (AT[0] - 60) * K, (AT[1] + T) * K), ((AT[0] + 60) * K, AT[1] * K, W * K, (AT[1] + T) * K))]
        elif k > 3: t.paste((60, 56, 66, 255), (0, AT[1] * K, W * K, (AT[1] + T) * K))
        t.alpha_composite(i); t = t.resize((W * K // 2, H * K // 2), 1); L.paste(t, (k % 4 * W * K // 2, k // 4 * H * K // 2), t)
    L.save(o + '/_stuck.png')
