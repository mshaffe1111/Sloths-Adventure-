"""8-10's EYELIDS, his own, seen from inside (ART-W6, 12-26), $0: the edge of a lid as a strip that goes on without end. Up in the lid it runs out into the dark; toward the edge the light still comes through it,
red and warm; the edge itself, and his lashes. Two pictures of the same strip: the lid, and the last light on it (laid over it, and put out as the lids meet).
   python3 lids.py <out>    -> lids.webp (1200 x 720: the lid at 0, the light at 360), lids-look.png. 2 dots a px of the view; the edge at y 130 of each"""
import sys, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
out = sys.argv[1]; Z = 4; W, H, E = 600, 180, 130; r = np.random.default_rng(81); y, x = np.mgrid[0:H * Z, 0:W * Z].astype(np.float32) / Z; G = lambda a, s: nd.gaussian_filter(a, s * Z, mode=('nearest', 'wrap'))
noise = lambda s, sx, seed: (lambda q: q / q.std())(nd.gaussian_filter(np.random.default_rng(seed).normal(0, 1, (H, W)), (s, sx), mode=('nearest', 'wrap')))
big = lambda a: cv2.resize(a.astype(np.float32), (W * Z, H * Z), interpolation=cv2.INTER_CUBIC)
wob = big(noise(40, 26, 3))[0] * 1.3 + big(noise(40, 90, 4))[0] * 1.6; wob -= np.linspace(wob[0] * 0, 0, len(wob)); edge = E + wob[None]; up = edge - y   # (px over the edge)
def ramp(v, st): xs = [s[0] for s in st]; return np.stack([np.interp(v, xs, [s[1][k] for s in st]) for k in range(3)], -1)
c = ramp(up + 5 * big(noise(10, 16, 5)), ((0, (112, 54, 42)), (5, (104, 48, 38)), (9, (74, 34, 32)), (26, (62, 30, 31)), (60, (37, 20, 27)), (104, (20, 12, 20)), (130, (15, 9, 17))))
def hairs(n, lo, hi, long, wide, seed, soft):
    q = np.random.default_rng(seed); m = np.zeros((H * Z, W * Z * 3), np.uint8)
    for _ in range(n):
        hx, u = q.uniform(0, W), lo + (hi - lo) * q.random() ** 1.3; a = math.pi / 2 + .42 * math.sin(hx / W * 2 * math.pi * 2) + .3 * math.sin(hx / W * 2 * math.pi * 5 + 1) + q.normal(0, .16); l = long * q.uniform(.5, 1.2); b = q.normal(0, .22); e = E + np.interp(hx, np.arange(W * Z) / Z, wob); pts = [(hx + math.cos(a + b * t) * l * t, e - u + math.sin(a + b * t) * l * t) for t in np.linspace(0, 1, 6)]
        for k in (0, 1, 2): cv2.polylines(m, [np.int32((np.array(pts) + (k * W, 0)) * Z * 16)], False, int(255 * q.uniform(.4, 1)), max(1, round(wide * Z * q.uniform(.7, 1.3))), cv2.LINE_AA, 4)
    return G(m[:, W * Z:2 * W * Z] / 255., soft)
near = np.clip(1.15 - up / 74, 0, 1)
d, l = hairs(1500, 8, 118, 15, .9, 1, .28), hairs(1300, 8, 96, 13, .8, 2, .28); c *= (1 - .42 * d)[..., None]; c = c + (np.array((158, 92, 66)) - c) * (l * .34 * near)[..., None]
d, l = hairs(700, 4, 40, 9, .7, 6, .16), hairs(620, 4, 34, 8, .6, 7, .16); c *= (1 - .38 * d)[..., None]; c = c + (np.array((196, 118, 80)) - c) * (l * .36 * np.clip(1.2 - up / 34, 0, 1))[..., None]
# fine folds that run along the lid, and a few small veins with the light behind them
for u0, amp, s in ((17, 1.6, 11), (31, 2.4, 12), (52, 3.2, 13)): f = u0 + amp * big(noise(40, 34, s))[0][None] - up; c *= (1 - .34 * np.exp(-(f / 1.5) ** 2))[..., None]; c = c + (np.array((150, 84, 62)) - c) * (np.exp(-((f + 2.6) / 1.8) ** 2) * .16)[..., None]
margin = np.exp(-((up - 2.4) / 1.9) ** 2); c = c + (np.array((168, 92, 74)) - c) * (margin * .55)[..., None]; c = c * (1 - .7 * np.exp(-((up + .1) / 1.) ** 2))[..., None]
a = np.clip(up * Z / 2 + .5, 0, 1) * np.clip((E - up) / 46, 0, 1) ** 1.2
# his lashes: they grow out of the edge in small bundles, long and bent, thin to nothing
def lash(o, hx, l, lean, bend, w, tone):
    e = E - 1.2 + np.interp(hx % W, np.arange(W * Z) / Z, wob); t = np.linspace(0, 1, 16); px = hx + lean * l * t + bend * l * t * t; py = e + l * np.sin(t * 1.25) / math.sin(1.25) * .98; hw = w * (1 - t) ** .8 / 2 + .12; g = np.gradient(np.c_[px, py], axis=0); g /= np.hypot(*g.T)[:, None]; n = np.c_[-g[:, 1], g[:, 0]] * hw[:, None]; poly = np.r_[np.c_[px, py] + n, (np.c_[px, py] - n)[::-1]]
    for k in (-1, 0, 1): cv2.fillPoly(o, [np.int32((poly + (k * W, 0)) * Z * 16)], tone, cv2.LINE_AA, 4)
L = np.zeros((H * Z, W * Z), np.uint8); hx = 0.
while hx < W - 5:
    n = r.integers(2, 5); base = r.normal(0, .16) + .34 * math.sin(hx / W * 2 * math.pi)
    for i in range(n): lash(L, hx + i * r.uniform(1., 2.2), r.uniform(15, 31) * (.75 + .25 * math.sin(math.pi * (i + 1) / (n + 1))), base + (i - (n - 1) / 2) * .16 + r.normal(0, .05), base * .8 + r.normal(0, .12), r.uniform(1.5, 2.3), 255)
    hx += r.uniform(6, 14)
L = L / 255.; L = np.maximum(L, 0) * (up < 3); A = a + L * (1 - a); c = c * (a / np.maximum(A, 1e-3))[..., None] + np.array((17, 10, 16)) * (L * (1 - a) / np.maximum(A, 1e-3))[..., None]
# the last light: a thin hot line on the edge, its warmth going up into the lid, and a glint along the lashes' roots
line = np.exp(-((up - .9) / .95) ** 2); warm = np.exp(-np.clip(up - 1, 0, 999) / 11.) * (up > 0) + .5 * np.exp(-np.clip(up - 1, 0, 999) / 34.) * (up > 0); la = np.clip(line * .95 + warm * .46, 0, 1) * np.clip(up * Z / 2 + .8, 0, 1); lc = np.array((255, 214, 150)) * line[..., None] + np.array((226, 112, 52)) * (1 - line[..., None]); tip = L * np.clip(1 - (-up) / 9., 0, 1) * (up <= 0); la2 = np.maximum(la, tip * .5); lc = np.where((tip * .5 > la)[..., None], np.array((214, 120, 66)), lc)
def small(c, a): p = np.dstack([c * a[..., None], a]).astype(np.float32); p = cv2.resize(p, (W * 2, H * 2), interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:], 1e-3); p[..., 3] *= 255; return Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBA')
s = Image.new('RGBA', (W * 2, H * 4)); i, j = small(c, A), small(lc, la2); s.paste(i, (0, 0)); s.paste(j, (0, H * 2)); s.save(f'{out}/lids.webp', quality=88, method=6)
k = Image.new('RGBA', (W * 2, H * 4), (15, 9, 17, 255)); bg = Image.new('RGBA', (W * 2, (H - E) * 2 + 20), (38, 78, 140, 255)); k.paste(bg, (0, E * 2)); k.paste(bg, (0, E * 2 + H * 2)); k.alpha_composite(i, (0, 0)); k.alpha_composite(j, (0, 0)); k.alpha_composite(i, (0, H * 2)); k.convert('RGB').save(f'{out}/lids-look.png')
