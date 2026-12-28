"""9-3's EMBER BRANCH (ART-W6, 12-27; reference/design/v2/w9-3-paint.md, C and part 2), $0, nothing generated: the bark of World 9's own tree, as in stick.py.
   python3 branch.py <repo> <out>   -> branch-*.png, three dots a px of the world, and branch.json: where the branch's top at the piece's left end lies in the picture (px)
One length that repeats, 736 px, eight pieces of 92: at each join its belly has the same height, so that a scar fits in anywhere"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from stick import *
import stick; U = 92; LEN = 8 * U; WOOD = np.array((206, 176, 136.)); SAP = np.array((238, 208, 156.)); COAL = np.array((27, 21, 24.)); PAD = 10
tau = 2 * math.pi
def rows(x, L, seed=0): t = np.mod(x / L + seed, 1); return (70 + (len(BARK) / 2 - 140) * (1 - np.abs(2 * t - 1))).astype(np.float32)   # (down its bark and back up again, so it follows on itself after L px; its two ends hold sky)
def per(P, seed, lo, hi, L=LEN):
    """a line that follows on itself after L px"""
    r = np.random.default_rng(seed); x = P.x[0] - PAD; o = sum(math.sqrt(1 / k) * np.sin(tau * k * x / L + r.uniform(0, tau)) for k in range(lo, hi)); return o / np.abs(o).max()
def shade(P, top, low, base=WOOD, L=LEN, seed=0):
    u = (P.y - (top + low) / 2) / ((low - top) / 2); g = cv2.remap(BARK, ((np.clip(u, -1, 1) * .5 + .5) * 158).astype(np.float32), rows(P.x - PAD, LEN), cv2.INTER_LINEAR); lit = np.interp(u, (-1, -.72, -.2, .45, 1), (1.16, 1.2, 1.02, .76, .54)); return np.clip(base[None, None] * lit[..., None] + g * 1.9, 0, 255), u
def strip():
    P = Pic(LEN + 2 * PAD, 76); X, Y = P.x - PAD, P.y; xx = X[0]; r = np.random.default_rng(11); amp = np.array((1.6, 3.2, .8, 2.4, 4., 1.2, 2.8, 2.)); i = np.floor(xx / U).astype(int) % 8; top = 16 + .55 * per(P, 1, 6, 40); low = 54 + amp[i] * np.sin(np.pi * (xx % U) / U) ** 2 + .35 * per(P, 2, 20, 60) * np.sin(np.pi * (xx % U) / U); d = np.minimum(Y - top, low - Y); m = A(d); P.lay(INKD, A(d + 2.2)); c, u = shade(P, top, low); P.lay(c, m); mid, h = (top + low) / 2, (low - top) / 2
    def fur(x0, l, v, w, al, col=(100, 70, 50)):
        for sh in (-LEN, 0, LEN):
            t = np.linspace(0, 1, 16); xs = x0 + t * l + sh
            if xs[-1] < -PAD or xs[0] > LEN + PAD: continue
            q = [(PAD + a, float(np.interp((a % LEN), xx, mid) + np.interp((a % LEN), xx, h) * (v + .06 * math.sin(b * 6 + x0)))) for a, b in zip(xs, t)]; P.on(col, P.line(q, w) * m * al); (P.on((250, 224, 178), P.line([(a, b + 1.3) for a, b in q], .7) * m * al * .5) if v < .2 else None)
    for _ in range(74): fur(r.uniform(0, LEN), r.uniform(20, 90), r.uniform(-.6, .88), r.uniform(.7, 1.6), r.uniform(.4, .8))
    # (its bark is whole, and light on top: a skin with short cross marks, as young bark has them; no joint anywhere, that is the insect's)
    for _ in range(46): x, v = r.uniform(0, LEN), r.uniform(-.8, .5); l = r.uniform(3, 8); [P.on((126, 90, 64), P.line([(PAD + x + s_ - l / 2, float(np.interp(x, xx, mid) + np.interp(x, xx, h) * v)), (PAD + x + s_ + l / 2, float(np.interp(x, xx, mid) + np.interp(x, xx, h) * v) + .4)], 1.5) * m * .6) for s_ in (-LEN, 0, LEN)]
    P.on((255, 238, 200), np.exp(-((Y - top - 2.6) / 1.5) ** 2) * m * .55)
    for x, v, w in ((128, .18, 5.4), (398, -.12, 4.2), (610, .3, 5.)): yy = 16 + 19 * (1 + v); P.on((118, 82, 58), A(ell(P, x + PAD, yy, w * 1.9, w * 1.05)) * .4); P.on(INKD, A(ell(P, x + PAD, yy, w * 1.1, w * .64))); P.on((128, 90, 64), A(ell(P, x + PAD - .5, yy - .4, w * .74, w * .36)))
    return P
def rough(P, seed, a, s): r = np.random.default_rng(seed); n = nd.gaussian_filter1d(r.normal(0, 1, P.x.shape[1]), s * P.Z); return n / np.abs(n).max() * a
def black(k):
    """one piece of its top after an ember: burnt through, 17 px deep, its scales up on end, its edge broken; a dull crack along it"""
    P = Pic(U + 2 * PAD, 44); X, Y = P.x - PAD, P.y; r = np.random.default_rng(40 + k); low = 16 + 15.5 + rough(P, 50 + k, 3.4, 3.); top = 15.2 + rough(P, 60 + k, 1.1, 2.); d = np.minimum(np.minimum(Y - top, low - Y), np.minimum(X + 2.6 + 1.7 * np.sin(Y * 1.1 + k) + 1.1 * np.sin(Y * 2.3), U + 2.6 + 1.7 * np.sin(Y * 1.3 + 2 * k) + 1.1 * np.sin(Y * 2.7) - X)); P.lay((78, 52, 40), nd.gaussian_filter(np.clip((np.minimum(d, 0) + 7) / 7, 0, 1), 5) ** 1.6 * .62 * A(Y - top + 1)); P.lay((12, 9, 11), A(d + 1.2)); g = nd.gaussian_filter(r.normal(0, 1, X.shape), (3, 9)); g /= g.std(); P.lay(np.clip(COAL * 1.25 + g[..., None] * 7, 0, 255), A(d)); P.on((112, 104, 112), np.exp(-((Y - top - 1.8) / 1.1) ** 2) * A(d) * .55)
    x = -1.
    while x < U - 8:   # (blunt plates that have curled up at one side: none of them a point, for nothing here pricks him)
        w = min(U + 1 - x, r.uniform(13, 21)); h_ = r.uniform(2.2, 5.4); s_ = r.choice((0, 1)); q = curve([(PAD + x, 18.8), (PAD + x + .6, 16.4 - h_ * (1 - s_)), (PAD + x + w * .3, 15.2 - h_ * (.75 - .5 * s_)), (PAD + x + w * .68, 15.2 - h_ * (.25 + .5 * s_)), (PAD + x + w - 1, 16.4 - h_ * s_), (PAD + x + w - .4, 18.8)], 26); P.lay((12, 9, 11), P.line(q, 2.)); P.lay(COAL * r.uniform(1.3, 1.9), P.poly(q)); P.on((132, 122, 130), P.line(q[4:-4], 1.) * .7); x += w - .5
    for _ in range(9): x, y, w, h_ = r.uniform(6, U - 6), r.uniform(20, 29), r.uniform(5, 9), r.uniform(2.4, 4.); q = [(PAD + x + w * math.cos(a) * (1 + .2 * math.sin(3 * a)), y + h_ * math.sin(a)) for a in np.linspace(math.pi, 2 * math.pi + .4, 12)]; P.on((92, 82, 90), P.line(q, .9) * A(d) * .8)
    P.on((8, 5, 6), P.line(crack(k), 3.) * A(d + .5)); P.on((112, 60, 44), P.line(crack(k), .9) * A(d + .5) * .8); return P
def crack(k): r = np.random.default_rng(90 + k); x = np.linspace(2, U - 2, 10); x[1:-1] += r.uniform(-3.6, 3.6, 8); return [(PAD + a, 23.6 + b) for a, b in zip(x, np.r_[0, r.uniform(-3.6, 3.6, 8), 0])]
def glow(k):
    P = Pic(U + 2 * PAD, 44); r = np.random.default_rng(90 + k); c = crack(k); e = P.line(c, 4.6)
    for j in (2, 4, 7): a, b = c[j]; e = np.maximum(e, P.line([(a, b), (a + r.uniform(-7, 7), b + r.choice((-1, 1)) * r.uniform(6, 9))], 2.6))
    h = nd.gaussian_filter(e, 2.4 * P.Z); P.lay((255, 96, 30), np.clip(h * 1.5, 0, .75)); P.lay((255, 150, 52), e); P.lay((255, 236, 160), P.line(c, 1.8)); return P
def char():
    """where a piece has fallen: the end of the wood that is left, burnt through and ragged, 34 px out into the hole; its left edge is the branch's own cross cut. The land shows past it: a hole is a hole (READ-2, 12-27: pale wood in it said "stand here")"""
    P = Pic(46, 76); X, Y = P.x, P.y; v = (Y - 16) / 38.; end = 10 + 13 * np.clip(v, 0, 1) ** 1.5 + 5.2 * np.sin(Y * .42 + .4) + 2.4 * np.sin(Y * 1.02 + 2.2); top = 16 + 2.2 * ss(X[0] / 12.) + rough(P, 71, .9, 2.); low = 54 + 0 * X[0]; d = np.minimum(np.minimum(Y - top, low - Y), end - X); P.lay((12, 9, 11), A(d + 2.2)); c, u = shade(P, 16 + 0 * top, low); k = ss((X + 3.5 * np.sin(Y * .7) + 5) / 9.)[..., None]; g = nd.gaussian_filter(np.random.default_rng(5).normal(0, 1, X.shape), (3, 8)); g /= g.std(); P.lay(c * (1 - k) + np.clip(COAL * 1.35 + g[..., None] * 8, 0, 255) * k, A(d)); P.on((132, 122, 130), np.exp(-((Y - top - 1.8) / 1.1) ** 2) * A(d) * k[..., 0] * .6)
    for y in (23, 31, 39, 47): e = float(np.interp(y, P.y[:, 0], end[:, 0])); P.on((104, 94, 102), P.line([(6, y - 1), (e * .6, y + .6), (e - 1.6, y)], 1.) * A(d) * .7)
    e = np.exp(-((d - 1.4) / 1.2) ** 2) * k[..., 0] * np.clip((X - 7) / 5, 0, 1) * np.clip(np.sin(Y * .33 + 1.4) * 2, 0, 1); P.on((214, 84, 36), e * .85); return P
def strand(k):
    """what is left across the hole, and holds a hand from below: one thin black fibre along the belly, 7 px; nothing one could take for a floor"""
    P = Pic(U + 2 * PAD, 76); X, Y = P.x - PAD, P.y; b = np.sin(np.pi * np.clip(X[0], 0, U) / U) ** 2; low = 54.4 + 1.6 * b; top = low - 6.6 + 1.7 * b + rough(P, 33 + k, .9, 2.6); d = np.minimum(np.minimum(Y - top, low - Y), np.minimum(X + PAD, U + PAD - X)); P.lay((12, 9, 11), A(d + 1.8)); P.lay(COAL * 1.7, A(d)); P.on((122, 104, 100), np.exp(-((Y - top - 1.3) / .8) ** 2) * A(d) * .7)
    r = np.random.default_rng(20 + k)
    for _ in range(3): x, l = r.uniform(14, U - 34), r.uniform(12, 20); y = float(np.interp(PAD + x, P.x[0], top)); P.lay((12, 9, 11), P.line([(PAD + x, y + 1.5), (PAD + x + l * .6, y - 2.4), (PAD + x + l, y - 3.2)], 1.6))
    return P
def warn(k):
    """the breath before an ember comes, on any sky: a ball of the ember's own orange, its short tongues all round, a dark line about it. 92 x 92, its middle in the middle"""
    P = Pic(100, 100); X, Y = P.x - 50, P.y - 50; a = np.arctan2(Y, X); q = np.hypot(X, Y); f = .5 + .5 * np.sin(a * 9 + k * 1.9 + .5 * np.sin(a * 2 + k)); g = .5 + .5 * np.sin(a * 5 - k * 2.3); rad = 27 + 11. * f ** 1.6 * (.55 + .45 * g); P.on((84, 24, 10), np.clip(1 - (q - rad) / 11, 0, 1) ** 2 * .5); P.lay((62, 20, 12), A(rad + 2.6 - q)); P.lay((226, 74, 18), A(rad - q)); P.lay((250, 128, 28), A(rad * .82 - q - .6)); P.lay((255, 186, 62), A(rad * .60 - q)); P.lay((255, 236, 158), A(rad * .36 - q)); return P
def bit(k):
    P = Pic(54, 30); w = (41, 37)[k]; r = np.random.default_rng(80 + k); q = [(6, 11), (13, 7.4), (21, 9.4), (31, 6.4), (5 + w, 8.4), (6.4 + w, 14), (3 + w, 20.4), (31, 18.4), (22, 21.6), (13, 19), (7.4, 20.6)]; m_ = P.poly(q, 2.); d = (nd.distance_transform_edt(m_ > .5) - nd.distance_transform_edt(m_ <= .5)) / P.Z; P.lay((12, 9, 11), A(d + 1.6)); P.lay(COAL * 1.5, A(d)); P.on((132, 122, 130), P.line(q[:5], 1.2) * A(d) * .7); c = [(9, 15), (18, 14), (26, 16.5), (4 + w, 14.5)]; P.on((255, 128, 44), P.line(c, 2.2) * A(d - 1)); P.on((255, 226, 140), P.line(c, .9) * A(d - 1)); return P
def arm():
    """its end, grown into the wood that holds it: from the branch, at the left, to a trunk at the right, wide above and below; there it melts into it"""
    P = Pic(96, 230); X, Y = P.x, P.y; t = np.clip(X[0] / 78., 0, 1.3); top = 96 - 86 * np.clip((t - .1) / .9, 0, 1.2) ** 2.6; low = 134 + 84 * np.clip((t - .1) / .9, 0, 1.2) ** 2.6; sl = np.sqrt(1 + np.gradient(top, X[0]) ** 2); d = np.minimum(Y - top, low - Y) / sl; k = ss((92 - X) / 20.); k = k * ss((X + 1) / 15.); P.lay(INKD, A(d + 2.2) * A(.8 - d) * ss((86 - X) / 12.) * ss((X + 1) / 15.)); u = (Y - 115) / ((low - top) / 2); g = cv2.remap(BARK, ((np.clip(u, -1, 1) * .5 + .5) * 158).astype(np.float32), rows(X, LEN, .2), cv2.INTER_LINEAR); lit = np.interp(u, (-1, -.72, -.2, .45, 1), (1.16, 1.2, 1.02, .76, .54)); b = WOOD * (1 - ss((X - 26) / 60.))[..., None] + np.array(TRUNK) * ss((X - 26) / 60.)[..., None]; P.lay(np.clip(b * lit[..., None] + g * 1.9, 0, 255), A(d) * k)
    for v in np.linspace(-.8, .84, 9): P.on((92, 64, 48), ss((X - 6) / 16.) * P.line([(x, 115 + float(np.interp(x, X[0], (low - top) / 2)) * (v + .03 * math.sin(x * .1 + v * 9))) for x in np.linspace(4, 84, 20)], 1.2) * A(d) * k * .6)
    return P
TRUNK = (118, 88, 70)
def trunk():
    """what holds it: a great trunk behind, 60 wide, 368 px that repeat; darker than any wood he may touch"""
    P = Pic(80, 368); X, Y = P.x - 10, P.y; r = np.random.default_rng(3); u = (X - 30) / 30; g = cv2.remap(BARK, ((np.clip(u, -1, 1) * .5 + .5) * 158).astype(np.float32), rows(Y, 368 * 2)[: P.x.shape[0]] if False else rows(Y, 368), cv2.INTER_LINEAR); e = 30 + .9 * np.sin(tau * Y * 3 / 368) + .7 * np.sin(tau * Y * 7 / 368 + 1); d = e - np.abs(X - 30); P.lay(INKD, A(d + 2.2)); lit = np.interp(u, (-1, -.7, -.2, .5, 1), (.92, 1.16, 1.02, .74, .5)); P.lay(np.clip(np.array(TRUNK) * lit[..., None] + g * 1.8, 0, 255), A(d))
    for _ in range(26):
        x, y0, l = r.uniform(5, 55), r.uniform(0, 368), r.uniform(40, 130)
        for sh in (-368, 0, 368): P.on((52, 36, 32), P.line([(10 + x + 1.6 * math.sin(t * 5 + x), y0 + t * l + sh) for t in np.linspace(0, 1, 14)], r.uniform(1., 1.8) if False else 1.4) * A(d) * .6)
    return P
def stump():
    """a broken limb that stands up out of the branch: 56 wide, 190 high over its top; torn off above; in its foot a hole, and in the hole it glows: an ember comes out there"""
    P = Pic(190, 236); X, Y = P.x - 67, P.y - 16; base = 190; f = np.clip((Y - 118) / 72., 0, 1) ** 2.4; w = 27 + 62 * f + (1.4 * np.sin(Y / 15.) + .9 * np.sin(Y / 6.3)) * ss((140 - Y) / 50.); xx = X[0]; saw = 9 * np.abs(((xx * .085 + .2) % 1) - .4) + 5 * np.abs(((xx * .21) % 1) - .5) + 4 * np.sin(xx * .11); top = 8 + saw - 3; d = np.minimum(np.minimum(w - np.abs(X - 28), Y - top), (base + 16 - Y)); k = ss((base + 13 - Y) / 14.); P.lay(INKD, A(d + 2.3) * ss((base - 2 - Y) / 12.)); u = (X - 28) / w; g = cv2.remap(BARK, ((np.clip(u, -1, 1) * .5 + .5) * 158).astype(np.float32), rows(Y, LEN, .1), cv2.INTER_LINEAR); lit = np.interp(u, (-1, -.7, -.2, .5, 1), (.95, 1.2, 1.04, .76, .54)); c = WOOD * .82 * (1 - ss((Y - 150) / 40.) * -.18)[..., None]; P.lay(np.clip(c * lit[..., None] + g * 1.9, 0, 255), A(d) * k); tear = np.clip((26 + 8 * np.sin(xx * .3) - Y) / 3, 0, 1); P.on(SAP * .96, tear * A(d - 1.4)); [P.on((150, 104, 70), P.line([(67 + a, 18), (67 + a + 1, 46 + 6 * math.sin(a))], 1.) * tear * A(d - 1.4) * .7) for a in range(4, 54, 5)]
    r = np.random.default_rng(6)
    for q in range(13): v = -.85 + q * .142; P.on((92, 64, 48), P.line([(67 + 28 + float(27 + 62 * np.clip((y - 118) / 72., 0, 1) ** 2.4) * (v + .03 * math.sin(y * .06 + q)), y + 16) for y in np.linspace(30 + r.uniform(0, 40), base + 4 - r.uniform(0, 20), 26)], r.uniform(1., 1.7)) * A(d) * k * .62)
    hx, hy = 95, 16 + 158; h = ell(P, hx, hy, 13, 17); P.on((78, 50, 36), A(ell(P, hx, hy, 18, 22.5))); P.on((224, 186, 134), np.exp(-((ell(P, hx, hy, 17, 21.5) - 1.8) / 1.) ** 2) * .7); P.on((20, 10, 10), A(h + 1.4)); P.on((172, 52, 22), np.clip(ell(P, hx, hy + 3, 11, 13) / 6, 0, 1)); P.on((255, 146, 48), np.clip(ell(P, hx, hy + 6, 8.4, 9) / 5, 0, 1)); P.on((255, 232, 150), np.clip(ell(P, hx, hy + 9, 5, 4.4) / 3, 0, 1)); return P
def stub():
    P = Pic(96, 48); stem(P, [(6, 26, 14), (26, 25, 12.6), (52, 24.4, 12.), (76, 24, 12.2)], base=WOOD * .95, ink_=(8, 18, 0, 0), fade=(12, 0), seed=9, bite=.3); q = [(70, 12.6), (79, 12.2), (85, 14.5), (81.5, 17), (89, 20), (83, 23.4), (90.5, 27.4), (82, 30), (86, 33.6), (79, 36.4), (69, 36)]; m_ = P.poly(q, 2.); P.lay(INKD, P.line(q[1:-1], 3.4)); P.lay(SAP, m_ * ss((P.x - 69) / 5.)); [P.on((150, 104, 70), P.line([(72, y), (83, y + .4)], .9) * m_ * .7) for y in (16.4, 20.6, 24.8, 29, 33)]; return P
def cap():
    """the end of a branch that looks out beside its trunk: torn off, 30 px; its left edge is the branch's own cross cut"""
    P = Pic(44, 76); X, Y = P.x, P.y; end = 25 + 4.2 * np.sin(Y * .21 + 1.1) + 2.1 * np.sin(Y * .62 + 2); top = 16 + 2.4 * ss((X[0] - 8) / 18.); low = 54 - 3. * ss((X[0] - 8) / 18.); d = np.minimum(np.minimum(Y - top, low - Y), end - X); P.lay(INKD, A(d + 2.2)); c, u = shade(P, top, low); P.lay(c, A(d)); t = ss((X - 9 - 2.6 * np.sin(Y * .8)) / 5.); P.on(np.array((226, 194, 146.)), t * A(d - .6)); [P.on((150, 104, 70), P.line([(13, y), (26, y + .5)], .9) * A(d - 1) * .6) for y in np.arange(20, 52, 4.6)]; return P
def wrap():
    """where a branch goes through its trunk: the trunk's own bark grown over it, as old trees do; its top is the line he walks on (y 16), its middle at x 30"""
    P = Pic(60, 84); X, Y = P.x - 30, P.y; v = (Y - 40) / 34.; w = 17.5 + 6.5 * np.abs(v) ** 2.2 + 1.5 * np.sin(Y * .23) + .9 * np.sin(Y * .61 + X * .02); top = 15.2 + .010 * X ** 2; d = np.minimum(w - np.abs(X), Y - top); fade = ss((80 - Y) / 18.); P.lay(INKD, A(d + 1.9) * ss((70 - Y) / 14.)); u = np.clip(X / w, -1, 1); g = cv2.remap(BARK, ((u * .5 + .5) * 158).astype(np.float32), rows(Y, 368, .3), cv2.INTER_LINEAR); lit = np.interp(u, (-1, -.6, -.1, .5, 1), (.9, 1.16, 1.04, .8, .6)) * (1 + .22 * np.exp(-((Y - top - 3) / 3.) ** 2)); P.lay(np.clip(np.array(TRUNK) * lit[..., None] + g * 1.8, 0, 255), A(d) * fade)
    for q in np.linspace(-.72, .76, 6): P.on((52, 36, 32), P.line([(30 + float(np.interp(y, P.y[:, 0], w[:, 0])) * (q + .05 * math.sin(y * .2 + q * 7)), y) for y in np.linspace(19 + 3 * abs(q) * 3, 78, 18)], 1.3) * A(d - .5) * fade * .6)
    return P
def sprout(k):
    """a small leaf on a short stalk, its foot at 14, 34: apart from the wood, for it lies over in the breath before an ember comes"""
    P = Pic(34, 38); limb(P, [(14, 34.5, 1.5), (13.4, 27, 1.2), (14.6, 20, 1.)], base=(126, 158, 76), ink=1.1, grain=.3, seed=2); leafy(P, 14.4, 21, (15, 13)[k], 4.6, (-1.35, -1.85)[k]); leafy(P, 13.8, 27, (9, 11)[k], 3.2, (-.45, -.7)[k]) ; return P
PARTS = {'strip': (strip, PAD, 16), 'arm': (arm, 0, 96), 'trunk': (trunk, 10, 0), 'stump': (stump, 67, 206), 'stub': (stub, 6, 12), 'cap': (cap, 0, 16), 'char': (char, 0, 16), 'wrap': (wrap, 30, 16), **{f'{n}-{k}': ((lambda f=f, k=k: f(k)), *at) for n, f, c, at in (('black', black, 3, (PAD, 16)), ('glow', glow, 3, (PAD, 16)), ('strand', strand, 2, (PAD, 16)), ('warn', warn, 2, (50, 50)), ('bit', bit, 2, (6, 6)), ('sprout', sprout, 2, (14, 34))) for k in range(c)}}
if __name__ == '__main__':
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else None; J = json.load(open(out + '/branch.json')) if only else {}; ims = {}
    for n, (f, ox, oy) in PARTS.items():
        if only and not any(n.startswith(q) for q in only): continue
        i = f().small(); J[n] = (ox, oy); ims[n] = i; i.save(f'{out}/branch-{n}.png')
    json.dump(J, open(out + '/branch.json', 'w'), indent=0); C = Image.new('RGB', (2300, 1900), (120, 138, 112)); x = y = row = 0
    for n, i in ims.items():
        if x + i.width > 2300: x, y, row = 0, y + row + 10, 0
        C.paste(i, (x, y), i); x += i.width + 10; row = max(row, i.height)
    C.crop((0, 0, 2300, y + row)).save(out + '/_branch.png')
