"""World 9's middle strips with whole tops (src/assets/backdrops/w9rose-mid, w9ash2-mid, w9night2-mid.webp; paintedBackdrops.ts REST_OF; ENG-W6LEAF 12-27).
The tallest things of w9dawn, w9ash and w9night, a rock and a few crowns, fade out over the strip's first 90 rows (defringe.py --topfade); the paint under the fade is whole. This takes the fade out again. The
three themselves stay as they are: shipped levels show them.
   python3 tools/art/w9/wholetops.py w9rose     (or w9ash2, w9night2: only with the level that stands in it, for no set ships that no level uses, dressUse.test.ts; then node tools/perf/stripink.mjs)
"""
import sys
import numpy as np
from PIL import Image
# (from, to: the rows of the fade; over it only a stray hairline)
for OF, TO_, FROM, TO in (('w9dawn', 'w9rose', 716, 802), ('w9ash', 'w9ash2', 762, 848), ('w9night', 'w9night2', 562, 640)):
    if TO_ not in sys.argv[1:]:
        continue
    im = np.array(Image.open(f'src/assets/backdrops/{OF}-mid.webp').convert('RGBA')).astype(float)
    a = im[..., 3]
    a[:FROM] = 0
    for y in range(FROM, TO):
        r = a[y]
        f = max(1.0, float(r.max())) / 254
        # (faint paint of a crown's soft rim stays soft; what was as full as the fade let it be is full)
        a[y] = np.where(r > 1, np.minimum(255, r / f), 0)
    # (the rock was cut by the strip's own top: a shallow curve there, and its ink line, as its sides have)
    # (the widest thing the cut goes through: the rock, not the twigs beside it)
    on = np.where(a[FROM + 1] > 200)[0]
    run = max(np.split(on, np.where(np.diff(on) > 3)[0] + 1), key=len)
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
    Image.fromarray(im.round().astype('uint8')).save(f'src/assets/backdrops/{TO_}-mid.webp', quality=88, method=6, exact=False)
    print(TO_, 'written')
