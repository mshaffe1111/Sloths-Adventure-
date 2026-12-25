#!/usr/bin/env python3
"""World 7's backdrops: holes in the painting that let a hard light through where the air behind is dull (lead, 12-24).
Each box is in shares of the strip's width; inside it, what is lighter than `lo` goes to the colour of the air (or stone) beside it.
Run once on the four painted sets, then tools/art/w7/hours.py for the sets made from them."""
import numpy as np
from PIL import Image
D = 'src/assets/backdrops/'
C = 948  # the boxes were read off strips drawn 948 wide
CURES = [
    # the gray court: white between the leaf clump, its branch and the face's tree -> the mist under the branch
    ('w7-far', [(220, 125, 283, 169)], 165, 215, (150, 173, 167), 0),
    # dawn: cream between the roots of the face's tree, plum and teal behind -> the dusk behind them
    ('w7dawn-far', [(488, 384, 571, 441), (586, 423, 622, 441)], 70, 105, (92, 96, 104), .55),
    # the gold court: a white chip on the stair's foot -> its stone
    ('w7court-far', [(885, 413, 897, 426)], 116, 127, (116, 106, 101), 0),
]
for name, boxes, lo, hi, to, blue in CURES:
    im = Image.open(f'{D}{name}.webp').convert('RGB'); a = np.array(im).astype(float); s = im.width / C
    for b in boxes:
        x0, y0, x1, y1 = (int(v * s) for v in b); r = a[y0:y1, x0:x1]; L = r.mean(-1)
        w = np.clip((L - lo) / (hi - lo), 0, 1)
        if blue: w *= np.clip((r[..., 2] / np.maximum(r[..., 0], 1) - blue + .1) / .1, 0, 1)
        w = w[..., None]; keep = np.clip(1 + (L[..., None] - hi) / 255 * .25, .9, 1.1)
        a[y0:y1, x0:x1] = r * (1 - w) + np.array(to) * keep * w
    Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{D}{name}.webp', quality=88, method=6)
