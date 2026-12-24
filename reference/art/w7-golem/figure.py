"""The Golem whole and small, as he sits in 7-9 and with his face of 7-10: (ART-W6, 12-24). The game itself uses DIRECT-65's small one, golemSmall.ts; this one has arms and legs too, for pictures. Three looks in one picture, laid together out of
parts that are carved already. python3 figure.py <golem parts dir> <hold parts dir> <out dir>: golem-small.webp, and its frames printed"""
import sys, json, os
from PIL import Image
G, H, out = sys.argv[1:4]; here = os.path.dirname(os.path.abspath(__file__))
gb = {k: v[4:] for k, v in json.load(open(f'{here}/golem.json')).items()}; hb = {k: v[4:] for k, v in json.load(open(f'{here}/../w7-hold/hold.json')).items()}
S = 2; W, HH, CX, FOOT = 560, 790, 280, 770
def figure(eyes, mouth, brow=0, look=(0, 0), wide=.3, only=False):
    im = Image.new('RGBA', (W * S, HH * S))
    def put(D, B, n, x, y, k=1., flip=False, ky=None):
        ky = k if ky is None else ky; b = B[n]; p = Image.open(f'{D}/{n}.png').convert('RGBA').resize((max(1, round(b[2] * k * S)), max(1, round(b[3] * ky * S))), Image.LANCZOS); a = b[0]
        if flip: p = p.transpose(Image.FLIP_LEFT_RIGHT); a = -b[0] - b[2]
        im.alpha_composite(p, (round((CX + x + a * k) * S), round((FOOT + y + b[1] * ky) * S)))
    h = lambda n, x, y, k=1., **o: put(H, hb, n, x, y, k, **o); g = lambda n, x, y, k=.8, **o: put(G, gb, n, x, y, k, **o)
    if only: h = lambda *a, **o: None
    for d in (-1, 1): h('arm', d * 208, -262, .92, flip=d > 0)
    for d in (-1, 1): h('foot', d * 112, -58, 1, flip=d > 0)
    for d in (-1, 1): h('knee', d * 104, -132)
    h('belt', 0, -184); h('chest', 0, -328)
    for d in (-1, 1): h('open', d * 208, -172, 1.02)
    y = -140; only or g('head', 0, y)
    for s, d in (('L', -1), ('R', 1)):
        x = d * 70 * .8 * 1.4 * .714 * 1.4; ey = y - 331 * .8 * 1.4
        if eyes == 'open':
            g('eye', x, ey); g('pupil', x + look[0] * 18, ey + 3 + look[1] * 9); g(f'half{s}', x, ey - 12 * wide)
        else: g(eyes + s, x, ey)
    if only: return im
    for s in 'LR': g(f'brow{s}', 0, y - brow)
    g(mouth[0], 0, y - 226 * .8 * 1.4, .8 * mouth[1], ky=.8 * mouth[2])
    return im
# (`eyes`: nothing but his eyes, for the shadow he is before we know him)
looks = {'calm': figure('open', ('smile1', 1, 1), look=(.35, .2)), 'speaks': figure('open', ('open', .62, .42), brow=8, look=(.35, .1), wide=1.1), 'glad': figure('glad', ('smile3', .9, 1)), 'eyes': figure('open', None, look=(-.9, .3), only=True)}
box = None
for i in looks.values(): b = i.getbbox(); box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
K = 600 / (box[3] - box[1]); w, hh = round((box[2] - box[0]) * K), 600; sheet = Image.new('RGBA', ((w + 8) * 4, hh)); fr = {}
for k, (n, i) in enumerate(looks.items()): sheet.paste(i.crop(box).resize((w, hh), Image.LANCZOS), (k * (w + 8), 0)); fr[n] = dict(x=k * (w + 8), y=0, w=w, h=hh, ax=round((CX * S - box[0]) * K, 1), ay=round((FOOT * S - box[1]) * K, 1))
sheet.save(f'{out}/golem-small.webp', quality=90, method=6); print(sheet.size, json.dumps(fr))
