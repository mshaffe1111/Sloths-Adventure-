"""things.py (ART-W6, 12-31): what stands round the Marsh Reaver's lunch in 6-10: his table with its cloth and plate, his one chair, the raft, the old root under it, the three small fruits, his spear. $0, no painter.
Units: the game's px. python3 things.py <out> [name ...]"""
from pelt import *
WOOD, OLD = (150, 104, 68), (92, 96, 78)
def grain(o, m, base, a=0., seed=5, h=None, line=2.6, deep=1.):
    """a piece of wood: its form, its fibres along `a`, some darker veins, the ink"""
    hh = dome(o, m, 5, 6, .8) if h is None else h; c, q = tone(o, hh, base); r = np.random.default_rng(seed); ca, sa = math.cos(a), math.sin(a); u = o.gx * ca + o.gy * sa; v = -o.gx * sa + o.gy * ca; wob = o.noise(18, seed) * 1.4
    f = np.zeros_like(u)
    for k, w in ((1.9, .5), (3.7, .8), (.9, .3)): z = r.standard_normal(4096); t = (v + wob + .02 * u) / k + 900; i = np.floor(t).astype(int) % 4096; g = t - np.floor(t); g = g * g * (3 - 2 * g); f += w * (z[i] * (1 - g) + z[(i + 1) % 4096] * g)
    c = c * (1 + .085 * deep * f * (1 + .3 * o.noise(20, seed + 1)))[..., None]; c = np.where((f > 1.15)[..., None], c * (1 - .26 * deep), c); o.over(np.clip(c, 0, 250), m)
    if line: rim(o, m, line, seed)
    return m
def plank(o, x, y, w, h, base=WOOD, seed=5, a=0., wob=.5, **k): m = o.mask(curve([(x + 1.6, y), (x + w * .5, y - .5), (x + w - 1.6, y), (x + w, y + h * .5), (x + w - 1.6, y + h), (x + w * .5, y + h + .5), (x + 1.6, y + h), (x, y + h * .5)], 6) if h < w else curve([(x, y + 1.6), (x + w * .5, y), (x + w, y + 1.6), (x + w + .4, y + h * .5), (x + w, y + h - 1.6), (x + w * .5, y + h), (x, y + h - 1.6), (x - .4, y + h * .5)], 6), wob); shadow(o, m, 1, 2.4, 1.6, .4); return grain(o, m, base, a if h < w else math.pi / 2, seed, **k)
def chair(o):
    """from the front, a ladder back, a little crooked: he made it himself"""
    plank(o, -38, 0, 10, 116, seed=3); plank(o, 28, 2, 10, 114, seed=4)
    for x in (-33, 33): k = o.mask(oval(x, -1 if x < 0 else 1, 7.5, 6.5)); shadow(o, k, 0, 2, 1.4, .4); grain(o, k, (166, 116, 76), 0, 9)
    for j, (y, h, d) in enumerate(((12, 14, 1), (35, 13, -1), (57, 13, 1))): m = o.mask(curve([(-32, y + d), (0, y - 3), (32, y - d), (32, y + h - d), (0, y + h - 2), (-32, y + h + d)]), .4); shadow(o, m, 0, 2.4, 1.6, .45); grain(o, m, (164, 114, 74), 0, 11 + j)
    m = o.mask(curve([(-46, 78), (0, 74), (46, 78), (49, 86), (44, 91), (0, 92), (-44, 91), (-49, 86)])); shadow(o, m, 0, 3, 2, .5); grain(o, m, (172, 122, 80), 0, 21)
def table(o):
    """180 wide: three boards on two pairs of legs, his good white cloth over it, a plate. Its top is y 0"""
    for x, s in ((-78, 5), (68, 6)): plank(o, x, 10, 11, 42, (134, 91, 60), s)
    m = o.mask(curve([(-70, 34), (0, 33), (70, 34), (70, 40), (0, 40), (-70, 40)])); grain(o, m, (120, 82, 54), 0, 8)
    # the cloth: its top seen a little from above, its hem in points, folds down from the edge
    n = 9; hem = [(97 - i * 194 / (2 * n), 31 + (9 if i % 2 else -1) + (1.6 if i % 4 == 1 else 0)) for i in range(2 * n + 1)]
    sk = o.mask([np.array([(-95, 3), (95, 3)] + hem)], .25); shadow(o, sk, 0, 4, 2.6, .5); f = sum(np.cos((o.gx + p) / 194 * 2 * math.pi * k + ph) * a for p, k, ph, a in ((0, n, 0, 2.2), (6, n * .5, .8, 1.), (0, n * 2, .3, .4))) * smooth(0, 26, o.gy); c, _ = tone(o, f + dome(o, sk, 3, 5, .6), (226, 218, 204), amb=.44, dark=(.62, .64, .72), hi=1.1); o.over(c, sk); paint(o, sk * smooth(.6, 0, np.abs(o.gy - 27.4 + .0) - .5), (184, 72, 66), .55); rim(o, sk, 2.6)
    tp = o.mask(curve([(-93, -4), (-60, -6), (0, -6.5), (60, -6), (93, -4), (97, 1), (95, 5), (0, 6), (-95, 5), (-97, 1)])); c, _ = tone(o, dome(o, tp, 2.4, 4, .6) + .5 * o.noise(12, 3), (244, 238, 224), amb=.5, dark=(.7, .7, .76), hi=1.05); o.over(c, tp); rim(o, tp, 2.4)
def plate(o):
    m = o.mask(oval(0, 0, 38, 7.4)); shadow(o, m, 0, 2.6, 1.6, .4); c, _ = tone(o, dome(o, m, 3.4, 5, .5), (214, 224, 230), amb=.46, dark=(.6, .66, .74), hi=1.12); o.over(c, m); i = o.mask(oval(0, .4, 26, 4)); paint(o, blur(i, .4), (182, 198, 210), .8); paint(o, o.groove('M-28 -2.4 Q-10 -5.4 12 -5', 1.4), (255, 255, 255), .9); rim(o, m, 2.4)
def rope(o, x, y0, y1, w=9, seed=3):
    m = o.mask(curve([(x - w / 2, y0), (x + w / 2, y0), (x + w / 2 + 1, (y0 + y1) / 2), (x + w / 2, y1), (x - w / 2, y1), (x - w / 2 - 1, (y0 + y1) / 2)])); shadow(o, m, 1, 1.4, 1.2, .5); st = np.sin((o.gy * 1.0 - o.gx * .5) * 1.55); c, _ = tone(o, dome(o, m, 3, 4, .5) + st * .5, (188, 158, 108)); c = np.where((st < -.72)[..., None], c * .6, c); o.over(c, m); rim(o, m, 2.2)
def raft(o):
    """three trunks lashed together, 244 wide; what stands on it stands at y 0"""
    for j, (y, h, d, s) in enumerate(((1, 15, 6, 31), (12, 17, 0, 33))):
        m = o.mask(curve([(-120 + d, y), (-40, y - 1), (50, y + .6), (120 - d, y), (123 - d, y + h * .5), (119 - d, y + h), (30, y + h + 1), (-60, y + h - .6), (-119 + d, y + h), (-123 + d, y + h * .5)]), .8); shadow(o, m, 0, 3, 2, .45); grain(o, m, (138, 100, 70) if j else (120, 86, 60), 0, s, dome(o, m, 8, 8, 1)); 
        for x in (-121 + d, 121 - d): e = o.mask(oval(x, y + h / 2, 5.4, h / 2 - .6)); paint(o, e, (196, 156, 110)); [paint(o, smooth(.8, .3, np.abs(np.hypot((o.gx - x) / 5.4, (o.gy - y - h / 2) / (h / 2)) - q) * 7), (140, 98, 66), .8) for q in (.35, .68)]; rim(o, e, 2.2)
    for x in (-86, -6, 84): rope(o, x, -1, 31, 9); rope(o, x + 10, 0, 31, 8, 5)
    m = [(-112, 30), (-60, 33), (-20, 31), (24, 33), (62, 31), (108, 30)]
def root(o):
    """the old root his raft lies on: it comes up out of the bed in four strands wound round each other, 350 high, its head as wide as his table"""
    from him import limb, along
    st = [([(-96, 356), (-60, 300), (-20, 220), (14, 140), (10, 70), (38, 20), (62, 4)], [40, 40, 36, 30, 26, 24, 14], 3), ([(98, 356), (58, 306), (26, 226), (-10, 150), (-16, 80), (-40, 24), (-64, 4)], [38, 38, 34, 32, 28, 24, 14], 4), ([(4, 356), (-6, 290), (10, 210), (4, 130), (-4, 70), (2, 10)], [44, 42, 40, 34, 34, 40], 5), ([(-44, 356), (-34, 306), (-2, 256), (22, 190), (20, 110), (4, 46), (-20, 10)], [22, 24, 22, 20, 18, 16, 12], 6), ([(52, 356), (30, 322), (12, 280), (-18, 210), (-14, 150)], [20, 20, 18, 14, 5], 7)]
    for j in (2, 4, 1, 0, 3):
        P, w, s = st[j]; m, L_ = limb(o, P, w); m = np.maximum(m * 1., 0) * (o.gy < 354); shadow(o, m, 0, 3, 4, .55); hh = dome(o, m, 13, 15, 1.6); c, q = tone(o, hh, OLD); d2 = nd.distance_transform_edt(o.mask([np.r_[L_, L_[::-1] + .01]]) < .02) / S if False else None
        ang = along(L_); T = np.linspace(0, len(L_) - 1, 60).astype(int); D = np.stack([np.hypot(o.gx - L_[t][0], o.gy - L_[t][1]) for t in T]); k = D.argmin(0); g = np.gradient(L_, axis=0)[T]; g /= np.hypot(*g.T)[:, None]; side = (o.gx - L_[T][k][..., 0]) * -g[k][..., 1] + (o.gy - L_[T][k][..., 1]) * g[k][..., 0]; rr = np.random.default_rng(s); z = rr.standard_normal(512); t = blur(side, 1.4) / 2.7 + 200 + o.noise(16, s) * .5; i = np.floor(t).astype(int) % 512; f = t - np.floor(t); f = f * f * (3 - 2 * f); v = z[i] * (1 - f) + z[(i + 1) % 512] * f
        c = c * (1 + .13 * v)[..., None]; c = np.where((v > 1.)[..., None], c * .66, c); mo = np.clip(o.noise(20, s + 9) * .8 + (q - .5) * 1.6, 0, 1) * .6; c = lerp(c, np.array((96, 120, 62.)) * (.6 + .7 * np.clip(q, 0, 1))[..., None], mo[..., None]); o.over(c, m); rim(o, m, 2.8, s)
    fade(o, 326, 354)
def fruit(o, base, m, h, seed, freck=0, col=None):
    c, q = tone(o, h, base, amb=.34, dark=(.5, .42, .56), hi=1.5); 
    if col is not None: c = col(c, q)
    c *= (1 + .03 * o.noise(5, seed))[..., None]; o.over(np.clip(c, 0, 252), m)
def stalk(o, y=0, leaf=True):
    s = o.mask([[(-2, y - 6), (2, y - 6), (2.8, y + 4), (-2.8, y + 4)]]); paint(o, s, (112, 134, 66)); rim(o, s, 1.8)
    if leaf: [(lambda lm: (paint(o, lm, (118, 150, 70)), rim(o, lm, 1.7)))(o.mask(curve([(0, y + 2), (d * 5, y - 1), (d * 11, y + 1.6), (d * 5, y + 5)]))) for d in (-1, 1)]
def fig(o):
    m = o.mask(curve([(0, -20), (4, -14), (12, -3), (16.6, 8), (12, 20), (0, 24), (-12, 20), (-16.6, 8), (-12, -3), (-4, -14)])); fruit(o, (118, 68, 142), m, dome(o, m, 17, 17, 1.4), 3)
    for x in (-10, -5, 0, 5, 10): line(o, f'M{x * .24} -15 Q{x * .95} 0 {x * .9} 19', 1., (78, 42, 98), .55)
    paint(o, blur(o.mask(oval(-7, 2, 2.6, 6, .35)), .8), (222, 188, 236), .85); rim(o, m, 2.8); stalk(o, -20)
def guava(o):
    m = o.mask(curve([(0, -18), (9, -17), (17, -8), (18, 3), (13, 14), (4, 19), (0, 19.4), (-4, 19), (-13, 14), (-18, 3), (-17, -8), (-9, -17)])); fruit(o, (226, 96, 108), m, dome(o, m, 17, 18, 1.4), 5, col=lambda c, q: lerp(c, np.array((246, 196, 104.)) * (.55 + .5 * np.clip(q, 0, 1))[..., None], (np.clip(1 - (o.gy + 18) / 17, 0, 1) * .75)[..., None])); r = np.random.default_rng(4)
    for _ in range(16): x, y = r.uniform(-13, 13), r.uniform(-8, 14); paint(o, smooth(1.2, .5, np.hypot(o.gx - x, o.gy - y) / .9) * m, (164, 54, 74), .6)
    cr = o.mask(curve([(-5, 17), (-2.6, 21), (0, 18.4), (2.6, 21), (5, 17), (0, 15.6)])); paint(o, cr, (110, 84, 52)); rim(o, cr, 1.5); paint(o, blur(o.mask(oval(-8, -5, 3, 5.4, .5)), .8), (255, 226, 218), .9); rim(o, m, 2.8); stalk(o, -17)
def papaya(o):
    m = o.mask(curve([(0, -30), (6, -27), (11, -15), (19, 0), (22.6, 14), (18, 27), (7, 32.6), (0, 33.4), (-7, 32.6), (-18, 27), (-22.6, 14), (-19, 0), (-11, -15), (-6, -27)])); fruit(o, (242, 150, 52), m, dome(o, m, 22, 22, 1.8), 7, col=lambda c, q: lerp(c, np.array((150, 176, 74.)) * (.55 + .55 * np.clip(q, 0, 1))[..., None], (np.clip(1 - (o.gy + 30) / 26 + .1 * o.noise(7, 3), 0, 1) * .85)[..., None]))
    for x in (-13, 0, 13): line(o, f'M{x * .3} -22 Q{x * 1.1} 4 {x} 28', 1.2, (188, 98, 34), .45)
    paint(o, blur(o.mask(oval(-9, 5, 3.4, 9, .3)), .9), (255, 236, 186), .9); rim(o, m, 2.8); stalk(o, -30)
def spear(o):
    """his spear, its point up at y 0: a chipped blade, lashed on, a worn shaft (10.8 wide, as in his paw: him.py `shaft`)"""
    from him import shaft
    shaft(o, 0, 56, 356); b = o.mask('M0 0 C6 12 15 32 14 46 C13 58 8 66 6.6 74 L-6.6 74 C-8 66 -13 58 -14 46 C-15 32 -6 12 0 0 Z', .5, [(12.6, 40, 3), (-13, 54, 2.6), (11, 60, 2.4), (-10.6, 28, 2.2)]); shadow(o, b, 1, 3, 2, .4); r = np.random.default_rng(5); P = np.c_[r.uniform(-15, 15, 30), r.uniform(0, 74, 30)]; D = np.stack([np.hypot(o.gx - x, (o.gy - y) * .8) for x, y in P]); hh = 9 * np.exp(-(o.gx / 7) ** 2) - .3 * np.minimum(D.min(0), 8) ** 1.25 + dome(o, b, 3, 5, .4); c, _ = tone(o, hh, (176, 188, 192), dark=(.5, .54, .6), hi=1.35); o.over(c, b); rim(o, b, 2.8); paint(o, o.groove('M0 7 Q-1.4 34 .6 64', 1.6, .3), (246, 252, 250), .75)
    for y in (62, 67, 72, 77): m = o.mask(curve([(-9, y + 1.6), (0, y + 3), (9.4, y - 1.4), (9.6, y + 3), (0, y + 7), (-9.2, y + 6)])); shadow(o, m, 0, 1, .8, .5); c, _ = tone(o, dome(o, m, 2.4, 2.6, .4), (196, 172, 128)); o.over(c, m); rim(o, m, 1.8)
    line(o, 'M8 80 Q15 88 12 100', 3.4); line(o, 'M8 80 Q15 88 12 99', 1.6, (196, 172, 128))
BOX = {'chair': (-54, -12, 108, 134), 'table': (-102, -12, 204, 68), 'plate': (-42, -11, 84, 24), 'raft': (-132, -5, 264, 42), 'root': (-124, -4, 248, 360), 'fig': (-22, -28, 44, 56), 'guava': (-23, -26, 46, 52), 'papaya': (-28, -38, 56, 76), 'spear': (-22, -5, 44, 362)}
if __name__ == '__main__':
    for n in sys.argv[2:] or BOX: o = Sheet(*BOX[n], 5); globals()[n](o); o.save(f'{sys.argv[1]}/{n}.png')
