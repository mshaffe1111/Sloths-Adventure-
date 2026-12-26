"""7-5's HALL (SCOUT-W6, 12-24; heavyHallArt.ts's, sentryHall.ts's, slabArt.ts's and stonePrintsArt.ts's outlines, carved): PARTS=<dir> python3 hall.py [name ...]
`niche` a low arch in the back wall, 124 wide, (0, 0) the floor under its middle, `nicheLit` its inside by lamp light; `doorway` the small one they come out of. `gate75` the face in its wall, 176 x 214, (0, 0) its foot's
middle; its eye, lid, brow, teeth, and the light behind them. `plate1` to `plate3` for so many of them, `..On` pressed. `pit` the sand under a tile, `heavyA`, `heavyB` the tile, 110 x 26, and `..Open`. `letter` the
stone a letter is cut in, 220 x 110. `ledge` 120 of a slab, end to end. `window`. `dust1` to `dust3` round his feet, `crown` his bald head, `parcel`."""
import asks as A
from asks import *
F.FN.clear(); part = F.part
WALL75 = (134, 127, 111)
def arch(w, h, r, foot=0.): return f'M{-w} {foot} L{-w} {-h + r} C{-w} {-h + r * .35} {-w + r * .4} {-h} {-w + r} {-h} L{w - r} {-h} C{w - r * .4} {-h} {w} {-h + r * .35} {w} {-h + r} L{w} {foot} Z'
def surround(o, w, h, r, thick, foot, seed, n):
    """stones set round an arch, each for itself: its jambs, its shoulders, its lintel"""
    inner = o.mask(arch(w, h, r, foot + 2)); paint(o, np.clip(cv2.GaussianBlur(o.mask(arch(w + thick + 1, h + thick + 1, r + thick * .6, foot)), (0, 0), .8 * S) * 1.6, 0, 1), LINE)
    m = o.mask(arch(w + thick, h + thick, r + thick * .6, foot), .3); a = np.arctan2(o.gy + h * .42, o.gx); q = o.noise(20, seed) * .012; col = np.zeros_like(o.a)
    cuts = [(smooth(1.6, .5, np.abs(np.angle(np.exp(1j * (a - t + q)))) * np.hypot(o.gx, o.gy + h * .42)), 3.4) for t in np.linspace(-math.pi * 1.16, math.pi * .16, n)]
    ring = m * (1 - inner); carve(o, ring, dome(o, ring, 5, 6, .8), WALL75, seed, cuts=cuts, planes=.6, line=1.2, grain=1.2, edge=2.6, soft=.7, **WARM); return inner
def deep(o, m, seed, lit=False, w=60, h=90):
    """what is in it: a back wall of old stone, dark, or by a small lamp"""
    r = np.random.default_rng(seed); back = np.array((70, 63, 58.)) * (.7 + .3 * skin(o, seed)); u = np.hypot(o.gx / w, (o.gy + h * .72) / (h * .8))
    c = back * (.42 + .3 * smooth(-h, 0, o.gy))[..., None] if not lit else lerp(np.array((250, 214, 138.)), np.array((150, 102, 58.)), smooth(.05, 1.1, u)[..., None]) * (.72 + .28 * skin(o, seed))
    for y in np.arange(-h + 26, 0, 24): c = c * (1 - .34 * smooth(1.4, .4, np.abs(o.gy - y + o.noise(16, seed + 1) * .5)))[..., None]
    o.over(c, m); sh = np.clip(cv2.GaussianBlur(1 - m, (0, 0), 5 * S) * 1.5, 0, 1); sh2 = np.clip(nd.shift(sh, (5 * S, 3 * S), order=1), 0, 1); paint(o, sh2 * m, (14, 11, 12), .8 if not lit else .42)
@part('niche', -78, -110, 156, 116)
def _(o): m = surround(o, 62, 86 + 8, 30, 9, -4, 801, 12); m = m * smooth(-7, -8.4, o.gy); deep(o, m, 803, False, 62, 94); s = o.mask(box(-73, -9, 73, 1, 3), .3); shadow(o, s, 0, 1.6, 1.2, .5); carve(o, s, dome(o, s, 3, 4, .6), (168, 160, 140), 805, planes=.4, line=1.2, grain=1., edge=2., soft=.6, **WARM); hang(o, [(-68, -100), (-56, -104), (-40, -104)], 807, .42, .8, 2.); hang(o, [(48, -104), (60, -103), (70, -98)], 809, .4, .9, 2.)
@part('nicheLit', -66, -98, 132, 92)
def _(o):
    m = o.mask(arch(61, 93, 29, -8)); deep(o, m, 803, True, 62, 94)
    paint(o, o.groove('M0 -94 L0 -82', 1.4, 0, False), LINE); b = o.mask('M-9 -82 L9 -82 C8 -76 4 -74 0 -74 C-4 -74 -8 -76 -9 -82 Z'); carve(o, b, dome(o, b, 3, 3, .5), (120, 96, 70), 811, planes=0, line=1., grain=.4, edge=1.2, soft=.5, **WARM); e = np.hypot(o.gx / 4., (o.gy + 86) / 6.4); paint(o, smooth(2.4, .6, e), (255, 232, 160), .7); paint(o, smooth(1.05, .8, e), (255, 250, 224))
@part('doorway', -44, -102, 88, 110)
def _(o):
    m = surround(o, 28, 80, 24, 10, 1, 821, 10); deep(o, m, 823, False, 28, 80); paint(o, m * smooth(-60, -6, o.gy), (14, 11, 12), .45)
    s = o.mask(ov(0, 1, 31, 4.6), .3); carve(o, s, dome(o, s, 2, 4, .6), (196, 186, 162), 825, planes=.2, line=1., grain=.7, edge=1.4, soft=.6, **WARM); hang(o, [(-38, -80), (-30, -90), (-16, -92)], 827, .4, .8, 2.)
@part('gate75', -98, -226, 196, 232)
def _(o):
    m = o.mask('M-88 0 L-88 -178 C-88 -202 -72 -214 -50 -214 L50 -214 C72 -214 88 -202 88 -178 L88 0 Z', .7, [(-88, -96, 6), (86, -140, 6)]); carve(o, m, dome(o, m, 13, 17, 1.8), STONE, 831, planes=.9, line=1.7, grain=1.3, edge=4.4, soft=1., **WARM)
    n = o.mask('M-9 -152 C-5 -155 5 -155 9 -152 C10 -140 14 -130 17 -122 C16 -114 9 -112 0 -112 C-9 -112 -16 -114 -17 -122 C-14 -130 -10 -140 -9 -152 Z', .4); shadow(o, n, 2, 3.4, 3, .55); carve(o, n, dome(o, n, 11, 11, 1.2), tuple(v * 1.05 for v in STONE), 833, planes=.5, line=1.3, grain=1., edge=2.8, soft=.8, **WARM)
    k = o.mask('M-70 1 L-70 -98 C-69 -107 -64 -110 -56 -110 L56 -110 C64 -110 69 -107 70 -98 L70 1 Z', .4); paint(o, np.clip(cv2.GaussianBlur(k, (0, 0), 1.2 * S) * 1.8, 0, 1), LINE); o.over(lerp(np.array((13, 11, 13.)), np.array((34, 28, 28.)), smooth(-110, 0, o.gy)[..., None]), k)
    hang(o, [(-84, -186), (-74, -204), (-52, -213), (-30, -214)], 835, .7, 1., 3.); hang(o, [(40, -213), (62, -211), (78, -200)], 837, .55, .8, 2.6)
@part('jaw75', -72, -4, 144, 116)
def _(o): m = o.mask(box(-68.6, 0, 68.6, 111, 4), .4); carve(o, m, dome(o, m, 8, 10, 1.2), (128, 121, 106), 841, planes=.8, line=1.4, grain=1.25, edge=3., soft=.9, cuts=[(o.groove(f'M{x} 12 L{x} 1', 1.8, .2, False), 3.) for x in (-46, -23, 0, 23, 46)], **WARM); top(o, m, 5.4, .6, 68, 843)
@part('light75', -72, -112, 144, 114)
def _(o):
    """the way through behind its mouth: a short passage of the same stones, flags on its floor, and at its far end the day: haze, a palm, a temple's steps"""
    m = o.mask('M-68 1 L-68 -98 C-67 -105 -63 -108 -56 -108 L56 -108 C63 -108 67 -105 68 -98 L68 1 Z'); vx, vy = 2., -40.; hw, up, dn = 27., 38., 15.   # (the far opening: half its width, over and under the vanishing height)
    far = o.mask(f'M{vx - hw} {vy + dn} L{vx - hw} {vy - up + 14} C{vx - hw} {vy - up + 3} {vx - 14} {vy - up} {vx} {vy - up} C{vx + 14} {vy - up} {vx + hw} {vy - up + 3} {vx + hw} {vy - up + 14} L{vx + hw} {vy + dn} Z', .4)
    X = o.gx - vx; Y = o.gy - vy; side = np.abs(X) / hw; flo = Y / dn; roof = -Y / up; k = np.maximum(np.maximum(side, flo), np.maximum(roof, 1.)); z = 1 / k   # (z: 1 at the far end, less toward us)
    isf = flo >= np.maximum(side, roof); isr = (roof > np.maximum(side, flo)); near = np.clip((k - 1) / 1.9, 0, 1)
    wall = lerp(np.array((250, 226, 168.)), np.array((150, 128, 96.)), near[..., None]); wall = np.where(isr[..., None], wall * .84, wall); wall = np.where(isf[..., None], lerp(np.array((255, 240, 196.)), np.array((196, 172, 128.)), near[..., None]), wall); wall = wall * (.86 + .14 * skin(o, 851)) * (1 + .025 * o.noise(3, 853))[..., None]; o.over(wall, m)
    # its joints: rings of stones, nearer ones wider apart, and lines that run to the far end
    ring = np.zeros_like(X); dep = np.log(k + 1e-6) / math.log(1.27)
    ring = smooth(.10, .03, np.abs(dep - np.round(dep) + .035 * o.noise(7, 855))) * (dep > .45); n = np.floor(dep + .035 * o.noise(7, 855))
    u = np.where(isf | isr, X * z / hw, np.where(Y > 0, Y * z / dn, Y * z / up)); run = np.zeros_like(X)
    for c in (-.78, -.26, .26, .78): run = np.maximum(run, smooth(1.2, .3, np.abs(u - c - .26 * (n % 2) + .05 * np.sin(n * 2.4 + c * 9)) * k * np.where(isf | isr, hw, np.where(Y > 0, dn, up))))
    j = np.clip(np.maximum(ring, run * (k > 1.02)), 0, 1) * (1 - far); paint(o, m * j * (.4 + .6 * near), (84, 62, 42), .72); lit = np.clip(nd.shift(j, (1.3 * S, .5 * S), order=1) - j, 0, 1); paint(o, m * lit * (1 - far), (255, 246, 214), .4)
    # where walls, floor and roof meet
    for a, b in ((-1, 1), (1, 1), (-1, -1), (1, -1)): q = o.groove(f'M{vx + a * hw} {vy + (dn if b > 0 else -up * .8)} L{vx + a * hw * 3} {vy + (dn * 3 if b > 0 else -up * 2.4)}', 2.6, .5); paint(o, m * q * (1 - far), (78, 58, 40), .42 if b > 0 else .3)
    # the day at its end
    o.over(lerp(np.array((255, 252, 234.)), np.array((248, 226, 158.)), smooth(vy - up, vy + dn, o.gy)[..., None]), far)
    for a in range(4): paint(o, far * o.mask(box(vx - 19 + 3 * a, vy + 9 - 5. * (a + 1), vx + 9 - 3 * a, vy + 10 - 5. * a, .5), .5), (232, 206, 150), .75)
    px, py = vx + 14, vy - 14; paint(o, far * o.groove(f'M{px - 2} {vy + dn} Q{px - 4} {vy} {px} {py}', 1.8, .4), (156, 154, 96), .7)
    for t in np.linspace(-2.9, .25, 7): e = (px + 13 * math.cos(t), py + 8 * math.sin(t) + 4.5); paint(o, far * o.groove(f'M{px} {py} Q{(px + e[0]) / 2} {min(py, e[1]) - 3.6} {e[0]} {e[1]}', 2.3, .4), (158, 166, 102), .72)
    paint(o, far * smooth(vy + 6.5, vy + 10, o.gy + 1.3 * np.sin(o.gx * .5) + .5 * o.noise(5, 857)), (188, 186, 118), .8)
    paint(o, m * np.exp(-((X / (hw * 1.25)) ** 2 + ((Y + 8) / 44) ** 2)) * (1 - .55 * far), (255, 247, 214), .5); paint(o, m * isf * (1 - far) * np.exp(-(X / (hw * (.45 + .4 * k))) ** 2), (255, 250, 224), .42)
    edge = np.clip(1 - nd.gaussian_filter(m, 4.2 * S), 0, 1); paint(o, m * smooth(.12, .5, edge), (58, 42, 30), .42)
part('eye75', -32, -32, 64, 64)(lambda o: (shadow(o, smooth(25, 23, np.hypot(o.gx, o.gy)), .7, 1.8, 1.6, .5), eyeball(o, 0, 0, 19.4, 19.4, 3.8)))
part('lid75', -32, -30, 64, 60)(lambda o: lid(o, 21.6))
@part('brow75', -38, -10, 76, 38)
def _(o): m = o.mask('M-30 5 C-18 -4 18 -4 30 5 C32 9 31 13 28 13.6 C16 6 -16 6 -28 13.6 C-31 13 -32 9 -30 5 Z', .3); shadow(o, m, .6, 2.6, 1.8, .6); carve(o, m, dome(o, m, 5, 5, .9), (166, 158, 139), 845, planes=.3, line=1.2, grain=.9, edge=2.2, soft=.7, **WARM)
for n in (1, 2, 3):
    for on in ('', 'On'):
        @part(f'plate{n}{on}', -4, -6, 20 + 46 * n, 22)
        def _(o, n=n, on=on):
            w = 12 + 46 * n; m = o.mask(box(.6, -1.6, w - .6, 10, 3), .2); carve(o, m, dome(o, m, 3, 4, .6), (232, 206, 140) if on else (190, 181, 157), 851 + n, planes=.2, line=1.3, grain=.8, edge=1.8, soft=.6, **WARM)
            for d in ([29] if n == 1 else [34 + 46 * i for i in range(n)]):
                for x in (d - 8, d + 9): e = o.mask(ov(x, 3.4, 7, 2.9), .1); paint(o, np.clip(nd.shift(e, (.9 * S, .3 * S), order=1) - e, 0, 1), (250, 244, 222), .7); paint(o, e, (74, 58, 36) if on else (50, 44, 39), .95)
@part('pit', -22, -8, 154, 130)
def _(o):
    """a pocket dug into this same wall: old stones set round it, dark inside, and a worn slide in it that comes down from the left, sand gathered at its foot (at first it was a flat cream square: the lead, 12-24)"""
    EARTH = (122, 110, 82); hole = o.mask('M1 -2 L109 -2 L110 70 C110 88 104 97 92 98 L18 99 C6 98 0 90 0 74 Z', .8); ring = o.mask('M-13 0 L123 0 L124 76 C124 100 114 112 96 112 L14 113 C-6 112 -14 100 -14 78 Z', 1.2)
    paint(o, np.clip(cv2.GaussianBlur(ring, (0, 0), 5 * S) * 1.1 - .1, 0, 1) * smooth(-4, 4, o.gy), (46, 38, 28), .5)
    # the stones round it, no two alike: the left side, the foot, the right side
    r = np.random.default_rng(861); q = ring * (1 - hole) * smooth(-1, 1, o.gy); joints = [o.groove(f'M-16 {y} L2 {y + r.uniform(-3, 3):.1f}', 2., .3, False) for y in (24, 51, 77)] + [o.groove(f'M108 {y} L126 {y + r.uniform(-3, 3):.1f}', 2., .3, False) for y in (30, 60, 84)] + [o.groove(f'M{x} 96 L{x + r.uniform(-3, 3):.1f} 115', 2., .3, False) for x in (12, 44, 71, 98)]
    carve(o, q, dome(o, q, 6, 7, 1.), EARTH, 863, cuts=[(g, 4.) for g in joints], planes=.8, line=1.2, grain=1.4, edge=3., soft=.9, **WARM)
    # inside: the wall's own stones far in, at a fifth of their light
    c = np.array((58, 50, 40.)) * (.6 + .4 * skin(o, 865)); m = np.zeros_like(o.a)
    for k, y in enumerate((4, 27, 50, 73)):
        m = np.maximum(m, smooth(1.6, .5, np.abs(o.gy - y + o.noise(14, 867 + k) * .6)))
        for x in np.arange(-10 + (k % 2) * 17, 120, 34): m = np.maximum(m, smooth(1.5, .5, np.abs(o.gx - x - r.uniform(-5, 5))) * (o.gy > y) * (o.gy < y + 23))
    o.over(c * (1 - .55 * m)[..., None] * (.42 + .5 * smooth(110, 20, o.gx))[..., None], hole); paint(o, hole * np.clip(cv2.GaussianBlur(1 - hole, (0, 0), 6 * S) * 1.5, 0, 1), (16, 12, 11), .7); paint(o, hole * smooth(34, 2, o.gy), (14, 11, 10), .6)
    # the slide: one great worn stone, its back hollowed by many small feet
    d = 'M-2 7 C10 10 20 26 34 46 C46 64 56 80 72 86 C86 89 100 88 112 88 L112 104 L-2 104 Z'; w = o.mask(d, .7) * hole; carve(o, w, dome(o, w, 5, 9, 1.4), (146, 130, 98), 871, planes=.7, line=1.5, grain=1.35, edge=3.4, soft=.95, cuts=[(o.groove(f'M{x} {y} Q{x - 5} {y + 7} {x - 13} {y + 10}', 2., .3), 2.8) for x, y in ((15, 22), (24, 33), (34, 46), (43, 57), (53, 68))], **WARM)  # (worn treads, no crack: a crack gives)
    lip = np.clip(w - nd.shift(w, (4.2 * S, -1.6 * S), order=1), 0, 1); o.over(np.array((214, 196, 154.)) * (.74 + .26 * skin(o, 873)), cv2.GaussianBlur(lip, (0, 0), .5 * S) * w * smooth(112, 40, o.gx) * .85); paint(o, w * smooth(30, 104, o.gy) * smooth(-10, 90, o.gx + o.gy * .4), (30, 23, 18), .42)
    s = o.mask('M40 97 C52 90 58 86 70 86 C82 85 98 88 112 92 L112 101 L38 101 Z', .9) * hole; g = np.clip(s - nd.shift(s, (2.2 * S, 0), order=1), 0, 1); wave = np.sin((o.gx * .34 + o.gy * 1.5) + o.noise(12, 883) * 1.1); r2 = np.random.default_rng(885); grain = cv2.GaussianBlur(r2.standard_normal(o.a.shape).astype(np.float32), (0, 0), .28 * S)
    o.over((lerp(np.array((128, 106, 70.)), np.array((190, 166, 116.)), np.clip(cv2.GaussianBlur(g, (0, 0), .7 * S) + .16 * wave + .3, 0, 1)[..., None]) + grain[..., None] * 34) * (.84 + .16 * skin(o, 875)), np.clip(cv2.GaussianBlur(s, (0, 0), .5 * S) * 1.1, 0, 1) * hole)
    hang(o, [(-14, 6), (-4, 4), (6, 5)], 877, .5, .9, 2.); hang(o, [(100, 3), (112, 3), (122, 6)], 879, .5, 1.1, 2.); hang(o, [(16, 98), (30, 99), (42, 98)], 881, .4, .7, 1.4)
def heavy(name, seed, lines, chips):
    for state, wide in (('', 1.), ('Open', 1.9)):
        @part(name + state, -4, -4, 118, 40)
        def _(o, lines=lines, chips=chips, wide=wide, seed=seed):
            m = o.mask(box(2.4, .3, 107.6, 25.6, 3.4), .3, chips); gs = [o.groove(d, w * wide, .5) for d, w in lines]; carve(o, m, dome(o, m, 6, 7, .8), PALEST, seed, planes=.4, line=1.4, grain=1., edge=2.4, soft=.7, cuts=[(g, 4.) for g in gs], **WARM)
            q = 5. + o.noise(9, seed + 3) * .4; o.over(np.array((244, 236, 212.)) * (.78 + .22 * skin(o, seed + 1)), m * smooth(q + .5, q - .4, o.gy) * .96); paint(o, smooth(q + 2.4, q + .7, o.gy) * smooth(q - .5, q + .5, o.gy) * m, (70, 60, 50), .45)
            for g in gs: paint(o, np.clip(nd.shift(g, (.5 * S, 1.1 * S), order=1) - g, 0, 1) * m, (250, 244, 224), .5); paint(o, g * m, LINE, .97)
heavy('heavyA', 871, [('M48 0 L56 9 L45 16 L52 26', 2.7), ('M20 0 L14 9 L24 17 L19 26', 2.), ('M84 0 L91 9 L82 16 L88 26', 2.), ('M56 9 L70 12', 1.4)], [(52, 26, 3.6), (108, 22, 3.4)])
heavy('heavyB', 873, [('M62 0 L54 8 L65 16 L58 26', 2.7), ('M28 0 L35 8 L27 17 L32 26', 2.), ('M92 0 L85 9 L93 17', 1.9), ('M35 8 L54 8', 1.4)], [(58, 26, 3.6), (2, 20, 3.4)])
@part('letter', -114, -6, 228, 132)
def _(o):
    sill = o.mask(box(-109, 106, 109, 119, 3), .4); carve(o, sill, dome(o, sill, 4, 5, .7), (158, 150, 131), 881, planes=.4, line=1.3, grain=1.1, edge=2.2, soft=.7, **WARM); m = o.mask(box(-109.4, .4, 109.4, 109, 6), .6, [(-109, 80, 5), (108, 24, 5)]); shadow(o, m, 0, 2.6, 1.6, .5)
    carve(o, m, dome(o, m, 8, 12, 1.4), (146, 139, 122), 883, planes=.7, line=1.5, grain=1.25, edge=3.6, soft=.9, **WARM); top(o, m, 7., .8, 110, 885); hang(o, [(-108, 4), (-92, 1), (-70, 1), (-56, 2)], 887, .6, 1., 3.); hang(o, [(62, 2), (80, 1), (104, 3)], 889, .55, .8, 2.6)
@part('ledge', 0, -8, 120, 38)
def _(o):
    m = o.mask('M-9 0 L129 0 L129 24 L-9 24 Z', .0); y = 24 + o.noise(16, 895) * .8 * calm(o.gx); m = m * smooth(y + .5, y - .5, o.gy); carve(o, m, dome(o, m, 0, 5, .8) + 5 * np.sqrt(np.clip(1 - ((o.gy - 12) / 13) ** 2, 0, 1)), (150, 143, 126), 897, planes=0, line=0, grain=1., edge=.1, soft=.7, cuts=[(o.groove('M60 7 L60 23', 1.8, .2, False), 3.)], **WARM)
    for q in (0, 24): paint(o, smooth(1.3, .5, np.abs(o.gy - (y if q else 0))), LINE)
    t = smooth(5.8, 4.6, o.gy) * smooth(.4, 1.2, o.gy); o.over(np.array((230, 220, 194.)) * (.76 + .24 * skin(o, 899)), t * .95); hang(o, [(18, 1), (30, 0), (42, 1)], 901, .4, .8, 1.6)
@part('window', -92, -164, 184, 200)
def _(o):
    """(0, 0) the middle of its sill"""
    half, H = 58, 118; hole = lambda d: o.mask(f'M{-half - d} {d} L{-half - d} {-H + 44} C{-half - d} {-H + 6 - d} -24 {-H - d} 0 {-H - d} C24 {-H - d} {half + d} {-H + 6 - d} {half + d} {-H + 44} L{half + d} {d} Z', .3 if d else 0.); inner = hole(0); ring = hole(17); paint(o, np.clip(cv2.GaussianBlur(ring, (0, 0), 1. * S) * 1.7, 0, 1), LINE); a = np.arctan2(o.gy + 58, o.gx)
    cuts = [(smooth(1.7, .6, np.abs(np.angle(np.exp(1j * (a - t)))) * np.hypot(o.gx, o.gy + 58)), 3.4) for t in np.linspace(-math.pi * 1.2, math.pi * .2, 17)]; q = ring * (1 - inner); carve(o, q, dome(o, q, 6, 8, 1.), WALL75, 911, cuts=cuts, planes=.6, line=1.3, grain=1.2, edge=3., soft=.8, **WARM)
    o.over(lerp(np.array((255, 251, 232.)), np.array((250, 222, 150.)), smooth(-H, 0, o.gy)[..., None]), inner); paint(o, inner * np.clip(cv2.GaussianBlur(1 - inner, (0, 0), 3 * S) * 1.4, 0, 1), (120, 84, 44), .35)
    # (what is seen through it, far and pale: a temple's steps, palms, the haze over them)
    hz = lambda seed, base, amp: base + o.noise(13, seed) * amp + 2.2 * np.sin(o.gx * .31 + seed)
    far = np.zeros_like(o.gx)
    for i in range(6): far = np.maximum(far, o.mask(box(-52 + 4.4 * i, -22 - 9.5 * (i + 1), 14 - 4.4 * i, -20 - 9.5 * i, .6), .5))
    paint(o, inner * far, (226, 200, 146), .62); paint(o, inner * far * smooth(-34, 6, o.gx), (196, 164, 112), .3); paint(o, inner * o.mask(box(-24, -76, -14, -66, 1), .5), (170, 136, 92), .5)
    for px, py, k, al in ((38, -62, 1., .62), (6, -44, .62, .4)):
        paint(o, inner * o.groove(f'M{px - 5 * k} 4 Q{px - 7 * k} {py / 2} {px} {py}', 3.4 * k, .5), (164, 158, 102), al)
        for t in np.linspace(-2.9, .25, 7): e = (px + 27 * k * math.cos(t), py + 17 * k * math.sin(t) + 9 * k); paint(o, inner * o.groove(f'M{px} {py} Q{(px + e[0]) / 2} {min(py, e[1]) - 7 * k} {e[0]} {e[1]}', 4.6 * k, .6), (166, 172, 108), al)
    paint(o, inner * smooth(hz(923, -25, 3) - 2, hz(923, -25, 3) + 3, o.gy), (206, 200, 138), .7); paint(o, inner * smooth(hz(925, -13, 3) - 2, hz(925, -13, 3) + 2, o.gy), (172, 174, 108), .72)
    for x, y, h in ((-30, -H, 38), (-30, -22, 24), (30, -H + 6, 24), (30, -14, 16)): b = o.mask(f'M{x - 4.4} {y} L{x + 4.4} {y} L{x + 3.6} {y + h - 3} L{x + 1} {y + h} L{x - 2.6} {y + h - 4} L{x - 4.4} {y + h - 1} Z' if y < -60 else f'M{x - 4.4} {y + h} L{x + 4.4} {y + h} L{x + 4} {y + 2} L{x + .6} {y - 1} L{x - 2} {y + 4} L{x - 4.4} {y + 1} Z', .2); carve(o, b, dome(o, b, 4, 4, .6), (112, 105, 93), 913, planes=.2, line=1.2, grain=.8, edge=1.6, soft=.6, **WARM)
    s = o.mask(box(-82, 1, 82, 18, 4), .4); shadow(o, s, 0, 2.6, 2., .5); carve(o, s, dome(o, s, 5, 6, .8), (164, 156, 137), 915, planes=.4, line=1.4, grain=1., edge=2.6, soft=.7, **WARM); top(o, s, 5.4, .6, 82, 917); hang(o, [(-80, 3), (-66, 2), (-50, 2)], 919, .5, .9, 2.); hang(o, [(-70, -84), (-64, -110), (-48, -128)], 921, .5, 1., 2.)
for n in (1, 2, 3):
    @part(f'dust{n}', -48, -26, 96, 32)
    def _(o, n=n):
        w, h = 24 + 5 * n, 3 + 5 * n; m = o.mask(f'M{-w} 1.6 C{-w * .6} {-h * 1.1} -4 {-h * .7} 2 {-h} C{w * .4} {-h * 1.2} {w * .7} {-h * .4} {w} 1.6 Z', .5); g = cv2.GaussianBlur(m, (0, 0), 1.6 * S); up = np.clip(g - nd.shift(g, (2.4 * S, 1.6 * S), order=1), 0, 1); paint(o, np.clip(cv2.GaussianBlur(m, (0, 0), .7 * S) * 1.5, 0, 1), (96, 84, 66), .7)
        o.over(lerp(np.array((190, 176, 148.)), np.array((240, 231, 208.)), np.clip(up * 2.4 + smooth(2, -h, o.gy) * .4, 0, 1)[..., None]) * (.9 + .1 * skin(o, 931 + n)) * (1 + .02 * o.noise(2.4, 935))[..., None], m)
@part('crown', -4, -34, 154, 78)
def _(o):
    """in his picture's own px: from his left ear to his right, 0..146, its foot at y 34"""
    m = o.mask('M7 35 C8 4 24 -22 62 -25 C104 -27 134 -6 137 35 C100 39 44 39 7 35 Z', .6); carve(o, m, dome(o, m, 26, 44, 3.), (112, 113, 104), 941, planes=.3, line=3.4, grain=1., edge=6., soft=1.6, **WARM); q = np.hypot((o.gx - 48) / 23, (o.gy + 6) / 8.5); paint(o, smooth(1.1, .5, q), (232, 236, 220), .75); paint(o, smooth(1., .3, np.hypot((o.gx - 80) / 6, (o.gy + 12) / 3.6)), (232, 236, 220), .6)
@part('parcel', -14, -16, 28, 30)
def _(o):
    m = o.mask(box(-9.6, -8.6, 9.6, 8.6, 2.6), .3); shadow(o, m, .4, 1.6, 1., .4); carve(o, m, dome(o, m, 4, 5, .8), (206, 136, 74), 951, planes=.2, line=1.3, grain=.5, edge=1.8, soft=.6, **WARM)
    for d in ('M0 -9 L0 9', 'M-10 0 L10 0'): paint(o, o.groove(d, 4., .1, False) * m, (44, 48, 24)); paint(o, o.groove(d, 2.6, .1, False) * m, (126, 146, 66))
    for d in (-1, 1): q = o.mask(ov(d * 4.4, -11, 4.2, 2.8, .5 * d)); paint(o, np.clip(cv2.GaussianBlur(q, (0, 0), .5 * S) * 1.7, 0, 1), (44, 48, 24)); o.over(np.zeros_like(o.rgb) + (142, 164, 76), q)
# ---------------- small things that were flat (the lead's sweep, 12-24)
def grain(o, seed, size=.28): return cv2.GaussianBlur(np.random.default_rng(seed).standard_normal(o.a.shape).astype(np.float32), (0, 0), size * S)
@part('dustLay', 0, -9, 360, 46)
def _(o):
    """the dust on the hall's floor, 360 of it, end to end; (0, 0) the floor's edge"""
    u = o.gx / 360 * TAU; end = np.sin(np.pi * np.clip(o.gx / 360, 0, 1)) ** .5; lo = 21 + 2.6 * np.sin(5 * u + .7) + 2. * np.sin(9 * u + 2.1) + 1.3 * np.sin(14 * u) + o.noise(5, 961) * .7 * end; hi = -3.4 + 1.2 * np.sin(4 * u + 1) + .8 * np.sin(11 * u) + o.noise(9, 963) * .5 * end
    paint(o, smooth(lo + 5.5, lo - 1, o.gy) * smooth(0, 6, o.gy), (44, 36, 26), .42); m = smooth(lo + .8, lo - .8, o.gy) * smooth(hi - .7, hi + .7, o.gy); q = (o.gy - hi) / (lo - hi)
    wave = np.sin(3 * u * 6 + o.gy * .55 + 1.6 * np.sin(4 * u)) * .5 + .5; c = lerp(np.array((238, 229, 205.)), np.array((196, 182, 150.)), smooth(.05, 1.05, q + .16 * wave - .08)[..., None]); c = c * (1 - .26 * smooth(.8, 1., q))[..., None] + grain(o, 965)[..., None] * 26; o.over(c * (1 + (skin(o, 967) - 1) * .5 * end[..., None]), m)
    paint(o, m * smooth(.9, .4, np.abs(o.gy - lo + 1.4)), (252, 246, 226), .3); r = np.random.default_rng(969)
    for _ in range(34): x, y = r.uniform(8, 352), r.uniform(3, 17); k = r.uniform(.7, 1.5); e = np.hypot((o.gx - x) / k, (o.gy - y) / (k * .7)); paint(o, smooth(1.5, .8, np.hypot((o.gx - x - .5) / k, (o.gy - y - .7) / (k * .7))) * m, (120, 104, 78), .5); paint(o, smooth(1.2, .7, e) * m, (206, 194, 166))
def dent(o, m, seed):
    """a hollow in the dust: its far rim's shadow in it, light on the near rim"""
    up = np.clip(m - nd.shift(m, (3. * S, .8 * S), order=1), 0, 1); up = cv2.GaussianBlur(up, (0, 0), .7 * S); lip = np.clip(nd.shift(m, (1.3 * S, .4 * S), order=1) - m, 0, 1); lip = cv2.GaussianBlur(lip, (0, 0), .35 * S)
    paint(o, lip, (253, 248, 231), .8); o.over(np.array((178, 163, 131.)) * (1 - .36 * np.clip(up * 1.5, 0, 1))[..., None] + grain(o, seed)[..., None] * 30, m * .92)
@part('footWalk', -20, -10, 44, 20)
def _(o):
    m = o.mask('M-15 0 C-15 -4 -7 -3.4 1 -4.6 Q8 -5 8 0 Q8 5 1 4.6 C-7 3.4 -15 4 -15 0 Z', .5)
    for x, y in ((11.8, -3.9), (13.9, 0), (11.8, 3.9)): m = np.maximum(m, o.mask(ov(x, y, 3.2, 1.7), .4))
    dent(o, m, 993)
@part('footStand', -12, -10, 24, 20)
def _(o):
    m = o.mask(ov(0, 1.4, 7.4, 3.9), .5)
    for x in (-5.2, 0, 5.2): m = np.maximum(m, o.mask(ov(x, -4 - (0 if x else .6), 1.9, 1.7), .4))
    dent(o, m, 995)
@part('beam', -90, -124, 240, 262)
def _(o): m = cv2.GaussianBlur(o.mask('M-54 -40 L54 -88 L118 124 L-34 124 Z'), (0, 0), 8 * S); f = .55 + .45 * smooth(.2, .8, np.sin((o.gx - (o.gy + 40) * .24) * .11) * .5 + .5 + o.noise(26, 971) * .1); paint(o, m * f * lerp(.62, .2, smooth(-80, 128, o.gy)), (255, 242, 200)); e = np.hypot((o.gx - 42) / 70, (o.gy - 126) / 9); paint(o, smooth(1.1, .2, e) * (o.gy < 130), (255, 244, 206), .34)
@part('round', -36, -34, 80, 68)
def _(o):
    """the round window a friend out of the picture is seen in: a stone ring, its point to the right"""
    r = np.hypot(o.gx, o.gy); m = np.maximum(o.mask('M20 -15 C28 -11 36 -5 40 0 C36 5 28 11 20 15 Z', .2), smooth(29.6, 28.9, r + o.noise(12, 973) * .3)); q = m * smooth(21.6, 22.3, r); a = np.arctan2(o.gy, o.gx); cuts = [(smooth(1.4, .5, np.abs(np.angle(np.exp(1j * (a - t)))) * r), 3.) for t in np.linspace(.62, TAU - .62, 9)]
    shadow(o, m, .6, 1.8, 1.6, .5); carve(o, q, dome(o, q, 5, 5, .8), (158, 150, 131), 975, cuts=cuts, planes=.4, line=1.5, grain=1., edge=2.4, soft=.7, **WARM); d = np.hypot(o.gx / 22.4, (o.gy + 6) / 24); o.over(lerp(np.array((252, 222, 152.)), np.array((168, 118, 70.)), smooth(.1, 1.05, d)[..., None]) * (.8 + .2 * skin(o, 977)), smooth(22.4, 21.8, r)); paint(o, smooth(22.4, 21.8, r) * smooth(18, 22, r), (52, 34, 22), .5); hang(o, [(-24, -17), (-14, -25), (-2, -29)], 979, .34, .7, 1.6)
@part('arm', -6, -9, 48, 18)
def _(o):
    """his arm and his fist, 36 long, from his shoulder to the right"""
    m = o.mask('M-2 -4.4 C8 -5.4 18 -4.6 27 -3.8 L27 4 C18 4.6 8 5.2 -2 4.2 C-4.6 2 -4.6 -2.4 -2 -4.4 Z', .25); f = o.mask(ov(31, 0, 7, 6.6), .3)
    for q, sd, d in ((m, 981, 4), (f, 983, 5)): carve(o, q, dome(o, q, d, 5, .7), (108, 109, 100), sd, planes=.3, line=1.5, grain=.9, edge=1.8, soft=.6, **WARM)
    for y in (-2.4, .6, 3.2): paint(o, o.groove(f'M33 {y} L38 {y}', 1., .05), LINE, .8)
for n, d, sd in (('sandA', 'M-3.6 -1 C-2.6 -3.4 2 -3.4 3.4 -.8 C3.4 2 .8 3.4 -1.4 3 C-3 2.6 -4 1 -3.6 -1 Z', 985), ('sandB', 'M-2.2 -1.6 C0 -2.8 2.6 -1.4 2.4 .6 C1.6 2.4 -1.4 2.6 -2.4 1 Z', 987)):
    part(n, -6, -6, 12, 12)(lambda o, d=d, sd=sd: (lambda m: carve(o, m, dome(o, m, 2, 2.4, .5), (206, 186, 140), sd, planes=0, line=.45, grain=.8, edge=1.2, soft=.5, **WARM))(o.mask(d)))
@part('mote', -7, -7, 14, 14)
def _(o): paint(o, np.exp(-(o.gx ** 2 + o.gy ** 2) / 7.), (255, 243, 208), 1.)
@part('sandLow', -34, -4, 68, 36)
def _(o): y = 1.2 * np.sin(o.gx * .16) + o.noise(9, 989) * .6; m = smooth(y - .6, y + .6, o.gy); w = np.sin(o.gx * .3 + o.gy * .9) * .5 + .5; o.over(lerp(np.array((222, 202, 154.)), np.array((160, 136, 94.)), smooth(0, 1.1, (o.gy - y) / 26 + .14 * w)[..., None]) + grain(o, 991)[..., None] * 28, m)
if __name__ == '__main__': F.run()
