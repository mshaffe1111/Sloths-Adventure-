"""6-8's PAPER BIRD: a heron folded out of thick white paper (ART-W6, 12-23): PARTS=<dir> python3 bird.py [name ...]   Every facet has its own light, a crease beside it, the page's grain; the brush runs round
the whole of it. It looks right. `body` (0, 0) the middle of its back, 120 wide, flat from -60 to 48; `wing` and `wingFar` (0, 0) the shoulder, pointing back, the fan open; `shut` the wing laid along its side;
`neckA` (0, 0) its root, `neckB` the joint, both 36 long, pointing right; `head` (0, 0) where the neck ends; `thigh` (0, 0) the hip, 34 long, pointing down; `shank` the knee, 34 long, its foot on it; `stroke` the brush's stroke it stands on"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-paint'))
import faces as F
from faces import *
F.FN.clear(); part = F.part
LIT, MID, SHADE, DEEP, INKC = (255, 252, 243), (230, 225, 215), (194, 190, 190), (152, 148, 158), (36, 34, 43)
def P(d): return 'M' + ' L'.join(f'{x} {y}' for x, y in d) + ' Z'
def grain(o, seed): r = np.random.default_rng(seed); f = sum(o.groove(f'M{r.uniform(o.x, o.x + o.w):.1f} {r.uniform(o.y, o.y + o.h):.1f} q{r.uniform(-4, 4):.1f} {r.uniform(-3, 3):.1f} {r.uniform(-7, 7):.1f} {r.uniform(-5, 5):.1f}', .5, .3) for _ in range(int(o.w * o.h / 260))); return 1 + .022 * np.clip(o.noise(1.2, seed), -1.5, 1.5) + .02 * np.clip(o.noise(9, seed + 1), -1, 1) - .05 * np.clip(f, 0, 1)
def fold(o, facets, seed=1, line=1.5, under=1.1, shades=()):
    """facets, back to front: (points, colour at its first corner, colour at its far end[, 'over': it lies ON what is before it, with a shadow])"""
    U = np.zeros_like(o.a); g = grain(o, seed); E = np.zeros_like(o.a)
    for pts, a, b, *over in facets:
        m = o.mask(P(pts), .12); p = np.array(pts, float); d = p[1:].mean(0) - p[0]; L = max(1., (np.abs((p - p[0]) @ d)).max() / np.hypot(*d)); n = d / np.hypot(*d); u = smooth(0, 1, np.clip(((o.gx - p[0, 0]) * n[0] + (o.gy - p[0, 1]) * n[1]) / L, 0, 1))
        if over: shadow(o, m, 1.2, 2.6, 1.8, .42)
        q = cv2.GaussianBlur(m, (0, 0), .8 * S); rim = np.clip(m - nd.shift(q, (1.1 * S, .8 * S), order=1), 0, 1) * m  # (the edge of thick paper, towards the light)
        c = lerp(np.array(a, float), np.array(b, float), u[..., None]) * g[..., None]; o.over(np.clip(c, 0, 255), m); paint(o, rim * .8, (255, 254, 248), .75)
        e = np.clip(cv2.dilate(m, np.ones((3, 3))) - cv2.erode(m, np.ones((3, 3))), 0, 1); E = np.maximum(E * (1 - m), cv2.GaussianBlur(e, (0, 0), .28 * S) * (1. if over else .72)); U = np.maximum(U, m)
    paint(o, np.clip(E * 1.3, 0, 1) * U, (74, 68, 78), .75)
    for d, w, a in shades: paint(o, o.groove(d, w, .1) * U, (120, 114, 120), a)
    w = line * (1 + .28 * np.clip(o.noise(11, seed + 7), -1, 1)); ins = nd.distance_transform_edt(U < .5) / S; low = nd.shift(U, (under * S, 0), order=1); far = np.minimum(ins, nd.distance_transform_edt(low < .5) / S + .15); ink = smooth(w + .28, w - .28, far) * (1 - U)
    k = ink + o.a * (1 - ink); base = o.rgb.copy(); o.rgb = np.where(o.a[..., None] > .01, base * o.a[..., None] + np.array(INKC, float) * (1 - o.a[..., None]), np.array(INKC, float)); o.a = np.clip(np.maximum(o.a, ink), 0, 1)
@part('body', -104, -8, 170, 54)
def _(o):
    fold(o, [  # the tail, three pleats; the side; the belly; the breast; the back he stands on, its edge turned down over the side
        ([(-52, 5), (-97, 24), (-72, 24)], SHADE, DEEP), ([(-54, 3), (-99, 15), (-76, 19)], MID, SHADE), ([(-58, 0), (-96, 5), (-70, 13), (-40, 15)], LIT, MID),
        ([(-44, 14), (-14, 36), (16, 38), (4, 14)], SHADE, DEEP), ([(4, 14), (16, 38), (40, 24), (50, 9)], MID, DEEP), ([(-62, 0), (-46, 15), (-4, 17), (50, 11), (52, 2)], MID, SHADE), ([(28, 1), (52, 1), (58, 6), (44, 26), (32, 17)], LIT, MID),
        ([(-62, 0), (52, 0), (44, 6.4), (0, 8), (-48, 6.4)], LIT, LIT, 'over')], 21, 1.7, 1.6, [('M-40 17 L10 32', 1., .5), ('M18 3 L38 23', .9, .4)])
def wing(o, far):
    tips = [(-116, -6), (-114, 13), (-103, 28), (-88, 40), (-70, 48), (-51, 51), (-33, 47), (-17, 37)]; N = len(tips); f = [([(2, -5), (-52, -15), (-116, -6), (-60, -3)], MID if far else LIT, SHADE if far else MID)]; root = [(-1 - i * .6, -3 + i * 1.3) for i in range(N)]
    for i in range(N - 1):
        a, b = tips[i], tips[i + 1]; mid = ((a[0] + b[0]) / 2 * .93, (a[1] + b[1]) / 2 * .93); lo, hi = ((SHADE, DEEP), (MID, SHADE)) if far else ((MID, SHADE), (LIT, MID)); f += [([root[i], a, mid], *hi), ([root[i], mid, b, root[i + 1]], *lo)]
    fold(o, f + [([(6, -7), (-30, -13), (-58, -10), (-26, 3), (0, 9), (9, 2)], (MID if far else LIT), (SHADE if far else MID), 'over')], 41 if far else 31, 1.6, .9)
part('wing', -122, -22, 138, 82)(lambda o: wing(o, False)); part('wingFar', -122, -22, 138, 82)(lambda o: wing(o, True))
@part('shut', -84, -8, 100, 34)
def _(o): fold(o, [([(4, 4), (-76, 13), (-46, 20), (-8, 17)], SHADE, DEEP), ([(6, 0), (-79, 7), (-52, 14), (-4, 14)], MID, SHADE), ([(8, -3), (-72, 1), (-44, 8), (2, 10), (11, 4)], LIT, MID, 'over')], 51, 1.3, .8)
part('neckA', -8, -12, 54, 26)(lambda o: fold(o, [([(-3, 1), (2, 9), (38, 4.6), (37, 0)], MID, SHADE), ([(-3, 1), (-1, -8), (36, -4.4), (38, .6)], LIT, MID)], 61, 1.5, .8))
part('neckB', -8, -12, 54, 26)(lambda o: fold(o, [([(-3, .4), (1, 5), (37, 3.6), (37, 0)], MID, SHADE), ([(-3, .4), (0, -4.6), (36, -3.4), (37, .4)], LIT, MID)], 63, 1.5, .8))
@part('head', -34, -20, 84, 34)
def _(o):
    fold(o, [([(-4, -5), (-29, -13), (-7, 0)], SHADE, DEEP), ([(-2, -8), (-25, -17), (-5, -2)], MID, SHADE), ([(8, 2), (43, 3.4), (10, 6)], SHADE, DEEP), ([(8, -5), (43, 3), (9, 2.4)], MID, SHADE),
        ([(-7, 1), (-4, -9), (6, -11), (13, -4), (11, 5), (0, 7)], LIT, MID), ([(-7, 1), (0, 7), (11, 5), (4, 0)], SHADE, MID)], 71, 1.5, .8)
    paint(o, o.mask([[(4.6 + math.cos(t) * 1.9, -4.4 + math.sin(t) * 2.1) for t in np.linspace(0, TAU, 24, False)]]), INKC); paint(o, o.mask([[(4. + math.cos(t) * .6, -5.1 + math.sin(t) * .6) for t in np.linspace(0, TAU, 12, False)]]), (255, 255, 250))
part('thigh', -10, -6, 20, 48)(lambda o: fold(o, [([(0, -3), (5, -2), (2.9, 35), (0, 36)], SHADE, SHADE), ([(-5, -2), (0, -3), (0, 36), (-2.7, 35)], LIT, MID)], 81, 1.4, .5))
part('shank', -14, -6, 38, 48)(lambda o: fold(o, [([(-9, 34.6), (0, 29), (5, 32), (18, 34.6)], MID, SHADE), ([(0, -3.4), (3.4, -1), (2.5, 33), (0, 33.4)], SHADE, SHADE), ([(-3.4, -1), (0, -3.4), (0, 33.4), (-2.3, 33)], LIT, MID)], 83, 1.4, .5))
@part('stroke', -56, -10, 116, 24)
def _(o):
    r = np.random.default_rng(91)
    for i in range(26): y = -5 + i * .42; a, b = -46 + abs(i - 9) * r.uniform(.6, 2.2), 52 - abs(i - 11) * r.uniform(.8, 2.6); paint(o, o.groove(f'M{a:.1f} {y + 1.5:.1f} Q{(a + b) / 2:.1f} {y - 2.6:.1f} {b:.1f} {y + 1.8:.1f}', r.uniform(.7, 1.6), .12), INKC, r.uniform(.55, .95))
if __name__ == '__main__': F.run()
