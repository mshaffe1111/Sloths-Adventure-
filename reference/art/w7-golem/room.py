"""THE GOLEM's ROOM (ART-W6, 12-24): 7-10's hall between its two great walls, by the measures of copyHandPiece.ts and golemPiece.ts. PARTS=<dir> python3 room.py [name ...] && python3 ../w7-paint/atlas.py <dir> golem-room
In the room's own px, not scaled with him. `back` the wall behind him, 220 x 300, runs on into itself on every side; `floor` 220 x 118 of the floor he stands on, runs on to both sides and goes out into the dark below; `tier` 124 x 10 one of the
low steps of the stone that saves him; `stone` 130 x 25 the plain stone; `step` 100 x 21 a stair of the third round; `slab` 68 x 34 one stone of the floor that can go, `slabCracked`; `heap` 48 x 40; `vine` 100 of the way up, leafy, `vineEnd`;
`place` where he knocks, a spiral in a round stone, 46 wide, `placeLit` the same with old gold light in the cut; `packet`, `hollow` and `rune` are with his face (golem.py)."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-heavy'))
import heavy as HV
from heavy import *
F.FN.clear(); part = F.part; HV.GREENS = HV.GREENS[:1] + (((58, 92, 38), (92, 136, 52), (34, 54, 28)), ((84, 128, 46), (142, 180, 74), (48, 74, 32)))
COLD = dict(dark=(40, 40, 46), lit=(1.22, 1.2, 1.16), light=(-.42, -.76, .55))
def st(o, d, seed, t, tall=9, wide=16, cuts=(), chips=(), **kw): return block(o, d, seed, t, tall, wide, cuts, .6, kw.pop('line', 1.2), chips, **{**dict(planes=.7, fall=0, grain=1.2), **COLD, **kw})
def wrap(o, draw, w, h, seed, mx=24, my=24):
    """what `draw` lays on a bigger sheet, cut to w x h so that it runs on into itself"""
    q = Sheet(-mx, -my, w + 2 * mx, h + 2 * my, seed); draw(q); A = np.dstack([q.rgb * q.a[..., None], q.a]); W, H_, a, b = w * S, h * S, mx * S, my * S
    if mx: n = a; t = smooth(0, 1, np.linspace(0, 1, n))[None, :, None]; A[:, a:a + n] = A[:, a + W:a + W + n] * (1 - t) + A[:, a:a + n] * t
    if my: n = b; t = smooth(0, 1, np.linspace(0, 1, n))[:, None, None]; A[b:b + n] = A[b + H_:b + H_ + n] * (1 - t) + A[b:b + n] * t
    c = A[b:b + H_, a:a + W]; o.a = c[..., 3].copy(); o.rgb = c[..., :3] / np.maximum(o.a, 1e-4)[..., None]
@part('back', 0, 0, 220, 300)
def _(o):
    def draw(q):
        paint(q, np.ones_like(q.a), (15, 15, 19))
        for i, (y, h, xs) in enumerate(((0, 72, (0, 128)), (72, 80, (60, 170)), (152, 70, (0, 92, 160)), (222, 78, (40, 140)))):
            for dy in (-300, 0, 300):
                if y + h + dy < -30 or y + dy > 330: continue
                e = [*xs, xs[0] + 220]
                for k, (x0, x1) in enumerate(zip(e, e[1:])):
                    for dx in (-220, 0, 220):
                        if x1 + dx < -30 or x0 + dx > 250: continue
                        st(q, rr(x0 + dx + 1.6, y + dy + 1.6, x1 + dx - 1.6, y + dy + h - 1.6, 9, 7, 8, 10), 5001 + i * 7 + k, (.4, .34, .37, .31)[(i + k) % 4], 12, 20, [(f'M{x0 + dx + 40} {y + dy} L{x0 + dx + 34} {y + dy + 20} L{x0 + dx + 43} {y + dy + 34}', 1.8, .1, 3.6)] if (i * 2 + k) % 5 == 0 else ())
    wrap(o, draw, 220, 300, 5000)
@part('floor', 0, -4, 220, 122)
def _(o):
    def draw(q):
        paint(q, q.mask('M-30 1 L250 1 L250 200 L-30 200 Z'), (18, 17, 20))
        for i, (y, h, xs, t) in enumerate(((0, 40, (0, 76, 150), .86), (41, 58, (36, 128), .52), (100, 70, (0, 110), .3))):
            e = [*xs, xs[0] + 220]
            for k, (x0, x1) in enumerate(zip(e, e[1:])):
                for dx in (-220, 0, 220):
                    if x1 + dx < -30 or x0 + dx > 250: continue
                    m = st(q, rr(x0 + dx + .8, y, x1 + dx - .8, y + h, 4 if not i else 7), 5051 + i * 5 + k, t * (1, .95, 1.05)[k], 8, 14, [(f'M{x0 + dx + 30} {y} L{x0 + dx + 36} {y + 12} L{x0 + dx + 29} {y + 22}', 1.6, .1, 3.2)] if k == 1 else ())
                    if not i: tread(q, m, x0 + dx, x1 + dx, 0, 3.8)
        paint(q, smooth(34, 116, q.gy) * q.a, (12, 12, 15), .92)

    b = Sheet(-24, -4, 268, 122, 5050); draw(b); a = 24 * S; W = 220 * S; A = np.dstack([b.rgb * b.a[..., None], b.a]); t = smooth(0, 1, np.linspace(0, 1, a))[None, :, None]; A[:, a:2 * a] = A[:, a + W:a + W + a] * (1 - t) + A[:, a:2 * a] * t; c = A[:, a:a + W]; o.a = c[..., 3].copy(); o.rgb = c[..., :3] / np.maximum(o.a, 1e-4)[..., None]
@part('tier', -6, -4, 136, 20)
def _(o): m = st(o, 'M5 .6 L119 .6 C122 1 124 5 124 9.6 L0 9.6 C0 5 2 1 5 .6 Z', 5101, 1.04, 4, 5, [('M44 0 L46 10', 1.2, .2, 2.4), ('M88 0 L86 10', 1.2, .2, 2.4)], **WARMK); tread(o, m, 2, 122, 0, 3.4)
@part('stone', -8, -6, 146, 38)
def _(o): m = st(o, 'M14 .6 L116 .6 C122 1 126 10 130 25 L0 25 C4 10 8 1 14 .6 Z', 5111, 1.02, 7, 10, [('M50 0 L55 9 L48 17 L52 26', 1.6, .3, 3.2)], [(128, 20, 3)], **WARMK); tread(o, m, 10, 120, 0, 3.8); hang(o, [(4, 18), (10, 18), (18, 19)], 5113, .45, .8, 1.)
@part('step', -14, -6, 128, 36)
def _(o): shadow(o, o.mask('M2 4 L98 4 L102 20 L-2 20 Z'), 0, 4, 4, .5); m = st(o, 'M3 .6 L97 .6 C101 2 107 12 109 20.6 L-9 20.6 C-7 12 -1 2 3 .6 Z', 5121, .98, 7, 10, [('M66 0 L61 9 L67 20', 1.6, .3, 3.2)], **WARMK); tread(o, m, 0, 100, 0, 4.2); hang(o, [(4, 19), (14, 20), (24, 20)], 5123, .45, .9, 1.)
for n in ('slab', 'slabCracked'):
    @part(n, -5, -4, 78, 44)
    def _(o, n=n):
        c = [('M24 0 L34 14 L28 34', 1.7 if n == 'slab' else 2.6, .4, 3.4), ('M34 14 L46 20 L50 34', 1.4 if n == 'slab' else 2.2, .4, 3.)] + ([] if n == 'slab' else [('M34 14 L52 6 L56 0', 2., .4, 3.4), ('M28 24 L12 28 L2 24', 2., .4, 3.4)]); m = st(o, rr(1, .4, 67, 33.6, 4), 5131, 1.06, 7, 10, c, **WARMK); tread(o, m, 0, 68, 0, 3.8)
@part('heap', -10, -8, 68, 54)
def _(o):
    for i, (d, t) in enumerate((('M2 40 L-3 28 L6 18 L20 20 L24 40 Z', .8), ('M46 40 L52 27 L42 16 L30 20 L26 40 Z', .76), ('M8 22 L12 8 L24 2 L34 8 L38 22 L24 30 Z', .96), ('M14 40 L12 28 L24 22 L36 28 L34 40 Z', 1.04))): st(o, d, 5141 + i, t, 7, 9, fall=.5, **WARMK)
    m = smooth(.4, .9, o.a); tread(o, m, 12, 34, 2, 3.)
@part('vine', -22, 0, 44, 100)
def _(o):
    q = Sheet(-22, -20, 44, 140, 5151); P = np.c_[4 * np.sin(TAU * np.linspace(-.2, 1.2, 60)), np.linspace(-20, 120, 60)]; d = 'M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in P); paint(q, np.clip(cv2.GaussianBlur(q.groove(d, 6.4, .1, False), (0, 0), .4 * S) * 1.4, 0, 1), (24, 26, 18)); paint(q, q.groove(d, 4.4, .1, False), (92, 104, 50)); paint(q, q.groove('M' + ' L'.join(f'{a - 1:.1f} {b:.1f}' for a, b in P), 1.2, .1, False), (140, 156, 78), .8)
    b = 20 * S; o.rgb = q.rgb[b:b + o.H].copy(); o.a = q.a[b:b + o.H].copy(); r = np.random.default_rng(5153)
    for k, n, out in ((1, 9, 9), (2, 9, 8)):
        L = HV.leaves(k)
        for i in range(n): y = (i + .5 * (k - 1)) * 100 / n; HV.stamp(o, L[r.integers(14)], 4 * math.sin(TAU * y / 100) + (-1 if (i + k) % 2 else 1) * r.uniform(out * .5, out), y - 6, 0, 100)
@part('vineEnd', -22, 0, 44, 40)
def _(o): paint(o, o.groove('M0 -4 Q3 10 0 18', 5.4, .1), (24, 26, 18)); paint(o, o.groove('M0 -4 Q3 10 0 18', 3.6, .1), (92, 104, 50)); [HV.stamp(o, HV.leaves(k)[i], x, y) for k, i, x, y in ((1, 3, -5, 0), (2, 5, 5, 4), (1, 8, -2, 12), (2, 9, 1, 14))]
for n in ('place', 'placeLit'):
    @part(n, -30, -30, 60, 60)
    def _(o, n=n):
        e = np.hypot(o.gx, o.gy) / 23 + o.noise(8, 5161) * .016; m = smooth(1.02, .98, e); shadow(o, m, .8, 2, 2, .5); g = o.groove(ring(o, 0, 0, 15.5)[0][0], 2.3, .04, False); carve(o, m, dome(o, m, 6, 9, 1.), tuple(c * (1.1 if n == 'place' else 1.16) for c in H.GRAY), 5163, cuts=[(g, 4.4)], planes=.4, line=1.4, grain=1.1, edge=3., soft=.8, **WARMK)
        if n == 'placeLit': lit(o, g)
if __name__ == '__main__': F.run()
