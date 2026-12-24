"""NO BRIGHT RED OR ORANGE ROOTS IN WORLD 7's GROUND (the lead's rule for all ten levels, 12-24). The roots are painted into the ground's own sheets, brick-red on gray stone; here they are brought down to an old gray-brown bark,
their light and their drawing kept. The fallen leaves on the road keep their colours. A mask over our own picture, no generation, $0. python3 rootcolour.py <sheet.webp as it was> <out.webp> [part ...] (only those parts of it, by the .json beside it)"""
import sys, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
src, out, *only = sys.argv[1:]; i = Image.open(src); a = np.asarray(i.convert('RGBA')).astype(np.float32); rgb = a[..., :3]; r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; mx, mn = rgb.max(-1), rgb.min(-1); sat = (mx - mn) / np.maximum(mx, 1)
S = lambda x, y, v: np.clip((v - x) / (y - x), 0, 1)
red = S(1.10, 1.22, r / np.maximum(g, 1)) * S(1.12, 1.3, r / np.maximum(b, 1)) * S(.12, .22, sat) * S(26, 40, mx)
leaf = (sat > .58) & (mx > 112); leaf = nd.binary_dilation(nd.binary_opening(leaf, iterations=1), iterations=5)  # (a leaf: bright, and a spot of its own)
if only:
    J = json.load(open(src[:-4] + 'json')); m = np.zeros_like(red); [m.__setitem__(np.s_[J[n][1]:J[n][1] + J[n][3], J[n][0]:J[n][0] + J[n][2]], 1) for n in only]; red = red * m
w = nd.gaussian_filter(red * (~leaf), .7)[..., None]; L = (r * .36 + g * .46 + b * .18)[..., None]; bark = L * np.array((1.10, .985, .86)); a[..., :3] = rgb * (1 - w) + bark * w
print(src.split('/')[-1], '%.1f %% of it touched' % (100 * (w[..., 0][a[..., 3] > 20] > .3).mean())); o = Image.fromarray(np.clip(a, 0, 255).round().astype('uint8')); (o.convert('RGB') if i.mode == 'RGB' else o).save(out, quality=86, method=6)
