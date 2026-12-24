"""World 7's loose pictures without a holy thing in them (the lead, 12-24), out of paint the game owns. python3 loose.py <src/assets dir>, in place.
story/plates/w7-day.webp: the worn figure that stood over the gate is a broken pillar. props/dressnew-w7.webp: the little altar with its candles is our own mossy block, the idol's head our
round stone (no level of World 7 lays them today; the sheet can)"""
import sys, re
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
A = sys.argv[1] + '/'
f = A + 'story/plates/w7-day.webp'; im = Image.open(f); mode = im.mode; a = np.asarray(im.convert('RGB')).astype(np.float32); H, W = a.shape[:2]; k = W / 847; yy, xx = np.mgrid[0:H, 0:W]
D = lambda pts: np.array([(x * k, (y - 340) * k) for x, y in pts], np.int32)
# the air behind it, from its right side turned over
m = np.zeros((H, W), np.uint8); top = [(500, 340), (505, 470), (512, 545), (521, 540), (530, 531), (546, 536), (560, 527), (577, 534), (590, 541), (606, 533), (622, 538), (640, 541), (652, 520), (672, 470), (672, 340)]; cv2.fillPoly(m, [D(top)], 255); M = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 2.2)[..., None]
fig = np.zeros((H, W), np.uint8); cv2.fillPoly(fig, [D([(514, 560), (512, 460), (545, 424), (606, 424), (648, 462), (676, 536), (640, 580)])], 1); idx = np.clip((2 * 662 * k - xx).round().astype(int), 0, W - 1); src = a[yy, idx]; q = 8; low = cv2.resize(a, (W // q, H // q), interpolation=cv2.INTER_AREA); hole = cv2.dilate(cv2.resize(fig, (W // q, H // q), interpolation=cv2.INTER_NEAREST), np.ones((9, 9), np.uint8)).astype(bool)
wall = np.zeros_like(hole); wall[int((532 - 340) * k / q):] = True; v = low.copy(); v[hole] = low[(~hole) & (~wall)].mean(0)
for _ in range(2600):  # (the air closes over it, from its own rim inward)
    n = (np.roll(v, 1, 0) + np.roll(v, -1, 0) + np.roll(v, 1, 1) + np.roll(v, -1, 1)) / 4; w_ = np.roll(v, 1, 0); n[wall] = w_[wall]; v[hole] = n[hole]
air = cv2.resize(cv2.GaussianBlur(v, (0, 0), 1.5), (W, H), interpolation=cv2.INTER_CUBIC) + (src - cv2.GaussianBlur(src, (0, 0), 26)) * .55
F = cv2.GaussianBlur(fig.astype(np.float32), (0, 0), 9)[..., None]; a2 = a * (1 - F) + air * F; a = a * (1 - M) + a2 * M
# its top: broken stone in the light, moss on it, a joint or two; its sides straight
line = cv2.GaussianBlur((m > 0).astype(np.float32), (0, 0), 2.); edge = nd.shift(line, (16, 0), order=0) * (1 - line); body = np.zeros((H, W), np.uint8); cv2.fillPoly(body, [D([(521, 520), (640, 520), (640, 690), (521, 690)])], 1); a += (edge * body)[..., None] * np.array((52, 56, 34.))
mossy = np.clip(nd.gaussian_filter(np.random.default_rng(4).normal(0, 1, (H, W)).astype(np.float32), (5, 7)) * 9, -1, 1); reach = nd.shift(line, (34, 0), order=0) * (1 - line) * body * np.clip(.35 + mossy, 0, 1); a = a * (1 - .75 * reach[..., None]) + np.array((92, 108, 44.)) * (.8 + .25 * mossy[..., None]) * .75 * reach[..., None]
j = np.zeros((H, W), np.uint8); r = np.random.default_rng(9)
for p in ([(523, 584), (560, 581), (606, 585), (638, 582)], [(525, 633), (572, 636), (637, 632)], [(577, 536), (574, 581)], [(604, 586), (607, 632)]):
    p = np.array(p, float); t = np.linspace(0, len(p) - 1, 60); c = np.stack([np.interp(t, range(len(p)), p[:, i]) for i in (0, 1)], 1) + nd.gaussian_filter1d(r.normal(0, 1, (60, 2)), 2.5, axis=0) * 2.2; cv2.polylines(j, [D(c)], False, 255, 5, cv2.LINE_AA)
j = (cv2.GaussianBlur(j.astype(np.float32) / 255, (0, 0), 2.6) * np.clip(.75 + mossy * .3, 0, 1))[..., None]; a = a * (1 - j * .62) + nd.shift(j, (7, 2, 0), order=0) * (1 - j) * 20
Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert(mode).save(f, quality=88, method=6)
# ---- the road's things
f = A + 'props/dressnew-w7.webp'; t = open(A + '../game/dressNewData.ts').read(); s = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32).copy()
def box(n): b = re.search(n + r'": \{(.*?)\}', t, re.S).group(1); v = dict(re.findall(r'"?(\w+)"?: ([\d.-]+)', b)); return [int(float(v[q])) for q in 'xywh']
import json
def lay(n, sheet, part, fit=.96):
    """one of our own carved stones in that thing's place, on its foot"""
    x, y, w, h = box(n); q = json.load(open(A + f'w7/{sheet}.json'))[part]; p = Image.open(A + f'w7/{sheet}.webp').convert('RGBA').crop((q[0], q[1], q[0] + q[2], q[1] + q[3])); p = p.crop(p.getbbox()); u = min(w * fit / p.width, h * fit / p.height); p = p.resize((round(p.width * u), round(p.height * u)), Image.LANCZOS)
    c = Image.new('RGBA', (w, h)); c.alpha_composite(p, ((w - p.width) // 2, h - p.height)); s[y:y + h, x:x + w] = np.asarray(c)
lay('w7Altar', 'sleepers', 'block', .8); lay('w7IdolHead', 'sleepers', 'ball', .8)
Image.fromarray(np.clip(s, 0, 255).astype('uint8')).save(f, quality=90, method=6)
