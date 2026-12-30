"""The cat in the story: small.png (small.cjs) cut to its three pictures and packed: python3 small.py <small.png> -> src/assets/w3-310/cat-small.webp; prints the numbers for src/game/catSmall.ts. (His shadow goes: the scene lays its own)"""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); W = 920; FX, FY = 460, 572; names = ['sits', 'horn', 'after']; out = []; P = {}
for i, n in enumerate(names):
    q = im.crop((i * W, 0, (i + 1) * W, 600)); d = q.load()
    # (his shadow is a flat half-clear dark: whatever of it is not under his own ink is taken away)
    for y in range(540, 600):
        for x in range(W):
            r, g, b, a = d[x, y]
            if a < 128 and r < 40 and g < 40 and b < 60: d[x, y] = (0, 0, 0, 0)
    b = q.getbbox(); q = q.crop(b); out.append(q); P[n] = [0, 0, q.width, q.height, FX - b[0], FY - b[1]]
GAP = 44  # (the round window beside his name looks a little past his nose)
w = sum(q.width + GAP for q in out) - GAP; h = max(q.height for q in out); s = Image.new('RGBA', (w, h)); x = 0
for n, q in zip(names, out): s.paste(q, (x, 0)); P[n][0] = x; x += q.width + GAP
s.save('src/assets/w3-310/cat-small.webp', quality=88, method=6, alpha_quality=92); print(s.size, P)
