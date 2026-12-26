"""9-8's THINGS (ART-W6, 12-26), $0: Pell's lamps, knots, gates, ring, seesaw, buds, cords; the cloth; and what he has mended: a crack in the wall, sewn shut.
   python3 things.py <repo> <out>     -> w9-thread.webp, things.json, things-look.png. 3 dots a px of the world, the cloth 2"""
import sys, os, json, math; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
from wood import *
INKB = np.array((13, 14, 21.)); IR0, IR1, IR2 = np.array((30, 33, 44.)), np.array((62, 68, 87.)), np.array((134, 144, 172.)); ST0, ST1, ST2 = np.array((54, 58, 76.)), np.array((104, 110, 132.)), np.array((176, 184, 206.)); TH0, TH1, TH2 = np.array((150, 138, 116.)), np.array((222, 213, 192.)), np.array((250, 245, 230.))
OLD0, OLD1, OLD2 = np.array((40, 40, 50.)), np.array((74, 74, 86.)), np.array((104, 104, 116.)); AM0, AM1, AM2 = np.array((120, 66, 26.)), np.array((236, 158, 66.)), np.array((255, 226, 150.))
def sdb(P, x0, y0, x1, y1, r): dx = np.abs(P.x - (x0 + x1) / 2) - (x1 - x0) / 2 + r; dy = np.abs(P.y - (y0 + y1) / 2) - (y1 - y0) / 2 + r; return np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - r
def shape(P, d, c0, c1, c2, y0, y1, ink=1.5, edge=1.3, light=(-.55, -.83)):
    """a solid thing by its outline `d` (px, minus inside): ink round it, dark below, its upper left edge lit"""
    P.lay(INKB, np.clip((ink - d) * P.Z / 2 + .5, 0, 1)); gy, gx = np.gradient(nd.gaussian_filter(d, 2.)); n = np.hypot(gx, gy) + 1e-6; f = (gx * light[0] + gy * light[1]) / n; t = np.clip((P.y - y0) / max(1, y1 - y0), 0, 1)[..., None]
    c = c1 + (c0 - c1) * t; e = np.exp(-((d + edge) / edge) ** 2) * np.clip(f, 0, 1); lo = np.exp(-((d + edge) / (edge * 1.3)) ** 2) * np.clip(-f, 0, 1); c = c + (c2 - c) * e[..., None] * .85; c = c * (1 - .42 * lo[..., None]); P.lay(c, np.clip(-d * P.Z / 2 + .5, 0, 1))
def bar(P, a, b, w, c0=IR0, c1=IR1, c2=IR2, ink=1.4):
    (ax, ay), (bx, by) = a, b; l = math.hypot(bx - ax, by - ay) + 1e-6; ux, uy = (bx - ax) / l, (by - ay) / l; t = np.clip((P.x - ax) * ux + (P.y - ay) * uy, 0, l); s = (P.x - ax) * -uy + (P.y - ay) * ux; d = np.hypot(P.x - ax - ux * t, P.y - ay - uy * t) - w / 2; q = s / (w / 2) * (1 if -uy * -.55 + ux * -.83 > 0 else -1)
    P.lay(INKB, np.clip((ink - d) * P.Z / 2 + .5, 0, 1)); c = c0 + (c1 - c0) * np.clip(.7 + .5 * q, 0, 1)[..., None]; c = c + (c2 - c) * np.exp(-((q - .45) / .28) ** 2)[..., None] * .75; P.lay(c, np.clip(-d * P.Z / 2 + .5, 0, 1))
def thread(P, pts, w=2.6, c0=TH0, c1=TH1, c2=TH2, ink=1.1, seed=0, n=0, twist=3.1):
    """a thread through pts: round, twisted, its ink thin"""
    q = smooth(pts, n or max(60, int(sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])) * 2.2))); r = w / 2 + ink + 1; Z = P.Z; x0, y0 = [max(0, int((q[:, i].min() - r) * Z)) for i in (0, 1)]; x1, y1 = [int((q[:, i].max() + r) * Z) + 1 for i in (0, 1)]; s = np.s_[y0:y1, x0:x1]; X, Y = P.x[s], P.y[s]
    best = np.full(X.shape, 1e9); i = np.zeros(X.shape, int)
    for k in range(len(q)): e = (X - q[k, 0]) ** 2 + (Y - q[k, 1]) ** 2; m = e < best; best[m] = e[m]; i[m] = k
    d = np.sqrt(best) - w / 2; g = np.gradient(q[:, :2], axis=0); g /= np.hypot(*g.T)[:, None] + 1e-9; along = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))][i]; ac = ((X - q[i, 0]) * -g[i, 1] + (Y - q[i, 1]) * g[i, 0]) / (w / 2); up = np.where(-g[i, 1] * -.5 + g[i, 0] * -.85 > 0, ac, -ac)
    tw = .5 + .5 * np.sin((along + ac * w * .55) * 2 * math.pi / twist); c = c0 + (c1 - c0) * np.clip(.55 + .45 * up + .18 * tw, 0, 1)[..., None]; c = c + (c2 - c) * (np.clip(up * .8, 0, 1) * tw)[..., None] * .8
    full = lambda v, f=0.: (lambda z: (z.__setitem__(s, v), z)[1])(np.full(P.x.shape + v.shape[2:], f)); P.lay(INKB, full(np.clip((ink - d) * Z / 2 + .5, 0, 1) * .92)); P.lay(full(c), full(np.clip(-d * Z / 2 + .5, 0, 1)))
OUT = {}
def put(n, P, ax, ay): OUT[n] = (P.small(), ax, ay, 3)
def lamp(lit):   # its hook at 0, -22 of where it hangs: 0, 0 here is the top of the glass's frame as the game has it (13 to either side, 2 to 42)
    P = Pic(48, 66); X, Y = 24, 14; g0, g1, g2 = (AM0, AM1, AM2) if lit else (np.array((20, 22, 32.)), np.array((40, 45, 61.)), np.array((86, 98, 124.)))
    i0, i1, i2 = (IR0 * 1.0 + (22, 8, 0), IR1 + (34, 14, -10), IR2 + (70, 26, -40)) if lit else (IR0 + (14, 15, 20), IR1 + (26, 28, 34), IR2 + (40, 42, 44))   # (cold, and seen on a dark wall)
    d = np.abs(np.hypot(P.x - X, P.y - Y + 7) - 4.2) - 1.1; shape(P, d, i0, i1, i2, 2, 12, 1.2, .8)
    d = sdb(P, X - 10, Y + 5, X + 10, Y + 38, 2); shape(P, d, g0, g1, g1, Y + 5, Y + 40, 1.4); gl = np.clip(-d, 0, 1)
    if lit: P.on(AM2, gl * np.exp(-((P.x - X) / 8) ** 2 - ((P.y - Y - 28) / 13) ** 2) * .75)
    else: P.on(g2, gl * np.clip(1 - np.abs(P.x - X + 4.5 + (P.y - Y - 20) * .22) / 1.7, 0, 1) * .55); P.on(g2, gl * np.clip(1 - np.abs(P.x - X + .2 + (P.y - Y - 20) * .22) / .8, 0, 1) * .4)
    if not lit: thread(P, [(X, Y + 36), (X + .6, Y + 31), (X + 1.8, Y + 27)], 1.7, OLD0, OLD1, OLD2, .8)
    for x in (X - 11.5, X + 11.5): bar(P, (x, Y + 6), (x, Y + 38), 2.6, i0, i1, i2, 1.2)
    bar(P, (X, Y + 5), (X, Y + 13), 1.4, i0, i1, i2, .8) if not lit else None
    roof = np.maximum(np.maximum(P.y - (Y + 7), -(P.y - (Y - 3))), np.abs(P.x - X) - (4.5 + (P.y - Y + 3) * 1.02)); shape(P, roof, i0, i1, i2, Y - 3, Y + 7, 1.5)
    shape(P, sdb(P, X - 14, Y + 5.2, X + 14, Y + 8.4, 1.4), i0, i1, i2, Y + 5, Y + 9, 1.3, .9); shape(P, sdb(P, X - 14, Y + 37, X + 14, Y + 42, 1.8), i0, i1, i2, Y + 37, Y + 43, 1.4, 1.); put('lamp-lit' if lit else 'lamp', P, X, Y)
def flame():
    P = Pic(22, 36); X, B = 11, 33; q = [(0, 0), (4.6, -3), (6.2, -9), (4.6, -15), (2.4, -20), (1.2, -27), (-.6, -22), (-3.4, -17), (-6, -10), (-4.8, -3), (0, 0)]; o = smooth(q, 90)[:, :2]
    for k, c in ((1., (222, 96, 26)), (.86, (250, 158, 48)), (.64, (255, 212, 104)), (.38, (255, 246, 214))): P.lay(c, P.poly([(X + a * k, B + b * k - (1 - k) * 2.6) for a, b in o], 2.2))
    put('flame', P, X, B)
def bowl(lit):
    P = Pic(94, 40); X, Y = 47, 14; i0, i1, i2 = (IR0 + (22, 8, 0), IR1 + (34, 14, -10), IR2 + (70, 26, -40)) if lit else (IR0 + (14, 15, 20), IR1 + (26, 28, 34), IR2 + (40, 42, 44))
    for s in (-1, 1): thread(P, [(X + s * 33, Y + 1), (X + s * 24, Y - 8), (X, Y - 13)], 1.8, i0, i1, i2, .9)
    d = np.maximum(sdb(P, X - 38.5, Y - 4, X + 38.5, Y + 30, 14), P.y - (Y + 14.5 - 2.4 * ((P.x - X) / 38) ** 2)); shape(P, d, i0, i1, i2, Y - 4, Y + 15, 1.6); P.on((AM1 if lit else np.array((22, 24, 34.))), np.clip(1.2 - np.hypot((P.x - X) / 34, (P.y - Y + 1.2) / 2.7), 0, .25) * 4); shape(P, sdb(P, X - 5, Y + 13, X + 5, Y + 18, 2), i0, i1, i2, Y + 13, Y + 18, 1.3)
    for i in (-1, 0, 1): x = X + 21 * i; shape(P, sdb(P, x - 4.4, Y - 5, x + 4.4, Y + 1.5, 2), i0, i1, i2, Y - 5, Y + 2, 1.2, .9); thread(P, [(x, Y - 4), (x + .3, Y - 7), (x + 1, Y - 10)], 2.3, *((TH0, TH1, TH2) if not lit else (AM0, AM1, AM2)), .9)
    put('bowl-lit' if lit else 'bowl', P, X, Y)
def knot(mine):
    P = Pic(48, 50); X, F = 24, 46; r = np.random.default_rng(4); w = 10.6 - .9 * np.exp(-((P.y - F + 18) / 11) ** 2); d = np.maximum(np.maximum(np.abs(P.x - X) - w, -(P.y - (F - 39))), P.y - F); d = np.maximum(d, sdb(P, X - 12, F - 39, X + 12, F + 8, 6)); d = d + .35 * nd.gaussian_filter(r.normal(0, 1, d.shape), 14) * 14
    shape(P, d, ST0, ST1, ST2, F - 38, F, 1.6, 1.5); P.on(ST0 * .7, np.exp(-((P.x - X - 3.5 - .15 * (P.y - F + 30)) / .5) ** 2) * (P.y < F - 27) * .6 * (d < 0))
    c = (TH0, TH1, TH2) if mine else (OLD0, OLD1, OLD2)
    for i, (a, b) in enumerate(((-24.5, -22.6), (-20.6, -20.8), (-17.6, -15.6), (-13.8, -13.6), (-22.6, -17.2), (-15.6, -19.8))): thread(P, [(X - 11, F + a), (X - 4, F + a * .6 + b * .4 + 1.7), (X + 4, F + a * .4 + b * .6 + 1.8), (X + 11, F + b)], 3., *c, 1.)
    if mine:  # (a bow, badly made, one ear longer)
        thread(P, [(X + 3, F - 19), (X + 11, F - 27), (X + 15.5, F - 24), (X + 11, F - 19.5), (X + 3, F - 18.6)], 2.3, *c, 1.); thread(P, [(X + 2, F - 18.6), (X - 5, F - 26), (X - 9.5, F - 23), (X - 5, F - 18.6), (X + 2, F - 18)], 2.3, *c, 1.); thread(P, [(X + 3, F - 18), (X + 8, F - 13), (X + 9, F - 6), (X + 12.5, F - 2)], 2.1, *c, 1.); thread(P, [(X + 2, F - 18), (X - 1, F - 11), (X - 4, F - 7.5)], 2.1, *c, 1.); shape(P, np.hypot(P.x - X - 2.4, P.y - F + 18.6) - 2.6, *c, F - 22, F - 15, 1.)
    else: thread(P, [(X + 9, F - 14), (X + 12, F - 8), (X + 11, F - 2)], 2., *c, .9)
    put('knot-tied' if mine else 'knot', P, X, F)
def gate():
    P = Pic(34, 330); X, B = 17, 326
    for x in (-7, 0, 7): bar(P, (X + x, 0), (X + x, B - 6), 3.6)
    for y in range(28, 300, 62): shape(P, sdb(P, X - 10.6, B - y - 5.4, X + 10.6, B - y, 1.8), IR0, IR1, IR2, B - y - 6, B - y, 1.3, 1.)
    for x in (-7, 0, 7): d = np.maximum(np.abs(P.x - X - x) - np.clip((B - P.y) * .62, 0, 3.6), -(P.y - (B - 9))); shape(P, d, IR0, IR1, IR2, B - 9, B, 1.2, .9)
    shape(P, sdb(P, X - 11.4, B - 12.5, X + 11.4, B - 7.5, 1.8), IR0, IR1, IR2, B - 13, B - 7, 1.4, 1.); put('gate', P, X, B)
def ring(warm):
    P = Pic(40, 58); X, Y = 20, 36; c = (np.array((116, 62, 28.)), np.array((222, 142, 66.)), np.array((255, 224, 156.))) if warm else (IR0 + 8, IR1 + 16, IR2 + 20)
    shape(P, sdb(P, X - 5, Y - 29, X + 5, Y - 9.5, 2.4), IR0, IR1, IR2, Y - 29, Y - 9, 1.3); shape(P, np.hypot(P.x - X, P.y - Y + 24) - 1.6, IR0, IR2, IR2, Y - 26, Y - 22, .8, .6); d = np.abs(np.hypot(P.x - X, P.y - Y) - 11) - 3.4; shape(P, d, *c, Y - 15, Y + 15, 1.15, 1.2)
    a = np.arctan2(P.y - Y, P.x - X); P.on(c[0], np.clip(-d, 0, 1) * (np.sin(a * 26 + np.hypot(P.x - X, P.y - Y) * .9) > .72) * .32); put('ring-warm' if warm else 'ring', P, X, Y)
def seesaw():
    P = Pic(64, 54); X, B = 32, 50; d = np.maximum(np.abs(P.x - X) * .885 - (P.y - B + 44) * .466 - 3.2, P.y - B); d = np.maximum(d, -(P.y - B + 42)); d += .3 * nd.gaussian_filter(np.random.default_rng(2).normal(0, 1, d.shape), 12) * 12; shape(P, d, ST0 * .8, ST1 * .82, ST2 * .9, B - 42, B, 1.6, 1.5); P.on(INKB, np.exp(-((P.x - X + 6 - .5 * (P.y - B + 14)) / .5) ** 2) * (np.abs(P.y - B + 14) < 8) * .6); shape(P, np.hypot(P.x - X, P.y - B + 38) - 4.2, IR0, IR1, IR2, B - 43, B - 33, 1.3); put('wedge', P, X, B)
    W0, W1, W2 = np.array((52, 42, 44.)), np.array((104, 84, 80.)), np.array((168, 146, 134.)); P = Pic(200, 22); shape(P, sdb(P, 4, 6, 196, 15.5, 3), W0, W1, W2, 6, 16, 1.5, 1.2); r = np.random.default_rng(3)
    for y in (8.6, 10.6, 12.8): P.on(W0 * .8, np.exp(-((P.y - y - .7 * np.sin(P.x / 17 + y)) / .36) ** 2) * (np.abs(P.x - 100) < 94) * (np.sin(P.x / 9 + y * 3) > -.4) * .7)
    for x in (30, 74, 126, 170): thread(P, [(x - 1.6, 5), (x + .4, 10), (x - .6, 16.4)], 2.3, ink=.9); thread(P, [(x + 2, 5), (x + 3.6, 10), (x + 2.4, 16.4)], 2.3, ink=.9)
    put('plank', P, 100, 10.7); P = Pic(90, 24); X = 45; shape(P, sdb(P, X - 39, 4, X + 39, 15, 4), ST0, ST1 + 14, ST2 + 14, 4, 15, 1.5, 1.6); P.on(ST2 + 26, np.exp(-((P.y - 5.9) / 1.) ** 2) * (np.abs(P.x - X) < 36) * .8)
    for x in (-31, 31): shape(P, np.hypot(P.x - X - x, P.y - 9.8) - 1.7, IR0, IR1, IR2, 8, 12, .9, .7)
    put('seat', P, X, 4)
def bud():
    A0, A1, A2 = np.array((46, 40, 62.)), np.array((92, 82, 116.)), np.array((150, 142, 178.)); P = Pic(50, 74); X, Y = 25, 18; thread(P, [(X - 3, 2), (X + 1, 8), (X, 16)], 3.6, np.array((26, 40, 40.)), np.array((52, 78, 72.)), np.array((94, 126, 112.)), 1.2)
    pet = lambda cx, w, h, tip, lean: smooth([(cx, Y - 2), (cx - w, Y + h * .34), (cx - w * .72 + lean * .5, Y + h * .74), (cx + lean, Y + h), (cx + w * .72 + lean * .5, Y + h * .74), (cx + w, Y + h * .34), (cx, Y - 2)], 80)[:, :2]
    def lay(o, c0, c1, c2, y0, y1): m = P.poly(o, .1) > .5; d = np.where(m, -nd.distance_transform_edt(m), nd.distance_transform_edt(~m)) / P.Z; shape(P, d, c0, c1, c2, y0, y1, 1.4, 1.3)
    lay(pet(X - 6, 8, 40, 0, -1), A0, A1 * .86, A2 * .86, Y, Y + 42); lay(pet(X + 6, 8, 40, 0, 1), A0, A1 * .8, A2 * .8, Y, Y + 42); lay(pet(X, 8.6, 47, 0, 1.6), A0, A1, A2, Y, Y + 46)
    for s in (-1, 0, 1): lay(pet(X + s * 7, 4.4, 15 + 3 * (s == 0), 0, s * 3), np.array((26, 40, 40.)), np.array((54, 82, 74.)), np.array((98, 130, 114.)), Y - 2, Y + 16)
    put('bud', P, X, Y - 9 + 0)
    # open: a night flower seen from its side and a little from above, ten petals round a gold middle; he stands on it
    P = Pic(106, 48); X, Y = 53, 15; F0, F1, F2 = np.array((176, 84, 84.)), np.array((246, 172, 138.)), np.array((255, 236, 206.)); SQ = .27
    def petal(phi, l, w, k):
        c_, s_ = math.cos(phi), math.sin(phi); t = np.linspace(0, 1, 40); wd = w * np.sin(math.pi * np.clip(t, 0, 1) ** .72) ** .85; dip = 3.2 * (1 - (2 * t - 1) ** 2) * .9 - 1.6 * t ** 3; a = [(X + (l * q) * c_ - b * s_, Y + 5 + ((l * q) * s_ + b * c_) * SQ + d) for q, b, d in zip(t, wd, dip)]; b_ = [(X + (l * q) * c_ + b * s_, Y + 5 + ((l * q) * s_ - b * c_) * SQ + d) for q, b, d in zip(t, wd, dip)]
        m = P.poly(a + b_[::-1], .1) > .5; d = np.where(m, -nd.distance_transform_edt(m), nd.distance_transform_edt(~m)) / P.Z; r_ = np.clip(np.hypot((P.x - X) , (P.y - Y - 5) / SQ) / l, 0, 1)[..., None]; P.lay(INKB, np.clip((1.25 - d) * P.Z / 2 + .5, 0, 1)); c = F0 + (F1 - F0) * np.clip(r_ * 1.5, 0, 1); c = c + (F2 - c) * np.clip(r_ * 1.9 - .95, 0, 1) * .85; P.lay(c * k, np.clip(-d * P.Z / 2 + .5, 0, 1))
        mid = [(X + l * q * c_, Y + 5 + l * q * s_ * SQ + d) for q, d in zip(t[4:33], dip[4:33])]; P.on(F0, P.line(mid, .7) * .55)
    lay(smooth([(X - 7, Y + 11), (X - 4, Y + 20), (X, Y + 27), (X + 4, Y + 20), (X + 7, Y + 11), (X, Y + 9), (X - 7, Y + 11)], 60)[:, :2], np.array((30, 46, 42.)), np.array((66, 96, 78.)), np.array((124, 152, 118.)), Y + 10, Y + 27)
    for off, l, k in ((.31, 40, .86), (0, 47, 1.)):
        for phi in sorted([off + 2 * math.pi * q / 10 * 1. for q in range(0, 10, 1 if off == 0 else 2)], key=math.sin): petal(phi, l, 10.5, k * (.92 + .08 * math.sin(phi)))
    m_ = np.hypot((P.x - X) / 12, (P.y - Y - 4) / 4) < 1; shape(P, np.where(m_, -nd.distance_transform_edt(m_), nd.distance_transform_edt(~m_)) / P.Z, np.array((188, 104, 34.)), np.array((248, 184, 72.)), np.array((255, 244, 186.)), Y, Y + 9, .9, 1.)
    q_ = np.random.default_rng(8)
    for i in range(13): a_, r_ = q_.uniform(0, 6.28), q_.uniform(.2, .85); P.lay((255, 246, 200), np.clip(1.3 - np.hypot(P.x - X - 12 * r_ * math.cos(a_), P.y - Y - 3.4 - 4 * r_ * math.sin(a_)), 0, 1))
    put('flower', P, X, Y)
def rail():
    P = Pic(150, 22); bar(P, (-6, 6), (156, 6), 5.2)
    for x in range(12, 150, 42): shape(P, sdb(P, x - 2.6, 1.8, x + 2.6, 10.2, 1.4), IR0, IR1, IR2, 2, 10, 1.1, .8)
    put('rail', P, 0, 6); P = Pic(28, 26); shape(P, sdb(P, 9, 2, 17, 18, 3.4), IR0, IR1, IR2, 2, 18, 1.5); shape(P, np.hypot(P.x - 13, P.y - 18) - 4, IR0, IR1, IR2, 14, 22, 1.4); put('stop', P, 13, 7)
def cords():
    W0, W1, W2 = np.array((44, 36, 40.)), np.array((98, 78, 72.)), np.array((160, 136, 122.)); P = Pic(24, 40); X, F = 12, 37; shape(P, np.maximum(sdb(P, X - 4.4, F - 32, X + 4.4, F + 6, 2.6), P.y - F), W0, W1, W2, F - 32, F, 1.4)
    for y in (24, 27.2): thread(P, [(X - 5, F - y), (X, F - y + 1.6), (X + 5, F - y + .2)], 2.4, ink=.9)
    put('peg', P, X, F); P = Pic(30, 40); X, Y = 15, 14; shape(P, np.hypot(P.x - X, P.y - Y) - 9, TH0, TH1, TH2, Y - 9, Y + 11, 1.5, 1.6)
    for k in range(-3, 4): P.on(TH0 * .86, np.exp(-((np.hypot(P.x - X - k * 7.2, P.y - Y - 3) - 11) / .42) ** 2) * (np.hypot(P.x - X, P.y - Y) < 8.4) * .75)
    for i, a in enumerate((-4, -1.4, 1.2, 4)): thread(P, [(X + a * .5, Y + 8), (X + a, Y + 15), (X + a * 1.5 + .7 * math.sin(i * 2.), Y + 21 + (i % 2) * 2)], 2., ink=.9)
    put('pull', P, X, Y)
def mended():
    P = Pic(104, 76); r = np.random.default_rng(6); q = [(8, 60), (22, 52), (31, 39), (46, 41), (57, 29), (73, 31), (84, 18), (97, 15)]; Z = P.Z
    m = P.line(q, 2.6, 1.) + 0; P.lay((86, 94, 122), np.clip(P.line([(a + .7, b + 2.4) for a, b in q], 1.5, 1.), 0, 1)); P.lay((5, 6, 10), P.line(q, 3.8, 1.)); P.on((92, 98, 122), np.clip(P.line([(a + .6, b + 1.8) for a, b in q], .8), 0, 1) * (1 - m) * 0)
    s = smooth([(a, b) for a, b in q], 100)
    for i, k in enumerate(range(7, 96, 10)):
        x, y = s[k]; gx, gy = s[min(99, k + 3)] - s[k - 3]; l = math.hypot(gx, gy); nx, ny = -gy / l, gx / l; a, b = 6 + 2.2 * r.uniform(-1, 1), 6.5 + 2.6 * r.uniform(-1, 1); t = .5 * r.uniform(-1, 1); thread(P, [(x - nx * a - ny * t * 4, y - ny * a + nx * t * 4), (x, y - .8), (x + nx * b + ny * t * 4, y + ny * b - nx * t * 4)], 2.3, TH0 * .8, TH1 * .8, TH2 * .84, .9, twist=2.4)
        for e in (-a - .4, b + .4): P.lay((10, 11, 17), np.clip(1.3 - np.hypot(P.x - x - nx * e, P.y - y - ny * e), 0, 1) * .7)
    thread(P, [(94, 17), (99, 24), (95, 33), (99, 41)], 1.9, TH0 * .8, TH1 * .8, TH2 * .84, .8); put('mended', P, 52, 38)
    # a patch, sewn on the stone; and his spool on a nail, its thread hanging in loops
    P = Pic(58, 56); C0, C1, C2 = np.array((52, 58, 70.)), np.array((84, 92, 106.)), np.array((122, 130, 144.)); d = sdb(P, 9, 8, 49, 46, 3) + .9 * np.sin(P.x / 5) * .6 + .8 * np.sin(P.y / 6 + 1) * .6; shape(P, d, C0, C1, C2, 8, 48, 1.3); wv = (np.sin(P.x * 3.4) * .5 + np.sin(P.y * 3.4) * .5); P.on(C0, np.clip(-d, 0, 1) * np.clip(wv, 0, 1) * .35)
    for a, b in [((14 + 9 * i, 4.6), (13 + 9 * i + 2 * (i % 2), 12)) for i in range(4)] + [((13 + 9 * i, 42), (15 + 9 * i - 2 * (i % 2), 50)) for i in range(4)] + [((5, 15 + 9 * i), (12.6, 14 + 9 * i + 2 * (i % 2))) for i in range(4)] + [((45.4, 14 + 9 * i), (53, 15.5 + 9 * i)) for i in range(4)]: thread(P, [a, ((a[0] + b[0]) / 2 + .3, (a[1] + b[1]) / 2), b], 2.1, TH0 * .66, TH1 * .66, TH2 * .7, .85, twist=2.4)
    put('patch', P, 29, 27); P = Pic(64, 72); shape(P, sdb(P, 23, 6, 41, 10.5, 2), np.array((44, 36, 40.)), np.array((92, 74, 70.)), np.array((140, 118, 108.)), 6, 11, 1.2, .9)
    for i in range(7): thread(P, [(24.5, 13 + i * 2.6), (32, 14.4 + i * 2.6), (39.5, 13 + i * 2.6 + .4)], 2.9, TH0 * .7, TH1 * .7, TH2 * .74, .8, twist=2.4)
    shape(P, sdb(P, 23, 30, 41, 34.5, 2), np.array((44, 36, 40.)), np.array((92, 74, 70.)), np.array((140, 118, 108.)), 30, 35, 1.2, .9); thread(P, [(39, 27), (47, 36), (46, 52), (36, 60), (25, 53), (20, 42), (12, 44), (9, 55), (12, 67)], 2.1, TH0 * .7, TH1 * .7, TH2 * .74, .85); put('spool', P, 32, 8)
def cloth():
    """coarse linen, a bit crooked, hemmed by hand; 2 dots a px. Its own corner at 0, 0; the poles beside it are pieces of their own"""
    Z = 2; w, h = 264, 250; y, x = np.mgrid[0:h * Z, 0:w * Z].astype(np.float32) / Z; x -= 14; y -= 12; r = np.random.default_rng(12); no = lambda s, sx=None: (lambda q: q / q.std())(nd.gaussian_filter(r.normal(0, 1, x.shape), (s, sx or s)))
    l, rr = 1.5 * np.sin(y / 31) + .7 * np.sin(y / 11 + 1), 1.8 * np.sin(y / 37 + 2) + .6 * np.sin(y / 13); t, b = 1.4 * np.sin(x / 29) + 3.0 * np.abs(np.sin(x * math.pi / 39.4)) * 1.1, 3.4 * np.sin(x / 71 + .6) + 1.2 * np.sin(x / 17); d = np.maximum(np.maximum(l - x, x - 236 - rr), np.maximum(t - y, y - 222 - b)); c0 = np.array((214, 203, 178.))
    fold = .05 * np.sin(x / 19 + .3 * np.sin(y / 50)) * np.clip(y / 90, .2, 1) + .035 * np.sin(x / 7.3 + y / 90) + .03 * no(26, 12); c = c0 * (1 + fold)[..., None]; warp = 1 + .036 * no(7, .5) + .034 * no(.5, 6) + .03 * np.sin(x * math.pi * 1.0) * np.sin(y * math.pi * 1.0); c *= warp[..., None]; c = c * (1.05 - .16 * np.clip(y / 226, 0, 1))[..., None]; c *= (1 - .17 * np.exp(-np.clip(-d, 0, 99) / 14))[..., None]
    a = np.clip(.5 - (d - 1.3) * Z, 0, 1); ink = np.clip(.5 + d * Z, 0, 1); hem = np.exp(-((-d - 9.4) / .7) ** 2) * (d < 0); c *= (1 - .24 * hem)[..., None]; c *= (1 + .05 * ((-d < 9) & (d < 0)))[..., None]; c = c * (1 - ink[..., None]) + INKB * ink[..., None]; q = np.dstack([c, a * 255]); im = Image.fromarray(np.clip(q, 0, 255).round().astype(np.uint8), 'RGBA')
    P = Pic(1, 1); big = 3; Zs = Z * big; k = cv2.resize(q.astype(np.float32), (w * Zs, h * Zs), interpolation=cv2.INTER_LINEAR)
    def st(p0, p1, col):
        m = np.zeros((h * Zs, w * Zs), np.uint8); f = lambda p: (round((p[0] + 14) * Zs), round((p[1] + 12) * Zs)); x0, x1 = sorted((f(p0)[0], f(p1)[0])); y0, y1 = sorted((f(p0)[1], f(p1)[1])); s = np.s_[max(0, y0 - 20):y1 + 20, max(0, x0 - 20):x1 + 20]; o = (s[1].start, s[0].start)
        for wd, cc, al in ((3.4, (96, 74, 54), .75), (2.0, col, 1.)): m = np.zeros((s[0].stop - s[0].start, s[1].stop - s[1].start), np.uint8)[:k[s].shape[0], :k[s].shape[1]].copy(); cv2.line(m, (f(p0)[0] - o[0], f(p0)[1] - o[1]), (f(p1)[0] - o[0], f(p1)[1] - o[1]), 255, round(wd * Zs), cv2.LINE_AA); z = m[..., None] / 255. * al; k[s][..., :3] = k[s][..., :3] * (1 - z) + np.array(cc) * z
    red = (168, 70, 74); n = lambda: r.normal(0, .9)
    for i in range(15): X = 11 + i * 15.2 + n(); st((X, 10 + n()), (X + 7.5 + n(), 10.5 + n()), red); st((X, 211 + 3.4 * math.sin((X) / 71 + .6) + n()), (X + 7.5 + n(), 211 + 3.4 * math.sin(X / 71 + .6) + n()), red)
    for i in range(14): Y = 18 + i * 14 + n(); st((9 + n(), Y), (9.5 + n(), Y + 7 + n()), red); st((227 + n(), Y), (227 + n(), Y + 7 + n()), red)
    k = cv2.resize(k, (w * Z, h * Z), interpolation=cv2.INTER_AREA); k[..., 3] = q[..., 3]; OUT['cloth'] = (Image.fromarray(np.clip(k, 0, 255).round().astype(np.uint8), 'RGBA'), 14, 12, 2)
    W0, W1, W2 = np.array((44, 36, 40.)), np.array((94, 76, 72.)), np.array((156, 134, 122.)); P = Pic(26, 256); X, F = 13, 252; dd = np.maximum(np.abs(P.x - X - 1.1 * np.sin(P.y / 40)) - 4.2 - .5 * np.sin(P.y / 23), np.maximum(P.y - F, 8 - P.y)); shape(P, dd, W0, W1, W2, 0, 260, 1.5, 1.4)
    for i in range(9): P.on(W0 * .7, np.exp(-((P.x - X - 1.1 * np.sin(P.y / 40) - 2 * math.sin(i * 2.2)) / .4) ** 2) * (np.abs(P.y - 24 - i * 26) < 10) * .7)
    put('pole', P, X, F); P = Pic(280, 24); dd = np.maximum(np.abs(P.y - 12 - 1. * np.sin(P.x / 46)) - 3.9, np.abs(P.x - 140) - 137); shape(P, dd, W0, W1, W2, 8, 16, 1.5, 1.3)
    for x in (12, 16.5, 263.5, 268): thread(P, [(x - 1, 6.5), (x + 1, 12), (x, 17.8)], 2.8, ink=.9)
    put('yard', P, 140, 12); P = Pic(16, 26)
    thread(P, [(5, 24), (3.4, 14), (6, 5), (10, 6), (11.4, 14), (9.6, 24)], 2.2, ink=.9); put('loop', P, 8, 14)
def wayout():
    """a hole in the rock, broken by hand; behind it the hoard's light"""
    P = Pic(120, 146); X, F = 60, 140; r = np.random.default_rng(9); a = np.arctan2(P.y - F + 56, P.x - X); no = nd.gaussian_filter1d(r.normal(0, 1, 360), 5, mode='wrap') * 9 * 1.; jag = np.interp((a + math.pi) / (2 * math.pi) * 360, np.arange(360), no) * 1.5; rad = np.hypot((P.x - X) / 36, (P.y - F + 56) / 57); d = (rad - 1) * 40 - jag
    P.lay(np.array((58, 63, 84.)) * (1.12 - .3 * np.clip((P.y - 10) / 130, 0, 1))[..., None], np.clip((10 - d) / 3, 0, 1) * np.clip((F + 1 - P.y) * 3, 0, 1)); P.on(np.array((190, 132, 74.)), np.exp(-((d - 1.5) / 3.2) ** 2) * .8); P.lay(INKB, np.clip(1.2 - np.abs(d - 10), 0, 1) * np.clip((F + 1 - P.y) * 3, 0, 1) * .8)
    g = np.exp(-((P.x - X) / 30) ** 2 - ((P.y - F + 26) / 56) ** 2)[..., None]; c = np.array((150, 78, 28.)) * (1 - g) + np.array((255, 224, 138.)) * g; P.lay(c, np.clip(.5 - d * 3, 0, 1) * np.clip((F + 1 - P.y) * 3, 0, 1))
    q_ = np.random.default_rng(5); coins = sorted([(q_.normal(0, 13), -abs(q_.normal(0, 5.5))) for _ in range(46)], key=lambda c: c[1])   # (a heap of coins, seen from the side)
    for x, y in coins:
        x = max(-24, min(24, x)); y = y * (1 - (x / 30) ** 2) - 1.6; m_ = np.hypot((P.x - X - x) / 4.6, (P.y - F - y) / 2.1) < 1; w_ = (slice(max(0, int((F + y - 6) * P.Z)), int((F + 1) * P.Z)), slice(int((X + x - 9) * P.Z), int((X + x + 9) * P.Z))); mm = m_[w_]; d_ = np.full(P.x.shape, 9.); d_[w_] = np.where(mm, -nd.distance_transform_edt(mm), nd.distance_transform_edt(~mm)) / P.Z; shape(P, np.maximum(d_, P.y - F), np.array((160, 92, 28.)), np.array((240, 176, 70.)), np.array((255, 246, 190.)), F + y - 2, F + y + 2, .7, .6)
    put('way-out', P, X, F)
def fire():
    P = Pic(26, 30); X, Y = 13, 17
    for k, c in ((1., (232, 104, 30)), (.84, (252, 168, 58)), (.64, (255, 218, 118)), (.42, (255, 248, 222))): o = smooth([(0, 7), (5.4, 4.6), (7, 0), (5, -5), (2.4, -8), (.6, -13.5), (-1.4, -8), (-4.6, -5.4), (-7, 0), (-5.4, 4.6), (0, 7)], 90)[:, :2]; P.lay(c, P.poly([(X + a * k, Y + b * k + (1 - k) * 1.4) for a, b in o], 2.))
    put('spark', P, X, Y); P = Pic(14, 8); thread(P, [(2.6, 4.4), (7, 3.4), (11.4, 4.2)], 2.8, np.array((24, 84, 62.)), np.array((58, 156, 112.)), np.array((150, 214, 170.)), .7, twist=2.2); put('stitch', P, 7, 4); P = Pic(14, 8); thread(P, [(2.6, 4.4), (7, 3.4), (11.4, 4.2)], 2.8, np.array((132, 34, 78.)), np.array((214, 82, 138.)), np.array((255, 176, 204.)), .7, twist=2.2); put('stitch-rose', P, 7, 4)
def window():
    """a window in the tower's back wall, 150 x 170 of open air, its arch laid by hand; 0, 0 is the middle of its sill"""
    P = Pic(214, 230); X, B = 107, 208; r = np.random.default_rng(21); R = 75; top = B - 170; cy = top + R; inside = np.where(P.y < cy, np.hypot(P.x - X, P.y - cy) - R, np.maximum(np.abs(P.x - X) - R, P.y - B))
    def stone(m, seed, k=1.): m = m > 0; d = np.where(m, -nd.distance_transform_edt(m), nd.distance_transform_edt(~m)) / P.Z; ys = np.nonzero(m.any(1))[0] / P.Z; t = k * (1 + .09 * np.random.default_rng(seed).normal(0, 1)); shape(P, d, ST0 * t, ST1 * .86 * t, ST2 * .92 * t, ys[0], ys[-1], 1.4, 1.5)
    n = 9
    for i in range(n):  # (the arch: nine wedges, no two the same)
        a0, a1 = math.pi + math.pi * (i + .05) / n, math.pi + math.pi * (i + .95) / n; out_ = R + 19 + r.uniform(-3, 4) + (6 if i == n // 2 else 0); a = np.arctan2(P.y - cy, P.x - X); a = np.where(a > 0, a - 2 * math.pi, a) + 2 * math.pi; rr = np.hypot(P.x - X, P.y - cy); stone((a > a0) & (a < a1) & (rr > R + .5) & (rr < out_) & (P.y < cy), 40 + i)
    for s_ in (-1, 1):
        y = cy + 1.5
        while y < B - 6: h = min(r.uniform(20, 34), B - y); h = h if B - y - h > 12 else B - y; w = 18 + r.uniform(-3, 7); u = (P.x - X) * s_; stone((u > R + .5) & (u < R + w) & (P.y > y) & (P.y < y + h - 1.6), int(60 + y + s_)); y += h
    stone(np.maximum(sdb(P, X - 99, B, X + 99, B + 15, 3), 0) <= 0, 90, 1.12); P.on(np.array((206, 214, 232.)), np.exp(-((P.y - B - 2.2) / 1.1) ** 2) * (np.abs(P.x - X) < 95) * .55)
    # (the wall is thick: its depth is seen on the right and under the arch)
    deep = np.clip(1 - (-inside) / 11, 0, 1) * (inside < 0) * np.clip((P.x - X) / 40 + .15 + .6 * (P.y < cy), 0, 1); P.lay((17, 19, 29), np.clip(deep * 1.6, 0, .92)); thread(P, [(X - 60, B + 9), (X - 52, B + 15), (X - 55, B + 20)], 2.1, TH0 * .7, TH1 * .7, TH2 * .74, .85); put('window', P, X, B)
def vine():
    """two stems wound round each other, 60 px that go on over and under themselves; the green the game's own vines have, in this tower's light"""
    P = Pic(22, 60); V0, V1, V2 = np.array((56, 66, 34.)), np.array((118, 132, 58.)), np.array((190, 200, 104.)); y = P.y; w = 2 * math.pi / 30
    for front in (0, 1):
        for ph in (0, math.pi):
            cx = 11 + 3.5 * np.sin(y * w + ph); z = np.cos(y * w + ph); m = (z >= -.12) if front else (z < .12); sl = 3.5 * w * np.cos(y * w + ph); d = np.abs(P.x - cx) / np.sqrt(1 + sl * sl) - 3.; q = (P.x - cx) / 3.; P.lay(INKB, np.clip((1.2 - d) * P.Z / 2 + .5, 0, 1) * m)
            c = V0 + (V1 - V0) * np.clip(.62 - .5 * q, 0, 1)[..., None]; c = c + (V2 - c) * np.exp(-((q + .42) / .3) ** 2)[..., None] * .7; c = c * (1 - .16 * (np.sin((y + q * 2) * 2 * math.pi / 5) > .55))[..., None] * (1 if front else .74); P.lay(c, np.clip(-d * P.Z / 2 + .5, 0, 1) * m)
    put('vine', P, 11, 0)
if __name__ == '__main__':
    import time
    for f in (lambda: lamp(0), lambda: lamp(1), flame, lambda: bowl(0), lambda: bowl(1), lambda: knot(0), lambda: knot(1), gate, lambda: ring(0), lambda: ring(1), seesaw, bud, rail, cords, mended, wayout, window, fire, vine, cloth): f()
    order = sorted(OUT, key=lambda n: -OUT[n][0].height); W = 1500; x = y = rowh = 0; T, at = {}, {}
    for n in order:
        im, ax, ay, z = OUT[n]
        if x + im.width > W: x, y, rowh = 0, y + rowh + 4, 0
        at[n] = (x, y); T[n] = [x, y, im.width, im.height, -ax, -ay, im.width / z, im.height / z]; x += im.width + 4; rowh = max(rowh, im.height)
    s = Image.new('RGBA', (W, y + rowh)); [s.paste(OUT[n][0], at[n]) for n in order]; s.save(f'{out}/w9-thread.webp', quality=88, method=6); json.dump(T, open(f'{out}/things.json', 'w')); L = Image.new('RGB', s.size, (47, 51, 68)); L.paste(s, (0, 0), s); L.save(f'{out}/things-look.png'); print(s.size, len(T))
