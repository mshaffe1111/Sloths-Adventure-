"""9-2's LIGHT AND HEAT (ART-W6, 12-28; the lead's yes to the test picture), $0.   python3 light.py <repo> <out>   -> crust-<name>.png, three dots a px, _light.png
 breath, rush  the heat, 120 x 240, it runs upward without a seam: folds that lean on one another, no edge anywhere, sparks and ash in it. White here: risePaint.ts dyes it, amber low and pale high
 noon   what falls through a hole he has made, 200 x 160: warm gold, broad and soft, its middle at 100; pool the light where it lands, 190 x 26
 day    a thin place in a roof lets the day in, 110 x 160: narrow and cool, soft at its sides, gone at its foot: beside the warm broad one it stays apart by color and width
 gap    the still light over an old gap, 170 x 170
 window a hole broken in the shaft's side wall, 68 x 156 (the shaft on its right, as crust-side), the light that comes in by it: spill, 150 x 190"""
import sys, math, numpy as np, cv2; from PIL import Image; from scipy import ndimage as nd
repo, out = sys.argv[1:3]; K = 3; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); tau = 2 * math.pi; done = {}
def grid(w, h): y, x = np.mgrid[0:h * K, 0:w * K].astype(np.float32); return (x + .5) / K, (y + .5) / K
def save(n, rgb, a): p = np.dstack([np.broadcast_to(np.asarray(rgb, np.float32), a.shape + (3,)), np.clip(a, 0, 1) * 255]); i = Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBA'); i.save(f'{out}/crust-{n}.png'); done[n] = i
def heat(strong):
    X, Y = grid(120, 240); H = 240; r = np.random.default_rng(6 + strong); c = 60 + 3.4 * np.sin(Y / H * tau) + 1.6 * np.sin(Y / H * tau * 2 + 1); u = (X - c) / (48 if strong else 45); body = np.exp(-np.abs(u) ** 2.8 * 1.25); f = np.zeros(X.shape, np.float32)
    for k in range(9 if strong else 7):
        o, w, a = (k / (8 if strong else 6) - .5) * 68 + r.uniform(-3, 3), r.uniform(3.4, 6.5) if strong else r.uniform(6, 12), r.uniform(3, 6) if strong else r.uniform(11, 17); n, s, s2 = 1 + (k % 2), r.uniform(0, tau), r.uniform(0, tau); q = o + a * np.sin(Y / H * tau * n + s) + a * .3 * np.sin(Y / H * tau * (n + 1) + s2); f += np.exp(-((X - c - q) / w) ** 2) * (.5 + .5 * np.sin(Y / H * tau * (1 + k % 3) + s2)) * (.62 if not strong else .72)
    a = body * ((.34 + .52 * f) if strong else (.10 + .46 * f)); a = np.clip(a, 0, .92 if strong else .74); rgb = np.zeros(X.shape + (3,), np.float32) + (255, 252, 244)
    def spot(x, y, rr, col, al, long=1.):
        nonlocal a, rgb
        for d in (-H, 0, H): m = np.clip((rr - np.hypot(X - x, (Y - y - d) / long)) * K + .5, 0, 1) * al; rgb = rgb * (1 - m[..., None]) + np.array(col, np.float32) * m[..., None]; a = np.maximum(a, m)
    for _ in range(9 if strong else 7): x, y, q = r.normal(60, 20), r.uniform(0, H), r.uniform(.8, 1.5); g = np.exp(-(((X - x) ** 2 + (Y - y) ** 2) / (q * 3.4) ** 2)) * .5; rgb = rgb * (1 - g[..., None]) + np.array((255, 150, 50), np.float32) * g[..., None]; a = np.maximum(a, g); spot(x, y, q, (255, 220, 130), 1., 2.4 if strong else 1.3)
    for _ in range(6): x, y, t = r.normal(60, 26), r.uniform(0, H), r.uniform(0, 3.1); e = np.clip((1 - np.hypot(((X - x) * math.cos(t) + (Y - y) * math.sin(t)) / r.uniform(2, 3), (-(X - x) * math.sin(t) + (Y - y) * math.cos(t)) / 1.1)) * 2.4, 0, 1) * .75; rgb = rgb * (1 - e[..., None]) + np.array((150, 140, 140), np.float32) * e[..., None]; a = np.maximum(a, e)
    save('rush' if strong else 'breath', rgb, a)
heat(False); heat(True)
X, Y = grid(200, 160); t = Y / 160; w = 50 + 20 * t; d = w - np.abs(X - 100); a = ss(d / (13 + 16 * t) + .45) * (1 - .42 * t) * (.90 + .10 * np.sin((X - 100) / w * 9 + 1) * np.sin((X - 100) / w * 4)); r = np.random.default_rng(3); a = a * .62
rgb = np.zeros(X.shape + (3,), np.float32) + (255, 206, 118)
for _ in range(16): x, y, q = r.normal(100, 26), r.uniform(8, 152), r.uniform(.6, 1.1); m = np.clip((q - np.hypot(X - x, Y - y)) * K + .5, 0, 1) * .9; a = np.maximum(a, m); rgb = rgb * (1 - m[..., None]) + np.array((255, 246, 206), np.float32) * m[..., None]
save('noon', rgb, a)
X, Y = grid(190, 26); e = np.exp(-(((X - 95) / 58) ** 2) ** 1.6) * np.exp(-((Y - 11) / 6.5) ** 2); save('pool', (255, 214, 130), e * .85)
X, Y = grid(110, 160); t = Y / 160; w = 21 + 15 * t; d = w - np.abs(X - 55); a = ss(d / (9 + 12 * t) + .30) * (.66 - .30 * t) * ss((1 - t) / .26) * (.93 + .07 * np.sin((X - 55) / w * 7 + .6)); save('day', (226, 238, 255), a); X, Y = grid(150, 24); save('daypool', (222, 236, 255), np.exp(-((X - 75) / 34) ** 2) * np.exp(-((Y - 12) / 5.) ** 2) * .5)   # (the lead, 12-28: no glass column, no lid at its foot)
# the window: the side wall's own picture with a hole broken through it; the broken edge is lit from outside
S_ = np.asarray(Image.open(out + '/crust-side.png').convert('RGBA')).astype(np.float32); X, Y = grid(68, 156); s = S_[60 * K:216 * K].copy(); r = np.random.default_rng(8); n = lambda q, sd: (lambda v: v / np.abs(v).max())(nd.gaussian_filter1d(np.random.default_rng(sd).normal(0, 1, q), 3.4 * K))
top, bot = 20 + 6.5 * n(68 * K, 1) + 5 * np.floor(X[0] / 15 % 2), 138 + 5.5 * n(68 * K, 2) - 6 * np.floor((X[0] + 6) / 15 % 2); d = np.minimum(Y - top[None], bot[None] - Y); hole = np.clip(d * K + .5, 0, 1); lit = np.exp(-((d + 4.2) / 2.6) ** 2) * (d < 0); s[..., :3] = s[..., :3] * (1 - .75 * lit[..., None]) + np.array((214, 222, 226), np.float32) * .75 * lit[..., None]; ink = np.exp(-((d + 1) / 1.2) ** 2); s[..., :3] = s[..., :3] * (1 - .9 * ink[..., None]) + np.array((20, 17, 21), np.float32) * .9 * ink[..., None]; s[..., 3] *= 1 - hole
i = Image.fromarray(np.clip(s, 0, 255).round().astype(np.uint8), 'RGBA'); i.save(out + '/crust-window.png'); done['window'] = i
X, Y = grid(150, 190); t = X / 150; c = 60 + 52 * t; d = (54 + 18 * t) - np.abs(Y - c); save('spill', (206, 232, 255), ss(d / (14 + 20 * t) + .3) * (1 - t) ** 1.2 * .55)
X, Y = grid(170, 170); t = 1 - Y / 170; w = 48 + 20 * t; save('gap', (214, 226, 244), ss((w - np.abs(X - 85)) / 26 + .2) * (1 - t) ** 1.1 * .44)   # (through an old gap, from below: still, cool, no heat)
L = Image.new('RGB', (1500, 760), (70, 62, 74)); x = 0
for n_, i in done.items(): i = i.resize((i.width // 3 * 1, i.height // 3)) if i.width > 500 and n_ not in ('noon',) else i; L.paste(i.resize((round(i.width * .5), round(i.height * .5))) if n_ != 'pool' else i, (x % 1500, 0 if n_ != 'pool' else 500), i.resize((round(i.width * .5), round(i.height * .5))) if n_ != 'pool' else i); x += round(i.width * .5) + 10 if n_ != 'pool' else 0
L.save(out + '/_light.png')
# HIS SHADOW on every floor under the hole he sits in: his own outline, lying, with his ears and tail (stuck.py's loaf and face.py's head), in a round of the noon that comes by him: shade 216 x 113, its foot at 118, 108; halo 190 x 120
import os
if os.path.exists(out + '/cat-loaf.png'):
    b, f = [Image.open(f'{out}/{n}.png').convert('RGBA') for n in ('cat-loaf', 'face-glad')]; c = Image.new('RGBA', b.size); c.alpha_composite(b); c.alpha_composite(f, ((124 + 14 - 58) * 3, (134 - 48 - 66) * 3)); a = np.asarray(c)[..., 3].astype(np.float32); a = (a > 120).astype(np.float32); a = a[(134 - 108) * 3:(134 + 5) * 3, (124 - 118) * 3:(124 + 98) * 3]; lb, n = nd.label(a); a = (lb == 1 + np.argmax(nd.sum(a, lb, range(1, n + 1)))).astype(np.float32); a = nd.binary_opening(a > .5, iterations=5).astype(np.float32); a = cv2.GaussianBlur(a, (0, 0), 3.2); Image.fromarray(np.dstack([np.broadcast_to(np.array((21, 16, 30), np.uint8), a.shape + (3,)), (a * 196).astype(np.uint8)]), 'RGBA').save(out + '/crust-shade.png')
    X, Y = grid(190, 120); e = np.exp(-(((X - 95) / 62) ** 2 + ((Y - 74) / 42) ** 2) ** 1.7); Image.fromarray(np.dstack([np.broadcast_to(np.array((255, 226, 158), np.uint8), e.shape + (3,)), (e * np.clip((116 - Y) / 14, 0, 1) * 116).astype(np.uint8)]), 'RGBA').save(out + '/crust-halo.png')
