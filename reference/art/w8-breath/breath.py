"""8-6: THE WARM BREATH OUT OF A HOLLOW CROWN (ART-W6, 12-24): one soft column of light with folds in it, no hard side anywhere, and three wisps that rise in it. Painted by numbers from smooth noise, nothing bought.
    python3 breath.py <out dir>   -> breath.webp, breath.json, look.jpg"""
import json, sys
import numpy as np
import scipy.ndimage as nd
from PIL import Image
out = sys.argv[1]; rng = np.random.default_rng(5); ease = lambda v: (lambda c: c * c * (3 - 2 * c))(np.clip(v, 0, 1))
def noise(h, w, sy, sx): a = nd.gaussian_filter(rng.normal(0, 1, (h, w)), (sy, sx)); return (a - a.mean()) / a.std()
def tint(a, low): a = np.clip(a, 0, 1); c = np.array((255, 214, 150.)) * low[..., None] + np.array((236, 232, 222.)) * (1 - low[..., None]); return np.dstack([np.broadcast_to(c, a.shape + (3,)), a * 255]).round().astype(np.uint8)
H, W = 420, 260; yy, xx = np.mgrid[0:H, 0:W]; up = 1 - yy / (H - 1); u = (xx - (W - 1) / 2) / (W / 2)
sway = .05 * np.sin(up * 5.1) + .03 * np.sin(up * 9.7 + 1); half = .50 + .30 * up ** 1.3; r = np.abs(u - sway) / half
folds = .5 + .5 * np.tanh(noise(H, W, 55, 7) * .8); body = ease(1.22 - r * 1.22) * (.55 + .45 * folds); a = body * (1 - ease((up - .45) / .55)) ** 1.0 * (.55 + .45 * np.exp(-up * 3.2)) * ease(up / .015 + .5) * .62
parts = {'beam': tint(a, np.exp(-up * 2.1))}
for k in range(3):
    n = 128; y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1; q = noise(n, n, 13, 13) * .22 + noise(n, n, 6, 6) * .08; d = np.hypot(x * (1.05 + .3 * (k == 1)) + q, y * (1.0 + .25 * (k == 2)) + np.roll(q, 40, 0)); parts[f'wisp{k}'] = tint(ease(1 - d * 1.12) * ease((1 - np.maximum(abs(x), abs(y))) * 6) * .5 * (.7 + .3 * np.tanh(noise(n, n, 9, 14))), np.full((n, n), .45))
at = {}; x = 0
for n, p in parts.items(): at[n] = [x if n == 'beam' else W + 4, 0 if n == 'beam' else int(n[-1]) * 132, p.shape[1], p.shape[0]]
I = Image.new('RGBA', (W + 132, H)); [I.paste(Image.fromarray(p), tuple(at[n][:2])) for n, p in parts.items()]; I.save(out + '/breath.webp', quality=82, method=6); json.dump({'parts': at}, open(out + '/breath.json', 'w'))
Z = Image.new('RGB', I.size, (22, 52, 110)); Z.paste(I, (0, 0), I); Z.save(out + '/look-breath.jpg', quality=92); print(at)
