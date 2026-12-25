"""8-5's sky over the starry strip, for the phone upright (ART-W6, 12-25; takes the place of the sky part of stars.py and of ENG-W5F's skyseam.py).   python3 sky.py <w8stars-far.webp> <out: w8stars-sky.webp>
THE RULE I had missed: a sky lies over the far strip's first 65 rows (scenery.ts SKY_OVERLAP, a twentieth of 1302) and has to fade out over them, in alpha. A solid one ends in a hard line. So: 513 rows, the
last 65 the strip's own glow, fading; over them that glow goes on upward, broader and broader, into the dark, with the strip's own stars set elsewhere"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, gaussian_filter1d as b1
far, out = sys.argv[1:3]; f = np.asarray(Image.open(far).convert('RGB')).astype(float); H, W, L = 513, f.shape[1], 65; N = 170; a = f[:N]
lum = a @ [.3, .55, .15]; soft = np.stack([blur(np.minimum(a[..., c], np.percentile(a[..., c], 97)), 9, mode=('nearest', 'wrap')) for c in range(3)], -1); star = np.clip((lum - soft @ [.3, .55, .15] - 7) / 20, 0, 1); star = np.maximum(star, blur(star, 1.2)); near = np.clip(blur(star, 2) * 3, 0, 1)[..., None]; first = np.stack([blur((a * (1 - near) + soft * near)[..., c], (3, 5), mode=('nearest', 'wrap')) for c in range(3)], -1)
glow = np.zeros((H, W, 3)); glow[H - L:] = first[:L]
for d in range(H - L): r = min(N - 40, d * .5); i = int(r); glow[H - L - 1 - d] = b1(first[i] * (1 - r + i) + first[i + 1] * (r - i), 5 + d * .75, axis=0, mode='wrap')
t = np.clip(1 - (H - L - np.arange(H)) / (H - L), 0, 1)[:, None, None]; t = t * t * (3 - 2 * t); o = np.array([6, 11, 33.]) * (1 - t) + glow * t; tile = 140
for i, x in enumerate((1470, 610, 2130, 290)):
    y1 = H - L + 4 - i * (tile - 6); y0 = max(0, y1 - tile); n = y1 - y0
    if n <= 0: break
    s = np.roll(star[14 + tile - n:14 + tile], x, 1)[..., None] * (1 - .13 * i); c = np.roll(a[14 + tile - n:14 + tile], x, 1); e = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 5., 0, 1)[:, None, None]; s = s * e; o[y0:y1] = o[y0:y1] * (1 - s) + np.maximum(o[y0:y1], c) * s
o += np.random.default_rng(1).normal(0, .7, (H, W, 1)); u = np.clip((H - np.arange(H)) / L, 0, 1); al = np.broadcast_to((u * u * (3 - 2 * u) * 255)[:, None, None], (H, W, 1)); Image.fromarray(np.dstack([o, al]).clip(0, 255).round().astype('uint8'), 'RGBA').save(out, quality=90, method=6)
