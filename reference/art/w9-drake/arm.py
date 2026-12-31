"""THE DRAKE'S ARM, KNEE AND BACK PAINTED THROUGH (ART-W6, 12-30; $0): in his painting a pale rectangle with a line across it stood on his upper arm, half a ring over it, and a ring on his knee; and pale dust lay on his back in `low`.
python3 reference/art/w9-drake/arm.py   (src/drake-parts-before.webp -> src/assets/w6to10/bosses/drake-parts.webp; same size, same places; `neck`, `head`, `jaw` and `hold` stay as they are, but for the saving, a px 7 to 14 of 255 at most)
`through(a, ring)`: inside `ring` (px) everything goes, and the color of its edge runs in from all sides, as light on something round; then the painting's own grain."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N
D = Path(__file__).resolve().parent; R = D.parents[2]
def through(a, ring, light=0., at=(.42, .36), seed=1):
    ring = [(float(x), float(y)) for x, y in ring]; x0, y0 = int(min(x for x, _ in ring)) - 6, int(min(y for _, y in ring)) - 6; x1, y1 = int(max(x for x, _ in ring)) + 7, int(max(y for _, y in ring)) + 7; h, w = y1 - y0, x1 - x0
    m = Image.new('L', (w * 4, h * 4)); q = np.array(ring) - (x0, y0); n = len(q); t = np.linspace(0, n, 40 * n, endpoint=False); i = t.astype(int); u = (t - i)[:, None]; g = lambda k: q[(i + k) % n]; c = .5 * (2 * g(0) + (g(1) - g(-1)) * u + (2 * g(-1) - 5 * g(0) + 4 * g(1) - g(2)) * u ** 2 + (3 * g(0) - g(-1) - 3 * g(1) + g(2)) * u ** 3)
    ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in c], fill=255); soft = np.asarray(m.resize((w, h), Image.BOX)) / 255.; inn = soft > .02; b = a[y0:y1, x0:x1]; base = N.gaussian_filter(b[..., :3], (1.6, 1.6, 0)); f = base.copy(); f[inn] = base[~inn & N.binary_dilation(inn, iterations=3)].mean(0)
    for _ in range(4000): f[1:-1, 1:-1] = np.where(inn[1:-1, 1:-1, None], (f[:-2, 1:-1] + f[2:, 1:-1] + f[1:-1, :-2] + f[1:-1, 2:]) / 4, f[1:-1, 1:-1])
    yy, xx = np.mgrid[0:h, 0:w]; d = N.distance_transform_edt(inn); d = d / d.max(); lx, ly = q[:, 0].min() + np.ptp(q[:, 0]) * at[0], q[:, 1].min() + np.ptp(q[:, 1]) * at[1]; bulge = np.exp(-(((xx - lx) / (np.ptp(q[:, 0]) * .42)) ** 2 + ((yy - ly) / (np.ptp(q[:, 1]) * .42)) ** 2)) * np.clip(d * 2.4, 0, 1)
    f += (bulge * light)[..., None] * np.array((.92, 1., .88)); f += N.gaussian_filter(np.random.default_rng(seed).normal(size=(h, w, 1)), (.7, .7, 0)) * 2.2; s = N.gaussian_filter(soft, 1.4)[..., None]; b[..., :3] = b[..., :3] * (1 - s) + f * s
def dust(a, box):
    """pale specks, a px or two wide, where nothing pale belongs: the color round them; never within 3 px of an ink line"""
    x0, y0, x1, y1 = box; b = a[y0:y1, x0:x1]; v = b[..., :3].mean(-1); med = N.median_filter(v, 11); flat = np.stack([N.median_filter(b[..., k], 11) for k in range(3)], -1); ink = N.binary_dilation(v < med - 9, iterations=3); hide = (flat[..., 1] - flat[..., 0] > 6) & (b[..., 3] > 250) & (med < 128) & ~ink; m = N.binary_dilation((v - med > 5) & hide, iterations=1) & hide; s = N.gaussian_filter(m.astype(float), .6)[..., None]; b[..., :3] = b[..., :3] * (1 - s) + flat * s; return int(m.sum())
if __name__ == '__main__':
    a = np.asarray(Image.open(D / 'src/drake-parts-before.webp').convert('RGBA')).astype(float).copy()
    print('specks', dust(a, (2, 472, 708, 937)))
    # `body`: his upper arm, his knee. `low`: the same
    through(a, [(986, 88), (1010, 96), (1025, 118), (1027, 144), (1016, 168), (992, 180), (968, 174), (953, 152), (950, 124), (962, 98)], 9, seed=1); through(a, [(922, 246), (934, 246), (942, 258), (941, 276), (933, 292), (916, 297), (906, 280), (910, 256)], 3, seed=2)
    through(a, [(466, 600), (486, 604), (500, 624), (502, 652), (492, 682), (470, 700), (448, 692), (434, 668), (429, 640), (436, 614)], 9, seed=3); through(a, [(378, 742), (392, 746), (399, 758), (396, 774), (388, 791), (372, 794), (359, 776), (364, 752)], 3, seed=4)
    o = R / 'src/assets/w6to10/bosses/drake-parts.webp'; Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA').save(o, quality=96, method=6, exact=True); print(o.stat().st_size)
