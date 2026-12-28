"""9-2's OCELOT, HIS FACE (ART-W6, 12-27; the lead: "he is fat, stuck and embarrassed; rounder cheeks, bigger eyes, so that one smiles before anything happens"), $0, painted here with the marks of our own ocelot: the lines up his forehead, two stripes on each cheek, white round the eyes, the spots behind the ears.
   python3 face.py <out>   -> face-shy, -cross, -wow, -glad, -wave, -down .png (three dots a px, 116 x 116, the middle of his head at 58, 66), _faces.png"""
import sys, math, numpy as np, cv2; from scipy import ndimage as nd; from PIL import Image
Q = 6; W, H, OX, OY = 116, 116, 58, 66
INK = (40, 25, 21); TAN = np.array((196, 145, 94.)); LITE = np.array((214, 166, 112.)); DEEP = np.array((158, 108, 66.)); CREAM = np.array((247, 239, 223.)); COOL = np.array((206, 193, 184.)); DARK = (62, 38, 30); PINK = np.array((226, 138, 132.))
yy, xx = np.mgrid[0:H * Q, 0:W * Q].astype(np.float32); X, Y = (xx + .5) / Q - OX, (yy + .5) / Q - OY; A = lambda d, soft=.22: np.clip(d / soft / 2 + .5, 0, 1); ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1))
def loop(p, n=26):
    """a smooth closed line"""
    p = np.array(p, float); m = len(p); o = []
    for i in range(m):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % m], p[(i + 2) % m]; t = np.linspace(0, 1, n, False)[:, None]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(o)
def sdf(p, smooth_=True): q = loop(p) if smooth_ else np.array(p, float); m = np.zeros(X.shape, np.uint8); cv2.fillPoly(m, [np.int32((q + (OX, OY)) * Q * 16)], 255, cv2.LINE_AA, 4); return ((nd.distance_transform_edt(m > 127) - nd.distance_transform_edt(m <= 127)) / Q).astype(np.float32)
def ell(cx, cy, rx, ry, t=0.): c, s = math.cos(t), math.sin(t); u, v = X - cx, Y - cy; q = np.hypot((u * c + v * s) / rx, (-u * s + v * c) / ry); return (1 - q) * min(rx, ry)
def line(p, n=60):
    """a stroke through points (x, y, half its width), thin where they say so: px in from its edge"""
    p = np.array(p, float); t = np.linspace(0, len(p) - 1, n); i = np.clip(t.astype(int), 0, len(p) - 2); f = t - i; g = lambda k: p[np.clip(k, 0, len(p) - 1)]; a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2); f = f[:, None]; q = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3); return np.max(np.stack([w - np.hypot(X - x, Y - y) for x, y, w in q]), 0)
class Coat:
    def __init__(s): s.o = np.zeros(X.shape + (4,), np.float32)
    def lay(s, c, a, inside=False):
        """paint c where a is; `inside`: only on what is there already"""
        a = np.clip(a, 0, 1); a = a * (s.o[..., 3] / 255 if inside else 1); a = a[..., None]; c = np.broadcast_to(np.asarray(c, np.float32), X.shape + (3,)); s.o[..., :3] = c * a + s.o[..., :3] * (1 - a); s.o[..., 3:] = 255 * a + s.o[..., 3:] * (1 - a)
    def out(s, z=3): o = cv2.resize(s.o, None, fx=z / Q, fy=z / Q, interpolation=cv2.INTER_AREA); o[..., :3] /= np.maximum(o[..., 3:] / 255, 1e-3); return Image.fromarray(np.clip(o, 0, 255).round().astype(np.uint8), 'RGBA')
EL, ER = (-9.5, -3.5), (21, -4)   # (his eyes; he looks a little to the right)
def ear(P, x, y, t, k, far):
    c, s = math.cos(t), math.sin(t); w = lambda q: [(x + (a * c - b * s) * k, y + (a * s + b * c) * k) for a, b in q]; d = sdf(w([(-12, 4), (-13, -10), (-7, -21), (2, -23), (10, -15), (13, 0), (8, 8), (-6, 8)])); P.lay(INK, A(d + 2.2)); P.lay(DARK, A(d)); n = sdf(w([(-8, 4), (-8.5, -8), (-4, -16.5), (2, -17.5), (7, -11), (9, 1), (4, 7), (-5, 7)])); P.lay(CREAM * (.93 if far else 1), A(n)); i = sdf(w([(-4.5, 4), (-5, -6), (-2, -13), (2, -13.5), (5, -8), (6, 2), (2, 7)])); P.lay(PINK * (.90 if far else 1), A(i)); P.lay(PINK * .74, A(i) * ss((i.max() - i) / 2 - .9) * 0 + A(i) * ss(((X - x) * c + (Y - y) * s + 2) / -3)); [P.lay(CREAM, A(line([(*w([(a, 6)])[0], 1.0), (*w([(a + 1.5, -3)])[0], .3)], 14)) * A(d)) for a in (-5, -1.5)]
def head(mood):
    P = Coat(); puff = 3. if mood == 'cross' else 0.; ear(P, -27, -25, -.34 - (.45 if mood in ('shy', 'cross') else 0), 1., False); ear(P, 25, -27, .30 + (.42 if mood in ('shy', 'cross') else 0), .92, True)
    face = sdf([(-23, -29), (0, -33.5), (22, -29), (34, -15), (39 + puff, 3), (41 + puff, 15), (34 + puff * .6, 26), (18, 31), (2, 32), (-16, 31.5), (-35 - puff * .6, 26), (-44 - puff, 14), (-41 - puff, 1), (-35, -15)]); P.lay(INK, A(face + 2.2)); l = ss((face - 1) / 14) * .6 + .4 * ss((14 - Y) / 40); P.lay(DEEP * (1 - l)[..., None] + LITE * l[..., None], A(face)); f = A(face)
    # white: round his eyes, the band of each cheek, the muzzle and the chin
    for a in (sdf([(-30, 5), (-16, 8), (-3, 5), (9, 8), (22, 5), (33, 6), (44, 5), (46, 22), (30, 36), (2, 38), (-30, 36), (-50, 20), (-46, 4)]), ell(*EL, 13.4, 14.2), ell(ER[0], ER[1], 12.2, 14.2)): P.lay(CREAM, A(a, .3) * f)
    P.lay(COOL, f * ss((Y - 21 + .012 * X * X) / 5) * .8); P.lay(TAN, A(sdf([(2, -16), (13, -16), (14, -3), (13, 4), (8, 6.5), (3, 4), (2, -4)]), .4) * f)
    # the cheeks: rosy, and rosier when he is ashamed
    blush = {'shy': .85, 'cross': .75, 'wow': .30, 'down': .45}.get(mood, .55)
    for x, y in ((-25, 15), (33, 14)): P.lay((240, 122, 112), np.exp(-(((X - x) / 8.6) ** 2 + ((Y - y) / 5.4) ** 2) ** 1.3) * blush * f)
    if mood in ('shy', 'cross'): [P.lay((206, 84, 82), A(line([(x - 1.3, y + 2.6, .5), (x + 1.3, y - 2.6, .5)], 10)) * .8 * f) for x, y in ((-29, 15), (-25, 15.6), (-21, 15), (30, 14), (34, 14.4))]
    # his marks
    M = [[(-18, -31, .8), (-14.5, -24, 1.7), (-13.5, -18.5, .6)], [(-7, -33, 1.), (-5, -25, 1.9), (-3, -15, 1.5), (-1, -9.5, .5)], [(3.5, -33.5, 1.), (4.5, -26, 1.8), (5, -19, .6)], [(13.5, -33, 1.), (13.5, -25, 1.9), (14, -15, 1.5), (13, -9.5, .5)], [(23, -30, .8), (22.5, -24, 1.6), (22, -18.5, .6)],
         [(-22, 1, .6), (-31, 2.5, 1.9), (-41, 1.5, 2.2), (-47, -1, 2.2)], [(-19, 12.5, .5), (-30, 19.5, 1.8), (-42, 20, 2.1), (-48, 18, 2.2)], [(33, .5, .6), (38, 1.5, 1.6), (46, 0, 2.)], [(32, 13.5, .5), (37, 18.5, 1.5), (45, 18, 2.)]]
    [P.lay(DARK, A(line(m)) * f) for m in M]; [P.lay(DARK, A(ell(x, y, 1.5, 1.2)) * f) for x, y in ((-26, -14), (-22, -10.5) if False else (-29, -8), (31, -14), (33, -8))]
    eyes(P, mood, f); nose(P, mood, f)
    for x0, y0, x1, y1 in ((-7, 14.5, -41, 9), (-7, 17, -42, 17), (-6, 19.5, -38, 25), (24, 14.5, 52, 9.5), (24, 17, 53, 17.5), (23, 19.5, 49, 25)): d = line([(x0, y0, .42), ((x0 + x1) / 2, (y0 + y1) / 2 - 1.6, .40), (x1, y1, .16)], 40); P.lay((120, 92, 80), A(d + .25) * .5); P.lay((255, 252, 244), A(d))
    if mood in ('shy', 'cross'): d = sdf([(37, -26), (41.5, -19), (41, -14.5), (37, -12.8), (33, -14.5), (32.6, -19)]); P.lay((58, 96, 140), A(d + 1.1)); P.lay((158, 212, 240), A(d)); P.lay((255, 255, 255), A(ell(35.4, -17.5, 1.1, 2., .3)))   # (a drop: it is hot, and it is awkward)
    return P
def eyes(P, mood, f):
    if mood in ('glad',): [P.lay(INK, A(line([(x - 8, y + 3, .7), (x - 4.5, y - 3, 1.5), (x, y - 5, 1.7), (x + 4.5, y - 3, 1.5), (x + 8, y + 3, .7)])) * f) for x, y in (EL, ER)]; return
    look = {'shy': (2.8, -.4), 'cross': (.6, -3.), 'wow': (0, 0), 'wave': (1.4, -.6), 'down': (1.6, 4.)}[mood]; small = mood == 'wow'
    for i, (x, y) in enumerate((EL, ER)):
        rx, ry = (8.8, 10.4) if i == 0 else (8., 10.4); ry += 1.2 * small; e = ell(x, y, rx, ry); P.lay(INK, A(e + 1.5)); P.lay((255, 255, 252), A(e)); a = A(e); px, py = x + look[0], y + look[1]; r = 4.3 if small else 7.4; b = ell(px, py, r * (.94 if i else 1), r * 1.08); P.lay((70, 40, 24), A(b) * a); P.lay((190, 122, 52), A(ell(px, py + r * .42, r * .74, r * .52)) * a * (0 if small else .95)); P.lay((22, 13, 13), A(ell(px, py - .3, r * .66, r * .78)) * a); P.lay((255, 255, 255), A(ell(px - r * .30, py - r * .42, r * .33, r * .36)) * a); P.lay((255, 255, 255), A(ell(px + r * .34, py + r * .36, r * .15, r * .16)) * a * .9)
        s = -1 if i == 0 else 1
        if mood == 'cross': h = Y - (y - 4.2 - s * (X - x) * .36 * -1 * -1); k = A(-(Y - (y - 3.6 + s * -.42 * (X - x)))); P.lay(TAN, k * A(e + 1.3) * f); P.lay(INK, A(line([(x - s * 9.5, y - 3.6 + 4., 1.9), (x, y - 4., 1.9), (x + s * 9.5, y - 3.6 - 4., 1.2)])) * f)
        if mood == 'shy': k = A(-(Y - (y - 8.6 + s * .16 * (X - x)))); P.lay(TAN, k * A(e + 1.3) * f); P.lay(INK, A(line([(x - 8.2, y - 6.4 - s * 1.5, 1.), (x, y - 9.4, 1.5), (x + 8.2, y - 6.4 + s * 1.5, 1.)])) * f)
        if mood == 'down': k = A(-(Y - (y - 3.4))); P.lay(TAN, k * A(e + 1.3) * f); P.lay(INK, A(line([(x - 9, y - 2.8, .9), (x, y - 4., 1.5), (x + 9, y - 2.8, .9)])) * f)
        by = {'shy': -16.4, 'wow': -18.5, 'wave': -16.5, 'down': -15}.get(mood); lift = {'shy': -3.4, 'wow': 1.}.get(mood, .6)
        if by: P.lay(DARK, A(line([(x - s * 5.5, y + by - lift, 1.4), (x, y + by - .6, 1.7), (x + s * 5.5, y + by + lift, .8)])) * f)
def nose(P, mood, f):
    x = 8.; open_ = mood in ('glad', 'wave', 'wow')
    P.lay(INK, A(line([(x, 11, .8), (x, 14.6, .9)], 12)))
    if mood == 'shy': P.lay(INK, A(line([(x - 8, 17.2, .6), (x - 4.6, 15.4, 1.1), (x - 1, 17.2, 1.1), (x + 3, 15.6, 1.1), (x + 7.4, 17.4, .6)])))
    elif mood == 'cross': P.lay(INK, A(line([(x - 6, 19, .7), (x - 2.6, 16, 1.2), (x + 2.6, 16, 1.2), (x + 6, 19, .7)])))
    elif mood == 'down': P.lay(INK, A(line([(x - 7.5, 14.2, .6), (x - 3.4, 17, 1.1), (x, 14.6, 1.), (x + 3.4, 17, 1.1), (x + 7.5, 14.2, .6)])))
    elif mood == 'wow': d = ell(x, 21, 4.6, 6.); P.lay(INK, A(d + 1.3)); P.lay((104, 34, 40), A(d)); P.lay((222, 110, 112), A(ell(x, 25, 3.4, 2.6)) * A(d))
    else: d = sdf([(x - 10, 14.6), (x - 4, 16.8), (x, 15.4), (x + 4, 16.8), (x + 10, 14.6), (x + 7, 23), (x, 26.4), (x - 7, 23)]); P.lay(INK, A(d + 1.5)); P.lay((110, 34, 42), A(d)); P.lay((232, 122, 122), A(ell(x, 24.6, 5.4, 3.8)) * A(d)); P.lay((255, 255, 250), A(sdf([(x - 6.8, 15.6), (x - 4.6, 16.4), (x - 5.6, 19.4)], False)) * A(d)); P.lay((255, 255, 250), A(sdf([(x + 6.8, 15.6), (x + 4.6, 16.4), (x + 5.6, 19.4)], False)) * A(d))
    d = sdf([(x - 5.4, 6), (x, 4.8), (x + 5.4, 6), (x + 3.4, 9.6), (x, 11.6), (x - 3.4, 9.6)]); P.lay(INK, A(d + 1.3)); P.lay((216, 116, 112), A(d)); P.lay((250, 190, 182), A(ell(x - 1.6, 6.8, 1.9, .9)))
    [P.lay(DARK, A(ell(a, b, .62, .62))) for a, b in ((x - 6.5, 13), (x - 9.5, 14.6), (x - 8, 11), (x + 6.5, 13), (x + 9.5, 14.6), (x + 8, 11))] if not open_ else None
MOODS = ('shy', 'cross', 'wow', 'glad', 'wave', 'down')
if __name__ == '__main__':
    out = sys.argv[1]; L = Image.new('RGB', (W * 3 * 3, H * 3 * 2 + 130), (110, 100, 118))
    for k, m in enumerate(MOODS): i = head(m).out(); i.save(f'{out}/face-{m}.png'); L.paste(i, (k % 3 * W * 3, k // 3 * H * 3), i); s = i.resize((round(W * 1.09), round(H * 1.09)), 1); L.paste(s, (k * 150, H * 6), s)
    L.save(out + '/_faces.png')
