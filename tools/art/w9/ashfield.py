"""9-6's afternoon over the ash (src/assets/backdrops/w9field-far, -sky, -mid.webp; ART-W6, 12-29), out of w9ash's own painting, $0: the cloud that was cut off with a ruler is gone, the mountain only smokes (a plume that
ends in rounds), nothing flies about, and what was black rock lies under soft pale ash, so that the dark ledges and the cats stand before it. w9ash stays as it is (shipped levels show it).
   python3 tools/art/w9/ashfield.py [picture to look at]      (from the repo root)      then node tools/perf/stripink.mjs"""
import sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
D = 'src/assets/backdrops/'; far = np.array(Image.open(D + 'w9ash-far.webp').convert('RGB')).astype(np.float32); FH, W = far.shape[:2]
sky0 = Image.open(D + 'w9ash-sky.webp'); H = sky0.size[1]; alpha = np.array(sky0.convert('RGBA'))[..., 3:].astype(np.float32); JOIN = H - int(FH * 0.05); U = W / 1400
ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1)); T = JOIN + FH; yy, xx = np.mgrid[0:T, 0:W].astype(np.float32); old = np.concatenate([np.array(sky0.convert('RGB')).astype(np.float32)[:JOIN], far], 0); X, Y = xx / U, yy / U   # (1400 wide)
lum = old.mean(-1); sat = old.max(-1) - old.min(-1); hot = ss((old[..., 0] - old[..., 2] - 62) / 40) * ss((old[..., 0] - 120) / 50)
# --- the open sky: pearl above, warm at the field's end
g = np.clip(Y / 690, 0, 1)[..., None]; OPEN = np.array((188, 184, 188.)) * (1 - ss(g)) + np.array((248, 226, 198.)) * ss(g)
# --- where the painting stays: under this line; over it only the plume, a heap of rounds
line = np.interp(X[0], (0, 50, 78, 105, 135, 290, 330, 426, 442, 470, 560, 610, 700, 760, 838, 892, 944, 954, 1290, 1300, 1322, 1400), (662, 650, 642, 648, 659, 650, 659, 662, 690, 672, 662, 652, 662, 670, 630, 588, 530, 345, 345, 618, 632, 664))   # (the skyline itself, by hand: the mesa, the far hills, the mountain; between its two slopes the smoke)
def rounds(q):
    d = np.full(X.shape, -99., np.float32); t = np.zeros_like(d)
    for x, y, r in q: dx = (X - x + 700) % 1400 - 700; e = r - np.hypot(dx, Y - y); t = np.where(e > d, ((Y - y) * .85 - dx * .5) / r, t); d = np.maximum(d, e)
    return d * U, t
body, turn = rounds(((930, 262, 50), (968, 208, 56), (1030, 158, 62), (1098, 140, 60), (1166, 150, 60), (1226, 178, 60), (1278, 226, 58), (1296, 288, 54), (1262, 336, 46), (1010, 270, 60), (1100, 240, 110), (1190, 260, 90), (1034, 330, 40), (1120, 340, 90), (1206, 336, 48)))
gf = lambda a, q: nd.gaussian_filter(a, q if a.ndim == 2 else (q, q, 0), mode=('nearest', 'wrap') if a.ndim == 2 else ('nearest', 'wrap', 'nearest'))   # (left and right are one)
skyish = np.clip((lum - 168) / 24, 0, 1) * (1 - hot); c = ss((Y - line[None]) / 1.6); P = OPEN.copy()
lab, n = nd.label((skyish < .5) & (Y > 330)); big = np.bincount(lab.ravel()) > 30000; big[0] = False; near_ = (X > 800) & (X < 1312) & (Y < 640); collar, _ = rounds(((1010, 372, 36), (996, 420, 34), (1070, 400, 70), (1150, 400, 70), (1214, 384, 40), (1204, 430, 34))); c = np.where(near_, gf(nd.binary_opening(big[lab], iterations=2).astype(np.float32), .9) * c * np.where(Y < 452, np.clip(collar / 1.6 + .5, 0, 1), 1), c)   # (beside the mountain and its smoke: only what hangs together with them, no old sky and no stones)
st = (Y > 648) & (Y < 772) & (X > 436) & (X < 800); d_ = gf(lum, 16) - lum; lb, n = nd.label(st & (d_ > 9)); sz = np.bincount(lb.ravel()); ok = (sz < 5200) & (sz > 30); ok[0] = False; stones = nd.binary_dilation(ok[lb], iterations=5); y0, y1, x0, x1 = int(630 * U), int(790 * U), int(420 * U), int(820 * U)
old[y0:y1, x0:x1] = cv2.inpaint(old[y0:y1, x0:x1].round().clip(0, 255).astype(np.uint8), stones[y0:y1, x0:x1].astype(np.uint8), 7, cv2.INPAINT_TELEA).astype(np.float32); lum = old.mean(-1)
# --- ash on all that was black: the darker the paint, the more of it is pale and soft; the ink stays, thin; the lava sleeps under a skin
def ashen(a, h, lift, k):
    l = a.mean(-1); L = lift + np.minimum(gf(l, 1.2), 150) * k + np.clip(l - gf(l, 9), -60, 14) * .5; t = np.array((1.05, 1., .94))[None, None]; q = L[..., None] * t; q = q * (1 - h[..., None] * .62) + (a * .80 + np.array((60, 40, 34.)) * .4) * h[..., None] * .62; return q
mount = ss((X - 690) / 60) * (1 - ss((X - 1300) / 90)) * (1 - ss((Y - 700) / 60)); G = ashen(old, hot, 128, .62); M = old * .72 + np.array((196, 180, 172.)) * .28; paint = G * (1 - mount[..., None]) + M * mount[..., None]; haze = np.exp(-((Y - 715) / 46) ** 2)[..., None] * .55; paint = paint * (1 - haze) + np.array((238, 218, 196.)) * haze
P = P * (1 - c[..., None]) + paint * c[..., None]
a = np.clip(body / 1.6 + .5, 0, 1) * (1 - ss((Y - 372) / 44)); smoke = old * .66 + np.array((206, 192, 186.)) * .34; bad = skyish > .5; sm = gf(np.where(bad[..., None], 0, smoke).astype(np.float32), 9) / np.maximum(gf((~bad).astype(np.float32), 9), .02)[..., None]; smoke = np.where(nd.binary_dilation(bad, iterations=3)[..., None], sm, smoke)
warm = ss((turn + .1) / .8) * .34 * ss((44 - body) / 44); ink = np.exp(-((body - 1.4) / 1.4) ** 2) * .7; smoke = smoke * (1 - warm[..., None]) + np.array((244, 220, 196.)) * warm[..., None]; smoke = smoke * (1 - ink[..., None]) + np.array((84, 76, 78.)) * ink[..., None]; P = P * (1 - a[..., None]) + smoke * a[..., None]
def puff(q, dens):
    global P
    d, t = rounds(q); m = np.clip(d / 1.6 + .5, 0, 1) * dens; k = ss((t + .2) / .9)[..., None]; c = np.array((166, 158, 160.)) * (1 - k) + np.array((238, 220, 204.)) * k; i = np.exp(-((d - 1.2) / 1.2) ** 2)[..., None] * .45; c = c * (1 - i) + np.array((100, 92, 96.)) * i; P = P * (1 - m[..., None]) + c * m[..., None]
puff(((1300, 118, 20), (1326, 104, 25), (1352, 114, 18)), .8); puff(((1372, 52, 12), (1388, 45, 15), (1402, 52, 10)), .6)
def streak(cx, cy, w, h, seed, a_):
    global P
    r = np.random.default_rng(seed); u = ((X - cx + 700) % 1400 - 700) / (w / 2); env = np.clip(1 - np.abs(u) ** 1.6, 0, 1) ** 1.5; n = [r.uniform(2.2, 7.5) for _ in range(3)]; ph = r.uniform(0, 6, 3); top = env * h * (.62 + .22 * np.abs(np.sin(u * n[0] + ph[0])) + .18 * np.abs(np.sin(u * n[1] + ph[1]))); foot = env ** .7 * h * .2 * (1 + .5 * np.sin(u * n[2] + ph[2])); d = np.minimum(Y - (cy - top), (cy + foot) - Y) * U; m = np.clip(d / 1.6 + .5, 0, 1) * (np.abs(u) < 1); v = np.clip((Y - (cy - top)) / np.maximum(top + foot, 1), 0, 1)[..., None]
    c = np.array((204, 196, 196.)) * (1 - v) + np.array((255, 238, 216.)) * v; i = (np.exp(-((d - 1.) / 1.1) ** 2) * .25 * (Y < cy))[..., None]; c = c * (1 - i) + np.array((120, 110, 112.)) * i; m = m[..., None] * a_; P = P * (1 - m) + c * m
streak(330, 210, 460, 44, 3, .8); streak(620, 110, 380, 32, 8, .65); streak(110, 330, 360, 30, 12, .7); streak(520, 430, 330, 24, 21, .6); streak(760, 330, 260, 20, 5, .5)
P = np.clip(P, 0, 255); Image.fromarray(P[JOIN:].round().astype(np.uint8)).save(D + 'w9field-far.webp', quality=82, method=6); Image.fromarray(np.dstack([P[:H], alpha]).round().clip(0, 255).astype(np.uint8)).save(D + 'w9field-sky.webp', quality=86, method=6)
# --- the middle strip: the same ash on its rocks, a little darker, so that it lies nearer; its tops whole (wholetops.py)
m = np.array(Image.open(D + 'w9ash-mid.webp').convert('RGBA')).astype(np.float32); al = m[..., 3]; F0, F1 = 762, 848; al[:F0] = 0
for y in range(F0, F1): r = al[y]; f = max(1., float(r.max())) / 254; al[y] = np.where(r > 1, np.minimum(255, r / f), 0)
rgb = m[..., :3]; h = ss((rgb[..., 0] - rgb[..., 2] - 62) / 40) * ss((rgb[..., 0] - 120) / 50); q = ashen(rgb, h, 84, .74); q = q * .86 + np.array((196, 176, 160.)) * .14; Image.fromarray(np.dstack([q, al]).round().clip(0, 255).astype(np.uint8)).save(D + 'w9field-mid.webp', quality=88, method=6, exact=False)
if len(sys.argv) > 1:
    V = P.copy(); mh = m.shape[0]; k = W / m.shape[1]; M2 = cv2.resize(np.dstack([q, al]).astype(np.float32), (W, round(mh * k)), interpolation=cv2.INTER_AREA); top = T - M2.shape[0]; t0 = max(0, -top); a2 = M2[t0:, :, 3:] / 255; V[max(0, top):] = V[max(0, top):] * (1 - a2) + M2[t0:, :, :3] * a2; Image.fromarray(np.concatenate([P, V], 1).round().clip(0, 255).astype(np.uint8)).resize((2600, round(T * 1300 / W))).save(sys.argv[1])
