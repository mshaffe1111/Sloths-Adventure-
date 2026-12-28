"""9-2's NOON OUTSIDE (ART-W6, 12-27; the lead's yes to the test picture): the dawn hour's four strips at noon: blue, white clouds, green ground, a river; the mountain smokes. $0.
   python3 noon.py <repo> <out>   (after bigtrees.py <repo> <out>: the big trees stand in the MIDDLE strip, he climbs past them)   -> w9noon-{sky,far,mid,near}.webp, the dawn strips' own sizes"""
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; load = lambda n: np.asarray(Image.open(f'{root}/src/assets/backdrops/w9dawn-{n}.webp').convert('RGBA')).astype(np.float32); ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1))
f = np.dstack([np.asarray(Image.open(out + '/far-bare.png').convert('RGB')).astype(np.float32), load('far')[..., 3]]); h, w = f.shape[:2]; m = np.zeros((h, w), np.uint8); [cv2.ellipse(m, (x, y), (a, b), 0, 0, 360, 255, -1) for x, y, a, b in ((1098, 436, 64, 34), (1754, 472, 40, 18), (1366, 646, 22, 14), (985, 612, 30, 12), (2042, 384, 34, 84))]; a = cv2.inpaint(f[..., :3].astype(np.uint8), m, 7, cv2.INPAINT_TELEA).astype(np.float32)   # (the stones that fly far off: gone)
def paint(a, v, ground=.60, far_=True):
    """`v` 0 to 1 down the picture"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; l = a.mean(-1) / 255; hot = ss((r - b - 70) / 60) * ss((r - g * 1.15 - 30) / 50); green = ss((g - r * .92 - 4) / 14) * (1 - hot); sky = ss((r - 150) / 50) * ss((.80 - v) * 9) * (1 - hot) * far_; q = nd.gaussian_filter(sky, 3); L = np.clip(.80 + .22 * (nd.gaussian_filter(l * sky, (60, 120)) / np.maximum(nd.gaussian_filter(sky, (60, 120)), .05) - .78), .6, .9)   # (the dawn's own clouds and their lines: gone, the sky is one blue)
    o = np.stack([l * 118 + 46, l * 168 + 58, l * 206 + 66], -1); blue = np.stack([92 + 150 * v ** 1.3 + (L - .75) * 160, 172 + 78 * v ** 1.2 + (L - .75) * 120, 232 + 14 * v + (L - .75) * 60], -1); o = o * (1 - sky[..., None]) + sky[..., None] * blue
    low = ss((v - ground) / .10) * (1 - sky); o = o * (1 - low[..., None]) + np.stack([l * 210 + 34, l * 232 + 52, l * 120 + 34], -1) * low[..., None]; leaf = np.stack([l * 210 + 6, l * 300 + 22, l * 120 + 8], -1); o = o * (1 - green[..., None]) + leaf * green[..., None]
    river = hot * ss((v - ground - .02) / .04); o = o * (1 - river[..., None]) + np.stack([96 + 110 * l, 176 + 70 * l, 214 + 34 * l], -1) * river[..., None]; up = hot * (1 - ss((v - ground - .02) / .04)); return o * (1 - up[..., None]) + a * up[..., None], sky
v = np.arange(h)[:, None] / h; o, sky = paint(a, v)
# (left of the mountain nothing stands in the sky over the trees: what is dark there is a cloud of the dawn's; the mountain's own smoke is white, for it is noon)
xx = np.arange(w)[None] * np.ones((h, 1)); yy = np.arange(h)[:, None] * np.ones((1, w)); L0 = nd.grey_closing(a.mean(-1), 11, mode='wrap') / 255; pale = ss((nd.gaussian_filter(L0, 1.2) - .43) / .07)   # (thin dark lines closed: the old clouds'; trunks and crowns stay)
gr = ss((a[..., 1] - a[..., 0] * .92 - 4) / 14); solid = nd.gaussian_filter(nd.grey_opening(nd.grey_dilation(np.maximum(1 - pale, gr), 3), 7), 1.); left = ss((1950 - xx) / 40) * ss((640 - yy) / 60); right = ss((xx - 2380) / 190) * ss((520 - yy) / 60); free = np.maximum(left, right) * (1 - np.clip(solid * 1.15, 0, 1)); blue = np.stack([92 + 150 * v ** 1.3 + 8, 172 + 78 * v ** 1.2 + 6, 232 + 14 * v + 3], -1) * np.ones((h, w, 1)); o = o * (1 - free[..., None]) + blue * free[..., None]; sky = np.maximum(sky, free)
puff = (1 - sky) * ss((540 - yy) / 60) * ss((xx - 1960) / 60) * (a[..., 0] - a[..., 2] < 70) * ss((2560 - xx) / 60); g = nd.gaussian_filter(a.mean(-1), 1.5); o = o * (1 - .72 * puff[..., None]) + .72 * puff[..., None] * np.clip(np.stack([g * .92 + 84, g * .94 + 90, g * .92 + 104], -1), 0, 252)
def cloud(o, cx, cy, wd, seed):
    """heaps, flat below, white with a cool belly; behind the trees; it goes on over the strip's end"""
    r = np.random.default_rng(seed); hh = round(wd * .62); yy, xx = np.mgrid[0:hh, 0:wd].astype(np.float32); D = np.full(xx.shape, -99., np.float32); top = np.zeros(xx.shape, np.float32)
    for i in range(9): u = (i + .5) / 9; q = wd * (.075 + .125 * np.sin(u * np.pi) ** 1.3 * r.uniform(.72, 1.25)); x, y = wd * (.12 + .76 * u), hh * .74 - q * .62; d = q - np.hypot(xx - x, (yy - y) * 1.05); top = np.where(d > D, (y - yy) / q, top); D = np.maximum(D, d)
    D = np.minimum(D, (hh * .80 - yy) + 2.6 * np.sin(xx / 16)); al = np.clip(D / 1.6 + .5, 0, 1); t = ss((top + .6) / .6)[..., None]; c = np.array((255, 254, 248.)) * t + np.array((186, 212, 236.)) * (1 - t); X = (np.arange(wd) + cx - wd // 2) % w; Y = np.arange(hh) + cy - hh // 2; ok = (Y >= 0) & (Y < h); I = np.ix_(Y[ok], X); A = (al[ok] * sky[I] * .96)[..., None]; o[I] = o[I] * (1 - A) + c[ok] * A
for cx, cy, wd, s in ((300, 250, 420, 1), (1020, 200, 560, 5), (1560, 420, 330, 3), (760, 520, 260, 8), (1900, 150, 380, 11), (2560, 300, 300, 4)): cloud(o, cx, cy, wd, s)
top = o[:3].mean((0, 1)); s = load('sky'); sh = s.shape[0]; k = np.clip(np.arange(sh) / (sh - 1), 0, 1)[:, None, None]; res = {'far': np.dstack([o, f[..., 3]]), 'sky': np.dstack([(np.array((58, 138, 216.)) * (1 - k) + top * k) * np.ones(s.shape[:2] + (1,)), s[..., 3]])}
# (the middle strip: the rose hour's, whose rock and trees are whole to their tops; behind them the big trees, as large as they stood in the far one. x: their left edge in it)
# (and it is wider than the others, 2866: at 2113 it came round again inside one view, sideways, and the same tree stood on both sides of the shaft. Between its two halves its own low rocks once there and back)
TREES = (('left', 345, 264), ('right', 2640, 423))
wide = lambda q: np.concatenate([q[:, :900], q[:, 900:1276], q[:, 900:1277][:, ::-1], q[:, 900:]], 1)
def big(M):
    """the big trees in the noon's own light, under what the strip has; they go on over its end"""
    H_, W_ = M.shape[:2]; back = np.zeros_like(M)
    for n, x, y in TREES:
        t = np.asarray(Image.open(f'{out}/tree-{n}.png')).astype(np.float32); l = t[..., :3].mean(-1) / 255; g_ = ss((t[..., 1] - t[..., 0] * .92 - 4) / 14)[..., None]; c = np.stack([l * 268 + 26, l * 246 + 26, l * 188 + 26], -1) * (1 - g_) + np.stack([l * 220 + 4, l * 300 + 18, l * 118 + 8], -1) * g_
        X = (np.arange(t.shape[1]) + x) % W_; Y = np.arange(t.shape[0]) + y; ok = Y < H_; I = np.ix_(Y[ok], X); a_ = t[ok][..., 3:] / 255; b = back[I]; back[I] = np.dstack([b[..., :3] * (1 - a_) + c[ok] * a_, np.maximum(b[..., 3:], a_ * 255)])
    a_ = M[..., 3:] / 255; A_ = a_ + back[..., 3:] / 255 * (1 - a_); return np.dstack([(M[..., :3] * a_ + back[..., :3] * back[..., 3:] / 255 * (1 - a_)) / np.maximum(A_, 1e-3), A_ * 255])
rose = f'{root}/src/assets/backdrops/w9rose-mid.webp'
for n, dim in (('mid', .80), ('near', .56)): q = np.asarray(Image.open(sys.argv[3] if len(sys.argv) > 3 else rose).convert('RGBA')).astype(np.float32) if n == 'mid' else load(n); o_, _ = paint(q[..., :3], np.full(q.shape[:2], .9, np.float32), .6, False); res[n] = np.dstack([o_ * dim + np.array((8, 20, 26.)) * (1 - dim), q[..., 3]])
M_ = wide(res['mid']); lb_, n_ = nd.label(M_[..., 3] > 20); M_[..., 3] *= ~np.isin(lb_, 1 + np.where(nd.sum(M_[..., 3] > 20, lb_, range(1, n_ + 1)) < 900)[0]); res['mid'] = big(M_)   # (no tips of cut grass)
for n in res: res[n][..., :3] = (res[n][..., :3] - .1 * np.array((255, 74, 16.))) / .9   # (World 9 lays a red glow over its strips, scenery.ts '#ff4a10' at 0.1: taken off here beforehand)
for n, p in res.items(): Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8)).convert('RGB' if n == 'far' else 'RGBA').save(f'{out}/w9noon-{n}.webp', quality=80, method=5)
V = Image.new('RGB', (1500, 1500), (120, 170, 210)); y = 0
for n in ('sky', 'far', 'mid', 'near'): i = Image.open(f'{out}/w9noon-{n}.webp').convert('RGBA'); i = i.resize((1500, i.height * 1500 // i.width)); i = i.crop((0, 0, 1500, min(i.height, 520))) if n != 'near' else i.crop((0, i.height - 380, 1500, i.height)); V.paste(i, (0, y), i); y += min(i.height, 420) + 6
V.save(out + '/_noon.png')
