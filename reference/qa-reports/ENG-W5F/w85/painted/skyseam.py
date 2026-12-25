"""8-5's night, upright: the sky over the starry strip had its lowest rows smeared up from the strip's top row: pale streaks, and a hard line where the two meet (ENG-W5F, 12-25).
The strip itself goes on upward, mirrored, so the line is gone, and fades into the dark sky that was there. Our own paint only. Run once on ART-W6's w8stars-sky.webp of 5833a462a."""
import sys
import numpy as np
from PIL import Image
sky, far, out = sys.argv[1:4]
s, f = np.asarray(Image.open(sky).convert('RGB')).astype(float), np.asarray(Image.open(far).convert('RGB')).astype(float)
h = s.shape[0]
assert s.shape[1] == f.shape[1]
m = f[:h][::-1]
# the dark it fades into: the old sky's own upper part, without the smear
top = s[: h // 4].mean(axis=(0, 1))
dark = np.broadcast_to(top, s.shape).copy()
u = np.linspace(0, 1, h)[:, None, None]
w = np.clip((u - 0.12) / 0.75, 0, 1); w = w * w * (3 - 2 * w)
# (its stars stay to the very top: only the glow between them darkens)
glow = np.minimum(m, np.percentile(m, 90, axis=1, keepdims=True)); stars = m - glow
res = dark * (1 - w) + glow * w + stars * (0.55 + 0.45 * w)
Image.fromarray(np.clip(res, 0, 255).astype('uint8')).save(out, quality=88, method=6)
