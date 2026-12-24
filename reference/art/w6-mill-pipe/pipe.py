"""6-7's WATER PIPE: the mill's own old bamboo, bound at its joints, split where you see the water (ART-W6, 12-23): PARTS=<dir> python3 pipe.py [name ...]
`h0` `h1` `h2` a length lying down, 120 long from (0, 0), its middle on y 0, 32 thick; `v0` `v1` `v2` the same standing. A split is a hole in the picture: `inH`/`inV` lies behind it, `waterH`/`waterV` runs between the two
(120 long, end to end without a seam), `litH*`/`litV*` is the water's light on the bamboo. `ul` `ur` `dr` `dl` the elbow, (0, 0) the corner, named by its two arms; `mouthU` `mouthR` the open end; `hopper` where the wheel's
water comes in, (0, 0) the pipe's first point; `head` the first of the water; `well` it comes up out of the end"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-paint'))
import faces as F
from faces import *
F.FN.clear(); part = F.part
CANE, INKC, DARKIN = (128, 118, 90), (33, 27, 25), (30, 26, 28)
KW = dict(dark=(44, 40, 44), lit=(1.34, 1.3, 1.16), light=(-.42, -.76, .55))
def sw(d, v):
    """a path along x, or the same standing up"""
    return d if not v else re.sub(r'(-?[\d.]+)[ ,]+(-?[\d.]+)', lambda m: f'{m[2]} {m[1]}', d)
def ink(o, w=1.7): U = o.a.copy(); e = nd.distance_transform_edt(U < .5) / S; k = smooth(w + .25, w - .3, e + .3 * o.noise(12, 5)) * (1 - U); o.rgb = np.where(o.a[..., None] > .01, o.rgb * o.a[..., None] + np.array(INKC, float) * (1 - o.a[..., None]), np.array(INKC, float)); o.a = np.clip(np.maximum(U, k), 0, 1)
def cane(o, d, seed, v, cuts=(), t=1.): m = o.mask(d, .25); carve(o, m, dome(o, m, 11, 14, 1.), tuple(c * t for c in CANE), seed, planes=0, line=0, grain=.7, edge=3., soft=.9, cuts=cuts, **KW); return m
def streaks(o, m, v, seed, n=9, L=120):
    r = np.random.default_rng(seed)
    for _ in range(n): x, y, l = r.uniform(12, L - 20), r.uniform(-12, 12), r.uniform(14, 40); paint(o, o.groove(sw(f'M{x:.1f} {y:.1f} L{x + l:.1f} {y + r.uniform(-.6, .6):.1f}', v), r.uniform(.6, 1.2), .15) * m, r.choice(np.array([(70, 62, 48), (176, 166, 128)]), axis=0), r.uniform(.25, .5))
def knot(o, x, v, seed, bound):
    """a joint of the cane: thicker, two rings; bound with cord where the mill's people mended it"""
    m = cane(o, sw(f'M{x - 6} -15 C{x - 4} -17.6 {x + 4} -17.6 {x + 6} -15 L{x + 6} 15 C{x + 4} 17.6 {x - 4} 17.6 {x - 6} 15 Z', v), seed, v, t=1.1)
    for q in (x - 5.6, x, x + 5.6): paint(o, o.groove(sw(f'M{q} -16.4 L{q} 16.4', v), 1.5, .2, False) * o.a, (46, 38, 32), .8)
    if bound:
        for i in range(5):
            q = x + 9 + i * 4.4; c = o.mask(sw(f'M{q - 1.9} -17 C{q} -18.6 {q + 1.4} -18.4 {q + 2.6} -16.8 L{q + 1.6} 16.8 C{q} 18.6 {q - 1.8} 18.4 {q - 2.8} 17 Z', v), .1); shadow(o, c, .8, .8, .8, .4); carve(o, c, dome(o, c, 3, 2.4, 1.), (150, 128, 92), seed + 3 + i, planes=0, line=.9, grain=.9, edge=1.2, soft=.4, **KW)
SPLIT = [(30, 108), (40, 96), None]
def length(o, k, v):
    m = cane(o, sw('M-40 -14.6 L160 -14.6 L160 14.6 L-40 14.6 Z', v), 21 + k, v); streaks(o, m, v, 31 + k); sp = SPLIT[k]
    if sp:
        a, b = sp; y0, y1 = -7.4, 5.6; d = f'M{a} -1 L{a + 9} {y0 + 1} L{a + 24} {y0} L{(a + b) / 2} {y0 + .9} L{b - 16} {y0 - .2} L{b - 6} {y0 + 2} L{b} 0 L{b - 9} {y1 - 1.4} L{b - 22} {y1} L{(a + b) / 2 - 4} {y1 - 1} L{a + 14} {y1 + .3} Z'; h = o.mask(sw(d, v), .3); big = np.clip(cv2.GaussianBlur(h, (0, 0), 1.1 * S) * 2.4, 0, 1)
        paint(o, np.clip(big - h, 0, 1), INKC, .92); lip = np.clip(nd.shift(big, ((1.6 * S, 0) if not v else (0, 1.6 * S)), order=1) - big, 0, 1); paint(o, lip * m, (214, 200, 158), .75); [paint(o, o.groove(sw(q, v), 1.3, .3) * m, INKC, .8) for q in (f'M{a + 1} -1 L{a - 13} -3', f'M{b - 1} 0 L{b + 9} 1.6')]; o.a = o.a * (1 - h)
    else: paint(o, o.groove(sw('M44 -5 L62 -2 L70 -6 L92 -3', v), 1.5, .4) * m, INKC, .85)
    q = o.a.copy(); knot(o, 9, v, 41 + k, k != 1); solid = np.maximum(q, 0)
    # (its two long edges in ink, never round the split)
    e = np.abs(o.gy if not v else o.gx); w = 14.6 + 2.6 * np.exp(-((((o.gx if not v else o.gy) - 9) / 6.4) ** 2)) + (3 * smooth(13, 17, o.gx if not v else o.gy) * smooth(32, 28, o.gx if not v else o.gy) if k != 1 else 0); n = .35 * o.noise(10, 51 + k); i = smooth(w + 1.9 + n, w + 1.4 + n, e) * smooth(w - .5, w + .1, e); paint(o, i, INKC)
    if k == 0: hang(o, [(15, 15), (24, 16), (33, 14)] if not v else [(-15, 20), (-9, 24), (-3, 26)], 61, .42, .8, 1.)
    if k == 2: hang(o, [(1, -13), (9, -15), (18, -14), (26, -13)] if not v else [(-13, 10), (-4, 14), (6, 16)], 63, .42, .5, 2.)
for k in range(3): part(f'h{k}', 0, -24, 120, 52)(lambda o, k=k: length(o, k, False)); part(f'v{k}', -24, 0, 52, 120)(lambda o, k=k: length(o, k, True))
part('inH', 0, -10, 120, 20)(lambda o: o.over(lerp(np.array((22, 19, 22.)), np.array((66, 56, 46.)), smooth(-2, 8, o.gy)[..., None]) * np.ones_like(o.rgb), np.ones_like(o.a))); part('inV', -10, 0, 20, 120)(lambda o: o.over(lerp(np.array((22, 19, 22.)), np.array((66, 56, 46.)), smooth(-2, 8, o.gx)[..., None]) * np.ones_like(o.rgb), np.ones_like(o.a)))
def water(o, v):
    """old water, alive: teal, long pale threads that go by; one length ends as the next begins"""
    a, b = (o.gx, o.gy) if not v else (o.gy, o.gx); u = a / 120 * TAU; f = lambda k, p, y: np.exp(-((b - y - 1.3 * np.sin(u * k + p)) / .95) ** 2); c = lerp(np.array((128, 224, 206.)), np.array((44, 138, 146.)), smooth(-6, 6, b + 1.2 * np.sin(u * 2))[..., None]); o.over(c, np.ones_like(o.a))
    for k, p, y, h in ((1, 0, -4.4, .9), (2, 1.4, -.6, .7), (1, 3.2, 2.6, .8), (3, .6, 5, .5)): paint(o, f(k, p, y) * (.35 + .65 * smooth(-.4, .7, np.sin(u * (k + 1) + p * 2))), (232, 255, 244), h)
part('waterH', 0, -9, 120, 18)(lambda o: water(o, False)); part('waterV', -9, 0, 18, 120)(lambda o: water(o, True))
def lit(o, k, v): a, b = (o.gx, o.gy) if not v else (o.gy, o.gx); s, e = SPLIT[k]; d = np.hypot(np.maximum(0, np.maximum(s + 12 - a, a - e + 12)), np.maximum(0, np.abs(b + 1) - 5)); paint(o, np.exp(-(d / 13) ** 2), (150, 246, 222), .42)
for k in (0, 1): part(f'litH{k}', 0, -34, 120, 68)(lambda o, k=k: lit(o, k, False)); part(f'litV{k}', -34, 0, 68, 120)(lambda o, k=k: lit(o, k, True))
def elbow(o, sx, sy, seed):
    """a crook of old wood that the canes are stuck into, a collar at each end; arms towards sx (right 1, left -1) and sy (down 1, up -1)"""
    R = lambda d: re.sub(r'(-?[\d.]+)[ ,]+(-?[\d.]+)', lambda m: f'{float(m[1]) * sx:.2f} {float(m[2]) * sy:.2f}', d); m = cane(o, R('M34 -17 L10 -17.6 C-9 -17.4 -17.4 -9 -17.6 10 L-17 34 L17 34 L17.4 22 C17.6 19 19 17.6 22 17.4 L34 17 Z'), seed, False, [(o.groove(R('M30 -6 C10 -8 -5 4 -6 30'), 1.4, .4), 2.4), (o.groove(R('M28 5 C16 5 7 14 6 28'), 1.2, .4), 2.)], .9)
    for d in ('M27 -20 L37 -19.4 L37 19.4 L27 20 Z', 'M-20 27 L-19.4 37 L19.4 37 L20 27 Z'): c = o.mask(R(d), .25); shadow(o, c, .6, 1.4, 1., .5); carve(o, c, dome(o, c, 4, 5, 1.), (112, 104, 82), seed + 5, planes=.2, line=1.1, grain=1.2, edge=2., soft=.5, **KW)
    ink(o); y = -17 if sy > 0 else -14; hang(o, sorted([(-15 * sx, y + 5), (-6 * sx, y), (6 * sx, y - 1), (17 * sx, y - 1)]) if sy > 0 else sorted([(-12 * sx, 14), (0, 16), (12 * sx, 16)]), 80 + seed % 2, .5, .6, 2. if sy > 0 else 1.)
for n, sx, sy in (('ul', -1, -1), ('ur', 1, -1), ('dr', 1, 1), ('dl', -1, 1)): part(n, -46, -46, 92, 92)(lambda o, sx=sx, sy=sy: elbow(o, sx, sy, 71 + sx + 3 * sy))
@part('mouthU', -28, -18, 56, 42)
def _(o):
    cane(o, 'M-15 0 L15 0 L14.6 22 L-14.6 22 Z', 91, True); c = o.mask('M-18.6 -2 C-19 4 -18.6 9 -17 11 L17 11 C18.6 9 19 4 18.6 -2 Z', .2); carve(o, c, dome(o, c, 5, 6, 1.), (124, 112, 84), 93, planes=.2, line=1.1, grain=1.1, edge=2., soft=.5, **KW); e = o.mask([[(math.cos(t) * 18.6, -2 + math.sin(t) * 5.6) for t in np.linspace(0, TAU, 40, False)]]); i = o.mask([[(math.cos(t) * 13.6, -2 + math.sin(t) * 3.6) for t in np.linspace(0, TAU, 40, False)]]); o.over(np.array((186, 172, 130.)) * np.ones_like(o.rgb), e); o.over(np.array(DARKIN, float) * np.ones_like(o.rgb), i); ink(o)
@part('mouthR', -24, -28, 42, 56)
def _(o):
    cane(o, 'M-22 -14.6 L0 -15 L0 15 L-22 14.6 Z', 95, False); c = o.mask('M2 -18.6 C-4 -19 -9 -18.6 -11 -17 L-11 17 C-9 18.6 -4 19 2 18.6 Z', .2); carve(o, c, dome(o, c, 5, 6, 1.), (124, 112, 84), 97, planes=.2, line=1.1, grain=1.1, edge=2., soft=.5, **KW); e = o.mask([[(2 + math.cos(t) * 5.6, math.sin(t) * 18.6) for t in np.linspace(0, TAU, 40, False)]]); i = o.mask([[(2 + math.cos(t) * 3.6, math.sin(t) * 13.6) for t in np.linspace(0, TAU, 40, False)]]); o.over(np.array((186, 172, 130.)) * np.ones_like(o.rgb), e); o.over(np.array(DARKIN, float) * np.ones_like(o.rgb), i); ink(o)
@part('hopper', -36, -40, 72, 66)
def _(o):
    """a box of four old boards, wide above, narrow below: the wheel throws its water into it"""
    m = o.mask('M-30 -30 L30 -30 L18 14 L-18 14 Z', .4, [(29, -14, 3)]); carve(o, m, dome(o, m, 7, 9, 1.), (118, 108, 86), 101, planes=.3, line=0, grain=1.5, edge=2.6, soft=.7, cuts=[(o.groove('M-26 -16 L26 -16', 1.7, .3, False), 3.4), (o.groove('M-22 -1 L22 -1', 1.7, .3, False), 3.4)], **KW); r = o.mask('M-33 -34 L33 -34 L32 -26 L-32 -26 Z', .3); shadow(o, r, 0, 2.4, 1.4, .5); carve(o, r, dome(o, r, 4, 4, 1.), (146, 134, 104), 103, planes=.2, line=1.1, grain=1.3, edge=2., soft=.5, **KW)
    [paint(o, o.mask([[(x + math.cos(t) * 1.7, y + math.sin(t) * 1.7) for t in np.linspace(0, TAU, 14, False)]]), INKC, .9) for x, y in ((-25, -23), (25, -23), (-18, 6), (18, 6))]; ink(o); hang(o, [(8, -28), (18, -27), (29, -27)], 105, .42, .8, 1.)
part('head', -24, -24, 48, 48)(lambda o: (paint(o, np.exp(-(np.hypot(o.gx, o.gy) / 13) ** 2), (150, 246, 222), .7), paint(o, smooth(8.4, 5.6, np.hypot(o.gx, o.gy) + o.noise(3, 7) * .8), (226, 255, 246), .95)))
part('well', -24, -16, 48, 26)(lambda o: (paint(o, np.exp(-((o.gx / 16) ** 2 + (o.gy / 9) ** 2)), (150, 246, 222), .5), [o.over(np.array(c, float) * np.ones_like(o.rgb), o.mask([[(math.cos(t) * rx, 1 + math.sin(t) * (ry if math.sin(t) > 0 else ry * 2.2)) for t in np.linspace(0, TAU, 40, False)]], .3)) for c, rx, ry in (((52, 150, 152), 13.2, 3.4), ((140, 230, 212), 10.4, 2.7), ((236, 255, 246), 5.6, 1.5))]))
def night(f):
    # (6-7 is before dawn: the wood of its mill is cool and grey)
    def g(o): f(o); l = o.rgb.mean(-1, keepdims=True); o.rgb = (o.rgb * .9 + l * .1) * np.array((.93, .90, .90))
    return g
for n in list(F.FN):
    if n[:2] not in ('in', 'wa', 'li', 'he', 'we'): F.FN[n] = (night(F.FN[n][0]), F.FN[n][1])
if __name__ == '__main__': F.run()
