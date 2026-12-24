"""Every acorn lamp of 7-4 hangs from a nail of its own in the wall (the lead, 12-24: they floated). Lays it into headround.webp's `lampDark`, so it costs no stamp more. python3 lampnail.py <headround.webp> <headround.json> <out dir>"""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-house'))
import house as HO
from house import *
from PIL import Image
src, js, out = sys.argv[1:4]; im = Image.open(src).convert('RGBA'); d = json.load(open(js)); x, y, w, h, bx, by, bw, bh = d['lampDark']; assert by == -28, 'done already'
o = Sheet(-14, -49, 28, 65, 7401); BR = dict(dark=(38, 27, 20), lit=(1.3, 1.2, 1.02), light=(-.46, -.74, .55))
st(o, ov(0, -40, 9.4, 8.4), 7403, .74, 3, 5)
paint(o, o.groove('M0 -36 L0 -24', 4.6, .1, False), (26, 20, 18)); paint(o, o.groove('M0 -36 L0 -24', 2.4, .1, False), (186, 142, 82))
paint(o, o.mask(ov(0, -39.6, 4.8, 4.4), .1), (24, 18, 17)); q = o.mask(ov(0, -39.8, 3.5, 3.1), .1); o.over(lerp(np.array((226, 178, 106.)), np.array((122, 80, 44.)), smooth(0, 4.4, np.hypot(o.gx + 1.2, o.gy + 41))[..., None]), q)
o.save('lampnail.png'); nail = Image.open('lampnail.png').convert('RGBA').resize((56, 130), Image.LANCZOS)
nail.alpha_composite(im.crop((x, y, x + w, y + h)), (0, (-28 + 49) * 2)); X, Y = 784, 0
a = np.array(im)[Y:Y + 130, X:X + 56, 3]; assert not a.any() and all(p[0] >= X + 56 or p[0] + p[2] <= X or p[1] >= Y + 130 or p[1] + p[3] <= Y for p in d.values()), 'the place is taken'
im.paste(nail, (X, Y)); d['lampDark'] = [X, Y, 56, 130, -14, -49, 28, 65]; im.save(f'{out}/headround.webp', quality=92, method=6); json.dump(d, open(f'{out}/headround.json', 'w'), separators=(',', ':'))
