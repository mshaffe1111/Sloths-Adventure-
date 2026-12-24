"""THE GOLEM'S HAND (ART-W6, 12-23): buried in 7-6 and 7-7 (greatHandArt.ts), awake in 7-10 (copyHandPiece.ts). One stone, one make: gray, cooler than the hall's wall, fitted blocks with black
seams as in his face, his broken ring cut into wrist and back. PARTS=<dir> python3 hand.py [name ...] && python3 atlas.py <dir> hand   -> hand.webp, hand.json. (0, 0) of a part: see its line."""
import faces as F
from faces import *
F.FN.clear(); part = F.part
COOL = os.environ.get('COOL'); GRAY, LIGHT = (118, 126, 137) if COOL else (128, 125, 114), (255, 217, 138); K = dict(dark=(44, 48, 57) if COOL else (52, 50, 49), lit=(1.3, 1.29, 1.26) if COOL else (1.3, 1.28, 1.2), light=(-.42, -.8, .5)); PALEST = (206, 214, 222) if COOL else (222, 216, 194)
def rr(x0, y0, x1, y1, a, b=None, c=None, d=None):
    """a block: corners cut round by a (upper left), b (upper right), c (lower right), d (lower left)"""
    b = a if b is None else b; c = a if c is None else c; d = b if d is None else d; q = .45
    return f'M{x0 + a} {y0} L{x1 - b} {y0} C{x1 - b * q} {y0} {x1} {y0 + b * q} {x1} {y0 + b} L{x1} {y1 - c} C{x1} {y1 - c * q} {x1 - c * q} {y1} {x1 - c} {y1} L{x0 + d} {y1} C{x0 + d * q} {y1} {x0} {y1 - d * q} {x0} {y1 - d} L{x0} {y0 + a} C{x0} {y0 + a * q} {x0 + a * q} {y0} {x0 + a} {y0} Z'
def block(o, d, seed, tone=1., tall=8, wide=12, cuts=(), wob=.35, line=1.2, chips=(), more=None, planes=.7, fall=.4, **kw):
    """one stone of him, over what is there, its shade on it"""
    m = o.mask(d, wob, chips)
    if fall: shadow(o, m, 1.2, 2.2, 1.8, fall)
    h = dome(o, m, tall, wide, 1.6); h = h + more if more is not None else h
    carve(o, m, h, tuple(c * tone for c in GRAY), seed, cuts=[(o.groove(p, w, j), z) for p, w, j, z in cuts], planes=planes, line=line, grain=kw.pop('grain', 1.), edge=kw.pop('edge', 3.2), soft=kw.pop('soft', .8), **{**K, **kw}); return m
def bone(p, q, w0, w1, r0=.3, r1=.3, waist=.07, off=0.):
    """the outline of a finger's joint from p to q, w0 and w1 thick there, its ends cut round (r: 1 a whole half circle), a little slimmer in its middle"""
    n = 26; (x0, y0), (x1, y1) = p, q; L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; t = np.linspace(0, 1, n * 4) * L; w = lerp(w0, w1, t / L) / 2 * (1 - waist * np.sin(t / L * math.pi)); a, b = max(.6, w0 / 2 * r0), max(.6, w1 / 2 * r1)
    w = w * (1 - (1 - np.sqrt(np.clip(1 - np.clip(1 - t / a, 0, 1) ** 2, 0, 1))) * min(1, r0 + .15)) * (1 - (1 - np.sqrt(np.clip(1 - np.clip(1 - (L - t) / b, 0, 1) ** 2, 0, 1))) * min(1, r1 + .15)); up = [(x0 + ux * c + uy * k, y0 + uy * c - ux * k) for c, k in zip(t, w)]; dn = [(x0 + ux * c - uy * k, y0 + uy * c + ux * k) for c, k in zip(t, w)]
    return 'M' + ' L'.join(f'{a:.2f} {b:.2f}' for a, b in up + dn[::-1]) + ' Z'
def gap(o, d): paint(o, o.mask(d, .2), (22, 23, 28))
def ring(o, x, y, r, w=2., deep=3.2):
    """his sign: a spiral, wound out from its middle (it was two open rings, and they read as a letter in a ring: the lead, 12-24)"""
    n = 1.75 if r < 9 else 2.35; return [('M' + ' L'.join(f'{x + math.cos(a) * r * (.1 + .9 * u):.2f} {y + math.sin(a) * r * (.1 + .9 * u):.2f}' for u, a in ((u, .9 - TAU * n * u) for u in np.linspace(0, 1, 60))), w, .04, deep)]
def lit(o, g):
    """a cut line that glows"""
    paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), 2.6 * S) * 2.4, 0, 1), LIGHT, .5); paint(o, cv2.GaussianBlur(g, (0, 0), .5 * S), LIGHT, 1.); paint(o, cv2.GaussianBlur(nd.binary_erosion(g > .6, iterations=S // 3).astype(np.float32), (0, 0), .4 * S), (255, 246, 214), .9)
def tread(o, m, x0, x1, y, tall=3.4):
    """where he stands: flat, worn pale by the light, all along"""
    t = m * smooth(tall + .8, tall - .4, o.gy - y) * smooth(x0, x0 + 3, o.gx) * smooth(x1, x1 - 3, o.gx); o.over(np.array(PALEST, float) * (.74 + .26 * skin(o, 9)), t); paint(o, smooth(tall + 2.4, tall + .6, o.gy - y) * smooth(tall - .4, tall + .8, o.gy - y) * m, (40, 43, 52), .5)
def worn(o, x, y, rx, ry, k=.8, turn=0.):
    """HIS WORN FINGERTIP, the pointing finger's, in every picture: rubbed smooth and pale by all the hands that ever touched it"""
    c, s_ = math.cos(turn), math.sin(turn); u, v = (o.gx - x) * c + (o.gy - y) * s_, -(o.gx - x) * s_ + (o.gy - y) * c; q = np.hypot(u / rx, v / ry) + o.noise(9, 77) * .1; a = smooth(1.12, .42, q) * smooth(.75, 1, o.a)
    g = o.rgb.mean(2, keepdims=True); d = smooth(34, 62, g[..., 0]); pale = np.array(PALEST, float) * (.66 + .38 * np.clip(cv2.GaussianBlur(g[..., 0], (0, 0), 1.2 * S) / 205, 0, 1))[..., None]; o.over(pale, a * k * d)
def whorls(o, x, y, r, w=1.3, n=3, deep=2.2, turn=0.):
    f = lambda q: 'M' + ' L'.join(f'{x + (math.cos(a) * q) * math.cos(turn) - (q * .3 + math.sin(a) * q) * math.sin(turn):.2f} {y + (math.cos(a) * q) * math.sin(turn) + (q * .3 + math.sin(a) * q) * math.cos(turn):.2f}' for a in np.linspace(math.pi * .86, math.pi * 2.14, 18)); return [(f(r * (.3 + .7 * k / max(1, n - 1))), w, .08, deep) for k in range(n)]
# ---------------- THE FINGER that stands: 104 wide. `tip` (0, 0) its upper left, flat on top from x 12 to 92; 118 high, what is under it comes 22 up behind it
RINGS = [32 * (.2 + .8 * k / 3) for k in range(4)]
def whorl(k): r = RINGS[k]; y = 60 + r * .25; return 'M' + ' L'.join(f'{52 + math.cos(a) * r * (1.06 if k > 1 else 1):.2f} {y + math.sin(a) * r * .9:.2f}' for a in np.linspace(math.pi * .84, math.pi * 2.16, 26))
@part('tip', -6, -4, 116, 130)
def _(o):
    d = 'M17 1 L86 1 C97 2 102 10 102.5 24 L101 86 C100 105 90 116 76 117 L28 117 C13 116 4 105 3 86 L1.5 24 C2 10 8 2 17 1 Z'; foot = [('M14 101 C34 109 70 109 90 101', 2.2, .4, 3.6), ('M22 108.5 C42 113 62 113 82 108.5', 1.6, .3, 2.4)]
    cuts = [(whorl(k), 2.7, .16, 3.6) for k in range(4)] + [('M34 88 Q52 95 70 88', 2.1, .3, 2.6)] + foot + [('M97 34 L89 41 L92 50 L86 58', 1.7, .7, 3.4), ('M72 3 L76 12 L70 18', 1.5, .5, 2.8)]
    m = block(o, d, 401, 1.04, 13, 26, cuts, .7, 1.35, [(103, 66, 5), (1, 48, 4)], more=5 * o.bump(52, 58, 44, 48), planes=.55, fall=0); worn(o, 51, 14, 52, 24, .85); tread(o, m, 9, 95, 1, 4.6)
    hang(o, [(2, 92), (8, 99), (16, 104), (26, 107)], 403, .5, .7, 1)
for k in range(4):
    @part(f'print{k}', 8, 20, 88, 80)
    def _(o, k=k): lit(o, o.groove(whorl(k), 2.9, .1))
# `joint1`, `joint2`, `joint3`: under it, 104 wide like the tip and 134 high, one every 110, each a little narrower and darker; from the fourth on `joint3` again. (0, 0) its upper left
for k in (1, 2, 3):
    @part(f'joint{k}', -4, -2, 112, 140)
    def _(o, k=k):
        i = 3.5 + 4 * k; a, b, t = i, 104 - i, (1., .92, .8, .68)[k]; j = 116 + (k % 2) * 2; d = f'M{a + 12} 0 L{b - 12} 0 C{b - 2} 2 {b - 1} 12 {b - 2} 24 C{b - 6} 48 {b - 5} 74 {b} 100 C{b + 1} 118 {b - 6} 132 {b - 20} 133 L{a + 20} 133 C{a + 6} 132 {a - 1} 118 {a} 100 C{a + 5} 74 {a + 6} 48 {a + 2} 24 C{a + 1} 12 {a + 2} 2 {a + 12} 0 Z'
        c = [(f'M{a + 7} {j} C{a + 24} {j + 7} {b - 24} {j + 7} {b - 7} {j}', 2., .4, 3.4), (f'M{a + 14} {j + 7} C{a + 30} {j + 11} {b - 30} {j + 11} {b - 14} {j + 7}', 1.5, .3, 2.2)]
        c += [[(f'M{a} 58 L{a + 16} 62 L{a + 34} 57 L52 63 L{b - 22} 59 L{b} 64', 2.5, .5, 5.), (f'M54 63 L50 84 L56 {j + 3}', 2.3, .5, 4.4)], [(f'M{a} 74 L{a + 22} 70 L48 76 L{b - 20} 71 L{b} 75', 2.5, .5, 5.), ('M44 22 L49 40 L45 58 L48 75', 2.3, .6, 4.4)], [(f'M{a} 52 L46 57 L{b} 51', 2.5, .5, 5.), (f'M60 56 L57 80 L62 {j + 3}', 2.3, .5, 4.4)]][k - 1]
        block(o, d, 410 + k, t, 13, 26, c, .7, 1.3, [(b + 1, 88, 5)] if k == 2 else [(a - 1, 40, 4)], planes=.6, fall=0); hang(o, [[(b - 26, 121), (b - 14, 119), (b - 3, 112)], [(a, 108), (a + 10, 118), (a + 24, 121)], [(b - 30, 122), (b - 6, 115)]][k - 1], 420 + k, .5, .8, 1.); paint(o, smooth(40, 14, o.gy) * o.a, (14, 15, 20), .5)
# ---------------- THE PALM, seen from its side, flat on top from x 0 to 244 at y 0: (0, 0) its upper left. All of it in one picture; under it `wrist`, behind it `arm` over and over from y 180 on, one every 176 (the lowest first, then up, `wrist`, `palm`, what glows)
# (THICK, like the four tips: he is heavy and kind, never bony. Each block sits on the next, no gap. A finger: its points from the tip to the root, how thick, its tone; the furthest first)
FING = [([(16, 60), (76, 59), (150, 56)], 38, .7, 433), ([(1, 21.6), (72, 21.6), (150, 21.6)], 43, 1.04, 437)]
def stout(o, P, w, t, seed, near=False, k=1.):
    """a thick finger, root first, each block over the one behind it, two worn creases where it bends"""
    n = len(P) - 1; put = block if k == 1 else knuckles
    for i in range(n - 1, -1, -1):
        p, q = P[i], P[i + 1]; L = math.hypot(q[0] - p[0], q[1] - p[1]); ux, uy = (q[0] - p[0]) / L, (q[1] - p[1]) / L; e = 5 * k if i < n - 1 else 0; q = (q[0] + ux * e, q[1] + uy * e); nx, ny = -uy, ux; W = w * (1 - .05 * (i == 0) - .03 * (i > 1)); g = []
        for b, z, r in ((9, 1.9, .40), (15, 1.3, .31)) if L > 24 * k and i < n - 1 or i == 0 else (): c = (q[0] - ux * b * k, q[1] - uy * b * k); g.append((f'M{c[0] - nx * W * r:.1f} {c[1] - ny * W * r:.1f} Q{c[0] + ux * 5 * k:.1f} {c[1] + uy * 5 * k:.1f} {c[0] + nx * W * r:.1f} {c[1] + ny * W * r:.1f}', z * (.55 + .45 * k), .3 * k, 3. * (.6 + .4 * k)))
        d = bone(p, q, W, W * 1.02, .95 if i == 0 else .3, .3, .05 if not near else .0)
        if near and i == 0: x, y = p; d = f'M{x + 18} 0 L{q[0] - 5} 0 C{q[0]} 1 {q[0] + 1} 8 {q[0] + .6} 22 C{q[0] + 1} 34 {q[0] - 1} {w - 1} {q[0] - 8} {w} L{x + 24} {w - 1} C{x + 7} {w - 3} {x} {w * .72} {x} {w * .46} C{x} {w * .2} {x + 6} 1 {x + 18} 0 Z'
        elif near: d = rr(p[0], 0, q[0], w - 1, 5)
        if k == 1: block(o, d, seed + i * 11, t, 11, 17, g, .45, 1.25, planes=.5, fall=.5)
        else: knuckles(o, d, seed + i * 11, t, cuts=g, fall=.45)
def palm(o, fing=None):
    Q = fing or FING
    if not fing: gap(o, 'M128 6 L150 6 L150 72 L132 70 Z')
    for i, (P, w, t, seed) in enumerate(Q):
        stout(o, P, w, t, seed, not fing and i == len(Q) - 1)
        if i < len(Q) - 1: N = Q[i + 1]; paint(o, cv2.GaussianBlur(nd.shift(sum(o.mask(bone(N[0][k], N[0][k + 1], N[1], N[1])) for k in range(len(N[0]) - 1)).clip(0, 1), (4 * S, 1 * S), order=1), (0, 0), 3 * S) * o.a, (12, 13, 16), .55)
    gap(o, 'M140 3 L236 3 L241 28 L232 66 L206 74 L160 72 L146 58 Z')
    block(o, 'M136 0 L188 0 L186 24 L190 41 L139 43 C135 30 135 14 136 0 Z', 451, 1.02, 9, 16, [], .5, 1.15)
    block(o, 'M190 0 L233 0 C240 1 243 8 243 20 C243 32 241 42 237 49 L193 45 L188.6 24 Z', 453, .98, 10, 17, [('M243 26 C234 27 230 34 222 36', 1.7, .6, 3.4)], .5, 1.2, [(243, 12, 3.4)])
    block(o, 'M139.6 45 L192 44 L236 51.5 C231 64 222 73 206 76 L166 75 C150 72 142 60 139.6 45 Z', 455, .84, 10, 16, [('M190 46 L186 60 L192 74', 2.2, .4, 4.2)], .5, 1.2)
    worn(o, *((14, 20, 24, 22) if not fing else (fing[-1][0][0][0] * .9 + fing[-1][0][1][0] * .1, fing[-1][0][0][1] * .9 + fing[-1][0][1][1] * .1, 25, 25)), .95)
    # (the thumb before it, hanging a little)
    block(o, 'M172 47 C184 39 204 40 214 48 C222 56 218 68 206 70 C194 72 180 71 171 65 C166 59 167 52 172 47 Z', 461, 1.06, 9, 13, (), .4, 1.15); block(o, 'M122 58 C128 52 150 49 170 48.6 C174 53 173 62 168 67.6 C150 71 132 76 124 74 C116 71 116 63 122 58 Z', 463, 1.1, 8, 11, [('M148 51 Q152 60 147 70', 1.8, .3, 3.)], .4, 1.15)
    if fing: tread(o, o.mask('M136 0 L241 0 L241 6 L136 6 Z') * smooth(.4, .9, o.a), 137, 240, 0, 3.6); hang(o, [(196, 50), (212, 52), (228, 52), (238, 44)], 465, .7, .9, 1.); return
    m = o.mask('M0 0 L241 0 L241 6 L0 6 Z') * smooth(.4, .9, o.a); tread(o, m, 4, 240, 0, 3.6)
    for x in (77, 137, 189.2): paint(o, o.groove(f'M{x} 0 L{x} 7', 1.5, .1, False) * o.a, (30, 32, 39), .85)
    hang(o, [(196, 50), (212, 52), (228, 52), (238, 44)], 465, .7, .9, 1.); hang(o, [(60, 42), (70, 43), (84, 43)], 467, .5, .8, 1.); hang(o, [(82, 73), (94, 73), (104, 73)], 468, .4, .6, 1.); hang(o, [(142, 41), (156, 43), (166, 42)], 469, .45, .7, 1.)
part('palm', -5, -4, 256, 94)(palm)
# `fold0`, `fold1`: the fingers on their way from standing to lying, in place of `palm` (the same (0, 0); they stand over the line he will stand on: they are down before he is there)
FOLD = [[(96, 56, 74, (205, 26), 38, .72, 441), (112, 78, 88, (185, 26), 41, .82, 443), (118, 98, 98, (165, 26), 43, .93, 445), (110, 120, 110, (148, 28), 43, 1.04, 437)], [(100, 104, 112, (190, 28), 38, .7, 441), (116, 126, 128, (178, 28), 41, .8, 443), (128, 147, 144, (166, 28), 43, .91, 445), (138, 166, 160, (150, 27), 43, 1.04, 437)]]
for n, q in enumerate(FOLD):
    A = [([(R0[0] + math.cos(math.radians(a1)) * L * .52 + math.cos(math.radians(a0)) * L * .48, R0[1] - math.sin(math.radians(a1)) * L * .52 - math.sin(math.radians(a0)) * L * .48), (R0[0] + math.cos(math.radians(a1)) * L * .52, R0[1] - math.sin(math.radians(a1)) * L * .52), R0], w, t, sd) for L, a0, a1, R0, w, t, sd in q]
    part(f'fold{n}', -14, -118, 284, 208)(lambda o, A=A: palm(o, A))
for k in (0, 1):  # (what glows as it hears: first the joints by the tips, then those by the palm)
    @part(f'crease{k}', -5, -4, 256, 94)
    def _(o, k=k):
        g = np.zeros_like(o.a)
        for i, (P, w, *_) in enumerate(FING):
            x, y = (P[1][0] + 5.4, P[1][1]) if not k else (138, P[1][1] - 1); h = w * .5 - 2; v = o.groove(f'M{x} {y - h} Q{x + 2} {y} {x - .4} {y + h}', 2.4, .1, False)
            if i == 0: v = v * smooth(FING[1][1] - 1, FING[1][1] + 1, o.gy)
            g = np.maximum(g, v)
        lit(o, g * (1 - o.mask('M118 62 C122 52 160 44 214 48 L214 76 L118 78 Z')))
@part('wrist', 132, 44, 120, 150)
def _(o):
    t = .76; gap(o, 'M160 52 L228 50 L240 184 L151 184 Z'); block(o, 'M146 54 L236 50 C233 70 226 88 225 103 L167 105 C163 90 154 72 146 54 Z', 471, t, 13, 24, [('M193 58 C189 72 199 86 195 103', 2.3, .5, 4.4)], .5, 1.25)
    block(o, 'M154 128 C166 125 224 124 238 127 C243 144 245 164 243 182 C214 185 176 185 149 182 C147 164 149 146 154 128 Z', 475, t * .94, 15, 30, [('M186 128 C180 146 188 164 183 183', 2.4, .6, 4.8), ('M184 152 C204 158 224 150 244 154', 2.2, .5, 4.4)], .5, 1.25, ())
    # (the band he wears, his sign on it)
    block(o, 'M158 103 C180 107 214 106 232 101 C236 109 237 118 236 126 C214 131 178 132 155 128 C154 119 155 110 158 103 Z', 473, t * 1.18, 8, 10, [('M158 108.5 Q196 113 233 106.5', 1.6, .15, 2.6), ('M156 122.5 Q196 127 236 120.5', 1.6, .15, 2.6)] + ring(o, 197, 117, 5.6, 1.5, 2.6), .35, 1.25)
    hang(o, [(157, 127), (170, 130), (186, 131)], 477, .55, 1., 1.); paint(o, smooth(88, 60, o.gy) * o.a, (12, 13, 18), .5)
@part('arm', 132, -6, 120, 190)
def _(o):
    """176 high, end to end: two great stones side by side, swelling like a forearm, each a little lower than the other"""
    t = .7; paint(o, o.mask('M149 0 L243 0 L243 176 L149 176 Z'), (20, 21, 26)); C = 'M{0} {1} C{2} {3} {4} {5} {6} {7} '
    def st(d, s, z, c=()): block(o, d, s, t * z, 15, 24, c, .5, 1.25, fall=.3)
    st('M149 .8 C158 .8 172 .8 182 .8 C177 14 187 30 183 46 C172 50 158 49 146 46 C147 30 148 14 149 .8 Z', 481, .97); st('M185 .8 C204 .8 226 .8 243 .8 C246 26 247 52 243 76 C226 81 206 80 189 75 C184 62 192 48 187 34 C183 22 187 12 185 .8 Z', 483, 1.04, [('M244 30 C236 32 233 42 226 45 C222 48 224 54 220 58', 1.7, .7, 3.4)])
    st('M146 49 C158 52 172 53 184 49 C190 60 182 74 188 88 C194 104 184 120 190 134 C174 139 156 138 146 134 C141 106 141 76 146 49 Z', 485, 1.03, [('M143 100 C152 98 158 106 166 104', 1.7, .7, 3.4)]); st('M190 78 C206 83 226 84 242 79 C247 98 246 116 241 132 C224 137 208 137 193 133 C188 118 196 106 192 92 Z', 487, .95)
    st('M147 137 C158 141 176 142 190 137 C196 148 186 162 183 175 L149 175.4 C148 162 146 150 147 137 Z', 489, .94); st('M193 136 C208 140 226 140 241 135 C244 150 244 164 243 175.4 L186 175 C188 162 198 150 193 136 Z', 491, 1.)
    hang(o, [(212, 139), (226, 139), (241, 135)], 495, .5, .9, 1.)
# ---------------- FOUR FINGERTIPS ahead of the palm: `tip1` .. `tip4` (46, 52, 50, 42 wide, 86 high; tip1 is the pointing finger's, worn), under each `under`, 52 wide and 102 high, one every 84: draw it as wide as its finger. (0, 0) the middle of the top
for i, w in enumerate((46, 52, 50, 42)):
    @part(f'tip{i + 1}', -32, -4, 64, 96)
    def _(o, i=i, w=w):
        r = w / 2; d = f'M0 0 C{r * .62} 0 {r} {r * .5} {r} {r * 1.05} L{r - 1} 66 C{r - 1} 78 {r - 8} 86 {r - 14} 86 L{-r + 14} 86 C{-r + 8} 86 {-r + 1} 78 {-r + 1} 66 L{-r} {r * 1.05} C{-r} {r * .5} {-r * .62} 0 0 0 Z'
        block(o, d, 601 + i, (1., 1.02, .98, .94)[i], 10, 19, whorls(o, 0, 32, r * .62, 2., 3, 3.) + [(f'M{-r + 5} 73 Q0 79 {r - 5} 73', 1.8, .3, 3.2)] + ([(f'M{r} 50 L{r - 7} 54 L{r - 6} 61', 1.4, .5, 2.8)] if i % 2 else []), .6, 1.2, [(-r, 58, 3.4)] if i == 2 else [], fall=0, planes=.5)
        if i == 0: worn(o, 0, 14, 24, 25, 1.)
        hang(o, [(-r + 3, 73), (-r + 10, 76), (-r + 18, 78)] if i in (0, 2) else [(r - 17, 78), (r - 8, 76), (r - 2, 72)], 611 + i, .42, .8, 1.)
@part('under', -32, -4, 64, 112)
def _(o): block(o, 'M-18 0 L18 0 C24 3 24 14 23 26 C20 44 20 60 24 78 C25 92 20 102 11 102 L-11 102 C-20 102 -25 92 -24 78 C-20 60 -20 44 -23 26 C-24 14 -24 3 -18 0 Z', 615, .8, 11, 20, [('M-23 44 L-6 48 L22 43', 2.2, .5, 4.6), ('M2 47 L-1 66 L4 88', 2., .5, 4.), ('M-19 90 Q0 97 19 90', 1.7, .3, 3.)], .6, 1.2, fall=0); paint(o, smooth(34, 12, o.gy) * o.a, (14, 15, 18), .5)
# ---------------- THE OPEN HAND, its palm to us, fingers up. (0, 0) the middle of its wrist. `open` 236 high; `openS` the small one of 7-9 and 7-10, 118 high, with lines of its own strength
def openhand(o, k):
    Q = lambda d: re.sub(r'-?\d+\.?\d*', lambda m: f'{float(m[0]) * k:.2f}', d); lw = .62 + .38 * k; B = lambda d, s, t, cuts=(), tall=11, wide=18, **q: block(o, Q(d), s, t, tall * k + 1, wide * k + 1, [(Q(p), w * lw, j * k, z * lw) for p, w, j, z in cuts], .5 * k, 1.25 if k == 1 else 1.05, edge=1.6 + 1.6 * k, soft=.5 + .3 * k, **q)
    gap(o, Q('M-32 -16 L38 -16 L52 -70 L50 -112 L-50 -112 L-52 -78 Z'))
    for i, (x, a, L, w, t) in enumerate(((-42, 101, 1., 27, 1.04), (-14.5, 94, 1.14, 28.5, 1.), (14, 86.5, 1.07, 27.5, .97), (41, 78, .84, 24, .93))):
        a = math.radians(a); y0 = -112 + abs(x) * .14; at = lambda l: (x * k + math.cos(a) * l * k, (y0 - math.sin(a) * l) * k); J = (0, 42 * L, 74 * L, 106 * L)
        paint(o, o.mask(bone(at(-6), at(J[3] - 8), w * k * .74, w * k * .66)), (20, 21, 24))
        for j in (0, 1, 2):
            wd = w * k * (1 - .06 * j); p, q = at(J[j] - (4 if not j else 1.2)), at(J[j + 1] - .6); c = [] if j < 2 else whorls(o, *at(J[2] + 17 * L), wd * .3, 1.35 * lw, 3 if k == 1 else 2, 2.4 * lw, math.pi / 2 - a); block(o, bone(p, q, wd * 1.03, wd, .36, .36 if j < 2 else 1., .07), 631 + i * 4 + j, t, 8 * k + 1, 12 * k + 1, c, .3 * k, 1.2 if k == 1 else 1.05, edge=1.4 + 1.6 * k, soft=.5 + .3 * k, planes=.4)
        if i == 0: worn(o, *at(J[3] - 10), w * k * .6, 21 * k, 1., math.pi / 2 - a)
    B('M-56 -108 C-40 -118 -14 -119 0 -117 C16 -119 42 -117 55 -106 C58 -92 58 -84 56 -76 C30 -66 -20 -70 -54 -84 C-58 -94 -58 -100 -56 -108 Z', 651, 1., [('M-28 -116 C-30 -104 -24 -92 -28 -78', 1.9, .5, 3.6), ('M27 -117 C24 -106 31 -92 28 -74', 1.9, .5, 3.6)])
    B('M56 -73 C59 -52 56 -30 45 -16 C36 -11 20 -10 6 -10 C-2 -26 0 -52 12 -67 C28 -66 44 -68 56 -73 Z', 653, .96, [('M54 -44 C42 -42 34 -30 22 -30', 1.7, .7, 3.4)]); B('M-54 -81 C-34 -72 -12 -68 9 -67 C-1 -52 -4 -28 3 -10 C-10 -9 -24 -10 -34 -13 C-48 -24 -57 -52 -54 -81 Z', 655, 1.04, [('M-50 -66 C-30 -60 -14 -44 -12 -14', 1.8, .4, 3.2)])
    # (the thumb: its ball, two joints)
    p = [(-44, -34), (-66, -62), (-84, -88), (-92, -114)]
    paint(o, o.mask(bone((-44 * k, -34 * k), (-88 * k, -100 * k), 22 * k, 18 * k)), (20, 21, 24))
    for j, (w0, w1, r1) in enumerate(((34, 30, .4), (29, 27, .4), (27, 24, 1.))): block(o, bone(tuple(c * k for c in p[j]), tuple(c * k for c in p[j + 1]), w0 * k, w1 * k, .4, r1, .04), 661 + j, 1.02, 9 * k + 1, 13 * k + 1, whorls(o, -89 * k, -103 * k, 7.6 * k, 1.35 * lw, 2, 2.4 * lw, -.3) if j == 2 else (), .3 * k, 1.2 if k == 1 else 1.05, edge=1.4 + 1.6 * k, soft=.5 + .3 * k, planes=.4)
    B('M-34 -14 L40 -14 C44 -4 44 4 42 12 L-38 12 C-40 4 -40 -4 -34 -14 Z', 667, 1.1, [('M-37 -7 Q0 -2 42 -7', 1.6, .15, 2.6), ('M-39 6 Q0 11 42 6', 1.6, .15, 2.6)], 7, 10)
    for a, b, sd in (((-34, -112), (-18, -115), 671), ((4, -115), (18, -115), 673), ((36, -110), (52, -106), 675), ((-62, -52), (-50, -44), 677)): hang(o, [(a[0] * k, a[1] * k), ((a[0] + b[0]) / 2 * k, (a[1] + b[1]) / 2 * k + .6), (b[0] * k, b[1] * k)], sd, .5 * k + .08, .8, 1.)
part('open', -112, -246, 188, 262)(lambda o: openhand(o, 1.)); part('openS', -58, -125, 98, 133)(lambda o: openhand(o, .5))
# ================ AWAKE, 7-10: the same stones, the hand 66 wide. In the piece's own px; a = the hand's x, b = the ground under it, f = the way it faces
def knuckles(o, d, seed, t=1., **k): return block(o, d, seed, t, 5, 7, line=1.05, edge=2.4, soft=.6, wob=.25, **k)
# `lies`: palm up on the floor, as he found it in 7-6. (0, 0) = (a, b)
UPS = [([(-72, -45), (-44, -32), (-8, -20)], 18, .72, 501), ([(-82, -35), (-50, -23), (-10, -16)], 19.5, .88, 505), ([(-81, -19), (-49, -11.4), (-12, -11.5)], 20.4, 1.06, 507)]
@part('lies', -100, -66, 150, 72)
def _(o):
    paint(o, smooth(1, .3, np.hypot((o.gx + 14) / 62, (o.gy + .5) / 4.4)), (12, 13, 17), .55)
    for j, (P, w, t, seed) in enumerate(UPS):
        if j == 1: knuckles(o, bone((15, -22), (1, -40), 20, 18, .5, .4), 511, .92); knuckles(o, bone((2, -37), (-8, -53), 18.6, 16, .3, 1.), 513, 1.02)  # (the thumb, behind the near fingers)
        stout(o, P, w, t, seed, k=.5)
    worn(o, -80, -18.6, 13, 11, 1.); hang(o, [(-50, -19), (-42, -20)], 518, .32, .6, 1.)
    knuckles(o, 'M-22 -21 C-10 -28 10 -30 24 -28 L21 -14 L24 -2 C8 1 -10 0 -20 -3 C-25 -9 -26 -16 -22 -21 Z', 515, 1., cuts=[('M-8 -26 C-10 -18 -4 -12 -8 -1', 1.7, .4, 3.4)]); knuckles(o, 'M25.5 -28 C34 -28 42 -26 44 -22 C46 -14 44 -6 41 -1.6 L26 -1.4 L23 -14 Z', 517, .92)
    tread(o, o.mask('M-22 -21 C-10 -28 10 -30 24 -28 L24 -25 C8 -27 -8 -25 -20 -18 Z', .1), -24, 25, -29, 12); hang(o, [(4, -27), (14, -27), (24, -26)], 519, .34, .8, 1.)
# `back`: the back of it, fingers down. (0, 0) the middle of its top; 66 wide, 52 high (standing: (a, b - 50 rise - 52); on the vine: (a, b - 100))
@part('back', -40, -5, 80, 64)
def _(o):
    knuckles(o, 'M-27 1 C-14 -1 14 -1 27 1 C33 4 34 14 33.4 26 C34 38 33 46 28 50 L-28 50 C-33 46 -34 38 -33.4 26 C-34 14 -33 4 -27 1 Z', 521, 1., cuts=[('M-33 32 C-22 27 -20 14 -23 0', 1.8, .4, 3.8), ('M34 30 C24 26 21 12 24 0', 1.8, .4, 3.8)] + ring(o, 0, 17, 9, 2., 3.2), more=3 * o.bump(0, 18, 24, 18))
    for i, x in enumerate((-24.4, -8.2, 8.2, 24.4)): knuckles(o, bone((x, 36 + abs(x) * -.06), (x, 54 + abs(x) * -.1), 16.4, 15, .8, .8, .02), 523 + i, 1.08 - .05 * i)
    hang(o, [(-31, 6), (-24, 2), (-14, .6)], 529, .4, .8, 1.); hang(o, [(-19, 40), (-13.4, 41)], 527, .3, .6, 1.); hang(o, [(12, 41), (20, 40)], 528, .34, .7, 1.)
# `fistR`, `fistL`: it punches right, left. (0, 0) its middle; 76 wide, 68 high
def fist(o, f):
    M = lambda d: re.sub(r'(-?[\d.]+) (-?[\d.]+)', lambda q: f'{float(q[1]) * f:g} {q[2]}', d)
    knuckles(o, M('M-20 -32 C-6 -35 8 -34 20 -31 L22 31 C8 34 -10 33 -22 30 C-34 26 -38 14 -37.4 -1 C-38 -16 -33 -28 -20 -32 Z'), 531, .97, cuts=[(M('M-37 12 C-26 10 -20 20 -14 33'), 1.9, .4, 3.8), (M('M4 -34 C0 -26 4 -20 0 -14'), 1.8, .5, 3.4)] + ring(o, -12 * f, -3, 9.4, 2., 3.2), more=4 * o.bump(-12 * f, -2, 22, 26))
    for i in range(4): y = -25.4 + i * 16.6; e = (0, 2.6, 1.6, -2)[i]; knuckles(o, bone((9 * f, y), ((38 + e) * f, y + .4), 17, 16.4, .5, .75, .03), 533 + i, 1.1 - .07 * i)
    knuckles(o, M('M-6 15 C2 10 14 9 22 11 C27 14 27 21 22 24 C12 26 2 27 -7 24 C-10 21 -10 18 -6 15 Z'), 539, 1.06); hang(o, sorted([(-32 * f, -22), (-24 * f, -29), (-14 * f, -33)]), 541, .42, .9, 1.); hang(o, sorted([(9 * f, -18), (18 * f, -17.4)]), 543, .3, .5, 1.); hang(o, sorted([(10 * f, 14.6), (22 * f, 15)]), 545, .3, .5, 1.); worn(o, 32 * f, -25, 11, 9, 1.)
part('fistR', -46, -42, 92, 84)(lambda o: fist(o, 1)); part('fistL', -46, -42, 92, 84)(lambda o: fist(o, -1))
# a finger in two: `segA` (0, 0) its root, 30 long, pointing down; `segB` its tip, the same, its end round. Turn each to where it goes and stretch it to its length (between 20 and 40)
@part('segA', -13, -8, 26, 46)
def _(o): knuckles(o, bone((0, -6), (0, 35), 18, 17.4, .8, .8, .1), 551, .98, cuts=[('M9 12 C4 13 3 18 -1 19', 1.2, .4, 2.6)])
for n in ('segB', 'segW'):  # (`segW`: the pointing finger's, worn)
    @part(n, -13, -8, 26, 46)
    def _(o, n=n): knuckles(o, bone((0, -6), (0, 36), 17.6, 16.4, .8, 1., .07), 553, 1.06, cuts=[('M-6 25 Q0 28 6 25', 1.1, .15, 2.2)]); n == 'segW' and worn(o, 0, 27, 10.5, 13, 1.)
# `legA`, `legB`, `legW`: the two stout fingers he walks on: each block 32 long, a knuckle between them; `legW` the worn one. The same (0, 0) and way of drawing as `segA`
@part('legA', -18, -8, 36, 50)
def _(o): knuckles(o, 'M-11 -6 L11 -6 C13 4 12 14 13.6 20 C16 27 14 36 7 37 L-7 37 C-14 36 -16 27 -13.6 20 C-12 14 -13 4 -11 -6 Z', 571 + 30, .96, cuts=[('M-10 21 Q0 25.6 10 21', 1.3, .2, 2.4), ('M-8 27 Q0 31 8 27', 1.1, .2, 2.)])
for n in ('legB', 'legW'):
    @part(n, -18, -8, 36, 50)
    def _(o, n=n): knuckles(o, 'M-10 -6 L10 -6 C13 -2 12.4 6 12.6 12 C15 18 15.6 25 14 31 C12 37 7 38 0 38 C-7 38 -12 37 -14 31 C-15.6 25 -15 18 -12.6 12 C-12.4 6 -13 -2 -10 -6 Z', 605, 1.06, cuts=[('M-9 6 Q0 10 9 6', 1.3, .2, 2.4), ('M-8.6 27 Q0 31 8.6 27', 1.1, .15, 2.2)]); n == 'legW' and worn(o, 0, 31, 16, 11, 1.)
# `thumb`: (0, 0) its root, pointing down, 24 long and a round end; `up`: the one finger that says "I will remember that": (0, 0) its root, straight up, 60 high, pale
@part('thumb', -13, -8, 26, 46)
def _(o): knuckles(o, bone((0, -6), (0, 14), 20.4, 20.4, .8, .4, .04), 555, 1.); knuckles(o, bone((0, 11), (0, 34), 20.4, 18, .4, 1., .02), 557, 1.08)
@part('up', -14, -64, 28, 74)
def _(o): knuckles(o, bone((0, 8), (0, -19), 22.6, 22, .8, .4, .05), 561, 1.16); knuckles(o, bone((0, -16), (.4, -40), 22, 21, .4, .4, .05), 563, 1.22); knuckles(o, bone((.4, -37), (.6, -61), 21, 19, .4, 1., .02), 565, 1.32, cuts=[('M-6 -51 Q.6 -54.6 7 -51', 1.1, .15, 2.2)]); worn(o, .6, -54, 13, 13, 1.); hang(o, [(-7, -15), (0, -14.4)], 566, .3, .6, 1.)
# his arm: `fore` (0, 0) the wrist, 130 long down to the elbow; `upper` (0, 0) the elbow, 130 long to the shoulder, darker, for it is further back; `elbow` (0, 0) its middle, between them. Turn and stretch
def limb(o, L, t, seed, band):
    paint(o, o.mask(f'M-15 2 L15 2 L18 {L - 2} L-18 {L - 2} Z'), (20, 21, 26)); y0 = 26 if band else -6
    block(o, f'M-17 {y0} L17 {y0} C21 {y0 + 14} 22.6 {y0 + 30} 21 {y0 + 45} C8 {y0 + 49} -8 {y0 + 48} -21.6 {y0 + 44} C-22.6 {y0 + 30} -21 {y0 + 14} -17 {y0} Z', seed, t, 10, 17, [(f'M3 {y0} C-3 {y0 + 16} 7 {y0 + 28} 1 {y0 + 47}', 2., .5, 4.2)], .4, 1.2)
    y = y0 + 47; block(o, f'M-21.6 {y - 1} C-8 {y + 2.6} 8 {y + 2.6} 21 {y} C23 {y + 20} 23 {L - 14} 20 {L - 3} C16 {L + 9} 8 {L + 13} 0 {L + 13} C-8 {L + 13} -16 {L + 9} -20 {L - 3} C-23 {L - 14} -23 {y + 20} -21.6 {y - 1} Z', seed + 1, t * .95, 10, 17, [(f'M-22 {y + 24} C-10 {y + 29} 6 {y + 20} 21 {y + 25}', 2., .5, 4.2), (f'M21 {y + 10} C14 {y + 11} 12 {y + 16} 8 {y + 17}', 1.4, .5, 3.)], .4, 1.2)
    if band: block(o, 'M-15 -4 L15 -4 L17 9 L-17 9 Z', seed + 2, t * .92, 7, 11, (), .3, 1.1); block(o, 'M-18 8 C-8 11 8 11 18 8 C20 14 20 20 19 26 C8 29 -8 29 -19 26 C-20 20 -20 14 -18 8 Z', seed + 3, t * 1.2, 6, 8, [('M-18 12 Q0 15.4 18 12', 1.3, .1, 2.4), ('M-19 22.6 Q0 26 19 22.6', 1.3, .1, 2.4)], .3, 1.15)
    hang(o, [(-21, y + 1), (-14, y + 3), (-6, y + 3)] if band else [(4, y + 3), (12, y + 3), (21, y + 1)], seed + 4 + band, .42, .6, 1.)
part('fore', -30, -10, 60, 158)(lambda o: limb(o, 130, .93, 571, True)); part('upper', -30, -10, 60, 158)(lambda o: limb(o, 130, .82, 581, False))
@part('elbow', -30, -30, 60, 60)
def _(o): block(o, 'M-5 -21.6 C9 -23 20.6 -14 21.6 -2 C22.4 12 12 21.6 -1 21.6 C-14 21.6 -22.4 11 -21.6 -2 C-20.6 -12 -15 -20 -5 -21.6 Z', 591, .93, 12, 19, [('M-21 5 C-11 2 -7 10 4 8.6 C11 7 14 12 20 8.6', 1.8, .4, 3.8)], .5, 1.2)
if __name__ == '__main__': F.run()
