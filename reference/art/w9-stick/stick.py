"""9-3's WALKING STICK (ART-W6, 12-27; reference/design/v2/w9-3-paint.md, A), $0, nothing generated: its wood is World 9's own tree (w9-pepper/wood.py unrolls the bark off the dawn backdrop), so the pale branch and the insect are one wood.
Second round (the lead, 12-27, 8:12 PM): grown, not built. No disc and no pin anywhere: the tail runs out into a twig with a bud, a thigh grows out of the bark, a knee is a thicker place in the twig, the neck is one more joint, thinner than the head.
   python3 stick.py <repo> <out>   -> every part as <name>.png, three dots a px of the world, and parts.json: where its own middle (hip, knee, ankle, the middle of the head) lies in the picture, in px"""
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
import wood; from wood import *
INKD = np.array((38, 25, 22.)); PALE = np.array((184, 154, 118.)); GREEN = np.array((122, 184, 72.)); done = {}
def ell(P, cx, cy, rx, ry, turn=0.): c, s = math.cos(turn), math.sin(turn); u, v = P.x - cx, P.y - cy; return (1 - np.hypot((u * c + v * s) / rx, (-u * s + v * c) / ry)) * min(rx, ry)
A = lambda d, soft=.35: np.clip(d / soft / 2 + .5, 0, 1)
ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1))
def curve(p, n=30): return [tuple(q) for q in smooth(np.array(p, float), n)]
def blob(P, pts): m = P.poly(curve(pts + pts[:1], 90)); return (nd.distance_transform_edt(m > .5) - nd.distance_transform_edt(m <= .5)) / P.Z
def stem(P, pts, base=PALE, ink=1.9, grain=1.5, ink_=(0, 0, 0, 0), fade=(0, 0), dark=1., seed=0, bite=.0):
    """a grown twig through pts (x, y, half its width), round at both ends. `ink_`: its outline is not there till so far along (px), and whole from there; the same at its far end, measured back. `fade`: so the wood itself. That way two of them become one: the lower has its round end whole, the upper lies over it with an open one"""
    q = smooth(pts, 110); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]; S1 = s[-1]; Z = P.Z; lo = np.maximum(0, np.floor((q[:, :2].min(0) - q[:, 2].max() - 4) * Z)).astype(int); hi = np.ceil((q[:, :2].max(0) + q[:, 2].max() + 4) * Z).astype(int); w = np.s_[lo[1]:hi[1], lo[0]:hi[0]]; X, Y = P.x[w], P.y[w]
    best = np.full(X.shape, -1e9, np.float32); I = np.zeros(X.shape, np.int32)
    for i, (a, b, r_) in enumerate(q): e = r_ - np.hypot(X - a, Y - b); k = e > best; best[k] = e[k]; I[k] = i
    d_ = np.gradient(q[:, :2], axis=0); d_ /= np.hypot(*d_.T)[:, None]; n = np.c_[-d_[:, 1], d_[:, 0]]; dx, dy = X - q[I, 0], Y - q[I, 1]; ac = (dx * n[I, 0] + dy * n[I, 1]) / np.maximum(q[I, 2], .5); al = s[I] + dx * d_[I, 0] + dy * d_[I, 1]
    rng = np.random.default_rng(seed); wob = nd.gaussian_filter1d(rng.normal(0, 1, 110), 3); wob = wob / (wob.std() + 1e-6) * bite; d = best + wob[I]
    g = cv2.remap(BARK, ((np.clip(ac, -1, 1) * .5 + .5) * 158).astype(np.float32), np.mod(al * 3.6 + seed * 97, len(BARK) - 1).astype(np.float32), cv2.INTER_LINEAR); lit = np.interp(ac, (-1, -.6, -.1, .5, 1), (1.04, 1.20, 1.05, .80, .60))
    c = np.clip(np.array(base) * dark * lit[..., None] + g * grain * dark, 0, 255); a0, a1, b0, b1 = ink_; ka = (ss((al - a0) / max(a1 - a0, .01)) if a1 else 1.) * (ss((S1 - al - b0) / max(b1 - b0, .01)) if b1 else 1.); kf = (ss((al + 2) / fade[0]) if fade[0] else 1.) * (ss((S1 - al + 2) / fade[1]) if fade[1] else 1.)
    full = np.zeros(P.x.shape); full[w] = A(d + ink) * ka; P.lay(INKD * (.7 + .3 * dark), full); full = np.zeros(P.x.shape); full[w] = A(d) * kf; C = np.zeros(P.x.shape + (3,)); C[w] = c; P.lay(C, full)
    for k in range(int(S1 / 9)):   # (furrows along it, short, as on the body)
        u0 = rng.uniform(.06, .82); l = rng.uniform(8, 20) / S1; v = rng.uniform(-.62, .62); t = np.linspace(u0, min(.96, u0 + l), 9); j = (t * 109).astype(int); p = q[j, :2] + n[j] * (q[j, 2] * v)[:, None]; e = P.line(p, .8); P.on((92, 64, 48), e * full * .55)
    return q
def bud(P, x, y, turn, l=15, w=4.4, light=1.): leafy(P, x, y, l, w, turn, light=light)
def closed(P, x, y, turn, l=9, w=3.2):
    """a bud not open yet: two brown scales, green at its tip"""
    c, s = math.cos(turn), math.sin(turn); f = lambda a, b: (x + a * c - b * s, y + a * s + b * c); o = [f(0, -w * .5), f(l * .35, -w), f(l * .75, -w * .55), f(l, 0), f(l * .75, w * .55), f(l * .35, w), f(0, w * .5)]; d = blob(P, o); P.lay(INKD, A(d + 1.4)); P.lay((128, 178, 78), A(d)); P.on((158, 112, 78), A(d) * P.poly([f(-1, -w - 1), f(l * .42, -w - 1), f(l * .62, 0), f(l * .42, w + 1), f(-1, w + 1)])); P.on((206, 232, 132), A(ell(P, *f(l * .66, -w * .2), l * .2, w * .22, turn)) * .7)
L, TH, OX, TOP = 380, 38, 30, 22; HIPS = (84, 196, 322)
def body():
    """380 long, its back at y 22, its belly at y 60, its tail end at x 30 of the picture: lengths of a branch, a knot where two meet; flat above and below for he stands on it and hangs from it; at the tail a twig with its bud, at the front a neck. 350 and 424 px long: the same, drawn so much shorter or longer"""
    P = Pic(L + 44, 92); X, Y = P.x - OX, P.y; r = np.random.default_rng(7); knot = [74, 146, 232, 292]; xx = X[0]; N = lambda s_: (lambda v: v / v.std())(nd.gaussian_filter1d(r.normal(0, 1, X.shape[1]), s_ * P.Z)); n1, n2 = N(6), N(5)
    swell = sum(np.exp(-((xx - k) / 9.) ** 2) for k in knot); hipb = sum(np.exp(-((xx - h) / 15.) ** 2) for h in HIPS)
    th = 35.4 - (35.4 - 11) * (1 - ss((xx + 2) / 78.)) ** 1.25 - 5.6 * ss(-xx / 15.) - 16.5 * ss((xx - 344) / 26.)
    top = 23.2 + .45 * n1 - 1.5 * swell - .9 * hipb + 3.2 * (1 - ss(xx / 46.)) - 9 * ss(-xx / 18.) + 6.4 * ss((xx - 346) / 24.); low = top + th + .8 * n2 * ss(xx / 40.) + 3.4 * swell + 1.6 * hipb - 1.4 * np.sin(xx / 47.) * ss(xx / 40.); mid = (top + low) / 2; h = (low - top) / 2; u = (Y - mid) / h; slope = np.gradient(low, xx); d = np.minimum(np.minimum(Y - top, (low - Y) / np.sqrt(1 + slope ** 2)), np.minimum(X + 13.6, 386 - X)); m = A(d)
    P.lay(INKD, A(d + 2.1)); g = cv2.remap(BARK, ((np.clip(u, -1, 1) * .5 + .5) * 158).astype(np.float32), np.mod(X * 3.3 + 300, len(BARK) - 1).astype(np.float32), cv2.INTER_LINEAR); lit = np.interp(u, (-1, -.72, -.2, .45, 1), (1.18, 1.26, 1.04, .76, .52)); tone = 1 + .035 * np.sin(xx / 39. + 1); P.lay(np.clip(PALE[None, None] * (lit * tone)[..., None] + g * 1.9, 0, 255), m)
    at = lambda x, v: float(np.interp(x, xx, mid) + np.interp(x, xx, h) * v)
    for q in range(30):   # (long furrows in its bark, as our pale branch has them)
        x0 = r.uniform(-4, L - 34); l = r.uniform(18, 74); v = r.uniform(-.72, .86); pts = [(OX + min(x0 + t * l, 372), at(min(x0 + t * l, 372), v + .07 * math.sin(t * 5 + q))) for t in np.linspace(0, 1, 12)]; w = r.uniform(.7, 1.5); P.on((96, 66, 48), P.line(pts, w) * m * r.uniform(.45, .85)); P.on((232, 202, 156), P.line([(a, b + 1.2) for a, b in pts], .7) * m * .4 * (v < .3))
    for k in knot + [352]:   # (its joints: the bark is thicker there and folded, not cut round)
        q = np.sqrt(np.clip(1 - u * u, 0, 1)); s_ = .62 if k == 352 else 1.; a = X - k - 3.2 * q * s_ - 1.5 * np.sin(Y * .42 + k) - .5 * np.sin(Y * 1.3 + k); br = np.clip(.62 + .6 * np.sin(Y * .55 + k * 1.7), .12, 1); P.on(INKD, np.exp(-(a / .95) ** 2) * m * .82 * br); P.on((238, 210, 164), np.exp(-((a + 3.4) / 2.) ** 2) * m * np.clip(.7 - u, 0, 1) * .62); P.on((70, 46, 36), np.exp(-((a - 3) / 2.6) ** 2) * m * .34); P.on((90, 62, 46), np.exp(-((a + 6.8 + .8 * np.sin(Y * .9)) / .6) ** 2) * m * .55 * (1.1 - br))
    for h_ in HIPS:   # (where a thigh grows out of it the bark is pushed aside: folds below, that run out into the grain; never a ring)
        for rr, al in ((13., .75), (17.4, .5), (21.6, .3)):
            for s_ in (-1, 1): t = np.linspace(.10, .92, 14) if s_ > 0 else np.linspace(.16, 1.04, 14); p = [(OX + h_ + s_ * rr * 1.15 * math.sin(a * 1.45), at(h_, -.10) + rr * .80 * math.cos(a * 1.45) - 1.5 * (a > .9)) for a in t]; P.on((84, 58, 44), P.line(curve(p, 24), 1.15) * m * al * (.8 if s_ > 0 else 1.))
    for x, v, w in ((40, .1, 3.4), (262, .28, 4.2)): yy = at(x, v); x_ = x + OX; P.on((92, 62, 46), A(ell(P, x_, yy, w * 1.7, w * .9)) * .45); P.on(INKD, A(ell(P, x_, yy, w * 1.05, w * .6))); P.on((120, 82, 58), A(ell(P, x_ - .4, yy - .4, w * .72, w * .34)))   # (an eye in the wood, as any branch has)
    for x0, x1 in ((100, 138), (244, 268), (330, 344)):   # (a little moss on its back, soft, low: so it passes)
        c = [(OX + x, float(np.interp(x, xx, top)) + 1.2 + r.uniform(-.4, 1.4), 4.2 * math.sin(math.pi * (x - x0 + 2) / (x1 - x0 + 4)) ** .5 * r.uniform(.75, 1.1) + .6) for x in np.arange(x0, x1, 3.4)]; e = np.max(np.stack([rr - np.hypot((P.x - a) * .62, Y - b) for a, b, rr in c]), 0) + .5 * np.sin(X * .9 + 1) * np.sin(Y * .8); P.lay((50, 70, 38), A(e + 1.)); gl = np.clip((float(np.interp((x0 + x1) / 2, xx, top)) + 3 - Y) / 7, 0, 1); P.lay(np.array((96, 126, 62.)) + np.array((56, 54, 34.)) * gl[..., None], A(e)); P.on((186, 206, 118), np.clip(np.sin(X * 3.1 + 1.7 * np.sin(Y * 2)) - .55, 0, 1) * A(e - .6) * gl)
    closed(P, OX - 12, float(np.interp(-12, xx, mid)) - .4, math.pi + .42, 13, 4.4); stem(P, [(OX + 22, at(22, .7), 2.6), (OX + 15, at(22, 1) + 5, 2.), (OX + 6, at(22, 1) + 9, 1.5)], ink=1.5, ink_=(1, 5, 0, 0), fade=(4, 0), seed=3); bud(P, OX + 7, at(22, 1) + 9, 2.75, 12, 3.6)
    return P
HX, HY = 50, 58   # (the middle of its head in its picture, 122 x 104)
def skin(P):
    hx, hy = HX, HY; l = -.45 * (P.x - hx) / 28 - .85 * (P.y - hy) / 22; g = cv2.remap(BARK, ((P.y - hy + 24) / 48 * 150).clip(0, 158).astype(np.float32), np.mod((P.x + 210) * 3.6, len(BARK) - 1).astype(np.float32), cv2.INTER_LINEAR); c = np.array((198, 163, 120.)) * (1.0 + .24 * np.clip(l, -.9, 1))[..., None] + g * 1.1; k = (np.clip(ell(P, hx + 6, hy + 10, 21, 11) / 5, 0, 1) * .55)[..., None]; return np.clip(c * (1 - k) + np.array((236, 210, 166.)) * k, 0, 255), l
HEAD = [(-25, -8), (-19, -18.5), (-3, -25), (16, -22), (28.5, -9), (30, 7), (20, 19.5), (1, 24), (-16, 19), (-25, 10)]
EYES = ((HX - 6.5, HY - 3.5, 9.6, 10.6), (HX + 15, HY - 3.8, 8.8, 10.2))
def head():
    """its head without a look: the thick end of a branch, its neck still on it (that lies over the body's own and melts into it), whites of its eyes, nothing in them yet"""
    P = Pic(122, 104); hx, hy = HX, HY; c, l = skin(P); d = blob(P, [(hx + a, hy + b) for a, b in HEAD]); n = 9.9 + 5.5 * ss((P.x - hx + 31) / 12.) - np.abs(P.y - hy - 1.2); n = np.minimum(n, 12 - (P.x - hx + 14)); dd = np.maximum(d, n); dd = nd.gaussian_filter(dd, 1.2 * P.Z) * .55 + dd * .45; kn = ss((P.x - hx + 44) / 9.); P.lay(INKD, A(dd + 2.1) * kn); u = np.clip((P.y - hy - 1.2) / 11, -1, 1); nk = PALE * np.interp(u, (-1, -.6, 0, .5, 1), (1.16, 1.22, 1.02, .78, .56))[..., None]; k = ss((P.x - hx + 33) / 13.)[..., None]; P.lay(np.clip(c * k + nk * (1 - k), 0, 255), A(dd) * kn); P.on((250, 224, 178), np.exp(-((dd - 3.2) / 1.7) ** 2) * np.clip(l, 0, 1) * .6 * k[..., 0])
    m = A(dd - .8) * kn; r = np.random.default_rng(5)
    for y0, y1, x1, w in ((-6, -15, 1, 1.2), (-2, -11, -13, 1.), (3, 1, -17, 1.1), (6.5, 12, -12, 1.1), (8, 17, -4, 1.)): P.on((104, 72, 52), P.line(curve([(hx - 38, hy + 1 + y0 * .8), (hx - 27, hy + 1 + y0), (hx + (x1 - 27) / 2, hy + (y0 + y1) / 2 + (y1 - y0) * .22), (hx + x1, hy + y1)], 20), w) * m * .7)   # (the bark of its neck runs on over its cheeks)
    for x0, al in ((-29.5, .7), (-33.5, .5)): P.on(INKD, np.exp(-((P.x - hx - x0 + .02 * (P.y - hy) ** 2 + .8 * np.sin(P.y * .9)) / .75) ** 2) * m * al)
    whites(P); return P
def whites(P, big=1.):
    for ex, ey, rx, ry in EYES: e = ell(P, ex, ey, rx * big, ry * big); P.lay(INKD, A(e + 1.6)); P.lay((252, 246, 226), A(e)); P.on((206, 190, 164), A(e) * np.clip((ey - 2 - P.y) / 7, 0, 1) * .55)
def wide(): P = Pic(122, 104); whites(P, 1.09); return P
def pupil(px, py):
    P = Pic(24, 26); x, y = 12, 13; ir = ell(P, x, y, px + 1.7, py + 1.7); P.lay((120, 78, 40), A(ir)); P.on((168, 112, 54), A(ir) * np.clip((P.y - y) / py, 0, 1) * .6); P.on((24, 15, 14), A(ell(P, x, y, px, py))); P.on((255, 255, 250), A(ell(P, x - px * .32, y - py * .42, px * .36, py * .34))); P.on((255, 255, 250), A(ell(P, x + px * .36, y + py * .40, px * .17, py * .16)) * .9); return P
def lids(kind):
    """what lies over its eyes: skin round them (so that no pupil runs out), its lids so far shut, its brows. (open: 0 shut .. 1)"""
    P = Pic(122, 104); sk, _ = skin(P); O = {'shut': (0, 0), 'peep': (.84, 0), 'open1': (.26, .26), 'open2': (.5, .5), 'open3': (.74, .74), 'open4': (1, 1), 'wide': (1, 1), 'glad': (1, 1), 'wince': (0, 0)}[kind]
    for s, (ex, ey, rx, ry) in enumerate(EYES):
        big = 1.09 if kind == 'wide' else 1.; e = ell(P, ex, ey, rx * big, ry * big); o = O[s]; P.lay(sk, ss((e + 7.5) / 3.) * (e < .6) * A(-e - 1.) * .999); P.lay(INKD, A(e + 1.6) * A(-e)); i_ = 1 if s == 0 else -1
        if o < 1:
            cut = ey - ry + 2 * ry * (1 - o) - 1.5 if o else 0; edge = cut - 2.4 * ((P.x - ex) / rx) ** 2 * (1 if o > .3 else -.4) - {'open1': 3., 'open2': 2., 'open3': .8, 'peep': 1.6}.get(kind, 0) * i_ * (P.x - ex) / rx
            if o: m = A(e + 1.7) * A(edge - P.y); P.lay(sk * (.98 - .016 * (P.y - ey + 8))[..., None], m); P.lay(INKD, np.exp(-((P.y - edge) / 1.3) ** 2) * A(e + .6)); [P.on((112, 78, 56), np.exp(-((P.y - edge + q) / .6) ** 2) * A(e - .6) * .55) for q in (3.4,) if o < .8]; P.lay(INKD, A(e + 1.6) * A(-e) * A(P.y - edge))
            else:
                P.lay(sk * (1.03 - .012 * (P.y - ey + 8))[..., None], A(e + 1.8))
                if kind == 'wince': P.lay(INKD, P.line([(ex - 7 * i_, ey - 5.6), (ex + 5.6 * i_, ey + .6), (ex - 7 * i_, ey + 5.6)], 2.7) * 1.4)
                else: t = np.linspace(-1, 1, 14); P.lay(INKD, P.line([(ex + 8.6 * q, ey + 4.8 - 3.4 * q * q + .5 * q * i_) for q in t], 2.6) * 1.4); [P.on((112, 78, 56), P.line([(ex + 6.4 * q, ey + 4.8 + b - 3. * q * q) for q in t], .9) * a) for b, a in ((-4.4, .6), (3.6, .5))]; [P.lay(INKD, P.line([(ex + q * 6.6, ey + 3.4), (ex + q * 9.8, ey + 5.6)], 1.7)) for q in (-1, 1)]
        if kind == 'glad': c_ = ey + ry * .74 - 3.4 * (1 - ((P.x - ex) / rx) ** 2); P.lay(np.array((214, 178, 132.)), A(e + .4) * A(P.y - c_, .3)); P.lay(INKD, np.exp(-((P.y - c_) / 1.1) ** 2) * A(e + .8)); P.lay(INKD, A(e + 1.6) * A(-e))
        up_, w_ = {'wide': (-15.2, 2.8), 'glad': (-14., .9), 'peep': (-13., 2.6), 'shut': (-9.4, 2.4), 'wince': (-10.4, -2.2), 'open1': (-13.4, 3.4), 'open2': (-13.8, 2.6), 'open3': (-13.8, .8), 'open4': (-14.2, .3)}[kind]; w = 6.8; q = [(ex - w * i_, ey + up_ + 1.8 + w_), (ex, ey + up_ - .8 + w_ * .1), (ex + w * i_, ey + up_ + 1.4 - w_)]; P.lay(INKD, P.line(curve(q, 16), 2.3) * 1.3)
    return P
def mouth(kind):
    P = Pic(122, 104); hx, hy = HX, HY; mx, my = hx + 8.5, hy + 12.6
    if kind == 'glad': o = blob(P, [(mx - 8, my - 1.4), (mx, my + .4), (mx + 8, my - 1.6), (mx + 5, my + 5), (mx, my + 6.6), (mx - 5, my + 5)]); [P.lay((238, 140, 104), np.clip(ell(P, hx + a, hy + 9, 7, 4.4) / 4.4, 0, 1) * .62) for a in (-15.5, 25)]; P.lay(INKD, A(o + 1.2)); P.lay((140, 58, 52), A(o)); P.on((232, 138, 122), A(ell(P, mx, my + 5.6, 4.4, 2.6)) * A(o))
    elif kind == 'o': o = ell(P, mx, my + 1.4, 4., 4.8); P.lay(INKD, A(o + 1.1)); P.lay((140, 58, 52), A(o))
    elif kind == 'smile': P.lay(INKD, P.line(curve([(mx - 6.4, my - .4), (mx - 3, my + 2.4), (mx + 2, my + 2.8), (mx + 6.8, my - 1)], 20), 2.1) * 1.3); [P.lay((238, 140, 104), np.clip(ell(P, hx + a, hy + 9, 6, 3.8) / 3.8, 0, 1) * .4) for a in (-15.5, 25)]
    elif kind == 'grit': o = blob(P, [(mx - 7, my - .4), (mx, my - 1.4), (mx + 7, my - .8), (mx + 6.6, my + 4), (mx, my + 4.4), (mx - 6.6, my + 4.2)]); P.lay(INKD, A(o + 1.2)); P.lay((250, 240, 214), A(o)); [P.on(INKD, P.line([(mx + a, my - 3), (mx + a, my + 6)], .9) * A(o)) for a in (-3.4, .2, 3.8)]; P.on(INKD, P.line([(mx - 7, my + 1.6), (mx + 7, my + 1.4)], .9) * A(o))
    else: P.lay(INKD, P.line(curve([(mx - 6, my + 2.2), (mx - 3, my), (mx, my + 1.4), (mx + 3, my), (mx + 6, my + 2.2)], 24), 2.) * 1.3)
    return P
def feeler(kind):
    """a fine twig with a small leaf at its end; its root at 6, 34. Up, it sways; `flat`, it lies back along the head"""
    P = Pic(76, 44); p = [(6, 34, 2.6), (16, 17, 2.1), (34, 9, 1.7), (54, 14, 1.3)] if kind == 'up' else [(6, 34, 2.6), (10, 27, 2.2), (30, 25, 1.7), (56, 32, 1.3)]; stem(P, p, base=(158, 124, 90), ink=1.5, grain=.8, seed=3); (x2, y2), (x3, y3) = p[2][:2], p[3][:2]; bud(P, x3 - 1, y3, math.atan2(y3 - y2, x3 - x2) + .25, 13, 4.); return P
KNEE, ANKLE = 6.6, 4.5
def thigh(l, far):
    """hip at 14, 16, knee at 14 + l, 16. Its foot end grows out of the bark: no outline and no edge there"""
    P = Pic(l + 30, 32); f = .72 if far else 1.; stem(P, [(14 - 6, 17, 13.4), (14 + 7, 16, 9.4), (14 + l * .36, 14.4, 6.5), (14 + l * .74, 15, 5.8), (14 + l, 16, KNEE)], ink_=(13, 24, KNEE * .55, KNEE * 1.7), fade=(17, 0), dark=f, seed=6, bite=.22); return P
def shin(l, far):
    """knee at 12, 16, ankle at 12 + l, 16; three thorns on its outer side"""
    P = Pic(l + 24, 32); f = .72 if far else 1.; b = PALE * .92
    for t in (.24, .46, .70) if l < 120 else (.16, .32, .5, .7): x = 12 + l * t; q = [(x - 3.4, 13.5), (x + 3.6, 6.2), (x + 5.2, 14)]; P.lay(INKD * (.7 + .3 * f), P.line(q, 2.4)); P.lay(b * f * .96, P.poly(q))
    stem(P, [(12, 16, KNEE), (12 + 13, 16.6, 5.), (12 + l * .5, 15.4, 3.7), (12 + l - 12, 16.4, 3.3), (12 + l, 16, ANKLE)], base=b, ink_=(0, 0, ANKLE * .5, ANKLE * 1.8), dark=f, seed=5, bite=.2); return P
def foot(far):
    """its ankle at 26, 50; the bough it holds lies level, its middle at y 28 (8.6 px to either side): the ball of its foot under it, three toes over its front, far enough apart that the bare wood is seen between them, their nails gone over its top; a shadow of each on the wood"""
    P = Pic(52, 62); f = .74 if far else 1.; b = PALE * .95; T = ((-11, -14.6, 10.4), (0, .8, 12.6), (11, 14.2, 11.))
    for dx, _, up in T: P.lay((14, 10, 10), nd.gaussian_filter(P.line([(26 + dx * .72 + 3., 38), (26 + dx * 1.2 + 3.4, 21)], 6.), .7 * P.Z) * .55 * (P.y > 19.6) * (P.y < 36.6))
    for dx, tx, up in T: tip = (26 + tx, 28 - up); stem(P, [(26 + dx * .16, 45, 3.6), (26 + dx * .66, 38.6, 3.7), (26 + dx * 1.12, 28.6, 3.4), (*tip, 2.5)], base=b, ink=1.7, grain=1., dark=f, seed=int(28 + dx)); q = [(tip[0] - 2.5, tip[1] + 1.4), (tip[0] - 1.2, tip[1] - 2.6), (tip[0] + 1.4, tip[1] - 2.6), (tip[0] + 2.5, tip[1] + 1.4)]; P.lay(INKD * .8, P.line(q + q[:1], 1.5)); P.lay(np.array((92, 66, 54.)) * f, P.poly(q))
    stem(P, [(26, 41.5, 5.2), (26, 46, 4.9), (26, 50, ANKLE)], base=b, dark=f, ink_=(5, 8, 0, 0), seed=4); return P
def hat():
    """its leaf, as a cap: the stalk behind, the tip out over its brow, one bite out of the rim. No other leaf in the level has this green or this shape"""
    P = Pic(96, 52); q = [(16, 33), (24, 21), (40, 12.5), (56, 14), (70, 23), (86, 33.5), (73, 34.5), (58, 33), (42, 36.5), (28, 38)]; d = np.minimum(blob(P, q), -ell(P, 31, 14.5, 5.4, 5.4)); P.lay((30, 60, 32), A(d + 2.2)); l = (30 - P.y) / 20; P.lay(np.clip(GREEN * (1.0 + .34 * l)[..., None], 0, 255), A(d)); rib = curve([(15, 33), (32, 26), (52, 24.5), (70, 28.5), (85, 33.4)], 40); under = P.poly(rib + [(73, 40), (40, 44), (16, 40)]); P.on((60, 118, 52), under * A(d) * .42)
    P.on((206, 238, 140), P.line(rib, 2.) * A(d - .8) * .9)
    for t, s_ in ((.18, 1), (.36, 1), (.54, 1), (.72, 1), (.26, -1), (.46, -1), (.66, -1)): a, b = rib[int(t * 39)]; P.on((206, 238, 140), P.line(curve([(a, b), (a + 6, b - 5.4 * s_), (a + 14, b - 9.5 * s_ + (2 if s_ > 0 else 0))], 12), 1.2) * A(d - 1.4) * .7)
    P.on((240, 255, 196), np.exp(-((d - 2.4) / 1.) ** 2) * np.clip(l * 1.6 - .2, 0, 1) * .7); stem(P, [(17, 33, 2.4), (9, 30, 2.1), (5, 22, 1.7)], base=(126, 158, 76), ink=1.5, grain=.4, seed=2); return P
def hood():
    """the same leaf pulled down over its face with all it has: like a hood, its tip far down before it, its edge lifted at one side just enough for one eye. In the picture of the head, 122 x 104"""
    P = Pic(122, 104); hx, hy = HX, HY; q = [(hx - 34, hy - 10), (hx - 27, hy - 22), (hx - 10, hy - 32), (hx + 13, hy - 32), (hx + 32, hy - 18), (hx + 38.5, hy + 6), (hx + 33, hy + 28), (hx + 23, hy + 17), (hx + 11, hy + 5), (hx + 1, hy - 7), (hx - 10, hy - 13.5), (hx - 23, hy - 11)]; d = np.minimum(blob(P, q), -ell(P, hx - 20, hy - 30.5, 6, 6))
    P.lay((40, 24, 22), nd.gaussian_filter(np.roll(A(d), int(3 * P.Z), 0), .8 * P.Z) * A(blob(P, [(hx + a, hy + b) for a, b in HEAD])) * .5); P.lay((30, 60, 32), A(d + 2.3)); l = -.3 * (P.x - hx) / 34 - .9 * (P.y - hy + 6) / 26; P.lay(np.clip(GREEN * (1.02 + .36 * l)[..., None], 0, 255), A(d)); rib = curve([(hx - 32, hy - 12), (hx - 13, hy - 22), (hx + 9, hy - 18), (hx + 25, hy - 1), (hx + 33, hy + 25)], 40); P.on((206, 238, 140), P.line(rib, 2.1) * A(d - .8) * .9)
    for t, s_ in ((.16, 1), (.34, 1), (.52, 1), (.70, 1), (.24, -1), (.44, -1), (.64, -1)): i = int(t * 39); a, b = rib[i]; ta = math.atan2(rib[i + 1][1] - b, rib[i + 1][0] - a) - .85 * s_; P.on((206, 238, 140), P.line([(a, b), (a + 7 * math.cos(ta), b + 7 * math.sin(ta)), (a + 14 * math.cos(ta + .25 * s_), b + 14 * math.sin(ta + .25 * s_))], 1.2) * A(d - 1.4) * .7)
    P.on((240, 255, 196), np.exp(-((d - 2.4) / 1.) ** 2) * np.clip(l * 1.6 - .2, 0, 1) * .7); stem(P, [(hx - 32, hy - 12, 2.4), (hx - 39, hy - 14, 2.1), (hx - 44, hy - 22, 1.7)], base=(126, 158, 76), ink=1.5, grain=.4, seed=2); return P
def leafopen():
    """the same leaf, open: a roof on its long stalk, 186 px from tip to tip, its edge at y 50 of the picture; the same bite out of its rim. Seen a little from below: under its near edge its dark inside"""
    P = Pic(206, 72); q = [(10, 52), (22, 36), (48, 21), (82, 12.5), (118, 11), (152, 18), (180, 33), (196, 51), (176, 49.5), (152, 46.5), (126, 48), (102, 45.5), (78, 48), (52, 46.5), (30, 50)]; d = np.minimum(blob(P, q), -ell(P, 41, 21.5, 7.4, 7.4)); P.lay((30, 60, 32), A(d + 2.3)); l = np.clip((34 - P.y) / 22, -1, 1); P.lay(np.clip(GREEN * (1.02 + .34 * l)[..., None], 0, 255), A(d)); rib = curve([(12, 51), (44, 35), (92, 26.5), (140, 29), (176, 40), (194, 50)], 60)
    lip = curve([(12, 51.5), (40, 43), (76, 39), (104, 37.5), (134, 39.5), (168, 44), (194, 50.5)], 50); P.on((64, 122, 54), P.poly(lip + [(196, 66), (10, 66)]) * A(d) * .9); P.on((44, 92, 44), P.line(lip, 1.1) * A(d) * .7)
    P.on((206, 238, 140), P.line(rib, 2.3) * A(d - .8) * .9)
    for i in range(7, 56, 7):
        a, b = rib[i]; P.on((206, 238, 140), P.line(curve([(a, b), (a - 5 - (i > 32) * -10, b - 6.5), (a - 6 + (i > 32) * 12, b - 15)], 12), 1.4) * A(d - 1.6) * .75); P.on((150, 206, 100), P.line(curve([(a, b), (a - 3 + (i > 32) * 6, b + 5), (a - 7 + (i > 32) * 14, b + 11)], 12), 1.1) * A(d - 1.6) * .6)
    P.on((240, 255, 196), np.exp(-((d - 2.6) / 1.1) ** 2) * np.clip(l * 1.6 - .1, 0, 1) * .75); P.lay((30, 60, 32), A(ell(P, 146, 45, 5.4, 4.) + 1.3)); P.lay((126, 158, 76), A(ell(P, 146, 45, 5.4, 4.))); return P
def sprig(k):
    """two small leaves on its back, their foot at 20, 28: apart from the wood, for they lie over in the breath before an ember comes"""
    P = Pic(40, 32); [bud(P, 20, 27.5, t, l) for t, l in (((-1.95, 14), (-1.12, 18)), ((-1.78, 17), (-.9, 12)))[k]]; return P
def mark(hot):
    P = Pic(40, 26); X, Y = P.x - 20, P.y - 13; n = nd.gaussian_filter(np.random.default_rng(3).normal(0, 1, X.shape), 9); n /= n.std(); e = (1 - np.hypot(X / 12.5, Y / 7.4)) * 7 + n * .9
    if hot: P.lay((255, 116, 44), np.exp(-(np.abs(n + X / 9) / .34) ** 2) * np.clip(e - 1.2, 0, 1)); P.on((255, 214, 120), np.exp(-(np.abs(n + X / 9) / .14) ** 2))
    else: P.lay((52, 34, 28), nd.gaussian_filter(np.clip(e + 2.4, 0, 1), 6) * .6); P.lay((26, 18, 17), np.clip(e * 2 + .5, 0, 1)); P.on((78, 62, 60), np.exp(-(np.abs(n + X / 9 - .5) / .16) ** 2) * np.clip(e - 1, 0, 1) * .8)
    return P
def parts():
    D = {'body': (lambda: body(), OX, TOP), 'head': (lambda: head(), HX, HY), 'eyes-wide': (lambda: wide(), HX, HY), 'hood': (lambda: hood(), HX, HY), 'hat': (lambda: hat(), 46, 32), 'leaf': (lambda: leafopen(), 103, 50), 'feeler-up': (lambda : feeler('up'), 6, 34), 'feeler-flat': (lambda : feeler('flat'), 6, 34), 'pupil': (lambda : pupil(5.2, 6.), 12, 13), 'pupil-small': (lambda : pupil(3.4, 3.8), 12, 13), 'pupil-glad': (lambda : pupil(6.4, 7.4), 12, 13), 'mark': (lambda : mark(0), 20, 13), 'mark-hot': (lambda : mark(1), 20, 13), 'sprig-0': (lambda : sprig(0), 20, 28), 'sprig-1': (lambda : sprig(1), 20, 28)}
    for k in ('shut', 'peep', 'open1', 'open2', 'open3', 'open4', 'wide', 'glad', 'wince'): D['lids-' + k] = (lambda k=k: lids(k), HX, HY)
    for k in ('glad', 'o', 'smile', 'grit', 'wavy'): D['mouth-' + k] = (lambda k=k: mouth(k), HX, HY)
    for far in (0, 1):
        D[f'foot-{far}'] = (lambda far=far: foot(far), 26, 50)
        for n, a, b in (('s', *SHORT), ('l', *LONG)): D[f'thigh-{n}{far}'] = (lambda far=far,a=a: thigh(a, far), 14, 16); D[f'shin-{n}{far}'] = (lambda far=far,b=b: shin(b, far), 12, 16)
    return D
SHORT, LONG = (78, 82), (128, 144)   # (hip to knee, knee to ankle, px: under the low leaves, and under the high ones)
if __name__ == '__main__':
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else None; J = json.load(open(out + '/parts.json')) if only else {}; ims = {}
    for n, (f, ox, oy) in parts().items():
        if only and not any(n.startswith(q) for q in only): continue
        i = f().small(); b = i.getbbox(); b = (max(0, b[0] - 2), max(0, b[1] - 2), min(i.width, b[2] + 2), min(i.height, b[3] + 2)); ims[n] = i.crop(b); J[n] = (round(ox - b[0] / K, 3), round(oy - b[1] / K, 3)); ims[n].save(f'{out}/{n}.png')
    json.dump(J, open(out + '/parts.json', 'w'), indent=0); C = Image.new('RGB', (1900, 1950), (120, 138, 112)); x = y = row = 0
    for n, i in ims.items():
        if x + i.width > 1900: x, y, row = 0, y + row + 10, 0
        C.paste(i, (x, y), i); x += i.width + 10; row = max(row, i.height)
    C.crop((0, 0, 1900, y + row)).save(out + '/_parts.png')
