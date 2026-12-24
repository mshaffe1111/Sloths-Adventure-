"""7-3's TEN CHAIRS and their animals, and 7-7's two sleepers (ART-W6, 12-23): the outlines of animalArt.ts, chairArt.ts and rollerArt.ts, carved out of World 7's own stone with old worn paint left on it.
PARTS=<dir> python3 friends.py [name ...]   An animal's head: (0, 0) its middle, 58 wide, its eyes shut; `eye_<animal>` lies over each eye it opens (EYES: where), `pupil` in it. `sleep_`: the same head, 44, cut
in the wall's own stone. `flat_`: the small flat one for the carving, 40 wide, on its little body. `neck_`: hung from the chair's back to where the head leans out."""
import faces as F
from faces import *
F.FN.clear(); part = F.part
PALE, WALLC, LINE = (216, 204, 174), (108, 104, 93), (30, 26, 24)
MIX = .24  # (old paint, most of it worn away: so much of the bare stone shows through)
FUR = dict(crocodile=(106, 132, 84), hare=(198, 150, 98), owl=(148, 106, 74), bear=(116, 82, 62), cat=(204, 134, 66), frog=(136, 156, 66), elephant=(124, 132, 146), toucan=(74, 74, 84), monkey=(142, 98, 70), pig=(206, 142, 128)); BILL = (222, 138, 54)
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
def bear(p):
    c = FUR['bear']
    for d in (-1, 1): p.st(ov(17.4 * d, -17, 9, 9), c, t=.94); p.st(ov(17.4 * d, -16.6, 4.8, 4.8), (198, 160, 132), 'pale', 2, 3, fall=0, wob=0, t=.94)
    p.st('M0 -20 C15 -20 25 -11 25 2 C25 16 15 25 0 25 C-15 25 -25 16 -25 2 C-25 -11 -15 -20 0 -20 Z', c, tall=9, wide=15, cuts=[('M-23 8 L-18 10 L-18 15', 1.2, 2.6)])
    p.st(ov(0, 12, 12.6, 10.4), PALE, 'pale', 6, 8, fall=.35, wob=.1); p.st('M-6 4.6 C-4 1.6 4 1.6 6 4.6 C6 8 2 10.4 0 10.6 C-2 10.4 -6 8 -6 4.6 Z', (62, 48, 44), 'ink', 4, 4, fall=.3, wob=0); p.ink('M0 10.4 L0 14.4', 1.5); p.ink('M-6 14 Q-3 17.4 0 14.4 Q3 17.4 6 14', 1.5)
def cat(p):
    c = FUR['cat']
    for d in (-1, 1): p.st(f'M{22 * d} -28 C{24 * d} -18 {24 * d} -8 {21 * d} 1 L{4 * d} -13 C{10 * d} -17 {17 * d} -22 {22 * d} -28 Z', c, t=.95); p.st(f'M{19.4 * d} -21 C{20.6 * d} -14 {20 * d} -9 {18 * d} -6 L{9 * d} -12.6 Z', (206, 150, 132), 'pale', 2, 3, fall=0, wob=0, t=.92)
    p.st('M0 -14 C14 -14 23.6 -5 23.6 6 C23.6 18 13 25 0 25 C-13 25 -23.6 18 -23.6 6 C-23.6 -5 -14 -14 0 -14 Z', c, tall=9, wide=14)
    for q in ('M-4.6 -13 L-3.6 -7.4', 'M0 -13.6 L0 -6.4', 'M4.6 -13 L3.6 -7.4', 'M-22.4 3 L-17.6 4.6', 'M22.4 3 L17.6 4.6'): p.ink(q, 2., .6)
    for d in (-1, 1): p.st(ov(4.4 * d, 14.4, 5.6, 4.4), PALE, 'pale', 4, 5, fall=.25, wob=0)
    p.st('M-3 8.4 L3 8.4 C2.6 10.6 1.2 12 0 12.2 C-1.2 12 -2.6 10.6 -3 8.4 Z', (166, 88, 78), 'ink', 2, 2, fall=0, wob=0)
    for d in (-1, 1): [p.ink(f'M{9 * d} {y} Q{18 * d} {(y + e) / 2 - .8} {28 * d} {e}', 1.2, .85) for y, e in ((12, 8.6), (14.6, 14.4), (17, 20))]
def frog(p):
    c = FUR['frog']
    for d in (-1, 1): p.st(ov(13.4 * d, -12.6, 10.4, 10.2), c, t=1.04)
    p.st('M0 -11 C16 -11 28.4 -4 28.4 7 C28.4 17 16 22.4 0 22.4 C-16 22.4 -28.4 17 -28.4 7 C-28.4 -4 -16 -11 0 -11 Z', c, tall=9, wide=13)
    q = cv2.GaussianBlur(p.o.mask(p.Q('M-19 12.4 C-11 18 11 18 19 12.4 C17 19 9 20.4 0 20.4 C-9 20.4 -17 19 -19 12.4 Z')), (0, 0), 1.1 * S); paint(p.o, q * p.o.a, (206, 208, 142) if not p.pal else p.pal['pale'], .6); p.ink('M-23.4 4.4 Q0 17.4 23.4 4.4', 2.3); p.ink('M-24.6 2.6 L-22 6', 1.5); p.ink('M24.6 2.6 L22 6', 1.5); p.dot(-3, -.6, 1.1, .8); p.dot(3, -.6, 1.1, .8)
def elephant(p):
    c = FUR['elephant']
    for d in (-1, 1): p.st(f'M{9 * d} -17 C{18 * d} -25 {30 * d} -20 {30 * d} -5 C{30 * d} 8 {25 * d} 16 {18 * d} 15 C{13 * d} 13 {10 * d} 4 {9 * d} -17 Z', c, t=.93, wide=9); p.st(f'M{15 * d} -13 C{20 * d} -17 {25.6 * d} -13 {25.6 * d} -4 C{25.6 * d} 4 {22.6 * d} 10 {19 * d} 10 C{16 * d} 7 {14.6 * d} -4 {15 * d} -13 Z', (196, 152, 142), 'pale', 2, 4, fall=0, wob=0, t=.92)
    p.st('M0 -23 C10 -23 16 -16 16 -6 C16 5 10 12 0 12 C-10 12 -16 5 -16 -6 C-16 -16 -10 -23 0 -23 Z', c, tall=9, wide=12)
    for d in (-1, 1): p.st(f'M{4.6 * d} 6 L{9.4 * d} 5 C{12 * d} 11 {13.4 * d} 15 {13.8 * d} 19 C{10 * d} 18 {6 * d} 13 {4.6 * d} 6 Z', PALE, 'pale', 3, 3, t=1.08, wob=0)
    p.st('M-5.4 -3 C-6 8 -6.2 16 -4.4 22 C-2 28.6 6 29.6 10.4 26 C12.6 23.6 11 20.6 8.6 21 C6 22 4.6 20.6 4.8 17 C5.4 10 5.8 4 5.4 -3 C4 -6 -4 -6 -5.4 -3 Z', c, t=1.05, tall=5, wide=5, cuts=[('M-5 5 Q0 7 5 5', 1.2, 2.), ('M-5.4 10.6 Q0 12.6 4.8 10.6', 1.2, 2.), ('M-5 16.4 Q-1 18.4 4 16.4', 1.2, 2.)])
def toucan(p):  # (the head to the left, the great bill to the right: the bill alone names it)
    c = FUR['toucan']
    p.st('M-27 25 C-29 8 -29 -10 -20 -18 C-12 -24 0 -21 4 -12 C7 -3 5 6 2 12 C-1 18 -1 22 0 26 C-9 28 -20 28 -27 25 Z', c, tall=8, wide=12, cuts=[('M-26 10 L-21 12 L-20 17', 1.2, 2.6)])
    p.st('M-13 27 C-16 17 -13 8 -4 7 C2 9 2 16 0 26 C-4 27.6 -9 27.8 -13 27 Z', PALE, 'pale', 4, 6, t=1.02, fall=.2)
    p.st('M0 4 C8 6.4 18 5.4 27.4 8.6 C22 15 8 15.4 0 11 Z', tuple(v * .86 for v in BILL), 'bill', 4, 5, fall=.3)
    p.st('M-1 -13 C7 -20 21 -17 27 -5 C30.4 3 30.4 10 27.6 14.6 C26 9 22 6 15 5.2 C9 5.6 4 5.6 -1 4.4 C-3.4 -1 -3.6 -8 -1 -13 Z', BILL, 'bill', 7, 9, fall=.45, cuts=[('M4 -13.6 Q15 -13 22.4 -4', 1.1, 1.6)]); paint(p.o, p.o.mask(p.Q('M23 -10 C28 -3 30.4 6 27.6 14.6 C26.4 10 24.4 7.6 21.4 6.4 C24.6 1 25 -5 23 -10 Z')) * p.o.a, (44, 36, 36) if not p.pal else p.pal['ink'], .82 if not p.pal else .4)
    p.st(ov(-9.6, -8, 8.4, 8), (150, 178, 176), 'pale', 3, 5, fall=.2, wob=0)
def monkey(p):
    c = FUR['monkey']
    for d in (-1, 1): p.st(ov(22 * d, 0, 7.8, 8.4), c, t=.94); p.st(ov(22 * d, .4, 4.2, 5), (214, 170, 142), 'pale', 2, 3, fall=0, wob=0, t=.92)
    p.st('M-6 -21 C-6 -26 -2 -29.4 2 -28.6 C.6 -26 3 -25.4 7 -26.6 C6 -23 6 -21 5 -19 Z', c, t=.9, tall=3, wide=4); p.st('M0 -22.6 C13 -22.6 20 -13 20 -1 C20 13 12 22.4 0 22.4 C-12 22.4 -20 13 -20 -1 C-20 -13 -13 -22.6 0 -22.6 Z', c, tall=9, wide=13)
    p.st('M0 -8 C4 -14.4 15.6 -12.6 15 -2 C14.6 2 12 4.6 13.6 9 C14 17 7 20.6 0 20.6 C-7 20.6 -14 17 -13.6 9 C-12 4.6 -14.6 2 -15 -2 C-15.6 -12.6 -4 -14.4 0 -8 Z', (222, 190, 152), 'pale', 5, 8, fall=.35, wob=.1); p.dot(-2.2, 6, 1.1, 1.5); p.dot(2.2, 6, 1.1, 1.5); p.ink('M-7.6 11 Q0 17.8 7.6 11', 2.)
def pig(p):
    c = FUR['pig']
    p.st('M0 -19 C15 -19 25 -10 25 3 C25 16 15 24.6 0 24.6 C-15 24.6 -25 16 -25 3 C-25 -10 -15 -19 0 -19 Z', c, tall=9, wide=15, cuts=[('M21 13 L16 13 L15 18', 1.2, 2.6)])
    for d in (-1, 1): p.st(f'M{5 * d} -17 C{12 * d} -26 {21 * d} -27.4 {27 * d} -24 C{26 * d} -16 {25 * d} -8 {20 * d} -4 C{18 * d} -10 {12 * d} -14 {5 * d} -17 Z', c, t=.92, tall=5, wide=6); p.st(f'M{14 * d} -19 C{18 * d} -22 {21 * d} -22.4 {23.4 * d} -21 C{23 * d} -16 {22.4 * d} -12 {20.4 * d} -9.4 C{19 * d} -13 {17 * d} -16 {14 * d} -19 Z', (222, 168, 152), 'pale', 1.5, 2, fall=0, wob=0, t=.94)
    p.st(ov(0, 8, 12.4, 9), (226, 170, 154), 'pale', 6, 6, fall=.5, wob=.1); p.dot(-4.4, 8, 2.1, 3.7); p.dot(4.4, 8, 2.1, 3.7); p.ink('M-6 19.4 Q0 22 6 19.4', 1.7)
HEAD = dict(crocodile=crocodile, hare=hare, owl=owl, bear=bear, cat=cat, frog=frog, elephant=elephant, toucan=toucan, monkey=monkey, pig=pig)
EYES = dict(crocodile=[(-13, -14.4, 4.8)], hare=[(-9.4, 4.6, 4.7), (9.4, 4.6, 4.7)], owl=[(-10.4, -1.8, 7.2), (10.4, -1.8, 7.2)], bear=[(-11, -5, 4.4), (11, -5, 4.4)], cat=[(-10.4, .6, 5.2), (10.4, .6, 5.2)], frog=[(-13.4, -13.4, 6.4), (13.4, -13.4, 6.4)], elephant=[(-8, -8.6, 3.9), (8, -8.6, 3.9)], toucan=[(-9.6, -8, 5.2)], monkey=[(-6.8, -4, 4.3), (6.8, -4, 4.3)], pig=[(-12, -5.4, 4.1), (12, -5.4, 4.1)])
BARE = (150, 146, 134)
def wear(p, spots=()):
    """the paint is worn THROUGH to gray stone wherever weather and hands have been: all round the rim, on what stands out (`spots`: x, y, how wide), and in small flakes; it stays in the hollows"""
    o = p.o; k = p.k; n = o.noise(7, 91) * .3 + o.noise(1.7, 92) * .3; ins = nd.distance_transform_edt(o.a > .5) / S; r = smooth(6.2 * k, 1.8 * k, ins + n * 2.4 * k)
    for x, y, q in spots: r = np.maximum(r, smooth(1.25, .45, np.hypot(o.gx - x * k, o.gy - y * k) / (q * k) + n * .4))
    r = np.maximum(r, .7 * smooth(.5, .62, o.noise(1.5, 97) * .34)); g = o.rgb.mean(2, keepdims=True); sat = (o.rgb.max(2) - o.rgb.min(2)); d = smooth(40, 70, g[..., 0]) * smooth(.8, 1, o.a); L = g / 118.
    o.over(np.clip(np.array(BARE) * (.2 + .8 * L) * (.7 + .3 * skin(o, 95)), 0, 238), np.clip(r, 0, 1) * d * .88)
WORN = dict(crocodile=[(26, -9, 8), (-13, -20, 7), (27, 17, 5), (-27, -6, 6)], hare=[(-9, -29, 8), (9, -29, 8), (0, -6, 8)], owl=[(-22, -25, 9), (22, -25, 9), (0, -16, 8)], bear=[(-19, -22, 8), (19, -22, 8), (0, -17, 8)], cat=[(-22, -25, 9), (22, -25, 9), (-22, 16, 6)], frog=[(-13, -21, 7), (13, -21, 7), (-27, 6, 6), (27, 6, 6)], elephant=[(-27, -14, 8), (27, -14, 8), (0, -20, 8), (6, 26, 6)], toucan=[(-14, -20, 9), (14, -15, 6), (-27, 14, 6)], monkey=[(2, -26, 6), (-27, 0, 5), (27, 0, 5), (0, -19, 8)], pig=[(-24, -22, 7), (24, -22, 7), (0, -17, 8), (0, 1, 5)])
def head(p, n): HEAD[n](p); (None if p.flat or p.pal else wear(p, WORN[n])); [p.shut(*e) for e in EYES[n]]
STONE = dict(fur=(103, 99, 89), pale=(134, 128, 114), bill=(122, 116, 103), ink=(46, 43, 40)); FLAT = lambda n: dict(fur=tuple(.5 * a + .5 * b for a, b in zip(FUR[n], (96, 84, 70))), pale=(226, 214, 184), bill=(214, 136, 62), ink=(40, 34, 30))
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
    def _(o, n=n):
        p = Pen(o, 1., seed=711); P_ = 'M-8 -7 C-3 -9.4 5 -9 8 -5 C10 0 9.6 6 6.6 7.4 C5 8 3.6 6.4 2.6 5 C1.6 7.6 -1.6 7.8 -2.8 5 C-4 7.4 -7 7.6 -8.4 5 C-9.6 1 -9.4 -5 -8 -7 Z'
        if n in ('owl', 'toucan'):  # (a bird's foot: one broad foot, three thick toes over the edge, a small claw on each)
            c = (204, 146, 80); [p.st(f'M{x - 1.7} 5 L{x + 1.7} 5 L{x + .2} 9.4 Z', (84, 72, 62), tall=1.6, wide=2, fall=0, wob=0) for x in (-6.4, 0, 6.4)]
            p.st('M-3.4 -10 C-1 -11 1 -11 3.4 -10 C4.4 -6 7 -4 9 -1 C10.6 2 9.6 6.4 6.6 6.8 C4.6 6.8 3.6 5.2 3 3 C3 6.4 1.8 7.8 0 7.8 C-1.8 7.8 -3 6.4 -3 3 C-3.6 5.2 -4.6 6.8 -6.6 6.8 C-9.6 6.4 -10.6 2 -9 -1 C-7 -4 -4.4 -6 -3.4 -10 Z', c, tall=5, wide=5, cuts=[('M3 4 L2.4 -1.4', 1.3, 2.4), ('M-3 4 L-2.4 -1.4', 1.3, 2.4), ('M-3.6 -7 Q0 -5.8 3.6 -7', 1., 1.6)]); return
        if n == 'frog':  # (its round finger tips)
            c = FUR[n]; p.st('M-6 -9 C-2 -10 2 -10 6 -9 C8 -4 9 -1 9 2 L-9 2 C-9 -1 -8 -4 -6 -9 Z', c, t=.92, tall=5, wide=6); [p.st(ov(x, 3.6, 3.9, 4), c, t=1.06 + .05 * (x == 0), tall=4, wide=4, fall=.3) for x in (-6.4, 6.4, 0)]; return
        if n == 'pig': p.st('M-7.6 -8 C-3 -9.4 4 -9.4 7.6 -8 L8.2 2 L7.4 7.4 L1.4 7.6 L0 3 L-1.4 7.6 L-7.4 7.4 L-8.2 2 Z', FUR[n], t=1.02, tall=5, wide=6); paint(o, o.mask('M-8.2 2.4 L8.2 2.4 L7.4 7.4 L1.4 7.6 L0 3 L-1.4 7.6 L-7.4 7.4 Z') * o.a, (92, 62, 56), .62)
        elif n == 'elephant': p.st('M-8 -9 C-3 -10 4 -10 8 -9 C9.4 -3 10.6 3 9.6 7.4 L-9.6 7.4 C-10.6 3 -9.4 -3 -8 -9 Z', FUR[n], t=1.03, tall=6, wide=7); [p.st(f'M{x - 2.4} 7 C{x - 2.2} 2.6 {x + 2.2} 2.6 {x + 2.4} 7 Z', PALE, t=1.04, tall=2, wide=2, fall=0, wob=0) for x in (-6, 0, 6)]
        else: p.st(P_, FUR[n], t=1.03, tall=5, wide=6, cuts=[('M2.7 5.4 L2 1', 1.1, 2.), ('M-2.8 5.4 L-2.6 1', 1.1, 2.)])
        wear(p, [(-2, -7, 6)])
    # (what is seen of it when it gets up and goes: `trunk_` its body from in front, 54 x 44, (0, 0) its middle; `limb_` a leg, 14 thick, hung from (0, 0) 26 down; `knob_` a round of it, 40 across: a cheek, an ear, a back)
    @part('trunk_' + n, -31, -27, 62, 54)
    def _(o, n=n): p = Pen(o, 1., seed=713); p.st('M0 -22 C16 -22 27 -12 27 2 C27 15 16 22 0 22 C-16 22 -27 15 -27 2 C-27 -12 -16 -22 0 -22 Z', FUR[n], t=.95, tall=9, wide=14); p.st('M0 -13 C9 -13 15.6 -6 15.6 4 C15.6 13 9 18.6 0 18.6 C-9 18.6 -15.6 13 -15.6 4 C-15.6 -6 -9 -13 0 -13 Z', PALE if n != 'frog' else (206, 208, 142), t=.96, tall=5, wide=8, fall=.25, cuts=[('M-8 6 Q0 9 8 6', 1., 1.6)]); wear(p, [(-20, -14, 8), (18, -16, 7)])
    @part('limb_' + n, -11, -10, 22, 48)
    def _(o, n=n): p = Pen(o, 1., seed=715); p.st('M0 -7 C5 -7 7 -4 7 0 L7.6 26 C7.6 31 4 33.4 0 33.4 C-4 33.4 -7.6 31 -7.6 26 L-7 0 C-7 -4 -5 -7 0 -7 Z', FUR[n] if n not in ('owl', 'toucan') else (204, 146, 80), t=.96, tall=6, wide=7, cuts=[('M-6.6 23 Q0 26 6.6 23', 1.1, 1.8)]); wear(p, [(-3, 29, 6)])
    @part('knob_' + n, -23, -23, 46, 46)
    def _(o, n=n): p = Pen(o, 1., seed=717); p.st(ov(0, 0, 20, 20), FUR[n], t=.98, tall=9, wide=13); wear(p, [(-8, -12, 7)])
    e = EYES[n][0][2]; part('eye_' + n, -12, -12, 24, 24)(lambda o, e=e: eyeball(o, 0, 0, e, e, 1.7))
@part('catLong', -22, -20, 44, 118)  # (the cat, long, as it pours itself off its chair: hung from its shoulders (0, 0), 78 down to its rump, 30 thick)
def _(o):
    p = Pen(o, 1., seed=721); p.st('M0 -14 C9 -14 14 -8 14.6 2 C15.4 26 13.4 48 15.6 72 C16 86 9 93 0 93 C-9 93 -16 86 -15.6 72 C-13.4 48 -15.4 26 -14.6 2 C-14 -8 -9 -14 0 -14 Z', FUR['cat'], t=.98, tall=11, wide=14)
    for y in (16, 30, 44, 58, 72): p.ink(f'M-14 {y} Q-9 {y + 3} -5 {y + 1}', 2.4, .55); p.ink(f'M14 {y + 5} Q9 {y + 8} 5 {y + 6}', 2.4, .55)
    wear(p, [(-6, 84, 10), (8, 0, 8)])
@part('owlBack', -30, -34, 60, 66)  # (its head turned right round: no face, feathers)
def _(o):
    p = Pen(o, 1., seed=719); c = FUR['owl']; [p.st(f'M{23 * d} -28 C{22 * d} -20 {23 * d} -10 {22 * d} -3 L{4 * d} -13 C{11 * d} -17 {17 * d} -22 {23 * d} -28 Z', c, t=.9) for d in (-1, 1)]; p.st('M0 -19 C14 -19 24 -9 24 4 C24 18 13 27 0 27 C-13 27 -24 18 -24 4 C-24 -9 -14 -19 0 -19 Z', c, t=.94, tall=9, wide=15)
    for r, y in enumerate((-9, 0, 9, 18)): [p.ink(f'M{x - 4} {y - 2} Q{x} {y + 3} {x + 4} {y - 2}', 1.4, .7) for x in np.arange(-15 + (r % 2) * 5, 16, 10) if abs(x) < 19 - abs(y - 4) * .35]
    wear(p, [(-22, -25, 9), (22, -25, 9), (0, -16, 8)])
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
@part('niche', -26, -32, 52, 64)  # (the place in the wall of one that got up and went: (0, 0) its middle)
def _(o):
    m = o.mask('M-22 -28 L22 -28 L23 30 L-23 30 Z', .5); r = o.mask('M-17.5 28 L-17.5 -12 C-17 -21 -10 -24 0 -24 C10 -24 17 -21 17.5 -12 L17.5 28 Z', .4); carve(o, m, dome(o, m, 4, 5, .8), tuple(c * .9 for c in WALLC), 759, planes=.5, line=.8, edge=2., soft=.7, **WARM); o.over(lerp(np.array((30, 27, 26.)), np.array((60, 55, 49.)), smooth(-20, 30, o.gy + o.gx * .5)[..., None]), r); paint(o, o.groove('M-17.5 28 L-17.5 -12 C-17 -21 -10 -24 0 -24 C10 -24 17 -21 17.5 -12 L17.5 28', 1.6, .2, False), LINE, .9); paint(o, o.groove('M18.8 26 L18.8 -10', 1., .1), (176, 168, 148), .5)
@part('leg', -8, -2, 16, 40)  # (a fallen chair's leg: (0, 0) the middle of its top, 36 long)
def _(o): m = o.mask('M-5 0 L5 0 L4.4 26 L6 35 L-6 35 L-4.4 26 Z', .3); carve(o, m, dome(o, m, 5, 5, .8), (142, 136, 121), 760, planes=.3, line=1.1, edge=2., soft=.6, cuts=[(o.groove('M-4 24 Q0 26 4 24', 1.2, .1), 2.)], **WARM)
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
    shadow(o, q, 0, 1.6, 1.2, .5); paint(o, np.clip(edge - q, 0, 1), (34, 40, 20), .9); t = .94 + .1 * np.clip(o.noise(1.9, 767), -1, 1) + .1 * np.clip(o.noise(4, 768), -1, 1) - .34 * smooth(e - 5, e, o.gy); o.over(np.array((116, 132, 56.)) * t[..., None], q); tuft = sum(o.groove(f'M{x} {y} q{.8 * d} 1.6 {.2 * d} 3.4', 1., .1) for x, y, d in ((-13, -19, 1), (-7, -22, -1), (0, -23, 1), (7, -21, -1), (13, -18, 1), (-3, -19, -1), (4, -18.5, 1))); paint(o, np.clip(tuft, 0, 1) * q, (72, 88, 34), .7)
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
@part('babySqueeze', -12, -12, 24, 24)  # (screwed shut; turned over for the other eye)
def _(o): paint(o, o.groove('M7 -5 L-5 .4 L7 5', 2.6, .05), LINE)
part('babyYawn', -10, -10, 20, 20)(lambda o: (paint(o, o.mask(ov(0, 0, 5.6, 7.4)), LINE), paint(o, o.mask(ov(0, 3.4, 3.6, 3.)), (170, 90, 78), .95)))
# ================ THE BIG SQUARE SLEEPER, 80 across, its corners round (24): an old heavy fellow. (0, 0) its middle. `block` tumbles; `blockLight0` to `3` lie over it at 0, 22, 45 and 67 degrees of a quarter turn: the light stays where it is
def sq(h, r, a=0.):
    c, s_ = math.cos(a), math.sin(a); P = [(sx * (h - r) + math.cos(t) * r, sy * (h - r) + math.sin(t) * r) for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))) for t in np.linspace(q * math.pi / 2, (q + 1) * math.pi / 2, 12)]; return 'M' + ' L'.join(f'{x * c - y * s_:.2f} {x * s_ + y * c:.2f}' for x, y in P) + ' Z'
@part('block', -43, -43, 86, 86)
def _(o):
    m = o.mask(sq(40, 24), .5, [(37, 22, 5), (-26, 39, 4)]); key = [('M-24 -33 L24 -33', 1.7), ('M-24 33 L24 33', 1.7), ('M-33 -24 L-33 24', 1.7), ('M33 -24 L33 24', 1.7)]
    carve(o, m, dome(o, m, 5, 10, 1.2), (116, 111, 99), 781, planes=.8, line=1.35, grain=1.3, edge=2., soft=.8, cuts=[(o.groove(d, w, .3), 2.4) for d, w in key] + [(o.groove('M39 -8 L30 -4 L32 6 L24 12', 1.8, .7), 4.), (o.groove('M-20 39 L-17 31 L-22 25', 1.6, .6), 3.6)], **{**WARM, 'light': (-.03, -.05, 1), 'lit': (1.08, 1.08, 1.05)})
    e = -27 + 2.8 * np.abs(np.sin(o.gx * .42 + .4)) + o.noise(4, 783) * 1.1 - 6 * smooth(-4, 20, o.gx); q = smooth(e + .5, e - .5, o.gy) * m; edge = smooth(e + 1.9, e + .9, o.gy) * m; shadow(o, q, 0, 2, 1.6, .5); paint(o, np.clip(edge - q, 0, 1), (34, 40, 20), .9); t = .94 + .1 * np.clip(o.noise(1.9, 767), -1, 1) + .1 * np.clip(o.noise(5, 768), -1, 1) - .34 * smooth(e - 6, e, o.gy); o.over(np.array((116, 132, 56.)) * t[..., None], q)
for i in range(4):
    @part(f'blockLight{i}', -50, -50, 100, 100)
    def _(o, i=i):
        m = o.mask(sq(39.4, 24, i * math.pi / 8)); ins = nd.distance_transform_edt(m > .5) / S; gy, gx = np.gradient(cv2.GaussianBlur(np.minimum(ins, 9).astype(np.float32), (0, 0), 2. * S)); f = -(gx * .46 + gy * .8) * S; rim = smooth(10, 0, ins) * m; paint(o, smooth(.12, .8, f) * rim, (22, 20, 24), .66); paint(o, smooth(.12, .8, -f) * rim, (255, 246, 214), .4); paint(o, smooth(-6, 40, o.gy * .86 + o.gx * .4) * m, (22, 20, 24), .32)
FACE2 = (146, 140, 125)
@part('bigCheeks', -36, 2, 72, 24)
def _(o): [bit(o, ov(24 * d, 13, 7.6, 5.8), (172, 134, 112)) for d in (-1, 1)]
@part('bigLid', -15, -14, 30, 28)  # (17 to each side, 5 up)
def _(o): bit(o, 'M-11 1 C-10 -11 10 -11 11 1 C7 8.4 -7 8.4 -11 1 Z', FACE2, 6, 8, t=1.04); paint(o, o.groove('M-11.4 .8 Q0 10.6 11.4 .8', 2.8, .08), LINE); paint(o, o.groove('M-7 -5 Q0 -8 7 -5', 1.2, .1), LINE, .5)
part('bigEye', -18, -18, 36, 36)(lambda o: eyeball(o, 0, 0, 9.8, 9.8, 2.6))
part('bigLaugh', -15, -14, 30, 28)(lambda o: paint(o, o.groove('M-10.4 4.4 Q0 -11.4 10.4 4.4', 3.4, .08), LINE))
@part('bigHome', -15, -14, 30, 28)
def _(o): bit(o, 'M-11 .6 C-10 -10.4 10 -10.4 11 .6 C7 6.6 -7 6.6 -11 .6 Z', FACE2, 6, 8, t=1.08); paint(o, o.groove('M-11 1.6 Q0 9 11 1.6', 2.8, .08), LINE); [paint(o, o.groove(d, 1.6, 0), LINE) for d in ('M10 2.6 L14 .6', 'M9 4.6 L12.6 4.4')]
part('bigSqueeze', -15, -14, 30, 28)(lambda o: paint(o, o.groove('M9.4 -7 L-7 .4 L9.4 7', 3.4, .08), LINE))
@part('bigBrow', -17, -8, 34, 16)
def _(o): bit(o, 'M-13 3.6 C-12 -3.6 -4 -5.4 4 -5 C10 -4.8 14 -2 13.4 1.6 C8 3 2 2 -4 3 C-8 4 -11 5 -13 3.6 Z', FACE2, 4.6, 5, t=1.1)
@part('bigNose', -10, -8, 20, 18)
def _(o): bit(o, 'M-3 -6 C-1 -7.4 1 -7.4 3 -6 C4 -2 7.4 1 7.4 4 C6 7 -6 7 -7.4 4 C-7.4 1 -4 -2 -3 -6 Z', FACE2, 6, 7, t=1.06)
part('bigMouth', -11, -6, 22, 12)(lambda o: (paint(o, o.mask(ov(0, 0, 6.6, 2.8)), LINE), paint(o, o.mask(ov(0, 1.2, 4.4, 1.1)), (134, 74, 66), .9)))
@part('bigLaughs', -14, -5, 28, 22)
def _(o): m = o.mask('M-10.4 -.8 L10.4 -.8 C10 8.6 5 13 0 13 C-5 13 -10 8.6 -10.4 -.8 Z', .1); paint(o, m, LINE); paint(o, o.mask(ov(0, 10, 5.6, 3.6)) * m, (186, 96, 84)); paint(o, o.mask('M-7 -.8 L-2 -.8 L-2.4 3.2 L-6.4 3 Z') * m, (236, 224, 196))
part('bigSmile', -13, -5, 26, 14)(lambda o: paint(o, o.groove('M-9 -1 Q0 6.6 9 -1', 2.7, .08), LINE))
part('bigYawn', -13, -12, 26, 26)(lambda o: (paint(o, o.mask(ov(0, 1, 8.4, 9.6)), LINE), paint(o, o.mask(ov(0, 5.6, 5.4, 4)), (170, 90, 78), .95), paint(o, o.mask('M-3.4 -8 L1.6 -8.4 L1.2 -4.8 L-2.8 -4.8 Z'), (236, 224, 196))))
# ================ THE STANDING STONES of 7-7: the sleepers' tall kin, one at each room's end; it sinks into the ground on a long breath out. (0, 0) the middle of its top. `stander` 58 wide, its first 132 px; `standerBody` 120 of it, over and over from 128 down
TALL = (112, 107, 95)
def tall(o, d, seed, t=1., cuts=(), chips=()):
    """one stone of the pillar: fitted, worn, a joint all round it"""
    m = o.mask(d, .5, chips); carve(o, m, dome(o, m, 11, 15, 1.3), tuple(c * t for c in TALL), seed, planes=.7, line=1.3, grain=1.3, edge=3.6, soft=1., cuts=[(o.groove(p, w, j), z) for p, w, j, z in cuts], **WARM)
def box(x0, y0, x1, y1, c=5.): return f'M{x0 + c} {y0} C{x0 + (x1 - x0) * .3} {y0 - .9} {x0 + (x1 - x0) * .7} {y0 + .9} {x1 - c} {y0} C{x1} {y0} {x1} {y0 + 1} {x1} {y0 + c} L{x1 - .6} {(y0 + y1) / 2} L{x1} {y1 - c} C{x1} {y1} {x1 - 1} {y1} {x1 - c} {y1} L{x0 + c} {y1} C{x0} {y1} {x0} {y1 - 1} {x0} {y1 - c} L{x0 + .6} {(y0 + y1) / 2} L{x0} {y0 + c} C{x0} {y0} {x0 + 1} {y0} {x0 + c} {y0} Z'
@part('stander', -36, -6, 72, 134)
def _(o):
    m = o.mask('M-19 6 C-13 -1 6 -3 15 2 C22 6 25 18 26 34 C27.4 62 28 80 28.6 88 L28 92 L-28 92 L-28.6 88 C-28 72 -27.4 56 -26 36 C-25 22 -24 12 -19 6 Z', .5, [(27, 58, 3)]); carve(o, m, dome(o, m, 14, 20, 1.6), TALL, 791, planes=.5, line=1.35, grain=1.3, edge=3., soft=1.2, cuts=[(o.groove('M-23 73 Q0 77 23 73', 1.7, .2), 2.4), (o.groove('M-23 80 Q0 84 23 80', 1.4, .2), 2.)], **WARM); tall(o, box(-28.4, 93, 6, 127.4), 793, .94, [('M-14 93 L-18 104 L-12 113', 1.5, .6, 3.4)]); tall(o, box(7, 93, 28.6, 127.4), 795, 1.02); hang(o, [(10, 92), (19, 93), (28, 92)], 797, .5, .9, 1.)
    e = 9 + 2.4 * np.abs(np.sin(o.gx * .42 + 1.)) + o.noise(4, 783) * 1. + .012 * o.gx ** 2; q = smooth(e + .5, e - .5, o.gy) * m; edge = smooth(e + 1.9, e + .9, o.gy) * m; shadow(o, q, 0, 2, 1.6, .5); paint(o, np.clip(edge - q, 0, 1), (34, 40, 20), .9); t = .94 + .1 * np.clip(o.noise(1.9, 767), -1, 1) + .1 * np.clip(o.noise(5, 768), -1, 1) - .34 * smooth(e - 5, e, o.gy); o.over(np.array((116, 132, 56.)) * t[..., None], q)
    c = (142, 136, 121)
    for d in (-1, 1):
        x = 11 * d; bit(o, f'M{x - 8} 34 C{x - 7} 26 {x + 7} 26 {x + 8} 34 C{x + 5.4} 39.6 {x - 5.4} 39.6 {x - 8} 34 Z', c, 4, 5, t=1.04); paint(o, o.groove(f'M{x - 8} 34.4 Q{x} 41 {x + 8} 34.4', 2., .05), LINE); bit(o, f'M{x - 7.6 * d} 24.4 C{x - 4 * d} 20 {x + 4 * d} 20 {x + 8 * d} 24.6 C{x + 4 * d} 24.6 {x - 3 * d} 24.6 {x - 7.6 * d} 24.4 Z', c, 3, 3, t=1.1); bit(o, ov(17 * d, 47, 5, 3.8), (168, 134, 112), 3, 4)
    bit(o, 'M-2.4 38 C-1 37 1 37 2.4 38 C3.4 42 7.4 44 7.4 48 C6 51.4 -6 51.4 -7.4 48 C-7.4 44 -3.4 42 -2.4 38 Z', c, 5, 5, t=1.05); paint(o, o.mask(ov(0, 59, 4.6, 2.6)), LINE)
@part('standerBody', -36, 0, 72, 240)
def _(o):  # (its stones, course on course; every 240 the same again, and a joint lies where one ends and the next begins)
    paint(o, o.mask('M-27 0 L27 0 L27 240 L-27 240 Z'), (27, 24, 23))
    for i, (x0, y0, x1, y1, t, cuts) in enumerate(((-28.6, .8, 28.4, 57, .98, [('M26 18 L17 25 L20 36 L13 42', 1.6, .6, 3.6)]), (-28.2, 58, -2, 118, .9, []), (-1, 58, 28.6, 118, 1.02, [('M14 58 L9 70 L15 80', 1.5, .6, 3.4)]), (-28.6, 119, 28.2, 181, .94, [('M-24 150 Q0 154 24 150', 1.6, .2, 2.4), ('M-24 157 Q0 161 24 157', 1.4, .2, 2.)]), (-28.4, 182, 8, 239.2, 1.04, [('M-28 212 L-18 208 L-10 214', 1.5, .6, 3.4)]), (9, 182, 28.6, 239.2, .86, []))): tall(o, box(x0, y0, x1, y1), 811 + i, t, cuts, [(28.6, 30, 3)] if i == 0 else [(-28.6, 226, 3.4)] if i == 4 else ())
    hang(o, [(-28, 57), (-19, 58), (-10, 58)], 821, .55, 1.1, 1.); hang(o, [(8, 118), (18, 119), (28, 118)], 823, .55, 1., 1.); hang(o, [(-28, 181), (-16, 182), (-4, 182)], 825, .5, .8, 1.)
if __name__ == '__main__': F.run()
