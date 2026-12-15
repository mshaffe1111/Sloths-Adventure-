"""4-3's bud pad, final cut (the lead, 12-15): pad-s11 from cut43p.py (300 px wide = 150 world), its painted stem stub trimmed off where the
pad's underside ends (the first row under the widest rows whose opaque width falls under 20% of the widest), with a 4 px fade, so the
pad sits on the painted bud-stalk and never pokes a stem into the floor when it rests low. python final43p.py <cut43p dir> <out dir>"""
import sys, os, json
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
im = Image.open(os.path.join(SRC, 'pad-s11.webp')).convert('RGBA')
a = np.asarray(im).astype(np.float32)
op = (a[..., 3] > 128).sum(1)
widest = int(op.argmax())
cut = next(y for y in range(widest, len(op)) if op[y] < 0.2 * op.max())
a = a[:cut]
for i in range(4):
    a[cut - 4 + i, :, 3] *= (3 - i) / 4
im2 = Image.fromarray(a.astype(np.uint8), 'RGBA')
bb = im2.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
im2 = im2.crop(bb)
os.makedirs(OUT, exist_ok=True)
im2.save(os.path.join(OUT, 'pad.webp'), quality=90, method=6)
top = next(y for y in range(im2.height) if (np.asarray(im2)[y, :, 3] > 128).sum() > 0.5 * im2.width)
print('pad.webp', im2.size, 'world', (im2.width / 2, im2.height / 2), 'trim row', cut, 'first row half-wide', top)
