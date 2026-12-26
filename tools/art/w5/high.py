#!/usr/bin/env python3
"""
The forest seen from above it, for a World 5 level that climbs (ENG-LIGHT, 12-22; the lead on 5-7: the forest floor stood behind him at every height). Two rows
of tree tops, cut from World 5's own crown strips (w5crown-mid, w5crown-near): the far one hazier. They stand under him, lower as he goes up (src/game/highBackdrop.ts).

  tools/art/w5/high.py          writes src/assets/backdrops/w5high-back.webp and w5high-front.webp      (needs numpy, pillow)
"""
from pathlib import Path
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parents[3] / 'src/assets/backdrops'
HAZE = np.array([118, 100, 164.0])


def load(n):
    return np.asarray(Image.open(D / f'{n}.webp').convert('RGBA')).astype(float)


def save(n, rgb, a, wide):
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).round().astype('uint8'), 'RGBA')
    im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
    im.save(D / f'{n}.webp', quality=86, alpha_quality=92, method=6)
    print(n, im.size)


# the far row: the flat crowns, their tops made whole again (the strip faded them out), what is under them gone into haze
c = load('w5crown-mid')[350:800]
a = c[..., 3] / 255
ramp = np.maximum.accumulate(np.percentile(a, 99.5, axis=1))[:, None]
a = np.where(ramp > 0.16, np.clip((a / np.maximum(ramp, 0.03) - 0.12) / 0.6, 0, 1), 0)
y = np.linspace(0, 1, c.shape[0])[:, None, None]
fog = np.clip((y - 0.30) / 0.5, 0, 1)
fog = 0.22 + 0.78 * fog * fog * (3 - 2 * fog)
save('w5high-back', c[..., :3] * (1 - fog) + HAZE * fog, a, 1620)
# the near row: the leafy tops, darker as they go down, into one dark by its foot
c = load('w5crown-near')
top = int(np.argmax((c[..., 3] > 128).any(axis=1)))
c = c[top - 6:]
y = np.linspace(0, 1, c.shape[0])[:, None, None]
deep = np.clip((y - 0.42) / 0.58, 0, 1)
deep = deep * deep * (3 - 2 * deep)
# (and no scrap of leaf left hanging over them)
a = (c[..., 3] / 255).copy()
high = np.where(a > 0.5, np.arange(a.shape[0])[:, None], a.shape[0]).min(axis=0)
gap = [int(h) + int(np.argmax(a[int(h):, x] < 0.5)) for x, h in enumerate(high)]
for x, (h, g) in enumerate(zip(high, gap)):
    if g - h < 40 and g > h:
        a[:g + 1, x] = 0
save('w5high-front', c[..., :3] * (1 - deep) + np.array([40, 30, 74.0]) * deep, a, 1820)
