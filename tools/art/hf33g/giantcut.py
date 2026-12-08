"""The lead's cut for the 3-3 giant (HF takes of one animal on flat grey). key(): the animal alone, its ground shadow removed (a NEUTRAL
darkening of the grey, ratio 0.55-0.97 to the row's grey, below its belly line). grade(): the cave relight, the same numbers for every
frame: a cool dark multiply, the cream face kept a little brighter, and a pale teal rim light along the top edges (from the alpha)."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd


def key(path, belly_frac=0.55):
    im = np.asarray(Image.open(path).convert('RGB'), np.float32)
    H = im.shape[0]
    bg = np.median(np.concatenate([im[:, :24], im[:, -24:]], 1), 1)[:, None, :]
    a = np.clip((np.sqrt(((im - bg) ** 2).sum(-1)) - 14) / 20, 0, 1)
    r = im / np.maximum(bg, 1)
    neutral = (r.std(-1) < 0.035) & (r.mean(-1) > 0.55) & (r.mean(-1) < 0.97)
    low = np.zeros_like(neutral); low[int(H * belly_frac):] = True
    shadow = neutral & low
    fg = (a > 0.5) & ~shadow
    fg = nd.binary_opening(fg, iterations=1)
    solid = nd.binary_fill_holes(fg)
    lab, n = nd.label(solid)
    if n:
        solid = lab == 1 + int(np.argmax(nd.sum(solid, lab, range(1, n + 1))))
    inner = nd.binary_erosion(solid, iterations=2)
    alpha = np.where(inner, 1.0, np.where(solid, np.clip(a, 0.4, 1.0), 0.0))
    return im, alpha


def grade(im, alpha, mul=(0.24, 0.40, 0.45), face=0.45, rim=(150, 245, 222), rim_w=9, rim_a=0.95, top_light=0.45):
    H = im.shape[0]
    ys = np.nonzero(alpha.max(1) > 0.5)[0]
    y0, y1 = (ys.min(), ys.max()) if len(ys) else (0, H)
    yy = np.clip((np.arange(H)[:, None, None] - y0) / max(1, y1 - y0), 0, 1)
    shade = (1 + top_light * 0.5) - top_light * yy                 # lighter on its back, darker down its legs
    lum = im.mean(-1, keepdims=True) / 255.0
    out = im * np.array(mul, np.float32) * shade
    cream = np.clip((lum - 0.62) / 0.2, 0, 1)                      # the pale face mask and claws stay readable
    out = out * (1 - face * cream) + im * 0.55 * face * cream
    sol = alpha > 0.5
    up = sol & ~np.roll(sol, rim_w, axis=0)
    rimm = nd.gaussian_filter(nd.binary_dilation(up, iterations=2).astype(np.float32), 2.2) * sol
    # strongest along its back and moss (the top third), fading down its sides
    rimm = rimm * np.clip(1.25 - 1.4 * yy[..., 0], 0.15, 1)
    lefted = sol & ~np.roll(sol, rim_w, axis=1)
    rimm = np.maximum(rimm, 0.35 * nd.gaussian_filter(lefted.astype(np.float32), 2.0) * sol)
    rimm = np.clip(rimm * rim_a, 0, 1)[..., None]
    out = out * (1 - rimm) + np.array(rim, np.float32) * rimm
    return np.clip(out, 0, 255)


def rgba(im, alpha):
    o = Image.fromarray(np.dstack([im, alpha * 255]).astype(np.uint8))
    return o.crop(o.getbbox()), o.getbbox()
