"""7-1's far sight (far71.webp, `sleeper`): THE GREAT HAND of 7-7 asleep in the roots of an old broken tree, instead of the calm face out of the old strip, which was too near the famous holy head in its roots
(the lead, 12-24). Our Golem's own sleeping face was tried there first: with its eyes shut, on a trunk, it was a holy head again. The roots are SCOUT-W6's own cut; the trunk is grown up out of its own bark.
python3 sleeper.py <heavy parts dir, for hand.png> <far71.webp as it was> <far71.webp out>"""
import sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
P, src, out = sys.argv[1:4]; K = 3; sheet = Image.open(src).convert('RGBA'); T = np.asarray(sheet.crop((0, 0, 356, 518)).resize((356 * K, 518 * K), Image.LANCZOS)).astype(float); yy, xx = np.mgrid[0:T.shape[0], 0:T.shape[1]] / K; N = lambda s, *q: nd.gaussian_filter(np.random.default_rng(s).normal(0, 1, T.shape[:2]), q)
def ramp(L): x = [0, .3, .62, 1]; c = np.array([(34, 25, 29), (80, 62, 60), (134, 110, 98), (204, 172, 142.)]); return np.stack([np.interp(L, x, c[:, i]) for i in range(3)], -1)
def over(a, t): m = t[..., 3:] / 255; q = a[..., 3:] / 255; o = m + q * (1 - m); a[..., :3] = (t[..., :3] * m + a[..., :3] * q * (1 - m)) / np.maximum(o, 1e-4); a[..., 3:] = o * 255
INK = np.array((28, 20, 25.))
# ---- the trunk: the roots' own bark from y 292 to 345, turned over and drawn out upward; its sides and its broken top its own
C0, C1, TOP = 292, 346, 60; u = np.clip((C0 - yy) / (C0 - TOP), 0, 1.15); sy = (C0 + (C1 - C0) * np.clip(u, 0, 1)) * K; mid = 186 - 6 * u + 6 * np.sin(yy / 34) * np.clip((300 - yy) / 60, 0, 1); half = 64 - 6 * u + 29 * np.clip((yy - 200) / 125, 0, 1) ** 1.7 + 3 * np.sin(yy / 17 + 1) + N(5, 9, 3) * 9
sx = np.clip(182 + (xx - mid) / half * 58, 122, 246) * K; bark = np.stack([nd.map_coordinates(T[..., i], (sy, sx), order=1) for i in range(3)], -1); f = (xx - mid) / half
PK = np.array([(100, 118), (124, 84), (134, 106), (150, 66), (164, 96), (172, 90), (190, 48), (204, 88), (216, 98), (230, 70), (240, 104), (262, 124)], float); jag = nd.gaussian_filter1d(np.interp(xx[0], PK[:, 0], PK[:, 1]), 2.2)[None] + 1.6 * np.sin(xx * 1.1); a = np.clip((1 - np.abs(f)) * half * 1.2 + .5, 0, 1) * np.clip((yy - jag) * 1.2 + .5, 0, 1) * np.clip((330 + 6 * np.sin(xx / 9) - yy) / 6, 0, 1)
bark *= (1.12 - .5 * np.clip(f * .5 + .5, 0, 1) ** 1.5 + np.clip(N(8, 30, 2) * 6, -.13, .13))[..., None]
for x0, w in ((-.62, 9), (-.28, 12), (.1, 8), (.42, 11), (.72, 7)):  # (the long folds of old bark)
    g = np.abs(f - x0 - .07 * np.sin(yy / (w * 5) + w) - .02 * np.sin(yy / 13 + w)); bark = bark * (1 - .62 * np.clip(1 - g * half / 1.5, 0, 1)[..., None]); bark *= (1 + .16 * np.clip(1 - np.abs(g * half - 3.2) / 2, 0, 1) * (f < x0))[..., None]
face = np.clip(1 - np.abs(yy - jag - 5) / 6, 0, 1) * (np.abs(f) < .93); bark = bark * (1 - .55 * face[..., None]) + np.array((150, 118, 94)) * .55 * face[..., None]  # (the fresh pale of the break, old now)
d = nd.distance_transform_edt(a > .5) / K; e = np.clip(1.9 - d, 0, 1) * np.clip((330 - yy) / 12, 0, 1); bark = bark * (1 - e[..., None]) + INK * e[..., None]
old = T.copy(); old[..., 3] *= np.clip((yy - 306) / 4, 0, 1); keep = old.copy(); T[..., 3] = 0; over(T, old); over(T, np.dstack([bark, a * 255]))
# ---- the hand: laid down in the roots, its wrist gone under them on the right
hd = Image.open(f'{P}/hand.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT); w = 262 * K; hd = hd.resize((w, round(w * hd.height / hd.width)), Image.LANCZOS).rotate(-9, Image.BICUBIC, expand=True); h = np.asarray(hd).astype(float); L = np.clip((h[..., :3].mean(-1) / 255 - .07) / .6, 0, 1); green = np.clip((h[..., 1] - np.maximum(h[..., 0], h[..., 2])) / 40, 0, 1)[..., None]
rgb = ramp(L * .84) * .88 + h[..., :3] * .12; h[..., :3] = rgb * (1 - green * .7) + h[..., :3] * green * .62; X, Y = 22 * K, 322 * K; F = np.zeros_like(T); y1, x1 = min(T.shape[0], Y + h.shape[0]), min(T.shape[1], X + h.shape[1]); F[Y:y1, X:x1] = h[:y1 - Y, :x1 - X]
s = nd.gaussian_filter(nd.shift(F[..., 3] / 255, (5 * K, 2 * K), order=0), 5 * K); T[..., :3] *= 1 - .6 * s[..., None]; over(T, F)
# ---- three roots grown over it, down out of the trunk into the ground
for n, (pts, w0, w1) in enumerate((([(226, 236), (246, 312), (262, 356), (250, 398), (262, 440), (286, 482)], 24, 14), ([(206, 300), (204, 338), (190, 372), (196, 412), (178, 450), (150, 486)], 15, 8), ([(140, 296), (128, 330), (118, 368), (124, 404), (106, 438), (96, 478)], 11, 6))):
    q = np.array(pts, float); t = np.linspace(0, len(q) - 1, 300); c = np.stack([np.interp(t, range(len(q)), q[:, i]) for i in (0, 1)], 1); c = nd.gaussian_filter1d(c, 16, axis=0, mode='nearest'); ws = np.linspace(w0, w1, 300) * (1 + .1 * np.sin(np.linspace(0, 14, 300))); D = np.full(T.shape[:2], 9e9); side = np.zeros(T.shape[:2]); R = 22
    for (px, py), ww in zip(c, ws):
        a0, a1 = max(0, int((px - R) * K)), int((px + R) * K); e0, e1 = max(0, int((py - R) * K)), int((py + R) * K); dx = xx[e0:e1, a0:a1] - px; r = np.hypot(dx, yy[e0:e1, a0:a1] - py) / (ww / 2); m = r < D[e0:e1, a0:a1]; D[e0:e1, a0:a1][m] = r[m]; side[e0:e1, a0:a1][m] = (dx / (ww / 2))[m]
    sh = nd.gaussian_filter(nd.shift((D < 1).astype(float), (3 * K, 3 * K), order=0), 3 * K); T[..., :3] *= 1 - .5 * sh[..., None]; ed = np.clip((1 - D) * ws.mean() / 2 / 1.7, 0, 1)[..., None]; lay = np.zeros_like(T); lay[..., :3] = ramp(np.clip(.4 - side * .22 + np.clip(N(20 + n, 14, 2) * 5, -.12, .12), 0, 1)) * ed + INK * (1 - ed)
    lay[..., 3] = np.clip((1.05 - D) * 8, 0, 1) * 255 * np.clip((yy - q[0, 1]) / 40, 0, 1); over(T, lay)
# (the ground lies over their ends and the hand's foot)
g = keep.copy(); g[..., 3] *= np.clip((yy - 466 - 6 * np.sin(xx / 19) - N(31, 6, 9) * 60) / 7, 0, 1); over(T, g)
i = Image.fromarray(np.clip(T, 0, 255).astype('uint8')).resize((356, 518), Image.LANCZOS)
sheet.paste(i, (0, 0)); sheet.save(out, quality=90, method=6)
