"""9-2's SHAPES OF SMOKE (ART-W6, 12-28), $0: made up there with great care, each a little better: a sausage, a square, an egg, a ring.   python3 smoke.py <out>   -> smoke-<name>.png, three dots a px, the middle in the middle, smoke.json"""
import sys, math, json, numpy as np, cv2; from PIL import Image; ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1))
def smoke(kind, w, h, seed=1):
    """a shape of smoke, made with great care: puffs of many sizes round its line, white where the noon meets them, lilac below, its edge fraying"""
    r = np.random.default_rng(seed); k = 4; W_, H_ = round(w + 44), round(h + 44); y, x = np.mgrid[0:H_ * k, 0:W_ * k].astype(np.float32) / k; t = np.linspace(0, 2 * math.pi, 400)[:-1]; a, b = w / 2 - 7, h / 2 - 7; sq = lambda v, p: np.sign(v) * np.abs(v) ** p; p = .34 if kind == 'square' else 1.
    if kind == 'sausage': u = np.linspace(0, 1, 300); px, py = W_ / 2 + a * (2 * u - 1), H_ / 2 + 9 - 20 * np.sin(np.pi * u) + 3 * np.sin(u * 9)
    else: px, py = W_ / 2 + a * sq(np.cos(t), p) * (1 + (.10 * np.sin(t + .6) if kind == 'egg' else 0)), H_ / 2 + b * sq(np.sin(t), p)
    g = np.r_[0, np.cumsum(np.hypot(np.diff(px), np.diff(py)))]; n = round(g[-1] / 5.6); t = np.arange(n); px, py = np.interp(t * g[-1] / n, g, px), np.interp(t * g[-1] / n, g, py); D = np.full(x.shape, -99., np.float32); sh = np.zeros(x.shape, np.float32)
    for i in r.permutation(len(t)):
        q = r.uniform(5.2, 9.6) * (1.55 if kind == 'sausage' else 1.); cx, cy = px[i] + r.normal(0, 1.1), py[i] + r.normal(0, 1.1); d = q - np.hypot(x - cx, y - cy); on = d > D - (1.2 if d.max() > 0 else 0); sh = np.where(on & (d > 0), (cy - y) * .8 / q + (cx - x) * .25 / q, sh); D = np.maximum(D, d)
    for i in range(0 if kind == 'sausage' else 4): u = r.uniform(3.4, 6.0); q = r.uniform(1.8, 3.6); f = 1 + r.uniform(9, 13) / min(a, b); d = q - np.hypot(x - W_ / 2 - a * f * math.cos(u), y - H_ / 2 - b * f * math.sin(u)); D = np.maximum(D, d); sh = np.where(d > 0, .3, sh)
    l = ss((sh + .75) / 1.1)[..., None]; c = np.array((176, 170, 200.)) * (1 - l) + np.array((255, 252, 246.)) * l; rim = np.clip(1.2 - D, 0, 1)[..., None] * .45; c = c * (1 - rim) + np.array((112, 100, 136.)) * rim; return np.dstack([c, np.clip(D * 1.6 + .5, 0, 1) * 255]).astype(np.float32)
def heaps(w, h, L, warm=0., fade=None, flat=None):
    """puffs that lie on one another: L (x, y, how large), the first behind; white where the light meets them, cool or (`warm`) sandy below. Four dots a px"""
    y, x = np.mgrid[0:h * 4, 0:w * 4].astype(np.float32) / 4; D = np.full(x.shape, -99., np.float32); sh = np.zeros(x.shape, np.float32)
    for cx, cy, q in L: a = np.arctan2(y - cy, x - cx); d = q - np.hypot(x - cx, (y - cy) * 1.04) + .010 * q * np.sin(a * 5 + cx); v = (cy - y) * .82 / q + (cx - x) * .26 / q; on = d > np.minimum(D, 0) - (0 if q < 9 else .0); m = np.clip(d / 1.2, 0, 1); sh = sh * (1 - m) + v * m; D = np.maximum(D, d)
    if flat is not None: D = np.minimum(D, flat - y + 1.3 * np.sin(x / 8) + .8 * np.sin(x / 3.1))
    l = ss((sh + .8) / 1.15)[..., None]; low = np.array((178, 196, 222.)) * (1 - warm) + np.array((196, 178, 160.)) * warm; hi = np.array((255, 254, 250.)) * (1 - warm) + np.array((250, 242, 226.)) * warm; c = low * (1 - l) + hi * l; rim = np.clip(1.5 - D, 0, 1)[..., None] * .42; c = c * (1 - rim) + np.array((112, 124, 156.)) * rim; a = np.clip(D * 1.8 + .5, 0, 1)
    return np.dstack([c, a * (1 if fade is None else fade(x, y)) * 255]).astype(np.float32)
def cloud(w, h, seed):
    """one of the noon's own (noon.py has them small): heaps in one row, flat below, white with a cool belly, a thin line round it"""
    r = np.random.default_rng(seed); y, x = np.mgrid[0:h * 4, 0:w * 4].astype(np.float32) / 4; D = np.full(x.shape, -99., np.float32); top = np.zeros(x.shape, np.float32); n = 8
    for i in range(n): u = (i + .5) / n; q = h * (.17 + .235 * math.sin(u * math.pi) ** 1.2 * r.uniform(.72, 1.2)); cx, cy = w * (.11 + .78 * u), h * .80 - q * .72; d = q - np.hypot(x - cx, (y - cy) * 1.03); m = np.clip((d - D) / 1.4 + .5, 0, 1); top = top * (1 - m) + (cy - y) / q * m; D = np.maximum(D, d)
    D = np.minimum(D, h * .86 - y + 1.5 * np.sin(x / 9) + .7 * np.sin(x / 3.7)); t = ss((top + .75) / .8)[..., None]; c = np.array((184, 208, 234.)) * (1 - t) + np.array((255, 254, 249.)) * t; rim = np.clip(1.6 - D, 0, 1)[..., None] * .5; c = c * (1 - rim) + np.array((106, 128, 166.)) * rim; return np.dstack([c, np.clip(D * 1.8 + .5, 0, 1) * 255]).astype(np.float32)
def plume():
    """steam out of the last hole: 108 wide at its foot (its middle at 66, 206), 190 high, leaning to the right; it thins out above"""
    r = np.random.default_rng(8); L = []
    for i in range(13): u = 1 - i / 12; y = 196 - 168 * u; cx = 66 + 70 * u ** 1.6; w = 30 + 24 * u; L += [(cx + w * v + r.uniform(-6, 6), y + r.uniform(-9, 9), r.uniform(18, 25) * (1 + .25 * u)) for v in ((-.9, .75, -.1) if i % 2 else (.9, -.6, .2))]
    return heaps(224, 210, L, warm=.8, fade=lambda x, y: np.clip((y - 6) / 120, 0, 1) ** .8 * np.clip((209 - y) / 6, 0, 1) * .94)
if __name__ == '__main__':
    out, J, L, x = sys.argv[1], {}, Image.new('RGB', (1900, 660), (92, 132, 172)), 0
    P = [(n, smoke(n, w, h, s)) for n, w, h, s in (('ring', 116, 46, 3), ('sausage', 88, 44, 6), ('square', 68, 54, 3), ('egg', 78, 56, 3))] + [('cloud-0', cloud(236, 104, 2)), ('cloud-1', cloud(170, 80, 5)), ('plume', plume()), ('puff', heaps(34, 32, [(12, 18, 9), (22, 19, 8.4), (17, 12, 8.6)], warm=.6))]
    for n, a in P: i = Image.fromarray(np.clip(cv2.resize(np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3:]]), None, fx=.75, fy=.75, interpolation=cv2.INTER_AREA), 0, 255).round().astype(np.uint8), 'RGBa').convert('RGBA'); i.save(f'{out}/smoke-{n}.png'); L.paste(i.resize((i.width // 2, i.height // 2)), (x, 10), i.resize((i.width // 2, i.height // 2))); x += i.width // 2 + 10
    L.save(out + '/_smoke.png')
