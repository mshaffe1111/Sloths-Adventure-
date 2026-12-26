"""The night before its stars and its moon, SHARP (DIRECT-65, 12-26; for 8-2's sky, and 8-1's end is the same picture). ENG-W5T's w8first (tools/art/w8/firststar.py, t-eng-w5t fc88c8237) painted the stars out, and softened the
edges of every cliff, leaf and vine near them. Here all is w8night's own picture (1717 px further round, as theirs), and theirs only where a star or the moon with its light stood. $0.   python3 firstsky.py <repo> <their w8first-far.webp>"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
repo, theirs = sys.argv[1:3]; out = repo + '/src/assets/backdrops/w8first-far.webp'
a = np.roll(np.asarray(Image.open(repo + '/src/assets/backdrops/w8night-far.webp').convert('RGB')).astype(float), 1717, 1); b = np.asarray(Image.open(theirs).convert('RGB')).astype(float)
H, W = a.shape[:2]; y, x = np.mgrid[:H, :W]
moon = np.clip((470 - np.hypot(x - 953, y - 347)) / 110, 0, 1)
# a star: brighter than theirs, small, and light (never the soft edge of something dark, that is darker or as dark)
lit = ((a - b).max(-1) > 10) & (a.max(-1) > 110) & (y < 760); lab, n = nd.label(nd.binary_dilation(lit, iterations=1)); keep = np.zeros(n + 1, bool)
for i, s in enumerate(nd.find_objects(lab), 1):
    h, w = s[0].stop - s[0].start, s[1].stop - s[1].start; p = a[s][lab[s] == i]; keep[i] = max(h, w) < 84 and p.max(-1).max() > 165 and p.min(-1).max() > 105
m = nd.gaussian_filter(nd.binary_dilation(keep[lab], iterations=7).astype(float), 2.2); m = np.maximum(np.clip(m * 1.3, 0, 1), moon)[..., None]
Image.fromarray(np.clip(a * (1 - m) + b * m, 0, 255).astype('uint8')).save(out, quality=86, method=6)
import os; print(os.path.getsize(out), keep.sum())
