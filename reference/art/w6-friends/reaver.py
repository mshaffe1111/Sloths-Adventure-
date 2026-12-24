"""6-2: the Marsh Reaver under the gray, seen from the front (ART-W6, 12-23): Matt's own boss (reaver-anim.webp: near black fur, pale cheeks, a heavy brow, a wooden spear), sculpted because he has no
picture that looks at us. python3 reaver.py <out dir>   -> lurk0 (he looks up), lurk1 (blinks), lurk2 (his arm up with the spear), lurk3 (caught nothing: he sulks), peep0-1, under0-1: names and boxes of V_FRAMES (theVArt.ts)"""
from cows import *
FUR, CHEEK, NOSE = (74, 69, 71), (156, 148, 140), (30, 26, 28); GLOW = (217, 247, 142)
def fur(o, m, flow, base, n, seed, lo=.55, hi=1.5, long=6.5):
    """short hairs, lying the way `flow(x, y)` says"""
    r = np.random.default_rng(seed); d, l = np.zeros((o.H, o.W), np.uint8), np.zeros((o.H, o.W), np.uint8)
    for i in range(n):
        x, y = r.uniform(o.x, o.x + o.w), r.uniform(o.y, o.y + o.h); a = flow(x, y) + r.normal(0, .22); q = long * r.uniform(.6, 1.3); t = np.linspace(0, 1, 7)[:, None]; e = np.array((math.cos(a), math.sin(a))); p = np.array((x, y)) + e * q * t + np.array((-e[1], e[0])) * q * .14 * t * t
        cv2.polylines(d if i % 2 else l, [np.round((np.array(p) - (o.x, o.y)) * S * 16).astype(np.int32)], False, int(r.uniform(60, 170)), max(1, round(r.uniform(.22, .45) * S)), cv2.LINE_AA, 4)
    b = np.array(base, float); paint(o, m * cv2.GaussianBlur(d, (0, 0), .8) / 255., b * lo, .6); paint(o, m * cv2.GaussianBlur(l, (0, 0), .8) / 255., np.clip(b * hi + 6, 0, 235), .5)
def lit(o, x, y, rx, ry, open_, look=(1.2, -1.8), lid=0.):
    if not open_:
        e = o.mask([[(x + math.cos(t) * rx * 1.18, y + math.sin(t) * ry * 1.12) for t in np.linspace(0, TAU, 50, False)]]); shadow(o, e, 0, .8, 1.2, .5); flesh(o, e, dome(o, e, 5, 6, .8), FUR, 5, line=0, wet=.3); g = o.groove(f'M{x - rx * 1.12} {y + ry * .28} Q{x} {y + ry * 1.25} {x + rx * 1.12} {y + ry * .28}', 2.6); paint(o, cv2.GaussianBlur(nd.shift(g, (1.2 * S, 0), order=1), (0, 0), 1. * S), GLOW, .55); paint(o, g, (20, 17, 19)); return
    q = np.hypot((o.gx - x) / rx, (o.gy - y) / ry); paint(o, np.exp(-1.5 * np.hypot((o.gx - x) / rx / 1.5, (o.gy - y) / ry / 1.6) ** 2), (182, 236, 96), .5); paint(o, smooth(1.34, 1.22, q), (20, 18, 20)); e = q + o.noise(4, 3) * .03; o.over(lerp(np.array((246, 255, 190.)), np.array((150, 200, 74.)), smooth(.25, 1.05, e)[..., None]), smooth(1.03, .97, q))
    paint(o, smooth(1.03, .97, q) * smooth(-.35, -.9, (o.gy - y) / ry), (52, 70, 30), .6); px, py = x + look[0], y + look[1] * (1 - lid); paint(o, smooth(1.03, .97, q) * smooth(1.1, .9, np.hypot((o.gx - px) / 3.1, (o.gy - py) / 3.4)), (16, 18, 16)); paint(o, smooth(1.2, .8, np.hypot(o.gx - px + 1.2, o.gy - py + 1.3) / 1.0), (255, 255, 240))
    if lid: up = smooth(1.36, 1.24, q) * smooth(y - ry + 2 * ry * lid + .6, y - ry + 2 * ry * lid - .6, o.gy + .12 * abs(1) * (o.gx - x) * (-1 if x > 29 else 1)); flesh(o, up, dome(o, up, 3, 4, .6), FUR, 5, line=0, wet=0); paint(o, o.groove(f'M{x - rx * 1.2} {y - ry + 2 * ry * lid} L{x + rx * 1.2} {y - ry + 2 * ry * lid}', 1.8), (18, 16, 18))
def drop(o, x, y, k=1.): m = o.mask([[(x + math.sin(t) * 1.7 * k * (1 if math.cos(t) < .2 else .62), y - math.cos(t) * 3 * k) for t in np.linspace(0, TAU, 24, False)]]); paint(o, cv2.dilate(m, np.ones((3, 3))), (44, 56, 60), .8); paint(o, m, (214, 230, 230), .95); paint(o, smooth(1.2, .6, np.hypot(o.gx - x + .5, o.gy - y - .6) / .7), (255, 255, 255))
def head(o, k, face):
    """his head round (50, 38), as wide as V_FRAMES.lurk draws it"""
    G = o.groove; m0 = 50
    for d in (-1, 1): e = o.mask([[(m0 + d * 41 + math.cos(t) * 6.2, 29 + math.sin(t) * 7) for t in np.linspace(0, TAU, 40, False)]]); flesh(o, e, dome(o, e, 4, 5, .7), FUR, 9, line=2.4, wet=.3); paint(o, o.mask([[(m0 + d * 41.6 + math.cos(t) * 3, 30 + math.sin(t) * 3.8) for t in np.linspace(0, TAU, 40, False)]]), (24, 20, 22), .8)
    h = o.mask(f'M50 10 C78 8 95 20 95.5 39 C96 53 88 62 80 67 C70 74 30 74 20 67 C12 62 4 53 4.5 39 C5 20 22 8 50 10 Z', .4); H = dome(o, h, 22, 34, 3) + 6 * o.bump(50, 50, 30, 18) + 4 * (o.bump(36, 23, 16, 6) + o.bump(64, 23, 16, 6)) - 5 * (o.bump(36, 33, 12, 9) + o.bump(64, 33, 12, 9))
    shadow(o, h, 0, 5, 3.5, .6); flesh(o, h, H, FUR, 13, line=2.8, wet=.5); fur(o, h, lambda x, y: math.atan2(y - 36 + 6, (x - 50) * 1.2) if y < 44 else math.atan2(1.4, (x - 50) * .06), FUR, 1900, 3)
    # his cheeks and his muzzle: pale, two broad pads; the nose over them
    c = o.mask('M50 44 C62 41 74 45 79 53 C80 63 70 69 60 68 C55 67.5 52 66 50 64 C48 66 45 67.5 40 68 C30 69 20 63 21 53 C26 45 38 41 50 44 Z', .5); soft = cv2.GaussianBlur(c.astype(np.float32), (0, 0), 1.1 * S); paint(o, soft, CHEEK, .82); fur(o, c, lambda x, y: math.atan2(.55, (x - 50) * .07), CHEEK, 900, 5, .66, 1.25, 5)
    for d in (-1, 1): p = o.mask([[(m0 + d * 10.5 + math.cos(t) * 13.5, 54 + math.sin(t) * 9 + d * math.cos(t) * 1.4) for t in np.linspace(0, TAU, 60, False)]]); sh = dome(o, p, 8, 10, 1.4); ny = -np.gradient(sh, axis=0) * S; paint(o, p, (238, 232, 220), np.clip(-ny * -.55, 0, .5)); paint(o, p, (60, 52, 52), np.clip(-ny * .5, 0, .45)); [paint(o, o.mask([[(m0 + d * (6 + j * 5) + math.cos(t) * .9, 53 + (j % 2) * 4 + math.sin(t) * .9) for t in np.linspace(0, TAU, 14, False)]]), (40, 34, 36), .8) for j in range(4)]
    n = o.mask('M40.5 45 C42 40.5 58 40.5 59.5 45 C58 51 53 53 50 53.4 C47 53 42 51 40.5 45 Z', .3); shadow(o, n, 0, 1.6, 1.2, .5); flesh(o, n, dome(o, n, 6, 6, 1), NOSE, 17, line=1.6); paint(o, cv2.GaussianBlur(o.mask([[(46 + math.cos(t) * 3.4, 44.2 + math.sin(t) * 1.3) for t in np.linspace(0, TAU, 20, False)]]), (0, 0), .4 * S), (214, 220, 220), .7)
    paint(o, G('M50 53 L50 58.5', 1.9), INK)
    for d in (-1, 1): paint(o, G(f'M50 58.5 Q{50 + d * 7} 64.5 {50 + d * 15} 60' if face != 3 else f'M50 58.5 Q{50 + d * 8} 58 {50 + d * 14} 64.5', 2.1), INK)
    for d in (-1, 1):
        for y0, x1, y1 in ((52, 43, 50), (55, 44, 58), (58, 39, 66)): paint(o, G(f'M{m0 + d * 18} {y0} Q{m0 + d * 31} {(y0 + y1) / 2 - 1.5} {m0 + d * x1} {y1}', 1., taper=True), (222, 222, 212), .75)
        paint(o, G(f'M{m0 + d * 4} 28 Q{m0 + d * 14} 19.5 {m0 + d * 27} 25', 4.6), (34, 30, 32), .8)  # (the heavy brow)
        lit(o, m0 + d * 14.5, 33, 8.6, 7.8 if face == 2 else 6.8, face != 1, *(((-1.6, 2.2), .46) if face == 3 else ()))
    for x, y in ((8, 52.5), (11.5, 68.5), (92.5, 60.5)) if face != 2 else ((8, 52.5), (11.5, 68.5)): drop(o, x, y)
def lurk(i):
    def f(o):
        b = o.mask('M50 58 C70 58 84 64 90 72 C100 82 108 92 114 108 L-14 108 C-8 92 0 82 10 72 C16 64 30 58 50 58 Z', .6); flesh(o, b, dome(o, b, 20, 34, 4), tuple(c * .86 for c in FUR), 19, line=2.6, wet=.25); fur(o, b, lambda x, y: math.atan2(1, (x - 50) * .012), tuple(c * .86 for c in FUR), 1300, 7, long=8); ch = np.exp(-2 * (((o.gx - 50) / 17) ** 2 + ((o.gy - 88) / 20) ** 2)); paint(o, b * ch, (112, 104, 102), .55)
        if i == 2:
            sh = o.mask('M81.6 -6 L90.6 -6 L91 84 L82 84 Z', .25); shadow(o, sh, 2, 2, 1.6, .5); flesh(o, sh, dome(o, sh, 4, 4.4, .6), (134, 92, 58), 23, [(o.groove(f'M86 {y} L87 {y + 11}', .9, .2), 1.6) for y in (2, 20, 54, 68)], line=2., wet=0)
            for y in (12, 16, 20): paint(o, o.groove(f'M81.5 {y + 1.5} L91 {y - 1}', 2.4, taper=False), (196, 178, 140)); paint(o, o.groove(f'M81.5 {y + 3.2} L91 {y + .7}', .8, taper=False), INK, .8)
            arm = o.mask('M112 104 C122 84 116 62 101 48 C95 43 86 44 84 51 C83 57 88 62 92 68 C96 78 90 90 82 100 Z', .5); shadow(o, arm, -1, 3, 2.4, .5); flesh(o, arm, dome(o, arm, 12, 13, 2), FUR, 25, line=2.7, wet=.4); fur(o, arm, lambda x, y: 1.4 + (x - 96) * .02, FUR, 700, 9)
        head(o, 1., i)
        if i == 2:
            back = o.mask('M80 30 C92 24 106 30 108 44 C110 56 100 62 90 60 C80 58 76 40 80 30 Z', .4); shadow(o, back, 0, 2, 2, .5); flesh(o, back, dome(o, back, 11, 13, 2), FUR, 31, line=2.6, wet=.5); fur(o, back, lambda x, y: math.pi + .3, FUR, 160, 11, long=4)
            for j, (y, q) in enumerate(((31.5, 9.4), (39.5, 10.4), (47.5, 10.2), (54.6, 8.6))): p = o.mask([[(84.6 + math.cos(t) * q, y + math.sin(t) * 4.9 + math.cos(t) * .8) for t in np.linspace(0, TAU, 50, False)]]); shadow(o, p, 0, 1.4, 1.1, .45); flesh(o, p, dome(o, p, 6, 5, 1), tuple(c * 1.12 for c in FUR), 27 + j, line=2., wet=.5); paint(o, smooth(1.08, .9, np.hypot((o.gx - 77.2) / 2.4, (o.gy - y + .4) / 1.7)), (188, 178, 164), .85)
        o.a *= lerp(1., 0., smooth(66, 103, o.gy + o.noise(18, 4) * 3)) * .97
    F[f'lurk{i}'] = (f, (0, 0, 172, 104))
def peep(i):
    def f(o):
        for d in (-1, 1): e = o.mask([[(29 + d * 17.5 + math.cos(t) * 5.4, 11 + math.sin(t) * 5.6) for t in np.linspace(0, TAU, 40, False)]]); flesh(o, e, dome(o, e, 4, 5, .7), FUR, 9, line=2.2, wet=.3); paint(o, o.mask([[(29 + d * 17.7 + math.cos(t) * 2.6, 11.6 + math.sin(t) * 3) for t in np.linspace(0, TAU, 30, False)]]), (24, 20, 22), .8)
        h = o.mask('M4 52 C2 22 12 5 29 5 C46 5 56 22 54 52 Z', .4); flesh(o, h, dome(o, h, 16, 20, 2) + 3 * o.bump(29, 14, 18, 6) - 4 * (o.bump(19, 25, 9, 7) + o.bump(39, 25, 9, 7)), FUR, 13, line=2.5, wet=.8); fur(o, h, lambda x, y: math.atan2(y - 6, (x - 29) * 1.1), FUR, 700, 3, long=5); c = o.mask('M29 33 C40 31 50 36 52 52 L6 52 C8 36 18 31 29 33 Z'); paint(o, cv2.GaussianBlur(c.astype(np.float32), (0, 0), 1.4 * S), CHEEK, .7)
        n = o.mask('M22.5 35 C24 31.5 34 31.5 35.5 35 C34 40 31 41 29 41 C27 41 24 40 22.5 35 Z'); flesh(o, n, dome(o, n, 4, 4, .7), NOSE, 17, line=1.4)
        for d in (-1, 1): lit(o, 29 + d * 10, 25, 6.4, 5.6, i == 0, (1.2, 1.2), .42)
    F[f'peep{i}'] = (f, (0, 0, 58, 46))
def under(i):
    def f(o):
        q = np.hypot((o.gx - 29) / 29, (o.gy - 14) / 14); paint(o, smooth(1., .25, q), (18, 24, 26), .72)
        for d in (-1, 1): lit(o, 29 + d * 10, 12.5, 6.4, 5.6, i == 0, (1.2, 1.2), .42)
    F[f'under{i}'] = (f, (0, 0, 58, 28))
def spear(o):
    """his spear, point up: a chipped flint blade, lashed on, a long worn shaft (RINGS_FRAMES.spear, ringsArt.ts)"""
    sh = o.mask('M10.8 56 L19.2 56 L19.4 204 L10.6 204 Z', .3); flesh(o, sh, dome(o, sh, 4, 4.4, .6), (134, 92, 58), 23, [(o.groove(f'M{14 + j % 3} {y} L{15 + (j + 1) % 3} {y + 14}', .9, .2), 1.6) for j, y in enumerate(range(72, 196, 17))], line=2., wet=0)
    b = o.mask('M15 1 C20 10 25.6 26 25 37 C24.4 47 20 54 18.6 60 L11.4 60 C10 54 5.6 47 5 37 C4.4 26 10 10 15 1 Z', .5, [(26, 30, 2.4), (4, 42, 2.2), (24, 47, 2)]); H = 7 * np.exp(-((o.gx - 15) / 5.5) ** 2) + o.noise(5, 41) * .9; r = np.random.default_rng(5); P = np.c_[r.uniform(3, 27, 26), r.uniform(0, 60, 26)]; D = np.stack([np.hypot(o.gx - x, (o.gy - y) * .8) for x, y in P]); H = H - .16 * np.minimum(D.min(0), 7) ** 1.3; carve(o, b, H, (166, 176, 178), 43, planes=.4, line=1.25, grain=.5, edge=2.4, lit=(1.42, 1.4, 1.36), dark=(70, 78, 84))
    paint(o, o.groove('M15 4 Q14 26 15.4 52', 1.2, .3), (240, 246, 244), .7)
    for y in (52, 55.4, 58.8, 62.2): w = o.groove(f'M8.6 {y + 2} Q15 {y + 3.4} 21.4 {y - .6}', 3.2, taper=False); shadow(o, w, 0, .8, .6, .5); flesh(o, w, dome(o, w, 2, 2, .4), (190, 170, 130), 47, line=1.1, wet=0)
    paint(o, o.groove('M20 60 Q25 66 23 73', 1.5), INK); paint(o, o.groove('M20 60 Q25 66 23 72', .8), (190, 170, 130))
F.clear()
F['spear0'] = (spear, (0, 0, 30, 200))
for i in range(4): lurk(i)
for i in range(2): peep(i); under(i)
if __name__ == '__main__':
    for n in F: go(n)
