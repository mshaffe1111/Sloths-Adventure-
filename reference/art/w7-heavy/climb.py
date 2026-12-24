"""WORLD 7's WAY UP AND ITS WORD (ART-W6, 12-24): PARTS=<dir> python3 climb.py [name ...] && python3 ../w7-paint/atlas.py <dir> climb
The kit's pillar was cut flat at both ends and stood on itself with a glue line every 330 px. Now an old column of drums with two roots wound round it: `shaft` 200 of it, which runs on into itself; `head` its broken top, (0, 0) the middle of
the line it is cut at; `foot` where it stands and the roots go into the ground, (0, 0) the middle of the floor line. `tablet` the slab the great voice's word is cut in, 130 x 52, (0, 0) its upper left."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-paint'))
from hand import *
import heavy as HV
HV.GREENS = HV.GREENS[:1] + (((58, 92, 38), (92, 136, 52), (34, 54, 28)), ((84, 128, 46), (142, 180, 74), (48, 74, 32)))
def leafy(o, P, seed, k, step=11.5, wrap=0, out=7.):
    """GREEN LEAVES on a root: only a green, leafy thing says climb in this game (the lead, 12-24). Along points P, by turns to either side"""
    r = np.random.default_rng(seed); q = HV.leaves(k); P = np.array(P, float); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = int(round(seg[-1] / step))
    for i in range(n):
        s = (i + .5) * seg[-1] / n; x, y = np.interp(s, seg, P[:, 0]), np.interp(s, seg, P[:, 1]); d = -1 if i % 2 else 1; HV.stamp(o, q[r.integers(14)], x + d * r.uniform(out * .3, out), y - 6 + r.uniform(-2, 2), 0, wrap)
F.FN.clear(); part = F.part
WARMK = dict(dark=(52, 46, 42), lit=(1.3, 1.27, 1.18), light=(-.42, -.76, .55)); BARK = (152, 112, 76); H = 200; HW = 27
def drum(o, y, h, seed, t, w=HW, cuts=(), chips=()):
    """one round stone of the column: light on its left, shade on its right"""
    global GRAY
    m = o.mask(f'M{-w + 2} {y + .8} L{w - 2} {y + .8} C{w} {y + 2} {w} {y + h - 2} {w - 2} {y + h - .8} L{-w + 2} {y + h - .8} C{-w} {y + h - 2} {-w} {y + 2} {-w + 2} {y + .8} Z', .3, chips); r = 15 * np.sqrt(np.clip(1 - (o.gx / (w + 1.5)) ** 2, 0, 1))
    fl = sum(-1.5 * np.exp(-((o.gx - w * q) / 2.) ** 2) for q in (-.74, -.4, 0, .4, .74)) * smooth(y + 6, y + 9, o.gy) * smooth(y + h - 6, y + h - 9, o.gy)  # (old flutes, worn)
    carve(o, m, (r + fl).astype(np.float32), tuple(c * t for c in (140, 134, 118)), seed, cuts=[(o.groove(p, w_, j), z) for p, w_, j, z in cuts], planes=.35, line=1.2, grain=1.2, edge=3., soft=.8, **WARMK)
def path(ph, a, b, amp=23, n=None): t = np.linspace(a, b, n or int((b - a) / 4) + 2); return np.c_[amp * np.sin(TAU * t / H + ph), t]
def root(o, P, w, seed, t=1., ends=(1., 1.)):
    """a root along points: thick, its bark in long lines"""
    P = np.array(P); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; L = seg[-1]; n = int(L * S / 2); u = np.linspace(0, L, n); q = np.c_[np.interp(u, seg, P[:, 0]), np.interp(u, seg, P[:, 1])]; k = np.interp(u / L, (0, 1), ends)
    d = np.full((o.H, o.W), 1e6, np.float32); m = np.zeros((o.H, o.W), np.uint8)
    for (x, y), e in zip(q, k): cv2.circle(m, (int(round((x - o.x) * S)), int(round((y - o.y) * S))), max(1, int(round(w / 2 * e * S))), 255, -1, cv2.LINE_AA)
    m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), .4 * S); m = smooth(.3, .7, m); shadow(o, m, 2.2, 3., 1.8, .6)
    line = lambda f: 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in off(q[::10], w * f * .5)); cuts = [(o.groove(line(f), wd, .25, False), z) for f, wd, z in ((-.3, .9, 1.1), (.3, 1., 1.3))]
    carve(o, m, dome(o, m, w * .55, w * .5, .7), tuple(c * t for c in BARK), seed, cuts=cuts, planes=0, line=1.35, grain=.8, edge=2., soft=.6, dark=(56, 38, 32), lit=(1.36, 1.3, 1.16), light=(-.42, -.76, .55))
def off(q, d): t = np.gradient(q, axis=0); t /= np.hypot(*t.T)[:, None] + 1e-6; return q + np.c_[-t[:, 1], t[:, 0]] * d
def over(o, y0, y1, a=0.):
    """the two roots, by turns the one over the other, thin one first"""
    root(o, path(math.pi * .86, y0, y1, 20), 7.4, 2003, .86); root(o, path(0, y0, y1, 24.5), 11.5, 2005)
@part('shaft', -50, 0, 100, H)
def _(o):
    q = Sheet(-50, -30, 100, H + 60, 2001)
    for k, (y, h, t) in enumerate(((-66, 66, .9), (0, 68, 1.), (68, 66, .94), (134, 66, .9), (200, 68, 1.))): i = {0: 3, 4: 1}.get(k, k); drum(q, y, h, 2010 + i, t, cuts=[[], [('M14 0 L10 18 L16 30 L12 44', 1.5, .6, 3.6)], [], [('M-26 30 L-14 36 L-8 32', 1.5, .5, 3.4)]][i] if k not in (0, 4) else ())
    hang(q, [(-26, 68), (-16, 69), (-6, 69)], 2031, .5, .8, 1.); hang(q, [(8, 134), (18, 135), (26, 134)], 2033, .5, .9, 1.)
    over(q, -40, H + 40); A = q.rgb * q.a[..., None], q.a; b = int(30 * S); n = int(24 * S); c = [v[b:b + o.H].copy() for v in A]
    for v, z in zip(c, A): w = smooth(0, 1, np.linspace(0, 1, n))[:, None]; w = w[..., None] if v.ndim == 3 else w; v[:n] = z[b + o.H:b + o.H + n] * (1 - w) + v[:n] * w
    o.a = c[1].astype(np.float32); o.rgb = (c[0] / np.maximum(o.a, 1e-4)[..., None]).astype(np.float32)
    leafy(o, path(math.pi * .86, 0, H, 20), 2071, 1, 12.5, H, 6); leafy(o, path(0, 0, H, 24.5), 2073, 2, 12, H, 9)
@part('head', -52, -42, 104, 78)
def _(o):
    # (its broken top drum on a collar; the roots go over it and let go)
    m = o.mask('M-24 10 L-24 -9 L-19 -15 L-11 -12 L-5 -19 L4 -21 L9 -14 L17 -12 L24 -5 L24 10 Z', .5, [(18, -11, 3)]); r = 15 * np.sqrt(np.clip(1 - (o.gx / 27) ** 2, 0, 1)); carve(o, m, r.astype(np.float32), (146, 140, 122), 2041, cuts=[(o.groove('M4 -20 L1 -10 L7 -2', 1.5, .5), 3.6)], planes=.8, line=1.3, grain=1.2, edge=3., soft=.8, **WARMK)
    c = o.mask(rr(-31, 3, 31, 14, 3.4), .3, [(-30, 13, 2.4)]); shadow(o, c, 0, 2.6, 2, .5); carve(o, c, 12 * np.sqrt(np.clip(1 - (o.gx / 34) ** 2, 0, 1)).astype(np.float32), (156, 149, 130), 2043, planes=.3, line=1.3, grain=1.1, edge=3., soft=.7, **WARMK)
    root(o, [(3, 13), (13, 7), (17, -3), (10, -12), (-2, -15), (-14, -9), (-24, 0), (-32, 8), (-33, 17)], 10., 2045, 1., (1.1, .4)); hang(o, [(-20, -14), (-12, -13), (-5, -19), (4, -21)], 2047, .55, .8, 2.); hang(o, [(8, 13), (18, 14), (29, 13)], 2049, .45, .8, 1.); leafy(o, [(13, 7), (17, -3), (10, -12), (-2, -15), (-14, -9), (-24, 0), (-32, 8)], 2075, 2, 11, 0, 7)
@part('foot', -58, -34, 116, 60)
def _(o):
    b = o.mask(rr(-33, -13, 33, 5, 3.6), .4, [(33, -12, 3)]); shadow(o, o.mask('M-40 -2 L40 -2 L40 6 L-40 6 Z'), 0, 1, 4, .5); carve(o, b, 12 * np.sqrt(np.clip(1 - (o.gx / 37) ** 2, 0, 1)).astype(np.float32), (138, 132, 115), 2051, planes=.4, line=1.3, grain=1.2, edge=3., soft=.8, **WARMK)
    root(o, [(-20.5, -44), (-24.5, -34), (-26, -20), (-34, -6), (-50, 3)], 11.5, 2053, 1., (1., .3)); root(o, [(18.6, -44), (20, -34), (22, -20), (30, -6), (46, 2)], 7.6, 2055, .86, (1., .4)); root(o, [(-12, -16), (-6, -6), (-9, 3), (-18, 6)], 6., 2057, .86, (1., .4)); hang(o, [(-30, -12), (-20, -13), (-10, -13)], 2059, .45, .7, 1.); hang(o, [(4, 1), (14, 2), (24, 1)], 2061, .5, .5, 3.)
    leafy(o, [(-20.5, -40), (-24.5, -30), (-26, -20), (-32, -9)], 2077, 2, 11, 0, 7); leafy(o, [(18.6, -40), (20, -30), (22, -20), (29, -8)], 2079, 1, 12, 0, 6)
    o.a = o.a * smooth(12, 3, o.gy + o.noise(5, 2063) * 1.6)
@part('tablet', -6, -6, 142, 66)
def _(o):
    m = block(o, 'M8 .6 L112 0 L121 7 L129.6 10 L129.4 44 C129 49 126 51.4 121 51.6 L10 51 C4 51 .6 48 .6 42 L.6 8 C1 3 3 .8 8 .6 Z', 2071, 1.02, 6, 9, [('M96 51 L99 43 L94 37', 1.3, .4, 3.), ('M4 14 L11 17 L14 13', 1.2, .4, 2.6)], .4, 1.3, [(1, 34, 3.4)], planes=.35, fall=0, grain=1.1, **{**WARMK})
    e = np.maximum.reduce([o.groove(p, 1.5, .15, False) for p in ('M9 6.4 L110 5.8 L118 12 L123.6 14.4', 'M123.6 14.4 L123.4 41 C122.6 44.6 121 45.6 118 45.8 L12 45.2 C8 45 6.4 43 6.4 39 L6.4 11 C6.6 8 7.4 6.6 9 6.4')]); paint(o, e * m, (40, 36, 33), .75); paint(o, np.clip(nd.shift(e, (1.1 * S, .8 * S), order=1) - e, 0, 1) * m, (224, 214, 188), .4)
    hang(o, [(3, 2), (14, 1), (26, 1), (36, 1)], 2073, .5, .7, 2.); hang(o, [(104, 51), (114, 51), (124, 50)], 2075, .42, .7, 1.)
if __name__ == '__main__': F.run()
