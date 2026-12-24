"""What stands round 7-4's two heads (ART-W6, 12-23, for ENG-W7HEAD's headArt.ts): two beds, the face between them, the stone that opens, lamps, the bar, the loose stones, the closed end.
PARTS=<dir> python3 round.py [name ...] && python3 atlas.py <dir> round   -> round.webp, round.json: {part: [x, y, w, h in the picture, its box in the game's px]}. (0, 0) of a part: see its line."""
import faces as F, heads as HD
from heads import *
F.FN.clear(); part = F.part; G2 = lambda o, L: [(o.groove(d, w, j), z) for d, w, j, z in L]
WALLC, STONE = (108, 104, 93), (128, 122, 107); SIGN = (HD.outline(0), HD.outline(1, math.pi / 3)); LAMPC = (255, 207, 107)
def sign(o, k, x, y, r, w=2.2, deep=3.): return [(o.groove('M' + ' L'.join(f'{a / 64 * r + x:.2f} {b / 64 * r + y:.2f}' for a, b in SIGN[k] + SIGN[k][:1]), w, .12, False), deep)]
def glow(o, x, y, r, c, a, p=2.): paint(o, np.exp(-p * (np.hypot(o.gx - x, o.gy - y) / r) ** 2), c, a)
# ---------------- a bed: (0, 0) the middle of its foot, on the floor. Behind the head: `bedBack`; over it: `bedFront`; `bedGlow`: it is wanted (over the back, under the head; its light is yours)
def hollow(k): return 'M' + ' L'.join(f'{math.cos(a) * 66:.1f} {-64 + math.sin(a) * 66:.1f}' for a in np.linspace(.541, math.pi - .541, 40)) if not k else 'M58 -30 L10 -4 Q0 2 -10 -4 L-58 -30'
RIM = (57, 58)
for k in (0, 1):
    @part(f'bedBack{k}', -92, -48, 184, 56)
    def _(o, k=k):
        b = BASE[k]; R = RIM[k]; m = o.mask(f'M-80 -28 C-78 -39 -66 -42 -48 -42 L50 -42.5 C68 -42 79 -38 80 -28 L78 -4 L-78 -4 Z', .6); carve(o, m, dome(o, m, 9, 10, 1.4), tuple(c * .74 for c in b), 301 + k, planes=.5, line=1., grain=1.2, light=(-.4, -.7, .6))
        # (the hollow as it goes down behind: dark, deepest in its middle)
        h = o.mask(hollow(k) + (' Z' if k else ' L-57 -30 Z'), .2); up = o.mask([[(math.cos(t) * (R + 1), -30 + math.sin(t) * 7.5) for t in np.linspace(0, TAU, 70, False)]]); h = np.maximum(h, up) * smooth(.6, -.2, o.gy); o.over(lerp(np.array(b, float) * .5, np.array((30, 26, 24.)), smooth(-36, -14, o.gy)[..., None]) * (.86 + .14 * skin(o, 5)), h); paint(o, o.groove(f'M{-R} -31 C{-R * .7} -39.5 {R * .7} -39.5 {R} -31', 1.8, .2), (24, 21, 20), .8)
    @part(f'bedFront{k}', -92, -48, 184, 56)
    def _(o, k=k):
        b = BASE[k]; m = o.mask('M-82 -23 C-82 -29 -78 -31 -72 -31 L72 -31.5 C79 -31 82 -28 82 -22 L83 0 L-83 0 Z', .5, [(83, -10, 4), (-60, -32, 3)]); cut = o.mask(hollow(k) + f' L{-RIM[k] - 0} -60 L{RIM[k]} -60 Z'); m = m * (1 - cut); shadow(o, m, 0, 2.4, 2, .5)
        marks = sum((sign(o, k, x, -14 if not k else -15, 7.4, 1.8, 2.8) for x in (-69.5, 69.5)), []) + G2(o, [('M-40 -4 L-36 -10', 1.3, .4, 2.6), ('M34 -3 L38 -8 L36 -11', 1.4, .5, 2.8)])
        carve(o, m, dome(o, m, 10, 11, 1.6), b, 305 + k, cuts=marks, planes=.6, line=1.1, grain=1.2, light=(-.42, -.7, .58)); lip = o.groove(hollow(k), 5., .15, False) * m; paint(o, nd.shift(lip, (.6 * S, 0), order=1) * m, tuple(min(250, c * 1.34) for c in PAL[k]), .85)
        hang(o, [(-84, -27), (-76, -32), (-64, -33)], 311 + k, .45, .7, 1.2); hang(o, [(62, -33), (74, -32.4), (84, -28)], 315 + k, .4, .6, 1.2); paint(o, smooth(1, .3, np.hypot(o.gx / 88, (o.gy - 1) / 3.4)) * smooth(4, 1, o.gy) * (1 - m), (16, 14, 14), .5)
    @part(f'bedGlow{k}', -92, -60, 184, 68)
    def _(o, k=k): g = np.maximum(o.groove(hollow(k), 4.6, 0, False) * smooth(1.4, 0, o.gy), o.groove(f'M{-RIM[k]} -31 C{-RIM[k] * .7} -39.5 {RIM[k] * .7} -39.5 {RIM[k]} -31', 3.4, 0, False)); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), 4.2 * S) * 2.2, 0, 1), LAMPC, .55); paint(o, cv2.GaussianBlur(g, (0, 0), .8 * S), (255, 232, 170), .9)
# ---------------- the face between the beds: (0, 0) the middle of its foot. Calm: the wall's own stone, hardly any light on it, thin lines
SOFT = dict(lit=(1.16, 1.15, 1.1), dark=(56, 53, 49), bands=.35)
@part('wallFace', -186, -316, 372, 324)
def _(o):
    B, G = o.bump, o.groove; m = o.mask('M-152 2 C-168 -40 -172 -150 -164 -214 C-158 -270 -118 -298 -60 -302 C-10 -304 70 -304 112 -290 C154 -274 168 -226 169 -170 C171 -110 166 -40 153 2 Z', 1.2, [(-170, -120, 9), (166, -240, 9), (170, -60, 8), (-40, -304, 7)])
    h = dome(o, m, 24, 60) - 12 * (B(-88, -206, 58, 42) + B(88, -206, 58, 42)) + 9 * (B(-88, -258, 66, 14) + B(88, -258, 66, 14)) + 11 * (B(-122, -120, 40, 46) + B(122, -120, 40, 46)) - 9 * B(0, -88, 96, 66)
    nose = o.mask('M-13 -222 C-10 -228 11 -228 14 -222 C16 -196 21 -176 28 -160 C33 -146 20 -140 0 -140 C-21 -140 -33 -147 -27 -160 C-20 -177 -15 -198 -13 -222 Z', .6); h = h + dome(o, nose, 13, 14, 2.4)
    cuts = G2(o, [('M-36 -148 Q-52 -120 -90 -112', 2., .5, 2.6), ('M37 -148 Q54 -120 92 -112', 2., .5, 2.6), ('M-30 -290 Q0 -297 34 -289', 1.6, .5, 1.6), ('M-24 -279 Q2 -285 28 -278', 1.4, .5, 1.5), ('M-160 -196 L-146 -186 L-150 -170 L-136 -158 L-140 -146', 1.9, 1., 3.6), ('M134 -282 L126 -266 L136 -254 L128 -240', 1.8, 1., 3.6), ('M150 -30 L134 -36 L130 -22 L116 -18', 1.7, .8, 3.2), ('M-120 -8 L-112 -24 L-120 -34', 1.4, .6, 2.6), ('M-26 -158 Q-31 -150 -24 -144', 1.6, .2, 2.4), ('M27 -158 Q32 -150 25 -144', 1.6, .2, 2.4)]) + [(G('M-13 -222 C-15 -198 -20 -177 -27 -160 C-33 -147 -21 -140 0 -140 C20 -140 33 -146 28 -160', 1.7, .2), 2.2)]
    for d, k in ((-1, 0), (1, 1)): cuts += sign(o, k, d * 133, -52, 15, 2., 2.4)
    shadow(o, m, 5, 4, 5, .4); carve(o, m, h, WALLC, 321, cuts=cuts, planes=.7, line=.8, **SOFT); hang(o, [(-160, -232), (-146, -266), (-116, -288), (-80, -298), (-50, -301)], 323, .85, .9); hang(o, [(78, -299), (112, -290), (140, -272), (158, -240)], 325, .75, .8)
    paint(o, smooth(-26, 2, o.gy) * m, (34, 32, 30), .45)
for n, f in (('0', 0.), ('1', .36), ('2', .68), ('3', 1.)):
    @part('wallEye' + n, -56, -44, 112, 88)
    def _(o, f=f):
        lid = o.mask('M-46 4 C-42 -38 40 -40 47 2 C41 32 -38 34 -46 4 Z', .7); shadow(o, lid, 2, 3.4, 3, .6)
        if not f: carve(o, lid, dome(o, lid, 14, 24, 2), tuple(c * 1.1 for c in WALLC), 331, cuts=G2(o, [('M-26 -16 Q3 -27 30 -14', 1.3, .3, 1.4)]), planes=.35, line=.9, **SOFT); g = o.groove('M-45 5 Q1 35 46 3', 5.4, .25); paint(o, np.clip(nd.shift(g, (2 * S, .6 * S), order=1), 0, 1), (150, 144, 128), .45); paint(o, g, INK); return
        t = Sheet(o.x, o.y, o.w, o.h, 7); eyeball(t, 0, 0, 40, 29, 5.5); g = t.rgb.mean(2, keepdims=True); o.over(lerp(g, t.rgb, .72) * .84, t.a)  # (its amber quieter than the heads')
        if f < 1: y = -33 + 62 * (1 - f); up = o.mask(f'M-56 -44 L56 -44 L56 {y + 6} Q0 {y - 9 + 14 * (1 - f)} -56 {y + 6} Z') * smooth(1.02, .985, np.hypot(o.gx / 46, o.gy / 35)); shadow(o, up, 0, 4, 2, .7); carve(o, up, dome(o, up, 12, 18, 2), tuple(c * 1.1 for c in WALLC), 333, planes=.35, line=1.1, **SOFT); paint(o, o.groove(f'M-45 {y + 5} Q0 {y - 9 + 14 * (1 - f)} 45 {y + 5}', 4., .2) * smooth(1.04, 1., np.hypot(o.gx / 47, o.gy / 36)), INK)
        under = o.mask('M-38 31 C-18 45 22 45 39 30 C28 50 -26 51 -38 31 Z', .5); carve(o, under, dome(o, under, 4, 6, 1), WALLC, 335, planes=.2, line=.5, **SOFT)
@part('wallPupil', -18, -20, 36, 40)
def _(o): q = np.hypot(o.gx / 11.6, o.gy / 13.4); paint(o, smooth(1.05, .95, q), (24, 19, 18)); paint(o, smooth(1.15, .7, np.hypot(o.gx + 4, o.gy + 5) / 3), (228, 220, 196), .9)
@part('wallBrow', -58, -14, 116, 28)
def _(o): m = o.mask('M-52 5 C-48 -7 -22 -9 0 -9 C24 -9 48 -6 52 4 C40 8 20 4 0 4 C-20 4 -40 9 -52 5 Z', .6, [(30, -9, 3)]); shadow(o, m, 1, 3.4, 2.4, .55); carve(o, m, dome(o, m, 8, 7, 1.2), tuple(c * 1.1 for c in WALLC), 337, planes=.4, line=.8, **SOFT)
def maw(o, rx, ry):
    """a mouth that opens downward: lips of worn stone round the dark, a step of light on its lower lip, two old teeth"""
    l = o.mask([[(math.cos(t) * (rx + 7), math.sin(t) * (ry + 6)) for t in np.linspace(0, TAU, 90, False)]], .7); shadow(o, l, 1, 2, 3, .4); carve(o, l, dome(o, l, 6, 6, 1), tuple(c * 1.02 for c in WALLC), 341, planes=.4, line=.8, **SOFT); q = o.mask([[(math.cos(t) * rx, math.sin(t) * ry) for t in np.linspace(0, TAU, 90, False)]], .5); o.over(lerp(np.array((46, 42, 39.)), np.array((13, 12, 13.)), smooth(-ry * .95, -ry * .1, o.gy)[..., None]), q)
    if ry > 40:
        for x in (-17, 15): t = o.mask(f'M{x - 11} {-ry - 3} L{x + 11} {-ry - 3} L{x + 9.5} {-ry + 14} Q{x} {-ry + 18} {x - 9.5} {-ry + 13} Z', .5); t = t * q; shadow(o, t, 0, 2.4, 1.6, .6); carve(o, t, dome(o, t, 5, 5, .9), (136, 130, 112), 343, planes=.3, line=.8, **SOFT)
@part('wallMouth0', -86, -20, 172, 40)
def _(o): g = o.groove('M-74 -2 C-40 7 40 7 74 -3', 6.4, .4); paint(o, np.clip(nd.shift(g, (2.4 * S, .4 * S), order=1), 0, 1), (152, 146, 130), .5); paint(o, g, INK); [paint(o, o.groove(d, 2.6, .3), INK, .9) for d in ('M-80 -7 Q-77 0 -70 2', 'M80 -8 Q77 -1 70 1')]
@part('wallMouth1', -70, -58, 140, 116)
def _(o): maw(o, 46, 38)
@part('wallMouth2', -90, -72, 180, 144)
def _(o): maw(o, 74, 60)
# ---------------- the stone that opens, level with the floor: (0, 0) its middle on top. `trap0` its left half (x -80 to 0), with the round one's sign; `trap1` its right half, with the other's. Draw each back sideways, cut at the hole's edge
for k in (0, 1):
    @part(f'trap{k}', -82 if not k else -6, -4, 88, 36)
    def _(o, k=k):
        d = -1 if not k else 1; J = 'L0 0 L4 6.5 L-4 13 L4 19.5 L0 26' if not k else 'M0 0'; m = o.mask('M-80 0 L0 0 L4 6.5 L-4 13 L4 19.5 L0 26 L-80 26 Z' if not k else 'M80 0 L0 0 L4 6.5 L-4 13 L4 19.5 L0 26 L80 26 Z', .25)
        c = [(o.groove(f'M{d * 74} 5.4 L{d * 10} 5.4', 1.2, .2, False), 2.)] + G2(o, [(f'M{d * (x + 5)} 11 L{d * (x + 10)} 15.6 L{d * (x + 5)} 20', 1.9, .15, 3.2) for x in (50, 58)])
        carve(o, m, dome(o, m, 6, 6, 1), (150, 143, 125), 351 + k, cuts=c, planes=.35, line=1., grain=1.1); top = m * smooth(4.4, 3.4, o.gy); o.over(np.array((222, 214, 190.)) * (.72 + .28 * skin(o, 9)), top)
        s = o.mask([[(a / 64 * 8.2 + d * 28, b / 64 * 8.2 + 14.8) for a, b in SIGN[k]]]); shadow(o, s, 0, .8, .8, .5); carve(o, s, dome(o, s, 5, 5, .7), tuple(min(250, q * 1.22) for q in PAL[k]), 355 + k, planes=0, line=1.1, grain=.5, edge=1.6); paint(o, o.groove('M0 0 L4 6.5 L-4 13 L4 19.5 L0 26', 1.6, .1, False) * m, INK)
# ---------------- a lamp: (0, 0) the middle of its flame. `lampDark` it is out; `lampLit` over it, as bright as you like; `lampGlow` its light, 108 across at size 1
def bowl(o, lit):
    K = dict(planes=.2, grain=.7, edge=1.4, soft=.5, dark=(52, 38, 26)); B = (142, 104, 58); paint(o, o.groove('M0 -25 L0 -11', 2.6, 0, False), INK); paint(o, o.groove('M-.5 -25 L-.5 -11', 1., 0, False), (150, 120, 80))
    c = o.mask('M-8.4 -8 C-10 -1 -9 6 -4.6 9.6 L4.6 9.6 C9 6 10 -1 8.4 -8 Z', .2); carve(o, c, dome(o, c, 5, 6, .8), B, 361, line=1., **K); w = o.mask('M-5.8 -5.4 C-6.6 0 -6 4 -3.4 6.6 L3.4 6.6 C6 4 6.6 0 5.8 -5.4 Z'); paint(o, w, (44, 32, 24) if not lit else (240, 160, 62))
    if lit: glow(o, 0, 2, 6.4, (255, 236, 170), 1., 1.6); f = o.mask('M0 -5.6 C3.4 -1.6 3.8 2.2 0 5.4 C-3.8 2.2 -3 -1 0 -5.6 Z'); paint(o, f, (255, 252, 226))
    for x in (0,): paint(o, o.groove(f'M{x} -6 L{x} 7', 1.2, 0, False), (60, 42, 28), .9 if not lit else .35)
    t = o.mask('M-9.4 -8 C-7 -12.6 7 -12.6 9.4 -8 L8.4 -6.4 L-8.4 -6.4 Z', .2); carve(o, t, dome(o, t, 3, 3, .5), B, 363, line=1., **K); b = o.mask('M-5 9 L5 9 L2.6 12 L-2.6 12 Z', .1); carve(o, b, dome(o, b, 2, 2, .4), B, 365, line=.8, **K)
part('lampDark', -14, -28, 28, 44)(lambda o: bowl(o, False)); part('lampLit', -14, -28, 28, 44)(lambda o: bowl(o, True))
@part('lampGlow', -54, -54, 108, 108)
def _(o): r = np.hypot(o.gx, o.gy) / 52; paint(o, np.clip(1 - r, 0, 1) ** 1.7, LAMPC, .9)
# ---------------- the bar: (0, 0) the middle of the block's top. `barBlock` 26 x 22; `barRod` 250 long, its foot at (0, 0), cut from the top as you need it
@part('barBlock', -20, -10, 40, 42)
def _(o):
    m = o.mask('M-12 0 L-8.6 -2.6 L9 -2.6 L13 1 L13 16 L9 20 L-9.4 20 L-13 16 Z', .35, [(12, 19, 2.6)]); shadow(o, m, 1, 2.4, 1.8, .5); carve(o, m, dome(o, m, 7, 7, 1), (236, 146, 66), 371, cuts=[(o.groove('M-12 5.4 L12 5.4', 1.5, .2, False), 2.4), (o.groove('M-12 14 L12 14', 1.5, .2, False), 2.4)] + G2(o, [(f'M{x - 2.6} 12 L{x} 7.6 L{x + 2.6} 12', 1.2, .1, 2.2) for x in (-7, 0, 7)]), planes=.4, line=1.25, grain=.8, dark=(128, 70, 34), lit=(1.12, 1.2, 1.3), edge=2.4, soft=.7); b = o.mask('M-5 -6.6 L5 -6.6 L6 -1.4 L-6 -1.4 Z', .2); carve(o, b, dome(o, b, 3, 3, .5), (120, 98, 66), 373, planes=.2, line=1., grain=.6, edge=1.2)
@part('barRod', -9, -250, 18, 254)
def _(o):
    m = o.mask('M-3.2 -262 L3.2 -262 L3.2 2 L-3.2 2 Z', .5); shadow(o, m, 1.4, 1, 1.6, .45); carve(o, m, dome(o, m, 4, 3.4, .6), (176, 140, 92), 375, cuts=[(o.groove(f'M-3 {y} Q0 {y + 2.4} 3 {y - .6}', 1., .2), 1.6) for y in range(-244, 0, 17)], planes=0, line=1., grain=.8, dark=(62, 46, 32), edge=1., soft=.5)
# ---------------- loose stones, 30 x 60, one on another: (0, 0) the left upper corner; four of them, no two alike. The closed end: 28 wide, a run of 120 that repeats, (0, 0) the middle of its top
for k in range(4):
    @part(f'plug{k}', -4, -4, 38, 68)
    def _(o, k=k): r = np.random.default_rng(k + 5); a = r.uniform(-1.2, 1.2, 8); m = o.mask(f'M{1.5 + a[0]:.1f} {2 + a[1]:.1f} L{28 + a[2]:.1f} {1.6 + a[3]:.1f} L{29 + a[4] * .6:.1f} {57.6 + a[5]:.1f} L{1.4 + a[6] * .6:.1f} {58.4 + a[7]:.1f} Z', .6, [((30, 58, 6), (0, 1, 6), (30, 2, 6), (0, 57, 7))[k]]); carve(o, m, dome(o, m, 9, 9, 1.4), tuple(c * (1., .93, 1.05, .97)[k] for c in STONE), 381 + k, cuts=G2(o, [(('M4 22 L12 28 L9 38 L16 44', 1.6, .8, 3.6), ('M26 10 L18 18 L21 28', 1.5, .7, 3.4), ('M10 50 L18 44 L15 34 L24 30', 1.6, .8, 3.6), ('M22 52 L15 46 L18 36', 1.4, .6, 3.2))[k]]), planes=.8, line=1.05); k in (0, 2) and hang(o, [(3, 4), (12, 2.4), (24, 3)], 391 + k, .4, .6, 1)
@part('post', -20, 0, 40, 120)
def _(o):
    x = Sheet(-20, -120, 40, 360, 7); m = x.mask('M-14 -130 L14 -130 L14 250 L-14 250 Z', .0); w = .5 * np.sin(x.gy * TAU / 120 * 2) + .4 * np.sin(x.gy * TAU / 120 * 5 + 1); m = smooth(14.5 + w + .2, 14.5 + w - .2, np.abs(x.gx)); h = dome(x, m, 8, 8, 1.4); cuts = [(x.groove(f'M-14 {y + n * 120} L14 {y + n * 120 + (1 if y == 38 else -1)}', 2., .15, False), 3.4) for y in (38, 98) for n in (-1, 0, 1, 2)] + [(x.groove(' '.join(f'M{a - 5} {68 + n * 120 + 4} L{a} {68 + n * 120 - 5} L{a + 5} {68 + n * 120 + 4} L{a - 5} {68 + n * 120 + 4}' for a in (0,)), 1.6, .1, False), 2.6) for n in (-1, 0, 1, 2)]
    carve(x, m, h, tuple(c * .8 for c in STONE), 397, cuts=cuts, planes=0, line=1., grain=1.1); a = 120 * S; f = smooth(0, 1, np.clip((x.gy[a:2 * a] - 0) / 24, 0, 1))[..., None]; o.rgb = x.rgb[a:2 * a] * f + x.rgb[2 * a:3 * a] * (1 - f); o.a = x.a[a:2 * a]
if __name__ == '__main__': F.run()
