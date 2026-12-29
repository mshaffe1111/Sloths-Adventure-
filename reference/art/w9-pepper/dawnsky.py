"""World 9's dawn sky without its three lost stones and two stray strokes (ART-W6, 12-26; ENG-W6LEAF saw them: they looked like shadows with nobody over them), $0. Those that fly round the volcano stay.
   python3 dawnsky.py <repo>     writes src/assets/backdrops/w9dawn-far.webp; then node tools/perf/stripink.mjs"""
import sys, numpy as np, cv2
from PIL import Image
p = sys.argv[1] + '/src/assets/backdrops/w9dawn-far.webp'; a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
for x0, y0, x1, y1 in ((1030, 398, 1166, 470), (1712, 450, 1794, 492), (1342, 626, 1396, 662), (960, 600, 1016, 622), (1076, 744, 1156, 764), (288, 424, 314, 466)):
    n = 12; b = a[y0 - n:y1 + n, x0 - n:x1 + n]; h, w = b.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); m = np.zeros((h, w), bool); m[n:-n, n:-n] = True; X = np.stack([np.ones_like(x), x / w, y / h, (x / w) * (y / h), (y / h) ** 2, (x / w) ** 2], -1)
    fill = np.stack([X @ np.linalg.lstsq(X[~m], b[..., c][~m], rcond=None)[0] for c in range(3)], -1); noise = np.random.default_rng(x0).normal(0, .8, b.shape); k = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / n; k = np.clip(k, 0, 1)[..., None]; b[:] = b * (1 - k) + (fill + noise) * k
Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(p, quality=90, method=6)
