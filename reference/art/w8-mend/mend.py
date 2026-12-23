"""ART-W6: a mend in a painted strip, from its own paint, $0. python3 reference/art/w8-mend/mend.py   (from the repo's root)
w8sunset-mid: where the strip repeats, a tree crown began at its left end with a straight cut, 202 px high (the "square block" seen in 8-1). It is a small
crown on that branch now: its own paint, a ragged end drawn at the left; what hung below it and the loose rope are gone."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, 'reference/art/w7-covers'); from cover import mask, pen
def save(im, p, old):
    q = 90
    while True:
        im.save(p, quality=q, method=5)
        if os.path.getsize(p) <= max(250000, os.path.getsize(old)) or q < 70: break
        q -= 3
    print(p, im.size, q, os.path.getsize(old), '->', os.path.getsize(p))
O = 'reference/art/w8-mend/'; B = 'src/assets/backdrops/w8sunset-mid.webp'
im = Image.open(B).convert('RGBA'); w, h = im.size
a = np.asarray(im).copy(); keep = mask((330, 300), [(152, 98), (162, 112), (182, 119), (222, 122), (262, 122), (290, 134), (300, 134), (300, 0), (330, 0), (330, 300), (300, 200), (300, 186), (262, 162), (230, 152), (190, 139), (160, 147), (130, 146), (106, 137), (84, 124), (86, 119), (108, 130), (130, 134), (142, 134), (158, 128), (158, 121), (144, 111), (130, 97)])
k = np.asarray(keep).astype(float) / 255; k[:100, 240:] = 1; k[100:, 303:] = 1; a[780:1050, :330, 3] = (a[780:1050, :330, 3] * k[:270]).astype('uint8'); im = Image.fromarray(a)
# the crown: its own paint from x 18 on, a hand-drawn ragged end at the left, heavy over the fork, 10 px lower so that the branch goes into the leaves
def lobes(P, out):
    # leaf lobes from notch to notch, each bulging to the left of the way
    L = []
    for (x0, y0), (x1, y1), k in zip(P, P[1:], out * 9):
        mx, my = (x0 + x1) / 2 + (y0 - y1) * -k * 1.0, (y0 + y1) / 2 + (x0 - x1) * k
        L += [((1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1) for u in (0, .2, .4, .6, .8)]
    return L + [P[-1]]
E = lobes([(60, 802), (41, 815), (30, 829), (25, 845), (31, 861), (43, 874), (60, 884), (84, 890)], (-.55, -.7, -.5, -.75))
o = Image.open(B).convert('RGBA'); c = Image.new('RGBA', o.size); c.paste(o.crop((0, 780, 218, 900)), (0, 780)); z = mask(o.size, E + [(106, 895), (118, 886), (131, 879.5), (152, 878.5), (160, 880), (218, 890), (218, 780), (74, 780)])
c.putalpha(Image.fromarray(np.minimum(np.asarray(c.getchannel('A')), np.asarray(z)))); pen(c, E, '#1d1a22', 2.2); 
for q in ([(48, 838), (62, 836), (74, 842)], [(66, 862), (82, 860), (94, 866)], [(94, 824), (108, 822), (120, 828)], [(118, 850), (134, 848), (148, 855)]): pen(c, lobes(q, (.5,)), '#2a2430', 1.8)
im.alpha_composite(c.transform(c.size, Image.AFFINE, (1, 0, 0, 0, 1, -10))); save(im, O + 'w8sunset-mid.webp', B)
