"""8-2's tapir asleep, rolling over, one eye open (ART-W6, 12-25), $0, from tapir.py's paint.   python3 poses.py <repo> <out>
Every body is one outline (curve), lit as round masses (haunch, belly, shoulder) from above left; the saddle's edges bow with the body and end in fur."""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
from tapir import *
from tapir import Q, SH, PAD, P, al, GRAY, PALE, INK, TRUNK, FOLDS, W2
FUR = np.array((96, 104, 133.)); WHITE = np.array((233, 234, 243.)); rng = np.random.default_rng(8)
def grid(sh): return np.mgrid[0:sh[0], 0:sh[1]].astype(np.float32)
def relief(m, lumps, R=170.):
    """how far each dot stands towards us: the outline's own round, and the masses on it"""
    Y, X = grid(m.shape); d = np.clip(nd.distance_transform_edt(m > .5) / R, 0, 1); z = R * np.sqrt(1 - (1 - d) ** 2); acc = (z * .62) ** 4
    for cx, cy, rx, ry, h, deg in lumps:
        c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); u = ((X - cx) * c + (Y - cy) * s) / rx; v = (-(X - cx) * s + (Y - cy) * c) / ry; acc = acc + (h * np.sqrt(np.clip(1 - u * u - v * v, 0, 1))) ** 4
    return nd.gaussian_filter(acc ** .25, 17)
def light(z, L=(-.34, -.80, .50)):
    gy, gx = np.gradient(z); n = np.dstack([-gx, -gy, np.full(z.shape, .85)]); n /= np.linalg.norm(n, axis=2, keepdims=True); L = np.array(L) / np.linalg.norm(L); return np.clip(n @ L, 0, 1)
def furry(sh, pts, long=30, every=7, lean=(-.35, .94), wide=8):
    """an edge that ends in fur: tufts along pts, lying the way his coat lies"""
    c = curve(pts, 40, False); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; m = np.zeros(sh, np.uint8)
    for t in np.arange(0, seg[-1], every):
        i = min(np.searchsorted(seg, t), len(c) - 2); p = c[i]; tg = c[i + 1] - c[i]; tg = tg / max(1e-6, np.hypot(*tg)); n = np.array((-tg[1], tg[0])); k = long * (.35 + .75 * rng.random() ** 1.6) * (.75 + .45 * math.sin(t / 31)); dirn = np.array(lean) * .95 + n * rng.uniform(.12, .5); tip = p + dirn * k; b = tg * wide * rng.uniform(.7, 1.2)
        cv2.fillPoly(m, [np.int32(np.round(np.array([p - b - n * 5, (p + tip) / 2 - b * .35 + n * 1.5, tip, (p + tip) / 2 + b * .5, p + b - n * 5]) * 16))], 255, cv2.LINE_AA, 4)
    return m / 255.
def body(sh, outline, lumps, rear, front, R=170., ink=8.5, tex=1., till=None):
    """outline, masses, the saddle between its rear and its front edge (both from the back down)"""
    m = area(sh, outline, 1.); z = relief(m, lumps, R); l = light(z); Y, X = grid(sh); k = .70 + .42 * l
    k = k + .05 * (nd.gaussian_filter(rng.standard_normal(sh), (3, 16)) / .06).clip(-1, 1) * .35 * tex       # the brush
    g = FUR * k[..., None] * (1 + (1 - l)[..., None] * np.array((-.04, -.03, .05)))
    s = area(sh, list(map(tuple, curve(rear, 20, False))) + list(map(tuple, curve(front, 20, False)))[::-1], .8, False)
    s = np.maximum(s, furry(sh, front[::-1], lean=(.45, .89))); s = np.maximum(s, furry(sh, rear[:till], lean=(-.45, .89))); s = nd.gaussian_filter(s, .9)
    kw = np.clip(.78 + .29 * l, 0, 1.04); w = WHITE * kw[..., None] * (1 + (1 - kw)[..., None] * np.array((-.16, -.14, .10))); c = g * (1 - s[..., None]) + w * s[..., None]
    d = nd.distance_transform_edt(m > .5); c = lay(c, INK, np.clip((ink - d) / 2, 0, 1) * (m > .02)); return np.dstack([np.clip(c, 0, 255), m * 255]), s, l
def lines(o, sh, qs, wide=7, how=1., col=INK):
    a = o[..., 3] / 255
    for q in qs: s = stroke(sh, q, wide, 1.); o[..., :3] = lay(o[..., :3], col, s * how * a)
    return o
def soften(o, sh, q, wide, soft, by): s = stroke(sh, q, wide, soft); o[..., :3] *= (1 - by * np.clip(s, 0, 1))[..., None]; return o
def eye_paint(c, a, eye):
    c, a = head_paint(c, a, 'shut' if eye != 'open' else 'open')
    if eye == 'half':                                    # one eye, half open, looking up at who stands there; the lid heavy on it
        fur = FUR * 1.02; e = area(SH, Q([(730, 96), (790, 78), (850, 98), (856, 172), (842, 208), (770, 214), (726, 190)]), 6); c = lay(c, fur, e)
        ball = area(SH, Q([(752, 146), (764, 126), (790, 120), (816, 126), (830, 146), (822, 172), (792, 184), (762, 174)]), 1.); c = lay(c, (246, 247, 250), ball); c = lay(c, INK, area(SH, Q([(782, 122), (806, 118), (824, 132), (824, 154), (806, 166), (786, 158), (776, 140)]), 1.) * ball); c = lay(c, (250, 251, 254), area(SH, Q([(806, 138), (814, 136), (818, 143), (812, 149), (805, 146)]), .8))
        c = lay(c, INK, stroke(SH, Q([(750, 150), (756, 174), (790, 187), (822, 176), (832, 150)]), 6)); lid = area(SH, Q([(744, 142), (752, 110), (790, 94), (828, 108), (840, 136), (816, 133), (790, 134), (766, 140)]), 1.2); c = lay(c, fur * 1.07, lid); c = lay(c, INK, stroke(SH, Q([(740, 148), (764, 140), (792, 134), (818, 133), (842, 140)]), 11))
    return c, a
UP = [(880, 70), (946, 70), (992, 58), (1026, 24), (1044, -16), (1078, -40), (1116, -34), (1136, -2), (1130, 50), (1106, 116), (1064, 186), (1010, 240), (930, 270), (880, 220)]; UPF = ([Q([(1040, 24), (1074, 46), (1116, 50)]), Q([(1016, 62), (1052, 94), (1094, 104)]), Q([(988, 98), (1022, 134), (1062, 150)])], [Q([(1094, -20), (1106, -8), (1120, -8)])])
IN = [(880, 78), (946, 82), (1004, 104), (1044, 152), (1062, 214), (1058, 276), (1030, 326), (984, 350), (944, 340), (934, 312), (956, 296), (980, 280), (984, 262), (930, 262), (880, 220)]; INF = ([Q([(998, 156), (1026, 170), (1050, 164)]), Q([(1000, 208), (1032, 222), (1060, 216)]), Q([(994, 262), (1024, 282), (1050, 282)])], [Q([(950, 322), (956, 332), (966, 336)])])
def features(eye, face):
    """his face in World 2's drawing: which eye, which trunk, which mouth"""
    c, a = eye_paint(tint(P, GRAY), al.copy(), 'shut' if eye == 'glad' else eye); no = np.zeros(SH)
    if eye == 'glad': e = area(SH, Q([(726, 100), (790, 84), (846, 104), (850, 176), (838, 204), (770, 212), (722, 186)]), 5); c = lay(c, FUR * 1.02, e); c = lay(c, INK, stroke(SH, Q([(742, 172), (762, 140), (792, 130), (820, 142), (836, 172)]), 11))
    if face in ('full', 'lick'): e = area(SH, Q([(812, 216), (880, 214), (966, 280), (970, 330), (900, 340), (820, 300)]), 6); c = lay(c, FUR * .99, e)
    pts, folds = {'up': (UP, UPF), 'full': (IN, INF)}.get(face, (TRUNK, FOLDS))
    if face == 'lick':                                   # the tongue, out of the corner of his smile and up round the end of his nose
        c = lay(c, INK, stroke(SH, Q([(836, 240), (858, 276), (900, 306), (944, 312)]), 8))
    c, a = trunk(c, a, Q(pts), *folds); m = area(SH, Q(pts), 1.)
    return c, a, m
def tongue(c, a, m):
    """out of the corner of his smile, and up round the end of his nose"""
    q = Q([(930, 302), (960, 298), (992, 318), (1024, 344), (1056, 352), (1082, 338), (1094, 308), (1114, 300), (1126, 322), (1114, 362), (1078, 390), (1030, 388), (984, 366), (944, 336)]); g = area(SH, q, 1.); d = nd.distance_transform_edt(g > .5); pink = np.array((236, 122, 138.)) * np.clip(1.06 - .25 * np.clip((yy - PAD - 330) / 60, 0, 1), 0, 1.1)[..., None]; j = stroke(SH, Q([(716, 372), (770, 390), (826, 388), (880, 374), (912, 370)]), 9, 1.); c = lay(c, INK, j); a = np.maximum(a, j); m = np.maximum(m, np.maximum(j, area(SH, Q([(716, 330), (724, 372), (770, 386), (826, 384), (880, 370), (900, 330)]), 2.))); a = np.maximum(a, m * (yy < PAD + 384)); c = lay(c, pink, g); c = lay(c, np.array((186, 78, 102)), stroke(SH, Q([(956, 316), (1000, 346), (1046, 368), (1086, 356), (1104, 326)]), 6, 1.2)); c = lay(c, INK, np.clip((7.5 - d) / 2, 0, 1) * (g > .02)); return c, np.maximum(a, g), np.maximum(m, g)
def cheek(c):
    """full: a round cheek, a small shut smile, and the juice of the mango"""
    z = np.sqrt(np.clip(1 - ((xx - PAD - 862) / 96) ** 2 - ((yy - PAD - 292) / 80) ** 2, 0, 1)); gy, gx = np.gradient(nd.gaussian_filter(z * 60, 14)); c = c * (1 + np.clip(gx * .34 + gy * .80, -.5, .5) * .34)[..., None]
    c = lay(c, INK, stroke(SH, Q([(772, 318), (764, 284), (782, 248)]), 7, 1.)); c = lay(c, INK, stroke(SH, Q([(874, 312), (900, 334), (934, 332)]), 9))
    for x, y, w in ((916, 356, 11), (892, 350, 7)): c = lay(c, (250, 168, 58), area(SH, Q([(x + w * math.cos(t), y + w * math.sin(t)) for t in np.linspace(0, 6.28, 8, endpoint=False)]), .9))
    return c
def head(sh, at, deg, k, eye='shut', about=(850, 372), whole=False, face='smile', flip=False):
    hc, ha, extra = features(eye, face)
    hm = area(SH, Q([(640, 210), (598, 120), (600, 10), (700, -20), (850, -14), (1120, 60), (1130, 380), (960, 400), (880, 386), (800, 402), (720, 380), (664, 300)]), 1.2); soft = np.clip((xx - PAD - 652 + (yy - PAD - 200) * .10) / 90, 0, 1); ear = area(SH, Q([(602, 72), (614, 34), (650, 15), (692, 26), (712, 54), (700, 100), (684, 122), (650, 124), (614, 106)]), 1.5); low = np.clip((PAD + 392 - yy) / 40, 0, 1) + np.clip((xx - PAD - 850) / 90, 0, 1)
    # one even light over his face: the patches the muzzle's taking-off left are divided out, his lines stay
    lum = hc @ LUM; solid = (ha > .6) & (lum > 78) & (lum < 175); wgt = nd.gaussian_filter(solid.astype(float), 13) + 1e-4; low_ = np.stack([nd.gaussian_filter(hc[..., i] * solid, 13) for i in range(3)], -1) / wgt[..., None]
    fm = area(SH, Q([(560, 90), (640, 130), (720, 60), (860, 30), (1000, 90), (1100, 160), (1100, 360), (560, 400)]), 30); lit = FUR * (np.clip(1.13 - .26 * np.clip((yy - PAD - 40) / 340, 0, 1) - .10 * np.clip((xx - PAD - 900) / 200, 0, 1) * np.clip((yy - PAD - 120) / 150, 0, 1), .7, 1.2))[..., None]
    k_ = (np.clip(wgt / .5, 0, 1) * fm * (lum < 175))[..., None]; det = np.clip(hc / np.maximum(low_, 20), 0, 1.06); hc = hc * (1 - k_) + lit * det * k_
    if face == 'full': hc = cheek(hc)
    if face == 'lick': hc, ha, extra = tongue(hc, ha, extra)
    n = area(SH, Q([(676, 330), (730, 372), (800, 380), (860, 372), (866, 420), (700, 440), (640, 380)]), 9); hc = lay(hc, FUR * .80, n * .9); b_ = area(SH, Q([(828, 344), (900, 338), (916, 366), (880, 392), (828, 396)]), 9); hc = lay(hc, FUR * .86, b_); ha = np.maximum(ha, b_ * (yy < PAD + 384)); hc = lay(hc, INK, stroke(SH, Q([(872, 375), (912, 370), (950, 354)]), 9, .9)); hm = hm * (1 - area(SH, Q([(866, 384), (912, 378), (952, 363), (1010, 320), (1020, 440), (866, 440)]), 1.2, False))
    hm = np.maximum(hm, extra); pt = lambda a: place(np.dstack([hc, a * 255]), sh[::-1], Q([about])[0], at, deg, k, flip=flip); h = pt(ha * hm * np.clip(np.maximum(soft, ear), 0, 1) * np.clip(np.maximum(low, extra), 0, 1))
    return (h, pt(ha * hm)[..., 3] / 255) if whole else h
def wear(o, h, full, l, by=.34, soft=14, to=(16, 2)):
    """the head on the body: no line of the body's shows through where the two melt together"""
    k = nd.gaussian_filter(nd.binary_erosion(full > .5, iterations=7).astype(float), 3) * (o[..., 3] / 255); lum = o[..., :3] @ LUM; k = k * np.clip((86 - lum) / 24, 0, 1); k = np.clip(nd.gaussian_filter(k, 1.5) * 1.6, 0, 1)
    o[..., :3] = lay(o[..., :3], FUR[None, None] * (.70 + .42 * l)[..., None], k); return over(cast(o, h, by, soft, to), h)
def cast(o, a, by=.34, soft=14, to=(16, 2)): o[..., :3] *= (1 - by * nd.shift(nd.gaussian_filter(a[..., 3] / 255, soft), to, order=0))[..., None]; return o
def foot(sh, to, k=1., deg=0):
    """his hind foot alone, World 2's sad one's"""
    S_ = np.pad(up(1656, 1552, 179, 220), ((0, 40), (40, 0), (0, 0))); hs = S_.shape[:2]; m = area(hs, [(250, 800), (330, 806), (372, 812), (384, 846), (344, 872), (240, 872), (170, 850)], 1.2); X = np.mgrid[0:hs[0], 0:hs[1]][1]; return place(np.dstack([tint(S_, GRAY), S_[..., 3] * m * np.clip((X - 190) / 60, 0, 1)]), sh[::-1], (384, 868), to, deg, k)
def paw(sh, to, k=.98, deg=-2): return place(np.dstack([tint(P, GRAY), P[..., 3] * area(SH, Q([(700, 424), (762, 388), (884, 448), (960, 462), (1006, 520), (990, 562), (936, 560), (886, 534), (780, 538), (680, 512)]), 1.2) * np.clip((xx - PAD - 690) / 60, 0, 1)]), sh[::-1], Q([(990, 545)])[0], to, deg, k)
def ball():
    """rolled up in his sleep: his brow and his trunk are the ball's own round, his nose at his foot. Without light, 600 x 600, turned about its middle; ball_light() goes over it"""
    N = 760; sh = (N, N); C = N / 2; C_ = (380, 380); R = 262; Y, X = grid(sh); T = np.linspace(0, 2 * math.pi, 28, endpoint=False)
    ring = [(C + R * (1 + .018 * math.sin(2 * t + 1) + .008 * math.sin(5 * t)) * math.cos(t), C + R * (1 + .018 * math.sin(2 * t + 1) + .008 * math.sin(5 * t)) * math.sin(t)) for t in T]
    at = lambda q: [(C + x, C + y) for x, y in q]
    rear = at([(-350, -200), (-262, -140), (-214, -64), (-196, 16), (-184, 80), (-150, 134), (-84, 168)]); front = at([(24, -330), (26, -220), (-4, -130), (-54, -50), (-76, 30), (-74, 110), (-56, 178)])
    o, s, _l = body(sh, ring, [], rear, front, R=262., till=-3); m = area(sh, ring, 1.); l = light(relief(m, [], 262.)); f0 = .70 + .42 * l; o[..., :3] /= np.maximum(f0, .5)[..., None]
    o = lines(o, sh, [at([(-214, 60), (-178, 124), (-120, 176), (-60, 200)])], 7); o = lines(o, sh, [at(q) for q in ([(-226, -110), (-212, -92), (-206, -72)], [(150, -190), (156, -168), (170, -150)])], 6, .8)
    q = np.array([(800, 36), (860, 44), (946, 82), (1008, 104), (1054, 152), (1076, 220), (1086, 290)], float); c_ = np.linalg.lstsq(np.c_[2 * q, np.ones(len(q))], (q ** 2).sum(1), rcond=None)[0]; r_ = math.sqrt(c_[2] + c_[0] ** 2 + c_[1] ** 2)
    k = .80; deg = 66; rad = math.radians(24); h, f = head(sh, (C + (R + 9 - r_ * k) * math.cos(rad), C + (R + 9 - r_ * k) * math.sin(rad)), deg, k, 'shut', about=(c_[0], c_[1]), whole=True)
    o = wear(o, h, f, np.ones(sh) * .62, .30, 12, (4, -10)); o = over(o, foot(sh, (C + 14, C + 240), 1.0, 14))
    o = o[C_[1] - 300:C_[1] + 300, C_[0] - 300:C_[0] + 300]; o[..., :3] = np.clip(o[..., :3] * .97, 0, 255); return o
def ball_light():
    """what lies on the ball and does not turn with it: the light above left, the shade below, plain over"""
    Y, X = (grid((600, 600)) - 299.5) / 293; r2 = X * X + Y * Y; Z = np.sqrt(np.clip(1 - r2, 0, 1)); l = np.clip((X * -.34 + Y * -.80 + Z * .62) / 1.07, 0, 1); f = np.clip((.78 - l) / .78, 0, 1); up_ = np.clip((l - .78) / .22, 0, 1)
    edge = np.clip((263 - np.sqrt(r2) * 293) / 8, 0, 1); a = np.maximum(f * .50, up_ * .16) * edge; return np.dstack([np.where((up_ > 0)[..., None], np.array((236, 240, 255.)), np.array((20, 18, 58.))), a * 255])
G = 604
def asleep(eye='shut'):
    sh = (720, 1280)
    out_ = [(250, G + 3), (150, G + 2), (74, 588), (34, 530), (30, 462), (56, 396), (64, 340), (84, 262), (126, 196), (190, 160), (280, 150), (370, 155), (450, 161), (560, 160), (660, 153), (750, 148), (824, 155), (880, 186), (920, 250), (944, 340), (958, 440), (962, 530), (930, G - 6), (860, G + 4), (720, G + 13), (560, G + 16), (420, G + 10)]
    lumps = [(200, 440, 184, 200, 184, 14), (540, 470, 280, 190, 168, 0), (810, 360, 150, 240, 172, -12)]
    rear = [(316, 130), (344, 186), (392, 256), (420, 340), (424, 430), (408, 520), (396, 650)]; front = [(596, 130), (632, 190), (660, 280), (668, 380), (654, 480), (630, 560), (612, 650)]
    o, s, l = body(sh, out_, lumps, rear, front)
    # the dip before his haunch, his thigh's round, the shoulder, the belly's fold on the ground
    o = soften(o, sh, [(330, 210), (396, 306), (412, 420), (384, 540)], 50, 17, .30); o = soften(o, sh, [(748, 220), (716, 330), (726, 440), (770, 540)], 44, 20, .26); o = soften(o, sh, [(430, G - 14), (560, G + 2), (740, G - 8)], 34, 9, .24); o = soften(o, sh, [(60, 392), (110, 372), (170, 380)], 26, 12, .22)
    o = lines(o, sh, [[(250, 232), (320, 270), (366, 340), (380, 420), (366, 500), (338, 544)], [(744, 300), (722, 360), (722, 430), (742, 486)], [(446, 572), (520, 592), (610, 592), (690, 574)], [(58, 394), (84, 384), (112, 386)]], 7)
    o = lines(o, sh, [[(150, 182), (164, 202), (184, 214)], [(184, 168), (196, 186), (214, 196)], [(838, 166), (846, 188), (864, 206)], [(64, 560), (84, 574), (108, 578)]], 6, .8)
    o = over(o, foot(sh, (438, G + 6), 1.12)); o = over(o, paw(sh, (1168, G + 2)))
    h, f = head(sh, (980, G - 42), 9, .90, eye, whole=True); return wear(o, h, f, l)
def curling():
    """on his way in, and on his way out again (turned round): his back goes up, his head comes under"""
    sh = (740, 1100)
    out_ = [(260, G + 3), (150, G + 2), (80, 584), (50, 520), (54, 440), (80, 350), (126, 262), (200, 180), (300, 124), (420, 98), (550, 102), (670, 138), (770, 204), (840, 300), (868, 420), (846, 530), (770, G), (600, G + 12), (420, G + 10)]
    lumps = [(215, 440, 180, 200, 190, 20), (480, 400, 270, 260, 190, 0), (700, 330, 160, 220, 178, -30)]
    rear = [(250, 70), (300, 150), (362, 240), (396, 330), (400, 420), (384, 510), (370, 650)]; front = [(570, 60), (612, 150), (636, 250), (630, 350), (600, 450), (560, 540), (530, 650)]
    o, s, l = body(sh, out_, lumps, rear, front)
    o = soften(o, sh, [(300, 220), (376, 320), (392, 430), (368, 540)], 48, 17, .28); o = lines(o, sh, [[(236, 256), (304, 290), (350, 356), (364, 430), (350, 504), (322, 546)], [(420, 572), (490, 592), (570, 588)]], 7)
    o = lines(o, sh, [[(138, 250), (156, 264), (178, 270)], [(178, 206), (194, 222), (214, 230)], [(712, 172), (716, 194), (732, 214)]], 6, .8)
    o = over(o, foot(sh, (430, G + 6), 1.12)); h, f = head(sh, (742, 500), 36, .84, 'shut', about=(850, 330), whole=True); return wear(o, h, f, l, .32, 14, (10, -10))
BO = (90, 60)                                            # World 2's drawing in the swimmer's bigger picture
def furred():
    """the swimmer, and his saddle's two edges end in fur as the sleeper's do"""
    global rng; rng = np.random.default_rng(4)
    e1 = [(238, 250), (226, 330), (222, 420), (228, 500), (244, 590)]; e2 = [(664, 200), (664, 260), (646, 350), (622, 410), (604, 460), (598, 520), (592, 590)]
    return swims(nd.gaussian_filter(np.maximum(furry(SH, Q(e1), 32, 7, (-.45, .89), 8), furry(SH, Q(e2[::-1]), 32, 7, (.45, .89), 8)), .9))
def swimmer(nearleg=0, farleg=0, neararm=0, fararm=0, pose=None):
    """awake, in the dream: World 2's own swimmer, his four legs cut free, his head as it is or another (pose)"""
    sh = (H + 160, W + 200); sz = sh[::-1]; col = furred(); c, a = col[..., :3], col[..., 3] / 255
    put = lambda i, piv=(0, 0), deg=0.: place(i, sz, Q([piv])[0], (PAD + piv[0] + BO[0], PAD + piv[1] + BO[1]), deg)
    cut = lambda poly, fade: np.dstack([c, a * area(SH, Q(poly), 1.2) * fade * 255]); fx = lambda x0, x1: np.clip((xx - PAD - x0) / (x1 - x0), 0, 1)
    fl = cut([(10, 340), (120, 338), (200, 352), (196, 420), (150, 452), (108, 424), (10, 432)], 1.); nl = cut([(-10, 440), (100, 440), (170, 462), (190, 520), (120, 540), (104, 524), (-10, 560)], 1 - fx(110, 180))
    na = cut([(740, 372), (766, 366), (884, 436), (960, 458), (1006, 510), (990, 560), (936, 562), (886, 534), (780, 540), (700, 534), (680, 480)], np.clip(fx(716, 800), 0, 1)); fa = cut([(846, 400), (872, 380), (960, 392), (1080, 420), (1080, 492), (1040, 494), (1006, 480), (975, 465), (930, 448), (880, 438)], 1.)
    # his body without them: chest and rump drawn round
    body_ = area(SH, Q([(186, 356), (166, 408), (134, 456), (118, 498), (140, 542), (196, 600), (330, 612), (480, 630), (620, 616), (722, 556), (800, 512), (846, 462), (862, 410), (868, 380), (960, 360), (1130, 380), (1130, -20), (560, -30), (560, 190), (300, 190), (180, 300)]), 1., False)
    bc = c.copy(); fill = area(SH, Q([(700, 388), (760, 366), (880, 372), (880, 450), (820, 520), (700, 545), (660, 500)]), 8); bc = lay(bc, FUR * .84, fill); ba = np.maximum(a, area(SH, Q([(700, 380), (866, 378), (862, 420), (842, 468), (796, 512), (720, 546), (640, 560), (640, 420)]), 1.)) * body_
    ln = np.maximum(stroke(SH, Q([(868, 384), (864, 416), (844, 464), (798, 510), (722, 548), (640, 574)]), 10, 1.), stroke(SH, Q([(188, 352), (168, 408), (138, 456), (122, 498), (144, 540)]), 9, 1.)); bc = lay(bc, INK, ln); ba = np.maximum(ba, ln)
    if pose:                                              # without his head too: a round neck to set another one on
        off = area(SH, Q([(606, 214), (590, 207), (548, 204), (536, 150), (536, -40), (1140, -40), (1140, 384), (872, 384), (800, 360), (720, 260), (680, 190)]), 1.); neck = area(SH, Q([(618, 214), (636, 178), (680, 130), (750, 110), (830, 170), (866, 270), (870, 384), (760, 440), (640, 420)]), 1.); neck = np.maximum(neck, area(SH, Q([(584, 209), (640, 174), (690, 250), (600, 240)]), 1., False)); ba = ba * (1 - off); wm = nd.gaussian_filter((neck > .5) * off, 3); bc = lay(bc, FUR, np.maximum(wm, neck * fx(640, 690))); ba = np.maximum(ba, neck); nk = stroke(SH, Q([(556, 216), (612, 190), (664, 142), (706, 118)]), 9, 1., False); nk = np.maximum(nk, stroke(SH, Q([(866, 300), (869, 340), (868, 390)]), 9, 1., False)); bc = lay(bc, INK, nk); ba = np.maximum(ba, nk)
    o = put(fa, (872, 420), fararm); o = over(o, put(fl, (186, 396), farleg)); o = over(o, put(np.dstack([bc, ba * 255])))
    if pose and pose[4]: nb = [(PAD + x + BO[0], PAD + y + BO[1]) for x, y in ((842, 110), (872, 180), (884, 260), (880, 340), (866, 400))]; tgt = area(sh, [(PAD + x + BO[0], PAD + y + BO[1]) for x, y in ((700, 120), (842, 110), (872, 180), (884, 260), (880, 340), (866, 400), (760, 430), (690, 300))], 1.); o = over(np.dstack([np.broadcast_to(FUR * .95, (*sh, 3)), tgt * 255]), o); o[..., :3] = lay(o[..., :3], FUR * .95, nd.gaussian_filter((tgt > .5) * 1., 5) * (np.mgrid[0:sh[0], 0:sh[1]][1] > PAD + 700 + BO[0]) * np.clip((PAD + 400 + BO[1] - np.mgrid[0:sh[0], 0:sh[1]][0]) / 90, 0, 1)); k_ = stroke(sh, nb, 9, 1., False); o = over(o, np.dstack([np.broadcast_to(INK, (*sh, 3)), k_ * 255]))
    if pose:
        eye, face, deg, at, flip = pose; h, f = head(sh, (PAD + at[0] + BO[0], PAD + at[1] + BO[1]), deg, 1., eye, about=(740, 230), whole=True, face=face, flip=flip); o = over(np.dstack([np.broadcast_to(FUR * 1.02, (*sh, 3)), nd.gaussian_filter((nd.binary_erosion(f > .5, iterations=8) & (np.mgrid[0:sh[0], 0:sh[1]][1] > PAD + 612 + BO[0])).astype(float), 1) * 255]), o); o = wear(o, h, f, np.ones(sh) * .75, .0, 10, (8, 0))
    o = over(o, put(nl, (150, 490), nearleg)); return over(o, put(na, (730, 470), neararm))
STEPS = [(0, 0, 0, 0), (16, -14, 20, -12), (4, 12, 34, 8), (-14, 18, 10, 20)]
AWAKE = (276, 124, 1384, 940)                            # one box for every picture of him awake: they lie on each other, x0 y0 x1 y1
def save(a, n):
    if n.startswith(('swims', 'nose', 'eats', 'licks')): k = a.copy(); a = a[AWAKE[1]:AWAKE[3], AWAKE[0]:AWAKE[2]]; assert (k[..., 3] > 12).sum() == (a[..., 3] > 12).sum(), n; ys, xs = np.where(a[..., 3] > -1)
    else: ys, xs = np.where(a[..., 3] > (12 if 'ball' not in n else -1))
    Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).save(f'{out}/{n}.png')
if __name__ == '__main__':
    A = [('asleep', asleep), ('one-eye', lambda: asleep('half')), ('curling', curling), ('ball', ball), ('ball-light', ball_light)] + [(f'swims-{i + 1}', lambda t=t: swimmer(*t)) for i, t in enumerate(STEPS)] + [('nose-up', lambda: swimmer(8, -6, 24, 4, ('open', 'up', -16, (740, 230), False))), ('eats', lambda: swimmer(6, 4, 10, -4, ('glad', 'full', 0, (740, 230), False))), ('licks', lambda: swimmer(6, 4, 16, 8, ('open', 'lick', 6, (700, 214), True)))]
    B = Image.new('RGB', (3700, 3000), (110, 96, 176)); want = sys.argv[3:]
    for k, (n, f) in enumerate(A):
        if want and not any(n.startswith(q) for q in want): continue
        save(f(), n); i = Image.open(f'{out}/{n}.png'); B.paste(i, (10 + k % 3 * 1230, 10 + k // 3 * 590), i)
    B.resize((1233, 1000), Image.LANCZOS).save(out + '/_poses.jpg', quality=92)
