"""World 8's upright night sky, run on without a line (ENG-SWIM, 12-24; the lead: "the night sky must run on without a line"). The sky over w8-far.webp was another painting: its outlined clouds
were cut off level where the strip begins, the moon's own light stopped at the same line, and it had a second moon. Here the sky GROWS OUT OF THE STRIP: its top row's colours, column by column,
carried up and darkening, the moon's light dying away over them; the old painting's stars and high clouds lie in it, fading out well above the strip; one moon.

    python3 -I tools/art/w8/skyon.py <old w8-sky.webp> [out]      (the old one: git show 874195194:src/assets/backdrops/w8-sky.webp)

Same size and the same foot as before (scenery.ts SKY_OVERLAP): over the strip's first rows it is the strip itself."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

BACK = Path(__file__).resolve().parents[3] / 'src/assets/backdrops'
SECOND_MOON = (1500, 118, 70, 150)  # x, y, all gone within, untouched beyond (px of the sky)
CLOUDS = (150, 372)  # the old painting whole above this row, gone under that one
LIGHT = 150  # how far up the moon's light dies away (px)


def smooth(a, s):
    """along the tile, which meets itself"""
    k = np.exp(-0.5 * (np.arange(-4 * s, 4 * s + 1) / s) ** 2); k /= k.sum()
    p = np.concatenate([a[-4 * s:], a, a[:4 * s]])
    return np.stack([np.convolve(p[:, c], k, 'valid') for c in range(3)], 1)


def blur(a, s):
    k = np.exp(-0.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2); k /= k.sum()
    for ax in (0, 1):
        a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 3 * s, mode='edge'), k, 'valid'), ax, a)
    return a


def ramp(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


old = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)
far = np.asarray(Image.open(BACK / 'w8-far.webp').convert('RGB')).astype(np.float32)
H, W, _ = far.shape
keep = round(H * 0.05)
E = old.shape[0] - keep
edge = smooth(np.median(far[:14], 0), 22)
calm = np.percentile(edge, 25, axis=0)  # the strip's top away from the moon
deep = np.percentile(old[:120, :, :3].reshape(-1, 3), 45, axis=0)
up = np.arange(E, 0, -1, dtype=np.float32)[:, None, None]  # rows over the strip
night = calm + (deep - calm) * ramp(up / E) ** 0.8
base = night + (edge - calm)[None] * np.exp(-((up / LIGHT) ** 1.6))
y, x = np.mgrid[0:E, 0:W].astype(np.float32)
paint = 1 - ramp((y - CLOUDS[0]) / (CLOUDS[1] - CLOUDS[0]))
mx, my, r0, r1 = SECOND_MOON
gone = ramp((np.hypot(x - mx, y - my) - r0) / (r1 - r0))
# (where it hung, the sky round about closes over it)
near = np.stack([blur(old[:E, :, c] * gone, 60) for c in range(3)], 2) / np.maximum(blur(gone, 60), 1e-3)[..., None]
kept = old[:E, :, :3] * gone[..., None] + near * (1 - gone[..., None])
rgb = base * (1 - paint[..., None]) + kept * paint[..., None]
# (a few of the strip's small stars go on up)
r = np.random.default_rng(86)
for _ in range(60):
    sx, sy, s, a = r.uniform(8, W - 8), r.uniform(190, E - 6), r.uniform(1.1, 2.1), r.uniform(0.35, 0.9)
    a *= 1 - paint[int(sy), int(sx)]  # (none on the old painting's clouds)
    y0, x0 = int(sy) - 6, int(sx) - 6
    b = np.exp(-(np.hypot(x[y0:y0 + 13, x0:x0 + 13] - sx, y[y0:y0 + 13, x0:x0 + 13] - sy) / s) ** 2)[..., None] * a
    rgb[y0:y0 + 13, x0:x0 + 13] = rgb[y0:y0 + 13, x0:x0 + 13] * (1 - b) + np.array([214, 228, 240]) * b
rgb += np.random.default_rng(8).normal(0, 0.7, rgb.shape[:2])[..., None]  # (no bands in so slow a gradient)
out = old.copy()
out[:E, :, :3] = rgb
out[E:, :, :3] = far[:keep]
p = Path(sys.argv[2]) if len(sys.argv) > 2 else BACK / 'w8-sky.webp'
Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8), 'RGBA').save(p, 'WEBP', quality=88, method=6)
print(p.name, W, 'x', out.shape[0], p.stat().st_size // 1024, 'KB')
