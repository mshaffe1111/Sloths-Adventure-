"""8-6's GREAT TRUNK, where nine sleep and there is room for one (ART-W6, 12-24): the giant hollow trunk of Matt's World 1 sheet (M-11-c), its dead branch out, by moonlight, warm light in its hollow; over it the
fluted bark of 5-3's great tree (w5-greattree.webp) runs on up, a tile that meets itself; and a bed of leaves (4-3's broad leaf). Nothing bought.
    python3 great.py <game tree> <out dir>   -> great.webp, great.json, look.jpg"""
import json, sys
import cv2, numpy as np
import scipy.ndimage as nd
from PIL import Image
root, out = sys.argv[1], sys.argv[2]; S = root + '/src/assets/'; HI = 1.3; K = .72  # (px of picture per px of world; how large the hollow trunk stands in the world against its picture)
BARK = ([0, .2, .45, .7, 1], np.array([(6, 9, 18), (18, 26, 42), (46, 62, 88), (92, 114, 144), (176, 200, 222.)]))
ramp = lambda v: np.stack([np.interp(np.clip(v, 0, 1), BARK[0], BARK[1][:, i]) for i in range(3)], -1)
def load(f, box=None): i = Image.open(S + f).convert('RGBA'); return np.asarray(i.crop(box) if box else i).astype(np.float32)
def flat(l, on, s):  # (the bark's own light and dark, the painter's sun taken out)
    b = nd.gaussian_filter(l * on, s) / np.maximum(nd.gaussian_filter(on.astype(np.float32), s), 1e-3); t = l / np.maximum(b, 6); lo, hi = np.percentile(t[on], [3, 98]); return np.clip((t - lo) / (hi - lo), 0, 1)
def fit(a, k):
    p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]).astype(np.float32); p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); return np.clip(p, 0, 255).round().astype(np.uint8)
def poly(h, w, pts, soft): m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(pts)], 255, cv2.LINE_AA); return nd.gaussian_filter(m / 255., soft)
# ---- the hollow trunk
A = load('w1-1109/M-11-c.png'); H, W = A.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
A[..., 3] *= 1 - poly(H, W, [(702, 200), (905, 200), (905, 500), (742, 500), (712, 440)], .6) * (yy > 200)
on = A[..., 3] > 128; L = A[..., :3] @ np.array((.3, .59, .11), np.float32); t = flat(L, on, 60)
moss = np.clip((A[..., 1] - A[..., 0]) / 30, 0, 1) * (A[..., 1] > 60); moss = nd.gaussian_filter(moss, 1.)
round_ = np.clip(1 - np.abs((xx - 425) / 330) ** 2.2, 0, 1); v = .10 + .50 * t * (.55 + .45 * round_) + .10 * round_ + .10 * np.clip(1 - yy / 420, 0, 1)
col = ramp(v); col = col * (1 - .55 * moss[..., None]) + ramp(v + .10) * np.array((.72, 1.06, .92)) * .55 * moss[..., None]
# the warm light: it lies in the hollow, brightest low down at the bed, and comes out over the lip and the round of its mouth
MOUTH = [(438, 196), (470, 168), (520, 160), (560, 176), (590, 214), (598, 260), (590, 330), (570, 386), (540, 410), (500, 428), (470, 428), (440, 396), (418, 350), (404, 290), (408, 240)]
inn = poly(H, W, MOUTH, 5); far = nd.distance_transform_edt(inn < .5); low = np.clip((yy - 170) / 250, 0, 1)
warm = np.stack([np.interp(np.clip(.36 + .44 * low + .40 * (t - .45), 0, 1), [0, .35, .7, 1], c) for c in ((40, 150, 246, 255), (20, 78, 168, 226), (18, 34, 78, 150))], -1)
hang = nd.gaussian_filter(np.clip((L - 62) / 30, 0, 1) * (yy < 306), .8) * inn; col = col * (1 - inn[..., None]) + warm * inn[..., None]; col = col * (1 - .8 * hang[..., None]) + np.array((44, 52, 40.)) * .8 * hang[..., None]
spill = np.exp(-far / 34) * (1 - inn) * (.35 + .65 * low) * (.35 + .9 * t); col = col + spill[..., None] * np.array((190, 116, 44.))
sil = np.clip(1 - nd.distance_transform_edt(on) / 6, 0, 1) * (yy < 400); col = col + (sil * .5 * t)[..., None] * np.array((70, 92, 116.))
# (its top goes out into the bark over it, along the folds, the limbs stay whole)
fold = 34 * (t - .5); top = np.clip((yy + fold - 14) / 84, 0, 1); top = top * top * (3 - 2 * top); limb = np.clip(np.maximum(212 - xx, xx - 598) / 16, 0, 1); A[..., 3] *= np.maximum(top, limb)
A[..., :3] = np.clip(col, 0, 255); hollow = fit(A, K * HI)
# ---- the bark over it: the great tree's flutes between two of its limbs, its sides cut true, the tile's end run into its beginning
G = load('w5tree/w5-greattree.webp'); y0, y1, over = 900, 2060, 200; g = G[y0:y1]; h, w = g.shape[:2]
def side(y, s): return np.interp(y, (300, 2600), (428, 330) if s < 0 else (614, 712))
want = (615 - 195) * K * HI; rows = np.arange(y0, y1); mx, my = np.meshgrid(np.linspace(0, 1, round(want)), rows); l_, r_ = side(rows, -1)[:, None] + 10, side(rows, 1)[:, None] - 10
g = cv2.remap(g, (l_ + (r_ - l_) * mx).astype(np.float32), np.broadcast_to((my - y0), mx.shape).astype(np.float32), cv2.INTER_CUBIC); lg = g[..., :3] @ np.array((.3, .59, .11), np.float32); tg = flat(lg, np.ones(lg.shape, bool), 45)
f = np.linspace(0, 1, over)[:, None]; f = f * f * (3 - 2 * f); T = tg[:-over].copy(); T[:over] = tg[:over] * f + tg[-over:] * (1 - f)
u = np.linspace(-1, 1, T.shape[1])[None]; rr = np.clip(1 - np.abs(u * .92) ** 2.2, 0, 1); v = .13 + .50 * T * (.55 + .45 * rr) + .12 * rr; c = ramp(v); wob = 2.2 * np.sin(np.arange(T.shape[0]) * 2 * np.pi * 3 / T.shape[0]) + 1.6 * np.sin(np.arange(T.shape[0]) * 2 * np.pi * 11 / T.shape[0]); px = np.arange(T.shape[1])[None]
al = np.clip(np.minimum(px - 4 - wob[:, None], T.shape[1] - 5 - px + wob[:, None]), 0, 1) * 255; ink = np.clip(1 - np.minimum(px - 4 - wob[:, None], T.shape[1] - 5 - px + wob[:, None]) / 3, 0, 1)[..., None]; c = c * (1 - ink) + np.array((8, 11, 20)) * ink
bark = np.dstack([c, al]).clip(0, 255).round().astype(np.uint8)
# ---- the bed: broad leaves laid over one another, the light on them
Lf = load('w4-43/leaf-open.webp'); hh, ww = Lf.shape[:2]; m = np.zeros((hh, ww), np.uint8); cv2.fillPoly(m, [np.array([(108, 58), (150, 44), (170, 84), (128, 106)])], 255)
Lf[..., :3] = cv2.inpaint(Lf[..., :3].astype(np.uint8), cv2.dilate(m, np.ones((5, 5))), 7, cv2.INPAINT_TELEA); k = np.zeros((hh, ww), np.uint8); cv2.fillPoly(k, [np.array([(70, -5), (310, -5), (310, 150), (95, 150), (104, 100), (96, 86), (70, 70)])], 255); Lf[..., 3] *= nd.gaussian_filter(k / 255., .6); Lf = Lf[:140, 66:]
HB = 2.6; bw, bh = round(170 * HB), round(44 * HB); B = np.zeros((bh, bw, 4), np.float32); rng = np.random.default_rng(4)
for i, (cx, cy, rot, s, fl) in enumerate([(24, 22, -14, .62, 1), (126, 22, 14, .62, 0), (50, 17, -7, .66, 1), (100, 17, 8, .66, 0), (75, 15, 0, .66, 0), (20, 28, 6, .6, 0), (130, 28, -6, .6, 1), (46, 27, 5, .7, 0), (104, 27, -5, .7, 1), (75, 28, 2, .74, 1)]):
    q = Lf[:, ::-1] if fl else Lf; M = cv2.getRotationMatrix2D((q.shape[1] / 2, q.shape[0] / 2), rot, s * HB / 2.55); M[0] *= 1; S2 = np.diag([1, .52]); M = S2 @ M; M[0, 2] += (cx + 10) * HB - q.shape[1] / 2; M[1, 2] += cy * HB - q.shape[0] / 2 * .52
    p = cv2.warpAffine(np.dstack([q[..., :3] * q[..., 3:] / 255, q[..., 3]]), M, (bw, bh), flags=cv2.INTER_AREA); a = p[..., 3:] / 255; l = (p[..., :3] / np.maximum(a, 1e-3)) @ np.array((.25, .65, .1)); tt = np.clip((l - 40) / 150, 0, 1); lit = np.clip(1.15 - np.abs(np.linspace(-1, 1, bw))[None] * .6, 0, 1) * (.78 + .22 * (i > 4))
    cc = np.stack([np.interp(tt * lit, [0, .3, .65, 1], c) for c in ((12, 44, 140, 255), (20, 84, 168, 240), (20, 44, 74, 160))], -1); B = np.dstack([cc * a, p[..., 3]]) + B * (1 - a)
B[..., :3] /= np.maximum(B[..., 3:] / 255, 1e-3); bed = np.clip(B, 0, 255).round().astype(np.uint8)
parts = {'hollow': hollow, 'bark': bark, 'bed': bed}; at = {}; x = 0
W_ = sum(p.shape[1] + 4 for n, p in parts.items() if n != 'bed'); H_ = max(bark.shape[0], hollow.shape[0] + 4 + bed.shape[0]); I = Image.new('RGBA', (W_, H_))
for n in ('hollow', 'bark'): I.paste(Image.fromarray(parts[n]), (x, 0)); at[n] = [x, 0, parts[n].shape[1], parts[n].shape[0]]; x += parts[n].shape[1] + 4
I.paste(Image.fromarray(bed), (0, hollow.shape[0] + 4)); at['bed'] = [0, hollow.shape[0] + 4, bed.shape[1], bed.shape[0]]
I.save(out + '/great.webp', quality=88, method=6)
json.dump({'hi': HI, 'bedHi': HB, 'mouth': [round(500 * K, 1), round(438 * K, 1)], 'bark': [round(195 * K, 1), round(420 * K, 1)], 'parts': at}, open(out + '/great.json', 'w'))
Z = Image.new('RGB', I.size, (30, 70, 130)); Z.paste(I, (0, 0), I); Z.save(out + '/look.jpg', quality=92); print(I.size, at)
