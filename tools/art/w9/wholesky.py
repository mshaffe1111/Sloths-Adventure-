"""World 9's rose dawn, its far strip and the sky over it (src/assets/backdrops/w9rose-far.webp, w9rose-sky.webp; paintedBackdrops.ts REST_OF; ART-W6 12-28, before that ENG-W6LEAF 12-27).
In w9dawn a brown-gray lid of cloud lies over the whole sky; upright it filled the top third of the picture and more (READ-1). Here the lid is off: open rose that grows deeper upward, the volcano's own smoke that
ends in rounds and lets a few puffs go, and thin clouds, lit from below. The smoke is w9dawn's own paint. w9dawn stays as it is (shipped levels show it).
Run from the repo root: python3 tools/art/w9/wholesky.py [picture to look at]      then node tools/perf/stripink.mjs"""
import sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as nd
D = 'src/assets/backdrops/'
far = np.array(Image.open(D + 'w9dawn-far.webp').convert('RGB')).astype(np.float32); FH, W = far.shape[:2]
sky0 = Image.open(D + 'w9dawn-sky.webp'); H = sky0.size[1]; alpha = np.array(sky0.convert('RGBA'))[..., 3:].astype(np.float32); OV = int(FH * 0.05); JOIN = H - OV  # (the sky's row that lies on the far strip's first)
ss = lambda t: (lambda v: v * v * (3 - 2 * v))(np.clip(t, 0, 1))
yy, xx = np.mgrid[0:JOIN + FH, 0:W].astype(np.float32)  # (one tall picture: the sky, and the far strip from row JOIN on)
# --- the open sky: the painting's own rose, row by row where nothing hangs in it, and on up into a deeper, cooler rose
row = nd.gaussian_filter1d(np.median(far[:, 1770:1990], 1), 14, axis=0); up = np.clip((JOIN + 60 - yy[:, 0]) / (JOIN + 60), 0, 1)[:, None]; open_ = np.concatenate([np.repeat(row[60:61], JOIN + 60, 0), row[60:]], 0)
high = np.array((214, 150, 182.), np.float32); open_ = open_ * (1 - ss(up) * .92) + high * ss(up) * .92; OPEN = np.repeat(open_[:, None], W, 1)
old = np.concatenate([np.array(sky0.convert('RGB')).astype(np.float32)[:JOIN], far], 0)
# --- the lid off: over this line all is open sky, but for the smoke
line = np.interp(np.arange(W), (0, 100, 240, 350, 520, 900, 1060, 1360, 1640, 1700, 2100, 2140, 2440, 2480, 2575, 2600, W), (216, 214, 236, 250, 252, 248, 236, 176, 26, 0, 0, 90, 120, 285, 285, 220, 216)); line = nd.gaussian_filter1d(line, 8, mode='wrap')
k = ss((JOIN + line[None] + 12 - yy) / 14)
def rounds(q, soft=1.2):
    """how deep each place lies in a heap of rounds (px), and how far it is turned to the light, low at the left"""
    d = np.full(P.shape[:2], -99., np.float32); t = np.zeros_like(d)
    for x, y, r in q: x, y, r = x * 1.553, y * 1.553, r * 1.553; dx = (xx - x + W / 2) % W - W / 2; e = r - np.hypot(dx, yy - y); t = np.where(e > d, ((yy - y) * .85 - dx * .5) / r, t); d = np.maximum(d, e)
    return d, t
P = old.copy(); body, turn = rounds(((1408, 352, 40), (1424, 312, 44), (1470, 276, 52), (1532, 268, 46), (1580, 300, 48), (1614, 348, 44), (1606, 404, 44), (1566, 418, 44), (1500, 340, 70), (1440, 380, 60), (1562, 352, 40)))
gone = ((old[..., 0] - old[..., 1] > 34) & (body > 3) & (k > .2) | (np.abs(xx - 2440) < 34) & (np.abs(yy - 548) < 48)).astype(np.float32); gone = np.clip(nd.gaussian_filter(nd.binary_dilation(gone > 0, iterations=5).astype(np.float32), 4) * 1.5, 0, 1)[..., None]; old = old * (1 - gone) + np.array((160, 148, 152.)) * gone   # (no sky looks through it)
# (its upper part was flat: there lies the painting's own smoke, from lower down, turned round and larger)
mx, my = (1445 - (xx / 1.553 - 1520) * .70) * 1.553, (396 + (yy / 1.553 - 292) * .76) * 1.553; own = cv2.remap(old, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); own = own * .9 + np.array((178, 160, 164.)) * .1
t_ = (1 - ss((yy / 1.553 - 322) / 44)) * ss((body - 2) / 10) * k; old = old * (1 - t_[..., None]) + own * t_[..., None]
hole = nd.binary_dilation((old[..., 0] - old[..., 1] > 24) & (body > .5) & (k > .15), iterations=6) & (body > -2) & (yy < JOIN + 300); y0, y1, x0, x1 = 300, JOIN + 320, 2080, W; q_ = cv2.inpaint(old[y0:y1, x0:x1].round().clip(0, 255).astype(np.uint8), hole[y0:y1, x0:x1].astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32); old[y0:y1, x0:x1] = q_   # (no sky looks through it)
a = np.clip(body / 1.6 + .5, 0, 1); a = np.where(k > 0, a, 1); ink = np.exp(-((body - 1.4) / 1.4) ** 2) * .75 * k; warm = ss((turn + .1) / .8) * .30 * ss((40 - body) / 40) * k; smoke = old * (1 - warm[..., None]) + np.array((226, 176, 172.)) * warm[..., None]; smoke = smoke * (1 - ink[..., None]) + np.array((78, 66, 74.)) * ink[..., None]
over = k * (1 - a); P = smoke * (1 - over[..., None]) + OPEN * over[..., None]
def puff(q, dens):
    global P
    d, t = rounds(q); m = np.clip(d / 1.6 + .5, 0, 1) * dens; c = np.array((172, 152, 160.)) * (1 - ss((t + .2) / .9))[..., None] + np.array((228, 188, 186.)) * ss((t + .2) / .9)[..., None]; i = np.exp(-((d - 1.2) / 1.2) ** 2) * .5; c = c * (1 - i[..., None]) + np.array((104, 86, 98.)) * i[..., None]; P = P * (1 - m[..., None]) + c * m[..., None]
puff(((1560, 196, 22), (1586, 182, 28), (1614, 192, 20)), .80); puff(((1640, 128, 14), (1658, 120, 18), (1676, 127, 12)), .62); puff(((1690, 66, 9), (1700, 62, 11)), .45)
# --- thin clouds as the painting has them: a low heap drawn out to both sides, lit from below
def streak(cx, cy, w, h, seed, a_=.9):
    global P
    r = np.random.default_rng(seed); u = ((xx - cx + W / 2) % W - W / 2) / (w / 2); env = np.clip(1 - np.abs(u) ** 1.6, 0, 1) ** 1.5; n = [r.uniform(2.2, 7.5) for _ in range(3)]; ph = r.uniform(0, 6, 3); top = env * h * (.62 + .22 * np.abs(np.sin(u * n[0] + ph[0])) + .18 * np.abs(np.sin(u * n[1] + ph[1]))); foot = env ** .7 * h * .20 * (1 + .5 * np.sin(u * n[2] + ph[2])); d = np.minimum(yy - (cy - top), (cy + foot) - yy); m = np.clip(d / 1.6 + .5, 0, 1) * (np.abs(u) < 1); v = np.clip((yy - (cy - top)) / np.maximum(top + foot, 1), 0, 1)[..., None]
    c = np.array((206, 168, 190.)) * (1 - v) + np.array((255, 214, 198.)) * v; i = np.exp(-((d - 1.) / 1.1) ** 2) * .30 * (yy < cy); c = c * (1 - i[..., None]) + np.array((112, 84, 104.)) * i[..., None]; m = m[..., None] * a_; P = P * (1 - m) + c * m
streak(620, 318, 760, 74, 3); streak(1330, 196, 620, 52, 8, .8); streak(1060, 92, 460, 34, 12, .6); streak(180, 150, 520, 44, 21, .7); streak(1560, JOIN + 60, 520, 40, 5, .75); streak(860, JOIN + 40, 420, 30, 17, .6)
P = np.clip(P, 0, 255); sky = np.dstack([P[:H], alpha])
Image.fromarray(P[JOIN:].round().astype(np.uint8)).save(D + 'w9rose-far.webp', quality=82, method=6); Image.fromarray(sky.round().clip(0, 255).astype(np.uint8)).save(D + 'w9rose-sky.webp', quality=86, method=6)
if len(sys.argv) > 1: Image.fromarray(P.round().astype(np.uint8)).save(sys.argv[1])
