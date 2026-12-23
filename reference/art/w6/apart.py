#!/usr/bin/env python3
"""ART-W6: how far apart two hours look (no two levels may look like the same evening). python3 apart.py <shots>
Each shot above the ground is cut into 4 x 6 patches; each patch's mean colour in CIELAB; a pair's number is the mean distance over the patches."""
import sys, itertools, numpy as np
from PIL import Image
N = ['noon', 'white', 'honey', 'copper', 'plum', 'night', 'predawn', 'ink', 'gold', 'roof']
def lab(c):
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92) @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / [.9505, 1, 1.089]
    f = np.where(c > .008856, np.cbrt(c), 7.787 * c + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
if __name__ == '__main__':
  for tag, (a, b) in {'up': (.10, .52), 'side': (.16, .60)}.items():
      P = {}
      for n in N:
          im = Image.open(f'{sys.argv[1]}/w6{n}-{tag}.png').convert('RGB'); w, h = im.size
          s = np.asarray(im.crop((0, int(h * a), w, int(h * b))), float); g = s.mean(-1); P[n] = lab(np.asarray(im.crop((0, int(h * a), w, int(h * b))).resize((4, 6), Image.BOX), float) / 255)
          print(tag, n, f'std {g.std():.0f} darkest tenth {np.percentile(g, 10):.0f}')
      q = sorted((np.linalg.norm(P[i] - P[j], axis=-1).mean(), i, j) for i, j in itertools.combinations(N, 2)); print(tag, 'nearest pairs:', *[f'{i}/{j} {v:.0f}' for v, i, j in q[:6]], sep='  ')
