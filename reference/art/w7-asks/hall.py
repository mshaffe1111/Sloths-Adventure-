"""7-5's HALL (SCOUT-W6, 12-24; heavyHallArt.ts's, sentryHall.ts's, slabArt.ts's and stonePrintsArt.ts's outlines, carved), and the plate of the great voice's words for all of World 7: PARTS=<dir> python3 hall.py [name ...]
`niche` a low arch in the back wall, 124 wide, (0, 0) the floor under its middle, `nicheLit` its inside by lamp light; `doorway` the small one they come out of. `gate75` the face in its wall, 176 x 214, (0, 0) its foot's
middle; its eye, lid, brow, teeth, and the light behind them. `plate1` to `plate3` for so many of them, `..On` pressed. `pit` the sand under a tile, `heavyA`, `heavyB` the tile, 110 x 26, and `..Open`. `letter` the
stone a letter is cut in, 220 x 110. `word` the great voice's plate, 360 x 90, cut to a word's length. `ledge` 120 of a slab, end to end. `window`. `dust1` to `dust3` round his feet, `crown` his bald head, `parcel`."""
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
def _(o): m = o.mask('M-68 1 L-68 -98 C-67 -105 -63 -108 -56 -108 L56 -108 C63 -108 67 -105 68 -98 L68 1 Z'); o.over(lerp(np.array((255, 250, 226.)), np.array((244, 206, 126.)), smooth(.15, 1.15, np.hypot(o.gx / 68, (o.gy + 34) / 78))[..., None]), m)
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
@part('pit', -2, -2, 114, 104)
def _(o):
    m = o.mask('M0 1 L110 1 L110 99 L0 99 Z'); deep(o, m, 861, False, 60, -60); o.over(np.array((62, 55, 49.)) * (.6 + .4 * skin(o, 863)) * (.6 + .4 * smooth(0, 90, o.gy))[..., None], m)
    s = o.mask('M0 2 Q30 34 66 85 C76 87 92 85 110 84 L110 99 L0 99 Z', .5); g = np.clip(np.gradient(cv2.GaussianBlur(s, (0, 0), 3 * S), axis=0) * 26, 0, 1); c = np.array((205, 184, 136.)) * (.86 + .14 * skin(o, 865)) * (1 + .012 * o.noise(5, 867))[..., None]; o.over(lerp(c, np.array((240, 224, 180.)), g[..., None] * .7), s * m)
    for i in range(6): y = 60 + i * 7; paint(o, o.groove(f'M{y * .5 + 4 - 20:.0f} {y + 4} Q{y * .6 + 14:.0f} {y + 9} {y * .7 + 30:.0f} {y + 7}', 1.1, .3) * s, (160, 138, 96), .5)
    paint(o, m * smooth(16, 0, o.gy), (16, 13, 13), .55)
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
@part('word', -6, -6, 372, 104)
def _(o):
    m = o.mask(box(.6, .6, 359.4, 89.4, 9), .7, [(359, 8, 7), (0, 70, 5), (346, 90, 5)]); shadow(o, m, 1.4, 3.6, 2.4, .5); carve(o, m, dome(o, m, 7, 9, 1.2), (128, 121, 107), 891, planes=.5, line=1.7, grain=1.2, edge=3.8, soft=.9, **WARM); r = o.mask(box(11, 11, 349, 79, 6)) ; edge = np.clip(cv2.GaussianBlur(r, (0, 0), .8 * S) * (1 - r) * 2.4, 0, 1); paint(o, edge, (44, 38, 34), .8); paint(o, r, (24, 20, 19), .2)
    hang(o, [(4, 3), (16, 0), (36, 0)], 893, .5, .9, 2.4)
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
if __name__ == '__main__': F.run()
