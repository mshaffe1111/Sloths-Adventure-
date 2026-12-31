"""him.py (ART-W6, 12-31): the Marsh Reaver of 6-10, seen from the front: 6-2's own face (reference/art/w6-friends/reaver.py), sculpted big. Units: the game's px with his head 200 wide."""
from pelt import *
FUR, PALE, NOSE = (69, 56, 53), (178, 158, 138), (42, 35, 38); LIME, LIMEHI = np.array((128, 190, 62.)), np.array((240, 252, 176.))
def ears(o):
    for d in (-1, 1):
        e = o.mask(oval(d * 88, -30, 15, 17, d * .3)); pelt(o, e, dome(o, e, 9, 10, 1), FUR, lambda x, y: math.atan2(y + 20, x - d * 60), 9 + d, 110, long=6, wide=2.2, over=0); i = o.mask(oval(d * 90, -27, 7.5, 9.5, d * .3)); paint(o, blur(i, .8), (38, 30, 34), .85)
def eye(o, d, open_, look, lid, tilt=0., happy=False):
    """his eye on the side d. open_ 0..1; lid: so much of it under the upper lid; tilt: the lid's inner end lower"""
    x0, y0, rx, ry = d * 34, -13, 20, 17.5
    sock = o.mask(oval(x0, y0, rx + 7, ry + 7)); paint(o, blur(sock, 3), (40, 34, 38), .55)
    if not open_:
        b = o.mask(oval(x0, y0 + 1, rx + 1, ry - 1)); c, q = tone(o, dome(o, b, 9, 12, 1), (88, 71, 65)); img, _ = tufts(o, c, b, lambda x, y: math.pi / 2 + (x - x0) * -.02, 31, 90, long=8, wide=2.6); o.over(lerp(c, img, .7), blur(b, .7))
        if happy: line(o, f'M{x0 - 20} {y0 + 8} Q{x0} {y0 - 12} {x0 + 20} {y0 + 8}', 5.2)
        else:
            line(o, f'M{x0 - 20} {y0 + 2} Q{x0} {y0 + 16} {x0 + 20} {y0 + 2}', 5.4); line(o, f'M{x0 + d * 18} {y0 + 3} l{d * 6} 3', 2.6)
        return
    m = o.mask(oval(x0, y0, rx, ry)); q = np.hypot((o.gx - x0) / rx, (o.gy - y0) / ry); paint(o, o.mask(oval(x0, y0, rx + 3.2, ry + 3.2)), (22, 19, 22)); px, py = x0 + look[0], y0 + look[1]; u = np.hypot(o.gx - px, (o.gy - py) * 1.04); ang = np.arctan2(o.gy - py, o.gx - px)
    ball = lerp(LIMEHI, LIME, smooth(3, 21, u + 1.3 * np.sin(ang * 17) + .8 * np.sin(ang * 29 + 1))[..., None]); ball = lerp(ball, np.array((62, 104, 34.)), smooth(.72, 1.06, q)[..., None] * .85); o.over(ball, m)
    pr = 9.4 if open_ >= 1 else 7.8; paint(o, m * smooth(pr + .8, pr - .6, u), (17, 16, 19)); paint(o, m * smooth(y0 - ry * .1, y0 - ry * .95, o.gy), (34, 58, 24), .62)
    paint(o, m * smooth(1.15, .85, np.hypot((o.gx - px + 3.8) / 3.5, (o.gy - py + 4.4) / 3.1)), (255, 255, 246)); paint(o, m * smooth(1.2, .8, np.hypot(o.gx - px - 4, o.gy - py - 4.4) / 1.5), (226, 246, 190), .85); paint(o, m * np.clip(1 - np.hypot((o.gx - x0) / 13, (o.gy - y0 - 11) / 4.5), 0, 1), (246, 255, 206), .6)
    if lid:
        cut = y0 - ry - 3 + 2 * ry * lid + tilt * (o.gx - x0) * -d; up = o.mask(oval(x0, y0, rx + 3, ry + 3)) * smooth(cut + .7, cut - .7, o.gy); c, qq = tone(o, dome(o, up, 7, 8, .8), (84, 68, 62)); img, _ = tufts(o, c, up, lambda x, y: math.pi / 2 + (x - x0) * .02, 33, 70, long=7, wide=2.6); o.over(lerp(c, img, .7), up); lo = smooth(3.6, 2.4, np.abs(o.gy - cut - .6)) * o.mask(oval(x0, y0, rx + 4, ry + 4)); paint(o, lo, (22, 18, 21))
def brow(o, d, y_in, y_out, up=0.):
    m = o.mask(curve([(d * 9, y_in + 3), (d * 13, y_in - 5), (d * 34, y_out - 6 - up), (d * 57, y_out - 1), (d * 62, y_out + 6), (d * 36, y_out + 3 - up * .7), (d * 15, y_in + 7)])); shadow(o, m, 0, 3, 2.5, .5); c, q = tone(o, dome(o, m, 7, 7, .8), (50, 39, 39)); img, e = tufts(o, c, m, lambda x, y: math.atan2(-.35 if up else -.1, d), 41 + d, 170, long=11, wide=2.5, order=lambda x, y: np.abs(x), over=2); o.over(lerp(c, img, .75), np.maximum(e, m))
LOCKS = [(d * x, y, a if d > 0 else math.pi - a, l) for d in (-1, 1) for x, y, a, l in ((88, 34, .62, 25), (78, 48, .95, 24))] + [(-7, -55, -1.95, 19), (1, -56, -1.5, 23), (9, -55, -1.05, 18)]  # (the few that stand off him: his jowls, his crown)
def head(o, face):
    """face: up (hungry), aim (his right eye, ours left, shut), put (got a fruit, not a foot), glad (chewing), blink; calm and watch (his small pictures: he looks at who stands at the right)"""
    ears(o); puff = 1. if face == 'glad' else 0.
    h = o.mask(curve([(0, -62), (36, -60), (66, -47), (86, -22), (95, 6), (97 + 5 * puff, 28), (87 + 5 * puff, 49), (62, 63), (30, 69), (0, 70), (-30, 69), (-62, 63), (-87, 49), (-97, 28), (-95, 6), (-86, -22), (-66, -47), (-36, -60)]))
    b = o.bump; H = dome(o, h, 44, 66, 5) + 13 * b(0, 26, 62, 34) + 8 * (b(33, -34, 30, 13) + b(-33, -34, 30, 13)) - 9 * (b(34, -12, 25, 19) + b(-34, -12, 25, 19)) + 8 * (b(74, 30, 24, 26) + b(-74, 30, 24, 26)) + 8 * puff * b(76, 30, 24, 22)
    face_ = blur(o.mask(curve([(0, 2), (20, 10), (48, 8), (72, 18), (82, 38), (66, 54), (34, 62), (0, 64), (-34, 62), (-66, 54), (-82, 38), (-72, 18), (-48, 8), (-20, 10)])), 5); gl = np.clip(b(34, -13, 34, 30) + b(-34, -13, 34, 30), 0, 1)
    def extra(c, q): c = lerp(c, tone(o, H, PALE)[0], (face_ * .86)[..., None]); return lerp(c, np.array((150, 190, 96.)), (gl * .2 if face not in ('glad', 'blink') else gl * 0)[..., None])
    def flow(x, y):
        a = math.atan2(y - 4, x * 1.15 + 1e-3)
        return a if y < 8 else math.atan2(.9 + (y - 8) * .012, x * .03)
    pelt(o, h, H, FUR, flow, 3, 3600, long=11, wide=2.7, order=lambda x, y: -np.hypot(x, y - 4), extra=extra, over=0, rough=.11, spread=.1, dark=.8, lite=1.16, locks=LOCKS)
    # his eyes and brows
    if face == 'up': [eye(o, d, 1, (0, -6), 0) for d in (-1, 1)]; [brow(o, d, -39, -42, 5) for d in (-1, 1)]
    elif face == 'aim': eye(o, 1, .9, (-4, -5), .3, .14); eye(o, -1, 0, (0, 0), 0); brow(o, 1, -30, -41, 3); brow(o, -1, -26, -31)
    elif face == 'put': [eye(o, d, .9, (3, -1), .5, .0) for d in (-1, 1)]; [brow(o, d, -31, -30, -1) for d in (-1, 1)]
    elif face == 'glad': [eye(o, d, 0, (0, 0), 0, happy=True) for d in (-1, 1)]; [brow(o, d, -41, -40, 4) for d in (-1, 1)]
    elif face == 'calm': [eye(o, d, .9, (3, 0), .36, .03) for d in (-1, 1)]; [brow(o, d, -36, -37, 3) for d in (-1, 1)]
    elif face == 'watch': [eye(o, d, 1, (7, 2), .12) for d in (-1, 1)]; [brow(o, d, -36, -40, 4) for d in (-1, 1)]
    else: [eye(o, d, 0, (0, 0), 0) for d in (-1, 1)]; [brow(o, d, -36, -38, 3) for d in (-1, 1)]
    # his chin, his mouth, the two pads and the nose
    ch = o.mask(oval(0, 53, 21, 12)); shadow(o, ch, 0, 2, 2, .3)
    if face == 'up':  # (a grin with two small teeth in it, and he licks his lips)
        g = o.mask(curve([(-33, 41), (-16, 47), (0, 44), (16, 47), (33, 41), (24, 56), (0, 62), (-24, 56)])); paint(o, g, (58, 22, 28)); t = o.mask(oval(9, 58, 15, 8, -.1)) * g; paint(o, t, (206, 104, 104)); line(o, 'M9 53 Q10 58 10 62', 1.6, (150, 62, 70)); [paint(o, o.mask([[(d * 15 - 4.4, 45), (d * 15 + 4.4, 45), (d * 15 + d * .6, 56)]]), (250, 244, 226)) for d in (-1, 1)]; rim(o, g, 2.6)
    if face == 'aim':  # (the tip of his tongue out at the corner: he is careful)
        t = o.mask(curve([(14, 44), (30, 42), (35, 52), (30, 62), (20, 61), (15, 53)])); shadow(o, t, 0, 2, 1.5, .4); c, _ = tone(o, dome(o, t, 6, 7, .7), (214, 110, 108)); o.over(c, t); rim(o, t, 2.6); line(o, 'M24 46 Q26 52 25.6 57', 1.6, (150, 62, 70))
    for d in (-1, 1):
        k = 1 + (.12 if puff and d > 0 else 0); p = o.mask(oval(d * 23, 31, 28 * k, 19 * k, d * .16)); shadow(o, p, 0, 3, 2.2, .42); hh = dome(o, p, 15, 17, 1.4); c, q = tone(o, hh, (204, 186, 164)); img, e = tufts(o, c, p, lambda x, y: math.atan2(.75, (x - 0) * .035), 51 + d, 330, long=7.5, wide=2.2, rough=.06, over=1.5, dark=.8, lite=1.1); o.over(lerp(c, img, .75), np.maximum(p, e))
        for j, (a, u) in enumerate(((20, 26), (31, 24), (15, 35), (27, 36), (38, 33))): paint(o, smooth(1.3, .7, np.hypot(o.gx - d * a, o.gy - u) / 1.9), (62, 50, 52), .85)
    frown = face == 'put'
    for d in (-1, 1): line(o, f'M0 40 Q{d * 13} {41 if frown else 54} {d * 29} {51 if frown else 47} Q{d * 34} {55 if frown else 43} {d * (37 if frown else 47)} {60 if frown else 34}', 4.2)
    line(o, 'M0 18 L0 41', 3.8)
    n = o.mask(curve([(0, -5), (15, -7), (24, -1), (21, 8), (9, 17), (0, 20), (-9, 17), (-21, 8), (-24, -1), (-15, -7)])); shadow(o, n, 0, 4, 2.5, .5); hn = dome(o, n, 13, 13, 1.6); c, q = tone(o, hn, NOSE, hi=2.2); o.over(c * (1 + .06 * o.noise(2, 5))[..., None], n)
    for d in (-1, 1): paint(o, blur(o.mask(oval(d * 12, 7, 5.4, 3.4, d * -.5)), .5), (14, 11, 14))
    paint(o, blur(o.mask(oval(-7, -1.2, 9.5, 2.9, -.05)), .7), (232, 236, 238), .85); rim(o, n, 2.8)
    for d in (-1, 1):  # (his whiskers)
        for y0, x1, y1, w in ((25, 108, 12, 2.3), (31, 116, 30, 2.6), (36, 108, 52, 2.4), (40, 90, 68, 2)): q = f'M{d * 38} {y0} Q{d * 74} {min(y0, y1) - 3 + (y1 > 40) * 9} {d * x1} {y1}'; line(o, q, w + 1.5, INK, .55); line(o, q, w, (244, 240, 228), .97)
    if puff: [paint(o, o.mask(oval(x, y, r, r * .8)), c) for x, y, r, c in ((40, 60, 2.6, (242, 196, 70)), (52, 53, 1.8, (242, 196, 70)), (-34, 61, 2, (242, 196, 70)))]
def limb(o, pts, wide):
    """a limb as a mask: a smooth line through the points, as wide at each as said"""
    P = curve(pts, 14, False)[0]; t = np.linspace(0, len(pts) - 1, len(P)); w = np.interp(t, np.arange(len(wide)), wide) / 2; g = np.gradient(P, axis=0); g /= np.hypot(*g.T)[:, None]; v = np.c_[-g[:, 1], g[:, 0]]; m = o.mask([np.r_[P + v * w[:, None], (P - v * w[:, None])[::-1]]]); 
    for q, u in ((P[0], w[0]), (P[-1], w[-1])): m = np.maximum(m, o.mask(oval(*q, u, u)))
    return m, P
def along(P):
    """fur that lies along a limb"""
    g = np.gradient(P, axis=0); a = np.arctan2(g[:, 1], g[:, 0]); return lambda x, y: a[int(np.argmin((P[:, 0] - x) ** 2 + (P[:, 1] - y) ** 2))]
def arm(o, pts, wide, seed=61, line=3.): m, P = limb(o, pts, wide); w = wide[0]; m = smooth(.4, .6, blur(cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (12 * S + 1, 12 * S + 1))), 1.6)) if w > 80 else m; far = smooth(w * .7, w * 1.5, np.hypot(o.gx - pts[0][0], o.gy - pts[0][1])); shadow(o, m * far, 0, 5, 4, .45); e = pelt(o, m, dome(o, m, 17, 22, 2), FUR, along(P), seed, int(m.sum() / S / S / 4.2), long=11, wide=2.7, over=0, rough=.11, spread=.12, dark=.8, lite=1.16, line=line, melt=(*pts[0], w * .8), order=lambda x, y: np.argmin((P[:, 0][None] - np.asarray(x)[:, None]) ** 2 + (P[:, 1][None] - np.asarray(y)[:, None]) ** 2, 1) * -1.); return m
def digits(o, tips, wide, seed=71, claw=1.):
    """the fingers of a paw, each from where it grows to its end; a short blunt claw on it"""
    for j, (a, b) in enumerate(tips):
        a, b = np.array(a, float), np.array(b, float); m, P = limb(o, [a, (a + b) / 2, b], [wide * 1.05, wide * 1.1, wide * .9]); shadow(o, m, 0, 2.4, 1.6, .5); pelt(o, m, dome(o, m, 8, 8, 1.2), tuple(c * 1.06 for c in FUR), along(P), seed + j, int(m.sum() / S / S / 4), long=6, wide=2, over=0, rough=.08, dark=.85, line=2.5); g = (b - a) / np.hypot(*(b - a))
        if claw: n = np.array((-g[1], g[0])); c = b + g * wide * .28; k = o.mask(curve([c - n * wide * .2, c + g * wide * .5 * claw, c + n * wide * .2, c - g * wide * .16])); paint(o, k, (206, 192, 170)); rim(o, k, 1.6)
def leg(o, d, knee, ankle, toe, seed):
    """a hind leg on the side d: thigh, shin, and a webbed foot that points the way `toe` says (an angle, 0 = down)"""
    ax, ay = ankle; ca, sa = math.cos(toe), math.sin(toe); T = lambda pts: [(ax + (x * d) * ca - y * sa, ay + (x * d) * sa + y * ca) for x, y in pts]
    f = o.mask(curve(T([(-12, -14), (10, -10), (40, 14), (46, 30), (26, 34), (8, 38), (-12, 34), (-20, 12)]))); shadow(o, f, 0, 3, 3, .4); c, _ = tone(o, dome(o, f, 11, 14, 1.6), (58, 46, 45)); o.over(c, f); rim(o, f, 3.)
    for x1, y1 in ((-4, 28), (14, 29), (32, 23)): (a, b), (q, w), (u, v) = T([(-4, 2), (-4 + (x1 + 4) * .5, 8), (x1, y1)]); line(o, f'M{a} {b} Q{q} {w} {u} {v}', 2.2, (30, 25, 27), .8)
    for x1, y1 in ((-6, 36), (16, 37), (38, 31)): (u, v), = T([(x1, y1)]); k = o.mask(oval(u, v, 3.6, 5.4, toe - d * .5)); paint(o, k, (206, 192, 170)); rim(o, k, 1.6)
    arm(o, [(d * 36, 318), (d * 52, 376), knee, ((knee[0] + ax) / 2, (knee[1] + ay) / 2), ankle], [84, 94, 84, 56, 40], seed)
def torso(o, legs):
    """legs: 0 none (it goes down into the dark), 1 he stands, 2 and 3 he kicks"""
    if legs:  # (his tail behind him, thick at the root)
        t = [(20, 396), (62, 440), (104, 480), (150, 500), (196, 488), (226, 456)] if legs == 1 else [(14, 392), (40, 446), (52, 500), (86, 544), (134, 556), (176, 536)] if legs == 2 else [(-14, 392), (-22, 448), (-6, 504), (34, 540), (84, 540), (122, 512)]
        m, P = limb(o, t, [96, 78, 60, 44, 28, 9]); pelt(o, m, dome(o, m, 20, 30, 3), FUR, along(P), 81, 1500, long=12, wide=2.8, over=0, rough=.11, spread=.1, dark=.8, lite=1.16, order=lambda x, y: -(x + y))
    m = o.mask(both([(0, 14), (50, 22), (74, 54), (86, 98), (88, 150), (92, 210), (98, 280), (97, 340), (80, 396), (44, 424), (0, 430)]) if legs else both([(0, 14), (50, 22), (74, 54), (86, 98), (85, 150), (88, 205), (101, 268), (112, 326), (106, 380), (78, 430), (0, 452)])); shadow(o, m, 0, 3, 3, .3); H = dome(o, m, 74, 86, 6) + 10 * o.bump(0, 250, 66, 90) + 7 * o.bump(0, 120, 50, 46)
    bel = blur(o.mask(both([(0, 40), (34, 60), (46, 110), (44, 170), (54, 240), (56, 310), (40, 372), (0, 388)])), 7); pelt(o, m, H, FUR, lambda x, y: math.atan2(1, x * (.004 if y < 200 else .001)), 83, int(m.sum() / S / S / 4.4), long=13, wide=3, over=0, rough=.11, spread=.1, dark=.8, lite=1.16, extra=lambda c, q: lerp(c, tone(o, H, (128, 108, 94))[0], (bel * .6)[..., None]) * (1 - .5 * np.exp(-(np.hypot(o.gx / 92, (o.gy - 52) / 58)) ** 4))[..., None] * (1.06 - .22 * smooth(120, 400, o.gy))[..., None])
    if legs == 1: [leg(o, d, (d * 66, 420), (d * 52, 488), 0, 85 + d) for d in (-1, 1)]
    elif legs: k = 1 if legs == 2 else -1; leg(o, k, (k * 82, 424), (k * 96, 484), -k * .5, 86); leg(o, -k, (-k * 92, 392), (-k * 116, 436), k * 1.05, 84)
def belly_arm(o):
    """the arm at our right: a paw on his empty belly"""
    arm(o, [(30, 74), (66, 88), (104, 146), (92, 200), (48, 216)], [60, 54, 48, 42, 34]); p = o.mask(oval(38, 217, 21, 17, .1)); pelt(o, p, dome(o, p, 12, 14, 1.5), FUR, lambda x, y: math.pi - .1, 67, 260, long=7, wide=2.3, over=0, rough=.1, dark=.82, line=2.8); digits(o, [((30, 207), (9, 202)), ((28, 215), (4, 214)), ((29, 224), (7, 227)), ((34, 231), (16, 238))], 11)
def shaft(o, x, y0, y1):
    m = o.mask([[(x - 5, y0), (x + 5, y0), (x + 5.4, y1), (x - 5.4, y1)]], .5); shadow(o, m, 2, 3, 2, .4); c, _ = tone(o, dome(o, m, 6, 5.4, .8), (142, 98, 62)); o.over(c, m); r = np.random.default_rng(3); [line(o, f'M{x + r.uniform(-3, 3)} {y} l{r.uniform(-1, 1)} {r.uniform(12, 26)}', 1.3, (82, 52, 34), .8) for y in np.arange(y0 + 4, y1 - 20, 13)]; rim(o, m, 2.6)
X = -118  # (the spear's line, from the middle of his head)
def spear_arm(o):
    """the arm at our left, up beside his head, the shaft in his paw"""
    arm(o, [(-22, 88), (-64, 106), (-112, 128), (-140, 84), (-124, 34)], [56, 54, 50, 42, 34], 63); p = o.mask(oval(X - 7, 14, 19, 25, .1)); pelt(o, p, dome(o, p, 12, 15, 1.5), FUR, lambda x, y: -1.4, 68, 300, long=7, wide=2.3, over=0, rough=.1, dark=.82, line=2.8); shaft(o, X, -76, 210); th = [((X - 15, 28), (X + 9, 32))]; digits(o, [((X - 17, -3), (X + 10, -6)), ((X - 19, 6), (X + 12, 4.5)), ((X - 19, 16), (X + 12, 15.5)), ((X - 17, 26), (X + 9, 26))], 10.5, 73, .8)
def low_arm(o):
    """the same arm at rest, at his side"""
    arm(o, [(-30, 74), (-68, 90), (-108, 150), (-112, 206), (-98, 246)], [60, 52, 46, 40, 32], 65); p = o.mask(oval(-97, 256, 17, 19)); pelt(o, p, dome(o, p, 12, 14, 1.5), FUR, lambda x, y: 1.5, 69, 260, long=7, wide=2.3, over=0, rough=.1, dark=.82, line=2.8); digits(o, [((-108, 262), (-113, 280)), ((-100, 266), (-102, 286)), ((-92, 265), (-90, 284)), ((-85, 259), (-79, 274))], 10.5, 75, .8)
def napkin(o):
    """white, tied behind his neck, a corner down his chest; a red line round it, like his cloth's"""
    m = o.mask(curve([(-70, 46), (-40, 58), (0, 64), (40, 58), (70, 46), (64, 74), (40, 104), (16, 134), (0, 146), (-16, 134), (-40, 104), (-64, 74)])); shadow(o, m, 0, 5, 4, .5); f = 5 * np.cos((o.gx + (o.gy - 60) * .1) / 9.5) * smooth(150, 60, o.gy) + 4 * o.bump(0, 100, 26, 40); c, _ = tone(o, f + dome(o, m, 5, 7, .8), (236, 230, 216), amb=.44, dark=(.62, .64, .72), hi=1.08); o.over(c, m); ins = nd.distance_transform_edt(m > .5) / S; paint(o, m * smooth(1.7, .8, np.abs(ins - 9)) * smooth(74, 84, o.gy + np.abs(o.gx) * .3), (190, 74, 68), .8); rim(o, m, 3)
def hang(o, i):
    """the spear stands in what is over him and he hangs on it: both paws up on the shaft, his feet kicking. His head goes over this, his paws are over his head"""
    torso(o, 2 + i); shaft(o, 0, -156, -66)
    for d in (-1, 1): arm(o, [(d * 30, 92), (d * 66, 92), (d * 126, 22), (d * 106, -66), (d * 30, -124 - 16 * d)], [60, 56, 48, 42, 32], 63 + d)
    for d, y in ((-1, -108), (1, -140)):
        p = o.mask(oval(d * 14, y, 19, 17)); shadow(o, p, 0, 2, 2, .4); pelt(o, p, dome(o, p, 11, 13, 1.4), FUR, lambda x, y: math.pi / 2 - d * 1.4, 68 + d, 260, long=7, wide=2.3, over=0, rough=.1, dark=.82, line=2.8); digits(o, [((d * 15, y + a), (-d * 11, y + a * 1.05)) for a in (-11.5, -3.8, 4, 11.5)], 10, 73 + d, .7)
def sit(o):
    """at his table, from the waist up: elbows out, very straight. The table stands before him; `fists` lie on it"""
    torso(o, 0)
    for d in (-1, 1): arm(o, [(d * 30, 74), (d * 66, 88), (d * 112, 142), (d * 104, 196), (d * 74, 224)], [60, 54, 46, 42, 36], 63 + d)
def perch(o):
    """he sits on a root, from the front: his tail down behind him, his knees out, his feet hanging; `fists` go over his belly"""
    m, P = limb(o, [(-10, 352), (-70, 372), (-124, 396), (-168, 432), (-190, 466)], [84, 70, 54, 38, 14]); pelt(o, m, dome(o, m, 20, 28, 3), FUR, along(P), 81, 900, long=12, wide=2.8, over=0, rough=.11, spread=.1, dark=.8, lite=1.16, order=lambda x, y: x)
    t = Sheet(o.x, o.y, o.w, o.h, 5); torso(t, 0); t.a *= t.mask(both([(0, 0), (140, 0), (120, 300), (96, 352), (50, 372), (0, 376)])); o.over(t.rgb, t.a)
    for d in (-1, 1): arm(o, [(d * 30, 74), (d * 66, 88), (d * 112, 142), (d * 104, 196), (d * 74, 224)], [60, 54, 46, 42, 36], 63 + d)
    for d in (-1, 1):
        ax, ay = d * 74, 398; f = o.mask(curve([(ax + d * x, ay + y) for x, y in ((-14, -14), (10, -12), (30, 12), (36, 32), (18, 38), (0, 40), (-18, 36), (-22, 12))])); shadow(o, f, 0, 3, 3, .4); c, _ = tone(o, dome(o, f, 11, 14, 1.6), (58, 46, 45)); o.over(c, f); rim(o, f, 3.)
        for x1, y1 in ((-10, 32), (6, 34), (24, 30)): line(o, f'M{ax + d * 2} {ay + 4} Q{ax + d * x1 * .6} {ay + 14} {ax + d * x1} {ay + y1}', 2.2, (30, 25, 27), .8)
        for x1, y1 in ((-12, 38), (8, 41), (28, 36)): k = o.mask(oval(ax + d * x1, ay + y1, 3.6, 5.4, -d * .3)); paint(o, k, (206, 192, 170)); rim(o, k, 1.6)
        arm(o, [(d * 26, 296), (d * 60, 318), (d * 86, 346), (d * 82, 378), (d * 74, 402)], [84, 86, 70, 50, 40], 85 + d)
def fists(o):
    """on the white cloth: a fork in the one, a knife in the other, both upright. He is very hungry and very polite"""
    for d in (-1, 1):
        x = d * 74; m = o.mask([[(x - 3.2, 172), (x + 3.2, 172), (x + 3.6, 250), (x - 3.6, 250)]]); c, _ = tone(o, dome(o, m, 4, 4, .5), (150, 104, 68)); o.over(c, m); rim(o, m, 2.4)
        if d < 0: b = np.maximum(o.mask(curve([(x - 13, 146), (x - 11, 164), (x - 4, 174), (x + 4, 174), (x + 11, 164), (x + 13, 146), (x + 8.5, 146), (x + 7, 158), (x - 7, 158), (x - 8.5, 146)])), np.maximum.reduce([o.mask([[(x + k - 2.3, 128), (x + k + 2.3, 128), (x + k + 2.4, 164), (x + k - 2.4, 164)]]) for k in (-10.6, 0, 10.6)]))
        else: b = o.mask(curve([(x - 6, 174), (x - 7, 140), (x - 3, 118), (x + 5, 112), (x + 8, 132), (x + 7, 174)]))
        shadow(o, b, 1, 2, 1.6, .4); c, _ = tone(o, dome(o, b, 4, 4.4, .6), (190, 202, 208), dark=(.5, .54, .6), hi=1.3); o.over(c, b); rim(o, b, 2.5)
        p = o.mask(oval(x + d * 3, 214, 24, 20)); shadow(o, p, 0, 5, 3, .45); pelt(o, p, dome(o, p, 14, 17, 1.5), FUR, lambda x, y: math.pi / 2, 88 + d, 420, long=7, wide=2.3, over=0, rough=.1, dark=.82, line=2.8); digits(o, [((x + d * 13, 202 + a), (x - d * 13, 202 + a)) for a in (0, 9, 18, 26.5)], 11, 91 + d, 0)
HEAD = (-122, -84, 244, 168)
def go(out, name):
    if name.startswith('head-'): o = Sheet(*HEAD, 5); head(o, name[5:])
    elif name == 'body-gray': o = Sheet(-130, 10, 260, 400, 5); torso(o, 0); belly_arm(o); fade(o, 186, 372)
    elif name == 'body-noon': o = Sheet(-130, 10, 366, 526, 5); torso(o, 1); belly_arm(o)
    elif name in ('hang-0', 'hang-1'): o = Sheet(-176, -216, 366, 792, 5); hang(o, int(name[-1]))
    elif name == 'sit': o = Sheet(-142, 10, 284, 250, 5); sit(o)
    elif name == 'perch': o = Sheet(-206, 10, 350, 470, 5); perch(o)
    elif name == 'fists': o = Sheet(-108, 104, 216, 142, 5); fists(o)
    elif name == 'napkin': o = Sheet(-80, 38, 160, 120, 5); napkin(o)
    elif name == 'arm-up': o = Sheet(-166, -80, 130, 292, 5); spear_arm(o)
    elif name == 'arm-low': o = Sheet(-140, 66, 100, 230, 5); low_arm(o)
    o.save(f'{out}/{name}.png')
if __name__ == '__main__':
    for n in sys.argv[2:] or ['head-' + f for f in ('up', 'aim', 'put', 'glad', 'blink')] + ['body-gray', 'body-noon', 'arm-up', 'arm-low', 'hang-0', 'hang-1', 'sit', 'fists', 'napkin']: go(sys.argv[1], n)
