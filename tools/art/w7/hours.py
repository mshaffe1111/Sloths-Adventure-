#!/usr/bin/env python3
"""World 7's hours (SCOUT-W6, 12-24): five new sets of strips out of the four painted ones we own (w7, w7dawn, w7court, w7dusk), nothing painted new, no money.
7-8 has a tall sky of its own (ENG-W6LEAF).
Each takes its far country, its middle ruins and its near stones from DIFFERENT sets, turned over or not, so that no two levels side by side show the same skyline, and all
three are brought to one light: a ramp from the hour's shadow to its light over the paint's own darks and lights, with some of the paint's own colour kept.

  python3 tools/art/w7/hours.py [out dir, src/assets/backdrops] [only these stems ...]
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(ROOT, 'src/assets/backdrops')
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

# a ramp: (how light the paint is, 0..1) -> colour. keep: how much of the paint's own colour stays. sat: of that, how strong
SETS = {
    # 7-3 early morning, cool and wet: pale green-blue, the far towers going into the mist, one thin low light through it (cool, so that it never stands for 7-6's dry dust; lead, 12-24)
    'w7long': dict(far=('w7', 1), mid=('w7court', 1), near=('w7dawn', 0), keep=(.12, .2, .32),
        far_r=[(0, '#7ea8a8'), (.25, '#93bab6'), (.55, '#b2d3cc'), (.8, '#d0e8e1'), (1, '#ecf8f3')],
        mid_r=[(0, '#3b5a5c'), (.35, '#5d8280'), (.7, '#86aaa2'), (1, '#bcd8cc')], near_r=[(0, '#1f3436'), (.4, '#46645f'), (.75, '#76948a'), (1, '#b4cdbf')],
        shafts=('#f4fbf0', .3, -.55), low=('#dcefea', .6)),
    # 7-4 rain over the court: wet slate, darker and grayer than 7-3 beside it, the farther the paler
    'w7rain': dict(far=('w7dusk', 0), mid=('w7', 1), near=('w7dusk', 1), keep=(.12, .24, .34),
        far_r=[(0, '#2e3c46'), (.2, '#42535c'), (.5, '#647781'), (.8, '#899ba2'), (1, '#b2c0c2')],
        mid_r=[(0, '#222d35'), (.4, '#424f59'), (.75, '#697882'), (1, '#9fadb0')], near_r=[(0, '#161e28'), (.4, '#37424c'), (.75, '#5e6c75'), (1, '#a4b1b3')],
        rain=('#dfeae6', .2), low=('#98aab0', .4)),
    # 7-5 noon after the rain: washed, hard light, short dark shadows
    'w7noon': dict(far=('w7court', 1), mid=('w7dawn', 1), near=('w7court', 1), keep=(.62, .3, .6),
        far_r=[(0, '#4b5a3a'), (.3, '#7f8252'), (.6, '#cdbc7e'), (.84, '#fbedba'), (1, '#ffffff')],
        mid_r=[(0, '#3a3a2c'), (.35, '#6f6a48'), (.7, '#b09a66'), (1, '#f0dca4')], near_r=[(0, '#26261c'), (.4, '#58543a'), (.75, '#a08c5c'), (1, '#f2dca0')],
        low=('#fff2c6', .22)),
    # 7-6 afternoon, white dust: hardly any colour, all of it bright and dry
    'w7dust': dict(far=('w7dawn', 1), mid=('w7', 0), near=('w7dawn', 1), keep=(.1, .14, .3),
        far_r=[(0, '#a39684'), (.2, '#b5a792'), (.5, '#d3c4a8'), (.8, '#ece0c6'), (1, '#fbf5e6')],
        mid_r=[(0, '#7d7060'), (.4, '#a39480'), (.75, '#cdbd9f'), (1, '#efe3c8')], near_r=[(0, '#4e4437'), (.4, '#85765f'), (.75, '#bba888'), (1, '#ead9b8')],
        low=('#f6ecd6', .55)),
    # 7-9 blue dusk, first stars, rune light
    'w7blue': dict(far=('w7', 0), mid=('w7dawn', 0), near=('w7', 1), keep=(.08, .12, .2),
        far_r=[(0, '#101a38'), (.25, '#1c2c54'), (.5, '#2f4a7c'), (.8, '#5176a4'), (1, '#8fb4cc')],
        mid_r=[(0, '#0c1430'), (.4, '#1f2f56'), (.75, '#3c5682'), (1, '#7292b2')], near_r=[(0, '#080e22'), (.4, '#1a2746'), (.75, '#344c72'), (1, '#6b88a6')],
        stars=True, low=('#4f7fa6', .3)),
}

def load(stem, part, turn):
    im = Image.open(f'{SRC}/{stem}-{part}.webp').convert('RGBA')
    return np.asarray(im.transpose(Image.FLIP_LEFT_RIGHT) if turn else im).astype(float)
lum = lambda a: (a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11) / 255

def ramp(a, stops, keep, lo, hi):
    """the paint's own lights and darks, stretched from lo..hi to 0..1, through the hour's ramp; `keep` of its own colour stays"""
    L = np.clip((lum(a) - lo) / max(.01, hi - lo), 0, 1); xs = [s[0] for s in stops]; cs = np.array([hexc(s[1]) for s in stops])
    out = np.stack([np.interp(L, xs, cs[:, i]) for i in range(3)], -1)
    own = a[..., :3] * (lum(out)[..., None] / np.maximum(.04, lum(a))[..., None]).clip(0, 4)
    return np.clip(out * (1 - keep) + own.clip(0, 255) * keep, 0, 255)
def span(a):
    v = lum(a)[a[..., 3] > 200]; return np.percentile(v, 1), np.percentile(v, 99)
def lay(rgb, col, k): return rgb + (hexc(col) - rgb) * k

def make(stem):
    S = SETS[stem]; out = {}
    (f, ft), (m, mt), (n, nt) = S['far'], S['mid'], S['near']; far, sky = load(f, 'far', ft), load(f, 'sky', ft); lo, hi = span(far)
    H = far.shape[0]; SK = sky.shape[0]; W = far.shape[1]
    for part, a in (('far', far), ('sky', sky)):
        rgb = ramp(a, S['far_r'], S['keep'][0], lo, hi); h = a.shape[0]; yy = (np.arange(h) / H if part == 'far' else (np.arange(h) - SK) / H)[:, None, None]
        if 'shafts' in S: # (low light from one side, in broad soft bands; whole periods across, so the strip still meets itself)
            col, k, slant = S['shafts']; x = np.arange(W)[None, :, None] / W; u = (x + slant * yy * H / W) * 2 * np.pi
            band = np.clip(.55 * np.sin(u * 3) + .45 * np.sin(u * 7 + 1.3), 0, 1) ** 1.4; rgb = lay(rgb, col, k * band * np.clip(1 - np.abs(yy - .3) * 1.1, 0, 1))
        if 'rain' in S: # (veils of rain far off: wide, slanting, no single drop: those fall in the game)
            col, k = S['rain']; x = np.arange(W)[None, :, None] / W; u = (x + .16 * yy * H / W) * 2 * np.pi
            veil = np.clip(.5 + .3 * np.sin(u * 5) + .22 * np.sin(u * 13 + 2) + .14 * np.sin(u * 41), 0, 1); rgb = lay(rgb, col, k * veil)
        if S.get('stars'):
            r = np.random.default_rng(79 + (part == 'sky')); L = lum(a); open_ = L > lo + (hi - lo) * .72
            for _ in range(420 if part == 'far' else 200):
                y, x = int(r.uniform(4, h * (.5 if part == 'far' else 1) - 5)), int(r.uniform(4, W - 5)); s = r.uniform(.5, 1.1) * (1.9 if r.random() < .16 else 1)
                if a[y - 3:y + 4, x - 3:x + 4, 3].min() < 250 or not open_[y - 3:y + 4, x - 3:x + 4].all(): continue
                Y, X = np.mgrid[-3:4, -3:4]; g = np.exp(-(X * X + Y * Y) / (1.5 * s + .5)) * min(1, s); rgb[y - 3:y + 4, x - 3:x + 4] = lay(rgb[y - 3:y + 4, x - 3:x + 4], '#f2f8ff', g[..., None])
        if part == 'far': # (the hour's air over the far ground, thickest where it meets the ruins)
            col, k = S['low']; g = np.exp(-((yy - .66) / .2) ** 2); rgb = lay(rgb, col, k * g)
        out[part] = np.dstack([rgb, a[..., 3]])
    for part, (s, t), key, kk in (('mid', (m, mt), 'mid_r', S['keep'][1]), ('near', (n, nt), 'near_r', S['keep'][2])):
        a = load(s, part, t); out[part] = np.dstack([ramp(a, S[key], kk, *span(a)), a[..., 3]])
    return out

if __name__ == '__main__':
    to = sys.argv[1] if len(sys.argv) > 1 else SRC; os.makedirs(to, exist_ok=True)
    for stem in sys.argv[2:] or SETS:
        size = 0
        for part, a in make(stem).items():
            p = f'{to}/{stem}-{part}.webp'; im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); (im.convert('RGB') if a[..., 3].min() >= 255 else im).save(p, quality=80, method=6); size += os.path.getsize(p)
        print(stem, f'{size / 1024:.0f} KB')
