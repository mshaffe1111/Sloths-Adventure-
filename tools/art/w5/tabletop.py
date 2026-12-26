"""THE DINING TABLE'S TOP with a darker edge (5-2; ENG-W5C, the lead 12-22: "the lace tables read pale on pale sideways"): the lace board of
World 5's own props sheet (doilyStool), its wood deeper, the wood seen through the lace deeper still, and a soft shadow line under its lip.
  python3 tools/art/w5/tabletop.py            writes src/assets/w5tree/w5-tabletop.webp (needs numpy, scipy, Pillow)"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
X, Y, W, H, K = 1708, 1235, 224, 90, 2  # (the board on the sheet, and how much bigger it is kept)
im = Image.open(os.path.join(R, 'src/assets/props/w5-props.webp')).convert('RGBA').crop((X, Y, X + W, Y + H))
A = np.asarray(im).astype(np.float32)
lab, n = nd.label(A[..., 3] > 40)  # (the board alone: no neighbour's corner, no drip)
A[..., 3] *= lab == 1 + int(np.argmax(nd.sum(np.ones_like(lab), lab, range(1, n + 1))))
yy, xx = np.mgrid[0:H, 0:W]; A[(yy > 72) & (xx > 150) & (A[..., 2] > A[..., 0] - 4) & (A[..., :3].mean(2) > 60), 3] = 0  # (nor the drips' tops)
low = 45 + 45 * np.sqrt(np.clip(1 - ((xx - 112) / 116) ** 2, 0, 1)); A[yy > low + 1, 3] = 0
A = np.asarray(Image.fromarray(A.astype(np.uint8), 'RGBA').resize((W * K, H * K), Image.LANCZOS)).astype(np.float32)
rgb, a = A[..., :3], A[..., 3] / 255
lum = rgb.mean(2); warm = rgb[..., 0] - rgb[..., 2]
wood = nd.gaussian_filter(((warm > 14) & (lum < 205) & (lum > 50)).astype(np.float32), .8)
under = nd.gaussian_filter(((lum < 222) & (lum > 120) & (warm <= 14)).astype(np.float32), .8)  # (the board through the lace's web)
g = lum[..., None] / 170
rgb = rgb * (1 - wood[..., None]) + np.array([124, 78, 66]) * g ** 1.25 * wood[..., None]
rgb = rgb * (1 - under[..., None] * .8) + np.array([140, 100, 96]) * under[..., None] * .8
# the lip's shadow: the board's own outline, a few px down, soft and dark, behind it and up its lowest rows
out = np.zeros((H * K + 16, W * K, 4), np.float32); solid = np.zeros(out.shape[:2]); solid[:H * K] = a
sh = nd.gaussian_filter(nd.shift(solid, (8, 0), order=1), 3.2) * .62
low = nd.shift(solid, (-9, 0), order=1); rim = np.clip(solid - low, 0, 1)[:H * K]  # (its lowest rows)
rgb = rgb * (1 - .38 * nd.gaussian_filter(rim, 1.4)[..., None])
out[..., :3] = (30, 16, 34); out[..., 3] = sh
al = solid[..., None]; body = np.zeros_like(out[..., :3]); body[:H * K] = rgb
na = al + out[..., 3:4] * (1 - al)
out[..., :3] = (body * al + out[..., :3] * out[..., 3:4] * (1 - al)) / np.maximum(na, 1e-6); out[..., 3:4] = na * 255
o = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA'); p = os.path.join(R, 'src/assets/w5tree/w5-tabletop.webp')
o.save(p, quality=90, method=6); print(o.size, os.path.getsize(p) // 1024, 'KB')
