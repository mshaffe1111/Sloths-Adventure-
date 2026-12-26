"""7-6: THE HALL THAT FALLS WHERE HE DUG (ENG-W6MUD, 12-24). $0. PARTS=<dir> python3 hall.py   In px of the game; a square of the hall is 320 x 140 (dugHall.ts BAY), so earth and wall run on by whole squares.
Where he did not dig lies the world's own earth (ground/w7.webp), as on his board. In what he dug stands the old hall's back wall, fitted stones in deep shade, one house with the Golem's room. What he can
stand on is a course of flat lit stones, everywhere the same; a roof is ragged and has roots; a wall is earth cut through."""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../w7-paint', H + '/../w7-court', H]
import dig as DG
from dig import *
F.FN.clear(); part = F.part; W, D = 320, 140
def split(o, xs, y, h, seed, t=1., c=4., crack=()): [block(o, a, y, b - a, h, seed + k, t * (1, .95, 1.04)[k % 3], k in crack, c) for k, (a, b) in enumerate(zip(xs, xs[1:])) if b > o.x + 12 and a < o.x + o.w - 12]
def wide(o, draw, seed, m=160):
    """drawn on a sheet that goes on past both sides, everything three times: so it meets itself"""
    B = Sheet(-m, o.y, o.w + 2 * m, o.h, seed); [draw(B, dx) for dx in (-W, 0, W)]; a = int((m + o.x) * S); o.rgb, o.a = B.rgb[:, a:a + o.W].copy(), B.a[:, a:a + o.W].copy()
@part('earth', 0, 0, 480, 420)   # (laid at 640 x 560: one and a half px to one of the game's. The whole soil tile: it meets itself at its sides, and half a tile on above and below, dugPaint.ts runOn)
def _(o): q = cv2.resize(np.asarray(Image.open(ROOT + '/src/assets/ground/w7.webp').convert('RGB')).astype(np.float32)[:1024, :1024], (o.W, o.H), interpolation=cv2.INTER_AREA);  o.rgb[:] = np.clip(lerp(q, lum(q)[..., None] * 255 * np.array((1.12, 1., .86)), .22) * .92, 0, 255); o.a[:] = 1
DARK = .54   # (how much light the old wall behind the hall has)
@part('back', 0, 0, 320, 280)
def _(o):
    def draw(B, dx):
        if dx == -W: paint(B, np.ones_like(B.a), (12, 12, 14))
        for i, (y, h, xs) in enumerate(((0, 68, (0, 112, 214)), (68, 76, (52, 150, 268)), (144, 64, (20, 96, 206)), (208, 72, (70, 176, 280)))):
            e = [*xs, xs[0] + W]
            for k, (a, b) in enumerate(zip(e, e[1:])):
                if b + dx > -150 and a + dx < W + 150: block(B, a + dx, y, b - a, h, 7000 + i * 9 + k, (1., .9, .95)[(i + k) % 3], False, 7.)   # (no crack in it: in this level a crack gives, ART-W6)
    wide(o, draw, 7001); o.rgb = lerp(o.rgb, lum(o.rgb)[..., None] * 255 * np.array((1.03, 1.0, .95)), .6) * DARK; o.a[:] = 1
@part('crown', 0, 0, 320, 68)   # (where a shaft is open to the sky the old wall's first course is broken: it ends uneven a little under the road's height, in the shade of the brim, so that one looks into an opening; with gaps as high as stones it was a tower's battlements. In place of the `back`'s own first course)
def _(o):
    def draw(B, dx):
        paint(B, B.mask(f'M{dx} 70 L{dx} 34 L{dx + W} 34 L{dx + W} 70 Z', .5), (12, 12, 14))
        for k, (a, b, t) in enumerate(((0, 74, 13), (74, 112, 21), (112, 178, 10), (178, 214, 17), (214, 282, 23), (282, 320, 12))):
            if b + dx > -150 and a + dx < W + 150: block(B, a + dx, t, b - a, 70 - t if 70 - t > 20 else 20, 7400 + k, (1., .92, 1.06)[k % 3], False, 6.)
    wide(o, draw, 7401); o.rgb = np.clip(lerp(o.rgb, lum(o.rgb)[..., None] * 255 * np.array((1.03, 1.0, .95)), .6) * (DARK * (1 - .28 * smooth(52, 12, o.gy)))[..., None], 0, 255)
@part('lip', 0, -7, 320, 40)
def _(o):
    def draw(B, dx): split(B, [dx, dx + 74, dx + 168, dx + 240, dx + W], -.5, 25, 7101, 1.16, 4., (1,))
    wide(o, draw, 7100); top = o.a * smooth(5.4, 2.6, o.gy); o.over(np.zeros_like(o.rgb) + np.array((214, 204, 176)), top * .72); paint(o, smooth(22, 32, o.gy) * smooth(33, 31, o.gy), (22, 17, 14), .5)
    for a, w in ((18, 34), (128, 26), (252, 40)): hang(o, [(a + w * u, 1.5) for u in np.linspace(0, 1, 5)], 7110 + a, .42, .8, 3.)
@part('under', 0, -26, 320, 56)
def _(o):
    # (stones of the earth that show from below, and the ends of its roots)
    r = np.random.default_rng(72); x = 0; k = 0
    paint(o, smooth(-24, 0, o.gy) * (o.gy < 1 + 2.5 * o.noise(9, 5)), (24, 18, 15), .78)
    while x < W - 6:
        w = r.uniform(26, 52); w = min(w, W - x); h = r.uniform(12, 20); m = o.mask([[(x + w / 2 + math.cos(t) * w * .5, -5 + math.sin(t) * h * .5 * (1 + .12 * math.sin(3 * t + k))) for t in np.linspace(0, TAU, 22, False)]], .6); carve(o, m, dome(o, m, 6, 8, 1.), tuple(np.array((104, 100, 88)) * r.uniform(.62, .86)), 7200 + k, planes=1., line=1.2, grain=1., edge=2., soft=.8, **WARM); x += w * .92; k += 1
    for i, (x, L, w) in enumerate(((36, 20, 3.4), (92, 12, 2.6), (150, 26, 4.), (214, 14, 2.8), (278, 22, 3.6))): g = np.clip(o.groove(f'M{x} -12 Q{x + (-1) ** i * 6} {L * .3} {x + (-1) ** i * 3} {L}', w, .5) * 1.3, 0, 1); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), .7 * S) * 1.8, 0, 1), (28, 20, 16), .9); o.over(np.array((124, 84, 58.)) * (.8 + .25 * skin(o, 7230 + i)), g)
@part('side', -8, 0, 44, 140)
def _(o):
    # (the air is at its left: cut earth, its stones standing out of it, lit a little)
    r = np.random.default_rng(73); y = -8; k = 0; paint(o, smooth(30, 0, o.gx) * (o.gx > 1 + 2. * o.noise(9, 7)), (24, 18, 15), .74)
    while y < D + 4:
        h = r.uniform(22, 44); w = r.uniform(14, 24); m = o.mask([[(6 + r.uniform(0, 2) + math.cos(t) * w * .5, y + h / 2 + math.sin(t) * h * .5 * (1 + .1 * math.sin(3 * t + k))) for t in np.linspace(0, TAU, 22, False)]], .6); carve(o, m, dome(o, m, 6, 8, 1.), tuple(np.array((112, 107, 94)) * r.uniform(.8, 1.06)), 7300 + k, planes=1., line=1.2, grain=1., edge=2., soft=.8, **WARM); y += h * .93; k += 1
def claw(o, col, side):
    for i in (-1, 0, 1):
        d = f'M{i * 9 - 2} 12 Q{i * 9 + 1} 0 {i * 9 + 4} {-13 - (3 if i == 0 else 0)}' if not side else f'M-12 {i * 9 - 2} Q0 {i * 9 + 1} {12 + (3 if i == 0 else 0)} {i * 9 + 4}'
        g = o.groove(d, 4.2, .15); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), .7 * S) * 1.8, 0, 1), (20, 15, 13), .85); paint(o, g, col)
for n, col in (('Lit', (255, 232, 168)), ('Old', (74, 62, 50))):
    @part('claw' + n, -20, -20, 40, 40)
    def _(o, col=col): claw(o, col, False)
    @part('mark' + n, -20, -20, 40, 40)
    def _(o, col=col): claw(o, col, True)
@part('lintel', -62, -10, 124, 52)
def _(o): shadow(o, o.mask(rr(-52, 0, 104, 30, 3)), 0, 5, 5., .6); split(o, [-54, 54], -6, 30, 7401, 1.12, 5.); [cut(o, rr(a, 23, 27, 13, 3), (104, 99, 88), 7405 + a, 4, 5, line=1.2) for a in (-41, -13, 15)]; hang(o, [(-52, -5), (-30, -6), (-6, -6)], 7411, .5, 1., 3.); hang(o, [(26, 24), (38, 24), (52, 22)], 7413, .5, 1., 2.)
@part('dawn', 0, 0, 160, 70)   # (light that comes in by the way out: laid over its low hall, from its far end)
def _(o): paint(o, smooth(0, 160, o.gx) ** 1.4 * (.75 + .25 * smooth(70, 20, np.abs(o.gy - 35) * 2)), (255, 226, 150), .86)
@part('spill', 0, -10, 130, 90)   # (and on the air beyond the wall's end: from there outward, soft above and below)
def _(o): paint(o, smooth(130, 0, o.gx) ** 1.3 * smooth(-10, 14, o.gy) * smooth(80, 58, o.gy), (255, 226, 150), .84)
@part('sun', 0, 0, 80, 70)   # (the hall's light down a shaft: laid over it from its top to its foot, 320 wide)
def _(o): e = np.abs(o.gx - 40); paint(o, smooth(39.5, 30, e), (255, 240, 200), .13)
@part('pool', 0, -8, 160, 20)   # (and where it lies on the floor)
def _(o): paint(o, smooth(78, 40, np.abs(o.gx - 80)) * smooth(-7, 0, o.gy) * smooth(11, 3, o.gy), (255, 238, 190), .62)
@part('shut', -4, 0, 38, 240)
def _(o): [split(o, [0, 30], y, h, 7501 + i * 3, 1.08, 4., (0,) if i == 2 else ()) for i, (y, h) in enumerate(((0, 52), (52, 68), (120, 58), (178, 62)))]
for n in (0, 1):
    @part(f'heap{n}', 0, -8, 320, 152)
    def _(o, n=n):
        r = np.random.default_rng(75 + n); paint(o, o.mask('M3 8 L317 8 L320 140 L0 140 Z', 1.), (22, 18, 16))
        rows = [(96, 44, 5, .78), (46, 52, 4, .9), (0, 50, 3 + n, 1.12)]
        for j, (y, h, q, t) in enumerate(rows):
            xs = np.linspace(0, W, q + 1); xs[1:-1] += r.uniform(-20, 20, q - 1)
            for k, (a, b) in enumerate(zip(xs, xs[1:])):
                top = y + (0 if j == 2 else r.uniform(-4, 6)); s = r.uniform(-7, 7); P = [(a + 2, top + 1), (b - 2, top + (1 if j == 2 else r.uniform(-2, 4))), (b - 1 + (0 if k == q - 1 else s), y + h), (a + 1 + (0 if k == 0 else -s), y + h + 1)]; m = o.mask([P], .9, [(P[r.integers(4)][0], P[r.integers(2) + 2][1] - 6, r.uniform(4, 8))]); carve(o, m, dome(o, m, 9, 12, 1.), tuple(np.array((116, 111, 98)) * t * r.uniform(.9, 1.06)), 7600 + n * 40 + j * 9 + k, planes=1.2, line=1.4, grain=1.2, edge=3., soft=.9, cuts=[(o.groove(f'M{(a + b) / 2} {y} L{(a + b) / 2 + 8} {y + h * .4} L{(a + b) / 2 - 3} {y + h * .8}', 1.6, .4), 2.8)] if (j + k + n) % 3 == 0 else (), **WARM)
        o.over(np.zeros_like(o.rgb) + np.array((214, 204, 176)), o.a * smooth(5.4, 2.6, o.gy) * (o.gy > -1) * .66); hang(o, [(40, 1), (60, 0), (84, 1)], 7690 + n, .45, .8, 3.)
# ---- what fell and lies in his way: 64 wide, 34 high, flat on top (dugLumps.ts LUMP)
@part('lump_tile', -18, -6, 96, 46)
def _(o): shadow(o, o.mask('M0 28 L66 28 L70 35 L-4 35 Z'), 0, 2, 3., .5); cut(o, rr(-13, 22, 16, 12, 3), (118, 112, 98), 7701, 4, 5, line=1.4); m = o.mask('M7 .6 L55 .6 L63 33.6 L1 33.6 Z', .6, [(58, 5, 4)]); carve(o, m, dome(o, m, 8, 10, 1.), (150, 142, 122), 7703, planes=1., line=1.6, grain=1.1, edge=3., soft=.8, cuts=[(o.groove('M22 0 L28 12 L20 22 L26 34', 1.8, .3), 3.)], **WARM); o.over(np.zeros_like(o.rgb) + np.array((222, 212, 184)), m * smooth(4.6, 2., o.gy) * .7)
@part('lump_hat', -18, -6, 100, 46)
def _(o):
    shadow(o, o.mask('M-6 28 L72 28 L74 35 L-8 35 Z'), 0, 2, 3., .5); L = lambda d, c, s, **k: cut(o, d, c, s, 5, 6, line=1.6, **k)
    L(rr(7, 6, 50, 20, 3), (128, 120, 102), 7711, cuts=[(o.groove(f'M{14 + k * 9} 24 L{18 + k * 9} 11 L{22 + k * 9} 24', 1.8, .1, False), 3.) for k in range(4)]); L(rr(-7, 23, 78, 11, 5), (156, 148, 126), 7713); L(rr(2, .6, 60, 9, 4), (166, 158, 136), 7715); o.over(np.zeros_like(o.rgb) + np.array((222, 212, 184)), o.a * smooth(4.4, 2., o.gy) * .7); cut(o, ov(76, 30, 4.4, 4.2), (128, 120, 102), 7717, 3, 3, line=1.3)
@part('lump_root', -18, -10, 100, 50)
def _(o):
    d = 'M2 34 Q4 9 20 8.6 L44 8.6 Q60 9 62 34'; [paint(o, o.mask(ov(x, 33, 15, 5)), (70, 54, 40)) for x in (4, 60)]
    g = o.groove(d, 17, .25, False); m = np.clip(g, 0, 1) * (o.gy < 34.4); carve(o, m, dome(o, m, 10, 8, 1.), (142, 98, 66), 7721, planes=.4, line=1.7, grain=1.2, edge=2.6, soft=.8, cuts=[(o.groove(q, 1.6, .3), 2.6) for q in ('M6 26 Q10 12 22 11 L38 10', 'M26 6 L42 6 Q56 8 58 24')], **WARM)
    for q, w in (('M64 18 Q76 14 77 3', 3.4), ('M24 15 Q21 25 27 31', 2.8), ('M40 15 Q45 22 41 29', 2.6)): g = np.clip(o.groove(q, w, .2) * 1.3, 0, 1); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), .7 * S) * 1.8, 0, 1), (34, 24, 18), .95); paint(o, g, (128, 88, 60))
# ---- a crust of earth over a hollow: brown, no crack in it like a tile's; laid in slices that bend under him
@part('crust', 0, -6, 320, 62)
def _(o):
    q = cv2.resize(EARTH, None, fx=.9, fy=.9); e = tile(o, q, 1 / S * 1.1, 60, 200); g = lum(e)[..., None]; col = lerp(np.array((152, 112, 78.)), np.array((126, 116, 94.)), .42) * (.55 + 1.25 * g); low = 40 + 4 * np.sin(o.gx * .072) + 3 * np.sin(o.gx * .17 + 1); m = smooth(-1.5, 0, o.gy) * smooth(low + 1.5, low, o.gy)
    paint(o, smooth(-3.5, -2, o.gy) * smooth(low + 4, low + 2.4, o.gy), (34, 23, 17)); o.over(np.clip(col, 0, 235), m); o.over(np.zeros_like(o.rgb) + np.array((190, 162, 122)), m * smooth(9 + 2 * o.noise(6, 3), 5, o.gy) * .85); paint(o, m * smooth(low - 14, low, o.gy), (54, 36, 26), .6)
@part('loose', 0, 0, 320, 120)
def _(o):
    f = 108 + 6 * np.sin(o.gx * TAU / 80) + 4 * np.sin(o.gx * TAU / 32); m = smooth(f + 1.5, f, o.gy); e = tile(o, EARTH, .30, 10, 60); g = lum(e)[..., None]; o.rgb[:] = lerp(np.array((104, 80, 60.)), np.array((98, 90, 74.)), .42) * (.34 + .9 * g); o.a = m.astype(np.float32)
@part('ray', -40, 0, 80, 160)   # (a thread of light through the crust, down into his tunnel; it is made as wide and as long as it is wanted)
def _(o): w = lerp(7, 34, o.gy / 160); paint(o, smooth(w, w * .3, np.abs(o.gx)) * smooth(160, 30, o.gy), (255, 226, 150), .8)
@part('rent', -16, -8, 32, 52)
def _(o): m = o.mask('M-1 -6 L6 6 L4.6 14 L11 42 L-11 42 L-7 12 L-3 5 Z', .8); paint(o, np.clip(cv2.GaussianBlur(m, (0, 0), 2.2 * S) * 1.3, 0, 1), (255, 196, 96), .6); paint(o, m, (255, 240, 190))
@part('broken', -4, -4, 328, 148)   # (a square that falls: its torn rim)
def _(o): a = o.mask('M2 2 L318 2 L318 138 L2 138 Z', 1.6); b = nd.binary_erosion(a > .5, iterations=int(6 * S)); g = np.clip(a - cv2.GaussianBlur(b.astype(np.float32), (0, 0), 1.6 * S), 0, 1); paint(o, g, (24, 18, 15), .92)
# ---- A ROOF THAT STOPS HIS HEAD (ceilingArt.ts; 140 wide, 30 thick, and 14 of its underside seen going back): great old stones, dark below
def roof(o, seed, t, cuts=()):
    paint(o, o.mask('M1 27 L139 27 L134 44 L6 44 Z', .4), (30, 27, 26)); u = o.mask('M2.5 28 L137.5 28 L132.5 42.6 L7.5 42.6 Z', .3); carve(o, u, dome(o, u, 3, 5, 1.), (74, 70, 64), seed + 5, planes=.5, line=1., grain=1., edge=1.6, soft=.8, **WARM)
    block(o, 0, -.6, 140, 31, seed, t, False, 5.); m = o.a * (o.gy < 30)
    for g, d in cuts: paint(o, np.clip(g, 0, 1), (22, 18, 17), .95)
    o.over(np.zeros_like(o.rgb) + np.array((214, 204, 176)), m * smooth(5., 2.4, o.gy) * (o.gy > .4) * .6)
for n, (t, moss) in enumerate(((1., (12, 40)), (.94, (84, 30)), (1.05, (50, 36)))):
    @part(f'roof{n}', -4, -8, 148, 56)
    def _(o, n=n, t=t, moss=moss): roof(o, 7801 + n * 11, t); hang(o, [(moss[0] + moss[1] * u, 1) for u in np.linspace(0, 1, 5)], 7831 + n, .45, .9, 3.); hang(o, [(100 - n * 34 + 24 * u, 29) for u in np.linspace(0, 1, 4)], 7841 + n, .4, 1.2, 1.)
CRACK = ('M62 0 L75 13 L63 26 L73 43', 'M75 13 L97 7 L112 13', 'M63 26 L44 21 L28 29', 'M69 34 L88 38')
@part('roofCrack', -4, -8, 148, 56)   # (one that will go: cracked right through, a little light in it already)
def _(o):
    roof(o, 7861, .97)
    for d, w in zip(CRACK, (4.4, 3., 3., 2.4)): paint(o, np.clip(o.groove(d, w, .3, False), 0, 1), (18, 14, 14), .96)
    for d, w in zip(CRACK[:3], (1.6, 1., 1.)): paint(o, np.clip(o.groove(d, w, .2), 0, 1), (255, 232, 170), .85)
@part('roofGoes', -4, -8, 148, 56)   # (and as it goes: the light right through it, out to its corners)
def _(o):
    P = CRACK + ('M112 13 L128 4', 'M28 29 L12 22 L4 28', 'M97 7 L104 26 L122 34', 'M44 21 L36 6')
    for d, w in zip(P, (6., 4.4, 4.4, 3.4, 3.4, 3.4, 3., 3.)): g = o.groove(d, w, .3, False); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), 2.4 * S) * 1.6, 0, 1), (255, 186, 84), .7); paint(o, np.clip(g, 0, 1), (255, 244, 206))
@part('roofDown', -34, -6, 188, 44)   # (one that has come down: its corners gone, their bits about it. Its middle is 60; 120 wide)
def _(o):
    shadow(o, o.mask('M-20 24 L140 24 L146 31 L-26 31 Z'), 0, 1.5, 3., .5)
    for k, (x, w, h) in enumerate(((-28, 17, 12), (-12, 15, 18), (120, 15, 17), (134, 16, 11))): cut(o, f'M{x} 30.5 L{x + 3} {30 - h} L{x + w} {34 - h} L{x + w + 2} 30.5 Z', (112, 106, 94), 7881 + k, 5, 6, line=1.4)
    m = o.mask('M3 .6 L117 .6 L124 17 L117 30.5 L4 30.5 L-4 15 Z', .8); carve(o, m, dome(o, m, 9, 12, 1.), (122, 116, 103), 7891, planes=1., line=1.6, grain=1.2, edge=3., soft=.9, cuts=[(o.groove(d, w, .3), 3.) for d, w in (('M52 0 L64 11 L54 21 L62 31', 2.4), ('M64 11 L84 6 L96 12', 1.8), ('M54 21 L36 17 L22 24', 1.8))], **WARM); o.over(np.zeros_like(o.rgb) + np.array((214, 204, 176)), m * smooth(5., 2.4, o.gy) * .6)
# ---- A LINTEL THAT CAME DOWN and lies across the way (level76.ts `fallen`, 104 x 54, its box to the px): one long stone of a doorway, its fret worn, a corner gone, the bits beside it
@part('fallen', -22, -8, 148, 70)
def _(o):
    shadow(o, o.mask('M-14 50 L118 50 L122 55 L-18 55 Z'), 0, 1.2, 3., .5)
    m = o.mask('M4 .6 C36 -.4 70 1.2 101 .6 Q103.6 1 103.4 4 L102.6 26 L103.4 38 L95 45 L92 53.4 C60 54 30 53 4 53.6 Q.6 53 .8 49 C1.6 34 .2 20 .8 5 Q1 1 4 .6 Z', .5)
    fret = ['M10 13 L95 13', 'M10 42 L88 42'] + [f'M{x} 37 L{x} 19 L{x + 17} 19 L{x + 17} 31 L{x + 8} 31 L{x + 8} 25' for x in (13, 38, 63)]
    cuts = [(o.groove(d, 1.7, .4), 2.4) for d in fret] + [(o.groove('M99 14 L90 22 L93 33 L84 41 L86 53', 1.7, .5), 3.4)]
    carve(o, m, dome(o, m, 9, 12, 1.), (142, 134, 117), 7901, cuts=cuts, planes=.8, line=2.4, grain=1.3, edge=3.4, soft=.9, **WARM)
    o.over(np.zeros_like(o.rgb) + np.array((240, 231, 204)), m * smooth(8., 4., o.gy) * .95)
    for k, (x, w, h) in enumerate(((95, 13, 10), (108, 10, 7), (-13, 12, 8))): cut(o, f'M{x} 53.6 L{x + 2} {54 - h} L{x + w - 1} {56 - h} L{x + w} 53.6 Z', (116, 110, 98), 7911 + k, 4, 5, line=1.4)
    hang(o, [(16 + 26 * u, 1) for u in np.linspace(0, 1, 5)], 7921, .5, .9, 3.); hang(o, [(74 + 14 * u, 1) for u in np.linspace(0, 1, 4)], 7922, .4, .7, 2.)
# ---- THE POST THAT STOPS HIM (level76.ts beat 4, 60 x 135, from floor to roof): a wall's end, dark at its near edges, a head and a foot, one deep band of the court's fret; and its shadow on both sides
@part('post', -26, -4, 112, 146)
def _(o):
    shadow(o, o.mask('M-8 124 L68 124 L74 131 L-14 131 Z'), 0, 1., 4., .75); shadow(o, o.mask('M-3 4 L63 4 L63 134 L-3 134 Z'), 0, 0, 5., .55)
    for k, (y, h, w, t) in enumerate(((25, 41, 50, .98), (65, 45, 50, .9))): block(o, 30 - w / 2, y, w, h, 7961 + k, t, False, 5.)
    block(o, 1, 109, 58, 26, 7965, 1.02, False, 4.); block(o, -1.5, -.4, 63, 27, 7966, 1.12, False, 4.)
    for d, w in (('M12 40 L12 58 L48 58 L48 34 L22 34 L22 48 L38 48', 2.2), ('M12 98 L12 78 L48 78 L48 102 L22 102 L22 88 L38 88', 2.2)): g = np.clip(o.groove(d, w, .3), 0, 1); paint(o, g, (30, 26, 24), .95)
    # (near edges dark: he sees it stands in his way, not behind)
    e = nd.distance_transform_edt(o.a > .9) / S; paint(o, (o.a > .5) * smooth(3.4, 1.8, np.abs(np.minimum(o.gx + .8, 60.8 - o.gx))) * (o.gy > 1) * (o.gy < 134), (20, 17, 16), .9)
    o.over(np.zeros_like(o.rgb) + np.array((240, 231, 204)), (o.a > .9) * smooth(6.5, 3., o.gy) * (o.gy > 0) * .8); hang(o, [(4 + 24 * u, 1) for u in np.linspace(0, 1, 5)], 7967, .5, 1., 3.); hang(o, [(36 + 20 * u, 27) for u in np.linspace(0, 1, 4)], 7968, .4, .8, 1.)
# ---- moss alone, to be hung over a joint of a wall (courtWall.ts)
for n in (0, 1):
    @part(f'moss{n}', 0, -6, 112, 46)
    def _(o, n=n): hang(o, [(5 + 102 * u, 1 + 2 * math.sin(9 * u + n)) for u in np.linspace(0, 1, 9)], 7951 + n, .82, 1.1, 3.)
if __name__ == '__main__': F.run()
