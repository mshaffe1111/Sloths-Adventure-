"""7-4 "THE WAY UP" (ART-W6, 12-24): the house he rolls down through, storey by storey, by the measures of headRoll.ts and direct/level74.ts, in the level's own px. A storey is 345 high with its floor's 26. PARTS=<dir> python3 house.py [name ...] && python3 ../w7-paint/atlas.py <dir> house
`wall` 240 x 345 the stone it is built of, `back` 240 x 345 the wall behind a storey (0 its ceiling, 319 its floor), both run on into themselves; `arch` the same with a great window in it, open: the rain is outside; `ray` its light on the floor, (0, 0) under the window's middle;
`spy` 80 x 72 a round spy-hole for the head that is out of the picture, its middle at (0, 0); `beam` 240 x 26 a floor, `beamL`, `beamR` its two ends; `side` 16 x 345 where a wall's stones end at the room, its light from the left; `roof` 240 wide its broken top, (0, 0) the foot's left; `dark` and `fade`: how it goes out below, and to a side."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-hold'))
import hold as HD
from hold import *
F.FN.clear(); part = F.part
WET = dict(dark=(33, 41, 45), lit=(1.14, 1.22, 1.24), light=(-.46, -.74, .55))
def wet(o, k=1.): o.rgb = o.rgb * lerp(np.ones(3), np.array((.9, 1.01, 1.03)), k)
HD.EVE.clear(); HD.EVE.update(WET)
def tiles(o, rows, tone, seed, c, tall, wide, back):
    """hold.py's `tiled`, each stone on a small sheet of its own (a big one takes a second a stone)"""
    def draw(q):
        paint(q, np.ones_like(q.a), back)
        for i, (y, hh, xs) in enumerate(rows):
            e = [*xs, xs[0] + 240]
            for k, (x0, x1) in enumerate(zip(e, e[1:])):
                b = Sheet(x0 - 8, y - 8, x1 - x0 + 16, hh + 16, seed + i * 7 + k); st(b, rr(x0 + 1.4, y + 1.4, x1 - 1.4, y + hh - 1.4, c, c - 2, c - 1, c + 1), seed + i * 7 + k, tone * (1., .88, 1.08, .82, .95)[(i * 2 + k) % 5], tall, wide)
                for dx in (-240, 0, 240):
                    for dy in (-345, 0, 345):
                        X, Y = int(round((b.x + dx - q.x) * S)), int(round((b.y + dy - q.y) * S)); h, w = b.a.shape; u0, v0, u1, v1 = max(0, X), max(0, Y), min(q.a.shape[1], X + w), min(q.a.shape[0], Y + h)
                        if u1 <= u0 or v1 <= v0: continue
                        z = np.s_[v0:v1, u0:u1]; t = np.s_[v0 - Y:v1 - Y, u0 - X:u1 - X]; al = b.a[t][..., None]; q.rgb[z] = q.rgb[z] * (1 - al) + b.rgb[t] * al
    wrap(o, draw, 240, 345, seed); wet(o)
@part('wall', 0, 0, 240, 345)
def _(o): tiles(o, ((0, 60, (22, 138)), (60, 52, (76, 196)), (112, 64, (0, 98, 176)), (176, 54, (54, 164)), (230, 62, (12, 118)), (292, 53, (70, 186))), .34, 7001, 9, 12, 20, (9, 12, 14))
ROWS = ((0, 46, (0, 84, 160)), (46, 48, (40, 122, 204)), (94, 46, (0, 84, 160)), (140, 48, (40, 122, 204)), (188, 46, (0, 84, 160)), (234, 48, (40, 122, 204)), (282, 63, (0, 84, 160)))
def inner(o):
    tiles(o, ROWS, .5, 7051, 6, 7, 12, (20, 26, 30)); paint(o, np.ones_like(o.a), (66, 84, 92), .34)
    paint(o, smooth(70, 0, o.gy), (10, 13, 16), .55); paint(o, smooth(230, 319, o.gy), (22, 28, 32), .3)
part('back', 0, 0, 240, 345)(inner)
@part('arch', 0, 0, 240, 345)
def _(o):
    d = lambda g: f'M{66 - g} 246 L{66 - g} 130 C{66 - g} {66 - g} {174 + g} {66 - g} {174 + g} 130 L{174 + g} 246 Z'
    inner(o); m = o.mask(d(0), .4); fr = o.mask(d(17), .8)
    q = Sheet(o.x, o.y, o.w, o.h, 7101); ks = ('M46 218 L66 218', 'M46 186 L66 186', 'M46 154 L66 154', 'M46 122 L67 126', 'M56 92 L74 104', 'M78 68 L90 88', 'M106 58 L110 80', 'M134 58 L130 80', 'M162 68 L150 88', 'M184 92 L166 104', 'M194 122 L173 126', 'M194 154 L174 154', 'M194 186 L174 186', 'M194 218 L174 218')
    carve(q, fr, dome(q, fr, 9, 12, 1.1) - 9 * cv2.GaussianBlur(m, (0, 0), 1.4 * S), tuple(c * .74 for c in H.GRAY), 7103, cuts=[(q.groove(p, 1.7, .2, False), 3.4) for p in ks], planes=.7, line=1.4, grain=1.2, edge=3.6, soft=.9, **WET); wet(q); o.over(q.rgb, q.a)
    # (the wall's own thickness, lit by the rain's light, down one side and along the sill)
    rim = np.clip(m - nd.shift(m, (-7 * S, -9 * S), order=1), 0, 1); w = Sheet(o.x, o.y, o.w, o.h, 7111); carve(w, m * smooth(.2, .7, rim), dome(w, m, 5, 7, .6), tuple(c * .98 for c in H.GRAY), 7113, cuts=[(w.groove(p, 1.5, .2, False), 3.) for p in ('M166 104 L176 100', 'M166 140 L176 137', 'M166 180 L176 178', 'M166 214 L176 213', 'M100 236 L98 248', 'M140 236 L139 248')], planes=.5, line=1., grain=1.1, edge=2., soft=.7, **WET); wet(w); o.over(np.clip(w.rgb * 1.12, 0, 255), w.a); hole = m * (1 - smooth(.2, .7, rim)); paint(o, o.groove(d(0), 1.8, .1, False), (16, 20, 23), .95)
    sl = Sheet(o.x, o.y, o.w, o.h, 7115); tread(sl, st(sl, rr(42, 243, 198, 259, 4), 7105, .84, 6, 9), 42, 198, 243, 2.4); wet(sl); o.over(sl.rgb, sl.a); hang(o, [(48, 258), (66, 259), (86, 258)], 7107, .8, 1.1, 2.); hang(o, [(150, 72), (166, 82), (178, 96)], 7109, .7, 1., 3.)
    o.a = o.a * (1 - hole * (o.gy < 244))
@part('ray', -200, -262, 320, 268)
def _(o):
    # (rain's light: soft at its sides, broken by the leaves outside, gone before it is at the floor; a pool of it on the stones)
    y = -o.gy; x = o.gx - (-.36 * (206 - y)); w = 50 + .16 * (206 - y); soft = 12 + .16 * (206 - y); a = smooth(w + soft, w - soft, np.abs(x)) * smooth(252, 150, y) * smooth(6, 120, y) ** .8 * .3
    u = (x / w * 50); a *= .72 + .28 * smooth(-.2, .5, np.sin(u * .19 + 1) + .5 * np.sin(u * .47)); a *= 1 + .12 * o.noise(18); p = np.exp(-((o.gx + 72) / 46) ** 2 - ((o.gy + 7) / 7) ** 2) * .16 * (o.gy < 1); paint(o, np.clip(a + p, 0, 1), (196, 220, 226))
def beam(o, w, X, seed):
    b = Sheet(-24, -5, w + 48, 38, seed); paint(b, b.mask(f'M-24 1 L{w + 24} 1 L{w + 24} 25 L-24 25 Z'), (18, 22, 25)); e = [*X, X[0] + w]
    for k, (x0, x1) in enumerate(zip(e, e[1:])):
        for dx in (-w, 0, w):
            if x1 + dx < -30 or x0 + dx > w + 30: continue
            m = st(b, rr(x0 + dx + .8, .4, x1 + dx - .8, 25.4, 4), seed + k, (.94, .84, .98)[k % 3], 6, 10); tread(b, m, x0 + dx, x1 + dx, 0, 3.6)
    wet(b, .7); hang(b, [(96, 24), (112, 25), (128, 24)], seed + 9, .5, .9, 1.)
    a = 24 * S; W = w * S; A = np.dstack([b.rgb * b.a[..., None], b.a]); t = smooth(0, 1, np.linspace(0, 1, a))[None, :, None]; A[:, a:2 * a] = A[:, a + W:a + W + a] * (1 - t) + A[:, a:2 * a] * t; c = A[:, a:a + W]; o.a = c[..., 3].copy(); o.rgb = c[..., :3] / np.maximum(o.a, 1e-4)[..., None]
part('beam', 0, -5, 240, 38)(lambda o: beam(o, 240, (0, 66, 150), 7151))
for s, n in ((-1, 'beamL'), (1, 'beamR')):
    @part(n, -8 if s < 0 else -30, -5, 38, 52)
    def _(o, s=s): x0, x1 = (0, 26) if s < 0 else (-26, 0); m = st(o, rr(x0 + .5, .4, x1 - .5, 25.6, 4, 4, 6, 6), 7171 + s, 1., 6, 9); tread(o, m, x0, x1, 0, 3.6); wet(o, .7); hang(o, [(x0 + 5, 24), (x0 + 13, 25), (x1 - 5, 24)], 7177 + s, .7, 1.1, 1.)
@part('side', -4, 0, 22, 345)
def _(o):
    q = Sheet(-4, -24, 22, 393, 7200)
    for i, (y, h, w) in enumerate(((0, 60, 14), (60, 52, 11), (112, 64, 15), (176, 54, 12), (230, 62, 14), (292, 53, 11))):
        for dy in (-345, 0, 345):
            if not (y + h + dy < -30 or y + dy > 375): st(q, rr(0, y + dy + 1.2, w, y + dy + h - 1.2, 4, 5, 5, 4), 7201 + i, (.86, .76, .9, .8, .88, .78)[i], 5, 7)
    wet(q); A = np.dstack([q.rgb * q.a[..., None], q.a]); b = 24 * S; HH = 345 * S; t = smooth(0, 1, np.linspace(0, 1, b))[:, None, None]; A[b:2 * b] = A[b + HH:2 * b + HH] * (1 - t) + A[b:2 * b] * t; c = A[b:b + HH]; o.a = c[..., 3].copy(); o.rgb = c[..., :3] / np.maximum(o.a, 1e-4)[..., None]
@part('roof', 0, -106, 240, 108)
def _(o):
    b = Sheet(-24, -106, 288, 108, 7251); paint(b, b.mask('M-24 -54 L264 -54 L264 0 L-24 0 Z'), (16, 19, 22))
    for dx in (-240, 0, 240):
        for k, (x0, x1, top, bot, t) in enumerate(((0, 58, -70, -32, .66), (58, 104, -94, -32, .76), (104, 150, -64, -32, .62), (150, 196, -88, -32, .72), (196, 240, -60, -32, .64), (-20, 70, -32, 0, .54), (70, 162, -32, 0, .58), (162, 220, -32, 0, .52))):
            if x1 + dx < -30 or x0 + dx > 270: continue
            m = st(b, rr(x0 + dx + .8, top, x1 + dx - .8, bot, 6), 7253 + k, t, 9, 13)
            if k < 5: paint(b, m * smooth(top + 4, top + 1.5, b.gy), (176, 194, 200), .6)
    wet(b)
    for q, sd in (([(28, -69), (38, -69), (52, -69)], 1), ([(60, -93), (76, -94), (98, -93)], 2), ([(154, -87), (172, -88), (190, -87)], 3)): hang(b, q, 7271 + sd, .8, 1.1, 3.)
    a = 24 * S; W = 240 * S; A = np.dstack([b.rgb * b.a[..., None], b.a]); t = smooth(0, 1, np.linspace(0, 1, a))[None, :, None]; A[:, a:2 * a] = A[:, a + W:a + W + a] * (1 - t) + A[:, a:2 * a] * t; c = A[:, a:a + W]; o.a = c[..., 3].copy(); o.rgb = c[..., :3] / np.maximum(o.a, 1e-4)[..., None]
part('tuft', -26, -6, 52, 40)(lambda o: hang(o, [(-18, 0), (-6, 1), (8, 0), (18, 1)], 7281, .9, 1.1, 3.))
@part('chute', -154, -140, 184, 172)
def _(o):  # (the chute's mouth in the wall; (0, 0) the end of its lip: a vault of stones, round where it goes into the dark, its ribs one behind the other, light only at its mouth)
    hole = o.mask('M6 -106 L-86 -108 C-116 -108 -126 -88 -126 -54 C-126 -22 -120 0 -98 0 L6 2 Z', .6); far = smooth(-122, 0, o.gx); o.over(lerp(np.array((7, 9, 11.)), np.array((56, 68, 74.)), (far ** 1.4)[..., None]) * (.9 + .1 * skin(o, 7301)), hole)
    for x, k in ((-96, .3), (-66, .5), (-34, .75)):
        r = o.groove(f'M{x + 22} -110 C{x} -104 {x - 6} -80 {x - 6} -54 C{x - 6} -26 {x} -6 {x + 16} 2', 7, .5); paint(o, r * hole, (92 * k + 20, 108 * k + 22, 114 * k + 24), .8); paint(o, o.groove(f'M{x + 27} -110 C{x + 5} -104 {x - 1} -80 {x - 1} -54 C{x - 1} -26 {x + 5} -6 {x + 21} 2', 2.4, .5) * hole, (8, 10, 12), .8)
    paint(o, hole * smooth(-16, 0, o.gy) * far, (96, 112, 116), .4)
    ring = np.clip(o.mask('M4 -132 L-84 -134 C-132 -134 -148 -100 -148 -54 C-148 -4 -136 22 -98 22 L4 18 Z', .8, [(-146, -70, 6), (-60, -134, 6)]) - hole, 0, 1); q = Sheet(o.x, o.y, o.w, o.h, 7303); ks = ('M-20 -136 L-21 -106', 'M-54 -136 L-55 -106', 'M-88 -136 L-86 -106', 'M-122 -122 L-108 -100', 'M-150 -88 L-124 -80', 'M-150 -50 L-124 -52', 'M-148 -14 L-122 -20', 'M-126 20 L-110 -4')
    carve(q, ring, dome(q, ring, 8, 11, 1.1), tuple(c * .6 for c in H.GRAY), 7305, cuts=[(q.groove(p, 1.8, .3, False), 3.6) for p in ks], planes=.7, line=1.4, grain=1.2, edge=3.4, soft=.9, **WET); q.rgb *= (.62 + .5 * smooth(-150, 0, o.gx))[..., None]; o.over(q.rgb, q.a)
    for i, (x0, x1) in enumerate(((-100, -48), (-48, 16))): s = st(o, rr(x0 + .8, -2 + i * 1.6, x1 - .8, 16, 5), 7296 + i, (.62, .92)[i], 6, 10); tread(o, s, x0, x1, -2 + i * 1.6, 2.6)
    wet(o); hang(o, [(-40, -108), (-26, -108), (-10, -108), (0, -110)], 7299, 1., 1.3, 1.); hang(o, [(-30, 14), (-12, 15), (8, 14)], 7300, .8, 1.2, 1.); hang(o, [(-128, -120), (-108, -132), (-90, -134)], 7307, .7, .9, 2.)
@part('spy', -40, -36, 80, 72)
def _(o):  # (a round spy-hole in a ring of stones at the picture's edge, for the head that is not in it; a nose of stone says which way: to the right, else turned over)
    d = np.hypot(o.gx, o.gy); m = smooth(25, 24, d); ring = np.maximum(smooth(32.6, 31.6, d + o.noise(6, 7321) * .5), o.mask('M29 -11 L38 -1.5 C39 0 39 0 38 1.5 L29 11 Z', .5)) * (1 - m); paint(o, np.clip(cv2.GaussianBlur(np.maximum(ring, m), (0, 0), .8 * S) * 1.8, 0, 1), (16, 20, 23), .9)
    o.over(lerp(np.array((122, 140, 144.)), np.array((40, 50, 56.)), smooth(6, 26, np.hypot(o.gx, o.gy + 4))[..., None]), m); q = Sheet(o.x, o.y, o.w, o.h, 7323); ks = [f'M{math.cos(t) * 23:.1f} {math.sin(t) * 23:.1f} L{math.cos(t) * 34:.1f} {math.sin(t) * 34:.1f}' for t in np.linspace(.42, TAU - .42, 9)]
    carve(q, ring, dome(q, ring, 4, 6, 1.), tuple(c * .95 for c in H.GRAY), 7325, cuts=[(q.groove(p, 1.3, .2, False), 2.8) for p in ks], planes=.5, line=1.2, grain=1., edge=2.4, soft=.7, **WET); wet(q); o.over(q.rgb, q.a); hang(o, [(-24, -20), (-15, -28), (-4, -31)], 7327, .4, .7, 1.4)
part('dark', 0, 0, 8, 300)(lambda o: paint(o, smooth(0, 1, o.gy / 300) ** .8, (11, 14, 16)))
part('fade', 0, 0, 160, 8)(lambda o: paint(o, smooth(0, 1, 1 - o.gx / 160), (10, 13, 15)))
if __name__ == '__main__': F.run()
