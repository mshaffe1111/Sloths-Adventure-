"""The manatee and her calf, for 6-3 (neighbours.webp) and 6-9 (ROOF_FRAMES), sculpted and lit to stand beside Matt's turtle and heron (ART-W6, 12-23). $0, no painter.
python3 cows.py <out dir> [name ...]   Names and boxes are the engine's own. One cow, one head: every picture of her comes from the same hand."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../w7-paint')
from sculpt import *
INK = (34, 28, 27); ADULT, BABY = (126, 130, 129), (150, 154, 150)
def rot(a, k, at): c, s = math.cos(a) * k, math.sin(a) * k; return lambda p: [(at[0] + c * x - s * y, at[1] + s * x + c * y) for x, y in p]
def outline(o, m, w=2.9, seed=5): ins = nd.distance_transform_edt(m > .5) / S; out = nd.distance_transform_edt(m < .5) / S; rim = np.where(m > .5, ins, -out); ww = w * (1 + .14 * o.noise(14, seed)); paint(o, smooth(-.75, -.1, rim) * smooth(ww * .75 + .45, ww * .75 - .4, rim), INK, .97)
def flesh(o, m, h, base, seed, cuts=(), line=2.9, wet=1.):
    """wet skin: soft round light from above, a cool shade under it, a mottle, a gloss where it is wettest"""
    m = m.astype(np.float32); ins = nd.distance_transform_edt(m > .5) / S; H = cv2.GaussianBlur((h + 5 * np.sqrt(np.clip(1 - (1 - np.clip(ins / 8, 0, 1)) ** 2, 0, 1))).astype(np.float32), (0, 0), 1.2 * S)
    for g, deep in cuts: H = H - deep * cv2.GaussianBlur(g, (0, 0), 1.1 * S)
    nx, ny = -np.gradient(H, axis=1) * S, -np.gradient(H, axis=0) * S; n = np.sqrt(nx * nx + ny * ny + 1); L = np.array((-.3, -.8, .52)); d = (nx * L[0] + ny * L[1] + L[2]) / n + sheet_noise(o, 20, seed) * .03; q = lerp(d, sum(smooth(t - .07, t + .07, d) for t in (.05, .25, .45, .65, .85)) / 5, .5)
    b = np.array(base, np.float32); lo = b * (.47, .5, .56); hi = np.clip(b * (1.42, 1.44, 1.4), 0, 238); c = np.where(q[..., None] < .45, lerp(lo, b, smooth(0, .45, q)[..., None]), lerp(b, hi, smooth(.45, 1.02, q)[..., None])); mott = sheet_noise(o, 7, seed + 1) * .5 + sheet_noise(o, 15, seed + 2) * .6; c = c * (1 + .035 * mott[..., None]) * lerp(1., skin(o, seed), .5)
    for _ in range(int(o.w * o.h / 2600)): x, y, r = o.r.uniform(o.x, o.x + o.w), o.r.uniform(o.y, o.y + o.h), o.r.uniform(2, 6.5); e = smooth(1.05, .75, np.hypot((o.gx - x) / r / 1.35, (o.gy - y) / r) + sheet_noise(o, 4, seed + 3) * .06); c = c * (1 + .09 * e[..., None])
    for g, deep in cuts: c = lerp(c, np.array(lo) * .8, (np.clip(g, 0, 1) * min(1, .3 + deep * .16))[..., None]); lip = np.clip(nd.shift(g, (1.5 * S, .5 * S), order=1) - g, 0, 1); c = lerp(c, hi, (lip * .4)[..., None])
    gl = smooth(.8, 1.0, d) * smooth(.15, 1.1, sheet_noise(o, 9, seed + 4)) * smooth(4, 8, ins); c = lerp(c, np.array((236, 244, 240.)), (gl * .42 * wet)[..., None]); o.over(c, m); outline(o, m, line)
def sheet_noise(o, size, seed): return o.noise(size, seed)
def join(o, a, b, r=9):
    """two shapes grown together: no seam where the head meets the neck"""
    u = np.maximum(a, b); g = cv2.GaussianBlur(u.astype(np.float32), (0, 0), r * S * .5); return np.maximum(u, smooth(.52, .58, g) * (cv2.GaussianBlur(a.astype(np.float32), (0, 0), r * S) * cv2.GaussianBlur(b.astype(np.float32), (0, 0), r * S) > .012))
def pts(d): return points(d, 18)
def flipper(o, m, base, seed, root, along, cuts=(), nails=(), line=2.8, tall=11, wide=15):
    """a flipper that grows out of the shoulder: no line and no edge at its root (root: where it is all shoulder still, along: over how many px it comes out, downward)"""
    t = Sheet(o.x, o.y, o.w, o.h, seed); shadow(t, m, -2, 3, 3, .45); flesh(t, m, dome(t, m, tall, wide, 1.5), base, seed, cuts, line=line)
    for q in nails: paint(t, q, (214, 208, 188)); outline(t, q, 1.1)
    o.over(t.rgb, t.a * smooth(root, root + along, t.gy + t.noise(9, 3) * 1.2))
class Head:
    """her head in its own px: about 80 wide, looking right; put down by a turn, a size and a place"""
    def __init__(s, o, face, baby, T, k, base): s.o, s.face, s.baby, s.T, s.k, s.base = o, face, baby, T, k, base; s.wide = {'wide': 1., 'half': .5}.get(face, 0.); s.up = -(6.5 if baby else 10) * s.wide if face != 'out' else -9
    def m(s, d, w=.0): return s.o.mask([s.T(p) for p in pts(d)], w)
    def g(s, d, w): return s.o.groove(' '.join('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in s.T(p)) for p in pts(d)), w * s.k, .12 * s.k)
    def b(s, x, y, rx, ry): p = s.T([(x, y)])[0]; return s.o.bump(p[0], p[1], rx * s.k, ry * s.k)
    def e(s, x, y, rx, ry, a=0.): t = np.linspace(0, TAU, 60, False); c, q = math.cos(a), math.sin(a); return s.o.mask([s.T([(x + math.cos(v) * rx * c - math.sin(v) * ry * q, y + math.cos(v) * rx * q + math.sin(v) * ry * c) for v in t])])
    def shape(s): u, w = s.up, s.wide; return s.m(f'M-34 24 C-40 -14 -18 {-36 + u} 6 {-35 + u} C24 {-34 + u} 34 {-22 + u} 41 {-9 + u} C48 {2 + u} 47 {16 + u * .3} 38 {23 + 10 * w} C22 {33 + 14 * w} -14 40 -34 24 Z')
    def draw(s):
        o, u, w, face, k = s.o, s.up, s.wide, s.face, s.k; pale = tuple(min(228, c * 1.24) for c in s.base); er = (6.4 if s.baby else 4.7); ex, ey = 5, -10 + u * .7
        # the mouth, open: dark, a tongue
        if w: a = s.e(25, 11 + 3 * w, 14 + 3 * w, 8 + 13 * w, -.22); paint(o, a, (66, 26, 32)); paint(o, a * s.e(21, 25 + 11 * w, 13, 10), (190, 106, 108)); outline(o, a, 2.3 * min(1, k + .1))
        elif face == 'out': a = s.e(43, 8 + u * .4, 6, 7.4, -.2); paint(o, a, (60, 26, 32)); outline(o, a, 2.4 * min(1, k + .1))
        # the lower lip
        if not w and face != 'out': drop = 4 if face == 'chew' else 0; a = s.e(23, 22 + drop, 15, 8, .06); shadow(o, a, 0, 1.5 * k, 1.5 * k, .4); flesh(o, a, dome(o, a, 7 * k, 9 * k, 1), tuple(c * .9 for c in s.base), 31, line=2.4 * min(1, k + .1))
        if face == 'in' or face == 'chew': a = s.e(9, 12, 15 if face == 'in' else 11, 14 if face == 'in' else 10); sh = cv2.GaussianBlur(a, (0, 0), 2.2 * S * k); paint(o, sh, pale, .5); paint(o, s.g('M-3 22 Q10 31 21 23' if face == 'in' else 'M0 19 Q9 25 17 20', 2.), INK, .7)
        # the broad soft muzzle: two pads, the near one over the far one, whiskers
        y = 5 + u * 1.35 if w else 5 + (u * .5 if face == 'out' else 0); far, near = s.e(41, y - 1, 10, 13, .16), s.m(f'M11 {y - 4} C13 {y - 15} 36 {y - 16} 44 {y - 5} C50 {y + 6} 47 {y + 17} 35 {y + 17} C28 {y + 17.5} 27 {y + 14} 21 {y + 14} C12 {y + 13} 9 {y + 5} 11 {y - 4} Z'); shadow(o, near, -1 * k, 2.6 * k, 1.8 * k, .45); flesh(o, far, dome(o, far, 7 * k, 9 * k, 1), pale, 41, line=2.5 * min(1, k + .1)); flesh(o, near, dome(o, near, 11 * k, 13 * k, 1.4), pale, 43, line=2.6 * min(1, k + .1))
        for x, z in ((18, 4), (24, 7.5), (32, 10), (39, 8), (22, -1), (30, 2.5), (38, 1)): p = s.e(x, y + z, 1.15, 1.15); paint(o, p, INK, .8)
        for x, z, dx, dy in ((19, 9, -4, 4.5), (24, 12, -3, 5), (31, 15, -1, 5), (37, 15, 1.5, 5), (43, 12, 4, 4)): paint(o, s.g(f'M{x} {y + z} Q{x + dx * .4} {y + z + dy * .6} {x + dx} {y + z + dy}', .6), (70, 64, 62), .6)
        for x, z in ((35, -8.5), (43, -7)): a = s.e(x, y + z, 3.1, 1.9, .35); paint(o, a, INK); paint(o, nd.shift(a, (1.5 * S * k, 0), order=1) * (1 - a), (230, 232, 224), .5)
        if not w and face != 'out': paint(o, s.g(f'M13 {y + 11} Q5 {y + 15} -1 {y + 6}', 2.3), INK, .9)
        # the eye: small, and kind
        paint(o, cv2.GaussianBlur(s.e(ex, ey, er * 2.1, er * 1.9), (0, 0), 2 * S * k), (58, 58, 62), .3)
        if face in ('calm', 'chew', 'up', 'vine'):
            paint(o, s.e(ex, ey, er * 1.28, er * 1.2), INK); paint(o, s.e(ex + .3, ey + er * .28, er * .94, er * .8), (74, 52, 40)); paint(o, s.e(ex + .4, ey, er * .72, er * .78), (16, 13, 13)); paint(o, s.e(ex + er * .38, ey - er * .42, er * .36, er * .36), (255, 255, 250)); paint(o, s.e(ex - er * .4, ey + er * .5, er * .2, er * .2), (220, 214, 200), .8)
            paint(o, s.g(f'M{ex - er * 1.9} {ey - er * .9} Q{ex} {ey - er * 2.35} {ex + er * 1.8} {ey - er * .8}', 2.), INK, .85)
        elif face == 'tight': paint(o, s.g(f'M{ex - 7} {ey - 6} L{ex + 5} {ey} L{ex - 7} {ey + 5}', 2.9), INK); paint(o, s.g(f'M{ex - 9} {ey - 11} Q{ex} {ey - 12} {ex + 8} {ey - 6}', 1.8), INK, .8)
        else: paint(o, s.g(f'M{ex - er * 1.6} {ey - 1} Q{ex} {ey + er * 1.7} {ex + er * 1.6} {ey - 1}', 2.7), INK); paint(o, s.g(f'M{ex - er * 1.6} {ey - er * 1.3} Q{ex} {ey - er * 2.2} {ex + er * 1.6} {ey - er * 1.2}', 1.6), INK, .6)
        for q in ((f'M{ex - 8} {ey + er * 1.9} Q{ex} {ey + er * 2.5} {ex + 7} {ey + er * 1.8}',) if s.baby else (f'M{ex - 8} {ey + er * 1.9} Q{ex} {ey + er * 2.6} {ex + 8} {ey + er * 1.8}', f'M{ex - 6} {ey + er * 2.9} Q{ex} {ey + er * 3.4} {ex + 5} {ey + er * 2.8}')): paint(o, s.g(q, 1.2), (64, 64, 66), .6)
        paint(o, cv2.GaussianBlur(s.e(ex - 6, ey + 15, 7, 4.6), (0, 0), 1.8 * S * k), (206, 126, 112), .42)
def algae(o, m, spots, seed):
    for i, (x, y, rx, ry) in enumerate(spots): a = smooth(1.1, .5, np.hypot((o.gx - x) / rx, (o.gy - y) / ry) + o.noise(5, seed + i) * .28); paint(o, a * m, (104, 124, 66), .42); paint(o, a * m * smooth(.3, 1.2, o.noise(2.4, seed + i + 9)), (142, 160, 84), .5)
BODY = 'M44 112 C58 84 74 46 112 41 L238 40 C264 42 280 58 286 88 C288 124 258 152 204 158 C146 165 88 158 44 134 Z'
TAIL = 'M62 108 C50 100 40 90 25 88 C6 86 0 104 2 121 C4 140 18 152 36 148 C48 145 56 140 64 138 Z'
def cow(name, face, baby, k):
    base = BABY if baby else ADULT; box = (0, 0, 336, 176) if not baby else (0, 0, 221, 113)
    def f(o):
        T = lambda p: [(x * k, y * k) for x, y in p]; M = lambda d, w=0.: o.mask([T(p) for p in pts(d)], w); G = lambda d, w: o.groove(' '.join('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in T(p)) for p in pts(d)), w * (k + .15), .3)
        hk = 1.28 * k if baby else 1.; H = Head(o, face, baby, rot(0, hk, (276 * k, 54 * k) if baby else (281, 59)), hk, base); b = join(o, np.maximum(M(BODY), M('M246 60 L300 84 C309 108 284 144 226 155 L200 130 Z')), M(TAIL), 12 * k); m = join(o, b, H.shape(), 10 * k); h = dome(o, m, 40 * k, 60 * k, 5 * k) + 6 * k * o.bump(200 * k, 96 * k, 60 * k, 40 * k)
        cuts = [(G(d, w), q) for d, w, q in (('M252 52 Q238 84 250 124', 2.4, 4), ('M238 58 Q222 90 234 134', 2., 3), ('M264 104 Q262 122 250 136', 2., 3), ('M96 80 Q84 104 94 132', 1.8, 2.2), ('M66 100 Q58 118 66 138', 1.9, 2.6), ('M10 108 Q26 112 44 118', 1.5, 1.8), ('M8 122 Q26 122 44 125', 1.5, 1.8), ('M13 137 Q28 132 44 131', 1.5, 1.8), ('M196 74 Q188 92 194 112', 1.5, 1.6))]
        flesh(o, m, h, base, 21 + baby, cuts, line=3.1 if not baby else 2.8)
        if not baby:  # (old scars, long healed)
            for d in ('M118 76 L136 98', 'M127 73 L144 94', 'M136 71 L150 88'): g = G(d, 1.7); paint(o, g, (196, 198, 190), .75); paint(o, np.clip(nd.shift(g, (-1.3 * S, -.6 * S), order=1) - g, 0, 1), (60, 60, 62), .4)
        algae(o, m, [(x * k, y * k, rx * k, ry * k) for x, y, rx, ry in ((74, 92, 17, 11), (156, 62, 26, 8), (214, 70, 16, 8), (104, 128, 14, 7))][:4 if not baby else 2], 61)
        line = [(x * k, (40 + (abs((x - 170) / 88) ** 4) * 5) * k) for x in np.linspace(84, 254, 30)]; hang(o, line, 71 + baby, .8 * (k + .12), .62, 3.4 * k)
        fl = M('M190 92 C206 88 224 94 232 112 C242 134 244 158 231 170 C214 177 199 156 194 134 C190 118 186 104 190 92 Z'); nails = [o.mask([T([(x + 2.7 * math.cos(t), y + 2.1 * math.sin(t)) for t in np.linspace(0, TAU, 20, False)])]) for x, y in ((219, 170), (225.5, 169), (231, 164.5))]
        flipper(o, fl, tuple(c * .93 for c in base), 15, 104 * k, 26 * k, [(G('M210 132 Q221 146 224 162', 1.6), 2), (G('M202 130 Q208 146 214 156', 1.3), 1.6)], nails, tall=11 * k, wide=15 * k)
        H.draw()
    F[name] = (f, box)
def peek(name, face, baby):
    base = BABY if baby else ADULT
    def f(o):
        k = .86 if baby else 1.02; H = Head(o, face, baby, rot(-.42, k, (50, 46)), k, base); m = join(o, H.shape(), o.mask([[(4, 100), (12, 52), (40, 40), (66, 66), (74, 100)]]), 8) ; flesh(o, m, dome(o, m, 24, 30, 3), base, 23 + baby, [(o.groove('M16 66 Q30 76 50 78', 2, .3), 3), (o.groove('M12 78 Q28 88 54 88', 2, .3), 3)]); algae(o, m, [(26, 30, 12, 5)], 65); H.draw()
    F[name] = (f, (0, 0, 112, 96))
def tail(name):
    def f(o): m = o.mask('M24 100 C26 70 2 58 3 32 C4 8 26 4 37 4 C50 4 70 8 71 32 C72 58 48 70 50 100 Z'); flesh(o, m, dome(o, m, 13, 20, 2), tuple(c * .92 for c in ADULT), 27, [(o.groove('M37 14 Q36 40 37 74', 1.8, .3), 2.4), (o.groove('M20 18 Q22 42 31 66', 1.6, .3), 2), (o.groove('M54 18 Q52 42 43 66', 1.6, .3), 2)]); algae(o, m, [(28, 24, 11, 6), (50, 44, 8, 6)], 67)
    F[name] = (f, (0, 0, 74, 92))
def shoulders(name, face, vine):
    """6-9: the old one, her head and shoulders out of the water"""
    def f(o):
        k = 1.36; H = Head(o, face, False, rot(-.06, k, (180, 64)), k, ADULT); b = o.mask('M48 98 C62 62 92 42 138 34 C196 26 240 60 236 98 C230 124 210 130 194 138 C150 160 90 160 48 126 Z'); b = join(o, b, o.mask('M58 94 C46 84 34 76 22 78 C5 81 1 98 3 114 C5 132 18 141 33 137 C44 134 52 130 60 127 Z'), 13); m = join(o, b, H.shape(), 13); cuts = [(o.groove(d, w, .5), q) for d, w, q in (('M146 42 Q128 78 142 124', 2.8, 4.4), ('M128 48 Q108 84 122 132', 2.4, 3.4), ('M168 112 Q164 126 150 136', 2.4, 3), ('M84 70 Q72 100 84 136', 2., 2.4), ('M62 92 Q55 110 62 128', 2., 2.6), ('M10 100 Q26 104 42 108', 1.6, 1.8), ('M9 114 Q26 113 42 115', 1.6, 1.8), ('M15 127 Q28 122 42 121', 1.6, 1.8))]
        flesh(o, m, dome(o, m, 46, 60, 6), ADULT, 21, cuts, line=3.2)
        for d in ('M92 66 L108 90', 'M101 61 L116 84', 'M110 58 L122 76'): g = o.groove(d, 1.9, .3); paint(o, g, (196, 198, 190), .75); paint(o, np.clip(nd.shift(g, (-1.3 * S, -.6 * S), order=1) - g, 0, 1), (60, 60, 62), .4)
        algae(o, m, [(74, 84, 15, 9), (128, 54, 20, 8), (104, 130, 18, 8), (22, 92, 10, 6)], 61); xs = np.linspace(76, 152, 20); hang(o, [(x, np.interp(x, [r[0] for r in TOP], [r[1] for r in TOP])) for x in xs], 71, .85, .7, 3)
        fl = o.mask('M172 92 C160 86 142 90 134 104 C122 124 112 146 126 158 C146 158 158 140 166 120 C170 108 174 100 172 92 Z'); flipper(o, fl, tuple(c * .93 for c in ADULT), 15, 100, 24, [(o.groove('M150 118 Q140 136 131 149', 1.8, .3), 2)], tall=13, wide=17)
        H.draw()
        if vine:  # (the vine's end, tight across her mouth, under the soft muzzle)
            v = o.mask('M203 97 C216 101 232 99 250 90 L250 101 C234 110 216 112 203 108 Z', .4); shadow(o, v, 0, 1.6, 1.4, .5); flesh(o, v, dome(o, v, 5, 6, 1), (196, 176, 138), 51, [(o.groove(f'M{x} {97 - (x - 210) * .1} L{x + 4} {110 - (x - 210) * .1}', 1.2, .2), 2) for x in (209, 217, 225, 233, 241)], line=2.2, wet=0)
    F[name] = (f, (0, 0, 250, 160))
TOP = points('M48 98 C62 62 92 42 138 34 C196 26 236 60 232 92', 18)[0]
def young(name, face, turn):
    """6-9: her calf at the top of the water"""
    def f(o):
        k = .8; H = Head(o, face, True, rot(turn, k, (93, 42)), k, BABY); b = o.mask('M26 58 C36 36 60 28 82 24 C110 22 124 48 114 66 C104 78 96 80 88 86 C64 100 44 92 26 76 Z'); b = join(o, b, o.mask('M32 56 C26 50 20 46 14 48 C4 51 1 60 2 69 C4 80 12 85 21 82 C27 80 31 78 35 76 Z'), 8); m = join(o, b, H.shape(), 9); flesh(o, m, dome(o, m, 27, 36, 4), BABY, 22, [(o.groove('M76 30 Q62 54 72 84', 2, .4), 3), (o.groove('M64 34 Q50 58 60 88', 1.7, .4), 2.4)], line=2.8); algae(o, m, [(46, 52, 11, 7)], 63); hang(o, [(38, 41), (48, 35), (58, 31), (68, 28)], 73, .5, .6, 2)
        fl = o.mask('M84 62 C76 58 64 62 60 70 C52 84 44 96 51 103 C66 104 74 92 80 78 C83 72 86 66 84 62 Z'); flipper(o, fl, tuple(c * .93 for c in BABY), 15, 68, 15, line=2.5, tall=8, wide=11); H.draw()
    F[name] = (f, (0, 0, 136, 104))
F = {}
for q in ('calm', 'blink', 'half', 'wide', 'chew', 'in', 'out'): cow('manatee-' + q, q, False, 1.)
for q in ('calm', 'blink', 'half', 'wide'): cow('calf-' + q, q, True, .64)
for b, n in ((False, 'manatee'), (True, 'calf')): peek(n + '-peek', 'calm', b); peek(n + '-peek-wide', 'wide', b)
tail('tail'); shoulders('manatee0', 'chew', False); shoulders('manatee1', 'vine', False); young('calf0', 'up', -.2); young('calf1', 'tight', .02)
def go(n): f, b = F[n]; o = Sheet(*b, seed=sum(map(ord, n.split('-')[0]))); f(o); o.save(f'{sys.argv[1]}/{n}.png'); return n
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(4) as p: [print(n, end=' ', flush=True) for n in p.imap_unordered(go, [n for n in F if len(sys.argv) < 3 or n in sys.argv[2:]])]
