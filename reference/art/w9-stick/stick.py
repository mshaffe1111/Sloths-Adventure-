"""9-3's WALKING STICK (ART-W6, 12-27; reference/design/v2/w9-3-paint.md, A and B), $0, nothing generated: its wood is World 9's own tree (w9-pepper/wood.py unrolls the bark off the dawn backdrop), so the pale branch and the insect are one wood.
   python3 stick.py <repo> <out>   -> body.png, head-*.png, leg pictures, leaf-*.png, parts.png. Three dots a px of the world"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
import wood; from wood import *
INKD = np.array((38, 25, 22.)); PALE = (184, 154, 118); LEGC = (158, 124, 90); MOSS = np.array((122, 156, 78.)); GREEN = np.array((122, 184, 72.)); done = {}
def ell(P, cx, cy, rx, ry, turn=0.): c, s = math.cos(turn), math.sin(turn); u, v = P.x - cx, P.y - cy; return (1 - np.hypot((u * c + v * s) / rx, (-u * s + v * c) / ry)) * min(rx, ry)
A = lambda d, soft=.35: np.clip(d / soft / 2 + .5, 0, 1)
def curve(p, n=30): return [tuple(q) for q in smooth(np.array(p, float), n)]
def blob(P, pts): m = P.poly(curve(pts + pts[:1], 90)); return (nd.distance_transform_edt(m > .5) - nd.distance_transform_edt(m <= .5)) / P.Z
def bud(P, x, y, turn, l=15, w=4.4, light=1.): leafy(P, x, y, l, w, turn, light=light)
L, TH = 380, 38
def body():
    """380 long, its back at y 22, its belly at y 60: five lengths of a branch, a knot where two meet; flat above and below, for he stands on it and hangs from it"""
    P = Pic(L + 20, 92); y = 22 + TH / 2; X, Y = P.x, P.y; r = np.random.default_rng(7); knot = [10 + k * L / 5 for k in range(1, 5)]
    n1 = nd.gaussian_filter1d(r.normal(0, 1, X.shape[1]), 5 * P.Z); n2 = nd.gaussian_filter1d(r.normal(0, 1, X.shape[1]), 5 * P.Z); n1, n2 = n1 / n1.std(), n2 / n2.std(); xx = X[0]; swell = sum(np.exp(-((xx - k) / 8.) ** 2) for k in knot); thin_ = np.clip((62 - xx) / 60, 0, 1) ** 1.3 * 7
    # (hardly a hand's breadth off level above, for he stands there; below it is bent and grown as a branch is, thinner to its tail)
    top = 23.4 + .5 * n1 - 1.7 * swell + thin_ * .45; low = 58.2 + .9 * n2 + 2.2 * swell - 1.6 * np.sin(xx / 61.) - thin_; mid = (top + low) / 2; h = (low - top) / 2; u = (Y - mid) / h; d = np.minimum(np.minimum(Y - top, low - Y), X - 9); m = A(d)
    P.lay(INKD, A(d + 2.1)); g = cv2.remap(BARK, ((np.clip(u, -1, 1) * .5 + .5) * 158).astype(np.float32), np.mod(X * 3.3 + 300, len(BARK) - 1).astype(np.float32), cv2.INTER_LINEAR); lit = np.interp(u, (-1, -.72, -.2, .45, 1), (1.18, 1.26, 1.04, .76, .52)); seg = np.searchsorted(knot, xx + 5 * 0); tone = np.array((.97, 1.04, .98, 1.03, 1.0))[seg]; P.lay(np.clip(np.array(PALE)[None, None] * (lit * tone)[..., None] + g * 1.9, 0, 255), m)
    # (long furrows in its bark, as our pale branch has them)
    for q in range(26):
        x0 = r.uniform(12, L - 30); l = r.uniform(18, 70); v = r.uniform(-.72, .86); pts = [(x0 + t * l, float(np.interp(x0 + t * l, xx, mid) + np.interp(x0 + t * l, xx, h) * (v + .07 * math.sin(t * 5 + q)))) for t in np.linspace(0, 1, 12)]; w = r.uniform(.7, 1.5); P.on((96, 66, 48), P.line(pts, w) * m * r.uniform(.45, .85)); P.on((232, 202, 156), P.line([(a, b + 1.2) for a, b in pts], .7) * m * .4 * (v < .3))
    P.lay(INKD, A(ell(P, 10, mid[int(10 * P.Z)], 5.6, 11.6) + 1.7)); e = ell(P, 10, mid[int(10 * P.Z)], 5.6, 11.6); P.lay((222, 190, 144), A(e)); [P.on((150, 108, 74), np.exp(-((e - q) / .5) ** 2) * .8) for q in (1.5, 3.2, 4.8)]   # (its tail end: a branch, broken off)
    for k in knot:   # (its joints: a ring of old bark, a paler lip over a dark line, bent as the round of it is)
        q = np.sqrt(np.clip(1 - u * u, 0, 1)); a = X - k - 3.6 * q - .8 * np.sin(Y * .7 + k); P.on(INKD, np.exp(-(a / 1.15) ** 2) * m * .92); P.on((238, 210, 164), np.exp(-((a + 3.2) / 1.7) ** 2) * m * np.clip(.7 - u, 0, 1) * .8); P.on((70, 46, 36), np.exp(-((a - 3) / 2.4) ** 2) * m * .45); P.on((90, 62, 46), np.exp(-((a + 6.4) / .7) ** 2) * m * .6)
    for x, yy, w in ((56, 40, 5), (204, 47, 4.4), (284, 35, 4.6)): P.on((92, 62, 46), A(ell(P, x, yy, w + 2.6, w * .74 + 2.2)) * .5); P.on(INKD, A(ell(P, x, yy, w + .9, w * .7 + .9))); P.on((126, 88, 62), A(ell(P, x, yy, w, w * .7))); P.on(INKD, A(ell(P, x + .5, yy, w * .45, w * .32)))   # (knots, as any branch has)
    for x0, x1 in ((72, 118), (238, 268), (322, 356)):   # (a little moss on its back, soft, low: so it passes)
        c = [(x, float(np.interp(x, xx, top)) + 1.2 + r.uniform(-.4, 1.4), 4.4 * math.sin(math.pi * (x - x0 + 2) / (x1 - x0 + 4)) ** .5 * r.uniform(.75, 1.1) + .6) for x in np.arange(x0, x1, 3.4)]; e = np.max(np.stack([rr - np.hypot((X - a) * .62, (Y - b) * (1. if 1 else 1)) for a, b, rr in c]), 0) + .35 * np.sin(X * 2.9) * np.sin(Y * 2.3); P.lay((50, 70, 38), A(e + 1.3)); gl = np.clip((float(np.interp((x0 + x1) / 2, xx, top)) + 3 - Y) / 7, 0, 1); P.lay(np.array((96, 126, 62.)) + np.array((56, 54, 34.)) * gl[..., None], A(e)); P.on((186, 206, 118), np.clip(np.sin(X * 3.1 + 1.7 * np.sin(Y * 2)) - .55, 0, 1) * A(e - .6) * gl)
    for x, t, l in ((148, -1.95, 13), (152, -1.15, 17), (303, -1.75, 15), (306, -.9, 11)): bud(P, x, float(np.interp(x, xx, top)) + .6, t, l)
    return P
HX, HY = 46, 58   # (the middle of its head in its picture, 118 x 100; its neck comes in at the left)
def head(face, look=(0., 0.)):
    P = Pic(118, 104); hx, hy = HX, HY
    # (two feelers: fine twigs, each with a small leaf not yet open)
    low = face in ('hide', 'peep')
    for (x0, y0, x1, y1, x2, y2, x3, y3) in ((hx + 4, hy - 17, hx + 12, hy - 36, hx + 28, hy - 44, hx + 47, hy - 38), (hx + 14, hy - 13, hx + 28, hy - 25, hx + 46, hy - 26, hx + 62, hy - 14)) if not low else ((hx + 2, hy - 17, hx + 4, hy - 30, hx + 18, hy - 36, hx + 32, hy - 27), (hx + 14, hy - 12, hx + 30, hy - 20, hx + 44, hy - 12, hx + 50, hy + 2)): limb(P, [(x0, y0, 2.5), (x1, y1, 2.), (x2, y2, 1.6), (x3, y3, 1.3)], base=LEGC, ink=1.5, grain=.8, seed=3); bud(P, x3 - 1, y3, math.atan2(y3 - y2, x3 - x2) + .2, 10, 3.4)
    # (its head: the thick round end of a branch; brow and snout, a cheek)
    H = [(hx - 27, hy - 9), (hx - 19, hy - 20), (hx - 2, hy - 25), (hx + 17, hy - 21), (hx + 29, hy - 7), (hx + 29.5, hy + 8), (hx + 19, hy + 20), (hx, hy + 24), (hx - 17, hy + 20), (hx - 27, hy + 9)]; d = blob(P, H); P.lay(INKD, A(d + 2.1)); l = -.45 * (P.x - hx) / 28 - .85 * (P.y - hy) / 22; g = cv2.remap(BARK, ((P.y - hy + 24) / 48 * 150).clip(0, 158).astype(np.float32), np.mod((P.x + 210) * 3.6, len(BARK) - 1).astype(np.float32), cv2.INTER_LINEAR); c = np.array((198, 163, 120.)) * (1.0 + .24 * np.clip(l, -.9, 1))[..., None] + g * 1.1; P.lay(np.clip(c, 0, 255), A(d)); P.on((250, 224, 178), np.exp(-((d - 3.2) / 1.7) ** 2) * np.clip(l, 0, 1) * .6)
    for q, a, w in ((-19.5, 1., 1.1), (-22.6, .8, .7)): P.on(INKD, np.exp(-((P.x - hx - q - .012 * (P.y - hy) ** 2) / w) ** 2) * A(d) * a * .75)   # (a joint more, as the others)
    P.on((236, 210, 166), np.clip(ell(P, hx + 6, hy + 10, 21, 11) / 5, 0, 1) * .55 * A(d))
    glad = face == 'glad'; eyes = ((hx - 6.5, hy - 3.5, 9.6, 10.6), (hx + 15, hy - 3.8, 8.8, 10.2))
    for s, (ex, ey, rx, ry) in enumerate(eyes):
        shut_ = face in ('hide',) or (face == 'peep' and s == 0); big = 1.16 if face == 'wide' else 1.; e = ell(P, ex, ey, rx * big, ry * big)
        P.on(INKD, A(e + 1.6)); P.on((252, 246, 226), A(e)); P.on((206, 190, 164), A(e) * np.clip((ey - 2 - P.y) / 7, 0, 1) * .55)
        p = (3.4, 3.8) if face == 'wide' else (6.4, 7.4) if glad else (5.2, 6.); px, py = ex + look[0] * (rx - p[0] * .72), ey + look[1] * (ry - p[1] * .72); ir = ell(P, px, py, p[0] + 1.7, p[1] + 1.7); P.on((120, 78, 40), A(ir) * A(e)); P.on((24, 15, 14), A(ell(P, px, py, *p)) * A(e)); P.on((255, 255, 250), A(ell(P, px - p[0] * .32, py - p[1] * .42, p[0] * .36, p[1] * .34)) * A(e)); P.on((255, 255, 250), A(ell(P, px + p[0] * .36, py + p[1] * .40, p[0] * .17, p[1] * .16)) * A(e) * .9)
        lid = np.array((186, 150, 108.))
        if shut_ or face == 'peep':   # (its lids are bark: shut, there is only one more crease in the wood)
            cut = ey + ry * (1.4 if shut_ else .12) ; m = A(e + .4) * A(cut - P.y); P.on(lid * (1.06 - .018 * (P.y - ey + 10))[..., None], m); P.on(INKD, np.exp(-((P.y - (ey + ry * .42 - 2.2 * ((P.x - ex) / rx) ** 2)) / 1.25) ** 2) * A(e - .3) if shut_ else np.exp(-((P.y - cut) / 1.2) ** 2) * A(e))
        elif glad: P.on(np.array((214, 178, 132.)), A(e + .4) * A(P.y - (ey + ry * .74 - 3.4 * (1 - ((P.x - ex) / rx) ** 2)), .3)); P.on(INKD, np.exp(-((P.y - (ey + ry * .74 - 3.4 * (1 - ((P.x - ex) / rx) ** 2))) / 1.1) ** 2) * A(e))
        up_, worry = {'wide': (-14.4, 2.6), 'glad': (-14., .9), 'peep': (-12.2, 2.4), 'hide': (-11.4, 2.6)}[face]; w = 6.8; i_ = 1 if s == 0 else -1; q = [(ex - w * i_, ey + up_ + 1.8 + worry), (ex, ey + up_ - .8 + worry * .1), (ex + w * i_, ey + up_ + 1.4 - worry)]; P.on(INKD, P.line(curve(q, 16), 2.2) * A(d))
    mx, my = hx + 8.5, hy + 12.6
    if glad: o = blob(P, [(mx - 8, my - 1.4), (mx, my + .4), (mx + 8, my - 1.6), (mx + 5, my + 5), (mx, my + 6.6), (mx - 5, my + 5)]); P.on(INKD, A(o + 1.2)); P.on((140, 58, 52), A(o)); P.on((232, 138, 122), A(ell(P, mx, my + 5.6, 4.4, 2.6)) * A(o)); [P.on((238, 140, 104), np.clip(ell(P, hx + a, hy + 9, 7, 4.4) / 4.4, 0, 1) * .62 * A(d)) for a in (-15.5, 25)]
    elif face == 'wide': o = ell(P, mx, my + 1.4, 4., 4.8); P.on(INKD, A(o + 1.1)); P.on((140, 58, 52), A(o))
    else: P.on(INKD, P.line(curve([(mx - 6, my + 2.2), (mx - 3, my), (mx, my + 1.4), (mx + 3, my), (mx + 6, my + 2.2)], 24), 1.9))
    return P
LW, LH, HIP = 170, 200, (85, 168)
def leg(kx, ky, fx, fy, back):
    """a leg whole for the still: its hip at HIP, knee and foot said from there. In the game thigh and shin are two pictures"""
    P = Pic(LW, LH); f = .74 if back else 1.; b = np.array(LEGC) * f; hx, hy = HIP; K_, F = np.array((hx + kx, hy + ky)), np.array((hx + fx, hy + fy)); d = F - K_; n = np.array((-d[1], d[0])) / np.hypot(*d); s_ = np.sign(kx)
    for t in (.24, .46, .68): p = K_ + d * t; o = n * s_ * (1 if n[0] * s_ * s_ > 0 else -1); o = o if o[0] * s_ > 0 else -o; q = [tuple(p + o * 2), tuple(p + o * 7.4 - d / np.hypot(*d) * -4.2), tuple(p + d / np.hypot(*d) * 5.5 + o * 2)]; P.lay(INKD, P.line(q, 2.4)); P.lay(b * .9, P.poly(q))
    limb(P, [(*K_, 4.6), (*(K_ + d * .3 + n * 1.4), 3.5), (*(K_ + d * .7 - n * .8), 2.8), (*F, 2.7)], base=tuple(b), ink=1.8, grain=1.2, seed=5)
    e = K_ - np.array(HIP); m = np.array((-e[1], e[0])) / np.hypot(*e) * -s_; limb(P, [(hx, hy, 6.2), (*(np.array(HIP) + e * .36 + m * 4.5), 8.4), (*(np.array(HIP) + e * .74 + m * 3), 6.4), (*K_, 5.2)], base=tuple(b * 1.04), ink=1.9, grain=1.4, seed=6)
    g = ell(P, *K_, 7.2, 6.4); P.lay(INKD, A(g + 1.6)); P.lay(np.array((206, 170, 124.)) * f * (1.12 - .03 * (P.y - K_[1] + 6))[..., None], A(g)); P.on((250, 226, 180), A(ell(P, K_[0] - 2, K_[1] - 2.4, 2.4, 1.6)) * f * .8)
    if not back: g = ell(P, hx, hy + 1, 11, 10); P.lay(INKD, A(g + 1.8)); P.lay(np.array((198, 162, 118.)) * (1.14 - .026 * (P.y - hy + 9))[..., None], A(g)); P.on((98, 68, 50), np.exp(-((g - 3.4) / .8) ** 2) * .55)   # (its hip: a knot out of which it grows)
    return P
def claw(P, x, y, back, way):
    """its foot from below, and three toes that come over the bough and hold it, each with a nail; `way`: the side it leans to"""
    f = .76 if back else 1.; c = tuple(np.array(LEGC) * 1.06 * f)
    for dx, ln in ((-8. * way, 15), (0, 18), (8. * way, 14)): limb(P, [(x, y + 11, 3.4), (x + dx * .75, y + 4, 4.1), (x + dx * 1.2, y - ln * .40, 4.0), (x + dx * 1.05, y - ln * .80, 3.1)], base=c, ink=1.7, grain=.7, seed=8); t = (x + dx * 1.05, y - ln * .80); q = [(t[0] - 2.4, t[1] + .6), (t[0] + .3, t[1] - 3.6), (t[0] + 2.4, t[1] + .6)]; P.lay(INKD, P.line(q + q[:1], 1.6)); P.lay((74, 52, 44), P.poly(q))
    g = ell(P, x, y + 11.5, 6.4, 6.4); P.lay(INKD, A(g + 1.5)); P.lay(np.array((192, 156, 112.)) * f, A(g))
def hat():
    """its leaf, as a cap: the stalk behind, the tip out over its brow, one bite out of the rim. No other leaf in the level has this green or this shape"""
    P = Pic(96, 52); q = [(16, 33), (24, 21), (40, 12.5), (56, 14), (70, 23), (86, 33.5), (73, 34.5), (58, 33), (42, 36.5), (28, 38)]; d = np.minimum(blob(P, q), -ell(P, 31, 14.5, 5.4, 5.4)); P.lay((30, 60, 32), A(d + 2.2)); l = (30 - P.y) / 20; P.lay(np.clip(GREEN * (1.0 + .34 * l)[..., None], 0, 255), A(d)); rib = curve([(15, 33), (32, 26), (52, 24.5), (70, 28.5), (85, 33.4)], 40); under = P.poly(rib + [(73, 40), (40, 44), (16, 40)]); P.on((60, 118, 52), under * A(d) * .42)
    P.on((206, 238, 140), P.line(rib, 2.) * A(d - .8) * .9)
    for t, s_ in ((.18, 1), (.36, 1), (.54, 1), (.72, 1), (.26, -1), (.46, -1), (.66, -1)): a, b = rib[int(t * 39)]; P.on((206, 238, 140), P.line(curve([(a, b), (a + 6, b - 5.4 * s_), (a + 14, b - 9.5 * s_ + (2 if s_ > 0 else 0))], 12), 1.2) * A(d - 1.4) * .7)
    P.on((240, 255, 196), np.exp(-((d - 2.4) / 1.) ** 2) * np.clip(l * 1.6 - .2, 0, 1) * .7); limb(P, [(17, 33, 2.4), (9, 30, 2.1), (5, 22, 1.7)], base=(126, 158, 76), ink=1.5, grain=.4, seed=2); return P
def leaf(kind):
    """the one thing he knows it by: a big leaf like no other here, a round heart, bright, with a bite out of its rim. 'hat' lies on its head, 'down' is pulled over its face"""
    w, h = (62, 34) if kind == 'hat' else (70, 60); P = Pic(w + 12, h + 22); cx, cy = (w + 12) / 2, (h + 14) / 2
    if kind == 'hat': q = [(cx - w / 2, cy + 7), (cx - w * .36, cy - h * .30), (cx - 4, cy - h * .46), (cx + w * .30, cy - h * .32), (cx + w / 2, cy + 5), (cx + w * .30, cy + h * .20), (cx, cy + h * .12), (cx - w * .28, cy + h * .24)]
    else: q = [(cx - w * .46, cy - h * .18), (cx - w * .26, cy - h * .46), (cx, cy - h * .36), (cx + w * .27, cy - h * .47), (cx + w * .47, cy - h * .16), (cx + w * .38, cy + h * .20), (cx + 3, cy + h * .52), (cx - w * .35, cy + h * .22)]
    d = blob(P, q); bite = -ell(P, cx + w * .40, cy + (-h * .36 if kind != 'hat' else -h * .20), 6, 6); d = np.minimum(d, bite); P.lay((32, 62, 30), A(d + 2.2)); l = -.4 * (P.x - cx) / w - .9 * (P.y - cy) / h; P.lay(np.clip(GREEN * (1.06 + .62 * l)[..., None] + np.array((26, 18, 6.)) * np.clip(l, 0, 1)[..., None] * 2, 0, 255), A(d)); s0 = (cx - w * .02, cy - h * (.40 if kind == 'hat' else .36)); tip = (cx, cy + h * (.12 if kind == 'hat' else .48)); veins = [curve([s0, ((s0[0] + tip[0]) / 2 + 1, (s0[1] + tip[1]) / 2), tip], 16)] + [curve([(s0[0], s0[1] + t * (tip[1] - s0[1])), (s0[0] + s * w * .20, s0[1] + (t + .02) * (tip[1] - s0[1]) + h * .02), (s0[0] + s * w * .40, s0[1] + (t + .16) * (tip[1] - s0[1]) + h * .10)], 14) for t in (.08, .34, .6) for s in (-1, 1)]
    for i, v in enumerate(veins): P.on((206, 240, 142), P.line(v, 2.2 if not i else 1.3) * A(d - 2) * .85); P.on((62, 116, 44), P.line([(a + .9, b + 1.3) for a, b in v], 1.) * A(d - 2) * .5)
    P.on((236, 255, 190), np.exp(-((d - 2.6) / 1.1) ** 2) * np.clip(l * 2, 0, 1) * .7); limb(P, [(s0[0], s0[1] + 1, 2.2), (s0[0] - 3, s0[1] - 6, 1.9), (s0[0] - 1, s0[1] - 11, 1.6)], base=(130, 160, 78), ink=1.4, grain=.4, seed=2); return P
# (hip to knee, hip to foot, px; `back`: the far side's). Hind pair back, fore pair on ahead, the middle pair apart: never two that cross, that was a swing on ropes
LEGS = {'hind0': (-56, -36, -40, -112, 0), 'hind1': (-38, -52, -12, -112, 1), 'mid0': (-46, -40, -34, -112, 0), 'mid1': (48, -44, 36, -112, 1), 'fore0': (46, -38, 12, -112, 0), 'fore1': (44, -58, 42, -112, 1),
        'hind0t': (-48, -20, -22, -112, 0), 'hind1t': (-34, -34, -4, -112, 1), 'mid0t': (-46, -22, -20, -112, 0), 'mid1t': (46, -26, 22, -112, 1), 'fore0t': (44, -22, 8, -112, 0), 'fore1t': (42, -40, 34, -112, 1)}
if __name__ == '__main__':
    ims = {'body': body().small()}
    for f, k in (('peep', (.55, .35)), ('wide', (-.55, -.45)), ('hide', (0, 0)), ('glad', (-.95, -.25)), ('ahead', (.6, .1))): ims['head-' + f] = head(f if f != 'ahead' else 'glad', k).small()
    for n, q in LEGS.items(): ims['leg-' + n] = leg(*q).small()
    for b in (0, 1):
        for w, n in ((-1, 'l'), (1, 'r')): P = Pic(60, 60); claw(P, 30, 34, b, w); ims[f'claw{b}{n}'] = P.small()
    ims['hat'], ims['down'] = hat().small(), leaf('down').small(); [i.save(f'{out}/{n}.png') for n, i in ims.items()]
    C = Image.new('RGB', (1900, 1950), (120, 138, 112)); x = y = row = 0
    for n, i in ims.items():
        if x + i.width > 1900: x, y, row = 0, y + row + 10, 0
        C.paste(i, (x, y), i); x += i.width + 10; row = max(row, i.height)
    C.crop((0, 0, 1900, y + row)).save(out + '/parts.png')
