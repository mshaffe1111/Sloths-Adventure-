"""8-9's TWO HOLES (ART-W6, 12-26), $0: old roots come out of the wall, creep over the corner of the bed and down where bed and wall meet, and grass stands along the bed's edge: no straight line is left there.
   python3 pit.py <repo> <out>     -> slate-pit.webp, slate-pit-far.webp (the left corner, and the right one, painted as a left one), slate-pit-mid.webp (grass for the middle of a wide bed), pit-look.png. 2 dots a px of the world"""
import sys, os, math; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w9-pepper'))
import wood
from wood import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w8-moth')); from nightwood import Sub
INK8 = np.array((20, 23, 37.)); BARK8 = np.array((66, 74, 103.)); HI = np.array((112, 122, 156.)); LOW = np.array((38, 44, 65.))
def near(P, x0, y0, x1, y1): Z = P.Z; return Sub(P, max(0, int(x0 * Z)), max(0, int(y0 * Z)), min(P.x.shape[1], int(x1 * Z)), min(P.x.shape[0], int(y1 * Z)))
def root(P, pts, seed, tone=1., goes=False):
    """one root through pts (x, y, half its width): round, lit from above left, two or three folds along it"""
    q = smooth(pts, 240); rng = np.random.default_rng(seed); q[:, 2] = np.maximum(.35, q[:, 2] * (1 + .10 * nd.gaussian_filter1d(rng.normal(0, 1, 240), 7) * 2)); r = q[:, 2].max() + 3; P = near(P, q[:, 0].min() - r, q[:, 1].min() - r, q[:, 0].max() + r, q[:, 1].max() + r)
    D = np.stack([(P.x - a) ** 2 + (P.y - b) ** 2 for a, b, _ in q], -1); w = q[:, 2]; e = np.sqrt(D) - w; i = e.argmin(-1); d = np.take_along_axis(e, i[..., None], -1)[..., 0]; g = np.gradient(q[:, :2], axis=0); g /= np.hypot(*g.T)[:, None]
    ac = ((P.x - q[i, 0]) * -g[i, 1] + (P.y - q[i, 1]) * g[i, 0]) / w[i]; side = np.where(-g[i, 1] * -.62 + g[i, 0] * -.78 > 0, ac, -ac)
    come = np.clip(np.minimum(i - 4, (236 - i) if goes else 999) / (18. if goes else 46.), 0, 1); come = come * come * (3 - 2 * come)   # (it comes out of the wall: no end of it is seen up there)
    P.lay(INK8, np.clip((.9 - d) * 3, 0, 1) * come * .85); c = LOW + (BARK8 - LOW) * np.clip(.75 + .55 * side, 0, 1)[..., None]; c = c + (HI - c) * (np.exp(-((side - .52) / .24) ** 2) * .42)[..., None]
    for f, k in ((-.35, 1.), (.12, .8), (.75, .5)): c = c * (1 - .38 * k * np.exp(-((ac - f - .16 * np.sin(i / 18. + seed + f * 5)) * w[i] / .55) ** 2) * np.clip((w[i] - 1.3) / 1.6, 0, 1))[..., None]
    P.lay(c * tone, np.clip(-d * 3 + .4, 0, 1) * come)
def tuft(P, x, y, n, long, seed, wide=7.):
    rng = np.random.default_rng(seed); P = near(P, x - long - wide * 2, y - long * 1.4, x + long + wide * 2, y + 4)
    for i in range(n):
        l = long * rng.uniform(.5, 1.12); t = rng.normal(0, .42); bx = x + rng.normal(0, wide * .55); by = y + rng.uniform(-.4, 1.8); tip = (bx + math.sin(t) * l, by - math.cos(t) * l); mid = (bx + math.sin(t) * l * .38, by - math.cos(t) * l * .56); b = 1.25 * rng.uniform(.8, 1.3)
        k = [(bx - b, by), (mid[0] - b * .72, mid[1]), tip, (mid[0] + b * .72, mid[1]), (bx + b, by)]; P.lay(INK8, P.line(k + k[:1], .8)); u = i / n; tone = LOW + (BARK8 * 1.12 - LOW) * (.25 + .75 * u); m = P.poly(k); P.lay(tone, m); P.on(HI, m * np.clip((by - P.y) / l - .45, 0, 1) * .75)
def earth(P, x0, x1, y0, y1, at):
    """the wall's own earth behind the roots, soft at its edges: where the wall's face bends in over the bed's side the wood's dark stood in the gap, flat"""
    t = Image.open(os.path.join(sys.argv[1], 'src/assets/w8/ground-slate.webp')).convert('RGB').crop((at[0], at[1], at[0] + 400, at[1] + 760)); k = P.Z * 600 / 1024; t = np.asarray(t.resize((round(400 * k), round(760 * k)), Image.LANCZOS)).astype(np.float32); h, w = P.x.shape; t = np.tile(t, (h // t.shape[0] + 1, w // t.shape[1] + 1, 1))[:h, :w]
    n = nd.gaussian_filter(np.random.default_rng(at[0]).normal(0, 1, (P.h, P.w)), 9); n = cv2.resize((n / n.std()).astype(np.float32), (w, h)) * 3.5; e = lambda v, a: np.clip(v / a, 0, 1); a = e(P.x + n - x0, 13) * e(x1 - P.x + n, 9) * e(P.y + n - y0, 22) * e(y1 - P.y + n, 30); P.lay(t * DIM + np.array((2., 1, 3)), a * a * (3 - 2 * a))
DIM = .66
def flower(P, x, y, r):
    P = near(P, x - r * 2, y - r * 2, x + r * 2, y + r * 2)
    for a in np.linspace(.3, 6.58, 6)[:-1]: h = np.hypot((P.x - x - r * .62 * math.cos(a)) / (r * .52), (P.y - y - r * .62 * math.sin(a)) / (r * .52)); P.lay(INK8, np.clip((1.28 - h) * 5, 0, 1)); P.lay((176, 184, 210), np.clip((1 - h) * 6, 0, 1))
    P.lay((120, 122, 150), np.clip((1 - np.hypot(P.x - x, P.y - y) / (r * .34)) * 6, 0, 1))
def out2(P, n, fade=None):
    if fade: P.o[..., 3] *= np.clip((fade[1] - P.y) / (fade[1] - fade[0]), 0, 1)
    p = P.o.astype(np.float32).copy(); p[..., :3] *= p[..., 3:]; p = cv2.resize(p, (P.w * 2, P.h * 2), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:], 1e-3); p[..., 3] *= 255; im = Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBA'); im.save(f'{out}/{n}.webp', quality=84, method=6); print(n, im.size); return im
if __name__ == '__main__':
    # the corners: the wall's face at x 60, the bed's top at y 110; the line where the bed goes in under the wall at x 20, from there down. Two, so that a hole is not the same left and right
    X, Y = 72, 110; big = []
    for n, roots, tufts, flowers in (
        ('slate-pit', (([(X - 16, 40, 1.4), (X - 6, 72, 2.2), (X - 13, 104, 2.8), (X - 5, 134, 2.7), (X - 17, 170, 2.3), (X - 12, 206, 1.6), (X - 21, 238, .5)], 3, .82),
                       ([(X - 34, 58, 3), (X - 26, 92, 5.4), (X - 35, 128, 7.2), (X - 46, 160, 7.8), (X - 39, 198, 7), (X - 34, 232, 6), (X - 45, 276, 4.8), (X - 40, 318, 3.4), (X - 44, 372, 1.6)], 1, 1.),
                       ([(X - 41, 196, 3), (X - 52, 222, 3), (X - 50, 258, 2.2), (X - 57, 290, .5)], 9, .88), ([(X - 33, 236, 2.4), (X - 20, 262, 2.2), (X - 24, 300, 1.4), (X - 15, 326, .5)], 8, .84),
                       ([(X - 12, 84, 2.4), (X + 2, 104, 3.6), (X + 20, 115, 3.4), (X + 41, 116, 2.4), (X + 54, 127, 1.5), (X + 56, 143, .5)], 5, .94)),
         ((X - 6, Y + 4, 13, 24, 1), (X + 12, Y + 3, 13, 14, 2), (X + 38, Y + 3, 13, 21, 3), (X + 60, Y + 4, 13, 12, 6), (X + 82, Y + 4, 11, 16, 4), (X + 98, Y + 5, 8, 8, 5)), ((26, 1, 4.2), (72, 2, 3.4))),
        ('slate-pit-far', (([(X - 30, 46, 2), (X - 20, 84, 4.2), (X - 24, 118, 5.6), (X - 38, 148, 6), (X - 47, 184, 5.4), (X - 40, 226, 4.4), (X - 37, 268, 3.2), (X - 45, 316, 2), (X - 42, 356, .8)], 21, .96),
                       ([(X - 38, 150, 3), (X - 27, 180, 4), (X - 31, 218, 3.6), (X - 42, 252, 3), (X - 46, 300, 2.4), (X - 39, 344, 1.6), (X - 41, 376, .8)], 22, .86), ([(X - 27, 184, 1.8), (X - 13, 206, 1.8), (X - 11, 234, 1.2), (X - 4, 256, .5)], 23, .82),
                       ([(X - 14, 58, 1.4), (X - 4, 88, 2.4), (X - 8, 118, 2.4), (X + 4, 142, 1.8), (X + 1, 170, .5)], 24, .84)),
         ((X - 8, Y + 4, 11, 17, 31), (X + 8, Y + 4, 13, 23, 32), (X + 32, Y + 3, 12, 11, 33), (X + 54, Y + 3, 13, 18, 34), (X + 78, Y + 4, 12, 12, 35), (X + 96, Y + 5, 9, 9, 36)), ((44, 2, 3.8), (20, 3, 3.2)))):
        P = Pic(182, 440); earth(P, 3, X + 13, Y + 34, 436, (120, 90) if n == 'slate-pit' else (560, 160)); earth(P, X - 62, X - 17, 18, 96, (300, 200)); [root(P, r, k, t) for r, k, t in roots]; [tuft(P, x, y, k, l, q) for x, y, k, l, q in tufts]; [flower(P, X + x, Y + y, r) for x, y, r in flowers]; big.append(out2(P, n, (400, 438)))
    c, t = big[0], big[1].transpose(Image.FLIP_LEFT_RIGHT)
    M = Pic(130, 60)
    for x, y, n, l, s in ((18, 40, 9, 11, 11), (40, 38, 13, 21, 12), (64, 40, 11, 13, 13), (88, 38, 13, 18, 14), (110, 41, 9, 10, 15)): tuft(M, x, y, n, l, s)
    flower(M, 54, 38, 4); flower(M, 101, 40, 3.2); m = out2(M, 'slate-pit-mid')
    L = Image.new('RGB', (900, 800), (46, 52, 74)); L.paste(c, (20, 10), c); L.paste(m, (420, 100), m); L.paste(t, (540, 10), t); L.save(out + '/pit-look.png')
