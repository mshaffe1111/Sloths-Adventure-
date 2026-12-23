#!/usr/bin/env python3
"""
The painted sky over a World 5 forest, joined to it (ENG-LIGHT, 12-22; the lead: "a straight soft line right across the screen just under the HUD").

Upright, the room over the far strip is its painted sky (scenery.ts SKY_OVERLAP: the sky's last rows fade over the strip's first twentieth). The evening's sky
(w5dusk1) ended in a band of ruled lines and a pale edge, with the strip's clouds cut off flat under it; the afternoon's (w5) the same, fainter.
Here the sky goes on up out of the strip itself: over the join it is the strip's own first rows, folded upward and softer the higher they go, and
passes into the old sky above. Rows are at one scale in both pictures, so nothing moves.

  python3 tools/art/w5/skyjoin.py w5dusk1 w5        (writes src/assets/backdrops/<set>-sky.webp in place; run it on the ORIGINAL pictures only)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

D = 'src/assets/backdrops/'
OVERLAP = 0.05   # scenery.ts SKY_OVERLAP
REACH = 0.7      # how much of the sky, from the join up, the strip's own colours take to be gone
CLEAN = 0.30     # of the old sky, only its rows over this share are clean of the ruled band; the lowest of them is carried down under the passage

# a cloud the strip's top cuts off with a sheer side gets its rounded top here: where it leaves the strip (px, `x1` past the width where it runs over the
# repeat), and its billows as shares of that: middle, half width, and height in px. Faded away alone, its side stood in the sky as a corner of a block
CLOUDS = {'w5dusk1': [dict(x0=2219, x1=3240, tops=[(0.17, 0.17, 105), (0.47, 0.27, 175), (0.80, 0.20, 125)])]}

# its sides are sheer in the strip's own first rows too: a few billows laid over them, in the sky and the strip alike (middle x, y under the strip's
# top, half width, half height, and the columns its colour is taken from), the hindmost first
BILLOWS = {'w5dusk1': [(556, -16, 122, 100, (470, 570)), (606, 84, 106, 100, (500, 590)), (2280, -10, 122, 84, (2300, 2400)), (2240, 66, 100, 74, (2290, 2380))]}


def billows(name, sky, far, top):
    """the billows, painted over the join: the sky's solid rows and the strip's"""
    h = far.shape[0]
    whole = np.concatenate([sky[:top], far], axis=0)
    ys, xs = np.mgrid[0:whole.shape[0], 0:whole.shape[1]].astype(float)
    for x, y, rx, ry, (c0, c1) in BILLOWS.get(name, []):
        cy = y + top
        d = 1 - np.hypot((xs - x) / rx, (ys - cy) / ry)
        k = np.clip(d * min(rx, ry) / 2.2 + 0.5, 0, 1)
        a, b = int(cy - ry - 4), int(cy + ry + 5)
        tone = whole[a:b, c0:c1].mean(axis=1)
        tone = np.stack([np.convolve(np.pad(tone[:, c], 60, mode='edge'), np.ones(121) / 121, mode='valid') for c in range(3)], 1)
        # (lit along its crown, as the strip's own billows are, and gone into the cloud at its foot)
        lit = np.clip(1 - (ys[a:b] - (cy - ry)) / (1.5 * ry), 0, 1)[..., None]
        paint = tone[:, None] * (1 - 0.35 * lit) + np.array([255.0, 190, 168]) * 0.35 * lit
        foot = np.clip((cy + ry * 0.95 - ys[a:b]) / (ry * 0.75), 0, 1)
        # (and toward the cloud's middle it melts into it: no ring)
        out_ = np.clip(((xs[a:b] - x) * (1 if (c0 + c1) / 2 < x + 1 else -1) / rx + 1.0) / 1.0, 0, 1)
        m = (k[a:b] * foot * foot * (3 - 2 * foot) * out_ * out_ * (3 - 2 * out_))[..., None]
        whole[a:b] = paint * m + whole[a:b] * (1 - m)
    return whole[:top], whole[top:]


def blur_x_wrapped(a, r):
    """a gaussian blur that meets itself at the picture's sides (the strip repeats)"""
    p = int(r * 3) + 2
    w = a.shape[1]
    p = min(p, w)
    b = np.concatenate([a[:, -p:], a, a[:, :p]], axis=1)
    im = Image.fromarray(np.clip(b, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im).astype(float)[:, p:p + w]


def join(name):
    far = np.asarray(Image.open(f'{D}{name}-far.webp').convert('RGB')).astype(float)
    sky0 = Image.open(f'{D}{name}-sky.webp').convert('RGBA')
    sky = np.asarray(sky0).astype(float)
    h, w = sky.shape[:2]
    fh = far.shape[0]
    assert far.shape[1] == w, (name, far.shape, sky.shape)
    over = round(fh * OVERLAP)          # the sky's last rows lie over the strip's first
    top = h - over                      # the sky row at which the strip's own top is
    # the strip folded up over its own top: row y of the sky shows strip row |y - top|
    ys = np.abs(np.arange(h) - top)
    ys = np.minimum(ys, fh // 3)
    fold = far[ys]
    # (a cloud with a top of its own: the air alone goes on up, carried across behind it)
    paint = fold.copy()
    for q in CLOUDS.get(name, []):
        a, b = q['x0'] - 14, q['x1'] + 14
        lo, hi = (fold[:, np.arange(r, r + 90) % w].mean(axis=1) for r in (a - 90, b))
        u = np.linspace(0, 1, b - a)[None, :, None]
        fold[:, np.arange(a, b) % w] = lo[:, None] * (1 - u) + hi[:, None] * u
    # softer the higher it goes: a few blurs, passed between by height
    radii = [0, 8, 24, 56, 100]
    at = [0.0, 0.035, 0.11, 0.25, 0.55]
    levels = [fold] + [blur_x_wrapped(fold, r) for r in radii[1:]]
    up = np.clip((top - np.arange(h)) / top, 0, 1)      # 0 at the join .. 1 at the sky's own top
    soft = np.zeros_like(fold)
    for i in range(h):
        u = up[i]
        j = max(0, min(len(at) - 2, int(np.searchsorted(at, u, side='right')) - 1))
        k = min(1, (u - at[j]) / (at[j + 1] - at[j]))
        soft[i] = levels[j][i] * (1 - k) + levels[j + 1][i] * k
    for q in CLOUDS.get(name, []):
        wide = q['x1'] - q['x0']
        inside = np.zeros((h, w))
        near = np.zeros(w)                              # 1 where the strip's top row is this cloud
        xs = np.arange(q['x0'] - 60, q['x1'] + 60)
        for i in range(top + 1):
            t = top - i
            d = np.full(len(xs), -1e3)
            for c, a, b in q['tops']:
                r = np.hypot((xs - q['x0'] - c * wide) / (a * wide), t / b)
                d = np.maximum(d, (1 - r) * min(a * wide, b))
            inside[i, xs % w] = np.clip(d / (2.5 + t * 0.09) + 0.5, 0, 1)
        near[np.arange(q['x0'] + 12, q['x1'] - 12) % w] = 1
        blur = lambda a: blur_x_wrapped(np.repeat(a[None], 2, 0), 34)[0]
        body = (blur(paint[top] * near[:, None]) / np.maximum(blur(near[:, None] * np.full(3, 255.0)) / 255, 0.02))[None]
        # (its own paint at the join, its body's colour higher)
        t = np.clip((top - np.arange(h)) / 60, 0, 1)[:, None, None]
        k = inside[..., None]
        done = (paint * (1 - t) + body * t) * k + soft * (1 - k)
        soft = np.where(np.arange(h)[:, None, None] <= top, done, soft)
    # (the strip's own rows under the join are left as they are)
    soft[top:] = paint[top:]
    # the old sky, its ruled rows replaced by the lowest clean ones, much blurred
    clean = sky[:, :, :3].copy()
    c = int(h * CLEAN)
    tone = blur_x_wrapped(clean[max(0, c - 60):c], 40).mean(axis=0, keepdims=True)
    fade = np.clip((np.arange(h) - (c - 70)) / 70, 0, 1)[:, None, None]
    clean = clean * (1 - fade) + tone * fade
    m = np.clip(up / REACH, 0, 1)
    m = (m * m * (3 - 2 * m))[:, None, None]
    rgb = soft * (1 - m) + clean * m
    if name in BILLOWS:
        rgb[:top], far = billows(name, rgb, far, top)
        rgb[top:] = far[:h - top]
        Image.fromarray(np.clip(far, 0, 255).round().astype('uint8')).save(f'{D}{name}-far.webp', quality=92, method=6)
    out = np.dstack([np.clip(rgb, 0, 255), sky[:, :, 3]]).round().astype('uint8')
    # (all solid but the last rows, which fade over the strip as before)
    Image.fromarray(out, 'RGBA').save(f'{D}{name}-sky.webp', quality=92, method=6)
    print(name, sky.shape, 'join at row', top)


for n in sys.argv[1:]:
    join(n)
