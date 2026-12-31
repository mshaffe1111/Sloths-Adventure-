"""THE GUARDIANS IN THE STORY, SOLID AGAIN (ART-W6, 12-30; $0): cut out by color, their pale places went half clear and the page showed through: the Reaver's throat and thigh, the Monarch's brow, the stone Drake nearly whole.
python3 reference/art/guardian-heads/solid.py   (from src/guard-1-torn.webp and guard-2-torn.webp; only what lies inside them; no outline, size, place or number changes)"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N
D = Path(__file__).parent; R = D.resolve().parents[2]
# (frame: its rect, as in storyHdData_guard.ts; how much of its own washed-out color is believed: 1 all of it)
F = {1: {'reaver.idle': (858, 0, 716, 484, 1), 'reaver.roar': (0, 490, 576, 468, 1)}, 2: {'reaver.deadheap': (0, 0, 1032, 376, 1), 'monarch.fl_1': (1018, 378, 764, 336, 1), 'monarch.deadcollapse': (0, 1046, 744, 244, 1), 'drake.petrified': (0, 744, 900, 300, 0)}}
HOLE = {'reaver.roar': (262, 336, 24, 32)} # (a clean hole in his thigh, with a pale rim: middle and half axes in the frame)
for p, frames in F.items():
    im = Image.open(D / f'src/guard-{p}-torn.webp').convert('RGBA'); a = np.asarray(im).astype(float).copy()
    for name, (x, y, w, h, own) in frames.items():
        b = a[y:y + h, x:x + w]; al = b[..., 3]; shut = N.binary_fill_holes(N.binary_closing(np.pad(al > 70, 6), iterations=2))[6:-6, 6:-6]; k = N.binary_erosion(np.pad(shut, 2), iterations=2)[2:-2, 2:-2] & (al < 250); body = al > 245
        if name in HOLE: cx, cy, rx, ry = HOLE[name]; yy, xx = np.mgrid[0:h, 0:w]; o = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 < 1; al[o] = 0; body &= ~o; k |= o
        i = N.distance_transform_edt(~body, return_distances=False, return_indices=True); near = N.gaussian_filter(b[..., :3][i[0], i[1]], (2.5, 2.5, 0)); f = np.clip(al / 40, 0, 1)[..., None]; to = b[..., :3] * f + near * (1 - f)
        if not own: # (washed out all over: his own light and dark stay, the white of the paper goes, and he is gray as stone)
            lit = N.gaussian_filter(b[..., :3].mean(-1) * f[..., 0] + near.mean(-1) * (1 - f[..., 0]), .7); lit = 34 + 100 * np.clip(lit / 235, 0, 1) ** .9; to = lit[..., None] * np.array((1.02, 1.0, .93))
        b[..., :3][k] = to[k]; al[k] = 255
    o = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA'); q = R / f'src/assets/story/hd/guard-{p}.webp'; o.save(q, quality=94, method=6, exact=True); print(p, o.size, q.stat().st_size)
