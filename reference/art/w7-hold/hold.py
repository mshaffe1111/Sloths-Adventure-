"""7-9 "HOLD HANDS" (ART-W6, 12-24): the great sleeper's halls and his brow, by the measures of hall.ts, hallArt.ts and browArt.ts, in the hall's own px. PARTS=<dir> python3 hold.py [name ...] && python3 ../w7-paint/atlas.py <dir> hold
THE HOUSE: `mass` 240 x 240 the stone it is built of, `inside` 240 x 200 the wall behind a storey, `window` in it with the blue evening; all run on into themselves. `beam` 240 x 44 a floor, `beamL`, `beamR` its two ends;
`side` 16 x 240 where a wall's stones end at the room, its light from the left (turned over for the other side); `roof` 240 x 74 its broken top; `post` 22 x 44 and `postLong` 22 x 200; `dark` 8 x 300 how all of it goes out below.
`arch` a way out, 52 wide, (0, 0) its foot's left; `archLit`, `archDark` what stands in it; `stair`.
HIM: `piece0..2` 190 x 44, `rim` the gold that says it can go; `finger` 16 x 48 hanging from (0, 0), `leg` 66 of a finger he stands on, `tip` its end; `reach` the hand that feels for another, `seg`, `segTip` its fingers, to the right.
HIS BROW: `face` 460 x 236, (0, 0) the middle of its flat top; `slab` over an eye, `light`, `pupil`; `foot`, `knee`, `belt`, `chest`, `open` one hand, `folded` both: (0, 0) the middle of their tops."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-golem'))
import room as RM
from room import *
import golem as G_
F.FN.clear(); part = F.part
EVE = dict(dark=(34, 37, 48), lit=(1.2, 1.22, 1.3), light=(-.46, -.74, .55)); HIS = {**H.K}
def st(o, d, seed, t, tall=9, wide=16, cuts=(), chips=(), **kw): return block(o, d, seed, t, tall, wide, cuts, kw.pop('wob', .6), kw.pop('line', 1.25), chips, **{**dict(planes=.7, fall=0, grain=1.2), **EVE, **kw})
def tiled(o, rows, w, h, tone, seed, c=9, tall=12, wide=20, back=(15, 16, 21)):
    """courses of stones that run on into themselves on every side: rows of (y, h, [x of each joint])"""
    def draw(q):
        paint(q, np.ones_like(q.a), back)
        for i, (y, hh, xs) in enumerate(rows):
            for dy in (-h, 0, h):
                if y + hh + dy < -30 or y + dy > h + 30: continue
                e = [*xs, xs[0] + w]
                for k, (x0, x1) in enumerate(zip(e, e[1:])):
                    for dx in (-w, 0, w):
                        if x1 + dx < -30 or x0 + dx > w + 30: continue
                        t = tone * (1., .88, 1.08, .82, .95)[(i * 2 + k) % 5]; X, Y = x0 + dx, y + dy; st(q, rr(X + 1.4, Y + 1.4, x1 + dx - 1.4, Y + hh - 1.4, c, c - 2, c - 1, c + 1), seed + i * 7 + k, t, tall, wide)
    wrap(o, draw, w, h, seed)
@part('mass', 0, 0, 240, 240)
def _(o): tiled(o, ((0, 62, (20, 134)), (62, 54, (74, 190)), (116, 66, (0, 96, 172)), (182, 58, (50, 158))), 240, 240, .46, 6001)
@part('inside', 0, 0, 240, 200)
def _(o):
    tiled(o, ((0, 50, (0, 84, 160)), (50, 50, (40, 122, 204)), (100, 50, (0, 84, 160)), (150, 50, (40, 122, 204))), 240, 200, .25, 6051, 6, 7, 12, (11, 12, 17))
    paint(o, np.ones_like(o.a), (27, 31, 44), .34)
    for a, b, k in ((0, 26, .4), (0, 60, .2)): paint(o, smooth(b, a, o.gy), (8, 9, 14), k)
@part('window', -34, -96, 68, 100)
def _(o):
    d = lambda g: f'M{-22 - g} 0 L{-22 - g} -58 C{-22 - g} {-82 - g} {22 + g} {-82 - g} {22 + g} -58 L{22 + g} 0 Z'; m = o.mask(d(0), .3); fr = o.mask(d(9), .6) * (1 - m) * (o.gy < -1)
    q = Sheet(o.x, o.y, o.w, o.h, 6101); f = o.mask(d(9), .6); rays = [(o.groove(p, 1.5, .2, False), 3.) for p in ('M-31 -20 L-22 -20', 'M-31 -42 L-22 -42', 'M-27 -68 L-19 -62', 'M-10 -84 L-7 -76', 'M10 -84 L7 -76', 'M27 -68 L19 -62', 'M31 -42 L22 -42', 'M31 -20 L22 -20')]; carve(q, f, dome(q, f, 6, 9, 1.) - 6 * cv2.GaussianBlur(m, (0, 0), 1.2 * S), tuple(c * .5 for c in H.GRAY), 6103, cuts=rays, planes=.5, line=1.2, grain=1.1, edge=3., soft=.8, **EVE); o.over(q.rgb, q.a * (1 - m) * smooth(1, -1, o.gy))
    c = lerp(np.array((38, 52, 96.)), np.array((104, 128, 176.)), smooth(-78, 0, o.gy)[..., None]); o.over(c, m); r = np.random.default_rng(6105)
    for _ in range(9): x, y, s = r.uniform(-18, 18), r.uniform(-74, -28), r.uniform(.5, 1.2); paint(o, smooth(1.4, .3, np.hypot(o.gx - x, o.gy - y) / s) * m, (232, 238, 255), .9)
    paint(o, o.mask('M-22 0 L-22 -14 C-14 -20 -6 -12 2 -18 C10 -22 16 -12 22 -16 L22 0 Z', .4) * m, (34, 44, 74)); paint(o, np.clip(m - nd.shift(m, (2.4 * S, 2.4 * S), order=1), 0, 1), (16, 18, 30), .7); paint(o, o.groove(d(0), 1.5, .1, False), (16, 17, 23), .9)
    m2 = st(o, rr(-34, -3, 34, 4, 2), 6107, .56, 3, 4)
def beam(o, w, seed, ends):
    def draw(q, a, b):
        paint(q, q.mask(f'M{a} 1 L{b} 1 L{b} 43 L{a} 43 Z'), (18, 18, 24))
    X = (0, 78, 160)
    b = Sheet(-24, -5, w + 48, 56, seed); paint(b, b.mask(f'M-24 1 L{w + 24} 1 L{w + 24} 43 L-24 43 Z'), (18, 18, 24)); e = [*X, X[0] + w]
    for k, (x0, x1) in enumerate(zip(e, e[1:])):
        for dx in (-w, 0, w):
            if x1 + dx < -30 or x0 + dx > w + 30: continue
            m = st(b, rr(x0 + dx + .8, .4, x1 + dx - .8, 30, 4), seed + k, (.86, .8, .9)[k], 7, 11); tread(b, m, x0 + dx, x1 + dx, 0, 3.6); st(b, rr(x0 + dx + 5, 30.6, x1 + dx - 5, 43, 3), seed + 5 + k, .5, 4, 6)
    a = 24 * S; W = w * S; A = np.dstack([b.rgb * b.a[..., None], b.a]); t = smooth(0, 1, np.linspace(0, 1, a))[None, :, None]; A[:, a:2 * a] = A[:, a + W:a + W + a] * (1 - t) + A[:, a:2 * a] * t; c = A[:, a:a + W]; o.a = c[..., 3].copy(); o.rgb = c[..., :3] / np.maximum(o.a, 1e-4)[..., None]
part('beam', 0, -5, 240, 56)(lambda o: beam(o, 240, 6151, False))
for s, n in ((-1, 'beamL'), (1, 'beamR')):
    @part(n, -8 if s < 0 else -28, -5, 36, 66)
    def _(o, s=s): x0, x1 = (0, 24) if s < 0 else (-24, 0); m = st(o, rr(x0 + .5, .4, x1 - .5, 34, 4, 4, 5, 5), 6171 + s, .96, 7, 10); tread(o, m, x0, x1, 0, 3.6); st(o, rr(x0 + (3 if s < 0 else 2), 33, x1 - (2 if s < 0 else 3), 43.6, 3), 6175 + s, .6, 4, 5); hang(o, [(x0 + 2, 34), (x0 + 10, 35), (x1 - 7, 34)], 6177 + s, .42, .9, 1.)
@part('side', -4, 0, 22, 240)
def _(o):
    def draw(q):
        for i, (y, h, w) in enumerate(((0, 62, 14), (62, 54, 11), (116, 66, 15), (182, 58, 12))):
            for dy in (-240, 0, 240):
                if y + h + dy < -30 or y + dy > 270: continue
                st(q, rr(0, y + dy + 1.2, w, y + dy + h - 1.2, 4, 5, 5, 4), 6201 + i, (.74, .66, .78, .7)[i], 5, 7)
    q = Sheet(-4, -24, 22, 288, 6200); draw(q); A = np.dstack([q.rgb * q.a[..., None], q.a]); b = 24 * S; HH = 240 * S; t = smooth(0, 1, np.linspace(0, 1, b))[:, None, None]; A[b:2 * b] = A[b + HH:2 * b + HH] * (1 - t) + A[b:2 * b] * t; c = A[b:b + HH]; o.a = c[..., 3].copy(); o.rgb = c[..., :3] / np.maximum(o.a, 1e-4)[..., None]
@part('roof', 0, -30, 240, 104)
def _(o):
    b = Sheet(-24, -30, 288, 104, 6251); paint(b, b.mask('M-24 18 L264 18 L264 72 L-24 72 Z'), (16, 17, 23))
    for dx in (-240, 0, 240):
        for k, (x0, x1, top, bot, t) in enumerate(((0, 58, 2, 40, .62), (58, 104, -22, 40, .7), (104, 150, 6, 40, .58), (150, 196, -16, 40, .66), (196, 240, 9, 40, .6), (-20, 70, 40, 72, .5), (70, 162, 40, 72, .54), (162, 220, 40, 72, .48))):
            if x1 + dx < -30 or x0 + dx > 270: continue
            m = st(b, rr(x0 + dx + .8, top, x1 + dx - .8, bot, 6), 6253 + k, t, 9, 13, (), [(x1 + dx - 2, top + 2, 4)] if k == 3 else ())
            if k < 5: paint(b, m * smooth(top + 4, top + 1.5, b.gy), (150, 162, 196), .5)
    for q, sd in (([(28, 3), (38, 3), (52, 3)], 1), ([(60, -21), (76, -22), (98, -21)], 2), ([(154, -15), (172, -16), (190, -15)], 3)): hang(b, q, 6271 + sd, .7, 1., 3.)
    a = 24 * S; W = 240 * S; A = np.dstack([b.rgb * b.a[..., None], b.a]); t = smooth(0, 1, np.linspace(0, 1, a))[None, :, None]; A[:, a:2 * a] = A[:, a + W:a + W + a] * (1 - t) + A[:, a:2 * a] * t; c = A[:, a:a + W]; o.a = c[..., 3].copy(); o.rgb = c[..., :3] / np.maximum(o.a, 1e-4)[..., None]
@part('post', -4, -5, 30, 54)
def _(o): m = st(o, rr(-1.5, .4, 23.5, 20, 3.4), 6301, .9, 6, 8); tread(o, m, -1, 23, 0, 3.4); st(o, rr(.6, 20.6, 21.4, 44, 3), 6303, .66, 5, 7); hang(o, [(1, 20), (10, 21), (20, 20)], 6305, .4, .8, 1.)
@part('postLong', -2, 0, 26, 200)
def _(o):
    for i, (y, h) in enumerate(((0, 52), (52, 48), (100, 56), (156, 44))): st(o, rr(.8, y + .8, 21.2, y + h - .8, 3.4), 6311 + i, (.52, .46, .5, .44)[i], 5, 7)
part('dark', 0, 0, 8, 300)(lambda o: paint(o, smooth(0, 1, o.gy / 300) ** .8, (10, 11, 15)))
@part('arch', -12, -146, 76, 152)
def _(o):
    d = lambda g: f'M{6 - g} 0 L{6 - g} -84 C{6 - g} {-124 - g} {46 + g} {-124 - g} {46 + g} -84 L{46 + g} 0 Z'; m = o.mask(d(0), .3); f = o.mask(d(12), .7); cuts = [(o.groove(p, 1.7, .2, False), 3.4) for p in ('M-8 -24 L6 -24', 'M-8 -52 L6 -52', 'M-8 -80 L6 -80', 'M-1 -110 L12 -102', 'M18 -128 L21 -113', 'M34 -128 L31 -113', 'M53 -110 L40 -102', 'M60 -80 L46 -80', 'M60 -52 L46 -52', 'M60 -24 L46 -24')]
    q = Sheet(o.x, o.y, o.w, o.h, 6351); carve(q, f, dome(q, f, 8, 10, 1.1) - 8 * cv2.GaussianBlur(m, (0, 0), 1.2 * S), tuple(c * .82 for c in H.GRAY), 6353, cuts=cuts, planes=.7, line=1.4, grain=1.2, edge=3.6, soft=.9, **EVE); o.over(q.rgb, q.a * (1 - smooth(.3, .7, m)) * smooth(-.2, -1.6, o.gy)); paint(o, o.groove(d(0), 1.8, .1, False) * smooth(1, -1, o.gy), (16, 17, 23), .95); hang(o, [(8, -122), (20, -130), (32, -130), (44, -122)], 6355, .6, 1., 3.)
for n in ('archLit', 'archDark'):
    @part(n, 0, -126, 52, 128)
    def _(o, n=n):
        m = o.mask('M6 0 L6 -84 C6 -124 46 -124 46 -84 L46 0 Z', .3); k = np.hypot((o.gx - 26) / 26, (o.gy + 44) / 92); o.over(lerp(np.array((255, 240, 190.)), np.array((222, 150, 62.)), smooth(.1, 1.1, k + o.noise(16, 6361) * .04)[..., None]) if n == 'archLit' else lerp(np.array((24, 27, 38.)), np.array((10, 11, 16.)), smooth(1.1, .2, k)[..., None]), m)
@part('stair', 0, -66, 52, 68)
def _(o):
    for i in range(4): m = st(o, rr(8 + i * 8, -12 - i * 14, 45, 0 - i * 14 + 1, 2.4), 6371 + i, .8 - .12 * i, 4, 5); paint(o, m * smooth(-9.4 - i * 14, -10.8 - i * 14, o.gy), (196, 200, 214), .7)
part('tuft', -26, -6, 52, 40)(lambda o: hang(o, [(-18, 0), (-6, 1), (8, 0), (18, 1)], 6381, .8, 1., 3.))
@part('sign', -34, -34, 68, 68)
def _(o): m = st(o, ov(0, 0, 30, 29), 6383, .5, 9, 16, ring(o, 0, 0, 16, 2.4, 4.2))
# ---------------- him
def his(o, d, seed, t, tall=9, wide=14, cuts=(), **kw): return block(o, d, seed, t, tall, wide, cuts, .4, kw.pop('line', 1.35), kw.pop('chips', ()), **{**dict(planes=.55, fall=0, grain=1.1, edge=3.6, soft=.9), **HIS, **kw})
MARKS = ([('M22 12 L22 36', 2.2, .3, 3.8), ('M36 12 L36 36', 2.2, .3, 3.8), ('M50 12 L50 36', 2.2, .3, 3.8)], None, [('M50 11 L84 11 L84 34 L50 34 L50 11', 2., .1, 3.6), ('M62 22.5 L72 22.5', 3.4, .1, 3.8)])
for i in range(3):
    @part(f'piece{i}', -6, -5, 202, 66)
    def _(o, i=i):
        c = MARKS[i] or ring(o, 74, 23.5, 12, 2., 3.8); m = his(o, 'M12 .5 L178 .5 C186 1 189.6 7 189.6 15 L189.4 30 C189 38 185 43 177 43.5 L13 43.5 C5 43 1 38 .6 30 L.4 15 C.6 7 5 1 12 .5 Z', 6401 + i, (1.04, .98, 1.08)[i], 11, 18, [*c]); tread(o, m, 6, 184, 0, 4.); hang(o, [[(136, 40), (152, 41), (168, 40)], [(12, 38), (26, 41), (42, 41)], [(96, 43), (112, 43), (126, 43)]][i], 6411 + i, .5, .8, 1.)
@part('rim', -8, -8, 206, 60)
def _(o):
    d = 'M14 0 L176 0 C186 0 190 6 190 15 L190 29 C190 38 185 44 176 44 L14 44 C5 44 0 38 0 29 L0 15 C0 6 4 0 14 0 Z'; m = o.mask(d); g = np.abs(m - cv2.erode(m, np.ones((int(3 * S), int(3 * S))))); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), 2.2 * S) * 1.5, 0, 1), (255, 206, 112), .55); paint(o, cv2.GaussianBlur(g, (0, 0), .5 * S), (255, 222, 150), 1.)
part('finger', -11, -4, 22, 58)(lambda o: his(o, 'M-6 0 L6 0 C8 1 8.4 6 8 12 L8 36 C8 44 5 48 0 48 C-5 48 -8 44 -8 36 L-8 12 C-8.4 6 -8 1 -6 0 Z', 6431, 1.04, 7, 8, [('M-7 17 Q0 21 7 17', 1.4, .2, 2.8), ('M-6 22 Q0 25.4 6 22', 1.1, .2, 2.2)], edge=2.4))
part('leg', -11, 0, 22, 66)(lambda o: his(o, 'M-7 .5 L7 .5 C9 2 7.6 14 7.4 33 C7.6 52 9 64 7 65.5 L-7 65.5 C-9 64 -7.6 52 -7.4 33 C-7.6 14 -9 2 -7 .5 Z', 6433, .82, 6, 8, [('M-7 32 Q0 36 7 32', 1.4, .2, 2.6)], edge=2.4))
part('tip', -16, -13, 32, 16)(lambda o: his(o, 'M-8 -11 L8 -11 C13 -9 13.4 -1 11 0 L-11 0 C-13.4 -1 -13 -9 -8 -11 Z', 6435, .98, 5, 6, edge=2.))
part('reach', -34, -18, 76, 36)(lambda o: (his(o, 'M-30 -12 L22 -13.4 C32 -12 34 -6 34 0 C34 6 32 12 22 13.4 L-30 12 Z', 6437, 1., 9, 12), his(o, rr(-24, -14.4, -13, 14.4, 3), 6438, 1.2, 4, 5, [('M-20 -14 L-20 14', 1.2, .1, 2.2)], edge=2.)))
part('seg', -7, -7, 26, 14)(lambda o: his(o, 'M-3 -4.6 L12 -4.4 C15 -4 15 4 12 4.4 L-3 4.6 C-6 4 -6 -4 -3 -4.6 Z', 6439, 1.02, 4, 5, edge=1.8, line=1.1))
part('segTip', -7, -7, 28, 14)(lambda o: his(o, 'M-3 -4.4 L10 -4.2 C16 -3.6 16 3.6 10 4.2 L-3 4.4 C-6 4 -6 -4 -3 -4.4 Z', 6441, 1.12, 4, 5, edge=1.8, line=1.1))
@part('door', -46, -162, 92, 166)
def _(o):
    d = 'M-23 1 L-23 -82 C-23 -93 -17 -97 -9 -97 L9 -97 C17 -97 23 -93 23 -82 L23 1 Z'; m = o.mask(d, .3); q = Sheet(o.x, o.y, o.w, o.h, 6451); f = q.mask('M-34 1 L-38 -40 L-38.6 -132 C-38 -148 -32 -154 -20 -154.6 L20 -154.6 C32 -154 38 -148 38.6 -132 L38 -40 L34 1 Z', .7); hh = dome(q, f, 11, 18, 1.1) - 9 * cv2.GaussianBlur(m, (0, 0), 1.4 * S)
    for x, y, a, b in SOCK: hh = hh - 7 * smooth(1.25, .9, np.hypot((q.gx - x) / a, (q.gy - y) / b))
    carve(q, f, hh, tuple(c * .98 for c in H.GRAY), 6453, cuts=[(q.groove(p, 1.6, .3), 3.2) for p in ('M-33 -131 Q-19 -137 -6 -128', 'M33 -131 Q19 -137 6 -128', 'M-37 -62 L-24 -62', 'M37 -62 L24 -62', 'M-36 -30 L-24 -30', 'M36 -30 L24 -30')], planes=.6, line=1.35, grain=1.1, edge=3.6, soft=.9, **HIS); o.over(q.rgb, q.a * (1 - m) * smooth(1, -1, o.gy))
    for x, y, a, b in SOCK: paint(o, smooth(1.06, .96, np.hypot((o.gx - x) / a, (o.gy - y) / b)), (22, 21, 26))
    paint(o, o.groove(d, 1.6, .1, False) * smooth(0, -2, o.gy), (20, 19, 23), .95); his(o, 'M-5 -128 L5 -128 L9 -106 C8 -102 -8 -102 -9 -106 Z', 6455, 1.1, 5, 6, edge=2.); hang(o, [(-36, -140), (-33, -148), (-27, -153)], 6457, .4, .9, 2.)
SOCK = ((-20, -118, 14.4, 11.4), (20, -118, 14.4, 11.4), (-9.6, -143, 8.8, 6.6), (9.6, -143, 8.8, 6.6))
part('doorLid', -17, -14, 34, 28)(lambda o: (his(o, ov(0, 0, 13.4, 10.4), 6461, 1.04, 5, 8, edge=2.), paint(o, G_.line(o, 'M-11.4 1.6 Q0 8.4 11.4 1.6', 2.6), (24, 22, 24))))
@part('doorEye', -30, -26, 60, 52)
def _(o): e = np.hypot(o.gx / 13.6, o.gy / 10.6); paint(o, smooth(2.1, .9, e), (255, 226, 150), .32); o.over(lerp(np.array((255, 246, 206.)), np.array((236, 184, 92.)), smooth(.2, 1.05, np.hypot((o.gx + 2) / 13.6, (o.gy - 1) / 10.6))[..., None]), smooth(1.03, .95, e)); paint(o, smooth(.14, .02, np.abs(e - 1)), (28, 22, 20), .9)
part('doorPupil', -6, -7, 12, 14)(lambda o: (paint(o, smooth(1.1, .9, np.hypot(o.gx / 4., o.gy / 5.2)), (26, 20, 20)), paint(o, smooth(1.2, .6, np.hypot(o.gx + 1.4, o.gy + 1.8) / 1.3), (255, 250, 230), .95)))
part('tooth', -7, 0, 14, 101)(lambda o: his(o, 'M-4.9 -3 L4.9 -3 L4.9 90 C4.6 97 2 99.5 0 99.5 C-2 99.5 -4.6 97 -4.9 90 Z', 6463, 1.08, 4, 5, edge=1.8, line=1.1))
part('doorLight', -23, -97, 46, 97)(lambda o: o.over(lerp(np.array((255, 238, 184.)), np.array((222, 148, 62.)), smooth(.1, 1.15, np.hypot(o.gx / 27, (o.gy + 34) / 72) + o.noise(12, 6465) * .04)[..., None]), np.ones_like(o.a)))
part('doorGlow', -90, -140, 180, 180)(lambda o: paint(o, smooth(1, 0, np.hypot(o.gx, o.gy + 50) / 88) ** 1.6, (255, 206, 116), .5))
for n, h in (('palm', 85), ('palmS', 38)):
    @part(n, -h - 6, -6, 2 * h + 12, 42)
    def _(o, h=h): m = his(o, f'M{-h + 8} .5 L{h - 8} .5 C{h} 2 {h + .5} 10 {h - 3} 18 C{h - 10} 27 {h - 20} 28 {h - 28} 28 L{-h + 28} 28 C{-h + 20} 28 {-h + 10} 27 {-h + 3} 18 C{-h - .5} 10 {-h} 2 {-h + 8} .5 Z', 6471 + h, 1.08, 9, 14, [(f'M{-h * .5} 8 Q0 16 {h * .5} 8', 1.5, .3, 2.8)]); tread(o, m, -h + 6, h - 6, 0, 3.4)
@part('arm', -30, 0, 60, 100)
def _(o):  # (a piece out of the middle of a longer one, its end run over into its beginning: carved alone it had a dark dash at every joint, DIRECT-59)
    q = Sheet(-30, -60, 60, 230, 6475); his(q, 'M-24.4 -80 L-24.4 0 C-27 20 -23 40 -25 60 C-27 80 -24.4 90 -24.4 100 L-24.4 190 L24.4 190 L24.4 100 C24.4 90 27 80 25 60 C23 40 27 20 24.4 0 L24.4 -80 Z', 6475, .84, 11, 20, [('M-24 48 Q0 58 24 48', 1.6, .3, 3.)])
    a, n, f = 60 * S, 100 * S, 14 * S; k = np.linspace(0, 1, f)[:, None]; A = np.dstack([q.rgb * q.a[..., None], q.a]); t = A[a:a + n].copy(); t[:f] = A[a + n:a + n + f] * (1 - k[..., None]) + t[:f] * k[..., None]; o.a[:] = t[..., 3]; o.rgb[:] = t[..., :3] / np.maximum(t[..., 3:], 1e-4)
part('ledge', -4, -5, 108, 48)(lambda o: (st(o, rr(0, 20, 88, 34, 5), 6481, .56, 4, 6), tread(o, st(o, rr(0, .4, 100, 23, 5), 6482, .92, 7, 10), 0, 100, 0, 3.4)))
part('pilaster', -4, 0, 30, 156)(lambda o: ([st(o, rr(2, y + .8, 20, y + h - .8, 3), 6485 + i, (.34, .31, .35)[i], 5, 7) for i, (y, h) in enumerate(((-4, 58), (54, 50), (104, 58)))], st(o, rr(-2, -4, 24, 13, 3), 6489, .4, 4, 5)))
part('fade', 0, 0, 160, 8)(lambda o: paint(o, smooth(0, 1, 1 - o.gx / 160), (9, 10, 14)))
# ---------------- the brow
@part('face', -244, -14, 488, 262)
def _(o):
    paint(o, o.mask('M-226 12 L226 12 L206 222 L-206 222 Z'), (20, 19, 23))
    for s in (-1, 1):
        f = (lambda d: d) if s < 0 else G_.flip; his(o, f('M-232 8 L-196 4 L-190 120 L-233 116 Z'), 6501 + s, .74, 10, 16); his(o, f('M-232 120 L-190 124 L-172 232 L-214 226 C-226 200 -231 160 -232 120 Z'), 6503 + s, .64, 10, 16)
    B = o.bump; m = o.mask('M-198 1 L198 1 C206 4 208 40 204 96 C200 160 186 212 150 236 L-150 236 C-186 212 -200 160 -204 96 C-208 40 -206 4 -198 1 Z', .7, [(-204, 60, 5), (120, 236, 6)]); hh = 14 * (B(-128, 178, 50, 26) + B(128, 178, 50, 26)) - 12 * (B(-108, 130, 68, 42) + B(108, 130, 68, 42)) + 9 * B(0, 196, 110, 34) + 6 * B(0, 226, 70, 14)
    his(o, 'M-198 1 L198 1 C206 4 208 40 204 96 C200 160 186 212 150 236 L-150 236 C-186 212 -200 160 -204 96 C-208 40 -206 4 -198 1 Z', 6511, 1., 28, 70, [('M46 0 L38 12 L48 23', 2.2, .7, 4.4), ('M-204 62 L-186 72 L-190 88', 2., .7, 4.), ('M-204 150 L-184 158 L-178 180', 1.9, .7, 3.8), ('M198 170 L180 166 L172 184', 1.9, .7, 3.8), ('M-42 170 C-70 178 -92 190 -102 208', 2., .3, 2.6), ('M42 170 C70 178 92 190 102 208', 2., .3, 2.6), ], more=hh, planes=.85, edge=5., soft=1.2, chips=[(-204, 60, 5), (120, 236, 6)])
    for x in (-108, 108):
        e = np.hypot((o.gx - x) / 49, (o.gy - 131) / 34); paint(o, smooth(1.3, .85, e), (24, 24, 30), .5); his(o, ov(x, 131, 46, 31), 6521 + x, 1.06, 13, 28, [], planes=.3, edge=2.6, more=8 * B(x, 142, 40, 16)); paint(o, G_.line(o, f'M{x - 40} 134 Q{x} 154 {x + 40} 134', 5.4), (24, 22, 24)); paint(o, o.groove(f'M{x - 32} 114 Q{x} 100 {x + 32} 114', 1.7, .3), (38, 35, 36), .7)
    his(o, 'M-13 84 L13 84 C16 112 18 132 26 150 C32 158 32 170 24 174 C16 176 10 172 0 172 C-10 172 -16 176 -24 174 C-32 170 -32 158 -26 150 C-18 132 -16 112 -13 84 Z', 6531, 1.06, 15, 18, [('M-22 152 C-17 158 -17 166 -20 171', 1.5, .3, 2.8), ('M22 152 C17 158 17 166 20 171', 1.5, .3, 2.8)], fall=.6)
    for x in (-10, 10): paint(o, o.mask(ov(x, 171.6, 6, 3.4)), (22, 21, 24), .95)
    tread(o, smooth(.4, .9, o.a), -196, 196, 1, 4.4); [hang(o, q, 6541 + i, .9, 1., 3.) for i, q in enumerate(([(-226, 8), (-206, 4), (-180, 3), (-158, 3)], [(150, 3), (174, 3), (198, 4), (224, 8)], [(-226, 120), (-210, 121), (-194, 122)]))]

@part('mouth', -90, -14, 180, 28)
def _(o): paint(o, o.mask('M-78 0 C-40 -5 40 -5 78 0 C40 5 -40 5 -78 0 Z', .25), (24, 22, 24)); paint(o, o.groove('M-68 5.4 Q0 3 68 5.4', 1.4, .3), (214, 208, 190), .5)
@part('smile', -96, -12, 192, 60)
def _(o): paint(o, o.mask('M-84 -3 Q0 31 84 -3 Q0 45 -84 -3 Z', .3), (24, 22, 24)); [paint(o, o.groove(f'M{d * 86} -7 Q{d * 78} -2 {d * 74} 6', 2., .3), (30, 27, 29), .9) for d in (-1, 1)]; paint(o, o.groove('M-60 13 Q0 28.6 60 13', 1.4, .3), (214, 208, 190), .5)
@part('trough', -96, -8, 192, 42)
def _(o): his(o, rr(-90, -5, 90, 31, 14), 6571, 1.12, 5, 8, edge=2.6); m = o.mask(rr(-84, 0, 84, 26, 13), .3); paint(o, m, (22, 24, 31)); paint(o, np.clip(m - nd.shift(m, (2.6 * S, 0), order=1), 0, 1), (6, 7, 11), .8); paint(o, np.clip(nd.shift(m, (1.2 * S, 0), order=1) - m, 0, 1), (216, 210, 194), .35)
for n, c, e in (('beadIn', (255, 236, 184), (206, 150, 70)), ('beadOut', (250, 158, 196), (170, 78, 122))):
    @part(n, -17, -17, 34, 34)
    def _(o, n=n, c=c, e=e):
        d = np.hypot(o.gx, o.gy)
        if n == 'beadIn': paint(o, smooth(17, 9, d), (255, 214, 120), .55)
        paint(o, smooth(12.4, 11.6, d), (28, 24, 26)); o.over(lerp(np.array(c, float), np.array(e, float), smooth(3, 13, np.hypot(o.gx + 3, o.gy + 3.6))[..., None]), smooth(10.6, 10., d)); paint(o, smooth(1.2, .5, np.hypot(o.gx + 3.6, o.gy + 4.4) / 2.8), (255, 255, 250), .95)
part('slab', -80, -22, 160, 44)(lambda o: his(o, 'M-66 -11 C-30 -16 30 -16 66 -11 C73 -8 73 8 66 11 C30 14 -30 14 -66 11 C-73 8 -73 -8 -66 -11 Z', 6551, 1.14, 10, 12, [('M20 -16 L15 -4 L22 6 L17 14', 1.8, .4, 4.)], fall=.6))
@part('light', -54, -40, 108, 80)
def _(o):
    e = np.hypot(o.gx / 45, o.gy / 30.6) + o.noise(12, 6561) * .003; k = np.hypot((o.gx + 5) / 45, (o.gy - 4) / 31) + o.noise(6, 6563) * .025; c = lerp(np.array((255, 236, 176.)), np.array((240, 194, 98.)), smooth(.1, .75, k)[..., None]); c = lerp(c, np.array((160, 104, 44.)), smooth(.72, 1.02, k)[..., None]); c = c * lerp(.42, 1., smooth(-31, -12, o.gy + o.noise(9, 6565) * 1.5))[..., None]; o.over(c, smooth(1.02, .985, e)); paint(o, smooth(.08, .0, np.abs(e - 1.0)), (26, 20, 17), .9)
part('pupil', -18, -18, 36, 36)(lambda o: (paint(o, smooth(1.05, .95, np.hypot(o.gx, o.gy) / 13), (24, 18, 17)), paint(o, smooth(1.15, .7, np.hypot(o.gx + 4.6, o.gy + 5) / 3.8), (255, 250, 228), .95)))
@part('foot', -108, -6, 216, 78)
def _(o):
    his(o, 'M-88 1 L86 1 C96 4 99 20 98 44 L-98 44 C-99 22 -97 5 -88 1 Z', 6601, .96, 13, 22, [('M-30 0 L-36 16 L-28 28 L-34 42', 2., .5, 4.2)]); tread(o, smooth(.4, .9, o.a), -90, 90, 1, 3.6)
    for i in range(4): x = -97 + i * 48.5; his(o, rr(x, 36, x + 48, 64, 12, 14, 9, 9), 6603 + i, (.9, 1., .94, 1.04)[i], 9, 12, [(f'M{x + 12} 44 Q{x + 24} 39 {x + 36} 44', 1.6, .1, 3.)], fall=.5)
@part('knee', -104, -8, 208, 100)
def _(o): his(o, 'M-60 2 C-30 -2 30 -2 60 2 C86 8 93 28 92 48 C91 70 84 82 66 84 L-66 84 C-84 82 -91 70 -92 48 C-93 28 -86 8 -60 2 Z', 6611, .92, 24, 44); his(o, ov(0, 42, 40, 30), 6613, 1.08, 12, 20, ring(o, 0, 42, 14, 2.2, 3.8), fall=.5); hang(o, [(-56, 3), (-40, 1), (-22, 0)], 6615, .7, .9, 2.)
@part('belt', -174, -14, 348, 82)
def _(o):
    for i, (a, b) in enumerate(((-165, -92), (-91, -36), (36, 91), (92, 165))): his(o, rr(a, 1, b, 53, 7), 6621 + i, (.66, .72, .7, .64)[i], 9, 14, [(f'M{a + 12} 12 L{b - 12} 12', 1.6, .1, 2.6), (f'M{a + 12} 42 L{b - 12} 42', 1.6, .1, 2.6)])
    his(o, rr(-36, -5, 36, 59, 11), 6627, 1.06, 11, 16, ring(o, 0, 27, 17, 2.6, 4.4), fall=.5)
@part('chest', -236, -12, 472, 176)
def _(o):
    paint(o, o.mask('M-168 8 L168 8 L190 90 L170 144 L-170 144 L-190 90 Z'), (22, 20, 23)); his(o, 'M-170 2 L-4 0 L-6 82 L-200 86 C-212 50 -206 12 -170 2 Z', 6631, 1., 18, 34, [('M-96 0 L-104 20 L-92 38 L-100 56', 2.2, .7, 4.6)]); his(o, 'M0 0 L170 2 C206 12 212 50 200 86 L-2 82 Z', 6633, .94, 18, 34, [('M120 1 L112 18 L122 32', 2., .7, 4.2)]); his(o, 'M-198 90 L-72 86 L-74 149 L-176 149 C-190 134 -197 112 -198 90 Z', 6635, .8, 14, 26); his(o, 'M-68 86 L70 86 L72 149 L-70 149 Z', 6637, .88, 14, 26); his(o, 'M74 86 L198 90 C197 112 190 134 176 149 L76 149 Z', 6639, .76, 14, 26)
    for d in (-1, 1): his(o, ov(d * 194, 46, 38, 44), 6641 + d, 1.06, 20, 32, fall=.6); hang(o, [(d * 194 + x, y) for x, y in ((-26, 14), (-10, 5), (8, 4), (24, 12))], 6645 + d, .9, 1., 3.)
    his(o, ov(0, 74, 44, 42), 6643, 1.1, 18, 30, ring(o, 0, 74, 25, 3., 5.), fall=.6)
@part('open', -56, -6, 112, 84)
def _(o):
    his(o, 'M-40 1 L40 1 C46 6 47 22 45 40 L-45 40 C-47 22 -46 6 -40 1 Z', 6651, 1., 11, 17, ring(o, 0, 19, 9, 1.8, 3.2))
    for i in range(4): x = -44.5 + i * 22.5; his(o, rr(x, 32, x + 21, 68 - (4 if i in (0, 3) else 0), 8, 8, 9, 9), 6653 + i, (.98, 1.08, 1.04, .94)[i], 7, 9, [(f'M{x + 4} 47 Q{x + 10.5} 51 {x + 17} 47', 1.4, .1, 2.6)], fall=.5)
@part('folded', -136, -10, 272, 80)
def _(o):
    for d in (-1, 1): f = (lambda q: q) if d < 0 else G_.flip; his(o, f('M-108 5 L-12 5 L-12 57 L-108 58 C-122 52 -126 40 -125 28 C-124 14 -118 7 -108 5 Z'), 6661 + d, .96, 13, 22)
    for i in range(6): x = -57 + i * 19; u = i % 2; his(o, rr(x, -2 if u else 5, x + 21, 58 if u else 63, 8, 8, 9, 9), 6671 + i, (1.08, .98)[u], 7, 9, [(f'M{x + 4} 22 Q{x + 10.5} 26 {x + 17} 22', 1.4, .1, 2.6)], fall=.5)
if __name__ == '__main__': F.run()
