"""World 9's dawn, the middle strip with whole tops (src/assets/backdrops/w9rose-mid.webp; paintedBackdrops.ts REST_OF; ENG-W6LEAF 12-27).
w9dawn-mid's tallest things, a rock and a few crowns, fade out over the strip's first 90 rows (defringe.py --topfade); the paint under the fade is whole. This takes the fade out again.
   python3 tools/art/w9/wholetops.py
"""
import numpy as np
from PIL import Image
im = np.array(Image.open('src/assets/backdrops/w9dawn-mid.webp').convert('RGBA')).astype(float)
a = im[..., 3]
FROM, TO = 716, 802  # (the rows of the fade; over it only a stray hairline)
a[:FROM] = 0
for y in range(FROM, TO):
    r = a[y]
    f = max(1.0, float(r.max())) / 254
    # (faint paint of a crown's soft rim stays soft; what was as full as the fade let it be is full)
    a[y] = np.where(r > 1, np.minimum(255, r / f), 0)
# (the rock was cut by the strip's own top: a shallow curve there, and its ink line, as its sides have)
run = np.where(a[FROM + 1] > 200)[0]
x0, x1 = int(run.min()), int(run.max())
mid, half = (x0 + x1) / 2, (x1 - x0) / 2
for x in range(x0, x1 + 1):
    y = FROM + 0.8 * ((x - mid) / half) ** 2
    for k in range(FROM, FROM + 11):
        d = k - y
        if d < 0:
            a[k, x] = 0 if d <= -1 else 255 * (1 + d)
        elif d < 3.4:
            w = min(1.0, 3.4 - d) * 0.86
            im[k, x, :3] = im[k, x, :3] * (1 - w) + np.array([38, 28, 32]) * w
im[..., 3] = a
Image.fromarray(im.round().astype('uint8')).save('src/assets/backdrops/w9rose-mid.webp', quality=88, method=6, exact=False)
print('written')
