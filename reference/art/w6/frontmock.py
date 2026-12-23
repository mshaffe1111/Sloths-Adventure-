#!/usr/bin/env python3
"""ART-W6: a MOCK, not the game: what the banks and the water would look like if the front took the hour's light too. python3 -I frontmock.py <shots> <out.jpg>
FRONT is the proposal the engine would read: (multiply on banks and front pieces, clear water, gray water)."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
FRONT = {'honey': ('#f2cf8e', '#8fc39a', '#a59f86'), 'copper': ('#dd8f68', '#4f8f94', '#8a6f69'), 'plum': ('#9a76b4', '#4a6fa6', '#5a4a70'), 'night': ('#5c7cab', '#2b6b8c', '#2c3b52')}
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
D, out = sys.argv[1:3]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
im = Image.new('RGB', (1384, 4 * 340), (24, 24, 28)); d = ImageDraw.Draw(im)
for i, (n, (bank, clear, gray)) in enumerate(FRONT.items()):
    a = np.asarray(Image.open(f'{D}/w6{n}-side.png').convert('RGB'), float) / 255; h, w = a.shape[:2]; Y = a.mean(-1, keepdims=True)
    yy, xx = np.mgrid[0:h, 0:w]; teal = np.clip((a[..., 1] - a[..., 0]) * 4, 0, 1)[..., None]; sat = a.max(-1) - a.min(-1); grayw = (np.clip((.10 - sat) * 14, 0, 1) * np.clip((a.mean(-1) - .30) * 8, 0, 1))[..., None]
    m = np.clip((yy - h * .645) / (h * .005), 0, 1)[..., None]; bx = ((xx > w * .335) & (yy > h * .53)); top = (bx * np.clip((yy - h * .535) / (h * .02), 0, 1))[..., None]; m = np.maximum(m, top * (Y < .42))
    c = a * hx(bank); c = c * (1 - teal) + (Y / .55 * hx(clear)) * teal; c = c * (1 - grayw) + (Y / .52 * hx(gray)) * grayw; b = np.clip(a * (1 - m) + c * m, 0, 1)
    for k, (p, t) in enumerate([(a, f'{n}: today, the sky alone'), (b, f'{n}: MOCK, the front lit too')]):
        q = Image.fromarray((p * 255).astype('uint8')).resize((684, 308), 1); im.paste(q, (4 + k * 692, i * 340 + 28)); d.text((8 + k * 692, i * 340 + 5), t, font=F, fill=(255, 255, 255))
im.save(out, quality=88)
