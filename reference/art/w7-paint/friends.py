"""7-3's TEN CHAIRS and their animals, and 7-7's two sleepers (ART-W6, 12-23): the outlines of animalArt.ts, chairArt.ts and rollerArt.ts, carved out of World 7's own stone with old worn paint left on it.
PARTS=<dir> python3 friends.py [name ...]   An animal's head: (0, 0) its middle, 58 wide, its eyes shut; `eye_<animal>` lies over each eye it opens (EYES: where), `pupil` in it. `sleep_`: the same head, 44, cut
in the wall's own stone. `flat_`: the small flat one for the carving, 40 wide, on its little body. `neck_`: hung from the chair's back to where the head leans out."""
import faces as F
from faces import *
F.FN.clear(); part = F.part
PALE, WALLC, LINE = (216, 204, 174), (108, 104, 93), (30, 26, 24)
MIX = .24  # (old paint, most of it worn away: so much of the bare stone shows through)
FUR = dict(crocodile=(106, 132, 84), hare=(198, 150, 98), owl=(148, 106, 74), bear=(116, 82, 62), cat=(204, 134, 66), frog=(136, 156, 66), elephant=(122, 136, 154), toucan=(74, 74, 84), monkey=(142, 98, 70), pig=(206, 142, 128)); BILL = (222, 138, 54)
FUR = {n: tuple(a * (1 - MIX) + b * MIX for a, b in zip(c, (138, 132, 116))) for n, c in FUR.items()}
WARM = dict(dark=(52, 46, 42), lit=(1.3, 1.27, 1.18), light=(-.42, -.76, .55))
class Pen:
    """draws a head at any size: `k` its scale, `pal` what each colour turns to, `deep` how high it stands"""
    def __init__(p, o, k=1., pal=None, deep=1., line=1., seed=0, flat=False): p.o, p.k, p.pal, p.deep, p.line, p.seed, p.flat = o, k, pal, deep, line, seed, flat
    def Q(p, d): return re.sub(r'-?(?:\d+\.?\d*|\.\d+)', lambda m: f'{float(m[0]) * p.k:.2f}', d)
    def col(p, c, what): return p.pal[what] if p.pal else c
    def st(p, d, c, what='fur', tall=6, wide=9, cuts=(), t=1., fall=.45, wob=.35, planes=.75):
        o = p.o; p.seed += 1; m = o.mask(p.Q(d), wob * p.k); lw = .55 + .45 * p.k
        if fall and not p.flat: shadow(o, m, .8, 1.6, 1.3, fall * p.deep)
        cc = [(o.groove(p.Q(q), w * lw, .15), z * (.6 + .4 * p.deep)) for q, w, z in cuts]; col = tuple(v * t for v in p.col(c, what))
        carve(o, m, dome(o, m, tall * p.k * p.deep, wide * p.k, .9), col, p.seed, cuts=cc, planes=0 if p.flat else planes, line=1.15 * p.line, grain=.5 if p.flat else 1.15, edge=2. * p.deep + .4, soft=.55, bands=.4, **WARM); return m
    def shut(p, x, y, r):  # (an eye asleep: a heavy lid, its lashes' line hanging)
        o = p.o; k = p.k; a = o.mask(p.Q(f'M{x - r * 1.15} {y} C{x - r} {y - r * 1.15} {x + r} {y - r * 1.15} {x + r * 1.15} {y} C{x + r * .7} {y + r * .8} {x - r * .7} {y + r * .8} {x - r * 1.15} {y} Z')); hi = np.clip(o.rgb * 1.13 + 5, 0, 255); o.over(hi, a * .75 * smooth(0, .2, o.a)); g = o.groove(p.Q(f'M{x - r * 1.2} {y - r * .05} Q{x} {y + r * .95} {x + r * 1.2} {y - r * .05}'), max(1.3, r * .42) * (.5 + .5 * k), .05); paint(o, g, LINE if not p.pal else p.pal['ink'], .95)
    def ink(p, d, w=1.5, a=.95): paint(p.o, p.o.groove(p.Q(d), w * (.5 + .5 * p.k), .08), LINE if not p.pal else p.pal['ink'], a)
    def dot(p, x, y, rx, ry=None): paint(p.o, p.o.mask([[(x * p.k + math.cos(t) * rx * p.k, y * p.k + math.sin(t) * (ry or rx) * p.k) for t in np.linspace(0, TAU, 30, False)]]), LINE if not p.pal else p.pal['ink'], .95)
def ov(x, y, a, b, turn=0.): c, s = math.cos(turn), math.sin(turn); return 'M' + ' L'.join(f'{x + math.cos(t) * a * c - math.sin(t) * b * s:.2f} {y + math.cos(t) * a * s + math.sin(t) * b * c:.2f}' for t in np.linspace(0, TAU, 40, False)) + ' Z'
def crocodile(p):
    c = FUR['crocodile']
    for x, y in ((-27, -5), (-22.5, -10)): p.st(f'M{x - 4} {y + 5} L{x - 3} {y - 5} L{x + 5} {y + 1} Z', c, t=.82, tall=3, wide=4)
    p.st('M-25 12 C-16 4 -6 4 2 8 L25 13 C29 15 28 21 24 21.5 L-6 22.5 C-17 22.5 -24 20 -25 12 Z', c, t=.84, cuts=[('M-12 19 Q4 20.6 20 18.6', 1.1, 1.8)])
    paint(p.o, p.o.mask(p.Q('M-10 9 L3 1 L25 -1 L25 14 L2 9.6 Z')), (54, 26, 26) if not p.pal else p.pal['ink'], .95)
    for i in range(5):
        x = 4 + i * 4.7; p.st(f'M{x} {1.6 - i * .55} L{x + 4.4} {1.2 - i * .55} L{x + 2.2} {7 - i * .5} Z', PALE, 'pale', 2, 2, t=1.08, fall=0, wob=0); p.st(f'M{x - .6} {9.6 + i * 1.} L{x + 3.8} {10.6 + i * 1.} L{x + 1.4} {5. + i * 1.} Z', PALE, 'pale', 2, 2, fall=0, wob=0)
    p.st('M-28 6 C-30 -7 -23 -14 -13 -13.4 C-6 -12.6 -2 -8 4 -8.6 L19 -11.6 C25 -13.4 29.4 -11 29 -5.6 C28.6 -1.4 26 .2 22 .6 L2 3.4 C-4 4.6 -7 8 -11 14 C-19 17.6 -27 15 -28 6 Z', c, cuts=[('M6 -4.6 Q14 -5.4 21 -7', 1., 1.6), ('M-22 9 Q-16 11 -11 6', 1.2, 2.), ('M-27 -2 L-22 0 L-21 4', 1.1, 2.4)], tall=7, wide=10)
    p.st(ov(24.4, -11.4, 3.7, 3.2), c, t=1.06, tall=3, wide=3.5); p.dot(25, -11, 1.1, .8); p.st(ov(-13, -14, 8.2, 7.6), c, t=1.05, tall=6, wide=7)
def hare(p):
    c = FUR['hare']
    for d in (-1, 1): p.st(ov(8.6 * d, -18, 6.4, 13.8, .15 * d), c, t=.94 if d > 0 else 1.); p.st(ov(8.5 * d, -17, 3.2, 9.6, .15 * d), (214, 164, 146), 'pale', 2, 3, fall=0, wob=0, t=.96)
    p.st('M0 -8.4 C12 -8.4 20 -.4 20 9.6 C20 20.6 11.6 27.4 0 27.4 C-11.6 27.4 -20 20.6 -20 9.6 C-20 -.4 -12 -8.4 0 -8.4 Z', c, tall=9, wide=14, cuts=[('M19 2 L14 4 L13 9', 1.1, 2.4)])
    m = p.o.mask(p.Q('M-4.4 18 L4.4 18 L4.1 27 L-4.1 27 Z')); paint(p.o, m, LINE if not p.pal else p.pal['ink']); m = p.o.mask(p.Q('M-3.3 18 L-.4 18 L-.4 26 L-3 26 Z M.4 18 L3.3 18 L3 26 L.4 26 Z')); paint(p.o, m, (240, 230, 204) if not p.pal else p.pal['pale'])
    for d in (-1, 1): p.st(ov(5.2 * d, 16.8, 6.2, 5.2), PALE, 'pale', 4, 5, fall=.25, wob=0)
    p.st('M-3.6 10.4 L3.6 10.4 C3 13.2 1.4 14.8 0 15 C-1.4 14.8 -3 13.2 -3.6 10.4 Z', (152, 84, 76), 'ink', 2, 2, fall=0, wob=0)
def owl(p):
    c = FUR['owl']
    for d in (-1, 1): p.st(f'M{23 * d} -28 C{22 * d} -20 {23 * d} -10 {22 * d} -3 L{4 * d} -13 C{11 * d} -17 {17 * d} -22 {23 * d} -28 Z', c, t=.9)
    p.st('M0 -19 C14 -19 24 -9 24 4 C24 18 13 27 0 27 C-13 27 -24 18 -24 4 C-24 -9 -14 -19 0 -19 Z', c, tall=9, wide=15, cuts=[('M22 10 L17 12 L17 17', 1.2, 2.6)])
    for x, y in ((-9, 17.6), (0, 20.4), (9, 17.6), (-4.6, 23.6), (4.6, 23.6)): p.ink(f'M{x - 3} {y - 1.8} L{x} {y} L{x + 3} {y - 1.8}', 1.4, .75)
    for d in (-1, 1): p.st(ov(10.4 * d, -1.6, 11.4, 11.6), PALE, 'pale', 4, 8, fall=.3, wob=.1)
    p.st('M-3.8 4 C-2 2.6 2 2.6 3.8 4 C3.6 9 1.6 12.6 0 14.4 C-1.6 12.6 -3.6 9 -3.8 4 Z', (216, 150, 66), 'ink', 4, 4, fall=.5, wob=0)
HEAD = dict(crocodile=crocodile, hare=hare, owl=owl)
EYES = dict(crocodile=[(-13, -14.4, 4.8)], hare=[(-9.4, 4.6, 4.7), (9.4, 4.6, 4.7)], owl=[(-10.4, -1.8, 7.2), (10.4, -1.8, 7.2)])
BARE = (150, 146, 134)
def wear(p, spots=()):
    """the paint is worn THROUGH to gray stone wherever weather and hands have been: all round the rim, on what stands out (`spots`: x, y, how wide), and in small flakes; it stays in the hollows"""
    o = p.o; k = p.k; n = o.noise(7, 91) * .3 + o.noise(1.7, 92) * .3; ins = nd.distance_transform_edt(o.a > .5) / S; r = smooth(6.2 * k, 1.8 * k, ins + n * 2.4 * k)
    for x, y, q in spots: r = np.maximum(r, smooth(1.25, .45, np.hypot(o.gx - x * k, o.gy - y * k) / (q * k) + n * .4))
    r = np.maximum(r, .7 * smooth(.5, .62, o.noise(1.5, 97) * .34)); g = o.rgb.mean(2, keepdims=True); sat = (o.rgb.max(2) - o.rgb.min(2)); d = smooth(40, 70, g[..., 0]) * smooth(.8, 1, o.a); L = g / 118.
    o.over(np.clip(np.array(BARE) * (.2 + .8 * L) * (.7 + .3 * skin(o, 95)), 0, 238), np.clip(r, 0, 1) * d * .88)
WORN = dict(crocodile=[(26, -9, 8), (-13, -20, 7), (27, 17, 5), (-27, -6, 6)], hare=[(-9, -29, 8), (9, -29, 8), (0, -6, 8)], owl=[(-22, -25, 9), (22, -25, 9), (0, -16, 8)])
def head(p, n): HEAD[n](p); (None if p.flat or p.pal else wear(p, WORN[n])); [p.shut(*e) for e in EYES[n]]
STONE = dict(fur=(103, 99, 89), pale=(134, 128, 114), ink=(46, 43, 40)); FLAT = lambda n: dict(fur=tuple(.5 * a + .5 * b for a, b in zip(FUR[n], (96, 84, 70))), pale=(226, 214, 184), ink=(40, 34, 30))
for n in HEAD:
    part('head_' + n, -34, -36, 68, 70)(lambda o, n=n: head(Pen(o, 1., seed=701 + 40 * list(HEAD).index(n)), n))
    part('sleep_' + n, -28, -30, 56, 58)(lambda o, n=n: head(Pen(o, .76, STONE, .62, .55, 703 + 40 * list(HEAD).index(n)), n))
    @part('flat_' + n, -24, -24, 48, 54)
    def _(o, n=n):
        p = Pen(o, .69, FLAT(n), .4, .85, 705, True); p.st('M-9 22 C-13 30 -11 40 0 40 C11 40 13 30 9 22 Z', FUR[n], t=.95, wob=0); p.st(ov(0, 32.5, 5.6, 6), PALE, 'pale', 2, 3, wob=0); head(p, n)
        for x, y, r in EYES[n]: r *= .69; x *= .69; y *= .69; paint(o, o.mask([[(x + math.cos(t) * (r + 1), y + math.sin(t) * (r + 1)) for t in np.linspace(0, TAU, 30, False)]]), (34, 29, 26)); paint(o, o.mask([[(x + math.cos(t) * r, y + math.sin(t) * r) for t in np.linspace(0, TAU, 30, False)]]), (252, 240, 200)); paint(o, o.mask([[(x + math.cos(t) * r * .5, y + math.sin(t) * r * .5) for t in np.linspace(0, TAU, 30, False)]]), (26, 22, 20))
    @part('bust_' + n, -40, -46, 84, 52)
    def _(o, n=n):  # (it sits up: shoulders and chest rise out of the chair beside him, leaning out to the RIGHT. (0, 0) the middle of the seat's top. Turned for the left)
        p = Pen(o, 1., seed=707); c = FUR[n]; p.st('M-14 4 C-14 -10 -9 -22 2 -29 C10 -36 20 -41 28 -40 C37 -38 41 -28 41 -16 C41 -8 40 -2 39 4 Z', c, t=.88, tall=11, wide=15, cuts=[('M8 -26 C4 -18 3 -10 5 0', 1.2, 2.2)]); p.st('M12 4 C10 -10 14 -24 24 -29 C33 -27 36 -14 34 4 Z', PALE, t=.94, tall=6, wide=8, fall=.3, cuts=[('M17 -12 Q24 -9 31 -12', 1., 1.6), ('M16 -4 Q24 -1 32 -4', 1., 1.6)]); wear(p, [(30, -36, 9), (0, -26, 8)])
    @part('paw_' + n, -12, -12, 24, 22)
    def _(o, n=n): p = Pen(o, 1., seed=711); p.st('M-8 -7 C-3 -9.4 5 -9 8 -5 C10 0 9.6 6 6.6 7.4 C5 8 3.6 6.4 2.6 5 C1.6 7.6 -1.6 7.8 -2.8 5 C-4 7.4 -7 7.6 -8.4 5 C-9.6 1 -9.4 -5 -8 -7 Z', FUR[n], t=1.03, tall=5, wide=6, cuts=[('M2.7 5.4 L2 1', 1.1, 2.), ('M-2.8 5.4 L-2.6 1', 1.1, 2.)]); wear(p, [(-2, -7, 6)])
    e = EYES[n][0][2]; part('eye_' + n, -12, -12, 24, 24)(lambda o, e=e: eyeball(o, 0, 0, e, e, 1.7))
part('pupil', -8, -8, 16, 16)(lambda o: (paint(o, smooth(1.12, .9, np.hypot(o.gx, o.gy) / 6), (24, 19, 18)), paint(o, smooth(1.2, .6, np.hypot(o.gx + 2, o.gy + 2.4) / 1.7), (240, 232, 208), .9)))  # (12 across: draw it at half its eye's width)
# ---------------- the chair: (0, 0) the middle of the seat's top. `chairBack` 66 x 68 over it, `chairSeat` 84 x 16; `chairPlain` the eleventh's back. `column` 44 wide, one course every 60, from the seat down
def back(o, plain):
    m = o.mask('M-33 0 L-33 -48 C-33 -62 -24 -68.4 0 -68.4 C24 -68.4 33 -62 33 -48 L33 0 Z', .4, [(33, -30, 3.4)] if not plain else [(-33, -44, 3)]); carve(o, m, dome(o, m, 7, 7, 1.), (150, 144, 128), 741, planes=.4, line=1.3, grain=1., edge=3.4, soft=.8, cuts=[(o.groove('M27 -56 L22 -48 L25 -42', 1.3, .4), 2.6), (o.groove('M-29 -12 L-24 -16', 1.2, .3), 2.4)], **WARM)
    i = o.mask('M-25.6 0 L-25.6 -45 C-25.6 -56 -19 -61 0 -61 C19 -61 25.6 -56 25.6 -45 L25.6 0 Z', .3); g = np.clip(cv2.GaussianBlur(i, (0, 0), .9 * S) - nd.shift(cv2.GaussianBlur(i, (0, 0), .9 * S), (2.2 * S, 1.6 * S), order=1), 0, 1); o.over(np.array((186, 178, 156.)) * (.82 + .18 * skin(o, 743)), i * o.a); paint(o, g * i, (44, 38, 34), .8); paint(o, o.groove('M-25.6 0 L-25.6 -45 C-25.6 -56 -19 -61 0 -61 C19 -61 25.6 -56 25.6 -45 L25.6 0', 1.2, .15, False), LINE, .8)
    if plain: [paint(o, o.groove('M' + ' L'.join(f'{math.cos(a) * r:.2f} {-31 + math.sin(a) * r:.2f}' for a in np.linspace(.6, TAU - .6, 30)), 2.6, .1), (62, 54, 47), .9) for r in (14, 7)]
    hang(o, [(-32, -55), (-25, -62), (-14, -66)], 745, .4, .7, 1.)
part('chairBack', -38, -72, 76, 76)(lambda o: back(o, False)); part('chairPlain', -38, -72, 76, 76)(lambda o: back(o, True))
@part('chairSeat', -48, -4, 96, 34)
def _(o):
    m = o.mask('M-41 0 L41 0 C43 1 43 13 41 15.4 L-41 15.4 C-43 13 -43 1 -41 0 Z', .35, [(-24, 17, 3.4)]); carve(o, m, dome(o, m, 5, 6, .8), (158, 151, 134), 747, planes=.3, line=1.3, grain=1., edge=2.6, soft=.7, cuts=[(o.groove('M12 5.6 L10 11 L13 15', 1.4, .4), 3.)], **WARM); t = m * smooth(4.6, 3.6, o.gy); o.over(np.array((228, 220, 196.)) * (.74 + .26 * skin(o, 9)), t); paint(o, smooth(6.4, 4.8, o.gy) * smooth(3.4, 4.8, o.gy) * m, (52, 45, 40), .5); hang(o, [(22, 13.6), (32, 14.6), (40, 13)], 749, .45, .8, 1.)
@part('column', -26, -2, 52, 66)
def _(o):
    paint(o, o.mask('M-21 0 L21 0 L21 60 L-21 60 Z'), LINE)
    for d, s, t in (('M-21 .8 L20.6 .8 C22 10 22 20 21 30 L-20.6 31 C-22 20 -22 10 -21 .8 Z', 751, .96), ('M-20.6 32.4 L3 31.8 L2 59.4 L-21 59.4 C-22 50 -22 40 -20.6 32.4 Z', 753, 1.), ('M4.6 31.8 L20.8 31.4 C22 40 22 50 21 59.4 L3.6 59.4 Z', 755, .9)): m = o.mask(d, .3); carve(o, m, dome(o, m, 7, 9, 1.), tuple(c * t for c in (120, 114, 101)), s, planes=.4, line=1., edge=2.6, soft=.7, **WARM)
for v, (seed, t, d, chips) in enumerate(((757, 1., None, [(24, 38, 5)]), (1757, .93, 'M24 -14 L15 -8 L17 2 L9 9', [(-24, -38, 4)]), (2763, 1.05, 'M-24 24 L-14 21 L-10 28', []))):  # (three stones for the wall, 48 x 78 in a joint of 50 x 80: mix them, turn them over)
    @part(f'wallStone{v}', -26, -41, 52, 82)
    def _(o, seed=seed, t=t, d=d, chips=chips): m = o.mask('M-22 -39 L22 -39 C24.4 -38 24.4 -36 24.2 -34 L24.2 35 C24.2 38 23 39 21 39 L-21 39 C-23.4 39 -24.2 38 -24.2 35 L-24.2 -34 C-24.4 -37 -24 -38.6 -22 -39 Z', .4, chips); carve(o, m, dome(o, m, 6, 8, 1.), tuple(c * t for c in WALLC), seed, cuts=[(o.groove(d, 1.5, .5), 3.2)] if d else (), planes=.7, line=.8, edge=2.6, soft=.8, **WARM)
# ================ 7-7's LITTLE SLEEPER: a ball, 52 across, a baby, mossy, no smile till it is home. (0, 0) its middle. `ball` turns as it rolls; `ballLight` lies over it and never turns; the face stays upright
BALL = (122, 118, 106)
def moss(o, m, spots, seed):
    for x, y, r in spots:
        q = np.hypot(o.gx - x, (o.gy - y) * 1.15) / r + o.noise(6, seed) * .2 + o.noise(2.4, seed + 1) * .09; a = smooth(1.02, .8, q) * m; e = smooth(1.2, .98, q) * m; paint(o, np.clip(e - a, 0, 1), (38, 44, 24), .8); o.over(np.array((112, 134, 52.)) * (.96 + .13 * np.clip(o.noise(1.8, seed + 2), -1, 1))[..., None] * (1.16 - .36 * q[..., None]), a)
def cap(o, m):
    """one cap of moss on its head, thick, its edge hanging in tufts; it turns with it: that shows the rolling"""
    a = np.arctan2(o.gx, -o.gy); r = np.hypot(o.gx, o.gy); e = -13.6 - 3.4 * np.cos(a * 1.1) + 2.6 * np.abs(np.sin(o.gx * .62 + .6)) + o.noise(3.4, 765) * .9 + 4.2 * smooth(8, 22, np.abs(o.gx)); q = smooth(e + .5, e - .5, o.gy) * m; edge = smooth(e + 1.9, e + .9, o.gy) * m
    shadow(o, q, 0, 1.6, 1.2, .5); paint(o, np.clip(edge - q, 0, 1), (34, 40, 20), .9); t = .92 + .2 * np.clip(o.noise(1.5, 767), -1, 1) + .1 * np.clip(o.noise(4, 768), -1, 1) - .34 * smooth(e - 5, e, o.gy); o.over(np.array((116, 132, 56.)) * t[..., None], q); tuft = sum(o.groove(f'M{x} {y} q{.8 * d} 1.6 {.2 * d} 3.4', 1., .1) for x, y, d in ((-13, -19, 1), (-7, -22, -1), (0, -23, 1), (7, -21, -1), (13, -18, 1), (-3, -19, -1), (4, -18.5, 1))); paint(o, np.clip(tuft, 0, 1) * q, (72, 88, 34), .7)
@part('ball', -28, -28, 56, 56)
def _(o):
    m = o.mask(ov(0, 0, 26, 26), .3, [(23, 14, 3)]); carve(o, m, dome(o, m, 3, 7, 1.), BALL, 761, planes=.5, line=1.25, grain=1.1, edge=1.6, soft=.7, cuts=[(o.groove('M' + ' L'.join(f'{q * 37 + math.cos(a) * 16.4:.2f} {math.sin(a) * 16.4:.2f}' for a in np.linspace(q * 0 + (math.pi / 2 if q > 0 else -math.pi / 2), (math.pi * 1.5 if q > 0 else math.pi / 2), 24)), 1.5, .1), 2.) for q in (-1, 1)] + [(o.groove('M-4 24 L-1 17 L4 14', 1.2, .4), 2.6)], **{**WARM, 'light': (-.03, -.05, 1), 'lit': (1.08, 1.08, 1.05)}); cap(o, m)
@part('ballLight', -28, -28, 56, 56)
def _(o): m = o.mask(ov(0, 0, 25.4, 25.4)); q = ((o.gx * .42 + o.gy * .8) / 26); paint(o, smooth(-.02, 1., q) * m, (22, 20, 26), .74); paint(o, smooth(-.35, -.95, q) * m * smooth(1.02, .8, np.hypot(o.gx, o.gy) / 26), (255, 246, 214), .34)
FACE = (150, 145, 130)
def bit(o, d, c=FACE, tall=4, wide=5, t=1., seed=771): m = o.mask(d, .1); shadow(o, m, .4, 1., .9, .4); carve(o, m, dome(o, m, tall, wide, .7), tuple(v * t for v in c), seed, planes=0, line=.8, grain=.5, edge=1.4, soft=.5, bands=.4, **WARM)
@part('babyCheeks', -26, -4, 52, 24)
def _(o): [bit(o, ov(16.4 * d, 8.6, 6., 4.8), (188, 150, 124)) for d in (-1, 1)]
@part('babyLid', -12, -12, 24, 24)  # (one eye asleep; the other is the same picture. Its middle where the eye is: 11 to each side, 3.5 up)
def _(o): bit(o, 'M-8 1 C-7.4 -8.4 7.4 -8.4 8 1 C5 6.4 -5 6.4 -8 1 Z', t=1.04); paint(o, o.groove('M-8.2 .8 Q0 8 8.2 .8', 2.2, .05), LINE)
part('babyEye', -14, -14, 28, 28)(lambda o: eyeball(o, 0, 0, 7.4, 7.4, 1.9))
@part('babyLaugh', -12, -12, 24, 24)
def _(o): paint(o, o.groove('M-7.6 3.4 Q0 -8.4 7.6 3.4', 2.7, .05), LINE)
@part('babyHome', -12, -12, 24, 24)
def _(o): bit(o, 'M-8 .6 C-7.4 -8 7.4 -8 8 .6 C5 5 -5 5 -8 .6 Z', t=1.08); paint(o, o.groove('M-8 1.4 Q0 6.6 8 1.4', 2.2, .05), LINE); paint(o, o.groove('M7.4 1.8 L10.4 .4', 1.5, 0), LINE)
@part('babyBrow', -11, -5, 22, 10)
def _(o): bit(o, 'M-8 2 C-6 -3 5 -3.4 8 1 C4 1 -4 1 -8 2 Z', t=1.1, tall=2.4, wide=2.4)
part('babyMouth', -8, -6, 16, 12)(lambda o: (paint(o, o.mask(ov(0, 0, 3.4, 2.4)), LINE), paint(o, o.mask(ov(0, 1.2, 2.2, 1.)), (134, 74, 66), .9)))
@part('babyLaughs', -10, -4, 20, 16)
def _(o): m = o.mask('M-7.4 -.6 L7.4 -.6 C7 6.4 3.4 9.4 0 9.4 C-3.4 9.4 -7 6.4 -7.4 -.6 Z', .1); paint(o, m, LINE); paint(o, o.mask(ov(0, 7, 4, 2.6)) * m, (186, 96, 84)); paint(o, o.mask('M-3.4 -.3 L-.3 -.3 L-.3 2.7 L-3 2.7 Z M.3 -.3 L3.4 -.3 L3 2.7 L.3 2.7 Z'), (240, 230, 204))
part('babySmile', -10, -4, 20, 12)(lambda o: paint(o, o.groove('M-6 -.4 Q0 5 6 -.4', 2.1, .05), LINE))
if __name__ == '__main__': F.run()
