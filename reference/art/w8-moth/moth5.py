"""8-5's own paint, $0 (ART-W6, 12-25): THE MOTH he hangs on (a fat furry body, her back, two pairs of wings, a feeler, a foot; her eyes, brows and mouth stay the code's: they change with every push) and THE FLOWER
she is pushed on to (one petal in four tempers, the cup under it, the fat shut one and its bulge). Her wings are the great moth's own (w8-moonmoth/cut: petals of our moth orchids) in dusk grey, so the two are one kind; the flower is
painted here, broad, violet outside and gold within: 8-4's lights are World 5's white moonflower, and nobody shall sit down in this one.
   python3 moth5.py <game tree> <out dir>      4 dots for one px of the world"""
import sys, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; K = 4; rng = np.random.default_rng(15); INK = np.array((34, 28, 52.)); LUM = np.array((.3, .55, .15))
def save(a, n, crop=True): im = Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)); b = im.getbbox() if crop else None; im = im.crop(b) if b else im; im.save(f'{out}/{n}.webp', quality=92, method=6); print(n, im.size, 'px of the world', round(im.width / K, 1), round(im.height / K, 1), 'corner', b and (b[0] / K, b[1] / K)); return im
class Pic:
    def __init__(s, w, h, ox, oy): s.W, s.H, s.ox, s.oy = w * K, h * K, ox, oy; yy, xx = np.mgrid[0:s.H, 0:s.W]; s.x, s.y = (xx + .5) / K - ox, (yy + .5) / K - oy; s.c = np.zeros((s.H, s.W, 3)); s.a = np.zeros((s.H, s.W))
    def pt(s, p): return np.int32(np.round((np.array(p, float) + (s.ox, s.oy)) * K * 16))
    def put(s, col, m): m = np.clip(m, 0, 1); A = m + s.a * (1 - m); s.c = (np.asarray(col, float) * m[..., None] + s.c * (s.a * (1 - m))[..., None]) / np.maximum(A, 1e-4)[..., None]; s.a = A
    def hairs(s, roots, long, wide, turn, wild=.24):
        """tufts of fur: each a small bent blade from its root the way `turn` says"""
        m = np.zeros((s.H, s.W), np.uint8)
        for (x, y) in roots: t = turn(x, y) + rng.normal(0, wild); l = long * rng.uniform(.6, 1.15); d = np.array((math.cos(t), math.sin(t))); b = np.array((-d[1], d[0])) * wide / 2; e = np.array((rng.normal(0, .10), .16)) * l; p = np.array((x, y)); cv2.fillPoly(m, [s.pt([p - b, p + d * l * .55 - b * .75 + e * .4, p + d * l + e, p + d * l * .55 + b * .75 + e * .4, p + b])], 255, cv2.LINE_AA, 4)
        return m / 255.
    def ink(s, w=2.6): d = nd.distance_transform_edt(s.a < .5) / K; m = np.clip((w - d) * K / 2 + .5, 0, 1); A = s.a[..., None]; s.c = s.c * A + INK * (1 - A); s.a = np.maximum(s.a, m)
    def out(s): return np.dstack([s.c, s.a * 255])
def body(back):
    """round and fat (34 x 28 px from the middle), her fur every way outward and a little down; light on top; a ruff under her face"""
    p = Pic(100, 92, 50, 46); RX, RY = 32, 26; e = np.hypot(p.x / RX, p.y / RY); base = np.clip((1 - e) * 30 * K / 4, 0, 1); shade = np.clip(.5 - p.y / 52 - .10 * p.x / 34, 0, 1); lo, hi = np.array((178, 160, 158.)), np.array((250, 243, 226.))
    p.put(lo + (hi - lo) * np.clip(shade * 1.25, 0, 1)[..., None], base); out_ = lambda x, y: math.atan2(y / RY + .22 * min(1, 3 * abs(y / RY) + .2), x / RX)
    def ring(q, n, f=0, t=2 * math.pi): a = rng.uniform(f, t, n); r = q + rng.normal(0, .03, n); return [(RX * r_ * math.cos(b), RY * r_ * math.sin(b)) for r_, b in zip(r, a)]
    for q, n, l, w, k in ((.95, 170, 6.2, 6.4, .36), (.86, 150, 6.6, 6.2, .54), (.72, 120, 7, 6, .74), (.54, 90, 7, 6, .92), (.34, 60, 7, 6, 1.02), (.16, 30, 7, 6, 1.06), (.04, 10, 8, 7, 1.06)):  # (from her edge inward, each row over the one outside it)
        r = ring(q, n); up = [z for z in r if z[1] < 0]; dn = [z for z in r if z[1] >= 0]
        for part, f in ((dn, .80), (up, 1.)):
            m = p.hairs(part, l, w, out_); sh = np.clip(nd.gaussian_filter(m, K * .8) * 1.3 - m, 0, 1) * p.a; p.c = p.c * (1 - .10 * sh[..., None]); col = lo + (hi - lo) * np.clip(k * f * (.72 + .5 * shade), 0, 1.05)[..., None]; p.put(col, m)
    if back:  # (three soft bands across her back, and a tuft that stands up at the back of her head)
        for y0, w in ((-7, 2.6), (4, 3.4), (14, 3.0)): band = np.exp(-((p.y - y0 - 9 * (1 - (p.x / 34) ** 2) * .55) / w) ** 2) * (np.hypot(p.x / 30, p.y / 25) < 1); band = nd.gaussian_filter(band, K * .5) * (.75 + .25 * np.sin(p.x * 1.7 + p.y)); p.c = p.c * (1 - .34 * band[..., None]) + np.array((132, 112, 140)) * .34 * band[..., None]
        for a, l in ((-1.95, 13), (-1.55, 16), (-1.2, 14), (-1.7, 12)): m = p.hairs([(rng.normal(0, 2), -23)], l, 6, lambda x, y, a=a: a, .02); p.put(np.array((226, 214, 204)), m)
    else:  # (where her face is the fur lies short and pale; round it a thicker ruff)
        f = np.clip(1.25 - np.hypot(p.x / 25, (p.y + 3) / 17) ** 3, 0, 1); f = nd.gaussian_filter(f, K); p.c = p.c * (1 - .72 * f[..., None]) + (np.array((252, 247, 234)) * (1 - .05 * np.clip(p.y / 18, 0, 1))[..., None]) * .72 * f[..., None]
        for s in (-1, 1): c = np.exp(-((p.x - s * 21) / 4.6) ** 2 - ((p.y - 7) / 3.2) ** 2)[..., None]; p.c = p.c * (1 - .30 * c) + np.array((240, 150, 160)) * .30 * c
    p.ink(1.9); save(p.out(), 'back' if back else 'body', False)
def tint(a, tab):
    """a picture in other colours: its lights and darks along these"""
    l = a[..., :3] @ LUM; X = [t[0] for t in tab]; return np.dstack([np.stack([np.interp(l, X, [t[1][i] for t in tab]) for i in range(3)], -1), a[..., 3]])
load = lambda f: np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
def size(a, w): im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); return np.asarray(im.resize((round(w * K), round(w * K * im.height / im.width)), Image.LANCZOS)).astype(np.float32)
def rim(a, w=1.7, col=INK): p = int(w * K) + 3; a = np.pad(a, ((p, p), (p, p), (0, 0))); on = a[..., 3] > 127; d = nd.distance_transform_edt(~on) / K; m = np.clip((w - d) * K / 2 + .5, 0, 1); k = a[..., 3:] / 255; return np.dstack([a[..., :3] * k + col * (1 - k), np.maximum(a[..., 3], m * 255)])
if __name__ == '__main__':
    body(False); body(True)
    M = root and sys.argv[3]; W = [(0, (52, 44, 78)), (90, (98, 90, 128)), (170, (142, 134, 168)), (215, (182, 174, 202)), (245, (226, 220, 236))]
    for n, w in (('wing-up', 40), ('wing-low', 30)): save(rim(size(tint(load(f'{M}/{n}.webp'), W), w), 1.5), n)
    f = load(f'{M}/feeler.webp'); save(size(tint(f, [(0, (40, 34, 58)), (120, (120, 108, 130)), (220, (214, 204, 206))]), 17), 'feeler')
    p = Pic(16, 22, 8, 3); m = p.hairs([(0, 0)], 1, 1, lambda x, y: 1.5); q = np.zeros((p.H, p.W), np.uint8); cv2.fillPoly(q, [p.pt([(-2.6, 0), (-2.4, 9), (-4.6, 13.6), (-2.2, 14.6), (-.6, 12.4), (.4, 15.4), (2, 12.4), (4.2, 14), (3.8, 10.6), (2.6, 8), (2.6, 0)])], 255, cv2.LINE_AA, 4); p.put(np.array((120, 104, 118)), nd.gaussian_filter(q / 255., 1.2)); p.ink(1.4); save(p.out(), 'foot', False)
    # THE FLOWER. One petal, its foot at 0, 6 and its tip 54 px over that: as she finds it, the one behind, wide open (gold within), spent
    def petal(n, base, mid, tip, vein, w=15.5, wilt=0.):
        p = Pic(44, 74, 22, 62); h = [(w * math.sin(math.pi * min(1, max(0, t))) ** .72 * (1 - .22 * t), 6 - 61 * t) for t in np.linspace(0, 1, 40)]; q = np.zeros((p.H, p.W), np.uint8); jag = lambda i: wilt * (2.2 * math.sin(i * .42) + 1.0 * math.sin(i * .9 + 1)); cv2.fillPoly(q, [p.pt([(x + jag(i), y) for i, (x, y) in enumerate(h)] + [(-x + jag(i + 7), y) for i, (x, y) in list(enumerate(h))[::-1]])], 255, cv2.LINE_AA, 4); m = nd.gaussian_filter(q / 255., 1.)
        t = np.clip((6 - p.y) / 60, 0, 1); c = np.stack([np.interp(t, (0, .5, 1), v) for v in zip(base, mid, tip)], -1); d = nd.distance_transform_edt(m > .5) / K; c = c * (.86 + .14 * np.clip(d / 5, 0, 1))[..., None] * (1.05 - .13 * np.clip(p.x / 14, -1, 1))[..., None]; p.put(c, m)
        for k in (-.62, -.32, 0, .32, .62): L = np.exp(-((p.x - k * w * np.sin(np.pi * np.clip(t, .02, .98)) ** .8 * (1 - .25 * t)) / (.62 + .4 * (k == 0))) ** 2) * np.clip((.90 - abs(k) * .2 - t) * 6, 0, 1) * np.clip(t * 9, 0, 1); p.c = p.c * (1 - .30 * L[..., None]) + np.array(vein) * .30 * L[..., None]
        g = np.exp(-((p.x + 5.5) / 2.6) ** 2 - ((t - .60) / .17) ** 2) * (.5 - .4 * bool(wilt)); p.c = p.c + (255 - p.c) * g[..., None]; e = np.clip(1 - np.abs(d - 1.5) / 1.1, 0, 1)[..., None] * .35 * (p.a > .5)[..., None]; p.c = p.c + (255 - p.c) * e * (1 - .8 * bool(wilt)); p.ink(1.6); save(p.out(), n, False)
    V = (92, 66, 140); petal('petal', (150, 158, 132), (168, 146, 206), (216, 200, 236), V); petal('petal-far', (104, 104, 120), (118, 98, 160), (160, 142, 198), V); petal('petal-open', (255, 206, 92), (255, 238, 178), (232, 214, 238), (214, 150, 60)); petal('petal-spent', (84, 84, 84), (96, 88, 112), (120, 110, 130), (60, 52, 76), 13.5, 1.)
    # its cup: what the petals and the stalk grow out of, its middle at 0, 34 - 34
    p = Pic(48, 34, 24, 16); q = np.zeros((p.H, p.W), np.uint8); cv2.fillPoly(q, [p.pt([(-3, 12), (-9, 6), (-13, -3), (-16, -12), (-9, -6), (-5, -3), (-3, -10), (0, -14), (3, -10), (5, -3), (9, -6), (16, -12), (13, -3), (9, 6), (3, 12)])], 255, cv2.LINE_AA, 4); m = nd.gaussian_filter(q / 255., 1.6); p.put((np.array((96, 122, 92)) + np.array((52, 46, 34)) * np.clip((-p.x - p.y) / 18, -.6, 1)[..., None]), m); p.ink(1.6); save(p.out(), 'cup', False)
    # shut round her: fat, five petals folded over each other, their tips together on top; and the bulge she makes in it
    p = Pic(124, 104, 62, 88); f = lambda t, g=1.: (46 * g * math.sin(math.pi * t) ** .62 * (1 - .10 * t), 2 - 76 * t)
    def leaf(cx, g, tip, col, rot=0.):
        h = [f(t, g) for t in np.linspace(0, 1, 40)]; sh = lambda x, y, t: (x + cx * math.sin(math.pi * min(1, t * 1.02)) + tip * t ** 3, y); q = np.zeros((p.H, p.W), np.uint8); ts = np.linspace(0, 1, 40); cv2.fillPoly(q, [p.pt([sh(x, y, t) for (x, y), t in zip(h, ts)] + [sh(-x, y, t) for (x, y), t in list(zip(h, ts))[::-1]])], 255, cv2.LINE_AA, 4); m = nd.gaussian_filter(q / 255., 1.); d = nd.distance_transform_edt(m > .5) / K; t = np.clip((2 - p.y) / 76, 0, 1); c = np.stack([np.interp(t, (0, .22, .6, 1), v) for v in zip((132, 146, 118), (146, 122, 188), (176, 154, 212), (222, 206, 240))], -1) * col
        sha = np.clip(nd.gaussian_filter(m, K * 2.2) - m * 0, 0, 1) * (1 - m) * p.a; p.c = p.c * (1 - .38 * sha[..., None]); c = c * (1.10 - .26 * np.clip((p.x + 10) / 50, -.5, 1))[..., None]; p.put(c, m); e = np.clip(1 - d / 1.5, 0, 1) * (m > .5); p.c = p.c * (1 - .85 * e[..., None]) + INK * .85 * e[..., None]; e = np.clip(1 - np.abs(d - 2.6) / 1.1, 0, 1)[..., None] * (m > .5)[..., None] * .35; p.c = p.c + (255 - p.c) * e
    leaf(0, 1., 0, .74); leaf(-24, .56, 0, .92); leaf(24, .56, 0, .86); leaf(0, .55, 0, 1.04); p.ink(1.9); save(p.out(), 'shut', False)
    petal('petal-his', (250, 222, 226), (246, 188, 206), (252, 224, 232), (196, 92, 130), 14.)
    p = Pic(44, 40, 22, 20); e = np.hypot(p.x / 17, p.y / 15); m = np.clip((1 - e) * 15 * K / 2, 0, 1); p.put(np.array((172, 150, 208)) * (1.08 - .30 * np.clip((p.x + p.y) / 20, -.5, 1))[..., None], m); g = np.exp(-((p.x + 5) / 4) ** 2 - ((p.y + 6) / 3) ** 2)[..., None] * .55; p.c = p.c + (255 - p.c) * g; p.ink(1.9); save(p.out(), 'bulge', False)
