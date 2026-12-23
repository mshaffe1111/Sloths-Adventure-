#!/usr/bin/env python3
"""ART-W6: a MOCK, not the game: the ten hours with the banks and the water in the hour's light (front.json). python3 frontmock.py <shots> <out.jpg>
Also prints how far clear and gray are apart in each hour (CIELAB) and fails if clear is not the lighter by 25 or the pair is nearer than 45."""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.argv, A = [sys.argv[0], sys.argv[1]], sys.argv
from apart import lab
FR = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'front.json'))); hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
D, out = A[1:3]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); N = [k for k in FR if k != 'note']; bad = 0
im = Image.new('RGB', (1204, 5 * 300), (24, 24, 28)); d = ImageDraw.Draw(im)
for i, n in enumerate(N):
    q = FR[n]; c, g = (np.mean([lab(hx(v)[None])[0] for v in q[k]], 0) for k in ('clear', 'gray')); dl, de = c[0] - g[0], np.linalg.norm(c - g); ok = dl >= 25 and de >= 45; bad += not ok
    print(f"{n:8} clear is lighter by {dl:3.0f}, apart by {de:3.0f}  {'ok' if ok else 'TOO NEAR'}")
    a = np.asarray(Image.open(f'{D}/w6{n}-side.png').convert('RGB'), float) / 255; h, w = a.shape[:2]; Y = a.mean(-1, keepdims=True); yy, xx = np.mgrid[0:h, 0:w]
    under = np.clip((yy - h * .645) / (h * .005), 0, 1)[..., None]; k = np.clip((yy / h - .645) / .355, 0, 1)[..., None]
    teal = np.clip((a[..., 1] - a[..., 0]) * 5, 0, 1)[..., None]; sat = a.max(-1) - a.min(-1); gw = (np.clip((.12 - sat) * 14, 0, 1) * np.clip((a.mean(-1) - .26) * 8, 0, 1))[..., None] * (1 - teal)
    foam = np.clip((Y - .80) * 6, 0, 1); cl, gr = (hx(q[s][0]) * (1 - k) + hx(q[s][1]) * k for s in ('clear', 'gray'))
    b = a * hx(q['bank']); b = b * (1 - teal) + np.clip(cl * (.55 + .72 * Y), 0, 1) * teal; b = b * (1 - gw) + gr * (.60 + .75 * Y) * gw; b = b * (1 - foam * .6) + foam * .6
    top = ((xx > w * .335) & (yy > h * .535) & (yy < h * .65))[..., None] * (Y < .42) * np.clip((yy - h * .535) / (h * .03), 0, 1)[..., None]
    a = a * (1 - under) + b * under; a = a * (1 - top) + a * hx(q['bank']) * top
    r, c2 = divmod(i, 2); im.paste(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).resize((594, 267), 1), (4 + c2 * 600, r * 300 + 27)); d.text((8 + c2 * 600, r * 300 + 5), f"{q['level']}  {n}  (MOCK of the front)", font=F, fill=(255, 255, 255))
im.save(out, quality=88); sys.exit(bad)
