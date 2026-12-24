"""7-2's great stone bird out of the wall's own stone (ART-W6): the parts, names and boxes of ../w7-greatbird/greatStoneBirdArt.ts. PARTS=<dir> python3 bird.py [name ...]
Her feathers are cut in rows as old masons cut them: no two alike, worn away in places, a few broken off. Beak and feet keep a rest of old ochre."""
import faces as F
from faces import *
F.FN.clear(); part = F.part
STONE, WING, OCHRE, SHANK = (130, 126, 114), (128, 124, 112), (150, 126, 82), (122, 111, 90); UL = (-.46, -.78, .52); ROUND = (-.24, -.52, .82)
def feathers(o, m, rows, seed, worn=.5, lift=3.):
    """rows of cut feathers from the lowest up, each lapping over the one below: how far they stand out, and the dark under their tips. `rows`: [(x, y, r, turn)]"""
    r = np.random.default_rng(seed); H = np.zeros((o.H, o.W), np.float32); E = np.zeros((o.H, o.W), np.float32); wear = smooth(-.25 - worn, .75 - worn, o.noise(26, seed) + .35 * o.noise(9, seed + 1))
    for x, y, q, t in rows:
        q = q * r.uniform(.9, 1.12); t = t + r.normal(0, .07); w = r.uniform(.86, 1.06); c, s = math.cos(t), math.sin(t); tip = r.uniform(.92, 1.25); d = f'M{-q * w} {-q * 1.5} C{-q * w * 1.12} {q * .2} {-q * w * .72} {q * .72} {r.uniform(-.14, .1) * q} {q * tip} C{q * w * .74} {q * .7} {q * w * 1.12} {q * .15} {q * w} {-q * 1.5} Z'
        a = o.mask([[(x + px * c - py * s, y + px * s + py * c) for px, py in points(d, 10)[0]]]); u = (-(o.gx - x) * s + (o.gy - y) * c) / q; v = ((o.gx - x) * c + (o.gy - y) * s) / q; h = lift * smooth(-1.1, 1., u) * r.uniform(.75, 1.2) - .5 * np.exp(-(v / .09) ** 2) * smooth(-.6, .1, u) * smooth(1.0, .5, u); H = H * (1 - a) + h * a
        edge = np.clip(cv2.GaussianBlur(a, (0, 0), .55 * S) - a, 0, 1) * 2 + np.clip(a - cv2.erode(a, np.ones((S + 1, S + 1))), 0, 1) * .8; E = E * (1 - a * .96) + edge * smooth(-.55, .1, u)
        for k in range(3): z = r.uniform(-.5, .5); g = smooth(.055, .02, np.abs(v - z - (u - .3) * z * .3)) * smooth(-.1, .2, u) * smooth(.85, .5, u) * a; E = np.maximum(E, g * .32)
    return H * wear, np.clip(E, 0, 1) * (.25 + .75 * wear) * m
def quills(o, L, base, dim=0., light=ROUND, seed=0):
    """long feathers one over another: (x, y, turn, length, width), each from (x, y) up; blunt, chipped, a shaft down the middle"""
    for i, (x, y, t, l, w) in enumerate(L):
        r = np.random.default_rng(seed + i * 7); h = w / 2; c, s = math.cos(t), math.sin(t); T = lambda p: [(x + a * c - b * s, y + a * s + b * c) for a, b in p]; k = r.integers(3); top = [f'L{-h * .55} {-l + 2} Q{-h * .1} {-l - 2} {h * .5} {-l + 3}', f'L{-h * .5} {-l + 1} L{h * .05} {-l + 9} L{h * .55} {-l + 5}', f'L{-h * .3} {-l} L{h * .3} {-l + 1} L{h * .45} {-l + 10}'][k]
        m = o.mask([T(p) for p in points(f'M{-h * .7} 6 C{-h * 1.1} {-l * .4} {-h} {-l * .8} {-h * .85} {-l + 9} {top} L{h * .9} {-l + 13} C{h * 1.05} {-l * .7} {h} {-l * .3} {h * .7} 6 Z')], .5); shadow(o, m, 1.5, 3.5, 2.4, .5); G = lambda d, g: o.groove(' '.join('M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in T(p)) for p in points(d)), g, .25)
        cuts = [(G(f'M0 2 L{-h * .08} {-l + 15}', 1.7), 3)] + [(G(f'M{-h * .05} {-l * q} L{-h * .72} {-l * q - h * .75}', 1.), 1.5) for q in (.3, .47, .64, .78)] + [(G(f'M{h * .05} {-l * q} L{h * .72} {-l * q - h * .7}', 1.), 1.5) for q in (.38, .56, .72)]; cuts = [q for q in cuts if r.random() > .25 or q is cuts[0]]
        sh = r.uniform(.9, 1.05); carve(o, m, dome(o, m, 7, h * .9, 1.6), tuple(q * sh for q in base), 11 + seed + i, cuts=cuts, planes=.6, line=1., light=light, grain=1.2, edge=3.4)
    if dim: o.rgb = o.rgb * np.array((1 - dim, 1 - dim * .96, 1 - dim * .92))
def tri(o, L, s, w=1.9): return [(o.groove('M' + ' L'.join(f'{x + a * math.cos(t) - b * math.sin(t):.1f} {y + a * math.sin(t) + b * math.cos(t):.1f}' for a, b in ((-s, s * .7), (0, -s * .9), (s, s * .7), (-s, s * .7))), w, .15, False), 3.2) for x, y, t in L]
def ochre(o, m, seed, amount=.5): paint(o, m * smooth(.2 - amount, 1.1 - amount, o.noise(8, seed) + .4 * o.noise(3, seed + 1)), (160, 126, 72), .30)
@part('bar', -72, -6, 144, 32)
def _(o): m = o.mask('M-65 1 L-60 0 L61 0 L66 3 L65 15 L58 18 L-57 18 L-66 14 Z', .5, [(40, 18, 4), (-66, 3, 3)]); carve(o, m, dome(o, m, 7, 8, 1.2), STONE, 5, cuts=tri(o, [(x, 11, 0) for x in (-24, -8, 8, 24)], 4.2, 1.6) + [(o.groove('M-50 2 L-46 9 L-49 16', 1.4, .4), 3.4)], planes=.4, line=1.1); top = m * smooth(4.6, 3.6, o.gy); o.over(np.array((214, 207, 186.)) * (.65 + .35 * skin(o, 9)), top * smooth(-.3, 1.2, o.gy))
@part('leg', -30, -96, 60, 118)
def _(o):
    m = o.mask('M-13 -94 L13 -94 L10.5 -34 L13 -3 L-13 -3 L-10.5 -34 Z', .6); shadow(o, m, 1, 2, 1.6, .4); carve(o, m, dome(o, m, 14, 13, 1.6), SHANK, 23, cuts=[(o.groove(f'M-13 {y} Q0 {y + 7} 13 {y - 1}', 1.7, .4), 2.8) for y in (-60, -49, -39, -29, -19)], planes=.6, light=UL); ochre(o, m, 71, .35)
    for x, k in ((-17, -1), (17, 1), (0, 0)): t = o.mask(f'M{x - 9} -6 Q{x - 1} -17 {x + 9} -6 L{x + 8 + k} 8 Q{x + k * 2} 21 {x - 8 + k} 8 Z', .5); shadow(o, t, .8, 2, 1.6, .5); carve(o, t, dome(o, t, 10, 9, 1.3), SHANK, 25 + x, cuts=[(o.groove(f'M{x - 8} 0 Q{x} 5 {x + 8} 0', 1.4, .3), 2.4)], planes=.4, light=UL); ochre(o, t, 73 + x, .4); c = t * smooth(8, 11, o.gy); paint(o, c, (62, 54, 46), .7)
def arm(name, far):
    @part(name, -88, -128, 122, 156)
    def _(o):
        quills(o, [(x, y, t, l, 27) for x, y, t, l in ((-22, -18, -1.18, 60), (-22, -42, -1.02, 64), (-20, -66, -.86, 66), (-16, -88, -.68, 64))], WING, seed=31); m = o.mask('M14 18 C28 -8 30 -52 20 -96 C17 -112 4 -120 -10 -114 C-26 -106 -30 -80 -34 -54 C-38 -30 -34 0 -18 16 C-8 25 6 27 14 18 Z', .9, [(27, -30, 7)]); shadow(o, m, 1, 3, 2.4, .5)
        rows = [(-26 + i * 16 + (r % 2) * 8, -94 + r * 19, 10.5, .05 * (i - 1)) for r in range(5, -1, -1) for i in range(3)]; H, E = feathers(o, m, rows, 31, .35)
        carve(o, m, dome(o, m, 17, 24, 3) + H, WING, 31, cuts=[(E, 2.2), (o.groove('M22 -76 L9 -66 L13 -52 L-3 -42 L0 -28 L-14 -18', 2.4, 1.1), 5), (o.groove('M-3 -42 L-15 -46', 1.5, .6), 3.4)], planes=.8, light=ROUND); 
        if far: o.rgb = o.rgb * np.array((.6, .615, .63))
def hand(name, far):
    @part(name, -96, -146, 124, 172)
    def _(o):
        quills(o, [(x, 2, t, l, 25) for x, t, l in ((-16, -.92, 86), (-11, -.68, 104), (-5, -.44, 118), (1, -.2, 128), (7, .02, 132))], WING, seed=57); m = o.mask('M17 10 C24 -10 22 -34 12 -50 C0 -46 -16 -36 -28 -22 C-32 -8 -24 10 -10 16 C0 20 12 18 17 10 Z', .7); shadow(o, m, 1, 3, 2.2, .5); H, E = feathers(o, m, [(x, y, 9.5, -.2) for x, y in ((-6, 6), (9, 4), (-18, -8), (-3, -10), (12, -12), (-10, -24), (5, -28), (9, -42))], 37, .3); carve(o, m, dome(o, m, 12, 18, 2.4) + H, WING, 37, cuts=[(E, 2.2)], planes=.7, light=ROUND)
        if far: o.rgb = o.rgb * np.array((.6, .615, .63))
arm('arm', False); arm('armFar', True); hand('hand', False); hand('handFar', True)
@part('breast', -106, -268, 212, 226)
def _(o):
    m = o.mask('M0 -262 C58 -262 100 -214 100 -146 C100 -88 58 -48 0 -48 C-58 -48 -100 -88 -100 -146 C-100 -214 -58 -262 0 -262 Z', 1., [(-94, -110, 9), (70, -66, 9), (100, -150, 6)]); rows = []
    for r in range(6, -1, -1):
        y = -166 + r * 18
        for i in range(-4, 5):
            x = (i + (r % 2) * .5) * 22; e = 1 - ((y + 146) / 104) ** 2
            if e > 0 and abs(x) < 97 * math.sqrt(e) - 5: rows.append((x, y - x * x * .0016 * 2, 13, -x * .0035))
    H, E = feathers(o, m, rows, 3, .42); lo = smooth(-186, -172, o.gy + (o.gx / 94) ** 2 * 22); H *= lo; E *= lo
    cuts = [(E, 2.4), (o.groove('M-88 -214 Q0 -172 88 -214', 2.1, .5, False), 3), (o.groove('M-94 -194 Q0 -150 94 -194', 2.1, .5, False), 3)] + tri(o, [(i * 23, -183 - i * i * 2.4, -i * .13) for i in (-3, -2, -1, 1, 2, 3)], 6.8) + [(o.groove('M66 -104 L52 -92 L57 -78 L42 -66 L44 -54', 2.4, 1.1), 5), (o.groove('M52 -92 L38 -92', 1.5, .6), 3.4), (o.groove('M-60 -240 L-52 -226 L-60 -214', 1.7, .8), 4), (o.groove('M-84 -140 L-70 -132 L-74 -120', 1.6, .7), 3.6)]
    carve(o, m, dome(o, m, 42, 74, 5) + H, STONE, 3, cuts=cuts, planes=.8, line=1.1); hang(o, [(-52, -78), (-38, -70), (-22, -65)], 83, .5, .7, 1)
@part('fold', -34, -20, 74, 206)
def _(o):
    quills(o, [(x, y, t, l, 25) for x, y, t, l in ((14, 78, 3.32, 92), (4, 74, 3.24, 102), (-6, 70, 3.16, 104))], WING, light=UL, seed=41); m = o.mask('M-10 -12 C14 -16 32 6 34 44 C36 78 26 104 8 114 C-8 108 -20 84 -22 50 C-24 20 -22 -8 -10 -12 Z', .8, [(35, 60, 5)]); shadow(o, m, -2, 4, 3, .55); H, E = feathers(o, m, [(-12 + i * 16 + (r % 2) * 7, 28 + r * 18, 10.5, .06 * (1 - i)) for r in range(4, -1, -1) for i in range(3)], 41, .35); lo = smooth(22, 32, o.gy); carve(o, m, dome(o, m, 17, 24, 3) + H * lo, WING, 41, cuts=[(E * lo, 2.3)] + tri(o, [(1, 10, .1), (17, 18, .5)], 6.2) + [(o.groove('M30 40 L18 48 L22 60 L8 70 L10 84', 2.1, 1.), 4.6)], planes=.8)
def tuft(o, L, seed): quills(o, L, STONE, light=UL, seed=seed)
def socket(o, x, y, r=22): return -7 * np.exp(-2.4 * (((o.gx - x) / r) ** 2 + ((o.gy - y) / (r * .92)) ** 2)) + 3 * np.exp(-((np.hypot(o.gx - x, (o.gy - y) * 1.06) - r) / 4) ** 2)
def rays(o, x, y, n=11, r=23): return [(o.groove(f'M{x + math.cos(a) * r:.1f} {y + math.sin(a) * r:.1f} L{x + math.cos(a) * (r + 7):.1f} {y + math.sin(a) * (r + 7):.1f}', 1.5, .3), 2) for a in np.linspace(0, TAU, n, False) + .2]
def beak(o, d, cuts, seed=19): b = o.mask(d, .5); shadow(o, b, 2, 4, 2.6, .6); carve(o, b, dome(o, b, 17, 13, 1.6), OCHRE, seed, cuts=[(o.groove(q, w, .3), z) for q, w, z in cuts], planes=.6, line=1.15, grain=1.2)
@part('headFront', -66, -80, 132, 136)
def _(o):
    tuft(o, [(-22, -34, -.42, 34, 20), (22, -34, .42, 34, 20), (0, -34, 0, 40, 20)], 91); m = o.mask('M0 -50 C36 -50 57 -26 56 6 C55 34 32 50 0 50 C-32 50 -55 34 -56 6 C-57 -26 -36 -50 0 -50 Z', .9, [(52, -26, 6), (-54, 20, 5)]); H, E = feathers(o, m, [(x, y, 9.5, -x * .01) for x, y in ((-12, 44), (12, 44), (-30, 38), (30, 38), (-44, 24), (44, 24), (-22, 30), (22, 30))], 13, .3); E *= smooth(18, 26, o.gy)
    carve(o, m, dome(o, m, 27, 40, 3) + H * smooth(18, 26, o.gy) + socket(o, -25, -3) + socket(o, 25, -3) + 5 * o.bump(0, -20, 12, 16), STONE, 13, cuts=[(E, 2.2)] + rays(o, -25, -3) + rays(o, 25, -3) + [(o.groove('M0 -46 L0 -26 M-9 -42 L-5 -30 M9 -42 L5 -30', 1.7, .4), 2.4), (o.groove('M48 -14 L38 -24 L42 -36 L32 -42', 1.9, .9), 4.4)], planes=.7, line=1.1)
    for d in (-1, 1): b = o.mask(f'M{d * 7} -13 C{d * 14} -25 {d * 34} -29 {d * 51} -17 C{d * 47} -9 {d * 40} -14 {d * 27} -13.5 C{d * 18} -13 {d * 12} -8 {d * 7} -13 Z', .5); shadow(o, b, .5, 3, 2.2, .6); carve(o, b, dome(o, b, 9, 9, 1.4), STONE, 31, cuts=[(o.groove(f'M{d * 20} -23 L{d * 18} -16 M{d * 32} -23.5 L{d * 31} -17', 1.3, .4), 2)], planes=.4, line=1.1)
    beak(o, 'M-22 2 C-17 -15 17 -15 22 2 C25 17 17 27 9 35 C6 41 3 47 0 51 C-3 47 -6 41 -9 35 C-17 27 -25 17 -22 2 Z', [('M-20 16 C-12 29 -5 25 0 23 C5 25 12 29 20 16', 2.3, 3.8), ('M-8 2 L-5 8 M8 2 L5 8', 2.8, 4.4), ('M5 38 L10 31', 1.3, 2.4), ('M13 -6 L9 -1 L12 4', 1.3, 2.4)])
def eye(k):
    @part(f'eye{k}', -22, -22, 44, 44)
    def _(o):
        if not k: m = o.mask('M-18 0 C-16 -19 16 -19 18 0 C14 15 -14 15 -18 0 Z', .4); shadow(o, m, 1, 2.4, 2, .6); carve(o, m, dome(o, m, 11, 14, 1.4), PALE, 29, cuts=[(o.groove('M-11 -7 Q0 -13 12 -6', 1.2, .3), 1.8)], planes=.3, line=.9, grain=.8); paint(o, o.groove('M-18 .5 Q0 19 18 .5', 4.6, .2), INK); return
        shadow(o, smooth(20, 18.6, np.hypot(o.gx, o.gy)), .6, 1.6, 1.4, .5); eyeball(o, 0, 0, 14, 14, 3.6); F.FN and paint(o, smooth(1.05, .94, np.hypot(o.gx / 6.8, (o.gy - 1) / 7.6)), (18, 15, 15)); paint(o, smooth(1.2, .8, np.hypot(o.gx + 3, o.gy + 3) / 2.3), (255, 252, 240)); paint(o, smooth(1.2, .6, np.hypot(o.gx - 3, o.gy - 5) / 1.5), (214, 176, 104), .7)
        if k == 1: up = smooth(18.4, 17.4, np.hypot(o.gx, o.gy)) * smooth(1.2, .2, o.gy + abs(1) * 0); shadow(o, up, 0, 3, 1.5, .5); carve(o, up, dome(o, up, 9, 11, 1.2), PALE, 29, planes=.3, line=1., grain=.8); paint(o, o.groove('M-18 1 L18 1', 4., .1, taper=False), INK)
for k in range(3): eye(k)
@part('mossHead', -56, -60, 90, 54)
def _(o): hang(o, [(-52, -12), (-46, -28), (-34, -40), (-18, -48), (0, -51), (18, -49), (28, -44)], 78, .6, .95, 2)
@part('mossShoulder', -46, -18, 92, 66)
def _(o): hang(o, [(-41, 11), (-24, -2), (0, -7), (22, -1), (41, 14)], 93, .8, .95, 2)
@part('tail', -176, -152, 110, 116)
def _(o): quills(o, [(-78, -100 + i * 4, t, 86 - i * 3, 29) for i, t in ((3, -1.98), (2, -1.84), (1, -1.7), (0, -1.56))], WING, light=UL, seed=19)
@part('body', -112, -232, 222, 190)
def _(o):
    m = o.mask('M-104 -112 C-98 -166 -48 -206 16 -218 C66 -226 104 -196 104 -146 C104 -92 60 -52 0 -50 C-54 -48 -98 -72 -104 -112 Z', 1., [(-60, -56, 9), (100, -106, 8), (-92, -148, 6)]); rows = []
    for r in range(6, -1, -1):
        for i in range(8): x = 94 - i * 21 - (r % 2) * 10; y = -166 + r * 17; ((x + 4) / 104) ** 2 + ((y + 134) / 84) ** 2 < .86 and rows.append((x, y, 12.5, .22 - r * .02))
    H, E = feathers(o, m, rows, 17, .5); lo = smooth(-172, -160, o.gy + (o.gx - 104) * -.13) * smooth(-86, -50, o.gx); H *= lo; E *= lo
    carve(o, m, dome(o, m, 40, 66, 5) + H, STONE, 17, cuts=[(E, 2.4), (o.groove('M22 -214 Q64 -186 100 -186', 2.1, .5, False), 3), (o.groove('M6 -210 Q54 -168 104 -166', 2.1, .5, False), 3)] + tri(o, [(34, -196, .55), (56, -184, .38), (80, -178, .14)], 6.3) + [(o.groove('M-70 -66 L-54 -80 L-60 -94 L-42 -106 L-44 -120', 2.4, 1.1), 5), (o.groove('M-54 -80 L-40 -78', 1.5, .6), 3.4), (o.groove('M-96 -112 L-80 -118 L-74 -108', 1.7, .7), 3.8)], planes=.8, line=1.1); hang(o, [(-94, -138), (-80, -160), (-62, -177), (-40, -192), (-20, -203)], 85, .7, .8)
@part('headSide', -62, -86, 134, 142)
def _(o):
    tuft(o, [(-26, -30, -.86, 36, 20), (-12, -30, -.46, 40, 20), (6, -30, -.06, 38, 20)], 95); beak(o, 'M30 -20 C50 -28 71 -14 71 6 C71 18 67 27 60 33 C60 24 56 20 49 20 L31 25 Z', [('M35 10 Q50 4 62 15', 2.2, 3.6), ('M47 -7 L52 -8', 2.4, 4), ('M58 -10 L62 -4', 1.2, 2.4)]); m = o.mask('M-2 -50 C30 -50 50 -28 49 2 C48 32 26 50 -6 50 C-36 50 -54 30 -54 2 C-54 -28 -32 -50 -2 -50 Z', .9, [(-52, -14, 6), (30, 42, 5)]); shadow(o, m, 3, 2, 2.4, .5); H, E = feathers(o, m, [(x, y, 10, .1) for x, y in ((-28, 40), (-10, 44), (8, 43), (-40, 26), (-22, 28), (-3, 31), (16, 32), (-46, 10), (-30, 13), (-14, 17))], 13, .35)
    carve(o, m, dome(o, m, 27, 40, 3) + H + socket(o, 17, -7), STONE, 13, cuts=[(E, 2.2)] + rays(o, 17, -7, 12) + [(o.groove('M-40 -28 L-28 -20 L-32 -8 L-22 -2', 1.9, .9), 4.4)], planes=.7, line=1.1)
# half turned, to the right: what stands between her front and her side as she turns
@part('breastTurn', -112, -268, 224, 230)
def _(o):
    m = o.mask('M8 -260 C62 -262 102 -214 102 -146 C102 -90 62 -50 6 -48 C-50 -46 -96 -78 -102 -122 C-108 -172 -72 -236 -34 -252 C-20 -258 -8 -260 8 -260 Z', 1., [(-101, -106, 9), (66, -66, 9), (102, -150, 6), (-84, -214, 5)]); rows = []
    for r in range(6, -1, -1):
        y = -166 + r * 18
        for i in range(-6, 5):
            a = (i + (r % 2) * .5) * .27; x = 26 + 92 * math.sin(a) * (1 if a > 0 else 1.32); e = 1 - ((y + 146) / 104) ** 2
            if e > 0 and abs(x - 2) < 97 * math.sqrt(e) - 5 and abs(a) < 1.45: rows.append((x, y - abs(a) * 9, 13 * max(.62, math.cos(a * .8)), -a * .3))
    H, E = feathers(o, m, rows, 3, .42); lo = smooth(-186, -172, o.gy + ((o.gx - 26) / 90) ** 2 * 18); H *= lo; E *= lo
    cuts = [(E, 2.4), (o.groove('M-84 -204 Q34 -172 95 -214', 2.1, .5, False), 3), (o.groove('M-96 -178 Q32 -146 99 -190', 2.1, .5, False), 3)] + tri(o, [(x, y, t) for x, y, t in ((-68, -183, .1), (-40, -178, .08), (-10, -174, .04), (48, -178, -.1), (72, -186, -.26), (88, -195, -.4))], 6.5) + [(o.groove('M74 -108 L62 -94 L67 -80 L52 -68', 2.4, 1.1), 5), (o.groove('M62 -94 L48 -93', 1.5, .6), 3.4), (o.groove('M-70 -72 L-58 -86 L-64 -100 L-50 -110', 2.2, 1.), 4.6)]
    carve(o, m, dome(o, m, 42, 74, 5) + H, STONE, 3, cuts=cuts, planes=.8, line=1.1); hang(o, [(-40, -70), (-24, -63), (-8, -60)], 83, .5, .7, 1); hang(o, [(-94, -186), (-82, -210), (-64, -230), (-44, -244), (-24, -250)], 85, .7, .8)
@part('headTurn', -66, -86, 140, 144)
def _(o):
    tuft(o, [(-26, -34, -.6, 35, 20), (16, -34, .2, 35, 20), (-6, -34, -.2, 40, 20)], 93); m = o.mask('M0 -50 C35 -50 55 -27 54 5 C53 33 31 50 -2 50 C-34 50 -56 33 -56 5 C-56 -27 -35 -50 0 -50 Z', .9, [(-54, -20, 6), (40, 36, 5)]); H, E = feathers(o, m, [(x, y, 9.5, -x * .008) for x, y in ((-18, 44), (4, 45), (-36, 36), (-50, 20), (-30, 28), (-8, 32), (-42, 6))], 13, .3); E *= smooth(4, 12, o.gy + (o.gx + 40) * .1)
    carve(o, m, dome(o, m, 27, 40, 3) + H * smooth(4, 12, o.gy + (o.gx + 40) * .1) + socket(o, -5, -4) + socket(o, 39, -5, 17), STONE, 13, cuts=[(E, 2.2)] + rays(o, -5, -4)[3:9] + [(o.groove('M22 -46 L20 -28 M10 -45 L10 -31 M32 -41 L29 -29', 1.7, .4), 2.4), (o.groove('M-44 -26 L-32 -20 L-36 -8 L-27 -3', 1.9, .9), 4.4)], planes=.7, line=1.1)
    for p, z in (('M16 -14 C6 -27 -16 -31 -34 -19 C-30 -10 -20 -15 -6 -14.5 C6 -14 11 -9 16 -14 Z', 0), ('M26 -14 C31 -26 42 -28 52 -18 C50 -11 44 -15 37 -14 C32 -13 29 -10 26 -14 Z', 0)): b = o.mask(p, .5); shadow(o, b, .5, 3, 2.2, .6); carve(o, b, dome(o, b, 9, 9, 1.4), STONE, 31, planes=.4, line=1.1)
    beak(o, 'M4 3 C8 -13 36 -15 44 0 C50 13 45 26 38 35 C36 42 35 47 33 51 C29 47 25 41 21 35 C12 28 2 17 4 3 Z', [('M6 16 C14 28 22 25 28 23 C34 24 39 27 45 15', 2.3, 3.8), ('M20 1 L22 7 M34 0 L32 6', 2.8, 4.4), ('M36 38 L41 30', 1.3, 2.4)])
@part('post', -36, -126, 72, 132)
def _(o):
    G = o.groove; m = o.mask('M-21 -106 L21 -106 L24.5 -50 L27 1 L-27 1 L-24 -54 Z', .8, [(25, -30, 5), (-26, -4, 5)]); g = 'M-13 -26 L-13 -8 L13 -8 L13 -26 L-5 -26 L-5 -16 L5 -16'; carve(o, m, dome(o, m, 13, 15, 2), (122, 118, 106), 47, cuts=[(G('M-23 -72 L24 -70', 2., .4, False), 3.6), (G('M-26 -32 L26 -33', 2., .4, False), 3.6), (G(g, 2.1, .2, False), 3), (G('M15 -104 L8 -91 L14 -81 L7 -71', 1.9, .8), 4.4)] + tri(o, [(0, -51, 0)], 9.5, 2.2), planes=.7, line=1.1, grain=1.4)
    paint(o, m * smooth(-91, -103, o.gy), (26, 24, 24), .45); c = o.mask('M-31 -120 L30 -121 L33 -105 L-33 -104 Z', .5, [(31, -118, 4)]); shadow(o, c, .5, 3, 2, .5); carve(o, c, dome(o, c, 7, 7, 1.2), STONE, 53, planes=.4, line=1.1); paint(o, c * smooth(-115, -118, o.gy), (214, 207, 186), .55); hang(o, [(-33, -117), (-16, -121.5), (6, -121.5), (18, -120)], 21, .62, .9, 1.5); hang(o, [(-26, -4), (-14, -2), (-4, -1)], 23, .4, .4, 2)
if __name__ == '__main__': F.run()
