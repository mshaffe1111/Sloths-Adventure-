"""World 9's dawn sky with its cloud ended by a drawn edge (src/assets/backdrops/w9rose-sky.webp; paintedBackdrops.ts REST_OF; ENG-W6LEAF 12-27).
w9dawn's painted sky stands on its far strip (scenery.ts SKY_OVERLAP). Between the big cloud's line and the volcano's smoke the far strip begins in clear rose while the sky over it is gray to its
last row: the cloud was cut off in a ruler line there, in sight whenever he is high up upright. Here the cloud goes on in three hanging bellies with its own ink line, and what is under them is the far
strip's rose. w9dawn stays as it is (shipped levels show it).
Run from the repo root: python3 tools/art/w9/wholesky.py [picture to look at]"""
import sys
import numpy as np
from PIL import Image, ImageFilter
D = 'src/assets/backdrops/'
sky = np.array(Image.open(D + 'w9dawn-sky.webp').convert('RGBA')).astype(float)
far = np.array(Image.open(D + 'w9dawn-far.webp').convert('RGBA')).astype(float)
H, W = sky.shape[:2]; OV = int(far.shape[0] * 0.05); JOIN = H - OV  # (the sky's row that lies on the far strip's first)
# the edge's points (x, rows over the far strip's first row): from the cloud's own line to the smoke
X0, X1 = 1630, 2152
BELLIES = [(X0, 1, 16), (1745, 58, 26), (1900, 96, 24), (2065, 74, 18), (X1, 2, 0)]
xs = np.arange(X0, X1); up = np.zeros(len(xs))
for (a, ya, sag), (b, yb, _) in zip(BELLIES, BELLIES[1:]):
    m = (xs >= a) & (xs < b); t = (xs[m] - a) / (b - a)
    up[m] = ya + (yb - ya) * t - sag * np.sin(np.pi * t) ** 0.8  # (each belly hangs down between two points)
edge = JOIN - up
yy = np.arange(H)[:, None]
under = np.clip(yy - edge[None, :], 0, 1)  # 1 under the edge
rose = np.array(Image.fromarray(far[:6, :, :3].mean(0, keepdims=True).astype('uint8')).resize((W, 1)).filter(ImageFilter.GaussianBlur(20)))[0].astype(float)[1700:2100].mean(0)[None].repeat(X1 - X0, 0)
# (where the cloud's old paint stood in a hard step beside its new end, it goes over softly)
soft = np.array(Image.fromarray(sky[:, :, :3].astype('uint8')).filter(ImageFilter.GaussianBlur(26))).astype(float)
near = np.zeros((H, W)); xx = np.arange(W)
for at in (X0 + 4, X1 - 2): near = np.maximum(near, np.clip(1.5 - np.abs(xx - at) / 50, 0, 1)[None] * np.clip((np.arange(H) - (JOIN - 150)) / 70, 0, 1)[:, None])
line = np.interp(xx, xs, edge, left=JOIN - 30, right=JOIN + 0.0); near *= (np.arange(H)[:, None] < line[None])
sky[:, :, :3] = sky[:, :, :3] * (1 - near[..., None]) + soft * near[..., None]
# (the cloud's lit underside stopped in a short upright step where its old paint ended: it runs out over the first belly)
run = np.clip((xx - X0) / 150, 0, 1); run = (run * run * (3 - 2 * run))[None, :, None]; rows = (np.clip((np.arange(H) - (JOIN - 130)) / 60, 0, 1) * (np.arange(H) < JOIN - 1))[:, None, None]
lit = np.array(Image.fromarray(sky[:, :, :3].astype('uint8')).filter(ImageFilter.GaussianBlur(5))).astype(float)[:, X0 - 14:X0 - 13]; on = (xx >= X0 - 6)[None, :, None]
sky[:, :, :3] = np.where(on, sky[:, :, :3] * (1 - (1 - run) * rows) + lit * (1 - run) * rows, sky[:, :, :3])
part = sky[:, X0:X1, :3]
part[:] = part * (1 - under[..., None]) + rose[None] * under[..., None]
# (the ink: as thick as the cloud's own, thinner to both ends)
thick = 2.6 * np.clip(np.minimum(xs - X0, X1 - xs) / 60, 0.25, 1) * (0.75 + 0.25 * np.sin(xs / 47.0))
ink = np.clip(thick[None, :] / 2 + 0.6 - np.abs(yy - edge[None, :]), 0, 1) * 0.72
part[:] = part * (1 - ink[..., None]) + np.array([70, 58, 66.0]) * ink[..., None]
sky[:, X0:X1, :3] = part
# (there the far strip's own paint is whole: the smoke's line, the rose. The sky goes on over it for 40 rows in that same paint, thinning out: cut off hard at the join, both pictures' soft edges met there
#  and a thin gray line lay across the rose, cloud to cloud; the stranger and READ-1, 12-28)
sky[JOIN:, X0:X1, :3] = far[:OV, X0:X1, :3]
sky[JOIN:, X0:X1, 3] = (255 * np.clip(1 - np.arange(OV) / 40, 0, 1))[:, None]
Image.fromarray(sky.round().clip(0, 255).astype('uint8')).save(D + 'w9rose-sky.webp', quality=88, method=6)
print('written')
if len(sys.argv) > 1:
    o = Image.new('RGBA', (W, H + 700)); o.paste(Image.fromarray(far.astype('uint8')).crop((0, 0, W, 700 + OV)), (0, JOIN)); o.alpha_composite(Image.open(D + 'w9rose-sky.webp').convert('RGBA')); o.convert('RGB').crop((1200, 100, 2640, H + 300)).save(sys.argv[1])
