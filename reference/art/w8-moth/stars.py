"""8-5's four strips, w8stars-*: far and mid are ENG-W5F's starry night (reference/qa-reports/ENG-W5F/w85/sky/starsky.py on t-eng-w5f; from the MENDED w8sunset-mid of main, whose trees are whole where the strip repeats); here the
sky over the far strip, for the phone held upright: it goes on from the far strip's first rows, slowly darker, with that strip's own stars scattered on it; and an empty near strip (w8sunset's has pale blossoms: nothing pale in this
picture but her and the flowers).      python3 stars.py <dir with far.png, mid.png> <game tree>"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, gaussian_filter1d
src, g = sys.argv[1:3]; B = g + '/src/assets/backdrops/'; f = Image.open(src + '/far.png').convert('RGB'); m = Image.open(src + '/mid.png'); a = np.asarray(f).astype(float); w = f.width; H = 513; T = 170
lum = a[:T + 40] @ [.3, .55, .15]; soft = np.stack([blur(a[:T + 40, :, c], 12, mode=('nearest', 'wrap')) for c in range(3)], -1); star = np.clip((lum - soft @ [.3, .55, .15] - 9) / 22, 0, 1)
join = gaussian_filter1d(np.median(a[:3], 0), 10, axis=0, mode='wrap'); t = np.clip(np.arange(H) / (H - 1), 0, 1)[:, None, None] ** .9; o = np.array([5, 9, 28.]) * (1 - t) + join[None] * t; tile = T - 20
for i, x in enumerate((1470, 610, 2130, 290)):
    y1 = H - i * tile; y0 = max(0, y1 - tile); n = y1 - y0
    if n <= 0: break
    s = np.roll(star[20:20 + n], x, 1).copy(); c = np.roll(a[20:20 + n], x, 1); s[:3] = 0; s[-3:] = 0; s = s[..., None] * (1 - .16 * i); o[y0:y1] = o[y0:y1] * (1 - s) + np.maximum(o[y0:y1], c) * s
Image.fromarray(o.clip(0, 255).astype('uint8')).save(B + 'w8stars-sky.webp', quality=88, method=6); f.save(B + 'w8stars-far.webp', quality=86, method=6); m.save(B + 'w8stars-mid.webp', quality=86, method=6); n = Image.open(B + 'w8sunset-near.webp'); Image.new('RGBA', n.size, (0, 0, 0, 0)).save(B + 'w8stars-near.webp')
