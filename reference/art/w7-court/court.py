"""7-3's OLD COURT WALL (ART-W6, 12-23; DIRECT-61's sizes): PARTS=<dir> python3 court.py   (0, 0) the upper left of the solid part, px of the game
`gate` the thick wall behind his stair, 100 x 530, and under it, 230 to the floor, the arch that carries it: only a picture, behind Pokey, open in its middle: through here; `shaft` 64 x 531, the left wall of the shaft his
own chair stands in, its top level with the seat; `mass` 568 x 250, the ceiling of the room with the door: moss and roots hang out of it, too short and too thin to hold"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-paint'))
import friends as FR
from friends import *
F.FN.clear(); part = F.part; COURT = (116, 111, 98)
def block(O, x, y, w, h, seed, t=1., crack=False, c=6., fall=.0):
    x0, y0 = math.floor(x) - 10, math.floor(y) - 10; o = Sheet(x0, y0, math.ceil(w) + 21, math.ceil(h) + 21, seed); r = np.random.default_rng(seed); j = lambda q=1.6: r.uniform(-q, q); L, R, T, B = x + 1.2, x + w - 1.2, y + 1.2, y + h - 1.2
    m = o.mask(f'M{L + c} {T + j(.8)} C{x + w * .3} {T + j()} {x + w * .7} {T + j()} {R - c} {T + j(.8)} C{R - 1} {T} {R} {T + 2} {R} {T + c} C{R + j()} {y + h * .4} {R + j()} {y + h * .7} {R} {B - c} C{R} {B - 2} {R - 2} {B} {R - c} {B} C{x + w * .7} {B + j()} {x + w * .3} {B + j()} {L + c} {B} C{L + 2} {B} {L} {B - 2} {L} {B - c} C{L + j()} {y + h * .7} {L + j()} {y + h * .4} {L} {T + c} C{L} {T + 2} {L + 2} {T} {L + c} {T} Z', .5, [(r.choice((L, R)), r.uniform(y + 9, y + h - 9), r.uniform(3, 5))] if r.random() < .45 else [])
    cuts = []
    if crack: q = x + r.uniform(.25, .75) * w; s = r.choice((-1, 1)); cuts.append((o.groove(f'M{q:.1f} {y} L{q + s * 6:.1f} {y + h * .2:.1f} L{q + s * 2:.1f} {y + h * .38:.1f} L{q + s * 11:.1f} {y + h * .6:.1f}', 1.7, .5), 3.6))
    q = t * r.uniform(.84, 1.06); warm = r.uniform(-.03, .03); carve(o, m, dome(o, m, 8, 11, 1.), (COURT[0] * q * (1 + warm), COURT[1] * q, COURT[2] * q * (1 - warm)), seed, cuts=cuts, planes=.8, line=1.1, grain=1.3, edge=3.4, soft=.9, **WARM)
    X, Y = int((x0 - O.x) * S), int((y0 - O.y) * S); a, b, c0, d = max(0, Y), min(O.H, Y + o.H), max(0, X), min(O.W, X + o.W); p = np.s_[a:b, c0:d]; e = np.s_[a - Y:b - Y, c0 - X:d - X]; A = o.a[e][..., None]; B0 = O.a[p][..., None]; K = A + B0 * (1 - A); O.rgb[p] = np.where(K > 1e-4, (o.rgb[e] * A + O.rgb[p] * B0 * (1 - A)) / np.maximum(K, 1e-4), O.rgb[p]); O.a[p] = K[..., 0]
def courses(o, x, y, w, h, seed, split, t=1., tall=(58, 80)):
    """courses of stones filling a wall, no joint over a joint"""
    r = np.random.default_rng(seed); ys = [y]
    while y + h - ys[-1] > tall[1] * 1.45: ys.append(ys[-1] + r.uniform(*tall))
    ys.append(y + h); paint(o, o.mask(f'M{x + 2} {y + 3} L{x + w - 2} {y + 3} L{x + w - 2} {y + h - 2} L{x + 2} {y + h - 2} Z'), (33, 29, 27))
    for i, (a, b) in enumerate(zip(ys, ys[1:])):
        xs = [x, *split(i, r), x + w]
        for k, (p, q) in enumerate(zip(xs, xs[1:])): block(o, p, a, q - p, b - a, seed * 50 + i * 9 + k, t, r.random() < .4)
    return ys
@part('gate', -24, -12, 148, 782)
def _(o):
    # the arch behind: two piers on broad feet, a round head, all of it in the wall's shade
    for i, px in enumerate((1, 75)):
        paint(o, o.mask(f'M{px + 2.4} 560 L{px + 21.6} 560 L{px + 21.6} 757 L{px + 2.4} 757 Z'), (26, 23, 23))
        for k, (a, b, g) in enumerate(((566, 622, 0), (622, 678, 0), (678, 726, 0), (726, 760, 6))): block(o, px - g, a, 24 + 2 * g, b - a, 900 + i * 7 + k, .72, k == 1 and i == 0, 4.)
    head = o.mask('M0 524 L100 524 L100 586 L75 586 C75 552 64 543 50 543 C36 543 25 552 25 586 L0 586 Z', .4); rays = [(o.groove(d, 1.5, .2, False), 3.4) for d in ('M26 566 L2 558', 'M33 552 L16 530', 'M44 545 L40 524', 'M57 545 L61 524', 'M67 552 L84 530', 'M74 566 L98 558')]
    carve(o, head, dome(o, head, 6, 9, 1.), tuple(v * .72 for v in COURT), 931, cuts=rays, planes=.6, line=1.1, grain=1.3, edge=3., soft=.9, **WARM); paint(o, smooth(640, 528, o.gy) * o.a, (20, 18, 24), .62); paint(o, o.a, (20, 18, 24), .16)
    # the wall
    courses(o, 0, 0, 100, 482, 41, lambda i, r: [] if i % 3 == 1 else [r.uniform(38, 46) if i % 2 else r.uniform(56, 64)])
    block(o, -6, 480, 112, 51, 977, 1.1, True, 7.)  # (the stone it all lies on, broader than the wall)
    hang(o, [(-4, 529), (12, 531), (30, 531)], 979, .5, .9, 1.); hang(o, [(72, 531), (88, 531), (105, 529)], 981, .5, .7, 1.); hang(o, [(2, 1), (24, 0), (52, 1), (78, 0), (97, 2)], 983, .62, .9, 5.); hang(o, [(58, 211), (78, 212), (98, 211)], 985, .5, 1.1, 2.)
@part('shaft', -8, -10, 80, 552)
def _(o): courses(o, 0, 0, 64, 531, 43, lambda i, r: [r.uniform(24, 40)] if i % 3 == 2 else []); hang(o, [(1, 1), (16, 0), (34, 1)], 987, .5, .8, 4.); hang(o, [(30, 268), (46, 269), (62, 268)], 989, .45, 1., 2.)
@part('mass', -8, -10, 584, 296)
def _(o):
    def split(i, r):
        q = [r.uniform(60, 100) if i % 2 else r.uniform(110, 150)]
        while q[-1] < 568 - 190: q.append(q[-1] + r.uniform(96, 150))
        return q
    r = np.random.default_rng(47)
    for k in range(7):  # (roots that came through: thin ends, hanging a hand long)
        x = 40 + k * 78 + r.uniform(-20, 20); L = r.uniform(14, 34); g = o.groove(f'M{x:.1f} 236 Q{x + r.uniform(-7, 7):.1f} {250 + L * .5:.1f} {x + r.uniform(-9, 9):.1f} {250 + L:.1f}', r.uniform(3.4, 5.4), .5); m = np.clip(g * 1.4, 0, 1); paint(o, np.clip(cv2.GaussianBlur(m, (0, 0), .7 * S) * 1.8, 0, 1), LINE, .9); o.over(np.array((104, 86, 66.)) * (.8 + .2 * skin(o, 991 + k)), m)
    courses(o, 0, 0, 568, 250, 45, split, tall=(66, 84)); [hang(o, [(a + (b - a) * u, 248 + r.uniform(-1, 2)) for u in np.linspace(0, 1, 5)], 993 + int(a), r.uniform(.5, .7), r.uniform(.6, 1.1), 2.) for a, b in ((14, 96), (150, 214), (300, 402), (470, 552))]; [hang(o, [(a + (b - a) * u, 0) for u in np.linspace(0, 1, 5)], 1093 + int(a), .6, .8, 5.) for a, b in ((4, 120), (230, 330), (430, 560))]
    paint(o, smooth(200, 252, o.gy) * o.a, (20, 18, 24), .3)
if __name__ == '__main__': F.run()
