"""The Queen in the story: small.png (small.cjs) cut to its three pictures and packed: python3 small.py <small.png> -> src/assets/w5-510/queen-small.webp; prints the numbers for src/game/queenSmall.ts. (The shadow behind her goes: the scene lays its own)"""
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); N = 3; W = im.width // N; FX, FY = 570, 570; names = ['calm', 'polite', 'after']; out = []; P = {}; K = 0.72
for i, n in enumerate(names):
    a = np.array(im.crop((i * W, 0, (i + 1) * W, im.height))); v = a[..., :3].astype(int); soft = (a[..., 3] < 150) & (v.max(-1) < 90); a[soft] = 0; q = Image.fromarray(a)
    b = q.getbbox(); q = q.crop(b); fx, fy = FX - b[0], q.height; q = q.resize((round(q.width * K), round(q.height * K)), Image.LANCZOS); out.append(q); P[n] = [0, 0, q.width, q.height, round(fx * K), q.height - 6]; P[n + ' face'] = [round((FX - b[0]) * K), round((FY - b[1]) * K)]
GAP = 4; w = sum(q.width + GAP for q in out) - GAP; h = max(q.height for q in out); s = Image.new('RGBA', (w, h)); x = 0
for n, q in zip(names, out): s.paste(q, (x, 0)); P[n][0] = x; P[n + ' face'][0] += x; x += q.width + GAP
s.save('src/assets/w5-510/queen-small.webp', quality=88, method=6, alpha_quality=92); print(s.size, P)
