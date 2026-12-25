"""WORLD 9'S GROUND, THE SET (ART-W6, 12-25), $0: what strip.webp shows (the lead's yes, 12-25, 3:53 PM ET), as pieces that repeat.   python3 set.py <repo> <out>     3 dots a px, but for the lava (2)
  hot      240 x 58, repeats; the ground's line at y 8. hot-l, hot-r: its two ends, 30 wide    wave  24 x 60, the air that trembles
  earth    120 x 40, repeats; soft dark earth, its line at y 8      shade  260 x 40, laid over any ground: only darkness with holes of light in it; line at y 6      alive  130 x 30: what grows in the cool, foot at y 27
  crust, crust-cracked, crust-broken-l, crust-broken-r      lava  240 x 130, repeats, its top at y 6      bubble  12 x 12"""
import sys, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
repo, out = sys.argv[1:3]; G = repo + '/src/assets/'; INK = np.array((24, 18, 24.)); T2 = 2 * math.pi; ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); A = lambda p: np.asarray(Image.open(G + p).convert('RGBA')).astype(np.float32); done = {}
class Pic:
    def __init__(s, w, h, k=3, over=2): s.w, s.h, s.k, s.Z = w, h, k, k * over; s.y, s.x = np.mgrid[0:h * s.Z, 0:w * s.Z].astype(np.float32) / s.Z; s.o = np.zeros((h * s.Z, w * s.Z, 4))
    def lay(s, c, k): k = np.clip(k, 0, 1)[..., None]; a = s.o[..., 3:] * (1 - k) + k; s.o[..., :3] = np.where(a > 1e-4, (s.o[..., :3] * s.o[..., 3:] * (1 - k) + np.asarray(c, float) * k) / np.maximum(a, 1e-4), 0); s.o[..., 3:] = a
    def on(s, c, k): k = np.clip(k, 0, 1)[..., None]; s.o[..., :3] = s.o[..., :3] * (1 - k) + np.asarray(c, float) * k
    def noise(s, sx, sy, seed): r = np.random.default_rng(seed).normal(0, 1, s.x.shape); r = nd.gaussian_filter(r, (sy * s.Z, sx * s.Z), mode=('nearest', 'wrap')); return r / r.std()
    def poly(s, p, soft=1.): m = np.zeros(s.x.shape, np.uint8); [cv2.fillPoly(m, [np.int32((np.array(p, float) + (dx, 0)) * s.Z * 16)], 255, cv2.LINE_AA, 4) for dx in (-s.w, 0, s.w)]; return nd.gaussian_filter(m / 255., soft)
    def line(s, p, w, soft=.8): m = np.zeros(s.x.shape, np.uint8); [cv2.polylines(m, [np.int32((np.array(p, float) + (dx, 0)) * s.Z * 16)], False, 255, max(1, round(w * s.Z)), cv2.LINE_AA, 4) for dx in (-s.w, 0, s.w)]; return nd.gaussian_filter(m / 255., soft)
    def arr(s): p = s.o.astype(np.float32).copy(); p[..., :3] *= p[..., 3:]; p = cv2.resize(p, (s.w * s.k, s.h * s.k), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:], 1e-3); p[..., 3] *= 255; return np.clip(p, 0, 255)
def scaled(a, w): p = a.copy(); p[..., :3] *= p[..., 3:] / 255; p = np.clip(cv2.resize(p, (round(w * 3), round(w * 3 * a.shape[0] / a.shape[1])), interpolation=cv2.INTER_AREA if w * 3 < a.shape[1] else cv2.INTER_CUBIC), 0, 255); p[..., :3] = np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255, .01), 0, 255); return p
# --- HOT
W, Y = 240, 8; P = Pic(W, 58); rng = np.random.default_rng(12); xx, yy = P.x, P.y; w1 = lambda n, a=0: np.sin(xx * T2 * n / W + a); edge = Y + .7 * w1(2) + .5 * w1(5, 1); d = yy - edge
px = np.array([((x + rng.uniform(-8, 8)) % W, Y + r * 11 + rng.uniform(-3.2, 3.2) + 1.5) for r in range(0, 5) for x in np.arange((r % 2) * 13, W + (r % 2) * 13 - 1, W / 9)]); wx, wy = 2.2 * P.noise(4, 3, 21), 1.2 * P.noise(4, 2, 22)
D = np.stack([np.hypot((xx + wx - a + W / 2) % W - W / 2, (yy + wy - c) * 1.9) for a, c in px]); o = np.argsort(D, 0)[:2]; d1, d2 = np.take_along_axis(D, o, 0); gap = d2 - d1; ci = o[0]; cy = px[ci][..., 1]; tone = np.array([rng.uniform(.93, 1.07) for _ in px])[ci]
wob = 2.4 * w1(6) + 1.2 * w1(13, 2); up = 3.0 * ss(11, 0, gap) ** 1.6; tl = np.where(gap > 1.7, edge - up, edge); m = nd.gaussian_filter((yy > tl).astype(float), 1.); bed = m * ss(28, 22, d + wob)
P.lay((104, 50, 42), m * ss(46, 27, d + wob) * .55); P.lay(np.array((226, 172, 130.)) * tone[..., None] * (1.06 - .012 * np.clip(d, 0, 30))[..., None] * (1 + .03 * P.noise(3, 1.5, 2))[..., None], bed)
P.on((86, 38, 34), bed * ss(2.6, 1.3, gap) * (d > -.4)); P.on((250, 210, 170), bed * ss(2.6, 3.4, gap) * ss(7.5, 4, gap) * (yy < cy) * .75); P.on((166, 98, 74), bed * ss(2.6, 3.6, gap) * ss(11, 4, gap) * (yy > cy) * .6)
for a, c in px + rng.uniform(-4, 2, px.shape): P.on((150, 92, 70), P.line([(a, c), (a + rng.uniform(3, 7), c + rng.uniform(-1, 2)), (a + rng.uniform(7, 11), c + rng.uniform(-1, 3))], .55) * bed * (gap > 4) * .7)
P.lay(INK, np.clip(1.1 - np.abs(yy - tl) / .62, 0, 1) * (gap > 1.2)); H = P.arr(); done['hot'] = H
ex = np.arange(90)[None, :] / 3.; ey = np.arange(58 * 3)[:, None] / 3.; jag = 5 + 2.6 * np.sin(ey / 3.1) + 1.7 * np.sin(ey / 1.3 + 1) + ss(18, 46, ey) * 14
L = H[:, -90:].copy(); L[..., 3] *= np.clip((ex - jag) * 2, 0, 1); dk = np.clip(1.2 - np.abs(ex - jag - .8) / .9, 0, 1)[..., None] * (ey[..., None] < 34); L[..., :3] = L[..., :3] * (1 - dk * .8) + np.array((86, 38, 34)) * dk * .8; R = H[:, :90].copy(); R[..., 3] *= np.clip((ex - jag) * 2, 0, 1)[:, ::-1]; R[..., :3] = R[..., :3] * (1 - dk[:, ::-1] * .8) + np.array((86, 38, 34)) * dk[:, ::-1] * .8; done['hot-l'], done['hot-r'] = L, R
P = Pic(24, 60); t = np.arange(0, 56, .7); [P.lay((255, 246, 232), P.line([(x + 2.8 * math.sin(u / 6. + x), 58 - u) for u in t[t < h]], 1.4) * np.sin(np.clip((58 - P.y) / h, 0, 1) * math.pi) * .9) for x, h in ((5, 38), (12, 55), (19, 32))]; done['wave'] = P.arr()
# --- SOFT EARTH: dark, crumbly, heaped; a worm's hole, two roots; nothing on it but what he plants
W = 120; P = Pic(W, 40); xx, yy = P.x, P.y; rng = np.random.default_rng(3); w1 = lambda n, a=0: np.sin(xx * T2 * n / W + a); top = 8 - 2.6 * np.abs(w1(2, .4)) ** .8 - 1.5 * np.abs(w1(4.5, 1)) ** .8 - .8 * np.abs(w1(9)); d = yy - top; m = nd.gaussian_filter((d > 0).astype(float), 1.) * ss(32, 26, d + 2 * w1(5) + 1.3 * w1(11, 2)); P.lay(np.array((92, 58, 46.)) * (1.22 - .017 * np.clip(d, 0, 30) + .09 * P.noise(2, 1.4, 3))[..., None], m)
for i in range(95):
    x, y, r = rng.uniform(0, W), rng.uniform(7, 33), rng.uniform(.9, 2.7); q = [(x + r * rng.uniform(.8, 1.2) * math.cos(b), y + r * .8 * rng.uniform(.8, 1.2) * math.sin(b)) for b in np.linspace(0, T2, 9)[:-1]]; P.on((44, 26, 26), P.poly([(a + .5, b + .8) for a, b in q]) * m * .7); P.on(np.array((136, 90, 66.)) * rng.uniform(.72, 1.12), P.poly(q) * m)
P.on((178, 126, 92), ss(3., 1.2, d) * m * .7); P.lay(INK, np.clip(1.15 - np.abs(d) / .62, 0, 1)); done['earth'] = P.arr()
E_ = done['earth']; ey = np.arange(120)[:, None] / 3.; ex = np.arange(54)[None, :] / 3.; jag = 3 + 2.4 * np.sin(ey / 2.9 + 1) + 1.2 * np.sin(ey / 1.2) + ss(12, 34, ey) * 9; done['earth-l'] = E_[:, -54:].copy(); done['earth-l'][..., 3] *= np.clip((ex - jag) * 2, 0, 1); done['earth-r'] = E_[:, :54].copy(); done['earth-r'][..., 3] *= np.clip((ex - jag) * 2, 0, 1)[:, ::-1]
# --- SHADE: darkness alone, in the outline of a crown, with holes of light
P = Pic(260, 40); X, d = P.x, P.y - 6; sh = np.zeros(X.shape)
for x, r, h in ((14, 13, 9), (34, 19, 14), (62, 21, 17), (92, 20, 13), (122, 22, 18), (152, 20, 14), (182, 21, 17), (212, 19, 13), (238, 18, 14), (249, 10, 8)): sh = np.maximum(sh, np.clip((1 - np.hypot((X - x) / r, (d - 4) / h)) * 14, 0, 1))
rng = np.random.default_rng(9)
for x in np.arange(20, 246, 13.): a, b, x, y = rng.uniform(2.2, 4.8), rng.uniform(.9, 1.6), x + rng.uniform(-4, 4), rng.uniform(3.4, 12.5); sh = np.minimum(sh, 1 - .9 * np.clip((1 - np.hypot((X - x) / a, (d - y) / b)) * 4, 0, 1))
P.lay((20, 14, 38), nd.gaussian_filter(sh, 1.1) * ss(-.6, .4, d) * .5); done['shade'] = P.arr()
P = Pic(130, 30)
for x, h in ((9, 8), (16, 6), (44, 7), (52, 9), (92, 6), (113, 8), (120, 6)):
    for t in (-.75, -.1, .6): q = [(x - 1.1, 28), (x + t * h * .35 - .9, 26.5 - h * .55), (x + t * h, 26.5 - h * (1.15 - .3 * abs(t))), (x + t * h * .35 + 1., 27 - h * .5), (x + 1.1, 28)]; P.lay((98, 150, 66), P.poly(q, .7)); P.lay((36, 60, 36), P.line(q, .55, .5) * .9)
al = P.arr()
for x0, x1, x, w_, f in ((342, 384, 72, 17, 0), (342, 384, 101, 13, 1), (342, 384, 28, 14, 1)):
    q = A('ground/w9.webp')[2050:2108, x0:x1].copy(); sat = q[..., :3].max(-1) - q[..., :3].min(-1); q[..., 3] *= np.where(np.arange(58)[:, None] > 40, np.clip((sat - 26) / 10, 0, 1), 1); q[..., :3] = np.clip((q[..., :3] - 60) * 1.3 + 74, 0, 255); q = scaled(q[:, ::-1] if f else q, w_); y = 84 - q.shape[0]; x = round(x * 3 - q.shape[1] / 2); b = al[y:y + q.shape[0], x:x + q.shape[1]]; k = q[..., 3:] / 255; b[..., :3] = np.where(b[..., 3:] * (1 - k) + 255 * k > 1, (b[..., :3] * b[..., 3:] / 255 * (1 - k) + q[..., :3] * k) / np.maximum(b[..., 3:] / 255 * (1 - k) + k, .01), 0); b[..., 3:] = b[..., 3:] * (1 - k) + 255 * k
done['alive'] = al
# --- CRUST in its three states, black: the slabs World 9 owns
KIT = A('kits/w9.webp')
def black(box, glow):
    c = KIT[box[1]:box[3], box[0]:box[2]].copy(); lb, n = nd.label(c[..., 3] > 60); c[..., 3] *= nd.binary_dilation(lb == 1 + np.argmax(nd.sum(np.ones(lb.shape), lb, range(1, n + 1))), iterations=2); q = c[..., :3]; hot = np.clip((q[..., 0] - q[..., 2] - 46) / 40, 0, 1)[..., None] if glow else 0; g = q.mean(-1, keepdims=True); green = nd.gaussian_filter(nd.maximum_filter(np.clip((q[..., 1] - q[..., 2] - 4) / 10, 0, 1), 7), 2)[..., None]; b = g * np.array((.98, .92, 1.04)) * (1 - green * .35); lum = b.mean(-1, keepdims=True); b = np.clip((b - 22) * .80 + 13, 0, 255) * (1 + .55 * np.clip((lum - 62) / 40, 0, 1)); c[..., :3] = np.clip(b * (1 - hot) + np.clip(q * 1.12, 0, 255) * hot, 0, 255)
    ys = np.arange(c.shape[0])[:, None]; low = c.shape[0] - np.argmax(c[::-1, :, 3] > 60, 0); lit = np.exp(-((ys - low + 14) / 13.) ** 2)[..., None] * .42; c[..., :3] = c[..., :3] * (1 - lit) + np.array((235, 116, 40)) * lit; return c
for n, box, g, w_ in (('crust', (1028, 798, 1588, 940), 0, 112), ('crust-cracked', (0, 950, 562, 1068), 1, 112), ('crust-broken-l', (478, 795, 748, 940), 1, 54), ('crust-broken-r', (750, 795, 1030, 940), 1, 56)): done[n] = scaled(black(box, g), w_)
# --- LAVA
W = 240; P = Pic(W, 130, 2, 2); xx = P.x; w1 = lambda n, a=0: np.sin(xx * T2 * n / W + a); lt = 6 + 1.2 * w1(4); q = P.y - lt; m = nd.gaussian_filter((q > 0).astype(float), .8); w_ = q + 3.2 * np.sin(xx * T2 * 2 / W + q / 13) + 2.0 * np.sin(xx * T2 * 5 / W - q / 9) + 1.4 * P.noise(12, 3, 7); v = np.clip(1.04 - q / 105 + .10 * np.sin(w_ / 3.1) + .02 * P.noise(8, 1.4, 8), 0, 1); lev = v * 9; v = (np.floor(lev) + ss(.3, .7, lev - np.floor(lev))) / 9
P.lay(np.stack([np.interp(v, (0, .3, .6, .82, 1), c) for c in ((120, 214, 250, 255, 255), (22, 60, 126, 196, 238), (26, 24, 26, 60, 150))], -1), m); P.on((214, 84, 26), np.clip(1 - np.abs(np.mod(w_ / 3.1 / T2, 1) - .5) / .035, 0, 1) * ss(6, 12, q) * .55 * ss(.2, .9, P.noise(9, 2, 31) + .4)); P.on((255, 250, 214), ss(3, 1.4, q) * .95); P.on((255, 236, 150), P.line([(x, 14 + 1.6 * math.sin(x * T2 * 3 / W)) for x in np.arange(0, W + 1, 2.)], 1.6) * ss(0, .8, P.noise(14, 9, 33))); done['lava'] = P.arr()
P = Pic(12, 12); h = np.hypot(P.x - 6, P.y - 6); P.lay((190, 58, 24), np.clip((5.4 - h) * 3, 0, 1)); P.on((255, 214, 92), np.clip((4.4 - h) * 3, 0, 1)); P.on((255, 252, 226), np.exp(-((P.x - 4.4) ** 2 + (P.y - 4) ** 2) / 1.6)); done['bubble'] = P.arr()
for n, a in done.items(): Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGBA').save(f'{out}/{n}.png'); print(n, a.shape[1], a.shape[0])
look = Image.new('RGB', (1480, 1000), (150, 140, 160)); i = lambda n: Image.open(f'{out}/{n}.png')
for n, x, y in (('hot-l', 10, 10), ('hot', 100, 10), ('hot-r', 820, 10), ('wave', 930, 10), ('earth', 1010, 20), ('earth', 1370, 20), ('shade', 10, 210), ('alive', 830, 210), ('crust', 10, 350), ('crust-cracked', 380, 350), ('crust-broken-l', 740, 350), ('crust-broken-r', 910, 350), ('lava', 10, 500), ('lava', 490, 500), ('bubble', 1100, 380)): look.paste(i(n), (x, y), i(n))
look.save(out + '/_set.png')
