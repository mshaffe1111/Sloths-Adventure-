#!/usr/bin/env python3
"""World 6's night far strip: its water was pure black with the moon's path white on it, so between the roots in front it showed as torn bright shards over a
dark smudge (the lead, 12-23, on 6-6 seen from high; ENG-W6A). The water a deep blue, the path a quiet gleam. Once, on ART-W6's strip:
  python3 tools/art/w6/nightwater.py    then: node tools/perf/stripink.mjs"""
import numpy as np
from PIL import Image
P = 'src/assets/backdrops/w6night-far.webp'
FLOOR, DEEP = np.array([17, 36, 62.]), np.array([10, 23, 43.])   # the water at the far shore, and at the strip's foot
TOP, SOFT, KNEE, KEEP = 852, 16, 58., 0.2                         # the shore's row; over how many rows; from this light on only so much of what is over it
a = np.asarray(Image.open(P).convert('RGB')).astype(float); h, w, _ = a.shape
y = np.arange(h)[:, None, None]; u = np.clip((y - TOP) / (h - TOP), 0, 1); floor = FLOOR * (1 - u) + DEEP * u
lum = (a @ np.array([.3, .59, .11]))[..., None]
quiet = a * np.where(lum > KNEE, (KNEE + (lum - KNEE) * KEEP) / np.maximum(lum, 1), 1)
b = floor + quiet * (1 - 0.35 * np.clip(1 - lum / 40, 0, 1)); k = np.clip((y - TOP) / SOFT, 0, 1)
Image.fromarray(np.clip(a * (1 - k) + b * k, 0, 255).astype('uint8')).save(P, quality=88, method=6)
