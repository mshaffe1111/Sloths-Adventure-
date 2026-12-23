"""ART-W6: a mend in a painted strip, from its own paint, $0. python3 reference/art/w8-mend/mend.py   (from the repo's root)
w8sunset-mid: where the strip repeats, a tree crown began at its left end with a straight cut, 202 px high (the "square block" seen in 8-1). It is a small
round crown on that branch now, its own right half and the same half mirrored; what hung below it and the loose rope are gone."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, 'reference/art/w7-covers'); from cover import mask
def save(im, p, old):
    q = 90
    while True:
        im.save(p, quality=q, method=5)
        if os.path.getsize(p) <= max(250000, os.path.getsize(old)) or q < 70: break
        q -= 3
    print(p, im.size, q, os.path.getsize(old), '->', os.path.getsize(p))
O = 'reference/art/w8-mend/'; B = 'src/assets/backdrops/w8sunset-mid.webp'
im = Image.open(B).convert('RGBA'); w, h = im.size
a = np.asarray(im).copy(); f = im.crop((112, 780, 218, 890)); g = mask(f.size, [(0, 0), (106, 0), (106, 110), (44, 110), (42, 97), (20, 97.5), (15, 99), (13, 108), (0, 109)]); f.putalpha(Image.fromarray(np.minimum(np.asarray(f.getchannel('A')), np.asarray(g)))); keep = mask((330, 300), [(152, 98), (162, 112), (182, 119), (222, 122), (262, 122), (290, 134), (300, 134), (300, 0), (330, 0), (330, 300), (300, 200), (300, 186), (262, 162), (230, 152), (190, 139), (160, 147), (130, 146), (106, 137), (84, 124), (86, 119), (108, 130), (130, 134), (142, 134), (158, 128), (158, 121), (144, 111), (130, 97)])
k = np.asarray(keep).astype(float) / 255; k[:100, 240:] = 1; k[100:, 303:] = 1; a[780:1050, :330, 3] = (a[780:1050, :330, 3] * k[:270]).astype('uint8'); im = Image.fromarray(a)
m = f.transpose(Image.FLIP_LEFT_RIGHT).resize((84, 110), Image.LANCZOS); im.alpha_composite(m, (113 - 84, 780)); im.alpha_composite(f, (112, 780)); save(im, O + 'w8sunset-mid.webp', B)
