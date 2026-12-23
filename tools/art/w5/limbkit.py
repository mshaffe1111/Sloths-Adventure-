"""THE LIMB KIT (5-7, DIRECT-57 12-22): what limbArt.ts grows the great tree's limbs from. No new paint: the bark is greattree.py's own quilted
sheet (World 5's painted trunks), laid on its side; the moss is cut from the painted log every world walks on (proto/props-atlas.webp).
  python3 tools/art/w5/limbkit.py      -> src/assets/w5tree/w5-limbkit.webp: BARK (its top BARK_H rows) over MOSS"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.argv = [sys.argv[0]]
from greattree import bark_sheet, R, OUT
W, BARK_H, MOSS_H = 1024, 150, 112
s = bark_sheet()
b = s[300:300 + W + 120, 150:150 + BARK_H].transpose(1, 0, 2)
# (its end runs back into its beginning: laid round and round, it has no seam)
t = (np.arange(120) / 119)[None, :, None]; b[:, :120] = b[:, :120] * t + b[:, W:W + 120] * (1 - t); b = b[:, :W]
# (lit from over it, dark along its belly; forward like the hollow arch, not hazed)
u = (np.arange(BARK_H) / (BARK_H - 1))[:, None, None]
b = b * (1.14 - .16 * np.clip((.16 - u) / .16, 0, 1) - .62 * np.clip((u - .3) / .7, 0, 1) ** 1.5) * np.array([1.0, .9, .8])
im = np.asarray(Image.open(os.path.join(R, 'src/assets/proto/props-atlas.webp')).convert('RGBA')).astype(np.float32)[1583:1583 + 180, 381:381 + 598]
r, g, bl, a = [im[..., i] for i in range(4)]
green = (g > r + 3) & (a > 200) & (g > 70)
green = nd.binary_opening(green, iterations=1); lab, n = nd.label(nd.binary_closing(green, iterations=3)); size = nd.sum(green, lab, range(1, n + 1))
m = lab == (1 + int(np.argmax(size)))
yy = np.arange(180)[:, None] * np.ones(598)
m = nd.binary_fill_holes(nd.binary_dilation(m, iterations=4) & (a > 60)); m = nd.binary_opening(m, iterations=2)
al = nd.gaussian_filter(m.astype(np.float32), .8) * a / 255
# (a step brighter than the log's: moss on top is the way, bare bark is not; the lead, 12-22)
moss = np.dstack([im[..., :3] * np.array([1.2, 1.26, 1.12]), al * 255])
lo, hi = 62, 350   # (clear of the log's sawn end and of its flower)
strip = moss[44:44 + MOSS_H, lo:hi]
strip = np.concatenate([strip, strip[:, ::-1]], 1); strip = np.concatenate([strip] * 2, 1)[:, :W]
out = np.zeros((BARK_H + MOSS_H, W, 4), np.float32); out[:BARK_H, :, :3] = b; out[:BARK_H, :, 3] = 255; out[BARK_H:BARK_H + MOSS_H, :strip.shape[1]] = strip
Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'w5-limbkit.webp'), quality=88, method=6)
print(strip.shape, os.path.getsize(os.path.join(OUT, 'w5-limbkit.webp')) // 1024, 'KB')
