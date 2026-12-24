#!/usr/bin/env python3
"""The orange roots painted into World 7's old temple wall (src/assets/w7/temple-walls.webp; 7-2's walls, wallWaterArt.ts) made thin and taken down to the wall's own gray-brown: bright and
as thick as an arm beside small stones they read as a way up, and only what is green and leafy is one (the lead, 12-24). A mask over our own picture, no generation, $0.
  python3 tools/art/w7/dimroots.py <the sheet as it was> <out.webp>
Run it on the sheet of 309f48b8e6 (git show 309f48b8e6:src/assets/w7/temple-walls.webp): run on its own result it finds no orange and changes nothing."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

src, out = sys.argv[1:3]
im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(float); rgb = a[..., :3]
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; mx, mn = rgb.max(-1), rgb.min(-1); sat = (mx - mn) / np.maximum(mx, 1)
# orange: red well over green, green over blue; the moss is green over red, the stone hardly has a colour
core = (sat > 0.42) & (r > g * 1.22) & (g > b * 1.1) & (mx > 60)
lab, n = nd.label(nd.binary_dilation(core, iterations=2)); size = nd.sum(core, lab, range(1, n + 1)); core &= np.isin(lab, [i + 1 for i, s in enumerate(size) if s > 24])
if not core.any(): print('no orange root in it: nothing changed'); sys.exit(0)
core = nd.binary_closing(core, iterations=2)
whole = nd.binary_dilation(core, iterations=4)  # (with its ink)
# the wall behind it: from the nearest stone outside, softened
idx = nd.distance_transform_edt(whole, return_distances=False, return_indices=True); wall = rgb[idx[0], idx[1]]
soft = np.stack([nd.gaussian_filter(wall[..., c], 5) for c in range(3)], -1); k = nd.gaussian_filter(whole.astype(float), 1.6)[..., None]; res = np.where(whole[..., None], soft, rgb) * k + rgb * (1 - k)
# and the root again: about half as thick, gray-brown and dark, its light kept
depth = nd.distance_transform_edt(core); ridge = nd.maximum_filter(depth, 9); thin = (depth > ridge * 0.48) & core
light = nd.gaussian_filter(mx, 0.8); lo, hi = np.percentile(light[core], [5, 95]); u = np.clip((light - lo) / (hi - lo), 0, 1)[..., None]
bark = np.array([46, 42, 38]) * (1 - u) + np.array([86, 78, 70]) * u
ink = nd.gaussian_filter(nd.binary_dilation(thin, iterations=1).astype(float), 0.8)[..., None]; body = nd.gaussian_filter(thin.astype(float), 0.7)[..., None]
res = res * (1 - 0.75 * ink) + np.array([30, 28, 26]) * 0.75 * ink; res = res * (1 - body) + bark * body
# (nothing outside the roots' own place is touched)
near = nd.binary_dilation(whole, iterations=5)[..., None]; res = np.where(near, res, rgb)
Image.fromarray(np.dstack([res.clip(0, 255), a[..., 3]]).astype('uint8')).save(out, 'WEBP', quality=90, method=6)
print(f'{int(core.sum())} px of orange root made gray-brown; {int(near.sum())} px of {near.size} touched')
